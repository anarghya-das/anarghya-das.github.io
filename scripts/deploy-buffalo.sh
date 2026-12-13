#!/usr/bin/env bash
# Upload the Buffalo build (dist-ub/) to UB's personal web server over SFTP,
# then check that the public site serves exactly what was uploaded.
#
#   scripts/deploy-buffalo.sh [--dry-run] [--no-verify] <build-dir>
#
# --dry-run    Log in, list the remote directory, report what would be uploaded.
#              Nothing is written.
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
#   UB_SSH_EXTRA    Extra ssh options, space separated (for tests).
#
# The upload never deletes remote files. Assets go first and HTML last, so a
# visitor never gets a page that points at assets which have not arrived yet.

set -euo pipefail

usage() {
  sed -n '2,/^$/p' "$0" | sed 's/^# \{0,1\}//' >&2
  exit 2
}

dry_run=0
verify=1
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) dry_run=1 ;;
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

# ---- Dry run ------------------------------------------------------------------
if [ "$dry_run" = 1 ]; then
  printf 'pwd\nls -l "%s"\n' "$remote" > "$tmp/probe.batch"
  run_sftp "$tmp/probe.batch" > "$tmp/probe.out" 2>&1 || { cat "$tmp/probe.out" >&2; die "could not log in or list $remote"; }
  head -40 "$tmp/probe.out"
  echo "Dry run complete. Login, pinned host key and remote directory all work. Nothing was uploaded."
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

mismatch=0
checked=0
while IFS= read -r f; do
  ok=0
  for attempt in 1 2 3 4 5 6; do
    if curl -fsS --max-time 30 -o "$tmp/fetched" "$site$f" 2> /dev/null && cmp -s "$tmp/fetched" "$src/$f"; then
      ok=1
      break
    fi
    sleep 5
  done
  checked=$((checked + 1))
  if [ "$ok" = 0 ]; then
    echo "MISMATCH: $site$f" >&2
    mismatch=$((mismatch + 1))
  fi
done < <(cd "$src" && find . -type f | sed 's|^\./||' | LC_ALL=C sort)

if [ "$mismatch" -gt 0 ]; then
  die "uploaded, but $mismatch of $checked files differ from what $site serves"
fi
echo "Verified: all $checked files on $site match the build."
