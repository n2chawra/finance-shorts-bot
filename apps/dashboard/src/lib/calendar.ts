/**
 * The Calendar page's data (owner, 2026-12-25: Facebook only): what the channel's Facebook Page posted in one IST month, and
 * the slots still ahead. Pure and client-safe: calendar.db.ts and calendar.sample.ts feed it, app/api/calendar serves it.
 */
import { z } from "zod";

import { istDayOf, SocialSlotsSchema } from "./facebook";

const n = z.number().nullable();
const HOUR_MS = 3_600_000, DAY_MS = 24 * HOUR_MS;

export const WHATS = ["reel", "long", "post", "story"] as const;
export type What = (typeof WHATS)[number];

/** One thing on the Page. Numbers are the newest reading's, null while Facebook has given none. */
export const CalendarItemSchema = z.object({
  id: z.string(), what: z.enum(WHATS), title: z.string(),
  /** when it was posted; an image post or Story that isn't out has its slot's time */
  at: z.string(),
  /** pending: being posted, or Facebook may have it */
  state: z.enum(["posted", "failed", "pending"]),
  url: z.string().nullable(),
  /** plays of a Reel or long video; null for image posts and Stories, which have `reach` */
  plays: n, reach: n, likes: n, comments: n, shares: n,
});
export type CalendarItem = z.infer<typeof CalendarItemSchema>;

export const CalendarSchema = z.object({
  month: z.string(),
  hasPage: z.boolean(),
  items: z.array(CalendarItemSchema),
  /** the Page's followers at the end of the month (or now) less those before it; `since`: the first reading's day when the
   * Page wasn't read before the month */
  followers: z.object({ gained: n, since: z.string().nullable() }),
  /** IST times a Reel goes out */
  times: z.array(z.string()),
  /** the day's image post and Story; null while off */
  postTime: z.string().nullable(), storyTime: z.string().nullable(),
  /** only Facebook: Reels go out in queue order, up to 13 h late (workers/facebook.ts) */
  facebookOnly: z.boolean(),
  paused: z.boolean(),
  /** Shorts that could go out now */
  ready: z.number(),
  /** those Shorts in posting order: the queue's when `facebookOnly`, elsewhere newest first (one made before the slot goes ahead of them) */
  queue: z.array(z.object({ id: z.string(), title: z.string(), createdAt: z.string() })),
  /** image posts and Stories already made for the running social day and the next (lib/social-plan.ts); `slot` as in `taken` */
  plan: z.array(z.object({ id: z.string(), what: z.enum(["post", "story"]), slot: z.string(), title: z.string(), caption: z.string() })),
  planFailed: z.boolean(),
  /** slots of the last and next days that already have their post, "YYYY-MM-DD HH:MM" IST */
  taken: z.array(z.string()),
});
export type Calendar = z.infer<typeof CalendarSchema>;

export const isMonth = (m: string | null): m is string => m !== null && /^20\d\d-(0[1-9]|1[0-2])$/.test(m);
/** The first instants of an IST month and of the next one. */
export function monthSpan(month: string): { from: Date; to: Date } {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  return { from: new Date(`${month}-01T00:00:00+05:30`), to: new Date(`${next}-01T00:00:00+05:30`) };
}

/** The times of the day's one image post and one Story, the fact (owner, 2026-12-24; generator/social.py `state`). */
export function socialTimesOf(slots: unknown, on: { posts: boolean; stories: boolean }): Pick<Calendar, "postTime" | "storyTime"> {
  const s = SocialSlotsSchema.safeParse(slots).data;
  return { postTime: s?.posts.enabled && on.posts ? s.posts.times[0] ?? null : null, storyTime: s?.stories.enabled && on.stories ? s.stories.fact : null };
}

/** Days ahead whose slots are drawn. */
export const AHEAD_DAYS = 14;
/** `gap`: no Short is ready for it yet. `due`: its time has passed and the next hourly run fills it. */
export type Slot = { at: number; what: "reel" | "post" | "story"; gap: boolean; due: boolean; post: { id: string; title: string; caption?: string } | null };

/** A Short older than this no longer goes to a Page that isn't Facebook-only (workers/facebook.ts RECENT_DAYS). */
const RECENT_MS = 2 * DAY_MS;

/** The Page's open slots from now on, soonest first, each with the Short, image post or Story that would fill it as things stand. */
export function openSlots(d: Calendar, now: number): Slot[] {
  const late = (d.facebookOnly ? 13 : 3) * HOUR_MS, taken = new Set(d.taken), out: Slot[] = [];
  const add = (what: Slot["what"], times: string[], back: number) => {
    for (let t = now - DAY_MS; t <= now + AHEAD_DAYS * DAY_MS; t += DAY_MS) for (const hm of new Set(times)) {
      const day = istDayOf(t), at = Date.parse(`${day}T${hm}:00+05:30`);
      if (taken.has(`${day} ${hm}`)) continue;
      const made = what === "reel" ? undefined : d.plan.find((p) => p.what === what && p.slot === `${day} ${hm}`);
      // an image post's slot that passed with nothing made may have had no strong idea, so it isn't called due
      if (at > now - (what === "reel" || made ? back : 0)) out.push({ at, what, gap: false, due: at <= now, post: made ? { id: made.id, title: made.title, caption: made.caption } : null });
    }
  };
  // a paused Facebook-only channel still gets its image posts
  if (!(d.facebookOnly && d.paused)) add("reel", d.times, late);
  add("post", d.postTime ? [d.postTime] : [], 3 * HOUR_MS);
  add("story", d.storyTime ? [d.storyTime] : [], 3 * HOUR_MS);
  out.sort((a, b) => a.at - b.at);
  const reels = out.filter((s) => s.what === "reel");
  const waiting = [...d.queue];
  for (const s of reels) {
    const i = waiting.findIndex((v) => d.facebookOnly || Date.parse(v.createdAt) >= Math.max(s.at, now) - RECENT_MS);
    if (i >= 0) { const [v] = waiting.splice(i, 1); s.post = { id: v!.id, title: v!.title }; }
  }
  // only the first empty slot is flagged: the ones after it are filled by Shorts still to be made
  const first = reels[d.facebookOnly ? d.ready : 0];
  if (first && (d.facebookOnly || !d.ready)) first.gap = true;
  return out;
}
