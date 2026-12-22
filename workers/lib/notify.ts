import { Prisma, type PrismaClient } from "@prisma/client";

/**
 * Owner notifications: things that need a human (a key, a token, a setting, a broken job). Shown on
 * the dashboard's Notifications page. One row per `key`: raising it again updates the row (and
 * reopens it if it was resolved), `resolve` closes it when the condition clears.
 */
export type Notice = {
  key: string;
  source: string;
  severity: "info" | "warning" | "critical";
  title: string;
  detail: string;
  /** What the owner should do, step by step. */
  fix: string;
  /** A setting change the owner can approve with one click (the monthly review's proposals). */
  proposal?: { setting: string; value?: unknown; current?: unknown };
  /** The channel it is about; null for the whole platform; left out: the column default (the layout's default channel). */
  channelId?: string | null;
};

/** How long a notification the owner marked resolved stays closed while its check still fails. */
export const DISMISS_MS = 7 * 86_400_000;

/** Database timestamps are UTC without a zone. */
const utc = (d: Date) => Prisma.sql`${d.toISOString()}::timestamp`;

/**
 * Raise notices: a new key adds a row; a known one takes the new text, and opens again when it was closed. One the owner
 * approved or declined is never touched, and one he resolved less than DISMISS_MS ago stays closed. One statement for all
 * of them with nothing read back: every job raises the same few on every run (egress, 2026-12-22). `key` is the key as
 * stored: a channel's client (lib/scoped.ts) adds nothing to it here.
 */
export async function notifyAll(prisma: PrismaClient, notices: Notice[], now = new Date()): Promise<void> {
  const rows = [...new Map(notices.map((n) => [n.key, n])).values()];   // the same key twice: the last one counts
  for (const given of [true, false]) {   // a notice without a channel gets the column's default, and leaves a known row's channel
    const some = rows.filter((n) => (n.channelId !== undefined) === given);
    if (!some.length) continue;
    const [column, value, set] = given ? [Prisma.sql`, "channelId"`, Prisma.sql`, r."channelId"`, Prisma.sql`, "channelId" = excluded."channelId"`] : [Prisma.empty, Prisma.empty, Prisma.empty];
    await prisma.$executeRaw`
      INSERT INTO "Notification" AS n (id, "dedupeKey", source, severity, title, detail, fix, proposal, "createdAt", "updatedAt"${column})
      SELECT 'c' || left(replace(gen_random_uuid()::text, '-', ''), 24), r.key, r.source, r.severity::"Severity", r.title, r.detail, r.fix, r.proposal, ${utc(now)}, ${utc(now)}${value}
      FROM jsonb_to_recordset(${JSON.stringify(some)}::jsonb) AS r(key text, source text, severity text, title text, detail text, fix text, proposal jsonb, "channelId" text)
      ON CONFLICT ("dedupeKey") DO UPDATE SET source = excluded.source, severity = excluded.severity, title = excluded.title, detail = excluded.detail, fix = excluded.fix,
        proposal = coalesce(excluded.proposal, n.proposal), "updatedAt" = excluded."updatedAt"${set},
        "resolvedAt" = CASE WHEN n."dismissedAt" > ${utc(new Date(now.getTime() - DISMISS_MS))} THEN n."resolvedAt" END,
        "seenAt" = CASE WHEN n."resolvedAt" IS NULL OR n."dismissedAt" > ${utc(new Date(now.getTime() - DISMISS_MS))} THEN n."seenAt" END
      WHERE n."decidedAt" IS NULL`;
  }
}

export const notify = (prisma: PrismaClient, n: Notice): Promise<void> => notifyAll(prisma, [n]);

/** Close the open notices `which` picks, and forget an owner's dismissal so a later recurrence shows at once. */
const close = (prisma: PrismaClient, which: Prisma.Sql) => prisma.$executeRaw`
  UPDATE "Notification" n SET "resolvedAt" = coalesce(n."resolvedAt", ${utc(new Date())}), "dismissedAt" = NULL, "updatedAt" = ${utc(new Date())}
  WHERE (n."resolvedAt" IS NULL OR n."dismissedAt" IS NOT NULL) AND ${which}`;

/** The condition cleared: close it. */
export async function resolve(prisma: PrismaClient, key: string): Promise<void> {
  await close(prisma, Prisma.sql`n."dedupeKey" = ${key}`);
}

/** Resolve every open notification whose key starts with `prefix` (or one of them) and isn't in `keep`: keys as stored. */
export async function resolveOthers(prisma: PrismaClient, prefix: string | string[], keep: Set<string>): Promise<void> {
  await close(prisma, Prisma.sql`EXISTS (SELECT 1 FROM unnest(${[prefix].flat()}::text[]) p WHERE starts_with(n."dedupeKey", p)) AND n."dedupeKey" <> ALL(${[...keep]}::text[])`);
}

export const TOKEN_FIX = [
  "1. On your PC, in the project folder: cd workers, then run: npm run auth",
  "2. Sign in with the Money in 60 Google account and allow access.",
  "3. Save the new token: gh secret set YT_REFRESH_TOKEN (paste the value it printed).",
  "4. Check the OAuth consent screen is still in Production (Google Cloud → APIs & Services → OAuth consent screen).",
].join("\n");

export type WorkflowRun = { name: string; conclusion: string | null; html_url: string; created_at: string };

/** One check per workflow from its latest completed run on main: a failure raises a warning, anything
 * else clears it. The first run listed for a name wins (callers pass newest first). */
export function workflowNotices(runs: WorkflowRun[]): { key: string; raise: Notice | null }[] {
  const latest = new Map<string, WorkflowRun>();
  for (const r of runs) if (!latest.has(r.name)) latest.set(r.name, r);
  return [...latest.values()].map((r) => {
    const key = `workflow:${r.name}`;
    return { key, raise: r.conclusion === "failure" ? { key, source: "watchdog", channelId: null, severity: "warning" as const, title: `GitHub Action "${r.name}" failed`,
      detail: `Its last run (${r.created_at}) failed: ${r.html_url}`,
      fix: "Open the link and read the red step. Often temporary (the next scheduled run fixes it). If it fails twice in a row, paste the log into a Claude Code session." } : null };
  });
}
