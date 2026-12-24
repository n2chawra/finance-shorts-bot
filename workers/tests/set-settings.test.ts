import assert from "node:assert/strict";
import { test } from "node:test";

import { applyChannelPatch, applyPatch } from "../set-settings.ts";
import { DEFAULT_SETTINGS } from "../lib/settings.ts";

const STORED = { uploadTimes: ["12:37", "19:07"], agents: { paused: false, research: true, improver: true, dashboard: true, maxActiveExperiments: 3 } };

test("patches only the given keys, merging objects one level deep", () => {
  const { next, changed } = applyPatch(STORED, { uploadTimes: ["05:37", "12:37", "19:07", "23:37"], agents: { maxActiveExperiments: 5 } });
  assert.deepEqual(next.uploadTimes, ["05:37", "12:37", "19:07", "23:37"]);
  assert.equal(next.agents.maxActiveExperiments, 5);
  assert.equal(next.agents.research, true);
  assert.deepEqual(changed, ["uploadTimes", "agents"]);
});

test("rejects unknown keys and invalid values", () => {
  assert.throws(() => applyPatch(STORED, { nope: 1 } as never), /unknown setting/);
  assert.throws(() => applyPatch(STORED, { uploadTimes: ["25:00"] }));
  assert.throws(() => applyPatch(STORED, { uploadTimes: ["01:00", "02:00", "03:00", "04:00", "05:00"] }));
});

test("a channel patch keeps its other settings and refuses platform-only keys", () => {
  const next = applyChannelPatch(DEFAULT_SETTINGS, { dailyVideoTarget: 2 }, { generationPaused: true, uploadsPaused: true });
  assert.deepEqual(next, { dailyVideoTarget: 2, generationPaused: true, uploadsPaused: true });
  assert.throws(() => applyChannelPatch(DEFAULT_SETTINGS, {}, { agents: {} } as never), /not a channel setting/);
  assert.throws(() => applyChannelPatch(DEFAULT_SETTINGS, {}, { uploadTimes: ["25:00"] }));
});

test("a channel can be made Facebook only, with its run time and no reviewer", () => {
  const patch = { facebookOnly: true, videoRunTime: "20:30", reviewer: false };
  assert.deepEqual(applyChannelPatch(DEFAULT_SETTINGS, {}, patch as never), patch);
  assert.throws(() => applyChannelPatch(DEFAULT_SETTINGS, {}, { videoRunTime: "8pm" } as never));
});
