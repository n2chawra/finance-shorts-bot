// Loop: "Double-clutching or the brass ring: which would you trust the next time you shift?"
// Back on the dark studio stage (wide). "Double-clutching": the old pedal fades out on the left; "brass": the ring
// glints in the gearbox; "ring" (medium): the camera glides in; "trust": the gears spin at two speeds again;
// "next": the stick tips; "shift": the camera settles on the hook's opening framing (loop).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ClutchPedal, direct, GearboxCut, Stage3D } from "../../three/index";
import { BACK, DIR_MED, FAST, FOG, k01, LOOK_MED, SHAFT } from "./props";
import { OPEN_FROM } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dc = m.at("double-clutching", 2);
  const brass = m.at("brass", 30);
  const ring = m.at("ring", 40);
  const trust = m.at("trust", 60);
  const next = m.at("next", 78);
  const shift = m.at("shift", 96);
  const x_which = m.at("which", 30);
  const x_would = m.at("would", 30);
  const end = Math.max(m.end, shift + 10);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.0, 0.6, 0], dir: DIR_MED, from: 8.4, to: 7.8, dur: Math.max(8, ring), fov: 40 },
    { at: ring, move: "push", look: LOOK_MED, dir: DIR_MED, from: 7.8, to: OPEN_FROM, dur: Math.max(12, end - ring) },
  ]);
  const pedal = 1 - k01(f, dc + 6, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0521-loop" />
        <GearboxCut f={f} hit={[brass, trust, next, x_which, x_would]} slide={0.14} shaft={f * SHAFT} gear={f * (f >= trust ? FAST : SHAFT * 1.3)} stick={0.22 * k01(f, next, 10) * (1 - k01(f, shift + 4, 12))}
          ringLit={f >= brass && f < trust ? 0.7 : 0} litColor="#ffd27a" sleeveLit={0} dogLit={f >= trust && f < next ? 0.4 : 0} />
        {pedal > 0.02 && <group scale={pedal}><ClutchPedal position={[-2.6, -1.4, 0.6]} press={Math.abs(Math.sin(f * 0.2))} /></group>}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
