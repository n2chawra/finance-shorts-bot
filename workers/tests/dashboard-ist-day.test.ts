import assert from "node:assert/strict";
import test from "node:test";

import { istDay } from "../../apps/dashboard/src/lib/format.ts";
import { isRecent } from "../../apps/dashboard/src/lib/recent.ts";
import { upcomingSlots } from "../../apps/dashboard/src/lib/slots.ts";

// The dashboard's one IST-day helper (auditor 2026-12-02, dui-q02): the seven local copies it replaced took a
// Date, a timestamp in ms or an ISO string, and all must keep giving the same day.
test("istDay gives the IST day of a Date, a timestamp in ms and an ISO string", () => {
  const justAfterMidnightIst = Date.parse("2026-11-30T18:31:00Z"); // 00:01 IST on 1 Dec
  const justBefore = Date.parse("2026-11-30T18:29:00Z"); // 23:59 IST on 30 Nov
  assert.equal(istDay(new Date(justAfterMidnightIst)), "2026-12-01");
  assert.equal(istDay(justAfterMidnightIst), "2026-12-01");
  assert.equal(istDay("2026-11-30T18:31:00Z"), "2026-12-01");
  assert.equal(istDay(justBefore), "2026-11-30");
  assert.equal(istDay(new Date(justBefore)), "2026-11-30");
  // the "+5:30 then toISOString" copies (slots, posting plan, sample agents) agree everywhere
  for (let ms = Date.parse("2026-12-31T00:00:00Z"); ms < Date.parse("2027-01-02T00:00:00Z"); ms += 7 * 60_000) {
    assert.equal(istDay(ms), new Date(ms + 330 * 60_000).toISOString().slice(0, 10));
  }
});

test("isRecent and nextSlots keep their IST day boundaries", () => {
  const now = Date.parse("2026-12-01T18:45:00Z"); // 00:15 IST on 2 Dec
  assert.equal(isRecent("2026-12-01", now), true); // yesterday in IST
  assert.equal(isRecent("2026-11-30", now), false);
  const slots = upcomingSlots(now, ["07:30", "00:10"], 3);
  assert.deepEqual(slots.map((s) => new Date(s).toISOString()),
    ["2026-12-02T02:00:00.000Z", "2026-12-02T18:40:00.000Z", "2026-12-03T02:00:00.000Z"]);
});
