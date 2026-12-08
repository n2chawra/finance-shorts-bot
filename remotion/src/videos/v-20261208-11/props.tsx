// Shared pieces for "Turn Chile sideways and it nearly spans the United States" (device: lift and compare). The
// channel's vintage map of the Americas; Chile's own outline lifted and laid sideways over the United States at true
// scale, a measuring tape and a ruler on it, then Chile back home between the Andes ridge and the Pacific, the
// desert north it took in the War of the Pacific and the coast Bolivia lost.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, Glow, INK, Limb, Txt } from "../../flat/kit";
import { Lift, WorldMap, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const CL_RED = "#d52b1e";
export const US_NAME = "United States of America";

const AMERICAS = ["United States of America", "Canada", "Mexico", "Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua",
  "Costa Rica", "Panama", "Cuba", "Bahamas", "Haiti", "Dominican Rep.", "Jamaica", "Puerto Rico", "Colombia", "Venezuela", "Ecuador",
  "Peru", "Bolivia", "Chile", "Argentina", "Paraguay", "Uruguay", "Brazil", "Guyana", "Suriname", "Falkland Is.", "Greenland",
  "Trinidad and Tobago"];

/** Where Chile's lifted outline is centred when it lies over the United States, and how it is turned. */
export const OVER_US: LL = [-96.5, 38.6];
export const SIDEWAYS = -90;
/** Chile's middle (roughly where `Lift` centres its own outline) and its two tips' latitudes. */
export const CHILE_MID: LL = [-71.0, -37.5];
export const NORTH_TIP = -17.5;
export const SOUTH_TIP = -56.0;

export const US: Frame = { center: [-96.5, 38.6], scale: 1250 };
export const US_CLOSE: Frame = { center: [-96.5, 38.6], scale: 3400 };
export const TRAVEL: Frame = { center: [-80, 5], scale: 520 };
export const CHILE: Frame = { center: [-69, -37], scale: 1650 };
export const NORTH: Frame = { center: [-68.6, -21.5], scale: 4200 };
export const SALADO: Frame = { center: [-69.3, -27.3], scale: 5200 };
export const MID: Frame = { center: [-69.5, -36], scale: 2100 };

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

/** Wave crests drifting on the sea, so the ocean is never a flat sheet. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.4 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The vintage map of the Americas framed at `f`. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; hide?: string[]; children?: React.ReactNode }> = ({ f, colors = {}, hide = [], children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="world" look="vintage" political={0.3} sea={SEA}
    only={AMERICAS} hide={hide} detail={f.scale > 1500 ? "50m" : "110m"} colors={colors}>
    <SeaMarks />
    {children}
  </WorldMap>
);

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** Pixels per degree of arc on the current map. */
export const usePx = () => {
  const { proj } = useMap();
  return (proj.scale() * Math.PI) / 180;
};

/** Chile's own outline with its flag, laid at `to` (k 1) or home (k 0), turned by `rot`. */
/** The map's east-west squeeze at the US's latitude (Natural Earth draws 38°N about this narrow against true scale),
 * applied to Chile's length while it lies sideways, so the comparison stays at true scale. */
export const NE_SQUEEZE = 0.81;
export const ChileShape: React.FC<{ to?: LL; k?: number; rot?: number; lift?: number }> = ({ to = OVER_US, k = 1, rot = SIDEWAYS, lift = 0 }) => {
  const at = useAt();
  const xy = at(to) ?? [540, 960];
  const q = Math.max(0, Math.min(1, k)) * Math.min(1, Math.abs(rot / SIDEWAYS));
  const sq = 1 - (1 - NE_SQUEEZE) * q;
  return (
    <g transform={`translate(0 ${-lift * 14}) translate(${xy[0]} 0) scale(${sq} 1) translate(${-xy[0]} 0)`}>
      <Lift name="Chile" to={to} k={k} rot={rot} fill={CL_RED} />
    </g>
  );
};

/** The two tips of Chile lying sideways over the US: west (north tip) and east (south tip), in screen px. */
export const useSidewaysTips = () => {
  const at = useAt();
  const px = usePx();
  const c = at(OVER_US) ?? [540, 960];
  return { c, west: c[0] - (NORTH_TIP - CHILE_MID[1]) * px * NE_SQUEEZE, east: c[0] + (CHILE_MID[1] - SOUTH_TIP) * px * NE_SQUEEZE, px };
};

const pathOf = (xy: [number, number][]) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** A line on the map through `via`, drawn up to `k`. */
export const Line: React.FC<{ via: LL[]; k?: number; color: string; width: number; glow?: number; dash?: string }> = ({ via, k = 1, color, width, glow = 0, dash }) => {
  const at = useAt();
  if (k <= 0) return null;
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2) return null;
  const d = pathOf(xy), kk = Math.min(1, k);
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke="#fff6c8" strokeWidth={width * 3.5} opacity={0.45 * glow} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 7} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" opacity={dash ? 0.6 : 1} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={dash ? undefined : 1} strokeDasharray={dash ?? `${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** A filled area on the map (a ring of [lon, lat]). */
export const Area: React.FC<{ ring: LL[]; fill: string; o?: number; stroke?: string }> = ({ ring, fill, o = 1, stroke = INK }) => {
  const at = useAt();
  const xy = ring.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 3 || o <= 0) return null;
  return <path d={pathOf(xy) + " Z"} fill={fill} opacity={o} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />;
};

/** The Andes along Chile's eastern border, north to south (simplified; the border follows the high peaks). */
export const RIDGE: LL[] = [[-69.4, -17.7], [-68.8, -19.4], [-68.4, -21.3], [-67.4, -22.8], [-68.1, -24.4], [-68.5, -26.2], [-68.54, -27.11],
  [-69.6, -28.8], [-70.0, -30.8], [-70.05, -32.65], [-70.3, -34.8], [-71.0, -37.3], [-71.5, -39.8], [-71.8, -42.6], [-71.7, -45.6],
  [-72.6, -48.6], [-72.4, -51.3]];
export const SALADO_LL: LL = [-68.54, -27.11];
/** Chile's Pacific coast, north to south (simplified). */
export const COAST: LL[] = [[-70.32, -18.4], [-70.2, -20.2], [-70.15, -21.5], [-70.45, -23.6], [-70.6, -25.4], [-70.9, -27.3], [-71.4, -29.9],
  [-71.6, -32.5], [-72.0, -34.5], [-72.8, -36.2], [-73.6, -37.5], [-73.4, -39.8], [-73.8, -41.8], [-74.2, -44.0], [-75.2, -47.0], [-75.0, -50.5],
  [-74.0, -52.8]];
/** The desert north past the old border at about 24° south: what Chile took in the War of the Pacific (simplified). */
export const NORTH_GAIN: LL[] = [[-70.55, -24.0], [-70.45, -23.6], [-70.15, -21.5], [-70.2, -20.2], [-70.32, -18.4], [-69.4, -17.7], [-68.8, -19.4],
  [-68.4, -21.3], [-67.4, -22.8], [-68.1, -24.0]];
/** Bolivia's old strip of coast, between the Loa River and about 24° south (simplified). */
export const BOLIVIA_COAST: LL[] = [[-70.55, -24.0], [-70.45, -23.6], [-70.15, -21.45], [-68.4, -21.3], [-67.4, -22.8], [-68.1, -24.0]];
export const OLD_BORDER: LL[] = [[-70.55, -24.0], [-68.1, -24.0]];
export const TITICACA: LL = [-69.35, -15.85];

/** A snowy peak standing at (x, y), size `s`, risen by `k`. */
export const Peak: React.FC<{ x: number; y: number; s: number; k?: number; glow?: number }> = ({ x, y, s, k = 1, glow = 0 }) => {
  const q = Math.max(0, Math.min(1.08, k));
  if (q <= 0.02) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${q}) translate(${-x} ${-y})`}>
      {glow > 0 ? <Glow x={x} y={y - s * 0.6} r={s * 1.4} color="#fff2b0" o={0.6 * glow} /> : null}
      <path d={`M${x - s},${y} L${x},${y - s * 1.25} L${x + s},${y} Z`} fill="#8d7a68" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - s * 0.38},${y - s * 0.78} L${x},${y - s * 1.25} L${x + s * 0.38},${y - s * 0.78} L${x + s * 0.15},${y - s * 0.68} L${x},${y - s * 0.83} L${x - s * 0.15},${y - s * 0.68} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** The Andes: peaks standing along RIDGE, rising north to south as `k` goes 0 → 1; `glow` lights them; `big` the
 * index of a peak drawn taller (Ojos del Salado), `bigK` how much taller. */
export const Andes: React.FC<{ k?: number; glow?: number; size?: number; bigK?: number; flash?: number }> = ({ k = 1, glow = 0, size = 0.42, bigK = 0, flash = -1 }) => {
  const at = useAt();
  const px = usePx();
  const xy = RIDGE.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const sal = at(SALADO_LL);
  if (xy.length < 2 || k <= 0) return null;
  const s = Math.max(14, Math.min(60, px * size));
  const pts: [number, number][] = [];
  for (let i = 0; i < xy.length - 1; i++) {
    const a = xy[i]!, b = xy[i + 1]!;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (s * 1.3)));
    for (let j = 0; j < n; j++) pts.push([a[0] + (b[0] - a[0]) * (j / n), a[1] + (b[1] - a[1]) * (j / n)]);
  }
  const total = pts.length;
  return (
    <g>
      {glow > 0 ? <path d={pathOf(xy)} fill="none" stroke="#fff2b0" strokeWidth={s * 2.4} opacity={0.35 * glow} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={pathOf(xy)} fill="none" stroke="#f3efe6" strokeWidth={s * 1.4} opacity={0.7} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => {
        const shown = Math.min(1, Math.max(0, k * (total + 2) - i));
        const fl = flash >= 0 ? Math.max(0, 1 - Math.abs(flash * total - i) / 3) : 0;
        return <Peak key={i} x={x} y={y + s * 0.4} s={s} k={shown} glow={fl} />;
      })}
      {sal && bigK > 0 ? <Peak x={sal[0]} y={sal[1] + s * 0.5} s={s * (1 + 0.9 * bigK)} k={1} glow={bigK} /> : null}
    </g>
  );
};

/** A sign on a post; `k` drops it in; an optional flag on its left. */
export const Signpost: React.FC<{ x: number; y: number; w: number; text: string; k?: number; size?: number; bg?: string; fg?: string; flag?: string; hit?: number }> = ({ x, y, w, text, k = 1, size = 58, bg = "#f4e6c4", fg = "#3a2a1a", flag, hit = 0 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140;
  const h = size * 1.7, top = y - 150 - h + drop;
  const sc = 1 + 0.08 * hit;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${top + h / 2}) scale(${sc}) translate(${-x} ${-(top + h / 2)})`}>
      <Limb a={[x, y + drop]} b={[x, top + h]} w={14} color="#6b4a2a" sw={3} />
      <Block x={x - w / 2} y={top} w={w} h={h} fill={bg} r={14} />
      {flag ? (
        <g>
          <FlagArt name={flag} x={x - w / 2 + 18} y={top + h * 0.2} w={h * 0.9} h={h * 0.6} />
          <rect x={x - w / 2 + 18} y={top + h * 0.2} width={h * 0.9} height={h * 0.6} fill="none" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      <Txt x={flag ? (x - w / 2 + 30 + h * 0.9 + x + w / 2 - 14) / 2 : x} y={top + h * 0.52} size={size} fill={fg}>{text}</Txt>
    </g>
  );
};

/** Small waves at a point, rocking with `t`. */
export const Waves: React.FC<{ x: number; y: number; t: number; n?: number; k?: number; gap?: number; color?: string }> = ({ x, y, t, n = 4, k = 1, gap = 70, color = "#e7f3f5" }) => {
  if (k <= 0) return null;
  return (
    <g opacity={0.85 * Math.min(1, k)}>
      {Array.from({ length: n }).map((_, i) => {
        const dx = (i % 3) * gap - gap + Math.sin(t / 20 + i) * 12, dy = Math.floor(i / 3) * 60 + ((i * 37) % 26);
        return <path key={i} d={`M${x + dx - 36},${y + dy} q18,-16 36,0 q18,16 36,0`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** A question mark sign, popping on `k`. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow x={0} y={0} r={size * 0.8} color="#ffe08a" o={0.5} />
      <Ball x={0} y={0} r={size * 0.45} fill="#f2b134" />
      <text x={0} y={size * 0.17} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.55} textAnchor="middle" fill={INK}>?</text>
    </g>
  );
};

/** A small ship seen from the side, facing right, bobbing with `t`. */
export const Ship: React.FC<{ x: number; y: number; s: number; t: number; k?: number; flag?: string }> = ({ x, y, s, t, k = 1, flag }) => {
  if (k <= 0) return null;
  const b = Math.sin(t / 9) * s * 0.05, r = Math.sin(t / 13) * 3;
  return (
    <g transform={`translate(${x} ${y + b}) rotate(${r}) scale(${Math.min(1, k)})`}>
      <path d={`M${-s},${-s * 0.1} L${s},${-s * 0.1} L${s * 0.75},${s * 0.3} L${-s * 0.8},${s * 0.3} Z`} fill="#3d4a66" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <Block x={-s * 0.45} y={-s * 0.5} w={s * 0.8} h={s * 0.4} fill="#f1ead8" r={4} sw={3} />
      <Block x={-s * 0.15} y={-s * 0.8} w={s * 0.25} h={s * 0.32} fill="#c8402e" r={3} sw={3} />
      {flag ? <FlagArt name={flag} x={s * 0.45} y={-s * 0.95} w={s * 0.45} h={s * 0.3} /> : null}
      {flag ? <Limb a={[s * 0.45, -s * 0.1]} b={[s * 0.45, -s * 0.95]} w={4} color="#4a3a2a" sw={1} /> : null}
    </g>
  );
};

/** Two crossed sabres at (x, y), size `s`. */
export const Sabres: React.FC<{ x: number; y: number; s: number; k?: number; glow?: number }> = ({ x, y, s, k = 1, glow = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      {glow > 0 ? <Glow x={0} y={0} r={s * 1.2} color="#ffe08a" o={0.6 * glow} /> : null}
      {[-1, 1].map((d) => (
        <g key={d} transform={`rotate(${d * 40})`}>
          <path d={`M${-s * 0.06},${-s} Q${s * 0.12},${-s * 0.2} ${s * 0.06},${s * 0.55} L${-s * 0.06},${s * 0.55} Z`} fill="#dfe6ee" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <Block x={-s * 0.22} y={s * 0.52} w={s * 0.44} h={s * 0.1} fill="#c9a03a" r={4} sw={3} />
          <Block x={-s * 0.06} y={s * 0.6} w={s * 0.12} h={s * 0.3} fill="#5a3a2a" r={4} sw={3} />
        </g>
      ))}
    </g>
  );
};

/** A padlock at (x, y), size `s`. */
export const Padlock: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.12, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      <path d={`M${-s * 0.32},${-s * 0.1} V${-s * 0.45} A${s * 0.32},${s * 0.32} 0 0 1 ${s * 0.32},${-s * 0.45} V${-s * 0.1}`} fill="none" stroke={INK} strokeWidth={s * 0.2} />
      <path d={`M${-s * 0.32},${-s * 0.1} V${-s * 0.45} A${s * 0.32},${s * 0.32} 0 0 1 ${s * 0.32},${-s * 0.45} V${-s * 0.1}`} fill="none" stroke="#9aa3ad" strokeWidth={s * 0.12} />
      <Block x={-s * 0.5} y={-s * 0.15} w={s} h={s * 0.75} fill="#e0b13a" r={s * 0.1} />
      <Ball x={0} y={s * 0.15} r={s * 0.1} fill={INK} shadow={false} sw={0} />
      <Limb a={[0, s * 0.18]} b={[0, s * 0.38]} w={s * 0.08} color={INK} sw={0} />
    </g>
  );
};

/** Parse a figure string from params ("4,270") into a number (for sizing only; never shown). */
export const num = (s?: string) => {
  const v = parseFloat((s ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(v) ? v : 0;
};

export default Map;
