/** Each video's Facebook Reel numbers for metrics/videos.json, written by ingest's full runs (lib/agents-sync.ts
 * exportMetrics). The Python side (topic scoring) has no database: this file is the only place it sees a Reel. */
import type { PrismaClient } from "@prisma/client";

/** A reading counts as the 48-hour one when it was taken within this many hours of 48 h after posting. Reels are read
 * every few hours in their first days (workers/facebook-stats.ts), so the closest one is normally within 3 h. */
export const FB_48H_WINDOW_H = 12;

/** One row a Reel: its newest reading and the plays of the reading closest to 48 h after it was posted. */
export type FbReelRow = {
  videoId: string; at: Date | string | null; postedAt: Date | string | null;
  plays: number | null; reach: number | null; shares: number | null; likes: number | null; comments: number | null;
  followers: number | null; avgWatchMs: number | null; plays48h: number | null;
  hold3: number | null; hold10: number | null; endHold: number | null;
};

/** The keys every video in metrics/videos.json carries (generator/ reads these exact names). All null without a Reel. */
export type FbFields = {
  fbPlays: number | null; fbPlays48h: number | null; fbReach: number | null; fbShares: number | null; fbLikes: number | null;
  fbComments: number | null; fbFollowers: number | null; fbAvgWatchMs: number | null; fbAt: string | null; fbPostedAt: string | null;
  /** share of plays still watching at 3 s, at 10 s and on the last frame, 0-1; null without a retention curve */
  fbHold3: number | null; fbHold10: number | null; fbEndHold: number | null;
};

export const NO_REEL: FbFields = { fbPlays: null, fbPlays48h: null, fbReach: null, fbShares: null, fbLikes: null,
  fbComments: null, fbFollowers: null, fbAvgWatchMs: null, fbAt: null, fbPostedAt: null, fbHold3: null, fbHold10: null, fbEndHold: null };

const iso = (t: Date | string | null): string | null => {
  if (t === null) return null;
  const d = t instanceof Date ? t : new Date(t);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
// a count from the database: bigint and numeric strings become numbers, anything else null
const num = (x: unknown): number | null => {
  if (x === null || x === undefined) return null;
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
};

// a share of plays, 3 decimals
const share = (x: unknown): number | null => {
  const n = num(x);
  return n === null ? null : Math.round(n * 1000) / 1000;
};

export function fbFields(row: FbReelRow | undefined): FbFields {
  if (!row) return { ...NO_REEL };
  return { fbPlays: num(row.plays), fbPlays48h: num(row.plays48h), fbReach: num(row.reach), fbShares: num(row.shares), fbLikes: num(row.likes),
    fbComments: num(row.comments), fbFollowers: num(row.followers), fbAvgWatchMs: num(row.avgWatchMs), fbAt: iso(row.at), fbPostedAt: iso(row.postedAt),
    fbHold3: share(row.hold3), fbHold10: share(row.hold10), fbEndHold: share(row.endHold) };
}

/**
 * The Reel numbers of every video of the channel that is on its Page, by video id: one statement, one row a Reel, named
 * columns (Supabase egress). The newest reading is the newest one with plays, else the newest (as the dashboard's Facebook
 * tab); the 48-hour plays wait until the Reel is 48 h old and stay null when no reading with plays lies within
 * FB_48H_WINDOW_H of that moment, or when the database doesn't know when the Reel went up. The holds are read off the
 * retention curve here (even steps from the first frame to the last, a straight line between two), so no curve is sent.
 */
export async function facebookNumbers(prisma: PrismaClient, slug: string, now = new Date()): Promise<Map<string, FbFields>> {
  const rows = await prisma.$queryRaw<FbReelRow[]>`
    SELECT v.id AS "videoId", cur.at, p.posted AS "postedAt",
      cur.plays, cur.reach, cur.shares, cur.likes, cur.comments, cur.followers, cur."avgWatchMs",
      (SELECT s.plays FROM "FacebookStat" s
        WHERE s."videoId" = v.id AND s.plays IS NOT NULL AND p.posted + interval '48 hours' <= (${now}::timestamptz AT TIME ZONE 'UTC')
          AND s.at >= p.posted + interval '48 hours' - make_interval(hours => ${FB_48H_WINDOW_H}::int)
          AND s.at <= p.posted + interval '48 hours' + make_interval(hours => ${FB_48H_WINDOW_H}::int)
        ORDER BY abs(extract(epoch FROM s.at - (p.posted + interval '48 hours'))) LIMIT 1) AS "plays48h",
      hold.hold3, hold.hold10, hold."endHold"
    FROM "Video" v
    CROSS JOIN LATERAL (SELECT (nullif(v.style->'facebook'->>'postedAt', '')::timestamptz AT TIME ZONE 'UTC') AS posted OFFSET 0) p
    JOIN LATERAL (
      SELECT s.at, s.plays, s.reach, s.shares, s.likes, s.comments, s.followers, s."avgWatchMs"
      FROM "FacebookStat" s WHERE s."videoId" = v.id ORDER BY (s.plays IS NULL), s.at DESC LIMIT 1
    ) cur ON true
    LEFT JOIN LATERAL (
      SELECT round(max(y.share) FILTER (WHERE y.sec = 3)::numeric, 3)::float8 AS hold3,
        round(max(y.share) FILTER (WHERE y.sec = 10)::numeric, 3)::float8 AS hold10,
        round(max(y.last)::numeric, 3)::float8 AS "endHold"
      FROM (
        SELECT x.sec, x.curve[x.n] AS last,
          CASE WHEN x.pos <= x.n - 1 THEN x.curve[floor(x.pos)::int + 1]
            + (x.curve[least(floor(x.pos)::int + 2, x.n)] - x.curve[floor(x.pos)::int + 1]) * (x.pos - floor(x.pos)) END AS share
        FROM (
          SELECT q.sec, t.curve, cardinality(t.curve) AS n, q.sec / v."durationSec" * (cardinality(t.curve) - 1) AS pos
          FROM "FacebookRetention" t CROSS JOIN (VALUES (3::float8), (10::float8)) AS q(sec)
          WHERE t."videoId" = v.id AND cardinality(t.curve) > 1 AND v."durationSec" > 0
        ) x
      ) y
    ) hold ON true
    WHERE v."channelId" = ${slug} AND v."deletedAt" IS NULL AND v.status = 'published'`;
  return new Map(rows.map((r) => [r.videoId, fbFields(r)]));
}
