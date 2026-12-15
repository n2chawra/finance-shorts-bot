// Shared sets for v-20261215-71 (why the path to Haji Ali goes under the sea every day): the sea set (Mumbai's shore,
// the stone causeway over the rock flats, the dargah on its islet, the Arabian Sea at the tide's height, a pale Moon in
// the sky) and the space set (the Earth with its water layer and the Moon). Each is its own DayStage frozen on the
// story frame.
import React from "react";
import { Freeze } from "remotion";
import { Cam, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Boats, Causeway, CloudDeck, Dargah, HorizonClouds, Foam, Gulls, SeaClouds, Whitecaps, HA, HA_FOG, HA_FOG_COLOR, HA_SUN, HajiSea, RockFlats, Shore, SkyMoon, Stars } from "../../three/daylight/hajiali";

export { Cam, k01, HA };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp3 = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

/** the camera moves on its words: each key glides in over `glide` frames from where the last one landed, then parks
 * (a faint handheld drift only) */
export function camFlow(f: number, keys: (CamKey & { glide?: number })[], glide = 24, drift = 0.2): Pose {
  const at = (n: number, upto: number): Pose => {
    const k = keys[upto]!;
    if (upto === 0) return { pos: k.pos, look: k.look, fov: k.fov ?? 40 };
    const from = at(k.at, upto - 1);
    // a key with `glide: 0` is a plain cut on its word
    const g = k.glide ?? glide;
    const t = g <= 0 ? (n >= k.at ? 1 : 0) : easeIO(Math.min(1, Math.max(0, (n - k.at) / g)));
    return { pos: lerp3(from.pos, k.pos, t), look: lerp3(from.look, k.look, t), fov: from.fov + ((k.fov ?? 40) - from.fov) * t };
  };
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1]!.at) i++;
  const p = at(f, i);
  const d = (j: number) => (Math.sin(f * 0.035 + j * 1.7) * 0.03 + Math.sin(f * 0.071 + j) * 0.012) * drift * 4;
  return { pos: [p.pos[0] + d(1), p.pos[1] + d(2) * 0.6, p.pos[2] + d(3)], look: p.look, fov: p.fov };
}

/** a rise and fall over `len` frames from `at` (a wave washing over and draining off) */
export const bump = (f: number, at: number, len = 40) => (f < at || f > at + len ? 0 : Math.sin(((f - at) / len) * Math.PI));

/** the hook's first view, behind the pilgrims at path height, the dargah ahead (the payoff ends here) */
export const FIRST: CamKey = { at: 0, pos: [372, 2.7, 5.5], look: [HA.gate[0], 7, 0], fov: 42 };
/** where the Moon hangs in the sky over the sea */
export const MOON_AT: V3 = [490, 140, -30];
/** the world is drawn shifted by -OFF in x so every camera stays inside the sky dome (radius 300 round the origin) */
const OFF = 250;
const shift = (v: V3): V3 => [v[0] - OFF, v[1], v[2]];

export const SeaSet: React.FC<{ f: number; pose: Pose; level: number; wet?: number; wetX?: number; chop?: number; focus?: V3 | null; at?: V3; sun?: V3; moon?: V3; moonGlow?: number; hit?: number; moonHit?: number; moonR?: number; sea?: number; clear?: [number, number, number]; children?: React.ReactNode }> = ({
  f, pose, level, wet = 0, wetX, chop = 1, focus = null, at = [300, 0, 0], sun = HA_SUN, moon = MOON_AT, moonGlow = 0, hit, moonHit, moonR = 10, sea = 0.88, clear, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={sun} fog={HA_FOG} fogColor={HA_FOG_COLOR} shadowBox={45} shadowAt={shift(at)} focus={focus ? shift(focus) : null} exposure={1.3} grade="day">
      <Cam pose={{ pos: shift(pose.pos), look: shift(pose.look), fov: pose.fov }} />
      <group position={[-OFF, 0, 0]}>
      <Shore />
      <RockFlats />
      <Causeway wet={wet} wetX={wetX} />
      <Dargah />
      <HajiSea f={f} level={level} chop={chop} opacity={sea} />
      <Foam f={f} level={level} hit={hit} />
      <Whitecaps f={f} level={level} chop={chop} />
      <SeaClouds f={f} clear={clear} />
      <HorizonClouds f={f} />
      <CloudDeck f={f} y={45} holes={[[454, 29, 40], [350, 80, 40], [385, 85, 40]]} />
      <Boats f={f} level={level} />
      <Gulls f={f} at={[430, 18, 10]} />
      <SkyMoon at={moon} r={moonR} glow={moonGlow} hit={moonHit} f={f} />
      {children}
      </group>
    </DayStage>
  </Freeze>
);

export const SpaceSet: React.FC<{ f: number; pose: Pose; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage under sun={[-26, 8, 18]} fog={{ near: 300, far: 590 }} fogColor="#03060d" shadowBox={12} shadowAt={[0, 0, 0]} focus={focus} exposure={1.4} grade="day" ao={0}>
      <Cam pose={pose} />
      <Stars />
      {children}
    </DayStage>
  </Freeze>
);

export default {};
