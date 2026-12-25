import assert from "node:assert/strict";
import test from "node:test";

import { fmtDayKey } from "../../apps/dashboard/src/lib/format.ts";
import { feedbackToShow } from "../../apps/dashboard/src/lib/recent.ts";

test("fmtDayKey reads a day key, a full timestamp as its IST day, and never throws", () => {
  assert.equal(fmtDayKey("2026-11-13"), "13 Nov");
  // agents write writtenAt as a full timestamp; this threw RangeError and blanked the Growth page
  assert.equal(fmtDayKey("2026-11-08T17:45:00Z"), "8 Nov");
  assert.equal(fmtDayKey("2026-11-08T19:00:00Z"), "9 Nov"); // 00:30 IST the next day
  assert.equal(fmtDayKey("soon"), "soon");
});

test("the Feedback page keeps every open note and only recent answered ones", () => {
  const now = Date.parse("2026-11-12T16:00:00Z");
  const notes = [
    { id: "old-open", status: "open", createdAt: "2026-11-05T10:00:00Z", addressedAt: null },
    { id: "reopened", status: "open", createdAt: "2026-11-01T10:00:00Z", addressedAt: null },
    { id: "old-answered", status: "addressed", createdAt: "2026-11-01T10:00:00Z", addressedAt: "2026-11-02T10:00:00Z" },
    { id: "new-answered", status: "addressed", createdAt: "2026-11-01T10:00:00Z", addressedAt: "2026-11-12T10:00:00Z" },
  ];
  assert.deepEqual(feedbackToShow(notes, now).map((n) => n.id), ["old-open", "reopened", "new-answered"]);
});
