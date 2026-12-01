// Shared pieces for "Arunachal mein suraj pehle, phir bhi ghadi ek?": dawn on India's map. A night shade lies over the
// west while the sun rises on Arunachal; rulers measure India's width and length; the dawn line sweeps west state by
// state; one bright line through Mirzapur sets every clock; Assam's tea gardens keep their own clock. Device: the dawn
// sweep on India's official map (flat/india.tsx). Every figure comes from params.fig; clocks carry hands, no numerals.
import React from "react";
import { INK, STROKE, Txt } from "../../flat/kit";
import { IndiaMap, SeaRipples, frameOf, type StateFx } from "../../flat/india";
import { useMap } from "../../flat/map";

export type Frame = { center: [number, number]; scale: number };
const DEG = 180 / Math.PI;
export const fit = (names: string[], zoom = 1, pad = 150, lift = 260): Frame => {
  const f = frameOf(names, 1080, 1250, pad);
  const scale = f.scale * zoom;
  return { center: [f.center[0], f.center[1] - (lift / scale) * DEG], scale };
};
export const lerpF = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * q) };
};

export const F = {
  all: fit(["India"], 1.28, 50, 110),
  wide: fit(["India"], 0.97, 40, -170),
  up: fit(["Uttar Pradesh"], 1.0, 170, 230),
  mirza: fit(["Uttar Pradesh", "Bihar"], 1.35, 170, 200),
  assam: fit(["Assam", "Meghalaya"], 1.0, 140, 230),
};

export const GOLD = "#ffc43d", DAWN = "#ffb347";
export const MIRZAPUR: [number, number] = [82.57, 25.15];
export const MERIDIAN = 82.5;

/** The map; `states` paints states. */
export const MapWith: React.FC<{ f: Frame; states?: Record<string, StateFx>; t: number; children?: React.ReactNode }> = ({ f, states = {}, t, children }) => (
  <IndiaMap w={1080} h={1920} frame={f} states={states} dim={0.45} sheet="#f1e6cf">
    <SeaRipples t={t} k={0.8} />
    {children}
  </IndiaMap>
);

/** Night over everything west of longitude `lon` (a soft dawn edge), with a few stars twinkling; inside IndiaMap. */
export const Night: React.FC<{ lon: number; t: number; o?: number }> = ({ lon, t, o = 0.46 }) => {
  const { proj } = useMap();
  const p = proj([lon, 22]) as [number, number] | null;
  if (!p) return null;
  const x = p[0];
  const stars = [[0.12, 0.18], [0.3, 0.1], [0.22, 0.32], [0.45, 0.22], [0.08, 0.42], [0.38, 0.4], [0.55, 0.12], [0.16, 0.55]];
  return (
    <g data-probe="skip">
      <defs>
        <linearGradient id="v62night" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0a1430" stopOpacity={o} />
          <stop offset="0.8" stopColor="#0a1430" stopOpacity={o} />
          <stop offset="1" stopColor="#0a1430" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="v62dawn" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={DAWN} stopOpacity={0} />
          <stop offset="0.5" stopColor={DAWN} stopOpacity={0.45} />
          <stop offset="1" stopColor={DAWN} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-600} width={x + 1200 + 60} height={3200} fill="url(#v62night)" />
      <rect x={x - 40} y={-600} width={220} height={3200} fill="url(#v62dawn)" />
      {stars.map(([sx, sy], i) => {
        const X = -40 + sx! * 1080, Y = 120 + sy! * 1500;
        if (X > x - 60) return null;
        const tw = 0.5 + 0.5 * Math.sin(t / 7 + i * 1.7);
        return <path key={i} d={`M ${X} ${Y - 14} L ${X + 4} ${Y - 4} L ${X + 14} ${Y} L ${X + 4} ${Y + 4} L ${X} ${Y + 14} L ${X - 4} ${Y + 4} L ${X - 14} ${Y} L ${X - 4} ${Y - 4} Z`} fill="#fff6c8" opacity={0.4 + 0.6 * tw} />;
      })}
    </g>
  );
};

/** A sun with turning rays at (x, y), `k` rises it. */
export const Sun: React.FC<{ x: number; y: number; r?: number; k: number; t: number }> = ({ x, y, r = 80, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y + (1 - q) * 120})`} opacity={Math.min(1, k * 2)} data-probe="skip">
      <circle r={r * 2.2} fill={DAWN} opacity={0.25} />
      <g transform={`rotate(${t * 0.8})`}>
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-7} y={-r * 1.75} width={14} height={r * 0.5} rx={7} fill="#ffd84a" stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
      </g>
      <circle r={r} fill="#ffd84a" stroke={INK} strokeWidth={STROKE} />
      <circle r={r * 0.7} fill="#ffe680" opacity={0.7} />
    </g>
  );
};

/** A clock face at (x, y) with hands (no numerals): `h` hour 0..12, `mi` minutes 0..60; `k` pops it; `bg` its face. */
export const Clock: React.FC<{ x: number; y: number; r?: number; k: number; h?: number; mi?: number; bg?: string; ring?: string; post?: boolean }> = ({ x, y, r = 80, k, h = 6, mi = 0, bg = "#ffffff", ring = "#e8453c", post = false }) => {
  if (k <= 0) return null;
  const s = 0.5 + 0.5 * Math.min(1, k) + 0.12 * Math.sin(Math.min(1, k) * Math.PI);
  const ha = ((h % 12) + mi / 60) * 30, ma = mi * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      {post ? <rect x={-10} y={r} width={20} height={r * 2.2} fill="#7a5a3a" stroke={INK} strokeWidth={4} /> : null}
      <circle r={r} fill={INK} opacity={0.35} transform="translate(6 8)" />
      <circle r={r} fill={ring} stroke={INK} strokeWidth={STROKE} />
      <circle r={r * 0.84} fill={bg} stroke={INK} strokeWidth={3} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-3} y={-r * 0.8} width={6} height={i % 3 ? r * 0.1 : r * 0.18} fill={INK} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.45} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.68} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={8} fill={INK} />
    </g>
  );
};

/** A ruler from a to b ([lon, lat]) drawn as `k` goes 0 -> 1, with ticks; inside IndiaMap. */
export const Ruler: React.FC<{ a: [number, number]; b: [number, number]; k: number; color?: string }> = ({ a, b, k, color = "#ffd84a" }) => {
  const { proj } = useMap();
  const pa = proj(a) as [number, number] | null, pb = proj(b) as [number, number] | null;
  if (!pa || !pb || k <= 0) return null;
  const q = Math.min(1, k), x2 = pa[0] + (pb[0] - pa[0]) * q, y2 = pa[1] + (pb[1] - pa[1]) * q;
  const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), n = Math.floor(len / 50);
  const ux = (pb[0] - pa[0]) / len, uy = (pb[1] - pa[1]) / len;
  return (
    <g>
      <line x1={pa[0]} y1={pa[1]} x2={x2} y2={y2} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={pa[0]} y1={pa[1]} x2={x2} y2={y2} stroke={color} strokeWidth={14} strokeLinecap="round" />
      {Array.from({ length: n + 1 }, (_, i) => {
        const d = i * 50;
        if (d > len * q) return null;
        const cx = pa[0] + ux * d, cy = pa[1] + uy * d;
        return <line key={i} x1={cx - uy * 12} y1={cy + ux * 12} x2={cx + uy * 12} y2={cy - ux * 12} stroke={INK} strokeWidth={3} />;
      })}
      <circle cx={pa[0]} cy={pa[1]} r={14} fill={color} stroke={INK} strokeWidth={5} />
      {q >= 1 ? <circle cx={pb[0]} cy={pb[1]} r={14} fill={color} stroke={INK} strokeWidth={5} /> : null}
    </g>
  );
};

/** A label board at (x, y): a dark board with a small word and a big figure; `k` drops it in. */
export const Board: React.FC<{ x: number; y: number; k: number; value: string; word?: string; fs?: number; bg?: string; fg?: string }> = ({ x, y, k, value, word, fs = 76, bg = "#1d2a3d", fg = "#ffffff" }) => {
  if (k <= 0) return null;
  const W = Math.max(word ? 300 : 240, value.length * fs * 0.6 + 70), H = word ? fs * 1.9 : fs * 1.45;
  const bx = Math.min(Math.max(x, W / 2 + 50), 1080 - 170 - W / 2);
  const drop = (1 - Math.min(1, k)) * -140;
  return (
    <g transform={`translate(${bx} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 7} y={-H / 2 + 9} width={W} height={H} rx={20} fill={INK} opacity={0.38} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={20} fill={bg} stroke={INK} strokeWidth={STROKE} />
      {word ? <Txt x={0} y={-H / 2 + 38} size={44} fill={bg === "#1d2a3d" ? "#ffd84a" : fg} weight={800}>{word}</Txt> : null}
      <Txt x={0} y={word ? 24 : 2} size={fs} fill={fg} weight={900}>{value}</Txt>
    </g>
  );
};

/** At a [lon, lat] point on the map. */
export const At: React.FC<{ ll: [number, number]; children: (x: number, y: number) => React.ReactNode }> = ({ ll, children }) => {
  const { proj } = useMap();
  const p = proj(ll) as [number, number] | null;
  if (!p) return null;
  return <>{children(p[0], p[1])}</>;
};

/** The standard line down India at MERIDIAN, drawn north to south as `k` goes 0 -> 1, glowing; inside IndiaMap. */
export const Meridian: React.FC<{ k: number; glow?: number }> = ({ k, glow = 0 }) => {
  const { proj } = useMap();
  const a = proj([MERIDIAN, 31]) as [number, number] | null, b = proj([MERIDIAN, 7]) as [number, number] | null;
  if (!a || !b || k <= 0) return null;
  const y2 = a[1] + (b[1] - a[1]) * Math.min(1, k);
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={y2} stroke="#ff5fa8" strokeOpacity={0.35 + 0.3 * glow} strokeWidth={34} strokeLinecap="round" data-probe="skip" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={y2} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={y2} stroke="#ff5fa8" strokeWidth={8} strokeLinecap="round" strokeDasharray="26 14" />
    </g>
  );
};

/** A map pin with a name pill at (x, y). */
export const Pin: React.FC<{ x: number; y: number; k: number; text: string }> = ({ x, y, k, text }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140, W = text.length * 34 + 90;
  return (
    <g transform={`translate(${x} ${y + drop})`}>
      <path d="M 0 0 C -12 -30 -40 -48 -40 -80 A 40 40 0 1 1 40 -80 C 40 -48 12 -30 0 0 Z" fill="#e8453c" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-80} r={15} fill="#ffffff" stroke={INK} strokeWidth={4} />
      <line x1={0} y1={0} x2={-70} y2={70} stroke={INK} strokeWidth={6} />
      <g transform={`translate(${-70 - W / 2 + 10} 70)`}>
        <rect x={-W / 2} y={-42} width={W} height={84} rx={42} fill="#1d2a3d" stroke="#ffffff" strokeWidth={5} />
        <Txt x={0} y={2} size={54} fill="#ffffff" weight={800}>{text}</Txt>
      </g>
    </g>
  );
};

/** A tea bush: a rounded green clump at (x, y), growing with `k`. */
export const Bush: React.FC<{ x: number; y: number; k: number; s?: number; t: number }> = ({ x, y, k, s = 1, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k) * s;
  return (
    <g transform={`translate(${x} ${y}) scale(${q}) rotate(${Math.sin(t / 13 + x) * 2})`}>
      <ellipse cx={0} cy={4} rx={44} ry={10} fill={INK} opacity={0.3} />
      <path d="M -42 0 C -46 -30 -20 -46 0 -44 C 22 -46 46 -30 42 0 Z" fill="#2f9e4f" stroke={INK} strokeWidth={4} />
      <path d="M -24 -24 q 8 -8 16 0 M 4 -32 q 8 -8 16 0" fill="none" stroke="#7fd68f" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

const props = { F };
export default props;
