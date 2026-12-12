// Shared pieces for "Russia mein kitne Keralam samayenge?" Device: the top of the world seen from above the North Pole
// (the kit's equal-area "arctic" map, reaching down to India's southern tip), Keralam's official shape laid again and
// again at true scale across Russia (flat/india.tsx StateTiles), whole Indias (IndiaLift) laid on Russia. India is
// only ever drawn by flat/india.tsx. Every figure comes from params.fig.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Graticule, WorldMap, useAt, type Fill } from "../../flat/map";
import { IndiaOutline, lerpFrame, northRot, tilesIn } from "../../flat/india";
import { useMap } from "../../flat/map";

export { lerpFrame };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const GREEN = "#2fa86a", GREEN2 = "#5cc98a", GOLD = "#ffd84a", SAFF = "#f08a3c", RUS = "#cfd8e6", BLUE = "#0039a6", RED = "#d52b1e", NIGHT = "#0f2740";
export const LON0 = 85;

/** Framings on the arctic map (center [lon, lat] at the middle of the frame, px per radian). */
export const F = {
  wide: { center: [86, 50] as LL, scale: 1000 },
  kerala: { center: [79, 19] as LL, scale: 2300 },
  top: { center: [95, 58] as LL, scale: 1150 },
  sib: { center: [98, 60] as LL, scale: 1900 },
  sibWide: { center: [96, 60] as LL, scale: 1500 },
  west: { center: [68, 59] as LL, scale: 1750 },
  india: { center: [80, 22] as LL, scale: 2050 },
  coast: { center: [76, 15] as LL, scale: 2700 },
};

/** Keralam at home on India's official map, and where the first copy lands in Siberia. */
export const HOME: LL = [76.4, 10.5];
export const FIRST: LL = [98, 62];

/** Keralam-sized cells (78 km x 500 km, about Keralam's own area) across Russia west to east, and across India. */
/** Keralam leans about 26° (its north end west of its south end): stood upright, copies pack in rows. */
export const KTILT = 26;
export const TILES = (): LL[] => tilesIn("Russia", [70, 555], [19, 180], [41, 78]);
export const IN_TILES = (): LL[] => tilesIn("India", [70, 555], [67, 98], [6, 38]);
/** A code-computed ratio as shown on a sign: a whole number without its ".0" ("440.0×" reads "440×"). */
export const shown = (fig: string) => fig.replace(/\.0×/, "×");
/** The tile nearest a point (the first copy's own cell). */
export const nearest = (pts: LL[], to: LL) => pts.reduce((b, p, i) => (Math.hypot(p[0] - to[0], p[1] - to[1]) < Math.hypot(pts[b]![0] - to[0], pts[b]![1] - to[1]) ? i : b), 0);

/** Where whole Indias land on Russia, west to east. */
export const INDIAS: LL[] = [[44, 58], [72, 62], [100, 64], [124, 64], [148, 66]];

/** The map: the world from above the pole, India drawn only by IndiaOutline (official), Russia in `russia`. */
export const Arctic: React.FC<{ frame: Frame; russia?: Fill; colors?: Record<string, Fill>; india?: Record<string, string>; children?: React.ReactNode }> = ({ frame, russia, colors = {}, india = {}, children }) => {
  const t = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#2d5b80" />
      {Array.from({ length: 220 }, (_, i) => {
        const x = (i * 197) % 1200 - 60 + 12 * Math.sin(t / 25 + i), y = ((i * 131) % 2000) - 40 + 8 * Math.cos(t / 30 + i);
        return <path key={i} data-probe="skip" d={`M ${x} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#6aa6cf" strokeWidth={5} strokeLinecap="round" opacity={0.45} />;
      })}
      <WorldMap w={1080} h={1920} kind="arctic" lon0={LON0} clip={86} center={frame.center} scale={frame.scale} detail="110m" hide={["India"]} land="#a7b3bd" sea="none"
        colors={{ Russia: russia ?? { fill: RUS }, ...colors }}>
        {/* an engraved map's hatching over sea and land (under India's sheet): the map reads as printed paper, never flat */}
        <defs>
          <pattern id="arcticHatch" width={34} height={34} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
            <line x1={0} y1={0} x2={0} y2={34} stroke={INK} strokeWidth={6} opacity={0.26} />
          </pattern>
        </defs>
        <rect data-probe="skip" x={-600} y={-600} width={2280} height={3120} fill="url(#arcticHatch)" />
        <Graticule step={10} color="#ffffff" width={2} k={0.35} />
        <IndiaOutline sheet="#f3ead6" fill={india} lines />
        {children}
      </WorldMap>
    </g>
  );
};

/** Children placed at a map point in screen pixels, with the angle that points north there. */
export const OnMap: React.FC<{ at: LL; children: (x: number, y: number, north: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  const { proj } = useMap();
  if (!xy) return null;
  return <>{children(xy[0], xy[1], northRot(proj as unknown as (p: LL) => LL | null, at))}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A big sign: a small line of words over a figure from params.fig, stamping in with `k`. */
export const Sign: React.FC<{ x: number; y: number; k: number; value: string; top?: string; fill?: string; rot?: number }> = ({ x, y, k, value, top, fill = GREEN, rot = -3 }) => {
  if (k <= 0) return null;
  const W = 560, H = top ? 250 : 180, s = 1 + (1 - Math.min(1, k)) * 0.8;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={28} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={28} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={20} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      {top ? <Txt x={0} y={-H / 2 + 62} size={50} fill="#ffffff" weight={800}>{top}</Txt> : null}
      <Txt x={0} y={top ? 38 : 4} size={118} fill="#ffffff" weight={900}>{shown(value)}</Txt>
    </g>
  );
};

/** A pill tag with words at screen (x, y). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = "#ffffff", fg = INK, size = 56 }) => {
  if (k <= 0) return null;
  const W = Math.max(text.length * size * 0.55 + 70, 160), H = size * 1.6;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={H / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** A round badge with a mark ("?" or "या") at (x, y). */
export const Badge: React.FC<{ x: number; y: number; k: number; t: number; mark: string; fill?: string; r?: number }> = ({ x, y, k, t, mark, fill = "#2a9d8f", r = 100 }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={r} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={r} fill={fill} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={mark.length > 1 ? 4 : 8} size={mark.length > 1 ? r * 0.9 : r * 1.5} fill="#ffffff" weight={900}>{mark}</Txt>
    </g>
  );
};

/** A tally board hanging over Russia: a counter slot with words above (no figure until the payoff). */
export const Tally: React.FC<{ x: number; y: number; k: number; text: string; t: number }> = ({ x, y, k, text, t }) => {
  if (k <= 0) return null;
  const swing = Math.sin(t / 14) * 3 * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y - (1 - Math.min(1, k)) * 300}) rotate(${swing})`}>
      <line x1={-150} y1={-170} x2={-150} y2={-80} stroke={INK} strokeWidth={6} />
      <line x1={150} y1={-170} x2={150} y2={-80} stroke={INK} strokeWidth={6} />
      <rect x={-232} y={-82} width={480} height={190} rx={24} fill={INK} opacity={0.35} />
      <Block x={-240} y={-90} w={480} h={190} r={24} fill="#1d3557" sw={STROKE} shadow={false} />
      <rect x={-200} y={-58} width={400} height={126} rx={14} fill="#0b1724" />
      <Txt x={0} y={8} size={96} fill={GOLD} weight={900}>{text}</Txt>
    </g>
  );
};

/** An arrow from (x1, y1) to (x2, y2) drawn on as `k` goes 0 -> 1. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string }> = ({ x1, y1, x2, y2, k, color = GOLD }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), ex = x1 + (x2 - x1) * q, ey = y1 + (y2 - y1) * q, a = Math.atan2(ey - y1, ex - x1);
  const hx = (d: number, s: number) => ex - Math.cos(a + s) * d, hy = (d: number, s: number) => ey - Math.sin(a + s) * d;
  return (
    <g>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={16} strokeLinecap="round" strokeDasharray="34 18" />
      <path d={`M ${ex} ${ey} L ${hx(60, 0.45)} ${hy(60, 0.45)} L ${hx(60, -0.45)} ${hy(60, -0.45)} Z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

export default Arctic;
