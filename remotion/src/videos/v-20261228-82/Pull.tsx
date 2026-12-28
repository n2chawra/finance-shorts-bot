// Pull: "But does it last? Later, the jelly turns watery and peels off the back of your eye." The jelly shrinks a little, its back face peels off the retina (the part at risk glows), a fluid gap opening and widening across the back wall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt } from "./props";
const Pull: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_turns = m.at("turns", 20), w_peels = m.at("peels", 35);
  const last = m.at("last", 2), later = m.at("later", 25), wat = m.at("watery", 40), pe = m.at("peels", 60), back = m.at("back", 80);
  const det = 0.1 * k01(f, w_peels, 15) + 0.05 * k01(f, w_turns, 20) + 0.15 * k01(f, wat, 20) + 0.5 * k01(f, pe, 25) + 0.35 * k01(f, back, 30);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="pull" drift={0.003} />
      <Focus at={AT.fovea} range={1.1} />
      <Eye f={f * 3} strands={0.9} drift={0.55} light={0.5} shadow={0.6} detach={det} lit={0.5 * k01(f, later, 20) * (1 - 0.4 * k01(f, back, 30))} hit={[last, pe, w_turns, w_peels]} />
      <Label3D at={AT.retina} offset={[0.1, 0.16, 0.1]} text="PEELING OFF" start={pe} end={back + 20} px={58} color="#ffffff" dot={0.005} />
    </AmberStage>
  );
};
export default Pull;
