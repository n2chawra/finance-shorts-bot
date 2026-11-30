// Shared pieces for "Punjab ek hi din mein teen hisson mein kaise banta?" (the Punjab Reorganisation Act, 1966).
// Device: the split line on old Punjab, piece by piece, ending on Chandigarh left to neither. India's official map from
// flat/india.tsx; old Punjab is drawn whole with StateUnion and cut with CutLine. Every figure comes from params.fig.
import React from "react";
import { Ball, Block, INK, STROKE, Txt } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { IndiaMap, StateUnion, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { frameOf, lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const PB = "Punjab", HR = "Haryana", CH = "Chandigarh", HP = "Himachal Pradesh";
export const OLD_C = "#e0903a", HR_C = "#5fae6a", HP_C = "#3d8bd9", CH_C = "#ffd84a";

export const AT: Record<string, LL> = {
  [PB]: [75.4, 30.9], [HR]: [76.2, 29.1], [CH]: [76.78, 30.73], [HP]: [77.3, 31.9],
  kangra: [76.3, 32.1], shimla: [77.17, 31.1], una: [76.27, 31.47],
};

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const fit = (names: string[], pad: number, px = 230): Frame => lift(frameOf(names, 1080, 1360, pad), px);

const OLD_F = fit([PB, HR], 80, 230);
/** A framing centred on (lon, lat) at `mult` times the old-Punjab zoom, its subject `px` above the middle. */
const near = (at: LL, mult: number, px = 230): Frame => lift({ center: at, scale: OLD_F.scale * mult }, px);

export const F = {
  north: fit([PB, HR, HP], 60, 220),
  old: OLD_F,
  hr: fit([HR], 110, 230),
  hills: fit([HP], 90, 230),
  una: near([76.3, 31.45], 2.0, 120),
  pb: fit([PB, HR], 100, 240),
  ch: near([76.78, 30.73], 2.4, 200),
} satisfies Record<string, Frame>;

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cf">{children}</IndiaMap>
);

/** Old Punjab before 1966: the given parts drawn as one orange state. */
export const OldPunjab: React.FC<{ parts?: string[]; k?: number; lift?: number; trace?: number }> = ({ parts = [PB, HR, CH], k = 1, lift = 0, trace = 0 }) => (
  <StateUnion names={parts} fill={OLD_C} k={k} lift={lift} trace={trace} />
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A calendar page with one day circled (no number): `k` drops it in. (x, y) its top middle, screen pixels. */
export const DayPage: React.FC<{ x: number; y: number; k: number; t: number; circle: number }> = ({ x, y, k, t, circle }) => {
  if (k <= 0) return null;
  const W = 330, H = 270, drop = (1 - Math.min(1, k)) * -500, rot = -3 + Math.sin(t / 12) * 1.6;
  const c = Math.max(0, Math.min(1, circle));
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={12} width={W} height={H} rx={22} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={0} w={W} h={H} r={22} fill="#fffaf0" sw={STROKE} shadow={false} />
      <Block x={-W / 2} y={0} w={W} h={70} r={22} fill="#e8453c" sw={STROKE} shadow={false} />
      <rect x={-W / 2 + STROKE / 2} y={44} width={W - STROKE} height={24} fill="#e8453c" />
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={-W / 2 + 30 + (i % 5) * 56} y={95 + Math.floor(i / 5) * 56} width={40} height={36} rx={6} fill={i === 7 ? "#ffd84a" : "#e6dcc6"} stroke={INK} strokeWidth={i === 7 ? 4 : 0} />
      ))}
      <circle cx={-W / 2 + 50 + 2 * 56} cy={95 + 56 + 18} r={44} fill="none" stroke="#e8453c" strokeWidth={9} strokeDasharray={`${276 * c} 400`} />
    </g>
  );
};

/** A big year tag stamped on the map (the figure from params.fig). */
export const YearTag: React.FC<{ at: LL; k: number; value: string; dy?: number }> = ({ at, k, value, dy = -60 }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const W = 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  const x = clampX(xy[0], W / 2), y = xy[1] + dy;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-4)`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill="#e8453c" sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={120} fill="#ffffff" weight={900}>{value}</Txt>
    </g>
  );
};

/** A speech bubble (a language) at screen (x, y). */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number; o?: number; fill?: string }> = ({ x, y, w, h, k, text, size = 60, o = 1, fill = "#ffffff" }) => {
  if (k <= 0 || o <= 0) return null;
  const tail = `M ${-w * 0.28} ${h / 2 - 4} L ${-w * 0.36} ${h / 2 + 62} L ${-w * 0.1} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2) * o}>
      <g transform="translate(8 11)" opacity={0.4}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={INK} />
        <path d={tail} fill={INK} />
      </g>
      <path d={tail} fill={fill} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={fill} stroke={INK} strokeWidth={STROKE} />
      <rect x={-w * 0.27} y={h / 2 - 10} width={w * 0.2} height={16} fill={fill} />
      <Txt x={0} y={4} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 80 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

/** A place pin with its name on a white flag, dropping onto (lon, lat). */
export const PlacePin: React.FC<{ at: LL; k: number; name: string; t: number; side?: 1 | -1; color?: string }> = ({ at, k, name, t, side = 1, color = "#e8453c" }) => {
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

export const Peak: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const h = s * Math.min(1, k);
  return (
    <g>
      <path d={`M ${x - s * 0.6} ${y} L ${x} ${y - h} L ${x + s * 0.6} ${y} Z`} fill="#7d8aa0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${x - s * 0.22} ${y - h * 0.63} L ${x} ${y - h} L ${x + s * 0.22} ${y - h * 0.63} L ${x + s * 0.08} ${y - h * 0.55} L ${x - s * 0.06} ${y - h * 0.66} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** A small village hut (screen pixels, its foot at x, y). */
export const Hut: React.FC<{ x: number; y: number; s: number; k: number; roof?: string }> = ({ x, y, s, k, roof = "#b5532f" }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      <rect x={-s * 0.4} y={-s * 0.55} width={s * 0.8} height={s * 0.55} fill="#f3e2bf" stroke={INK} strokeWidth={3} />
      <path d={`M ${-s * 0.52} ${-s * 0.5} L 0 ${-s * 0.95} L ${s * 0.52} ${-s * 0.5} Z`} fill={roof} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-s * 0.1} y={-s * 0.3} width={s * 0.2} height={s * 0.3} fill="#6b4a2f" />
    </g>
  );
};

/** A board with a label and the figure big (a village counter). (x, y) its middle. */
export const CountBoard: React.FC<{ x: number; y: number; k: number; label: string; value: string; pulse?: number }> = ({ x, y, k, label, value, pulse = 0 }) => {
  if (k <= 0) return null;
  const W = 480, H = 250, s = (1 + (1 - Math.min(1, k)) * 0.7) * (1 + 0.06 * pulse);
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={-H / 2 + 12} width={W} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={24} fill="#1f7a45" sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 16} y={-H / 2 + 16} width={W - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-50} size={50} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={58} size={124} fill="#ffd84a" weight={900}>{value}</Txt>
    </g>
  );
};

/** A five-point capital star (screen pixels). */
export const Star: React.FC<{ x: number; y: number; r: number; k: number; fill?: string }> = ({ x, y, r, k, fill = "#ffd84a" }) => {
  if (k <= 0) return null;
  const s = Math.min(1.15, k);
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points={pts} transform="translate(6 8)" fill={INK} opacity={0.35} />
      <polygon points={pts} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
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

/** A sign board on two posts with one line of words (screen pixels, its foot at x, y). */
export const SignBoard: React.FC<{ x: number; y: number; k: number; text: string; w?: number }> = ({ x, y, k, text, w = 700 }) => {
  if (k <= 0) return null;
  const H = 170, up = (1 - Math.min(1, k)) * 300;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y + up})`} opacity={Math.min(1, k * 2)}>
      <Block x={-w * 0.32} y={-120} w={22} h={120} fill="#8a8f98" sw={4} shadow={false} />
      <Block x={w * 0.32 - 22} y={-120} w={22} h={120} fill="#8a8f98" sw={4} shadow={false} />
      <rect x={-w / 2 + 10} y={-120 - H + 12} width={w} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-120 - H} w={w} h={H} r={24} fill="#1f4f8a" sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 16} y={-120 - H + 16} width={w - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-120 - H / 2 + 4} size={72} fill="#ffffff" weight={900}>{text}</Txt>
    </g>
  );
};

export default MapView;

/** Chandigarh as a city seen from above at an angle: blocks of buildings, a lake and green sectors, rising on `k`
 * (0 -> 1, each block in turn). (x, y) is its middle in screen pixels. */
export const CityCluster: React.FC<{ x: number; y: number; k: number; t: number; s?: number }> = ({ x, y, k, t, s = 1 }) => {
  if (k <= 0) return null;
  const B: [number, number, number, number][] = [
    [-150, -10, 60, 120], [-80, -60, 70, 170], [0, -90, 80, 220], [85, -50, 64, 160], [150, 0, 56, 110],
    [-120, 70, 58, 90], [-40, 40, 66, 130], [40, 60, 70, 140], [120, 90, 54, 96], [-10, 120, 60, 80],
  ];
  return (
    <g data-probe="skip" transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={110} rx={260} ry={70} fill="#1d1b26" opacity={0.25 * Math.min(1, k * 2)} />
      <ellipse cx={-190} cy={150} rx={70} ry={26} fill="#4aa3df" stroke="#1d1b26" strokeWidth={4} opacity={Math.min(1, k * 2)} />
      {B.map(([dx, dy, w, h], i) => {
        const q = Math.max(0, Math.min(1, k * 1.6 - i * 0.06));
        if (q <= 0) return null;
        const hh = h * q, win = Math.floor(hh / 30);
        return (
          <g key={i}>
            <Block x={dx - w / 2} y={dy - hh} w={w} h={hh} r={4} fill={i % 3 === 0 ? "#e9e2d0" : i % 3 === 1 ? "#c9d2e3" : "#b8c4a8"} sw={4} shadow={false} />
            {Array.from({ length: win }, (_, j) => (
              <rect key={j} x={dx - w / 2 + 10} y={dy - hh + 12 + j * 30} width={w - 20} height={10} rx={3} fill={(i + j + Math.floor(t / 20)) % 4 === 0 ? "#ffd84a" : "#7a8599"} />
            ))}
          </g>
        );
      })}
    </g>
  );
};
