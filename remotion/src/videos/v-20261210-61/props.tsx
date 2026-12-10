// Shared pieces for "Agar saare Bharatiya America mein rahein toh bheed kitni?" Device (what_if_swap): India's official
// outline (flat/india.tsx IndiaLift, never another outline) lifted over the USA at true scale, packed with people dots
// (flat/people.tsx), then India's people pouring out across all of America and set against America's own sparse dots.
// Dot counts picture the ratios (India 260 dots, America's own people 61: 1,463.9M : 341.8M); every figure on screen
// comes from params.fig.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { WorldMap, country, useAt, type Fill } from "../../flat/map";
import { IndiaLift, IndiaOutline, lerpFrame } from "../../flat/india";
import { CountryDots, IndiaDots, dotsIn } from "../../flat/people";

export { lerpFrame };
/** A multi-key interpolation on the story clock (keys must rise). */
export const lerpN = (t: number, xs: number[], ys: number[]) => {
  const k: number[] = [];
  xs.forEach((x, i) => k.push(i ? Math.max(x, (k[i - 1] ?? x) + 0.01) : x));
  return interpolate(t, k, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const USA = "United States of America";
export const SAFF = "#f08a3c", GOLD = "#ffd84a", TEAL = "#2a9d8f", BLUE = "#3b7dd8", NIGHT = "#0f2236", USF = "#c9d3e6";
export const N_IN = 260, N_US = 61;

const AMERICAS = [USA, "Canada", "Mexico", "Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama", "Cuba", "Bahamas",
  "Haiti", "Dominican Rep.", "Jamaica", "Puerto Rico", "Greenland", "Colombia", "Venezuela"];

export const F = {
  hook: { center: [-100, 37] as LL, scale: 780 },
  us: { center: [-97, 36] as LL, scale: 1060 },
  wide: { center: [-108, 43] as LL, scale: 680 },
  stack: { center: [-97, 39] as LL, scale: 760 },
};
/** Where India hovers over the USA (its middle). */
export const OVER: LL = [-98, 40];

/** Spots across the whole USA where India's people land (the same count as India's dots). */
export const usSpots = (): LL[] => dotsIn(country(USA, "110m") as unknown as Parameters<typeof dotsIn>[0], N_IN, `${USA}in`);

export const usa = (extra: Partial<Fill> = {}): Record<string, Fill> => ({ [USA]: { fill: USF, flag: USA, ...extra } });

/** The night sea with drifting wave crests and the Americas, India drawn only by IndiaOutline (off frame here). */
export const World: React.FC<{ frame: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ frame, colors = {}, children }) => {
  const t = useCurrentFrame();
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#1d4466" />
      {Array.from({ length: 50 }, (_, i) => {
        const x = (i * 197) % 1180 - 40 + 12 * Math.sin(t / 25 + i), y = ((i * 331) % 1900) + 8 * Math.cos(t / 30 + i);
        return <path key={i} data-probe="skip" d={`M ${x} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#4f86b0" strokeWidth={5} strokeLinecap="round" opacity={0.45} />;
      })}
      <WorldMap w={1080} h={1920} kind="world" center={frame.center} scale={frame.scale} only={AMERICAS} detail="110m" land="#7f8f9c" sea="none" colors={colors}>
        <IndiaOutline sheet="#f1e6cd" lines />
        {children}
      </WorldMap>
    </g>
  );
};

/** India's official outline hovering `up` px over `to` with its shadow on the ground, its people dots on it. */
export const Hover: React.FC<{ to: LL; up: number; k?: number; o?: number; dots?: number; pour?: number; toward?: LL[]; t: number }> = ({ to, up, k = 1, o = 1, dots = 0, pour = 0, toward = [], t }) => (
  <g>
    <IndiaLift to={to} k={k} fill={INK} o={0.22 * o} lines={false} />
    <g transform={`translate(0 ${-up})`}>
      <IndiaLift to={to} k={k} fill={SAFF} o={o} />
    </g>
    {dots > 0 ? (
      <g transform={`translate(0 ${-up * (1 - pour)})`}>
        <IndiaDots to={to} lift={k} n={N_IN} k={dots} pour={pour} toward={toward} color={GOLD} r={5} t={t} />
      </g>
    ) : null}
  </g>
);

export { CountryDots };

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A big sign (a figure from params.fig and its words) at (x, y), stamping in with `k`. */
export const Sign: React.FC<{ x: number; y: number; k: number; value: string; unit?: string; fill?: string; rot?: number }> = ({ x, y, k, value, unit, fill = SAFF, rot = -4 }) => {
  if (k <= 0) return null;
  const W = unit ? 640 : 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={unit ? 80 : 110} fill="#ffffff" weight={900}>{unit ? `${value} ${unit}` : value}</Txt>
    </g>
  );
};

/** A pill tag with words at (x, y). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = GOLD, fg = INK, size = 54 }) => {
  if (k <= 0) return null;
  const W = text.length * size * 0.62 + 80, H = size * 1.6;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={H / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** The "काल्पनिक" (hypothetical) tag: a dashed stamp that sits on the map while the what-if runs. */
export const Hypo: React.FC<{ k?: number; t: number; y?: number }> = ({ k = 1, t, y = 250 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(560 ${y}) rotate(${-3 + Math.sin(t / 20) * 1})`} opacity={Math.min(1, k)}>
      <rect x={-200} y={-52} width={400} height={104} rx={20} fill={NIGHT} opacity={0.75} />
      <rect x={-200} y={-52} width={400} height={104} rx={20} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="16 10" />
      <Txt x={0} y={4} size={62} fill={GOLD} weight={900}>काल्पनिक</Txt>
    </g>
  );
};

/** A big question badge at (x, y). */
export const Question: React.FC<{ x: number; y: number; k: number; t: number; text?: string }> = ({ x, y, k, t, text = "?" }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={90} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={90} fill={TEAL} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={130} fill="#ffffff" weight={900}>{text}</Txt>
    </g>
  );
};

/** The two stacked USA maps the turn and the payoff share: on top America with all of India's people (saffron
 * dots), below today's America with its own people (blue dots), at the same scale so the crowds compare at a glance. */
export const TOP = 470, LOW = 990;

export const UsMap: React.FC<{ y: number; trace: number; dots: number; mine: boolean; t: number; children?: React.ReactNode }> = ({ y, trace, dots, mine, t, children }) => (
  <g clipPath={`url(#half${y})`}>
  <defs><clipPath id={`half${y}`}><rect x={-400} y={y - 255} width={1880} height={510} /></clipPath></defs>
  <rect x={-400} y={y - 255} width={1880} height={510} fill={mine ? "#1f4a70" : "#183a5a"} />
  <rect x={-400} y={y - 255} width={1880} height={510} fill="none" stroke={mine ? GOLD : "#9cc7ff"} strokeWidth={6} opacity={0.5} />
  <g transform={`translate(0 ${y - 960})`}>
    <WorldMap w={1080} h={1920} kind="world" center={F.stack.center} scale={F.stack.scale} only={[USA, "Canada", "Mexico", "Cuba", "Bahamas"]} detail="110m" land="#7f8f9c" sea="none"
      colors={{ [USA]: { fill: USF, trace, traceColor: mine ? GOLD : "#9cc7ff", lift: 0.12 } }}>
      <IndiaOutline sheet="#f1e6cd" lines />
      <CountryDots name={USA} n={mine ? N_IN : N_US} k={dots} color={mine ? GOLD : BLUE} r={mine ? 5 : 7} t={t} seed={mine ? "in" : "us"} />
      {children}
    </WorldMap>
  </g>
  </g>
);

export default World;
