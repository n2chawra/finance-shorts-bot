// Shared pieces for "South Korea chhota, phir bhi bheed zyada kaise?" Device (what_if_swap, shape the-swap-squeeze):
// South Korea laid on India's official map at true size again and again, India's official outline (flat/india.tsx
// IndiaLift, never another outline) flown whole to Korea's place, then two equal plots of land cut out and filled with
// people dots. Dot counts picture the ratios (India 283 : Korea 10 by people; plots 100 : 116 by crowding); every figure
// on screen comes from params.fig. The "काल्पनिक" tag sits on the map while the what-if runs.
import React from "react";
import { Block, INK, STROKE, Txt, rng } from "../../flat/kit";
import { MapCtx, WorldMap, country, useAt, type Fill } from "../../flat/map";
import { IndiaLift, IndiaOutline, lerpFrame } from "../../flat/india";
import { FlagArt } from "../../flat/flags";

export { lerpFrame };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const KOR = "South Korea";
export const SAFF = "#f08a3c", GOLD = "#ffd84a", TEAL = "#2a9d8f", KBLUE = "#3b6fd8", NIGHT = "#0f2236";
export const KOREA_AT: LL = [127.8, 36.4];
export const SEOUL: LL = [126.98, 37.57];
export const MUMBAI: LL = [72.88, 19.08];

export const F = {
  asia: { center: [100, 27] as LL, scale: 1000 },
  east: { center: [124, 36] as LL, scale: 2300 },
  korea: { center: [127.6, 36.2] as LL, scale: 4200 },
} satisfies Record<string, Frame>;

export const kor = (extra: Partial<Fill> = {}): Record<string, Fill> => ({ [KOR]: { fill: KBLUE, flag: KOR, ...extra } });

/** The sea with drifting crests and Asia, India drawn only by IndiaOutline (India's official outline). */
export const World: React.FC<{ frame: Frame; colors?: Record<string, Fill>; india?: number; children?: React.ReactNode; t: number }> = ({ frame, colors = {}, india = 1, children, t }) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#1d4466" />
    {Array.from({ length: 44 }, (_, i) => {
      const x = (i * 197) % 1180 - 40 + 12 * Math.sin(t / 25 + i), y = ((i * 331) % 1900) + 8 * Math.cos(t / 30 + i);
      return <path key={i} data-probe="skip" d={`M ${x} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#4f86b0" strokeWidth={5} strokeLinecap="round" opacity={0.45} />;
    })}
    <WorldMap w={1080} h={1920} kind="world" center={frame.center} scale={frame.scale} hide={["India"]} detail="110m" land="#7f8f9c" sea="none" colors={colors}>
      {india > 0 ? <IndiaOutline sheet="#f1e6cd" lines k={india} /> : null}
      {children}
    </WorldMap>
  </g>
);

/** India's official outline hovering `up` px over `to`, its shadow on the ground. */
export const Hover: React.FC<{ to: LL; up: number; k?: number; o?: number }> = ({ to, up, k = 1, o = 1 }) => (
  <g>
    <IndiaLift to={to} k={k} fill={INK} o={0.22 * o} lines={false} />
    <g transform={`translate(0 ${-up})`}><IndiaLift to={to} k={k} fill={SAFF} o={o} /></g>
  </g>
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A big sign with a figure from params.fig and its words, stamping in with `k`. */
export const Sign: React.FC<{ x: number; y: number; k: number; value: string; unit?: string; fill?: string; rot?: number }> = ({ x, y, k, value, unit, fill = SAFF, rot = -4 }) => {
  if (k <= 0) return null;
  const W = unit ? 660 : 400, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={unit ? 78 : 104} fill="#ffffff" weight={900}>{unit ? `${value} ${unit}` : value}</Txt>
    </g>
  );
};

/** A pill tag with words at (x, y). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = GOLD, fg = INK, size = 54 }) => {
  if (k <= 0) return null;
  const W = text.length * size * 0.6 + 80, H = size * 1.6;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={H / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** The "काल्पनिक" (hypothetical) tag. */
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

export const Question: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={90} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={90} fill={TEAL} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={130} fill="#ffffff" weight={900}>?</Txt>
    </g>
  );
};

/** One square plot of land cut from a country: a paper square, its border drawing on (`draw`), people dots filling
 * in with `fill` (0..1 of `pts`), its flag on a stick, its name under it. */
export const S = 400;
export const spots = (n: number, seed: string) => { const r = rng(seed); return Array.from({ length: n }, () => [18 + r() * (S - 36), 18 + r() * (S - 36)] as [number, number]); };
export const Plot: React.FC<{ x: number; y: number; k: number; fill?: number; draw: number; flag: string; flagK?: number; label: string; pts: [number, number][]; color: string; t: number; jost?: number }> = ({
  x, y, k, fill = 0, draw, flag, flagK = 1, label, pts, color, t, jost = 0,
}) => {
  if (k <= 0) return null;
  const lift = (1 - Math.min(1, k)) * 180;
  return (
    <g transform={`translate(${x - S / 2} ${y - S / 2 - lift})`}>
      <rect x={10} y={14 + lift * 0.3} width={S} height={S} rx={18} fill={INK} opacity={0.35} />
      <rect x={0} y={0} width={S} height={S} rx={18} fill="#c9b48a" stroke={INK} strokeWidth={STROKE} />
      <rect x={0} y={0} width={S} height={S} rx={18} fill="none" stroke={GOLD} strokeWidth={9} pathLength={1} strokeDasharray={`${draw} 1`} />
      {pts.map(([px, py], i) => {
        const s = Math.max(0, Math.min(1, fill * 1.6 - (i / pts.length) * 0.6));
        return s > 0 ? (
          <g key={i} transform={`translate(${px + jost * 3 * Math.sin(t * 1.3 + i)} ${py + Math.sin(t / 8 + i) * 1.5}) scale(${s})`}>
            <circle cx={1.5} cy={2} r={10} fill={INK} opacity={0.3} />
            <circle r={10} fill={color} stroke={INK} strokeWidth={3} />
          </g>
        ) : null;
      })}
      {flagK > 0 ? <g transform={`translate(${S / 2 - 75} ${-150 - (1 - Math.min(1, flagK)) * 120})`} opacity={Math.min(1, flagK * 2)}><FlagArt name={flag} w={150} h={100} wave /></g> : null}
      <Txt x={S / 2} y={S + 70} size={60} fill="#ffffff" weight={900}>{label}</Txt>
    </g>
  );
};

export default World;

/** South Korea's own border on the current map, a bright dashed line (it glows through whatever sits over it). */
export const KoreaEdge: React.FC<{ k: number; color?: string; dash?: boolean; t?: number }> = ({ k, color = GOLD, dash = true, t = 0 }) => {
  const ctx = React.useContext(MapCtx);
  if (!ctx || k <= 0) return null;
  const c = country(KOR, "50m");
  const d = c ? ctx.path(c) ?? undefined : undefined;
  if (!d) return null;
  return (
    <g opacity={Math.min(1, k)} data-probe="skip">
      <path d={d} fill="none" stroke={color} strokeWidth={16} opacity={0.3} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeDasharray={dash ? "14 9" : undefined} strokeDashoffset={-t * 1.5} />
    </g>
  );
};

/** A plot flying from a small square on the map (`from` centre, `size0` px wide) to the table (`to`), growing to S. */
export const Fly: React.FC<{ from: [number, number]; size0: number; to: [number, number]; k: number; children: React.ReactNode }> = ({ from, size0, to, k, children }) => {
  const q = Math.max(0, Math.min(1, k));
  const x = from[0] + (to[0] - from[0]) * q, y = from[1] + (to[1] - from[1]) * q - Math.sin(q * Math.PI) * 140;
  const s = size0 / S + (1 - size0 / S) * q;
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(${-to[0]} ${-to[1]})`}>{children}</g>;
};
