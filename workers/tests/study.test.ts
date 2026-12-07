import assert from "node:assert/strict";
import test from "node:test";

import { GeminiUnavailable, generate, parseJson } from "../lib/gemini.ts";
import { cleanSheet, gapReport, measures } from "../lib/sheets.ts";
import { busyRuns, studiedMarkdown, whatToApply } from "../study.ts";

/** A fast one: a figure in frame 0, a new picture every 1.5 s, a character throughout. */
function fast(): unknown {
  const shots = Array.from({ length: 20 }, (_, i) => ({
    start: i * 1.5, end: (i + 1) * 1.5, picture: `shot ${i}`, kind: "character", characters: 1, camera: i % 2 ? "push in" : "static",
    transition: "cut", onScreenText: i < 10 ? "$300M" : "", figureOnScreen: i < 10, motion: 2,
  }));
  return {
    durationSec: 30, artStyle: "flat vector animation", language: "English", narrator: { kind: "AI voice", pace: "fast" },
    captions: { style: "word-by-word", position: "middle" }, music: { present: true, energy: "high" }, sfxPerMinute: 20,
    hook: { firstFrame: "MrBeast next to a pile of cash", firstLine: "MrBeast made 300 million dollars", question: false, subjectNamedAtSec: 0, figureShownAtSec: 0, figureSpokenAtSec: 1.2 },
    shots,
    lines: [{ start: 0, end: 3, words: 9, job: "hook", gist: "names the figure" }, { start: 3, end: 20, words: 50, job: "context", gist: "how" }, { start: 20, end: 28, words: 25, job: "payoff", gist: "the surprise" }],
    ending: { loops: true, cta: "", lastFrame: "cash pile" },
    whyItWorks: ["The figure is on screen in the first frame", "Every sentence gets a new picture"],
  };
}

/** A slow one, like ours on a bad day: one picture every 6 s, no character, the figure at 5 s. */
function slow(): unknown {
  const shots = Array.from({ length: 5 }, (_, i) => ({
    start: i * 6, end: (i + 1) * 6, picture: `board ${i}`, kind: "object", characters: 0, camera: "static", transition: "cut", onScreenText: "label", figureOnScreen: i > 0, motion: 1,
  }));
  return { ...(fast() as object), shots, hook: { firstFrame: "a building", firstLine: "Your savings", question: true, subjectNamedAtSec: 6, figureShownAtSec: 5, figureSpokenAtSec: 5 } };
}

test("measures come from the sheet, not from the model", () => {
  const m = measures(cleanSheet(fast()));
  assert.equal(m.secPerShot, 1.5);
  assert.equal(m.firstFigureSec, 0);
  assert.equal(m.characterShare, 1);
  assert.equal(m.figureShare, 0.5);
});

test("a sheet with unknown labels or times out of order is repaired, not rejected", () => {
  const raw = fast() as { shots: Record<string, unknown>[] };
  raw.shots.reverse();
  raw.shots[0] = { ...raw.shots[0], camera: "dolly zoom", kind: "hologram" };
  const s = cleanSheet(raw);
  assert.equal(s.shots[0]!.start, 0);
  assert.equal(s.shots.at(-1)!.camera, "static");
});

test("a study sends its techniques and script differences to the writer, and its biggest look difference to the weekly loop", () => {
  const theirs = cleanSheet(fast());
  const gaps = gapReport("v-1", "ours", cleanSheet(slow()), [{ id: "theirs", sheet: theirs }], [], new Date()).gaps;
  const a = whatToApply({ id: "s1", title: "MrBeast's money", channel: "Money Doodles" }, theirs, gaps, { challengers: [], history: [] }, "2026-11-13");
  assert.deepEqual(a.writer.slice(0, 2), ["The figure is on screen in the first frame", "Every sentence gets a new picture"]);
  assert.ok(a.writer.some((w) => w.startsWith("Seconds until the first money figure: theirs 0 s, ours 5 s")));
  assert.equal(a.challenger?.id, "study-secPerShot");
  assert.equal(a.challenger?.kind, "look");
  assert.equal(a.challenger?.metric, "heldAfterHook");
  assert.match(a.challenger!.test, /1\.5 s as in "MrBeast's money" \(Money Doodles\), against our 6 s/);
});

test("the same look difference is never queued twice", () => {
  const theirs = cleanSheet(fast());
  const gaps = gapReport("v-1", "ours", cleanSheet(slow()), [{ id: "theirs", sheet: theirs }], [], new Date()).gaps;
  const a = whatToApply({ id: "s2", title: null, channel: null }, theirs, gaps, { challengers: [{ id: "study-secPerShot" }] }, "2026-11-13");
  assert.equal(a.challenger, null);
});

test("with nothing of ours to compare, only the techniques are applied", () => {
  const a = whatToApply({ id: "s3", title: "x", channel: null }, cleanSheet(fast()), [], {}, "2026-11-13");
  assert.equal(a.writer.length, 2);
  assert.equal(a.challenger, null);
});

test("the writer's file lists the newest studies first and tells it to never copy", () => {
  const md = studiedMarkdown([
    { writtenAt: "2026-11-10T00:00:00Z", title: "Old", channel: null, writer: ["old technique"] },
    { writtenAt: "2026-11-13T00:00:00Z", title: "New", channel: "Ch", writer: ["new technique"] },
    { writtenAt: "2026-11-12T00:00:00Z", title: "Empty", channel: null, writer: [] },
  ]);
  assert.ok(md.indexOf("New (Ch)") < md.indexOf("Old"));
  assert.ok(!md.includes("Empty"));
  assert.match(md, /never their words/);
});

test("gemini falls through a busy model and one without free quota", async () => {
  const replies = [new Response("busy", { status: 503 }), new Response("no quota", { status: 429 }), Response.json({ candidates: [{ content: { parts: [{ text: '```json\n{"ok":1}\n```' }] } }], usageMetadata: { totalTokenCount: 42 } })];
  const r = await generate([{ text: "hi" }], { key: "k", models: ["a", "b", "c"], busyTries: 1, sleep: async () => {}, fetchImpl: (async () => replies.shift()!) as typeof fetch });
  assert.equal(r.model, "c");
  assert.deepEqual(parseJson(r.text), { ok: 1 });
});

test("when every model is out of free quota it stops instead of paying", async () => {
  await assert.rejects(generate([{ text: "hi" }], { key: "k", models: ["a", "b"], sleep: async () => {}, fetchImpl: (async () => new Response('{"quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"}', { status: 429 })) as typeof fetch }),
    (e: unknown) => e instanceof GeminiUnavailable && e.quota && !e.busy);
});

test("when every model stays busy it tries whole rounds again, then says busy (not failed)", async () => {
  let calls = 0;
  const waits: number[] = [];
  await assert.rejects(generate([{ text: "hi" }], { key: "k", models: ["a", "b"], busyTries: 2, rounds: 3, random: () => 0.5,
    sleep: async (ms) => { waits.push(ms); }, fetchImpl: (async () => { calls++; return new Response("high demand", { status: 503 }); }) as typeof fetch }),
    (e: unknown) => e instanceof GeminiUnavailable && e.busy && !e.quota);
  assert.equal(calls, 2 * 2 * 3);
  assert.ok(waits.includes(90_000) && waits.includes(180_000));
});

test("a busy spell that passes is waited out with growing waits", async () => {
  const replies = [new Response("busy", { status: 503 }), new Response("busy", { status: 503 }), new Response('{"retryDelay":"7s"}', { status: 429 }),
    Response.json({ candidates: [{ content: { parts: [{ text: "{}" }] } }] })];
  const waits: number[] = [];
  const r = await generate([{ text: "hi" }], { key: "k", models: ["a"], random: () => 0.5, sleep: async (ms) => { waits.push(ms); }, fetchImpl: (async () => replies.shift()!) as typeof fetch });
  assert.equal(r.model, "a");
  assert.deepEqual(waits, [10_000, 20_000, 7_000]);
});

test("a bad request is not called busy", async () => {
  await assert.rejects(generate([{ text: "hi" }], { key: "k", models: ["a"], sleep: async () => {}, fetchImpl: (async () => new Response("bad", { status: 400 })) as typeof fetch }),
    (e: unknown) => e instanceof GeminiUnavailable && !e.busy && !e.quota);
});

test("busy runs are counted from the reason kept on the study", () => {
  assert.equal(busyRuns(null), 0);
  assert.equal(busyRuns("Gemini couldn't watch it: ... This model is currently experiencing high demand ..."), 1);
  assert.equal(busyRuns("Gemini was busy (high demand) on 3 runs; it tries again at the next run"), 3);
});

// ---------------- animation craft: moments, techniques, answer (sheet v2) ----------------
import { entranceOf, measuresFromTimeline } from "../lib/sheets.ts";

test("an old sheet without answer, moments or techniques still parses, with null craft measures", () => {
  const s = cleanSheet(fast());
  assert.deepEqual([s.answer, s.moments, s.techniques], [[], [], []]);
  const m = measures(s);
  assert.equal(m.momentsPerLine, null);
  assert.equal(m.animatedEntranceShare, null);
});

test("craft measures from a sheet's moments", () => {
  const raw = fast() as Record<string, unknown>;
  raw.lines = [{ start: 0, end: 5, words: 12, job: "hook", gist: "a" }, { start: 5, end: 10, words: 12, job: "context", gist: "b" }];
  raw.moments = [
    { at: 1, word: "border", thing: "a border", event: "draws on", entrance: "draw-on", camera: "static" },
    { at: 2, word: "map", thing: "a map", event: "appears", entrance: "pop", camera: "push in" },
    { at: 3, word: "city", thing: "a dot", event: "turns into a city", entrance: "morph", camera: "zoom-through" },
    { at: 4, word: "x", thing: "x", event: "x", entrance: "wobble", camera: "nope" }, // bad enums are caught
    "junk", // dropped
  ];
  raw.techniques = [{ id: "Border Draws On!", name: "n", when: "when a border changes", how: "stroke 0.4 s", area: "map", seenAt: [1] }];
  const s = cleanSheet(raw);
  assert.equal(s.moments.length, 4);
  assert.equal(s.moments[3]!.entrance, "none");
  assert.equal(s.techniques[0]!.id, "border-draws-on");
  const m = measures(s);
  assert.equal(m.momentsPerLine, 2);
  assert.equal(m.animatedEntranceShare, 0.5);
  assert.equal(m.wordSyncShare, 0.5);
  assert.equal(m.morphShare, round2(1 / 24));
  assert.equal(m.momentsPerMin, 8);
});
const round2 = (x: number) => Math.round(x * 100) / 100;

test("measuresFromTimeline reads our timeline.json exactly; an unknown shape gives {}", () => {
  assert.deepEqual(measuresFromTimeline(null), {});
  assert.deepEqual(measuresFromTimeline({ beats: "x" }), {});
  const tl = {
    fps: 30, durationInFrames: 180,
    beats: [
      { id: "hook", scene: "directed", from: 0, frames: 90, transition: "cut", say: "The river draws a border.",
        params: { moments: [{ at: "river", what: "the river draws itself down the map" }, { at: "border", what: "a flag pops up" }] },
        events: { start: 0, river: 15, border: 60 },
        voice: { start: 6, words: [{ w: "The", s: 0, e: 0.2 }, { w: "river", s: 0.2, e: 0.6 }, { w: "draws", s: 0.6, e: 1 }, { w: "a", s: 1, e: 1.1 }, { w: "border.", s: 1.1, e: 1.8 }] } },
      { id: "end", scene: "directed", from: 90, frames: 90, transition: "match", say: "It grows.",
        params: { moments: [{ at: "grows", what: "the city grows" }] }, events: { grows: 30 },
        voice: { start: 0, words: [{ w: "It", s: 0, e: 0.3 }, { w: "grows.", s: 0.3, e: 1 }] } },
    ],
  };
  const m = measuresFromTimeline(tl);
  assert.equal(m.durationSec, 6);
  assert.equal(m.shots, 2);
  assert.equal(m.secPerShot, 3);
  assert.equal(m.momentsPerLine, 1.5);
  assert.equal(m.animatedEntranceShare, round2(2 / 3));
  assert.equal(m.wordSyncShare, 1);
  assert.equal(m.morphShare, round2(1 / 4));
  assert.equal(m.momentsPerMin, 30);
  assert.equal(entranceOf("the camera pulls back"), "none");
});
