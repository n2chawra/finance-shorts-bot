import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { loadConfig } from "../lib/facebook.ts";
import {
  STALE_CLAIM_MS, PublishError, actionFor, daysToRead, duePosts, findPublished, hasWork, isDue, kindOn, maybeAccepted, parseDay, publishItem,
  slotDate, slotOf, socialDayOf, socialMetrics, type SocialItem,
} from "../lib/social.ts";
import { claim } from "../social.ts";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const cfg = loadConfig(ROOT);
const PAGE = cfg.pages["kaise-chalta-hai"]!;
const ist = (s: string) => slotDate(s);
const item = (over: Partial<SocialItem> = {}): SocialItem => ({ id: "S-20261219-kch-1", kind: "post", format: "cutaway", slot: "2026-12-19 09:00", title: "A dam",
  caption: "Caption", alt: "", images: ["S-20261219-kch-1-1.jpg"], passed: true, ...over });

test("a time before 09:00 belongs to the next calendar date", () => {
  assert.equal(slotOf("2026-12-19", "18:30"), "2026-12-19 18:30");
  assert.equal(slotOf("2026-12-19", "09:00"), "2026-12-19 09:00");
  assert.equal(slotOf("2026-12-19", "08:30"), "2026-12-20 08:30");
  assert.equal(slotOf("2026-12-31", "00:00"), "2027-01-01 00:00");
  assert.equal(socialDayOf(ist("2026-12-20 08:59")), "2026-12-19");
  assert.equal(socialDayOf(ist("2026-12-20 09:00")), "2026-12-20");
});

test("a slot is due for 3 hours, across the day's edge too", () => {
  assert.equal(isDue("2026-12-19 09:00", ist("2026-12-19 08:59")), false);
  assert.equal(isDue("2026-12-19 09:00", ist("2026-12-19 11:59")), true);
  assert.equal(isDue("2026-12-19 09:00", ist("2026-12-19 12:00")), false);
  assert.deepEqual(daysToRead(ist("2026-12-20 10:00")), ["2026-12-19", "2026-12-20"]);   // 08:30 is yesterday's, 09:00 today's
  assert.deepEqual(daysToRead(ist("2026-12-20 03:40")), ["2026-12-19"]);
});

test("every Page has the contract's slots", () => {
  for (const p of Object.values(cfg.pages).filter((x) => x.social)) {   // a Page without `social` posts Reels only
    assert.equal(p.social?.posts.times.length, 2);
    for (const t of [...p.social!.posts.times, p.social!.stories.quiz, p.social!.stories.fact, p.social!.stories.answer]) assert.equal(socialDayOf(ist(slotOf("2026-12-19", t))), "2026-12-19");
    const s = p.social!.stories;
    assert.ok(slotOf("2026-12-19", s.quiz) < slotOf("2026-12-19", s.answer), `${p.name}: the answer comes after its quiz`);
  }
});

test("the day file: bad items are named and left out, the rest stay", () => {
  const raw = { version: 1, channel: "kaise-chalta-hai", day: "2026-12-19", release: "social-2026-12-19", items: [
    item(), item({ id: "S-20261219-kch-2", caption: " " }), item({ id: "S-20261219-kch-3", kind: "story", images: ["a.jpg", "b.jpg"] }),
    item({ id: "S-20261218-kch-4" }), item({ id: "S-20261219-kch-5", slot: "2026-12-20 09:00" }), item(),
    item({ id: "S-20261219-kch-6", kind: "story", format: "answer" }), item({ id: "S-20261219-kch-7", images: ["../../x.jpg"] }),
  ] };
  const f = parseDay(raw, "kaise-chalta-hai", "2026-12-19");
  assert.deepEqual(f.items.map((x) => x.id), ["S-20261219-kch-1"]);
  assert.equal(f.problems.length, 7);
  assert.match(f.problems[0]!, /kch-2.*caption/);
  assert.throws(() => parseDay(raw, "india-maps", "2026-12-19"));
  assert.throws(() => parseDay({ ...raw, release: undefined }, "kaise-chalta-hai", "2026-12-19"));
});

test("off in the config or on the dashboard: nothing goes out", () => {
  assert.equal(kindOn(PAGE, null, "post"), true);
  assert.equal(kindOn(PAGE, { socialPosts: null, socialStories: null }, "story"), true);
  assert.equal(kindOn(PAGE, { socialPosts: false }, "post"), false);
  assert.equal(kindOn(PAGE, { socialPosts: false }, "story"), true);
  assert.equal(kindOn(PAGE, { socialStories: false }, "story"), false);
  const off = { ...PAGE, social: { ...PAGE.social!, posts: { ...PAGE.social!.posts, enabled: false } } };
  assert.equal(kindOn(off, { socialPosts: true }, "post"), false);
  assert.equal(kindOn({ ...PAGE, social: undefined }, null, "post"), false);
});

test("only passed, switched-on items are due, and an answer only with its quiz", () => {
  const now = ist("2026-12-19 22:00"), slot = "2026-12-19 21:00";
  const answer = item({ id: "S-20261219-kch-5", kind: "story", format: "answer", slot, quizOf: "S-20261219-kch-3" });
  const all = [item({ slot, passed: false }), item({ id: "S-20261219-kch-2", slot }), answer];
  assert.deepEqual(duePosts(all, now, () => true, new Set()).due.map((x) => x.id), ["S-20261219-kch-2"]);
  assert.deepEqual(duePosts(all, now, () => true, new Set(["S-20261219-kch-3", "S-20261219-kch-2"])).due.map((x) => x.id), ["S-20261219-kch-5"]);
  assert.deepEqual(duePosts(all, now, (k) => k === "story", new Set(["S-20261219-kch-3"])).due.map((x) => x.id), ["S-20261219-kch-5"]);
});

test("what a row means for the next run: never a blind retry after an unclear answer", () => {
  const now = new Date("2026-12-19T06:00:00Z"), claimedAt = new Date(now.getTime() - 60_000), old = new Date(now.getTime() - STALE_CLAIM_MS);
  assert.equal(actionFor(null, now), "new");
  assert.equal(actionFor({ state: "posted", tries: 1, claimedAt }, now), "done");
  assert.equal(actionFor({ state: "posting", tries: 1, claimedAt }, now), "wait");
  assert.equal(actionFor({ state: "posting", tries: 1, claimedAt: old }, now), "lookup");
  assert.equal(actionFor({ state: "unsure", tries: 1, claimedAt }, now), "lookup");
  assert.equal(actionFor({ state: "failed", tries: 2, claimedAt }, now), "retry");
  assert.equal(actionFor({ state: "failed", tries: 3, claimedAt }, now), "done");
  assert.equal(maybeAccepted(400, { code: 100 }), false);
  assert.equal(maybeAccepted(400, { code: 2 }), true);
  assert.equal(maybeAccepted(500, { code: 100 }), true);
  assert.equal(maybeAccepted(200, null), true);
});

test("a run goes on only for a due item that isn't out, or a post whose fate isn't known", () => {
  const now = new Date("2026-12-19T06:00:00Z"), claimedAt = new Date(now.getTime() - 60_000), old = new Date(now.getTime() - STALE_CLAIM_MS);
  const row = (id: string, state: string, at = claimedAt, tries = 1) => ({ id, state, tries, claimedAt: at });
  assert.equal(hasWork([], [], now), false);
  assert.equal(hasWork([{ id: "a" }], [], now), true);                                  // never tried
  assert.equal(hasWork([{ id: "a" }], [row("a", "posted")], now), false);
  assert.equal(hasWork([{ id: "a" }, { id: "b" }], [row("a", "posted")], now), true);
  assert.equal(hasWork([{ id: "a" }], [row("a", "failed", old, 3)], now), true);        // out of tries: the run says so
  assert.equal(hasWork([], [row("z", "unsure")], now), true);                           // whatever its slot
  assert.equal(hasWork([], [row("z", "posting", old)], now), true);
  assert.equal(hasWork([], [row("z", "posting")], now), false);                         // another run has it now
});

test("two runs can't both take an item", async () => {
  const rows = new Map<string, { state: string; tries: number }>();
  const db = { socialPost: {
    create: async ({ data }: { data: { id: string; state: string; tries: number } }) => { if (rows.has(data.id)) throw Object.assign(new Error("unique"), { code: "P2002" }); rows.set(data.id, { ...data }); return data; },
    updateMany: async ({ where, data }: { where: { id: string; state: string; tries: number }; data: { state: string; tries: number } }) => {
      const r = rows.get(where.id);
      if (!r || r.state !== where.state || r.tries !== where.tries) return { count: 0 };
      Object.assign(r, data);
      return { count: 1 };
    },
  } } as never;
  assert.deepEqual([await claim(db, "kaise-chalta-hai", item(), null), await claim(db, "kaise-chalta-hai", item(), null)], [true, false]);
  rows.get(item().id)!.state = "failed";
  assert.deepEqual([await claim(db, "kaise-chalta-hai", item(), 1), await claim(db, "kaise-chalta-hai", item(), 1)], [true, false]);
  assert.equal(rows.get(item().id)!.tries, 2);
});

test("a post is found again by its caption, a Story by its photo or its time", () => {
  const claimedAt = new Date("2026-12-19T03:40:00Z");
  const want = { caption: "One\n\ntwo", photoIds: ["77"], claimedAt, taken: new Set(["p_9"]) };
  assert.equal(findPublished("post", [{ id: "p_9", message: "One two" }, { id: "p_1", message: "One two " }], want)?.id, "p_1");
  assert.equal(findPublished("post", [{ id: "p_1", message: "Another" }], want), null);
  assert.equal(findPublished("story", [{ post_id: "5", media_id: "77", url: "u" }], want)?.id, "5");
  assert.equal(findPublished("story", [{ post_id: "6", media_id: "1", creation_time: String(claimedAt.getTime() / 1000 + 30) }], want)?.id, "6");
  assert.equal(findPublished("story", [{ post_id: "6", media_id: "1", creation_time: String(claimedAt.getTime() / 1000 + 7200) }], want), null);
});

test("publishing: the calls for a photo, an album and a Story, and what a failure means", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "social-test-"));
  const files = ["1.jpg", "2.jpg"].map((n) => { const f = path.join(dir, n); writeFileSync(f, "img"); return f; });
  const calls: { url: string; form: FormData }[] = [];
  const real = globalThis.fetch;
  let answer: (url: string) => Response | Promise<Response> = () => Response.json({ id: `ph${calls.length}`, post_id: "p_1" });
  globalThis.fetch = (async (url: string, init: { body: FormData }) => { calls.push({ url, form: init.body }); return answer(url); }) as never;
  const none = async () => undefined;
  try {
    assert.equal(await publishItem(cfg, PAGE, "tok", item(), files.slice(0, 1), none), "p_1");
    assert.equal(calls.length, 1);
    assert.equal(calls[0]!.url, `https://graph.facebook.com/${cfg.graphVersion}/${PAGE.pageId}/photos`);
    assert.equal(calls[0]!.form.get("caption"), "Caption");
    assert.ok(calls[0]!.form.get("source") instanceof Blob);

    calls.length = 0;
    let ids: string[] = [];
    await publishItem(cfg, PAGE, "tok", item(), files, async (x) => { ids = x; assert.equal(calls.length, 2); });
    assert.deepEqual(calls.map((c) => c.url.split("/").pop()), ["photos", "photos", "feed"]);
    assert.equal(calls[0]!.form.get("published"), "false");
    assert.equal(calls[2]!.form.get("attached_media[1]"), JSON.stringify({ media_fbid: ids[1] }));

    calls.length = 0;
    await publishItem(cfg, PAGE, "tok", item({ kind: "story" }), files.slice(0, 1), none);
    assert.deepEqual(calls.map((c) => c.url.split("/").pop()), ["photos", "photo_stories"]);

    const maybe = (e: unknown) => e instanceof PublishError && e.maybe;
    answer = () => { throw new Error("socket hang up"); };
    await assert.rejects(publishItem(cfg, PAGE, "tok", item(), files.slice(0, 1), none), maybe);
    await assert.rejects(publishItem(cfg, PAGE, "tok", item({ kind: "story" }), files.slice(0, 1), none), (e) => !maybe(e));   // only the unpublished upload failed
    answer = () => Response.json({ error: { message: "bad", code: 100 } }, { status: 400 });
    await assert.rejects(publishItem(cfg, PAGE, "tok", item(), files.slice(0, 1), none), (e) => !maybe(e) && !String(e).includes("tok"));
  } finally { globalThis.fetch = real; }
});

test("metrics/social.json: the newest numbers, those at 48 h, and a steady `at`", () => {
  const postedAt = new Date("2026-12-19T03:40:00Z"), at = new Date("2026-12-22T03:40:00Z");
  const n = { reach: 100, views: 150, reactions: 5, comments: 1, shares: 2, clicks: null };
  const post = { id: "a", kind: "post", format: "cutaway", title: "t", postedAt };
  const out = socialMetrics([post, { ...post, id: "b" }], [{ postId: "a", at, ...n }], [{ postId: "a", at, ...n, reach: 80 }]);
  assert.equal(out.at, at.toISOString());
  assert.deepEqual(out.posts[0], { ...post, postedAt: postedAt.toISOString(), ...n, at48h: { ...n, reach: 80 } });
  assert.equal(out.posts[1]!.reach, null);
  assert.equal(out.posts[1]!.at48h, null);
});
