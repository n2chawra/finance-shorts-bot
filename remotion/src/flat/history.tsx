/**
 * Map history (2026-12-08, for the geography channel's `map_history` LONG videos only: how a country's borders got
 * their shape, true history to today). Inside a `WorldMap` framed close on the country (owner: the camera on the
 * place, big labels and flags; a whole-world frame only briefly):
 *
 *   <Realm names={["Poland"]} add={[ring]} cut={[ring]} fill="#c0392b" label="POLAND" k={…} />
 *                     a state at a date: today's countries (or `REGIONS`) plus the director's [lon, lat] rings, minus
 *                     others; one fill, no line inside, an ink outline round the outside only; paints in on `k`
 *   <BorderShift from={[[lon, lat], …]} to={[…]} color="#c0392b" k={…} label={params.year} />
 *                     a border moving across the land, the ground it passes over taking the gaining side's colour
 *   <SplitLine via={[[lon, lat], …]} k={…} />
 *                     a new border cut across a state (a partition, a treaty line), drawn on with a glowing tip
 *
 * Why no historical-borders dataset: the free dataset made for this (aourednik/historical-basemaps) is GPL-3.0 with
 * mixed, partly unknown sources, which the platform's asset rule (public domain, CC0, CC BY, CC BY-SA only) does not
 * allow. Borders are drawn instead from Natural Earth's current countries (public domain) plus per-video polygons the
 * director supplies from the script's sources (merges and splits of today's states, a moving line, a region's fill),
 * which covers most "how X got its shape" stories. Every [lon, lat] ring comes from params, never typed in a .tsx; years
 * and figures only from params.fig. Pure functions of their props and the story clock.
 */
import React, { useId, useMemo } from "react";
import { geoArea, geoCentroid } from "d3-geo";
import type { Feature, Geometry, Polygon } from "geojson";
import { INK, STROKE, shade, useKeepIn } from "./kit";
import { life, useClock } from "./life";
import { countries, country, useAt, useMap } from "./map";
import { textWidth } from "../design/fit";
import { ShapeFace, type Mood } from "./faces";

type Country = Feature<Geometry, { name: string }>;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
const easeInOut = (v: number) => { const x = clamp01(v); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

/** A [lon, lat] ring as a polygon feature the map can draw, wound the way d3 expects (a ring given the other way
 * round would otherwise mean "the whole globe except this"). */
export function ringFeature(ring: [number, number][], name = "ring"): Feature<Polygon, { name: string }> {
  const closed = ring.length && (ring[0]![0] !== ring[ring.length - 1]![0] || ring[0]![1] !== ring[ring.length - 1]![1]) ? [...ring, ring[0]!] : ring;
  const f: Feature<Polygon, { name: string }> = { type: "Feature", properties: { name }, geometry: { type: "Polygon", coordinates: [closed] } };
  if (geoArea(f) > 2 * Math.PI) f.geometry.coordinates = [[...closed].reverse()];
  return f;
}

/**
 * A state as it was at one date: today's countries in `names` (Natural Earth names or `REGIONS` like "Alaska"), plus
 * the rings in `add`, minus the rings in `cut` (each a [lon, lat] ring from params: a province it held, a region it had
 * not yet won). One `fill` (or `pattern` "hatch" for a claim or a lost land), no line inside, an ink outline round the
 * outside only. `k` (0 → 1) paints it in from `from` ([lon, lat]) or its middle as a growing brush with a bright edge;
 * `shift` ([dx, dy] px) slides it, for the two halves of a split easing apart; `lift` raises it with a shadow; `label`
 * writes its name (from the script) at `labelAt` or its middle; `hit` pulses its edge; `out` fades it.
 */
export const Realm: React.FC<{
  names?: string[]; add?: [number, number][][]; cut?: [number, number][][]; fill: string; k?: number; from?: [number, number];
  shift?: [number, number]; lift?: number; pattern?: "hatch"; label?: string; labelAt?: [number, number]; labelSize?: number;
  hit?: number; out?: number; opacity?: number; detail?: "110m" | "50m"; edge?: string;
  /** the realm's face (faces.tsx), at `faceAt` ([lon, lat]) or under its label; the director sets the mood on words
   * (moodAt): proud when it grows, shocked at a partition, crying when it is gone; `faceSize` px (default from its size) */
  face?: Mood; faceAt?: [number, number]; faceSize?: number;
  /** keep only the part inside this [lon, lat] ring (2026-12-14, v-20261214-12: one purchase cut out of today's
   * country: `names={["United States of America"]} within={louisiana}`); the outline follows the cut */
  within?: [number, number][];
}> = ({
  names = [], add = [], cut = [], fill, k = 1, from, shift = [0, 0], lift = 0, pattern, label, labelAt, labelSize = 60,
  hit, out, opacity = 1, detail = "50m", edge = INK, face, faceAt, faceSize, within,
}) => {
  const { path } = useMap();
  const toXY = useAt();
  const { t, fps } = useClock();
  const keepIn = useKeepIn();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const parts = useMemo(() => [
    ...names.map((n) => country(n, detail)).filter((c): c is Country => !!c),
    ...add.map((r, i) => ringFeature(r, `add${i}`)),
  ], [names.join("|"), JSON.stringify(add), detail]);   // eslint-disable-line react-hooks/exhaustive-deps
  const cuts = useMemo(() => cut.map((r, i) => ringFeature(r, `cut${i}`)), [JSON.stringify(cut)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const inside = useMemo(() => (within ? ringFeature(within, "within") : null), [JSON.stringify(within)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  const kk = clamp01(k);
  if (kk <= 0 || fade <= 0 || !parts.length) return null;
  const insideD = inside ? path(inside) ?? undefined : undefined;
  const ds = parts.map((p) => path(p) ?? "");
  const cds = cuts.map((c) => path(c) ?? "");
  const sw = STROKE * 0.7;
  const pulse = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  const up = clamp01(lift) * 16;
  // the brush: a disc growing from `from` (or the realm's middle) until it covers the realm
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of parts) { const [[a, b], [c, d]] = path.bounds(p); x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); }
  const src = from ? toXY(from) : null;
  const [bx, by] = src ?? [(x0 + x1) / 2, (y0 + y1) / 2];
  const R = Math.max(Math.hypot(bx - x0, by - y0), Math.hypot(bx - x1, by - y1), Math.hypot(bx - x0, by - y1), Math.hypot(bx - x1, by - y0)) + 4;
  const r = R * (1 - Math.pow(1 - kk, 2));
  const xyLabel0 = label ? (labelAt ? toXY(labelAt) : (() => {
    let best = parts[0]!, area = -1;
    for (const p of parts) { const a = geoArea(p); if (a > area && a < 2 * Math.PI) { area = a; best = p; } }
    return toXY(geoCentroid(best) as [number, number]);
  })()) : null;
  // a name cut by the frame's edge slides in just far enough to be read whole (from KEEP_IN_SINCE; `shift` included)
  const xyLabel = (() => {
    if (!label || !xyLabel0) return xyLabel0;
    const [kx, ky] = keepIn(xyLabel0[0] + shift[0], xyLabel0[1] + shift[1] - up, (textWidth(label, labelSize, true, labelSize * 0.06) / 2 + labelSize * 0.1) * 1.12, labelSize * 0.6);
    return [xyLabel0[0] + kx, xyLabel0[1] + ky] as [number, number];
  })();
  const labelK = clamp01((kk - 0.5) * 2.5);
  const faceXY = face ? (faceAt ? toXY(faceAt) : (() => {
    let best = parts[0]!, area = -1;
    for (const p of parts) { const a = geoArea(p); if (a > area && a < 2 * Math.PI) { area = a; best = p; } }
    return toXY(geoCentroid(best) as [number, number]);
  })()) : null;
  const faceS = faceSize ?? Math.min(170, Math.max(60, Math.min(x1 - x0, y1 - y0) * 0.4));
  return (
    <g opacity={fade * opacity} transform={`translate(${shift[0]} ${shift[1]})`} clipPath={insideD ? `url(#rw${uid})` : undefined}>
      <defs>
        {insideD ? <clipPath id={`rw${uid}`}><path d={insideD} /></clipPath> : null}
        {kk < 1 ? <clipPath id={`rb${uid}`}><circle cx={bx} cy={by} r={r} /></clipPath> : null}
        {/* the realm's land without its cuts */}
        <mask id={`rc${uid}`}>
          <rect x={-5000} y={-5000} width={10000} height={10000} fill="#fff" />
          {cds.map((d, i) => <path key={i} d={d} fill="#000" />)}
        </mask>
        {/* outside the realm: everywhere but its land (the cuts count as outside) */}
        <mask id={`ri${uid}`}>
          <rect x={-5000} y={-5000} width={10000} height={10000} fill="#fff" />
          {ds.map((d, i) => <path key={i} d={d} fill="#000" />)}
          {cds.map((d, i) => <path key={`c${i}`} d={d} fill="#fff" />)}
        </mask>
        {/* outside both the realm's land and its cuts */}
        <mask id={`ro${uid}`}>
          <rect x={-5000} y={-5000} width={10000} height={10000} fill="#fff" />
          {ds.map((d, i) => <path key={i} d={d} fill="#000" />)}
          {cds.map((d, i) => <path key={`c${i}`} d={d} fill="#000" />)}
        </mask>
        <clipPath id={`rl${uid}`}>{ds.map((d, i) => <path key={i} d={d} />)}</clipPath>
        {pattern === "hatch" ? (
          <pattern id={`rh${uid}`} patternUnits="userSpaceOnUse" width={26} height={26} patternTransform="rotate(40)">
            <rect width={26} height={26} fill={shade(fill, 0.45)} /><rect width={11} height={26} fill={fill} />
          </pattern>
        ) : null}
      </defs>
      {up > 0 ? (
        <g opacity={0.3 * clamp01(lift)} transform={`translate(${7 * clamp01(lift)} ${9 + up * 0.4})`} mask={`url(#rc${uid})`}>{ds.map((d, i) => <path key={i} d={d} fill={INK} />)}</g>
      ) : null}
      <g transform={`translate(0 ${-up})`} clipPath={kk < 1 ? `url(#rb${uid})` : undefined}>
        <g mask={`url(#rc${uid})`}>
          {ds.map((d, i) => <path key={i} d={d} fill={pattern === "hatch" ? `url(#rh${uid})` : fill} stroke={pattern === "hatch" ? "none" : fill} strokeWidth={sw * 1.6} strokeLinejoin="round" />)}
        </g>
        {/* the outline outside only: members' borders where nothing of the realm or its cuts lies, and the cuts' edges
            where they run through the realm's land */}
        <g mask={`url(#ro${uid})`}>
          {ds.map((d, i) => <path key={i} d={d} fill="none" stroke={pulse > 0 ? shade(edge, 0.6 * pulse) : edge} strokeWidth={sw * 2 * (1 + 0.6 * pulse)} strokeLinejoin="round" />)}
        </g>
        <g mask={`url(#ri${uid})`} clipPath={`url(#rl${uid})`}>
          {cds.map((d, i) => <path key={i} d={d} fill="none" stroke={pulse > 0 ? shade(edge, 0.6 * pulse) : edge} strokeWidth={sw * 2 * (1 + 0.6 * pulse)} strokeLinejoin="round" />)}
        </g>
      </g>
      {kk < 1 ? <circle cx={bx} cy={by - up} r={r} fill="none" stroke="#fff6c8" strokeWidth={STROKE * 1.4} opacity={0.7 * Math.sin(Math.PI * kk)} clipPath={`url(#rl${uid})`} data-probe="skip" /> : null}
      {face && faceXY && labelK > 0 ? (
        <ShapeFace x={faceXY[0]} y={faceXY[1] - up - (label && !labelAt && !faceAt ? labelSize * 1.1 + faceS * 0.35 : 0)} s={faceS} mood={face} k={labelK} hit={hit} seed={`realm-${label ?? names.join("")}`} />
      ) : null}
      {label && xyLabel && labelK > 0 ? (
        <text x={xyLabel[0]} y={xyLabel[1] - up} fontFamily="Poppins" fontWeight={900} fontSize={labelSize} letterSpacing={labelSize * 0.06} textAnchor="middle" dominantBaseline="central"
          fill="#ffffff" stroke={INK} strokeWidth={labelSize * 0.16} paintOrder="stroke" opacity={labelK}
          transform={`translate(${xyLabel[0]} ${xyLabel[1] - up}) scale(${0.85 + 0.15 * labelK + 0.12 * pulse}) translate(${-xyLabel[0]} ${-(xyLabel[1] - up)})`}>{label}</text>
      ) : null}
    </g>
  );
};

/** Evenly spaced points along a [lon, lat] line, so two lines can be blended point by point. */
function resample(line: [number, number][], n: number): [number, number][] {
  if (line.length < 2) return Array.from({ length: n }, () => line[0] ?? [0, 0]);
  const seg = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i]![0], p[1] - line[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0) || 1;
  return Array.from({ length: n }, (_, j) => {
    let d = (j / (n - 1)) * total, i = 0;
    while (i < seg.length - 1 && d > seg[i]!) { d -= seg[i]!; i++; }
    const u = seg[i]! > 0 ? d / seg[i]! : 0;
    const a = line[i]!, b = line[i + 1]!;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  });
}

/**
 * A border moving across the land: the line runs from `from` to `to` ([lon, lat] lines from params, the same
 * direction along both) as `k` goes 0 → 1, eased, and the ground it has passed over takes `color` (the side that
 * gained it), only on land (`land`: the countries it may paint, default every country), never on the sea. The border is
 * drawn as a map border, a thick ink line with a dashed light core; `label` (a year or a treaty from params) rides
 * on a pill at its middle, on the gaining side (or at `labelAt`, [lon, lat]). `hit` pulses it; `out` fades it.
 */
export const BorderShift: React.FC<{
  from: [number, number][]; to: [number, number][]; k?: number; color?: string; sweep?: number; land?: string[];
  label?: string; labelAt?: [number, number]; labelSize?: number; width?: number; hit?: number; out?: number; detail?: "110m" | "50m";
}> = ({ from, to, k = 1, color = "#c0392b", sweep = 0.85, land, label, labelAt, labelSize = 48, width = 10, hit, out, detail = "50m" }) => {
  const { path } = useMap();
  const toXY = useAt();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const N = 48;
  const A = useMemo(() => resample(from, N), [JSON.stringify(from)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const B = useMemo(() => resample(to, N), [JSON.stringify(to)]);       // eslint-disable-line react-hooks/exhaustive-deps
  const landShapes = useMemo(() => (land ? land.map((n) => country(n, detail)).filter((c): c is Country => !!c) : countries(detail)), [land?.join("|"), detail]);   // eslint-disable-line react-hooks/exhaustive-deps
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  if (fade <= 0) return null;
  const e = easeInOut(k);
  const now = A.map((a, i) => [a[0] + (B[i]![0] - a[0]) * e, a[1] + (B[i]![1] - a[1]) * e] as [number, number]);
  const P = now.map((p) => toXY(p));
  const P0 = A.map((p) => toXY(p));
  if (P.some((p) => !p) || P0.some((p) => !p)) return null;
  const pts = P as [number, number][], pts0 = P0 as [number, number][];
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const swept = e > 0 ? `${line} ` + [...pts0].reverse().map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z" : null;
  const pulse = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  // the label: at the line's middle, pushed to the side it moved from (the gaining side's new ground)
  const mi = Math.floor(N / 2);
  const m = pts[mi]!, m0 = pts0[mi]!;
  const dir = [m0[0] - m[0], m0[1] - m[1]];
  const dl = Math.hypot(dir[0]!, dir[1]!) || 1;
  const lw = label ? textWidth(label, labelSize, true) + labelSize * 1.1 : 0, lh = labelSize * 1.5;
  const fixed = labelAt ? toXY(labelAt) : null;
  const lx = fixed ? fixed[0] : m[0] + (dir[0]! / dl) * (lw / 2 + 30), ly = fixed ? fixed[1] : m[1] + (dir[1]! / dl) * (lh / 2 + 30);
  const L = life(t, fps, { k: clamp01(k * 3), hit, idle: 0.3, seed: `bs${label ?? ""}` });
  return (
    <g opacity={fade}>
      <defs><clipPath id={`bl${uid}`}>{landShapes.map((c, i) => <path key={i} d={path(c) ?? ""} />)}</clipPath></defs>
      {swept && sweep > 0 ? <path d={swept} fill={color} opacity={sweep * Math.min(1, e * 4)} clipPath={`url(#bl${uid})`} /> : null}
      <path d={line} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" clipPath={`url(#bl${uid})`} />
      <path d={line} fill="none" stroke={pulse > 0 ? shade(color, 0.6) : "#fff6e0"} strokeWidth={width * 0.55 * (1 + 0.5 * pulse)} strokeDasharray={`${width * 2.2} ${width * 1.2}`} strokeLinecap="round" clipPath={`url(#bl${uid})`} />
      {label && e > 0.05 ? (
        <g transform={`translate(${lx + L.shake} ${ly + L.dy}) scale(${L.s * L.sx} ${L.s * L.sy})`} opacity={L.o}>
          <rect x={-lw / 2 + 6} y={-lh / 2 + 8} width={lw} height={lh} rx={lh / 2} fill={INK} opacity={0.3} />
          <rect x={-lw / 2} y={-lh / 2} width={lw} height={lh} rx={lh / 2} fill={color} stroke={INK} strokeWidth={STROKE} />
          <text x={0} y={2} fontFamily="Poppins" fontWeight={900} fontSize={labelSize} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={INK} strokeWidth={labelSize * 0.12} paintOrder="stroke">{label}</text>
        </g>
      ) : null}
    </g>
  );
};

/**
 * A new border cut across a state (a partition line, a treaty line, the line a split follows): `via` ([lon, lat] from
 * params) drawn on as `k` goes 0 → 1, a red dashed line over an ink one with a glowing tip that runs ahead, then it
 * stays; `land` (country names) keeps it on their land only (a cut never runs out over the sea). `hit` pulses it.
 */
export const SplitLine: React.FC<{ via: [number, number][]; k?: number; color?: string; width?: number; land?: string[]; hit?: number; out?: number; detail?: "110m" | "50m" }> = ({
  via, k = 1, color = "#e8453c", width = 9, land, hit, out, detail = "50m",
}) => {
  const { path } = useMap();
  const toXY = useAt();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fine = useMemo(() => resample(via, Math.max(24, via.length * 12)), [JSON.stringify(via)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const landShapes = useMemo(() => (land ? land.map((n) => country(n, detail)).filter((c): c is Country => !!c) : null), [land?.join("|"), detail]);   // eslint-disable-line react-hooks/exhaustive-deps
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  const kk = clamp01(k);
  if (kk <= 0 || fade <= 0) return null;
  const P = fine.map((p) => toXY(p)).filter((p): p is [number, number] => !!p);
  if (P.length < 2) return null;
  const d = P.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const pulse = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  const tip = P[Math.min(P.length - 1, Math.floor(kk * (P.length - 1)))]!;
  const breathe = 0.5 + 0.5 * Math.sin((Math.PI * 2 * t) / (fps * 1.2));
  return (
    <g opacity={fade} data-probe="skip">
      <defs>
        {landShapes ? <clipPath id={`sl${uid}`}>{landShapes.map((c, i) => <path key={i} d={path(c) ?? ""} />)}</clipPath> : null}
        {/* the drawn-on part of the line, so the dashes stop at the tip */}
        <mask id={`sm${uid}`} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={10000} height={10000}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={width * 4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${kk} 2`} />
        </mask>
      </defs>
      <g clipPath={landShapes ? `url(#sl${uid})` : undefined}>
        <path d={d} fill="none" stroke={color} strokeOpacity={0.3 + 0.15 * breathe} strokeWidth={width * 3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${kk} 2`} />
        <path d={d} fill="none" stroke={INK} strokeWidth={width + 6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${kk} 2`} />
        <path d={d} fill="none" stroke={pulse > 0 ? shade(color, 0.5 * pulse) : color} strokeWidth={width} strokeLinecap="butt" strokeLinejoin="round"
          strokeDasharray={`${width * 2} ${width * 1.3}`} mask={`url(#sm${uid})`} />
      </g>
      {kk < 1 ? <circle cx={tip[0]} cy={tip[1]} r={width * 1.6} fill="#fff6c8" stroke={color} strokeWidth={4} opacity={0.95} /> : null}
    </g>
  );
};
