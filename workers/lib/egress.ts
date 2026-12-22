/**
 * The daily egress guard (owner, 2026-12-22: no day over 80 MB). Every worker and the dashboard count their own database
 * egress (apps/dashboard/src/lib/egress.ts); here are the limits: the watchdog tells the owner which job grew long
 * before the limit, and past the brake Ingest's full export waits until the next day, so uploads and posts always have
 * room. Not counted yet: the dashboard, Stats deep and Data audit, together about 30 MB a day; the limits leave room for them.
 */
import type { PrismaClient } from "@prisma/client";

import { EGRESS_KEY, utcDay } from "../../apps/dashboard/src/lib/egress.ts";
import type { Notice } from "./notify.ts";

export const LIMIT_MB = 80, BRAKE_MB = 50;
/** The counted jobs take 30-40 MB on a normal day (2026-12-22): past this something changed. */
export const WARN_MB = 45;
const MB = 1024 * 1024;

export type EgressDays = Record<string, Record<string, [bytes: number, runs: number]>>;

/** Today's egress so far, in MB (all jobs and the dashboard); one number, so asking is nearly free. */
export async function egressToday(prisma: PrismaClient, now = new Date()): Promise<number> {
  const rows = await prisma.$queryRaw<{ b: number }[]>`
    SELECT coalesce(sum((e.value->>0)::float8), 0) AS b FROM "RepoDoc" d, jsonb_each(coalesce(d."value"->${utcDay(now)}::text, '{}')) e WHERE d."key" = ${EGRESS_KEY}`;
  return Number(rows[0]?.b ?? 0) / MB;
}

/** Whether heavy work that can wait should be left for tomorrow; says so in the job's log. */
export async function egressBrake(prisma: PrismaClient, what: string, now = new Date()): Promise<boolean> {
  const mb = await egressToday(prisma, now);
  if (mb < BRAKE_MB) return false;
  console.log(`::warning::${what} skipped: the database already sent ${mb.toFixed(0)} MB today (brake at ${BRAKE_MB} MB, limit ${LIMIT_MB} MB).`);
  return true;
}

/** The owner's notice for today or yesterday, whichever is worse; null when both are normal. */
export function egressNotice(days: EgressDays, now = new Date()): Notice | null {
  const total = (d: string) => Object.values(days[d] ?? {}).reduce((s, [b]) => s + b, 0) / MB;
  const [today, yesterday] = [utcDay(now), utcDay(new Date(now.getTime() - 86_400_000))];
  const day = total(today) >= total(yesterday) ? today : yesterday, mb = total(day);
  if (mb < WARN_MB) return null;
  const top = Object.entries(days[day] ?? {}).sort((a, b) => b[1][0] - a[1][0]).slice(0, 4)
    .map(([job, [b, runs]]) => `${job} ${(b / MB).toFixed(1)} MB in ${runs} run${runs === 1 ? "" : "s"}`);
  return {
    key: "egress", source: "watchdog", channelId: null, severity: mb >= BRAKE_MB ? "critical" : "warning",
    title: `Database egress is high: ${mb.toFixed(0)} MB ${day === today ? "today" : "yesterday"} (limit ${LIMIT_MB} MB)`,
    detail: `Most of it: ${top.join(", ")}. These jobs normally take 30-40 MB a day; the dashboard, Stats deep and Data audit (about 30 MB) aren't counted.${mb >= BRAKE_MB ? " Ingest's full export is paused until the next day (UTC); uploads go on." : ""}`,
    fix: "Paste this into a Claude Code session in this project: the job at the top of the list reads more than it did. Supabase's free plan stops answering when a month passes 5 GB.",
  };
}

/** The watchdog's check. */
export async function egressCheck(prisma: PrismaClient, now = new Date()): Promise<{ key: string; raise: Notice | null }> {
  const row = await prisma.repoDoc.findUnique({ where: { key: EGRESS_KEY }, select: { value: true } });
  return { key: "egress", raise: egressNotice((row?.value ?? {}) as EgressDays, now) };
}
