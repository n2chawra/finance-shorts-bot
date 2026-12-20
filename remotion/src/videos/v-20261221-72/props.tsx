// Shared sets for v-20261221-72 (why the Iron Pillar of Delhi doesn't rust): the Qutub courtyard in monsoon rain
// (the pillar in its railing at the origin, a new iron gate beside it at +x, the colonnade and Qutub Minar behind),
// and a dim studio table where slices of iron are magnified. Cameras sit at +z.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { QutubMinar } from "../../three/daylight/narmada";
import { benchTex, Courtyard, CutMark, CutFrom, IronPillar, PL, PL_SUN, Rain, Railing, RustGate, Splashes } from "../../three/daylight/pillar";

export { Cam, camAt, CutFrom, k01, PL };
export type { CamKey };

/** the hook's first view (the loop ends on it): the gate and the pillar side by side in the rain */
export const FIRST: CamKey = { at: 0, pos: [2.2, 2.6, 8.6], look: [1.6, 2.9, 0], fov: 46 };

/** the courtyard in the rain; children add what acts */
export const Qutub: React.FC<{ f: number; look: V3; cam: V3; rain?: number; rust?: number; flakes?: number; skin?: number; ownGate?: boolean; ownPillar?: boolean; children?: React.ReactNode }> = ({ f, look, cam, rain = 1, rust = 1, flakes = -1, skin = 0, ownGate = false, ownPillar = false, children }) => (
  <Freeze frame={f}>
    <DayStage sun={PL_SUN} fog={{ near: 20, far: 140 }} fogColor="#aab2b6" shadowBox={12} shadowAt={[look[0], 0, look[2]]} grade="day" exposure={1.2}>
      <Courtyard wet={rain} />
      <QutubMinar at={[-9, 0, -46]} height={72} k={1} />
      <Railing />
      {!ownPillar && <IronPillar sheen={rain} skin={skin} />}
      {!ownGate && <RustGate rust={rust} f={f} flakes={flakes} />}
      <Rain c={[cam[0], cam[1], cam[2] - 8]} t={f} k={rain} thick={2} n={1800} />
      <Splashes t={f} k={rain} />
      {children}
    </DayStage>
  </Freeze>
);

/** a dim studio table for the magnified slices, a soft key light */
export const Bench: React.FC<{ f: number; look: V3; children: React.ReactNode }> = ({ f, look, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[4, 9, 7]} under fog={{ near: 12, far: 40 }} fogColor="#26292c" shadowBox={5} shadowAt={look}>
      <mesh position={[0, -0.02, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial map={benchTex("top")} roughness={0.9} /></mesh>
      <mesh position={[0, 6, -2.2]}><planeGeometry args={[40, 14]} /><meshStandardMaterial map={benchTex("wall")} roughness={1} /></mesh>
      <pointLight position={[2.5, 4, 4]} intensity={30} distance={20} color="#fff1dc" />
      <pointLight position={[-3, 2.5, 3]} intensity={12} distance={15} color="#cfe2ff" />
      {children}
    </DayStage>
  </Freeze>
);

/** where a magnified slice floats in the courtyard instead of on the bench: its origin, its scale, and the point
 * on the real pillar or gate it was cut from (a glowing ring and a line join them) */
export const PLACES = {
  gate: { at: [PL.gateX - 0.2, 0.95, 1.6] as V3, s: 0.28, from: [PL.gateX, 1.1, 0.62] as V3 },
  top: { at: [0.75, PL.h - 0.9, 0.9] as V3, s: 0.26, from: [0.12, PL.h - 0.6, 0.1] as V3 },
  mid: { at: [-0.85, 1.55, 1.0] as V3, s: 0.28, from: [-0.17, 2.0, 0.1] as V3 },
  foot: { at: [0.7, 0.5, 1.2] as V3, s: 0.28, from: [0.18, 0.9, 0.1] as V3 },
};
export type PlaceKey = keyof typeof PLACES;
const tw = (w: PlaceKey, v: V3): V3 => { const P = PLACES[w]; return [P.at[0] + P.s * v[0], P.at[1] + P.s * v[1], P.at[2] + P.s * v[2]]; };

/** a beat's slice placed beside the real pillar or gate in the rainy courtyard: the camera pose and children are in
 * the slice's own (bench) units and are carried into the courtyard by the place's offset and scale */
export const Placed: React.FC<{ where: PlaceKey; f: number; pose: { pos: V3; look: V3; fov: number }; rain?: number; sun?: number; children: React.ReactNode }> = ({ where, f, pose, rain = 1, sun = 0, children }) => {
  const P = PLACES[where];
  const wp = { pos: tw(where, pose.pos), look: tw(where, pose.look), fov: pose.fov };
  const top = tw(where, [0, 1.6, 0]);
  return (
    <Qutub f={f} look={wp.look} cam={wp.pos} rain={rain}>
      <Cam pose={wp} />
      {sun > 0.01 && <directionalLight position={[wp.pos[0] + 6, wp.pos[1] + 8, wp.pos[2] + 4]} intensity={2.2 * sun} color="#ffe2a8" />}
      <group position={P.at} scale={P.s}>{children}</group>
      <CutMark from={P.from} to={top} t={f} />
    </Qutub>
  );
};

export default {};
