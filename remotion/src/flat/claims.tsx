/**
 * Claims on a map (2026-12-08, the geography channel's `war_contested` Shorts: "why this place is fought over"). The
 * channel's war rules: a disputed area is drawn with every side's claim, each labelled "claimed by X" and sourced; no
 * side is taken, no winner drawn. Inside a `WorldMap`:
 *
 *   <ClaimZone area="Aksai Chin" claims={[{ party: "India", color: "#ef8a2c" }, { party: "China", color: "#d8323c" }]} k={…} />
 *
 * The areas are Natural Earth's disputed and breakaway areas (public domain, `data/disputed.json`, built by
 * `scripts/build_disputed_areas.py`): `area` takes one's name ("Kuril Is.", "Siachen Glacier") or id ("B29"), or a
 * country name, or the claim gives its own outline (`poly`, a [lon, lat] ring from the script's data: a sea claim) or a
 * line (`line`: an EEZ edge, a claimed boundary). Each claim is hatched in its party's colour at its own angle, so
 * overlapping claims show through each other; its edge is dashed in the same colour; a pill says "CLAIMED BY X".
 *
 * Pure functions of their props and the story clock.
 */
import React, { useId } from "react";
import { geoCentroid } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { INK, STROKE, shade, useFrameSize } from "./kit";
import { labelZone } from "./zone";
import { life, useClock } from "./life";
import { country, useAt, useMap } from "./map";
import { textWidth } from "../design/fit";
import disputed from "./data/disputed.json";

type Area = { id: string; name: string; sovereign: string | null; note: string; admin: string | null; claimedBy: string[]; kind: string; geometry: Geometry };
/** Natural Earth's disputed and breakaway areas: id, name, who administers it (`admin`, "self" for a breakaway
 * region) and who claims it (`claimedBy`), parsed from Natural Earth's note. */
export const DISPUTED: Area[] = (disputed as unknown as { features: Area[] }).features;
export const DISPUTED_CREDIT: string = (disputed as unknown as { credit: string }).credit;

/** A disputed area by name or id (case-insensitive), as a GeoJSON feature. */
export function disputedArea(nameOrId: string): Feature<Geometry, { name: string }> | undefined {
  const n = nameOrId.toLowerCase();
  const a = DISPUTED.find((x) => x.id.toLowerCase() === n) ?? DISPUTED.find((x) => x.name.toLowerCase() === n);
  return a ? { type: "Feature", properties: { name: a.name }, geometry: a.geometry } : undefined;
}

/** A disputed area, a country (Natural Earth name) or a [lon, lat] ring, as a feature. A ring is closed for you. */
export function claimShape(area?: string, poly?: [number, number][]): Feature<Geometry, { name: string }> | undefined {
  if (poly && poly.length >= 3) {
    const ring = [...poly];
    const [a, b] = [ring[0]!, ring[ring.length - 1]!];
    if (a[0] !== b[0] || a[1] !== b[1]) ring.push(a);
    // d3 wants the outer ring clockwise on the sphere: wound the other way it is the whole globe minus the shape
    let s = 0;
    for (let i = 0; i < ring.length - 1; i++) s += ring[i]![0] * ring[i + 1]![1] - ring[i + 1]![0] * ring[i]![1];
    if (s > 0) ring.reverse();
    return { type: "Feature", properties: { name: "claim" }, geometry: { type: "Polygon", coordinates: [ring] } };
  }
  if (!area) return undefined;
  return disputedArea(area) ?? (country(area) as Feature<Geometry, { name: string }> | undefined);
}

export type Claim = {
  /** who claims it: the label says "CLAIMED BY <party>" unless `label` is given */
  party: string; color: string; label?: string;
  /** this claim's own outline or line, when it differs from the zone's `area` */
  area?: string; poly?: [number, number][]; line?: [number, number][];
  /** this claim's own reveal (0 → 1); else the zone's `k`, claims one after another */
  k?: number;
  /** where its label pill sits ([lon, lat]); else stacked by the area */
  labelAt?: [number, number]; labelDy?: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * A disputed area drawn as every side's claim (inside a `WorldMap`). `claims` in order; `k` (0 → 1) reveals them one
 * after another (or each its own `k`): the hatch wipes in, the dashed edge runs round, the "CLAIMED BY X" pill drops
 * in. `area` is the shared outline (a Natural Earth disputed area, a country) unless a claim has its own. A `line`
 * claim is a thick dashed line drawn on (an EEZ edge, a claimed boundary). `hi` (a claim's index) brightens that one;
 * `hit` punches every pill; `out` fades it all. `frame` ([w, h]) keeps the pills inside the frame, clear of the
 * captions (`maxY`). `labels={false}` leaves the pills out (when the beat names them on its own signs). An area that is
 * only specks on screen (islands, reefs) is ringed in each claim's colour too (`halo`, automatic under ~220 px across).
 * Frame it tight: the camera close on the disputed area (`WorldMap kind="flat"`, `fit` on it or a high `scale`).
 */
export const ClaimZone: React.FC<{
  area?: string; poly?: [number, number][]; claims: Claim[]; k?: number; hi?: number; hit?: number; out?: number;
  labels?: boolean; size?: number; frame?: [number, number]; maxY?: number; hatch?: number; halo?: boolean;
}> = ({ area, poly, claims, k = 1, hi, hit, out, labels = true, size = 50, frame: frame0, maxY = 1300, hatch = 26, halo }) => {
  const fs = useFrameSize();
  const frame: [number, number] = frame0 ?? [fs.w, fs.h];   // the Stage's frame (1080 × 1920 outside one)
  const { path } = useMap();
  const toXY = useAt();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  if (k <= 0 || fade <= 0) return null;
  const n = claims.length;
  const shared = claimShape(area, poly);
  const pills: React.ReactNode[] = [];
  // the pills stack just above the zone (over the top of every claim's outline), clear of the hatching
  let top = Infinity, midX = 0, nx = 0;
  for (const c of claims) {
    const g = c.line ? { type: "Feature" as const, properties: { name: "line" }, geometry: { type: "LineString" as const, coordinates: c.line } } : claimShape(c.area, c.poly) ?? shared;
    if (!g) continue;
    const [[bx0, by0], [bx1]] = path.bounds(g);
    if (isFinite(by0)) { top = Math.min(top, by0); midX += (bx0 + bx1) / 2; nx++; }
  }
  midX = nx ? midX / nx : frame[0] / 2;
  const body = claims.map((c, i) => {
    const kk = c.k ?? clamp01((k * n - i) * 1.15);
    if (kk <= 0) return null;
    const ang = [35, -35, 80, -80, 10][i % 5]!;
    const own = c.line ? null : claimShape(c.area, c.poly) ?? shared;
    const glow = hi === i ? 1 : 0;
    const wipe = clamp01(kk / 0.6), edge = clamp01((kk - 0.15) / 0.6), tag = clamp01((kk - 0.45) / 0.4);
    let mid: [number, number] | null = null;
    let el: React.ReactNode = null;
    if (c.line && c.line.length >= 2) {
      const d = path({ type: "LineString", coordinates: c.line }) ?? undefined;
      mid = c.line[Math.floor(c.line.length / 2)]!;
      el = (
        <g key={i}>
          <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 2.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${edge} 1`} />
          <path d={d} fill="none" stroke={c.color} strokeWidth={STROKE * 1.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
            strokeDasharray={edge < 1 ? `${edge} 1` : undefined} />
          {edge >= 1 ? <path d={d} fill="none" stroke={shade(c.color, 0.5)} strokeWidth={STROKE * 0.6} strokeDasharray="18 22" strokeDashoffset={-t * 1.5} strokeLinecap="round" /> : null}
        </g>
      );
    } else if (own) {
      const d = path(own) ?? undefined;
      const [[x0, y0], [x1, y1]] = path.bounds(own);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
      // a claim on specks of land (islands, reefs) gets a ring round them in its colour, so it reads at a glance
      const small = halo ?? R < 110;
      const hr = Math.max(R + 26, 70) + i * 16;
      mid = geoCentroid(own) as [number, number];
      el = (
        <g key={i}>
          <defs>
            <pattern id={`h${uid}${i}`} patternUnits="userSpaceOnUse" width={hatch} height={hatch} patternTransform={`rotate(${ang})`}>
              <rect width={hatch * 0.42} height={hatch} fill={c.color} />
            </pattern>
            <clipPath id={`w${uid}${i}`}><rect x={cx - R} y={cy - R} width={2 * R * wipe} height={2 * R} /></clipPath>
          </defs>
          {small ? (
            <g opacity={wipe}>
              <ellipse cx={cx} cy={cy} rx={hr} ry={hr * 0.82} fill={`url(#h${uid}${i})`} opacity={0.35} />
              <ellipse cx={cx} cy={cy} rx={hr} ry={hr * 0.82} fill="none" stroke={INK} strokeWidth={STROKE * 1.2} />
              <ellipse cx={cx} cy={cy} rx={hr} ry={hr * 0.82} fill="none" stroke={c.color} strokeWidth={STROKE * 0.7} strokeDasharray="16 12" strokeDashoffset={-t * (i % 2 ? 1 : -1)} />
            </g>
          ) : null}
          <g clipPath={wipe < 1 ? `url(#w${uid}${i})` : undefined}>
            <path d={d} fill={c.color} opacity={0.16 + 0.12 * glow} />
            <path d={d} fill={`url(#h${uid}${i})`} opacity={0.78 + 0.2 * glow} />
          </g>
          {edge > 0 ? (
            <g>
              <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 1.3} strokeLinejoin="round" pathLength={1} strokeDasharray={edge < 1 ? `${edge} 1` : undefined} />
              <path d={d} fill="none" stroke={c.color} strokeWidth={STROKE * 0.7} strokeLinejoin="round" strokeDasharray={edge < 1 ? `${edge} 1` : "16 12"}
                strokeDashoffset={edge < 1 ? undefined : -t * (i % 2 ? 1 : -1)} pathLength={edge < 1 ? 1 : undefined} />
              {glow > 0 ? <path d={d} fill="none" stroke={c.color} strokeOpacity={0.35} strokeWidth={STROKE * 3} strokeLinejoin="round" data-probe="skip" /> : null}
            </g>
          ) : null}
        </g>
      );
    }
    if (labels && tag > 0) {
      const own = c.labelAt ? toXY(c.labelAt) : null;
      const xy: [number, number] | null = own ?? (isFinite(top) ? [midX, top - size * 1.2 - (n - 1 - i) * size * 1.85] : mid ? toXY(mid) : null);
      if (xy) pills.push(<ClaimPill key={`p${i}`} x={xy[0]} y={xy[1] + (c.labelDy ?? 0)} text={c.label ?? `CLAIMED BY ${c.party.toUpperCase()}`}
        color={c.color} k={tag} hit={hit} size={size} frame={frame} maxY={maxY} />);
    }
    return el;
  });
  return (
    <g opacity={fade} data-probe-group="claims">
      {body}
      {pills}
    </g>
  );
};

/** A claim's pill: a rounded tag in the party's colour, ink-edged, dropping in with `k`, kept inside the frame. */
export const ClaimPill: React.FC<{ x: number; y: number; text: string; color: string; k?: number; hit?: number; out?: number; size?: number; frame?: [number, number]; maxY?: number }> = ({
  x, y, text, color, k = 1, hit, out, size = 46, frame: frame0, maxY = 1300,
}) => {
  const fs = useFrameSize();
  const frame: [number, number] = frame0 ?? [fs.w, fs.h];
  const z = labelZone(frame[0], frame[1]);
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0.4, seed: text, punch: 0.12 });
  if (k <= 0 || L.o <= 0.001) return null;
  const w = textWidth(text, size, true) + size * 1.1, h = size * 1.55;
  const cx = Math.min(Math.max(x, z.minX + w / 2), z.maxX - w / 2);
  const cy = Math.min(Math.max(y, z.minY + h / 2), Math.min(maxY, z.maxY) - h / 2);
  const light = luminance(color) > 0.55;
  return (
    <g transform={`translate(${cx + L.shake} ${cy + L.dy - (1 - Math.min(1, k)) * 40}) scale(${L.s * L.sx} ${L.s * L.sy}) rotate(${L.rot})`} opacity={L.o * Math.min(1, k * 2)}>
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={h / 2} fill={INK} opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={color} stroke={INK} strokeWidth={STROKE} />
      <text x={0} y={2} fontFamily="Poppins" fontWeight={800} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={light ? INK : "#ffffff"}
        stroke={light ? undefined : INK} strokeWidth={light ? undefined : size * 0.1} paintOrder="stroke">{text}</text>
    </g>
  );
};

function luminance(hex: string): number {
  const p = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * p[0]! + 0.7152 * p[1]! + 0.0722 * p[2]!;
}
