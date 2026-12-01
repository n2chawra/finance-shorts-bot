// Shared pieces for "What if Alaska and Russia were joined by land?" (device: countdown down a depth gauge). The
// channel's old map; as the sea drops, simplified patches of the shallow sea floor (the Bering shelf, the southern
// North Sea, the Persian Gulf, the Sunda shelf, the Gibraltar sill) rise as new land, and a depth gauge on the left
// counts the drop down step by step.
import React, { useId } from "react";
import { Block, INK, Limb, Txt } from "../../flat/kit";
import { WorldMap, countries, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export const LAND = "#e8d4a2", SEA = "#5f9fae", FOAM = "#f4fbfb", NEWC = "#fff3b0";

export const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const mixLL = (a: LL, b: LL, k: number): LL => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
/** a map centre that puts `ll` `up` pixels above the middle of the frame (Mercator) */
export const frameOn = (ll: LL, scale: number, up = 200): LL => [ll[0], ll[1] - up / (scale * 0.01745 / Math.cos((ll[1] * Math.PI) / 180))];

/** simplified shallow sea floor that turns to land (lon, lat) */
export const BERING: LL[] = [[-179.5, 62.5], [-178, 66.2], [-173, 69.8], [-166, 71.2], [-160, 70.9], [-163, 66.5], [-162.5, 64.5], [-164.5, 61], [-170, 58.6], [-176, 60.5]];
export const DOGGER: LL[] = [[-5.2, 48.6], [-2, 49.7], [1.5, 50.2], [2.2, 51.3], [1.8, 53], [0, 54.6], [1.5, 56.2], [5.5, 56.6], [8.2, 55.5], [8.5, 53.6], [5, 53.2], [3.2, 51.5], [1.8, 50.9], [-1, 50.3], [-5, 49.6]];
export const GULF: LL[] = [[47.9, 30.2], [50.2, 30.3], [51.6, 27.9], [54.5, 26.8], [56.4, 27.2], [56.6, 26.1], [54.3, 24.0], [51.6, 24.2], [50.1, 25.6], [49.2, 27.4]];
export const SUNDA: LL[] = [[95.2, 5.8], [98.5, 8.4], [100.6, 13], [104.8, 12.2], [109.3, 11.5], [109.8, 5.5], [115.5, 5.5], [118.5, 2], [116.8, -3.8], [114.8, -8.4], [106, -7.6], [101.5, -4.2], [96.5, 1.8]];
export const SILL: LL[] = [[-6.05, 35.82], [-5.5, 35.86], [-5.48, 36.06], [-6.02, 36.02]];
export const MED: LL[] = [[-5.4, 36.1], [-0.5, 38.6], [3.2, 43.2], [8.8, 44.2], [12.2, 41.4], [15.8, 38.2], [18.4, 40.2], [12.6, 45.6], [19.4, 41.9], [22.5, 40.5], [23.8, 37.8], [26.6, 40.4], [26.8, 37.2], [35.8, 36.6], [34.8, 32.0], [29.8, 31.1], [20, 30.6], [11.2, 33.3], [10.2, 37.0], [0.5, 35.6], [-5.4, 35.8]];

const toD = (xy: [number, number][], close = true) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + (close ? " Z" : "");
export const useXY = (pts: LL[]) => {
  const at = useAt();
  return pts.map((p) => at(p)).filter((p): p is [number, number] => !!p);
};
const centroid = (xy: [number, number][]): [number, number] => [xy.reduce((a, p) => a + p[0], 0) / xy.length, xy.reduce((a, p) => a + p[1], 0) / xy.length];

/** The map (vintage, flat land so a new patch reads as land); `lon0` 180 keeps Russia and Alaska whole */
export const Map: React.FC<{ center: LL; scale: number; lon0?: number; colors?: Record<string, Fill>; children?: React.ReactNode; world?: boolean }> = ({ center, scale, lon0 = 0, colors = {}, children, world }) => (
  <WorldMap w={1080} h={1920} center={center} scale={scale} lon0={lon0} kind={world ? "world" : "flat"} look="vintage" land={LAND} political={0} detail={world ? "110m" : "50m"} colors={colors}>
    {children}
  </WorldMap>
);

/** A patch of sea floor rising as land: grows out from its middle (or `from`) as `k` goes 0 → 1, a foam line on its
 * new coast; `glow` lights the new coast */
/** a mask that hides today's land, so new land and draining water only ever cover what is sea now */
const SeaOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const land = countries("50m").map((c) => path(c) ?? "").join(" ");
  return (
    <g>
      <defs>
        <mask id={`m${uid}`} maskUnits="userSpaceOnUse" x={-6000} y={-6000} width={12000} height={12000}>
          <rect x={-6000} y={-6000} width={12000} height={12000} fill="#ffffff" />
          <path d={land} fill="#000000" />
        </mask>
      </defs>
      <g mask={`url(#m${uid})`}>{children}</g>
    </g>
  );
};

export const Shelf: React.FC<{ area: LL[]; k: number; t: number; glow?: number; from?: LL }> = (props) => <SeaOnly><ShelfRaw {...props} /></SeaOnly>;
const ShelfRaw: React.FC<{ area: LL[]; k: number; t: number; glow?: number; from?: LL }> = ({ area, k, t, glow = 0, from }) => {
  const at = useAt();
  const xy = useXY(area);
  if (xy.length < 3 || k <= 0) return null;
  const o = (from ? at(from) : null) ?? centroid(xy);
  const q = Math.min(1, k);
  const e = 1 - Math.pow(1 - q, 2);
  const pts = xy.map((p, i) => {
    const w = q < 1 ? 1 + 0.025 * Math.sin(t / 5 + i * 1.9) : 1;
    return [o[0] + (p[0] - o[0]) * e * w, o[1] + (p[1] - o[1]) * e * w] as [number, number];
  });
  const d = toD(pts);
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke={NEWC} strokeOpacity={0.7 * glow} strokeWidth={30} strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={FOAM} strokeWidth={12} strokeLinejoin="round" opacity={0.9} />
      <path d={d} fill={LAND} stroke="#b89a62" strokeWidth={3} strokeDasharray="14 10" strokeLinejoin="round" />
    </g>
  );
};

/** water lying over a place, shrinking to nothing as `k` goes 0 → 1 (the Persian Gulf drying) */
export const Shrink: React.FC<{ area: LL[]; k: number; t: number }> = (props) => <SeaOnly><ShrinkRaw {...props} /></SeaOnly>;
const ShrinkRaw: React.FC<{ area: LL[]; k: number; t: number }> = ({ area, k, t }) => {
  const xy = useXY(area);
  if (xy.length < 3 || k >= 1) return null;
  const o = centroid(xy);
  const q = 1 - Math.max(0, k);
  const pts = xy.map((p, i) => [o[0] + (p[0] - o[0]) * q * (1 + 0.03 * Math.sin(t / 5 + i)), o[1] + (p[1] - o[1]) * q] as [number, number]);
  return (
    <g>
      <path d={toD(xy)} fill={LAND} stroke="#b89a62" strokeWidth={3} strokeDasharray="14 10" opacity={Math.min(1, k * 3)} />
      <path d={toD(pts)} fill={SEA} stroke={FOAM} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
};

/** wave marks drifting on open water at these spots */
export const Waves: React.FC<{ t: number; at: LL[]; k?: number }> = ({ t, at: spots, k = 1 }) => {
  const at = useAt();
  return (
    <g opacity={k}>
      {spots.map((s, i) => {
        const xy = at(s);
        if (!xy) return null;
        const dx = 14 * Math.sin(t / 18 + i);
        return <path key={i} d={`M${xy[0] - 40 + dx},${xy[1]} q20,-14 40,0 q20,-14 40,0`} fill="none" stroke="#e8f6f8" strokeWidth={6} strokeLinecap="round" opacity={0.75} />;
      })}
    </g>
  );
};

/** every coastline on the map grows outward by `w` px (the full drop: coasts sliding out everywhere) */
export const Spread: React.FC<{ w: number; glow: number }> = (props) => <SeaOnly><SpreadRaw {...props} /></SeaOnly>;
const SpreadRaw: React.FC<{ w: number; glow: number }> = ({ w, glow }) => {
  const { path } = useMap();
  if (w <= 0 && glow <= 0) return null;
  const d = countries("50m").map((c) => path(c) ?? "").join(" ");
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke={NEWC} strokeOpacity={0.6 * glow} strokeWidth={w + 10} strokeLinejoin="round" /> : null}
      {w > 0 ? <path d={d} fill="none" stroke={LAND} strokeWidth={w * 2} strokeLinejoin="round" /> : null}
    </g>
  );
};

/**
 * The depth gauge (screen space, left of the frame): a tube whose water falls by `drop` (0 full .. 1 empty), and its
 * board below with the drop written on it (`value`, from params.fig or words). `pulse` squashes the board on a word.
 */
export const Gauge: React.FC<{ drop: number; value: string; k: number; pulse?: number; t: number }> = ({ drop, value, k, pulse = 0, t }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (k <= 0) return null;
  const x = 110, top = 330, h = 640, w = 120;
  const lvl = top + 30 + (h - 60) * Math.min(1, Math.max(0, drop));
  const wob = 4 * Math.sin(t / 6);
  const s = 1 + 0.08 * pulse;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <defs><clipPath id={`g${uid}`}><rect x={x} y={top} width={w} height={h} rx={50} /></clipPath></defs>
      <rect x={x - 8} y={top - 8} width={w + 16} height={h + 16} rx={58} fill="#f4e6c4" stroke={INK} strokeWidth={6} />
      <g clipPath={`url(#g${uid})`}>
        <rect x={x} y={top} width={w} height={h} fill="#dfe8e4" />
        <path d={`M${x},${lvl + wob} q${w / 4},-12 ${w / 2},0 q${w / 4},12 ${w / 2},0 V${top + h} H${x} Z`} fill={SEA} />
      </g>
      <line x1={x - 20} x2={x + w + 20} y1={top + 30} y2={top + 30} stroke="#c0392b" strokeWidth={8} />
      <Txt x={x + w / 2} y={top - 44} size={44} fill="#ffffff" stroke={INK}>SEA</Txt>
      <g transform={`translate(${x + w / 2} ${top + h + 120}) scale(${s}) translate(${-(x + w / 2)} ${-(top + h + 120)})`}>
        <Limb a={[x + w / 2, top + h + 8]} b={[x + w / 2, top + h + 50]} w={14} color="#6b4a2a" sw={4} />
        <Block x={x - 60} y={top + h + 50} w={w + 120} h={150} fill="#f4e6c4" r={14} />
        <Txt x={x + w / 2} y={top + h + 92} size={44} fill="#6b4a2a">DROP</Txt>
        <Txt x={x + w / 2} y={top + h + 150} size={value.length > 5 ? 46 : 64} fill={INK}>{value}</Txt>
      </g>
    </g>
  );
};

/** a small walker made of shapes (head, body, legs that swing), for crowds too small for a Char */
export const Walker: React.FC<{ x: number; y: number; s: number; t: number; walking: boolean; color?: string }> = ({ x, y, s, t, walking, color = "#8a4b2a" }) => {
  const sw = walking ? 22 * Math.sin(t / 3) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 100})`}>
      <Limb a={[0, -60]} b={[-18 + sw * 0.5, 0]} w={14} color="#5a3b22" sw={4} />
      <Limb a={[0, -60]} b={[18 - sw * 0.5, 0]} w={14} color="#5a3b22" sw={4} />
      <rect x={-20} y={-125} width={40} height={70} rx={14} fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-148} r={22} fill="#e0b48a" stroke={INK} strokeWidth={5} />
      <Limb a={[22, -60]} b={[30, -150]} w={8} color="#6b4a2a" sw={3} />
    </g>
  );
};

/** a flag planted on the map at [lon, lat], dropping in with `k`, the cloth waving with `t` */
export const Planted: React.FC<{ at: LL; flag: string; k: number; t: number; w?: number }> = ({ at: ll, flag, k, t, w = 150 }) => {
  const xy = useAt()(ll);
  if (!xy || k <= 0) return null;
  const h = w * (2 / 3);
  const dy = (1 - Math.min(1, k)) * -120;
  return (
    <g transform={`translate(${xy[0]} ${xy[1] + dy})`} opacity={Math.min(1, k * 2)}>
      <line x1={0} y1={0} x2={0} y2={-h - 90} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <g transform={`translate(0 ${-h - 90}) skewY(${3 * Math.sin(t / 8)})`}>
        <rect x={-3} y={-3} width={w + 6} height={h + 6} fill={INK} />
        <FlagArt name={flag} x={0} y={0} w={w} h={h} />
      </g>
    </g>
  );
};

export default Map;
