import { test } from "node:test";
import assert from "node:assert/strict";

import { eachLimit, stalestFirst } from "../lib/stats-order.ts";

// 11 Dec 2026: the 10-minute stats job reached four channels a run, always the same four, so India Maps and
// Kaise Chalta Hai kept 8 Dec's Analytics. The stalest channel now goes first.
test("stats go to the channel refreshed longest ago first", () => {
  const ch = ["geo", "tech", "craze", "disaster", "india", "kaise"].map((id) => ({ id }));
  const at: Record<string, string> = {
    geo: "2026-12-11T09:19:31Z", tech: "2026-12-11T09:21:50Z", craze: "2026-12-11T09:24:20Z",
    disaster: "2026-12-10T18:24:00Z", india: "2026-12-08T11:05:38Z", kaise: "2026-12-08T11:06:10Z",
  };
  assert.deepEqual(stalestFirst(ch, (id) => at[id]).map((c) => c.id), ["india", "kaise", "disaster", "geo", "tech", "craze"]);
  // a channel never refreshed (or with an unreadable stamp) goes before all; ties keep the given order
  assert.deepEqual(stalestFirst(ch.slice(0, 3), (id) => (id === "tech" ? null : id === "craze" ? "garbage" : at.geo)).map((c) => c.id), ["tech", "craze", "geo"]);
  assert.deepEqual(stalestFirst([], () => null), []);
});

test("eachLimit runs every item, never more than the limit at once", async () => {
  let running = 0, peak = 0;
  const done: number[] = [];
  await eachLimit([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
    running++; peak = Math.max(peak, running);
    await new Promise((r) => setTimeout(r, 5 * (n % 3)));
    done.push(n);
    running--;
  });
  assert.equal(peak, 3);
  assert.deepEqual([...done].sort(), [1, 2, 3, 4, 5, 6, 7]);
  await eachLimit([], 4, async () => { throw new Error("never called"); });
  let one = 0;
  await eachLimit([1], 4, async () => { one++; });
  assert.equal(one, 1);
});
