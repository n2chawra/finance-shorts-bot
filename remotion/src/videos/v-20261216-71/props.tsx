// Shared set for v-20261216-71 (how a jawan on Siachen stays alive: still air in his clothes and boots). One ridge
// post in a blizzard under a hard high sun: the hut, sandbags, the tricolour, the altitude board and the jawan at
// [0,0,0] facing +z (the camera side); a giant cut-open sleeve on a cradle at SLEEVE_AT (its cut face toward +z) and
// the jawan's boot cut open over a trench into the ice at BOOT_AT. Cameras are eased keys landing on spoken words.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Snowfall } from "../../three/daylight/kashmir";
import { AltBoard, PostHut, SIACHEN_FOG, SIACHEN_FOG_COLOR, SIACHEN_SUN, SiachenRidge, SLEEVE, Tricolour, WindStreaks } from "../../three/daylight/siachen";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

export const SLEEVE_AT: V3 = [7, SLEEVE.shell + 0.15, 1];
export const BOOT_AT: V3 = [-7, 0, 3];
/** the tricolour, close behind the jawan's left shoulder (screen right) so it is in his medium shots */
export const FLAG_AT: V3 = [1.25, 0, -1.6];
export const TRENCH = { x0: BOOT_AT[0] - 0.7, x1: BOOT_AT[0] + 0.7, z: BOOT_AT[2] };

/** the hook's first view and the payoff's last: the jawan from the knees up at his post, the tricolour whipping
 * behind him (screen right) in the blizzard */
export const FIRST: CamKey = { at: 0, pos: [-0.55, 1.3, 2.9], look: [0.45, 1.72, -0.6], fov: 44 };

/** the sleeve seen three-quarter: its cut face whole in frame and its outside running back to the mitten */
export const threeQ = (x: number, y: number, z: number, at = 0): CamKey => ({ at, pos: [x + 2.3, y + 0.75, z + 4.5], look: [x + 0.1, y - 0.1, z - 0.6], fov: 44 });

/** the base layer's cut face, whole in frame (a medium shot before the fleece makes it bigger) */
export const MID = (x: number, y: number, z: number) => ({ pos: [x + 1.3, y + 0.5, z + 3.3] as V3, look: [x + 0.05, y - 0.02, z - 0.3] as V3, fov: 40 });

/** the cut-open sleeve's face, whole in frame (the pose the sleeve beats hand on to each other) */
export const faceAt = (x: number, y: number, z: number, at = 0): CamKey => ({ at, pos: [x + 1.5, y + 0.45, z + 4.9], look: [x + 0.05, y - 0.05, z - 0.4], fov: 44 });

type FlowKey = CamKey & { glide?: number };
const smoother = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
/** a calm camera: each key eases from wherever the camera is when its word comes (never from a stale pose, so two
 * close keys never jump), over its own `glide` frames, with a slow breathing sway */
export function flowCam(f: number, keys: FlowKey[], glide = 30): Pose {
  const k0 = keys[0]!;
  let pos: V3 = [...k0.pos] as V3, look: V3 = [...k0.look] as V3, fov = k0.fov ?? 40;
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    const t = smoother((f - k.at) / (k.glide ?? glide));
    pos = pos.map((v, i) => v + (k.pos[i]! - v) * t) as V3;
    look = look.map((v, i) => v + (k.look[i]! - v) * t) as V3;
    fov = fov + ((k.fov ?? fov) - fov) * t;
  }
  const sway = (j: number) => Math.sin(f * 0.04 + j * 1.7) * 0.012 + Math.sin(f * 0.09 + j) * 0.004;
  return { pos: [pos[0] + sway(1), pos[1] + sway(2), pos[2] + sway(3)], look, fov };
}

/** the figure on the altitude board, from the beat's params */
export function altText(p: { beat: { params?: unknown } }): string {
  const fig = (p.beat.params as { fig?: { alt?: string } } | undefined)?.fig;
  return fig?.alt ? `${fig.alt} m` : "";
}

export const World: React.FC<{
  f: number; pose: Pose; focus?: V3 | null; wind?: number; gust?: number; alt?: string; board?: number; boardHit?: number;
  trench?: boolean; flakes?: number; children: React.ReactNode;
}> = ({ f, pose, focus = null, wind = 0.6, gust = 0, alt = "", board = 0.4, boardHit = 0, trench = false, flakes = 1100, children }) => (
  <Freeze frame={f}>
    <DayStage sun={SIACHEN_SUN} fog={SIACHEN_FOG} fogColor={SIACHEN_FOG_COLOR} shadowBox={14} shadowAt={[pose.look[0], 0, pose.look[2]]} focus={focus} grade="day">
      <Cam pose={pose} />
      <SiachenRidge trench={trench ? TRENCH : undefined} />
      <PostHut at={[-3.4, 0, -4.4]} yaw={0.15} />
      <Tricolour at={FLAG_AT} h={3.4} t={f} gust={Math.max(wind, gust)} />
      {alt && <AltBoard at={[-1.75, 1.45, 0.4]} yaw={0.35} label="BILAFOND LA" text={alt} k={board} hit={boardHit} />}
      <Snowfall c={pose.look} t={f} n={flakes} cam={pose.pos} box={[24, 12, 18]} speed={0.09} size={0.022} />
      <WindStreaks c={[pose.look[0], pose.look[1], pose.look[2]]} t={f} k={wind} box={[14, 5, 8]} n={70} speed={0.5} seed="bl" />
      {children}
    </DayStage>
  </Freeze>
);

export default {};
