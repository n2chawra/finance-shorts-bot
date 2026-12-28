// Shared pieces for v-20261229-92 (how power gets from the pole to your bedroom lamp): a one-story ranch house sliced
// open at night beside a wooden power pole, with its can, drop wire, meter, garage panel and the bedroom circuit; the
// bedroom close up with its cable cut open in the wall; the can cut open; and the copper wire with its electrons.
import React from "react";
import { interpolate, interpolateColors } from "remotion";
import { Ball, Block, EASE, Glow, INK, Limb, type Motion } from "../../flat/kit";
import { Soil, Underground } from "../../flat/house";
import { BreakerPanel, CeilingLamp, Meter, PowerPole, Pulse, TransformerCut, WallSwitch, Wire, WireCut, poleGeo, wirePoint } from "../../flat/power";

export type Key = { f: number; z: number; cx: number; cy: number };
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

export const NIGHT = "#1b2340";

// ------------------------------------------------------------------ the line world: pole, house, ground (wide)
export const GY = 1300;
export const POLE = { x: 150, h: 1000 };
export const PG = poleGeo(POLE.x, GY, POLE.h);
export const METER: [number, number] = [470, 1010];
export const PANEL = { x: 500, y: 1050, w: 130, h: 200 };
export const SWITCH: [number, number] = [720, 1150];
export const LAMP: [number, number] = [880, 830];
export const DROP_SAG = 70;
/** the bedroom circuit from the panel up into the attic, along, and down to the switch, then up to the lamp */
export const CIRCUIT: [number, number][] = [[PANEL.x + 65, PANEL.y], [PANEL.x + 65, 800], [SWITCH[0], 800], [SWITCH[0], SWITCH[1] - 70]];
export const LAMP_RUN: [number, number][] = [[SWITCH[0], 800], [LAMP[0], 800], [LAMP[0], LAMP[1]]];
export const path = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
/** a point at `u` 0..1 along a polyline */
export function along(pts: [number, number][], u: number): [number, number] {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  let d = Math.max(0, Math.min(1, u)) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) { const q = seg[i]! ? d / seg[i]! : 0; const a = pts[i]!, b = pts[i + 1]!; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; }
    d -= seg[i]!;
  }
  return pts[pts.length - 1]!;
}

export const Stars: React.FC<{ t: number }> = ({ t }) => (
  <g>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 211) % 1700 - 300} cy={(i * 97) % 600 - 100} r={2 + (i % 3)} fill="#ffffff" opacity={0.4 + 0.3 * Math.sin(t / 15 + i)} />)}</g>
);

/** The ranch house sliced open beside the pole, at night: `live` the top wires, `hum` the can, `drop` 0..1 the drop wire
 * lit, `meter` its disc speed, `panel` 0..1 the bars, `fan` 0..1 circuits lit, `circuit` 0..1 the bedroom run lit to the
 * switch, `lamp` 0..1 the lamp on, `sw` 0..1 the switch up */
export const LineWorld: React.FC<{ t: number; live?: number; hum?: number; drop?: number; meter?: number; panel?: number; fan?: number; circuit?: number; lamp?: number; sw?: number; children?: React.ReactNode }> = ({
  t, live = 0.6, hum = 0.4, drop = 0, meter = 0.3, panel = 0, fan = 0, circuit = 0, lamp = 0, sw = 0, children,
}) => (
  <g>
    <rect x={-600} y={-600} width={2400} height={GY + 600} fill={NIGHT} />
    <Stars t={t} />
    <Ball x={900} y={200} r={60} fill="#f3ecd2" shadow={false} sw={4} />
    <Soil x={-600} y={GY} w={2400} h={900} t={t} water={GY + 600} seed="line-soil" />
    <Underground x={-600} y={GY} w={2400} t={t} gravel={{ depth: 30, h: 30 }} main={{ depth: 260, k: 0 }} gas={{ depth: 180 }} root={{ at: 0.08, depth: 200, spread: 150, k: 1 }} />
    <Block x={400} y={GY} w={720} h={40} fill="#b9b3a6" shadow="bottom" sw={5} />
    {/* the house: garage (left) and bedroom (right) cut open, roof, attic */}
    <polygon points={`380,760 760,560 1140,760`} fill="#4a3f5a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={410} y={760} width={700} height={GY - 760} fill="#27304e" stroke={INK} strokeWidth={6} />
    <rect x={410} y={760} width={700} height={70} fill="#3a3452" stroke={INK} strokeWidth={4} />
    <rect x={430} y={840} width={230} height={GY - 850} fill="#3b3a46" />
    <rect x={680} y={840} width={410} height={GY - 850} fill={lamp > 0.5 ? "#f1dcae" : "#3a4566"} />
    {Array.from({ length: 4 }, (_, i) => <rect key={i} x={448 + i * 50} y={GY - 120} width={36} height={110} fill="#5a5f6a" stroke={INK} strokeWidth={3} />)}
    <Block x={900} y={GY - 120} w={180} h={110} fill="#e46a5a" r={12} shadow="bottom" sw={5} />
    <Block x={1060} y={GY - 160} w={24} h={150} fill="#7a5638" shadow={false} sw={4} />
    <rect x={670} y={760} width={16} height={GY - 760} fill="#5a4a3a" stroke={INK} strokeWidth={3} />
    {/* the pole, its can and the drop wire to the meter */}
    <PowerPole x={POLE.x} y={GY} h={POLE.h} t={t} live={live} hum={hum} />
    <Wire a={PG.out} b={[METER[0] - 30, METER[1] - 80]} sag={DROP_SAG} w={7} glow={drop} t={t} />
    <Meter x={METER[0]} y={METER[1]} r={44} t={t} spin={meter} />
    <Limb a={[METER[0], METER[1] + 60]} b={[PANEL.x + 20, PANEL.y + 40]} w={10} color={panel > 0 ? "#ffd23a" : "#e8e2d2"} />
    <BreakerPanel x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h} t={t} live={panel} fan={fan} />
    {/* the bedroom circuit: panel to attic to switch, and the switch to the lamp */}
    <path d={path(CIRCUIT)} fill="none" stroke={INK} strokeWidth={18} strokeLinejoin="round" />
    <path d={path(CIRCUIT)} fill="none" stroke="#e8e2d2" strokeWidth={12} strokeLinejoin="round" />
    <path d={path(CIRCUIT)} pathLength={1} fill="none" stroke="#ffd23a" strokeWidth={14} strokeLinejoin="round" strokeDasharray={`${circuit} 1`} />
    <path d={path(LAMP_RUN)} fill="none" stroke={lamp > 0.5 ? "#ffd23a" : "#e8e2d2"} strokeWidth={9} strokeLinejoin="round" />
    <WallSwitch x={SWITCH[0]} y={SWITCH[1]} s={0.5} on={sw} />
    <CeilingLamp x={LAMP[0]} y={LAMP[1] - 30} on={lamp} drop={20} r={260} />
    {children}
  </g>
);

export const dropPoint = (u: number) => wirePoint(PG.out, [METER[0] - 30, METER[1] - 80], DROP_SAG, u);

// ------------------------------------------------------------------ the bedroom, close: the cable cut open in the wall
export const BF = 1350;                  // the bedroom floor
export const CAB = { x: 420, y0: 250, len: 820, h: 120 };   // the cable down the wall (vertical)
export const BSW: [number, number] = [420, 1170];          // the switch under it
export const BLAMP: [number, number] = [780, 230];
/** a dot of the vertical cable, by WireCut index (rotated 90°) */
export function cabDot(i: number): [number, number] {
  const cols = 16, rows = 4;
  const c = i % cols, rr = Math.floor(i / cols);
  const along = 40 + (c + 0.5 * (rr % 2)) * ((CAB.len - 80) / cols), across = -CAB.h / 2 + 22 + rr * ((CAB.h - 44) / (rows - 1));
  return [CAB.x - across, CAB.y0 + along];
}
export const RING = 22;                  // the ringed electron's index (row 1, mid-cable)

export const Bedroom: React.FC<{ t: number; lamp?: number; sw?: number; amp?: number; wave?: number; waveK?: number; pin?: number; dark?: number; ring?: boolean; children?: React.ReactNode }> = ({
  t, lamp = 0, sw = 0, amp = 3, wave = -1, waveK = 0, pin = 0, dark = 0, ring = true, children,
}) => (
  <g>
    <rect x={-300} y={-300} width={1700} height={BF + 300} fill={interpolateColors(Math.max(0, Math.min(1, lamp)), [0, 1], ["#36416a", "#e9dcc0"])} />
    {/* the window with the pole outside, at night */}
    <rect x={40} y={420} width={250} height={330} fill={NIGHT} stroke={INK} strokeWidth={8} />
    <Limb a={[150, 750]} b={[150, 440]} w={16} color="#8a6440" />
    <Block x={90} y={470} w={120} h={12} fill="#8a6440" shadow={false} sw={3} />
    <rect x={160} y={530} width={44} height={66} rx={10} fill="#9aa5b4" stroke={INK} strokeWidth={4} />
    <line x1={40} y1={585} x2={290} y2={585} stroke={INK} strokeWidth={6} /><line x1={165} y1={420} x2={165} y2={750} stroke={INK} strokeWidth={6} />
    {/* the wall cut open around the cable: two studs, the bay */}
    <rect x={CAB.x - 150} y={CAB.y0 - 60} width={300} height={BF - CAB.y0 + 60} fill="#4a3b2e" stroke={INK} strokeWidth={5} />
    {[CAB.x - 150, CAB.x + 118].map((x, i) => <rect key={i} x={x} y={CAB.y0 - 60} width={32} height={BF - CAB.y0 + 60} fill="#e2b77a" stroke={INK} strokeWidth={4} />)}
    <g transform={`rotate(90 ${CAB.x} ${CAB.y0})`}>
      <WireCut x={CAB.x} y={CAB.y0} w={CAB.len} h={CAB.h} t={t} amp={amp} wave={wave} waveK={waveK} ring={ring ? RING : -1} pin={pin} seed="bed-cable" look="cable" tails={[60, 30]} minus />
    </g>
    <WallSwitch x={BSW[0]} y={BSW[1]} s={1} on={sw} />
    <g transform={`translate(${BLAMP[0]} ${BLAMP[1] - 120}) scale(1.5) translate(${-BLAMP[0]} ${-(BLAMP[1] - 120)})`}>
      <CeilingLamp x={BLAMP[0]} y={BLAMP[1] - 120} on={lamp} drop={40} r={420} />
    </g>
    <path d={`M${CAB.x},${CAB.y0 - 100} L${CAB.x},120 L${BLAMP[0]},120`} fill="none" stroke={lamp > 0.5 ? "#ffd23a" : "#efe6cf"} strokeWidth={30} strokeLinejoin="round" />
    {/* bed and nightstand with its clock */}
    <Block x={600} y={BF - 220} w={420} h={150} fill="#e46a5a" r={16} shadow="bottom" sw={6} />
    <Block x={600} y={BF - 300} w={40} h={300} fill="#7a5638" shadow={false} sw={5} />
    <Block x={650} y={BF - 260} w={120} h={50} fill="#ffffff" r={20} shadow={false} sw={4} />
    <Block x={1010} y={BF - 70} w={20} h={70} fill="#7a5638" shadow={false} sw={4} />
    {/* the floor, joists, crawl space and the ground */}
    <Block x={-300} y={BF} w={1700} h={24} fill="#a7835c" shadow={false} sw={5} />
    <rect x={-300} y={BF + 24} width={1700} height={70} fill="#5a4636" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-280 + i * 110} y={BF + 24} width={26} height={70} fill="#e2b77a" stroke={INK} strokeWidth={3} />)}
    <Soil x={-300} y={BF + 94} w={1700} h={800} t={t} water={BF + 520} seed="bed-soil" />
    <Underground x={-300} y={BF + 94} w={1700} t={t} gravel={{ depth: 0, h: 30 }} gas={{ depth: 160 }} root={{ at: 0.9, depth: 180, spread: 140, k: 1 }} />
    {lamp > 0 ? <Glow x={BLAMP[0]} y={BLAMP[1]} r={700} color="#ffe2a0" o={0.25 * lamp} /> : null}
    {dark > 0 ? <rect x={-300} y={-300} width={1700} height={2600} fill="#0c1022" opacity={0.5 * dark} /> : null}
    {children}
  </g>
);

/** a hand from the right flicking the switch at (x, y): `k` 0..1 reaching it */
export const Hand: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  const hx = x + 40 * s + 260 * s * (1 - k);
  return (
    <g>
      <Limb a={[hx + 30 * s, y + 20 * s]} b={[hx + 500 * s, y + 200 * s]} w={64 * s} color="#c98652" />
      <Limb a={[hx + 300 * s, y + 110 * s]} b={[hx + 560 * s, y + 220 * s]} w={80 * s} color="#6a5acd" />
      <Ball x={hx} y={y} r={40 * s} fill="#c98652" />
      <Limb a={[hx - 20 * s, y - 10 * s]} b={[hx - 60 * s, y - 34 * s]} w={20 * s} color="#c98652" />
    </g>
  );
};

// ------------------------------------------------------------------ the can, close
export const CORE = { x: 540, y: 820, s: 440 };
export const CanWorld: React.FC<{ t: number; primary?: number; secondary?: number; magnet?: number; reach?: number; gap?: number; children?: React.ReactNode }> = ({ t, primary = 0, secondary = 0, magnet = 0, reach = 1, gap = 0, children }) => (
  <g>
    <rect x={-300} y={-300} width={1700} height={2600} fill={NIGHT} />
    <Stars t={t} />
    {/* the pole behind the can, down to the ground; the house far off */}
    <Limb a={[860, -200]} b={[860, 1420]} w={80} color="#8a6440" />
    <polygon points="-120,1250 60,1130 240,1250" fill="#4a3f5a" stroke={INK} strokeWidth={5} />
    <rect x={-100} y={1250} width={320} height={160} fill="#27304e" stroke={INK} strokeWidth={4} />
    <rect x={120} y={1290} width={60} height={50} fill="#f1dcae" stroke={INK} strokeWidth={3} />
    <Soil x={-300} y={1410} w={1700} h={900} t={t} water={1880} seed="can-soil" />
    <Underground x={-300} y={1410} w={1700} t={t} gravel={{ depth: 20, h: 30 }} gas={{ depth: 140 }} />
    <Block x={CORE.x + 300} y={CORE.y - 120} w={260} h={60} fill="#5a6070" shadow={false} sw={5} />
    <Block x={CORE.x + 300} y={CORE.y + 260} w={260} h={60} fill="#5a6070" shadow={false} sw={5} />
    <TransformerCut x={CORE.x} y={CORE.y} s={CORE.s} t={t} primary={primary} secondary={secondary} magnet={magnet} reach={reach} gap={gap} shell />
    {children}
  </g>
);

// ------------------------------------------------------------------ the copper wire, close
export const WIRE = { x: 70, y: 820, w: 940, h: 230 };
export const WireWorld: React.FC<{ t: number; amp?: number; wave?: number; waveK?: number; ring?: number; pin?: number; lit?: number; children?: React.ReactNode }> = ({ t, amp = 4, wave = -1, waveK = 0, ring = 21, pin = 0, lit = 0, children }) => (
  <g>
    <rect x={-300} y={-300} width={1700} height={2600} fill="#4a3b2e" />
    {/* inside the wall: studs at both sides, the drywall's back, the floor below */}
    <rect x={-300} y={-300} width={340} height={1700} fill="#e2b77a" stroke={INK} strokeWidth={5} />
    <rect x={1040} y={-300} width={340} height={1700} fill="#e2b77a" stroke={INK} strokeWidth={5} />
    {[0, 1].map((i) => <ellipse key={i} cx={i ? 1040 : 40} cy={WIRE.y} rx={80} ry={190} fill="#3a2e26" stroke={INK} strokeWidth={4} />)}
    <WireCut x={WIRE.x} y={WIRE.y} w={WIRE.w} h={WIRE.h} t={t} amp={amp} wave={wave} waveK={waveK} ring={ring} pin={pin} lit={lit} seed="close-wire" look="cable" tails={[400, 400]} minus />
    <Block x={-300} y={1400} w={1700} h={30} fill="#a7835c" shadow={false} sw={5} />
    <rect x={-300} y={1430} width={1700} height={80} fill="#5a4636" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-280 + i * 110} y={1430} width={26} height={80} fill="#e2b77a" stroke={INK} strokeWidth={3} />)}
    <Soil x={-300} y={1510} w={1700} h={800} t={t} water={1900} seed="wire-soil" />
    {children}
  </g>
);

export { Pulse };
const props = { LineWorld, Bedroom, CanWorld, WireWorld };
export default props;
