// Swing: "the clump swings with it, so the shadow slides off before you catch it, then drifts back." The clump swings aside, its shadow slides off the centre, a target ring jumps for it and misses, then the jelly settles and the clump drifts back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt, Hero, HeroShadow, heroShadowAt, Beam } from "./props";
const Swing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_with = m.at("with", 20);
  const cl = m.at("clump", 2), sws = m.at("swings", 15), sl = m.at("slides", 40), ca = m.at("catch", 60), dr = m.at("drifts", 90);
  const slosh = 1 - k01(f, dr, 40);
  const hdx = 0.02 - 0.24 * k01(f, sws, 14) + 0.22 * k01(f, dr, 45);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="swing" drift={0.003} />
      <Focus at={AT.fovea} range={1.1} />
      <Eye f={f * 3} strands={0.9} drift={0.5} turn={0.35 * (1 - k01(f, dr, 40))} slosh={0.6 + 0.4 * k01(f, sws, 15) * slosh - 0.6 * k01(f, dr, 40)} light={0.9} shadow={1} hit={[cl, sl, dr, w_with]} />
      <Hero f={f} dx={hdx} rot={-1.2 * hdx} />
      <HeroShadow f={f} dx={hdx} />
      <MissRing k={k01(f, ca, 16)} at={heroShadowAt(0.02)} />
    </AmberStage>
  );
};
export default Swing;
