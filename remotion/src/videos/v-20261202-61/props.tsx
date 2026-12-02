// Shared pieces for "Gujarat aur Maharashtra ek hi din kyun bane?" (Bombay State, 1950-1960). Device: one big
// orange Bombay State on India's official map (flat/india.tsx) that grows, splits along the language line and leaves
// two states with one birthday. Every figure comes from params.fig.
import React from "react";
import { Ball, Block, INK, STROKE, Txt } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { useAt } from "../../flat/map";
import { IndiaMap, StateUnion, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { frameOf, lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const GJ = "Gujarat", MH = "Maharashtra";
export const BOMBAY_C = "#e0803a", GJ_C = "#f6b638", MH_C = "#4f97d6", RED = "#e8453c";

export const AT: Record<string, LL> = {
  [GJ]: [71.8, 22.9], [MH]: [76.4, 19.6], mumbai: [72.88, 19.07],
  kutch: [69.7, 23.5], saurashtra: [70.7, 21.9], marathwada: [76.2, 19.2], vidarbha: [78.6, 20.7],
};

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const fit = (names: string[], pad: number, px = 230): Frame => lift(frameOf(names, 1080, 1360, pad), px);
const BASE = frameOf([GJ, MH], 1080, 1360, 70);
const near = (at: LL, mult: number, px = 230): Frame => lift({ center: at, scale: BASE.scale * 0.78 * mult }, px);
const BOTH = near([74.6, 21.2], 1, 230);

export const F = {
  west: fit([GJ, MH, "Madhya Pradesh", "Rajasthan"], 60, 220),
  both: BOTH,
  mid: near([74.6, 21.0], 1.05, 200),
  north: near([72.0, 22.6], 1.4, 120),
  south: near([76.2, 19.6], 1.35, 140),
  mumbai: near([74.0, 19.9], 1.3, 160),
} satisfies Record<string, Frame>;

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f3e7cc">{children}</IndiaMap>
);

/** Bombay State: Gujarat and Maharashtra drawn as one orange state. */
export const Bombay: React.FC<{ k?: number; lift?: number; trace?: number; fill?: string }> = ({ k = 1, lift = 0, trace = 0, fill = BOMBAY_C }) => (
  <StateUnion names={[GJ, MH]} fill={fill} k={k} lift={lift} trace={trace} />
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A calendar page (no number on it): `k` drops it in, `circle` rings one day, `month` writes the month on its band. */
export const DayPage: React.FC<{ x: number; y: number; k: number; t: number; circle: number; month?: string; s?: number }> = ({ x, y, k, t, circle, month, s = 1 }) => {
  if (k <= 0) return null;
  const W = 340, H = 300, drop = (1 - Math.min(1, k)) * -500, rot = 3 + Math.sin(t / 13) * 1.5;
  const c = Math.max(0, Math.min(1, circle));
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={12} width={W} height={H} rx={22} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={0} w={W} h={H} r={22} fill="#fffaf0" sw={STROKE} shadow={false} />
      <Block x={-W / 2} y={0} w={W} h={92} r={22} fill={RED} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + STROKE / 2} y={60} width={W - STROKE} height={30} fill={RED} />
      {month ? <Txt x={0} y={48} size={60} fill="#ffffff" weight={900}>{month}</Txt> : null}
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={-W / 2 + 34 + (i % 5) * 56} y={118 + Math.floor(i / 5) * 56} width={40} height={36} rx={6} fill={i === 0 ? "#ffd84a" : "#e6dcc6"} stroke={INK} strokeWidth={i === 0 ? 4 : 0} />
      ))}
      <circle cx={-W / 2 + 54} cy={136} r={44} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={`${276 * c} 400`} />
    </g>
  );
};

/** A birthday cake with candles that light on `lit` (screen pixels, its foot at x, y). */
export const Cake: React.FC<{ x: number; y: number; s: number; k: number; lit: number; t: number; icing?: string }> = ({ x, y, s, k, lit, t, icing = "#ffffff" }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q * s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={4} rx={120} ry={20} fill={INK} opacity={0.3} />
      <Block x={-110} y={-80} w={220} h={80} r={14} fill="#c77b4a" sw={STROKE} shadow={false} />
      <Block x={-80} y={-140} w={160} h={64} r={12} fill="#e9a3b8" sw={STROKE} shadow={false} />
      <path d="M -110 -76 Q -90 -50 -70 -76 Q -50 -50 -30 -76 Q -10 -50 10 -76 Q 30 -50 50 -76 Q 70 -50 90 -76 Q 100 -60 110 -76" fill="none" stroke={icing} strokeWidth={12} strokeLinecap="round" />
      {[-44, 0, 44].map((dx, i) => (
        <g key={i}>
          <rect x={dx - 7} y={-196} width={14} height={56} rx={4} fill={i === 1 ? "#4f97d6" : "#f6b638"} stroke={INK} strokeWidth={3} />
          {lit > 0 ? <ellipse cx={dx} cy={-212 + Math.sin(t / 4 + i) * 2} rx={10 * Math.min(1, lit)} ry={18 * Math.min(1, lit)} fill="#ffb627" stroke="#e8453c" strokeWidth={3} /> : null}
        </g>
      ))}
    </g>
  );
};

/** A big year tag stamped on the map (the figure from params.fig), at screen (x, y). */
export const YearTag: React.FC<{ x: number; y: number; k: number; value: string; fill?: string }> = ({ x, y, k, value, fill = RED }) => {
  if (k <= 0) return null;
  const W = 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(-4)`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={120} fill="#ffffff" weight={900}>{value}</Txt>
    </g>
  );
};

/** A speech bubble (a language) at screen (x, y). */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number; o?: number; fill?: string; flip?: boolean }> = ({ x, y, w, h, k, text, size = 60, o = 1, fill = "#ffffff", flip = false }) => {
  if (k <= 0 || o <= 0) return null;
  const sx = flip ? -1 : 1;
  const tail = `M ${-w * 0.28 * sx} ${h / 2 - 4} L ${-w * 0.36 * sx} ${h / 2 + 62} L ${-w * 0.1 * sx} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2) * o}>
      <g transform="translate(8 11)" opacity={0.4}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={INK} />
        <path d={tail} fill={INK} />
      </g>
      <path d={tail} fill={fill} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={fill} stroke={INK} strokeWidth={STROKE} />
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

/** A region glow: a soft round patch of colour on the map that pops on `k` (screen pixels). */
export const Patch: React.FC<{ x: number; y: number; r: number; k: number; fill: string }> = ({ x, y, r, k, fill }) => {
  if (k <= 0) return null;
  return (
    <g data-probe="skip" opacity={Math.min(1, k * 2) * 0.8}>
      <circle cx={x} cy={y} r={r * Math.min(1.1, k)} fill={fill} stroke="#ffffff" strokeWidth={6} strokeDasharray="14 10" />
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

/** A small crowd of people on the map, one holding up a placard with `sign` (screen pixels, feet at x, y). */
export const Crowd: React.FC<{ x: number; y: number; k: number; t: number; top: string; sign?: string; signK?: number; wave?: number; s?: number }> = ({ x, y, k, t, top, sign, signK = 0, wave = 0, s = 1 }) => {
  if (k <= 0) return null;
  const P: [number, number, string][] = [[-150, 20, "#c98652"], [-75, -10, "#a86a3c"], [0, 30, "#d9a06b"], [80, -5, "#b97a48"], [155, 25, "#c98652"]];
  const up = (1 - Math.min(1, k)) * 60;
  const sw = Math.sin(t / 5) * 6 * wave;
  return (
    <g transform={`translate(${x} ${y + up}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      {P.map(([dx, dy, skin], i) => (
        <Char key={i} x={dx} y={dy + Math.sin(t / 9 + i) * 3} s={70} skin={skin} top={i % 2 ? top : "#f3efe6"} face={i === 2 ? "happy" : "neutral"}
          armR={i === 2 && signK > 0 ? [160 + sw, 170] : [12, 8]} hair={i % 3 === 0 ? "bun" : "spiky"} />
      ))}
      {sign && signK > 0 ? (
        <g transform={`translate(${30 + sw} ${-330 - (1 - Math.min(1, signK)) * -80}) rotate(${sw * 0.5})`} opacity={Math.min(1, signK * 2)}>
          <rect x={-6} y={0} width={12} height={130} fill="#8a6a45" stroke={INK} strokeWidth={3} />
          <rect x={-190 + 8} y={-110 + 10} width={380} height={120} rx={16} fill={INK} opacity={0.35} />
          <Block x={-190} y={-110} w={380} h={120} r={16} fill="#fffaf0" sw={STROKE} shadow={false} />
          <Txt x={0} y={-48} size={62} fill={INK} weight={900}>{sign}</Txt>
        </g>
      ) : null}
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

/** A rising sun over the sea (screen pixels): `k` lifts it. */
export const Sun: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const up = (1 - Math.min(1, k)) * 160;
  return (
    <g data-probe="skip" transform={`translate(${x} ${y + up})`} opacity={Math.min(1, k * 2)}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6 + t / 60;
        return <line key={i} x1={Math.cos(a) * 110} y1={Math.sin(a) * 110} x2={Math.cos(a) * 160} y2={Math.sin(a) * 160} stroke="#ffb627" strokeWidth={14} strokeLinecap="round" />;
      })}
      <circle r={90} fill="#ffd84a" stroke={INK} strokeWidth={6} />
    </g>
  );
};

/** A comment bubble with a pick between two names. */
export const Crack: React.FC<{ d: string; k: number; w?: number }> = ({ d, k, w = 10 }) => {
  if (k <= 0) return null;
  return (
    <g data-probe="skip">
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={w * 2 + 6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} />
      <path d={d} fill="none" stroke={INK} strokeWidth={w * 2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} />
    </g>
  );
};

export default MapView;
