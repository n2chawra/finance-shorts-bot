// Shared pieces for "India ke saamne poora EU aur Latin America?" Device (india_and_world, a weighing): the world map in
// the top of the frame, India drawn only by IndiaOutline (flat/india.tsx), the EU's 27 and Latin America and the
// Caribbean painted on it; a brass balance (flat/balance.tsx) below. One dot is ten million people: the dot counts are
// computed here from the raw populations in params (@eu.whole, @eu.part, @la.part), never typed. Every figure on screen
// comes from params.fig.
import React from "react";
import { useCurrentFrame } from "remotion";
import { INK, STROKE, Txt } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { IndiaOutline, INDIA_STATES } from "../../flat/india";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SAFF = "#f2a33a", EUB = "#3b6fd8", LAG = "#2f9e6a", GOLD = "#ffd84a", BG = "#1b2b45";

export const EU = ["Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece",
  "Hungary", "Ireland", "Italy", "Latvia", "Lithuania", "Luxembourg", "Malta", "Netherlands", "Poland", "Portugal", "Romania", "Slovakia",
  "Slovenia", "Spain", "Sweden"];
export const LAC = ["Mexico", "Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama", "Cuba", "Haiti", "Dominican Rep.",
  "Jamaica", "Puerto Rico", "Bahamas", "Trinidad and Tobago", "Colombia", "Venezuela", "Guyana", "Suriname", "Ecuador", "Peru", "Brazil", "Bolivia",
  "Paraguay", "Chile", "Argentina", "Uruguay"];

export const F = {
  world: { center: [-4, 20] as LL, scale: 250 },
  europe: { center: [14, 50] as LL, scale: 780 },
  latin: { center: [-66, -12] as LL, scale: 470 },
  india: { center: [55, 28] as LL, scale: 330 },
} satisfies Record<string, Frame>;

export const lerpF = (a: Frame, b: Frame, k: number): Frame => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

/** Where things sit: each region's middle (for dots that fly out of it) and the balance. */
export const EU_MID: LL = [14, 49], LAC_MID: LL = [-60, -10], IN_MID: LL = [79, 22];
export const BAL = { x: 540, y: 1050, w: 330 };
/** The map is drawn shifted up by DY so it fills the top of the frame above the balance. */
export const DY = -430;

/** One dot per ten million people, from a raw population. */
export const dots = (people: number | undefined) => Math.round((people ?? 0) / 1e7);

type FigT = { india?: number; eu?: number; la?: number; pct?: string; ratio?: string; count?: string };
export const figOf = (params: unknown): FigT => ((params as { fig?: FigT }).fig ?? {});

const SAFF_STATES = Object.fromEntries(INDIA_STATES.map((n) => [n, SAFF]));

/** The world map for this video: only the EU, Latin America and the Caribbean and India's neighbours' land, faint;
 * India by IndiaOutline (saffron, `ik`). `eu`/`la` paint the two regions (0..1), `euTrace`/`laTrace` run round them. */
export const World: React.FC<{ frame: Frame; eu?: number; la?: number; euTrace?: number; laTrace?: number; ik?: number; extra?: Record<string, Fill>; children?: React.ReactNode }> = ({ frame, eu = 0, la = 0, euTrace = 0, laTrace = 0, ik = 1, extra = {}, children }) => {
  const colors: Record<string, Fill> = {};
  EU.forEach((n, i) => { colors[n] = { fill: EUB, k: Math.max(0, Math.min(1, eu * 1.4 - (i / EU.length) * 0.4)), trace: euTrace, traceColor: GOLD }; });
  LAC.forEach((n, i) => { colors[n] = { fill: LAG, k: Math.max(0, Math.min(1, la * 1.4 - (i / LAC.length) * 0.4)), trace: laTrace, traceColor: GOLD }; });
  Object.assign(colors, extra);
  return (
    <>
    <SeaWaves />
    <g transform={`translate(0 ${DY})`}>
    <WorldMap w={1080} h={1920} kind="world" center={frame.center} scale={frame.scale} land="#5d5468" sea="#1b2b45" border="#3a3346" colors={colors} hide={["India"]} detail="110m">
      <IndiaOutline sheet="#f1e6cd" fill={ik > 0 ? SAFF_STATES : {}} k={1} lines={false} />
      {children}
    </WorldMap>
    </g>
    </>
  );
};

/** Wave crests drifting over the whole sea behind the map and the balance, so no part of the frame is a flat sheet. */
const SeaWaves: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <g data-probe="skip">
      {Array.from({ length: 200 }, (_, i) => {
        const x = ((i * 197) % 1180) - 40 + 12 * Math.sin(t / 25 + i), y = ((i * 331) % 1960) + 8 * Math.cos(t / 30 + i);
        return <path key={i} d={`M ${x} ${y} q 16 -14 32 0 q 16 14 32 0`} fill="none" stroke="#4f86b0" strokeWidth={5} strokeLinecap="round" opacity={0.45} />;
      })}
    </g>
  );
};

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at: ll, children }) => {
  const xy = useAt()(ll);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** `n` dots flying from map point `from` (screen) to (`tx`, `ty`), staggered as `k` goes 0 -> 1, each one gone on landing. */
export const Flight: React.FC<{ from: [number, number]; tx: number; ty: number; n: number; k: number; color: string; r?: number }> = ({ from, tx, ty, n, k, color, r = 10 }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const q = Math.max(0, Math.min(1, k * 1.8 - (i / n) * 0.8));
        if (q <= 0 || q >= 1) return null;
        const e = 1 - (1 - q) * (1 - q);
        const jx = ((i * 37) % 60) - 30, jy = ((i * 53) % 40) - 20;
        const x = from[0] + jx + (tx - from[0] - jx) * e, y = from[1] + jy + (ty - DY - from[1] - jy) * e - Math.sin(e * Math.PI) * 140;
        return <circle key={i} cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={3} />;
      })}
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

/** A figure sign hanging over a pan: a label and a big figure. */
export const Sign: React.FC<{ x: number; y: number; k: number; label: string; value: string; bg?: string; w?: number; pulse?: number }> = ({ x, y, k, label, value, bg = "#1f4f8a", w = 420, pulse = 0 }) => {
  if (k <= 0) return null;
  const H = 200, drop = (1 - Math.min(1, k)) * -260, s = 1 + 0.07 * pulse;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 9} y={-H / 2 + 11} width={w} height={H} rx={22} fill={INK} opacity={0.4} />
      <rect x={-w / 2} y={-H / 2} width={w} height={H} rx={22} fill={bg} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={-40} size={46} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={52} size={96} fill={GOLD} weight={900}>{value}</Txt>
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
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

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

export default World;

/** The beam's tilt for these heaps: + when the right pan is heavier, at most 24 degrees. */
export const tiltFor = (left: number, right: number) => (left + right > 0 ? Math.max(-24, Math.min(24, ((right - left) / (left + right)) * 34)) : 0);

/** A red lock clamped on the balance's pivot (holds the beam level until the payoff); `open` 0..1 swings it off. */
export const Lock: React.FC<{ x: number; y: number; k: number; open?: number }> = ({ x, y, k, open = 0 }) => {
  if (k <= 0 || open >= 1) return null;
  const s = 0.7 + 0.3 * Math.min(1, k), rot = 70 * open, dy = 160 * open * open;
  return (
    <g transform={`translate(${x} ${y + 40 + dy}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, k * 2) * (1 - open)}>
      <path d="M -26 -10 L -26 -40 A 26 26 0 0 1 26 -40 L 26 -10" fill="none" stroke="#c9ccd6" strokeWidth={12} />
      <rect x={-40} y={-14} width={80} height={64} rx={12} fill="#d8323c" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={14} r={9} fill={INK} />
    </g>
  );
};

/** Story frames of this beat's extra camera keys given by seconds in params.camera. */
export const camSecs = (params: unknown, fps: number): number[] =>
  (((params as { camera?: { sec?: number }[] }).camera ?? []).map((k) => k.sec ?? 0).filter((v) => v > 0)).map((v) => Math.round(v * fps));
/** A sideways pan of about 40 px landing on each of `frames`. */
export const secPan = (m: { lerp: (a: [number, number], b: [number, number]) => number }, frames: number[]): number =>
  frames.reduce((a, f, i) => a + m.lerp([f, f + 18], [0, 1]) * (i % 2 ? -1 : 1) * 40, 0);

/** The locked beam straining against its lock from frame `f`: a few degrees of shudder that dies out in ~24 frames. */
export const strain = (t: number, f: number, deg = 5): number => (t < f ? 0 : deg * Math.sin((t - f) * 1.3) * Math.max(0, 1 - (t - f) / 24));
