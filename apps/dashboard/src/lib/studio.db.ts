/**
 * Studio-grade analytics from Postgres: VideoStat, Breakdown, LiveSnapshot, Comment and the
 * auditor's AI analysis (RepoDoc aiVideos, from improvement/analysis/). Written by
 * workers/stats.ts (every 3 h), workers/stats-deep.ts (daily) and workers/snapshot.ts (hourly).
 */
import { prisma } from "./prisma";
import {
  BREAKDOWNS, AiVideoSchema, DropSchema, sliceLabel,
  type AiVideo, type BreakdownKind, type ContentRow, type Day, type Slice, type VideoStudio } from "./studio-schema";
import {
  analyticsDayOf, averageCurve, hourlyGains, latest, median, quickVerdict, totalsOf, views48Of, type Curve } from "./studio-calc";
import { z } from "zod";

const DAY_MS = 86_400_000;
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const media = (id: string, f: string) => `/api/media/${id}/${f}`;

type StatRow = { day: Date; views: number; engagedViews: number; watchMinutes: number; avgViewPct: number; avgViewSec: number; likes: number; comments: number; shares: number; subsGained: number; subsLost: number; impressions: number | null; ctr: number | null };
export const toDay = (s: StatRow | (Omit<StatRow, "impressions" | "ctr">)): Day => ({
  day: dayKey(s.day), views: s.views, engagedViews: s.engagedViews, watchMinutes: s.watchMinutes, avgViewPct: s.avgViewPct, avgViewSec: s.avgViewSec,
  likes: s.likes, comments: s.comments, shares: s.shares, subsGained: s.subsGained, subsLost: s.subsLost,
});
export const reachOf = (rows: { impressions: number | null; ctr: number | null }[]) => rows.reduce((a, r) => (r.impressions ? { impressions: a.impressions + r.impressions, clicks: a.clicks + r.impressions * (r.ctr ?? 0) } : a), { impressions: 0, clicks: 0 });

/** Tables that only exist after the 2026-11-03 migration: an empty answer until then, never a broken page. */
export async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch {
    return fallback;
  }
}

export function slices(rows: { kind: string; key: string; views: number; share: number; watchMinutes: number; extra: unknown }[]): Record<BreakdownKind, Slice[]> {
  const out = Object.fromEntries(BREAKDOWNS.map((k) => [k, [] as Slice[]])) as Record<BreakdownKind, Slice[]>;
  for (const r of rows) {
    if (!(BREAKDOWNS as readonly string[]).includes(r.kind)) continue;
    const kind = r.kind as BreakdownKind;
    const avg = (r.extra as { avgViewPct?: number } | null)?.avgViewPct;
    out[kind].push({ key: r.key, label: sliceLabel(kind, r.key), views: r.views, share: r.share, watchMinutes: r.watchMinutes, avgViewPct: typeof avg === "number" ? avg : null });
  }
  for (const k of BREAKDOWNS) out[k].sort((a, b) => b.views - a.views);
  return out;
}

export async function setting(key: string): Promise<string | null> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return typeof row?.value === "string" ? row.value : null;
}

async function aiVideos(): Promise<AiVideo[]> {
  const doc = await prisma.repoDoc.findUnique({ where: { key: "aiVideos" }, select: { value: true } });
  const vs = z.object({ videos: z.array(z.unknown()) }).safeParse(doc?.value);
  return vs.success ? vs.data.videos.flatMap((v) => { const p = AiVideoSchema.safeParse(v); return p.success ? [p.data] : []; }) : [];
}

const published = (format: "short" | "long") => ({ deletedAt: null, status: "published" as const, format, upload: { youtubeId: { not: null } } });

export type Loaded = Awaited<ReturnType<typeof loadVideos>>[number];
const publishedAt = (v: Loaded) => v.upload!.publishAt;
export async function loadVideos(format: "short" | "long") {
  const vs = await prisma.video.findMany({ where: published(format), include: { topic: true, upload: { include: { stats: { orderBy: { day: "asc" } } } } } });
  // only the two script fields the attributes read, not the whole 13-17 KB script (Supabase egress, lib/prisma.ts)
  const ids = vs.map((v) => v.id);
  const bits = ids.length
    ? await prisma.$queryRaw<{ id: string; story: string | null; look: unknown }[]>`SELECT id, script->>'story' AS story, script->'style'->'look' AS look FROM "Video" WHERE id = ANY(${ids})`
    : [];
  const by = new Map(bits.map((b) => [b.id, b]));
  return vs.map((v) => ({ ...v, script: { story: by.get(v.id)?.story ?? undefined, style: { look: by.get(v.id)?.look as string | { name?: string } | undefined } } }));
}

/** One video's row in the content table, from its daily stats and live counters. */
export function contentRow(v: Loaded): Omit<ContentRow, "vs48" | "vsPct" | "verdict"> & { pctRaw: number | null } {
  const u = v.upload!;
  const days = u.stats.map(toDay);
  const t = totalsOf(days);
  const views = u.liveViews ?? t.views;   // YouTube's live counter when known, as everywhere (lib/totals.ts)
  const reach = reachOf(u.stats);
  const publishDay = analyticsDayOf(u.publishAt);   // Analytics days are Pacific
  const firstDays = days.filter((d) => d.day >= publishDay && d.day <= addDays(publishDay, 6));
  const ageDays = (Date.now() - u.publishAt.getTime()) / DAY_MS;
  const curve = (u.retention as Curve | null) ?? [];
  return {
    videoId: v.id, title: v.title, thumbnailUrl: media(v.id, "thumbnail"), format: v.format === "long" ? "long" : "short", publishAt: u.publishAt.toISOString(), youtubeId: u.youtubeId,
    durationSec: v.durationSec, views, engagedRatio: t.views > 0 ? t.engagedViews / t.views : null, avgViewPct: t.views > 0 ? t.avgViewPct : null, avgViewSec: t.views > 0 ? t.avgViewSec : null,
    hookHold: u.hookHold, endHold: curve.length ? [...curve].sort((a, b) => a[0] - b[0]).at(-1)![1] : null,
    likes: Math.max(t.likes, u.liveLikes ?? 0), comments: Math.max(t.comments, u.liveComments ?? 0), shares: t.shares, subsNet: t.subsGained - t.subsLost,
    impressions: reach.impressions || null, ctr: reach.impressions ? reach.clicks / reach.impressions : null,
    first7: Array.from({ length: 7 }, (_, i) => days.find((d) => d.day === addDays(publishDay, i))?.views ?? 0),
    views48: ageDays >= 2 ? views48Of(firstDays, publishDay) : null,
    pctRaw: t.views > 0 ? t.avgViewPct : null,
  };
}

/** Rows with their benchmark against the median of their format and a verdict. */
export function benchmarked(rows: ReturnType<typeof contentRow>[], ai: Map<string, AiVideo>): ContentRow[] {
  const med = (f: string, k: "views48" | "pctRaw") => median(rows.filter((r) => r.format === f && r[k] !== null).map((r) => r[k]!));
  const m = { short: { v: med("short", "views48"), p: med("short", "pctRaw") }, long: { v: med("long", "views48"), p: med("long", "pctRaw") } };
  return rows.map(({ pctRaw, ...r }) => {
    const vs48 = r.views48 !== null && m[r.format].v ? r.views48 / m[r.format].v! : null;
    const vsPct = pctRaw !== null && m[r.format].p ? pctRaw / m[r.format].p! : null;
    return { ...r, vs48, vsPct, verdict: ai.get(r.videoId)?.verdict ?? quickVerdict(vs48, vsPct) };
  });
}

export async function getVideoStudio(id: string): Promise<VideoStudio | null> {
  const v = await prisma.video.findUnique({ where: { id }, include: { topic: true, upload: { include: { stats: { orderBy: { day: "asc" } } } } } });
  if (!v) return null;
  const format = v.format === "long" ? "long" : "short";
  const u = v.upload;
  const days = (u?.stats ?? []).map(toDay);
  const curve = ((u?.retention as Curve | null) ?? []);
  const [bRows, comments, ai, peers] = await Promise.all([
    safe(prisma.breakdown.findMany({ where: { scope: `video:${id}` } }), []),
    u ? safe(prisma.comment.findMany({ where: { uploadId: u.id }, orderBy: [{ likes: "desc" }, { publishedAt: "desc" }], take: 50 }), []) : Promise.resolve([]),
    safe(aiVideos(), []),
    loadVideos(format),
  ]);
  // first 48 hours by hour, and the same for the last 10 of its format
  const firstHours = async (uploadId: string, publishAt: Date) => {
    const snaps = await safe(prisma.liveSnapshot.findMany({ where: { uploadId, hour: { gte: new Date(publishAt.getTime() - 3_600_000), lte: new Date(publishAt.getTime() + 49 * 3_600_000) } } }), []);
    return snaps.length ? hourlyGains([{ hour: new Date(publishAt.getTime() - 3_600_000), views: 0 }, ...snaps], new Date(publishAt.getTime() + 48 * 3_600_000)) : [];
  };
  const hourly = u ? await firstHours(u.id, u.publishAt) : [];
  const others = await Promise.all(latest(peers.filter((p) => p.id !== id), publishedAt, 10).map((p) => firstHours(p.upload!.id, p.upload!.publishAt)));
  const withData = others.filter((h) => h.some((x) => x > 0));
  const typicalHourly = withData.length ? Array.from({ length: 48 }, (_, i) => median(withData.map((h) => h[i] ?? 0)) ?? 0) : [];

  const aiMap = new Map(ai.map((a) => [a.videoId, a]));
  const rows = benchmarked(peers.map((p) => contentRow(p)), aiMap);
  const me = rows.find((r) => r.videoId === id);
  const ranked = [...rows].sort((a, b) => b.views - a.views);
  const drops = z.array(DropSchema).safeParse(u?.drops ?? []);
  return {
    videoId: id, format, durationSec: v.durationSec, previewUrl: media(id, "preview"), published: Boolean(u?.youtubeId && v.status === "published"),
    totals: totalsOf(days, reachOf(u?.stats ?? [])), daily: days,
    curve, relative: ((u?.relRetention as Curve | null) ?? []),
    // the 10 newest peers with a curve (peers come back unordered, so a plain slice took 10 arbitrary ones)
    typical: averageCurve(latest(peers.filter((p) => p.id !== id && p.upload!.retention), publishedAt, 10).map((p) => p.upload!.retention as Curve)),
    drops: drops.success ? drops.data : [], hookHold: u?.hookHold ?? null, endHold: curve.length ? [...curve].sort((a, b) => a[0] - b[0]).at(-1)![1] : null,
    breakdowns: slices(bRows),
    hourly, typicalHourly,
    bench: {
      views48: me?.views48 ?? null, median48: median(rows.map((r) => r.views48).filter((x): x is number => x !== null)),
      avgViewPct: me?.avgViewPct ?? null, medianPct: median(rows.map((r) => r.avgViewPct).filter((x): x is number => x !== null)),
      rank: me ? ranked.findIndex((r) => r.videoId === id) + 1 : null, of: rows.length,
    },
    comments: comments.map((c) => ({ id: c.id, author: c.author, text: c.text, likes: c.likes, replies: c.replies, publishedAt: c.publishedAt.toISOString() })),
    ai: aiMap.get(id) ?? null,
  };
}
