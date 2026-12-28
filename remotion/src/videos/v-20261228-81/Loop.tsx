// Loop: "It starts the same way every time, with a snap, and then" The healed bone rests whole, cracks again at the same place, and a soft pale bridge begins to stretch between the ends, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_time = m.at("time", 20);
  const starts = m.at("starts", 2), same = m.at("same", 20), snap = m.at("snap", 50), then = m.at("then", 70);
  const brk = k01(f, snap, 8);
  return (
    <SkyStage f={f} overlay={<Flash f={f} at={snap} w={5} o={0.25} />}>
      <Camera3D keys={camKeys(p)} seed="loop" drift={0.003} />
      <Focus at={B.break} range={1.3} />
      <group position={shake(f, snap, 0.01, 16)} rotation-y={0.12 * k01(f, same, 40)}>
        <Bone f={f * 3} gap={0.5 * brk} bleed={0.3 * brk} clot={0.2 * k01(f, then, 20)} callus={0.5 * k01(f, then, 25)} spongy={1 - brk} hard={1 - brk} remodel={(1 - brk) * (0.8 + 0.2 * k01(f, starts, 20))} wob={k01(f, then, 20)} hit={[snap, w_time]} lit={0.45 * k01(f, same, 15) * (1 - k01(f, snap, 10))} />
        <Bridge k={0.7 * k01(f, then, 25)} f={f} wob={k01(f, then, 20)} />
      </group>
    </SkyStage>
  );
};
export default Loop;
