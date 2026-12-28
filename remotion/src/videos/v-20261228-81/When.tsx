// When: "So what is a cast really holding? Not just a broken bone." A cast wraps the healed bone, turns see-through, and inside it the bone rewinds to the soft bridge between two ends, a ? over it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const When: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cast = m.at("cast", 2), hold = m.at("holding", 25), broken = m.at("broken", 55), bone = m.at("bone", 75);
  const back = k01(f, broken, 25);
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p)} seed="when" drift={0.003} />
      <Focus at={B.break} range={1.3} />
      <Bone f={f * 3} hit={[cast, broken]} gap={0.5 * back} clot={0.4 * back} callus={0.77 * back + 0.77 * (1 - back)} spongy={1 - back} hard={1 - back} remodel={0.9 * (1 - back)} wob={back} />
      <Bridge k={1} f={f} bone={1 - back} wob={back} />
      <Cast o={0.8 * k01(f, cast, 20) - 0.8 * k01(f, Math.max(hold + 10, broken - 15), 15)} />
      <Label3D at={AT.callus} offset={[0.14, 0.08, 0.1]} text="?" start={bone} px={90} color="#ffffff" dot={0.006} />
    </SkyStage>
  );
};
export default When;
