// Shared pieces for "Maurya samrajya: aaj ke map par kahan tak?" Device: the Maurya empire's approximate extent
// (about 250 BCE, after the usual historical-atlas maps: Kandahar and the Hindu Kush in the west, Bengal in the east,
// Karnataka in the south; labelled "approximate") drawn as an ochre wash and a dashed edge OVER today's official India
// map (flat/india.tsx), revealed outward from Pataliputra direction by direction. India is only ever drawn by
// flat/india.tsx. Every figure comes from params.fig.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { WorldMap, useMap, useAt } from "../../flat/map";
import { IndiaMap, IndiaOutline, SeaRipples, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const OCHRE = "#c9822b", OCHRE_D = "#8a4f12", GOLD = "#ffd84a", SAFF = "#f08a3c", RED = "#d8432f", PAPER = "#f3ead6";
export const PATNA: LL = [85.14, 25.6];
export const KANDAHAR: LL = [65.7, 31.6];

/** The empire's approximate edge, about 250 BCE (a simplified historical-atlas outline, never a modern border). */
export const EXTENT: LL[] = [
  [62.2, 31.6], [62.6, 34.4], [65.5, 35.4], [68.5, 35.7], [71.0, 35.9], [73.5, 35.5], [75.2, 34.4], [76.6, 32.9], [78.4, 31.0], [80.6, 29.6],
  [83.6, 28.2], [86.6, 27.4], [88.6, 26.8], [89.8, 25.8], [89.6, 24.0], [88.9, 22.3], [87.4, 21.4], [86.3, 20.0], [84.8, 18.9], [83.2, 17.6],
  [81.6, 16.2], [80.4, 15.0], [79.4, 13.9], [78.2, 13.0], [76.9, 12.6], [75.6, 13.1], [74.6, 14.3], [73.9, 15.7], [73.3, 17.4], [72.8, 19.3],
  [72.6, 21.2], [70.4, 20.9], [69.0, 22.4], [67.6, 23.9], [66.0, 25.2], [63.4, 25.3], [61.7, 26.4], [61.0, 28.6], [61.3, 30.4], [62.2, 31.6],
];

export const F = {
  bihar: { center: [84.8, 25.2] as LL, scale: 5200 },
  wide: { center: [76.5, 25.2] as LL, scale: 1700 },
  grow: { center: [80.5, 22.5] as LL, scale: 2100 },
  west: { center: [68.5, 28.6] as LL, scale: 2900 },
  india: { center: [79.5, 22.5] as LL, scale: 2000 },
};

/** The map: today's official India (relief, dimmed world, paper sheet), states made on screen in `states`. */
export const Map: React.FC<{ frame: Frame; states?: Record<string, StateFx>; children?: React.ReactNode }> = ({ frame, states = {}, children }) => {
  const t = useCurrentFrame();
  return (
    <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={0.4} sheet={PAPER} neighbourNames>
      <SeaRipples t={t} gap={80} />
      {children}
    </IndiaMap>
  );
};

/** The empire: an ochre wash (hatched) and a dashed ink edge, revealed out from Patna. `reach(angle)` (0..1 at each
 * screen angle in degrees: 0 east, 90 south, 180 west, 270 north) says how far the reveal has got that way; `edge`
 * draws the dashed edge on 0 -> 1 independently; `o` its strength. */
export const Empire: React.FC<{ reach: (deg: number) => number; o?: number; flash?: number }> = ({ reach, o = 1, flash = 0 }) => {
  const { proj, path } = useMap();
  const t = useCurrentFrame();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = proj(PATNA);
  if (!c || o <= 0) return null;
  const ring = { type: "Polygon" as const, coordinates: [EXTENT] };
  const d = path(ring) ?? "";
  const pts: string[] = [];
  for (let a = 0; a < 360; a += 4) {
    // the spreading front is a living, uneven tide line (never a perfect circle): lobes that roll round slowly
    const rad = (a * Math.PI) / 180;
    const lobes = 1 + 0.07 * Math.sin(rad * 5 + t / 11) + 0.04 * Math.sin(rad * 9 - t / 7);
    const r = 3000 * Math.max(0, Math.min(1, reach(a))) * lobes;
    pts.push(`${(c[0] + r * Math.cos(rad)).toFixed(1)},${(c[1] + r * Math.sin(rad)).toFixed(1)}`);
  }
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`r${uid}`}><polygon points={pts.join(" ")} /></clipPath>
        <pattern id={`h${uid}`} width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width={26} height={26} fill={OCHRE} opacity={0.0} />
          <line x1={0} y1={0} x2={0} y2={26} stroke={OCHRE_D} strokeWidth={5} opacity={0.35} />
        </pattern>
      </defs>
      <g clipPath={`url(#r${uid})`}>
        <path d={d} fill={flash > 0.3 ? GOLD : OCHRE} opacity={0.42} />
        <path d={d} fill={`url(#h${uid})`} />
        <path d={d} fill="none" stroke={OCHRE_D} strokeWidth={9} strokeLinejoin="round" opacity={0.85} />
      </g>
      {/* the advancing front: a bright glowing line where the empire is still spreading, clipped to its extent */}
      <defs><clipPath id={`x${uid}`}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#x${uid})`} data-probe="skip">
        <polygon points={pts.join(" ")} fill="none" stroke={GOLD} strokeWidth={26} strokeLinejoin="round" opacity={0.35} />
        <polygon points={pts.join(" ")} fill="none" stroke="#fff3c4" strokeWidth={8} strokeLinejoin="round" opacity={0.95} />
      </g>
    </g>
  );
};

/** The dashed edge drawn on as `k` goes 0 -> 1 (a bright line with a glowing head running round it). */
export const EdgeDraw: React.FC<{ k: number; color?: string; width?: number }> = ({ k, color = OCHRE_D, width = 10 }) => {
  const { path, proj } = useMap();
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const n = Math.max(2, Math.round(EXTENT.length * q));
  const part = EXTENT.slice(0, n);
  const d = path({ type: "LineString", coordinates: part }) ?? "";
  const head = proj(part[part.length - 1]!);
  return (
    <g>
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={width + 8} strokeLinejoin="round" strokeLinecap="round" opacity={0.6} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray="28 14" strokeLinejoin="round" strokeLinecap="round" />
      {head && q < 1 ? <circle cx={head[0]} cy={head[1]} r={16} fill={GOLD} stroke={INK} strokeWidth={4} /> : null}
    </g>
  );
};

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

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

/** A round badge with a mark at (x, y). */
export const Badge: React.FC<{ x: number; y: number; k: number; t: number; mark?: string; fill?: string; r?: number }> = ({ x, y, k, t, mark = "?", fill = "#2a9d8f", r = 90 }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={r} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={r} fill={fill} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={r * 1.5} fill="#ffffff" weight={900}>{mark}</Txt>
    </g>
  );
};

/** A big sign: a small line of words over a figure from params.fig, stamping in with `k`. */
export const Sign: React.FC<{ x: number; y: number; k: number; value: string; top?: string; fill?: string; rot?: number; w?: number }> = ({ x, y, k, value, top, fill = OCHRE, rot = -3, w = 600 }) => {
  if (k <= 0) return null;
  const W = w, H = top ? 250 : 180, s = 1 + (1 - Math.min(1, k)) * 0.8;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={28} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={28} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={20} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      {top ? <Txt x={0} y={-H / 2 + 62} size={50} fill="#ffffff" weight={800}>{top}</Txt> : null}
      <Txt x={0} y={top ? 38 : 4} size={top ? 96 : 110} fill="#ffffff" weight={900}>{value}</Txt>
    </g>
  );
};

/** The "approximate" stamp an old extent carries. */
export const Approx: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <Tag x={x} y={y} k={k} text="लगभग सीमा" bg="#fff4dc" fg={OCHRE_D} size={44} />
);

export default Map;

/** A reach function from four values (east, south, west, north), interpolated round the circle. */
export const dirs = (e: number, s: number, w: number, n: number) => (deg: number) => {
  const v = [e, s, w, n, e], a = ((deg % 360) + 360) % 360, i = Math.floor(a / 90), f = (a - i * 90) / 90;
  return v[i]! * (1 - f) + v[i + 1]! * f;
};

/** India's official outline drawn small at screen (x, y), `size` px tall, with the map context of its own. */
export const MiniIndia: React.FC<{ x: number; y: number; size: number; fill?: string; k?: number }> = ({ x, y, size, fill = SAFF, k = 1 }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k);
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`} transform-origin={`${size / 2} ${size / 2}`}>
      <WorldMap w={size} h={size} kind="flat" center={[80.5, 22.5]} scale={size * 1.75} only={[]} sea="none" land="none">
        <IndiaOutline sheet={fill} lines />
      </WorldMap>
    </g>
  );
};

/** The empire's outline as a paper sheet (so it reads on an ochre bar or a board). */
const EmpireSheet: React.FC = () => {
  const { path } = useMap();
  return <path d={path({ type: "Polygon", coordinates: [EXTENT] }) ?? ""} fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
};

/** The empire's approximate outline drawn small at screen (x, y), `size` px wide, ochre with its dashed edge. */
export const MiniEmpire: React.FC<{ x: number; y: number; size: number; k?: number; rot?: number }> = ({ x, y, size, k = 1, rot = 0 }) => {
  if (k <= 0) return null;
  const s = Math.min(1.2, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(${-size / 2} ${-size / 2})`} opacity={Math.min(1, k * 2)}>
      <WorldMap w={size} h={size} kind="flat" center={[75.5, 24.3]} scale={size * 1.75} only={[]} sea="none" land="none">
        <EmpireSheet />
        <Empire reach={() => 1} />
        <EdgeDraw k={1} width={Math.max(3, size / 60)} />
      </WorldMap>
    </g>
  );
};

/** Two (or three) area bars standing on the ground at y = 1250, heights from params (`@maths` values), to scale. */
export const BAR_TOP = 820, GROUND = 1250;
export const barH = (v: number, max: number) => (v / max) * BAR_TOP;
export const Bar: React.FC<{ x: number; h: number; k: number; fill: string; label: string; hit?: number; w?: number }> = ({ x, h, k, fill, label, w = 270 }) => {
  if (k <= 0) return null;
  const hh = h * Math.min(1, k);
  return (
    <g>
      <rect x={x - w / 2 + 10} y={GROUND - hh + 12} width={w} height={hh} rx={14} fill={INK} opacity={0.3} />
      <Block x={x - w / 2} y={GROUND - hh} w={w} h={hh} r={14} fill={fill} sw={STROKE} shadow={false} />
      {label && hh > 120 ? <Txt x={x} y={GROUND - 52} size={46} fill="#ffffff" weight={900} stroke={INK}>{label}</Txt> : null}
    </g>
  );
};
