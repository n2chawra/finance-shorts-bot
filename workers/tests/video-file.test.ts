import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { cpath, videoFile } from "../lib/channels.ts";
import { dropPoints, spokenBeats } from "../lib/retention.ts";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const TECH = "how-tech-and-ai-actually-work-chips-ai-p";
const ID = "v-20261228-21";   // on 21 Nov every other channel's drops had no line or beat

test("a video's file is looked up in its own channel's folder, not the default channel's", () => {
  const file = videoFile(ROOT, TECH, ID, "timeline.json");
  assert.equal(path.relative(ROOT, file), path.join("channels", TECH, "videos", ID, "timeline.json"));
  assert.ok(existsSync(file));
  // what stats.ts did before: cpath looks in the CHANNEL's folder (else the default's), whichever video it is
  const before = process.env.CHANNEL;
  process.env.CHANNEL = "another-channel-slug";
  try {
    assert.equal(existsSync(cpath(ROOT, "videos", ID, "timeline.json")), false);
  } finally {
    if (before === undefined) delete process.env.CHANNEL; else process.env.CHANNEL = before;
  }
});

test("another channel's drop is matched to its beat and spoken line", () => {
  const beats = spokenBeats(JSON.parse(readFileSync(videoFile(ROOT, TECH, ID, "timeline.json"), "utf8")));
  assert.ok(beats.length > 0);
  const curve: [number, number][] = Array.from({ length: 100 }, (_, i) => [(i + 1) / 100, i < 10 ? 1.6 : 1.2]);
  const [d] = dropPoints(curve, 62, beats);
  assert.ok(d && d.beat !== "" && d.line !== "");
});
