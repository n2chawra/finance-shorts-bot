// Callus: "so a soft bump, the callus, swells around the break and holds the ends steady." The cartilage bulges into a bump, a collar wraps the outside, the ends stop wobbling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Callus: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_break = m.at("break", 20);
  const bump = m.at("bump", 2), callus = m.at("callus", 20), around = m.at("around", 50), steady = m.at("steady", 90);
  const wob = 0.8 * (1 - k01(f, steady, 20));
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p)} seed="callus" drift={0.003} />
      <Focus at={B.break} range={1.1} />
      <Bone f={f * 3} gap={0.5} bleed={0.4} clot={0.3 - 0.2 * k01(f, around, 40)} callus={0.5 + 0.12 * k01(f, bump, 30) + 0.15 * k01(f, around, 40)} wob={wob} hit={[steady, w_break]} />
      <Bridge k={0.85 + 0.15 * k01(f, bump, 30)} f={f} wob={wob} />
      <Label3D at={AT.callus} offset={[0.15, 0.06, 0.1]} text="CALLUS" start={callus} px={60} color="#ffffff" dot={0.006} />
    </SkyStage>
  );
};
export default Callus;
