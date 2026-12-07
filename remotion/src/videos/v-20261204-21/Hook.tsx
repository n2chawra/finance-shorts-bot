// Hook: "Why is the GE-Nine-X jet engine almost all fan?"
// Frame 0: the fan face from the front (close), blades turning. "GE-Nine-X": its name; "engine" (medium): pull back to
// the engine under the airliner's wing; "almost": the lip glints; "fan" (close): the blades light and blur, a fan label,
// and the camera pushes toward the fan.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing } from "./props";

export const FRONT: [number, number, number] = [-0.9, 0.16, 0.4];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ge = m.at("ge-nine-x", 10);
  const engine = m.at("engine", 30);
  const almost = m.at("almost", 40);
  const fanW = m.at("fan", 54);
  const end = Math.max(m.end, fanW + 24);
  const fast = k01(f, fanW, 12);
  const spin = f * 0.12 + fast * (f - fanW) * 0.25;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, EY, 0], dir: FRONT, from: 3.6, to: 3.3, dur: Math.max(10, engine), fov: 42 },
    { at: engine, move: "pullback", look: [0.4, EY + 0.9, 0.6], dir: FRONT, to: 9.5, dur: Math.max(12, fanW - engine) },
    { at: fanW, move: "push", look: [0, EY + 0.2, 0], dir: FRONT, to: 5.4, dur: Math.max(12, end - fanW) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={12} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-hook" />
        <Apron f={f} seed="hook" />
        <OnWing spin={spin} blur={fast} fan={k01(f, fanW, 10)} f={f} hit={[almost, fanW]} />
        <Label3D at={[-0.2, EY + 1.1, -0.9]} offset={[-0.3, 0.7, -0.3]} text="GE-Nine-X" sub="jet engine" start={ge} px={62} color={TECH.white} align="center" />
        <Label3D at={[-0.1, EY - 0.6, 0.5]} offset={[-0.3, -0.9, 0.6]} text="fan" start={fanW + 2} px={60} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
