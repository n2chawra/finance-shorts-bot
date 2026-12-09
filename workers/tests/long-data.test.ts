import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { chaptersOf, manifestPaths } from "../ingest.ts";
import { descriptionChapters, videoChapters } from "../lib/chapters.ts";
import { LAUNCH_POINTS, launchCurve, launchDone, launchUploadsWhere } from "../lib/launch.ts";
import { Manifest } from "../lib/manifest.ts";

const DESC = "What it covers.\n\nChapters:\n0:00 Two chips\n0:37 The rack\n1:32 The package\n1:02:03 Further out\n\nSources: NVIDIA.\nNot advice.";

test("a description's chapter list is read in seconds, and stops at the first other line", () => {
  assert.deepEqual(descriptionChapters(DESC), [
    { title: "Two chips", startSec: 0 }, { title: "The rack", startSec: 37 },
    { title: "The package", startSec: 92 }, { title: "Further out", startSec: 3723 },
  ]);
  assert.deepEqual(descriptionChapters("0:00 - Intro\n2:05 — The end"), [{ title: "Intro", startSec: 0 }, { title: "The end", startSec: 125 }]);
});

test("no list, one line, a list not starting at 0:00 or not ascending gives none", () => {
  assert.deepEqual(descriptionChapters("Just words."), []);
  assert.deepEqual(descriptionChapters(null), []);
  assert.deepEqual(descriptionChapters("0:00 Intro"), []);
  assert.deepEqual(descriptionChapters("0:30 A\n1:00 B"), []);
  assert.deepEqual(descriptionChapters("0:00 A\n2:00 B\n1:00 C"), []);
});

test("the timeline sharpens the starts only when it lists the same chapters", () => {
  const tl = [{ title: "Intro", start: 0 }, { title: "THE RACK", start: 37.6 }, { title: "x", start: 92.4 }, { title: "y", start: 3723.9 }];
  assert.deepEqual(videoChapters(DESC, tl), [
    { title: "Two chips", startSec: 0 }, { title: "The rack", startSec: 37.6 },
    { title: "The package", startSec: 92.4 }, { title: "Further out", startSec: 3723.9 },
  ]);
  // "Intro" alone (directed long videos before 2026-12-02), another count or far-off starts: the description's
  assert.deepEqual(videoChapters(DESC, [{ title: "Intro", start: 0 }]).map((c) => c.startSec), [0, 37, 92, 3723]);
  assert.deepEqual(videoChapters(DESC, [...tl.slice(0, 3), { title: "y", start: 3800 }]).map((c) => c.startSec), [0, 37, 92, 3723]);
  assert.deepEqual(videoChapters(DESC, "not a list").length, 4);
  // no list in the description: the timeline's real chapters, else none
  assert.deepEqual(videoChapters("words", tl.slice(0, 2)), [{ title: "Intro", startSec: 0 }, { title: "THE RACK", startSec: 37.6 }]);
  assert.deepEqual(videoChapters("words", [{ title: "Intro", start: 0 }]), []);
});

test("every shipped long video in the repo has chapters, in order from 0, inside the video", () => {
  let n = 0;
  for (const p of manifestPaths()) {
    const m = Manifest.parse(JSON.parse(readFileSync(p, "utf8")));
    if (m.status !== "qa_passed" || m.format !== "long") continue;
    const ch = chaptersOf(path.dirname(p), m.description);
    assert.ok(ch.length >= 2, `${m.id} has no chapters`);
    assert.equal(ch[0]!.startSec, 0);
    ch.forEach((c, i) => {
      assert.ok(c.title.length > 0);
      if (i) assert.ok(c.startSec > ch[i - 1]!.startSec, `${m.id} chapter ${i} out of order`);
    });
    assert.ok(ch[ch.length - 1]!.startSec < m.durationSec, `${m.id} chapter past the end`);
    n++;
  }
  assert.ok(n > 0);
});

const PUB = new Date("2026-12-01T10:30:00Z");
const at = (h: number) => new Date(PUB.getTime() + h * 3_600_000);

test("a launch curve interpolates missing hours, starts at 0 and stops at the last snapshot", () => {
  // snapshots at 1.5 h, 3.5 h and 5.5 h after publish (hour starts are on the half hour here)
  const curve = launchCurve(PUB, [{ hour: at(1.5), views: 30 }, { hour: at(3.5), views: 70 }, { hour: at(5.5), views: 110 }]);
  assert.deepEqual(curve, [0, 20, 40, 60, 80, 100]);
});

test("the publish hour's reading is hour 0, dips are flattened, the curve never goes down", () => {
  const curve = launchCurve(PUB, [{ hour: at(-0.5), views: 12 }, { hour: at(0.5), views: 50 }, { hour: at(1.5), views: 45 }, { hour: at(2.5), views: 80 }]);
  assert.deepEqual(curve, [12, 50, 65]);
  for (let i = 1; i < curve.length; i++) assert.ok(curve[i]! >= curve[i - 1]!);
  assert.deepEqual(launchCurve(PUB, []), []);
  assert.deepEqual(launchCurve(PUB, [{ hour: at(-0.5), views: 3 }]), [3]);
});

test("a launch curve has at most 73 points, hour 72 included, and is then done", () => {
  const snaps = Array.from({ length: 100 }, (_, h) => ({ hour: at(h), views: h * 10 }));
  const curve = launchCurve(PUB, snaps);
  assert.equal(curve.length, LAUNCH_POINTS);
  assert.equal(curve[72], 720);
  assert.ok(launchDone(curve));
  assert.ok(!launchDone(curve.slice(0, 72)));
  assert.ok(!launchDone(null));
});

test("launch curves are filled for long uploads public in the last 7 days", () => {
  const now = new Date("2026-12-09T12:00:00Z");
  const w = launchUploadsWhere(now) as { publishAt: { gte: Date; lte: Date }; video: { format: { in: string[] } } };
  assert.equal(w.publishAt.lte, now);
  assert.equal(now.getTime() - w.publishAt.gte.getTime(), 7 * 86_400_000);
  assert.deepEqual(w.video.format.in, ["long"]);
});
