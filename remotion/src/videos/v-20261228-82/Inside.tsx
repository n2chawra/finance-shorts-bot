// Inside: "That shadow is cast by something floating inside your eye," Closer into the same eye: the strand hangs mid-jelly, the clear front slides past, the strand drifts, a SPECK tag writes on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt, Hero, HeroShadow, heroShadowAt, Beam } from "./props";
const Inside: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bc = m.at("because", 1), ch = m.at("chasing", 8), sh = m.at("shadow", 15), cast = m.at("cast", 20), fl = m.at("floating", 40), ins = m.at("inside", 60);
  const drift = 0.12 + 0.1 * k01(f, fl, 50);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="inside" drift={0.003} />
      <Focus at={strandAt(drift, 0, f)} range={0.8} />
      <Eye f={f * 3} strands={0.75} drift={drift} light={0.55} shadow={0.75 + 0.2 * pulse(f, cast, 20)} hit={[bc, ch, sh, fl]} />
      <Hero f={f} dx={-0.06 + 0.05 * k01(f, fl, 40)} />
      <HeroShadow f={f} dx={-0.06 + 0.05 * k01(f, fl, 40)} />
      <Label3D at={heroShadowAt(-0.06 + 0.05 * k01(f, fl, 40))} offset={[0.14, 0.12, 0.1]} text="?" px={90} color="#ffffff" dot={0.006} />
      <Label3D at={strandAt(drift, 0, f)} offset={[0.12, 0.1, 0.1]} text="SPECK" start={sh} px={60} color="#ffffff" dot={0.005} />
    </AmberStage>
  );
};
export default Inside;
