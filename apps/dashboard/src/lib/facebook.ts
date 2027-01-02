/**
 * The Facebook pages (owner, 2026-12-14; growth view 2026-12-23): is each Page growing, and why. The database adds up the
 * readings (lib/facebook.db.ts: plays gained per day, each Reel's plays at 24 and 48 hours); everything judged from them is
 * here. Pure: facebook.db.ts and facebook.sample.ts feed it. A Reel either stalls at Facebook's test audience (200-300 plays)
 * or breaks out into the thousands, so Pages are judged on how many break out, never on average plays.
 */
import { z } from "zod";

const n = z.number().nullable();

/** Plays from which a Reel has left Facebook's test audience. */
export const BREAKOUT_PLAYS = 1000;
/** The Reel judge's bars (generator/reeljudge.py PASS and BREAKOUT): under the first a Reel is stuck, from the second it took off. */
export const JUDGE_PASS = 3000, JUDGE_TOOK_OFF = 20_000;
/** A Reel counts as stalled only once it is this old; a breakout counts at once. */
export const SETTLED_HOURS = 48;
/** Fewer judged Reels than this in a group is too early to call. */
export const MIN_GROUP = 5;

export const FbReelSchema = z.object({
  id: z.string(), title: z.string(), reelId: z.string(), url: z.string(), postedAt: z.string().nullable(), manual: z.boolean(),
  /** "short" | "long" (a long video on the Page; not in any breakout rate) */
  format: z.string(),
  /** the story format's id and label (script.story) */
  story: z.string().nullable(), storyLabel: z.string().nullable(),
  durationSec: z.number(), plays: n, plays24: n, plays48: n, reach: n, avgWatchSec: n, watchShare: n, likes: n, comments: n, shares: n, follows: n,
  engagement: n, ytViews: n, readAt: z.string().nullable(),
  /** breakout: past BREAKOUT_PLAYS; stalled: under it at SETTLED_HOURS or later; new: younger; unknown: no plays or posting time */
  state: z.enum(["breakout", "stalled", "new", "unknown"]),
  /** share of plays still watching, 0-1, at evenly spaced moments from the first frame to the last; null when Facebook gave none */
  retention: z.array(z.number()).nullable(),
  /** views by people who follow the Page and by people who don't (Facebook's split; the two can add up to less than all views) */
  followerViews: n, otherViews: n,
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

/** The three kinds of pick a Page's Shorts are planned in. */
export const LANES = ["proven", "relative", "new"] as const;
export type Lane = (typeof LANES)[number];
const perLane = z.object({ proven: z.number(), relative: z.number(), new: z.number() });
/** `tookOff`: past JUDGE_TOOK_OFF; missing in reports from before 2026-12-31 */
const passed = z.object({ judged: z.number(), passed: z.number(), tookOff: z.number().optional() });

/** The Reel judge's report (generator/reeljudge.py writes metrics/reel-judge.json): which kinds of topics pass
 * the judge's bars, which rest, and what comes next. Its list of Reels is left out: the page doesn't show it. */
export const ReelJudgeSchema = z.object({
  writtenAt: z.string(), judged: z.number(), passed: z.number(), tookOff: z.number().optional(),
  week: passed, prevWeek: passed,
  kinds: z.array(z.object({ id: z.string(), name: z.string(), status: z.enum(["proven", "testing", "new", "resting"]), judged: z.number(), passed: z.number(), tookOff: z.number().optional(),
    best: n, restUntil: z.string().nullish(), why: z.string().nullish() })),
  lanes: z.object({ window: z.number(), target: perLane, made: perLane, due: z.enum(LANES).nullish() }),
  next: z.array(z.object({ feedId: z.string(), title: z.string(), kindName: z.string().nullish(), lane: z.enum(LANES), why: z.string().nullish() })),
  changes: z.array(z.object({ at: z.string(), kind: z.string(), name: z.string().nullish(), from: z.string().nullish(), to: z.string().nullish(), why: z.string().nullish() })),
});
export type ReelJudge = z.infer<typeof ReelJudgeSchema>;
/** The report, or null when there is none or it can't be read: the page then leaves the card out. */
export const reelJudgeOf = (value: unknown): ReelJudge | null => ReelJudgeSchema.safeParse(value).data ?? null;

/** `out` of `of` judged Reels broke out. */
const RateSchema = z.object({ out: z.number(), of: z.number() });
export type Rate = z.infer<typeof RateSchema>;

export const STATUSES = ["Growing", "Flat", "Falling", "Too early"] as const;
export type FbStatus = (typeof STATUSES)[number];

/** The last `days` whole IST days (today isn't over) against the same number before them. */
export const GrowthSchema = z.object({
  /** 7; 3 while the Page has under two weeks of readings; 0 when even that is too early */
  days: z.number(),
  plays: n, playsPrev: n,
  /** net new followers */
  followers: n, followersPrev: n,
  followersPer1k: n,
  status: z.enum(STATUSES),
  why: z.string(),
});
export type Growth = z.infer<typeof GrowthSchema>;

export const GroupSchema = z.object({ key: z.string(), label: z.string(), rate: RateSchema, medianPlays: n, early: z.boolean() });
export type Group = z.infer<typeof GroupSchema>;

/** The last 7 days in words: what broke out, what stalled, one suggestion. Written by code, never changes a setting. */
export const VerdictSchema = z.object({ brokeOut: z.string(), stalled: z.string(), suggestion: z.string() });
export type Verdict = z.infer<typeof VerdictSchema>;

/** Plays gained that IST day (null before the first reading day) and the Page's followers at its end; the last is today, unfinished. */
const DaySchema = z.object({ day: z.string(), plays: n, followers: n });
export type FbDay = z.infer<typeof DaySchema>;

/** One whole day of the Page as Facebook counts it (workers/facebook-stats.ts, up to 90 days back). Its days run on US Pacific
 * time and the newest is one or two days old. `views` is every view of anything on the Page, `followerViews` those by followers. */
export const FbPageDaySchema = z.object({
  day: z.string(), views: n, followerViews: n, reach: n, watchMin: n, views30s: n, reactions: n, follows: n, unfollows: n, visits: n,
});
export type FbPageDay = z.infer<typeof FbPageDaySchema>;

/** Where the Page's followers are. Facebook gives nothing under about 100 followers, and never where the viewers are.
 * `prev` = the same count `days` days earlier (null when Facebook has none). Largest first. */
export const FbAudienceSchema = z.object({
  at: z.string(), days: z.number(),
  countries: z.array(z.object({ code: z.string(), followers: z.number(), prev: n })),
  cities: z.array(z.object({ name: z.string(), followers: z.number(), prev: n })),
});
export type FbAudience = z.infer<typeof FbAudienceSchema>;

/** The Page's views as Facebook counts them (FacebookPageDay), the one number behind every "views" chart, so All Facebook pages
 * and Analytics always agree. `days`: the newest 90 at most, oldest first. `months`: every month ever read, `from` its first day. */
export const FbViewsSchema = z.object({
  days: z.array(z.object({ day: z.string(), views: z.number() })),
  months: z.array(z.object({ month: z.string(), views: z.number(), from: z.string() })),
});
export type FbViews = z.infer<typeof FbViewsSchema>;
export const NO_VIEWS: FbViews = { days: [], months: [] };

/** Every view so far; null before the first reading. */
export const viewsTotal = (v: FbViews): number | null => (v.months.length ? sum(v.months.map((m) => m.views)) : null);

/** The total at the end of each of `days`: views from before the first day kept are in it, a day Facebook hasn't given yet
 * keeps the total before it, and days before the Page's first are null. */
export function runningTotal(v: FbViews, days: string[]): (number | null)[] {
  const first = v.days[0]?.day;
  if (!first) return days.map(() => null);
  const before = viewsTotal(v)! - sum(v.days.map((d) => d.views));
  let i = 0, total = before;
  return days.map((day) => {
    while (i < v.days.length && v.days[i]!.day <= day) total += v.days[i++]!.views;
    return day < first ? null : total;
  });
}

const PageSchema = z.object({ name: z.string(), link: z.string().nullable(), times: z.array(z.string()), followers: n });

/** One Page in short: the row on All Facebook pages. */
export const FbSummarySchema = z.object({
  page: PageSchema.nullable(),
  statsAt: z.string().nullable(),
  totals: z.object({ reels: z.number(), plays: n }),
  growth: GrowthSchema,
  /** Shorts posted in the last 7 days, and in the last 28 */
  breakout7: RateSchema, breakout28: RateSchema,
  /** at most 28 days, oldest first */
  daily: z.array(DaySchema),
  views: FbViewsSchema,
  verdict: VerdictSchema,
});
export type FbSummary = z.infer<typeof FbSummarySchema>;

export const FacebookSchema = FbSummarySchema.extend({
  hasPage: z.boolean(),
  /** at least one Reel has plays */
  insights: z.boolean(),
  /** breakout rates of the Shorts of the last 60 days, best first within each */
  works: z.object({ story: z.array(GroupSchema), time: z.array(GroupSchema), length: z.array(GroupSchema) }),
  /** newest first */
  reels: z.array(FbReelSchema),
  social: SocialSchema,
  /** null on a Page without the Reel judge */
  judge: ReelJudgeSchema.nullable(),
  /** oldest first; empty until the first reading */
  history: z.array(FbPageDaySchema),
  audience: FbAudienceSchema.nullable(),
});
export type Facebook = z.infer<typeof FacebookSchema>;

/** The Overview's views and followers cards (owner, 2026-12-31). Its own small request: the nav polls /api/overview on every page. */
export const FbPulseSchema = z.object({
  followers: n,
  /** the Page's days, oldest first, enough for 30 whole days against the 30 before */
  days: z.array(FbPageDaySchema.pick({ day: true, views: true, follows: true, unfollows: true })),
  /** every month ever read, oldest first: its views and how many days have a number */
  months: z.array(z.object({ month: z.string(), views: z.number(), days: z.number() })),
});
export type FbPulse = z.infer<typeof FbPulseSchema>;

const TopReelSchema = FbReelSchema.pick({ id: true, title: true, url: true, plays: true, postedAt: true });
export const FacebookAllSchema = z.object({
  pages: z.array(FbSummarySchema.extend({
    channel: z.string(), channelName: z.string(),
    /** the most played video posted in the last 7 days */
    best7: TopReelSchema.nullable(),
    /** image posts and Stories of the last 7 days */
    social7: z.object({ posted: z.number(), failed: z.number(), reach: n }),
  })),
});
export type FacebookAll = z.infer<typeof FacebookAllSchema>;
export type FacebookOfChannel = FacebookAll["pages"][number];

// ---------------------------------------------------------------- what the database (or the sample) gives

export type FbReelIn = Omit<FbReel, "url" | "storyLabel" | "watchShare" | "engagement" | "state">;
/** plays gained on a day with readings (days without are left out), and the last follower count of a day */
export type FbDaysIn = { plays: { day: string; plays: number }[]; followers: { day: string; followers: number }[] };
export type FbPageIn = z.infer<typeof PageSchema>;

const IST_MS = 330 * 60_000, DAY_MS = 86_400_000, HOUR_MS = 3_600_000;
export const istDayOf = (t: number) => new Date(t + IST_MS).toISOString().slice(0, 10);
const addDays = (day: string, k: number) => new Date(Date.parse(`${day}T00:00:00Z`) + k * DAY_MS).toISOString().slice(0, 10);
const sum = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const pretty = (id: string) => id.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** Every IST day from the first reading to today, at most `max`. */
export function fillDays(d: FbDaysIn, now: number, max = 28): FbDay[] {
  const today = istDayOf(now), first = [...d.plays, ...d.followers].map((x) => x.day).sort()[0];
  if (!first) return [];
  const firstPlays = d.plays.map((x) => x.day).sort()[0];
  const plays = new Map(d.plays.map((x) => [x.day, x.plays])), followers = new Map(d.followers.map((x) => [x.day, x.followers]));
  const out: FbDay[] = [];
  let last: number | null = null;
  for (let day = first; day <= today; day = addDays(day, 1)) {
    last = followers.get(day) ?? last;
    out.push({ day, plays: firstPlays && day >= firstPlays ? plays.get(day) ?? 0 : null, followers: last });
  }
  return out.slice(-max);
}

/** `days` ends with today, which is left out. The first day a Page was read is no whole day, so it isn't compared either. */
export function growthOf(days: FbDay[]): Growth {
  const whole = days.slice(0, -1), known = whole.filter((d) => d.plays !== null).slice(1);
  const w = known.length >= 14 ? 7 : known.length >= 6 ? 3 : 0;
  if (!w) return { days: 0, plays: null, playsPrev: null, followers: null, followersPrev: null, followersPer1k: null, status: "Too early", why: "Needs a week of daily numbers" };
  const plays = sum(known.slice(-w).map((d) => d.plays)), playsPrev = sum(known.slice(-2 * w, -w).map((d) => d.plays));
  // followers at the end of the window less those at the end of the day before it
  const at = (back: number) => whole.at(-1 - back)?.followers ?? null;
  const net = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
  const followers = net(at(0), at(w)), followersPrev = net(at(w), at(2 * w));
  const ratio = playsPrev > 0 ? plays / playsPrev : null;
  const status: FbStatus = ratio === null ? (plays > 0 ? "Growing" : "Flat") : ratio >= 1.15 ? "Growing" : ratio <= 0.85 ? "Falling" : "Flat";
  const change = ratio === null ? `no plays in the ${w} days before` : `plays ${ratio >= 1 ? "+" : "−"}${Math.round(Math.abs(ratio - 1) * 100)}% on the ${w} days before`;
  return { days: w, plays, playsPrev, followers, followersPrev, followersPer1k: followers !== null && plays > 0 ? (followers / plays) * 1000 : null, status,
    why: `${change}${followers !== null ? `, ${followers >= 0 ? "+" : "−"}${Math.abs(followers)} followers` : ""}` };
}

/** Shorts whose result is known: broken out, or old enough to have stalled. */
const judged = (reels: FbReel[]) => reels.filter((r) => r.format === "short" && (r.state === "breakout" || r.state === "stalled"));
export const rateOf = (reels: FbReel[]): Rate => { const j = judged(reels); return { out: j.filter((r) => r.state === "breakout").length, of: j.length }; };
const since = (reels: FbReel[], days: number, now: number) => reels.filter((r) => r.postedAt && now - Date.parse(r.postedAt) < days * DAY_MS);
/** Shorts posted in the last `days` days that took off by the Reel judge's bar (owner, 2026-12-31: only a take-off wins). */
export const tookOffOf = (reels: FbReel[], days: number, now: number) =>
  since(reels, days, now).filter((r) => r.format === "short" && (r.plays ?? 0) >= JUDGE_TOOK_OFF).length;

const LENGTHS: [under: number, label: string][] = [[30, "Under 30 s"], [45, "30–45 s"], [60, "45–60 s"], [Infinity, "60 s or more"]];

function groups(reels: FbReel[], keyOf: (r: FbReel) => [key: string, label: string] | null): Group[] {
  const by = new Map<string, { label: string; reels: FbReel[] }>();
  for (const r of judged(reels)) {
    const k = keyOf(r);
    if (!k) continue;
    const g = by.get(k[0]) ?? { label: k[1], reels: [] };
    g.reels.push(r);
    by.set(k[0], g);
  }
  return [...by].map(([key, g]) => {
    const rate = rateOf(g.reels);
    return { key, label: g.label, rate, medianPlays: median(g.reels.flatMap((r) => (r.plays === null ? [] : [r.plays]))), early: rate.of < MIN_GROUP };
  }).sort((a, b) => Number(a.early) - Number(b.early) || b.rate.out / b.rate.of - a.rate.out / a.rate.of || b.rate.of - a.rate.of);
}

export function worksOf(reels: FbReel[], now: number): Facebook["works"] {
  const recent = since(reels, 60, now);
  return {
    story: groups(recent, (r) => (r.story ? [r.story, r.storyLabel ?? pretty(r.story)] : null)),
    // the IST hour it went out
    time: groups(recent, (r) => { const h = new Date(Date.parse(r.postedAt!) + IST_MS).getUTCHours(); return [String(h).padStart(2, "0"), `${String(h).padStart(2, "0")}:00–${String((h + 1) % 24).padStart(2, "0")}:00`]; }),
    length: groups(recent, (r) => { const i = LENGTHS.findIndex(([under]) => r.durationSec < under); return [String(i), LENGTHS[i]![1]]; }),
  };
}

export function verdictOf(reels: FbReel[], works: Facebook["works"], growth: Growth, now: number): Verdict {
  const week = since(reels, 7, now), rate = rateOf(week), all = rateOf(since(reels, 60, now));
  const out = week.filter((r) => r.state === "breakout").sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0));
  const stalled = judged(week).filter((r) => r.state === "stalled");
  const brokeOut = out.length ? `${out.length} video${out.length === 1 ? "" : "s"} broke out, led by “${out[0]!.title}” (${Math.round(out[0]!.plays!).toLocaleString("en-US")} plays)` : week.length ? "Nothing broke out this week" : "Nothing was posted this week";
  const mid = median(stalled.flatMap((r) => (r.plays === null ? [] : [r.plays])));
  const stall = stalled.length ? `${stalled.length} of ${rate.of} Shorts stalled${mid !== null ? ` at about ${Math.round(mid)} plays` : ""}` : rate.of ? "None stalled" : "None old enough to judge yet";
  // the clearest gap between a group with enough Reels and the Page as a whole
  const base = all.of ? all.out / all.of : 0;
  const gaps = ([["story", works.story], ["time", works.time], ["length", works.length]] as const).flatMap(([kind, gs]) => gs.filter((g) => !g.early && g.rate.of < all.of).map((g) => ({ kind, g, gap: g.rate.out / g.rate.of - base })));
  const best = gaps.sort((a, b) => b.gap - a.gap)[0];
  let suggestion = `Too early for a suggestion: no group has ${MIN_GROUP} judged Reels that stand out yet.`;
  if (best && best.gap >= 0.15) {
    const what = best.kind === "story" ? `More “${best.g.label}”` : best.kind === "time" ? `Post more between ${best.g.label} IST` : `More Reels of ${best.g.label.toLowerCase()}`;
    suggestion = `${what}: ${best.g.rate.out} of ${best.g.rate.of} broke out, against ${all.out} of ${all.of} on the whole Page.`;
  } else if (growth.followersPer1k !== null && growth.plays !== null && growth.plays >= 5000 && growth.followersPer1k < 1) {
    suggestion = `Plays aren't becoming followers (${growth.followersPer1k.toFixed(1)} per 1,000 plays): try a reason to follow in the caption or the last line.`;
  }
  return { brokeOut, stalled: stall, suggestion };
}

export function finishReel(r: FbReelIn, storyNames: Record<string, string>, now: number): FbReel {
  const age = r.postedAt ? (now - Date.parse(r.postedAt)) / HOUR_MS : null;
  const state: FbReel["state"] = r.plays === null ? "unknown" : r.plays >= BREAKOUT_PLAYS ? "breakout" : age === null ? "unknown" : age >= SETTLED_HOURS ? "stalled" : "new";
  return { ...r, url: `https://www.facebook.com/reel/${r.reelId}`, state,
    storyLabel: r.story ? storyNames[r.story] ?? pretty(r.story) : null,
    watchShare: r.avgWatchSec !== null && r.durationSec > 0 ? Math.min(1, r.avgWatchSec / r.durationSec) : null,
    engagement: r.plays ? ((r.likes ?? 0) + (r.comments ?? 0) + (r.shares ?? 0)) / r.plays : null };
}

export type FbIn = { hasPage: boolean; page: FbPageIn | null; days: FbDaysIn; reels: FbReelIn[]; social: Social; storyNames?: Record<string, string>; judge?: ReelJudge | null; history?: FbPageDay[]; views?: FbViews; audience?: FbAudience | null };

export function buildFacebook(d: FbIn, now = Date.now()): Facebook {
  const reels = d.reels.map((r) => finishReel(r, d.storyNames ?? {}, now)).sort((a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""));
  const withPlays = reels.filter((r) => r.plays !== null), read = reels.flatMap((r) => (r.readAt ? [r.readAt] : [])).sort();
  const daily = fillDays(d.days, now), growth = growthOf(daily), works = worksOf(reels, now);
  return {
    hasPage: d.hasPage, page: d.page, statsAt: read.at(-1) ?? null, insights: withPlays.length > 0,
    totals: { reels: reels.length, plays: withPlays.length ? sum(withPlays.map((r) => r.plays)) : null },
    growth, breakout7: rateOf(since(reels, 7, now)), breakout28: rateOf(since(reels, 28, now)),
    daily, verdict: verdictOf(reels, works, growth, now), works, reels, social: d.social, judge: d.judge ?? null,
    history: d.history ?? [], views: d.views ?? NO_VIEWS, audience: d.audience ?? null,
  };
}

/** The row on All Facebook pages, from the Page's own tab data (its reels may come without retention). */
export function summaryOf(channel: string, channelName: string, f: Facebook, now = Date.now()): FacebookOfChannel {
  const best = since(f.reels, 7, now).filter((r) => r.plays !== null).sort((a, b) => b.plays! - a.plays!)[0];
  const from = istDayOf(now - 6 * DAY_MS), week = f.social.items.filter((x) => x.slot.slice(0, 10) >= from), t = socialTotals(week);
  return { channel, channelName, page: f.page, statsAt: f.statsAt, totals: f.totals, growth: f.growth, breakout7: f.breakout7, breakout28: f.breakout28, daily: f.daily, views: f.views, verdict: f.verdict,
    best7: best ? { id: best.id, title: best.title, url: best.url, plays: best.plays, postedAt: best.postedAt } : null,
    social7: { posted: t.count, failed: week.filter((x) => x.state === "failed").length, reach: t.reach } };
}

/** The next posting slot after now, as "Today 19:00" / "Tomorrow 13:00". */
export function nextSlot(times: string[], now = Date.now()): string | null {
  if (!times.length) return null;
  const hm = new Date(now + IST_MS).toISOString().slice(11, 16);
  const later = [...times].sort().find((t) => t > hm);
  return later ? `Today ${later}` : `Tomorrow ${[...times].sort()[0]}`;
}
