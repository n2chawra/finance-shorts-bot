/**
 * The Calendar page from Postgres (lib/calendar.ts), in two statements that name the switcher's channel. The newest reading
 * of each post is picked in SQL, and only the month asked for leaves the database (Supabase egress).
 *
 * Column timestamps are `timestamp` holding UTC, compared as they are (see lib/facebook.db.ts).
 */
import { Prisma } from "@prisma/client";

import { monthSpan, socialTimesOf, type Calendar, type CalendarItem } from "./calendar";
import { currentChannel } from "./channel-scope";
import { istDayOf } from "./facebook";
import { prismaAll as prisma } from "./prisma";
import { socialPlan } from "./social-plan";

const utc = (d: Date) => Prisma.sql`(${d.toISOString()}::text::timestamptz AT TIME ZONE 'UTC')`;
const iso = (col: Prisma.Sql) => Prisma.sql`to_char(${col}, 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`;

/** Reels and long videos by the moment they were posted, image posts and Stories the same (by slot while not out). */
function itemsOf(channel: string, from: Date, to: Date): Promise<CalendarItem[]> {
  return prisma.$queryRaw<CalendarItem[]>`
    SELECT v.id, CASE WHEN v.format = 'long' THEN 'long' ELSE 'reel' END AS what, v.title, ${iso(Prisma.sql`p.posted`)} AS at, 'posted' AS state,
      'https://www.facebook.com/reel/' || (v.style->'facebook'->>'postId') AS url, s.plays, s.reach, s.likes, s.comments, s.shares
    FROM "Video" v
    CROSS JOIN LATERAL (SELECT (nullif(v.style->'facebook'->>'postedAt', '')::timestamptz AT TIME ZONE 'UTC') AS posted OFFSET 0) p
    LEFT JOIN LATERAL (
      SELECT f.plays, f.reach, f.likes, f.comments, f.shares FROM "FacebookStat" f WHERE f."videoId" = v.id ORDER BY (f.plays IS NULL), f.at DESC LIMIT 1
    ) s ON true
    WHERE v."channelId" = ${channel} AND v."deletedAt" IS NULL AND v.style->'facebook'->>'postId' <> '' AND p.posted >= ${utc(from)} AND p.posted < ${utc(to)}
    UNION ALL
    SELECT x.id, CASE WHEN x.kind = 'story' THEN 'story' ELSE 'post' END, x.title, ${iso(Prisma.sql`p.posted`)},
      CASE x.state WHEN 'posted' THEN 'posted' WHEN 'failed' THEN 'failed' ELSE 'pending' END,
      coalesce(x.permalink, CASE WHEN x.kind <> 'story' THEN 'https://www.facebook.com/' || x."fbId" END), NULL::int, s.reach, s.reactions, s.comments, s.shares
    FROM "SocialPost" x
    CROSS JOIN LATERAL (SELECT coalesce(x."postedAt", (x.slot || ':00+05:30')::timestamptz AT TIME ZONE 'UTC') AS posted OFFSET 0) p
    LEFT JOIN LATERAL (
      SELECT t.reach, t.reactions, t.comments, t.shares FROM "SocialStat" t WHERE t."postId" = x.id ORDER BY t.at DESC LIMIT 1
    ) s ON true
    WHERE x."channelId" = ${channel} AND p.posted >= ${utc(from)} AND p.posted < ${utc(to)}`;
}

type PageRow = {
  only: boolean; paused: boolean; posts: boolean; stories: boolean; hasPage: boolean; times: string[] | null; social: unknown;
  before: number | null; first: number | null; last: number | null; firstAt: Date | null; lastAt: Date | null; ready: Calendar["queue"]; taken: string[];
};

/** The Page's slots and followers, and the Shorts workers/facebook.ts could post now, in its order. */
async function pageOf(channel: string, from: Date, to: Date): Promise<PageRow | undefined> {
  const reading = (where: Prisma.Sql, order: Prisma.Sql) => Prisma.sql`LEFT JOIN LATERAL (
    SELECT s.followers, s.at FROM "FacebookPageStat" s WHERE s."channelId" = c.id AND s.followers IS NOT NULL AND ${where} ORDER BY s.at ${order} LIMIT 1)`;
  const inMonth = Prisma.sql`s.at >= ${utc(from)} AND s.at < ${utc(to)}`;
  const yesterday = istDayOf(Date.now() - 86_400_000);
  const rows = await prisma.$queryRaw<PageRow[]>`
    SELECT c.only, c.paused, c.posts, c.stories, p.times, p.social,
      (c.only OR p.times IS NOT NULL OR EXISTS (SELECT 1 FROM "Video" v WHERE v."channelId" = c.id AND v."deletedAt" IS NULL AND v.style->'facebook'->>'postId' <> '')) AS "hasPage",
      b.followers AS before, f.followers AS first, l.followers AS last, f.at AS "firstAt", l.at AS "lastAt",
      coalesce((SELECT jsonb_agg(jsonb_build_object('id', r.id, 'title', r.title, 'createdAt', ${iso(Prisma.sql`r."createdAt"`)}) ORDER BY r.i) FROM (
        SELECT v.id, v.title, v."createdAt", row_number() OVER (ORDER BY CASE WHEN c.only THEN v."pickedAt" END ASC NULLS LAST, CASE WHEN c.only THEN v."queuePosition" END ASC NULLS LAST, v."createdAt" DESC) AS i
        FROM "Video" v
        WHERE v."channelId" = c.id AND v.format = 'short' AND v.status::text IN ('queued', 'scheduled', 'published') AND v."deletedAt" IS NULL AND v."durationSec" <= 90
          AND (c.only OR v."createdAt" >= (now() AT TIME ZONE 'UTC') - interval '2 days')
          AND coalesce(v.style->'facebook'->>'postId', '') = '' AND coalesce((v.style->'facebook'->>'tries')::int, 0) < 3
        ORDER BY i LIMIT 30
      ) r), '[]'::jsonb) AS ready,
      ARRAY(
        SELECT v.style->'facebook'->>'slot' FROM "Video" v WHERE v."channelId" = c.id AND v.style->'facebook'->>'slot' >= ${yesterday} AND v.style->'facebook'->>'slot' ~ '^\\d'
        UNION SELECT x.slot FROM "SocialPost" x WHERE x."channelId" = c.id AND x.slot >= ${yesterday}
      ) AS taken
    FROM (
      SELECT id, coalesce(settings->'facebookOnly' = 'true'::jsonb, false) AS only, coalesce(settings->'uploadsPaused' = 'true'::jsonb, false) AS paused,
        coalesce(settings->'socialPosts' <> 'false'::jsonb, true) AS posts, coalesce(settings->'socialStories' <> 'false'::jsonb, true) AS stories
      FROM "Channel" WHERE id = ${channel}
    ) c
    LEFT JOIN LATERAL (SELECT s.times, s.social FROM "FacebookPageStat" s WHERE s."channelId" = c.id ORDER BY s.at DESC LIMIT 1) p ON true
    ${reading(Prisma.sql`s.at < ${utc(from)}`, Prisma.sql`DESC`)} b ON true
    ${reading(inMonth, Prisma.sql`ASC`)} f ON true
    ${reading(inMonth, Prisma.sql`DESC`)} l ON true`;
  return rows[0];
}

/** The month's change in followers; counted from the first reading when the Page wasn't read before the month. */
function followersOf(p: PageRow | undefined): Calendar["followers"] {
  if (!p || p.last === null) return { gained: null, since: null };
  if (p.before !== null) return { gained: p.last - p.before, since: null };
  // one reading is a starting point, not a gain
  if (p.first === null || !p.firstAt || p.firstAt.getTime() === p.lastAt?.getTime()) return { gained: null, since: null };
  return { gained: p.last - p.first, since: istDayOf(p.firstAt.getTime()) };
}

export async function getCalendar(month: string): Promise<Calendar> {
  const channel = await currentChannel(), { from, to } = monthSpan(month);
  const [items, p, made] = await Promise.all([itemsOf(channel, from, to), pageOf(channel, from, to), socialPlan(channel)]);
  return {
    month, hasPage: p?.hasPage ?? false, items, followers: followersOf(p), times: p?.times ?? [],
    ...socialTimesOf(p?.social, { posts: p?.posts ?? true, stories: p?.stories ?? true }),
    facebookOnly: p?.only ?? false, paused: p?.paused ?? false, ready: p?.ready.length ?? 0,
    queue: p?.ready ?? [], ...made, taken: p?.taken ?? [],
  };
}
