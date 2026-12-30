import assert from "node:assert/strict";
import { test } from "node:test";

import { writeDown } from "../lib/db.ts";

/** A client whose first `failures` transactions are refused, as a read-only connection does. */
const fake = (failures: number) => {
  const runs: string[][] = [];
  const db = {
    $executeRaw: (s: TemplateStringsArray) => s.join("?"),
    $transaction: async (all: string[]) => { runs.push(all); if (runs.length <= failures) throw new Error("25006"); },
  };
  return { db: db as never, runs, write: () => (db.$executeRaw`UPDATE x`) as never };
};

test("a record opens its transaction read-write before it writes", async () => {
  const f = fake(0);
  await writeDown(f.db, f.write, 0);
  assert.deepEqual(f.runs, [["SET TRANSACTION READ WRITE", "UPDATE x"]]);
});

test("a refused record is tried again, five times at most", async () => {
  const twice = fake(2);
  await writeDown(twice.db, twice.write, 0);
  assert.equal(twice.runs.length, 3);
  const always = fake(9);
  await assert.rejects(writeDown(always.db, always.write, 0), /25006/);
  assert.equal(always.runs.length, 5);
});
