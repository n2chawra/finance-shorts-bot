/**
 * Faces on places (2026-12-12, from the long-video study: channels/geography-maps-geopolitical-mysteries/style-study/
 * 2026-12-12-long-references.md). A country, a state or a realm gets a face that reacts to what happens to it: it
 * sweats as the line closes in, cries as it goes off the map, grins when it grows. This is how a map of shapes becomes
 * something to root for. The drawing is ours (the flat cast's ink, eyes and brows from cast.tsx), never another
 * channel's.
 *
 *   <ShapeFace x={960} y={540} s={120} mood="worried" k={m.pop(f)} hit={m.at("line")} seed="poland" />
 *                          a face centred on (x, y), `s` px across (eyes, brows, mouth, extras by mood)
 *   <CountryFace name="Poland" mood={moodAt(m.t, [{ at: 0, mood: "neutral" }, { at: m.at("bite"), mood: "shock" }])} />
 *                          the face on a country's main piece (inside a WorldMap), sized from it; none when the
 *                          country is too small on screen to carry one
 *   faceSpot(path, feature)      the middle and size of a face for any projected feature (null when too small)
 *
 * Moods: neutral, happy, grin, proud, worried, sad, cry, shock, angry, dizzy. The face blinks on its own clock and
 * bobs slightly; `look` turns the eyes ([-1..1, -1..1]). Pure functions of their props and the story clock. No text,
 * so the layout probe skips it.
 */
import React, { useMemo } from "react";
import { geoArea } from "d3-geo";
import type { Feature, Geometry, MultiPolygon, Polygon } from "geojson";
import { INK } from "./kit";
import { life, useClock } from "./life";
import { country, useMap } from "./map";

export type Mood = "neutral" | "happy" | "grin" | "proud" | "worried" | "sad" | "cry" | "shock" | "angry" | "dizzy";
export const MOODS: Mood[] = ["neutral", "happy", "grin", "proud", "worried", "sad", "cry", "shock", "angry", "dizzy"];

const DARK = "#4a1626", TONGUE = "#ef5f78", WATER = "#7fd0ff";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const hash01 = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return (h % 10007) / 10007;
};

/** The mood at story frame `t` from keys ({ at: frame, mood }): the last key reached, else the first. */
export function moodAt(t: number, keys: { at: number; mood: Mood }[]): Mood {
  if (!keys.length) return "neutral";
  let cur = keys[0]!.mood;
  for (const k of [...keys].sort((a, b) => a.at - b.at)) if (t >= k.at) cur = k.mood;
  return cur;
}

/** A face's mood on a size change: a grower grins, a shrinker frets, a big loser cries. */
export function moodForFactor(f: number): Mood {
  return f >= 2 ? "proud" : f >= 1.15 ? "grin" : f <= 0.4 ? "cry" : f <= 0.85 ? "sad" : "neutral";
}

/** Is the face blinking at frame `t`? About every 3–4.5 s for 4 frames, each face on its own phase. */
function blinking(t: number, fps: number, seed: string): boolean {
  const hs = hash01(seed);
  const period = fps * (3 + 1.5 * hs);
  return (t + hs * period) % period < 4;
}

const brow = (x: number, y: number, tilt: number, len: number, w: number) => {
  const dx = Math.cos(tilt) * len * 0.5, dy = Math.sin(tilt) * len * 0.5;
  return <path d={`M ${x - dx} ${y + dy} L ${x + dx} ${y - dy}`} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" />;
};

/** A face `s` px across, centred on (x, y). */
export const ShapeFace: React.FC<{
  x: number; y: number; s: number; mood?: Mood; look?: [number, number]; k?: number; hit?: number; out?: number; seed?: string;
}> = ({ x, y, s, mood = "neutral", look = [0, 0], k = 1, hit, out, seed = "face" }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0.6, seed, punch: 0.22 });
  if (L.o <= 0.001 || s < 8) return null;
  const blink = mood !== "dizzy" && mood !== "shock" && blinking(t, fps, seed);
  const u = s;                       // one face unit = the face's width
  const EX = 0.24 * u, EY = -0.06 * u;
  const big = mood === "shock";
  const rx = (big ? 0.17 : 0.14) * u, ry = (big ? 0.21 : 0.17) * u;
  const lx = look[0] * rx * 0.35, ly = look[1] * ry * 0.3;
  const sw = Math.max(2, 0.045 * u);
  const pr = (big ? 0.05 : 0.075) * u;

  const eye = (sx: number) => {
    const cx = sx * EX;
    if (blink) return <path key={sx} d={`M ${cx - rx} ${EY} Q ${cx} ${EY + ry * 0.45} ${cx + rx} ${EY}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
    if (mood === "dizzy") {
      const turns = 2.2, n = 28, rot = (t / fps) * 6 * sx;
      const pts = Array.from({ length: n }, (_, i) => {
        const a = (i / (n - 1)) * turns * Math.PI * 2 + rot, r = (i / (n - 1)) * rx * 0.95;
        return `${(cx + Math.cos(a) * r).toFixed(1)},${(EY + Math.sin(a) * r).toFixed(1)}`;
      });
      return (
        <g key={sx}>
          <ellipse cx={cx} cy={EY} rx={rx} ry={ry} fill="#ffffff" stroke={INK} strokeWidth={sw} />
          <polyline points={pts.join(" ")} fill="none" stroke={INK} strokeWidth={sw * 0.7} strokeLinecap="round" />
        </g>
      );
    }
    if (mood === "grin" || mood === "proud") {
      // happy eyes: closed arcs, curved up
      return <path key={sx} d={`M ${cx - rx} ${EY + ry * 0.2} Q ${cx} ${EY - ry * 0.9} ${cx + rx} ${EY + ry * 0.2}`} stroke={INK} strokeWidth={sw * 1.2} fill="none" strokeLinecap="round" />;
    }
    const lid = mood === "sad" || mood === "cry" ? 0.35 : mood === "angry" ? 0.3 : 0;
    return (
      <g key={sx}>
        <ellipse cx={cx} cy={EY} rx={rx} ry={ry} fill="#ffffff" stroke={INK} strokeWidth={sw} />
        <circle cx={cx + lx} cy={EY + ly + (mood === "sad" || mood === "cry" ? ry * 0.25 : 0)} r={pr} fill={INK} />
        <circle cx={cx + lx + pr * 0.35} cy={EY + ly - pr * 0.4} r={pr * 0.32} fill="#ffffff" />
        {lid > 0 ? (
          <path d={mood === "angry"
            ? `M ${cx - rx * 1.1} ${EY - ry * (sx < 0 ? 1.1 : 0.4)} L ${cx + rx * 1.1} ${EY - ry * (sx < 0 ? 0.4 : 1.1)} L ${cx + rx * 1.1} ${EY - ry * 1.3} L ${cx - rx * 1.1} ${EY - ry * 1.3} Z`
            : `M ${cx - rx * 1.1} ${EY - ry * (sx < 0 ? 0.35 : 0.75)} L ${cx + rx * 1.1} ${EY - ry * (sx < 0 ? 0.75 : 0.35)} L ${cx + rx * 1.1} ${EY - ry * 1.3} L ${cx - rx * 1.1} ${EY - ry * 1.3} Z`}
            fill="rgba(29,26,43,0.35)" />
        ) : null}
      </g>
    );
  };

  const by = EY - ry - 0.08 * u, bl = 0.2 * u, bw = sw * 1.1;
  const brows = mood === "worried" || mood === "sad" || mood === "cry"
    ? [brow(-EX, by, 0.35, bl, bw), brow(EX, by, -0.35, bl, bw)]
    : mood === "angry"
      ? [brow(-EX, by + 0.04 * u, -0.45, bl, bw * 1.2), brow(EX, by + 0.04 * u, 0.45, bl, bw * 1.2)]
      : mood === "shock"
        ? [brow(-EX, by - 0.05 * u, 0.15, bl, bw), brow(EX, by - 0.05 * u, -0.15, bl, bw)]
        : mood === "proud"
          ? [brow(-EX, by, -0.2, bl, bw), brow(EX, by, 0.2, bl, bw)]
          : null;

  const MY = 0.27 * u;
  let mouth: React.ReactNode;
  if (mood === "grin" || mood === "proud" || mood === "happy") {
    const w = (mood === "happy" ? 0.16 : 0.22) * u, d = (mood === "happy" ? 0.12 : 0.17) * u;
    const p = `M ${-w} ${MY - d * 0.3} Q 0 ${MY - d * 0.15} ${w} ${MY - d * 0.3} Q ${w * 0.85} ${MY + d} 0 ${MY + d} Q ${-w * 0.85} ${MY + d} ${-w} ${MY - d * 0.3} Z`;
    mouth = (
      <g>
        <path d={p} fill={DARK} stroke={INK} strokeWidth={sw * 0.8} strokeLinejoin="round" />
        <ellipse cx={0} cy={MY + d * 0.75} rx={w * 0.45} ry={d * 0.3} fill={TONGUE} />
        {mood !== "happy" ? <rect x={-w * 0.7} y={MY - d * 0.28} width={w * 1.4} height={d * 0.28} fill="#ffffff" /> : null}
      </g>
    );
  } else if (mood === "shock") {
    mouth = <ellipse cx={0} cy={MY + 0.04 * u} rx={0.09 * u} ry={0.12 * u} fill={DARK} stroke={INK} strokeWidth={sw * 0.8} />;
  } else if (mood === "worried") {
    const w = 0.15 * u;
    mouth = <path d={`M ${-w} ${MY + 0.04 * u} Q ${-w / 2} ${MY - 0.04 * u} 0 ${MY + 0.04 * u} Q ${w / 2} ${MY + 0.11 * u} ${w} ${MY + 0.02 * u}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  } else if (mood === "sad" || mood === "angry") {
    const w = 0.13 * u;
    mouth = <path d={`M ${-w} ${MY + 0.08 * u} Q 0 ${MY - 0.05 * u} ${w} ${MY + 0.08 * u}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  } else if (mood === "cry") {
    const w = 0.16 * u, wob = Math.sin(t / 2) * 0.01 * u;
    mouth = <path d={`M ${-w} ${MY + 0.12 * u} Q 0 ${MY - 0.06 * u + wob} ${w} ${MY + 0.12 * u} Z`} fill={DARK} stroke={INK} strokeWidth={sw * 0.8} strokeLinejoin="round" />;
  } else if (mood === "dizzy") {
    const w = 0.14 * u;
    mouth = <path d={`M ${-w} ${MY} Q ${-w / 2} ${MY - 0.06 * u} 0 ${MY} Q ${w / 2} ${MY + 0.06 * u} ${w} ${MY}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  } else {
    const w = 0.1 * u;
    mouth = <path d={`M ${-w} ${MY} Q 0 ${MY + 0.06 * u} ${w} ${MY}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  }

  // extras: a sweat drop sliding down, tears running, sparkles, a shake
  const extras: React.ReactNode[] = [];
  if (mood === "worried" || mood === "shock") {
    const ph = ((t / fps) % 1.6) / 1.6;
    const dx = 0.42 * u, dy0 = -0.22 * u + ph * 0.3 * u, r = 0.06 * u;
    extras.push(
      <path key="sweat" d={`M ${dx} ${dy0 - r * 1.8} Q ${dx + r} ${dy0} ${dx} ${dy0 + r} Q ${dx - r} ${dy0} ${dx} ${dy0 - r * 1.8} Z`}
        fill={WATER} stroke={INK} strokeWidth={sw * 0.6} opacity={1 - ph * 0.6} />,
    );
  }
  if (mood === "cry") {
    for (const sx of [-1, 1]) {
      const run = ((t / fps) * 1.4 + (sx > 0 ? 0.5 : 0)) % 1;
      extras.push(
        <g key={`tear${sx}`}>
          <path d={`M ${sx * EX - 0.04 * u} ${EY + ry * 0.6} L ${sx * EX - 0.04 * u} ${MY + 0.1 * u} L ${sx * EX + 0.04 * u} ${MY + 0.1 * u} L ${sx * EX + 0.04 * u} ${EY + ry * 0.6} Z`}
            fill={WATER} opacity={0.85} />
          <circle cx={sx * EX} cy={EY + ry + run * 0.35 * u} r={0.045 * u} fill={WATER} stroke={INK} strokeWidth={sw * 0.4} opacity={1 - run} />
        </g>,
      );
    }
  }
  if (mood === "proud" || mood === "grin") {
    const tw = 0.5 + 0.5 * Math.sin(t / 5);
    [[-0.52, -0.38], [0.5, -0.45]].forEach(([sx, sy], i) => {
      const r = (0.07 + 0.03 * (i ? 1 - tw : tw)) * u;
      extras.push(
        <path key={`sp${i}`} transform={`translate(${sx! * u} ${sy! * u})`} d={`M 0 ${-r} Q ${r * 0.18} ${-r * 0.18} ${r} 0 Q ${r * 0.18} ${r * 0.18} 0 ${r} Q ${-r * 0.18} ${r * 0.18} ${-r} 0 Q ${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`}
          fill="#fff3a8" stroke={INK} strokeWidth={sw * 0.5} />,
      );
    });
  }
  const tremble = mood === "worried" || mood === "cry" ? Math.sin(t * 1.7) * 0.01 * u : 0;

  return (
    <g data-probe="skip" opacity={L.o}
      transform={`translate(${x + L.shake + tremble} ${y + L.dy}) rotate(${L.rot}) scale(${L.s * L.sx} ${L.s * L.sy})`}>
      {/* a soft shadow behind the eyes so the face reads on any fill */}
      <ellipse cx={0} cy={0.02 * u} rx={0.5 * u} ry={0.34 * u} fill="#000" opacity={0.07} />
      {[-1, 1].map((sx) => eye(sx))}
      {brows}
      {mouth}
      {extras}
    </g>
  );
};

type Shape = Feature<Geometry, { name?: string }>;

/** The largest polygon of a feature (a country's mainland, not its islands). */
function mainland(c: Shape): Shape {
  const g = c.geometry;
  if (g.type !== "MultiPolygon") return c;
  const polys = (g as MultiPolygon).coordinates;
  let best = polys[0]!, area = -1;
  for (const p of polys) { const a = geoArea({ type: "Polygon", coordinates: p }); if (a > area) { area = a; best = p; } }
  return { ...c, geometry: { type: "Polygon", coordinates: best } as Polygon };
}

/** Where a face sits on a projected feature and how big: the middle of its mainland, a share of its smaller side,
 * between `min` and `max` px. Null when the land is too small on screen to carry a face. */
export function faceSpot(path: { bounds: (f: Shape) => [[number, number], [number, number]]; centroid: (f: Shape) => [number, number] },
  c: Shape, opts: { share?: number; min?: number; max?: number } = {}): { x: number; y: number; s: number } | null {
  const m = mainland(c);
  const [[x0, y0], [x1, y1]] = path.bounds(m);
  const side = Math.min(x1 - x0, y1 - y0);
  const s = Math.min(opts.max ?? 220, side * (opts.share ?? 0.55));
  if (!isFinite(s) || s < (opts.min ?? 46)) return null;
  const [cx, cy] = path.centroid(m);
  return { x: isFinite(cx) ? cx : (x0 + x1) / 2, y: isFinite(cy) ? cy : (y0 + y1) / 2, s };
}

/** A face on a country, inside a WorldMap. `at` ([x, y] px) and `size` override where and how big. */
export const CountryFace: React.FC<{
  name: string; mood?: Mood; look?: [number, number]; k?: number; hit?: number; out?: number; size?: number; at?: [number, number];
  share?: number; max?: number; detail?: "110m" | "50m"; dx?: number; dy?: number;
}> = ({ name, mood, look, k, hit, out, size, at, share, max, detail = "110m", dx = 0, dy = 0 }) => {
  const { path } = useMap();
  const c = useMemo(() => country(name, detail), [name, detail]);
  if (!c) return null;
  const spot = faceSpot(path as never, c as Shape, { share, max });
  if (!spot && !(at && size)) return null;
  const x = (at ? at[0] : spot!.x) + dx, y = (at ? at[1] : spot!.y) + dy;
  const s = size ?? spot!.s;
  return <ShapeFace x={x} y={y} s={s} mood={mood} look={look} k={k} hit={hit} out={out} seed={`face-${name}`} />;
};
