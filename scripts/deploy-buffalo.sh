#!/usr/bin/env bash
# Upload the Buffalo build (dist-ub/) to UB's personal web server over SFTP,
# then check that the public site serves exactly what was uploaded.
#
#   scripts/deploy-buffalo.sh [--dry-run] [--prune] [--no-verify] <build-dir>
#
# --dry-run    Log in, list the remote directory, report what would be uploaded
#              (and, with --prune, what would be deleted). Nothing is written.
# --prune      After the upload has been verified, delete remote files and folders
#              that are not in the build, so the server matches it exactly.
#              Hidden entries, links and unusual names are never touched.
# --no-verify  Skip the public-site comparison after the upload.
#
# Environment:
#   UB_PASSWORD     UBIT password. Without it, ssh uses your keys or asks on a terminal.
#   UB_USER         Login name.                    default: anarghya
#   UB_HOST         SFTP host.                     default: homepages.buffalo.edu
#   UB_PORT         SFTP port.                     default: 22
#   UB_REMOTE_DIR   Target, relative to the home directory.   default: public_html
#   UB_KNOWN_HOSTS  Pinned host keys.              default: scripts/buffalo_known_hosts
#   UB_SITE_URL     Public URL of UB_REMOTE_DIR.   default: https://www.acsu.buffalo.edu/~anarghya/
#   UB_PRUNE_MAX    Refuse to prune more entries than this.   default: 1500
#   UB_PRUNE_LIST   Set to 1 to print every entry --prune would delete.
#   UB_SSH_EXTRA    Extra ssh options, space separated (for tests).
#
# Without --prune nothing is deleted. Assets go first and HTML last, so a
# visitor never gets a page that points at assets which have not arrived yet.
# Pruning happens last, only after every uploaded file has been compared with
# what the public site serves.

set -euo pipefail

usage() {
  sed -n '2,/^$/p' "$0" | sed 's/^# \{0,1\}//' >&2
  exit 2
}

dry_run=0
verify=1
prune=0
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) dry_run=1 ;;
    --prune) prune=1 ;;
    --no-verify) verify=0 ;;
    -h | --help) usage ;;
    --) shift; break ;;
    -*) echo "error: unknown option $1" >&2; usage ;;
    *) break ;;
  esac
  shift
done
[ $# -eq 1 ] || usage

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
user=${UB_USER:-anarghya}
host=${UB_HOST:-homepages.buffalo.edu}
port=${UB_PORT:-22}
remote=${UB_REMOTE_DIR:-public_html}
known=${UB_KNOWN_HOSTS:-$here/buffalo_known_hosts}
site=${UB_SITE_URL:-https://www.acsu.buffalo.edu/~anarghya/}
site=${site%/}/

die() { echo "error: $*" >&2; exit 1; }

if [ "$prune" = 1 ] && [ "$verify" = 0 ]; then
  die "--prune needs the verification step, so it cannot be combined with --no-verify"
fi

[ -d "$1" ] || die "$1 is not a directory"
src=$(cd "$1" && pwd)
[ -f "$src/index.html" ] || die "$src has no index.html, refusing to deploy"
[ -f "$known" ] || die "missing pinned host keys: $known"

# The remote directory must stay inside the home directory.
case "$remote" in
  '' | /* | *..* | *[!A-Za-z0-9._/-]*) die "UB_REMOTE_DIR must be a plain relative path, got '$remote'" ;;
esac
remote=${remote%/}

# Only URL-safe, glob-safe, quote-safe names are allowed. That keeps the sftp
# batch file and the verification URLs free of any escaping rules.
bad=$(cd "$src" && find . -mindepth 1 | sed 's|^\./||' | grep -v -E '^[A-Za-z0-9._~@+,=/-]+$' || true)
if [ -n "$bad" ]; then
  echo "$bad" | head -5 >&2
  die "build contains file names outside [A-Za-z0-9._~@+,=/-]"
fi
case "$src" in
  *[!A-Za-z0-9._~@+,=/-]*) die "build path '$src' contains unsupported characters" ;;
esac

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# ---- SSH options --------------------------------------------------------------
# BatchMode=no must come before -b, or sftp's own "batchmode yes" wins and
# password login is refused.
sftp_opts=(
  -o BatchMode=no
  -P "$port"
  -o StrictHostKeyChecking=yes
  -o UserKnownHostsFile="$known"
  -o GlobalKnownHostsFile=/dev/null
  -o HostKeyAlgorithms=ssh-ed25519
  -o ConnectTimeout=20
  -o ServerAliveInterval=15
  -o ServerAliveCountMax=4
  -o ForwardAgent=no
  -o ForwardX11=no
  -o LogLevel=ERROR
)
if [ -n "${UB_SSH_EXTRA:-}" ]; then
  # shellcheck disable=SC2206  # intentional word splitting
  sftp_opts+=($UB_SSH_EXTRA)
fi

if [ -n "${UB_PASSWORD:-}" ]; then
  # Hand the password to ssh through an askpass helper. It never appears on a
  # command line, and GitHub masks it in logs.
  askpass="$tmp/askpass"
  printf '#!/bin/sh\nprintf "%%s\\n" "$UB_PASSWORD"\n' > "$askpass"
  chmod 700 "$askpass"
  export SSH_ASKPASS="$askpass" SSH_ASKPASS_REQUIRE=force UB_PASSWORD
  sftp_opts+=(-o PreferredAuthentications=password -o PubkeyAuthentication=no -o NumberOfPasswordPrompts=1)
fi

run_sftp() { sftp "${sftp_opts[@]}" -b "$1" "$user@$host"; }

# ---- Prune helpers (--prune) --------------------------------------------------
# A remote name is only deleted if it is plain: no hidden names, no glob or quote
# characters, no leading or trailing space. Everything else is reported and left.
safe_remote_name() {
  local re='^[A-Za-z0-9_~@+,=()-][A-Za-z0-9._~@+,= ()-]*$'
  [[ $1 =~ $re ]] && [[ $1 != *' ' ]]
}

# Print "<type><TAB><path>" for everything under $remote, one sftp session per
# directory level. Types: d folder, f file, s anything left alone (links, odd names).
# Hidden entries are not listed by sftp, so they can never be pruned.
remote_tree() {
  local -a level=("") next=()
  local rel line cur type name path depth=0
  while [ "${#level[@]}" -gt 0 ]; do
    depth=$((depth + 1))
    [ "$depth" -le 15 ] || die "remote tree is deeper than 15 levels, refusing to prune"
    : > "$tmp/ls.batch"
    for rel in "${level[@]}"; do
      printf 'ls -l "%s"\n' "$remote${rel:+/$rel}" >> "$tmp/ls.batch"
    done
    run_sftp "$tmp/ls.batch" > "$tmp/ls.out" 2>&1 || { tail -5 "$tmp/ls.out" >&2; die "could not list the remote directory"; }
    next=()
    cur=""
    while IFS= read -r line; do
      case "$line" in
        'sftp> ls -l "'*)
          cur=${line#'sftp> ls -l "'}
          cur=${cur%'"'}
          cur=${cur#"$remote"}
          cur=${cur#/}
          continue ;;
        'sftp> '* | '') continue ;;
      esac
      type=${line:0:1}
      name=$(printf '%s\n' "$line" | sed -E 's/^([^ ]+ +){8}//')
      # Some sftp clients print bare names, newer ones print the full path.
      name=${name##*/}
      path=${cur:+$cur/}$name
      if ! safe_remote_name "$name"; then
        printf 's\t%s\n' "$path"
        continue
      fi
      case "$type" in
        d) printf 'd\t%s\n' "$path"; next+=("$path") ;;
        -) printf 'f\t%s\n' "$path" ;;
        *) printf 's\t%s\n' "$path" ;;
      esac
    done < "$tmp/ls.out"
    level=("${next[@]+"${next[@]}"}")
  done
}

n_stale=0
plan_prune() {
  local max=${UB_PRUNE_MAX:-1500} n_odd
  [ "$(find "$src" -type f | wc -l)" -ge 20 ] || die "the build has fewer than 20 files, refusing to prune"
  (cd "$src" && find . -mindepth 1 | sed 's|^\./||') > "$tmp/build.paths"
  remote_tree > "$tmp/remote.tsv"
  # Remote entries that the build does not contain.
  awk -F'\t' 'NR == FNR { keep[$0] = 1; next } !($2 in keep) && ($1 == "f" || $1 == "d")' \
    "$tmp/build.paths" "$tmp/remote.tsv" > "$tmp/stale.tsv"
  awk -F'\t' 'NR == FNR { keep[$0] = 1; next } !($2 in keep) && $1 == "s"' \
    "$tmp/build.paths" "$tmp/remote.tsv" > "$tmp/odd.tsv"
  n_stale=$(wc -l < "$tmp/stale.tsv" | tr -d ' ')
  n_odd=$(wc -l < "$tmp/odd.tsv" | tr -d ' ')
  echo "Prune:  $n_stale remote entries are not in the build; $n_odd more are left alone (links or unusual names)."
  if [ "$n_stale" -gt 0 ]; then
    if [ "${UB_PRUNE_LIST:-0}" = 1 ]; then
      cut -f2 "$tmp/stale.tsv" | LC_ALL=C sort | sed 's/^/  delete  /'
    else
      echo "        by top-level entry:"
      cut -f2 "$tmp/stale.tsv" | awk -F/ '{ c[$1]++ } END { for (k in c) printf "          %s (%d)\n", k, c[k] }' | LC_ALL=C sort | head -60
    fi
  fi
  [ "$n_stale" -le "$max" ] || die "$n_stale entries would be deleted, more than UB_PRUNE_MAX=$max. Refusing."
}

run_prune() {
  local failed
  if [ "$n_stale" -eq 0 ]; then
    echo "Nothing to prune."
    return 0
  fi
  {
    awk -F'\t' '$1 == "f" { print $2 }' "$tmp/stale.tsv" | LC_ALL=C sort |
      while IFS= read -r p; do printf -- '-rm "%s/%s"\n' "$remote" "$p"; done
    # Folders last, deepest first.
    awk -F'\t' '$1 == "d" { n = gsub("/", "/", $2); print n "\t" $2 }' "$tmp/stale.tsv" | sort -rn | cut -f2 |
      while IFS= read -r p; do printf -- '-rmdir "%s/%s"\n' "$remote" "$p"; done
  } > "$tmp/prune.batch"
  run_sftp "$tmp/prune.batch" > "$tmp/prune.out" 2>&1 || { tail -20 "$tmp/prune.out" >&2; die "sftp prune failed"; }
  failed=$(grep -v '^sftp>' "$tmp/prune.out" | grep -c -E 'Failure|Couldn|denied|No such' || true)
  echo "Pruned $((n_stale - failed)) of $n_stale stale entries."
  if [ "$failed" -gt 0 ]; then
    echo "::warning::$failed stale entries could not be removed, for example folders that still hold hidden files."
  fi
}

# ---- Plan the upload ----------------------------------------------------------
batch="$tmp/upload.batch"
n_dirs=0
n_assets=0
n_html=0
{
  echo "lcd \"$src\""
  while IFS= read -r d; do
    echo "-mkdir \"$remote/$d\""
  done < <(cd "$src" && find . -mindepth 1 -type d | sed 's|^\./||' | LC_ALL=C sort)
  while IFS= read -r f; do
    echo "put \"$f\" \"$remote/$f\""
  done < <(cd "$src" && find . -type f ! -name '*.html' | sed 's|^\./||' | LC_ALL=C sort)
  while IFS= read -r f; do
    echo "put \"$f\" \"$remote/$f\""
  done < <(cd "$src" && find . -type f -name '*.html' | sed 's|^\./||' | LC_ALL=C sort)
} > "$batch"
n_dirs=$(grep -c '^-mkdir ' "$batch" || true)
n_html=$(grep -c '^put .*\.html" "' "$batch" || true)
n_assets=$(( $(grep -c '^put ' "$batch" || true) - n_html ))

echo "Target: $user@$host:$remote  (public: $site)"
echo "Plan:   $n_assets assets, $n_html pages, $n_dirs directories"

# Decide what to prune before anything is changed, so a listing problem or the
# safety limit stops the run while the server is still untouched.
if [ "$prune" = 1 ]; then plan_prune; fi

# ---- Dry run ------------------------------------------------------------------
if [ "$dry_run" = 1 ]; then
  printf 'pwd\nls -l "%s"\n' "$remote" > "$tmp/probe.batch"
  run_sftp "$tmp/probe.batch" > "$tmp/probe.out" 2>&1 || { cat "$tmp/probe.out" >&2; die "could not log in or list $remote"; }
  if [ "$prune" = 1 ]; then
    echo "Dry run complete. Login, pinned host key and remote directory all work. Nothing was uploaded or deleted."
  else
    head -40 "$tmp/probe.out"
    echo "Dry run complete. Login, pinned host key and remote directory all work. Nothing was uploaded."
  fi
  exit 0
fi

# ---- Upload -------------------------------------------------------------------
# Existing directories make "-mkdir" complain on every re-run. That is expected
# and ignored; a real problem shows up as a failed "put", which stops the batch.
run_sftp "$batch" > "$tmp/upload.out" 2>&1 || { tail -20 "$tmp/upload.out" >&2; die "sftp upload failed"; }
echo "Uploaded $n_assets assets and $n_html pages."

# ---- Verify -------------------------------------------------------------------
if [ "$verify" = 0 ]; then
  echo "Skipped verification (--no-verify)."
  exit 0
fi

curl_opts=(-fsS --connect-timeout 10 --max-time 30)

# Fail fast if the public site cannot be reached at all. Without this, every
# file would spend its whole retry budget on a connection that never opens.
reachable=0
for attempt in 1 2 3; do
  if curl "${curl_opts[@]}" -o /dev/null "${site}index.html" 2> "$tmp/curl.err"; then
    reachable=1
    break
  fi
  sleep 3
done
if [ "$reachable" = 0 ]; then
  tail -2 "$tmp/curl.err" >&2
  die "uploaded, but ${site} cannot be reached from here, so it was not verified. Nothing was pruned. In CI this usually means the tailnet access rule blocks HTTPS to the web server."
fi

mismatch=0
checked=0
while IFS= read -r f; do
  ok=0
  for attempt in 1 2 3 4 5 6; do
    if curl "${curl_opts[@]}" -o "$tmp/fetched" "$site$f" 2> /dev/null && cmp -s "$tmp/fetched" "$src/$f"; then
      ok=1
      break
    fi
    sleep 5
  done
  checked=$((checked + 1))
  if [ "$ok" = 0 ]; then
    echo "MISMATCH: $site$f" >&2
    mismatch=$((mismatch + 1))
    # A few mismatches are worth a full report. Dozens mean something systemic.
    if [ "$mismatch" -ge 5 ]; then
      die "uploaded, but stopped verifying after $mismatch mismatches. Nothing was pruned."
    fi
  fi
done < <(cd "$src" && find . -type f | sed 's|^\./||' | LC_ALL=C sort)

if [ "$mismatch" -gt 0 ]; then
  die "uploaded, but $mismatch of $checked files differ from what $site serves"
fi
echo "Verified: all $checked files on $site match the build."

# ---- Prune --------------------------------------------------------------------
if [ "$prune" = 1 ]; then run_prune; fi
