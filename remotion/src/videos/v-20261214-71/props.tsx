// Shared sets for v-20261214-71 (where a bullet fired at a wedding comes down): the baraat lane at night (Lane), the
// night sky high over the town where the bullet climbs, stops and falls (Sky), the film studio (Studio), a family's
// rooftop at the town's edge (Roof), a New Year street in Puerto Rico (NewYear) and a police duty room (Duty). Each set
// is its own DayStage frozen on the story frame, lit at night by the moon and its own practical lights.
import React from "react";
import { Freeze } from "remotion";
import { Cam, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { NightSky } from "../../three/daylight/powerline";
import { BARAAT_FOG, BARAAT_FOG_COLOR, BARAAT_MOON, BaraatLane, DutyRoom, FilmStudio, NewYearStreet, NightClouds, Rooftop, TownBelow } from "../../three/daylight/baraat";

export { Cam, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp3 = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

/** each key glides from wherever the camera is at that key's frame to the key's pose, then holds with a slight drift */
export function camFlow(f: number, keys: CamKey[], glide = 24, drift = 0.2): Pose {
  const at = (n: number, upto: number): Pose => {
    const k = keys[upto]!;
    if (upto === 0) return { pos: k.pos, look: k.look, fov: k.fov ?? 40 };
    const from = at(k.at, upto - 1);
    const t = easeIO(Math.min(1, Math.max(0, (n - k.at) / glide)));
    return { pos: lerp3(from.pos, k.pos, t), look: lerp3(from.look, k.look, t), fov: from.fov + ((k.fov ?? 40) - from.fov) * t };
  };
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1]!.at) i++;
  const p = at(f, i);
  const d = (j: number) => (Math.sin(f * 0.035 + j * 1.7) * 0.03 + Math.sin(f * 0.071 + j) * 0.012) * drift * 4;
  return { pos: [p.pos[0] + d(1), p.pos[1] + d(2) * 0.6, p.pos[2] + d(3)], look: p.look, fov: p.fov };
}

/** the hook's first view of the lane (the loop lands back on it) */
export const FIRST: CamKey = { at: 0, pos: [6.5, 2.4, 9.5], look: [-1, 2.2, -1], fov: 46 };

export const Lane: React.FC<{ f: number; pose: Pose; dance?: number; toss?: number; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, dance = 1, toss = 0, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={BARAAT_MOON} fog={BARAAT_FOG} fogColor={BARAAT_FOG_COLOR} shadowBox={12} shadowAt={[0, 1, 0]} focus={focus} exposure={0.95} grade="night">
      <Cam pose={pose} />
      <NightSky k={1} />
      <BaraatLane f={f} dance={dance} toss={toss} />
      {children}
    </DayStage>
  </Freeze>
);

/** the sky over the town; `alt` is the bullet's height in metres and `x` how far it has flown sideways: the world (town,
 * clouds) is drawn relative to it */
export const Sky: React.FC<{ f: number; pose: Pose; alt: number; x?: number; children?: React.ReactNode }> = ({ f, pose, alt, x = 0, children }) => (
  <Freeze frame={f}>
    <DayStage sun={BARAAT_MOON} fog={{ near: 60, far: 900 }} fogColor="#141b2e" shadowBox={3} exposure={1.0} grade="night" ao={0.4}>
      <Cam pose={pose} />
      <NightSky k={1} moon={[60, 40, -140]} />
      <group position={[-x, -alt, 0]}>
        <TownBelow f={f} r={240} />
        <NightClouds y={90} f={f} n={18} spread={90} seed="lo" o={0.45} />
        <NightClouds y={170} f={f} n={16} spread={110} seed="hi" o={0.5} />
      </group>
      <pointLight position={[4, 3, 5]} intensity={6} distance={20} color="#cfdcff" />
      <pointLight position={[0, -6, 2]} intensity={5} distance={20} color="#ffb070" />
      {children}
    </DayStage>
  </Freeze>
);

export const Studio: React.FC<{ f: number; pose: Pose; lamps: number; lower: number; bounce: number; shrug: number; pebble?: number; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, lamps, lower, bounce, shrug, pebble, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-6, 10, 6]} under fog={{ near: 10, far: 40 }} fogColor="#141210" shadowBox={5} shadowAt={[0, 1, 0]} focus={focus} exposure={1.1} grade="day">
      <Cam pose={pose} />
      <FilmStudio f={f} lamps={lamps} lower={lower} bounce={bounce} shrug={shrug} pebble={pebble} />
      {children}
    </DayStage>
  </Freeze>
);

export const Roof: React.FC<{ f: number; pose: Pose; text: string; unit: string; board: number; hit: number; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, text, unit, board, hit, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={BARAAT_MOON} fog={{ near: 20, far: 120 }} fogColor={BARAAT_FOG_COLOR} shadowBox={6} shadowAt={[0, 0.5, 0]} focus={focus} exposure={1.0} grade="night">
      <Cam pose={pose} />
      <NightSky k={1} />
      <group position={[-30, -6.5, -50]} scale={0.25}><TownBelow f={f} r={120} /></group>
      <Rooftop f={f} text={text} unit={unit} board={board} hit={hit} />
      {children}
    </DayStage>
  </Freeze>
);

export const NewYear: React.FC<{ f: number; pose: Pose; cheer: number; amb: number; text: string; label: string; board: number; children?: React.ReactNode }> = ({ f, pose, cheer, amb, text, label, board, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[8, 14, -6]} fog={{ near: 25, far: 90 }} fogColor="#1d2238" shadowBox={12} shadowAt={[0, 1, 0]} exposure={1.0} grade="night">
      <Cam pose={pose} />
      <NightSky k={1} moon={[-60, 50, -120]} />
      <NewYearStreet f={f} cheer={cheer} amb={amb} text={text} label={label} board={board} />
      {children}
    </DayStage>
  </Freeze>
);

export const Duty: React.FC<{ f: number; pose: Pose; stamp: number; stamped: number; hit?: number; flip1: number; flip2: number; text1: string; label1: string; text2: string; label2: string; focus?: V3 | null }> = (p) => (
  <Freeze frame={p.f}>
    <DayStage sun={[-6, 8, 6]} under fog={{ near: 10, far: 40 }} fogColor="#1a1c1a" shadowBox={4} shadowAt={[0, 1, 0]} focus={p.focus ?? null} exposure={1.15} grade="day">
      <Cam pose={p.pose} />
      <DutyRoom f={p.f} bump={p.hit ?? -1} stamp={p.stamp} stamped={p.stamped} flip1={p.flip1} flip2={p.flip2} text1={p.text1} label1={p.label1} text2={p.text2} label2={p.label2} />
    </DayStage>
  </Freeze>
);

export { k01 as k };
export default {};
