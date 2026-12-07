// Shared pieces for "Your map makes Greenland as big as Africa. It's a trick" (device: lift and compare). The
// channel's vintage map drawn in Mercator's projection (WorldMap kind "flat"): its grid, Greenland swollen near
// the pole, Africa on the equator, Greenland slid down the globe to its true size (flat/map.tsx `Slide`).
import React from "react";
import { Ball, INK, Limb, Tag } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#5f9fae", GL_FILL = "#eef4f7", AF_FILL = "#e59a3c", RED = "#d9483b", GOLD = "#ffd84a";
export const GL_C: LL = [-41.3, 74.7];       // Greenland's middle
export const AF_MID: LL = [21, 2];           // where Greenland is laid, on the equator in Africa
export const CAIRO: LL = [31.24, 30.04], CAPE: LL = [18.42, -33.92];
export const LISBON: LL = [-9.14, 38.72], SAN_JUAN: LL = [-66.1, 18.47];
export const RUPELMONDE: LL = [4.29, 51.13];

export const WORLD: Cam = { center: [-11, 31], scale: 340 };
export const GREEN: Cam = { center: [-40, 70], scale: 620 };
export const AFRICA: Cam = { center: [19, -4], scale: 560 };
export const NSEA: Cam = { center: [2.5, 51.5], scale: 1150 };
export const ATL: Cam = { center: [-37, 28], scale: 470 };
export const POLE: Cam = { center: [-30, 62], scale: 420 };

export const AFRICA_NAMES = [
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cameroon", "Central African Rep.", "Chad", "Congo",
  "Dem. Rep. Congo", "Côte d'Ivoire", "Djibouti", "Egypt", "Eq. Guinea", "Eritrea", "eSwatini", "Ethiopia", "Gabon", "Gambia",
  "Ghana", "Guinea", "Guinea-Bissau", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania",
  "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda", "Senegal", "Sierra Leone", "Somalia", "Somaliland",
  "South Africa", "S. Sudan", "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "W. Sahara", "Zambia", "Zimbabwe",
];

export const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const between = (a: Cam, b: Cam, k: number): Cam => {
  const kk = Math.max(0, Math.min(1, k));
  const e = kk * kk * (3 - 2 * kk);
  return { center: [mix(a.center[0], b.center[0], e), mix(a.center[1], b.center[1], e)], scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), e)) };
};

/** Africa as one continent: every country in `fill` faded in by `k`, traced by `trace` (or each its own tone with `tones`). */
export const africa = (k: number, trace = 0, fill = AF_FILL, tones = 0): Record<string, Fill> => {
  const TONES = ["#e59a3c", "#d98a4a", "#e8b04a", "#cf7a3a", "#e3a35a"];
  const out: Record<string, Fill> = {};
  AFRICA_NAMES.forEach((n, i) => { out[n] = { fill: tones > 0 ? TONES[i % TONES.length]! : fill, k, trace }; });
  return out;
};

/** The old map in Mercator's projection; `cam` frames it. */
export const GeoMap: React.FC<{ cam: Cam; colors?: Record<string, Fill>; only?: string[]; children?: React.ReactNode }> = ({ cam, colors = {}, only, children }) => (
  <WorldMap w={1080} h={1920} kind="flat" center={cam.center} scale={cam.scale} look="vintage" political={0.35} sea="url(#v1204sea)"
    detail={cam.scale > 1200 ? "50m" : "110m"} only={only} colors={colors}>
    <defs>
      <pattern id="v1204sea" patternUnits="userSpaceOnUse" width={84} height={60}>
        <rect width={84} height={60} fill={SEA} />
        <path d="M 6 18 q 9 -8 18 0 q 9 8 18 0" fill="none" stroke="#86c0cc" strokeWidth={5} strokeLinecap="round" />
        <path d="M 46 48 q 9 -8 18 0 q 9 8 18 0" fill="none" stroke="#86c0cc" strokeWidth={5} strokeLinecap="round" />
      </pattern>
    </defs>
    {children}
  </WorldMap>
);

/** A spot on the map, for placing things: renders `children(x, y)` at [lon, lat]. */
export const At: React.FC<{ ll: LL; children: (x: number, y: number) => React.ReactNode }> = ({ ll, children }) => {
  const xy = useAt()(ll);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A signpost planted at (x, y) with a word or figure on its board; `k` drops it in. */
export const Sign: React.FC<{ x: number; y: number; text: string; label?: string; k: number; w?: number; size?: number; bg?: string }> = ({ x, y, text, label, k, w = 380, size = 64, bg }) => {
  if (k <= 0) return null;
  const yy = y + (1 - Math.min(1, k)) * -90;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x, yy]} b={[x, yy - 150]} w={14} color="#6b4a2a" sw={3} />
      {label ? <Tag x={x - w / 2} y={yy - 300} w={w} h={64} text={label} size={44} bg="#f4e6c4" /> : null}
      <Tag x={x - w / 2} y={yy - 235} w={w} h={100} text={text} size={size} bg={bg} />
    </g>
  );
};

/** A sailing ship, bobbing; `a` its heading in degrees (it only leans a little). */
export const Ship: React.FC<{ x: number; y: number; a?: number; s?: number; t?: number }> = ({ x, y, a = 0, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 8) * 4}) rotate(${Math.sin(t / 11) * 3 + a * 0.05}) scale(${s})`}>
    <path d="M -64 0 L 64 0 L 46 28 L -46 28 Z" fill="#7a4f2a" stroke={INK} strokeWidth={5} />
    <Limb a={[0, 0]} b={[0, -100]} w={7} color="#5a3a1a" sw={2} />
    <path d="M 6 -92 Q 50 -64 6 -30 Z" fill="#f4ecd8" stroke={INK} strokeWidth={4} />
    <path d="M -6 -88 Q -44 -62 -6 -36 Z" fill="#f4ecd8" stroke={INK} strokeWidth={4} />
    <path d="M 0 -100 L 30 -110 L 0 -118 Z" fill={RED} stroke={INK} strokeWidth={3} />
  </g>
);

/** A compass rose with a needle at `deg` (0 = north), `k` pops it in. */
export const Compass: React.FC<{ x: number; y: number; r?: number; deg: number; k: number }> = ({ x, y, r = 110, deg, k }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill="#f4e6c4" stroke={INK} strokeWidth={6} />
      <circle r={r * 0.8} fill="none" stroke="#8a6a3a" strokeWidth={3} />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d={`M 0 ${-r * 0.78} L ${r * 0.12} 0 L 0 ${r * 0.18} L ${-r * 0.12} 0 Z`} fill="#c9b48a" stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />
      ))}
      <g transform={`rotate(${deg})`}>
        <path d={`M 0 ${-r * 0.7} L ${r * 0.1} 0 L ${-r * 0.1} 0 Z`} fill={RED} stroke={INK} strokeWidth={3} />
        <path d={`M 0 ${r * 0.7} L ${r * 0.1} 0 L ${-r * 0.1} 0 Z`} fill="#f4f4f4" stroke={INK} strokeWidth={3} />
      </g>
      <Ball x={0} y={0} r={r * 0.09} fill={GOLD} />
    </g>
  );
};

/** A wooden ruler standing upright from (x, y0) to (x, y1), with tick marks; `k` slides it in. */
export const Ruler: React.FC<{ x: number; y0: number; y1: number; k: number }> = ({ x, y0, y1, k }) => {
  if (k <= 0) return null;
  const h = Math.abs(y1 - y0), top = Math.min(y0, y1);
  const n = Math.max(4, Math.floor(h / 40));
  return (
    <g opacity={Math.min(1, k * 1.5)} transform={`translate(${(1 - Math.min(1, k)) * 60} 0)`}>
      <rect x={x - 26} y={top} width={52} height={h} rx={6} fill="#e8c27a" stroke={INK} strokeWidth={5} />
      {Array.from({ length: n + 1 }, (_, i) => (
        <line key={i} x1={x - 26} x2={x - 26 + (i % 5 === 0 ? 30 : 16)} y1={top + (h * i) / n} y2={top + (h * i) / n} stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
};

/** A cartoon hand, open or gripping (`grip` 0..1), pointing down at (x, y). */
export const Hand: React.FC<{ x: number; y: number; grip?: number; k?: number }> = ({ x, y, grip = 0, k = 1 }) => {
  if (k <= 0) return null;
  const f = 1 - 0.45 * Math.max(0, Math.min(1, grip));
  return (
    <g transform={`translate(${x} ${y - 70}) scale(${Math.min(1, k)})`} opacity={Math.min(1, k * 2)}>
      <rect x={-34} y={-150} width={68} height={90} rx={14} fill="#3b6fb0" stroke={INK} strokeWidth={5} />
      <rect x={-46} y={-70} width={92} height={70} rx={30} fill="#f2c39a" stroke={INK} strokeWidth={5} />
      {[-30, -10, 10, 30].map((fx) => <rect key={fx} x={fx - 9} y={-8} width={18} height={44 * f} rx={9} fill="#f2c39a" stroke={INK} strokeWidth={4} />)}
    </g>
  );
};

/** Where true-size Greenlands are laid inside Africa (centres, [lon, lat]), in the order they drop in. */
export const FIT_SPOTS: LL[] = [
  [21, 2], [12, 20], [2, 20], [22, 19], [-8, 17], [30, 17], [-4, 8], [6, 8], [31, 2], [12, -3], [39, 8],
  [21, -16], [25, -26], [46, -19], [16, 8], [30, -13],
];
export default GeoMap;
