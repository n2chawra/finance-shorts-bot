/** The pure geometry of the map moments (moments.tsx): screen polylines, jagged cracks, side regions, squashes.
 * No React, no fonts: same input → same output, so every frame draws the same shape. */
import { geoInterpolate, geoRotation, type GeoProjection } from "d3-geo";
import type { Geometry } from "geojson";

export type XY = [number, number];
export type LL = [number, number];

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** 0..1 of `k` across [a, b]. */
export const span = (k: number, a: number, b: number) => (b <= a ? (k >= b ? 1 : 0) : clamp01((k - a) / (b - a)));
/** Smoothstep ease. */
export const ease = (x: number) => { const v = clamp01(x); return v * v * (3 - 2 * v); };

/** A seeded random stream (same as kit's `rng`, kept here so the geometry has no kit import). */
export const seeded = (seed: number | string) => {
  let s = typeof seed === "number" ? Math.floor(Math.abs(seed * 9973)) % 2147483647 : [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7);
  if (s === 0) s = 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

/** An SVG path through screen points. */
export const dOf = (pts: XY[], close = false): string =>
  pts.length ? pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + (close ? " Z" : "") : "";

/** Every coordinate of a geometry passed through `f`. */
export function mapCoords(g: Geometry, f: (p: LL) => LL): Geometry {
  const ring = (r: number[][]) => r.map((p) => f([p[0]!, p[1]!]));
  if (g.type === "Polygon") return { type: "Polygon", coordinates: g.coordinates.map(ring) };
  if (g.type === "MultiPolygon") return { type: "MultiPolygon", coordinates: g.coordinates.map((poly) => poly.map(ring)) };
  return g;
}

/** The rotation that carries `from` along the great circle to `to` (at `k`), applied to any point: Drift's plate move. */
export function plateMove(from: LL, to: LL, k: number): (p: LL) => LL {
  const here = geoInterpolate(from, to)(clamp01(k)) as LL;
  const rFrom = geoRotation([-from[0], -from[1]]);
  const rHere = geoRotation([-here[0], -here[1]]);
  return (p) => rHere.invert(rFrom(p)) as LL;
}

/** A geometry's outer rings on screen (holes and points behind the projection dropped), each thinned to at most `max` points. */
export function screenRings(g: Geometry, proj: GeoProjection, max = 160): XY[][] {
  const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  const out: XY[][] = [];
  for (const poly of polys) {
    const ring = poly[0];
    if (!ring || ring.length < 3) continue;
    const step = Math.max(1, Math.floor(ring.length / max));
    const pts: XY[] = [];
    for (let i = 0; i < ring.length; i += step) {
      const q = proj([ring[i]![0]!, ring[i]![1]!]);
      if (q) pts.push([q[0], q[1]]);
    }
    if (pts.length >= 3) out.push(pts);
  }
  return out;
}

/** Points of `a` that lie within `dist` px of any point of `b`: where two coasts meet (a seam), at most `limit` of them, spread out. */
export function seamPoints(a: XY[], b: XY[], dist: number, limit = 24): XY[] {
  if (!a.length || !b.length) return [];
  const cell = dist;
  const grid = new Map<string, XY[]>();
  for (const p of b) {
    const key = `${Math.floor(p[0] / cell)},${Math.floor(p[1] / cell)}`;
    const list = grid.get(key);
    if (list) list.push(p); else grid.set(key, [p]);
  }
  const hits: XY[] = [];
  for (const p of a) {
    const cx = Math.floor(p[0] / cell), cy = Math.floor(p[1] / cell);
    let near = false;
    for (let dx = -1; dx <= 1 && !near; dx++) for (let dy = -1; dy <= 1 && !near; dy++) {
      for (const q of grid.get(`${cx + dx},${cy + dy}`) ?? []) if (Math.hypot(q[0] - p[0], q[1] - p[1]) <= dist) { near = true; break; }
    }
    if (near) hits.push(p);
  }
  if (hits.length <= limit) return hits;
  const step = hits.length / limit;
  return Array.from({ length: limit }, (_, i) => hits[Math.floor(i * step)]!);
}

/** The points of a route along great circles through `via`, `per` steps a leg. */
export function greatCircle(via: LL[], per = 40): LL[] {
  const out: LL[] = [];
  for (let i = 0; i < via.length - 1; i++) {
    const f = geoInterpolate(via[i]!, via[i + 1]!);
    for (let s = i ? 1 : 0; s <= per; s++) out.push(f(s / per) as LL);
  }
  return out;
}

/** Cumulative lengths of a polyline (first 0). */
export function lengths(pts: XY[]): number[] {
  const out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return out;
}

/** The point `f` (0..1) of the way along a polyline, with its direction (radians) and the polyline up to it. */
export function along(pts: XY[], f: number): { p: XY; angle: number; head: XY[] } {
  if (pts.length < 2) return { p: pts[0] ?? [0, 0], angle: 0, head: pts.slice() };
  const L = lengths(pts);
  const total = L[L.length - 1]!;
  const want = clamp01(f) * total;
  let i = 1;
  while (i < pts.length - 1 && L[i]! < want) i++;
  const a = pts[i - 1]!, b = pts[i]!;
  const segL = L[i]! - L[i - 1]!;
  const u = segL > 0 ? (want - L[i - 1]!) / segL : 0;
  const p: XY = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  return { p, angle: Math.atan2(b[1] - a[1], b[0] - a[0]), head: [...pts.slice(0, i), p] };
}

/** A jagged crack through screen points: every leg cut into ~`seg` px pieces, each knot pushed sideways by up to `amp` px (seeded). */
export function jagged(pts: XY[], seed: number, amp = 14, seg = 22): XY[] {
  const r = seeded(seed + 1);
  const out: XY[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(len / seg));
    const nx = len ? -(b[1] - a[1]) / len : 0, ny = len ? (b[0] - a[0]) / len : 0;
    for (let s = 0; s < n; s++) {
      const u = s / n;
      const off = i === 0 && s === 0 ? 0 : (r() * 2 - 1) * amp;
      out.push([a[0] + (b[0] - a[0]) * u + nx * off, a[1] + (b[1] - a[1]) * u + ny * off]);
    }
  }
  const last = pts[pts.length - 1];
  if (last) out.push(last);
  return out;
}

/** A side of a line as a big polygon: the line extended `ext` px past both ends, closed `L` px off on the side `sign` (+1:
 * left of the line's direction in screen space, i.e. normal (-dy, dx)). Used as a clip to cut land along a rift: nothing
 * beyond the line's two ends is cut, so a rift line should start and end at a coast. */
export function sideRegion(line: XY[], sign: number, L = 4000, ext = 40): XY[] {
  if (line.length < 2) return [];
  const a = line[0]!, a2 = line[1]!, z = line[line.length - 1]!, z2 = line[line.length - 2]!;
  const dir = (p: XY, q: XY): XY => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const d0 = dir(a2, a), d1 = dir(z2, z);
  const all = dir(a, z);
  const n: XY = [-all[1] * sign, all[0] * sign];
  const s: XY = [a[0] + d0[0] * ext, a[1] + d0[1] * ext];
  const e: XY = [z[0] + d1[0] * ext, z[1] + d1[1] * ext];
  return [s, ...line, e, [e[0] + n[0] * L, e[1] + n[1] * L], [s[0] + n[0] * L, s[1] + n[1] * L]];
}

/** Which side of a line (+1 / -1, as `sideRegion` counts it) a screen offset points to. */
export function sideOf(line: XY[], off: XY): number {
  if (line.length < 2) return 1;
  const a = line[0]!, z = line[line.length - 1]!;
  const n: XY = [-(z[1] - a[1]), z[0] - a[0]];
  return n[0] * off[0] + n[1] * off[1] >= 0 ? 1 : -1;
}

export const add = (p: XY, o: XY): XY => [p[0] + o[0], p[1] + o[1]];
export const centroidOf = (pts: XY[]): XY => {
  if (!pts.length) return [0, 0];
  let x = 0, y = 0;
  for (const p of pts) { x += p[0]; y += p[1]; }
  return [x / pts.length, y / pts.length];
};

/** Squash points about `c` along unit axis `u`: the part along `u` times `s`, across it times `t`. */
export function squashPts(pts: XY[], c: XY, u: XY, s: number, t = 1): XY[] {
  return pts.map(([x, y]) => {
    const dx = x - c[0], dy = y - c[1];
    const a = dx * u[0] + dy * u[1], b = -dx * u[1] + dy * u[0];
    const a2 = a * s, b2 = b * t;
    return [c[0] + a2 * u[0] - b2 * u[1], c[1] + a2 * u[1] + b2 * u[0]];
  });
}

/** The SVG matrix that squashes by `s` along unit axis `u` (and `t` across it) about `c`. */
export function squashMatrix(c: XY, u: XY, s: number, t = 1): string {
  const v: XY = [-u[1], u[0]];
  const a = 1 + (s - 1) * u[0] * u[0] + (t - 1) * v[0] * v[0];
  const b = (s - 1) * u[0] * u[1] + (t - 1) * v[0] * v[1];
  const d = 1 + (s - 1) * u[1] * u[1] + (t - 1) * v[1] * v[1];
  const e = c[0] - (a * c[0] + b * c[1]);
  const f = c[1] - (b * c[0] + d * c[1]);
  return `matrix(${a.toFixed(5)} ${b.toFixed(5)} ${b.toFixed(5)} ${d.toFixed(5)} ${e.toFixed(2)} ${f.toFixed(2)})`;
}

/** The extent of points along unit axis `u` measured from `c`: [min, max]. */
export function extentAlong(pts: XY[], c: XY, u: XY): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (const p of pts) { const a = (p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1]; lo = Math.min(lo, a); hi = Math.max(hi, a); }
  return [lo, hi];
}

/** A box of longitudes and latitudes as a ring (for a sea given as a box). */
export const boxRing = (lon: [number, number], lat: [number, number]): LL[] =>
  [[lon[0], lat[0]], [lon[1], lat[0]], [lon[1], lat[1]], [lon[0], lat[1]]];

/** A blend of two hex colours. */
export function mixHex(a: string, b: string, k: number): string {
  if (!a.startsWith("#") || !b.startsWith("#")) return k < 0.5 ? a : b;
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * clamp01(k)).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * How far an impact's after-effects (dust, flash, ripple) have run, 0..1 (0 before the impact): from the story frame `t`
 * and the impact's frame `hit` when given (`span` frames long), else from progress `k` past the contact point `at`.
 */
export function burst(k: number, at: number, t?: number, hit?: number, frames = 18): number {
  if (hit !== undefined && t !== undefined) return t < hit ? 0 : clamp01((t - hit) / frames) || 0.0001;
  if (k < at) return 0;
  return Math.max(0.0001, span(k, at, Math.min(1, at + (1 - at) * 0.9)));
}

/** A damped wobble 0 → peak → settle (a squash on landing, a shake), `e` 0..1 of the after-effect. */
export const wobble = (e: number, freq = 3) => (e <= 0 || e >= 1 ? 0 : Math.exp(-4 * e) * Math.cos(e * freq * Math.PI * 2));
