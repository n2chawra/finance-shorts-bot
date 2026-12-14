/**
 * Facebook Reels (owner, 2026-12-14): each Facebook Page in config/facebook.json gets its channel's Shorts as
 * Reels, one per IST slot (`times`), newest ready Short first (made in the last 2 days; YouTube status doesn't matter). Runs hourly
 * (.github/workflows/facebook.yml); a slot that passed in the last 3 hours without a post is filled.
 *
 * Posted Reels are recorded in the video's style (`style.facebook`), so no table is needed. The page's own
 * Reels aren't checked (owner, 2026-12-14).
 * `FB_POST_NOW=<n>` posts n Reels per page at once (the workflow's manual input; the test). A failing video
 * is tried 3 times, then skipped. Tokens: FB_PAGE_TOKENS, JSON {pageId: never-expiring page token}
 * (npm run fb-token).
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { PrismaClient, type Prisma } from "@prisma/client";

import { channelSettings } from "./lib/channel-auth.ts";
import {
  MAX_REEL_SEC, MAX_TRIES, caption, dueSlots, fbOf, isPosted, loadConfig, postReel, reelStatus,
  type FbConfig, type FbPage, type FbStyle,
} from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { notify, resolve } from "./lib/notify.ts";
import { youtubeMeta } from "./lib/publishing.ts";
import { loadSettings } from "./lib/settings.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
/** Only Shorts made this recently go to Facebook, whether or not they're on YouTube yet (owner, 2026-12-14). */
const RECENT_DAYS = 2;

type Candidate = { id: string; title: string; description: string; tags: string[]; style: unknown; durationSec: number };

async function mark(prisma: PrismaClient, id: string, style: unknown, fb: FbStyle): Promise<void> {
  const base = (style && typeof style === "object" ? style : {}) as Record<string, unknown>;
  await prisma.video.update({ where: { id }, data: { style: { ...base, facebook: { ...fbOf(style), ...fb } } as Prisma.InputJsonObject } });
}

/** The channel's ready Shorts made in the last RECENT_DAYS days (YouTube status doesn't matter), newest first. */
async function recentShorts(prisma: PrismaClient, channelId: string): Promise<Candidate[]> {
  const rows = await prisma.video.findMany({
    where: { channelId, format: "short", status: { in: ["queued", "scheduled", "published"] }, deletedAt: null, createdAt: { gte: new Date(Date.now() - RECENT_DAYS * 86_400_000) } },
    orderBy: { createdAt: "desc" }, take: 60,
    select: { id: true, title: true, description: true, tags: true, style: true, durationSec: true },
  });
  return rows;
}

async function postOne(prisma: PrismaClient, cfg: FbConfig, page: FbPage, token: string, v: Candidate, disclaimer: string, slot: string): Promise<boolean> {
  const dir = mkdtempSync(path.join(tmpdir(), "fb-"));
  const tries = (fbOf(v.style).tries ?? 0) + 1;
  try {
    const file = path.join(dir, "video.mp4");
    await downloadReleaseAsset(repoSlug(ROOT), `video-${v.id}`, "video.mp4", file);
    const postId = await postReel(cfg, page, token, file, caption(youtubeMeta(v, disclaimer, "short")));
    await mark(prisma, v.id, v.style, { postId, slot, postedAt: new Date().toISOString(), tries, error: undefined });
    console.log(`${v.id}: posted to ${page.name} as Reel ${postId} (slot ${slot})`);
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 10_000));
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
  const now = new Date();
  const prisma = new PrismaClient();
  let failed = 0;
  try {
    const base = await loadSettings(prisma);
    for (const [slug, page] of Object.entries(cfg.pages)) {
      console.log(`== ${page.name} (${slug})`);
      const token = page.pageId ? tokens[page.pageId] : undefined;
      if (!token) { console.log(`::warning::${slug}: no page id or token for ${page.name}`); continue; }
      const ch = await prisma.channel.findUnique({ where: { id: slug }, select: { status: true, settings: true } });
      if (!ch || ch.status !== "active") { console.log(`${slug}: channel ${ch?.status ?? "missing"}, skipped`); continue; }
      try {
        const shorts = await recentShorts(prisma, slug);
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
          if (!(await postOne(prisma, cfg, page, token, v, disclaimer, slot))) failed++;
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
