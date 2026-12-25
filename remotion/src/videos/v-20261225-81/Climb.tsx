// Climb: "The tube climbs from your wrist, up your arm, past your shoulder,"
// The whole glass figure from its left, the arm artery a red line under the skin. "tube": a gold dot marks the tube's tip
// at the wrist. "climbs": the tip runs up the forearm, a gold trail behind it. "arm": it passes the elbow. "shoulder"
// (medium): the camera follows it over the shoulder.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { ARM, ARM_U, BlueStage, BODYA, camKeys, IllTag, k01, Label3D, StandingBody } from "./props";

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tube = m.at("tube", 2), climbs = m.at("climbs", 14), arm = m.at("arm", 50), shoulder = m.at("shoulder", 90), up = m.at("up", 36);
  const draw = 0.09 + (0.25 - 0.09) * k01(f, climbs, arm - climbs + 6) + (ARM_U - 0.25) * k01(f, arm + 6, shoulder - arm + 10);
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0.1, 1.15, 0]} spread={0.9} warm={[0.4, 1.2, 0.5]}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "body" }, { at: "arm", size: "medium", on: "shoulder" }])} seed="climb" drift={0.003} />
      <Focus at={[0.2, 1.15, 0.02]} range={0.6} />
      <StandingBody f={f} hit={climbs} id="climb" s={{ draw, trail: k01(f, tube, 8), tip: 1, heart: { narrow: 1, dim: 0.6 } }} />
      <Label3D at={ARM[1]!} offset={[0.08, -0.03, 0.04]} text="FOREARM" start={up} end={arm + 10} px={56} color="#e9eef7" dot={0.014} />
      <Label3D at={ARM[2]!} offset={[0.08, -0.02, 0.04]} text="ELBOW" start={arm} end={shoulder + 20} px={56} color="#e9eef7" dot={0.014} />
      <Label3D at={ARM[5]!} offset={[0.06, 0.07, 0.04]} text="SHOULDER" start={shoulder} px={56} color="#e9eef7" dot={0.014} />
    </BlueStage>
  );
};
export default Climb;
