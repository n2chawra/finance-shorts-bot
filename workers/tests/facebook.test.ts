import assert from "node:assert/strict";
import { test } from "node:test";

import { caption, captionMatches, dueSlots } from "../lib/facebook.ts";

test("a slot is due from its time until 3 hours later", () => {
  const times = ["13:00", "20:30"];
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T07:29:00Z")), []);              // 12:59 IST
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T07:45:00Z")), ["2026-12-14 13:00"]);
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T10:45:00Z")), []);              // 16:15 IST
  assert.deepEqual(dueSlots(times, new Date("2026-12-14T16:00:00Z")), ["2026-12-14 20:30"]); // 21:30 IST
  assert.deepEqual(dueSlots(["23:30"], new Date("2026-12-14T19:00:00Z")), ["2026-12-14 23:30"]); // 00:30 next day
});

test("a hand-posted Reel matches its Short by title, in Hindi too", () => {
  const title = "Bijli ke taar (बिजली के तार) हमेशा ढीले क्यों छोड़े जाते हैं, कोई इन्हें कसता क्यों नहीं?";
  assert.ok(captionMatches(`${title}\nPower lines in 3D: metal grows longer…`, title));
  assert.ok(!captionMatches("Something else entirely", title));
  assert.ok(!captionMatches("Hi", "Hi"));
  // hand-posted: the YouTube description, not the title
  const desc = "Bijli ke taar (बिजली के तार) हमेशा ढीले क्यों छोड़े जाते हैं, कोई इन्हें कसता क्यों नहीं? Power lines in 3D";
  assert.ok(captionMatches(`${desc.slice(0, 80)}… See more`, "Bijli ke taar hamesha dheele kyon latakte hain? (3D)", desc));
});

test("the caption drops the Shorts tag", () => {
  const c = caption({ title: "T", description: "Body\n\n#Shorts #maps" });
  assert.equal(c, "T\n\nBody\n\n#maps");
});
