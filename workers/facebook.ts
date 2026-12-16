/**
 * Facebook Reels (owner, 2026-12-14): each Facebook Page in config/facebook.json gets its channel's Shorts as
 * Reels, one per IST slot (`times`), newest ready Short first (made in the last 2 days; YouTube status doesn't matter). Runs hourly
 * (.github/workflows/facebook.yml); a slot that passed in the last 3 hours without a post is filled.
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

import { PrismaClient, type Prisma } from "@prisma/client";

import { channelSettings } from "./lib/channel-auth.ts";
import {
  MAX_REEL_SEC, MAX_TRIES, caption, dueSlots, fbOf, graph, isPosted, loadConfig, postReel, reelStatus,
  type FbConfig, type FbPage, type FbStyle,
} from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { notify, resolve } from "./lib/notify.ts";
import { youtubeMeta } from "./lib/publishing.ts";
import { loadSettings } from "./lib/settings.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
/** Only Shorts made this recently go to Facebook, whether or not they're on YouTube yet (owner, 2026-12-14). */
const RECENT_DAYS = 2;
/** How many Shorts a backfill (FB_ALL_AGES=1) looks at. */
const BACKFILL_TAKE = 500;

type Candidate = { id: string; title: string; description: string; tags: string[]; style: unknown; durationSec: number };

async function mark(prisma: PrismaClient, id: string, style: unknown, fb: FbStyle): Promise<void> {
  const base = (style && typeof style === "object" ? style : {}) as Record<string, unknown>;
  await prisma.video.update({ where: { id }, data: { style: { ...base, facebook: { ...fbOf(style), ...fb } } as Prisma.InputJsonObject } });
}

/** The channel's ready Shorts made in the last RECENT_DAYS days (YouTube status doesn't matter), newest first;
 * with allAges (backfill) every ready Short, oldest first. */
async function recentShorts(prisma: PrismaClient, channelId: string, allAges = false): Promise<Candidate[]> {
  const rows = await prisma.video.findMany({
    where: { channelId, format: "short", status: { in: ["queued", "scheduled", "published"] }, deletedAt: null,
      ...(allAges ? {} : { createdAt: { gte: new Date(Date.now() - RECENT_DAYS * 86_400_000) } }) },
    orderBy: { createdAt: allAges ? "asc" : "desc" }, take: allAges ? BACKFILL_TAKE : 60,
    select: { id: true, title: true, description: true, tags: true, style: true, durationSec: true },
  });
  return rows;
}

async function postOne(prisma: PrismaClient, cfg: FbConfig, page: FbPage, token: string, v: Candidate, disclaimer: string, slot: string, pollOnce = false): Promise<boolean> {
  const dir = mkdtempSync(path.join(tmpdir(), "fb-"));
  const tries = (fbOf(v.style).tries ?? 0) + 1;
  try {
    const file = path.join(dir, "video.mp4");
    await downloadReleaseAsset(repoSlug(ROOT), `video-${v.id}`, "video.mp4", file);
    const postId = await postReel(cfg, page, token, file, caption(youtubeMeta(v, disclaimer, "short")));
    await mark(prisma, v.id, v.style, { postId, slot, postedAt: new Date().toISOString(), tries, error: undefined });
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
    console.log(`::warning::${v.id}: Facebook post failed (try ${tries} of ${MAX_TRIES}): ${why}`);
    await mark(prisma, v.id, v.style, { tries, error: why });
    return false;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  if (!Object.keys(tokens).length) { console.log("FB_PAGE_TOKENS isn't set: nothing to post (npm run fb-token)."); return; }
  const postNow = Math.max(0, Number(process.env.FB_POST_NOW || 0) || 0);
  const onlyPage = (process.env.FB_PAGE || "").trim();
  const allAges = process.env.FB_ALL_AGES === "1";
  const ids = (process.env.FB_IDS || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (onlyPage && !cfg.pages[onlyPage]) throw new Error(`FB_PAGE=${onlyPage} isn't a page in config/facebook.json`);
  if (allAges) console.log(`Backfill: every ready Short, oldest first${postNow ? `, ${postNow} per page` : " (set post_now to post them)"}`);
  const now = new Date();
  const prisma = new PrismaClient();
  let failed = 0;
  try {
    const base = await loadSettings(prisma);
    for (const [slug, page] of Object.entries(cfg.pages)) {
      if (onlyPage && slug !== onlyPage) continue;
      console.log(`== ${page.name} (${slug})`);
      const token = page.pageId ? tokens[page.pageId] : undefined;
      if (!token) { console.log(`::warning::${slug}: no page id or token for ${page.name}`); continue; }
      const ch = await prisma.channel.findUnique({ where: { id: slug }, select: { status: true, settings: true } });
      if (!ch || ch.status !== "active") { console.log(`${slug}: channel ${ch?.status ?? "missing"}, skipped`); continue; }
      try {
        if (ids.length) {
          // FB_IDS: exactly these Shorts of this channel, in the order given, now (the reset's top Shorts)
          const rows = await prisma.video.findMany({ where: { channelId: slug, id: { in: ids } }, select: { id: true, title: true, description: true, tags: true, style: true, durationSec: true } });
          const picked: Candidate[] = ids.flatMap((id) => rows.filter((r) => r.id === id));
          console.log(`${picked.length} chosen Short(s) for this page`);
          const disclaimer = channelSettings(base, ch.settings).disclaimer;
          for (const [i, v] of picked.entries()) {
            if (isPosted(v.style)) {
              // a Reel deleted on Facebook (the leftovers reset of 16 Dec took 3) is posted again; one still there stays
              const gone = await graph(cfg, "GET", fbOf(v.style).postId!, { fields: "id" }, token).then(() => false, () => true);
              if (!gone) { console.log(`${v.id}: already on Facebook`); continue; }
              console.log(`${v.id}: its Reel ${fbOf(v.style).postId} is gone from Facebook, posting it again`);
            }
            if (!(await postOne(prisma, cfg, page, token, v, disclaimer, `now ${now.toISOString()} #${i + 1}`))) failed++;
          }
          continue;
        }
        const shorts = await recentShorts(prisma, slug, allAges);
        // a slot is taken by any Short posted in it, however old the Short (not only the recent ones above)
        const slots = dueSlots(page.times, now);
        const taken = new Set(slots.length ? (await prisma.$queryRaw<{ slot: string }[]>`SELECT style->'facebook'->>'slot' AS slot FROM "Video" WHERE "channelId" = ${slug} AND style->'facebook'->>'slot' = ANY(${slots})`).map((r) => r.slot) : []);
        const due = postNow ? Array.from({ length: postNow }, (_, i) => `now ${now.toISOString()} #${i + 1}`) : slots.filter((s) => !taken.has(s));
        if (!due.length) { console.log("No slot due."); continue; }
        const queue = shorts.filter((v) => !isPosted(v.style) && (fbOf(v.style).tries ?? 0) < MAX_TRIES && v.durationSec <= MAX_REEL_SEC);
        console.log(`${due.length} slot(s) due; ${queue.length} Shorts not on Facebook yet`);
        const disclaimer = channelSettings(base, ch.settings).disclaimer;
        for (const slot of due) {
          const v = queue.shift();
          if (!v) { console.log("Every Short is already on the page."); break; }
          if (!(await postOne(prisma, cfg, page, token, v, disclaimer, slot, allAges))) failed++;
        }
        await resolve(prisma, `facebook:${slug}`);
      } catch (e) {
        failed++;
        const why = e instanceof Error ? e.message : String(e);
        console.error(`::error::${slug}: ${why}`);
        await notify(prisma, { key: `facebook:${slug}`, channelId: slug, source: "facebook", severity: "warning", title: `Facebook: ${page.name} didn't get its Reel`, detail: why,
          fix: "If it says the token is invalid or expired: run `npm run fb-token` in workers/ again (Meta app → Graph API Explorer → a new user token with the pages permissions)." });
      }
    }
  } finally {
    await prisma.$disconnect();
  }
  if (failed) process.exitCode = 1;
}

await main();
