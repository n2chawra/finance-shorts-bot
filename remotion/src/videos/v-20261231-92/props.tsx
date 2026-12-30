// Shared pieces for v-20261231-92 (a septic tank pumped empty in a soaked yard floats up out of the lawn): the camera,
// where the tank sits in the back yard, the dog on the steps, and the yard as a whole with the tank in it.
import React from "react";
import { Easing, interpolate } from "remotion";
import { INK, shade, type Motion } from "../../flat/kit";
import { BackYard, Y } from "../../flat/home/yard";
import { SepticRise, SepticSection, type SepticRiseProps } from "../../flat/home/septic";
import { Rain } from "../../flat/nature";
import { Grade } from "../../flat/home/light";

export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur0 = 24): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(16, dur0);
  const ease = Easing.bezier(0.45, 0, 0.25, 1);
  const ks = [...keys].sort((a, b) => a.f - b.f);
  let cur = ks[0]!;
  let z = cur.z, cx = cur.cx, cy = cur.cy;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (m.t < k.f) break;
    const q = interpolate(m.t, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    z = cur.z + (k.z - cur.z) * q; cx = cur.cx + (k.cx - cur.cx) * q; cy = cur.cy + (k.cy - cur.cy) * q;
    cur = { f: k.f, z, cx, cy };
  }
  return { zoom: z + 0.006 * Math.sin(m.t / 50), cx: cx + 6 * Math.sin(m.t / 70), cy: cy + 4 * Math.cos(m.t / 60) };
}

/** a white flash on a cut, `w` frames wide */
export const flash = (t: number, at: number, w = 4): number => Math.max(0, 1 - Math.abs(t - at) / w);

/** where the tank sits in the back yard: left of the patio and the stepping stones, its inlet toward the house */
export const TANK = { x: 250, y: 1290, w: 500 };
export const HOUSE_PIPE: [number, number] = [236, Y.ground + 8];
/** where the hook leaves the tank and the camera, so the next beat carries on from there */
export const HOOK_END = { lift: 55, tilt: -3, cx: 330, cy: 1200 };
export const WET_LAWN = "#67ad51";

/** a farm dog standing side on, facing right: (x, y) its feet; `pull` 0..1 dragged back by the collar */
export const Dog: React.FC<{ x: number; y: number; s?: number; t: number; pull?: number }> = ({ x, y, s = 1, t, pull = 0 }) => {
  const C = "#b9824a", wag = Math.sin(t / 2.5) * 16, step = Math.sin(t / 4) * 6 * pull;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-8 * pull})`}>
      <ellipse cx={0} cy={4} rx={80} ry={12} fill={INK} opacity={0.22} />
      {[-48, -30, 34, 52].map((lx, i) => <line key={lx} x1={lx} y1={-60} x2={lx + (i % 2 ? step : -step)} y2={0} stroke={INK} strokeWidth={20} strokeLinecap="round" />)}
      {[-48, -30, 34, 52].map((lx, i) => <line key={`c${lx}`} x1={lx} y1={-60} x2={lx + (i % 2 ? step : -step)} y2={0} stroke={i < 2 ? C : shade(C, -0.12)} strokeWidth={10} strokeLinecap="round" />)}
      <path d={`M-66,-80 Q-100,${-120 - wag} -92,${-140 - wag}`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <path d={`M-66,-80 Q-100,${-120 - wag} -92,${-140 - wag}`} fill="none" stroke={C} strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={0} cy={-80} rx={74} ry={34} fill={C} stroke={INK} strokeWidth={6} />
      <ellipse cx={8} cy={-66} rx={40} ry={16} fill="#f2e2c6" />
      <g transform={`rotate(${-10 + 6 * Math.sin(t / 9)} 62 -100)`}>
        <ellipse cx={84} cy={-120} rx={36} ry={30} fill={C} stroke={INK} strokeWidth={6} />
        <ellipse cx={116} cy={-110} rx={20} ry={14} fill="#f2e2c6" stroke={INK} strokeWidth={5} />
        <circle cx={132} cy={-114} r={6} fill={INK} />
        <circle cx={92} cy={-128} r={5} fill={INK} />
        <path d="M62,-146 Q50,-120 66,-104 Q78,-128 72,-148 Z" fill={shade(C, -0.3)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <rect x={46} y={-114} width={26} height={12} rx={4} fill="#d23a2e" stroke={INK} strokeWidth={3} transform="rotate(-60 59 -108)" />
    </g>
  );
};

/** the back yard after a week of rain with the tank in its lawn; `rain` drizzle, `grey` how overcast */
export const SoakedYard: React.FC<{ t: number; tank: Omit<SepticRiseProps, "x" | "y" | "w" | "t">; rain?: number; grey?: number; under?: React.ReactNode; over?: React.ReactNode }> = ({ t, tank, rain = 0.25, grey = 0.45, under, over }) => (
  <g>
    <BackYard t={t} rain={rain} puddle={0.75} bare />
    {under}
    <SepticRise x={TANK.x} y={TANK.y} w={TANK.w} t={t} lawn={WET_LAWN} {...tank} />
    {over}
    <Grade color="#8e9aab" k={grey} />
  </g>
);

/** the ground cut open under the back lawn: a strip of the wet yard and the house's foundation above grade, then the
 * tank in its hole with the groundwater all round it (an `"under"` view). */
export const CUT = { x: 540, y: 700, w: 760 };
export const GroundCut: React.FC<{ t: number; rain?: number; children?: React.ReactNode; section: Omit<React.ComponentProps<typeof SepticSection>, "x" | "y" | "w" | "t" | "box"> }> = ({ t, rain = 0.5, section, children }) => (
  <g>
    <rect x={-300} y={-400} width={1680} height={CUT.y + 400} fill="#9aa6b4" />
    {/* the back of the house and its steps, above grade, on the left */}
    <rect x={-300} y={60} width={420} height={CUT.y - 60} fill="#efe3cc" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-300} y1={90 + i * 38} x2={120} y2={90 + i * 38} stroke={shade("#efe3cc", -0.16)} strokeWidth={3.5} />)}
    <rect x={-300} y={CUT.y - 40} width={424} height={40} fill="#b9b6ad" stroke={INK} strokeWidth={5} />
    <path d={`M-300,${CUT.y - 260} Q600,${CUT.y - 330} 1400,${CUT.y - 250} L1400,${CUT.y} L-300,${CUT.y} Z`} fill="#6f9a5f" opacity={0.6} />
    <rect x={124} y={CUT.y - 230} width={60} height={230} fill="#c79a63" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${700 + i * 70},${CUT.y} L${700 + i * 70},${CUT.y - 170} l26,-22 l26,22 L${752 + i * 70},${CUT.y}`} fill="#c79a63" stroke={INK} strokeWidth={4} />)}
    {/* the ground under the lawn */}
    <SepticSection x={CUT.x} y={CUT.y} w={CUT.w} t={t} box={{ x: -300, y: CUT.y, w: 1680, h: 1800 }} {...section} />
    {children}
    <Rain x={-300} y={-400} w={1680} h={CUT.y + 400} t={t} k={rain} seed={11} />
  </g>
);

export default SoakedYard;
