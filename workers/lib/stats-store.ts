/**
 * How stats.ts and stats-deep.ts save YouTube's numbers. They deleted and re-created every stored row on every run, or
 * read them all back first: 4.6 MB from the database a run (owner, 2026-12-22: no day over 80 MB). Now the fresh rows go
 * out as one JSON parameter and the database compares: it writes the rows that differ, deletes the ones YouTube no longer
 * returns and answers with a count. Sending is free, so old videos cost nothing here. Every statement is all or nothing.
 */
import { Prisma } from "@prisma/client";

import type { BreakdownRow, ChannelDayRow } from "./analytics.ts";
import type { Curve, Drop } from "./retention.ts";
import type { DayStat } from "./youtube.ts";

/** The day metrics VideoStat and ChannelDay share, with their Postgres types. */
const DAY: Record<Exclude<keyof DayStat, "day">, "int" | "float8"> = {
  views: "int", engagedViews: "int", watchMinutes: "float8", avgViewSec: "float8", avgViewPct: "float8", likes: "int", dislikes: "int",
  comments: "int", shares: "int", subsGained: "int", subsLost: "int", playlistAdds: "int",
};
const VIDEO_DAY = [...Object.keys(DAY), "impressions", "ctr"];
const RETENTION = ["retention", "relRetention", "drops", "hookHold"];
const BREAKDOWN = ["views", "watchMinutes", "share", "extra", "refreshedAt"];

/** `x."a", x."b"`: our own column names, never data. */
const cols = (names: readonly string[], from = "") => Prisma.raw(names.map((n) => `${from}"${n}"`).join(", "));
const dayTypes = Prisma.raw(Object.entries(DAY).map(([n, t]) => `"${n}" ${t}`).join(", "));
/** A moment for a `timestamp` column, which holds UTC whatever the session's time zone. */
const at = (d: Date) => Prisma.sql`${d.toISOString()}::timestamp(3)`;
/** An id shaped like Prisma's own (it makes them on its side, so SQL has to bring one). */
const newId = Prisma.raw(`'c' || left(replace(gen_random_uuid()::text, '-', ''), 24)`);

/** Rows as one JSON parameter. Postgres refuses NUL and half a surrogate pair (a text cut in the middle of an emoji). */
export function jsonRows(rows: readonly object[]): string {
  return JSON.stringify(rows, (_key, v: unknown) => (typeof v === "string" ? v.replace(/[\p{Cs}\0]/gu, "\uFFFD") : v));
}

/** Each video's whole history of days, with the impressions and click-through stats-deep keeps per video and day. */
export function videoDaysSql(channelId: string, videos: readonly { videoId: string; days: DayStat[] }[]): Prisma.Sql {
  const rows = videos.flatMap((v) => v.days.map((d) => ({ videoId: v.videoId, ...d })));
  return Prisma.sql`
    WITH n AS (
      SELECT u.id AS "uploadId", d.*, floor(r.views + 0.5)::int AS impressions, r.share AS ctr
      FROM jsonb_to_recordset(${jsonRows(rows)}::jsonb) AS d("videoId" text, day date, ${dayTypes})
      JOIN "Upload" u ON u."videoId" = d."videoId"
      LEFT JOIN "Breakdown" r ON r."channelId" = ${channelId}::text AND r.scope = 'reach' AND r.kind = 'videoDay'
        AND r.key = u."youtubeId" || '|' || to_char(d.day, 'YYYY-MM-DD')
    ), gone AS (
      DELETE FROM "VideoStat" s USING "Upload" u
      WHERE s."uploadId" = u.id AND u."videoId" = ANY(${videos.map((v) => v.videoId)}::text[])
        AND NOT EXISTS (SELECT 1 FROM n WHERE n."uploadId" = s."uploadId" AND n.day = s.day)
    )
    INSERT INTO "VideoStat" AS s (id, "uploadId", day, ${cols(VIDEO_DAY)})
    SELECT ${newId}, "uploadId", day, ${cols(VIDEO_DAY)} FROM n
    ON CONFLICT ("uploadId", day) DO UPDATE SET (${cols(VIDEO_DAY)}) = ROW(${cols(VIDEO_DAY, "excluded.")})
    WHERE (${cols(VIDEO_DAY, "s.")}) IS DISTINCT FROM (${cols(VIDEO_DAY, "excluded.")})`;
}

/** A channel's day totals, all formats and per format. */
export function channelDaysSql(channelId: string, rows: readonly ChannelDayRow[]): Prisma.Sql {
  const names = Object.keys(DAY);
  return Prisma.sql`
    WITH n AS (
      SELECT * FROM jsonb_to_recordset(${jsonRows(rows)}::jsonb) AS d(day date, format text, ${dayTypes})
    ), gone AS (
      DELETE FROM "ChannelDay" c WHERE c."channelId" = ${channelId}::text AND NOT EXISTS (SELECT 1 FROM n WHERE n.day = c.day AND n.format = c.format)
    )
    INSERT INTO "ChannelDay" AS c ("channelId", day, format, ${cols(names)})
    SELECT ${channelId}::text, day, format, ${cols(names)} FROM n
    ON CONFLICT ("channelId", day, format) DO UPDATE SET (${cols(names)}) = ROW(${cols(names, "excluded.")})
    WHERE (${cols(names, "c.")}) IS DISTINCT FROM (${cols(names, "excluded.")})`;
}

export type RetentionRow = { videoId: string; retention: Curve | null; relRetention: Curve | null; drops: Drop[] | null; hookHold: number | null };

/** Retention curves, drop points and hook scores on the Upload; an unchanged row is only stamped, once a day. */
export function retentionSql(rows: readonly RetentionRow[], now: Date): Prisma.Sql {
  return Prisma.sql`
    UPDATE "Upload" u SET (${cols(RETENTION)}) = ROW(${cols(RETENTION, "n.")}), "retentionAt" = ${at(now)}
    FROM jsonb_to_recordset(${jsonRows(rows)}::jsonb) AS n("videoId" text, retention jsonb, "relRetention" jsonb, drops jsonb, "hookHold" float8)
    WHERE u."videoId" = n."videoId" AND ((${cols(RETENTION, "u.")}) IS DISTINCT FROM (${cols(RETENTION, "n.")})
      OR u."retentionAt" IS NULL OR u."retentionAt" < ${at(now)} - interval '20 hours')`;
}

export type StoredBreakdown = BreakdownRow & { scope: string; kind: string };

/** The breakdown rows of the (scope, kind) pairs that were `fetched`; one whose query failed keeps what it had
 * (lib/breakdowns.ts). Every row read again gets the new `refreshedAt`: stats-deep goes by it. */
export function breakdownsSql(channelId: string, fetched: readonly { scope: string; kind: string }[], rows: readonly StoredBreakdown[], now: Date): Prisma.Sql {
  return Prisma.sql`
    WITH n AS (
      SELECT d.*, ${at(now)} AS "refreshedAt"
      FROM jsonb_to_recordset(${jsonRows(rows)}::jsonb) AS d(scope text, kind text, key text, views float8, "watchMinutes" float8, share float8, extra jsonb)
    ), gone AS (
      DELETE FROM "Breakdown" b USING jsonb_to_recordset(${jsonRows(fetched)}::jsonb) AS f(scope text, kind text)
      WHERE b."channelId" = ${channelId}::text AND b.scope = f.scope AND b.kind = f.kind
        AND NOT EXISTS (SELECT 1 FROM n WHERE n.scope = b.scope AND n.kind = b.kind AND n.key = b.key)
    )
    INSERT INTO "Breakdown" ("channelId", scope, kind, key, ${cols(BREAKDOWN)})
    SELECT ${channelId}::text, scope, kind, key, ${cols(BREAKDOWN)} FROM n
    ON CONFLICT ("channelId", scope, kind, key) DO UPDATE SET (${cols(BREAKDOWN)}) = ROW(${cols(BREAKDOWN, "excluded.")})`;
}

/** Puts a channel's stored reach rows (impressions and click-through per video and day) on its videos' days. */
export function reachSql(channelId: string): Prisma.Sql {
  return Prisma.sql`
    UPDATE "VideoStat" s SET impressions = floor(r.views + 0.5)::int, ctr = r.share
    FROM "Upload" u JOIN "Video" v ON v.id = u."videoId"
    JOIN "Breakdown" r ON r."channelId" = v."channelId" AND r.scope = 'reach' AND r.kind = 'videoDay'
    WHERE v."channelId" = ${channelId}::text AND s."uploadId" = u.id AND r.key = u."youtubeId" || '|' || to_char(s.day, 'YYYY-MM-DD')
      AND (s.impressions, s.ctr) IS DISTINCT FROM (floor(r.views + 0.5)::int, r.share)`;
}
