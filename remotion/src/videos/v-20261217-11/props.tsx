// Shared pieces for v-20261217-11 ("Why are there four countries called Guinea?", device: paint and wrap). The
// channel's vintage map: three Guineas on Africa's Atlantic coast (Guinea, Guinea-Bissau, Equatorial Guinea) and
// Papua New Guinea north of Australia, each in its flag, GUINEA signs on them, a dotted line across the world,
// a Spanish galleon of the 1540s, a sailor.
import React from "react";
import { Ball, INK, Limb } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const GOLD = "#ffd84a";
export const FR_BLUE = "#2b4fa3", PT_GREEN = "#1f7a3a", ES_RED = "#c8312b";

export const GN = "Guinea", GB = "Guinea-Bissau", GQ = "Eq. Guinea", PG = "Papua New Guinea";

/** Places [lon, lat]. */
export const GN_C: LL = [-10.9, 10.4];
export const CONAKRY: LL = [-13.7, 9.55];
export const GB_C: LL = [-14.9, 12.0];
export const BISSAU: LL = [-15.6, 11.86];
export const GQ_C: LL = [10.4, 1.6];
export const PG_C: LL = [145.5, -6.3];
export const NG_NORTH: LL = [139.5, -2.2]; // New Guinea's north coast, where Ortiz de Retes sailed in 1545
export const AU_C: LL = [134, -24];

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

/** A camera flight from `a` to `b` (k 0 → 1, eased): it rises (zooms out by `dip` at the middle) and comes down,
 * so a long pan never slides the map past at full size. */
export const fly = (a: Frame, b: Frame, k: number, dip = 1): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * q0 * (q0 * (q0 * 6 - 15) + 10);
  const ls = Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * q - Math.log(dip) * Math.sin(Math.PI * q);
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q], scale: Math.exp(ls) };
};

/** Frames used across the beats. */
export const TWO_GUINEAS: Frame = { center: [-12.6, 10.4], scale: 4300 };   // Guinea and Guinea-Bissau side by side, big
export const COAST_WIDE: Frame = { center: [-2.8, 6.2], scale: 1750 };      // the whole Guinea Coast, all three in frame
export const ATLANTIC_4TH: LL = [-13, -3];                                  // the open sea where the hook's fourth sign stands
export const WEST_AFRICA: Frame = { center: [-2.6, 7.4], scale: 1500 };   // all three Guineas and their signs clear of both edges
export const COAST: Frame = { center: [-2.6, 6.8], scale: 1560 };
export const WORLD: Frame = { center: [65, 4], scale: 330 };
export const PACIFIC: Frame = { center: [146, -5.5], scale: 2700 };
export const NEW_GUINEA: Frame = { center: [143, -5], scale: 2100 };
export const GUINEA_CLOSE: Frame = { center: [-12, 10.3], scale: 4300 };
export const BISSAU_CLOSE: Frame = { center: [-15, 11.8], scale: 5600 };
export const EQG_CLOSE: Frame = { center: [10.2, 1.8], scale: 4600 };
export const NORTH_COAST: Frame = { center: [141, -3.6], scale: 3600 };

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ t: number; o?: number }> = ({ t, o = 0.3 }) => {
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The vintage political map framed at `f`. */
export const Map: React.FC<{ f: Frame; t: number; colors?: Record<string, Fill>; marks?: number; detail?: "50m" | "110m"; children?: React.ReactNode }> = ({
  f, t, colors = {}, marks = 0.3, detail, children,
}) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.3} sea={SEA}
    detail={detail ?? (f.scale > 2500 ? "50m" : "110m")} colors={colors}>
    {marks > 0 ? <SeaMarks t={t} o={marks} /> : null}
    {children}
  </WorldMap>
);

/** A Guinea in its flag (and its trace), by Natural Earth name. */
export const flagFill = (name: string, o: Partial<Fill> = {}): Fill => ({
  fill: name === PG ? "#ce1126" : name === GQ ? "#3e9a00" : name === GB ? "#ce1126" : "#ce1126", k: 1, flag: name, ...o,
});

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A dotted great line between two places on the map, drawn up to `k`, with a glowing head. */
export const Dotted: React.FC<{ a: LL; b: LL; k: number; color?: string; width?: number; bend?: number; head?: (x: number, y: number) => React.ReactNode }> = ({ a, b, k, color = GOLD, width = 12, bend = -0.18, head: rider }) => {
  const at = useAt();
  const p0 = at(a), p1 = at(b);
  if (!p0 || !p1) return null;
  if (k <= 0) return rider ? <>{rider(p0[0], p0[1])}</> : null;
  const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const cx = mx - dy * bend, cy = my + dx * bend;
  const n = 60, kk = Math.min(1, k);
  const pts: [number, number][] = [];
  for (let i = 0; i <= n * kk; i++) {
    const u = i / n;
    pts.push([(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * cx + u * u * p1[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * cy + u * u * p1[1]]);
  }
  if (pts.length < 2) return rider ? <>{rider(p0[0], p0[1])}</> : null;
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const head = pts[pts.length - 1]!;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeDasharray={`2 ${width * 2.2}`} opacity={0.6} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`2 ${width * 2.2}`} />
      {kk < 1 ? <circle cx={head[0]} cy={head[1]} r={width * 1.3} fill={color} stroke={INK} strokeWidth={4} /> : null}
      {rider ? rider(head[0], head[1]) : null}
    </g>
  );
};

/** A big question mark dropping in on `k`, bobbing. */
export const QMark: React.FC<{ x: number; y: number; k: number; t: number; size?: number }> = ({ x, y, k, t, size = 200 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -280;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#1b1b2a" opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={GOLD} stroke="#1b1b2a" strokeWidth={8}>?</text>
    </g>
  );
};

/** A flag on a pole planted into the map, dropping in on `k`; `children(x, y, w, h)` draws the flag. */
export const Planted: React.FC<{ x: number; y: number; k?: number; size?: number; rise?: number; children: (x: number, y: number, w: number, h: number) => React.ReactNode; t: number }> = ({ x, y, k = 1, size = 1, rise = 1, children, t }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -160;
  const pole = 190 * size, fw = 120 * size, fh = 80 * size;
  const wav = Math.sin(t / 6) * 3;
  const fy = y - fh - (pole - fh) * Math.max(0, Math.min(1, rise));
  return (
    <g transform={`translate(0 ${drop})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={x} cy={y + 4} rx={22 * size} ry={7 * size} fill={INK} opacity={0.3} />
      <line x1={x} y1={y} x2={x} y2={y - pole} stroke={INK} strokeWidth={10 * size} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - pole} stroke="#8a5a2b" strokeWidth={5 * size} strokeLinecap="round" />
      <Ball x={x} y={y - pole - 6 * size} r={8 * size} fill={GOLD} />
      <g transform={`translate(${x + 3} ${fy + wav}) skewY(${wav})`}>
        <rect x={-2} y={-2} width={fw + 4} height={fh + 4} fill={INK} />
        {children(0, 0, fw, fh)}
      </g>
    </g>
  );
};

/** A Spanish galleon of the 1540s seen from the side: hull, three masts, square sails, a red-and-gold pennant. */
export const Galleon: React.FC<{ x: number; y: number; s?: number; t?: number; dir?: 1 | -1 }> = ({ x, y, s = 1, t = 0, dir = 1 }) => {
  const sway = Math.sin(t / 10) * 2.5;
  const fill = 1 + Math.sin(t / 14) * 0.06;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 8) * 5}) rotate(${sway}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={34} rx={150} ry={14} fill="#ffffff" opacity={0.35} />
      <path d="M -140 -10 L 130 -10 L 150 -40 L 160 -36 L 120 30 L -110 30 L -150 -30 Z" fill="#7a4a24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -150 -30 L -150 -62 L -96 -62 L -96 -10 Z" fill="#8f5a2e" stroke={INK} strokeWidth={5} />
      <rect x={-130} y={2} width={240} height={8} fill="#c99a3a" />
      {[-70, 10, 85].map((mx, i) => {
        const h = i === 1 ? 210 : 160;
        return (
          <g key={mx}>
            <Limb a={[mx, -10]} b={[mx, -10 - h]} w={8} color="#5a3a1a" sw={2} />
            <path d={`M ${mx - 48} ${-30 - h * 0.35} Q ${mx} ${-30 - h * 0.35 + 20 * fill} ${mx + 48} ${-30 - h * 0.35} L ${mx + 44} ${-20 - h * 0.08} Q ${mx} ${-6 - h * 0.08 + 16 * fill} ${mx - 44} ${-20 - h * 0.08} Z`} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
            <path d={`M ${mx - 34} ${-14 - h * 0.92} Q ${mx} ${-14 - h * 0.92 + 14 * fill} ${mx + 34} ${-14 - h * 0.92} L ${mx + 30} ${-26 - h * 0.48} Q ${mx} ${-16 - h * 0.48 + 10 * fill} ${mx - 30} ${-26 - h * 0.48} Z`} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
            {i === 1 ? <path d={`M ${mx} ${-10 - h} l 46 ${8 + sway} l -46 10 Z`} fill={ES_RED} stroke={INK} strokeWidth={3} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** A thought bubble with its tail pointing down-left; `children` drawn inside a w × h box at (x, y). */
export const Thought: React.FC<{ x: number; y: number; w: number; h: number; k: number; tail: [number, number]; children: React.ReactNode }> = ({ x, y, w, h, k, tail, children }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const cx = x + w / 2, cy = y + h / 2;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * q}) translate(${-cx} ${-cy})`}>
      <circle cx={tail[0]} cy={tail[1]} r={14} fill="#fffaf0" stroke={INK} strokeWidth={5} />
      <circle cx={(tail[0] * 2 + x + w * 0.2) / 3} cy={(tail[1] * 2 + y + h) / 3} r={22} fill="#fffaf0" stroke={INK} strokeWidth={5} />
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={60} fill="#fffaf0" stroke={INK} strokeWidth={7} />
      <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`} overflow="hidden">
        <rect x={0} y={0} width={w} height={h} rx={46} fill={SEA} />
        {children}
      </svg>
    </g>
  );
};

/** Africa's Atlantic shore from Guinea-Bissau round the bulge to Equatorial Guinea: the old Guinea Coast. */
export const GUINEA_COAST: LL[] = [[-16.6, 12.4], [-15.2, 11.0], [-13.6, 9.6], [-12.5, 7.9], [-10.8, 6.6], [-8.3, 4.6], [-5.5, 5.0],
  [-2.5, 4.8], [0.5, 5.8], [2.5, 6.3], [4.5, 6.3], [6.2, 4.3], [8.0, 4.6], [9.4, 3.8], [9.8, 2.0], [9.4, 1.0]];

/** A line along `via`, drawn up to `k`, split into gaps at `breaks` (indexes) as `crack` goes 0 → 1. */
export const CoastLine: React.FC<{ via: LL[]; k: number; color?: string; width?: number; crack?: number; breaks?: number[]; gapPx?: number }> = ({
  via, k, color = GOLD, width = 16, crack = 0, breaks = [], gapPx = 26,
}) => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2 || k <= 0) return null;
  const n = Math.max(2, Math.round(xy.length * Math.min(1, k)));
  const segs: [number, number][][] = [[]];
  xy.slice(0, n).forEach((p, i) => {
    if (breaks.includes(i) && crack > 0) segs.push([]);
    segs[segs.length - 1]!.push(p);
  });
  const gap = crack * gapPx;
  return (
    <g>
      {segs.filter((s) => s.length > 1).map((s, j) => {
        const d = s.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        const dx = (j - 1) * gap * 0.4, dy = (j - 1) * gap * 0.2;
        return (
          <g key={j} transform={`translate(${dx} ${dy})`}>
            <path d={d} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

/** A ballot box with a slip going in; `k` shows it, `slip` 0 → 1 drops the slip into the slot. */
export const BallotBox: React.FC<{ x: number; y: number; k: number; slip: number; s?: number }> = ({ x, y, k, slip, s = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const sy = -150 + 110 * Math.min(1, slip);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * q)})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={6} rx={120} ry={16} fill={INK} opacity={0.25} />
      {slip < 1 ? <rect x={-40} y={sy} width={80} height={100} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={5} /> : null}
      <rect x={-110} y={-160} width={220} height={160} rx={10} fill="#e9e2d0" stroke={INK} strokeWidth={7} />
      <rect x={-110} y={-160} width={220} height={36} rx={8} fill="#cdbf9e" stroke={INK} strokeWidth={6} />
      <rect x={-55} y={-148} width={110} height={12} rx={6} fill={INK} />
    </g>
  );
};

const props = { Map, On, Dotted, QMark, Planted, Galleon, Thought, CoastLine, BallotBox, mix, flagFill };
export default props;
