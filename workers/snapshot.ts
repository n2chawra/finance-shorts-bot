/**
 * Hourly snapshot of every published (or past-its-publish-time scheduled) video's public counters (run by watchdog.yml), our own version of
 * Studio's "realtime" card: views per hour over the last 48 hours, for the channel and each video.
 * Kept 7 days. Reads the counters with the upload sign-in (videos.list, 1 quota unit per 50 videos).
 */
import { newPrisma } from "./lib/db.ts";
import { youtubeClientConfigured } from "./lib/uploads.ts";
import { tokenOf } from "./lib/channel-auth.ts";
import { snapshotUploadsWhere } from "./lib/snapshot-scope.ts";
import { statsChannels } from "./lib/stats-order.ts";
import { updateLaunchCurves } from "./lib/launch.ts";
import { accessToken, videoInfo } from "./lib/youtube.ts";

const KEEP_MS = 7 * 86_400_000;

/** The start of the hour a moment falls in (UTC). */
export function hourOf(d: Date): Date {
  return new Date(Math.floor(d.getTime() / 3_600_000) * 3_600_000);
}

async function main(): Promise<void> {
  if (!youtubeClientConfigured()) return;
  const prisma = newPrisma();
  try {
    const hour = hourOf(new Date());
    const data: { channelId: string; youtubeId: string; views: number; likes: number; comments: number }[] = [];
    // each channel's counters with its own sign-in; one channel failing leaves only its own gap
    for (const ch of await statsChannels(prisma)) {
      const refreshToken = tokenOf(ch);
      if (!refreshToken) continue;
      try {
        const token = await accessToken(refreshToken.refreshToken, refreshToken.client);
        // every video, every hour: groupBy sends the YouTube ids alone (a `select` adds each row's own id, over twice the
        // bytes) and the insert below finds the uploads by them (egress, 2026-12-22)
        const uploads = await prisma.upload.groupBy({ by: ["youtubeId"], where: snapshotUploadsWhere(ch.id, new Date()) });
        const info = await videoInfo(token, uploads.map((u) => u.youtubeId!));
        for (const u of uploads) {
          const s = info.get(u.youtubeId!)?.statistics;
          if (s) data.push({ channelId: ch.id, youtubeId: u.youtubeId!, views: s.viewCount ?? 0, likes: s.likeCount ?? 0, comments: s.commentCount ?? 0 });
        }
      } catch (e) {
        console.log(`::warning::snapshot skipped for ${ch.id}: ${e instanceof Error ? e.message : e}`);
      }
    }
    await prisma.$executeRaw`
      INSERT INTO "LiveSnapshot" ("uploadId", hour, views, likes, comments)
      SELECT u.id, ${hour.toISOString()}::timestamp(3), n.views, n.likes, n.comments
      FROM jsonb_to_recordset(${JSON.stringify(data)}::jsonb) AS n("channelId" text, "youtubeId" text, views int, likes int, comments int)
      JOIN "Upload" u ON u."youtubeId" = n."youtubeId"
      JOIN "Video" v ON v.id = u."videoId" AND v."channelId" = n."channelId" AND v."deletedAt" IS NULL
      ON CONFLICT DO NOTHING`;
    const { count } = await prisma.liveSnapshot.deleteMany({ where: { hour: { lt: new Date(Date.now() - KEEP_MS) } } });
    console.log(`snapshot ${hour.toISOString()}: ${data.length} videos, ${count} old rows removed`);
    // each recent long video's first 72 hours, kept on its Upload after these rows are gone (lib/launch.ts)
    try {
      console.log(`launch curves: ${await updateLaunchCurves(prisma)} updated`);
    } catch (e) {
      console.log(`::warning::launch curves skipped: ${e instanceof Error ? e.message : e}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

// a failed snapshot only leaves a gap in the hourly chart; it never fails the watchdog
try {
  await main();
} catch (e) {
  console.log(`::warning::snapshot skipped: ${e instanceof Error ? e.message : e}`);
}
