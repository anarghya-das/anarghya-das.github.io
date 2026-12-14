import { mkdir, writeFile, readdir, copyFile, lstat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { stringify } from "yaml";
const [action, ...args] = process.argv.slice(2);
const root = resolve("src/content/blog");
if (action === "new") {
  const format = args[0]?.startsWith("--") ? args.shift().slice(2) : "md";
  if (!["md", "mdx", "astro"].includes(format))
    throw Error("Choose --md, --mdx or --astro");
  const title = args.join(" ").trim();
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug)
    throw Error("Provide a title, for example bun run post -- How do we hear?");
  const post = join(root, "posts", slug + ".md");
  const folder = resolve("src/content/essays", slug);
  if (existsSync(post) || existsSync(folder))
    throw Error("An article already uses the slug " + slug);
  const fields = {
    title,
    date: new Date().toISOString().slice(0, 10),
    draft: true,
    topic: "General",
    summary: "Draft summary",
  };
  if (format === "md") {
    await writeFile(
      post,
      "---\n" + stringify(fields) + "---\n\nWrite your article here.\n",
      { flag: "wx" },
    );
    console.log("Created draft", post);
  } else {
    await mkdir(resolve("src/content/essays"), { recursive: true });
    await mkdir(folder);
    const body =
      format === "mdx"
        ? "Write your article here."
        : "<p>Write your article here.</p>";
    const fence = format === "mdx" ? "" : "---\n";
    const component =
      "import PhaseMixer from '../../../components/PhaseMixer.astro'\n";
    await writeFile(join(folder, "post.yaml"), stringify(fields));
    await writeFile(
      join(folder, "index." + format),
      fence + component + fence + "\n" + body + "\n\n<PhaseMixer />\n",
    );
    console.log("Created draft", folder);
  }
} else if (action === "export") {
  // Create a new, isolated editorial workspace. No personal data files or source code.
  const target = resolve(args[0] || "editor");
  await mkdir(target);
  await copyFile(join(root, ".pages.yml"), join(target, ".pages.yml"));
  for (const dir of ["posts", "uploads"]) {
    await mkdir(join(target, dir));
    for (const file of await readdir(join(root, dir)).catch((err) => {
      if (err.code === "ENOENT") return [];
      throw err;
    })) {
      if (
        !(
          dir === "posts"
            ? /^[a-z0-9-]+\.md$/
            : /^[\w.-]+\.(png|webp|avif|jpe?g|gif)$/i
        ).test(file)
      )
        continue;
      const source = join(root, dir, file);
      if (!(await lstat(source)).isFile())
        throw Error("Only regular files are allowed");
      await copyFile(source, join(target, dir, file));
    }
  }
  console.log("Prepared private editorial folder", target);
} else if (action === "accept") {
  const { accept } = await import("./accept.mjs");
  if (args[0] && existsSync(join("src/content/essays", args[0])))
    throw Error("Choose a slug unused by an essay");
  await accept(args[0], resolve(process.env.BLOG_DIR || "editor"), root);
  console.log("Accepted locally. Review the diff before committing.");
} else throw Error("Choose new, export or accept");
