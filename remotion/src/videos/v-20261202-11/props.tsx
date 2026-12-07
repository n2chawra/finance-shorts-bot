// Shared pieces for "Half a million people live in Iquitos, and you can't drive there" (device: route and race).
// The channel's vintage map of Peru with its Amazon jungle shaded green; simplified courses of the Amazon, Nanay and
// Itaya round Iquitos; Peru's highways from the coast over the Andes to their river-port ends; the city, a car at a red
// barrier, river boats, a plane, a bus, the Nanay bridge and the planned road north.
import React from "react";
import { Ball, Block, Glow, INK, Limb, Txt, rng } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const IQUITOS: LL = [-73.27, -3.75];
export const LIMA: LL = [-77.04, -12.05];
export const NAUTA: LL = [-73.55, -4.5];
export const PUCALLPA: LL = [-74.55, -8.38];
export const YURIMAGUAS: LL = [-76.09, -5.9];
export const ESTRECHO: LL = [-72.45, -2.45];
export const BRIDGE: [LL, LL] = [[-73.52, -3.79], [-73.48, -3.55]];

export const AMAZON: LL[] = [[-74.55, -8.38], [-74.4, -7.6], [-74.0, -6.9], [-73.85, -6.2], [-73.95, -5.5], [-73.75, -4.95], [-73.5, -4.5], [-73.4, -4.25],
  [-73.33, -4.0], [-73.22, -3.82], [-73.19, -3.72], [-73.12, -3.6], [-72.95, -3.5], [-72.5, -3.45], [-71.8, -3.7], [-71.0, -4.1], [-70.3, -4.2], [-69.95, -4.22], [-69.0, -3.8], [-67.5, -3.3]];
export const MARANON: LL[] = [[-76.11, -5.89], [-75.7, -5.0], [-75.1, -4.75], [-74.5, -4.6], [-74.0, -4.55], [-73.5, -4.5]];
export const NANAY: LL[] = [[-74.6, -3.35], [-74.2, -3.5], [-73.9, -3.55], [-73.6, -3.62], [-73.42, -3.68], [-73.3, -3.7], [-73.2, -3.69], [-73.16, -3.67]];
export const ITAYA: LL[] = [[-73.62, -4.28], [-73.45, -4.05], [-73.33, -3.88], [-73.25, -3.81], [-73.21, -3.79]];
export const CITY_ROAD: LL[] = [[-73.28, -3.77], [-73.33, -3.92], [-73.4, -4.12], [-73.47, -4.3], [-73.55, -4.5]];
export const NORTH_ROAD: LL[] = [[-73.48, -3.55], [-73.35, -3.4], [-73.0, -3.0], [-72.7, -2.7], [-72.45, -2.45]];
export const LIMA_ROAD: LL[] = [LIMA, [-76.6, -11.7], [-75.92, -11.53], [-76.0, -10.7], [-76.24, -9.93], [-75.99, -9.3], [-75.4, -8.9], PUCALLPA];
export const NORTH_HWY: LL[] = [[-79.84, -6.77], [-78.8, -6.2], [-77.87, -6.23], [-77.1, -6.0], [-76.36, -6.49], YURIMAGUAS];
export const COAST: LL[] = [[-80.6, -5.2], [-79.84, -6.77], [-78.5, -8.1], LIMA, [-76.2, -13.4], [-72.0, -16.4], [-70.3, -18.0]];
export const PEAKS: LL[] = [[-77.9, -8.6], [-77.2, -9.6], [-76.5, -10.9], [-75.8, -12.3], [-78.4, -7.2], [-74.8, -13.4]];
export const JUNGLE: LL[] = [[-78.4, -2.6], [-75.4, -0.2], [-73.0, -1.4], [-70.0, -2.2], [-69.9, -4.3], [-72.4, -5.1], [-72.9, -7.2], [-73.6, -9.4], [-71.2, -10.0],
  [-69.4, -11.0], [-69.4, -13.2], [-71.6, -13.4], [-74.4, -11.6], [-75.4, -9.6], [-76.3, -7.6], [-77.3, -5.6], [-78.4, -4.6]];
export const FOREST_A: LL = [-73.12, -3.25];
export const FOREST_B: LL = [-72.78, -2.78];

const ONLY = ["Peru", "Colombia", "Brazil", "Ecuador", "Bolivia", "Chile", "Venezuela", "Argentina", "Paraguay", "Uruguay", "Guyana", "Suriname", "Panama", "Costa Rica"];

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q], scale: a.scale * Math.pow(b.scale / a.scale, q) };
};
/** a frame that puts `ll` `up` pixels above the middle of the frame */
export const on = (ll: LL, scale: number, up = 220): Frame => ({ center: [ll[0], ll[1] - up / ((scale * Math.PI) / 180)], scale });

export const PERU: Frame = on([-75.2, -7.6], 4700, 160);
export const REGION: Frame = on([-73.4, -4.05], 15000, 200);
export const CLOSE: Frame = on([-73.26, -3.74], 42000, 220);

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; sepia?: number; jungle?: number; children?: React.ReactNode }> = ({ f, colors = {}, sepia = 0, jungle = 1, children }) => (
  <g style={sepia > 0 ? { filter: `sepia(${sepia})` } : undefined}>
    <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.3} detail="50m" only={ONLY} colors={colors}>
      <Area pts={JUNGLE} fill="#6fa95a" o={0.42 * jungle} />
      {children}
    </WorldMap>
  </g>
);

const toD = (xy: [number, number][], close = false) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + (close ? " Z" : "");
export const useXY = (pts: LL[]) => {
  const at = useAt();
  return pts.map((p) => at(p)).filter((p): p is [number, number] => !!p);
};
/** the point at fraction k along a path of screen points, with its heading in degrees */
export const along = (xy: [number, number][], k: number): [number, number, number] => {
  const seg = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i]![0], p[1] - xy[i]![1]));
  let d = Math.max(0, Math.min(1, k)) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const a = xy[i]!, b = xy[i + 1]!, u = seg[i]! ? Math.min(1, d / seg[i]!) : 0;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI];
    }
    d -= seg[i]!;
  }
  return [xy[0]?.[0] ?? 0, xy[0]?.[1] ?? 0, 0];
};

/** a shaded area on the map */
export const Area: React.FC<{ pts: LL[]; fill: string; o?: number; stroke?: string }> = ({ pts, fill, o = 1, stroke }) => {
  const xy = useXY(pts);
  if (xy.length < 3 || o <= 0) return null;
  return <path d={toD(xy, true)} fill={fill} opacity={o} stroke={stroke ?? "none"} strokeWidth={stroke ? 5 : 0} strokeDasharray={stroke ? "16 10" : undefined} strokeLinejoin="round" />;
};

/** a river drawn along its course up to `k`, water shimmering down it */
export const River: React.FC<{ pts: LL[]; k?: number; t: number; width: number; glow?: number }> = ({ pts, k = 1, t, width, glow = 0 }) => {
  const xy = useXY(pts);
  if (xy.length < 2 || k <= 0) return null;
  const d = toD(xy), kk = Math.min(1, k);
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke="#bff0ff" strokeWidth={width * 3.2} opacity={0.4 * glow} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 6} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#3d9fd4" strokeWidth={width} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#d6f4ff" strokeWidth={Math.max(2, width * 0.3)} pathLength={1} strokeDasharray="0.012 0.05" strokeDashoffset={-t / 500} opacity={0.8 * kk} strokeLinecap="round" />
    </g>
  );
};

/** a road (ink casing, a pale top) drawn up to `k` */
export const Road: React.FC<{ pts: LL[]; k?: number; width?: number; glow?: number; color?: string }> = ({ pts, k = 1, width = 12, glow = 0, color = "#f2e3b8" }) => {
  const xy = useXY(pts);
  if (xy.length < 2 || k <= 0) return null;
  const d = toD(xy), kk = Math.min(1, k);
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={width * 3} opacity={0.55 * glow} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 6} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={`${kk} 1`} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** a dashed planned road that draws on as `k` goes 0 → 1 */
export const PlanRoad: React.FC<{ pts: LL[]; k: number; width?: number; glow?: number; o?: number }> = ({ pts, k, width = 12, glow = 0, o = 1 }) => {
  const xy = useXY(pts);
  if (xy.length < 2 || k <= 0 || o <= 0) return null;
  const kk = Math.min(1, k);
  const end = along(xy, kk);
  const seg: [number, number][] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) { const q = along(xy, (kk * i) / n); seg.push([q[0], q[1]]); }
  const d = toD(seg);
  return (
    <g opacity={o}>
      {glow > 0 ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={width * 3.2} opacity={0.5 * glow} strokeLinecap="round" /> : null}
      <path d={d} fill="none" stroke="#fff6dc" strokeWidth={width + 6} strokeDasharray={`${width * 2} ${width * 1.3}`} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#c0392b" strokeWidth={width} strokeDasharray={`${width * 2} ${width * 1.3}`} strokeLinecap="round" />
      {kk < 1 ? <Ball x={end[0]} y={end[1]} r={width * 0.9} fill="#c0392b" sw={3} shadow={false} /> : null}
    </g>
  );
};

/** jungle trees scattered round a [lon, lat] box, each popping up as `k` passes its turn; sway with t */
export const Trees: React.FC<{ box: [LL, LL]; n: number; s: number; t: number; k?: number; seed?: string; avoid?: (x: number, y: number) => boolean }> = ({ box, n, s, t, k = 1, seed = "trees", avoid }) => {
  const at = useAt();
  if (k <= 0) return null;
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ll: LL = [box[0][0] + (box[1][0] - box[0][0]) * r(), box[0][1] + (box[1][1] - box[0][1]) * r()];
    const sz = s * (0.75 + 0.5 * r());
    const ph = r() * 6;
    const xy = at(ll);
    if (!xy || (avoid && avoid(xy[0], xy[1]))) continue;
    const q = Math.max(0, Math.min(1, k * n - i * 0.6));
    if (q <= 0) continue;
    const sw = Math.sin(t / 22 + ph) * 3;
    out.push(
      <g key={i} transform={`translate(${xy[0]} ${xy[1]}) scale(${q}) rotate(${sw})`}>
        <Limb a={[0, 0]} b={[0, -sz * 0.9]} w={sz * 0.18} color="#6b4a2a" sw={2} />
        <Ball x={-sz * 0.32} y={-sz * 0.95} r={sz * 0.42} fill="#3f8f3a" sw={3} shadow={false} />
        <Ball x={sz * 0.32} y={-sz * 0.95} r={sz * 0.4} fill="#2f7a31" sw={3} shadow={false} />
        <Ball x={0} y={-sz * 1.3} r={sz * 0.48} fill="#4fa547" sw={3} shadow={false} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** the city: a cluster of low houses and a few towers round a plaza, windows lighting with `lights`; `old` draws the
 * rubber-boom port (fewer, tiled houses, no towers) */
export const City: React.FC<{ x: number; y: number; s: number; lights: number; t: number; old?: boolean; k?: number }> = ({ x, y, s, lights, t, old, k = 1 }) => {
  if (k <= 0) return null;
  const r = rng(old ? "oldport" : "iquitos");
  const n = old ? 6 : 13;
  const blocks: { by: number; el: React.ReactNode }[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.4;
    const rad = s * (0.25 + 0.55 * r());
    const bx = x + Math.cos(a) * rad, by = y + Math.sin(a) * rad * 0.5;
    const h = s * (old ? 0.22 : 0.22 + (i % 4 === 0 ? 0.35 : 0.12) * (1 + r()));
    const w = s * (0.22 + 0.1 * r());
    const col = old ? ["#e9c98f", "#d9a56c", "#f0dcae"][i % 3]! : ["#f2efe6", "#e6d3b3", "#d8e6ef", "#f4d9a6", "#e8c3b0"][i % 5]!;
    blocks.push({ by, el: (
      <g key={i}>
        <Block x={bx - w / 2} y={by - h} w={w} h={h} fill={col} sw={3} />
        {old ? <path d={`M${bx - w / 2 - 4},${by - h} L${bx},${by - h - w * 0.45} L${bx + w / 2 + 4},${by - h} Z`} fill="#b5452f" stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : null}
        {[0, 1].map((row) => [0, 1].map((c) => {
          const on = lights > (i * 0.07 + row * 0.1 + c * 0.05) % 1 ? 1 : 0;
          const fl = 0.85 + 0.15 * Math.sin(t / 7 + i + c);
          return <rect key={`${row}${c}`} x={bx - w / 2 + w * (0.18 + c * 0.42)} y={by - h + h * (0.18 + row * 0.36)} width={w * 0.24} height={h * 0.18} fill={on ? "#ffd866" : "#6d7584"} opacity={on ? fl : 0.8} stroke={INK} strokeWidth={1.5} />;
        }))}
      </g>
    ) });
  }
  const sorted = blocks.sort((a, b) => a.by - b.by).map((b) => b.el);
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * Math.min(1, k)}) translate(${-x} ${-y})`}>
      {lights > 0 ? <Glow x={x} y={y - s * 0.2} r={s * 1.3} color="#ffd27a" o={0.45 * Math.min(1, lights)} ry={s * 0.8} /> : null}
      <ellipse cx={x} cy={y} rx={s * 0.95} ry={s * 0.45} fill={old ? "#c9a26a" : "#cbb99a"} stroke={INK} strokeWidth={3} opacity={0.9} />
      {sorted}
    </g>
  );
};

/** tiny people standing about, popping in one by one as `k` goes 0 → 1 */
export const Crowd: React.FC<{ x: number; y: number; w: number; s: number; n: number; k: number; t: number }> = ({ x, y, w, s, n, k, t }) => {
  if (k <= 0) return null;
  const r = rng("crowd");
  const cols = ["#e0352b", "#1fa39a", "#f2b134", "#3f86c9", "#8e44ad", "#f4efe0"];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const px = x - w / 2 + w * r(), py = y + s * 0.8 * (r() - 0.5);
        const q = Math.max(0, Math.min(1, k * n - i * 0.7));
        if (q <= 0) return null;
        const hop = Math.abs(Math.sin(t / 8 + i)) * s * 0.06;
        return (
          <g key={i} transform={`translate(${px} ${py - hop}) scale(${q})`}>
            <Block x={-s * 0.13} y={-s * 0.55} w={s * 0.26} h={s * 0.42} fill={cols[i % cols.length]!} r={s * 0.08} sw={2} shadow={false} />
            <Ball x={0} y={-s * 0.7} r={s * 0.14} fill="#c98652" sw={2} shadow={false} />
          </g>
        );
      })}
    </g>
  );
};

/** a small car facing `dir` (1 right, -1 left), wheels turning with `roll` */
export const Car: React.FC<{ x: number; y: number; s: number; roll: number; dir?: 1 | -1; color?: string; rock?: number }> = ({ x, y, s, roll, dir = 1, color = "#e8453c", rock = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1) rotate(${rock * 4})`}>
    <Block x={-s * 0.6} y={-s * 0.42} w={s * 1.2} h={s * 0.3} fill={color} r={s * 0.08} sw={4} />
    <path d={`M${-s * 0.32},${-s * 0.42} L${-s * 0.2},${-s * 0.68} L${s * 0.22},${-s * 0.68} L${s * 0.38},${-s * 0.42} Z`} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M${-s * 0.18},${-s * 0.45} L${-s * 0.1},${-s * 0.62} L${s * 0.06},${-s * 0.62} L${s * 0.06},${-s * 0.45} Z`} fill="#bfe6f5" stroke={INK} strokeWidth={2} />
    <path d={`M${s * 0.12},${-s * 0.45} L${s * 0.12},${-s * 0.62} L${s * 0.2},${-s * 0.62} L${s * 0.3},${-s * 0.45} Z`} fill="#bfe6f5" stroke={INK} strokeWidth={2} />
    <Ball x={s * 0.5} y={-s * 0.3} r={s * 0.05} fill="#fff2a8" sw={1.5} shadow={false} />
    {[-0.34, 0.34].map((wx, i) => (
      <g key={i} transform={`rotate(${roll * 360} ${wx * s} ${-s * 0.1})`}>
        <Ball x={wx * s} y={-s * 0.1} r={s * 0.14} fill="#2b2b33" sw={3} shadow={false} />
        <Limb a={[wx * s - s * 0.08, -s * 0.1]} b={[wx * s + s * 0.08, -s * 0.1]} w={s * 0.03} color="#9aa0ad" sw={0} />
      </g>
    ))}
  </g>
);

/** a red-and-white road barrier with a blinking lamp */
export const Barrier: React.FC<{ x: number; y: number; s: number; k: number; blink: number }> = ({ x, y, s, k, blink }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -s;
  return (
    <g transform={`translate(0 ${drop})`} opacity={Math.min(1, k * 2)}>
      <Limb a={[x - s * 0.7, y]} b={[x - s * 0.7, y - s * 0.55]} w={s * 0.08} color="#6b6f78" sw={3} />
      <Limb a={[x + s * 0.7, y]} b={[x + s * 0.7, y - s * 0.55]} w={s * 0.08} color="#6b6f78" sw={3} />
      <Block x={x - s * 0.85} y={y - s * 0.62} w={s * 1.7} h={s * 0.22} fill="#ffffff" r={s * 0.04} sw={4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={x - s * 0.75 + i * s * 0.42} y={y - s * 0.62} width={s * 0.2} height={s * 0.22} fill="#d6312b" />)}
      <rect x={x - s * 0.85} y={y - s * 0.62} width={s * 1.7} height={s * 0.22} fill="none" stroke={INK} strokeWidth={4} />
      <Ball x={x} y={y - s * 0.78} r={s * 0.1} fill={blink > 0.5 ? "#ff3b30" : "#7a1f1a"} sw={3} shadow={false} />
      {blink > 0.5 ? <Glow x={x} y={y - s * 0.78} r={s * 0.4} color="#ff5040" o={0.6} /> : null}
    </g>
  );
};

/** a two-deck Amazon river boat with a roof, cargo on its deck (`cargo`: which loads show), rocking */
export const RiverBoat: React.FC<{ x: number; y: number; s: number; t: number; cargo?: { car?: number; fuel?: number; food?: number }; dir?: 1 | -1; color?: string }> = ({ x, y, s, t, cargo = {}, dir = 1, color = "#2f6fb0" }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1) rotate(${Math.sin(t / 10) * 3})`}>
    <path d={`M${-s * 0.9},${-s * 0.12} L${s * 0.95},${-s * 0.12} L${s * 0.7},${s * 0.16} L${-s * 0.8},${s * 0.16} Z`} fill="#f4efe0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-s * 0.85} y={s * 0.02} width={s * 1.7} height={s * 0.06} fill={color} />
    <Block x={-s * 0.75} y={-s * 0.5} w={s * 0.7} h={s * 0.38} fill="#f4efe0" sw={3} />
    <Block x={-s * 0.82} y={-s * 0.6} w={s * 0.84} h={s * 0.1} fill={color} sw={3} />
    {[0, 1, 2].map((i) => <rect key={i} x={-s * 0.68 + i * s * 0.22} y={-s * 0.42} width={s * 0.12} height={s * 0.12} fill="#bfe6f5" stroke={INK} strokeWidth={2} />)}
    <Limb a={[-s * 0.5, -s * 0.6]} b={[-s * 0.5, -s * 0.78]} w={s * 0.06} color="#444" sw={2} />
    {(cargo.car ?? 0) > 0 ? <g transform={`translate(0 ${(1 - Math.min(1, cargo.car!)) * -s * 0.6})`}><Car x={s * 0.45} y={-s * 0.12} s={s * 0.5} roll={0} color="#f2b134" /></g> : null}
    {(cargo.fuel ?? 0) > 0 ? <g transform={`translate(0 ${(1 - Math.min(1, cargo.fuel!)) * -s * 0.6})`}>
      {[0, 1].map((i) => <Block key={i} x={s * 0.05 + i * s * 0.13} y={-s * 0.36} w={s * 0.11} h={s * 0.24} fill="#c0392b" r={s * 0.03} sw={2} />)}
    </g> : null}
    {(cargo.food ?? 0) > 0 ? <g transform={`translate(0 ${(1 - Math.min(1, cargo.food!)) * -s * 0.6})`}>
      <Block x={s * 0.72} y={-s * 0.32} w={s * 0.2} h={s * 0.2} fill="#c8955a" sw={2} />
      <path d={`M${s * 0.74},${-s * 0.34} q${s * 0.08},${-s * 0.12} ${s * 0.16},0`} fill="none" stroke="#f2d43a" strokeWidth={s * 0.06} strokeLinecap="round" />
    </g> : null}
    <path d={`M${-s * 1.0},${s * 0.18} q${-s * 0.12},${-s * 0.06} ${-s * 0.24},0`} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(t / 5)} />
  </g>
);

/** an old river steamer with a smokestack; `smoke` puffs */
export const Steamer: React.FC<{ x: number; y: number; s: number; t: number; smoke: number; load?: number }> = ({ x, y, s, t, smoke, load = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t / 11) * 2.5})`}>
    <path d={`M${-s},${-s * 0.1} L${s},${-s * 0.1} L${s * 0.8},${s * 0.18} L${-s * 0.85},${s * 0.18} Z`} fill="#5a3b28" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Block x={-s * 0.6} y={-s * 0.42} w={s * 0.9} h={s * 0.32} fill="#f1e6cc" sw={3} />
    <Block x={-s * 0.2} y={-s * 0.95} w={s * 0.16} h={s * 0.55} fill="#2b2b33" sw={3} />
    {[0, 1, 2].map((i) => {
      const ph = ((t + i * 14) % 42) / 42;
      return <Ball key={i} x={-s * 0.12 + ph * s * 0.5} y={-s * 1.0 - ph * s * 0.6} r={s * (0.08 + 0.12 * ph) * (0.4 + smoke)} fill="#d8d4cc" sw={2} shadow={false} />;
    })}
    {load > 0 ? [0, 1, 2, 3].map((i) => <Ball key={i} x={s * 0.45 + (i % 2) * s * 0.18} y={-s * 0.2 - Math.floor(i / 2) * s * 0.16 + (1 - Math.min(1, load * 4 - i)) * -s * 0.5} r={s * 0.09} fill="#3b3326" sw={2} shadow={false} />) : null}
  </g>
);

/** a small plane, heading `angle` degrees */
export const Plane: React.FC<{ x: number; y: number; s: number; angle?: number }> = ({ x, y, s, angle = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d={`M${-s * 0.2},${-s * 0.06} L${s * 0.15},${-s * 0.75} L${s * 0.3},${-s * 0.75} L${s * 0.2},${-s * 0.06} Z`} fill="#dfe6ee" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M${-s * 0.2},${s * 0.06} L${s * 0.15},${s * 0.75} L${s * 0.3},${s * 0.75} L${s * 0.2},${s * 0.06} Z`} fill="#dfe6ee" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M${-s * 0.75},${-s * 0.08} L${s * 0.65},${-s * 0.1} Q${s * 0.85},0 ${s * 0.65},${s * 0.1} L${-s * 0.75},${s * 0.08} Z`} fill="#f4f7fa" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d={`M${-s * 0.7},${-s * 0.06} L${-s * 0.85},${-s * 0.3} L${-s * 0.62},${-s * 0.3} L${-s * 0.5},${-s * 0.06} Z`} fill="#d6312b" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

/** a small bus */
export const Bus: React.FC<{ x: number; y: number; s: number; roll: number; angle?: number }> = ({ x, y, s, roll, angle = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <Block x={-s * 0.7} y={-s * 0.6} w={s * 1.4} h={s * 0.5} fill="#f2b134" r={s * 0.08} sw={4} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-s * 0.6 + i * s * 0.3} y={-s * 0.52} width={s * 0.2} height={s * 0.16} fill="#bfe6f5" stroke={INK} strokeWidth={2} />)}
    {[-0.42, 0.42].map((wx, i) => <g key={i} transform={`rotate(${roll * 360} ${wx * s} ${-s * 0.1})`}><Ball x={wx * s} y={-s * 0.1} r={s * 0.13} fill="#2b2b33" sw={3} shadow={false} /><Limb a={[wx * s - s * 0.07, -s * 0.1]} b={[wx * s + s * 0.07, -s * 0.1]} w={s * 0.03} color="#9aa0ad" sw={0} /></g>)}
  </g>
);

/** a sign on a post; `k` drops it in; an optional flag on its left */
export const Signpost: React.FC<{ x: number; y: number; w: number; text: string; k?: number; size?: number; bg?: string; fg?: string; flag?: string; label?: string; pulse?: number }> = ({ x, y, w, text, k = 1, size = 60, bg = "#f4e6c4", fg = "#3a2a1a", flag, label, pulse = 0 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140;
  const lh = label ? size * 0.85 : 0;
  const h = size * 1.7 + lh, top = y - 120 - h + drop;
  const s = 1 + 0.07 * pulse;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${top + h / 2}) scale(${s}) translate(${-x} ${-(top + h / 2)})`}>
      <Limb a={[x, y + drop]} b={[x, top + h]} w={14} color="#6b4a2a" sw={3} />
      <Block x={x - w / 2} y={top} w={w} h={h} fill={bg} r={14} />
      {label ? <Txt x={x} y={top + lh * 0.72} size={Math.round(size * 0.78)} fill="#7a5a3a">{label}</Txt> : null}
      {flag ? (
        <g>
          <FlagArt name={flag} x={x - w / 2 + 18} y={top + lh + size * 0.34} w={size * 1.5} h={size} />
          <rect x={x - w / 2 + 18} y={top + lh + size * 0.34} width={size * 1.5} height={size} fill="none" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      <Txt x={flag ? x + size * 0.85 : x} y={top + lh + size * 1.18} size={size} fill={fg}>{text}</Txt>
    </g>
  );
};

/** a question mark badge */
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

/** a red cross marking where a road ends */
export const EndMark: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1.15, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      <Ball x={0} y={0} r={s * 0.55} fill="#fff6dc" sw={4} shadow={false} />
      <Limb a={[-s * 0.3, -s * 0.3]} b={[s * 0.3, s * 0.3]} w={s * 0.16} color="#d6312b" sw={2} />
      <Limb a={[s * 0.3, -s * 0.3]} b={[-s * 0.3, s * 0.3]} w={s * 0.16} color="#d6312b" sw={2} />
    </g>
  );
};

/** a flag on a pole planted at (x, y), dropping in with `k` */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; w?: number }> = ({ x, y, flag, k, t, w = 120 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -160, top = y - w * 1.5 + drop, h = (w * 2) / 3;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x, y + drop]} b={[x, top]} w={10} color="#6b4a2a" sw={3} />
      <g transform={`translate(${x} ${top}) skewY(${Math.sin(t / 7) * 3}) translate(${-x} ${-top})`}>
        <FlagArt name={flag} x={x} y={top} w={w} h={h} />
        <rect x={x} y={top} width={w} height={h} fill="none" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** a parrot (red body, blue and yellow wing), wings flapping until `land` 1 */
export const Parrot: React.FC<{ x: number; y: number; s: number; t: number; land: number }> = ({ x, y, s, t, land }) => {
  const flap = (1 - Math.min(1, land)) * Math.sin(t / 2.5) * 35;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0,${-s * 0.3} l${-s * 0.15},${s * 0.55} l${s * 0.3},0 Z`} fill="#2f6fb0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={0} cy={-s * 0.45} rx={s * 0.2} ry={s * 0.32} fill="#e0352b" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${-flap} 0 ${-s * 0.5})`}>
        <path d={`M0,${-s * 0.55} q${-s * 0.5},${-s * 0.1} ${-s * 0.55},${s * 0.25} q${s * 0.3},${s * 0.05} ${s * 0.55},${-s * 0.05} Z`} fill="#f2d43a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </g>
      <Ball x={s * 0.05} y={-s * 0.8} r={s * 0.17} fill="#e0352b" sw={3} shadow={false} />
      <Ball x={s * 0.1} y={-s * 0.84} r={s * 0.04} fill={INK} sw={0} shadow={false} />
      <path d={`M${s * 0.2},${-s * 0.82} q${s * 0.14},${s * 0.04} ${s * 0.06},${s * 0.14}`} fill="#f4efe0" stroke={INK} strokeWidth={2.5} />
    </g>
  );
};

export default Map;
