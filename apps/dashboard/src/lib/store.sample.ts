/**
 * In-memory store filled with generated SAMPLE data (reset when the dev server restarts). Used
 * when DATABASE_URL is not set; store.db.ts is the real implementation with the same functions.
 */
import fs from "node:fs";
import path from "node:path";

import { recentAnimation, recentStory } from "./animation";
import { istDay } from "./format";
import { missReason, type HandUpload } from "./hand-uploads";
import type { Analytics, Feedback, FeedbackCreate, ManualUpload, Overview, Run, Settings, Template, Video, VideoAction, VideoDetail, VideoEdit } from "./schemas";
import { mostLoved } from "./schemas";
import { feedIndex, originOf } from "./origin";
import { NO_PICK, canMarkStale, uploadNow } from "./queue-actions";
import { picksToClear } from "./queue-order";
import { windowStart } from "./totals";
import { manualState } from "./youtube-link";

const VERSION = 10; // bump to regenerate the sample data without restarting the server
const IST_OFFSET = "+05:30";
const DAY_MS = 86_400_000;

/** A sample research feed (the real one is improvement/research/topics.json), for each video's "Why this video". */
const SAMPLE_FEED = feedIndex({ topics: [
  { id: "sample-upi-fee", title: "UPI fee talk is everywhere: what a 0.3% fee would cost a shop a year",
    why_now: "Four of this week's top 30 niche Shorts are about UPI fees (120K-410K views each); the news broke yesterday.",
    angle: "One tea stall's year of UPI payments, and the fee taken out of it.",
    demand: { title: "Why UPI is free (and who really pays for it)", views: 2_840_000, url: "https://www.youtube.com/watch?v=sample-upi" },
    sources: ["https://www.npci.org.in/what-we-do/upi/product-statistics", "https://www.youtube.com/watch?v=sample-upi"] },
  { id: "sample-cpi-sept", title: "September inflation: what your savings lost this year",
    reason: "New official inflation figure out this morning; told as the 'traps' format.",
    angle: "A savings account at 3% against 5.5% inflation.",
    demand: { title: "Your savings account is losing you money", views: 1_190_000, url: "https://www.youtube.com/watch?v=sample-cpi" },
    facts: [{ label: "CPI inflation, September", source: "MOSPI", url: "https://mospi.gov.in/sample-cpi" }] },
  { id: "sample-billionaire-stock", title: "Why billionaires never sell their stock",
    why_now: "'Buy, borrow, die' videos are among the niche's most watched this month; money at scale, global.",
    angle: "One founder borrows against shares instead of selling them.",
    demand: { title: "How the rich avoid paying taxes", views: 6_420_000, url: "https://www.youtube.com/watch?v=sample-bbd" } },
] });

type TemplateRow = Pick<Template, "id" | "name" | "description" | "version" | "weight" | "enabled"> & { durationSec: number };
type Store = { version: number; videos: VideoDetail[]; templates: TemplateRow[]; runs: Run[]; settings: Settings; feedback: Feedback[] };

const RETIRED = "Retired: the first engine's template, replaced by the Remotion story templates on 2026-10-17.";
// the first engine's templates: the sample's published history was made with them
const OLD: TemplateRow[] = [
  { id: "two_friends_race", name: "Two friends race", description: RETIRED, version: 2, weight: 1, enabled: false, durationSec: 60 },
  { id: "myth_vs_fact", name: "Myth vs fact", description: RETIRED, version: 1, weight: 1, enabled: false, durationSec: 50 },
  { id: "money_leak_meter", name: "Money leak meter", description: RETIRED, version: 1, weight: 1.2, enabled: false, durationSec: 54 },
  { id: "quiz_countdown", name: "Quiz countdown", description: RETIRED, version: 1, weight: 0.8, enabled: false, durationSec: 48 },
];
const LIVE: TemplateRow[] = [
  { id: "short_story", name: "Short story", description: "A vertical Short (1080×1920, 30–45 s) told in beats by the recurring cast, drawn by Remotion.", version: 1, weight: 1, enabled: true, durationSec: 40 },
  { id: "long_story", name: "Long story", description: "A long video (4–6 min, 1920×1080) told as a story by the recurring cast, drawn by Remotion.", version: 1, weight: 1, enabled: true, durationSec: 300 },
];
const TEMPLATES: TemplateRow[] = [...LIVE, ...OLD];
// public/sample/ only holds the retired templates' art; a live template borrows one or has none
const BORROWED_ART: Record<string, string> = { short_story: "two_friends_race" };
function sampleArt(templateId: string): string | null {
  const dir = OLD.some((t) => t.id === templateId) ? templateId : BORROWED_ART[templateId];
  return dir ? `/sample/${dir}` : null;
}

// [title, category] per template, used round-robin so templates rotate
const TOPICS: Record<string, [string, string][]> = {
  two_friends_race: [
    ["Rahul vs Amit: who retires richer?", "compounding"], ["She started her SIP ten years early", "sip"],
    ["Same salary, very different retirements", "retirement"], ["The cost of waiting five years to invest", "compounding"],
    ["NPS early bird vs late starter", "nps"], ["PPF at twenty-two vs PPF at thirty-two", "ppf"],
    ["Twins, one SIP each, one big difference", "sip"], ["Stop investing at thirty-five and still win?", "compounding"],
    ["Step-up SIP vs flat SIP: the race", "sip"], ["ELSS now or ELSS later?", "tax"], ["Index fund early vs index fund late", "index_funds"],
  ],
  myth_vs_fact: [
    ["Myth: a savings account keeps your money safe", "inflation"], ["Myth: FDs always beat inflation", "fd"],
    ["Myth: you need lakhs to start investing", "sip"], ["Myth: paying the minimum due is fine", "credit_card"],
    ["Myth: gold never loses", "gold"], ["Myth: term insurance is wasted money", "insurance"],
    ["Myth: renting is throwing money away", "home_loan"], ["Myth: a big tax refund is good news", "tax"],
    ["Myth: cash at home is the safest money", "inflation"], ["Myth: no-cost EMI costs nothing", "emi"],
    ["Myth: you can time the market", "index_funds"],
  ],
  money_leak_meter: [
    ["What your food delivery habit really costs", "spending"], ["The daily chai that adds up", "spending"],
    ["Unused subscriptions: the silent leak", "subscriptions"], ["Cab rides vs metro, twenty years later", "spending"],
    ["Weekend shopping, long-term bill", "spending"], ["A new phone every year: the real price", "spending"],
    ["Late fees and penalties add up", "credit_card"], ["Impulse buys on sale days", "spending"],
    ["Eating out twice a week", "spending"], ["The convenience fee nobody notices", "subscriptions"],
    ["Paying for a gym you never visit", "subscriptions"],
  ],
  quiz_countdown: [
    ["Quiz: how much does a small SIP become?", "sip"], ["Quiz: what does this home loan really cost?", "emi"],
    ["Quiz: how fast does money double?", "compounding"], ["Quiz: FD or RD, which pays more?", "fd"],
    ["Quiz: what is this lumpsum worth later?", "compounding"], ["Quiz: how much a month for a crore?", "sip"],
    ["Quiz: the real cost of a car loan", "emi"], ["Quiz: PPF at maturity", "ppf"],
    ["Quiz: what inflation does to a lakh", "inflation"], ["Quiz: the step-up SIP surprise", "sip"],
    ["Quiz: how big should an emergency fund be?", "emergency_fund"],
  ],
};

const PALETTES = ["night", "forest", "plum", "ocean", "ember", "paper"];
const GENRES = ["lofi", "pop", "cinematic", "synthwave", "acoustic"];
const KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const STEP_SECONDS: [string, number][] = [
  ["planner", 42], ["writer", 75], ["number_check", 2], ["fact_review", 58], ["render", 165], ["qa_review", 47], ["ship", 12],
];

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

function publishAt(day: string, time: string): string {
  return new Date(`${day}T${time}:00${IST_OFFSET}`).toISOString();
}

function readScript(templateId: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "..", "..", "examples", `${templateId}.json`), "utf-8"));
  } catch {
    return null;
  }
}

function steps(r: () => number, failAt: string | null): VideoDetail["steps"] {
  let failed = false;
  return STEP_SECONDS.map(([agent, secs]) => {
    if (failed) return { agent, status: "skipped" as const, durationSec: 0, note: null };
    const durationSec = Math.max(1, Math.round(secs * (0.75 + r() * 0.5)));
    if (agent === failAt) {
      failed = true;
      return { agent, status: "failed" as const, durationSec, note: "Rejected after 2 rewrites" };
    }
    return { agent, status: "ok" as const, durationSec, note: null };
  });
}

function build(): Store {
  const r = rng(20261013);
  const now = new Date();
  const today = istDay(now);
  const settings: Settings = {
    uploadTimes: ["07:07", "12:37", "19:07"], trendUploadTimes: [], shortEveryDays: 1, dailyVideoTarget: 3, backlogCap: 30, lengthMinSec: 20, lengthMaxSec: 35,
    longUploadTimes: ["20:07"], longUploadDays: [3, 5], longLengthMinSec: 300, longLengthMaxSec: 400,
    longPerWeek: 2, longBacklogCap: 4,   // the same as workers/lib/settings.ts DEFAULT_SETTINGS (2026-11-03)
    disclaimer: "Illustrative only. Not financial advice.", uploadsPaused: false,
    generationPaused: false, templateWork: { maxPerDay: 1, maxTemplates: 10 },
    alerts: { failedRun: true, failedUpload: true, tokenErrors: true, lowBacklog: true, lowBacklogThreshold: 5 },
    agents: { paused: false, research: true, improver: true, dashboard: true, auditor: true, scout: true, studio: true, monthly: true, reviewer: true, maxActiveExperiments: 5 },
  };
  const scripts = Object.fromEntries(TEMPLATES.map((t) => [t.id, readScript(t.id)]));
  const evening = settings.uploadTimes[settings.uploadTimes.length - 1];   // sample history: one a day at the last slot
  const todaysSlotPassed = now.getTime() >= Date.parse(publishAt(today, evening));
  const nextDay = todaysSlotPassed ? addDays(today, 1) : today;

  const PUBLISHED = 28, QUEUED = 12;
  const total = PUBLISHED + 1 + QUEUED + 2;
  const videos: VideoDetail[] = [];
  for (let i = 0; i < total; i++) {
    // published history from the first engine; everything still to come from the story template
    const tpl = i < PUBLISHED ? OLD[i % OLD.length]! : LIVE[0]!;
    const pool = i < PUBLISHED ? TOPICS[tpl.id]! : Object.values(TOPICS).flat();
    const [title, category] = pool[Math.floor(i / OLD.length) % pool.length]!;
    const id = `v${String(i + 1).padStart(3, "0")}`;
    let status: Video["status"], failReason: string | null = null, failAt: string | null = null;
    let upload: Video["upload"] = null, queuePosition: number | null = null, createdAt: Date;
    const stats: VideoDetail["stats"] = [];

    if (i < PUBLISHED) {
      status = "published";
      const day = addDays(nextDay, -(PUBLISHED - i));
      const at = publishAt(day, evening);
      createdAt = new Date(Date.parse(at) - (3 + r() * 4) * DAY_MS);
      upload = { youtubeId: null, publishAt: at, state: "published", error: null, attempts: i === 9 ? 2 : 1 };
      const reach = (500 + r() * r() * 9000) * tpl.weight * (i === 17 ? 3.2 : 1);
      const pct = 55 + r() * 28;
      // YouTube Analytics lags by a day: stats run from the publish day to yesterday
      const age = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${day}T00:00:00Z`)) / DAY_MS) - 1;
      for (let k = 0; k <= Math.min(age, 27); k++) {
        const views = Math.round(reach * (0.42 * Math.exp(-k / 2.2) + 0.012) * (0.8 + r() * 0.4));
        stats.push({
          day: addDays(day, k), views, likes: Math.round(views * (0.04 + r() * 0.03)), comments: Math.round(views * 0.004 * (0.5 + r())),
          subsGained: Math.round(views * 0.005 * (0.4 + r() * 1.2)), avgViewPct: Math.round(pct * 10) / 10,
        });
      }
    } else if (i === PUBLISHED) {
      status = "scheduled";
      const at = publishAt(nextDay, evening);
      createdAt = new Date(Date.parse(at) - 4.4 * DAY_MS);
      upload = { youtubeId: null, publishAt: at, state: "scheduled", error: null, attempts: 1 };
    } else if (i <= PUBLISHED + QUEUED) {
      status = "queued";
      queuePosition = i - PUBLISHED;
      createdAt = new Date(now.getTime() - (QUEUED + 1 - queuePosition) * 0.3 * DAY_MS - r() * 3_600_000);
    } else if (i === total - 2) {
      status = "failed";
      failAt = "fact_review";
      failReason = "Fact review rejected the script twice: a tax claim did not match the current rules.";
      createdAt = new Date(now.getTime() - 1.3 * DAY_MS);
    } else {
      status = "failed";
      failAt = "qa_review";
      failReason = "QA review: a caption overlaps the chart in scene 5 after 2 re-renders.";
      createdAt = new Date(now.getTime() - 4.2 * DAY_MS);
    }

    const views = stats.reduce((s, x) => s + x.views, 0);
    const art = sampleArt(tpl.id) ?? `/sample/${OLD[0]!.id}`;
    const failedAtQa = failAt === "qa_review", failedAtFact = failAt === "fact_review";
    videos.push({
      id, templateId: tpl.id, topic: { title, category }, status, format: queuePosition === 5 || queuePosition === 9 ? "long" : "short", failReason, title,
      description: `${title}. ${settings.disclaimer} #shorts #personalfinance #${category.replace("_", "")}`,
      tags: ["shorts", "personalfinance", category.replace("_", ""), "india"],
      durationSec: tpl.durationSec,
      style: { palette: PALETTES[Math.floor(r() * PALETTES.length)], genre: GENRES[Math.floor(r() * GENRES.length)], key: KEYS[Math.floor(r() * KEYS.length)], bpm: 80 + Math.floor(r() * 41), voice: id.endsWith("1") ? "af_bella" : id.endsWith("3") ? "hf_alpha" : id.endsWith("7") ? "am_michael" : null,
        // the first in the queue came from a trending feed topic, the third from a news one
        source: queuePosition === 1 ? { feedId: "sample-upi-fee", kind: "trend", feedPriority: "trending", urgent: { level: "trending", until: new Date(now.getTime() + DAY_MS).toISOString().slice(0, 10) } }
          : queuePosition === 3 ? { feedId: "sample-cpi-sept", kind: "news", feedPriority: "high", urgent: null } : null,
        // the animator's grades (since 2026-12-11): the newer half of the samples have them, low, mid and high
        animation: queuePosition !== null && queuePosition % 2 === 1 && queuePosition !== 5 && queuePosition !== 9 ? { score: [5.4, 7.2, 8.6][queuePosition % 3]!, min: [3, 5, 7][queuePosition % 3]!, beats: 12, reworked: [6, 3, 1][queuePosition % 3]!,
          ...(queuePosition === 1 ? { rounds: 2 } : {}) } : null,
        // the story editor's scores (since 2026-12-16): a pass, a clean pass and one shipped at the floor after 3 rounds
        story: queuePosition === 1 || queuePosition === 2 || queuePosition === 4 ? SAMPLE_STORY[queuePosition] : null },
      thumbnailUrl: `${art}/thumbnail.png`, previewUrl: `${art}/preview.png`, fileUrl: `${art}/video.mp4`,
      createdAt: createdAt.toISOString(), queuePosition, upload,
      // the editor ranks the queue (a sample: the third one is its pick)
      editorRank: queuePosition === null ? null : queuePosition === 3 ? 1 : queuePosition < 3 ? queuePosition + 1 : queuePosition,
      editorScore: queuePosition === null ? null : Math.round((queuePosition === 3 ? 8.6 : 8 - queuePosition * 0.4) * 10) / 10,
      editorNote: queuePosition === null ? null : queuePosition === 3
        ? { why: "The strongest hook in the queue: it opens on the question and holds the answer back.", strengths: ["Big-money topic", "Curiosity hook", "Every figure lands on a thing"], risks: ["Payoff line is long"], rankedAt: now.toISOString() }
        : { why: "Solid, but its first frame is weaker than the pick's.", strengths: ["Clear explanation"], risks: ["Personal-budget topic"], rankedAt: now.toISOString() },
      pickedAt: null, pickReason: null, orderLocked: false,
      // the hit and two queued videos came from the feed; the second queued one's topic has since left it
      origin: (() => {
        const feedId = i === 17 ? "sample-billionaire-stock" : queuePosition === 1 ? "sample-upi-fee" : queuePosition === 3 ? "sample-cpi-sept" : queuePosition === 2 ? "sample-gone" : null;
        return originOf(feedId, feedId ? SAMPLE_FEED.get(feedId) : undefined);
      })(),
      totals: stats.length
        ? { views, likes: stats.reduce((s, x) => s + x.likes, 0), comments: stats.reduce((s, x) => s + x.comments, 0), subsGained: stats.reduce((s, x) => s + x.subsGained, 0), avgViewPct: stats[0].avgViewPct, liveAt: null }
        : null,
      script: scripts[tpl.id],
      qaChecks: [
        { checker: "number_check", passed: true, notes: ["All displayed figures recomputed from inputs."] },
        { checker: "fact_review", passed: !failedAtFact, notes: failedAtFact ? ["Tax claim does not match current rules.", "Rewrite 2 repeated the claim."] : ["Claims, Indian context and disclaimer OK."] },
        ...(failedAtFact ? [] : [{ checker: "qa_review" as const, passed: !failedAtQa, notes: failedAtQa ? ["Scene 5: caption overlaps the chart.", "Still present after 2 re-renders."] : ["No overlaps, text sizes OK, length in range."] }]),
      ],
      steps: steps(r, failAt), stats,
    });
  }

  const runs: Run[] = videos.map((v) => {
    const durationSec = v.steps.reduce((s, x) => s + x.durationSec, 0);
    return {
      id: `run-${v.id}`, kind: "video", videoId: v.id, format: v.format, title: v.title, status: v.status === "failed" ? "failed" : "ok",
      startedAt: new Date(Date.parse(v.createdAt) - durationSec * 1000).toISOString(), durationSec,
      error: v.failReason, sessionUrl: null, steps: v.steps,
    };
  });
  [[2.6, "Improve quiz_countdown: larger option cards", true], [9.1, "Build template: money_leak_meter", true], [15.4, "Build template: emi_breakdown (QA failed)", false]].forEach(([ago, title, ok], i) => {
    runs.push({
      id: `run-t${i + 1}`, kind: "template_work", videoId: null, title: title as string, status: ok ? "ok" : "failed",
      startedAt: new Date(now.getTime() - (ago as number) * DAY_MS).toISOString(), durationSec: 540 + i * 95,
      error: ok ? null : "Test video 2 failed QA: text below 44 px in the summary scene.", sessionUrl: null,
      steps: [{ agent: "template_builder", status: "ok", durationSec: 300 + i * 60, note: null }, { agent: "render ×2", status: "ok", durationSec: 190 + i * 20, note: null }, { agent: "qa_review", status: ok ? "ok" : "failed", durationSec: 50 + i * 15, note: null }],
    });
  });
  runs.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const feedback: Feedback[] = [
    { id: "fb1", videoId: null, videoTitle: null, kind: "general", area: "pace", text: "Voice still a little fast in places; keep the explanations clear.", status: "open", response: null, addressedAt: null, createdAt: new Date(now.getTime() - DAY_MS).toISOString() },
  ];
  return { version: VERSION, videos, templates: TEMPLATES.map((t) => ({ ...t })), runs, settings, feedback };
}

const g = globalThis as unknown as { __fsbStore?: Store };
function db(): Store {
  if (g.__fsbStore?.version !== VERSION) g.__fsbStore = build();
  return g.__fsbStore;
}

function summary(v: VideoDetail): Video {
  const { script: _s, qaChecks: _q, steps: _t, stats: _st, ...rest } = v;
  void _s; void _q; void _t; void _st;
  return rest;
}

// the owner's pick first, then the queue order
const queue = (s: Store) => s.videos.filter((v) => v.status === "queued")
  .sort((a, b) => (a.pickedAt ? 0 : 1) - (b.pickedAt ? 0 : 1) || (a.queuePosition ?? 0) - (b.queuePosition ?? 0));

// ---------------- queries ----------------


/** Sample story-editor scores by queue position (manifest `story`, generator/story_review.py). */
const SAMPLE_STORY: Record<number, NonNullable<Video["style"]["story"]>> = {
  1: { score: 8.6, scores: { hook: 9, angle: 9, insight: 8, stakes: 8, surprise: 9, curiosity: 9, specific: 8 }, rounds: 2, verdict: "pass",
    wow: "The fee was never charged to a single customer: banks paid it to each other.", angle: "Who really pays for a 'free' UPI payment" },
  2: { score: 8.1, scores: { hook: 8, angle: 8, insight: 8, stakes: 8, surprise: 8, curiosity: 9, specific: 8 }, rounds: 1, verdict: "pass",
    wow: "Prices rose fastest for the things people buy least often.", angle: null },
  4: { score: 7.3, scores: { hook: 7, angle: 8, insight: 7, stakes: 7, surprise: 7, curiosity: 8, specific: 7 }, rounds: 3, verdict: "ship",
    wow: null, angle: "Why the same tax slab costs two salaries different amounts" },
};

export function getSettings(): Settings {
  return db().settings;
}

export function patchSettings(patch: Partial<Settings>): Settings {
  const s = db();
  s.settings = { ...s.settings, ...patch, alerts: { ...s.settings.alerts, ...patch.alerts }, templateWork: { ...s.settings.templateWork, ...patch.templateWork } };
  return s.settings;
}

export function listVideos(f: { status?: string; template?: string; category?: string; q?: string }): Video[] {
  const q = f.q?.trim().toLowerCase();
  return db().videos
    .filter((v) => (!f.status || v.status === f.status) && (!f.template || v.templateId === f.template) && (!f.category || v.topic.category === f.category))
    .filter((v) => !q || `${v.title} ${v.topic.category} ${v.templateId} ${v.id}`.toLowerCase().includes(q))
    .sort((a, b) => (b.upload?.publishAt ?? b.createdAt).localeCompare(a.upload?.publishAt ?? a.createdAt))
    .map(summary);
}

export function getVideo(id: string): VideoDetail | null {
  return db().videos.find((v) => v.id === id) ?? null;
}

export function listQueue(): Video[] {
  return queue(db()).map(summary);
}

/** What the next routine run will do. Mirrors `state()` in generator/run.py. */
function generationState(s: Store, backlog: number): Overview["generation"] {
  const { backlogCap, generationPaused, templateWork: tw } = s.settings;
  const today = istDay(new Date());
  const templateRunsToday = s.runs.filter((r) => r.kind === "template_work" && istDay(new Date(r.startedAt)) === today).length;
  const mayBuild = templateRunsToday < tw.maxPerDay;
  const full = backlog >= backlogCap;
  const [mode, reason]: [Overview["generation"]["mode"], string] = generationPaused
    ? ["paused", "Generation is paused. Routines do nothing until you resume."]
    : full && mayBuild ? ["template_work", `Backlog has reached the cap of ${backlogCap}, so the next run builds or improves a template.`]
    : full ? ["idle", `Backlog is full and today's template-work limit (${tw.maxPerDay}) is used. The next run does nothing.`]
    : ["video", `Backlog ${backlog} is below the cap of ${backlogCap}, so the next run makes a video.`];
  return {
    mode, reason, templateRunsToday, maxTemplateRunsPerDay: tw.maxPerDay, templates: s.templates.length, maxTemplates: tw.maxTemplates,
    lastRunAt: s.runs[0]?.startedAt ?? null,
  };
}

export function getOverview(): Overview {
  const s = db();
  const counts: Record<string, number> = {};
  for (const v of s.videos) counts[v.status] = (counts[v.status] ?? 0) + 1;
  const next = s.videos.filter((v) => v.status === "scheduled").sort((a, b) => a.upload!.publishAt.localeCompare(b.upload!.publishAt))[0];
  const since = windowStart(istDay(new Date()), 7);   // 7 days, today included
  const recentStats = s.videos.flatMap((v) => v.stats).filter((x) => x.day >= since);
  return {
    source: "sample", counts, backlog: (counts.queued ?? 0), backlogCap: s.settings.backlogCap, uploadsPaused: s.settings.uploadsPaused,
    generation: generationState(s, counts.queued ?? 0),
    nextUpload: next ? { videoId: next.id, title: next.title, publishAt: next.upload!.publishAt, thumbnailUrl: next.thumbnailUrl } : null,
    recentFailures: s.videos.filter((v) => v.status === "failed").sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((v) => ({ videoId: v.id, title: v.title, reason: v.failReason ?? "Unknown", at: v.createdAt })),
    last7: {
      views: recentStats.reduce((a, x) => a + x.views, 0), subsGained: recentStats.reduce((a, x) => a + x.subsGained, 0),
      uploads: s.videos.filter((v) => v.status === "published" && istDay(new Date(v.upload!.publishAt)) >= since).length,
      likes: recentStats.reduce((a, x) => a + x.likes, 0), comments: recentStats.reduce((a, x) => a + x.comments, 0),
    },
    allTime: {
      views: s.videos.flatMap((v) => v.stats).reduce((a, x) => a + x.views, 0), likes: s.videos.flatMap((v) => v.stats).reduce((a, x) => a + x.likes, 0),
      comments: s.videos.flatMap((v) => v.stats).reduce((a, x) => a + x.comments, 0), liveAt: null,
    },
    recent: s.videos.filter((v) => v.status === "published").sort((a, b) => b.upload!.publishAt.localeCompare(a.upload!.publishAt)).slice(0, 4).map(summary),
    animation: recentAnimation(s.videos),
    story: recentStory(s.videos),
  };
}

export function listTemplates(): Template[] {
  const s = db();
  return s.templates.map((t) => {
    const mine = s.videos.filter((v) => v.templateId === t.id);
    const published = mine.filter((v) => v.totals);
    const art = sampleArt(t.id);
    return {
      id: t.id, name: t.name, description: t.description, version: t.version, weight: t.weight, enabled: t.enabled,
      lastUsedAt: mine.map((v) => v.createdAt).sort().at(-1) ?? null,
      videoCount: mine.length, publishedCount: published.length,
      avgViews: published.length ? Math.round(published.reduce((a, v) => a + v.totals!.views, 0) / published.length) : null,
      sampleThumbnailUrl: art ? `${art}/thumbnail.png` : "", sampleVideoUrl: art ? `${art}/video.mp4` : "",
    };
  });
}

export function patchTemplate(id: string, patch: { enabled?: boolean; weight?: number }): Template | null {
  const t = db().templates.find((x) => x.id === id);
  if (!t) return null;
  if (patch.enabled !== undefined) t.enabled = patch.enabled;
  if (patch.weight !== undefined) t.weight = Math.round(patch.weight * 10) / 10;
  return listTemplates().find((x) => x.id === id) ?? null;
}

export function listRuns(): Run[] {
  return db().runs.slice(0, 60);
}

export function getAnalytics(): Analytics {
  const s = db();
  const published = s.videos.filter((v) => v.totals);
  const today = istDay(new Date());
  const byDay = new Map<string, { views: number; subsGained: number; likes: number; comments: number }>();
  for (let k = 28; k >= 1; k--) byDay.set(addDays(today, -k), { views: 0, subsGained: 0, likes: 0, comments: 0 });   // 28 full days ending yesterday
  for (const x of published.flatMap((v) => v.stats)) {
    const d = byDay.get(x.day);
    if (d) { d.views += x.views; d.subsGained += x.subsGained; d.likes += x.likes; d.comments += x.comments; }
  }
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const wd = names.map(() => ({ views: 0, n: 0 }));
  for (const v of published) {
    const i = (new Date(`${istDay(new Date(v.upload!.publishAt))}T00:00:00Z`).getUTCDay() + 6) % 7;
    wd[i].views += v.totals!.views;
    wd[i].n += 1;
  }
  const ranked = published.map((v) => ({ videoId: v.id, title: v.title, templateId: v.templateId, views: v.totals!.views, likes: v.totals!.likes, comments: v.totals!.comments, thumbnailUrl: v.thumbnailUrl }))
    .sort((a, b) => b.views - a.views);
  const views = published.reduce((a, v) => a + v.totals!.views, 0);
  return {
    daily: [...byDay].map(([day, d]) => ({ day, ...d, estimated: false })),
    statsThrough: published.flatMap((v) => v.stats).map((x) => x.day).filter((d) => d < today).sort().at(-1) ?? null,
    weekday: names.map((weekday, i) => ({ weekday, avgViews: wd[i].n ? Math.round(wd[i].views / wd[i].n) : 0, uploads: wd[i].n })),
    top: ranked.slice(0, 5), bottom: ranked.slice(-5).reverse(), loved: mostLoved(ranked),
    totals: {
      views, subsGained: published.reduce((a, v) => a + v.totals!.subsGained, 0), videos: published.length,
      likes: ranked.reduce((a, r) => a + r.likes, 0), comments: ranked.reduce((a, r) => a + r.comments, 0),
      avgViewPct: published.length ? Math.round(published.reduce((a, v) => a + v.totals!.avgViewPct, 0) / published.length * 10) / 10 : 0,
    },
  };
}

// ---------------- mutations ----------------

function renumber(s: Store, ordered: VideoDetail[]): void {
  ordered.forEach((v, i) => { v.queuePosition = i + 1; });
  void s;
}

export function reorderQueue(ids: string[]): Video[] | null {
  const s = db();
  const q = queue(s);
  if (ids.length !== q.length || !q.every((v) => ids.includes(v.id))) return null;
  const ordered = ids.map((id) => q.find((v) => v.id === id)!);
  const unpick = new Set(picksToClear(ordered.map((v) => ({ id: v.id, format: v.format, picked: Boolean(v.pickedAt) }))));
  for (const v of q) { v.orderLocked = true; if (unpick.has(v.id)) Object.assign(v, NO_PICK); }
  renumber(s, ordered);
  return listQueue();
}

export function applyEditorOrder(): Video[] {
  const s = db();
  const q = queue(s).sort((a, b) => (a.editorRank ?? 999) - (b.editorRank ?? 999));
  for (const v of q) v.orderLocked = false;
  renumber(s, q);
  return listQueue();
}

// ---------------- the owner's feedback ----------------

export function listFeedback(videoId?: string): Feedback[] {
  return db().feedback.filter((f) => !videoId || f.videoId === videoId);
}

export function addFeedback(f: FeedbackCreate): Feedback | null {
  const s = db();
  const v = f.videoId ? s.videos.find((x) => x.id === f.videoId) : null;
  if (f.videoId && !v) return null;
  const row: Feedback = { id: `fb${s.feedback.length + 1}`, videoId: f.videoId, videoTitle: v?.title ?? null, kind: f.kind, area: f.area, text: f.text,
    status: "open", response: null, addressedAt: null, createdAt: new Date().toISOString() };
  s.feedback.unshift(row);
  return row;
}

export function setFeedbackStatus(id: string, status: "open" | "addressed"): Feedback | null {
  const f = db().feedback.find((x) => x.id === id);
  if (!f) return null;
  f.status = status;
  f.addressedAt = status === "addressed" ? new Date().toISOString() : null;
  return f;
}

export function openFeedbackCount(): number {
  return db().feedback.filter((f) => f.status === "open").length;
}

export function markUploaded(id: string, m: ManualUpload): { ok: true } | { ok: false; error: string } {
  const s = db();
  const v = s.videos.find((x) => x.id === id);
  if (!v) return { ok: false, error: "Video not found" };
  const youtubeId = m.youtubeId ?? v.upload?.youtubeId ?? null;
  const state = manualState(youtubeId, new Date(m.publishedAt));
  v.status = state;
  v.queuePosition = null;
  v.failReason = null;
  v.upload = { youtubeId, publishAt: m.publishedAt, state, error: null, attempts: v.upload?.attempts ?? 0 };
  renumber(s, queue(s));
  return { ok: true };
}

/** The sample's "Upload by hand" list: queued videos whose pending upload missed its slot (workers/publish.ts). */
export function listHandUploads(): HandUpload[] {
  const now = new Date();
  return db().videos.flatMap((v) => {
    if (!v.upload || (v.status !== "queued" && v.status !== "scheduled")) return [];
    const reason = missReason({ state: v.upload.state, error: v.upload.error, publishAt: new Date(v.upload.publishAt) }, now);
    return reason ? [{ channelId: "geography-maps-geopolitical-mysteries", channelName: "The Why Atlas", slotAt: v.upload.publishAt, reason, error: v.upload.error, video: v }] : [];
  }).sort((a, b) => Date.parse(a.slotAt) - Date.parse(b.slotAt));
}

export function updateVideo(id: string, e: VideoEdit): { ok: true } | { ok: false; error: string } {
  const v = db().videos.find((x) => x.id === id);
  if (!v) return { ok: false, error: "Video not found" };
  if ((e.youtubeId !== undefined || e.publishAt) && !v.upload) return { ok: false, error: "This video is not uploaded yet: use Mark as uploaded" };
  if (e.title !== undefined) v.title = e.title;
  if (e.description !== undefined) v.description = e.description;
  if (e.tags !== undefined) v.tags = e.tags;
  if (v.upload && e.youtubeId !== undefined) v.upload = { ...v.upload, youtubeId: e.youtubeId };
  if (v.upload && e.publishAt) v.upload = { ...v.upload, publishAt: e.publishAt };
  return { ok: true };
}

export function setThumbWinner(id: string, winner: string | null): { ok: true } | { ok: false; error: string } {
  const v = db().videos.find((x) => x.id === id);
  if (!v) return { ok: false, error: "Video not found" };
  if (!v.style.thumbs?.length) return { ok: false, error: "This video has no thumbnails to pick from" };
  v.style = { ...v.style, thumbPick: winner ? { file: winner, at: new Date().toISOString() } : null };
  return { ok: true };
}

export function videoAction(id: string, action: VideoAction, reason?: string): { ok: true } | { ok: false; error: string } {
  const s = db();
  const v = s.videos.find((x) => x.id === id);
  if (!v) return { ok: false, error: "Video not found" };
  const why = reason?.trim() || null;
  const note = (kind: Feedback["kind"], text: string) => s.feedback.unshift({ id: `fb${s.feedback.length + 1}`, videoId: id, videoTitle: v.title, kind, area: null, text,
    status: "open", response: null, addressedAt: null, createdAt: new Date().toISOString() });
  if (action === "pick" || action === "unpick") {
    if (v.status !== "queued") return { ok: false, error: "Only a queued video can be picked" };
    for (const x of s.videos) if (x.format === v.format) { x.pickedAt = null; x.pickReason = null; }
    if (action === "pick") { v.pickedAt = new Date().toISOString(); v.pickReason = why; note("choice", why ?? "Picked for the next upload"); }
    renumber(s, queue(s));
    return { ok: true };
  }
  if (action === "stale") {
    if (!canMarkStale(v.status)) return { ok: false, error: "Only a video waiting to be published can be marked stale" };
    if (!why) return { ok: false, error: "Say why it is stale: the system learns from it" };
    v.status = "rejected"; v.failReason = `Stale (owner): ${why}`; v.queuePosition = null; v.pickedAt = null; v.pickReason = null;
    note("stale", why);
    renumber(s, queue(s));
    return { ok: true };
  }
  if (action === "unstale") {
    if (v.status !== "rejected") return { ok: false, error: "This video is not marked stale" };
    v.status = "queued"; v.failReason = null; v.queuePosition = 999;
    renumber(s, queue(s));
    return { ok: true };
  }
  if (action === "delete") {
    s.videos = s.videos.filter((x) => x.id !== id);
    s.runs = s.runs.map((r) => (r.videoId === id ? { ...r, videoId: null } : r));
    renumber(s, queue(s));
    return { ok: true };
  }
  if (v.status !== "queued") return { ok: false, error: "Only queued videos can be skipped or uploaded" };
  if (action === "skip") {
    Object.assign(v, NO_PICK);
    renumber(s, [...queue(s).filter((x) => x.id !== id), v]);
    return { ok: true };
  }
  if (s.settings.uploadsPaused) return { ok: false, error: "Uploads are paused" };
  Object.assign(v, uploadNow());
  v.upload = { youtubeId: null, publishAt: new Date().toISOString(), state: "pending", error: null, attempts: 0 };
  renumber(s, queue(s));
  return { ok: true };
}
