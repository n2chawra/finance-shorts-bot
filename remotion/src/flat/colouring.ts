/**
 * Map colouring (2026-12-23, for v-20261223-11, "Can you colour Europe with just 3 colours?").
 *
 * Which countries share a land border, read from the Natural Earth topology itself (two countries are neighbours
 * when their outlines share an arc: `topojson-client` `neighbors`), and a colouring of a set of countries in at
 * most `n` colours so that no two neighbours match, found by backtracking (deterministic: the same names, order,
 * fixed colours and `n` always give the same answer). Pure functions, no drawing: a beat reads the colour index of
 * each country and paints it with `WorldMap` `colors`.
 *
 * - `landNeighbours(names)`: { name: [neighbours among names] } at 50m detail.
 * - `colourMap(names, n, { order, fixed })`: { name: colour index 0..n-1 }, or null when no colouring exists.
 * - `stuckAt(names, n, order, fixed)`: colours `order` one by one, each the first colour no coloured neighbour has
 *   (backtracking only inside what is already placed is not done: this is the plain "next crayon" rule a person
 *   uses), and returns the index of the first country left with no colour, with the colours placed before it.
 */
import { neighbors } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world50 from "world-atlas/countries-50m.json";

type Topo = Topology<{ countries: GeometryCollection<{ name: string }> }>;

const adjCache = new Map<string, Record<string, string[]>>();

/** Land neighbours among `names` (Natural Earth names, 50m detail): two countries touch when their outlines share
 * an arc of the topology. Names the data lacks are left out. */
export function landNeighbours(names: string[]): Record<string, string[]> {
  const key = [...names].sort().join("|");
  const hit = adjCache.get(key);
  if (hit) return hit;
  const topo = world50 as unknown as Topo;
  const geoms = topo.objects.countries.geometries;
  const nb = neighbors(geoms as never) as number[][];
  const want = new Set(names.map((n) => n.toLowerCase()));
  const out: Record<string, string[]> = {};
  const nameOf = (i: number): string => ((geoms[i]?.properties ?? {}) as { name?: string }).name ?? "";
  geoms.forEach((_, i) => {
    const name = nameOf(i);
    if (!want.has(name.toLowerCase())) return;
    const list = new Set<string>();
    for (const j of nb[i] ?? []) {
      const other = nameOf(j);
      if (other !== name && want.has(other.toLowerCase())) list.add(other);
    }
    out[name] = [...list].sort();
  });
  adjCache.set(key, out);
  return out;
}

/** A colouring of `names` in at most `n` colours, no two land neighbours alike; `fixed` pins some colours first,
 * `order` is the order countries are tried (default: most neighbours first). Null when none exists. */
export function colourMap(
  names: string[], n: number, opts: { order?: string[]; fixed?: Record<string, number> } = {},
): Record<string, number> | null {
  const adj = landNeighbours(names);
  const present = Object.keys(adj);
  const fixed = opts.fixed ?? {};
  const order = (opts.order ?? [...present].sort((a, b) => (adj[b]?.length ?? 0) - (adj[a]?.length ?? 0) || a.localeCompare(b)))
    .filter((c) => c in adj && !(c in fixed));
  const out: Record<string, number> = { ...fixed };
  const ok = (c: string, col: number) => (adj[c] ?? []).every((o) => out[o] !== col);
  const go = (i: number): boolean => {
    if (i === order.length) return true;
    const c = order[i]!;
    for (let col = 0; col < n; col++) {
      if (!ok(c, col)) continue;
      out[c] = col;
      if (go(i + 1)) return true;
      delete out[c];
    }
    return false;
  };
  return go(0) ? out : null;
}

/** The "next crayon" run: colour `order` one at a time, each country the first of `n` colours no coloured neighbour
 * has, starting from `fixed`. Returns the colours placed and the first country left with none (null if all fit). */
export function stuckAt(
  names: string[], n: number, order: string[], fixed: Record<string, number> = {},
): { colours: Record<string, number>; stuck: string | null; blockers: string[] } {
  const adj = landNeighbours(names);
  const colours: Record<string, number> = { ...fixed };
  for (const c of order) {
    if (!(c in adj) || c in colours) continue;
    const used = new Set((adj[c] ?? []).map((o) => colours[o]).filter((v) => v !== undefined));
    let col = -1;
    for (let k = 0; k < n; k++) if (!used.has(k)) { col = k; break; }
    if (col < 0) return { colours, stuck: c, blockers: (adj[c] ?? []).filter((o) => colours[o] !== undefined) };
    colours[c] = col;
  }
  return { colours, stuck: null, blockers: [] };
}
