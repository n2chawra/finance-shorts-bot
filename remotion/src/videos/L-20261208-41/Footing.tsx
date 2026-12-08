// Footing: under the water at a pier: the footing slab in section, its ring of stones, the scour hollow (one world, scene.tsx).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { momentList } from "./ui";
import { World3D } from "./scene";

// every moment's word punches the frame: the camera kicks in a touch and the tags flash as the thing acts
const Footing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  return <World3D p={p} hit={momentList(p, m.at, m.end)} />;
};
export default Footing;
