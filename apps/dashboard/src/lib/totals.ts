/**
 * Lifetime totals of one video, from its daily Analytics rows and YouTube's live counters. Pure (no
 * Prisma), so workers/tests can test it.
 */

export type StatRow = { views: number; likes: number; comments: number; subsGained: number; avgViewPct: number };
export type LiveRow = { liveViews: number | null; liveLikes: number | null; liveComments: number | null; liveAt: Date | null };
export type Totals = { views: number; likes: number; comments: number; subsGained: number; avgViewPct: number; liveAt: string | null };

/**
 * Views, likes and comments are YouTube's live public counters whenever the video has them, the
 * number the owner sees on YouTube (owner, 2026-11-13: taking the larger of Analytics and the live
 * counter made the dashboard disagree with YouTube and move both ways as Analytics was revised).
 * The daily Analytics rows, a day or two behind, stand in only for a video without live counters
 * (private, or not refreshed yet). Subscribers and watch % only exist in Analytics. Watch % is
 * weighted by each day's views, as in the agents' metrics (workers/lib/agents-sync.ts).
 */
export function totals(stats: StatRow[], live?: LiveRow | null): Totals | null {
  const hasLive = hasLiveCounters(live);
  if (!stats.length && !hasLive) return null;
  const sum = (k: "views" | "likes" | "comments" | "subsGained") => stats.reduce((a, s) => a + s[k], 0);
  const best = (k: "views" | "likes" | "comments", l: number | null | undefined) => (hasLive ? l ?? 0 : sum(k));
  const viewed = sum("views");
  return {
    views: best("views", live?.liveViews), likes: best("likes", live?.liveLikes), comments: best("comments", live?.liveComments),
    subsGained: sum("subsGained"), avgViewPct: viewed > 0 ? Math.round(stats.reduce((a, s) => a + s.avgViewPct * s.views, 0) / viewed * 10) / 10 : 0,
    liveAt: hasLive ? live!.liveAt!.toISOString() : null,
  };
}

/** Whether a video has YouTube's live counters (live-stats writes liveViews and liveAt together). */
function hasLiveCounters(live: Pick<LiveRow, "liveViews" | "liveAt"> | null | undefined): boolean {
  return live?.liveAt != null && live.liveViews != null;
}

/** A video's lifetime views by the rule in totals(), from views-only rows: null with neither rows nor counters. */
export function lifetimeViews(stats: { views: number }[], live?: Pick<LiveRow, "liveViews" | "liveAt"> | null): number | null {
  if (hasLiveCounters(live)) return live!.liveViews!;
  return stats.length ? stats.reduce((a, s) => a + s.views, 0) : null;
}

/** The mean of lifetimeViews over a group of videos (the Templates page), leaving out videos with no views yet. */
export function averageViews(uploads: ({ stats: { views: number }[] } & Pick<LiveRow, "liveViews" | "liveAt"> | null | undefined)[]): number | null {
  const views = uploads.flatMap((u) => {
    const n = u ? lifetimeViews(u.stats, u) : null;
    return n === null ? [] : [n];
  });
  return views.length ? Math.round(views.reduce((a, b) => a + b, 0) / views.length) : null;
}
