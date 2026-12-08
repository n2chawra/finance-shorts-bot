// Fall: the collapse: pier three and its spans going into the flood, then pier two (one world, scene.tsx).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { momentList } from "./ui";
import { World3D } from "./scene";

// every moment's word punches the frame: the camera kicks in a touch and the tags flash as the thing acts
const Fall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  return <World3D p={p} hit={momentList(p, m.at, m.end)} />;
};
export default Fall;
