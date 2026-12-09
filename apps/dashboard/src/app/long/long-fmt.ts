/** Small formatters the Long videos page shares (Overview and Videos tabs). */
import { sentence } from "@/lib/labels";

/** "5:42" or "1:02:05" from seconds. */
export function clock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
}

/** A 0..1 ratio as a percentage; "—" for null. */
export const pct = (x: number | null | undefined, digits = 0) => (x === null || x === undefined ? "—" : `${(x * 100).toFixed(digits)}%`);

/** Hours with one decimal under 100. */
export const hours = (x: number) => `${x.toFixed(x < 100 ? 1 : 0)} h`;

/** "+12" / "−3" with a real minus sign. */
export const signed = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(Math.round(x)).toLocaleString("en-IN")}`;

/** The long format as people say it: "long_world_rule" → "World rule". */
export const storyLabel = (story: string | null | undefined) => (story ? sentence(story.replace(/^long_/, "")) : "No format");

/** The median of the numbers given, null when there are none. */
export function medianOf(xs: (number | null | undefined)[]): number | null {
  const v = xs.filter((x): x is number => x !== null && x !== undefined && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const n = v.length;
  return n % 2 ? v[(n - 1) / 2]! : (v[n / 2 - 1]! + v[n / 2]!) / 2;
}

const DAY_YEAR = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
/** "26 Feb 2027" from a YYYY-MM-DD day (or an ISO time, read as its UTC day). */
export const dayYear = (day: string) => DAY_YEAR.format(new Date(/^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}T00:00:00Z` : day));
