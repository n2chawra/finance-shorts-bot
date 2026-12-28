// Crew: "But rubber can't carry your weight. So who turns it into bone?" A weight presses down and the soft bridge bows (the part at risk glows), then new vessels and cells stream into it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Crew: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rub = m.at("rubber", 2), weight = m.at("weight", 30), turns = m.at("turns", 70);
  const press = k01(f, rub, 20) * (1 - k01(f, turns, 20));
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p)} seed="crew" drift={0.003} />
      <Focus at={B.break} range={1.1} />
      <Bone f={f * 3} gap={0.5} clot={0.1} callus={0.77} sag={press * (0.4 + 0.6 * k01(f, weight, 15))} lit={0.5 * press} hit={[weight]}
        cells={{ build: 0.1 + 0.6 * k01(f, turns, 30), n: 0.3 + 0.7 * k01(f, turns, 30) }} />
      <Bridge k={1} f={f} sag={press * (0.4 + 0.6 * k01(f, weight, 15))} />
      <Weight k={press} />
    </SkyStage>
  );
};
export default Crew;
