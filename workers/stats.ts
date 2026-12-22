/**
 * Stats: daily YouTube Analytics numbers for every uploaded video, from its publish day up to
 * yesterday (Analytics lags by about a day), stored in VideoStat, plus each video's audience
 * retention curve and its hook score (lib/retention.ts) on the Upload. Also marks videos published.
 *
 * YouTube's developer policies allow stored analytics only if they are refreshed at least every
 * 30 days. So every run replaces each video's full history (up to a year) with fresh numbers, and
 * if YouTube access is lost (token revoked or expired) and nothing has been refreshed for 30 days,
 * the stored stats are deleted.
 */
import path from "node:path";
import { existsSync, readFileSync } from "node:fs";

import { Prisma, type PrismaClient } from "@prisma/client";

import { newPrisma } from "./lib/db.ts";
import { istDay } from "./lib/publishing.ts";
import { refreshPublished, youtubeClientConfigured } from "./lib/uploads.ts";
import { TOKEN_FIX, notify, resolve } from "./lib/notify.ts";
import { dropPoints, hookHold, spokenBeats } from "./lib/retention.ts";
import { failKey, statsOutcome } from "./lib/stats-failures.ts";
import { analyticsStartDay, channelDays } from "./lib/analytics.ts";
import { DAY_METRICS, TokenError, accessToken, dailyStats, report, retentionCurve, type DayStat, type Retention } from "./lib/youtube.ts";
import { CHANNEL_ONE, videoFile } from "./lib/channels.ts";
import { tokenOf, type ChannelToken } from "./lib/channel-auth.ts";
import { eachLimit, statsChannels } from "./lib/stats-order.ts";
import { type RetentionRow, channelDaysSql, retentionSql, videoDaysSql } from "./lib/stats-store.ts";

const DAY_MS = 86_400_000;
const KEEP_DAYS = 365;       // history fetched and kept per video
const STALE_DAYS = 30;       // policy limit for unrefreshed API data
/** Per-channel keys: channel #1 keeps the old names. */
type Run = { channelId: string; key: (k: string) => string; label: string };
const REFRESHED_KEY = "statsRefreshedAt";
const FAILING_KEY = "statsFailing";   // what failed last run (lib/stats-failures.ts)
const PARALLEL = 4;                   // videos read from YouTube Analytics at once (one at a time took ~2.5 min a channel)
const BATCH = 24;                     // videos saved at once: a run cut short loses at most these
/** Channel #1 kept the plain setting keys (lib/channel-scopes.ts PLAIN_KEY_CHANNEL). */
const keyOf = (channelId: string) => (k: string) => (channelId === CHANNEL_ONE ? k : `${k}:${channelId}`);

async function deleteIfStale(prisma: PrismaClient, run: Run): Promise<boolean> {
  const row = await prisma.setting.findUnique({ where: { key: run.key(REFRESHED_KEY) } });
  const last = typeof row?.value === "string" ? Date.parse(row.value) : 0;
  if (Date.now() - last < STALE_DAYS * DAY_MS) return false;
  const ofChannel = { upload: { video: { channelId: run.channelId } } };
  const { count } = await prisma.videoStat.deleteMany({ where: ofChannel });
  await prisma.upload.updateMany({ where: { video: { channelId: run.channelId } }, data: { retention: Prisma.DbNull, relRetention: Prisma.DbNull, drops: Prisma.DbNull, hookHold: null, retentionAt: null } });
  // every other table of this channel's YouTube data goes with it
  await prisma.channelDay.deleteMany({ where: { channelId: run.channelId } });
  await prisma.breakdown.deleteMany({ where: { channelId: run.channelId } });
  await prisma.comment.deleteMany({ where: ofChannel });
  await prisma.liveSnapshot.deleteMany({ where: ofChannel });
  console.log(`::warning::YouTube stats could not be refreshed for ${STALE_DAYS} days, so ${count} stored rows were deleted.`);
  return true;
}

/** The spoken beats of a video from its committed timeline, in its own channel's folder (the workflow
 * checks the repo out). Until 21 Nov every channel's timeline was looked up in the default channel's. */
function beatsOf(channelId: string, videoId: string) {
  const file = videoFile(path.resolve(import.meta.dirname, ".."), channelId, videoId, "timeline.json");
  if (!existsSync(file)) return [];
  try {
    return spokenBeats(JSON.parse(readFileSync(file, "utf8")));
  } catch {
    return [];
  }
}

type Listed = { videoId: string; youtubeId: string; publishAt: Date; format: string; durationSec: number };
type Read = RetentionRow & { days: DayStat[] };

/** Saves what was read of some videos. If the database refuses the batch, one video at a time: a bad number costs only its own video. */
async function saveVideos(prisma: PrismaClient, channelId: string, read: Read[], errors: string[]): Promise<number> {
  if (!read.length) return 0;
  try {
    await prisma.$executeRaw(videoDaysSql(channelId, read));
    await prisma.$executeRaw(retentionSql(read, new Date()));
    return read.reduce((n, v) => n + v.days.length, 0);
  } catch (e) {
    if (read.length === 1) { errors.push(`${read[0]!.videoId}: ${e instanceof Error ? e.message : e}`); return 0; }
    let rows = 0;
    for (const v of read) rows += await saveVideos(prisma, channelId, [v], errors);
    return rows;
  }
}

/** Every channel with stats (active or paused) in turn; one failing channel doesn't stop the others. */
async function main(): Promise<void> {
  if (!youtubeClientConfigured()) return;
  const prisma = newPrisma();
  const failures: string[] = [];
  try {
    for (const ch of await statsChannels(prisma, (id) => keyOf(id)(REFRESHED_KEY))) {
      const run: Run = { channelId: ch.id, key: keyOf(ch.id), label: ch.id === CHANNEL_ONE ? "" : `${ch.name}: ` };
      const refreshToken = tokenOf(ch);
      if (!refreshToken) { console.log(`::notice::${ch.id} is not connected to YouTube yet.`); continue; }
      console.log(`== ${ch.name} (${ch.id})`);
      try {
        await statsChannel(prisma, run, refreshToken);
      } catch (e) {
        console.error(`::error::${ch.id}: ${e instanceof Error ? e.message : e}`);
        failures.push(ch.id);
      }
    }
  } finally {
    await prisma.$disconnect();
  }
  if (failures.length) throw new Error(`stats failed for ${failures.join(", ")}`);
}

async function statsChannel(prisma: PrismaClient, run: Run, refreshToken: ChannelToken): Promise<void> {
  const { channelId } = run;
  {
    let token: string;
    try {
      token = await accessToken(refreshToken.refreshToken, refreshToken.client);
    } catch (e) {
      if (e instanceof TokenError) {
        await deleteIfStale(prisma, run);
        await notify(prisma, { key: run.key("youtube-token"), channelId, source: "stats", severity: "critical", title: "YouTube sign-in stopped working",
          detail: `The stats job could not sign in to YouTube: ${e.message}. Views and analytics stop updating, and uploads fail, until this is fixed.`, fix: TOKEN_FIX });
      }
      throw e;
    }
    const refreshed = await refreshPublished(prisma, token, new Date(), channelId);
    const yesterday = istDay(new Date(Date.now() - DAY_MS));
    const earliest = istDay(new Date(Date.now() - KEEP_DAYS * DAY_MS));
    const uploads = await prisma.$queryRaw<Listed[]>`
      SELECT v.id AS "videoId", u."youtubeId", u."publishAt", v.format, v."durationSec" FROM "Upload" u JOIN "Video" v ON v.id = u."videoId"
      WHERE v."channelId" = ${channelId} AND v."deletedAt" IS NULL AND u."youtubeId" IS NOT NULL AND u.state IN ('scheduled', 'published')`;
    let rows = 0;
    const errors: string[] = [];
    // the channel's own day totals, all formats and per format
    try {
      const from = istDay(new Date(Date.now() - KEEP_DAYS * DAY_MS));
      const all = await report(token, { startDate: from, endDate: yesterday, dimensions: "day", metrics: DAY_METRICS, sort: "day" });
      // YouTube rejects videosAddedToPlaylists split by content type (2026-11-03), so the per-format days go without it
      const split = await report(token, { startDate: from, endDate: yesterday, dimensions: "day,creatorContentType", metrics: DAY_METRICS.replace(",videosAddedToPlaylists", ""), sort: "day" });
      await prisma.$executeRaw(channelDaysSql(channelId, channelDays(all, split)));
    } catch (e) {
      errors.push(`channel totals: ${e instanceof Error ? e.message : e}`);
    }
    for (let i = 0; i < uploads.length; i += BATCH) {
      const read: Read[] = [];
      await eachLimit(uploads.slice(i, i + BATCH), PARALLEL, async (u) => {
        const start = [analyticsStartDay(u.publishAt), earliest].sort().at(-1)!;
        if (start > yesterday) return;
        try {
          const days = await dailyStats(token, u.youtubeId, start, yesterday);
          // the retention curve and the hook score from it (empty until YouTube has enough views). YouTube
          // answers some videos' curve with "Internal error" (seen 2026-10-19): that video simply has no
          // hook score this run; it never fails the daily numbers above
          const { curve, relative } = await retentionCurve(token, u.youtubeId, start, yesterday).catch((e: unknown): Retention => {
            console.log(`no retention curve for ${u.videoId}: ${e instanceof Error ? e.message : e}`);
            return { curve: [], relative: [] };
          });
          const drops = dropPoints(curve, u.durationSec, beatsOf(channelId, u.videoId));
          read.push({ videoId: u.videoId, days, retention: curve.length ? curve : null, relRetention: relative.length ? relative : null,
            drops: drops.length ? drops : null, hookHold: hookHold(curve, u.durationSec, u.format === "long" ? "long" : "short") });
        } catch (e) {
          errors.push(`${u.videoId}: ${e instanceof Error ? e.message : e}`);
        }
      });
      rows += await saveVideos(prisma, channelId, read, errors);
    }
    await prisma.videoStat.deleteMany({ where: { day: { lt: new Date(`${earliest}T00:00:00Z`) }, upload: { video: { channelId } } } });
    // a single passing failure is not worth an email: fail (and notify) only when the same thing failed in the
    // previous run too, or when a large share of the videos failed at once
    const failing = errors.map(failKey);
    const prevRow = await prisma.setting.findUnique({ where: { key: run.key(FAILING_KEY) } });
    const prev = Array.isArray(prevRow?.value) ? (prevRow.value as string[]) : [];
    await prisma.setting.upsert({ where: { key: run.key(FAILING_KEY) }, update: { value: failing }, create: { key: run.key(FAILING_KEY), value: failing }, select: { key: true } });
    const outcome = statsOutcome(failing, prev, uploads.length);
    if (outcome !== "serious") {
      const now = new Date().toISOString();
      await prisma.setting.upsert({ where: { key: run.key(REFRESHED_KEY) }, update: { value: now }, create: { key: run.key(REFRESHED_KEY), value: now }, select: { key: true } });
    }
    console.log(JSON.stringify({ uploads: uploads.length, statRows: rows, through: yesterday, ...refreshed, errors }, null, 2));
    if (outcome === "serious") {
      await notify(prisma, { key: run.key("stats-errors"), channelId, source: "stats", severity: "warning", title: `${run.label}Some YouTube stats could not be read`,
        detail: errors.slice(0, 5).join("\n"), fix: "Failed in two runs in a row. Open Actions → Stats in GitHub and read the log." });
      process.exitCode = 1;
    } else if (outcome === "passing") {
      console.log(`::warning::${errors.length} passing failure(s), tried again next run: ${errors.join(" | ")}`);
    } else {
      await resolve(prisma, run.key("stats-errors"));
      await resolve(prisma, run.key("youtube-token"));
    }
  }
}

try {
  await main();
} catch (e) {
  console.error(`::error::${e instanceof Error ? e.message : e}`);
  process.exitCode = 1;
}
