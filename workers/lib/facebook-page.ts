/**
 * A Page's own insights (owner, 2026-12-25): its numbers per day and where its followers live. What Facebook answers was
 * checked with workers/facebook-probe.ts (PROBE=audience): viewers' country, age, gender and traffic source are refused.
 */
import { graph, type FbConfig } from "./facebook.ts";

const DAY_S = 86_400;
/** Days asked for on a Page's first reading (Facebook takes at most 93). */
export const FIRST_DAYS = 90;
/** Later readings go back this far before the newest stored day: Facebook corrects its last days. */
const AGAIN_DAYS = 4;
/** Followers are compared with this many days earlier. */
const COMPARE_DAYS = 7;
const CITIES = 50;

export type PageDay = { day: string; views: number | null; followerViews: number | null; reach: number | null; watchMin: number | null; views30s: number | null;
  reactions: number | null; follows: number | null; unfollows: number | null; visits: number | null };
export type Audience = { countries: { code: string; followers: number; prev: number | null }[]; cities: { name: string; followers: number; prev: number | null }[]; days: number };

type Value = { value?: unknown; end_time?: string; is_from_followers?: string };
type Metric = { name?: string; values?: Value[] };

const METRICS: Record<string, Exclude<keyof PageDay, "day" | "followerViews">> = {
  page_media_view: "views", page_total_media_view_unique: "reach", page_video_view_time: "watchMin", page_video_complete_views_30s: "views30s",
  page_actions_post_reactions_total: "reactions", page_daily_follows: "follows", page_daily_unfollows: "unfollows", page_views_total: "visits",
};

/** The day a value covers: it ends at midnight Pacific, so half a day earlier is inside it. */
export const dayOf = (endTime: string) => new Date(Date.parse(endTime) - 12 * 3_600_000).toISOString().slice(0, 10);
const count = (v: unknown): number | null => typeof v === "number" ? v
  : v && typeof v === "object" ? Object.values(v).reduce<number>((a, b) => a + (typeof b === "number" ? b : 0), 0) : null;

/** The days out of the insights answers, oldest first, without the empty ones before the Page's first number. */
export function readDays(metrics: Metric[], split: Metric[]): PageDay[] {
  const by = new Map<string, PageDay>();
  const at = (end: string) => {
    const day = dayOf(end);
    let d = by.get(day);
    if (!d) by.set(day, d = { day, views: null, followerViews: null, reach: null, watchMin: null, views30s: null, reactions: null, follows: null, unfollows: null, visits: null });
    return d;
  };
  for (const m of metrics) {
    const key = METRICS[m.name ?? ""];
    if (key) for (const v of m.values ?? []) {
      const x = count(v.value);
      if (v.end_time && x !== null) at(v.end_time)[key] = key === "watchMin" ? Math.round(x / 6000) / 10 : x;
    }
  }
  for (const v of split[0]?.values ?? []) if (v.end_time && v.is_from_followers === "1" && typeof v.value === "number") at(v.end_time).followerViews = v.value;
  const days = [...by.values()].sort((a, b) => a.day.localeCompare(b.day));
  const first = days.findIndex(({ day: _, ...n }) => Object.values(n).some((x) => (x ?? 0) > 0));
  return first < 0 ? [] : days.slice(first);
}

type Counts = Record<string, number>;
const countsOf = (m: Metric[] | undefined) => (m?.[0]?.values ?? []).flatMap((v) => (v.end_time && v.value && typeof v.value === "object" && Object.keys(v.value).length ? [{ t: Date.parse(v.end_time), of: v.value as Counts }] : []));

/** The newest follower counts next to those a week earlier; null when Facebook gives none yet. */
export function readAudience(country: Metric[] | undefined, city: Metric[] | undefined): Audience | null {
  const pick = (m: Metric[] | undefined) => {
    const all = countsOf(m), now = all.at(-1);
    return { now: now?.of ?? {}, prev: now ? all.filter((x) => now.t - x.t >= (COMPARE_DAYS - 0.5) * DAY_S * 1000).at(-1)?.of ?? null : null };
  };
  const a = pick(country), b = pick(city);
  const rank = (x: Counts) => Object.entries(x).sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0]));
  if (!Object.keys(a.now).length && !Object.keys(b.now).length) return null;
  return { days: COMPARE_DAYS,
    countries: rank(a.now).map(([code, followers]) => ({ code, followers, prev: a.prev ? a.prev[code] ?? 0 : null })),
    // Facebook lists only the biggest cities, so one missing a week ago isn't known to be 0
    cities: rank(b.now).slice(0, CITIES).map(([name, followers]) => ({ name, followers, prev: b.prev?.[name] ?? null })) };
}

/** Reads a Page's days since `newest` (the newest stored day, null on the first reading) and its audience. Numbers Facebook
 * refuses are named in `refused` and left out. */
export async function readPageInsights(cfg: FbConfig, pageId: string, token: string, newest: string | null, now = Date.now()): Promise<{ days: PageDay[]; audience: Audience | null; refused: string[] }> {
  const until = Math.floor(now / 1000), since = Math.max(until - FIRST_DAYS * DAY_S, newest ? Date.parse(`${newest}T00:00:00Z`) / 1000 - AGAIN_DAYS * DAY_S : 0);
  const refused: string[] = [];
  const ask = async (metric: string, from: number, extra: Record<string, string> = {}): Promise<Metric[]> => {
    try { return ((await graph(cfg, "GET", `${pageId}/insights`, { metric, period: "day", since: String(from), until: String(until), ...extra }, token)).data ?? []) as Metric[]; }
    catch (e) { refused.push(`${metric}: ${e instanceof Error ? e.message : e}`); return []; }
  };
  const names = Object.keys(METRICS), audienceFrom = until - (COMPARE_DAYS + 4) * DAY_S;
  const [together, split, country, city] = await Promise.all([
    ask(names.join(","), since), ask("page_media_view", since, { breakdown: "is_from_followers" }), ask("page_follows_country", audienceFrom), ask("page_follows_city", audienceFrom),
  ]);
  // one refused metric fails the whole call: then one by one
  const metrics = together.length ? together : (await Promise.all(names.map((m) => ask(m, since)))).flat();
  return { days: readDays(metrics, split), audience: readAudience(country, city), refused };
}
