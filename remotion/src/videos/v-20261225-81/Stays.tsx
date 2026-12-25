// Stays: "then it goes flat and slides out. So what keeps the artery open? The mesh stays, for good."
// The opened artery, the mesh pressed into its wall. "flat": the balloon goes limp. "slides": it slides back out with
// the wire. "keeps": blood rushes through the open artery. "mesh" (close): the open mesh, its struts in the wall, glints.
// "good" (medium): the whole open stretch, cells streaming fast.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ArteryCut, Camera3D, Focus } from "../../three/index";
import { BlueStage, camKeys, CUTA, IllTag, k01, Label3D, pulse, Upright } from "./props";

const Stays: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const flatW = m.at("flat", 6), slides = m.at("slides", 30), keeps = m.at("keeps", 70), mesh = m.at("mesh", 100), good = m.at("good", 130), artery = m.at("artery", 80);
  const pull = k01(f, slides, 34);
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0, 0]} spread={4} warm={[0, 0.5, 3]}>
      <Camera3D keys={camKeys(p, CUTA)} seed="stays" drift={0.004} />
      <Focus at={[0, 0, -0.2]} range={4} />
      <Upright>
      <ArteryCut f={f} hit={keeps} plaque={0.9} flat={1} flow={0.6 + 1.0 * k01(f, keeps, 20)} wire={1 - 0.0 * pull} pull={pull} ride={1} open={1} inflate={1 - k01(f, flatW, 18)} glint={pulse(f, mesh + 6, 20) + 0.2} lit={k01(f, keeps, 20)} />
      <Label3D at={[-1.6, -0.9, -0.2]} offset={[-0.6, -1.0, 0.5]} text="WIDE OPEN" start={artery} end={mesh + 30} px={62} color="#ff9a8a" align="right" />
      <Label3D at={[0, 0.85, -0.2]} offset={[0.8, 1.0, 0.5]} text="STENT" sub="stays for good" start={mesh} px={64} color="#ffd877" />
      </Upright>
    </BlueStage>
  );
};
export default Stays;
