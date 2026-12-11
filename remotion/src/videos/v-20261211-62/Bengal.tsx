// Bengal: "बंगाल के रसगुल्ले को जीआई टैग मिला, {fact5} में।" West Bengal paints on "बंगाल", the bowl drops onto it on
// "रसगुल्ले", the GI stamp slams and its year pops on "टैग".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Bowl, COLOUR, F, FillBeat } from "./props";

const Bengal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const rg = m.at("rasgulle", 14);
  return (
    <FillBeat p={p} before={[]} keys={[[0, F.east], ["tag", F.bengal]]}
      extra={() => ({ Odisha: { fill: COLOUR.Odisha!, k: 0.35 } })}
      items={[{ state: "West Bengal", at: "bangal", tagAt: "tag", figKey: "year", fallback: 2, stamp: "tag", dx: -150, dy: -260 }]}
      children={() => <At at={[87.6, 22.4]}>{(x, y) => <Bowl x={x} y={y + 60} s={0.9 * Math.min(1, m.pop(rg - 4, 8))} hit={rg + 6} t={m.t} />}</At>}
    />
  );
};
export default Bengal;
