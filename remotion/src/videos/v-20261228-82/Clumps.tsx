// Clumps: "With age, strands in that jelly clump together, so almost everyone gets floaters." Clear jelly with fine fibres, the fibres draw together and thicken into grey clumps, two more clumps form deeper in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt } from "./props";
const Clumps: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_together = m.at("together", 20), w_everyone = m.at("everyone", 35);
  const age = m.at("age", 2), str = m.at("strands", 25), cl = m.at("clump", 50), fl = m.at("floaters", 85);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="clumps" drift={0.003} />
      <Focus at={AT.gel} range={0.9} />
      <Eye f={f * 3} strands={0.12 + 0.2 * k01(f, str, 25) + 0.2 * k01(f, cl, 20) + 0.1 * k01(f, w_together, 15) + 0.18 * k01(f, w_everyone, 20) + 0.2 * k01(f, fl, 30)} drift={0.3 + 0.001 * f} light={0.6} shadow={0.3 + 0.5 * k01(f, fl, 30)} lit={0.25 * pulse(f, cl, 25)} hit={[age, cl, fl, w_together, w_everyone]} />
      <Label3D at={strandAt(0.3, 0, f)} offset={[0.12, 0.1, 0.1]} text="CLUMP" start={cl} end={fl} px={60} color="#ffffff" dot={0.005} />
    </AmberStage>
  );
};
export default Clumps;
