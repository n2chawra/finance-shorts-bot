// Slosh: "So why does it run away? Turn your eye, and the jelly swirls a moment behind it," The clump sits still, the whole eye turns to one side, and the jelly lags and swirls, sweeping the clump along.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt } from "./props";
const Slosh: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_jelly = m.at("jelly", 20);
  const run = m.at("run", 2), turn = m.at("turn", 30), sw = m.at("swirls", 70), be = m.at("behind", 90);
  const tk = k01(f, turn, 14);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="slosh" drift={0.003} />
      <Focus at={AT.gel} range={1.2} />
      <Eye f={f * 3} strands={0.9} drift={0.5} turn={0.35 * tk} slosh={0.5 * tk + 0.5 * k01(f, sw, 20)} light={0.7} shadow={0.8} hit={[run, turn, be, w_jelly]} />
    </AmberStage>
  );
};
export default Slosh;
