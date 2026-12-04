// Shared pieces for "Pangaea is coming back, and New York will sit next to Africa" (device: countdown). The channel's
// vintage world map with the continents as plates (flat/map.tsx `Drift`): the Americas, Africa and Australia turned over
// the globe toward the joined land of the past (Pangaea) or of one model's future (Pangaea Proxima, roughly), a
// million-year counter at the top, pins that ride their plates.
import React from "react";
import { Display, Limb, Tag } from "../../flat/kit";
import { Drift, MapPin, WorldMap, countriesIn, driftPoint, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#3f7f95", GOLD = "#ffd84a", RED = "#d9483b";
export const NY: LL = [-74.0, 40.7], MOROCCO: LL = [-7.1, 31.8];

export const NA = countriesIn([-170, -25], [12, 85]);
export const SA = countriesIn([-92, -30], [-60, 12]);
export const AF = countriesIn([-20, 52], [-36, 37.5]);
export const AU = countriesIn([110, 180], [-50, -10]);
export const MOVING = [...NA, ...SA, ...AF, ...AU];

type Move = { from: LL; past: LL; future: LL };
export const NA_M: Move = { from: NY, past: [-30, 33], future: [-12, 27] };
export const SA_M: Move = { from: [-58, -16], past: [-24, -10], future: [2, -36] };
export const AF_M: Move = { from: [20, 0], past: [20, 0], future: [20, 6] };
export const AU_M: Move = { from: [134, -25], past: [134, -25], future: [118, -5] };

export const ATL: Cam = { center: [-32, 26], scale: 560 };
export const ATL_CLOSE: Cam = { center: [-38, 32], scale: 700 };
export const MED: Cam = { center: [14, 36], scale: 720 };
export const ASIA: Cam = { center: [122, -10], scale: 640 };
export const INDIAN: Cam = { center: [45, -2], scale: 470 };

export const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const between = (a: Cam, b: Cam, k: number): Cam => {
  const kk = Math.max(0, Math.min(1, k));
  const e = kk * kk * (3 - 2 * kk);
  return { center: [mix(a.center[0], b.center[0], e), mix(a.center[1], b.center[1], e)], scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), e)) };
};

/** A plate's move for this frame: toward the past (`past` 0..1) or the future (`future` 0..1). */
export const where = (m: Move, past: number, future: number): { from: LL; to: LL; k: number } =>
  past > 0 ? { from: m.from, to: m.past, k: past } : { from: m.from, to: m.future, k: future };

export type PlateState = { past?: number; na?: number; sa?: number; af?: number; au?: number; edge?: number; one?: number };

/** The world map with the four plates drawn where `s` puts them. */
export const PlateMap: React.FC<{ cam: Cam; s: PlateState; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ cam, s, colors = {}, children }) => {
  const past = s.past ?? 0;
  const plate = (names: string[], mv: Move, fut: number, fill: string) => {
    const w = where(mv, past, fut);
    // `one` paints every plate the supercontinent's single colour (the joined land reads as one)
    const f = (s.one ?? 0) >= 0.5 ? "#e8b04a" : fill;
    return <Drift names={names} from={w.from} to={w.to} k={w.k} fill={f} edge={s.edge ?? 0} />;
  };
  return (
    <WorldMap w={1080} h={1920} center={cam.center} scale={cam.scale} look="vintage" political={0.35} sea="url(#v1204bsea)" hide={MOVING} colors={colors}>
      <defs>
        <pattern id="v1204bsea" patternUnits="userSpaceOnUse" width={84} height={60}>
          <rect width={84} height={60} fill={SEA} />
          <path d="M 6 18 q 9 -8 18 0 q 9 8 18 0" fill="none" stroke="#6aa6b8" strokeWidth={5} strokeLinecap="round" />
          <path d="M 46 48 q 9 -8 18 0 q 9 8 18 0" fill="none" stroke="#6aa6b8" strokeWidth={5} strokeLinecap="round" />
        </pattern>
      </defs>
      {plate(AF, AF_M, s.af ?? 0, "#e3a35a")}
      {plate(AU, AU_M, s.au ?? 0, "#d98a6a")}
      {plate(NA, NA_M, s.na ?? 0, "#9fbf7a")}
      {plate(SA, SA_M, s.sa ?? 0, "#b8c46a")}
      {children}
    </WorldMap>
  );
};

/** A pin riding a plate. */
export const RidingPin: React.FC<{ at: LL; mv: Move; s: PlateState; plate: "na" | "sa" | "af" | "au"; k: number; color?: string }> = ({ at, mv, s, plate, k, color }) => {
  const w = where(mv, s.past ?? 0, s[plate] ?? 0);
  return <MapPin at={driftPoint(at, w.from, w.to, w.k)} k={k} color={color} />;
};

/** The million-year counter at the top of the frame. */
export const Counter: React.FC<{ value: string; label: string; k?: number }> = ({ value, label, k = 1 }) => {
  // a word value carries its own label: TODAY is "the map now", the model's future has no figure of its own
  const [v, l] = value === "TODAY" ? ["TODAY", "THE MAP"] : value === "ROUGHLY" ? ["FUTURE", "ONE MODEL'S"] : [value, label];
  return <Display x={190} y={300} w={700} h={210} label={l} value={v} color={GOLD} bg="#1b2733" k={k} />;
};

/** A signpost planted at (x, y) with a word on its board; `k` drops it in. */
export const Sign: React.FC<{ x: number; y: number; text: string; k: number; w?: number; size?: number; bg?: string; fg?: string }> = ({ x, y, text, k, w = 380, size = 60, bg, fg }) => {
  if (k <= 0) return null;
  const yy = y + (1 - Math.min(1, k)) * -90;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x, yy]} b={[x, yy - 140]} w={14} color="#6b4a2a" sw={3} />
      <Tag x={x - w / 2} y={yy - 230} w={w} h={100} text={text} size={size} bg={bg} fg={fg} />
    </g>
  );
};

/** A fat arrow at [lon, lat] pointing `deg` (0 = east), `k` grows it. */
export const Arrow: React.FC<{ at: LL; deg: number; k: number; len?: number; color?: string }> = ({ at, deg, k, len = 150, color = GOLD }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const l = len * Math.min(1, k);
  return (
    <g transform={`translate(${xy[0]} ${xy[1]}) rotate(${deg})`}>
      <path d={`M 0 -16 L ${l - 40} -16 L ${l - 40} -36 L ${l} 0 L ${l - 40} 36 L ${l - 40} 16 L 0 16 Z`} fill={color} stroke="#1d1a2b" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** A spot on the map, for placing things: renders `children(x, y)` at [lon, lat]. */
export const At: React.FC<{ ll: LL; children: (x: number, y: number) => React.ReactNode }> = ({ ll, children }) => {
  const xy = useAt()(ll);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};
export default PlateMap;
