/**
 * Shot sheets: what a viewer sees and hears in a YouTube video, second by second, written by Gemini
 * as structure (no transcript, no frames, quotes under 15 words), and the measures code computes
 * from them (seconds per picture, when the first figure lands, words a minute…). Used by the Study
 * page (workers/study.ts, owner 2026-11-13): videos the owner links are compared with ours.
 * Checked on 13 Nov 2026: Gemini read 5 of 5 of our own Shorts right against their timeline.json
 * (length within 0.7 s, 86-100% of scene changes, the first line and the first figure).
 */
import { z } from "zod";

// ---------------- the shot sheet ----------------

/** Bumped when the prompt or schema changes: a cached sheet from an older version is decoded again. */
export const SHEET_VERSION = 2;

export const ART_STYLES = ["flat vector animation", "hand-drawn doodle", "3D animation", "kinetic text / motion graphics", "stick figures", "cut-out photos", "live action", "talking head", "stock footage", "mixed"] as const;
export const SHOT_KINDS = ["character", "object", "chart", "text card", "photo", "footage", "map", "person on camera", "mixed"] as const;
export const CAMERAS = ["static", "push in", "pull out", "pan", "zoom punch", "shake", "follow", "zoom-through", "orbit"] as const;
export const TRANSITIONS = ["cut", "whip", "zoom", "morph", "wipe", "fade", "match cut", "zoom-through", "none"] as const;
export const JOBS = ["hook", "promise", "context", "stakes", "reveal", "turn", "payoff", "loop", "cta", "other"] as const;
/** How a thing enters: animated (draw-on … highlight) or just there (pop, cut-in, fade, none). */
export const ENTRANCES = ["draw-on", "grow", "fly-in", "slide", "morph", "build", "count-up", "fill", "highlight", "pop", "fade", "cut-in", "none"] as const;
export type Entrance = (typeof ENTRANCES)[number];
export const TECH_AREAS = ["map", "3d", "figure", "camera", "transition", "text", "character", "sound", "pacing", "hook", "ending"] as const;
export type Area = (typeof TECH_AREAS)[number];
/** Entrances that only appear (not animated in). */
export const STATIC_ENTRANCES = new Set<string>(["pop", "cut-in", "none", "fade"]);
export const ANIMATED = new Set<string>(["flat vector animation", "hand-drawn doodle", "3D animation", "kinetic text / motion graphics", "stick figures", "cut-out photos"]);

const sec = z.coerce.number().min(0);
export const Shot = z.object({
  start: sec, end: sec,
  picture: z.string().max(240),
  kind: z.enum(SHOT_KINDS).catch("mixed"),
  characters: z.coerce.number().int().min(0).catch(0),
  camera: z.enum(CAMERAS).catch("static"),
  transition: z.enum(TRANSITIONS).catch("cut"),
  onScreenText: z.string().max(120).nullish(),
  figureOnScreen: z.boolean().catch(false),
  motion: z.coerce.number().int().min(0).max(3).catch(1),
});
export const Line = z.object({ start: sec, end: sec, words: z.coerce.number().int().min(0), job: z.enum(JOBS).catch("other"), gist: z.string().max(160) });
const cut = (n: number) => z.string().transform((x) => x.slice(0, n));
export const Moment = z.object({
  at: sec,
  word: cut(40).catch(""),
  thing: cut(160).catch(""),
  event: cut(240).catch(""),
  entrance: z.enum(ENTRANCES).catch("none"),
  camera: z.enum(CAMERAS).catch("static"),
});
export type Moment = z.infer<typeof Moment>;
const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
export const Technique = z.object({
  id: z.string().transform(slug).catch(""),
  name: cut(80).catch(""),
  when: cut(200).catch(""),
  how: cut(300).catch(""),
  area: z.enum(TECH_AREAS).catch("pacing"),
  seenAt: z.array(z.coerce.number().min(0)).catch([]),
});
export type Technique = z.infer<typeof Technique>;
/** A list that keeps its good items and drops the bad ones (an old or odd sheet never fails on them). */
const lenient = <T extends z.ZodTypeAny>(item: T, max: number) =>
  z.array(z.unknown()).catch([]).default([]).transform((xs) =>
    xs.flatMap((x) => { const r = item.safeParse(x); return r.success ? [r.data as z.infer<T>] : []; }).slice(0, max));
export const Sheet = z.object({
  durationSec: sec,
  artStyle: z.enum(ART_STYLES).catch("mixed"),
  language: z.string().max(40).catch("unknown"),
  narrator: z.object({ kind: z.enum(["AI voice", "human voice", "none"]).catch("human voice"), pace: z.enum(["slow", "normal", "fast"]).catch("normal") }),
  captions: z.object({ style: z.enum(["word-by-word", "phrase", "sentence", "none"]).catch("none"), position: z.enum(["top", "middle", "bottom", "none"]).catch("none") }),
  music: z.object({ present: z.boolean().catch(false), energy: z.enum(["low", "medium", "high"]).catch("medium") }),
  sfxPerMinute: z.coerce.number().min(0).catch(0),
  hook: z.object({
    firstFrame: z.string().max(240),
    firstLine: z.string().max(140),
    question: z.boolean().catch(false),
    subjectNamedAtSec: sec.nullable().catch(null),
    figureShownAtSec: sec.nullable().catch(null),
    figureSpokenAtSec: sec.nullable().catch(null),
  }),
  shots: z.array(Shot).min(1),
  lines: z.array(Line).default([]),
  ending: z.object({ loops: z.boolean().catch(false), cta: z.string().max(120).nullish(), lastFrame: z.string().max(200).catch("") }),
  whyItWorks: z.array(z.string().max(200)).max(4).default([]),
  answer: lenient(cut(300), 6),
  moments: lenient(Moment, 400),
  techniques: lenient(Technique, 8),
});
export type Sheet = z.infer<typeof Sheet>;

/** Gemini's JSON schema for the sheet (an OpenAPI subset), so the answer always parses. */
const S = (type: string, extra: Record<string, unknown> = {}) => ({ type, ...extra });
const obj = (properties: Record<string, unknown>, required = Object.keys(properties)) => S("OBJECT", { properties, required });
const num = (description?: string, nullable = false) => S("NUMBER", { ...(description ? { description } : {}), ...(nullable ? { nullable: true } : {}) });
const str = (description?: string) => S("STRING", description ? { description } : {});
const en = (values: readonly string[]) => S("STRING", { enum: [...values] });
export const SHEET_SCHEMA = obj({
  durationSec: num(),
  artStyle: en(ART_STYLES),
  language: str(),
  narrator: obj({ kind: en(["AI voice", "human voice", "none"]), pace: en(["slow", "normal", "fast"]) }),
  captions: obj({ style: en(["word-by-word", "phrase", "sentence", "none"]), position: en(["top", "middle", "bottom", "none"]) }),
  music: obj({ present: S("BOOLEAN"), energy: en(["low", "medium", "high"]) }),
  sfxPerMinute: num(),
  hook: obj({
    firstFrame: str("what is on screen at 0:00, concretely"),
    firstLine: str("the first spoken sentence, at most 15 words"),
    question: S("BOOLEAN"),
    subjectNamedAtSec: num("second the person or business the video is about is first named or shown", true),
    figureShownAtSec: num("second the first money figure appears on screen", true),
    figureSpokenAtSec: num("second the first money figure is spoken", true),
  }),
  shots: S("ARRAY", { items: obj({
    start: num(), end: num(), picture: str("what is on screen, at most 20 words"), kind: en(SHOT_KINDS),
    characters: S("INTEGER"), camera: en(CAMERAS), transition: en(TRANSITIONS),
    onScreenText: str("text on screen, at most 8 words, empty if none"), figureOnScreen: S("BOOLEAN"),
    motion: S("INTEGER", { description: "0 still, 1 small moves, 2 clear motion, 3 constant big motion" }),
  }) }),
  lines: S("ARRAY", { items: obj({ start: num(), end: num(), words: S("INTEGER"), job: en(JOBS), gist: str("what this sentence does, at most 12 words, in your own words") }) }),
  ending: obj({ loops: S("BOOLEAN"), cta: str(), lastFrame: str() }),
  whyItWorks: S("ARRAY", { items: str("a technique, at most 25 words") }),
  answer: S("ARRAY", { items: str("a direct, concrete answer to the owner's question (or an animation observation), at most 50 words") }),
  moments: S("ARRAY", { items: obj({
    at: num("second the change lands"), word: str("the spoken word it lands on, at most 3 words"),
    thing: str("what changes on screen, at most 12 words"), event: str("what it does and how, at most 20 words"),
    entrance: en(ENTRANCES), camera: en(CAMERAS),
  }) }),
  techniques: S("ARRAY", { items: obj({
    id: str("short kebab-case name of the technique, e.g. border-draws-on-name"), name: str("at most 8 words"),
    when: str("the kind of spoken line that triggers it, e.g. 'when the line names a count'"),
    how: str("concrete steps with timings a motion designer could rebuild, at most 50 words"),
    area: en(TECH_AREAS), seenAt: S("ARRAY", { items: num() }),
  }) }),
});

export const SHEET_PROMPT = `You are a video editor studying how a YouTube video is made. Watch the whole video, picture and sound.
Return the shot sheet as JSON.

- shots: every shot in order. A new shot starts at every cut, scene change, or big camera move. Times in seconds from the start (decimals allowed). Shots cover the whole video without gaps.
- lines: every spoken sentence in order, with its job in the story and a gist in your own words. Never copy the script.
- hook: what the first frame shows and the first spoken sentence (at most 15 words), and the second the subject is first named, the first money figure first appears on screen, and is first spoken (null if never).
- artStyle: the main look. captions: how spoken words appear as text. music and sfxPerMinute: an estimate.
- ending: whether the last moment leads back into the first (a loop), any call to action, and the last frame.
- whyItWorks: up to 4 techniques a creator could learn from (pace, camera, how numbers appear, story order), not the topic.
- moments: EVERY picture change timed to a spoken word, in order: each spoken noun, figure or place that gets something new on screen. at = the second it lands, word = the word it lands on. entrance = how the thing arrives: draw-on (lines/borders drawn), grow, fly-in, slide, morph (one thing turns into another), build (assembles in parts), count-up, fill (colour spreading), highlight, or pop / cut-in / fade when it just appears without animation; none for a camera-only change. camera = the camera move at that moment (zoom-through flies into a detail, orbit circles a 3D object). Note the lag between word and change when there is one.
- techniques: up to 8 reusable recipes about craft (how things enter, word sync, camera paths and pace, map treatment, 3D materials/lighting/exploded views), never the topic, never their words or characters. when = the kind of line that triggers it; how = steps with timings a motion designer could rebuild; seenAt = seconds where it shows.
- answer: up to 6 direct, concrete answers to the owner's question below (or, with no question, the most useful animation observations).
Be concrete and literal about what is on screen. Use null when unsure of a time.`;

/** Repairs a parsed sheet: times inside the video, shots in order, ends after starts. */
export function cleanSheet(raw: unknown): Sheet {
  const s = Sheet.parse(raw);
  const dur = Math.max(s.durationSec, ...s.shots.map((x) => x.end), ...s.lines.map((x) => x.end), 1);
  const fix = <T extends { start: number; end: number }>(xs: T[]) =>
    xs.map((x) => ({ ...x, start: Math.min(x.start, dur), end: Math.min(Math.max(x.end, x.start), dur) })).sort((a, b) => a.start - b.start);
  const moments = s.moments.map((m) => ({ ...m, at: Math.min(m.at, dur) })).sort((a, b) => a.at - b.at);
  return { ...s, durationSec: dur, shots: fix(s.shots), lines: fix(s.lines), moments };
}

export const isAnimated = (s: Pick<Sheet, "artStyle">) => ANIMATED.has(s.artStyle);

// ---------------- measures ----------------

export type Measures = {
  durationSec: number;
  shots: number;
  secPerShot: number;            // average seconds a picture stays
  cutsFirst3s: number;           // shots that start in the first 3 seconds (after 0)
  firstFigureSec: number | null; // the first money figure, shown or spoken, whichever is first
  subjectNamedSec: number | null;
  figureShare: number;           // share of the video with a money figure on screen
  characterShare: number;        // share with at least one character on screen
  textShare: number;             // share with text on screen
  movingShare: number;           // share of shots with a camera move
  motion: number;                // time-weighted motion 0–3
  wordsPerMin: number | null;
  payoffAt: number | null;       // where the first payoff/reveal line starts, as a share of the video
  hookQuestion: boolean;
  loops: boolean;
  captions: string;
  artStyle: string;
  momentsPerLine: number | null;        // timed picture changes per spoken line
  animatedEntranceShare: number | null; // share of moments animated in (not pop/cut-in/fade/none)
  wordSyncShare: number | null;         // share of spoken lines with at least one moment inside them
  morphShare: number | null;            // morph/build entrances and morph/match/zoom-through transitions, over moments + shots
  momentsPerMin: number | null;
};

/** The animation-craft measures, from moments, lines (start/end) and shot transitions. Null without moments. */
export function craftMeasures(moments: { at: number; entrance: string }[], lines: { start: number; end: number }[], transitions: string[], durationSec: number) {
  if (!moments.length) return { momentsPerLine: null, animatedEntranceShare: null, wordSyncShare: null, morphShare: null, momentsPerMin: null };
  const morphing = moments.filter((m) => m.entrance === "morph" || m.entrance === "build").length
    + transitions.filter((t) => t === "morph" || t === "match cut" || t === "match" || t === "zoom-through").length;
  return {
    momentsPerLine: lines.length ? round(moments.length / lines.length) : null,
    animatedEntranceShare: round(moments.filter((m) => !STATIC_ENTRANCES.has(m.entrance)).length / moments.length),
    wordSyncShare: lines.length ? round(lines.filter((l) => moments.some((m) => m.at >= l.start && m.at <= l.end)).length / lines.length) : null,
    morphShare: round(morphing / (moments.length + transitions.length)),
    momentsPerMin: durationSec > 0 ? round((moments.length / durationSec) * 60, 1) : null,
  };
}

const round = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const share = (s: Sheet, pick: (x: Sheet["shots"][number]) => boolean) =>
  round(s.shots.filter(pick).reduce((a, x) => a + (x.end - x.start), 0) / s.durationSec);

export function measures(s: Sheet): Measures {
  const first = (...xs: (number | null)[]) => { const ok = xs.filter((x): x is number => x != null); return ok.length ? round(Math.min(...ok), 1) : null; };
  const speech = s.lines.length ? Math.max(1, s.lines[s.lines.length - 1]!.end - s.lines[0]!.start) : 0;
  const words = s.lines.reduce((a, l) => a + l.words, 0);
  const payoff = s.lines.find((l) => l.job === "payoff" || l.job === "reveal");
  const weighted = s.shots.reduce((a, x) => a + x.motion * (x.end - x.start), 0) / s.durationSec;
  return {
    durationSec: round(s.durationSec, 1),
    shots: s.shots.length,
    secPerShot: round(s.durationSec / s.shots.length, 2),
    cutsFirst3s: s.shots.filter((x) => x.start > 0.05 && x.start < 3).length,
    firstFigureSec: first(s.hook.figureShownAtSec, s.hook.figureSpokenAtSec),
    subjectNamedSec: s.hook.subjectNamedAtSec == null ? null : round(s.hook.subjectNamedAtSec, 1),
    figureShare: share(s, (x) => x.figureOnScreen),
    characterShare: share(s, (x) => x.characters > 0),
    textShare: share(s, (x) => !!x.onScreenText?.trim()),
    movingShare: round(s.shots.filter((x) => x.camera !== "static").length / s.shots.length),
    motion: round(weighted, 2),
    wordsPerMin: speech && words ? Math.round((words / speech) * 60) : null,
    payoffAt: payoff ? round(payoff.start / s.durationSec) : null,
    hookQuestion: s.hook.question,
    loops: s.ending.loops,
    captions: s.captions.style,
    artStyle: s.artStyle,
    ...craftMeasures(s.moments ?? [], s.lines, s.shots.map((x) => x.transition), s.durationSec),
  };
}

/** The measures we compare, how to say them, and which direction a twin "leads" (for the gap text). */
export const COMPARED: { key: keyof Measures; label: string; unit: "s" | "%" | "" | "wpm"; minGap: number }[] = [
  { key: "secPerShot", label: "seconds per picture", unit: "s", minGap: 0.6 },
  { key: "cutsFirst3s", label: "picture changes in the first 3 s", unit: "", minGap: 1 },
  { key: "firstFigureSec", label: "seconds until the first money figure", unit: "s", minGap: 1 },
  { key: "subjectNamedSec", label: "seconds until the subject is named", unit: "s", minGap: 1 },
  { key: "figureShare", label: "time with a figure on screen", unit: "%", minGap: 0.15 },
  { key: "characterShare", label: "time with a character on screen", unit: "%", minGap: 0.2 },
  { key: "textShare", label: "time with text on screen", unit: "%", minGap: 0.2 },
  { key: "movingShare", label: "shots with a camera move", unit: "%", minGap: 0.2 },
  { key: "motion", label: "motion (0 still – 3 constant)", unit: "", minGap: 0.5 },
  { key: "wordsPerMin", label: "spoken words a minute", unit: "wpm", minGap: 20 },
  { key: "payoffAt", label: "where the payoff lands", unit: "%", minGap: 0.15 },
  { key: "durationSec", label: "length", unit: "s", minGap: 6 },
  { key: "momentsPerLine", label: "picture changes timed to words, per spoken line", unit: "", minGap: 0.5 },
  { key: "animatedEntranceShare", label: "things animated in (drawn, grown, morphed) rather than just appearing", unit: "%", minGap: 0.15 },
  { key: "wordSyncShare", label: "spoken lines with a change landing on a word", unit: "%", minGap: 0.15 },
  { key: "morphShare", label: "changes that morph or build from what was there", unit: "%", minGap: 0.15 },
  { key: "momentsPerMin", label: "timed picture changes a minute", unit: "", minGap: 4 },
];

export const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export const fmtMeasure = (v: number | null, unit: string) =>
  v == null ? "never" : unit === "%" ? `${Math.round(v * 100)}%` : unit === "s" ? `${round(v, 1)} s` : unit === "wpm" ? `${Math.round(v)}` : `${round(v, 1)}`;

// ---------------- comparison (one of our videos against the studied ones) ----------------

export type Drop = { at: number; drop: number };
export type Gap = { key: keyof Measures; label: string; ours: string; twins: string; agree: number; of: number; direction: "more" | "less" };
export type GapReport = {
  videoId: string; youtubeId: string; writtenAt: string; twins: string[];
  ours: Measures; twinsMedian: Partial<Record<keyof Measures, number | null>>;
  gaps: Gap[]; atDrops: { at: number; drop: number; ours: string; twins: string[] }[]; summary: string;
};

/** The shot on screen at second `t`. */
export const shotAt = (s: Sheet, t: number) => s.shots.find((x) => t >= x.start && t < x.end) ?? s.shots[s.shots.length - 1]!;

export function gapReport(videoId: string, youtubeId: string, ours: Sheet, twins: { id: string; sheet: Sheet }[], drops: Drop[], now: Date): GapReport {
  const om = measures(ours);
  const tm = twins.map((t) => measures(t.sheet));
  const twinsMedian: GapReport["twinsMedian"] = {};
  const gaps: Gap[] = [];
  for (const c of COMPARED) {
    const ov = om[c.key] as number | null;
    const tv = tm.map((m) => m[c.key] as number | null);
    const known = tv.filter((x): x is number => typeof x === "number");
    const med = median(known);
    twinsMedian[c.key] = med == null ? null : round(med, 2);
    // "never" (null) for a figure/subject time counts as later than any time
    const o = ov ?? (c.key === "firstFigureSec" || c.key === "subjectNamedSec" ? om.durationSec : null);
    if (o == null || med == null || !known.length) continue;
    if (Math.abs(med - o) < c.minGap) continue;
    const direction = med > o ? "more" : "less";
    const agree = known.filter((x) => (direction === "more" ? x > o : x < o)).length;
    if (agree / known.length < 0.66) continue;
    gaps.push({ key: c.key, label: c.label, ours: fmtMeasure(ov, c.unit), twins: fmtMeasure(med, c.unit), agree, of: known.length, direction });
  }
  const atDrops = drops.filter((d) => d.drop >= 0.1).sort((a, b) => b.drop - a.drop).slice(0, 3).map((d) => ({
    at: d.at, drop: d.drop,
    ours: describeShot(shotAt(ours, d.at)),
    twins: twins.map((t) => describeShot(shotAt(t.sheet, Math.min(d.at, t.sheet.durationSec - 0.01)))),
  }));
  const top = gaps.slice(0, 4).map((g) => `${g.label}: ours ${g.ours}, winners ${g.twins} (${g.agree} of ${g.of})`);
  const firstDrop = atDrops[0];
  const summary = [
    top.length ? `Where the winners differ: ${top.join("; ")}.` : "No clear difference in the measures.",
    firstDrop ? `Our biggest drop (${Math.round(firstDrop.drop * 100)}% at ${firstDrop.at} s) was on: ${firstDrop.ours}.` : "",
  ].filter(Boolean).join(" ");
  return { videoId, youtubeId, writtenAt: now.toISOString(), twins: twins.map((t) => t.id), ours: om, twinsMedian, gaps, atDrops, summary };
}

export function describeShot(x: Sheet["shots"][number]): string {
  const bits = [x.picture, x.onScreenText ? `text "${x.onScreenText}"` : "", x.camera !== "static" ? x.camera : "", x.figureOnScreen ? "figure on screen" : ""].filter(Boolean);
  return bits.join(" · ").slice(0, 200);
}

// ---------------- our side, exactly, from a rendered timeline.json ----------------

const ENTRANCE_WORDS: [Entrance, RegExp][] = [
  ["morph", /\b(morph|turns? into|becomes?|transforms?|reshap)/i],
  ["build", /\b(builds?|assembl|stacks?|piece by piece|layers?)\b/i],
  ["draw-on", /\b(draws?|drawn|traces?|writes?|sketch|inks?|strokes?)\b/i],
  ["count-up", /\b(counts? up|ticks? up|tick|tally|counter|rolls? up|climbs? to)\b/i],
  ["fill", /\b(fills?|floods?|spreads?|colou?rs? in|shades?|pours?)\b/i],
  ["grow", /\b(grows?|rises?|swells?|expands?|scales? up|inflates?|stretch|lengthens?|widens?)\b/i],
  ["fly-in", /\b(fl(y|ies)|swoops?|drops?|lands?|falls?|shoots?|launch)/i],
  ["slide", /\b(slides?|rolls?|flows?|moves?|marches?|walks?|steps?|drives?|sails?|travels?|crawls?|creeps?|slips?)\b/i],
  ["highlight", /\b(glows?|highlights?|pulses?|flashes?|lights? up|blinks?|circles?|underlin|rings?)\b/i],
  ["fade", /\b(fades?|dissolves?)\b/i],
  ["pop", /\b(pops?|appears?|snaps?|stamps?|slams?)\b/i],
];
/** Our moment text ("the Neman draws itself down the map") → the nearest entrance kind; camera-only lines → none. */
export function entranceOf(what: string): Entrance {
  for (const [e, re] of ENTRANCE_WORDS) if (re.test(what)) return e;
  return "none";
}

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);

/**
 * The craft measures and pace of one of OUR rendered videos, read exactly from its timeline.json
 * (renderer/timeline/build.py): beats are shots and spoken lines, `params.moments` are the timed
 * changes (their `at` names an event in `beat.events`, frames from the beat start), `voice.words`
 * the spoken words. Unknown shape → {}.
 */
export function measuresFromTimeline(timeline: unknown): Partial<Measures> {
  try {
    if (!isObj(timeline) || !Array.isArray(timeline.beats)) return {};
    const fps = n(timeline.fps) ?? 30;
    const beats = timeline.beats.filter(isObj);
    if (!beats.length) return {};
    const total = n(timeline.durationInFrames) ?? Math.max(...beats.map((b) => (n(b.from) ?? 0) + (n(b.frames) ?? 0)));
    const durationSec = total / fps;
    if (!(durationSec > 0)) return {};
    const moments: { at: number; entrance: string }[] = [];
    const lines: { start: number; end: number }[] = [];
    let words = 0, firstWord = Infinity, lastWord = -Infinity;
    for (const b of beats) {
      const from = n(b.from) ?? 0, frames = n(b.frames) ?? 0;
      const events = isObj(b.events) ? b.events : {};
      const voice = isObj(b.voice) ? b.voice : null;
      const say = typeof b.say === "string" ? b.say.trim() : "";
      if (say || (voice && Array.isArray(voice.words) && voice.words.length)) lines.push({ start: from / fps, end: (from + frames) / fps });
      if (voice && Array.isArray(voice.words)) {
        const vs = (from + (n(voice.start) ?? 0)) / fps;
        for (const w of voice.words.filter(isObj)) {
          words++;
          firstWord = Math.min(firstWord, vs + (n(w.s) ?? 0));
          lastWord = Math.max(lastWord, vs + (n(w.e) ?? n(w.s) ?? 0));
        }
      }
      const params = isObj(b.params) ? b.params : {};
      for (const m of Array.isArray(params.moments) ? params.moments.filter(isObj) : []) {
        const at = typeof m.at === "string" ? n(events[m.at]) : n(m.at);
        const offset = at ?? (n(m.sec) != null ? n(m.sec)! * fps : null);
        if (offset == null) continue;
        moments.push({ at: (from + offset) / fps, entrance: entranceOf(String(m.what ?? m.event ?? "")) });
      }
    }
    moments.sort((a, b) => a.at - b.at);
    const transitions = beats.slice(1).map((b) => String(b.transition ?? "cut"));
    const speech = lastWord - firstWord;
    return {
      durationSec: round(durationSec, 1),
      shots: beats.length,
      secPerShot: round(durationSec / beats.length, 2),
      wordsPerMin: words && speech > 0 ? Math.round((words / Math.max(1, speech)) * 60) : null,
      ...craftMeasures(moments, lines, transitions, durationSec),
    };
  } catch {
    return {};
  }
}
