// Shared pieces for "Maharashtra mein do sadan, Gujarat mein ek kyun?": the six states with a second house (Vidhan
// Parishad), each made on screen on its name: the state paints in and a small council house rises on it with its seat
// board; Gujarat and the rest keep one plate; Tamil Nadu's old council is shuttered. Device: the two-plate fill-up on
// India's official map (flat/india.tsx). Every figure comes from params.fig.
import React from "react";
import { INK, STROKE, Txt } from "../../flat/kit";
import { IndiaMap, SeaRipples, frameOf, type StateFx } from "../../flat/india";
import { useMap } from "../../flat/map";
import data from "../../flat/data/india.json";

export type Frame = { center: [number, number]; scale: number };
const DEG = 180 / Math.PI;

/** These states framed in the frame's upper part, so the captions keep the bottom. */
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

export const MH = "Maharashtra", GJ = "Gujarat", UP = "Uttar Pradesh", BI = "Bihar", KA = "Karnataka", AP = "Andhra Pradesh", TG = "Telangana", TN = "Tamil Nadu";
/** The six two-house states' colours (no two neighbours alike); Gujarat blue for its one house. */
export const COL: Record<string, string> = {
  [MH]: "#f08a3c", [UP]: "#f5c542", [BI]: "#e8608a", [KA]: "#e8453c", [AP]: "#2fb3a0", [TG]: "#9b6fe0", [GJ]: "#5ab0e8", [TN]: "#9aa3ad",
};
export const SIX = [MH, UP, BI, KA, AP, TG];

export const F = {
  hook: fit([MH, GJ], 1.0, 130, 230),
  mh: fit([MH], 1.15, 170, 300),
  all: fit(["India"], 1, 60, 180),
  allBig: fit(["India"], 1.22, 60, 120),
  north: fit([UP, BI], 1.0, 140, 230),
  south: fit([KA, AP, TG], 1.0, 140, 230),
  tn: fit([TN], 1.1, 200, 120),
};

/** The map with these states painted (lifted a little); `cur` adds the beat's own effects on top. */
export const MapWith: React.FC<{ f: Frame; done: string[]; cur?: Record<string, StateFx>; t: number; dim?: number; children?: React.ReactNode }> = ({ f, done, cur = {}, t, dim = 0.45, children }) => {
  const states: Record<string, StateFx> = {};
  for (const s of done) states[s] = { fill: COL[s] ?? "#f5c542", lift: 0.25 };
  return (
    <IndiaMap w={1080} h={1920} frame={f} states={{ ...states, ...cur }} dim={dim} sheet="#f1e6cf">
      <SeaRipples t={t} k={0.8} />
      {children}
    </IndiaMap>
  );
};

type Feat = { type: "Feature"; properties: { name: string }; geometry: unknown };
const STATES = (data as unknown as { states: Feat[] }).states;
/** A state's middle on screen. */
export const AtState: React.FC<{ state: string; children: (x: number, y: number) => React.ReactNode }> = ({ state, children }) => {
  const { path } = useMap();
  const s = STATES.find((q) => q.properties.name === state);
  if (!s) return null;
  const [x, y] = path.centroid(s as unknown as Parameters<typeof path.centroid>[0]);
  if (!isFinite(x)) return null;
  return <>{children(x, y)}</>;
};

const clampX = (x: number, w: number) => Math.min(Math.max(x, w / 2 + 50), 1080 - 170 - w / 2);

/** A hanging nameplate (a house's name) at (x, y): drops in with `k`, swings with `t`; `cross` 0..1 strikes it red,
 * `empty` draws it as a dotted empty slot. */
export const NamePlate: React.FC<{ x: number; y: number; k: number; text: string; t: number; bg?: string; size?: number; cross?: number; empty?: boolean }> = ({ x, y, k, text, t, bg = "#ffffff", size = 50, cross = 0, empty = false }) => {
  if (k <= 0) return null;
  const W = Math.max(260, text.length * size * 0.6 + 80), H = size * 1.6;
  const bx = clampX(x, W), drop = (1 - Math.min(1, k)) * -180;
  return (
    <g transform={`translate(${bx} ${y + drop}) rotate(${Math.sin(t / 11 + x) * 2.2})`} opacity={Math.min(1, k * 2)}>
      <line x1={-W / 3} y1={-H / 2} x2={-W / 4} y2={-H / 2 - 50} stroke={INK} strokeWidth={5} />
      <line x1={W / 3} y1={-H / 2} x2={W / 4} y2={-H / 2 - 50} stroke={INK} strokeWidth={5} />
      {empty ? (
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={18} fill="#ffffff" fillOpacity={0.25} stroke={INK} strokeWidth={STROKE * 0.8} strokeDasharray="18 12" />
      ) : (
        <>
          <rect x={-W / 2 + 7} y={-H / 2 + 9} width={W} height={H} rx={18} fill={INK} opacity={0.38} />
          <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={18} fill={bg} stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={2} size={size} fill={INK} weight={800}>{text}</Txt>
        </>
      )}
      {cross > 0 ? (
        <g stroke="#e8453c" strokeWidth={16} strokeLinecap="round">
          <line x1={-H * 0.45} y1={-H * 0.45} x2={-H * 0.45 + H * 0.9 * Math.min(1, cross * 2)} y2={-H * 0.45 + H * 0.9 * Math.min(1, cross * 2)} />
          {cross > 0.5 ? <line x1={H * 0.45} y1={-H * 0.45} x2={H * 0.45 - H * 0.9 * Math.min(1, (cross - 0.5) * 2)} y2={-H * 0.45 + H * 0.9 * Math.min(1, (cross - 0.5) * 2)} /> : null}
        </g>
      ) : null}
    </g>
  );
};

/** A small council house standing at (x, y) (its base): steps, columns, a pediment and a dome, rising with `k`; a seat
 * board on a post above it shows `seats` (already counted by the caller). `rows` 0..1 fills its front with seat rows;
 * `shut` 0..1 drops shutters over the columns; `old` turns it sepia. */
export const House: React.FC<{ x: number; y: number; k: number; s?: number; seats?: string; board?: number; rows?: number; shut?: number; old?: boolean; tint?: string; star?: number; t?: number }> = ({
  x, y, k, s = 1, seats = "", board = 0, rows = 0, shut = 0, old = false, tint = "#ffffff", star = 0, t = 0,
}) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const wall = old ? "#d9c7a3" : "#fbf6ea", roof = old ? "#a8875a" : tint, dome = old ? "#b89a6a" : shadeish(tint);
  const sq = 1 + 0.12 * Math.sin(q * Math.PI);
  return (
    <g>
    <g transform={`translate(${x} ${y}) scale(${s * q} ${s * q * sq})`}>
      <ellipse cx={0} cy={6} rx={150} ry={20} fill={INK} opacity={0.3} />
      {/* steps */}
      <rect x={-140} y={-24} width={280} height={24} fill={wall} stroke={INK} strokeWidth={5} />
      <rect x={-120} y={-44} width={240} height={20} fill={wall} stroke={INK} strokeWidth={5} />
      {/* columns */}
      <rect x={-110} y={-150} width={220} height={106} fill={old ? "#c4ad85" : "#efe3c8"} stroke={INK} strokeWidth={5} />
      {[-90, -45, 0, 45, 90].map((cx) => <rect key={cx} x={cx - 10} y={-150} width={20} height={106} fill={wall} stroke={INK} strokeWidth={4} />)}
      {/* seat rows inside, on `rows` */}
      {rows > 0 ? [0, 1, 2].map((r) => (
        <g key={r} opacity={Math.min(1, Math.max(0, rows * 3 - r))}>
          {[-80, -58, -36, -14, 8, 30, 52, 74].map((sx) => <rect key={sx} x={sx - 2 + (r % 2) * 6} y={-80 - r * 22} width={14} height={12} rx={3} fill={tint === "#ffffff" ? "#2fb37a" : tint} stroke={INK} strokeWidth={2.5} />)}
        </g>
      )) : null}
      {/* shutters */}
      {shut > 0 ? <rect x={-110} y={-150} width={220} height={106 * Math.min(1, shut)} fill="#6b6f78" stroke={INK} strokeWidth={5} /> : null}
      {shut > 0 ? Array.from({ length: Math.floor(10 * Math.min(1, shut)) }, (_, i) => <line key={i} x1={-108} x2={108} y1={-150 + i * 10.6} y2={-150 + i * 10.6} stroke={INK} strokeWidth={2} opacity={0.5} />) : null}
      {/* pediment and dome */}
      <path d="M -130 -150 L 0 -200 L 130 -150 Z" fill={roof} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -50 -196 A 50 50 0 0 1 50 -196 Z" fill={dome} stroke={INK} strokeWidth={5} transform="translate(0 -4)" />
      <line x1={0} y1={-250} x2={0} y2={-280} stroke={INK} strokeWidth={4} />
      <path d={`M 0 -280 L ${26 + Math.sin(t / 6) * 4} -272 L 0 -264 Z`} fill="#ff9933" stroke={INK} strokeWidth={2} />
    </g>
      {/* the seat board, not scaled with the house so its figure stays readable */}
      {board > 0 && seats ? (
        <g transform={`translate(${x} ${y - 250 * s * q - 80 - (1 - Math.min(1, board)) * 60})`} opacity={Math.min(1, board * 2)}>
          <rect x={-115 + 6} y={-62 + 8} width={230} height={124} rx={20} fill={INK} opacity={0.38} />
          <rect x={-115} y={-62} width={230} height={124} rx={20} fill="#1d2a3d" stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={-22} size={44} fill="#ffd84a" weight={800}>सीटें</Txt>
          <Txt x={0} y={30} size={66} fill="#ffffff" weight={900}>{seats}</Txt>
          {star > 0 ? <Star x={112} y={-58} r={34 * Math.min(1, star)} /> : null}
        </g>
      ) : null}
    </g>
  );
};
const shadeish = (hex: string) => (hex === "#ffffff" ? "#e9dcc0" : hex);

export const Star: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  if (r <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`;
  }).join(" ");
  return <polygon points={pts} fill="#ffd84a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
};

/** A round badge at (x, y) with a big figure and a small word under it; `k` drops it in. */
export const Badge: React.FC<{ x: number; y: number; k: number; value: string; word: string; t: number; glow?: number }> = ({ x, y, k, value, word, t, glow = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), s = 0.5 + 0.5 * q + 0.12 * Math.sin(q * Math.PI);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 9) * 5}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      {glow > 0 ? <circle r={170} fill="#ffd84a" opacity={0.35 * glow} data-probe="skip" /> : null}
      <circle r={140} fill={INK} opacity={0.35} transform="translate(8 10)" />
      <circle r={140} fill="#ffc43d" stroke={INK} strokeWidth={STROKE * 1.2} />
      <circle r={118} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="12 9" opacity={0.6} />
      <Txt x={0} y={-18} size={130} fill={INK} weight={900}>{value}</Txt>
      <Txt x={0} y={78} size={46} fill={INK} weight={800}>{word}</Txt>
    </g>
  );
};

/** A map pin with a question mark at (x, y), dropping in with `k`, pulsing with `pulse`. */
export const QPin: React.FC<{ x: number; y: number; k: number; pulse?: number }> = ({ x, y, k, pulse = 0 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140, s = 1 + 0.2 * pulse;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={4} rx={20} ry={7} fill={INK} opacity={0.35} />
      <path d="M 0 0 C -12 -30 -46 -52 -46 -88 A 46 46 0 1 1 46 -88 C 46 -52 12 -30 0 0 Z" fill="#ffffff" stroke={INK} strokeWidth={6} />
      <Txt x={0} y={-86} size={64} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

/** A comment bubble at (x, y) holding a row of `n` little plates (one house or two). */
export const PlateBubble: React.FC<{ x: number; y: number; k: number; n: number; word: string; t: number }> = ({ x, y, k, n, word, t }) => {
  if (k <= 0) return null;
  const s = 0.5 + 0.5 * Math.min(1, k), W = 300, H = 200;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 10 + n) * 6}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <path d={`M ${-40} ${H / 2 - 4} L ${-60} ${H / 2 + 50} L ${10} ${H / 2 - 4} Z`} fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.8} />
      <rect x={-W / 2 + 7} y={-H / 2 + 9} width={W} height={H} rx={40} fill={INK} opacity={0.35} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={40} fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.8} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${(i - (n - 1) / 2) * 110} -20)`}>
          <rect x={-45} y={-28} width={90} height={56} rx={10} fill={i === 0 ? "#5ab0e8" : "#f08a3c"} stroke={INK} strokeWidth={5} />
          <path d="M -30 10 L -30 -6 L 0 -18 L 30 -6 L 30 10 Z" fill="#ffffff" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <Txt x={0} y={58} size={48} fill={INK} weight={800}>{word}</Txt>
    </g>
  );
};

const props = { COL, SIX };
export default props;
