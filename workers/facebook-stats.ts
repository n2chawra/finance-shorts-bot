/**
 * Facebook stats (owner, 2026-12-14, the dashboard's Facebook tab): each posted Reel's plays, reach, watch time,
 * likes, comments, shares, follows and views by followers into FacebookStat, each Page's days into FacebookPageDay and its
 * followers' countries and cities into FacebookAudience, its newest retention curve into FacebookRetention, and each Page's followers into FacebookPageStat. A new
 * Reel is read every 2 hours, then every 8, then daily, and not after 60 days (lib/facebook.ts refreshAfterMs).
 * Runs after the poster in .github/workflows/facebook.yml.
 */
import path from "node:path";

import { Prisma, type PrismaClient } from "@prisma/client";

import { newPrisma } from "./lib/db.ts";
import { readPageInsights } from "./lib/facebook-page.ts";
import { loadConfig, pageInfo, reelStats, refreshAfterSql, type FbConfig } from "./lib/facebook.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const PAGE_EVERY_MS = 3 * 3_600_000;
/** A reading without plays (insights refused or not in yet) is taken again after this long, whatever the Reel's age. */
const NO_PLAYS_RETRY_MS = 30 * 60_000;

/** The pages whose followers were last read over PAGE_EVERY_MS ago (all of them with `force`). */
async function duePages(prisma: PrismaClient, slugs: string[], now: number, force: boolean): Promise<Set<string>> {
  const rows = await prisma.$queryRaw<{ slug: string }[]>`
    SELECT slug FROM unnest(${slugs}::text[]) AS slug WHERE ${force}::boolean
      OR NOT EXISTS (SELECT 1 FROM "FacebookPageStat" s WHERE s."channelId" = slug AND s.at > ${new Date(now - PAGE_EVERY_MS)})`;
  return new Set(rows.map((r) => r.slug));
}

type DueReel = { id: string; channelId: string; postId: string };
/** The Reels to read now, chosen in the database: the list of every Reel ever posted, with its last reading, grew by
 * 8 a day and came back every hour (egress, 2026-12-22). With `force` every Reel under 60 days old. */
async function dueReels(prisma: PrismaClient, slugs: string[], now: number, force: boolean): Promise<DueReel[]> {
  // one without its posting time counts as new
  const age = Prisma.sql`(${now}::float8 - coalesce(extract(epoch FROM nullif(v.style->'facebook'->>'postedAt', '')::timestamptz) * 1000, ${now}::float8))`;
  return prisma.$queryRaw<DueReel[]>`
    SELECT v.id, v."channelId", v.style->'facebook'->>'postId' AS "postId" FROM "Video" v
    LEFT JOIN LATERAL (SELECT s.at, s.plays FROM "FacebookStat" s WHERE s."videoId" = v.id ORDER BY s.at DESC LIMIT 1) last ON true
    CROSS JOIN LATERAL (SELECT CASE WHEN last.at IS NOT NULL AND last.plays IS NULL THEN ${NO_PLAYS_RETRY_MS}::float8 ELSE ${refreshAfterSql(age)} END AS ms) wait
    WHERE v."channelId" = ANY(${slugs}::text[]) AND v."deletedAt" IS NULL AND v.style->'facebook'->>'postId' <> '' AND wait.ms IS NOT NULL
      AND (${force}::boolean OR last.at IS NULL OR ${now}::float8 - extract(epoch FROM last.at) * 1000 >= wait.ms)
    ORDER BY v.id`;
}

/** The Page's daily numbers and where its followers live (lib/facebook-page.ts). */
async function savePageInsights(prisma: PrismaClient, cfg: FbConfig, slug: string, pageId: string, token: string): Promise<void> {
  const [last] = await prisma.$queryRaw<{ day: string | null }[]>`SELECT max(day) AS day FROM "FacebookPageDay" WHERE "channelId" = ${slug}`;
  const { days, audience, refused } = await readPageInsights(cfg, pageId, token, last?.day ?? null);
  if (days.length) await prisma.$executeRaw`
    INSERT INTO "FacebookPageDay" AS d ("channelId", day, views, "followerViews", reach, "watchMin", "views30s", reactions, follows, unfollows, visits)
    SELECT ${slug}, x.* FROM jsonb_to_recordset(${JSON.stringify(days)}::jsonb)
      AS x(day text, views int, "followerViews" int, reach int, "watchMin" float8, "views30s" int, reactions int, follows int, unfollows int, visits int)
    ON CONFLICT ("channelId", day) DO UPDATE SET views = coalesce(excluded.views, d.views), "followerViews" = coalesce(excluded."followerViews", d."followerViews"),
      reach = coalesce(excluded.reach, d.reach), "watchMin" = coalesce(excluded."watchMin", d."watchMin"), "views30s" = coalesce(excluded."views30s", d."views30s"),
      reactions = coalesce(excluded.reactions, d.reactions), follows = coalesce(excluded.follows, d.follows), unfollows = coalesce(excluded.unfollows, d.unfollows), visits = coalesce(excluded.visits, d.visits)`;
  if (audience) {
    const data = { ...audience, at: new Date() };
    await prisma.facebookAudience.upsert({ where: { channelId: slug }, update: data, create: { channelId: slug, ...data }, select: { channelId: true } });
  }
  console.log(`page insights: ${days.length} days${days.length ? ` to ${days.at(-1)!.day}` : ""}, ${audience ? `${audience.countries.length} countries, ${audience.cities.length} cities` : "no follower countries yet"}`);
  for (const r of refused) console.log(`::notice::${slug}: Facebook refused ${r}`);
}

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  if (!Object.keys(tokens).length) { console.log("FB_PAGE_TOKENS isn't set: no stats."); return; }
  const prisma = newPrisma();
  const now = Date.now();
  const bad = new Set<string>();
  const force = process.env.FB_STATS_NOW === "1";   // the workflow's stats_now input
  try {
    const pages = Object.entries(cfg.pages).filter(([, page]) => page.pageId && tokens[page.pageId]), slugs = pages.map(([slug]) => slug);
    const readPage = await duePages(prisma, slugs, now, force), reels = await dueReels(prisma, slugs, now, force);
    for (const [slug, page] of pages) {
      const token = tokens[page.pageId]!;
      console.log(`== ${page.name} (${slug})`);
      if (readPage.has(slug)) {
        try {
          const p = await pageInfo(cfg, page, token);
          await prisma.facebookPageStat.create({ data: { channelId: slug, pageId: page.pageId, name: p.name, link: p.link, times: page.times, ...(page.social ? { social: page.social } : {}), followers: p.followers, fans: p.fans }, select: { id: true } });
          console.log(`page: ${p.followers ?? "?"} followers`);
        } catch (e) { console.log(`::warning::${slug}: page info: ${e instanceof Error ? e.message : e}`); }
        try { await savePageInsights(prisma, cfg, slug, page.pageId, token); }
        catch (e) { console.log(`::warning::${slug}: page insights: ${e instanceof Error ? e.message : e}`); }
      }
      const due = reels.filter((r) => r.channelId === slug);
      let read = 0;
      for (const r of due) {
        try {
          const { curve, ...s } = await reelStats(cfg, page.pageId, r.postId, token, bad);
          await prisma.facebookStat.create({ data: { videoId: r.id, channelId: slug, reelId: r.postId, ...s,
            avgWatchMs: s.avgWatchMs === null ? null : Math.round(s.avgWatchMs) }, select: { id: true } });
          // only the newest curve is kept: one row a video
          if (curve) await prisma.facebookRetention.upsert({ where: { videoId: r.id }, update: { curve, at: new Date() }, create: { videoId: r.id, channelId: slug, curve }, select: { videoId: true } });
          read++;
          console.log(`${r.id}: ${s.plays ?? "?"} plays, ${s.reach ?? "?"} reached, ${s.likes ?? "?"} likes${curve ? `, ${curve.length}-point curve` : ""}`);
        } catch (e) { console.log(`::warning::${r.id} (${r.postId}): ${e instanceof Error ? e.message : e}`); }
      }
      console.log(`${read} of ${due.length} due Reels read`);
    }
    if (bad.size) console.log(`::notice::Facebook refused these insights: ${[...bad].join(", ")} (needs the read_insights permission: rerun npm run fb-token)`);
  } finally {
    await prisma.$disconnect();
  }
}

await main();
