// Loop: "One slept. Two assumed. And so,"
// High over the harbour mouth again: the ferry pulls out, upright, its doors open ("Each"); the three amber rings fade
// on one by one ("thought"); the camera settles on the hook's first framing ("else"), so the Short runs straight back
// into "Three crew could have stopped…".
// The rings fade on one by one from "slept".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus } from "../../three/index";
import { Ferry, Harbour, Sea, Shot3D } from "./World";
import { X0 } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thought = m.at("slept", 15);
  const x = X0 - 0.4 + m.lerp([0, m.end], [0, 0.4]);
  const keys = direct({}, [
    { at: 0, move: "push", look: [X0 + 1, 0.4, 0], dir: [0.25, 0.9, 0.6], from: 32, to: 27, dur: Math.max(12, m.end), fov: 40 },
  ]);
  return (
    <Shot3D f={f}>
      <Camera3D keys={keys} seed="hfe-hook" drift={0.01} />
      <Focus at={[X0 + 1, 0.4, 0]} range={8} />
      <Sea f={f} />
      <Harbour f={f} />
      <group position={[x, 0, 0]}>
        <Ferry f={f} rings={[m.lerp([thought, thought + 6], [0, 0.6]), m.lerp([thought + 6, thought + 12], [0, 0.6]), m.lerp([thought + 12, thought + 18], [0, 0.6])]} />
      </group>
    </Shot3D>
  );
};
export default Loop;
