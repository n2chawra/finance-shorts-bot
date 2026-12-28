import assert from "node:assert/strict";
import { test } from "node:test";

import { health } from "../lib/health.ts";
import { noShortQueue, quietHoursOf } from "../watchdog.ts";

// owner, 2026-12-28: The Why Atlas makes long videos only (dailyVideoTarget 0)
test("a channel with its Shorts off raises no empty-queue alarm", () => {
  assert.equal(noShortQueue({ dailyVideoTarget: 0 }, false), true);
  assert.equal(noShortQueue({ dailyVideoTarget: 2 }, false), false);
  assert.equal(noShortQueue({ dailyVideoTarget: 2 }, true), true);
  assert.deepEqual([quietHoursOf({ dailyVideoTarget: 0 }, false), quietHoursOf({ dailyVideoTarget: 1 }, true), quietHoursOf({ dailyVideoTarget: 2 }, false)], [96, 36, 26]);
  const h = health({ channel: "c", name: "Chan", status: "active", queuedShorts: 0, shortsPostedPerDay: 0, weeks: [], usageMinutes: 0, allUsageMinutes: 0, critical: [] });
  assert.equal(h.bufferDays, null);
  assert.deepEqual(h.notices, []);
});
