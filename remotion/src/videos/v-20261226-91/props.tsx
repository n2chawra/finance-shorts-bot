// Shared pieces for v-20261226-91 (one flush followed from the handle to the treatment plant).
import React from "react";
import { Block, Glow, INK, Txt, View, shade, type Motion, EASE } from "../../flat/kit";
import { HouseCut, Pipe, Soil, ToiletCut, houseGeo, toiletGeo } from "../../flat/house";
import { Char } from "../../flat/cast";
import { interpolate } from "remotion";

export type Key = { f: number; z: number; cx: number; cy: number };

/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur = 24): { zoom: number; cx: number; cy: number } {
  const ks = [...keys].sort((a, b) => a.f - b.f);
  let cur = ks[0]!;
  let z = cur.z, cx = cur.cx, cy = cur.cy;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (m.t < k.f) break;
    const q = interpolate(m.t, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
    z = cur.z + (k.z - cur.z) * q; cx = cur.cx + (k.cx - cur.cx) * q; cy = cur.cy + (k.cy - cur.cy) * q;
    cur = { f: k.f, z, cx, cy };
  }
  return { zoom: z + 0.006 * Math.sin(m.t / 50), cx: cx + 6 * Math.sin(m.t / 70), cy: cy + 4 * Math.cos(m.t / 60) };
}

/** The small bathroom the toilet stands in: blue tiles, a skirting board, a floor. */
export const Bathroom: React.FC<{ floor?: number; tint?: string; deco?: boolean; t?: number }> = ({ floor = 1330, tint = "#cfe3f2", deco = false, t = 0 }) => (
  <g>
    <rect x={-400} y={-300} width={1880} height={floor + 300} fill={tint} />
    {Array.from({ length: 30 }, (_, i) => <line key={`h${i}`} x1={-400} y1={-300 + i * 90} x2={1480} y2={-300 + i * 90} stroke="#b4cde0" strokeWidth={3} />)}
    {Array.from({ length: 22 }, (_, i) => <line key={`v${i}`} x1={-400 + i * 90} y1={-300} x2={-400 + i * 90} y2={floor} stroke="#b4cde0" strokeWidth={3} />)}
    <Block x={-400} y={floor - 30} w={1880} h={30} fill="#ffffff" shadow="bottom" sw={4} />
    <rect x={-400} y={floor} width={1880} height={900} fill="#7d8aa0" />
    {/* floor tiles running back to the wall */}
    {Array.from({ length: 6 }, (_, i) => <line key={`fr${i}`} x1={-400} y1={floor + 40 + i * i * 22} x2={1480} y2={floor + 40 + i * i * 22} stroke="#6c7890" strokeWidth={4} />)}
    {Array.from({ length: 16 }, (_, i) => { const x0 = -400 + i * 125; return <line key={`fc${i}`} x1={x0} y1={floor + 16} x2={540 + (x0 - 540) * 1.9} y2={floor + 900} stroke="#6c7890" strokeWidth={4} />; })}
    <rect x={-400} y={floor} width={1880} height={16} fill={INK} opacity={0.4} />
    {deco ? <BathDeco floor={floor} t={t} /> : null}
  </g>
);

/** The lived-in side of the bathroom (right of the bowl): a small window with daylight, a towel on its bar that sways,
 * a paper roll, a mat on the floor and the toilet's soft contact shadow. */
const BathDeco: React.FC<{ floor: number; t: number }> = ({ floor, t }) => {
  const sway = Math.sin(t / 24) * 3;
  return (
    <g>
      {/* window */}
      <Block x={760} y={130} w={250} h={300} fill="#ffffff" shadow="right" sw={6} />
      <rect x={778} y={148} width={214} height={264} fill="#bfe8ff" stroke={INK} strokeWidth={5} />
      <rect x={778} y={330} width={214} height={82} fill="#9fd48a" />
      <circle cx={940} cy={210} r={28} fill="#fff3b0" />
      <line x1={885} y1={148} x2={885} y2={412} stroke="#ffffff" strokeWidth={10} />
      <line x1={778} y1={280} x2={992} y2={280} stroke="#ffffff" strokeWidth={10} />
      <Glow x={885} y={300} r={260} color="#ffffff" o={0.18 + 0.04 * Math.sin(t / 40)} />
      {/* towel bar and towel */}
      <rect x={1040} y={560} width={200} height={14} rx={7} fill="#c9ced8" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${sway} 1100 567)`}>
        <path d="M1050,567 L1150,567 L1146,820 Q1100,836 1054,820 Z" fill="#f08a7a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={1056} y={770} width={88} height={16} fill="#ffffff" opacity={0.7} />
      </g>
      {/* contact shadow under the bowl and a bath mat */}
      <ellipse cx={TX + 60} cy={floor + 6} rx={440} ry={26} fill={INK} opacity={0.22} />
      <rect x={TX + 470} y={floor + 30} width={300} height={40} rx={18} fill="#7fc8b8" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** The hook's and the loop's toilet: big, centred, the frame's whole height. */
export const TX = 610, TY = 1300, TS = 300;
export const bigToilet = toiletGeo(TX, TY, TS);
export const BigToilet: React.FC<React.ComponentProps<typeof ToiletCut>> = (props) => <ToiletCut {...props} />;

type P2 = [number, number];

/** A point and heading (degrees) at `u` 0..1 of the length of a polyline. */
export function along(pts: P2[], u: number): { x: number; y: number; a: number } {
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i]![0], q[1] - pts[i]![1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, u)) * total;
  for (let i = 0; i < segs.length; i++) {
    const L = segs[i]!;
    if (d <= L || i === segs.length - 1) {
      const a = pts[i]!, b = pts[i + 1]!;
      const q = L ? Math.min(1, d / L) : 0;
      return { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
    d -= L;
  }
  const l = pts[pts.length - 1]!;
  return { x: l[0], y: l[1], a: 0 };
}

/** Big chevrons riding along a path between `k0` and `k` (0..1 of it), so the way water runs reads at a glance.
 * `speed` in path-lengths a second (at 30 fps), `n` chevrons, `size` px. */
export const Chevrons: React.FC<{ pts: P2[]; k0?: number; k: number; t: number; speed?: number; n?: number; size?: number; color?: string; o?: number }> = ({
  pts, k0 = 0, k, t, speed = 0.5, n = 6, size = 34, color = "#ffffff", o = 1,
}) => {
  if (k <= k0 || o <= 0) return null;
  const span = k - k0;
  return (
    <g data-probe="skip" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const fr = (((t / 30) * speed) / Math.max(0.05, span) + i / n) % 1;
        const u = k0 + fr * span;
        const p = along(pts, u);
        const fade = Math.min(1, fr * 5, (1 - fr) * 5);
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.a})`} opacity={fade}>
            <polyline points={`${-size * 0.45},${-size * 0.6} ${size * 0.25},0 ${-size * 0.45},${size * 0.6}`} fill="none" stroke={INK} strokeWidth={size * 0.42} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`${-size * 0.45},${-size * 0.6} ${size * 0.25},0 ${-size * 0.45},${size * 0.6}`} fill="none" stroke={color} strokeWidth={size * 0.24} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

/** A cartoon hand coming in from the right in a blue sleeve, its fingers hooked over a point (x, y) (a handle's tip):
 * `reach` 0..1 slides it in, `press` 0..1 pushes it down. */
export const Hand: React.FC<{ x: number; y: number; reach: number; press: number; s?: number }> = ({ x, y, reach, press, s = 1 }) => {
  if (reach <= 0.01) return null;
  const dx = (1 - reach) * 420, dy = press * 34;
  const skin = "#e7a878";
  return (
    <g transform={`translate(${x + dx} ${y + dy}) scale(${s})`}>
      {/* sleeve and cuff */}
      <path d="M70,-46 L520,-70 L520,70 L70,52 Z" fill="#3f6fb5" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M150,-50 L160,58" stroke={shade("#3f6fb5", -0.25)} strokeWidth={8} />
      <rect x={52} y={-50} width={40} height={104} rx={12} fill="#2f5591" stroke={INK} strokeWidth={6} />
      {/* palm */}
      <path d="M58,-40 Q10,-52 -18,-26 L-26,14 Q-10,48 58,44 Z" fill={skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* four fingers curled over the tip */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${-6 - i * 2},${-30 + i * 17} q-40,-6 -44,18 q-2,14 14,14`} fill={skin} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* thumb over the top */}
      <path d="M30,-38 q-30,-26 -58,-14 q-12,8 2,16 q20,-4 40,8" fill={skin} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** Big air bubbles riding along a path (`k0`..`k` of it), wobbling: air getting into a pipe. */
export const AirAlong: React.FC<{ pts: P2[]; k0?: number; k: number; t: number; n?: number; r?: number; speed?: number }> = ({ pts, k0 = 0, k, t, n = 7, r = 26, speed = 0.6 }) => {
  if (k <= k0) return null;
  const span = k - k0;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const fr = (((t / 30) * speed) / Math.max(0.05, span) + i / n + (i % 2) * 0.07) % 1;
        const p = along(pts, k0 + fr * span);
        const rr = r * (0.6 + 0.5 * ((i * 37) % 10) / 10) * Math.min(1, fr * 6);
        const wob = 1 + 0.12 * Math.sin(t / 3 + i);
        return <ellipse key={i} cx={p.x + Math.sin(t / 5 + i) * 5} cy={p.y} rx={rr * wob} ry={rr / wob} fill="#ffffff" stroke={INK} strokeWidth={4} opacity={0.95} />;
      })}
    </g>
  );
};

/** A big question mark over a point, bobbing, `k` 0..1 in, `out` 0..1 away. */
export const Query: React.FC<{ x: number; y: number; k: number; t: number; size?: number }> = ({ x, y, k, t, size = 150 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 10) * 8}) scale(${0.4 + 0.6 * k})`} opacity={Math.min(1, k * 1.5)}>
      <circle cx={0} cy={-size * 0.1} r={size * 0.62} fill="#ffd84a" stroke={INK} strokeWidth={6} />
      <Txt x={0} y={-size * 0.08} size={size} fill={INK}>?</Txt>
    </g>
  );
};

/** A pump badge (the thing a toilet does not have): an electric pump with its motor, cooling fins, impeller housing,
 * pipe stubs and cord, crossed out on `cross` 0..1. */
export const NoPump: React.FC<{ x: number; y: number; k: number; cross: number }> = ({ x, y, k, cross }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cx={0} cy={0} r={105} fill="#ffffff" stroke={INK} strokeWidth={6} />
      {/* base */}
      <rect x={-72} y={34} width={136} height={14} rx={4} fill="#5d6676" stroke={INK} strokeWidth={4} />
      {/* motor with fins */}
      <rect x={-66} y={-30} width={70} height={60} rx={12} fill="#3f7fc4" stroke={INK} strokeWidth={5} />
      {[-52, -38, -24, -10].map((dx) => <line key={dx} x1={dx} y1={-24} x2={dx} y2={24} stroke="#2b5f99" strokeWidth={5} />)}
      {/* impeller housing and its pipes */}
      <circle cx={28} cy={2} r={30} fill="#c9ced8" stroke={INK} strokeWidth={5} />
      <circle cx={28} cy={2} r={10} fill="#8d97a8" stroke={INK} strokeWidth={3} />
      <rect x={18} y={-50} width={22} height={24} fill="#c9ced8" stroke={INK} strokeWidth={4} />
      <rect x={56} y={-8} width={26} height={20} fill="#c9ced8" stroke={INK} strokeWidth={4} />
      {/* cord and plug */}
      <path d="M-66,6 q-22,10 -14,30" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <rect x={-88} y={34} width={16} height={12} fill={INK} />
      {cross > 0 ? (
        <line x1={-74} y1={-74} x2={-74 + 148 * Math.min(1, cross)} y2={-74 + 148 * Math.min(1, cross)} stroke="#e0352b" strokeWidth={22} strokeLinecap="round" />
      ) : null}
      <circle cx={0} cy={0} r={105} fill="none" stroke="#e0352b" strokeWidth={cross > 0 ? 14 : 0} opacity={Math.min(1, cross * 2)} />
    </g>
  );
};

/** The rim's jets as curved streams sweeping down the bowl's wall into its water (at `bowl`), `k` 0..1 how strong. */
export const RimJets: React.FC<{ bowl: number; k: number; t: number }> = ({ bowl, k, t }) => {
  if (k <= 0.02) return null;
  const P = bigToilet.P;
  const lvl = 0.52 + bowl * 0.82;
  const end = P(0.45, lvl);
  return (
    <g data-probe="skip" opacity={Math.min(1, k * 1.5)}>
      {[0, 1, 2, 3].map((i) => {
        const a = P(-0.05 + i * 0.3, 1.52);
        const e: [number, number] = [end[0] + (i - 1.5) * 40, end[1] + 6];
        const d = `M${a[0]},${a[1]} Q${a[0] + (e[0] - a[0]) * 0.15},${(a[1] + e[1]) / 2 + 10} ${e[0]},${e[1]}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="#1d1a2b" strokeWidth={16 * k + 4} strokeLinecap="round" opacity={0.5} />
            <path d={d} fill="none" stroke="#3fa9f5" strokeWidth={14 * k} strokeLinecap="round" />
            <path d={d} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" strokeDasharray="0.12 0.18" strokeDashoffset={-t * 0.08} opacity={0.9} />
          </g>
        );
      })}
    </g>
  );
};

/** A whirlpool on the bowl's water while it drains: rings turning round a point near the sump, on the surface at
 * `bowl` (the ToiletCut level), `k` 0..1 how strong. */
export const Swirl: React.FC<{ bowl: number; k: number; t: number }> = ({ bowl, k, t }) => {
  if (k <= 0.02) return null;
  const P = bigToilet.P;
  const lvl = 0.52 + bowl * 0.82;
  const [cx, cy] = P(0.45, lvl);
  const w = TS * (0.12 + 0.45 * Math.max(0, bowl));
  return (
    <g data-probe="skip" opacity={Math.min(1, k)}>
      {[1, 0.7, 0.42].map((q, i) => (
        <ellipse key={i} cx={cx} cy={cy + 6 + i * 6} rx={w * q} ry={w * q * 0.16} fill="none" stroke="#ffffff" strokeWidth={6 - i}
          strokeDasharray={`${40 * q} ${26 * q}`} strokeDashoffset={-t * (6 + i * 3)} opacity={0.85} />
      ))}
      <ellipse cx={cx} cy={cy + 22} rx={w * 0.14} ry={w * 0.05} fill="#1f7fd1" />
    </g>
  );
};

/** A drinking glass with a straw; `k` 0..1 how far the juice has climbed the straw and come over its top. */
export const StrawGlass: React.FC<{ x: number; y: number; s?: number; k: number; t: number }> = ({ x, y, s = 1, k, t }) => {
  const h = 300 * s, w = 170 * s;
  const lvl = y - h * (0.7 - 0.45 * Math.max(0, k - 0.5) * 2);
  const up = Math.min(1, k * 2);
  return (
    <g>
      <path d={`M${x - w / 2},${y - h} L${x - w * 0.4},${y} L${x + w * 0.4},${y} L${x + w / 2},${y - h} Z`} fill="#eaf6ff" stroke={INK} strokeWidth={6} opacity={0.95} />
      <path d={`M${x - w * 0.47},${lvl} L${x - w * 0.4},${y - 4} L${x + w * 0.4},${y - 4} L${x + w * 0.47},${lvl} Z`} fill="#ff9a3c" />
      <path d={`M${x - w * 0.47},${lvl + Math.sin(t / 6) * 3} L${x + w * 0.47},${lvl - Math.sin(t / 6) * 3}`} stroke="#ffd2a0" strokeWidth={5} />
      {/* the straw: down into the juice, up over the rim and down outside */}
      <path d={`M${x + w * 0.1},${y - 20} L${x + w * 0.1},${y - h - 60 * s} Q${x + w * 0.1},${y - h - 120 * s} ${x + w * 0.55},${y - h - 110 * s} L${x + w * 0.9},${y - h + 140 * s}`} fill="none" stroke={INK} strokeWidth={30 * s} strokeLinecap="round" />
      <path d={`M${x + w * 0.1},${y - 20} L${x + w * 0.1},${y - h - 60 * s} Q${x + w * 0.1},${y - h - 120 * s} ${x + w * 0.55},${y - h - 110 * s} L${x + w * 0.9},${y - h + 140 * s}`} fill="none" stroke="#ffffff" strokeWidth={18 * s} strokeLinecap="round" />
      <path pathLength={1} d={`M${x + w * 0.1},${y - 20} L${x + w * 0.1},${y - h - 60 * s} Q${x + w * 0.1},${y - h - 120 * s} ${x + w * 0.55},${y - h - 110 * s} L${x + w * 0.9},${y - h + 140 * s}`} fill="none" stroke="#ff9a3c" strokeWidth={14 * s} strokeDasharray={`${up} 2`} strokeLinecap="round" />
      {k > 0.55 ? <circle cx={x + w * 0.9} cy={y - h + 150 * s + ((t * 6) % 80)} r={9 * s} fill="#ff9a3c" stroke={INK} strokeWidth={3} /> : null}
      <Glow x={x} y={y - h / 2} r={w * 0.7} color="#ffffff" o={0.15} />
    </g>
  );
};

// ------------------------------------------------------------------ the house of beats Drain and Vent

export const HX = 90, HY = 1250, HW = 900;
export const hg = houseGeo(HX, HY, HW);
export const FLOOR2 = hg.f2 - hg.H * 0.12;               // the upstairs floor the toilet stands on
export const smallT = toiletGeo(200, FLOOR2, 70);
export const DRAIN: [number, number][] = [[smallT.outlet[0], FLOOR2], [smallT.outlet[0], FLOOR2 + 26], [hg.stackX, FLOOR2 + 60]];
export const STACK: [number, number][] = [[hg.stackX, FLOOR2 + 60], [hg.stackX, HY + 70], [HX + HW + 260, HY + 120]];
export const VENT: [number, number][] = [[hg.stackX, FLOOR2 + 60], [hg.stackX, hg.roofAt(hg.stackX) - 70]];
export const TRAP: [number, number][] = [[250, 1150], [250, 1215], [300, 1215], [300, 1185], [hg.stackX, 1185]];

export const HouseScene: React.FC<{ t: number; drain?: number; stack?: number; vent?: number; trap?: number; flow?: number; ventFlow?: number; ventGlow?: number; drainGlow?: number; floorOpen?: number;
  /** a person upstairs by the toilet: x, and `walk` 0..1 walking off to the right */
  person?: { x: number; walk: number } }> = ({
  t, drain = 0, stack = 0, vent = 0, trap = 0.35, flow = 0, ventFlow = 0, ventGlow = 0, drainGlow = 0, floorOpen = 1, person,
}) => (
  <g>
    <rect x={-600} y={-400} width={2400} height={HY + 400} fill="#9fd3f0" />
    <Soil x={-600} y={HY} w={2400} h={900} t={t} seed="h91" />
    <HouseCut x={HX} y={HY} w={HW} t={t} hideToilet floorOpen={floorOpen} siding="#e7c27a" roof="#6a4a3a" />
    <ToiletCut x={200} y={FLOOR2} s={70} t={t} bowl={0.55} trap={0.47} tank={1} />
    {person ? (
      <Char x={person.x + 120 * person.walk} y={FLOOR2 - 4 + (person.walk > 0 && person.walk < 1 ? -Math.abs(Math.sin(t / 3)) * 6 : 0)} s={78} who="rohan" look={[person.walk > 0 ? 1 : -1, 0]}
        armR={person.walk > 0 ? [10 + 20 * Math.sin(t / 3), 10] : [70, 40]} armL={[10 - 20 * Math.sin(t / 3) * Math.min(1, person.walk * 5), 10]} blink={Math.sin(t / 13) > 0.97} />
    ) : null}
    {/* the kitchen sink bowl over its trap */}
    <rect x={205} y={1112} width={90} height={38} rx={10} fill="#c9ced8" stroke="#1d1a2b" strokeWidth={5} />
    <Pipe points={TRAP} w={30} k0={0.12} k={0.12 + trap} t={t} round={22} />
    <Pipe points={DRAIN} w={34} k={drain} t={t} flow={flow} glow={drainGlow} round={20} />
    <Pipe points={STACK} w={44} k={stack} t={t} flow={flow} round={30} />
    <Pipe points={VENT} w={44} k={vent} water="#bfe6ff" t={t} flow={ventFlow} glow={ventGlow} round={10} />
    {/* the vent's cap above the shingles */}
    <rect x={hg.stackX - 34} y={hg.roofAt(hg.stackX) - 96} width={68} height={22} rx={6} fill="#c9ced8" stroke="#1d1a2b" strokeWidth={5} />
  </g>
);

export { View };
const props = { Bathroom, BigToilet, HouseScene, NoPump, Query, StrawGlass };
export default props;

