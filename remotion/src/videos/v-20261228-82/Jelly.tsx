// Jelly: "in the clear jelly that fills it, the vitreous, which never holds still." The jelly glistens, its light ripples through the whole ball, a VITREOUS tag writes on, the strands keep drifting.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt, Hero, HeroShadow, heroShadowAt, Beam } from "./props";
const Jelly: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const clear = m.at("clear", 2), fills = m.at("fills", 25), vit = m.at("vitreous", 50), still = m.at("still", 85), je = m.at("jelly", 12), nv = m.at("never", 75);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="jelly" drift={0.003} />
      <Focus at={AT.gel} range={1.2} />
      <Eye f={f * 3} strands={0.75} drift={0.22 + 0.0015 * f} slosh={0.25 * pulse(f, je, 20) + 0.3 * pulse(f, nv, 25) + 0.3 * pulse(f, still, 30)} light={0.4 + 0.4 * pulse(f, clear, 25) + 0.3 * k01(f, fills, 20)} shadow={0.6} hit={[clear, fills, still, je, nv]} />
      <Hero f={f} dx={-0.01 + 0.0006 * f} />
      <HeroShadow f={f} dx={-0.01 + 0.0006 * f} />
      <Label3D at={AT.gel} offset={[0.18, 0.12, 0.1]} text="VITREOUS" start={vit} px={60} color="#ffffff" dot={0.006} />
    </AmberStage>
  );
};
export default Jelly;
