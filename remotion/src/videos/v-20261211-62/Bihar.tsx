// Bihar: "बिहार का सिलाव खाजा, {fact6} में।" East to Bihar: it paints from Silao on "बिहार", Silao's pin bounces on
// "सिलाव", the khaja tag's year pops on "खाजा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { F, FillBeat } from "./props";

const Bihar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sl = m.at("silao", 14);
  return (
    <FillBeat p={p} before={["West Bengal", "Madhya Pradesh"]} keys={[[0, F.central], ["bihar", F.bihar]]}
      items={[{ state: "Bihar", at: "bihar", tagAt: "khaja", figKey: "year", fallback: 2, stamp: "silao", dish: "khaja", dishAt: "khaja", dx: -60, dy: -240 }]}
      children={() => <MapPin at={[85.37, 25.08]} r={26} k={m.pop(sl - 2, 8)} hit={sl + 4} />}
    />
  );
};
export default Bihar;
