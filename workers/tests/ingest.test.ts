import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { manifestPaths, newestStamp, queueSlot, readmeSummary, templateIds, topicFor } from "../ingest.ts";
import { Manifest, VIDEO_ID, type ShippedManifest } from "../lib/manifest.ts";

test("every manifest in the repo parses", () => {
  for (const p of manifestPaths()) {
    const m = Manifest.parse(JSON.parse(readFileSync(p, "utf8")));
    assert.match(m.id, VIDEO_ID);
    if (m.status === "qa_passed") {
      assert.equal(m.release.tag, `video-${m.id}`);
      assert.deepEqual(m.checks.map((c) => c.checker), ["number_check", "fact_review", "qa_review"]);
    }
  }
});

const SHIPPED = {
  id: "v-20261013-01", createdAt: "2026-10-13T10:00:00+00:00", status: "qa_passed", template: "quiz_countdown",
  topic: { title: "t", category: "sip" }, title: "A title", description: "d", hashtags: ["#Shorts"], hookStyle: "question",
  cta: "c", seed: 1, style: { palette: "night", genre: "pop", key: "C", bpm: 110 }, durationSec: 48,
  checks: [{ checker: "number_check", passed: true, notes: [] }, { checker: "fact_review", passed: true, notes: [] }, { checker: "qa_review", passed: true, notes: [] }],
  agentRuns: [], release: { tag: "video-v-20261013-01", asset: "video.mp4", uploaded: false },
};

test("a shipped manifest parses; a missing check, an unknown status or a bad id is rejected", () => {
  assert.equal(Manifest.parse(SHIPPED).status, "qa_passed");
  assert.throws(() => Manifest.parse({ ...SHIPPED, checks: SHIPPED.checks.slice(0, 2) }));
  assert.throws(() => Manifest.parse({ ...SHIPPED, status: "published" }));
  assert.throws(() => Manifest.parse({ ...SHIPPED, id: "../etc" }));
});

test("a failed manifest parses without release or checks", () => {
  const m = Manifest.parse({
    id: "v-20261013-09", createdAt: "2026-10-13T10:00:00+00:00", status: "failed", failReason: "QA rejected it twice.",
    template: "quiz_countdown", topic: { title: "t", category: "sip" }, title: "A title", agentRuns: [],
  });
  assert.equal(m.status, "failed");
});

test("templates are found and summarised from their READMEs", () => {
  assert.deepEqual(templateIds(), ["long_story", "short_story"]);
  assert.equal(readmeSummary("# Title\n\nFirst para\nwraps here.\n\nSecond."), "First para wraps here.");
  assert.equal(readmeSummary("# Only a heading"), "");
});

test("long-form ids and urgent priorities parse", () => {
  assert.equal(Manifest.parse({ ...SHIPPED, id: "L-20261017-01", format: "long" }).id, "L-20261017-01");
  const m = Manifest.parse({ ...SHIPPED, priority: { level: "trending", until: "2026-10-19" } });
  assert.equal(m.status === "qa_passed" && m.priority?.level, "trending");
  assert.throws(() => Manifest.parse({ ...SHIPPED, priority: { level: "urgent", until: "2026-10-19" } }));
  assert.throws(() => Manifest.parse({ ...SHIPPED, id: "x-20261017-01" }));
});

test("the animator's grades are optional; a malformed one is dropped, not fatal", () => {
  const anim = { score: 7.4, min: 5, beats: 12, reworked: 4 };
  const m = Manifest.parse({ ...SHIPPED, animation: anim });
  assert.deepEqual(m.status === "qa_passed" && m.animation, anim);
  const old = Manifest.parse(SHIPPED);
  assert.equal(old.status === "qa_passed" && old.animation, undefined);
  const bad = Manifest.parse({ ...SHIPPED, animation: { score: "high", beats: 12 } });
  assert.equal(bad.status === "qa_passed" && bad.animation, undefined);
});

/** A stand-in for the transaction: only the two aggregates queueSlot asks for. */
function fakeTx(min: number | null, max: number | null) {
  return { video: { aggregate: async (q: { _min?: unknown }) => (q._min ? { _min: { queuePosition: min } } : { _max: { queuePosition: max } }) } } as never;
}

test("a trending video jumps to the front of the queue until its trend expires", async () => {
  const base = Manifest.parse(SHIPPED) as ShippedManifest;
  const now = new Date("2026-10-17T06:00:00Z");                    // 11:30 IST on the 17th
  assert.equal(await queueSlot(fakeTx(3, 9), base, now), 10);           // ordinary: at the back
  const hot = { ...base, priority: { level: "trending" as const, until: "2026-10-18" } };
  assert.equal(await queueSlot(fakeTx(3, 9), hot, now), 2);             // in front of position 3
  assert.equal(await queueSlot(fakeTx(null, null), hot, now), 0);       // empty queue
  const stale = { ...hot, priority: { level: "trending" as const, until: "2026-10-16" } };
  assert.equal(await queueSlot(fakeTx(3, 9), stale, now), 10);          // expired: back of the queue
});

test("the newest stamp is picked by time, not by string order across UTC offsets", () => {
  // 01:00+05:30 on the 14th is 19:30Z on the 13th: older than 19:42Z, though it sorts later as text
  assert.equal(newestStamp(["2026-10-13T19:42:29.386511+00:00", "2026-10-14T01:00:00+05:30"]), "2026-10-13T19:42:29.386511+00:00");
  assert.equal(newestStamp([]), null);
});

/** A stand-in for the transaction's topic and video tables (wrk-015). */
function topicTx(rows: Record<string, string>) {
  const topics: { id: string; title: string; category: string; channelId?: string }[] = [{ id: "t-old", title: "old", category: "x" }];
  const tx = {
    video: { findUnique: async ({ where }: { where: { id: string } }) => (rows[where.id] ? { topicId: rows[where.id] } : null) },
    topic: {
      create: async ({ data }: { data: { title: string; category: string; channelId: string } }) => { const t = { id: `t-${topics.length}`, ...data }; topics.push(t); return { id: t.id }; },
      update: async ({ where, data }: { where: { id: string }; data: { title: string; category: string } }) => { Object.assign(topics.find((t) => t.id === where.id)!, data); return { id: where.id }; },
    },
  };
  return { tx: tx as unknown as Parameters<typeof topicFor>[0], topics };
}

test("a resumed video keeps its failed run's Topic row, updated; a new video gets a new row", async () => {
  const a = topicTx({ "L-20261201-11": "t-old" });
  assert.equal(await topicFor(a.tx, { title: "shipped", category: "maps" }, "geo", "L-20261201-11"), "t-old");
  assert.deepEqual(a.topics, [{ id: "t-old", title: "shipped", category: "maps" }]);   // no orphan row
  const b = topicTx({});
  assert.equal(await topicFor(b.tx, { title: "new", category: "maps" }, "geo", null), "t-1");
  assert.equal(b.topics.length, 2);
  // a resume whose row has gone falls back to a new Topic
  const c = topicTx({});
  assert.equal(await topicFor(c.tx, { title: "new", category: "maps" }, "geo", "L-20261201-12"), "t-1");
});
