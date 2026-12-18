/**
 * Facebook stats (owner, 2026-12-14, the dashboard's Facebook tab): each posted Reel's plays, reach, watch time,
 * likes, comments, shares and follows into FacebookStat, and each Page's followers into FacebookPageStat. A new
 * Reel is read every 2 hours, then every 8, then daily, and not after 60 days (lib/facebook.ts refreshAfterMs).
 * Runs after the poster in .github/workflows/facebook.yml.
 */
import path from "node:path";

import { PrismaClient } from "@prisma/client";

import { fbOf, loadConfig, pageInfo, reelStats, refreshAfterMs } from "./lib/facebook.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const PAGE_EVERY_MS = 3 * 3_600_000;
/** A reading without plays (insights refused or not in yet) is taken again after this long. */
const NO_PLAYS_RETRY_MS = 30 * 60_000;

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  if (!Object.keys(tokens).length) { console.log("FB_PAGE_TOKENS isn't set: no stats."); return; }
  const prisma = new PrismaClient();
  const now = Date.now();
  const bad = new Set<string>();
  const force = process.env.FB_STATS_NOW === "1";   // the workflow's stats_now input
  try {
    for (const [slug, page] of Object.entries(cfg.pages)) {
      const token = page.pageId ? tokens[page.pageId] : undefined;
      if (!token) continue;
      console.log(`== ${page.name} (${slug})`);
      const last = await prisma.facebookPageStat.findFirst({ where: { channelId: slug }, orderBy: { at: "desc" }, select: { at: true } });
      if (force || !last || now - last.at.getTime() >= PAGE_EVERY_MS) {
        try {
          const p = await pageInfo(cfg, page, token);
          await prisma.facebookPageStat.create({ data: { channelId: slug, pageId: page.pageId, name: p.name, link: p.link, times: page.times, ...(page.social ? { social: page.social } : {}), followers: p.followers, fans: p.fans } });
          console.log(`page: ${p.followers ?? "?"} followers`);
        } catch (e) { console.log(`::warning::${slug}: page info: ${e instanceof Error ? e.message : e}`); }
      }
      const rows = await prisma.$queryRaw<{ id: string; fb: unknown }[]>`SELECT id, style->'facebook' AS fb FROM "Video" WHERE "channelId" = ${slug} AND "deletedAt" IS NULL AND style->'facebook'->>'postId' IS NOT NULL`;
      // each Reel's last reading: when, and whether it had plays (one without, e.g. before read_insights, is read again soon)
      const lastRead = new Map((await prisma.$queryRaw<{ videoId: string; at: Date; plays: number | null }[]>`
        SELECT DISTINCT ON ("videoId") "videoId", at, plays FROM "FacebookStat" WHERE "channelId" = ${slug} ORDER BY "videoId", at DESC`).map((g) => [g.videoId, g]));
      let read = 0;
      for (const r of rows) {
        const fb = fbOf({ facebook: r.fb });
        if (!fb.postId) continue;
        const postedAgo = now - (fb.postedAt ? Date.parse(fb.postedAt) : now);
        const every = refreshAfterMs(postedAgo);
        const prev = lastRead.get(r.id);
        const wait = prev && prev.plays === null ? Math.min(every ?? NO_PLAYS_RETRY_MS, NO_PLAYS_RETRY_MS) : every;
        if (wait === null || (!force && now - (prev?.at.getTime() ?? 0) < wait)) continue;
        try {
          const s = await reelStats(cfg, fb.postId, token, bad);
          await prisma.facebookStat.create({ data: { videoId: r.id, channelId: slug, reelId: fb.postId, ...s,
            avgWatchMs: s.avgWatchMs === null ? null : Math.round(s.avgWatchMs) } });
          read++;
          console.log(`${r.id}: ${s.plays ?? "?"} plays, ${s.reach ?? "?"} reached, ${s.likes ?? "?"} likes`);
        } catch (e) { console.log(`::warning::${r.id} (${fb.postId}): ${e instanceof Error ? e.message : e}`); }
      }
      console.log(`${read} of ${rows.length} Reels read`);
    }
    if (bad.size) console.log(`::notice::Facebook refused these insights: ${[...bad].join(", ")} (needs the read_insights permission: rerun npm run fb-token)`);
  } finally {
    await prisma.$disconnect();
  }
}

await main();
