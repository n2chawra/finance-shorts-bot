// Hook: "Broken bones glue back together with something like rubber." Frame 0 flashes forward to the soft bridge bowing under a weight (crew), then the two broken ends with a pale rubbery bridge between them, wobbling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const broken = m.at("broken", 2), glue = m.at("glue", 14), tog = m.at("together", 30), rub = m.at("rubber", 50);
  const flash = Math.min(26, Math.max(12, broken + 10));
  const fwd = f < flash;
  const wob = 0.6 + 0.8 * pulse(f, rub, 30);
  return (
    <SkyStage f={f} overlay={<Flash f={f} at={flash} w={6} o={0.35} />}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "medium", on: "break" }, { at: "glue", size: "close", on: "break" }])} seed="hook" drift={0.003} />
      <Focus at={B.break} range={1.2} />
      {fwd ? <>
        <Bone f={f * 3} hit={[broken, glue, rub]} gap={0.5} clot={0.15} callus={0.72} sag={0.5 + 0.5 * f / flash} lit={0.4} />
        <Weight k={0.6 + 0.4 * f / flash} />
      </> : <group position={shake(f, rub, 0.004, 14)}>
        <Bone f={f * 3} hit={[broken, glue, rub]} gap={0.5 - 0.05 * k01(f, glue, 30)} bleed={0.3 * (1 - k01(f, tog, 30))} clot={0.3 - 0.2 * k01(f, glue, 36)} callus={0.4 + 0.2 * k01(f, glue, 30) + 0.17 * k01(f, tog, 30)} wob={wob} lit={0.35 * pulse(f, rub, 24)} />
      </group>}
      {fwd ? <Bridge k={1} f={f} sag={0.5 + 0.5 * f / flash} /> : <Bridge k={0.8 + 0.2 * k01(f, glue, 30)} f={f} wob={wob} />}
      <Label3D at={AT.callus} offset={[0.06, -0.1, 0.1]} text="RUBBER?" start={tog} px={60} color="#ffffff" dot={0.006} />
    </SkyStage>
  );
};
export default Hook;
