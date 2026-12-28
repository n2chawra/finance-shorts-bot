// Share: "Whoever's cast you signed was carrying a rubber bridge inside it, slowly turning into bone." A signed cast, one more signature writes on, the cast turns see-through and the bridge inside turns from bluish to ivory.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_slowly = m.at("slowly", 20);
  const cast = m.at("cast", 2), signed = m.at("signed", 25), carry = m.at("carrying", 55), br = m.at("bridge", 80), bone = m.at("bone", 110);
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p)} seed="share" drift={0.003} />
      <Focus at={B.break} range={1.3} />
      <Bone f={f * 3} hit={[signed, br, bone, w_slowly]} gap={0.45} clot={0.05} callus={0.7} spongy={0.25 * k01(f, w_slowly, 20) + 0.55 * k01(f, bone, 40)} lit={0.35 * pulse(f, br, 30)} wob={0.5 * (1 - k01(f, bone, 30))} />
      <Bridge k={1} f={f} bone={0.25 * k01(f, w_slowly, 20) + 0.65 * k01(f, bone, 40)} wob={0.5 * (1 - k01(f, bone, 30))} />
      <Cast o={0.95 - 0.75 * k01(f, carry, 25) - 0.2 * k01(f, br, 20)} sign={0.8 * k01(f, cast, 10) + 0.2 * k01(f, signed, 15)} />
    </SkyStage>
  );
};
export default Share;
