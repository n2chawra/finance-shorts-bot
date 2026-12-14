/**
 * Facebook Reels (owner, 2026-12-14): each Facebook Page in config/facebook.json gets its channel's Shorts as
 * Reels, one per IST slot (`times`), newest Short already public on YouTube first. Runs hourly
 * (.github/workflows/facebook.yml); a slot that passed in the last 3 hours without a post is filled.
 *
 * Posted Reels are recorded in the video's style (`style.facebook`), so no table is needed. Before posting,
 * the page's own Reels are matched to our titles, so a Short the owner posted by hand is never posted twice.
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
  MAX_REEL_SEC, MAX_TRIES, caption, captionMatches, dueSlots, fbOf, isPosted, loadConfig, pageReels, postReel, reelStatus,
  type FbConfig, type FbPage, type FbStyle,
} from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { notify, resolve } from "./lib/notify.ts";
import { youtubeMeta } from "./lib/publishing.ts";
import { loadSettings } from "./lib/settings.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

type Candidate = { id: string; title: string; description: string; tags: string[]; style: unknown; durationSec: number };

async function mark(prisma: PrismaClient, id: string, style: unknown, fb: FbStyle): Promise<void> {
  const base = (style && typeof style === "object" ? style : {}) as Record<string, unknown>;
  await prisma.video.update({ where: { id }, data: { style: { ...base, facebook: { ...fbOf(style), ...fb } } as Prisma.InputJsonObject } });
}

/** The channel's Shorts already public on YouTube, newest first (the last 60). */
async function publishedShorts(prisma: PrismaClient, channelId: string): Promise<Candidate[]> {
  const rows = await prisma.video.findMany({
    where: { channelId, format: "short", status: "published", deletedAt: null, upload: { state: "published", publishAt: { lte: new Date() } } },
    orderBy: { upload: { publishAt: "desc" } }, take: 60,
    select: { id: true, title: true, description: true, tags: true, style: true, durationSec: true },
  });
  return rows;
}

/** Marks the Shorts whose Reel is already on the page (posted by hand, or a post whose record didn't save). */
async function syncPosted(prisma: PrismaClient, cfg: FbConfig, page: FbPage, token: string, shorts: Candidate[]): Promise<void> {
  const reels = await pageReels(cfg, page, token);
  console.log(`${page.name}: ${reels.length} Reels on the page`);
  for (const v of shorts) {
    if (isPosted(v.style)) continue;
    const reel = reels.find((r) => captionMatches(r.description, v.title, v.description));
    if (!reel) continue;
    await mark(prisma, v.id, v.style, { postId: reel.id, postedAt: reel.created, manual: true });
    v.style = { ...((v.style ?? {}) as object), facebook: { ...fbOf(v.style), postId: reel.id } };
    console.log(`${v.id}: already on the page (${reel.id})`);
  }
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
        const shorts = await publishedShorts(prisma, slug);
        await syncPosted(prisma, cfg, page, token, shorts);
        const taken = new Set(shorts.map((v) => fbOf(v.style).slot).filter(Boolean));
        const due = postNow ? Array.from({ length: postNow }, (_, i) => `now ${now.toISOString()} #${i + 1}`) : dueSlots(page.times, now).filter((s) => !taken.has(s));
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
