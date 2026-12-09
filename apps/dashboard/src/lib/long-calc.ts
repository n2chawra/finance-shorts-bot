/**
 * Pure calculations for the Long videos tab (docs/plans/long-videos-tab.md), shared by long.db.ts and
 * long.sample.ts. No zod and no prisma here: workers' tests import this file (workers/tests/dashboard-long.test.ts).
 */
import { at, median, type Curve, type Snap } from "./studio-calc";

export type LongRangeKey = "7" | "28" | "90" | "365" | "all";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY_MS);

// ---------------- ranges ----------------

/** The window a range covers, ending on `through` (inclusive). "all" starts on `firstDay` (the first long publish day;
 *  `through` itself when there is none) and has no previous period. */
export function rangeWindow(range: LongRangeKey, through: string, firstDay: string | null): { from: string; to: string; days: number; prevFrom: string | null; prevTo: string | null } {
  if (range === "all") {
    const from = firstDay && firstDay <= through ? firstDay : through;
    return { from, to: through, days: daysBetween(from, through) + 1, prevFrom: null, prevTo: null };
  }
  const n = Number(range);
  const from = addDays(through, -(n - 1));
  return { from, to: through, days: n, prevFrom: addDays(from, -n), prevTo: addDays(from, -1) };
}

/** Days a range covers ("all": from `firstDay` to `through`, at least 1). */
export function rangeDays(range: LongRangeKey, through: string, firstDay: string | null): number {
  return rangeWindow(range, through, firstDay).days;
}

/** The stored breakdown range for a page range: the nearest stored one at or above it ("all" and anything past the
 *  largest → the largest). `stored` lists the ranges present, e.g. [7, 28, 90, 365]. */
export function breakdownDays(range: LongRangeKey, stored: number[]): number | null {
  const s = [...new Set(stored)].sort((a, b) => a - b);
  if (!s.length) return null;
  if (range === "all") return s.at(-1)!;
  return s.find((d) => d >= Number(range)) ?? s.at(-1)!;
}

/** The previous period's rows aligned by index to the current one: `prev` rows filled so day i of the previous period
 *  sits at index i (missing days as `empty(day)`), `days` long. */
export function alignPrevious<T extends { day: string }>(prev: T[], prevFrom: string | null, days: number, empty: (day: string) => T): T[] {
  if (!prevFrom) return [];
  const by = new Map(prev.map((p) => [p.day, p]));
  return Array.from({ length: days }, (_, i) => {
    const day = addDays(prevFrom, i);
    return by.get(day) ?? empty(day);
  });
}

// ---------------- reach ----------------

/** Impressions and impressions-weighted CTR summed from rows (null without impressions). */
export function reachTotals(rows: { impressions: number | null; ctr: number | null }[]): { impressions: number | null; ctr: number | null } {
  let imp = 0, clicks = 0;
  for (const r of rows) {
    if (!r.impressions) continue;
    imp += r.impressions;
    clicks += r.impressions * (r.ctr ?? 0);
  }
  return imp > 0 ? { impressions: imp, ctr: clicks / imp } : { impressions: null, ctr: null };
}

/** Impressions and CTR per day from per-video daily reach rows (impressions-weighted CTR). */
export function reachByDay(rows: { day: string; impressions: number | null; ctr: number | null }[]): Map<string, { impressions: number; ctr: number }> {
  const acc = new Map<string, { imp: number; clicks: number }>();
  for (const r of rows) {
    if (!r.impressions) continue;
    const a = acc.get(r.day) ?? { imp: 0, clicks: 0 };
    a.imp += r.impressions;
    a.clicks += r.impressions * (r.ctr ?? 0);
    acc.set(r.day, a);
  }
  return new Map([...acc].map(([d, a]) => [d, { impressions: a.imp, ctr: a.imp ? a.clicks / a.imp : 0 }]));
}

/** Views and share of the traffic slices whose key is in `keys` (e.g. the Shorts → long bridge). */
export function trafficShare(slices: { key: string; views: number }[], keys: string[]): { views: number; share: number } {
  const total = slices.reduce((a, s) => a + s.views, 0);
  const views = slices.filter((s) => keys.includes(s.key)).reduce((a, s) => a + s.views, 0);
  return { views, share: total > 0 ? views / total : 0 };
}

export const BRIDGE_KEYS = ["RELATED_VIDEO_SHORTS", "SHORTS_CONTENT_LINKS"];
export const END_SCREEN_KEYS = ["END_SCREEN"];

// ---------------- funnel ----------------

export type FunnelVideo = { views: number; hookHold: number | null; endHold: number | null };

/** From impression to subscriber. views from impressions = impressions × CTR; held 30 s and reached the end sum each
 *  video's hold × its views in the range (null when no video has the hold). */
export function funnel(input: { impressions: number | null; ctr: number | null; views: number; subsGained: number; videos: FunnelVideo[] }) {
  const held = (k: "hookHold" | "endHold") => {
    const vs = input.videos.filter((v) => v[k] !== null);
    return vs.length ? Math.round(vs.reduce((a, v) => a + v.views * Math.min(1, v[k]!), 0)) : null;
  };
  return {
    impressions: input.impressions,
    viewsFromImpressions: input.impressions !== null && input.ctr !== null ? Math.round(input.impressions * input.ctr) : null,
    views: input.views, held30: held("hookHold"), reachedEnd: held("endHold"), subscribed: input.subsGained,
  };
}

/** Each funnel step's rate against the step before (null when either is missing or the one before is 0). */
export function funnelRates(steps: (number | null)[]): (number | null)[] {
  return steps.map((s, i) => {
    if (i === 0) return null;
    const p = steps[i - 1];
    return s !== null && p !== null && p !== undefined && p > 0 ? s / p : null;
  });
}

// ---------------- first-7-day views ----------------

/** Views in the first 7 analytics days from `publishDay`, or null until the 7th day has arrived (workers/lib/agents-sync.ts
 *  firstViews `views7d`). */
export function views7Of(days: { day: string; views: number }[], publishDay: string): number | null {
  const last = addDays(publishDay, 6);
  if (!days.some((d) => d.day === last)) return null;
  return days.filter((d) => d.day >= publishDay && d.day <= last).reduce((a, d) => a + d.views, 0);
}

// ---------------- stop rule (generator/formats.py long_stop) ----------------

export type LongStopConfig = { days?: number; minImpressions?: number; minCtr?: number; first?: number; minViews7d?: number; reachGraceDays?: number; override?: boolean; since?: string };
export const LONG_STOP = { days: 7, minImpressions: 1000, minCtr: 0.03, first: 4, minViews7d: 2000, reachGraceDays: 7 };
export type StopVideo = { videoId: string; title: string; createdAt: string; publishAt: string | null; views: number; views7: number | null };

/** The pause half of `long_stop`: the first `first` long videos made (createdAt) on or after `since`; paused when all
 *  `first` of them have their 7-day views and none reached `minViews7d`, unless `override`. Status for the page:
 *  off (override set), paused, at_risk (two or more judged and every judged one under the line, so the rest decide),
 *  safe (one passed the line, which means the rule can no longer pause, or too few judged to say). */
export function stopRule(cfg: LongStopConfig, videos: StopVideo[]) {
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
  const rule = { days: num(cfg.days, LONG_STOP.days), first: num(cfg.first, LONG_STOP.first), minViews7d: num(cfg.minViews7d, LONG_STOP.minViews7d) };
  const since = typeof cfg.since === "string" ? cfg.since : "";
  const override = cfg.override === true;
  const first = videos.filter((v) => !since || v.createdAt.slice(0, 10) >= since)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, Math.trunc(rule.first));
  const judged = first.filter((v) => v.views7 !== null);
  const under = judged.filter((v) => v.views7! < rule.minViews7d);
  const passed = judged.length - under.length;
  const wouldPause = first.length === Math.trunc(rule.first) && judged.length === first.length && passed === 0;
  const status: "safe" | "at_risk" | "paused" | "off" = override ? "off" : wouldPause ? "paused" : judged.length >= 2 && passed === 0 ? "at_risk" : "safe";
  const line = rule.minViews7d.toLocaleString("en-US");
  const note = status === "off"
    ? `The owner turned the rule off (override). Long videos keep going whatever their 7-day views.`
    : status === "paused"
      ? `None of the first ${rule.first} long videos reached ${line} views in 7 days: long videos are paused until the owner sets override in research/formats.json.`
      : status === "at_risk"
        ? `${under.length} of the first ${rule.first} long videos ${under.length === 1 ? "is" : "are"} judged and all under ${line} views at 7 days; ${Math.max(0, rule.first - judged.length)} more decide. If none reaches the line, long videos pause.`
        : passed > 0
          ? `${passed === 1 ? "One" : passed} of the first ${rule.first} long videos passed ${line} views in 7 days, so the rule will not pause long videos.`
          : `${judged.length} of the first ${rule.first} long videos judged so far; the rule pauses long videos only if none of the ${rule.first} reaches ${line} views in 7 days.`;
  return {
    status, override, since, first: Math.trunc(rule.first), days: rule.days, minViews7d: rule.minViews7d,
    videos: first.map((v) => ({ videoId: v.videoId, title: v.title, publishAt: v.publishAt ?? "", views: v.views, views7: v.views7, judged: v.views7 !== null })),
    note,
  };
}

// ---------------- long rotation (generator/formats.py long_due) ----------------

/** The next long format due: formats told in the last len(rotation) - 1 long videos are not due; of the due ones, the
 *  one told longest ago (never told first, in rotation order). `told`: each long video's story, oldest first. */
export function nextLongFormat(rotation: string[], told: (string | null)[]): string | null {
  if (!rotation.length) return null;
  const recent = rotation.length > 1 ? told.slice(-(rotation.length - 1)) : [];
  const rows = rotation.map((id, i) => {
    let last = -1;
    told.forEach((s, n) => { if (s === id) last = n; });
    return { id, i, due: !recent.includes(id), lastTold: last >= 0 ? told.length - last : null };
  });
  rows.sort((a, b) => Number(!a.due) - Number(!b.due) || -(a.lastTold ?? 10_000) + (b.lastTold ?? 10_000) || a.i - b.i);
  return rows[0]!.id;
}

// ---------------- chapters ----------------

/** The share of viewers still watching at each chapter's start and end (the next chapter's start, or the curve's
 *  last point for the last chapter), read off the retention curve. Null without a curve or a length. */
export function chapterShares(chapters: { title: string; startSec: number }[], curve: Curve, durationSec: number) {
  const sorted = [...chapters].filter((c) => Number.isFinite(c.startSec)).sort((a, b) => a.startSec - b.startSec);
  const ok = curve.length > 0 && durationSec > 0;
  const last = ok ? [...curve].sort((a, b) => a[0] - b[0]).at(-1)![1] : null;
  const share = (sec: number) => (ok ? Math.round(at(curve, Math.min(1, Math.max(0, sec / durationSec))) * 1000) / 1000 : null);
  return sorted.map((c, i) => ({
    title: c.title, startSec: c.startSec,
    startShare: share(c.startSec),
    endShare: i + 1 < sorted.length ? share(sorted[i + 1]!.startSec) : last,
  }));
}

// ---------------- YouTube Partner Program ----------------

export const YPP_HOURS = 4000;
export const YPP_SUBS = 1000;

/** Watch hours that count toward the program: long videos' hours plus Shorts hours not watched in the Shorts feed.
 *  `shortsOffFeedShare`: the share of Shorts watch minutes from sources other than the Shorts feed (0 when unknown). */
export function yppHours(longMinutes: number, shortMinutes: number, shortsOffFeedShare: number): { longHours: number; otherHours: number; watchHours: number } {
  const longHours = longMinutes / 60;
  const otherHours = (shortMinutes * Math.min(1, Math.max(0, shortsOffFeedShare))) / 60;
  return { longHours, otherHours, watchHours: longHours + otherHours };
}

/** Share of watch minutes outside the given keys (e.g. Shorts traffic not from SHORTS). 0 without data. */
export function shareOutside(slices: { key: string; watchMinutes: number }[], keys: string[]): number {
  const total = slices.reduce((a, s) => a + s.watchMinutes, 0);
  return total > 0 ? slices.filter((s) => !keys.includes(s.key)).reduce((a, s) => a + s.watchMinutes, 0) / total : 0;
}

/** The ISO day a value crosses `goal` at `perDay` from `today`: null when already there or the pace is 0 or negative. */
export function etaDay(value: number, goal: number, perDay: number, today: string): string | null {
  if (value >= goal || !(perDay > 0)) return null;
  return addDays(today, Math.ceil((goal - value) / perDay));
}

/** Monetization progress and pace. `hours28` / `subs28`: what the last 28 days added (pace = /28). */
export function ypp(input: { longMinutes365: number; shortMinutes365: number; shortsOffFeedShare: number; subscribers: number | null; hours28: number; subs28: number | null; today: string }) {
  const h = yppHours(input.longMinutes365, input.shortMinutes365, input.shortsOffFeedShare);
  const hoursPerDay = input.hours28 / 28;
  const subsPerDay = input.subs28 === null ? null : input.subs28 / 28;
  return {
    ...h, goalHours: YPP_HOURS, subscribers: input.subscribers, goalSubs: YPP_SUBS, hoursPerDay, subsPerDay,
    etaHours: etaDay(h.watchHours, YPP_HOURS, hoursPerDay, input.today),
    etaSubs: input.subscribers === null || subsPerDay === null ? null : etaDay(input.subscribers, YPP_SUBS, subsPerDay, input.today),
  };
}

// ---------------- launch curves ----------------

/** Cumulative views at each hour since publish (index 0 = publish hour, 0 views), up to min(age, maxHours) hours, from
 *  hourly public-counter snapshots. Hours between snapshots are interpolated; hours after the last one are left off. */
export function launchFromSnapshots(snaps: Snap[], publishAt: Date, now: Date, maxHours = 72): number[] {
  const pub = publishAt.getTime();
  const pts = [{ t: pub, v: 0 }, ...snaps.filter((s) => s.hour.getTime() > pub).map((s) => ({ t: s.hour.getTime(), v: s.views }))]
    .sort((a, b) => a.t - b.t);
  if (pts.length < 2) return [];
  const lastH = Math.min(maxHours, Math.floor((Math.min(now.getTime(), pts.at(-1)!.t) - pub) / HOUR_MS));
  const out: number[] = [];
  let peak = 0;
  for (let h = 0; h <= lastH; h++) {
    const t = pub + h * HOUR_MS;
    let v = pts.at(-1)!.v;
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i]!.t) {
        const a = pts[i - 1]!, b = pts[i]!;
        v = a.v + (b.v - a.v) * ((t - a.t) / (b.t - a.t || 1));
        break;
      }
    }
    peak = Math.max(peak, Math.round(v));   // a counter that dips back never makes the cumulative line fall
    out.push(peak);
  }
  return out;
}

/** The median launch curve, hour by hour, over the curves that reach each hour (0..maxHours). */
export function medianLaunch(curves: number[][], maxHours = 72): number[] {
  const use = curves.filter((c) => c.length > 1);
  const out: number[] = [];
  for (let h = 0; h <= maxHours; h++) {
    const m = median(use.filter((c) => c.length > h).map((c) => c[h]!));
    if (m === null) break;
    out.push(Math.round(m));
  }
  return out;
}

/** A stored launch array (Upload.launch) when it is a list of numbers, else null. */
export function launchArray(v: unknown): number[] | null {
  return Array.isArray(v) && v.length && v.every((x) => typeof x === "number" && Number.isFinite(x)) ? (v as number[]) : null;
}

// ---------------- pipeline slots ----------------

/** The long upload slots in the next `days` days after `now`: each upload weekday (IST, 0 = Sunday, as settings'
 *  longUploadDays) at each IST time ("19:07", settings' longUploadTimes), oldest first. */
export function longSlots(now: Date, uploadDays: number[], times: string[], days = 14): Date[] {
  const IST_MS = 330 * 60_000;
  const today = new Date(now.getTime() + IST_MS).toISOString().slice(0, 10);
  const out: Date[] = [];
  for (let i = 0; i <= days; i++) {
    const day = addDays(today, i);
    if (!uploadDays.includes(new Date(`${day}T00:00:00Z`).getUTCDay())) continue;
    for (const t of new Set(times)) {
      const m = /^(\d{1,2}):(\d{2})$/.exec(t);
      if (!m) continue;
      const at = new Date(Date.parse(`${day}T00:00:00Z`) + (Number(m[1]) * 60 + Number(m[2])) * 60_000 - IST_MS);
      if (at.getTime() > now.getTime() && at.getTime() <= now.getTime() + days * DAY_MS) out.push(at);
    }
  }
  return out.sort((a, b) => a.getTime() - b.getTime());
}

export const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Each slot with the video that fills it: a scheduled upload within 3 hours of the slot (the nearest slot takes it),
 *  then the ready (queued) videos in queue order into the slots still open. */
export function fillSlots(slots: Date[], scheduled: { videoId: string; title: string; at: Date }[], ready: { videoId: string; title: string }[]) {
  const out = slots.map((at) => ({ at: at.toISOString(), videoId: null as string | null, title: null as string | null, state: "open" as "scheduled" | "ready" | "open" }));
  for (const s of scheduled) {
    let best = -1;
    slots.forEach((at, i) => {
      const d = Math.abs(at.getTime() - s.at.getTime());
      if (d <= 3 * HOUR_MS && out[i]!.state === "open" && (best < 0 || d < Math.abs(slots[best]!.getTime() - s.at.getTime()))) best = i;
    });
    if (best >= 0) out[best] = { at: out[best]!.at, videoId: s.videoId, title: s.title, state: "scheduled" };
  }
  const queue = [...ready];
  for (const o of out) {
    if (o.state !== "open") continue;
    const v = queue.shift();
    if (!v) break;
    Object.assign(o, { videoId: v.videoId, title: v.title, state: "ready" });
  }
  return out;
}
