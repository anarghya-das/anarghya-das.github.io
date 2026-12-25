import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { writeCards } from "./cards.mjs";

test("a CMS cover fills the right panel only on its own article", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "portfolio-cards-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, "uploads"));
  await sharp({
    create: { width: 800, height: 400, channels: 3, background: "#153051" },
  })
    .png()
    .toFile(join(dir, "uploads", "figure.png"));
  const post = {
    title: "How do we compare A & B when p < 0.05?",
    topic: "Research & design",
    date: "2026-12-13",
    authors: [{ name: "Anarghya Das" }, { name: "Guest Author" }],
  };
  await writeCards(dir, [
    { ...post, id: "home", cover: "/~anarghya/uploads/figure.png" },
    { ...post, id: "example" },
  ]);
  const panel = async (name) =>
    sharp(
      await sharp(join(dir, "social", name + ".png"))
        .extract({ left: 710, top: 0, width: 490, height: 630 })
        .removeAlpha()
        .png()
        .toBuffer(),
    ).stats();
  const cover = await panel("post-home");
  const plain = await panel("post-example");
  assert.deepEqual(
    cover.channels.map((c) => c.min),
    [21, 48, 81],
  );
  assert.deepEqual(
    cover.channels.map((c) => c.max),
    [21, 48, 81],
  );
  assert(plain.channels.every((c) => c.min < c.max));
});

test("cards draw Greek and accented letters and name any letter they lack", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "portfolio-cards-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const post = {
    id: "letters",
    topic: "Research",
    date: "2026-12-13",
    authors: [{ name: "Łukasz Żółć" }],
  };
  await writeCards(dir, [{ ...post, title: "Do β waves change at 90°?" }]);
  await assert.rejects(
    writeCards(dir, [{ ...post, title: "Brain waves 脳" }]),
    /cannot draw "脳"/,
  );
});
