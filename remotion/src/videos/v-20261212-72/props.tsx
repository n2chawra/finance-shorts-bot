// Shared sets for v-20261212-72 (why power lines hang loose): the town street under its span in winter morning,
// summer noon or a freezing night (Street), the wire cut open against the evening sky (Cut), and the line crew's
// truck at dawn (the Ask beat builds it on Street). Each set is its own DayStage frozen on the story frame.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { ConcretePole, NightSky, Span, SUMMER_SUN, TOWN_FOG, TOWN_FOG_COLOR, TownStreet, WINTER_SUN } from "../../three/daylight/powerline";

export { Cam, camAt, k01 };

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp3 = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

/** a camera that never jumps: each key glides from wherever the camera IS at that key's frame (even mid-glide) to
 * the key's pose over `glide` frames (eased in and out), then holds with a slow drift. Keys are sorted by `at`. */
export function camFlow(f: number, keys: CamKey[], glide = 30, drift = 0.25): Pose {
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
  // a slow, weighted drift so a held shot still breathes (never a jump: smooth in f)
  const d = (j: number) => (Math.sin(f * 0.035 + j * 1.7) * 0.03 + Math.sin(f * 0.071 + j) * 0.012) * drift * 4;
  return { pos: [p.pos[0] + d(1), p.pos[1] + d(2) * 0.6, p.pos[2] + d(3)], look: p.look, fov: p.fov };
}
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };
export type Weather = "winter" | "summer" | "night" | "dusk";

/** the hook's first view: the whole span between the two poles from across the street */
export const FIRST: CamKey = { at: 0, pos: [0.6, 3.2, 14], look: [0, 5.2, -1.2], fov: 48 };
/** mid-span, close on the wires */
export const MID: V3 = [0, 6.4, -1.2];

const NIGHT_SUN: V3 = [10, 9, -12];

export const Street: React.FC<{ f: number; pose: Pose; weather: Weather; lean?: number; creak?: number; lamp?: number; focus?: V3 | null;
  /** 0..1 blends a winter street's low sun and haze into summer noon's high, hard sun (a smooth light change) */
  heat?: number; children?: React.ReactNode }> = ({
  f, pose, weather, lean = 0, creak = 0, lamp, focus = null, heat, children,
}) => {
  const night = weather === "night";
  let sun = weather === "summer" ? SUMMER_SUN : night ? NIGHT_SUN : weather === "dusk" ? [-16, 4, 6] as V3 : WINTER_SUN;
  if (heat !== undefined && !night) {
    const h = Math.round(Math.min(1, Math.max(0, heat)) * 24) / 24;
    sun = [WINTER_SUN[0] + (SUMMER_SUN[0] - WINTER_SUN[0]) * h, WINTER_SUN[1] + (SUMMER_SUN[1] - WINTER_SUN[1]) * h, WINTER_SUN[2] + (SUMMER_SUN[2] - WINTER_SUN[2]) * h];
  }
  return (
    <Freeze frame={f}>
      <DayStage sun={sun} fog={night ? { near: 10, far: 45 } : TOWN_FOG} fogColor={night ? "#1b2436" : weather === "summer" ? "#e8e2d2" : weather === "dusk" ? "#e2b48f" : TOWN_FOG_COLOR}
        shadowBox={10} shadowAt={[0, 3, 0]} focus={focus} exposure={night ? 0.8 : weather === "summer" ? 1.2 : 1.35}
        grade={night ? "night" : "day"}>
        <Cam pose={pose} />
        {night && <NightSky k={1} />}
        <TownStreet lamp={lamp ?? (night ? 1 : 0)} night={night ? 1 : weather === "dusk" ? 0.5 : 0} />
        <ConcretePole side={0} lean={lean} creak={creak} />
        <ConcretePole side={1} lean={lean} creak={-creak} />
        {children}
      </DayStage>
    </Freeze>
  );
};

export const Cut: React.FC<{ f: number; pose: Pose; cold: number; children?: React.ReactNode }> = ({ f, pose, cold, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-12, 3 + 4 * (1 - cold), 8]} fog={{ near: 6, far: 40 }} fogColor={cold > 0.5 ? "#8fa6c4" : "#e8b48a"} shadowBox={2} focus={[0.4, 0, 0]} exposure={1.3}>
      <Cam pose={pose} />
      {/* the street the wire hangs over, far behind and soft */}
      <group position={[0, -5.2, -5]}>
        <TownStreet night={cold > 0.5 ? 0.6 : 0.3} />
        <ConcretePole side={0} />
        <ConcretePole side={1} />
        <Span sag={0.9} />
      </group>
      {children}
    </DayStage>
  </Freeze>
);

export default {};
