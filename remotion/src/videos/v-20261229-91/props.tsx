// Shared pieces for v-20261229-91 (why American houses are built of wood): one living-room wall of a two-story
// wood-frame house in section, its drywall coming off to the 2x4 studs, the bare frame racking in the wind, the plywood
// skin and its nails bracing it; and the whole house as its frame, on its slab and footing in layered soil.
import React from "react";
import { interpolate, interpolateColors } from "remotion";
import { Ball, Block, EASE, Glow, INK, Limb, STROKE, Txt, shade, type Motion } from "../../flat/kit";
import { Soil, Underground } from "../../flat/house";
import { FrameHouse, SlantGauge, StudWall, WOOD, WOOD_DARK, WindStreaks } from "../../flat/frame";
import { Char } from "../../flat/cast";

export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur0 = 24): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(34, dur0);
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

/** a cut inside a beat at frame `on` (until `off`): which side shows, a flash on the cut */
export function cutAt(t: number, on: number, off = Infinity): { show: boolean; flash: number } {
  const show = t >= on && t < off;
  const flash = Math.max(0, 1 - Math.abs(t - on) / 4) * 0.6 + (Number.isFinite(off) ? Math.max(0, 1 - Math.abs(t - off) / 4) * 0.6 : 0);
  return { show, flash: Math.min(0.8, flash) };
}

// the wall world
export const FY = 1250;                 // the living-room floor (top of the slab)
export const WX = 120, WW = 840, WH = 700;
export const WTOP = FY - WH;            // the wall's top plate
export const N = 7;                     // studs in the wall
export const STUD_GAP = (WW - Math.max(22, (WW / N) * 0.2)) / (N - 1);
export const GX = 540, GYG = 330;       // the slant gauge

/** the room around the wall: the attic and roof over the upstairs bedroom (window, bed, a kid reading), the ceiling
 * joists carrying that floor, the living room beside the wall, and the slab, footings and layered ground below.
 * `dark` dims it for a storm, `rain` 0..1 rain and lightning in the bedroom window, `load` 0..1 the roof glowing as it
 * presses down. */
export const ROOF_EAVE = 70;
export const Room: React.FC<{ t: number; dark?: number; rain?: number; load?: number }> = ({ t, dark = 0, rain = 0, load = 0 }) => {
  const up0 = ROOF_EAVE + 30, up1 = WTOP - 60;          // the bedroom's ceiling and floor
  const ridge = -520;
  const bolt = rain > 0 ? Math.max(0, Math.sin(t / 5.3) > 0.97 ? 1 : 0) * rain : 0;
  const wx = 150, wy = up0 + 70, ww = 220, wh = 240;
  return (
    <g>
      {/* sky behind the roof */}
      <rect x={-300} y={-900} width={1700} height={up0 + 900} fill={rain > 0 ? shade("#a8dcf5", -0.35 * rain) : "#a8dcf5"} />
      {/* the attic: rafters up to the ridge, shingles over them */}
      <polygon points={`-260,${ROOF_EAVE} 540,${ridge} 1340,${ROOF_EAVE}`} fill="#4a3b2e" />
      {Array.from({ length: 9 }, (_, i) => {
        const u = (i + 1) / 10;
        const bx = -260 + u * 1600;
        const ty = ROOF_EAVE - (ROOF_EAVE - ridge) * (1 - Math.abs(2 * u - 1));
        return <Limb key={i} a={[bx, ROOF_EAVE]} b={[bx, ty + 20]} w={22} color={WOOD} sw={4} />;
      })}
      <Limb a={[-80, ROOF_EAVE - 10]} b={[1160, ROOF_EAVE - 10]} w={22} color={WOOD} sw={4} />
      <path d={`M-300,${ROOF_EAVE + 24} L540,${ridge - 40} L1380,${ROOF_EAVE + 24}`} fill="none" stroke={INK} strokeWidth={66} strokeLinejoin="round" />
      <path d={`M-300,${ROOF_EAVE + 24} L540,${ridge - 40} L1380,${ROOF_EAVE + 24}`} fill="none" stroke="#6a5a7a" strokeWidth={52} strokeLinejoin="round" />
      <path d={`M-300,${ROOF_EAVE + 24} L540,${ridge - 40} L1380,${ROOF_EAVE + 24}`} fill="none" stroke={shade("#6a5a7a", -0.2)} strokeWidth={4} strokeDasharray="30 26" strokeLinejoin="round" />
      {load > 0 ? <polygon points={`-260,${ROOF_EAVE} 540,${ridge} 1340,${ROOF_EAVE}`} fill="#ff6a4a" opacity={0.22 * load * (0.8 + 0.2 * Math.sin(t / 4))} /> : null}
      {/* the ceiling joists under the attic */}
      <Block x={-300} y={ROOF_EAVE} w={1700} h={30} fill={WOOD_DARK} shadow={false} sw={5} />
      {/* upstairs: the bedroom */}
      <rect x={-300} y={up0} width={1700} height={up1 - up0} fill="#dfe7f0" />
      <rect x={-300} y={up1 - 34} width={1700} height={34} fill="#c9d3df" />
      {/* its window, sky outside, rain and lightning in a storm */}
      <Block x={wx - 14} y={wy - 14} w={ww + 28} h={wh + 28} fill="#f7f3ea" r={6} shadow="bottom" sw={5} />
      <rect x={wx} y={wy} width={ww} height={wh} fill={rain > 0 ? shade("#8fc9ef", -0.45 * rain) : "#8fc9ef"} stroke={INK} strokeWidth={4} />
      {bolt > 0 ? <rect x={wx} y={wy} width={ww} height={wh} fill="#ffffff" opacity={0.8 * bolt} /> : null}
      {rain > 0 ? Array.from({ length: 12 }, (_, i) => {
        const rx = wx + ((i * 37) % ww), ry = wy + ((i * 61 + t * 22) % wh);
        return <line key={i} x1={rx} y1={ry} x2={rx - 10} y2={Math.min(wy + wh, ry + 30)} stroke="#e8f2ff" strokeWidth={4} opacity={0.8 * rain} />;
      }) : <Ball x={wx + 160 + 6 * Math.sin(t / 60)} y={wy + 70} r={26} fill="#ffffff" shadow={false} sw={3} />}
      <line x1={wx + ww / 2} y1={wy} x2={wx + ww / 2} y2={wy + wh} stroke="#f7f3ea" strokeWidth={10} />
      <line x1={wx} y1={wy + wh / 2} x2={wx + ww} y2={wy + wh / 2} stroke="#f7f3ea" strokeWidth={10} />
      <path d={`M${wx - 30},${wy - 20} Q${wx + 10 + 6 * Math.sin(t / 25)},${wy + wh / 2} ${wx - 20},${wy + wh + 30} L${wx - 60},${wy + wh + 30} L${wx - 60},${wy - 20} Z`} fill="#7cc6a8" stroke={INK} strokeWidth={4} />
      <path d={`M${wx + ww + 30},${wy - 20} Q${wx + ww - 10 + 6 * Math.sin(t / 27)},${wy + wh / 2} ${wx + ww + 20},${wy + wh + 30} L${wx + ww + 60},${wy + wh + 30} L${wx + ww + 60},${wy - 20} Z`} fill="#7cc6a8" stroke={INK} strokeWidth={4} />
      {/* the bed: headboard, mattress, blanket, pillow; a kid standing beside it reading */}
      <Block x={1000} y={up1 - 250} w={40} h={250} fill="#9a6a44" r={8} shadow={false} sw={5} />
      <Block x={720} y={up1 - 120} w={300} h={70} fill="#f7f3ea" r={12} shadow={false} sw={5} />
      <Block x={710} y={up1 - 104} w={250} h={60} fill="#e46a5a" r={14} shadow="bottom" sw={5} />
      <Block x={930} y={up1 - 150} w={80} h={40} fill="#ffffff" r={16} shadow={false} sw={4} />
      <Block x={720} y={up1 - 50} w={22} h={50} fill="#7a5638" shadow={false} sw={4} />
      <Block x={990} y={up1 - 50} w={22} h={50} fill="#7a5638" shadow={false} sw={4} />
      <Char x={684} y={up1 + 2} s={92} top="#5ac18e" hair="side" face={dark > 0.2 ? "worried" : "happy"} look={[1, 0.3]} blink={Math.floor(t / 70) % 3 === 0 && t % 70 < 4}
        armL={[40 + 4 * Math.sin(t / 30), 110]} armR={[30, 120]}
        holdL={(h) => <rect x={h[0] - 34} y={h[1] - 30} width={46} height={36} rx={4} fill="#3a8fd8" stroke={INK} strokeWidth={3} transform={`rotate(-10 ${h[0]} ${h[1]})`} />} />
      {/* the upstairs floor and the joists under it, ends cut */}
      <Block x={-300} y={WTOP - 60} w={1700} h={26} fill="#c79a62" shadow={false} sw={5} />
      <rect x={-300} y={WTOP - 34} width={1700} height={34} fill="#5a4636" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-280 + i * 110} y={WTOP - 34} width={22} height={34} fill={WOOD} stroke={INK} strokeWidth={3} />)}
      {/* the living room behind and beside the wall: walls, a baseboard, a picture */}
      <rect x={-300} y={WTOP} width={WX + 300 - 10} height={WH} fill="#ecdcc8" />
      <rect x={WX + WW + 10} y={WTOP} width={600} height={WH} fill="#ecdcc8" />
      <rect x={-300} y={FY - 30} width={1700} height={30} fill="#f7f3ea" stroke={INK} strokeWidth={4} />
      {/* a floor lamp on the right, lit */}
      <Limb a={[1010, FY]} b={[1010, FY - 460]} w={10} color="#6a6f7a" />
      <path d={`M960,${FY - 460} L1060,${FY - 460} L1040,${FY - 540} L980,${FY - 540} Z`} fill="#f7d98a" stroke={INK} strokeWidth={5} />
      <Glow x={1010} y={FY - 470} r={180} color="#ffd88a" o={0.45 + 0.05 * Math.sin(t / 9)} />
      {/* the floor, the slab and its footing */}
      <Block x={-300} y={FY} w={1700} h={22} fill="#a7835c" shadow={false} sw={5} />
      <Block x={-300} y={FY + 22} w={1700} h={70} fill="#b9b3a6" shadow="bottom" sw={6} />
      <Block x={WX - 40} y={FY + 92} w={110} h={120} fill="#a29c90" shadow="right" sw={5} />
      <Block x={WX + WW - 70} y={FY + 92} w={110} h={120} fill="#a29c90" shadow="right" sw={5} />
      <Soil x={-300} y={FY + 92} w={1700} h={900} t={t} water={FY + 620} seed="wood-soil" grass={false} />
      <Underground x={-300} y={FY + 92} w={1700} t={t} gravel={{ depth: 0, h: 40 }} main={{ depth: 260, k: 0 }} root={{ at: 0.1, depth: 200, spread: 160, k: 1 }} />
      {dark > 0 ? <rect x={-300} y={-900} width={1700} height={3100} fill="#141a2e" opacity={0.45 * dark} /> : null}
    </g>
  );
};

export type WallState = {
  rack?: number; sheath?: number; nails?: number; drywall?: number; insul?: number; wire?: number; brace?: number; lit?: number; bend?: number; back?: string;
};
/** the wall itself, standing on the floor */
export const Wall: React.FC<{ t: number } & WallState> = ({ t, ...s }) => (
  <StudWall x={WX} y={FY} w={WW} h={WH} t={t} n={N} seed="lr-wall" {...s} />
);

/** the slant gauge bolted to the wall: needle `k` (0 upright .. 1 folded) */
export const Gauge: React.FC<{ k: number; label?: string }> = ({ k, label = "LEAN" }) => (
  <g>
    {/* hung on the bedroom wall from a nail by a cord */}
    <path d={`M${GX - 70},${GYG - 104} L${GX},${GYG - 170} L${GX + 70},${GYG - 104}`} fill="none" stroke={INK} strokeWidth={5} />
    <circle cx={GX} cy={GYG - 172} r={9} fill="#8f98a8" stroke={INK} strokeWidth={4} />
    <SlantGauge x={GX} y={GYG} r={80} k={k} limit={0.6} label={label} size={54} />
  </g>
);

/** a forearm and fist coming in from the right that knocks on the wall at (x, y): `k` 0..1 the knock (1 = touching);
 * a sleeve, a tapered forearm, a wrist and a closed fist with four knuckles and the thumb wrapped over */
export const Knock: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  const hx = x + 52 + 90 * (1 - k);
  const SK = "#c98652";
  const lift = -10 * (1 - k);
  return (
    <g transform={`rotate(${lift} ${hx + 300} ${y + 140})`}>
      <path d={`M${hx + 60},${y - 34} L${hx + 470},${y + 120} L${hx + 440},${y + 210} L${hx + 50},${y + 40} Z`} fill={SK} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d={`M${hx + 120},${y + 40} L${hx + 450},${y + 172}`} stroke={shade(SK, -0.18)} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${hx + 300},${y + 40} L${hx + 560},${y + 130} L${hx + 520},${y + 260} L${hx + 270},${y + 150} Z`} fill="#2c6fb3" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d={`M${hx + 300},${y + 40} L${hx + 270},${y + 150}`} stroke={shade("#2c6fb3", -0.3)} strokeWidth={10} />
      {/* the fist: palm block, four knuckles stacked on the wall side, the thumb across them */}
      <rect x={hx - 30} y={y - 62} width={120} height={124} rx={34} fill={SK} stroke={INK} strokeWidth={STROKE} />
      {[-42, -14, 14, 42].map((d, i) => <ellipse key={i} cx={hx - 30} cy={y + d} rx={22} ry={15} fill={shade(SK, 0.06)} stroke={INK} strokeWidth={4} />)}
      <path d={`M${hx + 70},${y + 28} Q${hx + 10},${y + 4} ${hx - 6},${y + 34} Q${hx + 20},${y + 56} ${hx + 76},${y + 54}`} fill={shade(SK, -0.05)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${hx + 60},${y - 46} q12,10 0,22`} fill="none" stroke={shade(SK, -0.3)} strokeWidth={4} />
    </g>
  );
};

/** rings spreading from a knock at frame `f0` */
export const KnockRings: React.FC<{ x: number; y: number; t: number; f0: number }> = ({ x, y, t, f0 }) => {
  if (t < f0) return null;
  return (
    <g>
      {[0, 6, 12].map((d, i) => {
        const p = (t - f0 - d) / 22;
        if (p < 0 || p > 1) return null;
        return <circle key={i} cx={x} cy={y} r={30 + 150 * p} fill="none" stroke="#ffffff" strokeWidth={8 * (1 - p) + 2} opacity={1 - p} />;
      })}
    </g>
  );
};

/** A builder (hard hat, tool belt) at (x, y) feet, holding a nail gun in the right hand aimed at the wall */
export const Builder: React.FC<{ x: number; y: number; s?: number; aim?: number; fire?: number; face?: "neutral" | "happy" | "grin" }> = ({ x, y, s = 300, aim = 80, fire = 0, face = "neutral" }) => (
  <Char x={x} y={y} s={s} top="#e98b2a" pants="#3b4a6b" hair="cap" hat="#ffd23a" outfit="tee" face={face} look={[-1, 0]}
    armR={[aim, aim - 10]} armL={[40, 70]}
    holdR={(h) => (
      <g transform={`translate(${h[0]} ${h[1]})`}>
        <rect x={-110} y={-30} width={120} height={48} rx={10} fill="#d23b2f" stroke={INK} strokeWidth={5} />
        <rect x={-150} y={-18} width={44} height={24} rx={6} fill="#5a5f6a" stroke={INK} strokeWidth={4} />
        <rect x={-20} y={10} width={28} height={56} rx={6} fill="#2f2a33" stroke={INK} strokeWidth={4} />
        {fire > 0 ? <circle cx={-160} cy={-6} r={16 + 24 * fire} fill="#fff3b0" opacity={fire} /> : null}
      </g>
    )} />
);

/** The whole house as its frame on its slab, in layered soil: `skin`, `finish`, `rack`, `wind`, `rain`, `lit`, `glow` */
export const HouseWorld: React.FC<{ t: number; skin?: number; finish?: number; rack?: number; wind?: number; rain?: number; lit?: number; glow?: number; sky?: string }> = ({
  t, skin = 0, finish = 0, rack = 0, wind = 0, rain = 0, lit = -1, glow = 0,
}) => (
  <g>
    <rect x={-400} y={-300} width={1900} height={1640} fill={interpolateColors(Math.min(1, rain * 2), [0, 1], ["#a8dcf5", "#6f7f99"])} />
    {rain > 0 ? <g opacity={rain}>{Array.from({ length: 60 }, (_, i) => {
      const x = (i * 97) % 1500 - 200, y = ((i * 53 + t * 26) % 1300) - 100;
      return <line key={i} x1={x} y1={y} x2={x - 18} y2={y + 54} stroke="#dfe9f6" strokeWidth={4} opacity={0.7} />;
    })}</g> : null}
    <Soil x={-400} y={1250} w={1900} h={900} t={t} water={1800} seed="house-soil" />
    <Underground x={-400} y={1250} w={1900} t={t} gravel={{ depth: 60, h: 40 }} main={{ depth: 300, k: 0 }} root={{ at: 0.85, depth: 220, spread: 200, k: 1 }} />
    <FrameHouse x={170} y={1250} w={740} t={t} skin={skin} finish={finish} rack={rack} lit={lit} glow={glow} seed="hw" />
    <WindStreaks x={-200} y={500} w={1500} h={700} k={wind} t={t} seed="hw-wind" />
  </g>
);

export { Txt };

const props = { Room, Wall, HouseWorld };
export default props;

/** a knocking fist's reach: resting `rest` away, a wind-up dip before each rap in `raps` (frames), a strike to 1 on it */
export function rapK(t: number, raps: number[], rest = 0.35): number {
  let k = rest;
  for (const r of raps) {
    const d = t - r;
    if (d >= -7 && d < 0) k = Math.min(k, rest - (rest * (d + 7)) / 7 * 0.9);   // pull back
    if (d >= 0 && d < 3) k = Math.max(k, 0.4 + 0.6 * (d / 2));                  // strike
    if (d >= 3 && d < 9) k = Math.max(k, 1 - (1 - rest) * ((d - 3) / 6));        // rebound
  }
  return Math.max(0, Math.min(1, k));
}
