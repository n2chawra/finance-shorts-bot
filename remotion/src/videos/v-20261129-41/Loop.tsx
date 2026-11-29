// Loop: "Both sides trusted their numbers. And so,"
// Back out over Mars: the orbiter glides in again from the dark, whole ("Both"); the dashed planned path fades on
// high above ("trusted"); the camera settles on the hook's first framing ("numbers"), so the Short runs straight
// back into "NASA's Mars Climate Orbiter reached Mars…".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, Orbiter } from "../../three/index";
import { MarsScene, onReal, PathDots, PathTube, PLANNED, REAL, Shot3D } from "./World";
import { U0 } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const trusted = m.at("trusted", 15), numbers = m.at("numbers", 35);
  const u = U0 - 0.06 + m.lerp([0, m.end], [0, 0.06]);
  const pos = onReal(u);
  const end = onReal(U0);
  const keys = direct({}, [
    { at: 0, move: "push", look: [end[0], end[1] + 0.1, end[2]], dir: [0.45, 0.22, 1], from: 11, to: 7.4, dur: Math.max(12, m.end), fov: 40 },
  ]);
  return (
    <Shot3D f={f}>
      <Camera3D keys={keys} seed="mco-hook" drift={0.01} />
      <Focus at={pos} range={2} />
      <MarsScene t={f} haze={0.55} />
      <PathDots pts={PLANNED} k={m.lerp([trusted, numbers], [0, 1]) * (1 - m.lerp([numbers, m.end], [0, 1]))} color="#f0e4c8" />
      <PathTube pts={REAL} k={u} color="#ffb23e" />
      <group position={pos} rotation={[0.1, -0.35, -0.08]}>
        <Orbiter engine={0.35 + 0.1 * Math.sin(f * 0.4)} wingTurn={0.2} />
      </group>
    </Shot3D>
  );
};
export default Loop;
