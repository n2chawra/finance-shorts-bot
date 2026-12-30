// Shared sets for v-20261230-21 (how a Martin-Baker seat gets a pilot out of a jet): a grey fighter flying low and
// fast over a grey sea under a low cloud ceiling (Sea: the sea and the clouds stream past while the jet holds still in
// the world), a green airfield on a grey morning with the jet parked on its runway (Field), and the seat workshop with
// rows of finished seats on stands (Workshop). Each set is its own DayStage frozen on the story frame. Geometry and
// timing only: no figure is typed here.
import React from "react";
import { Freeze } from "remotion";
import { Cam, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { OpenSea, SoftClouds } from "../../three/daylight/brahmos";
import { EjectSeat, JET, Pilot } from "../../three/daylight/ejection";
import { Airfield, JetSpray, SeaFlecks, SeatShop } from "../../three/daylight/seaair";
import { steel } from "../../three/materials";

export { Cam, k01 };
export type { CamKey, V3 };
export type Pose = { pos: V3; look: V3; fov: number };
/** a camera key; `cut` jumps to it on its frame, `glide` sets how many frames it takes to land */
export type Key = CamKey & { cut?: boolean; glide?: number };

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp3 = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
export const add = (p: V3, q: V3): V3 => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
export const mix = lerp3;
/** a flash that peaks at `a` and fades over `w` frames each side */
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** The camera on its words: each key glides in over its `glide` frames (or cuts) from wherever the last one left it,
 * then parks (a tiny breathing drift only, so a held shot is never frozen). */
export function camFlow(f: number, keys: Key[], glide = 22, drift = 0.12): Pose {
  const at = (n: number, upto: number): Pose => {
    const k = keys[upto]!;
    if (upto === 0) return { pos: k.pos, look: k.look, fov: k.fov ?? 40 };
    const from = at(k.at, upto - 1);
    const g = k.cut ? 0 : k.glide ?? glide;
    const t = g <= 0 ? (n >= k.at ? 1 : 0) : easeIO(Math.min(1, Math.max(0, (n - k.at) / g)));
    return { pos: lerp3(from.pos, k.pos, t), look: lerp3(from.look, k.look, t), fov: from.fov + ((k.fov ?? 40) - from.fov) * t };
  };
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1]!.at) i++;
  const p = at(f, i);
  const d = (j: number) => (Math.sin(f * 0.035 + j * 1.7) * 0.03 + Math.sin(f * 0.071 + j) * 0.012) * drift * 4;
  return { pos: [p.pos[0] + d(1), p.pos[1] + d(2) * 0.6, p.pos[2] + d(3)], look: p.look, fov: p.fov };
}

// ---- the jet over the sea ---------------------------------------------------------------------------------------

/** the jet's place in the sea set: flying 9 m above the water, nose toward +x */
export const JET_AT: V3 = [0, 9, 0];
/** a point in the jet's frame, in the world */
export const jw = (p: V3): V3 => [p[0] + JET_AT[0], p[1] + JET_AT[1], p[2] + JET_AT[2]];
/** the seat pan's place in the cockpit (jet frame) */
export const SEAT0: V3 = [JET.cockpit, JET.hip - 0.18, 0];
/** how fast the world streams past the jet, metres a frame */
export const SPEED = 4.2;

/** the hook's view after the flash (and the loop's last): ahead of the jet and off its left side, a little above,
 * the whole front of the jet with the cut-open cockpit in the middle and the fin behind it */
export const SIDE: Key = { at: 0, pos: [16.35, 14.68, 6.92], look: jw([1.5, 2.2, 0]), fov: 48 };
/** close on the seat in its cockpit: the pilot head to boots, the handle, the canopy over him */
export const SEAT_CLOSE: Key = { at: 0, pos: [9.0, 13.5, 4.3], look: jw([3.3, 2.05, 0]), fov: 40 };
/** down on the pilot's hands and the yellow handle between his knees (the hook's last framing, the gun beat's first) */
export const HANDS: Key = { at: 0, pos: jw([7.6, 3.4, 4.2]), look: jw([3.45, 1.95, 0]), fov: 38 };
/** the hook's first frame (the seat 2 m out of the cockpit on its flame), where the loop beat ends */
export const HOOK0: Key = { at: 0, pos: jw([7.2, 4.14, 5.2]), look: jw([3.0, 2.99, 0]), fov: 44 };
/** the firing handle's place (jet frame), between the pilot's knees at the seat pan's front */
export const HANDLE: V3 = [SEAT0[0] + 0.42, SEAT0[1] + 0.05, 0];

/** the sea set: grey sea, wake flecks streaming past at `speed`, the jet's spray, low grey cloud at `ceiling` */
export const Sea: React.FC<{ f: number; pose: Pose; focus?: V3 | null; spray?: number; speed?: number; ceiling?: number; overlay?: React.ReactNode; children?: React.ReactNode }> = ({ f, pose, focus = null, spray = 1, speed = SPEED, ceiling = 95, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-10, 26, 14]} fog={{ near: 60, far: 420 }} fogColor="#9aa7ae" shadowBox={16} shadowAt={JET_AT} focus={focus} exposure={1.15} grade="day" overlay={overlay}>
      <Cam pose={pose} />
      <OpenSea t={f * 6} size={1600} />
      <SeaFlecks f={f} speed={speed} />
      <JetSpray f={f} k={spray} />
      <SoftClouds y={ceiling} shift={f * speed * 0.6} n={110} spread={260} seed="mbsc" />
      {children}
    </DayStage>
  </Freeze>
);

// ---- the green airfield ---------------------------------------------------------------------------------------

/** the jet parked on the runway's near half */
export const PARK: V3 = [0, 0, 6];
export const pw = (p: V3): V3 => [p[0] + PARK[0], p[1] + PARK[1], p[2] + PARK[2]];

export const Field: React.FC<{ f: number; pose: Pose; focus?: V3 | null; overlay?: React.ReactNode; children?: React.ReactNode }> = ({ f, pose, focus = null, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-18, 16, 12]} fog={{ near: 50, far: 380 }} fogColor="#b9c2c4" shadowBox={16} shadowAt={PARK} focus={focus} exposure={1.2} grade="day" overlay={overlay}>
      <Cam pose={pose} />
      <Airfield f={f} />
      {children}
    </DayStage>
  </Freeze>
);

// ---- the seat workshop -------------------------------------------------------------------------------------------

export const Workshop: React.FC<{ f: number; pose: Pose; lit?: number; focus?: V3 | null; overlay?: React.ReactNode; children?: React.ReactNode }> = ({ f, pose, lit = 1, focus = null, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage under sun={[-6, 14, 10]} shadowBox={14} shadowAt={[0, 0, 0]} focus={focus} exposure={1.25} grade="day" overlay={overlay}>
      <Cam pose={pose} />
      <SeatShop lit={lit} />
      {children}
    </DayStage>
  </Freeze>
);

// ---- the seat, the pilot and the gun ----------------------------------------------------------------------------

/** the seat with its pilot as separate parts, so his hands can reach the handle (`hands`) before the handle itself
 * moves (`pull`); `hang` straightens him under a chute; the seat's own frame (the pan at y 0) */
export const SeatAndPilot: React.FC<{ f: number; hands?: number; pull?: number; gun?: number; rocket?: number; hang?: number; pilot?: boolean }> = ({ f, hands = 0, pull = 0, gun = 0, rocket = 0, hang = 0, pilot = true }) => (
  <group>
    <EjectSeat detail f={f} pull={pull} gun={gun} rocket={rocket} pilot={false} />
    {pilot && <group position={[0, 0.18, 0]}><Pilot detail pull={Math.max(hands, pull)} hang={hang} /></group>}
  </group>
);

/** the control stick between the pilot's knees (jet frame), where his right hand rests until he reaches down */
export const Stick: React.FC = () => (
  <group position={[JET.cockpit + 0.48, JET.hip - 0.35, 0.1]}>
    <mesh position={[0, 0.25, 0]} material={steel("#3b3f44")}><cylinderGeometry args={[0.02, 0.03, 0.5, 10]} /></mesh>
    <mesh position={[0, 0.53, 0]} material={steel("#1f2124")}><capsuleGeometry args={[0.03, 0.08, 4, 10]} /></mesh>
  </group>
);

/** the gun's inner barrel, fixed to the cockpit floor behind the seat (jet frame), telescoping out as the seat rides
 * up `rise` metres */
export const InnerBarrel: React.FC<{ rise: number }> = ({ rise }) => {
  if (rise < 0.02) return null;
  const len = rise + 0.05;
  return <mesh position={[SEAT0[0] - 0.42, SEAT0[1] - 0.25 + len / 2, 0]} castShadow material={steel("#c9ced2")}><cylinderGeometry args={[0.034, 0.034, len, 12]} /></mesh>;
};

/** a white flash over the frame on a cut */
export const Flash: React.FC<{ k: number }> = ({ k }) => (k > 0.03 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: k * 0.8 }} /> : null);

export default {};
