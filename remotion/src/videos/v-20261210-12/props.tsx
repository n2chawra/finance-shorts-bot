// Shared pieces for v-20261210-12 ("Every continent's highest peak, side by side"; device: lift and compare). Each
// continent's top summit drawn big on its real spot on the map (a peak that rises, snow, a climber, a height sign from
// params.fig), and the skyline: all seven stood side by side on one ground strip over the world map, drawn to scale
// from the heights in params (the hump with no sourced figure is drawn at its true share of Everest).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Glow, INK, STROKE } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { Alive } from "../../flat/life";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };
export const SEA = "#5f9fae";

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q], scale: a.scale * Math.pow(b.scale / a.scale, q) };
};

export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.35 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** A flat vintage map framed at `f`. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; kind?: "flat" | "polar" | "world"; children?: React.ReactNode }> = ({ f, colors = {}, kind = "flat", children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind={kind} look="vintage" political={0.35} sea={SEA}
    detail={f.scale > 1400 ? "50m" : "110m"} colors={colors}>
    <SeaMarks />
    {children}
  </WorldMap>
);

export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A big mountain standing at (x, y) (its foot), `h` tall, risen by `k`; `twin` gives it two summits; `snow` 0..1. */
export const Mountain: React.FC<{ x: number; y: number; h: number; w?: number; k?: number; snow?: number; twin?: boolean; color?: string; hit?: number; seed?: string; glow?: number }> = ({
  x, y, h, w, k = 1, snow = 1, twin = false, color = "#8d7a68", hit, seed = "mtn", glow = 0,
}) => {
  if (k <= 0) return null;
  const q = Math.min(1.06, k);
  const W = w ?? h * 1.5;
  const top = y - h;
  const d = twin
    ? `M${x - W / 2},${y} L${x - W * 0.12},${top + h * 0.08} L${x - W * 0.02},${top + h * 0.2} L${x + W * 0.1},${top} L${x + W / 2},${y} Z`
    : `M${x - W / 2},${y} L${x - W * 0.08},${top + h * 0.06} L${x},${top} L${x + W * 0.1},${top + h * 0.1} L${x + W / 2},${y} Z`;
  const capY = top + h * 0.32;
  const cap = twin
    ? `M${x - W * 0.2},${capY} L${x - W * 0.12},${top + h * 0.08} L${x - W * 0.02},${top + h * 0.2} L${x + W * 0.1},${top} L${x + W * 0.22},${capY} L${x + W * 0.1},${capY - h * 0.06} L${x},${capY + h * 0.02} L${x - W * 0.1},${capY - h * 0.05} Z`
    : `M${x - W * 0.18},${capY} L${x - W * 0.08},${top + h * 0.06} L${x},${top} L${x + W * 0.1},${top + h * 0.1} L${x + W * 0.2},${capY} L${x + W * 0.08},${capY - h * 0.07} L${x},${capY + h * 0.02} L${x - W * 0.09},${capY - h * 0.06} Z`;
  return (
    <Alive x={x} y={y} k={1} hit={hit} seed={seed} shadow={0}>
      <g transform={`translate(${x} ${y}) scale(1 ${q}) translate(${-x} ${-y})`}>
        {glow > 0 ? <Glow x={x} y={top + h * 0.3} r={W * 0.6} color="#fff2b0" o={0.6 * glow} /> : null}
        <ellipse cx={x} cy={y + 6} rx={W * 0.55} ry={W * 0.06} fill={INK} opacity={0.3} />
        <path d={d} fill={color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        <path d={`M${x + W * (twin ? 0.1 : 0)},${top} L${x + W / 2},${y} L${x + W * 0.12},${y} Z`} fill={INK} opacity={0.18} />
        {snow > 0 ? <path d={cap} fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={Math.min(1, snow)} /> : null}
      </g>
    </Alive>
  );
};

/** A climber on a slope from (x0, y0) to (x1, y1), `k` of the way up. */
export const Climber: React.FC<{ x0: number; y0: number; x1: number; y1: number; k: number; s?: number; flag?: boolean; t: number; o?: number }> = ({ x0, y0, x1, y1, k, s = 60, flag = false, t, o = 1 }) => {
  if (o <= 0) return null;
  const q = Math.max(0, Math.min(1, k));
  const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
  const step = Math.sin(t / 3) * 18 * (q > 0 && q < 1 ? 1 : 0);
  return (
    <g opacity={o}>
      <Char x={x} y={y} s={s} outfit="tee" top="#e8453c" hat="#f2c14e" face="happy" armL={[30 + step, 10]} armR={flag ? [170, 0] : [30 - step, 10]} />
      {flag ? <g><line x1={x + s * 0.25} y1={y - s * 2.9} x2={x + s * 0.25} y2={y - s * 4.4} stroke={INK} strokeWidth={5} /><path d={`M${x + s * 0.25},${y - s * 4.4} l${s * 0.9},${s * 0.25} l${-s * 0.9},${s * 0.25} Z`} fill="#ffd84a" stroke={INK} strokeWidth={3} /></g> : null}
    </g>
  );
};

/** A big question mark that drops in and bobs. */
export const QMark: React.FC<{ x: number; y: number; k: number; t: number; size?: number }> = ({ x, y, k, t, size = 200 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={INK} opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={8}>?</text>
    </g>
  );
};

/** Parse a height figure from params ("8,848.86 m") into a number, for drawing only (0 when missing). */
export const num = (s?: string): number => {
  const m = (s ?? "").replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : 0;
};

export type Peakish = { key: string; share: number };
/** The skyline: peaks side by side on a ground strip from x0 to x1 at y, `hMax` the tallest's height, each risen by its `k`. */
export const Skyline: React.FC<{ peaks: Peakish[]; x0: number; x1: number; y: number; hMax: number; ks: number[]; hit?: number[]; glow?: number[] }> = ({ peaks, x0, x1, y, hMax, ks, hit = [], glow = [] }) => {
  const n = peaks.length, step = (x1 - x0) / n;
  return (
    <g>
      <rect x={x0 - 40} y={y} width={x1 - x0 + 80} height={46} rx={14} fill="#c9a66b" stroke={INK} strokeWidth={STROKE} />
      {peaks.map((pk, i) => (
        <Mountain key={pk.key} seed={pk.key} x={x0 + step * (i + 0.5)} y={y + 4} h={Math.max(30, hMax * pk.share)} w={step * 1.25} k={ks[i] ?? 1} hit={hit[i]} glow={glow[i] ?? 0} snow={pk.share > 0.4 ? 1 : 0} color={pk.share > 0.4 ? "#8d7a68" : "#6fa35a"} />
      ))}
    </g>
  );
};


export const PeakTag: React.FC<{ x: number; y: number; text: string; k?: number; hit?: number; color?: string }> = ({ x, y, text, k = 1, hit, color = "#fff6e0" }) => {
  if (k <= 0) return null;
  const fs = 50, w = text.length * fs * 0.68 + 40;
  const cx = Math.min(Math.max(x, w / 2 + 30), 1080 - 160 - w / 2);
  return (
    <Alive x={cx} y={y} k={k} hit={hit} seed={`tag${text}`} shadow={0}>
      <line x1={x} y1={y + 34} x2={x} y2={y + 70} stroke={INK} strokeWidth={6} />
      <rect x={cx - w / 2} y={y - 40} width={w} height={76} rx={16} fill={color} stroke={INK} strokeWidth={STROKE} />
      <text x={cx} y={y + 14} fontFamily="Poppins" fontWeight={900} fontSize={fs} textAnchor="middle" fill={INK}>{text}</text>
    </Alive>
  );
};

const props = { Map, On, Mountain, Climber, QMark, Skyline, mix, num };
export default props;
