// Seeing: "And how does a clump become a speck? Light pours in through your pupil," A ? hangs over a clump; a warm beam enters the front of the eye, squeezes through the pupil and bends through the lens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt, Hero, HeroShadow, heroShadowAt, Beam } from "./props";
const Seeing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cl = m.at("clump", 2), sp = m.at("speck", 25), li = m.at("light", 45), pu = m.at("pupil", 70);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="seeing" drift={0.003} />
      <Focus at={[0, 0.3, 0]} range={1.1} />
      <Eye f={f * 3} strands={0.9} drift={0.38 + 0.001 * f} light={0.25 * k01(f, cl, 10) + 0.55 * k01(f, li, 16) + 0.2 * k01(f, pu, 20)} lit={0.15 * k01(f, pu, 20)} shadow={0.15} hit={[li, pu]} />
      <Hero f={f} dx={0.02} />
      <Beam k1={k01(f, li, 18)} k2={k01(f, pu, 22)} />
      <Label3D at={strandAt(0.38, 0, f)} offset={[0.12, 0.08, 0.1]} text="?" start={sp} end={li + 10} px={90} color="#ffffff" dot={0.005} />
    </AmberStage>
  );
};
export default Seeing;
