/**
 * Facebook image posts and Stories (owner, 2026-12-18; docs/plans/facebook-posts.md): posts each Page's due items from
 * the day files in the checkout (channels/<slug>/social/<day>.json), their images from the day's GitHub release. Runs
 * hourly after the Reels (.github/workflows/facebook.yml); a slot missed by up to 3 hours is filled.
 *
 * Never twice: the SocialPost row is claimed before Facebook is called and gets the post id right after. When the
 * answer was unclear (no answer, a server error, a run that died), the next run first looks for the post on the Page:
 * found → recorded; not there → tried again (3 tries); the Page can't be read → left alone, with an alert.
 *
 * SOCIAL_DRY=1 logs what would go out: no posting, no database writes. SOCIAL_CHECK=1 only reads each Page token's
 * permissions. FB_PAGE=<slug>: only that Page.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import type { PrismaClient } from "@prisma/client";

import { newPrisma } from "./lib/db.ts";
import { graph, loadConfig, type FbConfig, type FbPage } from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { notify, resolve } from "./lib/notify.ts";
import {
  MAX_SOCIAL_TRIES, NEEDED_SCOPES, PublishError, STALE_CLAIM_MS, actionFor, daysToRead, duePosts, hasWork, isDue, kindOn, loadDay,
  lookUp, permalinkOf, publishItem, tokenScopes, type SocialItem,
} from "./lib/social.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const DRY = process.env.SOCIAL_DRY === "1";
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

type Job = SocialItem & { release: string };
type Db = Pick<PrismaClient, "socialPost">;
type Target = { slug: string; cfg: FbConfig; page: FbPage; token: string };

/** Takes an item for this run; false when another run has it. `prevTries` null: it was never tried. */
export async function claim(db: Db, slug: string, x: SocialItem, prevTries: number | null): Promise<boolean> {
  const data = { format: x.format, title: x.title, caption: x.caption, slot: x.slot, state: "posting", claimedAt: new Date() };
  if (prevTries !== null) {
    return (await db.socialPost.updateMany({ where: { id: x.id, state: "failed", tries: prevTries },
      data: { ...data, tries: prevTries + 1, photoIds: [], error: null } })).count === 1;
  }
  try {
    await db.socialPost.create({ data: { id: x.id, channelId: slug, kind: x.kind, ...data, tries: 1 }, select: { id: true } });
    return true;
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return false;
    throw e;
  }
}

/** Writes down a post that is on the Page, trying hard: a lost id would have to be looked up again. */
async function record(db: Db, id: string, fbId: string): Promise<void> {
  for (let i = 0; ; i++) {
    try {
      await db.socialPost.update({ where: { id }, data: { state: "posted", fbId, postedAt: new Date(), error: null }, select: { id: true } });
      return;
    } catch (e) {
      if (i === 4) throw new Error(`${id} is on Facebook as ${fbId} but wasn't recorded: ${msg(e)}`);
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
}

/** Posts one item. "taken": another run has it. */
async function postOne(db: Db, t: Target, x: Job, prevTries: number | null): Promise<{ ok: true } | { taken: true } | { error: string }> {
  if (!(await claim(db, t.slug, x, prevTries))) { console.log(`${x.id}: another run has it`); return { taken: true }; }
  const dir = mkdtempSync(path.join(tmpdir(), "social-"));
  let fbId: string;
  try {
    const files: string[] = [];
    for (const name of x.images) {
      const file = path.join(dir, name);
      await downloadReleaseAsset(repoSlug(ROOT), x.release, name, file);
      files.push(file);
    }
    fbId = await publishItem(t.cfg, t.page, t.token, x, files, async (photoIds) => {
      await db.socialPost.update({ where: { id: x.id }, data: { photoIds }, select: { id: true } });
    });
  } catch (e) {
    const unsure = e instanceof PublishError && e.maybe, why = msg(e);
    console.log(`::warning::${x.id}: ${unsure ? "no clear answer from Facebook; the next run looks for it on the Page" : `not posted (try ${(prevTries ?? 0) + 1} of ${MAX_SOCIAL_TRIES})`}: ${why}`);
    await db.socialPost.update({ where: { id: x.id }, data: { state: unsure ? "unsure" : "failed", error: why.slice(0, 500) }, select: { id: true } });
    return { error: `${x.title}: ${why}` };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  await record(db, x.id, fbId);
  console.log(`${x.id}: posted to ${t.page.name} as ${fbId} (${x.kind}, slot ${x.slot})`);
  const permalink = await permalinkOf(t.cfg, t.page, t.token, x.kind, fbId);
  if (permalink) await db.socialPost.update({ where: { id: x.id }, data: { permalink }, select: { id: true } }).catch(() => undefined);
  return { ok: true };
}

/** Settles rows whose publish had no clear answer: posted when the Page shows it, else failed (so it may be tried again). */
async function settle(db: Db, t: Target, now: Date): Promise<string[]> {
  const problems: string[] = [];
  const open = await db.socialPost.findMany({
    where: { channelId: t.slug, OR: [{ state: "unsure" }, { state: "posting", claimedAt: { lt: new Date(now.getTime() - STALE_CLAIM_MS) } }] },
    select: { id: true, kind: true, title: true, caption: true, slot: true, claimedAt: true, photoIds: true } });
  if (!open.length) return problems;
  const taken = new Set((await db.socialPost.findMany({ where: { channelId: t.slug, fbId: { not: null } }, orderBy: { slot: "desc" }, take: 60, select: { fbId: true } })).map((r) => r.fbId!));
  for (const r of open) {
    try {
      const hit = await lookUp(t.cfg, t.page, t.token, r.kind === "story" ? "story" : "post", { caption: r.caption, photoIds: r.photoIds, claimedAt: r.claimedAt, taken });
      if (DRY) { console.log(`[dry] ${r.id}: ${hit ? `is on the Page as ${hit.id}` : "isn't on the Page"}`); continue; }
      if (hit) {
        taken.add(hit.id);
        await db.socialPost.update({ where: { id: r.id }, data: { state: "posted", fbId: hit.id, postedAt: r.claimedAt, error: null, ...(hit.url ? { permalink: hit.url } : {}) }, select: { id: true } });
        console.log(`${r.id}: found on the Page as ${hit.id}`);
      } else {
        await db.socialPost.update({ where: { id: r.id }, data: { state: "failed", error: "Facebook gave no clear answer and the post isn't on the Page" }, select: { id: true } });
        console.log(`${r.id}: not on the Page${isDue(r.slot, now) ? ", it may be tried again" : ""}`);
      }
    } catch (e) {
      problems.push(`${r.title}: Facebook may have it, and the Page couldn't be read to check, so it wasn't tried again: ${msg(e)}`);
    }
  }
  return problems;
}

/** Reads the Page tokens' permissions and says what is missing. Nothing of a token is printed. */
async function check(cfg: FbConfig, tokens: Record<string, string>, onlyPage: string): Promise<boolean> {
  let ok = true;
  for (const [slug, page] of Object.entries(cfg.pages)) {
    if (onlyPage && slug !== onlyPage) continue;
    const token = tokens[page.pageId];
    if (!token) { console.log(`${page.name}: NO TOKEN in FB_PAGE_TOKENS`); ok = false; continue; }
    try {
      const have = await tokenScopes(cfg, token);
      const missing = NEEDED_SCOPES.filter((s) => !have.includes(s.scope));
      const hard = missing.filter((s) => s.required);
      if (hard.length) ok = false;
      console.log(`${page.name}: ${hard.length ? `MISSING ${hard.map((s) => `${s.scope} (${s.why})`).join(", ")}` : "every needed permission is there"}; has ${have.join(", ") || "none"}`);
      for (const s of missing.filter((m) => !m.required)) console.log(`  optional, not there: ${s.scope} (${s.why})`);
    } catch (e) {
      // Meta documents debug_token for app and developer tokens only; if it refuses a Page token, say what can be read
      ok = false;
      console.log(`${page.name}: couldn't read the token's permissions: ${msg(e)}`);
      const reads = await graph(cfg, "GET", `${page.pageId}/published_posts`, { fields: "id", limit: "1" }, token).then(() => "works", msg);
      console.log(`  reading the Page's posts: ${reads}. Posting can't be tested without posting; the Page's Reels need the same permission. npm run fb-token prints the full list.`);
    }
  }
  if (!ok) console.log("If one is missing: make a user token with it in Graph API Explorer and run npm run fb-token.");
  return ok;
}

/** One Page's run: what went wrong (empty when nothing did) and how many items went out. */
async function runPage(prisma: PrismaClient, cfg: FbConfig, slug: string, page: FbPage, token: string | undefined, now: Date): Promise<{ sent: number; failed: string[]; fileProblems: string[] }> {
  const out = { sent: 0, failed: [] as string[], fileProblems: [] as string[] };
  const jobs: Job[] = [], fileProblems: string[] = [];
  for (const day of daysToRead(now)) {
    try {
      const f = loadDay(ROOT, slug, day);
      if (!f) { console.log(`no posts made for ${day}`); continue; }
      fileProblems.push(...f.problems.map((p) => `The day file of ${day}: ${p}`));
      jobs.push(...f.items.filter((x) => isDue(x.slot, now)).map((x) => ({ ...x, release: f.release })));
    } catch (e) { fileProblems.push(`The day file of ${day} can't be read: ${msg(e)}`); }
  }
  if (!jobs.length) console.log("Nothing due.");

  // one small look decides whether there is anything to do (lib/social.ts hasWork)
  const ids = [...new Set(jobs.flatMap((x) => [x.id, ...(x.quizOf ? [x.quizOf] : [])]))];
  const look = () => prisma.socialPost.findMany({ where: { OR: [{ channelId: slug, state: { in: ["unsure", "posting"] } }, { id: { in: ids } }] }, select: { id: true, state: true, tries: true, claimedAt: true } });
  let known = await look();
  if (token && !fileProblems.length && !hasWork(jobs, known, now)) return out;

  // only the two switches of Channel.settings (Supabase egress)
  const [ch] = await prisma.$queryRaw<{ status: string; settings: unknown }[]>`
    SELECT status::text AS status, jsonb_build_object('socialPosts', settings->'socialPosts', 'socialStories', settings->'socialStories') AS settings
    FROM "Channel" WHERE id = ${slug}`;
  if (ch?.status !== "active") { console.log(`channel ${ch?.status ?? "missing"}, skipped`); return out; }
  if (!token && !DRY) { out.failed.push(`no token for ${page.name} in FB_PAGE_TOKENS`); return out; }
  out.fileProblems = fileProblems;
  const target: Target = { slug, cfg, page, token: token ?? "" };
  if (token && known.some((r) => actionFor(r, now) === "lookup")) {
    out.failed.push(...(await settle(prisma, target, now)));
    known = await look();   // a settled item may be tried again now
  }

  const rows = new Map(known.map((r) => [r.id, r]));
  const posted = new Set(known.filter((r) => r.state === "posted").map((r) => r.id));
  const { due, skipped } = duePosts(jobs, now, (k) => kindOn(page, ch.settings, k), posted);
  for (const s of skipped) console.log(s);
  for (const x of due) {
    const row = rows.get(x.id), act = actionFor(row, now);
    if (act !== "new" && act !== "retry") { console.log(`${x.id}: ${act === "done" ? "out of tries" : act === "wait" ? "another run has it" : "may be on the Page already, not posted again"}`); continue; }
    if (DRY) {
      console.log(`[dry] ${x.id}: ${x.kind} "${x.title}" for ${x.slot}, ${x.images.join(" + ")} from ${x.release}`);
      out.sent++;
      continue;
    }
    // the quiz was due just before this answer, and its own post failed
    if (x.quizOf && !posted.has(x.quizOf)) { console.log(`${x.id}: its quiz ${x.quizOf} didn't go out`); continue; }
    const r = await postOne(prisma, target, x, row ? row.tries : null);
    if ("error" in r) out.failed.push(r.error);
    else if ("ok" in r) { out.sent++; posted.add(x.id); }
  }
  return out;
}

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  const onlyPage = (process.env.FB_PAGE || "").trim();
  if (onlyPage && !cfg.pages[onlyPage]) throw new Error(`FB_PAGE=${onlyPage} isn't a page in config/facebook.json`);
  if (process.env.SOCIAL_CHECK === "1") {
    if (!(await check(cfg, tokens, onlyPage))) process.exitCode = 1;
    return;
  }
  if (!Object.keys(tokens).length && !DRY) { console.log("FB_PAGE_TOKENS isn't set: nothing to post (npm run fb-token)."); return; }
  const prisma = newPrisma();
  try {
    for (const [slug, page] of Object.entries(cfg.pages)) {
      if (!page.social || (onlyPage && slug !== onlyPage)) continue;
      console.log(`== ${page.name} (${slug}): images and Stories${DRY ? " [dry run]" : ""}`);
      let r: Awaited<ReturnType<typeof runPage>>;
      try { r = await runPage(prisma, cfg, slug, page, tokens[page.pageId], new Date()); } catch (e) { r = { sent: 0, failed: [msg(e)], fileProblems: [] }; }
      console.log(`${r.sent} ${DRY ? "would go out" : "posted"}`);
      for (const p of r.fileProblems) console.log(`::warning::${slug}: ${p}`);
      for (const p of r.failed) console.log(`::error::${slug}: ${p}`);
      if (r.failed.length) process.exitCode = 1;
      if (DRY) continue;
      const problems = [...r.failed, ...r.fileProblems];
      try {
        if (problems.length) {
          await notify(prisma, { key: `social:${slug}`, channelId: slug, source: "facebook", severity: "warning", title: `Facebook: ${page.name} has a problem with an image post or Story`, detail: problems.join("\n").slice(0, 1500),
            fix: "An item is tried 3 times within 3 hours of its slot. If it says the token is invalid, expired or misses a permission: run `npm run fb-token` in workers/ again. Running the Facebook workflow with social_check shows what each Page's token allows." });
        } else if (r.sent) await resolve(prisma, `social:${slug}`);
      } catch (e) { console.log(`::warning::${slug}: the alert wasn't saved: ${msg(e)}`); }
    }
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) await main();
