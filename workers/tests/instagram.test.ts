import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";

import { loadConfig } from "../lib/facebook.ts";
import { dueSlot, idPrefix, igCaption } from "../lib/instagram.ts";

test("19:00 is due from 18:30 until 22:00 IST", () => {
  const due = (t: string) => dueSlot("19:00", new Date(`2026-12-22T${t}:00+05:30`))?.day ?? null;
  assert.equal(due("18:29"), null);
  assert.equal(due("18:45"), "2026-12-22");
  assert.equal(due("21:59"), "2026-12-22");
  assert.equal(due("22:00"), null);
  assert.equal(due("00:30"), null);
});

test("a day's Shorts are found by their id", () => assert.equal(idPrefix("2026-12-22"), "v-20261222-"));

test("the caption drops #Shorts and keeps five hashtags, Hindi ones whole", () => {
  assert.equal(igCaption({ title: "T", description: "Body\n\n#Shorts #भारत #b #c #d #e #f #g" }), "T\n\nBody\n\n#भारत #b #c #d #e");
});

test("both Hindi channels post two at 19:00", () => {
  const { pages } = loadConfig(path.resolve(import.meta.dirname, "../.."));
  for (const slug of ["kaise-chalta-hai", "india-maps"]) assert.deepEqual([pages[slug]?.instagram?.time, pages[slug]?.instagram?.perDay], ["19:00", 2]);
});
