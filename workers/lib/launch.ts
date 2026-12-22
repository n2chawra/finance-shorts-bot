/**
 * Launch curves (Long videos tab, owner 2026-12-09): an upload's cumulative public views at each hour since publish,
 * hours 0..72, stored once on `Upload.launch` because the hourly LiveSnapshot rows it is read from are kept 7 days.
 * snapshot.ts recomputes it every hour for recent uploads until it has all 73 points.
 */
import type { Prisma, PrismaClient } from "@prisma/client";

export const LAUNCH_HOURS = 72;
export const LAUNCH_POINTS = LAUNCH_HOURS + 1;
/** Which formats get a curve. Long only: a Short's curve would read ~10x the snapshot rows every hour (egress). */
export const LAUNCH_FORMATS = ["long"];
const HOUR = 3_600_000;
const KEEP_MS = 7 * 86_400_000;   // LiveSnapshot's lifetime (snapshot.ts)

/**
 * The curve from an upload's snapshots: index h = views at publishAt + h hours. A snapshot counts at its `hour`
 * (the start of the hour it was read in); one from before publish (the publish hour's own, read just after it)
 * counts at hour 0. Hour 0 is that snapshot's views, else 0 (nothing is watched before publish). Hours between two
 * snapshots are interpolated in a straight line, and the counts are made non-decreasing first (a public counter can
 * dip for a moment while YouTube removes invalid views). The curve stops at the last snapshot: hours not yet read are
 * left out, never guessed, so its length says how far it is known (at most 73).
 */
export function launchCurve(publishAt: Date, snaps: { hour: Date; views: number }[]): number[] {
  const points = snaps
    .map((s) => ({ t: Math.max(0, (s.hour.getTime() - publishAt.getTime()) / HOUR), v: s.views }))
    .filter((p) => p.t <= LAUNCH_HOURS + 1 && Number.isFinite(p.v))
    .sort((a, b) => a.t - b.t);
  if (!points.length) return [];
  // the counts made non-decreasing, with hour 0 at the publish-hour reading or 0
  const pts: { t: number; v: number }[] = points[0]!.t === 0 ? [] : [{ t: 0, v: 0 }];
  for (const p of points) {
    const v = Math.max(p.v, pts.length ? pts[pts.length - 1]!.v : 0);
    if (pts.length && pts[pts.length - 1]!.t === p.t) pts[pts.length - 1]!.v = v;
    else pts.push({ t: p.t, v });
  }
  const last = Math.min(LAUNCH_HOURS, Math.floor(pts[pts.length - 1]!.t));
  const out: number[] = [];
  let i = 0;
  for (let h = 0; h <= last; h++) {
    while (i < pts.length - 2 && pts[i + 1]!.t < h) i++;
    const a = pts[i]!, b = pts[Math.min(i + 1, pts.length - 1)]!;
    const v = b.t === a.t || h <= a.t ? a.v : h >= b.t ? b.v : a.v + ((b.v - a.v) * (h - a.t)) / (b.t - a.t);
    out.push(Math.round(v));
  }
  return out;
}

/** Whether a stored curve is still being filled. */
export function launchDone(stored: unknown): boolean {
  return Array.isArray(stored) && stored.length >= LAUNCH_POINTS;
}

/** The uploads whose curve is still being filled: published (or past publish time) in the last 7 days, with a YouTube id. */
export function launchUploadsWhere(now: Date): Prisma.UploadWhereInput {
  return {
    youtubeId: { not: null },
    publishAt: { gte: new Date(now.getTime() - KEEP_MS), lte: now },
    state: { in: ["published", "scheduled"] },
    video: { deletedAt: null, format: { in: LAUNCH_FORMATS } },
  };
}

/** Recompute and store the launch curve of every upload still being filled. A curve is never replaced by a shorter one
 * (its first snapshots may have aged out). Returns how many were written. Read every hour, so only the curves that can
 * grow (none yet, or a snapshot past the last point) are asked for, each with its snapshots in one answer as
 * [seconds, views] pairs, and the database compares before it writes (egress, 2026-12-22). */
export async function updateLaunchCurves(prisma: PrismaClient, now = new Date()): Promise<number> {
  const uploads = await prisma.upload.findMany({ where: launchUploadsWhere(now), select: { id: true } });
  if (!uploads.length) return 0;
  const rows = await prisma.$queryRaw<{ id: string; publishAt: Date; snaps: [number, number][] }[]>`
    SELECT u.id, u."publishAt", jsonb_agg(jsonb_build_array(extract(epoch FROM s.hour)::bigint, s.views)) AS snaps
    FROM "Upload" u JOIN "LiveSnapshot" s ON s."uploadId" = u.id
      AND s.hour BETWEEN u."publishAt" - interval '1 hour' AND u."publishAt" + ${LAUNCH_HOURS + 1} * interval '1 hour'
    WHERE u.id = ANY(${uploads.map((u) => u.id)}::text[]) AND (u.launch IS NULL OR jsonb_array_length(u.launch) < ${LAUNCH_POINTS})
    GROUP BY u.id HAVING u.launch IS NULL OR max(s.hour) >= u."publishAt" + jsonb_array_length(u.launch) * interval '1 hour'`;
  const curves = rows.map((r) => ({ id: r.id, launch: launchCurve(r.publishAt, r.snaps.map(([sec, views]) => ({ hour: new Date(sec * 1000), views }))) }));
  return prisma.$executeRaw`
    UPDATE "Upload" u SET launch = n.launch FROM jsonb_to_recordset(${JSON.stringify(curves)}::jsonb) AS n(id text, launch jsonb)
    WHERE u.id = n.id AND u.launch IS DISTINCT FROM n.launch AND jsonb_array_length(n.launch) >= greatest(1, coalesce(jsonb_array_length(u.launch), 0))`;
}
