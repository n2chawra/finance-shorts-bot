/**
 * The world sized by its borders, country by country (2026-12-25, L-20261225-11, the geography channel's long videos).
 * Inside a `WorldMap`:
 *
 *   <SizedWorld data={params.data} k={(n) => 0..1} gone={(n) => 0..1} hop={(n) => 0..1} flags={{ Chad: 0..1 }} />
 *
 * One pass over the whole map, so any number of countries can be at a different point of their change at once and a
 * later one never paints sea over an earlier one (what several `SizedBy` layers do): `k` takes a country from its true
 * size to its share of the table's total (area follows the value, `borderFactors`), `gone` shrinks a country whose
 * value is zero out of the map (it trembles, spins down and leaves a splash and a dashed hole), `hop` makes it jump.
 * The land the zero countries leave is shared out too: the factors are measured against all the land in the table.
 *
 *   <LandBorder name="Chile" k={0..1} />   the borders a country shares with others, and only those, as a red rope laid
 *                                          along the line (its coasts stay bare); read from the map's own topology.
 */
import React, { useId, useMemo } from "react";
import { geoArea, geoCentroid, geoContains } from "d3-geo";
import { mesh } from "topojson-client";
import type { Feature, Geometry, MultiLineString, Position } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world50 from "world-atlas/countries-50m.json";
import { INK, STROKE, shade, useFrameSize } from "./kit";
import { useClock } from "./life";
import { FlagArt, hasFlag } from "./flags";
import { countries, country, useMap } from "./map";
import { ShapeFace, moodForFactor, type Mood } from "./faces";
import type { TableData } from "./choropleth";

type Country = Feature<Geometry, { name: string }>;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
const mix = (a: string, b: string, k: number): string => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const pa = p(a), pb = p(b);
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * k).toString(16).padStart(2, "0")).join("")}`;
};

/** Each country's linear scale: the square root of (its share of the table's total ÷ its share of all the table's
 * land, the zero countries' land included), capped so a microstate stays a dot. Zero countries are 0. */
export function borderFactors(data: TableData, cap = 9): Record<string, number> {
  const rows: { name: string; v: number; a: number }[] = [];
  for (const [name, v] of Object.entries(data.values)) {
    if (typeof v !== "number") continue;
    const c = country(name, "110m") ?? country(name, "50m");
    const a = c ? geoArea(c) : 0;
    if (a > 0 && a < 2 * Math.PI) rows.push({ name, v, a });
  }
  const V = rows.reduce((s, r) => s + r.v, 0), A = rows.reduce((s, r) => s + r.a, 0);
  return Object.fromEntries(rows.map((r) => [r.name, r.v > 0 ? Math.min(cap, Math.sqrt((r.v / V) / (r.a / A))) : 0]));
}

type Piece = { poly: Position[][]; pivot: [number, number] };
const pieceCache = new Map<string, { list: Piece[]; main: Piece }>();
/** A country's polygons and the point each scales about (the main piece's middle; a far piece keeps its own). */
function piecesOf(c: Country, key: string): { list: Piece[]; main: Piece } | null {
  const hit = pieceCache.get(key);
  if (hit) return hit;
  const g = c.geometry;
  const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  if (!polys.length) return null;
  const areas = polys.map((p) => geoArea({ type: "Polygon", coordinates: p }));
  const mi = areas.indexOf(Math.max(...areas));
  const mc = geoCentroid({ type: "Polygon", coordinates: polys[mi]! }) as [number, number];
  const mr = Math.sqrt(areas[mi]! / Math.PI) * (180 / Math.PI);
  const list = polys.map((p) => {
    const pc = geoCentroid({ type: "Polygon", coordinates: p }) as [number, number];
    return { poly: p, pivot: Math.hypot(pc[0] - mc[0], pc[1] - mc[1]) > Math.max(6, mr * 2.2) ? pc : mc };
  });
  const out = { list, main: list[mi]! };
  pieceCache.set(key, out);
  return out;
}

/** The middle of a country's main piece, [lon, lat]: where its face and its plate stand. */
export function mainPoint(name: string): [number, number] | null {
  const c = country(name, "110m") ?? country(name, "50m");
  return c ? piecesOf(c as Country, `110m${name}`)?.main.pivot ?? null : null;
}

export const SizedWorld: React.FC<{
  data: TableData; factors: Record<string, number>; k: (name: string) => number; gone: (name: string) => number;
  hop?: (name: string) => number; shake?: (name: string) => number; flags?: Record<string, number>; mood?: (name: string) => Mood | undefined;
  detail?: "110m" | "50m"; sea?: string; land?: string; grow?: string; shrink?: string; faceMax?: number; ghost?: number;
}> = ({ data, factors, k, gone, hop, shake, flags = {}, mood, detail = "110m", sea = "#86bcd6", land = "#eadfc2", grow = "#e8453c", shrink = "#3a7fd5", faceMax = 130, ghost = 0.55 }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { proj, path } = useMap();
  const { t } = useClock();
  const { w, h } = useFrameSize();
  const names = useMemo(() => Object.keys(data.values).filter((n) => factors[n] !== undefined), [data, factors]);
  const items = names.flatMap((name) => {
    const f = factors[name]!, kk = smooth(k(name)), g = f === 0 ? clamp01(gone(name)) : 0;
    const hp = clamp01(hop?.(name) ?? 0), sh = shake?.(name) ?? 0, fl = clamp01(flags[name] ?? 0);
    if (kk <= 0 && g <= 0 && hp <= 0 && sh <= 0 && fl <= 0 && !mood?.(name)) return [];
    const c = country(name, detail) as Country | undefined;
    const pcs = c ? piecesOf(c, detail + name) : null;
    if (!c || !pcs) return [];
    const [[x0, y0], [x1, y1]] = path.bounds(c);
    const s = f === 0 ? Math.max(0, 1 - smooth((g - 0.25) / 0.75)) : Math.exp(Math.log(f) * kk);
    const m = Math.max(1, s) * Math.max(x1 - x0, y1 - y0) * 0.5;
    if (x1 + m < 0 || x0 - m > w || y1 + m < 0 || y0 - m > h) return [];
    return [{ name, c, pcs, f, kk, g, s, hp, sh, fl, d: path(c) ?? "", box: [x0, y0, x1, y1] as const }];
  });
  const order = [...items].sort((a, b) => a.s - b.s);
  return (
    <g>
      {items.map((it) => {
        const o = clamp01(Math.max(it.kk * 5, it.g * 5));
        return o > 0 || it.hp > 0 || it.sh > 0 ? <path key={`c${it.name}`} d={it.d} fill={sea} stroke={sea} strokeWidth={STROKE * 0.9} strokeLinejoin="round" opacity={Math.max(o, it.hp > 0 || it.sh > 0 ? 1 : 0)} /> : null;
      })}
      {items.map((it) => (it.kk > 0 || it.g > 0 ? <path key={`g${it.name}`} d={it.d} fill="none" stroke={shade(sea, -0.42)} strokeWidth={3} strokeDasharray="9 8" opacity={ghost * clamp01(Math.max(it.kk, it.g) * 4)} data-probe="skip" /> : null))}
      {order.map((it) => {
        const amt = clamp01(Math.abs(Math.log(it.f || 1)) / Math.log(3));
        const col = it.f === 0 ? "#9fb6bf" : mix(land, it.f >= 1 ? grow : shrink, it.kk * (0.35 + 0.65 * amt));
        const jump = Math.sin(it.hp * Math.PI) * 46;
        const wob = (it.g > 0 && it.g < 0.3 ? 1 : 0) + it.sh;
        const dx = Math.sin(t * 1.9) * 5 * wob, dy = Math.cos(t * 2.3) * 3 * wob - jump;
        const rot = it.f === 0 ? smooth((it.g - 0.25) / 0.75) * 50 : 0;
        return it.s < 0.01 ? null : (
          <g key={`s${it.name}`} transform={`translate(${dx} ${dy})`}>
            {it.pcs.list.map((pc, i) => {
              const geo = { type: "Polygon" as const, coordinates: pc.poly };
              const d = path(geo), pv = proj(pc.pivot);
              if (!d || !pv) return null;
              const tr = `translate(${pv[0]} ${pv[1]}) rotate(${rot}) scale(${it.s}) translate(${-pv[0]} ${-pv[1]})`;
              const main = pc === it.pcs.main;
              const b = main && it.fl > 0 && hasFlag(it.name) ? path.bounds(geo) : null;
              return (
                <g key={i}>
                  <path d={d} transform={`translate(${5 + jump * 0.2} ${7 + jump}) ${tr}`} fill={INK} opacity={0.22} />
                  <path d={d} transform={tr} fill={col} stroke={INK} strokeWidth={STROKE * 0.55} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  {b ? (
                    <g transform={tr} opacity={it.fl}>
                      <defs><clipPath id={`sw${uid}${it.name.replace(/[^a-zA-Z0-9]/g, "")}`}><path d={d} /></clipPath></defs>
                      <g clipPath={`url(#sw${uid}${it.name.replace(/[^a-zA-Z0-9]/g, "")})`}><FlagArt name={it.name} x={b[0][0]} y={b[0][1]} w={b[1][0] - b[0][0]} h={b[1][1] - b[0][1]} cover wave={false} /></g>
                      <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.55} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* faces ride the main piece and grow with it */}
      {order.map((it) => {
        const pv = proj(it.pcs.main.pivot);
        const [[x0, y0], [x1, y1]] = path.bounds({ type: "Polygon", coordinates: it.pcs.main.poly });
        const sz = Math.min(faceMax, Math.min(x1 - x0, y1 - y0) * 0.55 * it.s);
        if (!pv || !isFinite(sz) || sz < 44 || it.fl > 0.5) return null;
        const md = mood?.(it.name) ?? (it.f === 0 ? (it.g > 0.02 ? "cry" : "worried") : it.kk > 0.4 ? moodForFactor(it.f) : "neutral");
        return <ShapeFace key={`f${it.name}`} x={pv[0]} y={pv[1] - Math.sin(it.hp * Math.PI) * 46} s={sz} mood={md} seed={`sw-${it.name}`} />;
      })}
      {/* the splash where one went under */}
      {items.map((it) => {
        const u = (it.g - 0.55) / 0.45, pv = proj(it.pcs.main.pivot);
        if (u <= 0 || u >= 1 || !pv) return null;
        const R = Math.min(170, Math.max(34, (it.box[2] - it.box[0]) * 0.4));
        return (
          <g key={`p${it.name}`} data-probe="skip" opacity={1 - u}>
            {[1, 0.6].map((q) => <ellipse key={q} cx={pv[0]} cy={pv[1]} rx={R * u * q * 1.4} ry={R * u * q * 0.7} fill="none" stroke="#f4fbfb" strokeWidth={7} />)}
            {Array.from({ length: 7 }, (_, i) => { const a = Math.PI + (i / 6) * Math.PI; return <circle key={i} cx={pv[0] + Math.cos(a) * R * u} cy={pv[1] + Math.sin(a) * R * 1.3 * Math.sin(u * Math.PI)} r={R * 0.07 + 3} fill="#f4fbfb" stroke={INK} strokeWidth={2.5} />; })}
          </g>
        );
      })}
    </g>
  );
};

type Topo = Topology<{ countries: GeometryCollection<{ name: string }> }>;
const meshCache = new Map<string, MultiLineString>();
export const LandBorder: React.FC<{ name: string; withName?: string; k: number; color?: string; width?: number }> = ({ name, withName, k, color = "#e8453c", width = 13 }) => {
  const { path } = useMap();
  const key = `${name}|${withName ?? ""}`;
  const line = useMemo(() => {
    const hit = meshCache.get(key);
    if (hit) return hit;
    const topo = world50 as unknown as Topo;
    const nm = (o: unknown) => ((o as { properties?: { name?: string } }).properties?.name ?? "");
    const out = mesh(topo as never, topo.objects.countries as never, ((a: unknown, b: unknown) => a !== b && (withName
      ? (nm(a) === name && nm(b) === withName) || (nm(b) === name && nm(a) === withName) : nm(a) === name || nm(b) === name)) as never) as MultiLineString;
    meshCache.set(key, out);
    return out;
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (k <= 0) return null;
  const kk = clamp01(k);
  return (
    <g data-probe="skip" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {line.coordinates.map((c, i) => {
        const d = path({ type: "LineString", coordinates: c });
        if (!d) return null;
        const dash = kk < 1 ? `${kk} 1` : undefined;
        return (
          <g key={i}>
            <path d={d} stroke={INK} strokeWidth={width + 8} pathLength={1} strokeDasharray={dash} />
            <path d={d} stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={dash} />
            <path d={d} stroke="#ffd9c9" strokeWidth={width * 0.35} strokeDasharray="10 14" opacity={kk >= 1 ? 0.9 : 0} />
          </g>
        );
      })}
    </g>
  );
};

const wetCache = new Map<string, boolean>();
/** Whether a point is open sea (110m outlines, cached: each point is asked once a render process). */
const wet = (lon: number, lat: number): boolean => {
  const key = `${lon},${lat}`, hit = wetCache.get(key);
  if (hit !== undefined) return hit;
  const o = !countries("110m").some((c) => geoContains(c, [lon, lat]));
  wetCache.set(key, o);
  return o;
};
/** Little inked waves riding the open sea, fixed to the map and rolling on the story clock, so a wide sea is never a
 * flat sheet: about one every `gap` px, whatever the scale. Draw them before anything that sits on the water. */
export const SeaMarks: React.FC<{ gap?: number; color?: string; opacity?: number }> = ({ gap = 150, color = "#e4f5fa", opacity = 0.75 }) => {
  const { proj } = useMap();
  const { t } = useClock();
  const { w, h } = useFrameSize();
  const deg = gap / (proj.scale() * (Math.PI / 180)), step = [0.75, 1.5, 3, 6, 9, 15, 24].find((s) => s >= deg) ?? 30;
  const out: React.ReactNode[] = [];
  const mid = proj.invert?.([w / 2, h / 2]) ?? [0, 0], span = (w / proj.scale()) * 57.3 * 0.75 + step;
  for (let j = Math.ceil((mid[1] - span) / step); j * step <= mid[1] + span; j++) {
    const lat = j * step;
    if (Math.abs(lat) > 80) continue;
    for (let i = Math.ceil((mid[0] - span * 1.6) / step); i * step <= mid[0] + span * 1.6; i++) {
      const lon = i * step + (j % 2 ? step / 2 : 0);
      if (lon < -179 || lon > 179) continue;
      const q = proj([lon, lat]);
      if (!q || q[0] < -60 || q[0] > w + 60 || q[1] < -30 || q[1] > h + 30 || !wet(lon, lat)) continue;
      const s = 1 + 0.12 * Math.sin(t / 17 + i * 1.7 + j), x = q[0] + Math.sin(t / 26 + i + j * 2) * 9, y = q[1];
      out.push(<path key={`${i},${j}`} d={`M${x - 40 * s},${y} q${20 * s},${-22 * s} ${40 * s},0 q${20 * s},${-22 * s} ${40 * s},0 M${x - 20 * s},${y + 24} q${18 * s},${-18 * s} ${36 * s},0`} />);
    }
  }
  return <g data-probe="skip" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={opacity}>{out}</g>;
};
