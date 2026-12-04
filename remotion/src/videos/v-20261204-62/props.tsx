// Shared pieces for "Goa ka apna High Court kyun nahi?" (India's High Courts). Device: the map painted by court:
// Goa in Maharashtra's colour under one Bombay High Court with a bench at Panaji, Punjab and Haryana with Chandigarh,
// then the four north-eastern states under Gauhati. Court buildings stand on the map; every figure comes from params.fig.
import React from "react";
import { Ball, Block, INK, STROKE, Txt } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { IndiaMap, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { frameOf, lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const GOA = "Goa", MH = "Maharashtra", PB = "Punjab", HR = "Haryana", CH = "Chandigarh";
export const NE = ["Assam", "Arunachal Pradesh", "Nagaland", "Mizoram"];
export const GOA_C = "#f2b134", BOM_C = "#2aa198", PH_C = "#e58a2e", GAU_C = "#8a5cc7", RED = "#e8453c", GOLD = "#ffd84a";

export const AT: Record<string, LL> = {
  goa: [74.05, 15.3], panaji: [73.83, 15.49], mumbai: [72.88, 19.07], chd: [76.78, 30.73], guw: [91.74, 26.14],
  [PB]: [75.4, 30.9], [HR]: [76.2, 29.2], sea: [70.5, 17.5], ne: [93.5, 26.5], centre: [79.0, 22.5],
};

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const fit = (names: string[], pad: number, px = 230): Frame => lift(frameOf(names, 1080, 1360, pad), px);

export const F = {
  india: fit(["India"], 40, 200),
  goa: lift({ center: [74.45, 15.55], scale: frameOf([GOA], 1080, 1360, 250).scale * 0.62 }, 160),
  konkan: fit([GOA, MH], 110, 210),
  coast: lift({ center: [73.9, 17.2], scale: frameOf([GOA, MH], 1080, 1360, 110).scale * 1.5 }, 200),
  north: fit([PB, HR, CH], 90, 220),
  ne: fit(NE, 70, 220),
} satisfies Record<string, Frame>;

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e8d4">{children}</IndiaMap>
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);



export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 80 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill={RED} weight={900}>?</Txt>
    </g>
  );
};

/** A place pin with its name on a white flag, dropping onto (lon, lat). */
export const PlacePin: React.FC<{ at: LL; k: number; name: string; t: number; side?: 1 | -1; color?: string }> = ({ at, k, name, t, side = 1, color = RED }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260, sway = Math.sin(t / 11 + at[0]) * 1.5;
  const w = Math.max(200, name.length * 34 + 70), h = 90;
  const fx = side > 0 ? 20 : -20 - w;
  return (
    <g transform={`translate(${xy[0]} ${xy[1] + drop}) rotate(${sway})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={2} rx={22} ry={7} fill={INK} opacity={0.35} />
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={7} />
      <rect x={fx + 7} y={-168} width={w} height={h} rx={16} fill={INK} opacity={0.35} />
      <Block x={fx} y={-176} w={w} h={h} r={16} fill="#ffffff" sw={STROKE} shadow={false} />
      <Txt x={fx + w / 2} y={-130} size={52} fill={INK} weight={800}>{name}</Txt>
      <Ball x={0} y={-150} r={18} fill={color} sw={4} shadow={false} />
    </g>
  );
};


/** A fat arrow from (x1, y1) toward (x2, y2), drawn `k` of the way. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color: string }> = ({ x1, y1, x2, y2, k, color }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q;
  const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={18} strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M 0 -38 L 50 0 L 0 38 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** A sign board with a label and the figure big (screen pixels, its middle at x, y). */
export const CountBoard: React.FC<{ x: number; y: number; k: number; label: string; value: string; fill?: string }> = ({ x, y, k, label, value, fill = "#1f4f8a" }) => {
  if (k <= 0) return null;
  const W = 460, H = 240, s = 1 + (1 - Math.min(1, k)) * 0.7;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={-H / 2 + 12} width={W} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={24} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 16} y={-H / 2 + 16} width={W - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-48} size={52} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={56} size={120} fill="#ffd84a" weight={900}>{value}</Txt>
    </g>
  );
};


/** An open law book with a stamp mark that thumps on `stamp` (screen pixels, its middle at x, y). */
export const Book: React.FC<{ x: number; y: number; k: number; stamp: number; t: number; s?: number }> = ({ x, y, k, stamp, t, s = 1 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -400, rot = -3 + Math.sin(t / 17) * 1.2;
  const st = Math.max(0, Math.min(1, stamp)), sq = 1 + (1 - st) * 0.8;
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-232} y={-118} width={470} height={250} rx={18} fill={INK} opacity={0.4} />
      <Block x={-240} y={-130} w={480} h={250} r={18} fill="#7a2f2a" sw={STROKE} shadow={false} />
      <Block x={-222} y={-140} w={216} h={240} r={10} fill="#fffaf0" sw={5} shadow={false} />
      <Block x={6} y={-140} w={216} h={240} r={10} fill="#fffaf0" sw={5} shadow={false} />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-196} y={-108 + i * 32} width={160 - (i % 3) * 30} height={10} rx={5} fill="#c9bfa9" />)}
      {Array.from({ length: 3 }, (_, i) => <rect key={i} x={30} y={-108 + i * 32} width={150 - (i % 2) * 40} height={10} rx={5} fill="#c9bfa9" />)}
      {st > 0 ? (
        <g transform={`translate(114 30) scale(${sq}) rotate(-12)`} opacity={st}>
          <circle r={64} fill="none" stroke={RED} strokeWidth={9} />
          <circle r={46} fill="none" stroke={RED} strokeWidth={4} />
          <path d="M -24 0 L -6 20 L 28 -22" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

/** A comment bubble (screen pixels). */
export const CommentBubble: React.FC<{ x: number; y: number; k: number; text: string }> = ({ x, y, k, text }) => {
  if (k <= 0) return null;
  const w = 420, h = 130;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${0.8 + 0.2 * Math.min(1.1, k)})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={40} fill={INK} opacity={0.35} />
      <path d={`M ${-w * 0.25} ${h / 2 - 4} L ${-w * 0.32} ${h / 2 + 56} L ${-w * 0.08} ${h / 2 - 4} Z`} fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={40} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={4} size={56} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};


/** A High Court building: steps, six columns, a pediment, a dome and a name sign (screen pixels, feet at x, y). `lit`
 * lights it, `k` raises it. */
export const Court: React.FC<{ x: number; y: number; k: number; s?: number; lit?: number; sign?: string; roof?: string }> = ({ x, y, k, s = 1, lit = 0, sign, roof = "#b8483e" }) => {
  if (k <= 0) return null;
  const up = (1 - Math.min(1, k)) * 140, q = Math.max(0, Math.min(1, lit));
  const col = q > 0 ? "#fff6d6" : "#f4efe4";
  return (
    <g transform={`translate(${x} ${y + up}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={6} rx={220} ry={26} fill={INK} opacity={0.3} />
      {q > 0 ? <ellipse cx={0} cy={-150} rx={230} ry={170} fill={GOLD} opacity={0.35 * q} data-probe="skip" /> : null}
      <Block x={-200} y={-34} w={400} h={34} r={4} fill="#d9d0bf" sw={5} shadow={false} />
      <Block x={-180} y={-60} w={360} h={28} r={4} fill="#e6dece" sw={5} shadow={false} />
      {[-150, -90, -30, 30, 90, 150].map((dx, i) => <Block key={i} x={dx - 14} y={-230} w={28} h={172} r={4} fill={col} sw={5} shadow={false} />)}
      <Block x={-190} y={-262} w={380} h={34} r={4} fill="#e6dece" sw={5} shadow={false} />
      <path d="M -200 -262 L 0 -340 L 200 -262 Z" fill={roof} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -60 -330 Q 0 -420 60 -330 Z" fill="#d9d0bf" stroke={INK} strokeWidth={5} />
      <Ball x={0} y={-418} r={12} fill={GOLD} sw={4} shadow={false} />
      {sign ? (
        <g>
          <rect x={-270 + 8} y={-150 + 10} width={540} height={92} rx={14} fill={INK} opacity={0.35} />
          <Block x={-270} y={-150} w={540} h={92} r={14} fill="#1f3a5a" sw={5} shadow={false} />
          <Txt x={0} y={-102} size={56} fill="#ffffff" weight={800}>{sign}</Txt>
        </g>
      ) : null}
    </g>
  );
};

/** A small bench house: one room with a gavel that taps on `tap` (screen pixels, feet at x, y). */
export const Bench: React.FC<{ x: number; y: number; k: number; tap: number; s?: number; sign?: string }> = ({ x, y, k, tap, s = 1, sign }) => {
  if (k <= 0) return null;
  const up = (1 - Math.min(1, k)) * 90, a = -30 + 40 * Math.max(0, Math.min(1, tap));
  return (
    <g transform={`translate(${x} ${y + up}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={4} rx={130} ry={18} fill={INK} opacity={0.3} />
      <Block x={-110} y={-130} w={220} h={130} r={6} fill="#f4efe4" sw={5} shadow={false} />
      <path d="M -125 -130 L 0 -190 L 125 -130 Z" fill="#b8483e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Block x={-60} y={-80} w={120} h={46} r={6} fill="#8a5a33" sw={4} shadow={false} />
      <g transform={`translate(30 -96) rotate(${a})`}>
        <rect x={-4} y={-50} width={8} height={50} fill="#6b4224" stroke={INK} strokeWidth={3} />
        <rect x={-22} y={-66} width={44} height={22} rx={6} fill="#8a5a33" stroke={INK} strokeWidth={4} />
      </g>
      {sign ? (
        <g>
          <Block x={-130} y={-280} w={260} h={76} r={12} fill="#1f3a5a" sw={5} shadow={false} />
          <Txt x={0} y={-241} size={48} fill="#ffffff" weight={800}>{sign}</Txt>
        </g>
      ) : null}
    </g>
  );
};

/** A red cross stamped over something (screen pixels). */
export const Cross: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 150 }) => {
  if (k <= 0) return null;
  const s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g data-probe="skip" transform={`translate(${x} ${y}) scale(${s}) rotate(-6)`} opacity={Math.min(1, k * 2)}>
      <line x1={-r} y1={-r} x2={r} y2={r} stroke={INK} strokeWidth={44} strokeLinecap="round" />
      <line x1={r} y1={-r} x2={-r} y2={r} stroke={INK} strokeWidth={44} strokeLinecap="round" />
      <line x1={-r} y1={-r} x2={r} y2={r} stroke={RED} strokeWidth={30} strokeLinecap="round" />
      <line x1={r} y1={-r} x2={-r} y2={r} stroke={RED} strokeWidth={30} strokeLinecap="round" />
    </g>
  );
};

/** A dashed route between two screen points, drawn `k` of the way. */
export const Dash: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string }> = ({ x1, y1, x2, y2, k, color = "#ffffff" }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q;
  return (
    <g data-probe="skip">
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={INK} strokeWidth={18} strokeLinecap="round" strokeDasharray="30 22" />
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" strokeDasharray="30 22" />
    </g>
  );
};

export default MapView;
