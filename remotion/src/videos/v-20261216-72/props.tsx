// Shared set for v-20261216-72 (why a real bullet arrives before its own bang): an army firing range at dawn, the
// firing point at x = 0 (the muzzle at RANGE.muzzle), the steel plate at PLATE. A shot fired at frame S puts the
// bullet at bulletX(f, S) and the bang's dome at soundR(f, S); the sound's speed is the bullet's times the ratio of
// the two speeds read from the beat's figures (FALLBACK until a beat has said both).
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { FiringRange, ProneSoldier, RANGE, RANGE_FOG, RANGE_FOG_COLOR, RANGE_SUN, Rifle, SteelPlate } from "../../three/daylight/range";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

export const PLATE = RANGE.plate;
export const PLATE_AT: V3 = [PLATE, RANGE.plateY, 0];
export const MUZZLE = RANGE.muzzle;
/** the bullet's speed on screen (slow motion), metres a frame */
export const VB = 9;
/** the sound's share of the bullet's speed before the figures are said */
const FALLBACK = 0.37;

const num = (s?: string) => {
  const v = parseFloat((s ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(v) && v > 0 ? v : 0;
};
/** the sound's share of the bullet's speed, from the beat's figures */
export function ratio(p: { beat: { params?: unknown } }): number {
  const fig = (p.beat.params as { fig?: { speed?: string; sound?: string } } | undefined)?.fig;
  const a = num(fig?.speed), b = num(fig?.sound);
  return a > 0 && b > 0 ? b / a : FALLBACK;
}
export function figOf(p: { beat: { params?: unknown } }, key: string): string {
  const fig = (p.beat.params as { fig?: Record<string, string> } | undefined)?.fig;
  return fig?.[key] ?? "";
}
export const bulletX = (f: number, S: number, v = VB) => Math.min(PLATE, MUZZLE[0] + Math.max(0, f - S) * v);
export const soundR = (f: number, S: number, r: number, v = VB) => Math.max(0, f - S) * v * r;
/** the race's shot, fired on its "गोली", strikes the plate on the plate beat's "बज": the frames between them (race:
 * "गोली" at 62 of 115 frames; plate: "बज" at 17) */
export const ARRIVE = 70;
/** the frame the bullet reaches the plate */
export const hitFrame = (S: number, v = VB) => S + (PLATE - MUZZLE[0]) / v;

/** the hook's first view and the payoff's last: the steel plate in front of the berm */
export const FIRST: CamKey = { at: 0, pos: [PLATE - 4.6, 1.9, 4.2], look: [PLATE, 1.3, 0], fov: 40 };

/** `hit`: frames since the plate was struck (negative: not yet) */
/** the range is drawn shifted by -OFF along x so its middle sits inside the sky dome; beat code keeps range
 * coordinates and World moves the camera with it */
const OFF = PLATE / 2;
const sh = (v: V3): V3 => [v[0] - OFF, v[1], v[2]];

export const World: React.FC<{ f: number; pose: Pose; S: number; focus?: V3 | null; recoil?: number; hit?: number; overlay?: React.ReactNode; children?: React.ReactNode }> = ({
  f, pose, S, focus = null, recoil = 0, hit = -1, overlay, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={RANGE_SUN} fog={RANGE_FOG} fogColor={RANGE_FOG_COLOR} shadowBox={16} shadowAt={sh([pose.look[0], 0, pose.look[2]])} focus={focus ? sh(focus) : null} overlay={overlay}>
      <Cam pose={{ pos: sh(pose.pos), look: sh(pose.look), fov: pose.fov }} />
      <group position={[-OFF, 0, 0]}>
        <FiringRange />
        <Rifle recoil={recoil} />
        <ProneSoldier t={f} recoil={recoil} />
        <SteelPlate at={PLATE_AT} hit={hit} t={f} />
        {children}
      </group>
    </DayStage>
  </Freeze>
);

/** the film look: black bars and a warm old-film wash, `k` 0..1 */
export const FilmLook: React.FC<{ k: number }> = ({ k }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "#c8863a", opacity: 0.28 * k, mixBlendMode: "multiply" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 260 * k, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260 * k, background: "#000" }} />
  </AbsoluteFill>
);

/** the race drawn as a rangefinder strip across the top of the frame: the rifle at the left end, the plate at the
 * right with its distance (`dist`, from the beat's figure), lane ticks every eighth; the bullet's gold dot with its
 * tail at `bullet` 0..1 of the way, the bang's blue arcs spreading from the rifle to `sound` 0..1; `k` slides it in,
 * `hit` 0..1 flashes the plate when the bullet arrives */
export const RaceMap: React.FC<{ k: number; bullet: number; sound: number; dist?: string; hit?: number; top?: number }> = ({ k, bullet, sound, dist = "", hit = 0, top = 210 }) => {
  if (k <= 0.01) return null;
  const W = 900, H = 230, X0 = 120, X1 = W - 120, Y = 120;
  const bx = X0 + (X1 - X0) * Math.min(1, Math.max(0, bullet));
  const sr = (X1 - X0) * Math.max(0, sound);
  const flash = Math.sin(Math.min(1, Math.max(0, hit)) * Math.PI);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 90, top: top - 60 * (1 - k), opacity: k }}>
        <defs>
          <clipPath id="rm-clip"><rect x={14} y={14} width={W - 28} height={H - 28} rx={26} /></clipPath>
          <radialGradient id="rm-dot"><stop offset="0" stopColor="#fff6c8" /><stop offset="0.45" stopColor="#ffc640" /><stop offset="1" stopColor="#ff9a1a" stopOpacity="0" /></radialGradient>
        </defs>
        <rect x={14} y={14} width={W - 28} height={H - 28} rx={26} fill="#14181c" fillOpacity={0.78} stroke="#ffffff" strokeOpacity={0.25} strokeWidth={3} />
        <g clipPath="url(#rm-clip)">
          {/* the sound: arcs spreading from the rifle */}
          {sr > 2 && [1, 0.9, 0.8].map((q, i) => (
            <path key={i} d={`M ${X0} ${Y - sr * q} A ${sr * q} ${sr * q} 0 0 1 ${X0} ${Y + sr * q}`} fill="none" stroke="#8fd3ff" strokeOpacity={i ? 0.35 : 0.95} strokeWidth={i ? 4 : 9} />
          ))}
          {sr > 2 && <rect x={X0} y={Y - 5} width={sr} height={10} fill="#8fd3ff" fillOpacity={0.35} />}
        </g>
        {/* the lane and its ticks */}
        <line x1={X0} y1={Y} x2={X1} y2={Y} stroke="#e8e2d4" strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={X0 + (X1 - X0) * i / 8} y1={Y - 14} x2={X0 + (X1 - X0) * i / 8} y2={Y + 14} stroke="#e8e2d4" strokeOpacity={0.7} strokeWidth={4} />)}
        {/* the rifle on its bipod, pointing right */}
        <g transform={`translate(${X0 - 92}, ${Y - 26})`} fill="#d7d2c4">
          <rect x={0} y={14} width={44} height={20} rx={6} />
          <rect x={40} y={10} width={30} height={20} rx={4} />
          <rect x={68} y={16} width={30} height={8} rx={3} />
          <rect x={46} y={28} width={10} height={20} rx={3} transform="rotate(14 51 38)" />
          <rect x={80} y={22} width={4} height={30} transform="rotate(-18 82 37)" />
        </g>
        {/* the plate on its frame */}
        <g transform={`translate(${X1 + 46}, ${Y})`}>
          <line x1={-24} y1={-46} x2={24} y2={-46} stroke="#9aa2aa" strokeWidth={6} />
          <line x1={-24} y1={-46} x2={-24} y2={44} stroke="#9aa2aa" strokeWidth={6} />
          <line x1={24} y1={-46} x2={24} y2={44} stroke="#9aa2aa" strokeWidth={6} />
          <circle r={26 + 6 * flash} fill={flash > 0.05 ? "#fff3c0" : "#f1efe8"} stroke="#ff3b2a" strokeWidth={5} />
        </g>
        {/* the bullet: a gold dot with a tail */}
        {bullet > 0 && bullet < 1 && (
          <g>
            <rect x={Math.max(X0, bx - 150)} y={Y - 4} width={bx - Math.max(X0, bx - 150)} height={8} fill="#ffc640" fillOpacity={0.7} />
            <circle cx={bx} cy={Y} r={30} fill="url(#rm-dot)" />
            <circle cx={bx} cy={Y} r={11} fill="#fff6c8" />
          </g>
        )}
        {dist && <text x={X1} y={Y + 82} fill="#ffffff" fontFamily="Poppins" fontWeight={700} fontSize={48} textAnchor="middle">{`${dist} m`}</text>}
      </svg>
    </AbsoluteFill>
  );
};

export default { S: 0 };
