// Fold: "folded tight around a tiny balloon."
// Close on the stent in the narrowing. "folded": its zigzag struts lie crimped tight. "balloon" (extreme): the mesh turns
// see-through and the folded balloon inside lights pale blue.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ArteryCut, Balloon, Camera3D, Focus } from "../../three/index";
import { BlueStage, camKeys, CUTA, IllTag, k01, Label3D, pulse, Upright } from "./props";

const Fold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const folded = m.at("folded", 4), balloon = m.at("balloon", 40), around = m.at("around", 20);
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0, 0]} spread={3} warm={[0, 0.5, 3]}>
      <Camera3D keys={camKeys(p, CUTA)} seed="fold" drift={0.003} />
      <Focus at={[0, 0, 0]} range={2.5} />
      <Upright>
      <ArteryCut f={f} hit={balloon} plaque={0.9} flow={0.4} wire={1} ride={1} open={0.12 * (1 - k01(f, folded, 16))} see={0.75 * k01(f, balloon - 4, 10)} glint={0.25 * pulse(f, folded + 8, 10)} inflate={0} />
      {/* the folded balloon inside the mesh, lighting pale blue on its word */}
      {f >= around && <Balloon position={[0, 0, 0]} inflate={0.06 * k01(f, balloon, 10)} len={3.6} r0={0.27} r1={0.88} lit={0.2 + 0.8 * k01(f, balloon - 4, 8)} />}
      <Label3D at={[0.8, 0.32, 0.1]} offset={[0.5, 0.9, 0.5]} text="FOLDED MESH" start={around} end={balloon + 6} px={60} color="#ffd877" />
      <Label3D at={[-0.6, -0.2, 0.1]} offset={[-0.5, -0.9, 0.5]} text="BALLOON" start={balloon + 4} px={64} color="#9fd8ff" align="right" />
      </Upright>
    </BlueStage>
  );
};
export default Fold;
