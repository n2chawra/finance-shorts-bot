// Share: "Your grandpa, swatting at specks on a bright sky, is chasing shadows inside his own eye." A bright sky patch with a speck dodging sideways shrinks onto the retina of the cut-open eye, the speck becoming the shadow, and the camera moves in to the clump that casts it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt } from "./props";
const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gr = m.at("grandpa", 2), sw = m.at("swatting", 25), sp = m.at("specks", 55), sh = m.at("shadows", 80), own = m.at("own", 100), sky = m.at("sky", 40), ch = m.at("chasing", 70);
  const patch = 1 - k01(f, sp, 25);
  return (
    <AmberStage f={f} overlay={<SkyPatch k={0.25 + 0.5 * patch + 0.1 * pulse(f, sw, 20)} dx={Math.sin((f - gr) * 0.06) + 0.6 * k01(f, sky, 10)} f={f} cy={760 + 260 * (1 - patch)} o={patch} />}>
      <Camera3D keys={camKeys(p)} seed="share" drift={0.003} />
      <Focus at={strandAt(0.8, 0, f)} range={1} />
      <MissRing k={k01(f, ch, 20)} at={AT.fovea} />
      <Eye f={f * 3} strands={0.75} drift={0.8} light={0.6} shadow={0.6 + 0.35 * k01(f, sh, 20)} hit={[sp, sh, own]} />
      <Label3D at={AT.fovea} offset={[0.12, 0.12, 0.1]} text="SHADOW" start={sh} px={60} color="#ffffff" dot={0.005} />
    </AmberStage>
  );
};
export default Share;
