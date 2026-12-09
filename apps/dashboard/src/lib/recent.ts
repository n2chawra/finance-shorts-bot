/**
 * "Latest updates only" (owner, 2026-11-12): Notifications, Agents and Feedback show what happened
 * in the last RECENT_DAYS days. A timestamp counts when it is within 48 hours; a plain IST day
 * ("2026-11-12") counts when it is today or yesterday.
 */
import { istDay } from "./format";

export const RECENT_DAYS = 2;
const DAY_MS = 86_400_000;

export function isRecent(when: string | null | undefined, now = Date.now()): boolean {
  if (!when) return false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(when)) return when >= istDay(now - (RECENT_DAYS - 1) * DAY_MS);
  const t = Date.parse(when);
  return Number.isFinite(t) && now - t <= RECENT_DAYS * DAY_MS;
}

/** Picks and stales are the owner's taste, not tasks: no agent answers or closes them (agents/policy.md),
 * so their status stays "open" for good. They are never an open note. */
export function isTaste(f: { kind?: string }): boolean {
  return f.kind === "choice" || f.kind === "stale";
}

/** The Feedback page's list: every open note, however old (an unanswered note must never vanish, and
 * Reopen clears addressedAt), plus answered notes, picks and stales from the last RECENT_DAYS days. */
export function feedbackToShow<T extends { kind?: string; status: string; createdAt: string; addressedAt?: string | null }>(list: T[], now = Date.now()): T[] {
  return list.filter((f) => isTaste(f) ? isRecent(f.createdAt, now) : f.status !== "addressed" || isRecent(f.addressedAt ?? f.createdAt, now));
}
