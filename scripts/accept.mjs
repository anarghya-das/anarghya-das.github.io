import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile, lstat } from "node:fs/promises";
import { join } from "node:path";
import { parseDocument } from "yaml";
import { readPost } from "../src/lib/posts.ts";

// Import only one reviewed post and its referenced media. Never run the editor repo's code.
export async function accept(slug, source, target) {
  if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    throw Error("Supply a post slug");
  const file = slug + ".md";
  const [post] = readPost(file, source, true);
  const dest = join(target, "posts", file);
  const existing = await lstat(dest).catch((err) => {
    if (err.code !== "ENOENT") throw err;
  });
  if (
    existing &&
    (!existing.isFile() ||
      execFileSync("git", ["status", "--porcelain", "--", dest], {
        encoding: "utf8",
      }).trim())
  )
    throw Error("The local article has uncommitted edits. Save those first.");
  const raw = await readFile(join(source, "posts", file), "utf8");
  const approved = raw.replace(
    /^---\r?\n([\s\S]*?)\r?\n---\r?\n/,
    (_, header) => {
      const doc = parseDocument(header);
      doc.set("draft", false);
      return "---\n" + doc.toString() + "---\n";
    },
  );
  for (const image of post.images) {
    if (
      !(await lstat(join(source, "uploads"))).isDirectory() ||
      !(await lstat(join(source, image))).isFile()
    )
      throw Error("Only regular images are allowed");
    const data = await readFile(join(source, image));
    await mkdir(join(target, "uploads"), { recursive: true });
    const output = join(target, image);
    try {
      await writeFile(output, data, { flag: "wx" });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (!(await readFile(output)).equals(data))
        throw Error("Choose a unique image filename for " + image);
    }
  }
  await writeFile(dest, approved);
}
