// Cool: "The cold air cooled the skin, the panels shrank again,"
// Under the belly again, now slow behind the tanker: on "cooled" the orange glow drains from the panels to black; on
// "skin" frost-blue light washes over them; on "shrank" the camera pushes in as the joint cracks open and fuel beads out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { AIRSEAM, AIRSEAM_X, BellyJoint, camKeys, inAir, Jet, k01, S, SkyStage, slow } from "./props";

const Cool: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cooled = m.at("cooled", 10);
  const skin = m.at("skin", 22);
  const shrank = m.at("shrank", 40);
  const gap = 0.75 * k01(f, shrank, 18);
  const heat = 0.8 * (1 - k01(f, cooled, 18));
  const cold = k01(f, skin, 14);
  return (
    <SkyStage f={f} speed={0.9} deck={-26}>
      <Camera3D keys={slow(camKeys(p, AIRSEAM), 36)} seed="v101-cool" />
      <Focus at={inAir([AIRSEAM_X, -0.3, 0])} range={10} />
      <Jet f={f + 640} pitch={0.01} roll={0.01 * Math.sin(f / 31)} burn={0} heat={0.6 * heat} heatGlow={0.6} cold={cold} hit={[cooled, shrank]}>
        <group scale={S}>
          {[AIRSEAM_X, AIRSEAM_X - 1.3, AIRSEAM_X + 1.2].map((x, i) => (
            <BellyJoint key={i} f={f} x={x} gap={gap * (i ? 0.8 : 1)} heat={heat} cold={cold} beads={i ? 0.5 * k01(f, shrank + 10, 20) : k01(f, shrank + 6, 20)} />
          ))}
        </group>
      </Jet>
    </SkyStage>
  );
};
export default Cool;
