// Shared pieces for "Chile India se lamba kaise?" Device: Chile's own outline lifted at true scale and laid on India's
// official map (flat/india.tsx; Lift from flat/map.tsx), rulers for length and width, Chile-wide strips across India.
// India is only ever drawn by IndiaMap. Every figure comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Lift, useAt } from "../../flat/map";
import { Alive } from "../../flat/life";
import { IndiaMap, SeaRipples, frameOf, lerpFrame, INDIA_STATES, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const SAFFRON = "#f2a33a", CL_RED = "#d52b1e", CL_BLUE = "#0039a6", GOLD = "#ffd84a", RED = "#e8453c";
export const STATES = [...INDIA_STATES];

const IND = frameOf(["India"], 1080, 1360, 60);
const PX_DEG = 180 / Math.PI;
const at = (lon: number, lat: number, scale: number, sx = 540, sy = 960): Frame =>
  // a framing whose point (lon, lat) lands on screen (sx, sy)
  ({ center: [lon + ((540 - sx) * PX_DEG) / scale, lat - ((960 - sy) * PX_DEG) / scale], scale });

export const F = {
  hook: at(79.0, 23.5, IND.scale * 0.66, 500, 820),
  chile: at(64.5, 23.5, IND.scale * 0.86, 420, 830),
  india: at(82.0, 22.5, IND.scale * 1.05, 480, 860),
  tall: at(82.5, 23.5, IND.scale * 0.84, 480, 830),
  waist: at(82.8, 24.5, IND.scale * 0.92, 470, 900),
} satisfies Record<string, Frame>;

/** Where Chile floats beside India (the Arabian Sea) and where it is laid on India. */
export const HOME: LL = [64.0, 23.5];
export const ON: LL = [80.2, 23.0];
/** India's ends and width line on the official map. */
export const KASHMIR: LL = [74.8, 37.0], KANYA: LL = [77.54, 8.08];
export const KUTCH: LL = [68.2, 23.6], ARUNACHAL: LL = [97.4, 27.9];
/** The map is equirectangular round India's middle, so a lifted shape is stretched 1/cos(lat). */
export const SX = 1 / Math.cos((23 * Math.PI) / 180);

export const lerpLL = (a: LL, b: LL, k: number): LL => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** Chile at `k` of the way from HOME (0) to ON (1), in its flag. */
export const Chile: React.FC<{ k: number; flagK?: number; fill?: string; bob?: number; hit?: number }> = ({ k, flagK = 1, fill = CL_RED, bob = 0, hit }) => {
  const to = lerpLL(HOME, ON, k);
  const xy = useAt()(to);
  const body = (
    <g transform={`translate(0 ${-bob})`}>
      <Lift name="Chile" to={to} k={1} fill={fill} flag="Chile" flagK={flagK} sx={SX} />
    </g>
  );
  return xy ? <Alive x={xy[0]} y={xy[1]} hit={hit} idle={0.4}>{body}</Alive> : body;
};

/** India's official map, the camera at `frame`. */
export const IndiaView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; t?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, t = 0, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cf"><SeaRipples t={t} />{children}</IndiaMap>
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at: ll, children }) => {
  const xy = useAt()(ll);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A ruler drawn on the map from a toward b as `k` goes 0 -> 1: a thick yellow bar with ticks and end caps; `glow` flashes it. */
export const Ruler: React.FC<{ a: LL; b: LL; k: number; glow?: number; color?: string; ticks?: number }> = ({ a, b, k, glow = 0, color = GOLD, ticks = 10 }) => {
  const proj = useAt();
  const pa = proj(a), pb = proj(b);
  if (!pa || !pb || k <= 0) return null;
  const q = Math.min(1, k), ex = pa[0] + (pb[0] - pa[0]) * q, ey = pa[1] + (pb[1] - pa[1]) * q;
  const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), nx = -(pb[1] - pa[1]) / len, ny = (pb[0] - pa[0]) / len;
  const marks = Array.from({ length: ticks + 1 }, (_, i) => i / ticks).filter((f) => f <= q);
  return (
    <g data-probe="skip">
      <line x1={pa[0] + 5} y1={pa[1] + 7} x2={ex + 5} y2={ey + 7} stroke={INK} strokeWidth={22} strokeLinecap="round" opacity={0.35} />
      <line x1={pa[0]} y1={pa[1]} x2={ex} y2={ey} stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <line x1={pa[0]} y1={pa[1]} x2={ex} y2={ey} stroke={color} strokeWidth={11 + 5 * glow} strokeLinecap="round" />
      {marks.map((f, i) => {
        const x = pa[0] + (pb[0] - pa[0]) * f, y = pa[1] + (pb[1] - pa[1]) * f, l = i % 5 === 0 ? 22 : 13;
        return <line key={i} x1={x - nx * l} y1={y - ny * l} x2={x + nx * l} y2={y + ny * l} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
      })}
      <circle cx={pa[0]} cy={pa[1]} r={14} fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={ex} cy={ey} r={14 + 6 * glow} fill={color} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A map pin (screen pixels) dropping in with `k`, a bounce on `hit`. */
export const Pin: React.FC<{ x: number; y: number; k: number; hit?: number; color?: string }> = ({ x, y, k, hit = 0, color = RED }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), drop = (1 - q) * -120, s = 1 + 0.25 * hit;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`} opacity={Math.min(1, q * 2)}>
      <ellipse cx={0} cy={4} rx={16} ry={6} fill={INK} opacity={0.35} />
      <path d="M 0 0 C -10 -22 -26 -34 -26 -52 A 26 26 0 1 1 26 -52 C 26 -34 10 -22 0 0 Z" fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-52} r={10} fill="#ffffff" stroke={INK} strokeWidth={4} />
    </g>
  );
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A name tag pill (screen pixels). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = "#ffffff", fg = INK, size = 52 }) => {
  if (k <= 0) return null;
  const w = Math.max(180, text.length * size * 0.62 + 70), h = size * 1.6;
  const s = 0.7 + 0.3 * Math.min(1, k) + 0.12 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 7} y={-h / 2 + 9} width={w} height={h} rx={h / 2} fill={INK} opacity={0.4} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={3} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** A board with a label and a big figure (screen pixels, its middle at x, y), dropping in with `k`. */
export const Board: React.FC<{ x: number; y: number; k: number; label: string; value: string; bg?: string; w?: number; pulse?: number; out?: number; hit?: number }> = ({ hit, ...b }) => (
  <Alive x={clampX(b.x, (b.w ?? 720) / 2)} y={b.y} hit={hit} idle={0.5}><BoardArt {...b} /></Alive>
);
const BoardArt: React.FC<{ x: number; y: number; k: number; label: string; value: string; bg?: string; w?: number; pulse?: number; out?: number }> = ({ x, y, k, label, value, bg = "#1f4f8a", w = 720, pulse = 0, out = 0 }) => {
  if (k <= 0 || out >= 1) return null;
  const H = 240, drop = (1 - Math.min(1, k)) * -300 - out * 200, s = 1 + 0.06 * pulse;
  const vs = Math.min(112, (w - 70) / Math.max(1, value.length * 0.58));
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2) * (1 - out)}>
      <rect x={-w / 2 + 10} y={-H / 2 + 12} width={w} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-H / 2} w={w} h={H} r={24} fill={bg} sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 16} y={-H / 2 + 16} width={w - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-50} size={50} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={54} size={vs} fill={GOLD} weight={900}>{value}</Txt>
    </g>
  );
};

export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 70 }) => {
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

/** Chile-wide strips laid side by side along the ruler a -> b, each `frac` of its length; `k` 0 -> 1 drops them in
 * one after another (the last one cut where the ruler ends). */
export const Strips: React.FC<{ a: LL; b: LL; frac: number; k: number; o?: number; count?: number }> = ({ a, b, frac, k, o = 1, count }) => {
  const proj = useAt();
  const pa = proj(a), pb = proj(b);
  if (!pa || !pb || k <= 0 || o <= 0 || frac <= 0) return null;
  const n = Math.min(count ?? Infinity, Math.ceil(1 / frac)), len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), ang = (Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) * 180) / Math.PI;
  const shown = k * n;
  return (
    <g data-probe="skip" opacity={o} transform={`translate(${pa[0]} ${pa[1]}) rotate(${ang})`}>
      {Array.from({ length: n }, (_, i) => {
        const q = Math.max(0, Math.min(1, shown - i));
        if (q <= 0) return null;
        const x0 = i * frac * len, w = Math.min(frac, 1 - i * frac) * len;
        return (
          <g key={i} transform={`translate(0 ${(1 - q) * -90})`} opacity={q}>
            <rect x={x0} y={-70} width={w} height={140} fill={i % 2 ? CL_RED : "#ffffff"} stroke={INK} strokeWidth={3} />
            <rect x={x0} y={-70} width={w} height={36} fill={CL_BLUE} stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};

/** A comment bubble with words. */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number; o?: number }> = ({ x, y, w, h, k, text, size = 54, o = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const tail = `M ${-w * 0.28} ${h / 2 - 4} L ${-w * 0.36} ${h / 2 + 62} L ${-w * 0.1} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2) * o}>
      <path d={tail} fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={4} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

/** A red chilli (screen pixels), swinging in with `k`. */
export const Chilli: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-30 + 30 * q}) scale(${s * (0.6 + 0.4 * q)})`} opacity={q}>
      <path d="M -10 -60 C 40 -40 50 40 10 110 C 0 125 -12 118 -8 100 C 10 40 0 -10 -30 -40 Z" fill="#d9241b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -8 -44 C 10 -30 20 0 18 30" fill="none" stroke="#ff8a7a" strokeWidth={7} strokeLinecap="round" />
      <path d="M -24 -48 C -30 -64 -14 -78 2 -72 C -6 -66 -8 -58 -10 -56 Z" fill="#2f8f3a" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A sword (screen pixels), swinging in with `k`. */
export const Sword: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${30 - 30 * q}) scale(${s * (0.6 + 0.4 * q)})`} opacity={q}>
      <path d="M -12 -120 L 0 -150 L 12 -120 L 12 50 L -12 50 Z" fill="#dfe7ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <line x1={0} y1={-120} x2={0} y2={44} stroke="#9fb0bf" strokeWidth={5} />
      <rect x={-46} y={50} width={92} height={18} rx={8} fill="#c8962c" stroke={INK} strokeWidth={5} />
      <rect x={-10} y={68} width={20} height={56} rx={6} fill="#6b3f22" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={132} r={12} fill="#c8962c" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export default Chile;
