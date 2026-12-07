// Loop: "That's why the GE-Nine-X is almost all one giant fan."
// Back under the airliner's wing (wide, from the side). "that's": the engine hangs under the wing, fan spinning;
// "GE-Nine-X" (medium): the camera swings round to the front; "almost": the blades light; "giant": push toward the fan;
// "fan" (close): the fan face fills the frame as at the start.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Stage3D } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing } from "./props";
import { FRONT } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ge = m.at("ge-nine-x", 10);
  const almost = m.at("almost", 26);
  const giant = m.at("giant", 34);
  const fanW = m.at("fan", 40);
  const end = Math.max(m.end, fanW + 16);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.8, EY + 0.3, 0], dir: [-0.7, 0.08, -0.71], from: 9.5, to: 8.8, dur: Math.max(8, ge), fov: 42 },
    { at: ge, move: "push", look: [0.2, EY + 0.4, 0.3], dir: FRONT, from: 8.4, to: 7.0, dur: Math.max(10, giant - ge) },
    { at: giant, move: "push", look: [0, EY, 0], dir: FRONT, to: 3.4, dur: Math.max(10, end - giant) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={12} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-loop" />
        <Apron f={f} seed="hook" />
        <OnWing spin={f * 0.12} fan={k01(f, almost, 10) * (1 - k01(f, fanW, 12))} f={f} hit={[ge, fanW]} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
