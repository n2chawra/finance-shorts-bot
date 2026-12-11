// Mp: "रतलामी सेव को भी मिला, मध्य प्रदेश में, {fact3} में।" The camera glides west to Madhya Pradesh; its sev tag drops
// on Ratlam on "रतलामी", a GI stamp on "भी", the state paints and its year pops on "मध्य".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { F, FillBeat } from "./props";

const Mp: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ml = m.at("mila", 20);
  return (
  <FillBeat p={p} before={["West Bengal"]} keys={[[0, F.central], ["ratlami", F.mp]]}
    items={[{ state: "Madhya Pradesh", at: "ratlami", tagAt: "pradesh", figKey: "year", fallback: 2, stamp: "bhi", dish: "sev", dishAt: "ratlami", dx: 120, dy: -230 }]}
    children={() => <MapPin at={[75.04, 23.33]} r={26} k={m.pop(ml - 2, 8)} hit={ml + 4} />} />
  );
};
export default Mp;
