// Shared pieces for v-20261227-92 (what tree roots do to the sewer pipe under your yard): a front lawn sliced open in
// front of a one-story house with a basement, its old clay sewer line falling from the basement wall toward the street,
// one bell joint leaking, a tree on the lawn whose roots find it.
import React from "react";
import { interpolate } from "remotion";
import { Block, EASE, INK, Txt, rng, shade, type Motion } from "../../flat/kit";
import { Soil, Underground, SEWER_FALL } from "../../flat/house";

export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur = 26): { zoom: number; cx: number; cy: number } {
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

export const GY = 820;                       // the lawn's surface
export const SX = -1000, SW = 2600;          // the soil's extent
export const SD = 84;                        // the sewer's outer width
export const DEPTH = 400;                    // the sewer's depth at its high end (the house)
export const JK = (SX + SW + 20 - 470) / (SW + 40);     // the joint at x = 470
const s0 = GY + DEPTH, s1 = s0 + SW * SEWER_FALL;
const run0: [number, number] = [SX + SW + 20, s0], run1: [number, number] = [SX - 20, s1];
/** a point on the sewer's centre line at x */
export const sewerY = (x: number) => s0 + (s1 - s0) * ((run0[0] - x) / (run0[0] - run1[0]));
export const JX = 470, JY = sewerY(470);
export const SLOPE = (Math.atan2(s1 - s0, -(run0[0] - run1[0])) * 180) / Math.PI;   // the pipe's angle (falls to the left)
export const TX = 210;                       // the tree's trunk
export const WASTE = "#8a8f52";
export const S0 = s0;     // the sewer's centre at its high end (the house)

/** The one-story house with a basement, cut open on the right: a bathroom with a toilet upstairs, the basement floor
 * drain below, the drain line from the toilet down into the sewer at the basement wall. `flood` 0..1 water on the
 * basement floor; `flush` 0..1 waste running down the drain line. */
export const House: React.FC<{ t: number; flood?: number; flush?: number; light?: number }> = ({ t, flood = 0, flush = 0, light = 1 }) => {
  const x0 = 640, x1 = 1300, roofY = 470, floorY = GY, bsY = GY + 340;
  const drainX = 860;
  return (
    <g>
      <polygon points={`${x0 - 60},${roofY + 40} ${(x0 + x1) / 2},${roofY - 120} ${x1 + 60},${roofY + 40}`} fill="#6a4a3a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <Block x={x0} y={roofY + 40} w={x1 - x0} h={floorY - roofY - 40} fill="#efe6d2" shadow="right" sw={7} />
      {/* the bathroom cut open: tiles, the toilet, the window */}
      <rect x={x0 + 30} y={roofY + 70} width={300} height={floorY - roofY - 110} fill={light > 0.5 ? "#e6f0f6" : "#8796a8"} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 5 }, (_, i) => <line key={i} x1={x0 + 30} y1={floorY - 40 - i * 34} x2={x0 + 330} y2={floorY - 40 - i * 34} stroke="#c7d6e0" strokeWidth={3} />)}
      <Block x={x0 + 430} y={roofY + 110} w={120} h={110} fill="#bfe3ff" shadow={false} sw={5} />
      {/* the toilet: tank on the bowl, both on the floor */}
      <Block x={drainX + 10} y={floorY - 220} w={66} h={110} fill="#ffffff" r={10} shadow="right" sw={5} />
      <path d={`M${drainX - 70},${floorY - 112} L${drainX + 76},${floorY - 112} Q${drainX + 70},${floorY - 50} ${drainX + 20},${floorY - 40} L${drainX + 30},${floorY - 4} L${drainX - 30},${floorY - 4} L${drainX - 20},${floorY - 44} Q${drainX - 76},${floorY - 60} ${drainX - 70},${floorY - 112} Z`} fill="#ffffff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* the floor and the basement */}
      <Block x={x0 - 20} y={floorY} w={x1 - x0 + 40} h={34} fill="#a7835c" shadow="bottom" sw={6} />
      <rect x={x0} y={floorY + 34} width={x1 - x0} height={bsY - floorY - 34} fill="#d8d2c4" stroke={INK} strokeWidth={6} />
      <rect x={x0 - 30} y={floorY + 34} width={30} height={bsY - floorY + 20} fill="#9a958a" stroke={INK} strokeWidth={5} />
      <Block x={x0 - 30} y={bsY} w={x1 - x0 + 60} h={40} fill="#a9a399" shadow="bottom" sw={6} />
      {/* the floor drain grate */}
      <rect x={1010} y={bsY - 8} width={90} height={16} rx={6} fill="#5a5f6a" stroke={INK} strokeWidth={4} />
      {flood > 0 ? <path d={`M${x0},${bsY} L${x0},${bsY - 70 * flood + 4 * Math.sin(t / 7)} Q${(x0 + x1) / 2},${bsY - 70 * flood - 6} ${x1},${bsY - 70 * flood + 4 * Math.cos(t / 6)} L${x1},${bsY} Z`} fill={WASTE} opacity={0.85} stroke={INK} strokeWidth={4} /> : null}
      {/* the drain line from the toilet down through the basement to the sewer at the wall */}
      <path d={`M${drainX},${floorY + 30} L${drainX},${s0 - 40} L${x0 - 30},${sewerY(x0 - 30)}`} fill="none" stroke={INK} strokeWidth={42} strokeLinejoin="round" />
      <path d={`M${drainX},${floorY + 30} L${drainX},${s0 - 40} L${x0 - 30},${sewerY(x0 - 30)}`} fill="none" stroke="#e7e2d6" strokeWidth={28} strokeLinejoin="round" />
      {/* the floor drain's branch under the slab, joining the drain line */}
      <path d={`M1055,${bsY + 6} L1055,${bsY + 20} L${drainX},${bsY + 20}`} fill="none" stroke={INK} strokeWidth={30} strokeLinejoin="round" />
      <path d={`M1055,${bsY + 6} L1055,${bsY + 20} L${drainX},${bsY + 20}`} fill="none" stroke="#e7e2d6" strokeWidth={18} strokeLinejoin="round" />
      <rect x={1010} y={bsY - 8} width={90} height={16} rx={6} fill="#5a5f6a" stroke={INK} strokeWidth={4} />
      {flush > 0 ? <path d={`M${drainX},${floorY + 30} L${drainX},${s0 - 40} L${x0 - 30},${sewerY(x0 - 30)}`} pathLength={1} fill="none" stroke={WASTE} strokeWidth={18} strokeDasharray={`${flush} 1`} strokeLinejoin="round" /> : null}
    </g>
  );
};

/** How tall the tree stands at size `s`, from the lawn to the top of its crown (px). */
export const treeHeight = (s = 1) => { const h = 160 + 380 * s, cr = 70 + 170 * s; return h + cr * 0.3 + cr * 0.45 + cr * 0.62; };

/** The tree on the lawn: trunk, crown, `s` 0..1 its size (a sapling to grown), swaying with `t`. */
export const Tree: React.FC<{ t: number; s?: number; x?: number; shake?: number; oak?: boolean }> = ({ t, s = 1, x = TX, shake = 0, oak = false }) => {
  const h = 160 + 380 * s, w = 34 + 40 * s, sway = 4 * Math.sin(t / 30) + shake * 10 * Math.sin(t * 1.6);
  const cr = 70 + 170 * s;
  return (
    <g transform={`rotate(${sway * 0.4} ${x} ${GY})`}>
      <path d={`M${x - w / 2},${GY} L${x - w * 0.3},${GY - h} L${x + w * 0.3},${GY - h} L${x + w / 2},${GY} Z`} fill="#7a5233" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[[-0.6, -0.1], [0.55, 0], [0, -0.45], [-0.25, 0.25], [0.3, 0.3]].map(([dx, dy], i) => (
        <circle key={i} cx={x + dx! * cr + sway} cy={GY - h - cr * 0.3 + dy! * cr} r={cr * 0.62} fill={oak ? (i % 2 ? "#4f8a3a" : "#3f7a2e") : (i % 2 ? "#5fa548" : "#4a9139")} stroke={INK} strokeWidth={6} />
      ))}
    </g>
  );
};

/** The tree's roots under the lawn: a shallow wide mat, `k` 0..1 how far they have spread, `reach` how wide (px each side). */
export const Roots: React.FC<{ k?: number; reach?: number; glow?: number; x?: number }> = ({ k = 1, reach = 520, glow = 0, x = TX }) => {
  const R = rng("roots92");
  const lines = Array.from({ length: 12 }, (_, i) => {
    const side = i % 2 ? 1 : -1, far = (0.4 + 0.6 * R()) * reach * k, dep = 60 + R() * 200;
    return { d: `M${x + side * 14},${GY + 10} Q${x + side * far * 0.4},${GY + dep * 0.9} ${x + side * far},${GY + dep * (0.6 + 0.4 * R())}`, w: 8 + R() * 14 };
  });
  return (
    <g>
      {glow > 0 ? lines.map((l, i) => <path key={`g${i}`} d={l.d} fill="none" stroke="#ffe27a" strokeWidth={l.w + 22} strokeLinecap="round" opacity={0.35 * glow} />) : null}
      {lines.map((l, i) => <path key={i} d={l.d} fill="none" stroke={INK} strokeWidth={l.w + 8} strokeLinecap="round" />)}
      {lines.map((l, i) => <path key={`c${i}`} d={l.d} fill="none" stroke="#8a5a34" strokeWidth={l.w} strokeLinecap="round" />)}
    </g>
  );
};

/** The roots inside the sewer at the joint: hairy strands filling the pipe `k` 0..1 (spread along it and edge to edge),
 * `tip` 0..1 a single root coming down through the soil into the gap, `gap` px the joint's opening, `drip` 0..1. */
export const JointRoots: React.FC<{ t: number; k: number; tip?: number; gap?: number; drip?: number; glow?: number }> = ({ t, k, tip = 1, gap = 10, drip = 0, glow = 0 }) => {
  const R = rng("jroots92");
  const inner = SD * 0.31;
  const strands = Array.from({ length: 34 }, (_, i) => ({ y: (R() * 2 - 1) * inner, len: 60 + R() * 280, dir: i % 2 ? 1 : -1, ph: R() * 6 }));
  const span = k;
  return (
    <g>
      {/* the feeder root down through the soil to the joint */}
      <path d={`M${JX - 40},${GY + 120} Q${JX - 60},${JY - 120} ${JX + 4},${JY - SD * 0.45}`} pathLength={1} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" strokeDasharray={`${tip} 1`} />
      <path d={`M${JX - 40},${GY + 120} Q${JX - 60},${JY - 120} ${JX + 4},${JY - SD * 0.45}`} pathLength={1} fill="none" stroke="#c99a6a" strokeWidth={11} strokeLinecap="round" strokeDasharray={`${tip} 1`} />
      {glow > 0 ? <circle cx={JX} cy={JY} r={70} fill="#ffe27a" opacity={0.35 * glow} /> : null}
      <g transform={`rotate(${SLOPE} ${JX} ${JY})`}>
        {/* the gap at the joint */}
        <rect x={JX - gap / 2} y={JY - SD * 0.5} width={gap} height={SD} fill="#2b2420" />
        {span > 0 ? strands.map((s, i) => {
          const L = s.len * span, yy = JY + s.y * Math.min(1, 0.3 + span);
          const wig = 6 + 4 * Math.sin(t / 9 + s.ph);
          const d = `M${JX},${JY + s.y * 0.3} q${(s.dir * L) / 3},${-wig} ${(s.dir * L) / 2},${(yy - JY) * 0.6} t${(s.dir * L) / 2},${wig * 0.6}`;
          return <g key={i}><path d={d} fill="none" stroke="#5a3d22" strokeWidth={9 + (i % 4)} strokeLinecap="round" />
            <path d={d} fill="none" stroke={i % 3 ? "#f3e4c4" : "#ddc193"} strokeWidth={5 + (i % 4)} strokeLinecap="round" /></g>;
        }) : null}
      </g>
      {drip > 0 ? Array.from({ length: 3 }, (_, i) => <circle key={i} cx={JX - 10 + i * 12} cy={JY + SD * 0.5 + ((t * 3 + i * 30) % 90)} r={8} fill={WASTE} stroke={INK} strokeWidth={3} opacity={drip} />) : null}
    </g>
  );
};

/** The front yard cut open: sky, the house, the lawn and soil, the sewer line with waste to `waste` 0..1 (from the house
 * end) and a damp patch round the joint. Children draw over the soil (roots, gauges). */
export const Yard: React.FC<{ t: number; waste?: number; flow?: number; damp?: number; sky?: string; tree?: number; treeShake?: number; flood?: number; flush?: number; front?: React.ReactNode; children?: React.ReactNode }> = ({
  t, waste = 0.6, flow = 0.3, damp = 0, sky = "#a8dcf5", tree = 1, treeShake = 0, flood = 0, flush = 0, front, children,
}) => (
  <g>
    <rect x={-1400} y={-1400} width={3400} height={GY + 1400} fill={sky} />
    <Soil x={SX} y={GY} w={SW} h={2200} t={t} seed="yard92" water={GY + 660} />
    <House t={t} flood={flood} flush={flush} />
    {damp > 0 ? <ellipse cx={JX} cy={JY + 30} rx={170 * damp} ry={120 * damp} fill="#3a2a1e" opacity={0.45} /> : null}
    {children}
    <Underground x={SX} y={GY} w={SW} t={t} sewer={{ depth: DEPTH, d: SD, to: "left", joint: JK, k: waste, flow, water: WASTE }} main={{ depth: 560, k: 1, flow: 0.4 }} gravel={{ h: 50 }} />
    <Tree t={t} s={tree} shake={treeShake} />
    {front}
  </g>
);

/** A fill gauge strapped on the pipe: how full of roots it is, `k` 0..1. */
export const FillBar: React.FC<{ k: number; x?: number }> = ({ k, x = 300 }) => {
  const y = sewerY(x) - 220;
  return (
    <g>
      <line x1={x + 40} y1={y + 150} x2={x + 40} y2={sewerY(x) - SD / 2} stroke={INK} strokeWidth={8} />
      <rect x={x} y={y - 150} width={80} height={300} rx={40} fill="#eef2f7" stroke={INK} strokeWidth={6} />
      <rect x={x + 12} y={y + 138 - 276 * Math.min(1, k)} width={56} height={276 * Math.min(1, k)} rx={28} fill={k > 0.8 ? "#e23b34" : "#c9a878"} />
    </g>
  );
};

/** A big ? at a point, bobbing. */
export const Query: React.FC<{ k: number; t: number; x: number; y: number }> = ({ k, t, x, y }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 10) * 8}) scale(${0.4 + 0.6 * Math.min(1, k)})`} opacity={Math.min(1, k * 1.5)}>
      <circle cx={0} cy={0} r={78} fill="#ffd84a" stroke={INK} strokeWidth={6} />
      <Txt x={0} y={4} size={116} fill={INK}>?</Txt>
    </g>
  );
};

/** A cut on a spoken word from the wide yard to the close joint and back: `on` the frame it cuts in, `off` the frame it
 * cuts out (Infinity: it stays). Returns whether the close shot shows, a white flash at each cut and a small punch-in
 * (1.08 to 1) that settles after the cut in. */
export function closeCut(t: number, on: number, off = Infinity, flashIn = true): { show: boolean; flash: number; punch: number } {
  const show = t >= on && t < off;
  const flash = (flashIn ? Math.max(0, 1 - Math.abs(t - on) / 4) * 0.6 : 0) + (Number.isFinite(off) ? Math.max(0, 1 - Math.abs(t - off) / 4) * 0.7 : 0);
  const q = interpolate(t, [on, on + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
  return { show, flash: Math.min(0.8, flash), punch: 1.08 - 0.08 * q };
}

/**
 * The joint up close, a part no bigger than a hand filling the frame (drawn big in the place, screen coordinates): the
 * clay sewer cut open lengthwise, falling to the left, the left length's end slipped out of the right one's bell, the
 * soil round it with its stones, gravel bed and water table.
 *   k      0..1 the root mass inside: hairy strands spreading both ways from the gap, packed edge to edge at 1
 *   tip    0..1 the feeder root down through the soil into the gap
 *   thin   0..1 a single hair-thin white root tip creeping along the damp to the gap (0 hides it), `thick` 0..1 it swells
 *   gap    0..1 how far the joint has slipped apart (a hairline to a finger's width)
 *   drip   0..1 waste seeping out of the gap's bottom into the soil, `damp` 0..1 the dark wet patch round it
 *   flow   0..1 the waste running down the pipe; `back` 0..1 waste piling up behind the roots (the uphill, right side)
 *   trail  0..1 the damp trail through the soil that the thin root follows
 *   lit    0..1 a light running down the feeder root from the tree to the gap
 *   glow   0..1 a halo on the gap, `crack` 0..1 a red sketched crack over the joint, `z` a pull back (1 = close)
 */
export const JointClose: React.FC<{
  t: number; k?: number; tip?: number; thin?: number; thick?: number; gap?: number; drip?: number; damp?: number; flow?: number;
  back?: number; glow?: number; crack?: number; z?: number; dampGlow?: number; lit?: number; trail?: number;
}> = ({ trail = 0, lit = 0, t, k = 0, tip = 1, thin = 0, thick = 0, gap = 0.5, drip = 0, damp = 0, flow = 0.5, back = 0, glow = 0, crack = 0, z = 1, dampGlow = 0 }) => {
  const CX = 540, CY = 860, ROT = -4;
  const H = 200, WALL = 52, IH = H - WALL;            // the pipe's half height, wall, inner half height
  const g = 8 + 46 * gap;                            // the gap at the joint, px
  const BX = 10;                                     // the bell's mouth (the right length's left end)
  const sx = BX - g;                                 // the left length's end, slipped out of the bell
  const R = rng("close92");
  const stones = Array.from({ length: 46 }, () => ({ x: -200 + R() * 1480, y: -100 + R() * 2100, r: 12 + R() * 34, c: R() }));
  const specksD = Array.from({ length: 260 }, () => `M${(R() * 1080).toFixed(0)},${(R() * 1920).toFixed(0)}h0.1`).join("");
  const rootlets = Array.from({ length: 22 }, () => {
    const x = R() * 1080, y = R() * 520, l = 60 + R() * 120, lean = (R() - 0.5) * 80;
    return `M${x.toFixed(0)},${y.toFixed(0)} q${(lean * 0.3).toFixed(0)},${(l * 0.5).toFixed(0)} ${lean.toFixed(0)},${l.toFixed(0)}`;
  }).join("");
  const strands = Array.from({ length: 46 }, (_, i) => ({ y: -IH + 18 + R() * (2 * IH - 36), len: 120 + R() * 560, dir: i % 2 ? 1 : -1, ph: R() * 6, w: 7 + R() * 7 }));
  const hairs = Array.from({ length: 90 }, () => ({ s: R(), side: R() > 0.5 ? 1 : -1, l: 10 + R() * 18, a: R() }));
  const wl = IH - 60;                                // the waste's surface inside (local y)
  const backH = 150 * back;
  // the feeder root from the upper left of the frame down to the gap's top
  const feed = `M${-300},${-582} C${-240},${-430} ${-40},${-400} ${sx + g / 2 - 6},${-H - 40} L${sx + g / 2},${-H + WALL + 10}`;
  const thinD = `M${-430},${-150} C${-330},${-330} ${-160},${-320} ${-70},${-H - 70} S${sx + g / 2 - 10},${-H - 30} ${sx + g / 2},${-H + WALL + 40}`;
  return (
    <g transform={`translate(${CX} ${CY}) scale(${z}) translate(${-CX} ${-CY})`}>
      {/* the soil: layers, specks, stones, the water table at the bottom */}
      <rect x={-600} y={-600} width={2280} height={3200} fill="#8a6040" />
      <path d={`M-600,300 L1680,300 L1680,420 Q540,450 -600,410 Z`} fill={shade("#8a6040", -0.3)} />
      <path d={`M-600,1300 Q300,1260 1680,1320 L1680,2600 L-600,2600 Z`} fill={shade("#8a6040", -0.14)} />
      <path d={specksD} fill="none" stroke={shade("#8a6040", -0.4)} strokeWidth={9} strokeLinecap="round" opacity={0.5} />
      {stones.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r} ry={s.r * 0.7} fill={s.c > 0.5 ? "#a58a6e" : "#6e553f"} stroke={INK} strokeWidth={4} />)}
      <path d={rootlets} fill="none" stroke="#c9a878" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      {/* the lawn along the top, the tree's trunk standing on it at the left, its root flare going into the soil */}
      <rect x={-600} y={-600} width={2280} height={880} fill="#a8dcf5" />
      <rect x={-600} y={276} width={2280} height={34} fill="#5daa4a" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 22 }, (_, i) => { const x = -40 + i * 56, sw = 5 * Math.sin(t / 14 + i); return <path key={i} d={`M${x},280 l${8 + sw},-34 l6,30 l${10 + sw},-26 l4,30`} fill="#6cbf55" stroke={INK} strokeWidth={4} strokeLinejoin="round" />; })}
      <g transform={`rotate(${1.2 * Math.sin(t / 30)} 150 290)`}>
        <path d={`M70,-600 L80,240 Q50,290 0,312 L330,312 Q260,290 240,240 L250,-600 Z`} fill="#7a5233" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M130,-600 L134,220 M190,-600 L188,210`} fill="none" stroke="#5e3d24" strokeWidth={6} />
      </g>
      <rect x={-600} y={1560} width={2280} height={1000} fill="#3fa9f5" opacity={0.4} />
      <path d={`M-600,1560 ${Array.from({ length: 50 }, (_, i) => `L${-600 + i * 50},${1560 + Math.sin(t / 8 + i) * 6}`).join(" ")}`} fill="none" stroke="#bfe6ff" strokeWidth={7} />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={(i * 97 + t * 1.2) % 1180 - 50} cy={1620 + ((i * 61) % 260)} r={7} fill="#e6f6ff" opacity={0.7} data-probe="skip" />)}
      {damp > 0 ? (
        <g>
          <ellipse cx={CX - 120} cy={CY - 250} rx={460 * damp} ry={230 * damp} fill="#3a2a1e" opacity={0.5} />
          <ellipse cx={CX - 60} cy={CY - 200} rx={300 * damp} ry={150 * damp} fill="#2c1f16" opacity={0.45} />
          <ellipse cx={CX - 20} cy={CY + 330} rx={360 * damp} ry={200 * damp} fill="#2c1f16" opacity={0.4} />
          {dampGlow > 0 ? (
            <g>
              <ellipse cx={CX - 120} cy={CY - 250} rx={440} ry={220} fill="#7fd0ff" opacity={0.3 * dampGlow} />
              {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={CX - 480 + i * 60 + 10 * Math.sin(t / 7 + i)} cy={CY - 250 + 120 * Math.sin(i * 1.7)} r={9} fill="#e6f6ff" opacity={0.85 * dampGlow} data-probe="skip" />)}
            </g>
          ) : null}
        </g>
      ) : null}
      <g transform={`translate(${CX} ${CY}) rotate(${ROT})`}>
        {/* the gravel bed under the pipe */}
        <rect x={-1500} y={H - 10} width={3000} height={150} fill="#77716a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-1400 + i * 41 + (i % 3) * 7} cy={H + 30 + (i % 4) * 26} r={12 + (i % 3) * 4} fill={i % 2 ? "#c9c2b6" : "#a9a298"} stroke={INK} strokeWidth={3} />)}
        {/* the inside of the pipe */}
        <rect x={-1500} y={-IH} width={3000} height={2 * IH} fill="#3b3833" />
        <rect x={-1500} y={-IH} width={3000} height={40} fill="#2a2724" />
        {/* the waste along the bottom, running downhill to the left; piling up on the right when the roots block it */}
        <path d={`M-1500,${wl} ${Array.from({ length: 31 }, (_, i) => { const x = -1500 + i * 100; return `L${x},${wl - (x > sx ? backH * Math.min(1, (x - sx) / 300) : 0) + Math.sin(t / 6 + i) * 4}`; }).join(" ")} L1500,${IH} L-1500,${IH} Z`} fill={WASTE} stroke={INK} strokeWidth={4} />
        {flow > 0 ? Array.from({ length: 10 }, (_, i) => {
          const x = 1400 - ((i * 300 + t * 9 * flow) % 2900);
          return <line key={i} x1={x} y1={wl + 26} x2={x + 90} y2={wl + 26} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.55} />;
        }) : null}
        {/* the roots inside: a packed mass behind, hairy strands from the gap both ways */}
        {k > 0.02 ? (
          <g>
            <path d={`M${sx},${-IH + 6} C${sx - 420 * k},${-IH + 20} ${sx - 560 * k},${IH * k - 10} ${sx - 140 * k},${IH - 8} L${sx + 160 * k},${IH - 8} C${sx + 560 * k},${IH * k} ${sx + 460 * k},${-IH + 30} ${sx + 40},${-IH + 6} Z`}
              fill="#cfae7c" stroke="#6b4a2a" strokeWidth={5} opacity={Math.min(1, k * 1.6)} />
            {strands.map((st, i) => {
              const L = st.len * k, wig = 14 + 10 * Math.sin(t / 9 + st.ph);
              const yy = Math.max(-IH + 10, Math.min(IH - 10, st.y * Math.min(1, 0.25 + k)));
              const d = `M${sx + g / 2},${-IH + 4} q${(st.dir * L) / 4},${(yy + IH) * 0.5 - wig} ${(st.dir * L) / 2},${yy + IH} t${(st.dir * L) / 2},${wig * 0.5}`;
              return (
                <g key={i}>
                  <path d={d} fill="none" stroke="#6b4a2a" strokeWidth={st.w + 5} strokeLinecap="round" />
                  <path d={d} fill="none" stroke={i % 3 ? "#f3e4c4" : "#ddc193"} strokeWidth={st.w} strokeLinecap="round" />
                </g>
              );
            })}
            {hairs.map((h, i) => {
              const hx = sx + (h.s - 0.5) * 900 * k, hy = -IH + 30 + h.a * (2 * IH - 60) * Math.min(1, 0.3 + k);
              return <line key={i} x1={hx} y1={hy} x2={hx + h.side * h.l} y2={hy - h.l * 0.6} stroke="#f3e4c4" strokeWidth={3} opacity={Math.min(1, k * 2)} />;
            })}
          </g>
        ) : null}
        {/* the left length (its end slipped out of the bell) */}
        <rect x={-1500} y={-H} width={1500 + sx} height={WALL} fill="#c9825a" stroke={INK} strokeWidth={6} />
        <rect x={-1500} y={IH} width={1500 + sx} height={WALL} fill="#b8734d" stroke={INK} strokeWidth={6} />
        {/* the right length with its bell over the joint */}
        <rect x={BX} y={-H} width={1500} height={WALL} fill="#c9825a" stroke={INK} strokeWidth={6} />
        <rect x={BX} y={IH} width={1500} height={WALL} fill="#b8734d" stroke={INK} strokeWidth={6} />
        <path d={`M${BX - 4},${-H - 44} L${BX + 230},${-H - 44} Q${BX + 270},${-H - 44} ${BX + 280},${-H} L${BX + 280},${-H + WALL} L${BX - 4},${-H + WALL} Z`} fill="#b06c46" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${BX - 4},${H + 44} L${BX + 230},${H + 44} Q${BX + 270},${H + 44} ${BX + 280},${H} L${BX + 280},${H - WALL} L${BX - 4},${H - WALL} Z`} fill="#a05f3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={BX + 20} y={-H - 34} width={200} height={12} rx={6} fill="#ffffff" opacity={0.3} />
        <rect x={-1480} y={-H + 10} width={1460 + sx} height={10} rx={5} fill="#ffffff" opacity={0.28} />
        {/* the gap, dark, top and bottom */}
        <rect x={sx} y={-H - 44} width={g} height={WALL + 44} fill="#1a1410" />
        <rect x={sx} y={IH} width={g} height={WALL + 44} fill="#1a1410" />
        {glow > 0 ? <ellipse cx={sx + g / 2} cy={-H + 10} rx={130} ry={110} fill="#ffe27a" opacity={0.45 * glow} /> : null}
        {glow > 0 ? <ellipse cx={sx + g / 2} cy={H - 10} rx={90} ry={80} fill="#ffe27a" opacity={0.3 * glow} /> : null}
        {/* waste seeping out of the gap's bottom: a wet plume into the gravel and soil, drops running down it */}
        {drip > 0 ? <path d={`M${sx - 4},${H} C${sx - 60 * drip},${H + 140 * drip} ${sx - 90 * drip},${H + 300 * drip} ${sx + g / 2},${H + 360 * drip} C${sx + g + 90 * drip},${H + 300 * drip} ${sx + g + 60 * drip},${H + 140 * drip} ${sx + g + 4},${H} Z`} fill="#5f6a34" stroke={INK} strokeWidth={4} opacity={0.75 * drip} /> : null}
        {drip > 0 ? Array.from({ length: 5 }, (_, i) => {
          const c = ((t * 2.2 + i * 37) % 180) / 180;
          return <ellipse key={i} cx={sx + g / 2 + (i - 2) * 8 + c * 30 * (i % 2 ? 1 : -1)} cy={H + 30 + c * 300} rx={16 * (1 - c * 0.4)} ry={22 * (1 - c * 0.4)} fill="#b8c46a" stroke={INK} strokeWidth={4} opacity={drip * (1 - c * 0.7)} />;
        }) : null}
        {/* the feeder root from the tree, down through the soil into the gap */}
        {tip > 0.01 ? (
          <g>
            <path d={feed} pathLength={1} fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeDasharray={`${tip} 1`} />
            <path d={feed} pathLength={1} fill="none" stroke="#9a6a40" strokeWidth={32} strokeLinecap="round" strokeDasharray={`${tip} 1`} />
            <path d={feed} pathLength={1} fill="none" stroke="#c99a6a" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${tip} 1`} opacity={0.8} />
            {lit > 0 && lit < 1 ? <path d={feed} pathLength={1} fill="none" stroke="#ffe27a" strokeWidth={26} strokeLinecap="round" strokeDasharray={`0.18 1`} strokeDashoffset={0.18 - 1.1 * lit} opacity={0.9} /> : null}
          </g>
        ) : null}
        {trail > 0 ? <path d={thinD} pathLength={1} fill="none" stroke="#24180f" strokeWidth={90} strokeLinecap="round" opacity={0.45 * trail} strokeDasharray={`${trail} 1`} /> : null}
        {trail > 0 ? <path d={thinD} pathLength={1} fill="none" stroke="#7fd0ff" strokeWidth={14} strokeLinecap="round" opacity={0.5 * trail} strokeDasharray="0.02 0.05" strokeDashoffset={-t / 120} /> : null}
        {thin > 0.01 ? (
          <g>
            <path d={thinD} pathLength={1} fill="none" stroke="#6b4a2a" strokeWidth={10 + 22 * thick} strokeLinecap="round" strokeDasharray={`${thin} 1`} />
            <path d={thinD} pathLength={1} fill="none" stroke="#fbf3e2" strokeWidth={5 + 18 * thick} strokeLinecap="round" strokeDasharray={`${thin} 1`} />
            {thin < 0.99 ? <path d={thinD} pathLength={1} fill="none" stroke="#fff7b0" strokeWidth={18 + 10 * thick} strokeLinecap="round" strokeDasharray={`0 ${Math.max(0, thin - 0.03)} 0.03 2`} /> : null}
          </g>
        ) : null}
        {crack > 0 ? <path d={`M${sx - 230},${-H - 230} l100,80 l-60,70 l120,80 l-50,100 l110,90 l-40,80`} pathLength={1} fill="none" stroke="#e23b34" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${crack} 1`} /> : null}
      </g>
    </g>
  );
};

const props = { House, Tree, Roots, JointRoots, Yard, FillBar, Query, JointClose, closeCut };
export default props;
