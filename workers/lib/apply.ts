/**
 * Study → our videos (owner, 2026-12-04). A study's techniques become director rules mapped onto the
 * channel's Remotion kit: what we already have to do it (`kit.have`, the director must use it and the
 * lint checks `params.studied`) and what we must build first (`kit.lack`, a weekly-loop challenger the
 * improver builds behind a flag). Rules live in channels/<slug>/study/rules.json; studied.md is
 * rewritten from them. Pure except kitCatalog, which reads the repo.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { COMPARED, fmtMeasure, median, type Measures, type Sheet } from "./sheets.ts";

export type Area = "map" | "3d" | "figure" | "camera" | "transition" | "text" | "character" | "sound" | "pacing" | "hook" | "ending";
export const AREAS: readonly Area[] = ["map", "3d", "figure", "camera", "transition", "text", "character", "sound", "pacing", "hook", "ending"];
export type Catalog = { kit: string; kits: string[]; pieces: string[]; abilities: string[]; docs?: Record<string, string> };
/** A short fingerprint of what the kit can draw: a rule judged against the same kit is not judged again. */
export const kitPrint = (c: Catalog) => { let h = 0; for (const ch of [...c.pieces, ...c.abilities].join("|")) h = (h * 31 + ch.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
export type RuleFrom = { studyId: string; youtubeId: string; title: string | null; at?: string };
export type Rule = {
  id: string; name: string; when: string; how: string; area: Area;
  from: RuleFrom[];
  kit: { have: string[]; lack: string | null };
};

const KIT_DIRS: Record<string, string> = { flat: "flat", three: "three", doc: "doc", disaster: "disaster" };
/** Things every kit gets from the shared code (remotion/src/fx, captions, the camera and the sound engine). */
const SHARED = ["captions word-by-word", "camera push", "camera pull", "camera pan-left", "camera pan-right", "camera rise", "camera zoom punch",
  "transition cut", "transition whip", "transition wipe", "transition iris", "transition match", "transition zoom-through", "transition fade",
  "sfx on a named event", "music bed ducking", "moments on a spoken word"];

/** Which kits a channel draws with: channel.json look.kits, else look.engine, else flat. */
export function channelKits(look: { engine?: string; kits?: string[] } | undefined): string[] {
  const kits = (look?.kits ?? []).filter((k) => k in KIT_DIRS);
  if (kits.length) return kits;
  if (look?.engine && look.engine in KIT_DIRS) return [look.engine];
  return ["flat"];
}

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) return /^(demo|demos|thumb|fixtures)$/.test(f) ? [] : filesUnder(p);
    return /\.(tsx?|ts)$/.test(f) && !/\.(test|demo)\./.test(f) ? [p] : [];
  });
}

/** Exported React components / pieces (capitalised exports) of a source folder. */
export function exportedPieces(dir: string): string[] {
  const names = new Set<string>();
  for (const f of filesUnder(dir)) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/^export (?:const|function|class) ([A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*)\b/gm)) names.add(m[1]!);
  }
  return [...names].sort();
}

/** The doc comment (or line comments) right above each exported piece: what it draws, in words. */
export function pieceDocs(dir: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of filesUnder(dir)) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/((?:\/\*\*[\s\S]*?\*\/\s*)|(?:(?:\/\/[^\n]*\n\s*)+))?^export (?:const|function|class) ([A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*)\b/gm)) {
      const doc = (m[1] ?? "").replace(/\/\*\*|\*\/|^\s*\*|\/\//gm, " ").replace(/\s+/g, " ").trim();
      if (doc && !out[m[2]!]) out[m[2]!] = doc.slice(0, 400);
    }
  }
  return out;
}

/** What the channel's kit can draw: its pieces and the shared camera/transition abilities. */
export function kitCatalog(root: string, slug: string): Catalog {
  const file = path.join(root, "channels", slug, "channel.json");
  const pack = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { look?: { engine?: string; kits?: string[] } }) : {};
  const kits = channelKits(pack.look);
  if (kits.includes("three") && !kits.includes("disaster") && slug.startsWith("disasters")) kits.push("disaster");
  const pieces = [...new Set(kits.flatMap((k) => exportedPieces(path.join(root, "remotion", "src", KIT_DIRS[k]!))))].sort();
  const docs = Object.assign({}, ...kits.map((k) => pieceDocs(path.join(root, "remotion", "src", KIT_DIRS[k]!)))) as Record<string, string>;
  const abilities = [...SHARED];
  const camera = path.join(root, "remotion", "src", "fx", "camera.tsx");
  if (existsSync(camera)) for (const m of readFileSync(camera, "utf8").matchAll(/"((?:zoom|whip|wipe|iris|match|slide|pan|push|pull|rise)[a-z-]*)"/g)) abilities.push(`fx ${m[1]}`);
  const enters = path.join(root, "remotion", "src", "doc", "Transitions.tsx");
  if (kits.includes("doc") && existsSync(enters)) {
    const m = /ENTERS = \[([^\]]+)\]/.exec(readFileSync(enters, "utf8"));
    for (const k of m?.[1]?.match(/"([a-z-]+)"/g) ?? []) abilities.push(`enter ${k.replaceAll('"', "")}`);
  }
  return { kit: kits[0]!, kits, pieces, abilities: [...new Set(abilities)], docs };
}

/** Pieces we know serve an area, by name pattern (the keyword match below adds the rest). */
const AREA_PIECES: Record<Area, RegExp> = {
  map: /map|border|coast|route|globe|country|state|india|outline|flag|sea|water|region/i,
  "3d": /3d|three|stage|cutaway|explode|place3d|hero|operation|proc|field/i,
  figure: /figure|count|chart|number|label|stat|gauge|meter|tag|dial|instrument/i,
  camera: /camera|view|zoom|pan|push|depth|scalezoom/i,
  transition: /transition|enter|wipe|whip|morph|flash|match|lookmorph/i,
  text: /label|text|headline|caption|tag|annotate|sign|poster|card/i,
  character: /char|cast|face|person|limb|figure3d|character/i,
  sound: /$^/, pacing: /$^/, hook: /$^/, ending: /$^/,
};
const AREA_ABILITIES: Record<Area, RegExp> = {
  map: /$^/, "3d": /$^/, figure: /moments/, character: /$^/,
  camera: /^camera |^fx (push|pull|pan|rise|zoom)/, transition: /^transition |^enter |^fx (whip|wipe|iris|match|slide|zoom-through)/,
  text: /captions/, sound: /sfx|music/, pacing: /moments|^transition cut/, hook: /^camera zoom punch|moments/, ending: /^transition match/,
};

const STOP = new Set("the a an and or of to in on at for with by from as is are it its this that each every one two then into onto when line lines word words beat shot video frame screen their our over under up down out".split(" "));
const words = (s: string) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)));
/** "IndiaMap" → ["india", "map"]. */
const pieceWords = (p: string) => p.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
const slugOf = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** Words in piece names too broad to prove a piece can do a technique (MapLabel doesn't draw a route). */
const GENERIC = new Set("map maps label labels stage view layer state states line number figure figures text frame scene tag block plate ctx kit look core base demo item card cards title main".split(" "));

/** How well a piece fits a technique: a distinctive word of the technique in the piece's name counts 2,
 * one in its doc comment 1. "Axe" for "translate along axes" scored before on a plural; now a name word
 * must match whole and be 4+ letters, and a piece needs 3 (a name word and a doc word, or three doc words). */
export function pieceScore(t: { name: string; how: string }, piece: string, doc = ""): number {
  const w = words(`${t.name} ${t.how}`);
  const strong = (x: string) => x.length >= 4 && !GENERIC.has(x);
  const name = pieceWords(piece).filter((x) => strong(x) && (w.has(x) || w.has(`${x}s`) || (x.endsWith("s") && w.has(x.slice(0, -1))))).length;
  const d = [...words(doc)].filter((x) => strong(x) && w.has(x)).length;
  return 2 * name + d;
}
export const MATCH_SCORE = 3;

/** Our pieces and abilities that can do a technique, best first; honest: nothing close → none. */
export function matchKit(t: { name: string; when: string; how: string; area: Area }, catalog: Catalog): string[] {
  const w = words(`${t.name} ${t.how}`);
  const pieces = catalog.pieces.map((p) => ({ p, s: pieceScore(t, p, catalog.docs?.[p]) })).filter((x) => x.s >= MATCH_SCORE)
    .sort((a, b) => b.s - a.s || Number(AREA_PIECES[t.area].test(b.p)) - Number(AREA_PIECES[t.area].test(a.p))).map((x) => x.p);
  const abilities = catalog.abilities.filter((a) => a.split(" ").slice(1).some((x) => x.split("-").some((y) => y.length > 3 && w.has(y))));
  if (!abilities.length && !pieces.length) abilities.push(...catalog.abilities.filter((a) => AREA_ABILITIES[t.area].test(a)).slice(0, 2));
  return [...new Set(pieces)].slice(0, 5).concat([...new Set(abilities)].slice(0, 3));
}

/** Pieces worth showing a judge for a technique (any overlap), best first. */
export function candidates(t: { name: string; how: string }, catalog: Catalog, n = 8): string[] {
  return catalog.pieces.map((p) => ({ p, s: pieceScore(t, p, catalog.docs?.[p]) })).filter((x) => x.s >= 1).sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.p);
}

/** A rule fits the channel's look: a 3D technique only where the channel draws in 3D. */
export function fitsLook(area: Area, catalog: Catalog): boolean {
  return area !== "3d" || catalog.kits.some((k) => k === "three" || k === "disaster");
}

/** Re-map every rule onto the kit as it is now: a piece the improver built for a rule (study/built.json)
 * wins, the rest are matched again, and rules that don't fit the channel's look are dropped. */
export function remapRules(rules: Rule[], catalog: Catalog, built: Record<string, string> = {}): Rule[] {
  return rules.filter((r) => fitsLook(r.area, catalog)).map((r) => {
    const b = built[r.id];
    if (b && catalog.pieces.includes(b)) return { ...r, kit: { have: [b], lack: null } };
    const have = matchKit(r, catalog);
    const lack = lackOf(r, catalog, have);
    return { ...r, kit: { have: lack ? [] : have, lack } };
  });
}

/** Techniques the kit has no piece for: say concretely what to build. */
function lackOf(t: { name: string; how: string; area: Area }, catalog: Catalog, have: string[]): string | null {
  const pieces = have.filter((h) => catalog.pieces.includes(h));
  const needsPiece = !["sound", "pacing", "hook", "ending"].includes(t.area);
  if (have.length && (pieces.length || !needsPiece)) return null;
  const dir = `remotion/src/${KIT_DIRS[catalog.kit] ?? "flat"}/`;
  return `A ${t.area} piece in ${dir} that does "${t.name}": ${t.how}`.slice(0, 320);
}

/** A study's techniques (fallback: its whyItWorks lines) as kit-mapped rules. */
export function toRules(study: { id: string; youtubeId: string; title: string | null }, sheet: Pick<Sheet, "techniques" | "whyItWorks">, catalog: Catalog, at = new Date().toISOString()): Rule[] {
  const techniques = sheet.techniques?.length ? sheet.techniques.filter((t) => t.how || t.name)
    : (sheet.whyItWorks ?? []).map((w) => ({ id: slugOf(w), name: w.slice(0, 80), when: "any beat it fits", how: w, area: guessArea(w), seenAt: [] as number[] }));
  return techniques.filter((t) => fitsLook((AREAS as readonly string[]).includes(t.area) ? (t.area as Area) : guessArea(`${t.name} ${t.how}`), catalog)).map((t) => {
    const area = (AREAS as readonly string[]).includes(t.area) ? (t.area as Area) : guessArea(`${t.name} ${t.how}`);
    const base = { name: t.name || t.how.slice(0, 80), when: t.when || "any beat it fits", how: t.how || t.name, area };
    const have = matchKit(base, catalog);
    const lack = lackOf(base, catalog, have);
    // `have` means the director can use it today (the lint holds it to that); a rule to build has none
    return { id: t.id || slugOf(base.name), ...base, from: [{ studyId: study.id, youtubeId: study.youtubeId, title: study.title, at }], kit: { have: lack ? [] : have, lack } };
  }).filter((r) => r.id);
}

export function guessArea(s: string): Area {
  const x = s.toLowerCase();
  const hit = ([["map", /map|border|country|route/], ["3d", /3d|render|model|cutaway/], ["figure", /number|figure|stat|chart|count/], ["camera", /camera|zoom|pan|push/],
    ["transition", /transition|cut to|wipe|whip|morph/], ["text", /text|caption|title|label/], ["character", /character|person|face/], ["sound", /sound|music|sfx/],
    ["hook", /hook|first (second|frame)|open/], ["ending", /ending|loop|last/]] as [Area, RegExp][]).find(([, re]) => re.test(x));
  return hit ? hit[0] : "pacing";
}

const CAP = 20;
const latest = (r: Rule) => r.from.reduce((m, f) => (f.at && f.at > m ? f.at : m), "");

/** rules.json keyed by id: the same technique from another study adds to `from`; repeats rank higher. */
export function mergeRules(existing: Rule[], fresh: Rule[]): Rule[] {
  const by = new Map(existing.map((r) => [r.id, { ...r, from: [...r.from] }]));
  for (const r of fresh) {
    const old = by.get(r.id);
    if (!old) { by.set(r.id, r); continue; }
    const seen = new Set(old.from.map((f) => f.studyId));
    // newest wording and kit mapping win (the kit grows); the studies add up
    by.set(r.id, { ...r, from: [...old.from, ...r.from.filter((f) => !seen.has(f.studyId))] });
  }
  return [...by.values()].sort((a, b) => b.from.length - a.from.length || latest(b).localeCompare(latest(a)) || a.id.localeCompare(b.id)).slice(0, CAP);
}

/** The top rule our kit can't draw yet, as a weekly-loop look challenger (null when none or taken). */
export function buildChallenger(rules: Rule[], backlog: { challengers?: { id: string }[]; history?: { id: string }[] }, day: string) {
  const taken = new Set([...(backlog.challengers ?? []), ...(backlog.history ?? [])].map((c) => c.id));
  const r = rules.find((x) => x.kit.lack && !taken.has(`study-${x.id}`));
  if (!r) return null;
  const titles = [...new Set(r.from.map((f) => (f.title ? `"${f.title}"` : f.youtubeId)))].slice(0, 3).join(", ");
  return {
    id: `study-${r.id}`, kind: "look" as const, area: r.area, metric: "heldAfterHook", from: `study ${day}`,
    test: `${r.name}: when ${r.when}, ${r.how}`.slice(0, 300),
    why: `Seen in ${r.from.length} video${r.from.length === 1 ? "" : "s"} the owner picked (${titles}); our kit can't draw it yet.`,
    build: r.kit.lack!, rule: r.id,
  };
}

/** Gaps between our exact measures (from our timeline.json) and theirs; same rules as gapReport. */
export function measuredGaps(ours: Partial<Measures>, theirs: Measures) {
  const gaps: { key: keyof Measures; label: string; ours: string; twins: string; direction: "more" | "less" }[] = [];
  for (const c of COMPARED) {
    const ov = (ours[c.key] ?? null) as number | null;
    const tv = median([theirs[c.key] as number | null].filter((x): x is number => typeof x === "number"));
    const o = ov ?? (c.key === "firstFigureSec" || c.key === "subjectNamedSec" ? (ours.durationSec ?? null) : null);
    if (o == null || tv == null || Math.abs(tv - o) < c.minGap) continue;
    gaps.push({ key: c.key, label: c.label, ours: fmtMeasure(ov, c.unit), twins: fmtMeasure(tv, c.unit), direction: tv > o ? "more" : "less" });
  }
  return gaps;
}

/** The director's studied.md, rebuilt from rules.json every run. */
export function studiedRulesMarkdown(rules: Rule[], answers: { title: string | null; note: string | null; answer: string[] }[]): string {
  const rows = rules.map((r) => {
    const kit = r.kit.have.length ? `Our kit: ${r.kit.have.join(", ")}` : "";
    const lack = r.kit.lack ? `Build first: ${r.kit.lack}` : "";
    return `- **R-${r.id}** (${r.area}, seen in ${r.from.length} stud${r.from.length === 1 ? "y" : "ies"}): when ${r.when}: ${r.how}. ${[kit, lack].filter(Boolean).join(" | ")}`.trimEnd();
  });
  const asked = answers.filter((a) => a.answer.length).slice(0, 3).flatMap((a) => [
    `### ${a.title ?? "a studied video"}${a.note ? ` (owner asked: ${a.note.replace(/\s+/g, " ").slice(0, 200)})` : ""}`, ...a.answer.map((x) => `- ${x}`), ""]);
  return [
    "# Studied: rules from videos the owner picked",
    "",
    "Written by `workers/study.ts` from the dashboard's Study page and `study/rules.json`; never edit by hand.",
    "Each rule is a technique Gemini saw in a video the owner chose, mapped onto our kit. Use the",
    "technique in your own words, cast and pictures: never their words, characters, art or story beat",
    "for beat. A lesson in `lessons.md`, the recipe or a hard rule wins over anything here.",
    "",
    "The director uses a rule with `Our kit` on every beat whose line matches its `when` and records",
    "`params.studied: \"<rule id>\"`; a rule with only `Build first` waits for the improver to build the piece.",
    "",
    "## Rules (most-seen first)",
    "",
    ...(rows.length ? rows : ["- (none yet)"]),
    "",
    ...(asked.length ? ["## Owner asked / Gemini answered", "", ...asked] : []),
  ].join("\n").trimEnd() + "\n";
}
