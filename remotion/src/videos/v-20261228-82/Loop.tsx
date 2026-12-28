// Loop: "and that is exactly why" The strand drifts in the jelly, its shadow sliding on the back wall as in the first frame, and the eye begins to turn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt, Hero, HeroShadow, heroShadowAt, Beam } from "./props";
const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ex = m.at("exactly", 2), why = m.at("why", 25);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="loop" drift={0.003} />
      <Focus at={strandAt(0.1, 0, f)} range={1} />
      <Eye f={f * 3} strands={0.75} drift={0.1 + 0.002 * f} turn={0.1 * k01(f, why, 20)} slosh={0.4 * k01(f, why, 20)} light={0.55} shadow={0.75} hit={[ex, why]} />
      <Hero f={f} dx={-0.04 * k01(f, why, 20)} />
      <HeroShadow f={f} dx={-0.04 * k01(f, why, 20)} />
    </AmberStage>
  );
};
export default Loop;
