/**
 * The world sized by a number (2026-12-08, for the geography channel's `world_rule` LONG videos only: "what if every
 * country ___", "the world sized by ___"). Inside a `WorldMap`, framed on a region for most of the beat (owner: close
 * on the place, big labels and flags; the whole world only briefly, as the reveal):
 *
 *   <SizedBy data={params.table} k={m.lerp([f0, f1], [0, 1])} labels={params.movers} />
 *
 * Each country of the table (the script's sourced `tables`, "@table.<name>") is scaled about its own middle so that
 * its area on the map follows its share of the table's total: a country with 18% of the world's people but 2% of its
 * land grows to three times across, one with 2% of the people and 11% of the land shrinks to under half. It is a
 * resize in place, not a contiguous cartogram: countries keep their places and outlines, neighbours may overlap
 * (growers are drawn over shrinkers) and a ghost of each true outline stays dashed under it.
 *
 * The scale factors are geometry (square root of value share ÷ land share, the land measured from the map's own
 * outlines); every figure on screen is the table's `text` (Python's shown strings). `factors` (from params) replaces
 * the computed ones when Python supplies them.
 */
import React, { useId, useMemo } from "react";
import { geoArea, geoCentroid } from "d3-geo";
import type { Feature, Geometry, Position } from "geojson";
import { INK, STROKE, shade, useFrameSize } from "./kit";
import { life, useClock } from "./life";
import { FlagArt, hasFlag } from "./flags";
import { country, useMap } from "./map";
import { shortName, type TableData } from "./choropleth";
import { textWidth } from "../design/fit";
import { labelZone } from "./zone";
import { ShapeFace, moodForFactor } from "./faces";

type Country = Feature<Geometry, { name: string }>;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/**
 * Each country's linear scale so its map area follows its share of the table's total: √((value ÷ Σ values) ÷ (land ÷
 * Σ land)) over the countries that have a number. Capped to [1 / cap, cap] (default 12: only microstates reach it).
 */
export function sizeFactors(data: TableData, cap = 12): Record<string, number> {
  const rows: { name: string; v: number; a: number }[] = [];
  for (const [name, v] of Object.entries(data.values)) {
    if (typeof v !== "number" || !(v > 0)) continue;
    const c = country(name, "110m") ?? country(name, "50m");
    if (!c) continue;
    const a = geoArea(c);
    if (a > 0 && a < 2 * Math.PI) rows.push({ name, v, a });
  }
  const V = rows.reduce((s, r) => s + r.v, 0), A = rows.reduce((s, r) => s + r.a, 0);
  const out: Record<string, number> = {};
  for (const r of rows) out[r.name] = Math.min(cap, Math.max(1 / cap, Math.sqrt((r.v / V) / (r.a / A))));
  return out;
}

/** The names of the `n` biggest movers (largest change in size, either way), optionally only among `among`. */
export function biggestMovers(factors: Record<string, number>, n: number, among?: string[]): string[] {
  const keep = among ? new Set(among) : null;
  return Object.entries(factors).filter(([name]) => !keep || keep.has(name))
    .sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1]))).slice(0, n).map(([name]) => name);
}

/** A country's polygons, each with the point it scales about: the main piece's middle, or a far piece's own middle
 * (an overseas island group doesn't swing across the ocean when its country grows). */
function pieces(c: Country): { poly: Position[][]; pivot: [number, number] }[] {
  const g = c.geometry;
  const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  if (!polys.length) return [];
  const areas = polys.map((p) => geoArea({ type: "Polygon", coordinates: p }));
  const main = areas.indexOf(Math.max(...areas));
  const mainC = geoCentroid({ type: "Polygon", coordinates: polys[main]! }) as [number, number];
  const mainR = Math.sqrt(areas[main]! / Math.PI) * (180 / Math.PI);   // the main piece's radius in degrees
  return polys.map((p) => {
    const pc = geoCentroid({ type: "Polygon", coordinates: p }) as [number, number];
    const far = Math.hypot(pc[0] - mainC[0], pc[1] - mainC[1]) > Math.max(6, mainR * 2.2);
    return { poly: p, pivot: far ? pc : mainC };
  });
}

/** The colour for a factor: warm when it grows, cool when it shrinks, stronger the more it changes. */
function changeColor(f: number, grow: string, shrink: string, land: string): string {
  const s = clamp01(Math.abs(Math.log(f)) / Math.log(4));
  return mix(land, f >= 1 ? grow : shrink, 0.35 + 0.65 * s);
}
function mix(a: string, b: string, k: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * k).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * The table's countries resized in place as `k` goes 0 → 1 (true size → sized by the number), each easing on its own
 * slightly staggered clock (`stagger`, a share of the move; the biggest changes go first), its border staying crisp.
 * Where a country stood, the map shows `sea` under a dashed `ghost` of its true outline. Colours: `color` "change"
 * (default: warm growers, cool shrinkers, by how much) or a single `fill`. `labels` (names, from params) get a plate
 * once they have grown: flag, short name and the table's shown value (`data.text`), kept in the frame and above the
 * captions. `hit` punches the labels; `out` fades the whole layer back to the plain map. `only` limits the resize to
 * some countries (a regional shot keeps the rest true size and plain).
 */
export const SizedBy: React.FC<{
  data: TableData; k?: number; factors?: Record<string, number>; cap?: number; stagger?: number; only?: string[];
  color?: "change" | "fill"; fill?: string; grow?: string; shrink?: string; land?: string; sea?: string; ghost?: number;
  labels?: string[]; labelSize?: number; hit?: number; out?: number; detail?: "110m" | "50m";
  /** faces on the resized countries (all, or these names): a grin as it grows, a frown as it shrinks (faces.tsx);
   * none on a country too small on screen */
  faces?: boolean | string[]; faceMax?: number;
  /** these countries' resized shapes painted in their flags (clipped to the shape, under the ink outline), faded in by
   * `flagK` 0..1: the subject of a line reads by name at a glance, not only by its colour (2026-12-24, v-20261224-12) */
  flags?: string[]; flagK?: number;
}> = ({
  data, k = 1, factors: given, cap = 12, stagger = 0.3, only, color = "change", fill = "#f2b544", grow = "#e8453c", shrink = "#3a7fd5",
  land = "#e9dcc1", sea = "#8ec5e0", ghost = 0.5, labels = [], labelSize = 46, hit, out, detail = "110m", faces = false, faceMax = 150, flags = [], flagK = 1,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { proj, path } = useMap();
  const { t, fps } = useClock();
  const { w: fw, h: fh } = useFrameSize();
  const factors = useMemo(() => given ?? sizeFactors(data, cap), [given, data, cap]);
  const keep = only ? new Set(only) : null;
  const names = Object.keys(factors).filter((n) => !keep || keep.has(n));
  // the order each starts moving: biggest change first
  const rank = useMemo(() => new Map(biggestMovers(factors, Infinity).map((n, i, a) => [n, a.length > 1 ? i / (a.length - 1) : 0])), [factors]);
  const shapes = useMemo(() => names.map((n) => ({ name: n, c: country(n, detail) })).filter((x): x is { name: string; c: Country } => !!x.c), [names.join("|"), detail]);   // eslint-disable-line react-hooks/exhaustive-deps
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.5)) : 1;
  if (k <= 0 || fade <= 0) return null;
  const items = shapes.map(({ name, c }) => {
    const f = factors[name]!;
    const r = rank.get(name) ?? 0;
    const kk = smooth((clamp01(k) * (1 + stagger) - r * stagger));
    const s = Math.exp(Math.log(f) * kk);   // true size (1) → sized (f), even on a log curve
    const parts = pieces(c).map((pc) => {
      const g = { type: "Polygon" as const, coordinates: pc.poly };
      const d = path(g) ?? "";
      const pv = proj(pc.pivot);
      return { d, pv, b: path.bounds(g) };
    }).filter((p) => p.d && p.pv);
    const col = color === "change" ? changeColor(f, grow, shrink, land) : fill;
    return { name, c, f, s, kk, parts, col, d: path(c) ?? "" };
  });
  // shrinkers first, growers drawn over them
  const order = [...items].sort((a, b) => a.s - b.s);
  const cover = clamp01(k * 4);
  return (
    <g opacity={fade}>
      {/* the true places, emptied to sea with a dashed ghost of each outline */}
      {items.map((it) => <path key={`c${it.name}`} d={it.d} fill={sea} stroke={sea} strokeWidth={STROKE * 0.8} strokeLinejoin="round" opacity={cover} />)}
      {ghost > 0 ? items.map((it) => <path key={`g${it.name}`} d={it.d} fill="none" stroke={shade(sea, -0.4)} strokeWidth={3} strokeDasharray="9 8" opacity={ghost * cover} data-probe="skip" />) : null}
      {order.map((it) => (
        <g key={`s${it.name}`}>
          {it.parts.map((p, i) => {
            const [px, py] = p.pv!;
            const tr = `translate(${px} ${py}) scale(${it.s}) translate(${-px} ${-py})`;
            return (
              <g key={i}>
                <path d={p.d} transform={`translate(5 7) ${tr}`} fill={INK} opacity={0.22} />
                <path d={p.d} transform={tr} fill={it.col} stroke={INK} strokeWidth={STROKE * 0.55} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                {flagK > 0 && flags.includes(it.name) && hasFlag(it.name) ? (() => {
                  const id = `sbf${uid}${it.name.replace(/[^a-zA-Z0-9]/g, "")}${i}`;
                  const [[bx0, by0], [bx1, by1]] = p.b;
                  if (!(bx1 - bx0 > 1 && by1 - by0 > 1)) return null;
                  return (
                    <g transform={tr} opacity={Math.min(1, flagK)}>
                      <defs><clipPath id={id}><path d={p.d} /></clipPath></defs>
                      <g clipPath={`url(#${id})`}><FlagArt name={it.name} x={bx0} y={by0} w={bx1 - bx0} h={by1 - by0} cover /></g>
                      <path d={p.d} fill="none" stroke={INK} strokeWidth={STROKE * 0.55} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    </g>
                  );
                })() : null}
              </g>
            );
          })}
        </g>
      ))}
      {faces !== false ? order.filter((it) => faces === true || (faces as string[]).includes(it.name)).map((it) => {
        // the face rides the main piece's middle (the point it scaled about) and grows with it
        const main = pieces(it.c).reduce<{ poly: Position[][]; pivot: [number, number] } | null>((a, b) => (!a || geoArea({ type: "Polygon", coordinates: b.poly }) > geoArea({ type: "Polygon", coordinates: a.poly }) ? b : a), null);
        if (!main) return null;
        const pv = proj(main.pivot);
        const [[x0, y0], [x1, y1]] = path.bounds({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: main.poly } });
        const sz = Math.min(faceMax, Math.min(x1 - x0, y1 - y0) * 0.55 * it.s);
        if (!pv || !isFinite(sz) || sz < 46) return null;
        return <ShapeFace key={`fc${it.name}`} x={pv[0]} y={pv[1]} s={sz} mood={it.kk > 0.5 ? moodForFactor(it.f) : "neutral"} hit={hit} seed={`sb-${it.name}`} />;
      }) : null}
      {(() => {
        const plates = placePlates(labels.map((n) => {
          const it = items.find((x) => x.name === n);
          if (!it || !it.parts.length) return null;
          const lk = clamp01((it.kk - 0.75) / 0.12);
          if (lk <= 0) return null;
          // the plate sits on the main piece's middle, which is where it scaled about
          const main = pieces(it.c);
          const mc = main.length ? proj(main.reduce((a, b) => (geoArea({ type: "Polygon", coordinates: b.poly }) > geoArea({ type: "Polygon", coordinates: a.poly }) ? b : a)).pivot) : null;
          if (!mc) return null;
          const text = data.text?.[n];
          const spot: PlateSpot = { name: n, text, up: it.f >= 1, x: mc[0], y: mc[1], ax: mc[0], ay: mc[1], k: lk, ...plateSize(n, text, labelSize) };
          return spot;
        }).filter((x): x is PlateSpot => x !== null), labelZone(fw, fh));
        return (
          <g>
            {/* stems first (from a country to its plate when the plate had to move off it), then every plate over them */}
            {plates.map((pl) => Math.hypot(pl.x - pl.ax, pl.y - pl.ay) > Math.min(pl.bw, pl.bh) * 0.5 ? (
              <g key={`st${pl.name}`} opacity={pl.k}>
                <line x1={pl.ax} y1={pl.ay} x2={pl.x} y2={pl.y} stroke={INK} strokeWidth={10} strokeLinecap="round" />
                <line x1={pl.ax} y1={pl.ay} x2={pl.x} y2={pl.y} stroke="#ffd84a" strokeWidth={4} strokeLinecap="round" />
                <circle cx={pl.ax} cy={pl.ay} r={10} fill="#ffd84a" stroke={INK} strokeWidth={4} />
              </g>
            ) : null)}
            {plates.map((pl) => <MoverPlate key={`l${pl.name}`} name={pl.name} text={pl.text} up={pl.up} x={pl.x} y={pl.y} k={pl.k} hit={hit} size={labelSize} />)}
          </g>
        );
      })()}
    </g>
  );
};

type PlateSpot = { name: string; text?: string; up: boolean; x: number; y: number; k: number; bw: number; bh: number; /** the country's middle */ ax: number; ay: number };

/** A plate's size: flag, short name, and the value line under it. */
function plateSize(name: string, text: string | undefined, size: number): { bw: number; bh: number } {
  const label = shortName(name).toUpperCase();
  const fw = hasFlag(name) ? size * 1.2 : 0, gap = hasFlag(name) ? size * 0.28 : 0;
  return { bw: Math.max(textWidth(label, size, true) + fw + gap, (text ? textWidth(text, size * 0.95) : 0) + size * 0.8) + size * 1.1, bh: text ? size * 2.8 : size * 1.55 };
}

/** Plates kept inside the zone and off each other: each in turn is clamped into the frame, then nudged down (or up,
 * when there's no room below) past any plate already placed that it would overlap. */
function placePlates(spots: PlateSpot[], z: { minX: number; maxX: number; minY: number; maxY: number }): PlateSpot[] {
  const placed: PlateSpot[] = [];
  const hits = (a: PlateSpot, b: PlateSpot) => Math.abs(a.x - b.x) < (a.bw + b.bw) / 2 + 12 && Math.abs(a.y - b.y) < (a.bh + b.bh) / 2 + 12;
  for (const s0 of spots) {
    const s = { ...s0, x: Math.min(Math.max(s0.x, z.minX + s0.bw / 2), z.maxX - s0.bw / 2), y: Math.min(Math.max(s0.y, z.minY + s0.bh / 2), z.maxY - s0.bh / 2) };
    for (let tries = 0; tries < 12; tries++) {
      const o = placed.find((p) => hits(s, p));
      if (!o) break;
      const down = o.y + (o.bh + s.bh) / 2 + 14, up = o.y - (o.bh + s.bh) / 2 - 14;
      s.y = down + s.bh / 2 <= z.maxY ? down : up - s.bh / 2 >= z.minY ? up : s.y;
      if (s.y !== down && s.y !== up) { s.x = o.x + (o.bw + s.bw) / 2 + 14 <= z.maxX - s.bw / 2 ? o.x + (o.bw + s.bw) / 2 + 14 : o.x - (o.bw + s.bw) / 2 - 14; }
    }
    placed.push(s);
  }
  return placed;
}

/** A mover's plate: flag, short name, an arrow (▲ grew, ▼ shrank) and the table's shown value, centred on (x, y) and
 * kept inside the frame and above the captions. */
const MoverPlate: React.FC<{ name: string; text?: string; up: boolean; x: number; y: number; k: number; hit?: number; size: number }> = ({ name, text, up, x, y, k, hit, size }) => {
  const { t, fps } = useClock();
  const fs = useFrameSize();
  const L = life(t, fps, { k, hit, idle: 0.4, seed: `mover${name}`, punch: 0.12 });
  if (L.o <= 0.001) return null;
  const z = labelZone(fs.w, fs.h);
  const label = shortName(name).toUpperCase();
  const fl = hasFlag(name);
  const fw = fl ? size * 1.2 : 0, gap = fl ? size * 0.28 : 0;
  const aw = size * 0.8;
  const bw = Math.max(textWidth(label, size, true) + fw + gap, (text ? textWidth(text, size * 0.95) : 0) + aw) + size * 1.1;
  const bh = text ? size * 2.8 : size * 1.55;
  const bx = Math.min(Math.max(x, z.minX + bw / 2), z.maxX - bw / 2);
  const by = Math.min(Math.max(y, z.minY + bh / 2), z.maxY - bh / 2);
  const col = up ? "#e8453c" : "#3a7fd5";
  const ty = text ? -size * 0.55 : size * 0.04;
  const tx0 = -(textWidth(label, size, true) + fw + gap) / 2;
  return (
    <g transform={`translate(${bx + L.shake} ${by + L.dy}) scale(${L.s * L.sx} ${L.s * L.sy}) rotate(${L.rot})`} opacity={L.o}>
      <rect x={-bw / 2 + 6} y={-bh / 2 + 8} width={bw} height={bh} rx={16} fill={INK} opacity={0.3} />
      <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={16} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
      {fl ? <g><FlagArt name={name} x={tx0} y={ty - fw / 3} w={fw} h={(fw * 2) / 3} wave={false} /><rect x={tx0} y={ty - fw / 3} width={fw} height={(fw * 2) / 3} fill="none" stroke={INK} strokeWidth={3} /></g> : null}
      <text x={tx0 + fw + gap} y={ty} fontFamily="Poppins" fontWeight={900} fontSize={size} dominantBaseline="central" fill={INK}>{label}</text>
      {text ? (
        <g>
          <path d={up ? `M${-aw / 2},${size * 0.95} L0,${size * 0.35} L${aw / 2},${size * 0.95} Z` : `M${-aw / 2},${size * 0.4} L0,${size * 1.0} L${aw / 2},${size * 0.4} Z`}
            transform={`translate(${-(textWidth(text, size * 0.95)) / 2 - aw * 0.2} 0)`} fill={col} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <text x={aw * 0.45} y={size * 0.7} fontFamily="Poppins" fontWeight={800} fontSize={size * 0.95} textAnchor="middle" dominantBaseline="central" fill={shade(INK, 0.15)}>{text}</text>
        </g>
      ) : null}
    </g>
  );
};
