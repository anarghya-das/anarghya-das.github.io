import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const script = readFileSync(
  new URL("../src/lib/theme.js", import.meta.url),
  "utf8",
);
function visit(localStorage) {
  const window = new EventTarget();
  window.matchMedia = () => Object.assign(new EventTarget(), { matches: true });
  const document = new EventTarget();
  const root = (document.documentElement = { dataset: {} });
  const button = {
    setAttribute(name, value) {
      this[name] = value;
    },
  };
  document.querySelector = () => button;
  runInNewContext(script, { window, document, localStorage, Event });
  const firstPaint = root.dataset.theme;
  document.dispatchEvent(new Event("DOMContentLoaded"));
  return { window, button, firstPaint, root };
}

test("Light is the default even on dark devices. Explicit choices persist until cleared.", () => {
  const values = new Map();
  const store = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  };
  const first = visit(store);
  assert.equal(first.firstPaint, "light");
  assert.equal(values.size, 0);
  first.button.onclick();
  assert.equal(first.root.dataset.theme, "dark");
  const next = visit(store);
  assert.equal(next.firstPaint, "dark");
  assert.equal(next.button["aria-pressed"], "true");
  values.clear();
  next.window.dispatchEvent(Object.assign(new Event("storage"), { key: null }));
  assert.equal(next.root.dataset.theme, "light");
  assert.equal(next.button["aria-pressed"], "false");
});

test("unavailable or unexpected preferences start light and the toggle still works", () => {
  for (const store of [undefined, { getItem: () => "auto" }]) {
    const { root, button, firstPaint } = visit(store);
    assert.equal(firstPaint, "light");
    button.onclick();
    assert.equal(root.dataset.theme, "dark");
    button.onclick();
    assert.equal(root.dataset.theme, "light");
  }
});
