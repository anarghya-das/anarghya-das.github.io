import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import data from "../figures/filter.json";
import { explain, initial, response } from "../src/components/filter/signal.ts";

const article = readFileSync(
  new URL("../src/content/essays/before-the-cue/index.mdx", import.meta.url),
  "utf8",
);
const says = (text) => assert.ok(article.includes(text), "missing: " + text);
const { course, curtain, luck, real, weights } = data;

test("the article quotes the numbers in the figure data", () => {
  says(`**${real}%**`);
  says(`the best score was ${Math.max(...luck)}%`);
  says(`the decoder scores ${curtain.all[0]}%`);
  says(`${curtain.classic[0]}% on the plain screen`);
  says(`the standard filter gives ${curtain.classic.at(-1)}%`);
  says(`comes ${-course.first.standard} seconds *before*`);
  assert.equal(luck.length, 200);
  assert.equal(curtain.all.at(-1), real);
  assert.deepEqual([course.first.oneWay, course.first.none], [0.5, 0.5]);
  says("it comes half a second after");
  // The score at the first clear sign, before it grows.
  const first = course.ends.indexOf(course.first.standard);
  says(`small at first, ${course.standard[first]}% against 33.3%`);
  // Five seconds of future bring all of it back.
  assert.ok(curtain.all[curtain.seen.indexOf(5)] >= real);
});

test("the worked example matches the filter figure", () => {
  says("still 0. The average there is already 3,");
  assert.match(
    explain(initial, response(true)),
    /^2\s?s before .* signal is 0\.0\. .* average of 3\.0 gives −3\.0\.$/,
  );
});

test("the table of filters matches the data", () => {
  for (const [name, scores] of Object.entries({
    "Standard filter": data.fixes.standard,
    "One-way filter": data.fixes.oneWay,
    "No filter, measured from each trial’s earlier level": data.fixes.none,
    "Standard filter with the future hidden": data.fixes.hidden,
  }))
    says(`| ${name} | ${scores.map((v) => v.toFixed(1) + "%").join(" | ")} |`);
});

test("the leaked signal is an upside-down copy of what comes later", () => {
  const mean = (list) => list.reduce((sum, v) => sum + v, 0) / list.length;
  const later = curtain.given.map((line) => mean(line.slice(40, 80)));
  const ghost = curtain.ghosts.at(-1).map((line) => mean(line.slice(-10)));
  later.forEach((v, i) => assert.ok(v * ghost[i] < 0));
  // The slow average looks as far ahead as back, and mostly eight seconds.
  const total = 2 * weights.reduce((sum, v) => sum + v, 0) - weights[0];
  assert.ok(Math.abs(total - 1) < 0.001);
  const near = weights.slice(1, 81).reduce((sum, v) => sum + v, 0);
  assert.ok(near / weights.slice(1).reduce((sum, v) => sum + v, 0) > 0.95);
});
