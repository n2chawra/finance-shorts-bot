// Shared pieces for "Delete the Alps and Italy is open to the north" (device: erase and redraw). The channel's vintage
// map of Europe, the arc of the Alps drawn as a band of snowy peaks that can be pressed flat, the Rhine, Rhone and Po
// from their sources, signs, a measuring tape, villages, a giant press, Hannibal and his elephants.
import React from "react";
import { Ball, Block, Glow, INK, Limb, Txt } from "../../flat/kit";
import { WorldMap, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

/** The arc of the Alps, west to east (a simplified centreline): Monaco, the French Alps, Mont Blanc, the Swiss and
 * Austrian Alps, out to the plain before Vienna; the Julian Alps branch into Slovenia. */
export const ARC: LL[] = [[7.42, 43.8], [7.0, 44.4], [6.8, 45.1], [6.86, 45.83], [7.6, 46.0], [8.4, 46.45], [9.4, 46.5], [10.4, 46.75], [11.4, 47.0],
  [12.4, 47.1], [13.4, 47.15], [14.4, 47.35], [15.4, 47.6], [16.0, 47.8]];
export const JULIAN: LL[] = [[12.8, 46.6], [13.5, 46.4], [14.2, 46.3]];
export const MONACO: LL = [7.42, 43.74];
export const SLOVENIA: LL = [14.5, 46.15];
export const MONT_BLANC: LL = [6.86, 45.83];
export const RHINE: LL[] = [[8.7, 46.62], [9.5, 47.0], [9.55, 47.5], [8.6, 47.65], [7.6, 47.56], [7.8, 48.6], [8.4, 49.4], [7.6, 50.35], [6.96, 50.94], [6.6, 51.8], [4.1, 51.95]];
export const RHONE: LL[] = [[8.38, 46.58], [7.5, 46.25], [6.9, 46.4], [6.15, 46.2], [5.8, 45.9], [4.83, 45.75], [4.85, 44.9], [4.8, 43.95], [4.6, 43.35]];
export const PO: LL[] = [[7.09, 44.67], [7.69, 45.07], [8.6, 45.1], [9.7, 45.05], [10.7, 45.0], [11.6, 44.9], [12.5, 44.95]];
export const EU: Frame = { center: [10.8, 46.2], scale: 4300 };

const EUROPE = ["Italy", "France", "Switzerland", "Austria", "Germany", "Slovenia", "Croatia", "Hungary", "Czechia", "Slovakia", "Liechtenstein", "Monaco",
  "San Marino", "Vatican", "Belgium", "Luxembourg", "Netherlands", "Bosnia and Herz.", "Serbia", "Montenegro", "Albania", "Poland", "Spain", "Andorra",
  "Denmark", "United Kingdom", "Tunisia", "Algeria", "Greece", "Macedonia", "Kosovo"];

export const mix = (a: Frame, b: Frame, k: number): Frame => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} detail="50m" only={EUROPE} colors={colors}>
    {children}
  </WorldMap>
);

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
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
      {glow > 0 ? <path d={d} fill="none" stroke="#fff6c8" strokeWidth={width * 3.5} opacity={0.4 * glow} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 7} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={dash ? undefined : 1} strokeDasharray={dash ?? `${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** A snowy peak standing at (x, y), squashed by `flat` (0 standing .. 1 pressed into the ground). */
export const Peak: React.FC<{ x: number; y: number; s: number; flat?: number; k?: number }> = ({ x, y, s, flat = 0, k = 1 }) => {
  const q = Math.max(0, Math.min(1, k)) * (1 - Math.min(1, flat));
  if (q <= 0.02) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.3 * Math.min(1, flat)} ${q}) translate(${-x} ${-y})`}>
      <path d={`M${x - s},${y} L${x},${y - s * 1.2} L${x + s},${y} Z`} fill="#8d7a68" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - s * 0.38},${y - s * 0.75} L${x},${y - s * 1.2} L${x + s * 0.38},${y - s * 0.75} L${x + s * 0.15},${y - s * 0.65} L${x},${y - s * 0.8} L${x - s * 0.15},${y - s * 0.65} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** The Alps: a pale band along the arc with snowy peaks standing on it, drawn on with `k`, pressed flat with `flat`
 * (peak by peak from west to east as `flat` goes 0 → 1), the band fading to plain land; `glow` lights the band. */
export const Alps: React.FC<{ k?: number; flat?: number; glow?: number; peak?: number }> = ({ k = 1, flat = 0, glow = 0, peak = 0.42 }) => {
  const at = useAt();
  const { proj } = useMap();
  const px = (proj.scale() * Math.PI) / 180;
  const xy = ARC.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const ju = JULIAN.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2 || k <= 0) return null;
  const band = Math.max(20, px * 1.3);
  const pts: [number, number, number][] = [];
  for (let i = 0; i < xy.length - 1; i++) {
    const a = xy[i]!, b = xy[i + 1]!;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (px * 0.55)));
    for (let j = 0; j < n; j++) {
      const u = j / n, side = (pts.length % 2 ? 1 : -1) * px * 0.22;
      const nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1;
      pts.push([a[0] + (b[0] - a[0]) * u + (nx / l) * side, a[1] + (b[1] - a[1]) * u + (ny / l) * side, pts.length]);
    }
  }
  const total = pts.length;
  const fade = 1 - Math.min(1, flat);
  return (
    <g>
      {glow > 0 ? <path d={pathOf(xy)} fill="none" stroke="#fff2b0" strokeWidth={band * 1.6} opacity={0.35 * glow} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={pathOf(xy)} fill="none" stroke="#f3efe6" strokeWidth={band} opacity={0.75 * fade} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" strokeLinejoin="round" />
      {ju.length > 1 ? <path d={pathOf(ju)} fill="none" stroke="#f3efe6" strokeWidth={band * 0.7} opacity={0.75 * fade * Math.min(1, k)} strokeLinecap="round" /> : null}
      {pts.map(([x, y, i]) => {
        const shown = Math.min(1, Math.max(0, k * total - i));
        const pressed = Math.min(1, Math.max(0, flat * (total + 4) - i));
        return <Peak key={i} x={x} y={y + px * 0.25} s={px * peak} flat={pressed} k={shown} />;
      })}
    </g>
  );
};

/** A sign on a post; `k` drops it in; an optional flag on its left, the words centred in the room beside it. */
export const Signpost: React.FC<{ x: number; y: number; w: number; text: string; k?: number; size?: number; bg?: string; fg?: string; flag?: string }> = ({ x, y, w, text, k = 1, size = 56, bg = "#f4e6c4", fg = "#3a2a1a", flag }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140;
  const h = size * 1.7, top = y - 150 - h + drop;
  return (
    <g opacity={Math.min(1, k * 2)}>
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
export const Waves: React.FC<{ x: number; y: number; t: number; n?: number; k?: number; gap?: number }> = ({ x, y, t, n = 4, k = 1, gap = 70 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={0.85 * Math.min(1, k)}>
      {Array.from({ length: n }).map((_, i) => {
        const dx = (i % 3) * gap - gap + Math.sin(t / 20 + i) * 12, dy = Math.floor(i / 3) * 60 + ((i * 37) % 26);
        return <path key={i} d={`M${x + dx - 36},${y + dy} q18,-16 36,0 q18,16 36,0`} fill="none" stroke="#e7f3f5" strokeWidth={6} strokeLinecap="round" />;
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

/** A small house with a lit window; `k` pops it up, `lit` turns the window on. */
export const House: React.FC<{ x: number; y: number; s: number; k: number; lit?: number }> = ({ x, y, s, k, lit = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q}) translate(${-x} ${-y})`}>
      <Block x={x - s * 0.4} y={y - s * 0.55} w={s * 0.8} h={s * 0.55} fill="#efe4cf" r={3} sw={3} />
      <path d={`M${x - s * 0.5},${y - s * 0.5} L${x},${y - s * 0.95} L${x + s * 0.5},${y - s * 0.5} Z`} fill="#b5452f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <rect x={x - s * 0.12} y={y - s * 0.4} width={s * 0.24} height={s * 0.2} fill={lit > 0.5 ? "#ffd86b" : "#4a4a5a"} stroke={INK} strokeWidth={2} />
      {lit > 0.5 ? <Glow x={x} y={y - s * 0.3} r={s * 0.5} color="#ffd86b" o={0.5} /> : null}
    </g>
  );
};

/** An elephant walking (side view, facing right). */
export const Elephant: React.FC<{ x: number; y: number; s: number; step: number }> = ({ x, y, s, step }) => {
  const sw = Math.sin(step) * s * 0.08;
  return (
    <g>
      {[-0.3, 0.25].map((dx, i) => <Limb key={i} a={[x + dx * s, y - s * 0.3]} b={[x + dx * s + (i ? sw : -sw), y]} w={s * 0.16} color="#8e8a99" sw={3} />)}
      <ellipse cx={x} cy={y - s * 0.45} rx={s * 0.5} ry={s * 0.3} fill="#9d99a8" stroke={INK} strokeWidth={4} />
      <Ball x={x + s * 0.5} y={y - s * 0.55} r={s * 0.2} fill="#9d99a8" sw={4} shadow={false} />
      <path d={`M${x + s * 0.66},${y - s * 0.5} q${s * 0.12},${s * 0.2} ${s * 0.02},${s * 0.42}`} fill="none" stroke={INK} strokeWidth={s * 0.1} strokeLinecap="round" />
      <path d={`M${x + s * 0.66},${y - s * 0.5} q${s * 0.12},${s * 0.2} ${s * 0.02},${s * 0.42}`} fill="none" stroke="#9d99a8" strokeWidth={s * 0.06} strokeLinecap="round" />
      <ellipse cx={x + s * 0.4} cy={y - s * 0.55} rx={s * 0.1} ry={s * 0.16} fill="#8e8a99" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A small rider in a crested helmet (Hannibal, drawn; no real likeness exists), walking. */
export const Rider: React.FC<{ x: number; y: number; s: number; step: number }> = ({ x, y, s, step }) => {
  const sw = Math.sin(step) * s * 0.14;
  return (
    <g>
      <Limb a={[x, y - s * 0.45]} b={[x - sw, y]} w={s * 0.12} color="#5a3a2a" sw={2} />
      <Limb a={[x, y - s * 0.45]} b={[x + sw, y]} w={s * 0.12} color="#5a3a2a" sw={2} />
      <Block x={x - s * 0.18} y={y - s * 0.95} w={s * 0.36} h={s * 0.55} fill="#8a1a2a" r={s * 0.1} sw={3} />
      <Ball x={x} y={y - s * 1.15} r={s * 0.18} fill="#c9935f" sw={3} />
      <path d={`M${x - s * 0.2},${y - s * 1.2} Q${x},${y - s * 1.45} ${x + s * 0.2},${y - s * 1.2} Z`} fill="#c9a03a" stroke={INK} strokeWidth={3} />
      <path d={`M${x - s * 0.05},${y - s * 1.38} q${s * 0.25},${-s * 0.2} ${s * 0.35},${s * 0.05}`} fill="none" stroke="#c8102e" strokeWidth={s * 0.08} strokeLinecap="round" />
      <Limb a={[x + s * 0.15, y - s * 0.8]} b={[x + s * 0.35, y - s * 1.3]} w={s * 0.05} color="#6b4a2a" sw={2} />
    </g>
  );
};

/** A small car facing along `angle`. */
export const Car: React.FC<{ x: number; y: number; s: number; angle?: number }> = ({ x, y, s, angle = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${angle})`}>
    <Block x={-s * 0.6} y={-s * 0.3} w={s * 1.2} h={s * 0.38} fill="#c8102e" r={s * 0.12} sw={3} />
    <Block x={-s * 0.3} y={-s * 0.55} w={s * 0.6} h={s * 0.28} fill="#f4f1ea" r={s * 0.08} sw={3} />
    <Ball x={-s * 0.35} y={s * 0.1} r={s * 0.15} fill="#2b2b3a" sw={2} shadow={false} />
    <Ball x={s * 0.35} y={s * 0.1} r={s * 0.15} fill="#2b2b3a" sw={2} shadow={false} />
  </g>
);

export default Map;
