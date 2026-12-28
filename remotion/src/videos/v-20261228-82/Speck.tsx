// Speck: "So the speck was never in the sky. It's a shadow on your own retina." The shadow on the retina darkens and sharpens, then a sky patch opens over it with the speck drifting on it, and shrinks back onto the retina.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt } from "./props";
const Speck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_own = m.at("own", 20), w_shadow = m.at("shadow", 35);
  const sp = m.at("speck", 2), sky = m.at("sky", 25), ret = m.at("retina", 60);
  const patch = k01(f, sky, 15) * (1 - 0.4 * k01(f, w_shadow, 20)) * (1 - k01(f, ret, 20));
  return (
    <AmberStage f={f} overlay={<SkyPatch k={0.55 * patch} dx={0} f={f} cy={900} o={patch} />}>
      <Camera3D keys={camKeys(p)} seed="speck" drift={0.003} />
      <Focus at={AT.fovea} range={0.8} />
      <Eye f={f * 3} strands={0.9} drift={0.46} light={1} shadow={0.85 + 0.15 * k01(f, sp, 20)} lit={0.2} hit={[sp, ret, w_own, w_shadow]} />
      <Label3D at={AT.fovea} offset={[0.1, 0.14, 0.1]} text="SHADOW" start={w_shadow} px={64} color="#ffffff" dot={0.005} />
    </AmberStage>
  );
};
export default Speck;
