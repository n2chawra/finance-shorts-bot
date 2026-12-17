// Shared pieces for "Delimitation: UP ke ek MP ke peeche kitne log?" (India Maps; a debate told safely: UP lit teal and
// Keralam lit sand, two neutral tones of equal weight; each has its Lok Sabha chairs and a crowd of people dots, so
// "how many people stand behind one chair" is a picture). Every figure comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt, rng } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { IndiaMap, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

const PX_DEG = 180 / Math.PI;
export const upper = (focus: string[], pad = 90, lift = 110): Frame => {
  const f = frameOf(focus, 1080, 1640, pad);
  return { center: [f.center[0], f.center[1] - (lift * PX_DEG) / f.scale], scale: f.scale };
};
export const F = {
  india: upper(["India"], -30, 80),
  up: upper(["Uttar Pradesh"], 40),
  ker: upper(["Kerala", "Tamil Nadu"], 120),
  south: upper(["Kerala", "Tamil Nadu", "Karnataka"], 60),
  delhi: upper(["Delhi", "Haryana"], 140),
} satisfies Record<string, Frame>;

export const TEAL = "#2a9d8f";
export const SAND = "#e0a458";
export const UP: LL = [80.6, 26.9];
export const KER: LL = [76.4, 10.3];
export const DELHI: LL = [77.2, 28.6];

export const states = (up: Partial<StateFx> = {}, ker: Partial<StateFx> = {}, extra: Record<string, StateFx> = {}): Record<string, StateFx> => ({
  "Uttar Pradesh": { fill: TEAL, ...up }, Kerala: { fill: SAND, ...ker }, ...extra,
});

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states: st, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={st} dim={dim} sheet="#e9e2cf">{children}</IndiaMap>
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A Lok Sabha chair (green leather, wooden frame) with an MP figure sitting in it; `k` pops it in, `s` scales. */
export const Chair: React.FC<{ x: number; y: number; s?: number; k?: number; mp?: boolean; tone?: string }> = ({ x, y, s = 1, k = 1, mp = true, tone = "#2f7d4f" }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const sc = s * (0.5 + 0.5 * q + 0.12 * Math.sin(q * Math.PI));
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, k * 2)} data-probe="skip">
      <ellipse cx={0} cy={44} rx={46} ry={9} fill={INK} opacity={0.3} />
      <rect x={-34} y={-52} width={68} height={62} rx={14} fill={tone} stroke={INK} strokeWidth={5} />
      {mp ? <g><circle cx={0} cy={-30} r={17} fill="#f1c9a0" stroke={INK} strokeWidth={4} /><path d="M -22 6 Q -22 -12 0 -12 Q 22 -12 22 6 Z" fill="#f5f0e6" stroke={INK} strokeWidth={4} /></g> : null}
      <rect x={-42} y={4} width={84} height={20} rx={8} fill={tone} stroke={INK} strokeWidth={5} />
      <line x1={-34} y1={24} x2={-34} y2={44} stroke="#6b4a2a" strokeWidth={7} strokeLinecap="round" />
      <line x1={34} y1={24} x2={34} y2={44} stroke="#6b4a2a" strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

/** A crowd of people dots round (x, y): `n` dots within radius `r`, the first `n * k` shown, each bobbing a little. */
export const Crowd: React.FC<{ x: number; y: number; n: number; r: number; k: number; t: number; color?: string; seed?: string; dot?: number }> = ({ x, y, n, r, k, t, color = "#ffffff", seed = "c", dot = 9 }) => {
  if (k <= 0) return null;
  const R = rng(seed);
  const pts = Array.from({ length: n }, () => { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r; return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75, R()] as const; });
  const live = n * Math.min(1, k);
  return (
    <g data-probe="skip">
      {pts.map(([px, py, ph], i) => {
        // each person walks in on its own: drops from above on a small arc and lands with a squash
        const e = Math.max(0, Math.min(1, (live - i) / 3));
        if (e <= 0) return null;
        const fall = (1 - e) * (1 - e);
        const sq = 1 + 0.25 * Math.sin(e * Math.PI) * (e > 0.6 ? 1 : 0);
        return (
          <g key={i} transform={`translate(${px + fall * (ph - 0.5) * 60} ${py - fall * 70 + Math.sin(t / 7 + ph * 6) * 2}) scale(${sq} ${2 - sq})`} opacity={Math.min(1, e * 2)}>
            <circle r={dot} fill={color} stroke={INK} strokeWidth={2.5} />
            <circle cy={-dot * 1.5} r={dot * 0.6} fill={color} stroke={INK} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** A sign board in screen space (a title over a big value), dropping in with `k`, punching with `hit` (0..1). */
export const Board: React.FC<{ x: number; y: number; k: number; title: string; value: string; bg?: string; fg?: string; w?: number; hit?: number }> = ({
  x, y, k, title, value, bg = "#1f3b57", fg = "#ffffff", w = 560, hit = 0,
}) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  const vs = Math.min(96, (w - 70) / Math.max(1, value.length * 0.6));
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${1 + 0.08 * hit})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 10} y={-110 + 12} width={w} height={220} rx={26} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-110} w={w} h={220} r={26} fill={bg} sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 18} y={-92} width={w - 36} height={184} rx={16} fill="none" stroke={fg} strokeWidth={5} opacity={0.8} />
      <Txt x={0} y={-42} size={50} fill={fg} weight={700}>{title}</Txt>
      <Txt x={0} y={46} size={vs} fill={fg} weight={900}>{value}</Txt>
    </g>
  );
};

/** A name pill in screen space, kept inside the frame. */
export const Pill: React.FC<{ x: number; y: number; k: number; text: string; bg: string; size?: number }> = ({ x, y, k, text, bg, size = 50 }) => {
  if (k < 0.3) return null;
  const w = text.length * size * 0.6 + 60;
  const cx = Math.max(w / 2 + 40, Math.min(1080 - 170 - w / 2, x));
  return (
    <g transform={`translate(${cx} ${y}) scale(${1 + 0.12 * Math.sin(Math.min(1, k) * Math.PI)})`} opacity={Math.min(1, k)}>
      <rect x={-w / 2 + 6} y={-size * 0.8 + 8} width={w} height={size * 1.6} rx={size * 0.8} fill={INK} opacity={0.35} />
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={size * 0.8} fill={bg} stroke={INK} strokeWidth={6} />
      <Txt x={0} y={4} size={size} fill="#ffffff" weight={800}>{text}</Txt>
    </g>
  );
};

/** A round badge with a question mark, popping in with `k`. */
export const Ask: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 76 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * q + 0.15 * Math.sin(q * Math.PI)})`} opacity={Math.min(1, k * 2)}>
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};
export default MapView;

/** Where the two lenses sit (hook and loop share them so the loop lands on the hook's first frame). */
export const LENS_UP = [790, 470] as const;
export const LENS_KER = [790, 1110] as const;

/**
 * A round lens in screen space at (lx, ly), tied by a stalk to the state at (sx, sy): a close-up window on that state's
 * one Lok Sabha chair and the crowd standing behind it. UP's and Keralam's lenses are always drawn the same size, so
 * neither side outweighs the other; only the crowd differs. `k` opens it (springy), `crowd` pours people in (0..1).
 */
export const Lens: React.FC<{
  lx: number; ly: number; sx: number; sy: number; r?: number; k: number; crowd: number; n: number; t: number;
  rim: string; seed: string; dot?: string; label: string; hit?: number;
}> = ({ lx, ly: ly0, sx, sy, r = 220, k, crowd, n, t, rim, seed, dot = "#ffffff", label }) => {
  if (k <= 0) return null;
  const q = Math.min(1.15, k);
  const R = r * q;
  const ly = ly0 + Math.sin(t / 22 + (seed === "hu" ? 0 : 2.2)) * 7;   // idle: the lens floats a little, each on its own phase
  const ang = Math.atan2(sy - ly, sx - lx);
  const ex = lx + Math.cos(ang) * R * 0.9, ey = ly + Math.sin(ang) * R * 0.9;
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const id = `lens-${seed}`;
  return (
    <g data-probe="skip" opacity={Math.min(1, k * 2)}>
      <path d={`M ${sx} ${sy} L ${ex + nx * 34} ${ey + ny * 34} L ${ex - nx * 34} ${ey - ny * 34} Z`} fill={rim} stroke={INK} strokeWidth={4} opacity={0.9} />
      <circle cx={sx} cy={sy} r={14} fill={rim} stroke={INK} strokeWidth={5} />
      <ellipse cx={lx + 10} cy={ly + 16} rx={R} ry={R} fill={INK} opacity={0.35} />
      <defs><clipPath id={id}><circle cx={lx} cy={ly} r={R * 0.93} /></clipPath></defs>
      <circle cx={lx} cy={ly} r={R} fill="#13283d" stroke={INK} strokeWidth={6} />
      <g clipPath={`url(#${id})`}>
        <rect x={lx - R} y={ly + R * 0.35} width={R * 2} height={R} fill="#1c3a55" />
        <Crowd x={lx} y={ly + R * 0.12} n={n} r={R * 0.82} k={crowd} t={t} seed={seed} color={dot} dot={11} />
        <Chair x={lx} y={ly + R * 0.05} s={R / 115} k={1} />
      </g>
      <circle cx={lx} cy={ly} r={R} fill="none" stroke={rim} strokeWidth={16} />
      <circle cx={lx} cy={ly} r={R + 8} fill="none" stroke={INK} strokeWidth={4} />
      <path d={`M ${lx - R * 0.62} ${ly - R * 0.42} A ${R * 0.75} ${R * 0.75} 0 0 1 ${lx - R * 0.15} ${ly - R * 0.72}`} fill="none" stroke="#ffffff" strokeWidth={R * 0.05} strokeLinecap="round" opacity={0.45} />
      <Pill x={lx} y={ly - R - 10} k={Math.min(1, k)} text={label} bg={rim} size={50} />
    </g>
  );
};
