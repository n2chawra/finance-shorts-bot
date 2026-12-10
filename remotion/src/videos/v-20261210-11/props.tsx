// Shared pieces for v-20261210-11 ("Why is the US–Canada border a ruler-straight line?", device: timeline). A flat
// Mercator map of North America (parallels are straight across it, so the 49th parallel is a true straight line),
// the US and Canada in their flags, the border drawn as a glowing line, a wooden ruler, quill, peaks and signs.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Glow, INK, STROKE } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { Alive } from "../../flat/life";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const US_NAME = "United States of America";
export const CA_RED = "#d80621";
export const US_BLUE = "#3c3b6e";
export const GOLD = "#ffd84a";

const NA = ["United States of America", "Canada", "Mexico", "Greenland", "Cuba", "Bahamas", "Guatemala", "Belize", "Honduras",
  "El Salvador", "Nicaragua", "Russia"];

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

/** Frames used across the beats. */
export const HOOK: Frame = { center: [-106, 49.5], scale: 1500 };
export const CONT: Frame = { center: [-104, 48.5], scale: 1150 };
export const PRAIRIE: Frame = { center: [-102, 49.2], scale: 1700 };
export const PRAIRIE_CLOSE: Frame = { center: [-101, 49.1], scale: 2500 };

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.35 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The flat map of North America framed at `f`; the US and Canada in their colours (flags by `flags`). */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; land?: string; sea?: string; marks?: number; children?: React.ReactNode }> = ({
  f, colors = {}, land, sea = SEA, marks = 0.35, children,
}) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.3} sea={sea} land={land}
    only={NA} detail={f.scale > 1400 ? "50m" : "110m"} colors={colors}>
    {marks > 0 ? <SeaMarks o={marks} /> : null}
    {children}
  </WorldMap>
);

/** The two countries in their flags; `trace` per country (0 → 1), `k` how strong. */
export const pair = (o: { us?: Partial<Fill>; ca?: Partial<Fill> } = {}, flags = false): Record<string, Fill> => ({
  [US_NAME]: { fill: US_BLUE, k: 1, ...(flags ? { flag: US_NAME } : {}), ...o.us },
  Canada: { fill: CA_RED, k: 1, ...(flags ? { flag: "Canada" } : {}), ...o.ca },
});

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

const pathOf = (xy: [number, number][]) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** Points along a parallel from lon a to lon b (step 0.5°). */
export const along = (lat: number, a: number, b: number): LL[] => {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / 0.5));
  return Array.from({ length: n + 1 }, (_, i) => [a + ((b - a) * i) / n, lat] as LL);
};

/** A line on the map through `via`, drawn up to `k`, with a glowing head while it draws. */
export const Line: React.FC<{ via: LL[]; k?: number; color?: string; width?: number; glow?: number; head?: boolean; dash?: string; o?: number }> = ({
  via, k = 1, color = GOLD, width = 12, glow = 0, head = false, dash, o = 1,
}) => {
  const at = useAt();
  if (k <= 0 || o <= 0) return null;
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2) return null;
  const d = pathOf(xy), kk = Math.min(1, k);
  // the head: the point kk of the way along
  let len = 0;
  const seg = xy.slice(1).map((p, i) => { const l = Math.hypot(p[0] - xy[i]![0], p[1] - xy[i]![1]); len += l; return l; });
  let rest = kk * len, hx = xy[0]![0], hy = xy[0]![1];
  for (let i = 0; i < seg.length; i++) {
    const l = seg[i]!;
    if (rest <= l) { const q = l > 0 ? rest / l : 0; hx = xy[i]![0] + (xy[i + 1]![0] - xy[i]![0]) * q; hy = xy[i]![1] + (xy[i + 1]![1] - xy[i]![1]) * q; break; }
    rest -= l; hx = xy[i + 1]![0]; hy = xy[i + 1]![1];
  }
  return (
    <g opacity={o}>
      {glow > 0 ? <path d={d} fill="none" stroke="#fff6c8" strokeWidth={width * 3.2} opacity={0.45 * glow} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 7} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={dash ? undefined : 1} strokeDasharray={dash ?? `${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      {head && kk < 1 ? <g><Glow x={hx} y={hy} r={width * 3.4} color="#fff2b0" o={0.9} /><circle cx={hx} cy={hy} r={width * 0.9} fill="#ffffff" stroke={INK} strokeWidth={3} /></g> : null}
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
export const usePath = (ring: LL[]): string | undefined => {
  const at = useAt();
  const xy = ring.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  return xy.length >= 3 ? pathOf(xy) + " Z" : undefined;
};

/** The 1818 line: Lake of the Woods west along 49°N to the Rockies; the 1846 line on to the strait. */
export const LAKE: LL = [-95.15, 49.0];
export const ROCKIES_LON = -114.1;
export const STRAIT_LON = -123.03;
export const LINE_1818 = along(49, LAKE[0], ROCKIES_LON);
export const LINE_1846 = along(49, ROCKIES_LON, STRAIT_LON);
export const LINE_49 = along(49, LAKE[0], STRAIT_LON);
/** Through the strait, round Vancouver Island, to the Pacific (simplified). */
export const STRAIT: LL[] = [[-123.03, 49.0], [-123.3, 48.83], [-123.25, 48.68], [-123.2, 48.45], [-123.6, 48.28], [-124.2, 48.38], [-124.75, 48.5]];
/** The rest of the border, simplified: Atlantic to Lake of the Woods, and Alaska's. */
export const EAST: LL[] = [[-67.0, 44.9], [-67.8, 45.7], [-67.8, 47.1], [-69.2, 47.45], [-70.0, 46.7], [-70.3, 45.9], [-71.5, 45.0], [-74.7, 45.0],
  [-76.3, 44.2], [-79.1, 43.5], [-79.05, 43.1], [-79.0, 42.6], [-81.0, 42.2], [-83.1, 42.0], [-82.5, 43.0], [-82.2, 45.0], [-83.6, 46.1],
  [-84.4, 46.5], [-85.5, 47.0], [-88.0, 48.0], [-89.6, 48.0], [-91.0, 48.2], [-93.0, 48.6], [-94.6, 48.7], [-95.15, 49.38], [-95.15, 49.0]];
export const ALASKA: LL[] = [[-141.0, 69.65], [-141.0, 60.3], [-139.0, 60.0], [-137.5, 59.2], [-135.5, 59.8], [-133.4, 58.4], [-131.8, 56.6], [-130.0, 55.9], [-130.6, 54.7]];
/** The Rockies, north-west to south-east (simplified). */
export const ROCKIES: LL[] = [[-120.0, 54.6], [-118.5, 53.3], [-116.8, 51.6], [-115.3, 50.3], [-114.1, 49.0], [-113.4, 47.8], [-112.6, 46.2], [-111.5, 44.6], [-110.6, 43.0]];
/** The Oregon Country (simplified: the coast to the continental divide, 42°N to 54°40'N). */
export const OREGON: LL[] = [[-124.3, 42.0], [-110.6, 42.0], [-111.5, 44.6], [-112.6, 46.2], [-113.4, 47.8], [-114.1, 49.0], [-115.3, 50.3], [-116.8, 51.6],
  [-118.5, 53.3], [-120.0, 54.67], [-130.6, 54.67], [-128.5, 52.0], [-125.5, 49.6], [-124.7, 48.3], [-124.0, 46.2]];
/** The Rio Grande's border, El Paso to the Gulf (simplified). */
export const RIO: LL[] = [[-106.5, 31.8], [-105.0, 30.7], [-104.4, 29.6], [-103.2, 29.0], [-102.4, 29.8], [-101.4, 29.8], [-100.3, 28.3], [-99.5, 27.5], [-99.1, 26.5], [-98.2, 26.1], [-97.15, 25.95]];

/** A wooden ruler (ticks, no numbers) lying from x0 to x1 just above y; `k` lowers it into place. */
export const Ruler: React.FC<{ x0: number; x1: number; y: number; k?: number; h?: number; hit?: number; seed?: string }> = ({ x0, x1, y, k = 1, h = 64, hit, seed = "ruler" }) => {
  if (k <= 0) return null;
  const lift = (1 - Math.min(1, k)) * -260;
  const w = x1 - x0;
  const ticks = Math.max(4, Math.round(w / 26));
  return (
    <Alive x={(x0 + x1) / 2} y={y} k={1} hit={hit} seed={seed} shadow={0}>
      <g transform={`translate(0 ${lift})`} opacity={Math.min(1, k * 2)}>
        <rect x={x0 + 8} y={y - h - 10 + 12} width={w} height={h} rx={8} fill={INK} opacity={0.25} />
        <rect x={x0} y={y - h - 10} width={w} height={h} rx={8} fill="#e8c27a" stroke={INK} strokeWidth={STROKE} />
        <rect x={x0} y={y - h - 10} width={w} height={h * 0.25} rx={8} fill="#f6dca0" opacity={0.8} />
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const tx = x0 + 10 + ((w - 20) * i) / ticks;
          return <line key={i} x1={tx} y1={y - 10} x2={tx} y2={y - 10 - (i % 5 === 0 ? h * 0.5 : h * 0.28)} stroke={INK} strokeWidth={i % 5 === 0 ? 4 : 2.5} />;
        })}
      </g>
    </Alive>
  );
};

/** A snowy peak standing at (x, y), size `s`, risen by `k`. */
export const Peak: React.FC<{ x: number; y: number; s: number; k?: number; snow?: number }> = ({ x, y, s, k = 1, snow = 1 }) => {
  const q = Math.max(0, Math.min(1.08, k));
  if (q <= 0.02) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${q}) translate(${-x} ${-y})`}>
      <path d={`M${x - s},${y} L${x},${y - s * 1.25} L${x + s},${y} Z`} fill="#8d7a68" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x},${y - s * 1.25} L${x + s},${y} L${x + s * 0.2},${y} Z`} fill="#6e5e50" opacity={0.6} />
      {snow > 0 ? <path d={`M${x - s * 0.38},${y - s * 0.78} L${x},${y - s * 1.25} L${x + s * 0.38},${y - s * 0.78} L${x + s * 0.15},${y - s * 0.68} L${x},${y - s * 0.83} L${x - s * 0.15},${y - s * 0.68} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" opacity={Math.min(1, snow)} /> : null}
    </g>
  );
};

/** Peaks along a ridge (screen points), risen in order as `k` goes 0 → 1. */
export const Ridge: React.FC<{ via: LL[]; k?: number; s?: number; snow?: number }> = ({ via, k = 1, s = 34, snow = 1 }) => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2 || k <= 0) return null;
  const pts: [number, number][] = [];
  for (let i = 0; i < xy.length - 1; i++) {
    const a = xy[i]!, b = xy[i + 1]!;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (s * 1.25)));
    for (let j = 0; j < n; j++) pts.push([a[0] + (b[0] - a[0]) * (j / n), a[1] + (b[1] - a[1]) * (j / n)]);
  }
  const total = pts.length;
  return <g>{pts.map(([x, y], i) => <Peak key={i} x={x + ((i % 2) * 2 - 1) * s * 0.35} y={y + s * 0.4} s={s * (0.85 + 0.3 * ((i * 7) % 5) / 5)} k={Math.min(1, Math.max(0, k * (total + 2) - i))} snow={snow} />)}</g>;
};

/** A river squiggle from (x0, y0) to (x1, y1), drawn by `k`. */
export const River: React.FC<{ x0: number; y0: number; x1: number; y1: number; k?: number; w?: number }> = ({ x0, y0, x1, y1, k = 1, w = 16 }) => {
  if (k <= 0) return null;
  const n = 8, pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const q = i / n, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
    const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1;
    const off = Math.sin(q * Math.PI * 3.2) * 46;
    pts.push(`${i ? "L" : "M"}${(x + (nx / nl) * off).toFixed(1)},${(y + (ny / nl) * off).toFixed(1)}`);
  }
  const d = pts.join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 8} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#4fa3d1" strokeWidth={w} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** A big red X over (x, y). */
export const Cross: React.FC<{ x: number; y: number; r?: number; k?: number }> = ({ x, y, r = 70, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g opacity={Math.min(1, k * 2)}>
      {[[-1, -1, 1, 1], [1, -1, -1, 1]].map(([a, b, c, d], i) => (
        <g key={i}>
          <line x1={x + a! * r} y1={y + b! * r} x2={x + a! * r + (c! - a!) * r * q} y2={y + b! * r + (d! - b!) * r * q} stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <line x1={x + a! * r} y1={y + b! * r} x2={x + a! * r + (c! - a!) * r * q} y2={y + b! * r + (d! - b!) * r * q} stroke="#e8453c" strokeWidth={18} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** A flag on a pole planted at (x, y) (pole foot); `k` plants it. */
export const Planted: React.FC<{ x: number; y: number; k?: number; size?: number; children: (x: number, y: number, w: number, h: number) => React.ReactNode; t: number }> = ({ x, y, k = 1, size = 1, children, t }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -160;
  const pole = 190 * size, fw = 120 * size, fh = 80 * size;
  const wav = Math.sin(t / 6) * 3;
  return (
    <g transform={`translate(0 ${drop})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={x} cy={y + 4} rx={22 * size} ry={7 * size} fill={INK} opacity={0.3} />
      <line x1={x} y1={y} x2={x} y2={y - pole} stroke={INK} strokeWidth={10 * size} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - pole} stroke="#8a5a2b" strokeWidth={5 * size} strokeLinecap="round" />
      <g transform={`translate(${x + 3} ${y - pole + wav}) skewY(${wav})`}>
        <rect x={-2} y={-2} width={fw + 4} height={fh + 4} fill={INK} />
        {children(0, 0, fw, fh)}
      </g>
    </g>
  );
};

const props = { Map, On, Line, Area, Ruler, Peak, Ridge, River, Cross, Planted, mix };
export default props;
