import test from "node:test";
import assert from "node:assert/strict";
import { shareLinks } from "../src/lib/sharing.ts";

test("share destinations preserve level, base path and article title", () => {
  const title = "Words & waves: what changes at 90°? #EEG";
  for (const url of [
    "https://example.org/blog/hearing/",
    "https://example.org/~name/blog/hearing/#hearing-3",
  ]) {
    const { LinkedIn, X, Email } = shareLinks(title, url);
    assert.equal(new URL(LinkedIn).searchParams.get("url"), url);
    assert.equal(new URL(X).searchParams.get("text"), title);
    assert.equal(new URL(X).searchParams.get("url"), url);
    assert.equal(new URL(Email).searchParams.get("subject"), title);
    assert.equal(new URL(Email).searchParams.get("body"), url);
  }
});
