import assert from "node:assert/strict";
import { test } from "node:test";

import { videoSearchWhere } from "../../apps/dashboard/src/lib/search.ts";

test("the palette's video query leaves out a channel being deleted before taking 20", () => {
  // dd-016: the filter ran after take, so a deleted channel's newest videos crowded older matches out
  const where = videoSearchWhere("gold");
  assert.deepEqual(where.channel, { status: { not: "deleting" } });
  assert.equal(where.deletedAt, null);
});

test("the palette's video query matches title or id, ignoring case", () => {
  assert.deepEqual(videoSearchWhere("v-2026").OR, [
    { title: { contains: "v-2026", mode: "insensitive" } },
    { id: { contains: "v-2026", mode: "insensitive" } },
  ]);
});
