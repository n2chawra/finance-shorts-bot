// Inflate: "Then the balloon swells, and it's the balloon, not the stent, that squashes the buildup into the wall,"
// Inside the narrowing, cut open, the stent and balloon in the middle. "swells": the balloon swells inside the mesh.
// "balloon": it pushes out against the yellow lump. "not": the mesh flashes gold as it opens with it. "squashes"
// (medium): the lump squashes flat into the wall. "wall": the artery is round again around the open mesh.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ArteryCut, Camera3D, Focus } from "../../three/index";
import { BlueStage, camKeys, CUTA, IllTag, k01, Label3D, pulse, Upright } from "./props";

const Inflate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const swells = m.at("swells", 8), balloon = m.at("balloon", 40), not = m.at("not", 70), squashes = m.at("squashes", 100), wall = m.at("wall", 130), buildup = m.at("buildup", 115);
  const inflate = 0.4 * k01(f, swells, 26) + 0.6 * k01(f, squashes - 10, 30);
  const flat = 0.3 * k01(f, balloon, 30) + 0.7 * k01(f, squashes - 6, 30);
  const open = Math.min(1, 0.05 + 0.4 * k01(f, swells + 6, 30) + 0.55 * k01(f, squashes - 6, 30));
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0, 0]} spread={3} warm={[0, 0.5, 3]}>
      <Camera3D keys={camKeys(p, CUTA)} seed="inflate" drift={0.004} />
      <Focus at={[0, 0, -0.2]} range={3} />
      <Upright>
      <ArteryCut f={f} hit={squashes} plaque={0.9} flat={flat} flow={0.4 + 0.6 * k01(f, wall, 20)} wire={1} ride={1} open={open} inflate={inflate} see={0.6 * (1 - k01(f, not, 10))} glint={pulse(f, not + 6, 16)} />
      <Label3D at={[0.6, 0.0, 0.1]} offset={[0.6, -1.2, 0.5]} text="BALLOON" start={balloon} end={not + 30} px={62} color="#9fd8ff" />
      <Label3D at={[0.3, -0.9, -0.3]} offset={[-0.5, -0.2, 0.5]} text="SQUASHED" start={buildup} px={62} color="#ffd866" align="right" />
      </Upright>
    </BlueStage>
  );
};
export default Inflate;
