/**
 * The Facebook tab from Postgres (lib/facebook.ts): the switcher's channel's posted Reels (style->'facebook'), each with its
 * newest FacebookStat reading and its plays at 24 and 48 hours, the plays gained and followers per IST day, the Page and its
 * image posts. The database picks and adds up: the readings themselves never leave it (Supabase egress).
 *
 * Column timestamps are `timestamp` holding UTC. Every comparison and output below works on that value as it is (never
 * through the session's time zone); style's postedAt is an ISO string with Z, turned into the same kind of UTC timestamp.
 */
import { Prisma } from "@prisma/client";

import { shortName } from "./categories";
import { currentChannel } from "./channel-scope";
import { docKey } from "./channel-scopes";
import { buildFacebook, istDayOf, reelJudgeOf, SocialSlotsSchema, FbAudienceSchema, summaryOf, type Facebook, type FacebookAll, type FacebookOfChannel, type FbDaysIn, type FbPulse, type FbReelIn, type FbViews, NO_VIEWS, type ReelJudge, type Social, type SocialItem } from "./facebook";
import { prismaAll as prisma } from "./prisma";

const DAY_MS = 86_400_000;
/** Days of daily numbers read; the page shows 28. */
const DAYS = 60;
/** Image posts and Stories shown: 5 a day, so about three weeks. */
const SOCIAL_TAKE = 100;
/** Pages read at once on All Facebook pages: one takes 6 of the pool's 12 connections (lib/prisma.ts). */
const PAGES_AT_ONCE = 2;

/** The IST day `back` days before today. */
const dayBack = (back: number, now: number) => istDayOf(now - back * DAY_MS);
/** The IST day of a UTC `timestamp` column, as 'YYYY-MM-DD'. */
const istDay = (col: Prisma.Sql) => Prisma.sql`to_char(${col} + interval '330 minutes', 'YYYY-MM-DD')`;
const POSTED = Prisma.sql`(nullif(v.style->'facebook'->>'postedAt', '')::timestamptz AT TIME ZONE 'UTC')`;
const ON_PAGE = Prisma.sql`v."deletedAt" IS NULL AND v.style->'facebook'->>'postId' <> ''`;

/**
 * Plays gained per channel and IST day ("channelId", day, plays): each reading less the Reel's reading before it, never
 * below 0, on the day it was taken. A Reel's first reading counts in full only within 48 h of posting; a later one is just
 * the starting point. Days with nothing to compare are left out. Every reading is looked at, whatever days the caller keeps.
 */
const gainedPlays = (channel?: string) => Prisma.sql`
  SELECT g."channelId", g.day, sum(g.gain)::float8 AS plays
  FROM (
    SELECT r."channelId", ${istDay(Prisma.sql`r.at`)} AS day,
      CASE WHEN r.prev IS NOT NULL THEN greatest(r.plays - r.prev, 0)
           WHEN r.at <= r.posted + interval '48 hours' THEN r.plays END AS gain
    FROM (
      SELECT p."channelId", p.posted, s.at, s.plays, lag(s.plays) OVER (PARTITION BY s."videoId" ORDER BY s.at, s.id) AS prev
      FROM (
        SELECT v.id, v."channelId", ${POSTED} AS posted FROM "Video" v
        WHERE ${ON_PAGE} ${channel === undefined ? Prisma.empty : Prisma.sql`AND v."channelId" = ${channel}`}
        OFFSET 0
      ) p JOIN "FacebookStat" s ON s."videoId" = p.id
      WHERE s.plays IS NOT NULL
    ) r
  ) g
  WHERE g.gain IS NOT NULL
  GROUP BY g."channelId", g.day`;

export async function getFacebook(): Promise<Facebook> {
  return facebookOf(await currentChannel());
}

/** Every channel that has a Facebook Page (a Page reading or a posted Reel), the most plays this week first. */
export async function getFacebookAll(): Promise<FacebookAll> {
  const channels = await prisma.$queryRaw<{ id: string; name: string }[]>`
    SELECT c.id, c.name FROM "Channel" c
    WHERE c.status::text <> 'deleting' AND (EXISTS (SELECT 1 FROM "FacebookPageStat" s WHERE s."channelId" = c.id)
      OR EXISTS (SELECT 1 FROM "Video" v WHERE v."channelId" = c.id AND ${ON_PAGE}))
    ORDER BY c.id`;
  const views = await viewsOf(), pages: FacebookOfChannel[] = [];
  for (let i = 0; i < channels.length; i += PAGES_AT_ONCE)
    pages.push(...await Promise.all(channels.slice(i, i + PAGES_AT_ONCE).map(async (c) => summaryOf(c.id, c.name, await facebookOf(c.id, { lean: true, views: views.get(c.id) ?? NO_VIEWS })))));
  return { pages: pages.sort((a, b) => (b.growth.plays ?? -1) - (a.growth.plays ?? -1) || (b.page?.followers ?? 0) - (a.page?.followers ?? 0)) };
}

/** Days of views kept one by one; older ones come only inside their month's sum. */
const VIEW_DAYS = 90;

/** Each Page's views per day and per month (lib/facebook.ts FbViews), of every Page in one query or of one. */
async function viewsOf(channel?: string): Promise<Map<string, FbViews>> {
  const mine = channel === undefined ? Prisma.empty : Prisma.sql`AND d."channelId" = ${channel}`;
  const rows = await prisma.$queryRaw<{ id: string; key: string; views: number; since: string }[]>`
    SELECT d."channelId" AS id, d.day AS key, d.views::float8 AS views, d.day AS since FROM "FacebookPageDay" d
    WHERE d.views IS NOT NULL AND d.day > ${dayBack(VIEW_DAYS, Date.now())} ${mine}
    UNION ALL
    SELECT d."channelId", left(d.day, 7), sum(d.views)::float8, min(d.day) FROM "FacebookPageDay" d
    WHERE d.views IS NOT NULL ${mine} GROUP BY 1, 2
    ORDER BY key`;
  const out = new Map<string, FbViews>();
  for (const r of rows) {
    const v = out.get(r.id) ?? { days: [], months: [] };
    if (r.key.length === 7) v.months.push({ month: r.key, views: r.views, from: r.since });
    else v.days.push({ day: r.key, views: r.views });
    out.set(r.id, v);
  }
  return out;
}

/** One channel's image posts and Stories, newest slot first, each with its newest reading only; `from` = the first day. */
async function socialOf(channel: string, from?: string): Promise<Omit<Social, "slots">> {
  const [rows, [ch]] = await Promise.all([
    prisma.socialPost.findMany({ where: { channelId: channel, ...(from ? { slot: { gte: from } } : {}) }, orderBy: { slot: "desc" }, take: SOCIAL_TAKE,
      select: { id: true, kind: true, format: true, title: true, slot: true, state: true, tries: true, error: true, fbId: true, permalink: true, postedAt: true } }),
    prisma.$queryRaw<{ posts: unknown; stories: unknown }[]>`SELECT settings->'socialPosts' AS posts, settings->'socialStories' AS stories FROM "Channel" WHERE id = ${channel}`,
  ]);
  type Row = { postId: string } & Pick<SocialItem, "reach" | "views" | "reactions" | "comments" | "shares" | "clicks">;
  const ids = rows.map((r) => r.id);
  const stats = ids.length ? await prisma.$queryRaw<Row[]>`
    SELECT DISTINCT ON ("postId") "postId", reach, views, reactions, comments, shares, clicks
    FROM "SocialStat" WHERE "postId" = ANY(${ids}) ORDER BY "postId", at DESC` : [];
  const of = new Map(stats.map((s) => [s.postId, s]));
  return {
    channel, on: { posts: ch?.posts !== false, stories: ch?.stories !== false },
    items: rows.map((r) => {
      const s = of.get(r.id);
      return { id: r.id, kind: r.kind === "story" ? "story" : "post", format: r.format, title: r.title, slot: r.slot, state: r.state, tries: r.tries, error: r.error,
        url: r.permalink ?? (r.fbId && r.kind !== "story" ? `https://www.facebook.com/${r.fbId}` : null), postedAt: r.postedAt?.toISOString() ?? null,
        reach: s?.reach ?? null, views: s?.views ?? null, reactions: s?.reactions ?? null, comments: s?.comments ?? null, shares: s?.shares ?? null, clicks: s?.clicks ?? null };
    }),
  };
}

/** The channel's Reels, each with its newest reading that has plays (else its newest) and its plays at 24 and 48 hours. */
async function reelsOf(channel: string, lean: boolean): Promise<FbReelIn[]> {
  // the first reading with plays from `from` to `to` hours after posting
  const playsAt = (from: number, to: number) => Prisma.sql`(
    SELECT s.plays FROM "FacebookStat" s WHERE s."videoId" = v.id AND s.plays IS NOT NULL
      AND s.at >= p.posted + ${`${from} hours`}::text::interval AND s.at <= p.posted + ${`${to} hours`}::text::interval
    ORDER BY s.at LIMIT 1)`;
  // three decimals are plenty for a curve, at a third of the bytes
  const curve = lean ? Prisma.sql`NULL::float8[]` : Prisma.sql`(
    SELECT array_agg(round(c.x::numeric, 3)::float8 ORDER BY c.i) FROM "FacebookRetention" t, unnest(t.curve) WITH ORDINALITY AS c(x, i)
    WHERE t."videoId" = v.id AND t."channelId" = ${channel})`;
  const rows = await prisma.$queryRaw<FbReelIn[]>`
    SELECT v.id, v.title, v.format, v.script->>'story' AS story, v."durationSec"::float8 AS "durationSec",
      v.style->'facebook'->>'postId' AS "reelId", nullif(v.style->'facebook'->>'postedAt', '') AS "postedAt",
      coalesce(v.style->'facebook'->>'manual' = 'true', false) AS manual,
      cur.plays, cur.reach, cur."avgWatchMs"::float8 / 1000 AS "avgWatchSec", cur.likes, cur.comments, cur.shares, cur.followers AS follows, cur."followerViews", cur."otherViews",
      to_char(cur.at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "readAt",
      ${playsAt(24, 36)} AS plays24, ${playsAt(48, 60)} AS plays48,
      coalesce(u."liveViews", (SELECT sum(d.views) FROM "VideoStat" d WHERE d."uploadId" = u.id))::float8 AS "ytViews",
      ${curve} AS retention
    FROM "Video" v
    CROSS JOIN LATERAL (SELECT ${POSTED} AS posted OFFSET 0) p
    LEFT JOIN LATERAL (
      SELECT s.at, s.plays, s.reach, s."avgWatchMs", s.likes, s.comments, s.shares, s.followers, s."followerViews", s."otherViews"
      FROM "FacebookStat" s WHERE s."videoId" = v.id ORDER BY (s.plays IS NULL), s.at DESC LIMIT 1
    ) cur ON true
    LEFT JOIN "Upload" u ON u."videoId" = v.id
    WHERE v."channelId" = ${channel} AND ${ON_PAGE}`;
  return rows.map((r) => ({ ...r, retention: r.retention?.length ? r.retention : null }));
}

/** Plays gained and the last follower count of each IST day, over the last DAYS days. */
async function daysOf(channel: string, now: number): Promise<FbDaysIn> {
  const from = dayBack(DAYS - 1, now);
  const rows = await prisma.$queryRaw<{ day: string; plays: number | null; followers: number | null }[]>`
    SELECT d.day, d.plays, NULL::int AS followers FROM (${gainedPlays(channel)}) d WHERE d.day >= ${from}
    UNION ALL
    SELECT f.day, NULL::float8, f.followers FROM (
      SELECT DISTINCT ON (x.day) x.day, x.followers
      FROM (SELECT ${istDay(Prisma.sql`s.at`)} AS day, s.at, s.followers FROM "FacebookPageStat" s WHERE s."channelId" = ${channel} AND s.followers IS NOT NULL) x
      ORDER BY x.day, x.at DESC
    ) f WHERE f.day >= ${from}
    ORDER BY day`;
  return {
    plays: rows.flatMap((r) => (r.plays === null ? [] : [{ day: r.day, plays: r.plays }])),
    followers: rows.flatMap((r) => (r.followers === null ? [] : [{ day: r.day, followers: r.followers }])),
  };
}

/** The story formats' short names, as the Categories page shows them; only the names leave the improver's document. */
async function storyNamesOf(channel: string): Promise<Record<string, string>> {
  const rows = await prisma.$queryRaw<{ id: string; name: string }[]>`
    WITH doc AS MATERIALIZED (SELECT value FROM "RepoDoc" WHERE key = ${docKey("categories", channel)})
    SELECT DISTINCT ON (n.id) n.id, n.name FROM (
      SELECT c.value->>'id' AS id, c.value->>'name' AS name, 0 AS rank FROM doc,
        jsonb_array_elements(CASE WHEN jsonb_typeof(doc.value->'catalog') = 'array' THEN doc.value->'catalog' ELSE '[]'::jsonb END) c
      UNION ALL
      SELECT f.key, f.value->>'name', 1 FROM doc,
        jsonb_each(CASE WHEN jsonb_typeof(doc.value->'formats') = 'object' THEN doc.value->'formats' ELSE '{}'::jsonb END) f
    ) n WHERE n.id IS NOT NULL AND n.name <> '' ORDER BY n.id, n.rank`;
  return Object.fromEntries(rows.map((r) => [r.id, shortName(r.name)]));
}

/** The Reel judge's report; its list of Reels and the reviewer's scores (lib/reviewer.db.ts) stay in the database (egress). */
async function judgeOf(channel: string): Promise<ReelJudge | null> {
  const [row] = await prisma.$queryRaw<{ value: unknown }[]>`
    SELECT value - 'reels' - 'reviewer' AS value FROM "RepoDoc" WHERE key = ${docKey("reelJudge", channel)} AND jsonb_typeof(value) = 'object'`;
  return reelJudgeOf(row?.value);
}

/** Days of the Page's own numbers read: 90 to show and the 90 before to compare with. */
const HISTORY_DAYS = 180;

/** One channel's Facebook tab: every query names the channel, on the unscoped client, so any channel can be read. `lean`
 * (All Facebook pages) leaves out the retention curves, the Reel judge and all but the last 8 days of image posts. */
async function facebookOf(channel: string, { lean = false, views }: { lean?: boolean; views?: FbViews } = {}): Promise<Facebook> {
  const now = Date.now();
  const [reels, days, page, storyNames, social, judge, history, audience, ownViews] = await Promise.all([
    reelsOf(channel, lean),
    daysOf(channel, now),
    prisma.facebookPageStat.findFirst({ where: { channelId: channel }, orderBy: { at: "desc" }, select: { name: true, link: true, times: true, followers: true, social: true } }),
    storyNamesOf(channel),
    socialOf(channel, lean ? dayBack(7, now) : undefined),
    lean ? null : judgeOf(channel),
    lean ? [] : prisma.facebookPageDay.findMany({ where: { channelId: channel, day: { gte: dayBack(HISTORY_DAYS + 2, now) } }, orderBy: { day: "asc" }, omit: { channelId: true } }),
    lean ? null : prisma.facebookAudience.findUnique({ where: { channelId: channel }, omit: { channelId: true } }),
    views ?? viewsOf(channel).then((m) => m.get(channel) ?? NO_VIEWS),
  ]);
  return buildFacebook({
    hasPage: page !== null || reels.length > 0,
    // a reading Facebook gave no follower count for falls back to the day before's
    page: page && { name: page.name, link: page.link, times: page.times, followers: page.followers ?? days.followers.at(-1)?.followers ?? null },
    days, reels, storyNames, judge, history, views: ownViews, audience: FbAudienceSchema.safeParse(audience && { ...audience, at: audience.at.toISOString() }).data ?? null, social: { ...social, slots: SocialSlotsSchema.safeParse(page?.social).data ?? null },
  }, now);
}

/** Followers now and the last PULSE_DAYS days of views and follows (the Overview's cards); null for a channel without a Page. */
const PULSE_DAYS = 63; // 30 and the 30 before, with room for the open day and a late reading
export async function getFacebookPulse(): Promise<FbPulse | null> {
  const channelId = await currentChannel();
  const [page, days, months] = await Promise.all([
    prisma.facebookPageStat.findFirst({ where: { channelId, followers: { not: null } }, orderBy: { at: "desc" }, select: { followers: true } }),
    prisma.facebookPageDay.findMany({ where: { channelId, day: { gte: dayBack(PULSE_DAYS, Date.now()) } }, orderBy: { day: "asc" }, select: { day: true, views: true, follows: true, unfollows: true } }),
    prisma.$queryRaw<FbPulse["months"]>`
      SELECT left(day, 7) AS month, sum(views)::float8 AS views, count(*)::int AS days FROM "FacebookPageDay"
      WHERE "channelId" = ${channelId} AND views IS NOT NULL GROUP BY 1 ORDER BY 1`,
  ]);
  return page || days.length ? { followers: page?.followers ?? null, days, months } : null;
}
