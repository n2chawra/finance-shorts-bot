// Loop: "One width or two: which railway would you rather build?"
// Back at Zweisimmen at dusk (wide): "one": the narrow track lights; "two": the wide track lights beside it;
// "which" (medium): the camera glides toward the next coach on the narrow track; "build": it settles on the hook's
// opening framing, the coach where the hook's starts, so the video starts again.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GAUGE, GaugeTrack, PanoramaCoach, Platform, Stage3D } from "../../three/index";
import { DUSK, FOG, k01, Over, StationDressing } from "./props";
import { HOOK_D, HOOK_DIR, HOOK_LOOK, hookX, WIDE_Z } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const one = m.at("one", 0);
  const width = m.at("width", 6);
  const two = m.at("two", 14);
  const which = m.at("which", 24);
  const build = m.at("build", 44);
  const end = Math.max(m.end, build + 10);
  const x = hookX(f - end);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.0, -1.6], dir: [0.72, 0.42, 0.55], from: 27, to: 26, dur: 20, fov: 40 },
    { at: which, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 26, to: HOOK_D, dur: Math.max(12, Math.min(24, end - which)) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={12} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-loop" />
        <StationDressing />
        <GaugeTrack half={GAUGE.narrow} x0={-30} x1={26} lit={k01(f, one, 8) * (1 - k01(f, which, 10)) + 0.4 * k01(f, width, 6) * (1 - k01(f, two, 8))} f={f} hit={[one, width]} />
        <GaugeTrack half={GAUGE.wide} x0={-30} x1={26} position={[0, 0, WIDE_Z]} lit={k01(f, two, 8) * (1 - k01(f, which, 10))} color={GAUGE.cyan} f={f} hit={[two]} />
        <Platform len={40} height={0.35} z={1.9} position={[-8, 0, 0]} />
        <PanoramaCoach f={f} hit={[which, m.at("railway", 34)]} position={[x, 0, 0]} spin={x * 2.6} lit={0.9} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
