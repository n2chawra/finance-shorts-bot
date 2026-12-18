/**
 * The Facebook tab (owner, 2026-12-14): each Reel's plays, reach, watch time and reactions from FacebookStat
 * (workers/facebook-stats.ts), the Page's followers from FacebookPageStat, and the same Short's YouTube views to
 * compare. Pure: facebook.db.ts and facebook.sample.ts feed it.
 */
import { z } from "zod";

const n = z.number().nullable();

export const FbReelSchema = z.object({
  id: z.string(), title: z.string(), reelId: z.string(), url: z.string(), postedAt: z.string().nullable(), manual: z.boolean(),
  durationSec: z.number(), plays: n, reach: n, avgWatchSec: n, watchShare: n, likes: n, comments: n, shares: n, follows: n,
  engagement: n, ytViews: n, spark: z.array(z.number()), readAt: z.string().nullable(),
});
export type FbReel = z.infer<typeof FbReelSchema>;

const SlotTime = z.string();
/** A Page's image post and Story slots (config/facebook.json `social`, stored with each Page reading). */
export const SocialSlotsSchema = z.object({
  posts: z.object({ enabled: z.boolean(), times: z.array(SlotTime) }),
  stories: z.object({ enabled: z.boolean(), quiz: SlotTime, fact: SlotTime, answer: SlotTime }),
});
export type SocialSlots = z.infer<typeof SocialSlotsSchema>;

/** One image post or Story (SocialPost with its newest SocialStat). */
export const SocialItemSchema = z.object({
  id: z.string(), kind: z.enum(["post", "story"]), format: z.string(), title: z.string(), slot: z.string(), state: z.string(), tries: z.number(),
  error: z.string().nullable(), url: z.string().nullable(), postedAt: z.string().nullable(),
  reach: n, views: n, reactions: n, comments: n, shares: n, clicks: n,
});
export type SocialItem = z.infer<typeof SocialItemSchema>;

/** The Page's image posts and Stories (workers/social.ts, owner 2026-12-18) and their two switches. */
export const SocialSchema = z.object({
  channel: z.string(),
  slots: SocialSlotsSchema.nullable(),
  on: z.object({ posts: z.boolean(), stories: z.boolean() }),
  items: z.array(SocialItemSchema),
});
export type Social = z.infer<typeof SocialSchema>;
export const NO_SOCIAL: Social = { channel: "", slots: null, on: { posts: true, stories: true }, items: [] };

/** The numbers of the posted items of one kind, added up; null where Facebook gave none. */
export function socialTotals(items: SocialItem[], kind?: "post" | "story") {
  const mine = items.filter((x) => x.state === "posted" && (!kind || x.kind === kind));
  const add = (k: "reach" | "shares" | "comments" | "reactions") => (mine.some((x) => x[k] !== null) ? sum(mine.map((x) => x[k])) : null);
  return { count: mine.length, reach: add("reach"), shares: add("shares"), comments: add("comments"), reactions: add("reactions") };
}

/** The slot times of one kind that will go out; empty while it is switched off. */
export function socialTimes(s: Social, kind: "post" | "story"): string[] {
  if (!s.slots) return [];
  return kind === "post" ? (s.slots.posts.enabled && s.on.posts ? s.slots.posts.times : [])
    : s.slots.stories.enabled && s.on.stories ? [s.slots.stories.quiz, s.slots.stories.fact, s.slots.stories.answer] : [];
}

export const FacebookSchema = z.object({
  hasPage: z.boolean(),
  page: z.object({ name: z.string(), link: z.string().nullable(), times: z.array(z.string()), followers: n, followerSeries: z.array(z.number()) }).nullable(),
  statsAt: z.string().nullable(),
  insights: z.boolean(),
  totals: z.object({ reels: z.number(), plays: n, reach: n, likes: z.number(), comments: z.number(), shares: z.number(), follows: z.number(), avgWatchSec: n, watchShare: n, engagement: n }),
  /** total plays of every Reel at the end of each IST day */
  daily: z.array(z.object({ day: z.string(), plays: z.number() })),
  reels: z.array(FbReelSchema),
  social: SocialSchema,
});
export type Facebook = z.infer<typeof FacebookSchema>;

/** Every channel's Facebook Page side by side (the All Facebook pages tab, owner 2026-12-17): each Page's own tab data. */
export const FacebookAllSchema = z.object({
  pages: z.array(FacebookSchema.extend({ channel: z.string(), channelName: z.string() })),
});
export type FacebookAll = z.infer<typeof FacebookAllSchema>;
export type FacebookOfChannel = FacebookAll["pages"][number];

export type FbVideoIn = { id: string; title: string; durationSec: number; reelId: string; postedAt: string | null; manual: boolean; ytViews: number | null };
export type FbStatIn = { videoId: string; at: Date; plays: number | null; reach: number | null; avgWatchMs: number | null; likes: number | null; comments: number | null; shares: number | null; followers: number | null };
export type FbPageIn = { name: string; link: string | null; times: string[]; at: Date; followers: number | null };

const IST_MS = 330 * 60_000;
const dayOf = (t: number) => new Date(t + IST_MS).toISOString().slice(0, 10);
const sum = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);

/**
 * The FacebookPageStat and FacebookStat filters for one channel's tab (auditor 2026-12-16): both tables hold every
 * channel's rows (two Pages post Reels), so without the channel the header showed whichever Page was read last.
 */
export function facebookWhere(channel: string, since: Date) {
  return { pages: { channelId: channel, at: { gte: since } }, stats: { channelId: channel, at: { gte: since } } };
}

export function buildFacebook(hasPage: boolean, pages: FbPageIn[], videos: FbVideoIn[], allStats: FbStatIn[], now = Date.now(), social: Social = NO_SOCIAL): Facebook {
  // only the listed Reels' readings count, so "read at" and the daily chart never move on another channel's Reel
  const listed = new Set(videos.map((v) => v.id));
  const stats = allStats.filter((s) => listed.has(s.videoId));
  const byVideo = new Map<string, FbStatIn[]>();
  for (const s of [...stats].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const list = byVideo.get(s.videoId) ?? [];
    list.push(s);
    byVideo.set(s.videoId, list);
  }
  const reels: FbReel[] = videos.map((v) => {
    const list = byVideo.get(v.id) ?? [];
    const last = list[list.length - 1];
    const avgWatchSec = last?.avgWatchMs != null ? last.avgWatchMs / 1000 : null;
    const reactions = last ? (last.likes ?? 0) + (last.comments ?? 0) + (last.shares ?? 0) : null;
    return {
      id: v.id, title: v.title, reelId: v.reelId, url: `https://www.facebook.com/reel/${v.reelId}`, postedAt: v.postedAt, manual: v.manual,
      durationSec: v.durationSec, plays: last?.plays ?? null, reach: last?.reach ?? null, avgWatchSec,
      watchShare: avgWatchSec !== null && v.durationSec > 0 ? Math.min(1, avgWatchSec / v.durationSec) : null,
      likes: last?.likes ?? null, comments: last?.comments ?? null, shares: last?.shares ?? null, follows: last?.followers ?? null,
      engagement: reactions !== null && last?.plays ? reactions / last.plays : null,
      ytViews: v.ytViews, spark: list.map((s) => s.plays ?? 0), readAt: last ? last.at.toISOString() : null,
    };
  }).sort((a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""));

  const withPlays = reels.filter((r) => r.plays !== null);
  const watched = reels.filter((r) => r.avgWatchSec !== null);
  const plays = withPlays.length ? sum(withPlays.map((r) => r.plays)) : null;
  const reactions = sum(reels.map((r) => r.likes)) + sum(reels.map((r) => r.comments)) + sum(reels.map((r) => r.shares));

  // total plays at the end of each day: every Reel's last reading by then
  const daily: { day: string; plays: number }[] = [];
  const first = Math.min(...stats.map((s) => s.at.getTime()));
  if (Number.isFinite(first)) {
    for (let t = first; dayOf(t) <= dayOf(now); t += 86_400_000) {
      const day = dayOf(t);
      let total = 0;
      for (const list of byVideo.values()) {
        const upTo = list.filter((s) => dayOf(s.at.getTime()) <= day && s.plays !== null);
        total += upTo[upTo.length - 1]?.plays ?? 0;
      }
      daily.push({ day, plays: total });
    }
  }

  const pagesSorted = [...pages].sort((a, b) => a.at.getTime() - b.at.getTime());
  const lastPage = pagesSorted[pagesSorted.length - 1];
  return {
    hasPage,
    page: lastPage ? { name: lastPage.name, link: lastPage.link, times: lastPage.times, followers: lastPage.followers,
      followerSeries: pagesSorted.filter((p) => p.followers !== null).map((p) => p.followers!) } : null,
    statsAt: stats.length ? new Date(Math.max(...stats.map((s) => s.at.getTime()))).toISOString() : null,
    insights: withPlays.length > 0,
    totals: {
      reels: reels.length, plays, reach: reels.some((r) => r.reach !== null) ? sum(reels.map((r) => r.reach)) : null,
      likes: sum(reels.map((r) => r.likes)), comments: sum(reels.map((r) => r.comments)), shares: sum(reels.map((r) => r.shares)), follows: sum(reels.map((r) => r.follows)),
      avgWatchSec: watched.length ? sum(watched.map((r) => r.avgWatchSec)) / watched.length : null,
      watchShare: watched.length ? sum(watched.map((r) => r.watchShare)) / watched.length : null,
      engagement: plays ? reactions / plays : null,
    },
    daily, reels, social,
  };
}

/** The next posting slot after now, as "Today 19:00" / "Tomorrow 13:00". */
export function nextSlot(times: string[], now = Date.now()): string | null {
  if (!times.length) return null;
  const hm = new Date(now + IST_MS).toISOString().slice(11, 16);
  const later = [...times].sort().find((t) => t > hm);
  return later ? `Today ${later}` : `Tomorrow ${[...times].sort()[0]}`;
}
