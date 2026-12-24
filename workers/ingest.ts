/**
 * Ingest: repo → Postgres, and settings → repo.
 *
 *   1. Every renderer template becomes a Template row.
 *   2. Every videos/<id>/manifest.json not yet in the database becomes a Video (status `queued`,
 *      or `failed`), with its checks and run steps. A shipped video is only taken once its
 *      GitHub Release has the mp4, so a video still being released is picked up next time.
 *   3. config/settings.json is rewritten from the Setting and Template tables plus the current
 *      backlog. Routines read that file; they have no database access.
 *
 * Safe to run repeatedly. `--no-release-check` skips step 2's release lookup (local testing).
 */
import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Prisma, PrismaClient } from "@prisma/client";

import { releaseAssetUrl, repoSlug } from "./lib/github.ts";
import { formatOfId, Manifest, type ShippedManifest } from "./lib/manifest.ts";
import { type Chapter, videoChapters } from "./lib/chapters.ts";
import { istDay } from "./lib/publishing.ts";
import { applyTemplateDecisions, exportMetrics, importActivity, importAgentNotifications, importEditorRanking, importFeedbackAcks, snapshotDocs } from "./lib/agents-sync.ts";
import { type FeedTopic, loadFeeds, sourceWithTopic } from "./lib/origin.ts";
import { loadSettings, seedSettings } from "./lib/settings.ts";
import { syncThumbs } from "./lib/cover.ts";
import { allChannels, channelFolders, cpath, crel, inRepo, layout, markDeleting, isFacebookOnly } from "./lib/channels.ts";
import { CHANNEL_KEYS, FACEBOOK_KEYS, SOCIAL_KEYS } from "./lib/channel-auth.ts";
import { syncSetups } from "./lib/setup-sync.ts";
import { scopedPrisma } from "./lib/scoped.ts";
import { syncHealth } from "./lib/health-sync.ts";
import { newPrisma } from "./lib/db.ts";
import { egressBrake } from "./lib/egress.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}

const titleCase = (id: string) => id.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** First paragraph of a template README after its heading, as one line. */
export function readmeSummary(readme: string): string {
  const para = readme.split(/\r?\n\r?\n/).map((p) => p.trim()).find((p) => p && !p.startsWith("#"));
  return (para ?? "").replace(/\s+/g, " ").slice(0, 300);
}

/** The live templates: one folder per template with its README (the writer's contract). */
export function templateIds(root = ROOT): string[] {
  const dir = path.join(root, "renderer", "templates");
  return readdirSync(dir).filter((name) => existsSync(path.join(dir, name, "README.md"))).sort();
}

/** Marks a template the repo no longer has. Old videos still point at it, so it stays, disabled. */
export const RETIRED = "Retired: the first engine's template, replaced by the Remotion story templates on 2026-10-17.";

/** Every channel's manifests (channels/<slug>/videos/, or videos/ before the move). */
export function manifestPaths(root = ROOT): string[] {
  return allChannels(root).flatMap((slug) => {
    const dir = path.join(root, crel("videos", root, slug));
    return existsSync(dir) ? readdirSync(dir).map((id) => path.join(dir, id, "manifest.json")).filter((p) => existsSync(p)).sort() : [];
  });
}

/** The channel a manifest belongs to: the channels/<slug>/ folder it sits in, else channel #1. */
export function channelOfManifest(file: string, root = ROOT): string {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  const m = /^channels\/([a-z0-9][a-z0-9-]{1,40})\//.exec(rel);
  return m ? m[1]! : layout(root).default;
}

async function syncTemplates(prisma: PrismaClient): Promise<void> {
  for (const id of templateIds()) {
    const readme = path.join(ROOT, "renderer", "templates", id, "README.md");
    const description = existsSync(readme) ? readmeSummary(readFileSync(readme, "utf8")) : "";
    await prisma.template.upsert({ where: { id }, update: { description }, create: { id, name: titleCase(id), description } });
  }
  await prisma.template.updateMany({ where: { id: { notIn: templateIds() } }, data: { enabled: false, description: RETIRED } });
}

/** A long video's chapters (lib/chapters.ts) from its description and the render.json in its folder. */
export function chaptersOf(dir: string, description: string | null | undefined): Chapter[] {
  const report = path.join(dir, "render.json");
  let rendered: unknown = null;
  try {
    rendered = existsSync(report) ? (readJson(report) as { chapters?: unknown }).chapters : null;
  } catch {
    rendered = null;   // a broken report: the description's list alone
  }
  return videoChapters(description, rendered);
}

function runRows(videoId: string, steps: ShippedManifest["agentRuns"]): Prisma.AgentRunCreateManyInput[] {
  return steps.map((s, i) => ({
    id: `${videoId}:${i}`, videoId, agent: s.agent, status: s.status, log: s.notes,
    startedAt: new Date(s.startedAt), finishedAt: new Date(s.finishedAt),
  }));
}

/** Insert one manifest. Returns what happened. */
/** `resume`: the database holds this id as `failed` and its manifest now says shipped (a long video failed at the QA
 * limit, then fixed and shipped under the same id at the owner's request, 2026-12-01): the row is updated to the shipped
 * video and queued, its old checks and run steps replaced. */
async function ingestOne(prisma: PrismaClient, file: string, repo: string | null, feeds: Map<string, FeedTopic>, resume = false): Promise<"queued" | "failed" | "waiting"> {
  const m = Manifest.parse(readJson(file));
  const channelId = channelOfManifest(file);
  const dir = path.dirname(file);
  const scriptFile = path.join(dir, "script.json");
  const script = (existsSync(scriptFile) ? readJson(scriptFile) : {}) as Prisma.InputJsonValue;
  const createdAt = new Date(m.createdAt);

  if (m.status === "failed") {
    await prisma.$transaction(async (tx) => {
      const topic = await tx.topic.create({ data: { title: m.topic.title, category: m.topic.category, channelId } });
      await tx.video.create({
        data: {
          id: m.id, channelId, templateId: m.template, topicId: topic.id, status: "failed", format: formatOfId(m.id), failReason: m.failReason, script, style: {},
          durationSec: 0, title: m.title, description: "", tags: [], createdAt,
        },
      });
      await tx.agentRun.createMany({ data: runRows(m.id, m.agentRuns) });
    });
    return "failed";
  }

  const fileUrl = repo ? await releaseAssetUrl(repo, m.release.tag, m.release.asset) : null;
  if (repo && !fileUrl) return "waiting";

  await prisma.$transaction(async (tx) => {
    const queuePosition = await queueSlot(tx, m, new Date(), channelId);
    const topic = { id: await topicFor(tx, m.topic, channelId, resume ? m.id : null) };
    if (resume) {
      await tx.qaCheck.deleteMany({ where: { videoId: m.id } });
      await tx.agentRun.deleteMany({ where: { videoId: m.id } });
    }
    const data = {
        id: m.id, channelId, templateId: m.template, topicId: topic.id, status: "queued", format: m.format, script, style: { ...m.style, experiments: m.experiments ?? {}, source: sourceWithTopic(m, feeds) as unknown as Prisma.InputJsonObject, ...(m.thumbnails ? { thumbs: m.thumbnails } : {}), ...(m.promoOf ? { promoOf: m.promoOf } : {}), ...(m.animation ? { animation: m.animation } : {}), ...(m.story ? { story: m.story } : {}) }, fileUrl,
        thumbnailUrl: `${path.relative(ROOT, dir).replace(/\\/g, "/")}/thumbnail.png`, durationSec: m.durationSec, title: m.title, description: m.description,
        tags: m.hashtags.map((h) => h.replace(/^#/, "")), hookStyle: m.hookStyle, cta: m.cta,
        queuePosition, createdAt,
        ...(m.format === "long" ? { chapters: chaptersOf(dir, m.description) as unknown as Prisma.InputJsonArray } : {}),
    } satisfies Prisma.VideoUncheckedCreateInput;
    if (resume) await tx.video.update({ where: { id: m.id }, data: { ...data, failReason: null } });
    else await tx.video.create({ data });
    await tx.qaCheck.createMany({ data: m.checks.map((c) => ({ videoId: m.id, checker: c.checker, passed: c.passed, notes: c.notes })) });
    await tx.agentRun.createMany({ data: runRows(m.id, m.agentRuns) });
  });
  return "queued";
}

/** The video's Topic row: a resumed video (`resumeOf`, its id) keeps the row its failed run made, updated to the shipped
 * topic, so no Topic is left behind with no video; otherwise a new row. */
export async function topicFor(tx: Pick<Prisma.TransactionClient, "topic" | "video">, t: { title: string; category: string }, channelId: string, resumeOf: string | null): Promise<string> {
  const had = resumeOf ? (await tx.video.findUnique({ where: { id: resumeOf }, select: { topicId: true } }))?.topicId : null;
  if (had) {
    await tx.topic.update({ where: { id: had }, data: { title: t.title, category: t.category }, select: { id: true } });
    return had;
  }
  return (await tx.topic.create({ data: { title: t.title, category: t.category, channelId }, select: { id: true } })).id;
}

/** Where a new video joins the upload queue: at the back, or at the front of its format's queue if
 * it is breaking news or a trend that has not expired (news loses half its first-day views in ~7 h). */
export async function queueSlot(tx: Prisma.TransactionClient, m: ShippedManifest, now = new Date(), channelId?: string): Promise<number> {
  const ofChannel = channelId ? { channelId } : {};
  if (m.priority && m.priority.until >= istDay(now)) {
    const first = await tx.video.aggregate({ where: { status: "queued", deletedAt: null, format: m.format, ...ofChannel }, _min: { queuePosition: true } });
    return (first._min.queuePosition ?? 1) - 1;
  }
  const last = await tx.video.aggregate({ where: ofChannel, _max: { queuePosition: true } });
  return (last._max.queuePosition ?? 0) + 1;
}

/** A video's manifest in whichever channel folder holds it. */
function manifestFile(id: string): string | null {
  for (const slug of allChannels(ROOT)) {
    const f = path.join(ROOT, crel(`videos/${id}/manifest.json`, ROOT, slug));
    if (existsSync(f)) return f;
  }
  return null;
}

/** Videos waiting to be posted that were ingested before their source was recorded get it from
 * their manifest, so the posting plan can say where every one came from; and their thumbnails follow the manifest,
 * and the animator's grades reach a row that lacks them. */
async function backfillSources(prisma: PrismaClient, feeds: Map<string, FeedTopic>, published = true): Promise<void> {
  // published videos (most rows) only on the full runs: a push run reads just the ones still waiting (Supabase egress)
  const statuses = published ? ["queued" as const, "scheduled" as const, "published" as const] : ["queued" as const, "scheduled" as const];
  for (const v of await prisma.video.findMany({ where: { status: { in: statuses }, deletedAt: null }, select: { id: true, style: true, status: true, title: true, description: true } })) {
    const style = (v.style ?? {}) as Record<string, unknown>;
    const file = manifestFile(v.id);
    if (!file) continue;
    const m = Manifest.safeParse(readJson(file));
    if (!m.success || m.data.status !== "qa_passed") continue;
    // a new title or description reaches a video that hasn't gone to YouTube yet (owner, 2026-11-23: the Gauge long
    // video was retitled in its manifest, and the publisher uploads the title the database holds)
    if (v.status === "queued" && (m.data.title !== v.title || (m.data.description && m.data.description !== v.description))) {
      await prisma.video.update({ where: { id: v.id }, data: { title: m.data.title, ...(m.data.description ? { description: m.data.description } : {}) } });
      console.log(`${v.id}: title and description from its manifest`);
    }
    // a redone set of thumbnails (and Studio's pick) reaches a video that is still waiting (owner, 2026-11-11)
    const withThumbs = v.status === "published" ? style : syncThumbs(style, m.data.thumbnails) ?? style;
    const src = style.source as { feedId?: string | null; topic?: unknown } | undefined;
    const snap = src?.feedId && !src.topic ? sourceWithTopic(m.data, feeds).topic ?? null : null;   // backfill the feed topic while it is still in the feed
    // the animator's grades reach a row ingested before ingest kept them (2026-12-11); written once, never cleared.
    const anim = m.data.animation && !style.animation ? { animation: m.data.animation } : {};
    // the story editor's scores reach a row that lacks them (2026-12-16); written once, never cleared
    const storyScore = m.data.story && !style.story ? { story: m.data.story } : {};
    if (style.source && withThumbs === style && !snap && !anim.animation && !storyScore.story) continue;
    await prisma.video.update({ where: { id: v.id }, data: { style: { ...withThumbs, ...anim, ...storyScore, source: style.source ? { ...(style.source as object), ...(snap ? { topic: snap } : {}) } : sourceWithTopic(m.data, feeds) } as Prisma.InputJsonValue }, select: { id: true } });
  }
}

/** Long videos' chapters (Long videos tab, owner 2026-12-09): set on rows ingested before `Video.chapters` existed
 * (only while still null, so each is read once), and kept in step with the description of one still waiting to be
 * posted (backfillSources may have just replaced it). Reads only the small render.json of each. */
async function backfillChapters(prisma: PrismaClient): Promise<number> {
  const rows = await prisma.video.findMany({
    where: { format: "long", deletedAt: null, status: { not: "failed" }, OR: [{ chapters: { equals: Prisma.AnyNull } }, { status: "queued" }] },
    select: { id: true, description: true, chapters: true },
  });
  let n = 0;
  for (const v of rows) {
    const file = manifestFile(v.id);
    if (!file) continue;
    const chapters = chaptersOf(path.dirname(file), v.description);
    if (!chapters.length && v.chapters === null) continue;   // nothing to tell yet: try again next run
    if (JSON.stringify(chapters) === JSON.stringify(v.chapters)) continue;
    await prisma.video.update({ where: { id: v.id }, data: { chapters: chapters as unknown as Prisma.InputJsonArray }, select: { id: true } });
    n++;
  }
  return n;
}

async function syncTemplateWork(prisma: PrismaClient): Promise<void> {
  const file = cpath(ROOT, "history", "template_work.json");
  if (!existsSync(file)) return;
  for (const w of readJson(file) as { at: string; template: string; action: string; enabled: boolean }[]) {
    const id = `tw:${w.at}`;
    await prisma.agentRun.upsert({
      where: { id }, update: {},
      create: {
        id, agent: "template_builder", status: w.enabled ? "ok" : "failed", startedAt: new Date(w.at), finishedAt: new Date(w.at),
        log: [`${w.action} ${w.template}${w.enabled ? "" : " (not enabled: test videos did not pass)"}`],
      },
    });
  }
}

/** `full` ticked on a run started by hand (ingest.yml), or set locally: everything, whatever the hour or the day's egress. */
const askedFull = (env: NodeJS.ProcessEnv): boolean => env.INGEST_FULL === "1";

/**
 * Whether this run re-exports the YouTube numbers (metrics/videos.json, analytics.json) and the channels' health: the
 * scheduled runs, a run started by hand with `full` ticked, and always outside Actions (no GITHUB_EVENT_NAME). Not the
 * pushes and releases that only add videos or agent files, nor the run after every agent merge (`workflow_dispatch`:
 * 8-11 a day, each a full export of ~9 MB; Supabase egress, 2026-12-22).
 */
export function exportsNumbers(env: NodeJS.ProcessEnv = process.env): boolean {
  const event = env.GITHUB_EVENT_NAME;
  return askedFull(env) || !event || event === "schedule";
}

/** A scheduled run rebuilds analytics.json once it is this old, whatever the hour. */
export const ANALYTICS_MAX_AGE_MS = 20 * 3_600_000;

/**
 * analytics.json ("replaced daily"): on the scheduled run before the auditor (16-22 UTC), with `full` ticked, or locally; and,
 * given the file's `writtenAt`, on any scheduled run once it is ANALYTICS_MAX_AGE_MS old (or unstamped). GitHub starts
 * the 6-hourly cron at random hours, often none in the evening window for days (auditor 2026-12-15).
 */
export function exportsAnalytics(env: NodeJS.ProcessEnv = process.env, now = new Date(), writtenAt?: string | null): boolean {
  const event = env.GITHUB_EVENT_NAME;
  if (askedFull(env) || !event) return true;
  if (event !== "schedule") return false;
  if (now.getUTCHours() >= 16 && now.getUTCHours() < 22) return true;
  if (writtenAt === undefined) return false;
  const at = writtenAt ? Date.parse(writtenAt) : NaN;
  return !Number.isFinite(at) || now.getTime() - at >= ANALYTICS_MAX_AGE_MS;
}

/** When an analytics.json was written (its `writtenAt`); null when missing, unreadable or unstamped. */
export function analyticsWrittenAt(file: string): string | null {
  try {
    const at = (JSON.parse(readFileSync(file, "utf8")) as { writtenAt?: unknown }).writtenAt;
    return typeof at === "string" ? at : null;
  } catch {
    return null;
  }
}

/** The latest of some ISO timestamps, compared as instants (manifests may differ in UTC offset). */
export const newestStamp = (stamps: string[]): string | null =>
  stamps.reduce<string | null>((a, b) => (a === null || Date.parse(b) > Date.parse(a) ? b : a), null);

/** config/channels.json for the routines (they have no database): every channel's status, its own
 * settings (over config/settings.json) and its own backlog. A routine for a channel that isn't
 * active exits at once (generator/settings.py). */
export async function buildChannelsFile(prisma: PrismaClient, root = ROOT): Promise<Record<string, unknown>> {
  // a channel being deleted is listed with status "deleting" and nothing else: its routines read that, stop and disable
  // themselves (generator/channels.py deleted()); an active or paused one whose folder is gone from the repo
  // (lib/channels.ts inRepo) is left out (its routines stop on the missing folder). A channel still being set up has
  // no folder yet and stays.
  const folders = channelFolders(root);
  // settings without the long `setup` review history: only its stage and decision are written (Supabase egress, 2026-12-14)
  const all = typeof prisma.$queryRaw === "function"
    ? await prisma.$queryRaw<{ id: string; name: string; status: string; settings: unknown }[]>`
        SELECT id, name, status::text AS status,
          CASE WHEN settings ? 'setup' THEN (settings - 'setup') || jsonb_build_object('setup', jsonb_strip_nulls(jsonb_build_object('stage', settings->'setup'->'stage', 'decision', settings->'setup'->'decision'))) ELSE settings END AS settings
        FROM "Channel" ORDER BY "createdAt" ASC`
    : await prisma.channel.findMany({ orderBy: { createdAt: "asc" } });
  const rows = all.filter((ch) => ch.status !== "deleting")
    .filter((ch) => (ch.status !== "active" && ch.status !== "paused") || inRepo(ch.id, root, folders));
  const out: Record<string, unknown> = {};
  for (const ch of all.filter((c) => c.status === "deleting")) out[ch.id] = { name: ch.name, status: "deleting" };
  for (const ch of rows) {
    const own = Object.fromEntries(Object.entries((ch.settings ?? {}) as Record<string, unknown>).filter(([k]) => ([...CHANNEL_KEYS, ...SOCIAL_KEYS, ...FACEBOOK_KEYS] as readonly string[]).includes(k)));
    const queued = (format?: string) => prisma.video.count({ where: { channelId: ch.id, status: "queued", deletedAt: null, ...(format ? { format } : {}) } });
    const setup = ((ch.settings ?? {}) as { setup?: { stage?: string; decision?: unknown } }).setup;
    const health = ((ch.settings ?? {}) as { health?: unknown }).health;
    out[ch.id] = { name: ch.name, status: ch.status, settings: own, ...(setup ? { setup: { stage: setup.stage, decision: setup.decision ?? null } } : {}),
      ...(health ? { health } : {}),
      backlog: await queued(), backlogByFormat: { short: await queued("short"), long: await queued("long") } };
  }
  return { note: "Written by ingest from the Channel table. Routines read their channel's entry (generator/settings.py).", channels: out };
}

/** The file routines read. `ingestedAt` is the newest ingested manifest's own timestamp string,
 * so the generator can compare it with history entries exactly. */
export async function buildRoutineSettings(prisma: PrismaClient, root = ROOT): Promise<Record<string, unknown>> {
  const s = await loadSettings(prisma);
  const file = path.join(root, "config", "settings.json");
  const current = (existsSync(file) ? readJson(file) : {}) as { templateWork?: { everyNthRun?: number } };
  const known = new Set((await prisma.video.findMany({ select: { id: true } })).map((v) => v.id));
  const stamps = manifestPaths(root).map((p) => readJson(p) as { id: string; createdAt: string }).filter((m) => known.has(m.id)).map((m) => m.createdAt);
  const templates = await prisma.template.findMany({ orderBy: { id: "asc" } });
  return {
    backlog: await prisma.video.count({ where: { status: "queued", deletedAt: null } }),
    backlogByFormat: Object.fromEntries(await Promise.all((["short", "long"] as const).map(async (f) =>
      [f, await prisma.video.count({ where: { status: "queued", deletedAt: null, format: f } })] as const))),
    ingestedAt: newestStamp(stamps),
    backlogCap: s.backlogCap,
    generationPaused: s.generationPaused,
    uploadsPaused: s.uploadsPaused,
    lengthMinSec: s.lengthMinSec,
    lengthMaxSec: s.lengthMaxSec,
    longLengthMinSec: s.longLengthMinSec,
    longLengthMaxSec: s.longLengthMaxSec,
    longPerWeek: s.longPerWeek,
    longBacklogCap: s.longBacklogCap,
    // how many Shorts the routine makes a day, and how often one is published (the 48-hour test)
    dailyVideoTarget: s.dailyVideoTarget,
    shortEveryDays: s.shortEveryDays,
    // the publish slots: a video run keeps making Shorts until a full day of slots is ready
    uploadTimes: s.uploadTimes,
    // the ready videos in publish order, so the editor step ranks the real queue (owner's pick first)
    queue: (await prisma.video.findMany({ where: { status: "queued", deletedAt: null },
      orderBy: [{ pickedAt: { sort: "asc", nulls: "last" } }, { queuePosition: "asc" }, { createdAt: "asc" }],
      select: { id: true, format: true, queuePosition: true, orderLocked: true, pickedAt: true, editorRank: true } }))
      .map((v) => ({ id: v.id, format: v.format, position: v.queuePosition, locked: v.orderLocked, picked: Boolean(v.pickedAt), editorRank: v.editorRank })),
    disclaimer: s.disclaimer,
    templateWork: { maxPerDay: s.templateWork.maxPerDay, maxTemplates: s.templateWork.maxTemplates, everyNthRun: current.templateWork?.everyNthRun ?? 5 },
    templates: Object.fromEntries(templates.map((t) => [t.id, { enabled: t.enabled, weight: t.weight }])),
    agents: s.agents,
  };
}

async function main(): Promise<void> {
  const checkRelease = !process.argv.includes("--no-release-check");
  const repo = checkRelease ? repoSlug(ROOT) : null;
  const prisma = newPrisma();
  // how long each phase took, in the log: ingest has a 10-minute limit and every query crosses to Singapore
  let mark = Date.now();
  const lap = (phase: string) => { console.log(`[${((Date.now() - mark) / 1000).toFixed(1)} s] ${phase}`); mark = Date.now(); };
  try {
    // a channel the owner is deleting (delete-channel.yml removes it): none of its files are read, its manifests
    // aren't ingested, and config/channels.json leaves it out, so its routines stop themselves
    markDeleting((await prisma.channel.findMany({ where: { status: "deleting" }, select: { id: true } })).map((c) => c.id));
    await syncTemplates(prisma);
    lap("templates");
    const feeds = loadFeeds(ROOT);
    const rowsNow = await prisma.video.findMany({ select: { id: true, status: true } });
    const have = new Set(rowsNow.map((v) => v.id));
    const failedRows = new Set(rowsNow.filter((v) => v.status === "failed").map((v) => v.id));
    // a folder whose Channel row is gone (delete-channel.yml purged it and hasn't removed the folder yet) or not made
    // yet: its videos and topics would fail on the channel's foreign key, so they wait
    const rows = new Set((await prisma.channel.findMany({ select: { id: true } })).map((c) => c.id));
    const result = { queued: [] as string[], failed: [] as string[], waiting: [] as string[], invalid: [] as string[], noChannel: [] as string[] };
    for (const file of manifestPaths()) {
      const id = path.basename(path.dirname(file));
      // a failed video that was fixed and shipped under the same id is taken again (resume); anything else in the
      // database already is skipped
      const resume = failedRows.has(id) && (() => { try { return (readJson(file) as { status?: string }).status !== "failed"; } catch { return false; } })();
      if (have.has(id) && !resume) continue;
      const channelId = channelOfManifest(file);
      if (!rows.has(channelId)) {
        if (!result.noChannel.includes(channelId)) console.log(`::notice::${channelId} has no Channel row: its manifests are not ingested.`);
        result.noChannel.push(id);
        continue;
      }
      try {
        result[await ingestOne(prisma, file, repo, feeds, resume)].push(id);
        if (resume) console.log(`${id}: was failed, now shipped: resumed`);
      } catch (e) {
        result.invalid.push(id);
        console.error(`::error::${id}: ${e instanceof Error ? e.message.split("\n")[0] : e}`);
      }
    }
    lap("new manifests");
    for (const t of await prisma.video.groupBy({ by: ["templateId"], _max: { createdAt: true } })) {
      await prisma.template.update({ where: { id: t.templateId }, data: { lastUsedAt: t._max.createdAt } });
    }
    // the full export, unless the day's egress is past the brake (the light run then; asked for by hand, always full)
    const numbers = exportsNumbers() && (askedFull(process.env) || !(await egressBrake(prisma, "Ingest's full export")));
    await backfillSources(prisma, feeds, numbers);
    lap("sources and thumbnails");
    lap(`long chapters (${await backfillChapters(prisma)} set)`);
    await syncTemplateWork(prisma);
    await seedSettings(prisma);

    // self-improving agents: their reports and decisions in, the metrics they judge by out
    const templateDecisions = await applyTemplateDecisions(prisma, ROOT);
    const activity = await importActivity(prisma, ROOT);
    lap(`agent activity (${activity} written)`);
    // new channels' setup: the scan's and the skill's progress and the quick verdict, for the Channels page
    const setups = await syncSetups(prisma, ROOT);
    if (setups.length) console.log(`setup: ${setups.join("; ")}`);
    // per channel, each with its own folder (CHANNEL) and a client narrowed to its rows (lib/scoped.ts):
    // the agents' notifications and docs in, the editor's ranking and the answers to the owner's notes in,
    // and the metrics the weekly loop judges by out. Channel #1's rows and files are exactly as before.
    let ranked: string[] = [], acks = 0, metricsChanged = false;
    const before = process.env.CHANNEL;
    for (const ch of await prisma.channel.findMany({ where: { status: { not: "deleting" } }, orderBy: { createdAt: "asc" } })) {
      if (!existsSync(path.join(ROOT, "channels", ch.id)) && ch.id !== layout().default) continue;
      process.env.CHANNEL = ch.id;
      const p = scopedPrisma(prisma, ch.id);
      await importAgentNotifications(prisma, ROOT, ch.id);
      const docs = await snapshotDocs(p, ROOT);
      ranked = [...ranked, ...(await importEditorRanking(p, ROOT))];
      acks += await importFeedbackAcks(p, ROOT);
      const analytics = exportsAnalytics(process.env, new Date(), analyticsWrittenAt(cpath(ROOT, "metrics", "analytics.json")));
      metricsChanged = (await exportMetrics(p, ROOT, new Date(), numbers, analytics, isFacebookOnly(ch.settings))) || metricsChanged;
      lap(`${ch.id} (${docs} docs written)`);
    }
    if (before === undefined) delete process.env.CHANNEL; else process.env.CHANNEL = before;
    // each live channel's health: buffer, stayed to watch, the stop rule, usage, the Monday digest (lib/health-sync.ts)
    // health (buffer, stayed to watch, usage, notices) on the full runs only: it reads a week of runs and 8 weeks
    // of stats per channel, and changes on the schedule, not per push (Supabase egress, 2026-12-14)
    if (numbers) {
      const healths = await syncHealth(prisma, ROOT);
      lap("health");
      console.log(`health: ${healths.join("; ")}`);
    }

    const file = path.join(ROOT, "config", "settings.json");
    const next = JSON.stringify(await buildRoutineSettings(prisma), null, 2) + "\n";
    const settingsChanged = !existsSync(file) || readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== next;
    if (settingsChanged) writeFileSync(file, next);
    const chFile = path.join(ROOT, "config", "channels.json");
    const chNext = JSON.stringify(await buildChannelsFile(prisma), null, 2) + "\n";
    if (!existsSync(chFile) || readFileSync(chFile, "utf8").replace(/\r\n/g, "\n") !== chNext) writeFileSync(chFile, chNext);

    console.log(JSON.stringify({ ...result, settingsChanged, metricsChanged, numbersExported: numbers, activity, templateDecisions, ranked: ranked.length, feedbackAnswered: acks, videosInDatabase: await prisma.video.count() }, null, 2));
    // Publish starts from here only when this run queued something (was after every Ingest run, ~40 a day)
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `queued=${result.queued.length}\n`);
    if (result.invalid.length) process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  await main();
}
