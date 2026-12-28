// Safety: "So a sudden shower of new floaters, or flashes of light, needs an eye doctor right away." Many new specks swirl into the jelly at once, soft flashes flicker at the retina edge, then fade and the jelly settles calm.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt } from "./props";
const Safety: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_light = m.at("light", 20);
  const sud = m.at("sudden", 2), sh = m.at("shower", 25), fl = m.at("flashes", 55), doc = m.at("doctor", 100), away = m.at("away", 130);
  const flick = k01(f, fl, 6) * (1 - k01(f, doc, 20)) * (0.5 + 0.5 * Math.sin(f * 0.9));
  return (
    <AmberStage f={f} overlay={<><Flash f={f} at={fl} w={8} o={0.5} /><Flash f={f} at={w_light} w={8} o={0.45} /><Flash f={f} at={w_light + 14} w={6} o={0.3} /></>}>
      <Camera3D keys={camKeys(p)} seed="safety" drift={0.003} />
      <Focus at={AT.gel} range={1.2} />
      <Eye f={f * 3} strands={0.2 + 0.8 * k01(f, sh, 18)} drift={0.7 + 0.15 * k01(f, sh, 30)} slosh={0.4 * k01(f, sh, 20) * (1 - k01(f, away, 30))} light={0.5 + 0.4 * flick} shadow={0.7} lit={0.4 * flick} hit={[sud, fl, away, w_light]} />
    </AmberStage>
  );
};
export default Safety;
