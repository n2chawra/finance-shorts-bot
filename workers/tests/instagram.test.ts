import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { loadConfig } from "../lib/facebook.ts";
import { UPLOAD_GOES, dueSlot, igCaption, madeSince, uploadReel } from "../lib/instagram.ts";

test("19:00 is due from 18:30 until 22:00 IST", () => {
  const due = (t: string) => dueSlot("19:00", new Date(`2026-12-22T${t}:00+05:30`))?.day ?? null;
  assert.equal(due("18:29"), null);
  assert.equal(due("18:45"), "2026-12-22");
  assert.equal(due("21:59"), "2026-12-22");
  assert.equal(due("22:00"), null);
  assert.equal(due("00:30"), null);
});

test("a day's Shorts are those made since 19:00 the day before, whatever their id says", () => {
  const since = madeSince("19:00", "2026-12-27");
  assert.equal(since.toISOString(), "2026-12-26T13:30:00.000Z");
  assert.ok(new Date("2026-12-26T23:26:35Z") > since);   // v-20261226-73, made by the run that began at 21:45 on the 26th
  assert.ok(new Date("2026-12-26T07:24:59Z") < since);   // v-20261226-72 went out on the 26th
});

test("the caption drops #Shorts and keeps five hashtags, Hindi ones whole", () => {
  assert.equal(igCaption({ title: "T", description: "Body\n\n#Shorts #भारत #b #c #d #e #f #g" }), "T\n\nBody\n\n#भारत #b #c #d #e");
});

test("Kaise Chalta Hai posts two at 19:00", () => {
  const { pages } = loadConfig(path.resolve(import.meta.dirname, "../.."));
  for (const slug of ["kaise-chalta-hai"]) assert.deepEqual([pages[slug]?.instagram?.time, pages[slug]?.instagram?.perDay], ["19:00", 2]);
});

/** Runs an upload against a pretend Instagram: `uploads` says whether each go is taken, `status` what a refused container holds. */
async function pretend(uploads: boolean[], status: string, made: unknown = null): Promise<{ id: string; goes: number }> {
  const real = globalThis.fetch, file = path.join(mkdtempSync(path.join(tmpdir(), "igt-")), "v.mp4");
  let n = 0, goes = 0;
  writeFileSync(file, "video");
  globalThis.fetch = (async (url: string | URL | Request) => {
    const u = String(url);
    if (u.includes("rupload")) return uploads[goes++] ? Response.json({ success: true }) : Response.json({ debug_info: { message: "Request processing failed" } }, { status: 400 });
    if (u.endsWith("/media")) return made ? Response.json(made, { status: 400 }) : Response.json({ id: `c${++n}` });
    return Response.json({ status_code: status });
  }) as typeof fetch;
  try { return { id: await uploadReel(loadConfig(path.resolve(import.meta.dirname, "../..")), "1", "t", file, "c", async () => {}), goes }; } finally { globalThis.fetch = real; }
}

test("a refused upload is sent again into a new container", async () => {
  assert.deepEqual(await pretend([false, false, true], "IN_PROGRESS"), { id: "c3", goes: 3 });
});
test("a container that kept the video despite the refusal is used", async () => {
  assert.deepEqual(await pretend([false], "FINISHED"), { id: "c1", goes: 1 });
});
test("it stops after its goes, and at once on a token problem", async () => {
  await assert.rejects(pretend([], "IN_PROGRESS"), new RegExp(`400 Request processing failed \\(${UPLOAD_GOES} uploads refused\\)`));
  await assert.rejects(pretend([], "", { error: { message: "expired", code: 190 } }), /expired \(code 190\)$/);
});
