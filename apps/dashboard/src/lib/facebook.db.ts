/**
 * The Facebook tab from Postgres (lib/facebook.ts): the switcher's channel's posted Reels (style->'facebook', read in
 * SQL so the rest of style never leaves the database), their FacebookStat readings, the Page's followers and the
 * Short's YouTube views (the live counter, else the Analytics days).
 */
import { currentChannel } from "./channel-scope";
import { buildFacebook, facebookWhere, SocialSlotsSchema, type Facebook, type FacebookAll, type Social, type SocialItem } from "./facebook";
import { prismaAll as prisma } from "./prisma";

const STATS_DAYS = 60;
/** Image posts and Stories shown: 5 a day, so about three weeks. */
const SOCIAL_TAKE = 100;

export async function getFacebook(): Promise<Facebook> {
  return facebookOf(await currentChannel());
}

/** Every channel that has a Facebook Page (a Page reading or a posted Reel), each with its own tab's data. */
export async function getFacebookAll(): Promise<FacebookAll> {
  const [pageRows, reelRows] = await Promise.all([
    prisma.facebookPageStat.findMany({ distinct: ["channelId"], select: { channelId: true } }),
    prisma.$queryRaw<{ channelId: string }[]>`
      SELECT DISTINCT "channelId" FROM "Video" WHERE "deletedAt" IS NULL AND style->'facebook'->>'postId' IS NOT NULL`,
  ]);
  const ids = [...new Set([...pageRows, ...reelRows].map((r) => r.channelId))];
  const channels = await prisma.channel.findMany({ where: { id: { in: ids }, status: { not: "deleting" } }, select: { id: true, name: true } });
  const pages = await Promise.all(channels.map(async (c) => ({ channel: c.id, channelName: c.name, ...(await facebookOf(c.id)) })));
  return { pages: pages.sort((a, b) => (b.page?.followers ?? 0) - (a.page?.followers ?? 0) || (b.totals.plays ?? 0) - (a.totals.plays ?? 0)) };
}

/** One channel's image posts and Stories, newest slot first, each with its newest reading only (Supabase egress). */
async function socialOf(channel: string): Promise<Social> {
  const [rows, [ch], last] = await Promise.all([
    prisma.socialPost.findMany({ where: { channelId: channel }, orderBy: { slot: "desc" }, take: SOCIAL_TAKE,
      select: { id: true, kind: true, format: true, title: true, slot: true, state: true, tries: true, error: true, fbId: true, permalink: true, postedAt: true } }),
    prisma.$queryRaw<{ posts: unknown; stories: unknown }[]>`SELECT settings->'socialPosts' AS posts, settings->'socialStories' AS stories FROM "Channel" WHERE id = ${channel}`,
    prisma.facebookPageStat.findFirst({ where: { channelId: channel }, orderBy: { at: "desc" }, select: { social: true } }),
  ]);
  type Row = { postId: string } & Pick<SocialItem, "reach" | "views" | "reactions" | "comments" | "shares" | "clicks">;
  const ids = rows.map((r) => r.id);
  const stats = ids.length ? await prisma.$queryRaw<Row[]>`
    SELECT DISTINCT ON ("postId") "postId", reach, views, reactions, comments, shares, clicks
    FROM "SocialStat" WHERE "postId" = ANY(${ids}) ORDER BY "postId", at DESC` : [];
  const of = new Map(stats.map((s) => [s.postId, s]));
  return {
    channel, slots: SocialSlotsSchema.safeParse(last?.social).data ?? null,
    on: { posts: ch?.posts !== false, stories: ch?.stories !== false },
    items: rows.map((r) => {
      const s = of.get(r.id);
      return { id: r.id, kind: r.kind === "story" ? "story" : "post", format: r.format, title: r.title, slot: r.slot, state: r.state, tries: r.tries, error: r.error,
        url: r.permalink ?? (r.fbId && r.kind !== "story" ? `https://www.facebook.com/${r.fbId}` : null), postedAt: r.postedAt?.toISOString() ?? null,
        reach: s?.reach ?? null, views: s?.views ?? null, reactions: s?.reactions ?? null, comments: s?.comments ?? null, shares: s?.shares ?? null, clicks: s?.clicks ?? null };
    }),
  };
}

/** One channel's Facebook tab: explicit channel filters on the unscoped client, so any channel can be read. */
async function facebookOf(channel: string): Promise<Facebook> {
  const where = facebookWhere(channel, new Date(Date.now() - STATS_DAYS * 86_400_000));
  const [rows, pages, stats, social] = await Promise.all([
    prisma.$queryRaw<{ id: string; title: string; durationSec: number; reelId: string; postedAt: string | null; manual: boolean | null }[]>`
      SELECT id, title, "durationSec", style->'facebook'->>'postId' AS "reelId", style->'facebook'->>'postedAt' AS "postedAt",
             (style->'facebook'->>'manual')::boolean AS manual
      FROM "Video" WHERE "channelId" = ${channel} AND "deletedAt" IS NULL AND style->'facebook'->>'postId' IS NOT NULL`,
    prisma.facebookPageStat.findMany({ where: where.pages, orderBy: { at: "asc" }, select: { name: true, link: true, times: true, at: true, followers: true } }),
    prisma.facebookStat.findMany({ where: where.stats, select: { videoId: true, at: true, plays: true, reach: true, avgWatchMs: true, likes: true, comments: true, shares: true, followers: true } }),
    socialOf(channel),
  ]);
  const ids = rows.map((r) => r.id);
  const uploads = ids.length ? await prisma.upload.findMany({ where: { videoId: { in: ids } }, select: { id: true, videoId: true, liveViews: true } }) : [];
  const sums = uploads.length ? await prisma.videoStat.groupBy({ by: ["uploadId"], where: { uploadId: { in: uploads.map((u) => u.id) } }, _sum: { views: true } }) : [];
  const sumOf = new Map(sums.map((s) => [s.uploadId, s._sum.views ?? null]));
  const ytOf = new Map(uploads.map((u) => [u.videoId, u.liveViews ?? sumOf.get(u.id) ?? null]));
  return buildFacebook(pages.length > 0 || rows.length > 0, pages,
    rows.map((r) => ({ id: r.id, title: r.title, durationSec: r.durationSec, reelId: r.reelId, postedAt: r.postedAt, manual: Boolean(r.manual), ytViews: ytOf.get(r.id) ?? null })),
    stats, Date.now(), social);
}
