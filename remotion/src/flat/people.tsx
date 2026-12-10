/**
 * People as dots (2026-12-10, v-20261210-61): a country's (or India's official outline's) people drawn as small
 * round dots scattered inside its shape, so how crowded a place is reads at a glance. Dot counts are a picture of
 * a ratio, never a figure on screen. Deterministic: positions come from a seeded `rng` and are cached per shape.
 *
 *   <CountryDots>  dots inside a country on the current map (`WorldMap`/`IndiaMap`); `from` [lon, lat] makes them
 *                  fly out from one point to their spots as `k` goes 0 → 1 (people pouring in), staggered
 *   <IndiaDots>    dots inside India's official outline lifted to `to` [lon, lat] at true scale, exactly where
 *                  `IndiaLift` draws it (pass the same `to` and `k`); `pour` 0 → 1 sends them flying to `toward`
 */
import React from "react";
import { geoAzimuthalEqualArea, geoBounds, geoCentroid, geoContains } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { INK, rng } from "./kit";
import { MapCtx, country } from "./map";
import { indiaOutline } from "./india";

const cache = new Map<string, [number, number][]>();
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** `n` seeded points [lon, lat] inside `shape` (rejection sampling in its bounding box), cached by `key`. */
export function dotsIn(shape: Feature<Geometry>, n: number, key: string): [number, number][] {
  const id = `${key}:${n}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const [[x0, y0], [b1, y1]] = geoBounds(shape);
  const x1 = b1 < x0 ? b1 + 360 : b1; // a shape across the date line (the USA's Aleutians)
  const r = rng(id);
  const out: [number, number][] = [];
  for (let i = 0; out.length < n && i < n * 400; i++) {
    const lon = x0 + (x1 - x0) * r();
    const p: [number, number] = [lon > 180 ? lon - 360 : lon, y0 + (y1 - y0) * r()];
    if (geoContains(shape, p)) out.push(p);
  }
  cache.set(id, out);
  return out;
}

const Dot: React.FC<{ x: number; y: number; r: number; color: string; s: number }> = ({ x, y, r, color, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={1.5} cy={2} r={r} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={r} fill={color} stroke={INK} strokeWidth={Math.max(1, r * 0.3)} />
    </g>
  );

export const CountryDots: React.FC<{ name: string; n: number; k?: number; from?: [number, number]; color?: string; r?: number; t?: number; seed?: string }> = ({
  name, n, k = 1, from, color = "#ffd84a", r = 6, t = 0, seed = "",
}) => {
  const ctx = React.useContext(MapCtx);
  if (!ctx || k <= 0) return null;
  const shape = name === "India" ? indiaOutline() : country(name, "110m");
  if (!shape) return null;
  const pts = dotsIn(shape as Feature<Geometry>, n, `${name}${seed}`);
  const src = from ? ctx.proj(from) : null;
  return (
    <g>
      {pts.map((p, i) => {
        const xy = ctx.proj(p);
        if (!xy) return null;
        const q = clamp(k * 1.6 - (i / Math.max(1, pts.length)) * 0.6);
        const e = 1 - (1 - q) * (1 - q);
        const x = src ? src[0] + (xy[0] - src[0]) * e : xy[0], y = src ? src[1] + (xy[1] - src[1]) * e - Math.sin(e * Math.PI) * 60 : xy[1];
        const bob = Math.sin(t / 9 + i * 1.7) * 1.2;
        return <Dot key={i} x={x} y={y + bob} r={r} color={color} s={src ? (q > 0 ? 1 : 0) : q} />;
      })}
    </g>
  );
};

export const IndiaDots: React.FC<{ to: [number, number]; n: number; k?: number; lift?: number; pour?: number; toward?: [number, number][]; color?: string; r?: number; t?: number }> = ({
  to, n, k = 1, lift = 1, pour = 0, toward = [], color = "#ffd84a", r = 6, t = 0,
}) => {
  const ctx = React.useContext(MapCtx);
  if (!ctx || k <= 0) return null;
  const shape = indiaOutline();
  const home = geoCentroid(shape);
  const q = clamp(lift);
  const here: [number, number] = [home[0] + (to[0] - home[0]) * q, home[1] + (to[1] - home[1]) * q];
  const c = ctx.proj(here);
  if (!c) return null;
  const own = geoAzimuthalEqualArea().rotate([-home[0], -home[1]]).scale(ctx.proj.scale()).translate([0, 0]);
  const pts = dotsIn(shape, n, "India-official");
  return (
    <g>
      {pts.map((p, i) => {
        const a = own(p);
        if (!a) return null;
        const sx = c[0] + a[0], sy = c[1] + a[1];
        const dst = toward.length ? ctx.proj(toward[i % toward.length]!) : null;
        const w = clamp(pour * 1.6 - (i / Math.max(1, pts.length)) * 0.6), e = 1 - (1 - w) * (1 - w);
        const x = dst ? sx + (dst[0] - sx) * e : sx, y = dst ? sy + (dst[1] - sy) * e - Math.sin(e * Math.PI) * 70 : sy;
        const s = clamp(k * 1.6 - (i / Math.max(1, pts.length)) * 0.6);
        return <Dot key={i} x={x} y={y + Math.sin(t / 9 + i * 1.3) * 1.2} r={r} color={color} s={s} />;
      })}
    </g>
  );
};
