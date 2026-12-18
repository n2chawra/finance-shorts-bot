// Shared pieces for v-20261218-11 ("Great Wall of China as a border: where would it run?", device: erase and redraw).
// A flat vintage map; the Great Wall's Ming line (Jiayuguan to Shanhaiguan, simplified from the published route) drawn
// as a glowing red border, the Yellow River, Hadrian's Wall, the ring round West Berlin and the US–Canada border.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Glow, INK, rng } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#6aa5b3";
export const RED = "#e8453c";
export const GOLD = "#ffd84a";
export const CN_RED = "#de2910";
export const US_NAME = "United States of America";

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

/** The Ming Great Wall, west to east (simplified): Jiayuguan in the Gobi to the sea at Shanhaiguan. */
export const WALL: LL[] = [[98.22, 39.8], [99.5, 39.4], [100.45, 38.93], [101.8, 38.3], [102.64, 37.93], [103.6, 37.35], [104.6, 37.4],
  [105.2, 37.55], [106.0, 38.3], [106.3, 38.65], [106.7, 38.2], [107.4, 37.8], [108.5, 37.7], [109.73, 38.29], [110.5, 38.9], [111.2, 39.3],
  [111.5, 39.45], [112.4, 39.9], [113.3, 40.3], [114.3, 40.6], [114.9, 40.85], [115.6, 40.45], [116.02, 40.36], [116.56, 40.43],
  [117.24, 40.68], [118.0, 40.42], [118.3, 40.42], [119.0, 40.2], [119.79, 40.0], [119.9, 39.93]];
export const BEIJING: LL = [116.4, 39.9];
export const BADALING: LL = [116.02, 40.36];
export const SHANHAIGUAN: LL = [119.79, 40.0];
export const JIAYUGUAN: LL = [98.22, 39.8];
/** Earlier dynasties' sections (sketches of their routes, north of the Ming line), drawn dashed. */
export const OLD_WALLS: LL[][] = [
  [[105.5, 41.4], [107.5, 41.6], [109.5, 41.3], [111.5, 41.2], [113.5, 41.6], [115.5, 42.2], [117.5, 42.4]],
  [[94.0, 40.3], [96.0, 40.2], [98.2, 40.0]],
  [[118.5, 41.6], [120.5, 41.9], [122.5, 41.8], [124.3, 40.6]],
];
/** The Yellow River from Lanzhou round the Ordos loop to the sea (simplified). */
export const YELLOW: LL[] = [[103.8, 36.06], [104.5, 36.6], [105.2, 37.5], [106.3, 38.5], [106.8, 39.3], [107.0, 40.2], [107.4, 40.8],
  [108.8, 40.7], [110.0, 40.55], [111.2, 40.25], [111.4, 39.4], [110.8, 38.3], [110.4, 37.0], [110.4, 35.6], [110.3, 34.62],
  [111.5, 34.85], [113.6, 34.9], [115.4, 35.6], [117.0, 36.7], [118.9, 37.75]];
/** Hadrian's Wall, Bowness-on-Solway to Wallsend. */
export const HADRIAN: LL[] = [[-3.21, 54.95], [-2.93, 54.89], [-2.5, 54.98], [-2.33, 55.01], [-2.0, 55.0], [-1.61, 54.97], [-1.53, 54.99]];
/** The ring round West Berlin (simplified). */
export const BERLIN_RING: LL[] = [[13.12, 52.55], [13.2, 52.63], [13.3, 52.66], [13.38, 52.58], [13.41, 52.52], [13.45, 52.45], [13.42, 52.39],
  [13.3, 52.38], [13.15, 52.4], [13.1, 52.45], [13.12, 52.55]];
export const BERLIN: LL = [13.4, 52.52];
/** The US–Canada border (simplified): Atlantic to Lake of the Woods, the 49th parallel to the Pacific. */
export const US_CA: LL[] = [[-67.0, 44.9], [-67.8, 47.1], [-69.2, 47.45], [-70.3, 45.9], [-71.5, 45.0], [-74.7, 45.0], [-76.3, 44.2], [-79.1, 43.5],
  [-79.0, 42.6], [-83.1, 42.0], [-82.2, 45.0], [-84.4, 46.5], [-88.0, 48.0], [-91.0, 48.2], [-94.6, 48.7], [-95.15, 49.0], [-100, 49], [-105, 49],
  [-110, 49], [-115, 49], [-120, 49], [-123.03, 49.0], [-124.7, 48.4]];
export const ALASKA: LL[] = [[-141.0, 69.65], [-141.0, 60.3], [-139.0, 60.0], [-137.5, 59.2], [-135.5, 59.8], [-133.4, 58.4], [-131.8, 56.6], [-130.0, 55.9], [-130.6, 54.7]];

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.3 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The vintage flat map framed at `f`. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; marks?: number; children?: React.ReactNode }> = ({ f, colors = {}, marks = 0.3, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} sea={SEA}
    detail={f.scale > 1400 ? "50m" : "110m"} colors={colors}>
    {marks > 0 ? <SeaMarks o={marks} /> : null}
    {children}
  </WorldMap>
);

/** China (and others) in their flags. */
export const flagged = (name: string, fill: string, o: Partial<Fill> = {}): Record<string, Fill> => ({ [name]: { fill, k: 1, flag: name, ...o } });

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

const pathOf = (xy: [number, number][]) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** Screen points of a [lon, lat] line, and the point `k` of the way along it. */
export const useLine = (via: LL[]): { xy: [number, number][]; at: (k: number) => [number, number]; d: string } => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const seg = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i]![0], p[1] - xy[i]![1]));
  const len = seg.reduce((a, b) => a + b, 0);
  const point = (k: number): [number, number] => {
    if (xy.length === 0) return [540, 960];
    let rest = Math.max(0, Math.min(1, k)) * len;
    for (let i = 0; i < seg.length; i++) {
      const l = seg[i]!;
      if (rest <= l) { const q = l > 0 ? rest / l : 0; return [xy[i]![0] + (xy[i + 1]![0] - xy[i]![0]) * q, xy[i]![1] + (xy[i + 1]![1] - xy[i]![1]) * q]; }
      rest -= l;
    }
    return xy[xy.length - 1]!;
  };
  return { xy, at: point, d: xy.length > 1 ? pathOf(xy) : "" };
};

/** A border line on the map through `via`, drawn up to `k` (from `from`), with a glowing head while it draws. */
export const Line: React.FC<{ via: LL[]; k?: number; from?: number; color?: string; width?: number; glow?: number; head?: boolean; dash?: string; o?: number }> = ({
  via, k = 1, from = 0, color = RED, width = 12, glow = 0, head = false, dash, o = 1,
}) => {
  const L = useLine(via);
  if (k <= from || o <= 0 || !L.d) return null;
  const kk = Math.min(1, k), a = Math.max(0, from);
  const arr = `0 ${a} ${kk - a} 2`;
  const [hx, hy] = L.at(kk);
  return (
    <g opacity={o}>
      {glow > 0 ? <path d={L.d} fill="none" stroke="#ffd0c0" strokeWidth={width * 3.2} opacity={0.45 * glow} pathLength={1} strokeDasharray={arr} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={L.d} fill="none" stroke={INK} strokeWidth={width + 7} pathLength={1} strokeDasharray={arr} strokeLinecap="round" strokeLinejoin="round" />
      <path d={L.d} fill="none" stroke={color} strokeWidth={width} pathLength={dash ? undefined : 1} strokeDasharray={dash ?? arr} strokeLinecap="round" strokeLinejoin="round" />
      {head && kk < 1 ? <g><Glow x={hx} y={hy} r={width * 3.4} color="#ffe2b0" o={0.9} /><circle cx={hx} cy={hy} r={width * 0.9} fill="#ffffff" stroke={INK} strokeWidth={3} /></g> : null}
    </g>
  );
};

/** Battlements standing along `via` (the wall itself), risen in order as `k` goes 0 → 1. `step` px between towers. */
export const Battlements: React.FC<{ via: LL[]; k?: number; s?: number; step?: number; color?: string }> = ({ via, k = 1, s = 16, step = 46, color = "#c9a77a" }) => {
  const L = useLine(via);
  if (k <= 0 || L.xy.length < 2) return null;
  const pts: [number, number][] = [];
  for (let i = 0; i < L.xy.length - 1; i++) {
    const a = L.xy[i]!, b = L.xy[i + 1]!;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < n; j++) pts.push([a[0] + (b[0] - a[0]) * (j / n), a[1] + (b[1] - a[1]) * (j / n)]);
  }
  const total = pts.length;
  return (
    <g>
      {pts.map(([x, y], i) => {
        const q = Math.max(0, Math.min(1, k * (total + 3) - i));
        if (q <= 0) return null;
        const tower = i % 4 === 0;
        const h = (tower ? s * 2.1 : s * 1.2) * q;
        const w = tower ? s * 1.5 : s * 1.1;
        return (
          <g key={i}>
            <rect x={x - w / 2} y={y - h} width={w} height={h} fill={color} stroke={INK} strokeWidth={3} />
            {tower && q > 0.9 ? <rect x={x - w / 2 - 3} y={y - h - 6} width={w + 6} height={7} fill={color} stroke={INK} strokeWidth={3} /> : null}
            <rect x={x - w / 2} y={y - h} width={w} height={Math.min(h, 4)} fill="#e8d2a8" />
          </g>
        );
      })}
    </g>
  );
};

/** A gold star for a capital at (x, y), size r. */
export const Star: React.FC<{ x: number; y: number; r?: number; k?: number; t?: number }> = ({ x, y, r = 34, k = 1, t = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = (i % 2 ? r * 0.45 : r) * q;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return <g><Glow x={x} y={y} r={r * 2.2} color="#fff2b0" o={0.5 + 0.2 * Math.sin(t / 8)} /><polygon points={pts} fill={GOLD} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>;
};

/** A question mark dropping onto (x, y). */
export const QMark: React.FC<{ x: number; y: number; k: number; t: number; size?: number }> = ({ x, y, k, t, size = 200 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#1b1b2a" opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={GOLD} stroke="#1b1b2a" strokeWidth={8}>?</text>
    </g>
  );
};

/** Rings spreading from (x, y) from frame `at`. */
export const Splash: React.FC<{ x: number; y: number; at: number; t: number; r?: number }> = ({ x, y, at, t, r = 90 }) => {
  if (t < at) return null;
  return (
    <g fill="none" stroke="#ffffff" strokeLinecap="round">
      {[0, 8, 16].map((d, i) => {
        const q = (t - at - d) / 30;
        if (q <= 0 || q >= 1) return null;
        return <ellipse key={i} cx={x} cy={y} rx={r * q} ry={r * q * 0.55} strokeWidth={8 * (1 - q)} opacity={1 - q} />;
      })}
    </g>
  );
};


/** A striped border barrier arm (swung down by `k`) and a small border hut at (x, y) (ground). */
export const BorderPost: React.FC<{ x: number; y: number; k?: number; hut?: number; s?: number }> = ({ x, y, k = 1, hut = 1, s = 1 }) => {
  const a = -80 + 80 * Math.max(0, Math.min(1, k));
  const L = 260 * s;
  return (
    <g>
      {hut > 0 ? (
        <g transform={`translate(${x - 120 * s} ${y}) scale(${Math.min(1, hut)})`}>
          <rect x={-55 * s} y={-110 * s} width={110 * s} height={110 * s} fill="#f4e9cf" stroke={INK} strokeWidth={5} />
          <polygon points={`${-70 * s},${-108 * s} 0,${-160 * s} ${70 * s},${-108 * s}`} fill="#c0392b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-30 * s} y={-80 * s} width={60 * s} height={40 * s} fill="#9fd3e6" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      <rect x={x - 10 * s} y={y - 70 * s} width={20 * s} height={70 * s} fill="#555" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${a} ${x} ${y - 60 * s})`}>
        <rect x={x} y={y - 72 * s} width={L} height={24 * s} rx={8} fill="#ffffff" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={x + 12 * s + i * (L / 5)} y={y - 72 * s} width={L / 10} height={24 * s} fill="#e8453c" />)}
      </g>
    </g>
  );
};

/** A round felt tent (a ger) at (x, y) ground, popping up with `k`. */
export const Ger: React.FC<{ x: number; y: number; s?: number; k?: number; t?: number }> = ({ x, y, s = 1, k = 1, t = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.05, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * q}) `}>
      <ellipse cx={0} cy={4} rx={95} ry={16} fill={INK} opacity={0.25} />
      <path d="M-85,0 L-85,-60 Q0,-80 85,-60 L85,0 Z" fill="#f6efe0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-92,-58 Q0,-150 92,-58 Q0,-82 -92,-58 Z" fill="#e9dcc2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-85,-30 Q0,-46 85,-30" fill="none" stroke="#c0392b" strokeWidth={8} />
      <rect x={-20} y={-48} width={40} height={48} fill="#e8a23c" stroke={INK} strokeWidth={5} />
      <path d={`M0,-118 q${6 + Math.sin(t / 7) * 4},-20 0,-40`} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

/** A rider on a horse at (x, y) ground, galloping in place with `t`, facing right (`dir` -1 faces left). */
export const Rider: React.FC<{ x: number; y: number; s?: number; t: number; dir?: 1 | -1; coat?: string; banner?: string }> = ({ x, y, s = 1, t, dir = 1, coat = "#3b6fb6", banner }) => {
  const g = Math.sin(t / 3) * 8;
  return (
    <g transform={`translate(${x} ${y + Math.abs(Math.sin(t / 3)) * -6}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={6} rx={70} ry={10} fill={INK} opacity={0.25} />
      {[-40, -18, 22, 44].map((lx, i) => <line key={i} x1={lx} y1={-40} x2={lx + (i % 2 ? g : -g)} y2={0} stroke={INK} strokeWidth={11} strokeLinecap="round" />)}
      <ellipse cx={0} cy={-52} rx={58} ry={26} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
      <path d="M44,-62 L74,-96 L92,-90 L78,-62 Z" fill="#8a5a2b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-56,-58 q-26,6 -30,30" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <rect x={-14} y={-118} width={30} height={48} rx={8} fill={coat} stroke={INK} strokeWidth={5} />
      <circle cx={2} cy={-132} r={16} fill="#d9a066" stroke={INK} strokeWidth={5} />
      <path d="M-16,-138 Q2,-162 20,-138 Z" fill="#7a3b2b" stroke={INK} strokeWidth={4} />
      {banner ? (
        <g>
          <line x1={-18} y1={-80} x2={-18} y2={-210} stroke={INK} strokeWidth={6} />
          <path d={`M-18,-210 L${40 + g},-${196 + g / 2} L-18,-170 Z`} fill={banner} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

/** A fortified gate in a wall at (x, y) ground; `open` 0..1 swings its doors. */
export const Gate: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => {
  const o = Math.max(0, Math.min(1, open));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-260} y={-120} width={520} height={120} fill="#b89470" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={-260 + i * 40} y={-138} width={22} height={20} fill="#b89470" stroke={INK} strokeWidth={4} />)}
      <rect x={-110} y={-230} width={220} height={230} fill="#c9a77a" stroke={INK} strokeWidth={6} />
      <path d="M-140,-228 L0,-300 L140,-228 Z" fill="#3a5f4a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-70,0 L-70,-110 Q0,-170 70,-110 L70,0 Z" fill="#2a1d14" stroke={INK} strokeWidth={5} />
      <g transform={`translate(-70 0) scale(${1 - 0.85 * o} 1)`}><path d="M0,0 L0,-110 Q35,-150 70,-142 L70,0 Z" fill="#7a3b1e" stroke={INK} strokeWidth={5} /></g>
      <g transform={`translate(70 0) scale(${-(1 - 0.85 * o)} 1)`}><path d="M0,0 L0,-110 Q35,-150 70,-142 L70,0 Z" fill="#7a3b1e" stroke={INK} strokeWidth={5} /></g>
    </g>
  );
};

/** A gold crown at (x, y), size s, dropping in with `k`. */
export const Crown: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <Glow x={0} y={-30} r={110} color="#fff2b0" o={0.6} />
      <path d="M-70,0 L-80,-80 L-40,-40 L0,-95 L40,-40 L80,-80 L70,0 Z" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-72} y={-8} width={144} height={22} fill="#e0b52e" stroke={INK} strokeWidth={6} />
      {[-40, 0, 40].map((cx) => <circle key={cx} cx={cx} cy={3} r={7} fill="#c0392b" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};

/** An open-pit mine at (x, y): terraced rings sinking in as `k` goes 0 → 1, glittering ore piled on `ore`. */
export const MinePit: React.FC<{ x: number; y: number; r?: number; k?: number; ore?: number; t?: number }> = ({ x, y, r = 150, k = 1, ore = 0, t = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const rings = [1, 0.78, 0.56, 0.36, 0.18];
  return (
    <g>
      {rings.map((f, i) => <ellipse key={i} cx={x} cy={y + i * 6 * q} rx={r * f * q} ry={r * f * 0.5 * q} fill={["#c9a77a", "#b08a62", "#94704e", "#7a5a3e", "#5c4330"][i]} stroke={INK} strokeWidth={4} />)}
      {ore > 0 ? Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2, rr = r * 0.95;
        const ox = x + Math.cos(a) * rr * 1.08, oy = y + Math.sin(a) * rr * 0.55 - 10;
        const sz = 16 + (i % 3) * 6;
        return (
          <g key={i} opacity={Math.min(1, ore * 2)} transform={`translate(${ox} ${oy - (1 - Math.min(1, ore)) * 60}) scale(${Math.min(1, ore)})`}>
            <polygon points={`0,${-sz} ${sz},0 0,${sz * 0.7} ${-sz},0`} fill={i % 2 ? "#7fd1c7" : "#b9a6e0"} stroke={INK} strokeWidth={3} />
            <circle cx={-sz * 0.3} cy={-sz * 0.3} r={3 + 2 * Math.abs(Math.sin(t / 5 + i))} fill="#ffffff" />
          </g>
        );
      }) : null}
    </g>
  );
};

/** A smartphone at (x, y) (centre), size s; `lit` lights its screen. */
export const Phone: React.FC<{ x: number; y: number; s?: number; k?: number; lit?: number }> = ({ x, y, s = 1, k = 1, lit = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * q})`}>
      <rect x={-75} y={-140} width={150} height={280} rx={24} fill="#1b1b2a" stroke={INK} strokeWidth={6} />
      <rect x={-64} y={-124} width={128} height={240} rx={12} fill={lit > 0 ? "#7fd1c7" : "#2c3550"} opacity={0.4 + 0.6 * Math.min(1, lit)} />
      <rect x={-20} y={-134} width={40} height={6} rx={3} fill="#555" />
    </g>
  );
};

/** A speech bubble with a few dots at (x, y), popping with `k`. */
export const Bubble: React.FC<{ x: number; y: number; k?: number; s?: number }> = ({ x, y, k = 1, s = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * q})`}>
      <path d="M-110,-70 h220 a30,30 0 0 1 30,30 v80 a30,30 0 0 1 -30,30 h-140 l-40,40 l6,-40 h-46 a30,30 0 0 1 -30,-30 v-80 a30,30 0 0 1 30,-30 z" fill="#ffffff" stroke={INK} strokeWidth={6} />
      {[-60, 0, 60].map((cx) => <circle key={cx} cx={cx} cy={0} r={16} fill="#1b1b2a" />)}
    </g>
  );
};

/** The far side of the wall: a band from the wall's line north to 43°N, hatched amber, painted in with `k`. */
export const FAR_SIDE: LL[] = [...WALL, [121.5, 40.6], [121.5, 43.0], [96.5, 43.0], [96.5, 40.2]];
export const FarSide: React.FC<{ k?: number; o?: number; color?: string; t?: number }> = ({ k = 1, o = 0.5, color = "#f0a830", t = 0 }) => {
  const L = useLine(FAR_SIDE);
  if (k <= 0 || !L.d) return null;
  const q = Math.min(1, k);
  const xs = L.xy.map((p) => p[0]), ys = L.xy.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const id = "farside-clip";
  const lines: React.ReactNode[] = [];
  for (let x = x0 - (y1 - y0); x < x1; x += 34) lines.push(<line key={x} x1={x + (t % 34)} y1={y1} x2={x + (t % 34) + (y1 - y0)} y2={y0} />);
  return (
    <g opacity={o * q}>
      <defs><clipPath id={id}><path d={L.d + " Z"} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x0} y={y0 + (y1 - y0) * (1 - q)} width={x1 - x0} height={(y1 - y0) * q} fill={color} opacity={0.55} />
        <g stroke="#7a4a10" strokeWidth={6} opacity={0.5}>{lines}</g>
      </g>
    </g>
  );
};


// ------------------------------------------------------------------ the wall as a built thing (animator, 2026-12-17)

type XY = [number, number];
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const backOut = (x: number) => { const s = 1.9; const u = x - 1; return 1 + (s + 1) * u * u * u + s * u * u; };

/** Points every `step` px along a screen polyline. */
export const resample = (xy: XY[], step: number): XY[] => {
  if (xy.length < 2) return xy;
  const out: XY[] = [xy[0]!];
  let carry = 0;
  for (let i = 0; i < xy.length - 1; i++) {
    const a = xy[i]!, b = xy[i + 1]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let d = step - carry;
    while (d <= l) { out.push([a[0] + (b[0] - a[0]) * (d / l), a[1] + (b[1] - a[1]) * (d / l)]); d += step; }
    carry = l - (d - step);
  }
  out.push(xy[xy.length - 1]!);
  return out;
};
const poly = (a: XY[]) => a.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");


/** The wall's ground on its crests: the screen path resampled and lifted by a mountain profile. */
export const wallGeom = (xy: XY[], sc: number, amp: number, seed: string, hills = 1) => {
  const r = rng(seed);
  const phase = r() * 6, phase2 = r() * 6;
  const step = 14 * sc;
  const base = resample(xy, step);
  const n = base.length;
  const prof = (i: number) => {
    const x = (i * step) / sc;
    // sharp peaks, rounded saddles: the crests the wall really rides
    return 0.25 + 0.5 * (1 - Math.abs(Math.sin(x / 150 + phase))) + 0.25 * (1 - Math.abs(Math.sin(x / 61 + phase2)));
  };
  const hk = c01(hills);
  const crest: XY[] = base.map((p, i) => [p[0], p[1] - amp * sc * prof(i) * (0.35 + 0.65 * hk)]);
  return { base, crest, step, n, phase2, hk };
};
/** The point on the wall's walkway `q` (0..1) of the way along it. */
export const wallTopAt = (xy: XY[], sc: number, amp: number, seed: string, q: number): XY => {
  const { crest, n } = wallGeom(xy, sc, amp, seed);
  const f = c01(q) * (n - 1), i = Math.floor(f), u = f - i;
  const a = crest[i]!, b = crest[Math.min(n - 1, i + 1)]!;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 46 * sc];
};

/**
 * The Great Wall as a built thing on mountain crests, in screen px along `xy` (west to east): two ranges of shaded
 * mountains (`hills` raises them), the wall's front face, walkway and merlons riding the crest, watchtowers with arched
 * windows rising one after another with an overshoot (`k`), their windows lighting in a wave (`lit`), and a red border
 * glowing along the walkway from `redFrom` to `red` (0..1 of the length; `redRev` runs it east to west, with a head).
 * `sc` scales the whole build (1 on a close shot).
 */
export const WallRange: React.FC<{
  xy: XY[]; sc?: number; k?: number; lit?: number; red?: number; redRev?: boolean; redGlow?: number; hills?: number; amp?: number;
  seed?: string; t?: number; towerEvery?: number; stone?: string; front?: string; back?: string; crack?: number; redColor?: string; bare?: boolean;
}> = ({ xy, sc = 1, k = 1, lit = 0, red = 0, redRev = false, redGlow = 0, hills = 1, amp = 120, seed = "wall", t = 0, towerEvery = 9,
  stone = "#c9a77a", front = "#7f9a55", back = "#a9b880", crack = 0, redColor = RED, bare = false }) => {
  if (xy.length < 2) return null;
  const { base, crest, step, n, phase2, hk } = wallGeom(xy, sc, amp, seed, hills);
  const H = 46 * sc;                     // wall height
  const rise = (i: number) => backOut(c01((k * 1.35 - (i / n) * 0.35) / 1 * 1)) ;
  const top: XY[] = crest.map((p, i) => [p[0], p[1] - H * Math.min(1.08, Math.max(0, rise(i)))]);
  const depth = 300 * sc;
  const gid = `wr-${seed}`;
  // back range: lighter, higher, offset
  const backCrest: XY[] = base.map((p, i) => [p[0], p[1] - amp * sc * (0.9 + 0.5 * Math.sin(((i * step) / sc) / 150 + phase2 + 1.3)) * (0.3 + 0.7 * hk) - 70 * sc]);
  const range = (c: XY[]) => `${poly(c)} L${c[n - 1]![0]},${c[n - 1]![1] + depth} L${c[0]![0]},${c[0]![1] + depth} Z`;
  // shade strips: lit west faces, dark east faces between peaks
  const faces: React.ReactNode[] = [];
  for (let i = 1; i < n - 1; i++) {
    const up = crest[i]![1] < crest[i - 1]![1];
    if (!up) {
      const [x0, y0] = crest[i - 1]!, [x1, y1] = crest[i]!;
      faces.push(<path key={i} d={`M${x0},${y0} L${x1},${y1} L${x1 + 30 * sc},${y1 + 140 * sc} L${x0 + 30 * sc},${y0 + 140 * sc} Z`} fill={INK} opacity={0.1} />);
    }
  }
  const wallFace = `${poly(top)} L${[...crest].reverse().map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")} Z`;
  // merlons every other sample
  const merlons: React.ReactNode[] = [];
  for (let i = 0; i < n; i += 2) {
    const q = rise(i);
    if (q < 0.6) continue;
    const [x, y] = top[i]!;
    merlons.push(<rect key={i} x={x - 5 * sc} y={y - 13 * sc} width={10 * sc} height={14 * sc} fill={stone} stroke={INK} strokeWidth={2.5 * sc + 1} />);
  }
  // towers
  const towers: React.ReactNode[] = [];
  for (let i = 3; i < n - 2; i += towerEvery) {
    const q = Math.max(0, rise(i));
    if (q <= 0.02) continue;
    const [x, y] = crest[i]!;
    const tw = 54 * sc, th = 96 * sc * Math.min(1.1, q);
    const on = c01(lit * (n / towerEvery + 2) - i / towerEvery);
    towers.push(
      <g key={`t${i}`}>
        {on > 0 ? <Glow x={x} y={y - th * 0.55} r={70 * sc} color="#ffd27a" o={0.75 * on} /> : null}
        <rect x={x - tw / 2} y={y - th} width={tw} height={th} fill={stone} stroke={INK} strokeWidth={4 * sc + 1} />
        <rect x={x - tw / 2} y={y - th} width={tw * 0.32} height={th} fill={INK} opacity={0.12} />
        {[-1, 0, 1].map((j) => <rect key={j} x={x + j * tw * 0.36 - 7 * sc} y={y - th - 14 * sc} width={14 * sc} height={15 * sc} fill={stone} stroke={INK} strokeWidth={2.5 * sc + 1} />)}
        <path d={`M${x - 9 * sc},${y - th * 0.3} L${x - 9 * sc},${y - th * 0.58} Q${x},${y - th * 0.72} ${x + 9 * sc},${y - th * 0.58} L${x + 9 * sc},${y - th * 0.3} Z`}
          fill={on > 0.5 ? "#ffd84a" : "#3a2a1e"} stroke={INK} strokeWidth={2 * sc + 1} />
        <line x1={x - tw / 2} y1={y - th * 0.82} x2={x + tw / 2} y2={y - th * 0.82} stroke="#e8d2a8" strokeWidth={3 * sc} opacity={0.8} />
      </g>,
    );
  }
  // the red border on the walkway
  const R = c01(red);
  let redPath = "";
  let head: XY | null = null;
  if (R > 0) {
    const m = Math.max(2, Math.round(n * R));
    const seg = redRev ? top.slice(n - m) : top.slice(0, m);
    const lifted = seg.map((p): XY => [p[0], p[1] - 4 * sc]);
    redPath = poly(lifted);
    head = R < 1 ? (redRev ? lifted[0]! : lifted[lifted.length - 1]!) : null;
  }
  const crackX = crack > 0 ? top[Math.round(n * 0.62)] : undefined;
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stopColor={front} stopOpacity={1} /><stop offset="1" stopColor={front} stopOpacity={0} /></linearGradient>
        <linearGradient id={`${gid}-b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.4" stopColor={back} stopOpacity={1} /><stop offset="1" stopColor={back} stopOpacity={0} /></linearGradient>
        <linearGradient id={`${gid}-h`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.1" stopColor="#fff" stopOpacity={1} /><stop offset="0.9" stopColor="#fff" stopOpacity={1} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <mask id={`${gid}-m`} maskContentUnits="objectBoundingBox"><rect x={0} y={0} width={1} height={1} fill={`url(#${gid}-h)`} /></mask>
      </defs>
      {bare ? null : <><g mask={`url(#${gid}-m)`}>
      <path d={range(backCrest)} fill={`url(#${gid}-b)`} opacity={0.95 * (0.4 + 0.6 * hk)} />
      <path d={poly(backCrest)} fill="none" stroke={INK} strokeWidth={4 * sc + 1} opacity={0.8 * (0.4 + 0.6 * hk)} />
      <path d={range(crest)} fill={`url(#${gid}-f)`} />
      </g>
      <path d={poly(crest)} fill="none" stroke={INK} strokeWidth={5 * sc + 1} strokeLinejoin="round" />
      {faces}
      <path d={poly(crest.map((p): XY => [p[0], p[1] + 26 * sc]))} fill="none" stroke="#a6c07a" strokeWidth={10 * sc} opacity={0.6} strokeLinecap="round" /></>}
      <path d={wallFace} fill={stone} stroke={INK} strokeWidth={4 * sc + 1} strokeLinejoin="round" />
      <path d={poly(crest.map((p, i): XY => [p[0], (p[1] + top[i]![1]) / 2]))} fill="none" stroke="#a88660" strokeWidth={3 * sc} opacity={0.8} />
      <path d={poly(top)} fill="none" stroke="#e8d2a8" strokeWidth={7 * sc} strokeLinecap="round" />
      {merlons}
      {redPath ? (
        <g>
          <path d={redPath} fill="none" stroke="#ffb0a0" strokeWidth={34 * sc + 10 * redGlow} opacity={0.35 + 0.3 * redGlow + 0.1 * Math.sin(t / 6)} strokeLinecap="round" strokeLinejoin="round" />
          <path d={redPath} fill="none" stroke={INK} strokeWidth={13 * sc + 7} strokeLinecap="round" strokeLinejoin="round" />
          <path d={redPath} fill="none" stroke={redColor} strokeWidth={9 * sc + 5} strokeLinecap="round" strokeLinejoin="round" />
          {head ? <g><Glow x={head[0]} y={head[1]} r={60 * sc + 20} color="#ffe2b0" o={0.95} /><circle cx={head[0]} cy={head[1]} r={12 * sc + 4} fill="#ffffff" stroke={INK} strokeWidth={3} /></g> : null}
        </g>
      ) : null}
      {towers}
      {crackX && crack > 0 ? (
        <path d={`M${crackX[0] - 6},${crackX[1] - 30 * sc} l14,${26 * sc} l-12,${22 * sc} l16,${30 * sc} l-10,${26 * sc}`} fill="none" stroke={INK} strokeWidth={6 * sc + 2}
          strokeDasharray="400" strokeDashoffset={400 * (1 - c01(crack))} strokeLinecap="round" />
      ) : null}
    </g>
  );
};

/** `WallRange` along a [lon, lat] line on the map. */
export const WallOn: React.FC<Omit<React.ComponentProps<typeof WallRange>, "xy"> & { via: LL[] }> = ({ via, ...rest }) => {
  const L = useLine(via);
  return <WallRange xy={L.xy} {...rest} />;
};

/** A city skyline standing on (x, y): blocks and a gate-tower roof in the middle, rising one after another with `k`, windows twinkling. */
export const Skyline: React.FC<{ x: number; y: number; s?: number; k?: number; t?: number; seed?: string; w?: number }> = ({ x, y, s = 1, k = 1, t = 0, seed = "city", w = 560 }) => {
  if (k <= 0) return null;
  const r = rng(seed);
  const n = 9;
  const blocks = Array.from({ length: n }, (_, i) => ({ bx: -w / 2 + (i + 0.5) * (w / n), bh: 90 + r() * 170, bw: w / n * (0.8 + r() * 0.3), c: ["#e8e0cf", "#d7cdb8", "#f2ead8"][i % 3]! }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={w * 0.58} ry={26} fill={INK} opacity={0.25 * c01(k)} />
      {blocks.map((b, i) => {
        if (i === 4) return null;
        const q = backOut(c01(k * 1.6 - (Math.abs(i - 4) / 4) * 0.6));
        if (q <= 0) return null;
        const h = b.bh * q;
        return (
          <g key={i}>
            <rect x={b.bx - b.bw / 2} y={-h} width={b.bw} height={h} fill={b.c} stroke={INK} strokeWidth={5} />
            {Array.from({ length: Math.floor(h / 34) }, (_, j) => (
              <rect key={j} x={b.bx - 10} y={-h + 18 + j * 34} width={20} height={14} fill={Math.sin(t / 9 + i * 2 + j) > 0.6 ? "#ffd84a" : "#6c7a99"} />
            ))}
          </g>
        );
      })}
      {(() => {
        const q = backOut(c01(k * 1.6));
        if (q <= 0) return null;
        return (
          <g transform={`scale(1 ${Math.max(0.001, q)})`}>
            <rect x={-95} y={-120} width={190} height={120} fill="#c0392b" stroke={INK} strokeWidth={6} />
            <path d="M-50,0 L-50,-60 Q0,-95 50,-60 L50,0 Z" fill="#5a2418" stroke={INK} strokeWidth={5} />
            <path d="M-140,-118 Q-70,-150 0,-190 Q70,-150 140,-118 Z" fill="#e0a92e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={-80} y={-150} width={160} height={28} fill="#c0392b" stroke={INK} strokeWidth={5} />
            <path d="M-110,-148 Q0,-215 110,-148 Q0,-180 -110,-148 Z" fill="#e0a92e" stroke={INK} strokeWidth={5} />
          </g>
        );
      })()}
    </g>
  );
};

/** The wall's latitude at a longitude (on its simplified line). */
export const wallLatAt = (lon: number): number => {
  if (lon <= WALL[0]![0]) return WALL[0]![1];
  for (let i = 0; i < WALL.length - 1; i++) {
    const a = WALL[i]!, b = WALL[i + 1]!;
    if (lon >= a[0] && lon <= b[0]) return a[1] + ((b[1] - a[1]) * (lon - a[0])) / Math.max(1e-6, b[0] - a[0]);
  }
  return WALL[WALL.length - 1]![1];
};

/**
 * The land itself, so a close frame is never flat colour: on the China side of the wall, trees, low hills and
 * village roofs; on the far side, steppe grass and grazing sheep. Placed on a [lon, lat] grid (deterministic, moves
 * with the map), each thing swaying or grazing a little; `k` grows them in from the wall outward, `sc` sizes them.
 */
export const Land: React.FC<{ box: [number, number, number, number]; step?: number; sc?: number; k?: number; t?: number; far?: boolean; near?: boolean }> = ({
  box, step = 0.55, sc = 1, k = 1, t = 0, far = true, near = true,
}) => {
  const at = useAt();
  if (k <= 0) return null;
  const [lon0, lat0, lon1, lat1] = box;
  const out: React.ReactNode[] = [];
  const r = rng("land");
  for (let lon = lon0; lon <= lon1; lon += step) for (let lat = lat0; lat <= lat1; lat += step * 0.8) {
    const jx = r(), jy = r(), kind = r();
    const L: LL = [lon + (jx - 0.5) * step * 0.8, lat + (jy - 0.5) * step * 0.6];
    const wl = wallLatAt(L[0]);
    const north = L[1] > wl + 0.3, south = L[1] < wl - 0.35;
    if (!(north && far) && !(south && near)) continue;
    if (north && L[1] > 43.2) continue;
    const xy = at(L);
    if (!xy || xy[0] < -60 || xy[0] > 1140 || xy[1] < -60 || xy[1] > 1420) continue;   // never under the captions
    const [x, y] = xy;
    const q = c01(k * 1.4 - Math.abs(L[1] - wl) * 0.15);
    if (q <= 0) continue;
    const g = backOut(q) * sc;
    const sway = Math.sin(t / 14 + lon * 3 + lat * 5) * 3;
    const key = `${lon.toFixed(2)},${lat.toFixed(2)}`;
    if (south) {
      if (kind < 0.5) out.push(
        <g key={key} transform={`translate(${x} ${y}) scale(${g})`}>
          <ellipse cx={0} cy={2} rx={26} ry={7} fill={INK} opacity={0.2} />
          <rect x={-4} y={-30} width={8} height={30} fill="#6b4a2a" stroke={INK} strokeWidth={3} />
          <circle cx={sway} cy={-44} r={24} fill="#5f8f45" stroke={INK} strokeWidth={4} />
          <circle cx={sway - 7} cy={-51} r={8} fill="#86b45e" />
        </g>);
      else if (kind < 0.78) out.push(
        <g key={key} transform={`translate(${x} ${y}) scale(${g})`}>
          <path d="M-60,0 Q-20,-46 10,-30 Q40,-52 64,0 Z" fill="#c98a5a" stroke={INK} strokeWidth={4} opacity={0.9} />
          <path d="M-26,-26 Q-6,-38 12,-28" fill="none" stroke="#e8b48a" strokeWidth={5} />
        </g>);
      else out.push(
        <g key={key} transform={`translate(${x} ${y}) scale(${g})`}>
          <ellipse cx={0} cy={2} rx={40} ry={8} fill={INK} opacity={0.2} />
          <rect x={-30} y={-26} width={34} height={26} fill="#f4e9cf" stroke={INK} strokeWidth={3} />
          <path d="M-38,-24 Q-13,-40 12,-24 Z" fill="#3a5f4a" stroke={INK} strokeWidth={3} />
          <rect x={8} y={-20} width={26} height={20} fill="#efe2c4" stroke={INK} strokeWidth={3} />
          <path d="M2,-18 Q21,-32 40,-18 Z" fill="#8c3b2b" stroke={INK} strokeWidth={3} />
        </g>);
    } else {
      if (kind < 0.62) out.push(
        <g key={key} transform={`translate(${x} ${y}) scale(${g})`} fill="none" stroke="#c9b25a" strokeWidth={5} strokeLinecap="round">
          <path d={`M-14,0 q${-4 + sway},-18 ${-8 + sway},-26`} /><path d={`M0,0 q${sway},-22 ${2 + sway},-34`} /><path d={`M14,0 q${4 + sway},-16 ${10 + sway},-24`} />
        </g>);
      else {
        const graze = Math.sin(t / 9 + lon * 7) > 0.3 ? 6 : 0;
        out.push(
          <g key={key} transform={`translate(${x} ${y}) scale(${g})`}>
            <ellipse cx={0} cy={3} rx={26} ry={6} fill={INK} opacity={0.2} />
            <line x1={-12} y1={-6} x2={-12} y2={2} stroke={INK} strokeWidth={4} /><line x1={12} y1={-6} x2={12} y2={2} stroke={INK} strokeWidth={4} />
            <ellipse cx={0} cy={-14} rx={22} ry={14} fill="#f6f1e6" stroke={INK} strokeWidth={3} />
            <ellipse cx={22} cy={-16 + graze} rx={8} ry={7} fill="#3a3030" />
          </g>);
      }
    }
  }
  return <g>{out}</g>;
};

const props = { Map, On, Line, Battlements, Star, QMark, Splash, mix };
export default props;
