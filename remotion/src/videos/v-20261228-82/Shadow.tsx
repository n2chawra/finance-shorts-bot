// Shadow: "hits a clump on the way in, and its shadow lands on your retina, the screen lining your eye." The beam strikes a clump, a dark blurred shadow lands on the back wall, a RETINA tag writes on, the retina glows like a screen.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt, Hero, HeroShadow, heroShadowAt, Beam } from "./props";
const Shadow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_way = m.at("way", 20);
  const hits = m.at("hits", 2), sh = m.at("shadow", 35), lands = m.at("lands", 50), ret = m.at("retina", 70), scr = m.at("screen", 100);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="shadow" drift={0.003} />
      <Focus at={AT.fovea} range={1} />
      <Eye f={f * 3} strands={0.9} drift={0.4 + 0.0015 * f} light={1} shadow={0.1 + 0.5 * k01(f, sh, 20) + 0.4 * k01(f, lands, 20)} lit={0.3 * k01(f, scr, 20)} hit={[hits, lands, scr, w_way]} />
      <Hero f={f} dx={0.02} />
      <Beam k1={1} k2={0.4 + 0.6 * k01(f, hits, 14)} />
      <HeroShadow f={f} dx={0.02} o={0.15 + 0.45 * k01(f, sh, 15) + 0.4 * k01(f, lands, 15)} />
      <Label3D at={AT.retina} offset={[0.15, -0.08, 0.1]} text="RETINA" start={ret} px={60} color="#ffffff" dot={0.006} />
    </AmberStage>
  );
};
export default Shadow;
