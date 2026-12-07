/**
 * Re-maps every channel's study rules (channels/<slug>/study/rules.json) onto its Remotion kit as it is
 * now, and rewrites prompts/studied.md (owner, 2026-12-04). Runs on every Study run (study.yml) and at
 * the end of workers/study.ts, so a piece the improver built for a rule (recorded in
 * channels/<slug>/study/built.json as { "<rule id>": "<PieceName>" }) is in the director's hands by the
 * next video run. With GEMINI_API_KEY, Gemini confirms each match from the pieces' doc comments
 * (name overlap alone matched "exploded view" to Axe); without it the word score decides.
 * `npm run remap-rules [-- --channel <slug>]`
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { type Catalog, type Rule, candidates, kitCatalog, kitPrint, remapRules, studiedRulesMarkdown } from "./lib/apply.ts";

type Judged = Rule & { judged?: string };
import { FREE_MODELS, generate, parseJson } from "./lib/gemini.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const readJson = <T>(file: string, fallback: T): T => { try { return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : fallback; } catch { return fallback; } };

/** Gemini reads each rule and its candidate pieces' doc comments and keeps only pieces that really do it. */
export async function judge(rules: Rule[], catalog: Catalog, key: string): Promise<Rule[]> {
  const open = rules.filter((r) => !r.kit.lack || candidates(r, catalog).length);
  if (!open.length) return rules;
  const items = open.map((r) => ({ id: r.id, technique: `${r.name}: when ${r.when}, ${r.how}`,
    pieces: Object.fromEntries([...new Set([...r.kit.have.filter((h) => catalog.pieces.includes(h)), ...candidates(r, catalog)])].map((p) => [p, catalog.docs?.[p] ?? "(no description)"])) }));
  const prompt = `You map animation techniques onto an existing Remotion component kit. For each item, list ONLY the pieces (from that item's own "pieces", by exact name) that can draw the technique as described, judged by what each piece's description says it draws. A shared word in the name is not enough. If none can, return an empty list. Answer JSON: {"<id>": ["Piece", ...], ...}\n\n${JSON.stringify(items)}`;
  try {
    const r = await generate([{ text: prompt }], { key, models: FREE_MODELS, json: true, timeoutMs: 120_000, rounds: 2 });
    const verdict = parseJson(r.text) as Record<string, unknown>;
    return rules.map((rule) => {
      const v = verdict[rule.id];
      if (!Array.isArray(v)) return rule;
      const ok = v.filter((x): x is string => typeof x === "string" && catalog.pieces.includes(x));
      const abilities = rule.kit.have.filter((h) => !catalog.pieces.includes(h));
      if (ok.length) return { ...rule, kit: { have: [...ok, ...abilities].slice(0, 6), lack: null } };
      const needsPiece = !["sound", "pacing", "hook", "ending"].includes(rule.area);
      if (!needsPiece && abilities.length) return { ...rule, kit: { have: abilities, lack: null } };
      return { ...rule, kit: { have: [], lack: rule.kit.lack ?? `A ${rule.area} piece in remotion/src/${catalog.kit}/ that does "${rule.name}": ${rule.how}`.slice(0, 320) } };
    });
  } catch (e) {
    console.error(`judge: ${String(e).split("\n")[0]}; keeping the word-score mapping`);
    return rules;
  }
}

/** studied.md for a channel: its rules plus the owner's questions and Gemini's answers. */
export function writeStudied(slug: string): void {
  const dir = path.join(ROOT, "channels", slug, "study");
  const reports = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json") && !["rules.json", "built.json"].includes(f))
    .map((f) => readJson<{ writtenAt?: string; title?: string | null; note?: string | null; answer?: string[] }>(path.join(dir, f), {})) : [];
  const rules = readJson<Rule[]>(path.join(dir, "rules.json"), []);
  const answers = reports.filter((r) => r.answer?.length).sort((a, b) => (b.writtenAt ?? "").localeCompare(a.writtenAt ?? ""))
    .map((r) => ({ title: r.title ?? null, note: r.note ?? null, answer: r.answer! }));
  if (rules.length || answers.length) writeFileSync(path.join(ROOT, "channels", slug, "prompts", "studied.md"), studiedRulesMarkdown(rules, answers));
}

export async function remapChannel(slug: string, key = process.env.GEMINI_API_KEY ?? ""): Promise<void> {
  const dir = path.join(ROOT, "channels", slug, "study");
  const file = path.join(dir, "rules.json");
  if (!existsSync(file)) return;
  const catalog = kitCatalog(ROOT, slug);
  const built = readJson<Record<string, string>>(path.join(dir, "built.json"), {});
  const before = readJson<Judged[]>(file, []);
  const print = kitPrint(catalog);
  // a rule Gemini already judged against this same kit keeps that verdict (no repeat calls, and a busy
  // Gemini never swaps a checked mapping for the rougher word score)
  const kept = new Map(before.filter((r) => r.judged === print && !built[r.id]).map((r) => [r.id, r]));
  let rules: Judged[] = remapRules(before, catalog, built).map((r) => kept.get(r.id) ?? r);
  const todo = rules.filter((r) => !built[r.id] && !kept.has(r.id));
  if (key && todo.length) {
    const judged = await judge(todo, catalog, key);
    const ok = judged !== todo;   // judge returns its input unchanged when Gemini didn't answer
    rules = rules.map((r) => { const j = judged.find((x) => x.id === r.id); return j ? { ...j, ...(ok ? { judged: print } : {}) } : r; });
  }
  writeFileSync(file, JSON.stringify(rules, null, 2) + "\n");
  writeStudied(slug);
  const lack = rules.filter((r) => r.kit.lack).length;
  console.log(`${slug}: ${rules.length} rules, ${rules.length - lack} drawable, ${lack} to build`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const i = process.argv.indexOf("--channel");
  const only = i > 0 ? process.argv[i + 1] : null;
  const slugs = only ? [only] : readdirSync(path.join(ROOT, "channels")).filter((s) => !s.startsWith("_") && existsSync(path.join(ROOT, "channels", s, "study", "rules.json")));
  for (const s of slugs) await remapChannel(s);
}
