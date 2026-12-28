/**
 * Facebook Reels (owner, 2026-12-14): each Facebook Page in config/facebook.json gets its channel's Shorts as
 * Reels, one per IST slot (`times`), newest ready Short first (made in the last 2 days; YouTube status doesn't matter). Runs hourly
 * (.github/workflows/facebook.yml); a slot that passed in the last 3 hours without a post is filled.
 *
 * A Facebook-only channel (settings.facebookOnly; owner, 2026-12-24) takes its slot's Short from its queue in order, however
 * old, up to 13 h late (3 h on a Page with two or more slots, lib/facebook.ts catchUpOf); a posted one becomes `published`. One that failed 3 times is set aside with a notification.
 *
 * Posted Reels are recorded in the video's style (`style.facebook`), so no table is needed. The page's own
 * Reels aren't checked (owner, 2026-12-14).
 * `FB_POST_NOW=<n>` posts n Reels per page at once (the workflow's manual input; the test). A failing video
 * is tried 3 times, then skipped. Tokens: FB_PAGE_TOKENS, JSON {pageId: never-expiring page token}
 * (npm run fb-token). A page with no pageId or token yet is skipped with a warning.
 *
 * Backfill (the workflow's manual inputs): `FB_PAGE=<slug>` processes only that page; `FB_ALL_AGES=1` takes every
 * ready Short however old (up to BACKFILL_TAKE), oldest first so the page's feed ends with the newest, and checks
 * each Reel's processing status once instead of polling. Use it with FB_POST_NOW=<n> to post n of them.
 * `FB_IDS=<id,id,…>` posts exactly those Shorts now, each on its channel's page (the page reset of 2026-12-16).
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { Prisma, type PrismaClient } from "@prisma/client";

import { channelSettings } from "./lib/channel-auth.ts";
import { disclaimerOf as packDisclaimer, facebookOnlyChannels } from "./lib/channels.ts";
import { newPrisma } from "./lib/db.ts";
import {
  catchUpOf, MAX_REEL_SEC, MAX_TRIES, reelCaption, dueSlots, fbOf, graph, isPageFault, isPosted, loadConfig, mark, markPublished, pageCaption,
  postReel, reelStatus, setAside,
  type FbConfig, type FbPage, type FbStyle,
} from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { notify, resolve } from "./lib/notify.ts";
import { youtubeMeta } from "./lib/publishing.ts";
import { loadSettings, type Settings } from "./lib/settings.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
/** Only Shorts made this recently go to Facebook, whether or not they're on YouTube yet (owner, 2026-12-14). */
const RECENT_DAYS = 2;
/** How many Shorts a backfill (FB_ALL_AGES=1) looks at. */
const BACKFILL_TAKE = 500;

/** A Short that may go out: of its style only `facebook`. Its texts are read when it is posted (egress, 2026-12-22). */
type Candidate = { id: string; durationSec: number; style: { facebook: FbStyle | null } };
const CANDIDATE = Prisma.sql`id, "durationSec", jsonb_build_object('facebook', style->'facebook') AS style`;

/** The channel's ready Shorts made in the last RECENT_DAYS days that aren't on the page yet (YouTube status doesn't
 * matter), newest first; with allAges (backfill) every ready Short, oldest first. */
async function recentShorts(prisma: PrismaClient, channelId: string, allAges = false): Promise<Candidate[]> {
  return prisma.$queryRaw<Candidate[]>`
    SELECT ${CANDIDATE} FROM "Video"
    WHERE "channelId" = ${channelId} AND format = 'short' AND status IN ('queued', 'scheduled', 'published') AND "deletedAt" IS NULL
      AND (${allAges}::boolean OR "createdAt" >= ${new Date(Date.now() - RECENT_DAYS * 86_400_000)}) AND coalesce(style->'facebook'->>'postId', '') = ''
    ORDER BY "createdAt" ${allAges ? Prisma.sql`ASC` : Prisma.sql`DESC`} LIMIT ${allAges ? BACKFILL_TAKE : 60}`;
}

/** A Facebook-only channel's waiting Shorts in queue order (the owner's pick, then the editor's), however old. */
async function queuedShorts(prisma: PrismaClient, channelId: string): Promise<Candidate[]> {
  return prisma.$queryRaw<Candidate[]>`
    SELECT ${CANDIDATE} FROM "Video"
    WHERE "channelId" = ${channelId} AND format = 'short' AND status IN ('queued', 'scheduled', 'published') AND "deletedAt" IS NULL
      AND coalesce(style->'facebook'->>'postId', '') = ''
    ORDER BY "pickedAt" ASC NULLS LAST, "queuePosition" ASC NULLS LAST, "createdAt" DESC LIMIT 60`;
}

/** Takes a Facebook-only channel's video that can't go out off the queue, and tells the owner. */
async function giveUp(prisma: PrismaClient, slug: string, page: FbPage, id: string, why: string): Promise<void> {
  await setAside(prisma, id, why);
  await notify(prisma, { key: `facebook-video:${id}`, channelId: slug, source: "facebook", severity: "warning", title: `Facebook: ${page.name} skipped ${id}`,
    detail: `${why}. It left the queue, and the next Short takes its place.`, fix: `To try it again: GitHub → Actions → Facebook → Run workflow with ids ${id}.` });
}

/** `only`: the slug of a Facebook-only channel, else null. */
async function postOne(prisma: PrismaClient, cfg: FbConfig, page: FbPage, token: string, v: Candidate, disclaimer: string, slot: string, pollOnce = false, only: string | null = null): Promise<boolean> {
  const texts = await prisma.video.findUniqueOrThrow({ where: { id: v.id }, select: { title: true, description: true, tags: true } });
  const dir = mkdtempSync(path.join(tmpdir(), "fb-"));
  const tries = (fbOf(v.style).tries ?? 0) + 1;
  try {
    const file = path.join(dir, "video.mp4");
    await downloadReleaseAsset(repoSlug(ROOT), `video-${v.id}`, "video.mp4", file);
    const postId = await postReel(cfg, page, token, file, only ? pageCaption(texts, disclaimer) : reelCaption(youtubeMeta(texts, disclaimer, "short")));
    await (only ? markPublished : mark)(prisma, v.id, { postId, slot, postedAt: new Date().toISOString(), tries });
    console.log(`${v.id}: posted to ${page.name} as Reel ${postId} (slot ${slot})`);
    // a backfill checks once so ~45 Reels fit in the job; otherwise poll up to 2 minutes
    for (let i = 0; i < (pollOnce ? 1 : 12); i++) {
      if (!pollOnce) await new Promise((r) => setTimeout(r, 10_000));
      const s = await reelStatus(cfg, postId, token).catch((e) => `unknown (${e instanceof Error ? e.message : e})`);
      console.log(`  Facebook status: ${s}`);
      if (s === "ready" || s.startsWith("error")) break;
    }
    return true;
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    if (only && isPageFault(why)) throw e;   // the Page's problem, not this video's: no try is used up, the owner hears of it
    console.log(`::warning::${v.id}: Facebook post failed (try ${tries} of ${MAX_TRIES}): ${why}`);
    await mark(prisma, v.id, { tries, error: why });
    if (only && tries >= MAX_TRIES) await giveUp(prisma, only, page, v.id, `failed ${tries} times: ${why}`);
    return false;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  const facebookOnly = facebookOnlyChannels(ROOT);
  if (!Object.keys(tokens).length && !facebookOnly.size) { console.log("FB_PAGE_TOKENS isn't set: nothing to post (npm run fb-token)."); return; }
  const postNow = Math.max(0, Number(process.env.FB_POST_NOW || 0) || 0);
  const onlyPage = (process.env.FB_PAGE || "").trim();
  const allAges = process.env.FB_ALL_AGES === "1";
  const ids = (process.env.FB_IDS || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (onlyPage && !cfg.pages[onlyPage]) throw new Error(`FB_PAGE=${onlyPage} isn't a page in config/facebook.json`);
  if (allAges) console.log(`Backfill: every ready Short, oldest first${postNow ? `, ${postNow} per page` : " (set post_now to post them)"}`);
  const now = new Date();
  const prisma = newPrisma();
  let failed = 0;
  // the captions' disclaimer, read only when a Reel goes out: its pack's, else its settings'
  let base: Settings | undefined;
  const disclaimerOf = async (slug: string): Promise<string> => {
    base ??= await loadSettings(prisma);
    const [ch] = await prisma.$queryRaw<{ settings: unknown }[]>`SELECT settings - '{setup,request,health}'::text[] AS settings FROM "Channel" WHERE id = ${slug}`;
    return packDisclaimer(slug, channelSettings(base, ch?.settings).disclaimer);
  };
  try {
    for (const [slug, page] of Object.entries(cfg.pages)) {
      if (onlyPage && slug !== onlyPage) continue;
      console.log(`== ${page.name} (${slug})`);
      const token = page.pageId ? tokens[page.pageId] : undefined;
      const tokenKey = `facebook-token:${slug}`;
      if (!token) {
        console.log(`::warning::${slug}: no page id or token for ${page.name}`);
        // nothing else posts for a Facebook-only channel, so its owner must know
        if (facebookOnly.has(slug)) {
          const [live] = await prisma.$queryRaw<{ status: string }[]>`SELECT status::text AS status FROM "Channel" WHERE id = ${slug}`;
          if (live?.status === "active") await notify(prisma, { key: tokenKey, channelId: slug, source: "facebook", severity: "critical", title: `Facebook: ${page.name} can't post, its Page token is missing`,
            detail: `The FB_PAGE_TOKENS secret has no token for the Page ${page.pageId || "(no pageId in config/facebook.json)"}, so no Reel goes out.`,
            fix: "On your PC, in workers/: run `npm run fb-token` and tick this Page when Facebook asks which Pages to allow." });
        }
        continue;
      }
      // the clock first: with no slot due the database isn't opened at all (egress, 2026-12-22)
      const slots = dueSlots(page.times, now, catchUpOf(page.times, facebookOnly.has(slug))), key = `facebook:${slug}`;
      if (!slots.length && !postNow && !ids.length) { console.log("No slot due."); continue; }
      // `taken`: a slot is taken by any Short posted in it, however old the Short (not only recentShorts); `alert`: a
      // notification that resolve() below would close, asked now so a run doesn't reconnect for it after the posting
      const [ch] = await prisma.$queryRaw<{ status: string; only: boolean | null; paused: boolean | null; taken: string[]; alert: boolean; tokenAlert: boolean }[]>`
        SELECT c.status::text AS status, c.settings->'facebookOnly' = 'true'::jsonb AS only, c.settings->'uploadsPaused' = 'true'::jsonb AS paused,
          ARRAY(SELECT v.style->'facebook'->>'slot' FROM "Video" v WHERE v."channelId" = c.id AND v.style->'facebook'->>'slot' = ANY(${slots}::text[])) AS taken,
          EXISTS (SELECT 1 FROM "Notification" n WHERE n."dedupeKey" = ${key} AND (n."resolvedAt" IS NULL OR n."dismissedAt" IS NOT NULL)) AS alert,
          EXISTS (SELECT 1 FROM "Notification" n WHERE n."dedupeKey" = ${tokenKey} AND (n."resolvedAt" IS NULL OR n."dismissedAt" IS NOT NULL)) AS "tokenAlert"
        FROM "Channel" c WHERE c.id = ${slug}`;
      if (ch?.status !== "active") { console.log(`${slug}: channel ${ch?.status ?? "missing"}, skipped`); continue; }
      const only = ch.only ? slug : null;
      if (ch.tokenAlert) await resolve(prisma, tokenKey);
      try {
        if (ids.length) {
          // FB_IDS: exactly these Shorts of this channel, in the order given, now (the reset's top Shorts)
          const rows = await prisma.$queryRaw<Candidate[]>`SELECT ${CANDIDATE} FROM "Video" WHERE "channelId" = ${slug} AND id = ANY(${ids}::text[])`;
          const picked: Candidate[] = ids.flatMap((id) => rows.filter((r) => r.id === id));
          console.log(`${picked.length} chosen Short(s) for this page`);
          const disclaimer = picked.length ? await disclaimerOf(slug) : "";
          for (const [i, v] of picked.entries()) {
            if (isPosted(v.style)) {
              // a Reel deleted on Facebook (the leftovers reset of 16 Dec took 3) is posted again; one still there stays
              const gone = await graph(cfg, "GET", fbOf(v.style).postId!, { fields: "id" }, token).then(() => false, () => true);
              if (!gone) { console.log(`${v.id}: already on Facebook`); continue; }
              console.log(`${v.id}: its Reel ${fbOf(v.style).postId} is gone from Facebook, posting it again`);
            }
            if (!(await postOne(prisma, cfg, page, token, v, disclaimer, `now ${now.toISOString()} #${i + 1}`, false, only))) failed++;
            else if (only) await resolve(prisma, `facebook-video:${v.id}`);
          }
          continue;
        }
        if (only && ch.paused && !postNow) { console.log("Posting is paused for this channel."); continue; }
        const due = postNow ? Array.from({ length: postNow }, (_, i) => `now ${now.toISOString()} #${i + 1}`) : slots.filter((s) => !ch.taken.includes(s));
        if (!due.length) { console.log("No slot due."); continue; }
        const waiting = only && !allAges ? await queuedShorts(prisma, slug) : await recentShorts(prisma, slug, allAges);
        if (only) for (const v of waiting.filter((x) => x.durationSec > MAX_REEL_SEC)) await giveUp(prisma, slug, page, v.id, `${Math.round(v.durationSec)} s is over Facebook's ${MAX_REEL_SEC} s for a Reel`);
        const queue = waiting.filter((v) => !isPosted(v.style) && (fbOf(v.style).tries ?? 0) < MAX_TRIES && v.durationSec <= MAX_REEL_SEC);
        console.log(`${due.length} slot(s) due; ${queue.length} Shorts not on Facebook yet`);
        const disclaimer = queue.length ? await disclaimerOf(slug) : "";
        let missed = 0;
        for (const slot of due) {
          const v = queue.shift();
          if (!v) { console.log("Every Short is already on the page."); break; }
          if (!(await postOne(prisma, cfg, page, token, v, disclaimer, slot, allAges, only))) { failed++; missed++; }
        }
        if (ch.alert && !(only && missed)) await resolve(prisma, key);
      } catch (e) {
        failed++;
        const why = e instanceof Error ? e.message : String(e);
        console.error(`::error::${slug}: ${why}`);
        await notify(prisma, { key, channelId: slug, source: "facebook", severity: "warning", title: `Facebook: ${page.name} didn't get its Reel`, detail: why,
          fix: "If it says the token is invalid or expired: run `npm run fb-token` in workers/ again (Meta app → Graph API Explorer → a new user token with the pages permissions)." });
      }
    }
  } finally {
    await prisma.$disconnect();
  }
  if (failed) process.exitCode = 1;
}

await main();
