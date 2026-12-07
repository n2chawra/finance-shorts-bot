// Shared pieces for "Andhra ki rajdhani Telangana mein kyun thi?" (Andhra Pradesh and Telangana, 2014). Device: the
// split line on India's official map (flat/india.tsx): one big Andhra Pradesh, a cut along the plateau's edge, the
// inland north-west becoming Telangana with Hyderabad's capital star inside it, the coast left with an empty star,
// then one star shared by two states. Every figure comes from params.fig.
import React from "react";
import { Ball, Block, INK, STROKE, Txt } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { useAt } from "../../flat/map";
import { CutLine, IndiaMap, StateUnion, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { frameOf, lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const TG = "Telangana", AP = "Andhra Pradesh";
export const UNITED_C = "#e0803a", TG_C = "#3fae6a", AP_C = "#4f97d6", RED = "#e8453c", GOLD = "#ffd84a";

export const AT: Record<string, LL> = {
  [TG]: [79.0, 18.3], [AP]: [79.6, 15.2], hyd: [78.47, 17.39], empty: [80.2, 15.9], sea: [83.2, 15.0],
};

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const BASE = frameOf([TG, AP], 1080, 1360, 70);
const near = (at: LL, mult: number, px = 230): Frame => lift({ center: at, scale: BASE.scale * 1.0 * mult }, px);

export const F = {
  wide: lift(frameOf([TG, AP, "Karnataka", "Odisha", "Maharashtra"], 1080, 1360, 40), 220),
  both: near([79.6, 16.9], 1, 230),
  hyd: near([78.6, 17.4], 1.75, 160),
  north: near([79.0, 18.0], 1.35, 170),
  coast: near([80.4, 15.6], 1.25, 200),
  empty: near([79.6, 16.4], 1.45, 170),
} satisfies Record<string, Frame>;

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cf">{children}</IndiaMap>
);

/** Andhra Pradesh before 2014: today's Telangana and Andhra Pradesh drawn as one orange state. */
export const United: React.FC<{ k?: number; lift?: number; trace?: number; fill?: string }> = ({ k = 1, lift = 0, trace = 0, fill = UNITED_C }) => (
  <StateUnion names={[TG, AP]} fill={fill} k={k} lift={lift} trace={trace} />
);

/** The line where the split will come: the Telangana-Andhra border as a red dashed cut, run `k` of the way. */
export const CutHint: React.FC<{ k: number; width?: number }> = ({ k, width = 12 }) => <CutLine state={TG} parent={AP} k={k} width={width} />;

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);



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


export const Crack: React.FC<{ d: string; k: number; w?: number }> = ({ d, k, w = 10 }) => {
  if (k <= 0) return null;
  return (
    <g data-probe="skip">
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={w * 2 + 6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} />
      <path d={d} fill="none" stroke={INK} strokeWidth={w * 2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} />
    </g>
  );
};



/** An empty capital star: a dashed outline that blinks (screen pixels). */
export const EmptyStar: React.FC<{ x: number; y: number; r: number; k: number; t: number }> = ({ x, y, r, k, t }) => {
  if (k <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(t / 7));
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, k)})`} opacity={Math.min(1, k * 2) * blink}>
      <polygon points={pts} fill="#ffffff" fillOpacity={0.35} stroke={INK} strokeWidth={7} strokeDasharray="16 10" strokeLinejoin="round" />
    </g>
  );
};

/** Hyderabad's skyline: a domed gate with four minarets and a few blocks, rising on `k` (feet at x, y). */
export const Skyline: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const up = (1 - Math.min(1, k)) * 120;
  const stone = "#e9cfa0", dark = "#c9a56e";
  return (
    <g transform={`translate(${x} ${y + up}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <Block x={-250} y={-120} w={90} h={120} r={6} fill="#b9c6d6" sw={5} shadow={false} />
      <Block x={170} y={-150} w={80} h={150} r={6} fill="#a9b8cc" sw={5} shadow={false} />
      <Block x={-130} y={-170} w={260} h={170} r={8} fill={stone} sw={5} shadow={false} />
      <path d="M -60 0 L -60 -90 Q 0 -150 60 -90 L 60 0 Z" fill={dark} stroke={INK} strokeWidth={5} />
      {[-125, -45, 45, 125].map((dx, i) => (
        <g key={i}>
          <Block x={dx - 14} y={-300} w={28} h={300} r={6} fill={stone} sw={5} shadow={false} />
          <Ball x={dx} y={-312} r={20} fill={dark} sw={5} shadow={false} />
        </g>
      ))}
      <rect x={-130} y={-190} width={260} height={22} fill={dark} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** An open law book with a stamp mark that thumps on `stamp` (screen pixels, its middle at x, y). */
export const LawBook: React.FC<{ x: number; y: number; k: number; stamp: number; t: number; s?: number }> = ({ x, y, k, stamp, t, s = 1 }) => {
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

/** District dots scattered over a region (screen pixels), popping one after another as `k` goes 0 -> 1. */
export const Dots: React.FC<{ pts: [number, number][]; k: number; fill?: string }> = ({ pts, k, fill = GOLD }) => (
  <g data-probe="skip">
    {pts.map(([x, y], i) => {
      const q = Math.max(0, Math.min(1, k * pts.length - i));
      return q > 0 ? <circle key={i} cx={x} cy={y} r={16 * Math.min(1.2, q * 1.3)} fill={fill} stroke={INK} strokeWidth={5} /> : null;
    })}
  </g>
);

export default MapView;
