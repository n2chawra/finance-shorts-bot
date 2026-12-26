// Stem: "Stem cells deep in the pits keep making new cells, which climb up and push the old ones off."
// The neck of a pit on the cut face. "Stem": stem cells glow. "making": each splits into two. "climb": new cells climb the
// pit wall. "push": they spread over the top and old cells lift off.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, StomachWall, WALL } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01 } from "./props";
import { WA } from "./props";

const Stem: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stem = m.at("stem", 0), pits = m.at("pits", 15), nw = m.at("new", 50), making = m.at("making", 30), climb = m.at("climb", 70), push = m.at("push", 100);
  return (
    <BlueStage f={f} dof={0.12} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...WA, neck: { look: [0, -0.12, 0.45], dir: [0.15, 0.08, 1], d: 1.75 }, rise: { look: [0, 0.04, 0.42], dir: [0.18, 0.2, 1], d: 1.9 }, top: { look: [0, 0.25, 0.2], dir: [0.18, 0.55, 1], d: 2.1 } },
        [{ sec: 0, size: "medium", on: "neck" }, { at: "climb", size: "medium", on: "rise" }, { at: "push", size: "medium", on: "top" }])} seed="stem" drift={0.003} />
      <Focus at={f < climb ? WALL.stem : [0, 0.2, 0.3]} range={1.2} />
      <StomachWall f={f} hit={[pits, making, nw, push]} mucus={0.5} bicarb={0.4} stem={0.4 + 0.6 * k01(f, stem, 10)} renew={0.15 + 0.35 * k01(f, climb, 30) + 0.5 * k01(f, push, 30)} layers={1} />
      <Label3D at={[0.05, 0.05, 0.5]} offset={[-0.3, 0.3, 0.2]} text="NEW CELLS" start={nw} px={56} color="#ffb4c2" dot={0.025} align="right" />
      <Label3D at={[0.07, -0.1, 0.48]} offset={[0.1, -0.16, 0.1]} text="STEM CELLS" start={stem + 4} end={climb + 10} px={60} color="#ffd2a8" dot={0.025} />
    </BlueStage>
  );
};
export default Stem;
