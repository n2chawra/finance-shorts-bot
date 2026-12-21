// Shared pieces for v-20261221-11 ("One continent has no tiny country. Which one?"; device: lift and compare).
// Each continent's smallest country found close on its real spot on a vintage map: the camera dives in, the
// country traces round and paints in with its flag as its area counts up on a sign (the land filling as the
// number rolls), a pin and a name label; earlier winners collect as cut-out chips on a shelf at the top.
import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { Glow, INK, countText, motion } from "../../flat/kit";
import { WorldMap, MapLabel, MapPin, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Sign, Ring } from "../../flat/life";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };
export type M = ReturnType<typeof motion>;
export const SEA = "#5f9fae";

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  const scale = a.scale * Math.pow(b.scale / a.scale, q);
  // diving in: the target glides to the middle at an even pace on screen (a plain lerp of the centre runs ahead of
  // the log zoom, so the target leaves the frame mid-dive and the picture jumps)
  const w = b.scale > a.scale ? (a.scale / scale) * (1 - q) : 1 - q;
  return { center: [b.center[0] - (b.center[0] - a.center[0]) * w, b.center[1] - (b.center[1] - a.center[1]) * w], scale };
};

/** Rolling swell marks over the whole sea (bold enough that open water still reads as drawn sea, not flat background). */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.32 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  const dark: React.ReactNode[] = [];
  for (let r = 0; r < 26; r++) for (let c = 0; c < 12; c++) {
    const x = c * 100 + (r % 2) * 50 + ((t * 0.5) % 100) - 70, y = r * 80 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 4;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 26},${y} q13,-13 26,0 t26,0`} />);
    dark.push(<path key={`d${r}-${c}`} d={`M${x - 6},${y + 34} q10,-9 20,0`} />);
  }
  const k = Math.min(1, o * 2.2);
  return (
    <g fill="none" strokeLinecap="round">
      <g stroke="#2f6f80" strokeWidth={9} opacity={0.5 * k}>{dark}</g>
      <g stroke="#e8f4f2" strokeWidth={11} opacity={0.75 * k}>{marks}</g>
    </g>
  );
};

/** A vintage map framed at `f` (50m detail once zoomed in, so the islands are there). */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; kind?: "flat" | "world" | "polar"; marks?: number; children?: React.ReactNode }> = ({ f, colors = {}, kind = "flat", marks = 0.32, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind={kind} look="vintage" political={0.4} sea={SEA}
    detail={f.scale > 1400 ? "50m" : "110m"} colors={colors}>
    <SeaMarks o={marks} />
    {children}
  </WorldMap>
);

export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A ring that keeps rippling out from a speck so a tiny place reads at any scale. */
export const Beacon: React.FC<{ at: LL; k: number; color?: string; r?: number; t: number }> = ({ at, k, color = "#ffe46b", r = 40, t }) => (
  <On at={at} draw={(x, y) => k <= 0 ? null : (
    <g opacity={Math.min(1, k)}>
      <Glow x={x} y={y} r={r * 2.6} color={color} o={0.7} />
      {[0, 1].map((i) => { const ph = ((t + i * 15) % 30) / 30; return <circle key={i} cx={x} cy={y} r={r * (0.6 + ph * 1.6)} fill="none" stroke={color} strokeWidth={7} opacity={(1 - ph) * k} />; })}
      <circle cx={x} cy={y} r={r * 0.42 * Math.min(1, k)} fill={color} stroke={INK} strokeWidth={5} />
    </g>
  )} />
);

/** The winners found so far, as flag chips on a shelf across the top (the comparison collecting). */
export const Shelf: React.FC<{ names: string[]; at: number[]; t: number; hi?: number }> = ({ names, at, t, hi }) => {
  const w = 132, h = 88, gap = 22, total = names.length * w + (names.length - 1) * gap, x0 = 540 - total / 2;
  return (
    <g>
      {names.map((n, i) => {
        const k = Math.max(0, Math.min(1, (t - at[i]!) / 8));
        if (k <= 0) return null;
        const x = x0 + i * (w + gap), y = 250 - (1 - k) * 60, s = 0.6 + 0.4 * k + (hi === i ? 0.08 * Math.sin(t / 4) : 0);
        return (
          <g key={n} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-x - w / 2} ${-y - h / 2})`} opacity={k}>
            <rect x={x + 6} y={y + 8} width={w} height={h} rx={10} fill={INK} opacity={0.3} />
            <FlagArt name={n} x={x} y={y} w={w} h={h} wave={false} />
            <rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke={INK} strokeWidth={6} />
          </g>
        );
      })}
    </g>
  );
};

export type SpotCfg = {
  /** the camera's frames: `from` at the start, `to` after `zoomAt` */
  from: Frame; to: Frame; zoomAt: string;
  /** the winner (Natural Earth name) and its flag colour */
  name: string; fill: string; flag: string;
  /** the word the country is named on: it traces round and paints in with its flag */
  nameAt: string;
  /** the continent's word: the continent's own countries tint */
  contAt: string; cont: string[]; contFill: string;
  /** its middle, for the beacon, pin and label */
  mid: LL; label: string; labelAt?: LL;
  /** the area sign: the land fills as the figure rolls */
  signX: number; signY: number;
  /** the shelf so far (chips before this one) */
  shelf: string[]; shelfAt?: number[];
  /** an event (usually timed after the figure is said): this winner's flag chip flies up onto the shelf */
  chipAt?: string;
  /** frames the dive takes (eased on a log scale, so a big dive never jumps) */
  zoomDur?: number;
  /** the beacon is lit from the first frame (the eye finds the speck before the dive) */
  early?: boolean;
  under?: (m: M, f: Frame) => React.ReactNode;
  extra?: (m: M, f: Frame) => React.ReactNode;
  over?: (m: M) => React.ReactNode;
};

/** One continent's smallest country, found close on its spot. */
export const Spot: React.FC<{ p: Parameters<typeof motion>[0]; c: SpotCfg }> = ({ p, c }) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { area?: string } }).fig ?? {};
  const co = m.at(c.contAt, 2), nm = m.at(c.nameAt, 14), zm = m.at(c.zoomAt, 20);
  const zd = c.zoomDur ?? 24;
  const f = mix(c.from, c.to, m.lerp([zm - 4, zm - 4 + zd], [0, 1]));
  const roll = m.lerp([nm + 4, nm + 22], [0, 1]);   // the figure lands as it is said, right after the name
  const colors: Record<string, Fill> = {};
  for (const n of c.cont) colors[n] = { fill: c.contFill, k: m.lerp([co, co + 10], [0, 0.55]) };
  colors[c.name] = { fill: c.fill, k: Math.max(0.15, roll), flag: c.flag, trace: m.lerp([nm, nm + 24], [0, 1]), traceColor: "#ffe46b" };
  const shelfAt = c.shelfAt ?? c.shelf.map(() => -100);
  return (
    <g>
      <g transform={`translate(540 960) scale(${1.02 + m.wave(90, 0.01)}) translate(-540 -960)`}>
        <Map f={f} colors={colors}>
          {c.under ? c.under(m, f) : null}
          <Beacon at={c.mid} k={c.early ? 1 - 0.5 * m.lerp([nm + 10, nm + 30], [0, 1]) : m.lerp([nm - 2, nm + 8], [0, 1])} t={m.t} r={c.early ? 34 + 10 * m.pulse(nm, 8) : 34} />
          <MapPin at={c.mid} k={m.pop(nm + 6)} hit={zm + 10} color="#e8453c" r={30} />
          <MapLabel at={c.labelAt ?? c.mid} text={c.label} size={60} k={m.pop(nm + 2)} hit={zm + 16} dy={110} />
          {c.extra ? c.extra(m, f) : null}
        </Map>
      </g>
      <Shelf names={c.chipAt ? [...c.shelf, c.flag] : c.shelf} at={c.chipAt ? [...shelfAt, m.at(c.chipAt, m.end - 6)] : shelfAt} t={m.t} />
      <Sign x={c.signX} y={c.signY} text={countText(fig.area ?? "", roll)} size={74} h={120} pole={150} k={m.pop(nm + 4)} hit={nm + 24} />
      {c.over ? c.over(m) : null}
    </g>
  );
};

/** The five tiny winners as magnifying lenses round the world map (the hook's frame 0 and the loop's last frame):
 * each lens holds its country's flag big, a leader line runs to its speck, and it lands with weight, bobs while on
 * screen and punches on its word. Drawn inside a `Map` (the leaders follow the camera); lens positions in frame px. */
export const LENSES: { flag: string; at: LL; x: number; y: number }[] = [
  { flag: "St. Kitts and Nevis", at: [-62.69, 17.26], x: 180, y: 470 },
  { flag: "Vatican", at: [12.434, 41.902], x: 540, y: 380 },
  { flag: "Nauru", at: [166.93, -0.52], x: 900, y: 470 },
  { flag: "Seychelles", at: [55.48, -4.66], x: 230, y: 1290 },
  { flag: "Maldives", at: [73.46, 3.73], x: 850, y: 1290 },
];
export const Lens: React.FC<{ flag: string; at: LL; x: number; y: number; r?: number; k: number; t: number; hit?: number; seed: number; label?: string; labelK?: number; dim?: number }> = ({ flag, at, x, y, r = 118, k, t, hit = -100, seed, label, labelK = 0, dim = 0 }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const xy = useAt()(at);
  if (k <= 0) return null;
  const kk = Math.max(0, k);
  const bob = Math.sin((t + seed * 23) / 19) * 7;
  const punch = 1 + 0.16 * Math.max(0, 1 - Math.abs(t - hit) / 7);
  const s = kk * punch * (1 - 0.18 * dim);
  const cx = x, cy = y + bob;
  const lead = Math.min(1, kk);
  return (
    <g opacity={Math.min(1, kk * 2) * (1 - 0.45 * dim)}>
      {xy ? (
        <g>
          <line x1={xy[0]} y1={xy[1]} x2={xy[0] + (cx - xy[0]) * lead} y2={xy[1] + (cy - xy[1]) * lead} stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <line x1={xy[0]} y1={xy[1]} x2={xy[0] + (cx - xy[0]) * lead} y2={xy[1] + (cy - xy[1]) * lead} stroke="#fff6d8" strokeWidth={6} strokeLinecap="round" />
          <circle cx={xy[0]} cy={xy[1]} r={11} fill="#ffe46b" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      <g transform={`translate(${cx} ${cy}) scale(${s}) rotate(${Math.sin((t + seed * 31) / 27) * 3})`}>
        <defs><clipPath id={`lc${uid}`}><circle cx={0} cy={0} r={r} /></clipPath></defs>
        <circle cx={9} cy={13} r={r + 8} fill={INK} opacity={0.32} />
        <circle cx={0} cy={0} r={r} fill="#f4e9cf" />
        <g clipPath={`url(#lc${uid})`}><FlagArt name={flag} x={-r * 1.5} y={-r} w={r * 3} h={r * 2} wave /></g>
        <circle cx={0} cy={0} r={r} fill="none" stroke={INK} strokeWidth={11} />
        <circle cx={0} cy={0} r={r - 9} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.75} />
        <path d={`M ${-r * 0.62} ${-r * 0.38} A ${r * 0.72} ${r * 0.72} 0 0 1 ${-r * 0.2} ${-r * 0.68}`} fill="none" stroke="#ffffff" strokeWidth={r * 0.08} strokeLinecap="round" opacity={0.6} />
        {label && labelK > 0 ? (
          <g transform={`translate(0 ${r + 58}) scale(${labelK})`}>
            <text x={0} y={0} fontFamily="Poppins" fontWeight={800} fontSize={52} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={9} paintOrder="stroke">{label}</text>
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** A small Seychelles-flag chip (the unit of the payoff's comparison). */
export const SeyChip: React.FC<{ s: number }> = ({ s }) => (
  <g>
    <FlagArt name="Seychelles" x={-s / 2} y={-s / 3} w={s} h={(s * 2) / 3} wave={false} />
    <rect x={-s / 2} y={-s / 3} width={s} height={(s * 2) / 3} fill="none" stroke={INK} strokeWidth={2.5} />
  </g>
);

export { Ring };
export default Spot;
