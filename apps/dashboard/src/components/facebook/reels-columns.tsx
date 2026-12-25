import { Sparkline } from "@/components/charts";
import { Badge, type Tone } from "@/components/ui";
import type { FbReel } from "@/lib/facebook";
import { fmtCompact, fmtDateTime, fmtNum, fmtRelative } from "@/lib/format";

/** What the Reels table shows and sorts by. Pure helpers and cells; the table itself is in reels.tsx. */

export const pct = (v: number) => `${Math.round(v * 100)}%`;
const pct1 = (v: number) => `${(v * 100).toFixed(1)}%`;

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Share still watching at `sec`, read between the curve's two nearest points (they are evenly spaced over the video). */
export function heldAt(r: FbReel, sec: number): number | null {
  const p = r.retention;
  if (!p || p.length < 2 || r.durationSec < sec) return null;
  const at = (sec / r.durationSec) * (p.length - 1), i = Math.min(Math.floor(at), p.length - 2);
  return p[i]! + (p[i + 1]! - p[i]!) * (at - i);
}
const heldToEnd = (r: FbReel) => (r.retention && r.retention.length > 1 ? r.retention.at(-1)! : null);
const engagementOf = (r: FbReel) => (r.likes === null && r.comments === null && r.shares === null ? null : r.engagement);

const STATE: Record<FbReel["state"], { tone: Tone; label: string; rank: number | null }> = {
  breakout: { tone: "good", label: "Broke out", rank: 3 },
  new: { tone: "info", label: "New", rank: 2 },
  stalled: { tone: "neutral", label: "Stalled", rank: 1 },
  unknown: { tone: "neutral", label: "No numbers yet", rank: null },
};

export type Col = {
  key: string; label: string; hint?: string;
  /** px, for the table's minimum width */
  w: number;
  /** what the column sorts by; null goes last in both directions */
  get: (r: FbReel) => number | null;
  fmt?: (v: number) => string;
  /** a rate where higher is better: coloured against the median */
  tint?: boolean;
  /** adding it up over Reels means something */
  sum?: boolean;
  strong?: boolean; left?: boolean;
  /** draws the cell itself instead of `fmt` */
  cell?: (r: FbReel) => React.ReactNode;
  /** drawn before the value */
  before?: (r: FbReel) => React.ReactNode;
};

export const COLS: Col[] = [
  { key: "posted", label: "Posted", w: 96, left: true, get: (r) => (r.postedAt ? Date.parse(r.postedAt) : null),
    cell: (r) => <span className="whitespace-nowrap text-ink2" title={r.postedAt ? `${fmtDateTime(r.postedAt)} IST` : undefined}>{r.postedAt ? fmtRelative(r.postedAt) : "—"}</span> },
  { key: "plays24", label: "Plays 24 h", hint: "Plays 24 hours after posting", w: 96, get: (r) => r.plays24, fmt: fmtCompact },
  { key: "plays48", label: "Plays 48 h", hint: "Plays 48 hours after posting", w: 96, get: (r) => r.plays48, fmt: fmtCompact },
  { key: "plays", label: "Plays now", w: 96, get: (r) => r.plays, fmt: fmtCompact, sum: true, strong: true },
  { key: "result", label: "Result", w: 124, left: true, get: (r) => STATE[r.state].rank,
    cell: (r) => <Badge tone={STATE[r.state].tone} dot>{r.state === "unknown" && r.plays !== null ? "No posting time" : STATE[r.state].label}</Badge> },
  { key: "watch", label: "Avg watch", hint: "Average seconds watched per play", w: 94, get: (r) => r.avgWatchSec, fmt: (v) => `${v.toFixed(1)}s` },
  { key: "watchShare", label: "% watched", hint: "Average watch time as a share of the video's length", w: 98, get: (r) => r.watchShare, fmt: pct, tint: true },
  { key: "at3", label: "At 3 s", hint: "Share still watching 3 seconds in", w: 78, get: (r) => heldAt(r, 3), fmt: pct, tint: true },
  { key: "atEnd", label: "At the end", hint: "Share still watching at the last moment; the line is the whole retention curve", w: 156, get: heldToEnd, fmt: pct, tint: true,
    before: (r) => (r.retention && r.retention.length > 1 ? <span className="block w-16"><Sparkline values={r.retention} height={24} /></span> : null) },
  { key: "likes", label: "Likes", w: 72, get: (r) => r.likes, fmt: fmtCompact, sum: true },
  { key: "comments", label: "Comments", w: 98, get: (r) => r.comments, fmt: fmtCompact, sum: true },
  { key: "shares", label: "Shares", w: 78, get: (r) => r.shares, fmt: fmtCompact, sum: true },
  { key: "shares1k", label: "Shares / 1K", hint: "Shares per 1,000 plays", w: 104, get: (r) => (r.shares !== null && r.plays ? (r.shares / r.plays) * 1000 : null), fmt: (v) => v.toFixed(1), tint: true },
  { key: "follows", label: "Follows", hint: "People who followed the Page from this Reel", w: 80, get: (r) => r.follows, fmt: fmtCompact, sum: true },
  { key: "reach", label: "Reached", hint: "People who saw it. Not added up: the same person can be reached by several Reels", w: 86, get: (r) => r.reach, fmt: fmtCompact },
  { key: "followers", label: "From followers", hint: "Share of its views by people who already follow the Page; the rest found it on their own", w: 124,
    get: (r) => (r.followerViews !== null && r.otherViews !== null && r.followerViews + r.otherViews > 0 ? r.followerViews / (r.followerViews + r.otherViews) : null), fmt: pct1 },
  { key: "engagement", label: "Engagement", hint: "Likes, comments and shares ÷ plays", w: 106, get: engagementOf, fmt: pct1, tint: true },
];

/** Within this share of the median a value counts as near it. */
const NEAR = 0.1;

/** One value of a row: tinted when the column is a rate and the value is over 10% from the median. */
export function Value({ col, r, mid }: { col: Col; r: FbReel; mid: number | null }) {
  if (col.cell) return col.cell(r);
  const v = col.get(r);
  if (v === null || !col.fmt) return <span className="text-muted">—</span>;
  const text = col.fmt(v);
  if (!col.tint) return <span title={v >= 1000 ? fmtNum(v) : undefined} className={`tabular-nums ${col.strong ? "font-semibold" : ""}`}>{text}</span>;
  const side = !mid ? 0 : v > mid * (1 + NEAR) ? 1 : v < mid * (1 - NEAR) ? -1 : 0;
  const pill = (
    <span title={mid === null ? undefined : `Median ${col.fmt(mid)}`}
      className={`inline-flex min-w-12 items-center justify-end rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums ${side > 0 ? "bg-tint-green text-ink" : side < 0 ? "bg-tint-red text-ink" : "text-ink2"}`}>
      {text}{side !== 0 && <span className="sr-only">, {side > 0 ? "above" : "below"} the median</span>}
    </span>
  );
  return col.before ? <span className="flex items-center justify-end gap-2">{col.before(r)}{pill}</span> : pill;
}
