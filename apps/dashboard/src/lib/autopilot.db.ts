/** Notifications and the self-improving agents' activity, from Postgres. */
import { agentTimes } from "./agent-times";
import { currentChannel } from "./channel-scope";
import { ChallengerSchema, CycleRowSchema, type Growth, GrowthSchema, LessonSchema, LoopPausedSchema, LoopStatusSchema, PicturesSchema, RecipeSchema, StayedRowSchema, nextReviewerRun } from "./growth";
import { runningId } from "./portfolio";
import { RECENT_DAYS } from "./recent";
import type { Notification as Row } from "@prisma/client";

import { prisma } from "./prisma";
import { AFTER_RUN } from "./run-span";
import { clusterVideoRuns } from "./run-times";
import { AgentsSchema, ActivitySchema } from "./schemas";
import type { Agents, Notification, Notifications } from "./schemas";

const SEVERITY_ORDER = { critical: 0, warning: 1, info: 2 } as const;
/** A notification the owner resolved stays closed this long while its check still fails (as in workers/lib/notify.ts). */
const DISMISS_MS = 7 * 86_400_000;

function toNotification(r: Row): Notification {
  return {
    id: r.id, source: r.source, severity: r.severity, title: r.title, detail: r.detail, fix: r.fix,
    createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString(),
    seenAt: r.seenAt?.toISOString() ?? null, resolvedAt: r.resolvedAt?.toISOString() ?? null,
    proposal: (r.proposal as Notification["proposal"]) ?? null, decision: r.decision === "approved" || r.decision === "declined" ? r.decision : null,
  };
}

export async function getNotification(id: string): Promise<Notification | null> {
  const r = await prisma.notification.findUnique({ where: { id } });
  return r ? toNotification(r) : null;
}

/** The owner's answer to a proposal: closed for good (ingest never reopens a decided notification). */
export async function decideNotification(id: string, decision: "approved" | "declined"): Promise<void> {
  const now = new Date();
  await prisma.notification.update({ where: { id }, data: { decision, decidedAt: now, resolvedAt: now, seenAt: now } });
}

/** The start of the "latest updates" window (lib/recent.ts). */
const since = () => new Date(Date.now() - RECENT_DAYS * 86_400_000);

export async function listNotifications(): Promise<Notifications> {
  const [open, resolved] = await Promise.all([
    // latest updates only: an ongoing problem stays fresh (the watchdog re-raises it every run)
    prisma.notification.findMany({ where: { resolvedAt: null, updatedAt: { gte: since() } }, orderBy: { updatedAt: "desc" } }),
    prisma.notification.findMany({ where: { resolvedAt: { gte: since() } }, orderBy: { resolvedAt: "desc" }, take: 30 }),
  ]);
  open.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  return { open: open.map(toNotification), resolved: resolved.map(toNotification), unread: open.filter((n) => !n.seenAt).length };
}

export async function notificationAction(ids: string[], action: "seen" | "resolve" | "reopen"): Promise<void> {
  const now = new Date();
  // resolved by the owner: stays closed for a week even if its check still fails (workers/lib/notify.ts)
  const data = action === "seen" ? { seenAt: now } : action === "resolve" ? { resolvedAt: now, seenAt: now, dismissedAt: now } : { resolvedAt: null, dismissedAt: null };
  await prisma.notification.updateMany({ where: { id: { in: ids } }, data });
}

const listOf = (v: unknown, key: string): unknown[] => (v && typeof v === "object" && Array.isArray((v as Record<string, unknown>)[key]) ? (v as Record<string, unknown[]>)[key] : []);

export async function getAgents(): Promise<Agents> {
  const [rows, docs, steps] = await Promise.all([
    prisma.agentActivity.findMany({ orderBy: [{ day: "desc" }, { agent: "asc" }], take: 120 }),
    prisma.repoDoc.findMany({ where: { key: { in: ["experimentLedger", "experiments", "proposals", "mergeLog", "dashboardBacklog", "auditorBacklog", "dataAudit", "topicFeed", "armsConfig", "armsState", "armsLog"] } } }),
    prisma.agentRun.findMany({ where: { videoId: { not: null }, agent: { notIn: AFTER_RUN }, startedAt: { gte: new Date(Date.now() - 16 * 86_400_000) } }, select: { videoId: true, startedAt: true, finishedAt: true } }),
  ]);
  const doc = Object.fromEntries(docs.map((d) => [d.key, d.value]));
  // the ledger has the detail; the live config has the status the renderer actually uses
  const live = new Map(listOf(doc.experiments, "experiments").map((e) => [(e as { id: string }).id, e as Record<string, unknown>]));
  const experiments = listOf(doc.experimentLedger, "experiments").map((e) => ({ ...(e as object), ...(live.get((e as { id: string }).id) ?? {}) }));
  for (const [id, e] of live) if (!experiments.some((x) => (x as { id: string }).id === id)) experiments.push(e);
  const activity = rows.map((r) => ActivitySchema.safeParse({ ...r, nextCheck: r.nextCheck ?? null, startedAt: r.startedAt?.toISOString() ?? null, finishedAt: r.finishedAt?.toISOString() ?? null })).filter((p) => p.success).map((p) => p.data!);
  const parsed = AgentsSchema.safeParse({
    ...variantsOf(doc.armsConfig, doc.armsState, doc.armsLog),
    activity,
    videoRuns: clusterVideoRuns(steps.map((x) => ({ videoId: x.videoId!, start: x.startedAt, end: x.finishedAt ?? x.startedAt }))),
    experiments,
    proposals: listOf(doc.proposals, "proposals"),
    merges: listOf(doc.mergeLog, "merges").slice(-60).reverse(),
    backlog: [
      ...listOf(doc.auditorBacklog, "items").map((i) => ({ ...(i as object), agent: "auditor" })),
      ...listOf(doc.dashboardBacklog, "items").map((i) => ({ ...(i as object), agent: "dashboard" })),
    ],
    dataAudit: doc.dataAudit ?? null,
    topics: listOf(doc.topicFeed, "topics").reverse(),   // newest first
  });
  return parsed.success ? parsed.data : { variants: [], variantLog: [], variantsAt: null, activity, videoRuns: [], experiments: [], proposals: [], merges: [], backlog: [], dataAudit: null, topics: [] };
}

type ArmsConfig = { dimensions?: Record<string, { options: string[]; default: string; why?: string }> };
type ArmsState = { updatedAt?: string; dimensions?: Record<string, { default: string; dropped: string[] }>; numbers?: Record<string, Record<string, { n: number; median: number | null }>> };

/** The variant system's dimensions for the Agents page, from config/arms.json and improvement/arms-state.json. */
export function variantsOf(config: unknown, state: unknown, log: unknown) {
  const cfg = (config ?? {}) as ArmsConfig, st = (state ?? {}) as ArmsState;
  const variants = Object.entries(cfg.dimensions ?? {}).map(([dimension, d]) => {
    const s = st.dimensions?.[dimension];
    return {
      dimension, why: d.why ?? "", default: s?.default ?? d.default, dropped: s?.dropped ?? [],
      options: d.options.map((option) => ({ option, n: st.numbers?.[dimension]?.[option]?.n ?? 0, median: st.numbers?.[dimension]?.[option]?.median ?? null })),
    };
  });
  const entries = Array.isArray((log as { entries?: unknown[] } | null)?.entries) ? (log as { entries: unknown[] }).entries : [];
  return { variants, variantLog: entries.slice(-30).reverse(), variantsAt: st.updatedAt ?? null };
}

/** Raise or update an owner notification from the dashboard server (e.g. a key it relies on failed). */
export async function notifyOwner(n: { key: string; severity: "info" | "warning" | "critical"; title: string; detail: string; fix: string }): Promise<void> {
  try {
    const existing = await prisma.notification.findUnique({ where: { dedupeKey: n.key }, select: { resolvedAt: true, dismissedAt: true } });
    const dismissed = Boolean(existing?.resolvedAt && existing.dismissedAt && Date.now() - existing.dismissedAt.getTime() < DISMISS_MS);
    await prisma.notification.upsert({
      where: { dedupeKey: n.key },
      update: { severity: n.severity, title: n.title, detail: n.detail, fix: n.fix, ...(dismissed ? {} : { resolvedAt: null }) },
      create: { dedupeKey: n.key, source: "dashboard", severity: n.severity, title: n.title, detail: n.detail, fix: n.fix },
    });
  } catch (e) {
    console.error("notifyOwner:", e instanceof Error ? e.message : e);
  }
}

export async function resolveOwner(key: string): Promise<void> {
  try {
    await prisma.notification.updateMany({ where: { dedupeKey: key, resolvedAt: null }, data: { resolvedAt: new Date() } });
    await prisma.notification.updateMany({ where: { dedupeKey: key, dismissedAt: { not: null } }, data: { dismissedAt: null } });
  } catch { /* best effort */ }
}

// ---------------- the weekly loop (Growth loop page) ----------------

/** The weekly loop for the Growth loop page: the agents' cycle files, the reviewer's lessons and its last run. */
export async function getGrowth(): Promise<Growth> {
  const [docs, reviewer] = await Promise.all([
    prisma.repoDoc.findMany({ where: { key: { in: ["cycleBacklog", "cycleStatus", "cycleRecipe", "pictures", "lessons"] } } }),
    prisma.agentActivity.findFirst({ where: { agent: "reviewer" }, orderBy: { day: "desc" } }),
  ]);
  const doc = Object.fromEntries(docs.map((d) => [d.key, d.value])) as Record<string, Record<string, unknown> | undefined>;
  const backlog = doc.cycleBacklog ?? {};
  const pictures = PicturesSchema.safeParse(doc.pictures);
  const refIds = pictures.success ? pictures.data.reference.slice(0, 3) : [];
  const refs = refIds.length ? await prisma.video.findMany({ where: { id: { in: refIds } }, select: { id: true, title: true, upload: { select: { liveViews: true, stats: { select: { views: true } } } } } }) : [];
  const status = LoopStatusSchema.safeParse(doc.cycleStatus);
  const recipe = RecipeSchema.safeParse(doc.cycleRecipe);
  return GrowthSchema.parse({
    source: "database",
    paused: backlog.paused && typeof backlog.paused === "object" ? LoopPausedSchema.safeParse(backlog.paused).data ?? null : null,
    status: status.success ? status.data : null,
    running: runningId(backlog.running),
    cycle: typeof backlog.cycle === "number" ? backlog.cycle : 0,
    challengers: listOf(backlog, "challengers").map((c) => ChallengerSchema.safeParse(c)).filter((p) => p.success).map((p) => p.data!),
    history: listOf(backlog, "history").map((c) => CycleRowSchema.safeParse(c)).filter((p) => p.success).map((p) => p.data!),
    stayedByCycle: listOf(backlog, "stayedByCycle").map((c) => StayedRowSchema.safeParse(c)).filter((p) => p.success).map((p) => p.data!),
    recipe: recipe.success ? recipe.data : null,
    lessons: listOf(doc.lessons, "lessons").map((l) => LessonSchema.safeParse(l)).filter((p) => p.success).map((p) => p.data!),
    pictures: pictures.success ? pictures.data : null,
    reference: refIds.map((id) => refs.find((r) => r.id === id)).filter((r) => !!r).map((r) => ({
      id: r!.id, title: r!.title, thumbnailUrl: `/api/media/${r!.id}/thumbnail`,
      // YouTube's live counter when known, else Analytics, as every other page counts views (lib/totals.ts)
      views: r!.upload ? r!.upload.liveViews ?? r!.upload.stats.reduce((a, s) => a + s.views, 0) : null })),
    reviewer: { lastDay: reviewer?.day ?? null, lastSummary: reviewer?.summary ?? null, nextRunAt: await reviewerNext() },
  });
}

/** The channel's next reviewer run (its own time, lib/agent-times.ts), or null when it has no reviewer. */
async function reviewerNext(): Promise<string | null> {
  const r = agentTimes(await currentChannel()).reviewer;
  return r && r.hour !== undefined ? nextReviewerRun(Date.now(), { hour: r.hour, minute: r.minute ?? 0, days: r.days ?? [2, 5] }).toISOString() : null;
}
