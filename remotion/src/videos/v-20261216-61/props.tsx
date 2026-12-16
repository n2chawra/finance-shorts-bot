// Shared pieces for "India ke saamne chaand kitna bada?" Device: the Moon drawn at true scale on India's official map
// (flat/india.tsx). Its radius on screen is the Moon's radius in km as a share of India's Kashmir-Kanyakumari ruler
// (params "@mr.pct": the Moon's radius as a percent of India's length, computed by code), so every size is a ratio of
// sourced facts. Rulers for India's length and width; half-Moon bars laid along India's length. India only by IndiaMap.
import React from "react";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { Alive } from "../../flat/life";
import { Moon } from "../../flat/space";
import { IndiaMap, SeaRipples, frameOf, lerpFrame, INDIA_STATES, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const SAFFRON = "#f2a33a", GOLD = "#ffd84a", RED = "#e8453c", MOONBAR = "#d9d6cc", SKY = "#0d1630";
export const STATES = [...INDIA_STATES];

const IND = frameOf(["India"], 1080, 1360, 60);
const PX_DEG = 180 / Math.PI;
const at = (lon: number, lat: number, scale: number, sx = 540, sy = 960): Frame =>
  ({ center: [lon + ((540 - sx) * PX_DEG) / scale, lat - ((960 - sy) * PX_DEG) / scale], scale });

export const F = {
  hook: at(83.0, 21.0, IND.scale * 0.7, 420, 860),
  moon: at(109.0, 13.0, IND.scale * 0.7, 560, 880),
  india: at(80.0, 22.5, IND.scale * 0.95, 480, 860),
  wide: at(83.0, 19.0, IND.scale * 0.66, 540, 880),
  tip: at(77.5, 10.0, IND.scale * 1.1, 520, 880),
  both: at(92.0, 17.0, IND.scale * 0.5, 540, 960),
} satisfies Record<string, Frame>;

/** India's ends on the official map. */
export const KASHMIR: LL = [74.8, 37.0], KANYA: LL = [77.54, 8.08];
export const KUTCH: LL = [68.2, 23.6], ARUNACHAL: LL = [97.4, 27.9];
/** Where the Moon sits: off the right edge (OUT), half in beside India (HALF), whole beside India (SIDE). */
export const OUT: LL = [116.0, 11.0], HALF: LL = [111.0, 11.0], SIDE: LL = [111.0, 11.0];

export const lerpLL = (a: LL, b: LL, k: number): LL => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** The length of India's Kashmir-Kanyakumari ruler on screen, in px. */
export const useRulerPx = (): number => {
  const proj = useAt();
  const a = proj(KASHMIR), b = proj(KANYA);
  return a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0;
};

/** The Moon at true scale, its centre at `ll`: radius = `pct` % of India's length ruler. */
export const MoonAt: React.FC<{ ll: LL; pct: number; t: number; k?: number; glow?: number; hit?: number; dy?: number }> = ({ ll, pct, t, k = 1, glow = 0, hit, dy = 0 }) => {
  const proj = useAt();
  const px = useRulerPx();
  const xy = proj(ll);
  if (!xy || px <= 0) return null;
  return (
    <Alive x={xy[0]} y={xy[1] + dy} hit={hit} idle={0.3}>
      <Moon x={xy[0]} y={xy[1] + dy} r={(px * pct) / 100} t={t} k={k} glow={glow} />
    </Alive>
  );
};

/** A half-Moon bar: a Moon-grey band laid along a -> b from `from` (0..1 of the ruler) for `len` (0..1 of it),
 * growing as `k` 0 -> 1; `glow` flashes it. */
export const HalfBar: React.FC<{ from: number; len: number; k: number; glow?: number; label?: string }> = ({ from, len, k, glow = 0, label }) => {
  const proj = useAt();
  const pa = proj(KASHMIR), pb = proj(KANYA);
  if (!pa || !pb || k <= 0) return null;
  const dx = pb[0] - pa[0], dy = pb[1] - pa[1], L = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const x0 = from * L, w = len * L * Math.min(1, k);
  return (
    <g transform={`translate(${pa[0]} ${pa[1]}) rotate(${ang})`}>
      <rect data-probe="skip" x={x0 + 4} y={-34 + 8} width={w} height={68} rx={34} fill={INK} opacity={0.35} />
      <rect data-probe="skip" x={x0} y={-34} width={w} height={68} rx={34} fill={MOONBAR} stroke={INK} strokeWidth={6} />
      <rect data-probe="skip" x={x0 + 10} y={-22} width={Math.max(0, w - 20)} height={14} rx={7} fill="#ffffff" opacity={0.45 + 0.5 * glow} />
      {label && k >= 1 ? <g transform={`translate(${x0 + w / 2} 0) rotate(${-ang})`}><Txt x={0} y={4} size={46} fill={INK} weight={900} deco>{label}</Txt></g> : null}
    </g>
  );
};

/** India's official map on a night sky, the camera at `frame`. */
export const IndiaView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; t?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.45, t = 0, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cf"><SeaRipples t={t} k={1} gap={60} />{children}</IndiaMap>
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


type Fig = { pct?: number; r?: string; len?: string; width?: string; share?: string };
export const figOf = (params: unknown): Fig => ((params as { fig?: Fig }).fig ?? {});

/** A ruler from the Moon's centre `c` out to its rim, to the left (toward India), as `k` goes 0 -> 1. */
export const MoonRuler: React.FC<{ c: LL; pct: number; k: number; glow?: number; lit?: number }> = ({ c, pct, k, glow = 0, lit = 0 }) => {
  const proj = useAt();
  const px = useRulerPx();
  const xy = proj(c);
  if (!xy || k <= 0) return null;
  const r = (px * pct) / 100, ex = xy[0] - r * Math.min(1, k);
  return (
    <g data-probe="skip">
      <line x1={xy[0]} y1={xy[1]} x2={ex} y2={xy[1]} stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <line x1={xy[0]} y1={xy[1]} x2={ex} y2={xy[1]} stroke={GOLD} strokeWidth={11 + 5 * glow} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => (i + 1) / 10).map((f, i) => (f <= Math.min(1, k) ? (
        <circle key={i} cx={xy[0] - r * f} cy={xy[1]} r={7 + 5 * (lit * 10 > i + 1 ? 1 : 0)} fill={lit * 10 > i + 1 ? "#ffffff" : INK} />
      ) : null))}
      <circle cx={ex} cy={xy[1]} r={14 + 6 * glow} fill={GOLD} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A small rocket (screen pixels) with a flame, flying at `angle` degrees as `k` goes in. */
export const Rocket: React.FC<{ x: number; y: number; angle: number; t: number; k?: number; s?: number }> = ({ x, y, angle, t, k = 1, s = 1 }) => {
  if (k <= 0) return null;
  const fl = 0.8 + 0.2 * Math.sin(t / 2);
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <path d={`M -46 0 L ${-46 - 50 * fl} -12 L ${-46 - 70 * fl} 0 L ${-46 - 50 * fl} 12 Z`} fill="#ffb02e" stroke={INK} strokeWidth={4} />
      <path d="M -50 -20 L 30 -20 Q 70 0 30 20 L -50 20 Z" fill="#f4f4f4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={10} cy={0} r={9} fill="#3d8bd9" stroke={INK} strokeWidth={4} />
      <path d="M -50 -20 L -66 -38 L -30 -20 Z M -50 20 L -66 38 L -30 20 Z" fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};
export default MoonAt;

/** Story frames of this beat's extra camera keys given by seconds (`{"sec": 3.3, "size": ...}` in params.camera): a pan at the
 * same shot size lands on each, so the picture moves while a long figure is said. */
export const camSecs = (params: unknown, fps: number): number[] =>
  (((params as { camera?: { sec?: number }[] }).camera ?? []).map((k) => k.sec ?? 0).filter((s) => s > 0)).map((s) => Math.round(s * fps));

/** A sideways pan of about 50 px landing on each of `frames` (alternating left and right). */
export const secPan = (m: { lerp: (a: [number, number], b: [number, number]) => number }, frames: number[]): number =>
  frames.reduce((a, f, i) => a + m.lerp([f, f + 16], [0, 1]) * (i % 2 ? -1 : 1) * 50, 0);
