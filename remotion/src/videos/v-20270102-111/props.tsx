// Shared set for v-20270102-111 ("Pick a Lane", the Mackinac Bridge): the Straits world on the daylight stage (sky mood,
// water, bridge, life) around a camera, and small timing helpers. Geometry and light only: no figures here; every figure
// comes from params.fig. Beats add their own people (three/daylight/folks), car (tealcar) and moves on top.
import React from "react";
import { Easing } from "remotion";
import { DayStage, ShotCamera, type Shot, type V3 } from "../../three/daylight/stage";
import { MackinacBridge, MK_MOOD, MK_SUN, StraitsSky, StraitsWater } from "../../three/daylight/mackinac";
import { cue } from "../../three/index";

export { motion } from "../../flat/kit";
export type { V3, Shot };
export { ShotCamera };
export default {};

export type Mood = "day" | "late" | "storm";
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** seconds on the story clock, so water and clouds run on across beats */
export const secs = (from: number, f: number, fps: number) => (from + f) / fps;

/** The Straits around the camera: sky in its mood, water, the bridge (pass `bridge={false}` to draw your own). */
export const Straits: React.FC<{
  t: number; mood?: Mood; look?: V3; focus?: V3 | null; shadowAt?: V3; shadowBox?: number; near?: number;
  storm?: number; sway?: number; ghost?: number; bridge?: boolean; span?: "main" | "all" | [number, number];
  grate?: { z: number; len?: number } | null; overlay?: React.ReactNode; children?: React.ReactNode;
}> = ({ t, mood = "day", look = [0, 60, 0], focus = null, shadowAt, shadowBox = 12, near = 0.3, storm = 0, sway = 0, ghost = 0, bridge = true, span = "all", grate = null, overlay, children }) => (
  <DayStage sun={MK_SUN[mood]} fog={{ near: 2500, far: 16000 }} fogColor={MK_MOOD[mood].fog} shadowAt={shadowAt ?? look} shadowBox={shadowBox} focus={focus} overlay={overlay}>
    <StraitsSky mood={mood} t={t} near={near} />
    <StraitsWater t={t} storm={storm} centre={[look[0], look[2]]} />
    {bridge && <MackinacBridge sway={sway} ghost={ghost} span={span} grate={grate} />}
    {children}
  </DayStage>
);
