// Shared pieces for v-20261223-11 ("Can you colour Europe with just three colours?", device: simulate). A flat map of
// Europe coloured in code: `RUN` is the plain "next free crayon" run from Portugal eastward in three colours
// (flat/colouring.ts `stuckAt`, from the Natural Earth land borders), which jams at the first country with no colour
// left; `FULL` is the code's four-colour map of all Europe that keeps the run's colours and gives the jammed country
// the fourth. Nothing here types a result: who gets which colour and where it jams come from the code.
import React from "react";
import { Glow, INK, STROKE } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { Alive } from "../../flat/life";
import { colourMap, landNeighbours, stuckAt } from "../../flat/colouring";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const GOLD = "#ffd84a";
export const RED = "#e5383b";
/** The crayons: three, then the fourth. */
export const COLS = ["#e4572e", "#2e86de", "#3bb273", "#f6c90e"];
export const COL_NAMES = ["red", "blue", "green", "yellow"];

/** The run's order: west to east from Portugal (the order a person colours a map left to right). */
export const ORDER = ["Portugal", "Spain", "Andorra", "France", "Monaco", "Italy", "San Marino", "Vatican", "Switzerland", "Germany",
  "Belgium", "Netherlands", "Luxembourg", "Liechtenstein", "Austria", "Czechia", "Denmark", "United Kingdom", "Ireland", "Iceland",
  "Norway", "Sweden", "Poland", "Slovakia", "Slovenia", "Croatia", "Hungary", "Bosnia and Herz.", "Montenegro", "Serbia", "Albania",
  "Macedonia", "Greece", "Bulgaria", "Romania", "Moldova", "Ukraine", "Lithuania", "Latvia", "Estonia", "Finland", "Belarus", "Russia", "Malta"];
/** Europe as coloured (Kosovo, a disputed area, and Cyprus are left as plain land). */
export const EUROPE = ORDER;
/** Land drawn around it so the map doesn't float. */
const AROUND = ["Turkey", "Kosovo", "Cyprus", "N. Cyprus", "Georgia", "Armenia", "Azerbaijan", "Kazakhstan", "Morocco", "Algeria", "Tunisia", "Libya",
  "Egypt", "Syria", "Iraq", "Iran", "Greenland", "Israel", "Lebanon", "Jordan", "Saudi Arabia", "W. Sahara", "Mauritania", "Mali", "Niger", "Chad", "Sudan"];

export const ADJ = landNeighbours(EUROPE);
export const RUN = stuckAt(EUROPE, 3, ORDER);
/** the country the run jams at, and its coloured neighbours */
export const STUCK = RUN.stuck ?? "Luxembourg";
export const BLOCKERS = RUN.blockers;
export const FULL: Record<string, number> = colourMap(EUROPE, 4, { fixed: { ...RUN.colours, [STUCK]: 3 }, order: ORDER }) ?? { ...RUN.colours, [STUCK]: 3 };
/** the run's countries before the jam, in order */
export const BEFORE = ORDER.slice(0, ORDER.indexOf(STUCK)).filter((c) => c in RUN.colours);
export const AFTER = ORDER.filter((c) => !(c in RUN.colours) && c !== STUCK);

/** Land hops from the jammed country (a breadth-first walk over the land borders): the order the colour wave reaches each
 * country once the fourth crayon is in. Islands the walk can't reach join halfway through. */
export const HOPS: Record<string, number> = (() => {
  const out: Record<string, number> = { [STUCK]: 0 };
  let edge = [STUCK];
  while (edge.length) {
    const next: string[] = [];
    for (const n of edge) for (const b of ADJ[n] ?? []) if (out[b] === undefined) { out[b] = out[n]! + 1; next.push(b); }
    edge = next;
  }
  const max = Math.max(1, ...Object.values(out));
  for (const n of EUROPE) if (out[n] === undefined) out[n] = Math.ceil(max / 2);
  return out;
})();

export const mixF = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

export const IBERIA: Frame = { center: [-5.5, 40.2], scale: 3300 };
export const WEST: Frame = { center: [1.0, 44.5], scale: 2300 };
export const ALPS: Frame = { center: [8.5, 47.5], scale: 2500 };
export const RHINE: Frame = { center: [6.0, 50.0], scale: 4200 };
export const KNOT: Frame = { center: [6.05, 49.72], scale: 17000 };
export const KNOT_CLOSE: Frame = { center: [6.1, 49.76], scale: 23000 };
export const EUROPE_WIDE: Frame = { center: [16, 53], scale: 1050 };
export const EAST: Frame = { center: [30, 54], scale: 1500 };

/** The flat map of Europe framed at `f`, countries coloured by `colors`. */
export const EuroMap: React.FC<{ f: Frame; colors?: Record<string, Fill>; political?: number; h?: number; children?: React.ReactNode }> = ({
  f, colors = {}, political = 0.12, h = 1920, children,
}) => (
  <WorldMap w={1080} h={h} center={f.center} scale={f.scale} kind="flat" look="vintage" political={political} sea={SEA}
    only={[...EUROPE, ...AROUND]} detail="50m" colors={colors}>
    {children}
  </WorldMap>
);

/** Paint fills: each country in `at` gets its colour (`set[name]`) painted in from its middle over `dur` frames from its frame. */
export const fills = (t: number, at: Record<string, number>, set: Record<string, number>, dur = 10, extra: Record<string, Partial<Fill>> = {}): Record<string, Fill> => {
  const out: Record<string, Fill> = {};
  for (const [name, f0] of Object.entries(at)) {
    const ci = set[name];
    if (ci === undefined) continue;
    const q = Math.max(0, Math.min(1, (t - f0) / dur));
    if (q <= 0 && !extra[name]) continue;
    out[name] = { fill: COLS[ci]!, k: 1, paint: q, ...extra[name] };
  }
  for (const [name, e] of Object.entries(extra)) if (!out[name]) out[name] = { fill: e.fill ?? "#f4ead0", k: 1, ...e };
  return out;
};

/** Every country of `names` already painted in its colour from `set`. */
export const solid = (names: string[], set: Record<string, number>, extra: Record<string, Partial<Fill>> = {}): Record<string, Fill> => {
  const out: Record<string, Fill> = {};
  for (const n of names) if (set[n] !== undefined) out[n] = { fill: COLS[set[n]!]!, k: 1, ...extra[n] };
  for (const [name, e] of Object.entries(extra)) if (!out[name]) out[name] = { fill: e.fill ?? "#f4ead0", k: 1, ...e };
  return out;
};

/** Spread `names` evenly over frames a..b (the order they paint in). */
export const spread = (names: string[], a: number, b: number): Record<string, number> => {
  const out: Record<string, number> = {};
  names.forEach((n, i) => { out[n] = a + ((b - a) * i) / Math.max(1, names.length - 1); });
  return out;
};

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** Middles used for the crayon and labels (rough visual centres of each country's mainland). */
export const MID: Record<string, LL> = {
  Portugal: [-8.1, 39.6], Spain: [-3.6, 40.2], Andorra: [1.55, 42.55], France: [2.4, 46.6], Monaco: [7.42, 43.74], Italy: [12.6, 42.8],
  "San Marino": [12.45, 43.94], Vatican: [12.45, 41.9], Switzerland: [8.2, 46.8], Germany: [10.3, 51.1], Belgium: [4.6, 50.6],
  Netherlands: [5.6, 52.2], Luxembourg: [6.1, 49.78], Austria: [14.5, 47.6], Poland: [19.2, 52.1], Russia: [38.0, 56.0],
  Ukraine: [31.2, 49.0], Norway: [9.5, 61.5], Sweden: [15.5, 62.0], Finland: [26.0, 63.0], Greece: [22.0, 39.5], "United Kingdom": [-1.8, 52.8],
};

/** Labels sit off their spot, away from Luxembourg (Belgium and Germany above, France below). */
export const SPOT_DY: Record<string, number> = { France: 55, Belgium: -55, Germany: 0 };

/** Where the knot's neighbours are labelled on the close shots (inside the frame of KNOT). */
export const SPOT: Record<string, LL> = { France: [5.45, 49.02], Belgium: [5.15, 50.3], Germany: [6.8, 49.72] };

/** A giant wax crayon, its tip at (x, y), pointing down-left at `tilt` degrees; `col` its colour; `snap` 0..1 breaks it. */
export const Crayon: React.FC<{ x: number; y: number; col: string; s?: number; tilt?: number; k?: number; snap?: number; hit?: number; seed?: string }> = ({
  x, y, col, s = 1, tilt = 35, k = 1, snap = 0, hit, seed = "crayon",
}) => {
  if (k <= 0) return null;
  const L = 330 * s, W = 64 * s, tip = 70 * s;
  const sn = Math.max(0, Math.min(1, snap));
  return (
    <Alive x={x} y={y} k={1} hit={hit} seed={seed} shadow={0}>
      <g transform={`translate(${x} ${y}) rotate(${tilt}) translate(0 ${(1 - Math.min(1, k)) * -400})`} opacity={Math.min(1, k * 2)}>
        {/* shadow */}
        <g transform={`translate(${14 * s} ${10 * s})`} opacity={0.22}>
          <path d={`M0,0 L${-W / 2},${-tip} L${-W / 2},${-tip - L} L${W / 2},${-tip - L} L${W / 2},${-tip} Z`} fill={INK} />
        </g>
        {/* the tip */}
        <g transform={`translate(${-sn * 40 * s} ${sn * 30 * s}) rotate(${-sn * 60})`}>
          <path d={`M0,0 L${-W / 2},${-tip} L${W / 2},${-tip} Z`} fill={col} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d={`M0,0 L${-W / 6},${-tip * 0.75} L${W / 8},${-tip * 0.8} Z`} fill="#ffffff" opacity={0.25} />
        </g>
        {/* the body and its paper wrapper */}
        <g transform={`translate(0 ${-sn * 14 * s})`}>
          <rect x={-W / 2} y={-tip - L} width={W} height={L} rx={10 * s} fill={col} stroke={INK} strokeWidth={STROKE} />
          <rect x={-W / 2} y={-tip - L * 0.78} width={W} height={L * 0.62} fill="#f4ecd8" stroke={INK} strokeWidth={STROKE * 0.8} />
          <rect x={-W / 2} y={-tip - L * 0.7} width={W} height={L * 0.07} fill={col} opacity={0.9} />
          <rect x={-W / 2} y={-tip - L * 0.27} width={W} height={L * 0.07} fill={col} opacity={0.9} />
          <rect x={-W / 2 + 8 * s} y={-tip - L + 10 * s} width={W * 0.22} height={L - 20 * s} rx={6 * s} fill="#ffffff" opacity={0.22} />
        </g>
      </g>
    </Alive>
  );
};

/** A chalk blackboard sign hung at the top of the frame: `slots` crayon slots, `n` filled (fractional = the next popping in),
 * `cross` 0..1 a red cross over two matching swatches (the rule), `tick` 0..1 a chalk tick, `empty` 0..1 the crayons gone. */
export const Board: React.FC<{ x?: number; y?: number; slots?: number; n?: number; cross?: number; tick?: number; empty?: number; hit?: number; k?: number; t: number; fourth?: number; active?: number; activeK?: number }> = ({
  x = 540, y = 330, slots = 3, n = 3, cross = 0, tick = 0, empty = 0, hit, k = 1, t, fourth = 0, active = -1, activeK = 0,
}) => {
  if (k <= 0) return null;
  const W = 640, H = 250;
  const drop = (1 - Math.min(1, k)) * -500;
  const total = slots + (fourth > 0 ? 1 : 0);
  const gap = W / (total + 1);
  return (
    <Alive x={x} y={y} k={1} hit={hit} seed="board" shadow={0}>
      <g transform={`translate(0 ${drop + Math.sin(t / 22) * 3}) rotate(${Math.sin(t / 37) * 0.8} ${x} ${y - H / 2 - 120})`}>
        <line x1={x - W * 0.3} y1={y - H / 2 - 150} x2={x - W * 0.3} y2={y - H / 2} stroke="#6b4a2a" strokeWidth={8} />
        <line x1={x + W * 0.3} y1={y - H / 2 - 150} x2={x + W * 0.3} y2={y - H / 2} stroke="#6b4a2a" strokeWidth={8} />
        <rect x={x - W / 2 + 10} y={y - H / 2 + 12} width={W} height={H} rx={18} fill={INK} opacity={0.3} />
        <rect x={x - W / 2 - 16} y={y - H / 2 - 16} width={W + 32} height={H + 32} rx={22} fill="#8b5a2b" stroke={INK} strokeWidth={STROKE} />
        <rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx={12} fill="#2f4a3a" stroke={INK} strokeWidth={3} />
        {/* chalk smudges */}
        <path d={`M${x - W * 0.4},${y + H * 0.3} q60,-12 120,4`} stroke="#ffffff" strokeWidth={10} opacity={0.08} fill="none" />
        {Array.from({ length: total }, (_, i) => {
          const cx = x - W / 2 + gap * (i + 1);
          const isFourth = i === slots;
          const kk = isFourth ? fourth : Math.max(0, Math.min(1, n - i)) * (1 - empty);
          return (
            <g key={i}>
              <rect x={cx - 34} y={y - 86} width={68} height={172} rx={10} fill="none" stroke="#e8efe6" strokeWidth={4} strokeDasharray="12 10" opacity={0.55} />
              {i === active && activeK > 0 ? <Glow x={cx} y={y - 10} r={110} color={GOLD} o={0.55 * activeK} /> : null}
              {kk > 0 ? (
                <g transform={`translate(0 ${(1 - kk) * -160 - (i === active ? 34 * activeK : 0)}) rotate(${i === active ? Math.sin(t / 3) * 6 * activeK : 0} ${cx} ${y})`} opacity={Math.min(1, kk * 2)}>
                  <path d={`M${cx},${y - 100} L${cx - 26},${y - 52} L${cx + 26},${y - 52} Z`} fill={COLS[i]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <rect x={cx - 26} y={y - 52} width={52} height={136} rx={8} fill={COLS[i]} stroke={INK} strokeWidth={4} />
                  <rect x={cx - 26} y={y - 30} width={52} height={86} fill="#f4ecd8" stroke={INK} strokeWidth={3} />
                </g>
              ) : null}
            </g>
          );
        })}
        {cross > 0 ? (
          <g opacity={Math.min(1, cross * 2)}>
            <rect x={x + W / 2 - 150} y={y - H / 2 - 70} width={60} height={60} rx={6} fill={COLS[0]} stroke={INK} strokeWidth={4} />
            <rect x={x + W / 2 - 88} y={y - H / 2 - 70} width={60} height={60} rx={6} fill={COLS[0]} stroke={INK} strokeWidth={4} />
            <g transform={`translate(${x + W / 2 - 89} ${y - H / 2 - 40}) scale(${0.6 + 0.4 * Math.min(1, cross)})`}>
              <path d="M-48,-48 L48,48 M48,-48 L-48,48" stroke={RED} strokeWidth={16} strokeLinecap="round" />
            </g>
          </g>
        ) : null}
        {tick > 0 ? (
          <path d={`M${x + W / 2 - 150},${y + H / 2 - 70} l34,40 l70,-90`} fill="none" stroke="#f4f7ef" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray={`${Math.min(1, tick)} 1`} />
        ) : null}
      </g>
    </Alive>
  );
};

/** A big question mark that drops in and bobs. */
export const QMark: React.FC<{ x: number; y: number; k: number; t: number; size?: number; color?: string }> = ({ x, y, k, t, size = 230, color = GOLD }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <Glow x={x} y={y - size * 0.35} r={size * 0.6} color={color} o={0.35} />
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#1b1b2a" opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={color} stroke="#1b1b2a" strokeWidth={8}>?</text>
    </g>
  );
};

/** A chalk trail on the map through [lon, lat] points, drawn to `k`. */
export const Trail: React.FC<{ via: LL[]; k: number; color?: string }> = ({ via, k, color = "#ffffff" }) => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 2 || k <= 0) return null;
  const d = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const kk = Math.min(1, k);
  return <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.8}
    pathLength={1} strokeDasharray={`${kk} 1`} />;
};

/** Where the crayon is at frame `t`: it glides from stop to stop ([frame, [lon, lat]]), easing in between. */
export const crayonAt = (t: number, stops: [number, LL][]): LL => {
  if (t <= stops[0]![0]) return stops[0]![1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [f0, a] = stops[i]!, [f1, b] = stops[i + 1]!;
    if (t <= f1) {
      const q0 = (t - f0) / Math.max(1, f1 - f0), q = q0 * q0 * (3 - 2 * q0);
      return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
    }
  }
  return stops[stops.length - 1]![1];
};

/** The crayon standing on the map at [lon, lat], scribbling a little while `scribble` is on. */
export const MapCrayon: React.FC<{ at: LL; col: string; t: number; s?: number; scribble?: number; k?: number; snap?: number; hit?: number; lift?: number }> = ({
  at, col, t, s = 1, scribble = 1, k = 1, snap = 0, hit, lift = 0,
}) => (
  <On at={at} draw={(x, y) => (
    <Crayon x={x + Math.sin(t / 2.2) * 10 * scribble} y={y - lift + Math.cos(t / 1.7) * 7 * scribble} col={col} s={s} k={k} snap={snap} hit={hit} tilt={32 + Math.sin(t / 3) * 4 * scribble} />
  )} />
);

/** A small flag on a pin planted above a country's name label, popping up on its word. */
export const PinFlag: React.FC<{ at: LL; flag: string; k: number; t: number; w?: number }> = ({ at, flag, k, t, w = 96 }) => {
  if (k <= 0) return null;
  const h = (w * 2) / 3, rise = (1 - Math.min(1, k)) * 60;
  return (
    <On at={at} draw={(x, y) => (
      <g opacity={Math.min(1, k * 2)} transform={`translate(0 ${rise})`}>
        <line x1={x} y1={y - 40} x2={x} y2={y - 60 - h - 20} stroke={INK} strokeWidth={5} />
        <g transform={`rotate(${Math.sin(t / 9) * 3} ${x} ${y - 60 - h})`}>
          <rect x={x - 2} y={y - 80 - h} width={w + 4} height={h + 4} fill={INK} opacity={0.3} />
          <FlagArt name={flag} x={x} y={y - 82 - h} w={w} h={h} />
        </g>
      </g>
    )} />
  );
};

const props = { ORDER, COLS };
export default props;
