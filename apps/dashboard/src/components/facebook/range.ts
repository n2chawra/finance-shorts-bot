import type { FbPageDay, FbPulse } from "../../lib/facebook";

/*
 * The chosen number of days of the Page's own numbers, against the same number before them. A sum is compared only when
 * every one of the days before is there, so a young Page never shows a rise that is only missing days.
 */

export const RANGES = ["7", "28", "90"] as const;
export type RangeDays = (typeof RANGES)[number];

const DAY_MS = 86_400_000;
const shift = (day: string, k: number) => new Date(Date.parse(`${day}T00:00:00Z`) + k * DAY_MS).toISOString().slice(0, 10);

type Get<D = FbPageDay> = (d: D) => number | null;
export type Metric = { now: number | null; /** undefined: nothing to compare with */ prev: number | undefined };
export type Window<D = FbPageDay> = { days: number; from: string; to: string; now: D[]; prev: D[] };

/** `days` days up to the newest one Facebook has given; null without any. */
export function windowOf<D extends { day: string }>(history: D[], days: number): Window<D> | null {
  const to = history.at(-1)?.day;
  if (!to) return null;
  const from = shift(to, 1 - days), before = shift(from, -days);
  return { days, from, to, now: history.filter((d) => d.day >= from), prev: history.filter((d) => d.day >= before && d.day < from) };
}

const known = <D,>(rows: D[], get: Get<D>) => rows.flatMap((d) => { const v = get(d); return v === null ? [] : [v]; });
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Every day of both stretches has the number. */
const whole = <D,>(w: Window<D>, get: Get<D>) => known(w.now, get).length === w.days && known(w.prev, get).length === w.days;

export function totalOf<D>(w: Window<D>, get: Get<D>): Metric {
  const now = known(w.now, get);
  return { now: now.length ? add(now) : null, prev: whole(w, get) ? add(known(w.prev, get)) : undefined };
}

/** Of all views, the share by people who follow the Page, 0-100. Only days with both numbers count. */
export function followerShare(w: Window): Metric {
  const both: Get = (d) => (d.views === null ? null : d.followerViews);
  const share = (rows: FbPageDay[]) => {
    const r = rows.filter((d) => both(d) !== null), all = add(r.map((d) => d.views!));
    return all > 0 ? (add(r.map((d) => d.followerViews!)) / all) * 100 : null;
  };
  return { now: share(w.now), prev: whole(w, both) ? share(w.prev) ?? undefined : undefined };
}

export const netFollows = (d: Pick<FbPageDay, "follows" | "unfollows">): number | null => (d.follows === null ? null : d.follows - (d.unfollows ?? 0));

const pacific = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
/** The day in Facebook's own calendar (US Pacific) that a moment falls on. */
export const pacificDay = (iso: string) => pacific.format(new Date(iso));
/** The day is still running in that calendar, so its numbers are still growing. */
export const isOpen = (day: string) => day >= pacific.format(new Date());

/** A month is 30 days in every estimate (owner, 2027-01-02). */
export const MONTH_DAYS = 30;
/** Days whose average stands in until the month has a whole day of its own. */
const PACE_DAYS = 7;

/** `perDay`: over whole days only. `days`: the whole days behind it. */
export type MonthViews = { month: string; total: number; perDay: number | null; days: number };
export type ThisMonth = MonthViews & { /** perDay over 30 days */ estimate: number | null; /** perDay is the pace of the days before this month */ borrowed: boolean };

/**
 * Views per calendar month (Facebook's US days) and the running month with its estimate. The unfinished day counts in the
 * month's total but never in its average. A first month with under 3 days of numbers is left out of `past`.
 */
export function monthlyViews({ days, months }: Pick<FbPulse, "days" | "months">, now = new Date()): { past: MonthViews[]; current: ThisMonth } {
  const today = pacific.format(now), month = today.slice(0, 7);
  const past = months.filter((m, i) => m.month < month && (i > 0 || m.days >= 3)).map((m) => ({ month: m.month, total: m.views, perDay: m.views / m.days, days: m.days }));
  const closed = days.filter((d) => d.day < today), mine = known(closed.filter((d) => d.day.startsWith(month)), (d) => d.views);
  const pace = mine.length ? mine : known(closed, (d) => d.views).slice(-PACE_DAYS);
  const perDay = pace.length ? add(pace) / pace.length : null;
  return { past, current: { month, total: months.find((m) => m.month === month)?.views ?? 0, perDay, days: pace.length,
    estimate: perDay === null ? null : perDay * MONTH_DAYS, borrowed: !mine.length && pace.length > 0 } };
}
