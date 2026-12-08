// Loop: "Stretchy legs or a whole new plane: which would you build?"
// Back on the runway at dusk (wide): "stretchy"/"legs": the main gear lights and flexes; "whole"/"plane": the jet
// lights; "which" (medium): the camera glides low behind the wing; "build": it settles on the hook's opening framing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DesertRidge, direct, MaxJet, Runway, Stage3D } from "../../three/index";
import { DUSK, FOG, HOOK_D, HOOK_DIR, HOOK_LOOK, k01, Over } from "./props";
import { hookShift } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stretchy = m.at("stretchy", 0);
  const legs = m.at("legs", 8);
  const whole = m.at("whole", 16);
  const which = m.at("which", 30);
  const build = m.at("build", 50);
  const end = Math.max(m.end, build + 10);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.5, 0.8, 0], dir: [-0.3, 0.45, 0.84], from: 17, to: 16.5, dur: 20, fov: 40 },
    { at: which, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 16.5, to: HOOK_D + 0.4, dur: Math.max(12, Math.min(24, end - which)) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={12} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-loop" />
        <DesertRidge />
        <Runway shift={hookShift(f - end)} />
        <MaxJet spin={f * 0.6} legLit={k01(f, stretchy, 6) * (1 - k01(f, whole, 8))} legColor="#45d4ff" extend={0.3 * Math.max(0, 1 - Math.abs(f - legs - 4) / 6)}
          bodyLit={k01(f, whole, 8) * (1 - k01(f, which, 10))} f={f} hit={[legs, m.at("plane", 22)]} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
