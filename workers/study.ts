/**
 * Study (owner, 2026-11-13): YouTube videos the owner links on the dashboard's Study page. For each
 * waiting one, Gemini (free tier) watches it and the closest of our videos into shot sheets, code
 * measures both, and what works is applied automatically:
 *   - its techniques become rules mapped onto the channel's Remotion kit (lib/apply.ts) in
 *     channels/<slug>/study/rules.json and prompts/studied.md: the director uses a rule our kit can draw
 *     (`params.studied`, checked by the lint) and a rule it can't becomes a build-first challenger;
 *   - the biggest look difference (pace, motion, cast or figures on screen) joins the weekly loop as
 *     a challenger in improvement/cycle/backlog.json, so it is kept only if viewers stay longer.
 * Runs from .github/workflows/study.yml: started by the dashboard when a link is added, and every
 * two hours in case that start was missed. `npm run study`
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { type Prisma, PrismaClient } from "@prisma/client";
import { z } from "zod";

import { GeminiUnavailable, generate, parseJson } from "./lib/gemini.ts";
import { type Measures, type Sheet, SHEET_PROMPT, SHEET_VERSION, SHEET_SCHEMA, cleanSheet, gapReport, measures, measuresFromTimeline } from "./lib/sheets.ts";
import { cpath, videoFile } from "./lib/channels.ts";
import { type Rule, buildChallenger, kitCatalog, measuredGaps, mergeRules, studiedRulesMarkdown, toRules } from "./lib/apply.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
// per study: process.env.CHANNEL is set to the study's channel before these are read
const studyDir = () => cpath(ROOT, "improvement", "study");
const studiedFile = () => cpath(ROOT, "generator", "prompts", "studied.md");
const backlogFile = () => cpath(ROOT, "improvement", "cycle", "backlog.json");
/** The director's rules from every study of the channel (workers/lib/apply.ts): channels/<slug>/study/rules.json. */
const rulesFile = () => path.join(studyDir(), "rules.json");
/** Frames a second Gemini samples: its default 1 fps misses word-timed animation; 4 catches it on a Short. */
const FPS = 4;
/** Tried in order; from the 13 Nov 2026 tests: 3.6 Flash answered every request, the newer ones were busy or had no free quota. */
const MODELS = ["gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.7-flash", "gemini-3.8-flash"];
const PER_RUN = 4;
/** Stop starting new studies after this long, so a busy Gemini can't run the job past its 40-minute limit. */
const RUN_BUDGET_MS = 25 * 60_000;
/** A study Gemini was too busy for goes back in the queue; after this many busy runs (about a day) it fails. */
const MAX_BUSY_RUNS = 12;
/** Earlier runs failed busy studies for good (1 Dec 2026); those are picked up again. */
const BUSY_FAILURE = "high demand";

/** How many runs Gemini has already been too busy for this study, from the reason kept on it. */
export function busyRuns(error: string | null): number {
  const m = /busy \(high demand\) on (\d+) runs?/.exec(error ?? "");
  return m ? Number(m[1]) : error?.includes(BUSY_FAILURE) ? 1 : 0;
}

const readJson = <T>(file: string, fallback: T): T => (existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : fallback);
const writeJson = (file: string, data: unknown) => { mkdirSync(path.dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(data, null, 2) + "\n"); };

/** Measures that are about the look; the rest (first figure, subject, words a minute, payoff) are about the script. */
export const LOOK_KEYS = ["secPerShot", "cutsFirst3s", "motion", "movingShare", "characterShare", "figureShare", "textShare"] as const;

export type Applied = { writer: string[]; challenger: { id: string; kind: "look"; area: string; metric: string; from: string; test: string; why: string } | null };

/** What goes to the writer and to the weekly loop from one study. Pure, so it is tested. */
export function whatToApply(study: { id: string; title: string | null; channel: string | null }, theirs: Sheet, gaps: { key: string; label: string; ours: string; twins: string }[],
  backlog: { challengers?: { id: string }[]; history?: { id: string }[] }, day: string): Applied {
  const writer = theirs.whyItWorks.map((t) => t.trim()).filter(Boolean).slice(0, 4);
  for (const g of gaps.filter((x) => !(LOOK_KEYS as readonly string[]).includes(x.key)).slice(0, 2)) writer.push(`${g.label[0]!.toUpperCase()}${g.label.slice(1)}: theirs ${g.twins}, ours ${g.ours}.`);
  const look = gaps.find((g) => (LOOK_KEYS as readonly string[]).includes(g.key));
  const name = study.title ? `"${study.title}"${study.channel ? ` (${study.channel})` : ""}` : "a studied video";
  const id = look ? `study-${look.key}` : "";
  const taken = new Set([...(backlog.challengers ?? []), ...(backlog.history ?? [])].map((c) => c.id));
  const challenger = look && !taken.has(id) ? {
    id, kind: "look" as const, area: look.key === "secPerShot" || look.key === "cutsFirst3s" ? "pacing" : look.key === "characterShare" ? "cast" : look.key === "figureShare" || look.key === "textShare" ? "scene" : "motion",
    metric: "heldAfterHook", from: `study ${day}`,
    test: `${look.label[0]!.toUpperCase()}${look.label.slice(1)}: ${look.twins} as in ${name}, against our ${look.ours}`,
    why: `The owner picked ${name} to learn from (${study.id}); measured from both videos' shot sheets.`,
  } : null;
  return { writer, challenger };
}

/** The writer's file: the techniques of the newest studies, rebuilt from improvement/study/ every run. */
export function studiedMarkdown(reports: { writtenAt: string; title: string | null; channel: string | null; writer: string[]; youtubeId?: string }[]): string {
  const seen = new Set<string>();
  const rows = [...reports].sort((a, b) => b.writtenAt.localeCompare(a.writtenAt)).filter((r) => r.writer.length)
    .filter((r) => { const k = r.youtubeId ?? r.title ?? ""; if (!k) return true; if (seen.has(k)) return false; seen.add(k); return true; })   // a video studied twice counts once
    .slice(0, 12);
  return [
    "# Studied: what works in videos the owner picked",
    "",
    "Written by `workers/study.ts` from the dashboard's Study page (owner, 2026-11-13); never edit by hand.",
    "Each entry is a technique Gemini saw in a video the owner chose, measured against ours. Use the",
    "technique in your own words, cast and pictures: never their words, characters, art or story beat",
    "for beat. A lesson in `lessons.md` or a hard rule wins over anything here.",
    "",
    ...rows.flatMap((r) => [`## ${r.writtenAt.slice(0, 10)} · ${r.title ?? "a studied video"}${r.channel ? ` (${r.channel})` : ""}`, ...r.writer.map((w) => `- ${w}`), ""]),
  ].join("\n").trimEnd() + "\n";
}

const SheetFile = z.object({ sheet: z.unknown() });

/** The owner's note, put to Gemini as the question this study must answer. */
export function promptFor(note: string | null): string {
  const n = note?.trim();
  return n ? `${SHEET_PROMPT}\n\nTHE OWNER'S QUESTION (answer it first and most concretely, in "answer" and in the moments and techniques): ${n.slice(0, 1200)}` : SHEET_PROMPT;
}

async function sheetOf(key: string, youtubeId: string, long: boolean, note: string | null = null): Promise<Sheet> {
  const file = path.join(studyDir(), "sheets", `${youtubeId}.json`);
  if (existsSync(file)) {
    const cached = readJson<{ version?: number; note?: string | null; sheet?: unknown }>(file, {});
    // a sheet from an older prompt, or made for a different question, is decoded again
    if ((cached.version ?? 0) >= SHEET_VERSION && (note == null || cached.note === note)) return cleanSheet(SheetFile.parse(cached).sheet);
  }
  const log = (l: string) => console.error(`${new Date().toISOString().slice(11, 19)} ${youtubeId}: ${l}`);
  const ask = (fps?: number) => generate([{ file_data: { file_uri: `https://www.youtube.com/watch?v=${youtubeId}` }, ...(fps ? { video_metadata: { fps } } : {}) }, { text: promptFor(note) }],
    { key, models: MODELS, json: true, schema: SHEET_SCHEMA, timeoutMs: long ? 420_000 : 240_000, maxTimeouts: 2, log });
  let r;
  try { r = await ask(long ? undefined : FPS); }
  catch (e) {
    // too many frames for the model (a long video): once more at Gemini's default 1 fps
    if (long || !(e instanceof GeminiUnavailable) || e.busy || e.quota) throw e;
    log(`no answer at ${FPS} fps, trying 1 fps`);
    r = await ask();
  }
  const sheet = cleanSheet(parseJson(r.text));
  writeJson(file, { youtubeId, model: r.model, version: SHEET_VERSION, note, decodedAt: new Date().toISOString(), sheet });
  return sheet;
}

async function main() {
  const key = process.env.GEMINI_API_KEY ?? "";
  if (!key || !process.env.DATABASE_URL) { console.log("GEMINI_API_KEY or DATABASE_URL is not set: nothing to do"); return; }
  const prisma = new PrismaClient();
  try {
    const stuck = new Date(Date.now() - 45 * 60_000);
    const todo = await prisma.study.findMany({
      // a study for a channel being deleted is left alone: delete-channel.yml removes it with the channel
      where: { OR: [{ status: "queued" }, { status: "watching", createdAt: { lt: stuck } }, { status: "failed", error: { contains: BUSY_FAILURE } }], forChannel: { status: { in: ["active", "paused", "setup", "review"] } } },
      include: { video: { select: { id: true, title: true, format: true, upload: { select: { youtubeId: true } } } } },
      orderBy: { createdAt: "asc" }, take: PER_RUN,
    });
    console.log(`${todo.length} studies waiting`);
    const started = Date.now();
    const touched = new Set<string>();
    for (const s of todo) {
      if (Date.now() - started > RUN_BUDGET_MS) { console.log("run time used up: the rest wait for the next run"); break; }
      process.env.CHANNEL = s.channelId;   // every path below is the study's own channel
      touched.add(s.channelId);
      await prisma.study.update({ where: { id: s.id }, data: { status: "watching", error: null } });
      try {
        const theirs = await sheetOf(key, s.youtubeId, false, s.note);
        // no title match: the channel's latest published Short, so every study is measured against us
        const mine = s.video ?? await prisma.video.findFirst({
          where: { channelId: s.channelId, status: "published", format: "short", deletedAt: null, upload: { youtubeId: { not: null } } },
          select: { id: true, title: true, format: true, upload: { select: { youtubeId: true } } }, orderBy: { createdAt: "desc" },
        });
        const oursId = mine?.upload?.youtubeId ?? null;
        // our own rendered timeline gives exact measures; Gemini watches ours only when it isn't in the repo
        const tl = mine ? videoFile(ROOT, s.channelId, mine.id, "timeline.json") : null;
        const exact: Partial<Measures> = tl && existsSync(tl) ? measuresFromTimeline(readJson<unknown>(tl, null)) : {};
        const hasExact = Object.keys(exact).length > 0;
        const ours = oursId && !hasExact ? await sheetOf(key, oursId, mine?.format === "long") : null;
        const gaps = hasExact ? measuredGaps(exact, measures(theirs))
          : ours ? gapReport(mine!.id, oursId!, ours, [{ id: s.youtubeId, sheet: theirs }], [], new Date()).gaps : [];
        const BACKLOG = backlogFile();
        const backlog = readJson<{ challengers?: Record<string, unknown>[]; history?: { id: string }[] }>(BACKLOG, {});
        const day = new Date().toISOString().slice(0, 10);
        const applied = whatToApply(s, theirs, gaps, backlog as { challengers?: { id: string }[]; history?: { id: string }[] }, day);
        // techniques → rules on our kit, merged with every earlier study of the channel
        const fresh = toRules({ id: s.id, youtubeId: s.youtubeId, title: s.title }, theirs, kitCatalog(ROOT, s.channelId));
        const rules = mergeRules(readJson<Rule[]>(rulesFile(), []), fresh);
        writeJson(rulesFile(), rules);
        const taken = { challengers: [...(backlog.challengers ?? []) as { id: string }[], ...(applied.challenger ? [applied.challenger] : [])], history: backlog.history };
        const build = buildChallenger(rules, taken, day);
        const added = [applied.challenger, build].filter((c): c is NonNullable<typeof c> => !!c);
        if (added.length && existsSync(BACKLOG)) {
          backlog.challengers = [...(backlog.challengers ?? []), ...added];
          writeJson(BACKLOG, backlog);
        }
        const report = {
          writtenAt: new Date().toISOString(), studyId: s.id, youtubeId: s.youtubeId, title: s.title, channel: s.channel, note: s.note,
          theirs: { artStyle: theirs.artStyle, durationSec: theirs.durationSec, measures: measures(theirs), hook: theirs.hook, techniques: theirs.techniques.length ? theirs.techniques : theirs.whyItWorks,
            shots: theirs.shots.slice(0, 12).map((x) => ({ start: x.start, end: x.end, picture: x.picture })) },
          ours: ours || hasExact ? { videoId: mine!.id, title: mine!.title, matched: s.video ? (s.matchedBy ?? "owner") : "latest", measures: hasExact ? exact : measures(ours!), measuredFrom: hasExact ? "timeline" : "gemini" } : null,
          gaps: gaps.map((g) => ({ key: g.key, label: g.label, ours: g.ours, twins: g.twins, direction: g.direction })),
          applied, writer: applied.writer, answer: theirs.answer,
          rules: fresh.map((r) => ({ id: r.id, name: r.name, area: r.area, when: r.when, how: r.how, kit: r.kit, from: rules.find((m) => m.id === r.id)?.from ?? r.from })), build,
        };
        writeJson(path.join(studyDir(), `${s.id}.json`), report);
        await prisma.study.update({ where: { id: s.id }, data: { status: "done", doneAt: new Date(), report: JSON.parse(JSON.stringify(report)) as Prisma.InputJsonValue } });
        console.log(`${s.id}: learned (${applied.writer.length} for the writer, ${fresh.length} rules${added.length ? `, test ${added.map((c) => c.id).join(" + ")}` : ""})`);
      } catch (e) {
        const quota = e instanceof GeminiUnavailable && e.quota;
        const busy = e instanceof GeminiUnavailable && e.busy;
        const tries = busyRuns(s.error) + 1;
        const retry = quota || (busy && tries < MAX_BUSY_RUNS);
        const why = quota ? "Gemini's free daily quota is used up; it tries again at the next run"
          : busy ? `Gemini was busy (${BUSY_FAILURE}) on ${tries} run${tries === 1 ? "" : "s"}${retry ? "; it tries again at the next run" : ", so it gave up: add the link again later"}`
          : `Gemini couldn't watch it: ${String(e).split("\n").slice(0, 2).join(" ").slice(0, 300)}`;
        // out of quota or busy: back in the queue for the next run; anything else: failed, with the reason on the page
        await prisma.study.update({ where: { id: s.id }, data: { status: retry ? "queued" : "failed", error: why } });
        console.error(`${s.id}: ${why}`);
        if (quota || busy) break;   // Gemini is out or busy for everyone: the rest wait for the next run
      }
    }
    for (const slug of touched) {
      process.env.CHANNEL = slug;
      const DIR = studyDir();
      const reports = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "rules.json").map((f) => readJson<{ writtenAt: string; title: string | null; note?: string | null; answer?: string[] }>(path.join(DIR, f), { writtenAt: "", title: null })) : [];
      const rules = readJson<Rule[]>(rulesFile(), []);
      const answers = reports.filter((r) => r.answer?.length).sort((a, b) => b.writtenAt.localeCompare(a.writtenAt)).map((r) => ({ title: r.title, note: r.note ?? null, answer: r.answer! }));
      if (rules.length || answers.length) writeFileSync(studiedFile(), studiedRulesMarkdown(rules, answers));
    }
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  await main();
}
