import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { analyticsWrittenAt, exportsAnalytics } from "../ingest.ts";

// GitHub starts the 6-hourly Ingest cron at random hours (13-14 Dec: 21:48 UTC, then 14:19 UTC), so for days on end no
// scheduled run lands in the 16-22 UTC window and analytics.json (the AI analysis, the category verdicts) goes stale.
test("a scheduled run outside the evening window still rebuilds analytics.json once it is a day old", () => {
  const sched = { GITHUB_EVENT_NAME: "schedule" };
  const morning = new Date("2026-12-14T10:25:00Z");
  assert.equal(exportsAnalytics(sched, morning, "2026-12-13T09:00:00.000Z"), true);   // 25 h old
  assert.equal(exportsAnalytics(sched, morning, null), true);                         // never stamped
  assert.equal(exportsAnalytics(sched, morning, "not a date"), true);
  assert.equal(exportsAnalytics(sched, morning, "2026-12-13T21:48:00.000Z"), false);  // 12.6 h old: wait
  assert.equal(exportsAnalytics(sched, new Date("2026-12-14T16:25:00Z"), "2026-12-14T15:00:00.000Z"), true);  // the evening run as before
  assert.equal(exportsAnalytics({ GITHUB_EVENT_NAME: "push" }, morning, null), false);  // pushes never
});

test("analytics.json carries when it was written; a missing or unstamped file reads as null", () => {
  const root = mkdtempSync(path.join(tmpdir(), "an-age-"));
  const file = path.join(root, "analytics.json");
  assert.equal(analyticsWrittenAt(file), null);
  writeFileSync(file, JSON.stringify({ note: "x", videos: [] }));
  assert.equal(analyticsWrittenAt(file), null);
  writeFileSync(file, "{broken");
  assert.equal(analyticsWrittenAt(file), null);
  mkdirSync(path.join(root, "m"));
  writeFileSync(path.join(root, "m", "analytics.json"), JSON.stringify({ writtenAt: "2026-12-14T16:30:00.000Z", videos: [] }));
  assert.equal(analyticsWrittenAt(path.join(root, "m", "analytics.json")), "2026-12-14T16:30:00.000Z");
});
