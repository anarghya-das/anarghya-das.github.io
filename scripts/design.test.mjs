import { expect, test } from "bun:test";
import { Glob } from "bun";

// design.md gives each line one meaning. Borders must use its shared variables.
test("dividers and outlines use the shared rules", async () => {
  const allowed =
    /^(0|none|transparent|currentColor|var\(--(rule-section|rule-item|control|accent)\)|solid var\(--accent\))$/;
  const root = new URL("../src/", import.meta.url).pathname;
  const strays = [];
  for await (const name of new Glob("**/*.{css,astro}").scan(root)) {
    // An article may style its own drawings.
    if (name.startsWith("content/")) continue;
    const source = await Bun.file(root + name).text();
    for (const [rule, value] of source.matchAll(
      /\bborder(?:-(?:top|right|bottom|left|block|inline|color))?:\s*([^;]+);/g,
    ))
      if (!allowed.test(value.trim())) strays.push(name + ": " + rule);
    for (const [rule] of source.matchAll(
      /text-decoration-color:\s*var\(--line\)/g,
    ))
      strays.push(name + ": " + rule);
  }
  expect(strays).toEqual([]);
});
