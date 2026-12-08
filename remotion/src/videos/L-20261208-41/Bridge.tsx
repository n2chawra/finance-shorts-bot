// Bridge: the bridge above the water: the valley, the deck, the traffic, the flood under the spans (one world, scene.tsx).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { momentList } from "./ui";
import { World3D } from "./scene";

// every moment's word punches the frame: the camera kicks in a touch and the tags flash as the thing acts
const Bridge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  return <World3D p={p} hit={momentList(p, m.at, m.end)} />;
};
export default Bridge;
