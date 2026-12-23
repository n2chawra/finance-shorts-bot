/**
 * The Categories page (owner, 2026-12-12: "how many videos published in which category, which is winning, going
 * forward which will be pushed more"). Two sources:
 *   - Postgres, live: each Short's category (`script.story`), whether it is out or waiting, and its views.
 *   - RepoDoc "categories" (improvement/analysis/categories.json, written by the improver each night through
 *     `python -m improvement.categories`): each category's verdict by the fixed rules, the mix (Shorts per 14), what
 *     the planner makes next (generator/formats.py `due`) and early stops.
 * `buildCategories` joins them; it is pure so the sample data and the database give the same page.
 */
import { z } from "zod";

const num = z.number().nullable().catch(null);
const str = z.string().nullable().catch(null);

const JudgedSchema = z.object({
  name: str, n: z.number().catch(0), medianViews: num, medianStayed: num, medianVsSimilar: num, sharesPer1k: num,
  breakouts: z.number().catch(0), verdict: z.string().catch("pending"), why: z.string().catch(""),
});
const CatalogSchema = z.object({
  id: z.string(), name: str, mix: num, group: str, tier: str, retired: z.boolean().catch(false), retiredWhy: str,
  adsLimited: z.boolean().catch(false), earlyStopOverride: z.boolean().catch(false),
});
const DueSchema = z.object({ id: z.string(), mix: num, count: z.number().catch(0), deficit: z.number().catch(0), blocked: z.boolean().catch(false), why: z.string().catch("") });

/** improvement/analysis/categories.json as the dashboard reads it; a broken or missing file reads as empty. */
export const CategoriesDocSchema = z.object({
  generatedAt: str, since: str, mixSince: str,
  minN: z.number().catch(4), minAgeDays: z.number().catch(3), breakout: z.number().catch(3000),
  rules: z.object({ keep: z.string().catch(""), kill: z.string().catch(""), extend: z.string().catch("") }).nullable().catch(null),
  baseline: z.object({ n: z.number().catch(0), medianViews: num, medianStayed: num }).nullable().catch(null),
  formats: z.record(z.string(), JudgedSchema).catch({}),
  catalog: z.array(CatalogSchema).catch([]),
  due: z.array(DueSchema).catch([]),
  earlyStops: z.record(z.string(), z.string()).catch({}),
});
export type CategoriesDoc = z.infer<typeof CategoriesDocSchema>;
export const parseCategoriesDoc = (v: unknown): CategoriesDoc | null => {
  if (!v || typeof v !== "object") return null;
  const p = CategoriesDocSchema.safeParse(v);
  return p.success ? p.data : null;
};

/** One Short as the page needs it (from the database or the sample). */
export type CategoryVideo = { id: string; title: string; story: string | null; status: string; publishAt: string | null; youtubeId: string | null; views: number | null };

export const VERDICTS = ["keep", "extend", "pending", "kill", "paused", "retired", "untracked"] as const;
export const DIRECTIONS = ["up", "same", "wait", "down", "stop"] as const;

const RowSchema = z.object({
  id: z.string(), name: z.string(), group: str, tier: str, mix: num, retired: z.boolean(),
  published: z.number(), upcoming: z.number(), views: z.number(), medianViews: num,
  best: z.object({ id: z.string(), title: z.string(), views: z.number() }).nullable(),
  lastAt: str,
  verdict: z.enum(VERDICTS), why: z.string(), judgedN: z.number(), breakouts: z.number(),
  share: num,             // planned share of the next Shorts (mix / sum of live mix)
  due: z.object({ count: z.number(), deficit: z.number(), blocked: z.boolean(), why: z.string() }).nullable(),
  nextRank: z.number().nullable(),
  outlook: z.object({ direction: z.enum(DIRECTIONS), text: z.string() }),
});
export type CategoryRow = z.infer<typeof RowSchema>;

export const CategoriesSchema = z.object({
  hasMix: z.boolean(),
  judgedAt: str, since: str, minN: z.number(), minAgeDays: z.number(), breakout: z.number(),
  rules: z.object({ keep: z.string(), kill: z.string(), extend: z.string() }).nullable(),
  baseline: z.object({ n: z.number(), medianViews: num, medianStayed: num }).nullable(),
  totals: z.object({ published: z.number(), upcoming: z.number(), before: z.number() }),
  leader: z.object({ id: z.string(), name: z.string(), judged: z.boolean(), reason: z.string() }).nullable(),
  /** The owner set the final mix and turned testing off (cycle/backlog.json `paused`, kept while research/formats.json is
   * `strict`, owner 2026-12-21): verdicts are shown, but none moves the mix. */
  final: z.object({ since: z.string().nullable(), why: z.string().nullable() }).nullable().default(null),
  rows: z.array(RowSchema),
  old: z.array(RowSchema),
});
export type Categories = z.infer<typeof CategoriesSchema>;

export const MIX_WINDOW = 14;
const WAITING = new Set(["queued", "scheduled", "qa_passed", "rendered"]);
const pretty = (id: string) => id.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
/** A format's long name ("Shape play: what a country's outline…") cut to its short label ("Shape play"). */
export const shortName = (name: string) => name.split(/[:(]/)[0]!.trim() || name;
/** What a format's long name adds after its short label ("Flags: lookalikes and hidden meanings" → "lookalikes and hidden
 *  meanings"; "… like that (famous, odd places only)" → "famous, odd places only"); null when it adds nothing. */
export function nameDetail(name: string): string | null {
  const short = shortName(name);
  if (short === name) return null;
  let rest = name.slice(name.indexOf(short) + short.length).trim().replace(/^:\s*/, "");
  if (rest.startsWith("(") && rest.endsWith(")") && rest.indexOf(")") === rest.length - 1) rest = rest.slice(1, -1).trim();
  return rest || null;
}

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Out on YouTube: published, or scheduled with its time passed. */
export const isOut = (v: CategoryVideo, now: number) =>
  v.status === "published" || (v.status === "scheduled" && !!v.youtubeId && !!v.publishAt && Date.parse(v.publishAt) <= now);

/** The IST day a date falls on, as mixSince is written (an IST date, generator/formats.py `_since`). */
const istDay = (iso: string) => new Date(Date.parse(iso) + 5.5 * 3_600_000).toISOString().slice(0, 10);

type Stats = Pick<CategoryRow, "published" | "upcoming" | "views" | "medianViews" | "best" | "lastAt">;
function statsOf(vs: CategoryVideo[], now: number): Stats {
  const out = vs.filter((v) => isOut(v, now));
  const seen = out.filter((v) => v.views !== null);
  const best = seen.reduce<CategoryVideo | null>((b, v) => (!b || (v.views ?? 0) > (b.views ?? 0) ? v : b), null);
  const last = out.map((v) => v.publishAt).filter((x): x is string => !!x).sort().at(-1) ?? null;
  return {
    published: out.length, upcoming: vs.filter((v) => !isOut(v, now) && WAITING.has(v.status)).length,
    views: seen.reduce((a, v) => a + (v.views ?? 0), 0), medianViews: median(seen.map((v) => v.views!)),
    best: best ? { id: best.id, title: best.title, views: best.views ?? 0 } : null, lastAt: last,
  };
}

const ORDER: Record<CategoryRow["verdict"], number> = { keep: 0, extend: 1, pending: 2, untracked: 3, paused: 4, kill: 5, retired: 6 };

/** Joins the live videos with the improver's verdicts and the planner's mix into the page. */
export function buildCategories(doc: CategoriesDoc | null, videos: CategoryVideo[], now = Date.now(), final: Categories["final"] = null): Categories {
  const shorts = videos.filter((v) => v.story);
  const catalog = doc?.catalog ?? [];
  const hasMix = catalog.some((c) => c.mix !== null && !c.retired);
  const since = doc?.mixSince ?? doc?.since ?? null;
  const inWindow = (v: CategoryVideo) => !since || !hasMix || (v.publishAt ? istDay(v.publishAt) >= since : true);
  const current = shorts.filter(inWindow);
  const byStory = new Map<string, CategoryVideo[]>();
  for (const v of current) byStory.set(v.story!, [...(byStory.get(v.story!) ?? []), v]);

  const live = catalog.filter((c) => !c.retired);
  const mixSum = live.reduce((a, c) => a + (c.mix && c.mix > 0 ? c.mix : 0), 0);
  const due = new Map((doc?.due ?? []).map((d) => [d.id, d]));
  const nextIds = (doc?.due ?? []).filter((d) => !d.blocked && (d.deficit > 0 || (d.mix ?? 0) > 0)).map((d) => d.id);
  const judged = doc?.formats ?? {};
  const stops = doc?.earlyStops ?? {};
  const keepers = Object.entries(judged).filter(([id, j]) => j.verdict === "keep" && !stops[id])
    .sort((a, b) => (b[1].medianViews ?? 0) - (a[1].medianViews ?? 0));
  const bestKeeper = keepers[0] ? shortName(judged[keepers[0][0]]!.name ?? pretty(keepers[0][0])) : null;
  const minN = doc?.minN ?? 4;
  // the owner's rule since 2026-12-14 (improvement/categories.py MIN_AGE_DAYS); the schema's default too
  const minAgeDays = doc?.minAgeDays ?? 3;

  const rowFor = (id: string): CategoryRow => {
    const c = catalog.find((x) => x.id === id);
    const j = judged[id];
    const name = c?.name ?? j?.name ?? pretty(id);
    const st = statsOf(byStory.get(id) ?? [], now);
    const d = due.get(id);
    const mix = c?.mix ?? null;
    let verdict: CategoryRow["verdict"], why: string, outlook: CategoryRow["outlook"];
    const per14 = mix && mix > 0 ? `${+mix.toFixed(1)} of every ${MIX_WINDOW} Shorts` : null;
    if (c?.retired) {
      verdict = "retired"; why = c.retiredWhy ?? "Retired from the mix";
      outlook = { direction: "stop", text: "Not made any more" };
    } else if (stops[id]) {
      verdict = "paused"; why = stops[id]!;
      outlook = { direction: "stop", text: "Paused: its first Shorts stayed under the early-stop floor. Its share moves to the best-proven category" };
    } else if (c?.adsLimited) {
      verdict = "kill"; why = "Marked limited-ads in YouTube Studio";
      outlook = { direction: "stop", text: "Dropped at the next improver run (limited ads)" };
    } else if (!hasMix) {
      verdict = "untracked"; why = "This channel doesn't run the category mix: the planner picks by demand and variety";
      outlook = { direction: "same", text: "Picked by demand, not by a fixed share" };
    } else if (j?.verdict === "keep") {
      verdict = "keep"; why = j.why;
      outlook = j.breakouts > 0
        ? { direction: "up", text: `Pushed more: +1 Short per ${MIX_WINDOW} (taken from the weakest category)${per14 ? `, up from ${per14}` : ""}` }
        : { direction: "same", text: `Kept${per14 ? ` at ${per14}` : ""}` };
    } else if (j?.verdict === "kill") {
      verdict = "kill"; why = j.why;
      outlook = { direction: "down", text: `Dropped at the next improver run; its share goes to ${bestKeeper ?? "the best-proven category"}` };
    } else if (j?.verdict === "extend") {
      verdict = "extend"; why = j.why;
      outlook = { direction: "same", text: `${minN} more Shorts${per14 ? ` at ${per14}` : ""}, then judged again` };
    } else {
      verdict = "pending";
      const n = j?.n ?? 0;
      why = j?.why || `${n} of ${minN} Shorts old enough to judge`;
      outlook = mix === 0 && c?.group === "trial"
        ? { direction: "wait", text: `Trial: shares one slot in ${MIX_WINDOW} with the other trials` }
        : mix === 0
          ? { direction: "stop", text: "No share in the mix: not made for now" }
          : { direction: "wait", text: `Being tested${per14 ? ` at ${per14}` : ""}; judged once ${minN} Shorts are ${minAgeDays}+ days old (${n} so far)` };
    }
    const rank = nextIds.indexOf(id);
    return {
      id, name, group: c?.group ?? null, tier: c?.tier ?? null, mix, retired: !!c?.retired, ...st,
      verdict, why, judgedN: j?.n ?? 0, breakouts: j?.breakouts ?? 0,
      share: mix !== null && mixSum > 0 && !c?.retired ? Math.max(0, mix) / mixSum : null,
      due: d ? { count: d.count, deficit: d.deficit, blocked: d.blocked, why: d.why } : null,
      nextRank: rank >= 0 && !c?.retired ? rank + 1 : null,
      outlook,
    };
  };

  const ids = hasMix
    ? [...live.map((c) => c.id), ...[...byStory.keys()].filter((s) => !live.some((c) => c.id === s))]
    : [...new Set([...byStory.keys(), ...live.map((c) => c.id)])];
  const all = ids.map(rowFor);
  const isOld = (r: CategoryRow) => r.verdict === "retired" || (hasMix && !live.some((c) => c.id === r.id));
  const sort = (a: CategoryRow, b: CategoryRow) => ORDER[a.verdict] - ORDER[b.verdict] || (b.medianViews ?? -1) - (a.medianViews ?? -1) || b.published - a.published;
  const rows = all.filter((r) => !isOld(r)).sort(sort);

  // before the category plan: every older Short by its old category (all time); a category still in the mix keeps only
  // its Shorts from before the plan here, since the main table already counts the rest
  const before = hasMix ? shorts.filter((v) => !inWindow(v)) : [];
  const oldIds = [...new Set([...all.filter(isOld).map((r) => r.id), ...before.map((v) => v.story!)])];
  const old = oldIds.map((id) => {
    const r = rowFor(id);
    const stillMade = !isOld(r);
    const st = statsOf((stillMade ? before : shorts).filter((v) => v.story === id), now);
    const c = catalog.find((x) => x.id === id);
    return { ...r, ...st, verdict: c?.retired || !live.some((x) => x.id === id) ? "retired" as const : r.verdict,
      why: c?.retiredWhy ?? (live.some((x) => x.id === id) ? r.why : "Before the category plan"), share: null, nextRank: null,
      outlook: live.some((x) => x.id === id) ? r.outlook : { direction: "stop" as const, text: "Not made any more" } };
  }).filter((r) => r.published + r.upcoming > 0).sort((a, b) => b.published - a.published);

  // the winner: the best judged keeper, else the best median so far (2+ out), marked as not judged yet
  let leader: Categories["leader"] = null;
  const keeper = rows.filter((r) => r.verdict === "keep").sort((a, b) => (judged[b.id]?.medianViews ?? 0) - (judged[a.id]?.medianViews ?? 0))[0];
  if (keeper) {
    leader = { id: keeper.id, name: keeper.name, judged: true, reason: judged[keeper.id]?.why ?? keeper.why };
  } else {
    const early = rows.filter((r) => r.published >= 2 && r.medianViews !== null).sort((a, b) => b.medianViews! - a.medianViews!)[0];
    if (early) leader = { id: early.id, name: early.name, judged: false,
      reason: `Highest median views so far (${Math.round(early.medianViews!).toLocaleString("en-US")} over ${early.published} Shorts); not judged yet` };
  }

  return {
    hasMix, judgedAt: doc?.generatedAt ?? null, since: hasMix ? since : null,
    minN, minAgeDays, breakout: doc?.breakout ?? 3000,
    rules: doc?.rules ?? null,
    baseline: doc?.baseline ? { n: doc.baseline.n, medianViews: doc.baseline.medianViews, medianStayed: doc.baseline.medianStayed } : null,
    totals: { published: rows.reduce((a, r) => a + r.published, 0), upcoming: rows.reduce((a, r) => a + r.upcoming, 0), before: before.filter((v) => isOut(v, now)).length },
    final: hasMix ? final : null, leader, rows, old,
  };
}

/** What happens next to a category once the owner's mix is final: its share stays as set, whatever its verdict. A retired,
 * early-stopped or limited-ads category keeps its own line. */
export function finalOutlook(r: CategoryRow): CategoryRow["outlook"] {
  if (r.retired || r.verdict === "paused" || r.verdict === "retired" || r.verdict === "untracked" || (r.outlook.direction === "stop" && r.verdict !== "pending")) return r.outlook;
  if (r.mix !== null && r.mix > 0) return { direction: "same", text: `Stays at ${+r.mix.toFixed(1)} of every ${MIX_WINDOW} Shorts: your final mix` };
  if (r.group === "trial") return { direction: "same", text: `Trial: shares one slot in ${MIX_WINDOW} with the other trials, as you set it` };
  return { direction: "stop", text: "Not in your final mix" };
}
