import assert from "node:assert/strict";
import test from "node:test";

import { picksToClear, queueNumber } from "../../apps/dashboard/src/lib/queue-order.ts";

test("a pick dragged down the list is cleared, so the drag sticks", () => {
  assert.deepEqual(picksToClear([
    { id: "a", format: "short", picked: false },
    { id: "p", format: "short", picked: true },
    { id: "L", format: "long", picked: false },
  ]), ["p"]);
});

test("a pick still first of its format is kept; each format has its own first", () => {
  assert.deepEqual(picksToClear([
    { id: "L", format: "long", picked: true },
    { id: "p", format: "short", picked: true },
    { id: "a", format: "short", picked: false },
  ]), []);
  assert.deepEqual(picksToClear([]), []);
});

test("a video's queue number counts only its own format, in pick-first order (dui-009)", () => {
  const q = [
    { id: "v-1", format: "short" }, { id: "L-1", format: "long" }, { id: "v-2", format: "short" },
    { id: "L-2", format: "long" }, { id: "v-3", format: "short" },
  ];
  assert.equal(queueNumber(q, "v-1"), 1);
  assert.equal(queueNumber(q, "v-3"), 3);
  assert.equal(queueNumber(q, "L-1"), 1);
  assert.equal(queueNumber(q, "L-2"), 2); // the global queuePosition would say 4
  assert.equal(queueNumber(q, "gone"), null);
});
