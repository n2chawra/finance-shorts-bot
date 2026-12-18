/** A channel's metrics/social.json from the database, written by ingest's full runs (lib/agents-sync.ts exportMetrics). */
import type { PrismaClient } from "@prisma/client";

import { loadConfig } from "./facebook.ts";
import { socialMetrics, type StatRow } from "./social.ts";

const EXPORT_DAYS = 90;

/** Null for a channel whose Page has no image posts or Stories yet. */
export async function socialExport(prisma: PrismaClient, root: string, slug: string, now = new Date()) {
  let social;
  try { social = loadConfig(root).pages[slug]?.social; } catch { return null; }
  if (!social) return null;
  const posts = await prisma.socialPost.findMany({
    where: { channelId: slug, state: "posted", postedAt: { gte: new Date(now.getTime() - EXPORT_DAYS * 86_400_000) } },
    orderBy: { postedAt: "asc" }, select: { id: true, kind: true, format: true, title: true, postedAt: true } });
  if (!posts.length) return null;
  const ids = posts.map((p) => p.id);
  // two readings a post (the newest, and the first from 48 hours on), not its whole history (Supabase egress)
  const latest = await prisma.$queryRaw<StatRow[]>`
    SELECT DISTINCT ON ("postId") "postId", at, reach, views, reactions, comments, shares, clicks
    FROM "SocialStat" WHERE "postId" = ANY(${ids}) ORDER BY "postId", at DESC`;
  const at48h = await prisma.$queryRaw<StatRow[]>`
    SELECT DISTINCT ON (s."postId") s."postId", s.at, s.reach, s.views, s.reactions, s.comments, s.shares, s.clicks
    FROM "SocialStat" s JOIN "SocialPost" p ON p.id = s."postId"
    WHERE s."postId" = ANY(${ids}) AND s.at >= p."postedAt" + interval '48 hours' ORDER BY s."postId", s.at ASC`;
  return socialMetrics(posts.map((p) => ({ ...p, postedAt: p.postedAt! })), latest, at48h);
}
