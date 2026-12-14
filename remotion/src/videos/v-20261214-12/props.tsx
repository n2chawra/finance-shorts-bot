// The United States growing, shared by every beat of v-20261214-12: one Mercator map of North America with today's
// US in its flag, each later piece covered by a pale ghost until its beat uncovers it. The pieces are simplified rings
// ([lon, lat]) cut out of today's outline with Realm's `within` (Maps simplified, said in the description): the
// treaty-year strip east of the Mississippi, the Louisiana Purchase, Florida, Texas, the Oregon Country, the Southwest
// from Mexico, the Gadsden strip, Alaska and Hawaii. A home-made year track (notches per piece, a knob that moves on)
// carries only the sourced years, from params.
import React from "react";
import { WorldMap, useAt } from "../../flat/map";
import { Realm } from "../../flat/history";
import { FlagArt } from "../../flat/flags";
import { Alive, INK } from "../../flat/kit";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };
export const SEA = "#5aa7cf";
export const US = "United States of America";
const NEAR = [US, "Canada", "Mexico", "Cuba", "Bahamas", "Guatemala", "Belize", "Honduras", "Russia", "Greenland"];

// the Mississippi, mouth to source, then on to the Lake of the Woods
export const RIVER: LL[] = [[-89.3, 29.1], [-91.2, 30.45], [-91.4, 31.56], [-90.9, 32.35], [-90.05, 35.15], [-89.18, 37.0], [-90.2, 38.6], [-91.4, 39.9],
  [-90.6, 41.5], [-91.25, 43.8], [-93.27, 44.98], [-95.2, 47.24]];
const up = [...RIVER].reverse();
export type Piece = "louisiana" | "florida" | "texas" | "oregon" | "southwest" | "gadsden" | "alaska" | "hawaii";
export const RING: Record<Piece | "east", LL[]> = {
  east: [[-91.4, 31.0], ...RIVER.slice(2), [-95.2, 49.6], [-60, 49.6], [-60, 30.7], [-81.4, 30.7], [-82, 30.6], [-84.9, 31.0]],
  louisiana: [[-89.0, 28.5], [-93.8, 29.5], [-93.8, 32.0], [-94.0, 33.6], [-100, 34.5], [-100, 37.8], [-106.2, 38.9], [-106.3, 42], [-111, 44.5],
    [-113.8, 48.5], [-114, 49.6], [-95.2, 49.6], ...up.slice(0, -2), [-91.2, 30.45], [-91.4, 31.0], [-89.6, 31.0], [-89.0, 28.5]],
  florida: [[-91.4, 31.0], [-84.9, 31.0], [-82, 30.6], [-81.4, 30.7], [-79, 30.7], [-79, 24], [-89.0, 24], [-89.0, 28.5], [-89.6, 31.0]],
  texas: [[-93.8, 29.5], [-93.8, 32.0], [-94.0, 33.6], [-100, 34.5], [-100, 36.5], [-103, 36.5], [-103, 32.0], [-106.6, 32.0], [-106.6, 31.8],
    [-104.5, 29.6], [-103, 28.8], [-101, 29.8], [-99.5, 27.5], [-97.2, 25.8], [-95, 26], [-93.8, 29.5]],
  oregon: [[-125.5, 42], [-111, 42], [-111, 44.5], [-113.8, 48.5], [-114, 49.6], [-125.5, 49.6]],
  southwest: [[-125.5, 42], [-106.3, 42], [-106.2, 38.9], [-100, 37.8], [-100, 36.5], [-103, 36.5], [-103, 32.0], [-106.6, 32.0], [-109, 32.8],
    [-114.7, 32.7], [-117.2, 32.5], [-125.5, 32.5]],
  gadsden: [[-106.6, 32.0], [-109, 32.8], [-114.7, 32.7], [-114.8, 32.3], [-111, 31.2], [-108.2, 31.2], [-108.2, 31.78], [-106.5, 31.78]],
  alaska: [[-180, 50], [-129, 50], [-129, 72], [-180, 72]],
  hawaii: [[-161, 18], [-154, 18], [-154, 23], [-161, 23]],
};
export const ORDER: Piece[] = ["louisiana", "florida", "texas", "oregon", "southwest", "gadsden", "alaska", "hawaii"];
export const MID: Record<Piece | "east", LL> = {
  east: [-82, 39], louisiana: [-98, 41.5], florida: [-82.5, 28.5], texas: [-99, 31.3], oregon: [-119.5, 45.5], southwest: [-115.5, 37.5],
  gadsden: [-111, 32.0], alaska: [-152, 64], hawaii: [-157, 20.6],
};
export const GLOW = "#ffe066";
export const GHOST = "#d8d1c0";

export const MAIN: Cam = { center: [-96, 37], scale: 1000 };
export const camMix = (a: Cam, b: Cam, k: number): Cam => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

/** A zoom between two framings that moves the centre in step with the scale (the weight follows 1/scale), so a big
 * pull-back keeps an even pace on screen instead of lurching sideways at its start. */
export const camZoom = (a: Cam, b: Cam, k: number): Cam => {
  const scale = a.scale * Math.pow(b.scale / a.scale, k);
  const w = Math.abs(1 / b.scale - 1 / a.scale) < 1e-12 ? k : (1 / scale - 1 / a.scale) / (1 / b.scale - 1 / a.scale);
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * w, a.center[1] + (b.center[1] - a.center[1]) * w], scale };
};

/**
 * The map: today's US in its flag (flag: "United States of America"), every piece not yet held under a pale ghost.
 * `held` (0..1 per piece) uncovers it; `glow` (0..1 per piece) lights it gold as it fills.
 */
export const GrowMap: React.FC<{ w: number; h: number; cam: Cam; held: Partial<Record<Piece, number>>; glow?: Partial<Record<Piece | "east", number>>; trace?: number; children?: React.ReactNode }> = ({
  w, h, cam, held, glow = {}, trace, children,
}) => (
  <WorldMap w={w} h={h} kind="flat" center={cam.center} scale={cam.scale} only={NEAR} detail="50m" political={0.45} sea={SEA}
    colors={{ [US]: { fill: "#3c5a9a", flag: "United States of America", ...(trace !== undefined ? { trace } : {}) } }}>
    {ORDER.map((p) => (held[p] ?? 0) < 1 ? (
      <Realm key={p} names={[US]} within={RING[p]} fill={GHOST} opacity={1 - (held[p] ?? 0)} edge="#9a927f" />
    ) : null)}
    {(Object.keys(glow) as (Piece | "east")[]).map((p) => (glow[p] ?? 0) > 0 ? (
      <Realm key={`g${p}`} names={[US]} within={RING[p]} fill={GLOW} opacity={0.8 * Math.min(1, glow[p] ?? 0)} from={MID[p]} k={Math.min(1, (glow[p] ?? 0) * 1.6)} />
    ) : null)}
    {children}
  </WorldMap>
);

/** The Mississippi drawn thick and blue up the map (`k` 0..1 from the mouth). `wall` 0..1 raises a wall of light
 * along it (a wide soft glow and a bright core that shimmers); `run` 0..1 sends a bright pulse down it, source to mouth. */
export const River: React.FC<{ k?: number; wall?: number; run?: number; t?: number }> = ({ k = 1, wall = 0, run, t = 0 }) => {
  const at = useAt();
  const pts = RIVER.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const n = Math.max(2, Math.round(pts.length * Math.min(1, k)));
  const d = pts.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  // the pulse's head: a point at a share of the river's length from the source
  let head: [number, number] | null = null;
  if (run !== undefined && run > 0 && run < 1 && pts.length > 1) {
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
    const total = seg.reduce((a, b) => a + b, 0);
    let left = total * (1 - run);
    for (let i = 0; i < seg.length; i++) {
      if (left <= seg[i]! || i === seg.length - 1) { const u = Math.min(1, left / seg[i]!); head = [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * u, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * u]; break; }
      left -= seg[i]!;
    }
  }
  const sh = 1 + 0.12 * Math.sin(t / 3.2);
  return (
    <g data-probe="skip">
      {wall > 0 ? <path d={d} fill="none" stroke="#fff3b0" strokeWidth={(40 + 50 * wall) * sh} strokeLinejoin="round" strokeLinecap="round" opacity={0.28 * wall} /> : null}
      {wall > 0 ? <path d={d} fill="none" stroke="#fffbe6" strokeWidth={22 + 14 * wall} strokeLinejoin="round" strokeLinecap="round" opacity={0.55 * wall} /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#2b7bd0" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      {run !== undefined && run > 0 && run < 1 ? (
        <path d={d} fill="none" stroke="#bfe6ff" strokeWidth={10} strokeLinecap="round" pathLength={1}
          strokeDasharray={`0.14 2`} strokeDashoffset={-(1 - run)} />
      ) : null}
      {head ? <circle cx={head[0]} cy={head[1]} r={16} fill="#ffffff" stroke="#2b7bd0" strokeWidth={5} /> : null}
    </g>
  );
};

/** A flag on a pole planted at a [lon, lat]: `flag` flies until `swap`, then it turns over to `to`. */
export const FlagSwap: React.FC<{ at: LL; flag: string; to?: string; k: number; swap?: number; t: number; s?: number }> = ({ at, flag: from, to = "United States of America", k, swap, t, s = 1 }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const [x, y] = xy;
  const turn = swap === undefined ? 0 : Math.max(0, Math.min(1, (t - swap) / 8));
  const sx = Math.abs(Math.cos(turn * Math.PI));
  const name = turn < 0.5 ? from : to;
  return (
    <Alive x={x} y={y} k={k} hit={swap} idle={0.5} seed={`fs${from}${at.join()}`} shadow={50 * s}>
      <line x1={x} y1={y} x2={x} y2={y - 150 * s} stroke={INK} strokeWidth={8 * s} strokeLinecap="round" />
      <g transform={`translate(${x} ${y - 150 * s}) scale(${Math.max(0.05, sx)} 1)`}>
        <rect x={-3} y={-3} width={126 * s} height={84 * s} fill={INK} />
        <FlagArt name={name} x={0} y={0} w={120 * s} h={78 * s} />
      </g>
    </Alive>
  );
};

/** The year track: a bar with a notch per piece and a knob at `u` (0..1); the sourced years from params at its ends. */
export const Track: React.FC<{ u: number; left?: string; right?: string; k?: number; hit?: number; y?: number }> = ({ u, left, right, k = 1, hit, y = 250 }) => {
  const x0 = 170, x1 = 870;
  const kx = x0 + (x1 - x0) * Math.max(0, Math.min(1, u));
  return (
    <Alive x={520} y={y} k={k} hit={hit} idle={0.2} seed="track">
      <rect x={x0 - 20} y={y - 14} width={x1 - x0 + 40} height={28} rx={14} fill="#fff6dc" stroke={INK} strokeWidth={6} />
      <rect x={x0 - 14} y={y - 8} width={kx - x0 + 14} height={16} rx={8} fill="#c94a2f" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={x0 + ((x1 - x0) * i) / 8} x2={x0 + ((x1 - x0) * i) / 8} y1={y + 18} y2={y + 34} stroke={INK} strokeWidth={5} />)}
      <circle cx={kx} cy={y} r={30} fill="#ffd84a" stroke={INK} strokeWidth={7} />
      {left ? <text x={x0} y={y - 46} fontFamily="Poppins" fontWeight={900} fontSize={58} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={10} paintOrder="stroke">{left}</text> : null}
      {right ? <text x={x1} y={y - 46} fontFamily="Poppins" fontWeight={900} fontSize={58} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={10} paintOrder="stroke">{right}</text> : null}
    </Alive>
  );
};

const props = { SEA, US, RIVER, RING, ORDER, MID, MAIN, camMix, GrowMap, River, FlagSwap, Track };
export default props;

/**
 * A covered wagon standing at (x, y) (its wheels' ground line), facing west (`dir` -1) or east (1), scale `s`. `roll`
 * is the distance it has travelled in px (turns the wheels, bounces the bonnet); `rock` (degrees) tips it on a stop,
 * pitched forward then settling. Ink outline, one shadow tone, like the kit.
 */
export const Wagon: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; roll?: number; rock?: number }> = ({ x, y, s = 1, dir = -1, roll = 0, rock = 0 }) => {
  const r = 30;
  const turn = (roll / (r * s)) * (180 / Math.PI) * -dir;
  const bob = Math.abs(Math.sin(roll / (18 * s))) * 3;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} ${-r}) rotate(${turn})`}>
      <circle r={r} fill="#8a5a33" stroke={INK} strokeWidth={6} />
      <circle r={r - 9} fill="#e8d3a6" stroke={INK} strokeWidth={3} />
      {[0, 45, 90, 135].map((a) => <line key={a} x1={-(r - 9) * Math.cos((a * Math.PI) / 180)} y1={-(r - 9) * Math.sin((a * Math.PI) / 180)} x2={(r - 9) * Math.cos((a * Math.PI) / 180)} y2={(r - 9) * Math.sin((a * Math.PI) / 180)} stroke={INK} strokeWidth={4} />)}
      <circle r={7} fill={INK} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * -dir} ${s}) rotate(${rock}, -40, 0)`}>
      <ellipse cx={0} cy={2} rx={95} ry={12} fill={INK} opacity={0.25} />
      <g transform={`translate(0 ${-bob})`}>
        {/* the tongue reaching forward (west) */}
        <line x1={-70} y1={-46} x2={-118} y2={-30} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <rect x={-72} y={-74} width={144} height={36} rx={5} fill="#a8703f" stroke={INK} strokeWidth={6} />
        <rect x={-72} y={-48} width={144} height={10} fill="#7d4f2b" />
        {/* the bonnet: canvas over hoops */}
        <path d="M-64,-74 C-70,-150 -30,-160 0,-160 C30,-160 70,-150 64,-74 Z" fill="#fbf4e3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-22,-74 C-24,-140 -12,-156 0,-158 M22,-74 C24,-140 12,-156 0,-158" fill="none" stroke="#d9ccb0" strokeWidth={5} />
        <path d="M40,-74 C58,-110 60,-140 46,-152" fill="none" stroke="#e2d6bb" strokeWidth={8} />
      </g>
      {wheel(-44)}
      {wheel(44)}
    </g>
  );
};
