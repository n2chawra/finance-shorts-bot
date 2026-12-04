// Shared pieces for "Egypt is almost all desert, yet it's packed with people" (device: flood or grow). The channel's
// vintage map on Egypt: rolling dunes over the desert (clipped to Egypt), the Nile drawn from Sudan to the sea, the
// green valley and delta (widened so they read: the map is simplified), crowds of tiny people pouring along the green,
// cities, a felucca, pyramids, cranes, and the roller that paints the empty desert out.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, INK, Limb, Txt, rng } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const SAND = "#efc46a";
export const GREEN = "#4fae4a";
export const DARK = "#3b3346";
export const EG_FILL = "#e9c27a";

export const ASWAN: LL = [32.9, 24.09];
export const LUXOR: LL = [32.64, 25.69];
export const CAIRO: LL = [31.24, 30.04];
export const ALEX: LL = [29.92, 31.2];
export const GIZA: LL = [31.13, 29.98];
export const NEWCAP: LL = [31.75, 30.02];

/** The Nile in Sudan (Khartoum, the great bend, Wadi Halfa) and on into Egypt. */
export const NILE_SD: LL[] = [[32.53, 15.6], [33.95, 17.7], [33.33, 19.53], [31.8, 18.48], [30.48, 19.17], [30.7, 20.6], [31.35, 21.8]];
/** The Nile in Egypt: Lake Nasser to Aswan, Luxor, the bend at Qena, Asyut, Minya, Cairo. */
export const NILE_EG: LL[] = [[31.35, 21.8], [32.2, 22.6], [32.85, 23.6], [32.9, 24.09], [32.95, 24.47], [32.87, 24.98], [32.55, 25.29], [32.64, 25.69],
  [32.73, 26.16], [32.24, 26.05], [31.69, 26.56], [31.18, 27.18], [30.75, 28.11], [30.95, 28.7], [31.1, 29.07], [31.24, 30.04]];
export const NILE: LL[] = [...NILE_SD, ...NILE_EG.slice(1)];
export const VALLEY: LL[] = NILE_EG.slice(3);
export const ROSETTA: LL[] = [[31.24, 30.04], [31.0, 30.45], [30.75, 30.85], [30.45, 31.3]];
export const DAMIETTA: LL[] = [[31.24, 30.04], [31.25, 30.5], [31.45, 31.0], [31.75, 31.35]];
export const DELTA: LL[] = [[31.24, 30.04], [30.75, 30.45], [30.15, 30.95], [30.0, 31.1], [30.4, 31.33], [31.0, 31.42], [31.6, 31.38], [32.15, 31.18], [31.9, 30.75]];

export const WIDE: Frame = { center: [30.3, 26.6], scale: 4500 };
export const WEST: Frame = { center: [27.4, 26.8], scale: 7600 };
export const SUDAN_F: Frame = { center: [31.0, 23.2], scale: 3000 };
export const DELTA_F: Frame = { center: [31.0, 30.6], scale: 15000 };

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const kk = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * kk, a.center[1] + (b.center[1] - a.center[1]) * kk], scale: a.scale * Math.pow(b.scale / a.scale, kk) };
};
export const lerpLL = (path: LL[], k: number): LL => {
  const kk = Math.max(0, Math.min(1, k));
  const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1]));
  let d = kk * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    const l = lens[i]!;
    if (d <= l) { const a = path[i]!, b = path[i + 1]!, u = l ? d / l : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    d -= l;
  }
  return path[path.length - 1]!;
};

const NEAR = ["Egypt", "Sudan", "Libya", "Chad", "Israel", "Palestine", "Jordan", "Saudi Arabia", "Eritrea", "Ethiopia", "S. Sudan", "Cyprus", "Turkey",
  "Greece", "Syria", "Lebanon", "Central African Rep.", "Niger", "Tunisia", "Iraq", "Yemen", "Djibouti", "Italy", "Malta", "Algeria"];

/** Wave crests drifting on the sea (under the land, so the land covers them). */
const SeaMarks: React.FC = () => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 32; r++) for (let c = 0; c < 17; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 33, y = r * 62 + 10 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={5} strokeLinecap="round" opacity={0.45}>{marks}</g>;
};

/** The vintage map framed on `f`. Sea marks go first so the land covers them. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.3} detail="50m" only={NEAR} colors={colors}>
    {children}
  </WorldMap>
);
export const Sea: React.FC = () => <SeaMarks />;

/** Egypt's outline as an SVG path on the current map. */
export const useEgypt = (): string => {
  const { path } = useMap();
  const c = country("Egypt", "50m");
  return c ? path(c as never) ?? "" : "";
};

/** Dunes over Egypt's desert, drifting with the wind; `k` fades them in, `o` their strength. */
export const Dunes: React.FC<{ k?: number; t: number; o?: number }> = ({ k = 1, t, o = 1 }) => {
  const eg = useEgypt();
  const { proj } = useMap();
  if (k <= 0 || !eg) return null;
  const a = proj([24.6, 31.8]), b = proj([37, 21.9]);
  if (!a || !b) return null;
  const sp = Math.max(36, Math.min(90, (b[0] - a[0]) / 14));
  const marks: React.ReactNode[] = [];
  for (let y = a[1]; y < b[1]; y += sp * 0.8) {
    const row = Math.round((y - a[1]) / (sp * 0.8));
    for (let x = a[0] - sp + (row % 2) * sp * 0.5; x < b[0]; x += sp) {
      const dx = ((t * 0.5) % sp);
      marks.push(<path key={`${x}-${y}`} d={`M${x + dx - sp * 0.3},${y} q${sp * 0.15},${-sp * 0.16} ${sp * 0.3},0 t${sp * 0.3},0`} />);
    }
  }
  return (
    <g opacity={Math.min(1, k) * o}>
      <defs><clipPath id="eg11clip"><path d={eg} /></clipPath></defs>
      <g clipPath="url(#eg11clip)">
        <path d={eg} fill={SAND} opacity={0.55} />
        <g fill="none" stroke="#c98a2c" strokeWidth={Math.max(3, sp * 0.07)} strokeLinecap="round" opacity={0.75}>{marks}</g>
      </g>
    </g>
  );
};

/** The roller's dark paint over Egypt's empty desert: covers the land left of x = `wx` (frame px) in the west sweep
 * and right of `ex` in the east sweep. */
export const PaintOut: React.FC<{ wx: number; ex: number; o?: number }> = ({ wx, ex, o = 0.86 }) => {
  const eg = useEgypt();
  if (!eg) return null;
  return (
    <g opacity={o}>
      <defs><clipPath id="eg11paint"><path d={eg} /></clipPath></defs>
      <g clipPath="url(#eg11paint)">
        <rect x={-2000} y={-2000} width={wx + 2000} height={6000} fill={DARK} />
        <rect x={ex} y={-2000} width={4000} height={6000} fill={DARK} />
      </g>
    </g>
  );
};

/** The green valley along `path` (drawn up to `k`) and the delta (grown in with `d`). `w` widens it; `glow` lights it. */
export const Green: React.FC<{ k: number; d?: number; w?: number; glow?: number; path?: LL[] }> = ({ k, d = 0, w = 26, glow = 0, path = VALLEY }) => {
  const at = useAt();
  const n = 80;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { if (i / n > k) break; const xy = at(lerpLL(path, i / n)); if (xy) pts.push(xy); }
  const dp = DELTA.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const c = at(CAIRO);
  const line = pts.length > 1 ? `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")}` : "";
  const tri = dp.length > 2 ? `M${dp.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")} Z` : "";
  return (
    <g>
      {glow > 0 && line ? <path d={line} fill="none" stroke="#c9ff8a" strokeWidth={w * (1.8 + glow)} strokeLinecap="round" strokeLinejoin="round" opacity={0.35 * glow} /> : null}
      {line ? <path d={line} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} /> : null}
      {line ? <path d={line} fill="none" stroke={GREEN} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {d > 0 && tri && c ? (
        <g transform={`translate(${c[0]},${c[1]}) scale(${Math.min(1, d)}) translate(${-c[0]},${-c[1]})`}>
          {glow > 0 ? <path d={tri} fill="#c9ff8a" opacity={0.3 * glow} stroke="#c9ff8a" strokeWidth={w * 1.5} strokeLinejoin="round" /> : null}
          <path d={tri} fill={GREEN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

/** The river itself (blue, thin) along `path` up to `k`, ripples running along it. */
export const River: React.FC<{ path: LL[]; k: number; w?: number; t: number }> = ({ path, k, w = 9, t }) => {
  const at = useAt();
  const n = 120;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { if (i / n > k) break; const xy = at(lerpLL(path, i / n)); if (xy) pts.push(xy); }
  if (pts.length < 2) return null;
  const d = `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 5} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
      <path d={d} fill="none" stroke="#2f8fc9" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#bfe6ff" strokeWidth={Math.max(2, w * 0.35)} strokeDasharray={`${w * 1.5} ${w * 3}`} strokeDashoffset={-t * 2} strokeLinecap="round" />
    </g>
  );
};

/** A tiny person (a dot head, a body), bobbing. */
const Tiny: React.FC<{ x: number; y: number; s: number; c: string; t: number; ph: number }> = ({ x, y, s, c, t, ph }) => {
  const b = Math.abs(Math.sin(t / 6 + ph)) * s * 0.25;
  return (
    <g transform={`translate(${x},${y - b})`}>
      <rect x={-s * 0.35} y={-s * 1.2} width={s * 0.7} height={s * 0.9} rx={s * 0.3} fill={c} stroke={INK} strokeWidth={Math.max(1.5, s * 0.12)} />
      <circle cx={0} cy={-s * 1.5} r={s * 0.36} fill="#c98a5a" stroke={INK} strokeWidth={Math.max(1.5, s * 0.12)} />
    </g>
  );
};
const COATS = ["#e8453c", "#2f6fb3", "#f2b134", "#ffffff", "#7a4bb0", "#e07a2f", "#2e9e7a"];

/** A crowd of tiny people along `path` (frac 0..1 of it), `n` of them, popping in one by one as `k` goes 0..1. */
export const Crowd: React.FC<{ path: LL[]; n: number; k: number; t: number; s?: number; spread?: number; seed?: string; from?: number; to?: number }> = ({
  path, n, k, t, s = 12, spread = 26, seed = "crowd", from = 0, to = 1,
}) => {
  const at = useAt();
  if (k <= 0) return null;
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = from + (to - from) * r(), jx = (r() - 0.5) * spread * 2, jy = (r() - 0.5) * spread * 2, ph = r() * 6, c = COATS[Math.floor(r() * COATS.length)]!;
    const show = Math.max(0, Math.min(1, k * n - i * 0.7));
    if (show <= 0) continue;
    const xy = at(lerpLL(path, u));
    if (!xy) continue;
    out.push(<g key={i} opacity={Math.min(1, show * 2)}><Tiny x={xy[0] + jx} y={xy[1] + jy + (1 - Math.min(1, show)) * -30} s={s} c={c} t={t} ph={ph} /></g>);
  }
  return <g>{out}</g>;
};

/** A crowd scattered inside the delta. */
export const DeltaCrowd: React.FC<{ n: number; k: number; t: number; s?: number }> = ({ n, k, t, s = 12 }) => {
  const at = useAt();
  if (k <= 0) return null;
  const r = rng("deltacrowd");
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = r(), b = r() * (1 - a);
    // a point inside the triangle Cairo – Alexandria – Port Said
    const lon = CAIRO[0] + (ALEX[0] - CAIRO[0]) * a + (32.2 - CAIRO[0]) * b * 0.95;
    const lat = CAIRO[1] + (ALEX[1] + 0.15 - CAIRO[1]) * a + (31.25 - CAIRO[1]) * b;
    const show = Math.max(0, Math.min(1, k * n - i * 0.7));
    if (show <= 0) continue;
    const xy = at([lon, lat]);
    if (!xy) continue;
    out.push(<g key={i} opacity={Math.min(1, show * 2)}><Tiny x={xy[0]} y={xy[1] + (1 - Math.min(1, show)) * -30} s={s} c={COATS[i % COATS.length]!} t={t} ph={r() * 6} /></g>);
  }
  return <g>{out}</g>;
};

/** A felucca sailing (rocking on the water). */
export const Felucca: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x},${y}) scale(${s / 100}) rotate(${Math.sin(t / 8) * 4})`}>
    <path d="M-46,0 L46,0 L32,18 L-34,18 Z" fill="#a8763e" stroke={INK} strokeWidth={5} />
    <Limb a={[0, 2]} b={[0, -96]} w={5} color="#6b4a2a" sw={2} />
    <path d="M2,-100 C40,-70 54,-30 50,-8 L2,-8 Z" fill="#f7f4ea" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** A city of small towers (k grows them), windows lit. */
export const Towers: React.FC<{ x: number; y: number; s: number; k: number; n?: number; seed?: string; color?: string }> = ({ x, y, s, k, n = 6, seed = "tw", color = "#e7dcc6" }) => {
  if (k <= 0) return null;
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const w = s * (0.22 + r() * 0.14), h = s * (0.45 + r() * 0.75) * Math.min(1, Math.max(0, k * n - i * 0.6));
    if (h <= 2) continue;
    const bx = x - s * 0.7 + (i / Math.max(1, n - 1)) * s * 1.4 - w / 2;
    out.push(<g key={i}>
      <Block x={bx} y={y - h} w={w} h={h} fill={i % 2 ? color : "#d8c8a8"} r={3} sw={3} />
      {h > s * 0.3 ? [0.25, 0.5, 0.75].map((f) => <rect key={f} x={bx + w * 0.3} y={y - h * f - 4} width={w * 0.4} height={6} fill="#ffd84a" opacity={0.8} />) : null}
    </g>);
  }
  return <g>{out}</g>;
};

/** Small flat-roofed houses (a farm town), popping in with k. */
export const Houses: React.FC<{ x: number; y: number; s: number; k: number; n?: number; seed?: string }> = ({ x, y, s, k, n = 3, seed = "hs" }) => {
  if (k <= 0) return null;
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const q = Math.max(0, Math.min(1, k * n - i * 0.5));
        if (q <= 0) return null;
        const w = s * (0.5 + r() * 0.3), h = s * (0.4 + r() * 0.2) * q, bx = x + (i - (n - 1) / 2) * s * 0.6 - w / 2;
        return <g key={i}><Block x={bx} y={y - h} w={w} h={h} fill={i % 2 ? "#f4e6c4" : "#e9d3a6"} r={2} sw={3} /><rect x={bx + w * 0.35} y={y - h * 0.6} width={w * 0.3} height={h * 0.35} fill="#6b4a2a" /></g>;
      })}
    </g>
  );
};

/** A pyramid (k raises it out of the sand). */
export const Pyramid: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const h = s * Math.min(1, k);
  return (
    <g>
      <path d={`M${x - s * 0.62},${y} L${x},${y - h} L${x + s * 0.62},${y} Z`} fill="#e3b866" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${x},${y - h} L${x + s * 0.62},${y} L${x + s * 0.1},${y} Z`} fill="#c9963f" />
      <path d={`M${x - s * 0.62},${y} L${x},${y - h} L${x + s * 0.62},${y} Z`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** A tower crane, its jib swinging. */
export const Crane: React.FC<{ x: number; y: number; s: number; k: number; t: number; ph?: number }> = ({ x, y, s, k, t, ph = 0 }) => {
  if (k <= 0) return null;
  const h = s * Math.min(1, k), sw = Math.sin(t / 20 + ph) * 0.25;
  const jx = Math.cos(sw) * s * 0.7;
  return (
    <g>
      <Limb a={[x, y]} b={[x, y - h]} w={10} color="#f2b134" sw={4} />
      {k > 0.8 ? <>
        <Limb a={[x - jx * 0.35, y - h]} b={[x + jx, y - h]} w={8} color="#f2b134" sw={4} />
        <line x1={x + jx * 0.8} y1={y - h} x2={x + jx * 0.8} y2={y - h + s * 0.35} stroke={INK} strokeWidth={3} />
        <rect x={x + jx * 0.8 - 12} y={y - h + s * 0.35} width={24} height={16} fill="#8a5a3a" stroke={INK} strokeWidth={3} />
      </> : null}
    </g>
  );
};

/** A camel walking (legs swing with t). */
export const Camel: React.FC<{ x: number; y: number; s: number; t: number; dir?: 1 | -1 }> = ({ x, y, s, t, dir = 1 }) => {
  const sw = Math.sin(t / 5) * 10;
  return (
    <g transform={`translate(${x},${y}) scale(${(dir * s) / 100},${s / 100})`}>
      {[-30, -18, 18, 30].map((lx, i) => <Limb key={i} a={[lx, -40]} b={[lx + (i % 2 ? sw : -sw), 0]} w={8} color="#b9844a" sw={3} />)}
      <ellipse cx={0} cy={-52} rx={44} ry={20} fill="#c8955a" stroke={INK} strokeWidth={4} />
      <Ball x={-4} y={-70} r={20} fill="#c8955a" sw={4} shadow={false} />
      <Limb a={[38, -56]} b={[56, -92]} w={12} color="#c8955a" sw={4} />
      <ellipse cx={64} cy={-96} rx={16} ry={10} fill="#c8955a" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A planted flag pole on the map at x, y (feet), the cloth waving. */
export const Pole: React.FC<{ x: number; y: number; k: number; t: number; s?: number; children: React.ReactNode }> = ({ x, y, k, t, s = 1, children }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y + (1 - q) * -200}) scale(${s})`} opacity={Math.min(1, q * 2)}>
      <Limb a={[0, 0]} b={[0, -230]} w={9} color="#6b4a2a" sw={3} />
      <g transform={`translate(4,-226) skewY(${Math.sin(t / 7) * 4})`}>{children}</g>
    </g>
  );
};

/** A question-mark ball. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y + Math.sin(t / 9) * 6}) scale(${s})`}>
      <Ball x={0} y={0} r={size * 0.6} fill="#f2b134" />
      <Txt x={0} y={size * 0.22} size={size * 0.8} fill="#3a2a1a" weight={900}>?</Txt>
    </g>
  );
};

/** Draw anything at a [lon, lat] on the current map. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at: ll, draw }) => {
  const xy = useAt()(ll);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};
export default Map;
