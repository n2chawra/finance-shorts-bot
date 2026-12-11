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

import { Prisma, PrismaClient } from "@prisma/client";

import { istDay } from "./lib/publishing.ts";
import { refreshPublished, youtubeClientConfigured } from "./lib/uploads.ts";
import { TOKEN_FIX, notify, resolve } from "./lib/notify.ts";
import { dropPoints, hookHold, spokenBeats } from "./lib/retention.ts";
import { failKey, statsOutcome } from "./lib/stats-failures.ts";
import { analyticsStartDay, channelDays } from "./lib/analytics.ts";
import { DAY_METRICS, TokenError, accessToken, dailyStats, report, retentionCurve } from "./lib/youtube.ts";
import { CHANNEL_ONE, videoFile } from "./lib/channels.ts";
import { activeChannels, tokenOf, type ChannelToken } from "./lib/channel-auth.ts";
import { eachLimit, stalestFirst } from "./lib/stats-order.ts";

const DAY_MS = 86_400_000;
const KEEP_DAYS = 365;       // history fetched and kept per video
const STALE_DAYS = 30;       // policy limit for unrefreshed API data
/** Per-channel keys: channel #1 keeps the old names. */
type Run = { channelId: string; key: (k: string) => string; label: string };
const REFRESHED_KEY = "statsRefreshedAt";
const FAILING_KEY = "statsFailing";   // what failed last run (lib/stats-failures.ts)
const PARALLEL = 4;                   // videos read from YouTube Analytics at once (one at a time took ~2.5 min a channel)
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

/** Impressions and click-through per video and day, kept by stats-deep from the Reporting API. */
async function reachRows(prisma: PrismaClient, channelId: string): Promise<Map<string, { impressions: number; ctr: number }>> {
  const rows = await prisma.breakdown.findMany({ where: { channelId, scope: "reach", kind: "videoDay" } });
  return new Map(rows.map((r) => [r.key, { impressions: Math.round(r.views), ctr: r.share }]));
}

/** Every channel with stats (active or paused) in turn; one failing channel doesn't stop the others. */
async function main(): Promise<void> {
  if (!youtubeClientConfigured()) return;
  const prisma = new PrismaClient();
  const failures: string[] = [];
  try {
    const channels = await activeChannels(prisma, true);
    const stamps = await prisma.setting.findMany({ where: { key: { in: channels.map((c) => keyOf(c.id)(REFRESHED_KEY)) } } });
    const stamp = new Map(stamps.map((r) => [r.key, typeof r.value === "string" ? r.value : null]));
    for (const ch of stalestFirst(channels, (id) => stamp.get(keyOf(id)(REFRESHED_KEY)))) {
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
    const uploads = await prisma.upload.findMany({ where: { youtubeId: { not: null }, state: { in: ["scheduled", "published"] }, video: { deletedAt: null, channelId } }, include: { video: { select: { format: true, durationSec: true } } } });
    let rows = 0;
    const errors: string[] = [];
    const reach = await reachRows(prisma, channelId);
    // the channel's own day totals, all formats and per format
    try {
      const from = istDay(new Date(Date.now() - KEEP_DAYS * DAY_MS));
      const all = await report(token, { startDate: from, endDate: yesterday, dimensions: "day", metrics: DAY_METRICS, sort: "day" });
      // YouTube rejects videosAddedToPlaylists split by content type (2026-11-03), so the per-format days go without it
      const split = await report(token, { startDate: from, endDate: yesterday, dimensions: "day,creatorContentType", metrics: DAY_METRICS.replace(",videosAddedToPlaylists", ""), sort: "day" });
      const data = channelDays(all, split);
      await prisma.$transaction([prisma.channelDay.deleteMany({ where: { channelId } }), prisma.channelDay.createMany({ data: data.map(({ day, ...m }) => ({ channelId, day: new Date(`${day}T00:00:00Z`), ...m })) })]);
    } catch (e) {
      errors.push(`channel totals: ${e instanceof Error ? e.message : e}`);
    }
    await eachLimit(uploads, PARALLEL, async (u) => {
      const start = [analyticsStartDay(u.publishAt), earliest].sort().at(-1)!;
      if (start > yesterday) return;
      try {
        const days = await dailyStats(token, u.youtubeId!, start, yesterday);
        // replace this video's history in one go: every stored row is fresh after the run
        await prisma.$transaction([
          prisma.videoStat.deleteMany({ where: { uploadId: u.id } }),
          prisma.videoStat.createMany({
            data: days.map(({ day, ...m }) => ({ uploadId: u.id, day: new Date(`${day}T00:00:00Z`), ...m, impressions: reach.get(`${u.youtubeId}|${day}`)?.impressions ?? null, ctr: reach.get(`${u.youtubeId}|${day}`)?.ctr ?? null })),
          }),
        ]);
        rows += days.length;
        // the retention curve and the hook score from it (empty until YouTube has enough views). YouTube
        // answers some videos' curve with "Internal error" (seen 2026-10-19): that video simply has no
        // hook score this run; it never fails the daily numbers above
        const { curve, relative } = await retentionCurve(token, u.youtubeId!, start, yesterday).catch((e: unknown) => {
          console.log(`no retention curve for ${u.videoId}: ${e instanceof Error ? e.message : e}`);
          return { curve: [] as [number, number][], relative: [] as [number, number][] };
        });
        const format = u.video.format === "long" ? "long" : "short";
        const drops = dropPoints(curve, u.video.durationSec, beatsOf(channelId, u.videoId));
        await prisma.upload.update({ where: { id: u.id }, data: {
          retention: curve.length ? curve : Prisma.DbNull, relRetention: relative.length ? relative : Prisma.DbNull,
          drops: drops.length ? drops : Prisma.DbNull, hookHold: hookHold(curve, u.video.durationSec, format), retentionAt: new Date(),
        } });
      } catch (e) {
        errors.push(`${u.videoId}: ${e instanceof Error ? e.message : e}`);
      }
    });
    await prisma.videoStat.deleteMany({ where: { day: { lt: new Date(`${earliest}T00:00:00Z`) }, upload: { video: { channelId } } } });
    // a single passing failure is not worth an email: fail (and notify) only when the same thing failed in the
    // previous run too, or when a large share of the videos failed at once
    const failing = errors.map(failKey);
    const prevRow = await prisma.setting.findUnique({ where: { key: run.key(FAILING_KEY) } });
    const prev = Array.isArray(prevRow?.value) ? (prevRow.value as string[]) : [];
    await prisma.setting.upsert({ where: { key: run.key(FAILING_KEY) }, update: { value: failing }, create: { key: run.key(FAILING_KEY), value: failing } });
    const outcome = statsOutcome(failing, prev, uploads.length);
    if (outcome !== "serious") {
      const now = new Date().toISOString();
      await prisma.setting.upsert({ where: { key: run.key(REFRESHED_KEY) }, update: { value: now }, create: { key: run.key(REFRESHED_KEY), value: now } });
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
