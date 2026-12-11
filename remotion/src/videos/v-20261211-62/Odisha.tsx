// Odisha: "पर रसगुल्ला? ओडिशा के रसगोला को भी, अपना अलग टैग मिला, {fact7} में। यानी, दोनों के नाम।" Back on the east coast:
// Odisha paints in on its name with its own bowl, a second GI stamp slams on "अलग", its year pops on "टैग", both
// states trace together on "यानी" and both tags bounce on "दोनों".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Bowl, COLOUR, F, FillBeat, FoodTag, PIN } from "./props";

type Params = { labels?: Record<string, string> };

const Odisha: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const labels = (p.beat.params as Params).labels ?? {};
  const od = m.at("odisha", 20), yn = m.at("yani", 90), dn = m.at("dono", 100);
  return (
    <FillBeat p={p} before={["Madhya Pradesh", "Bihar", "Telangana", "Andhra Pradesh", "Goa", "Tamil Nadu", "Karnataka"]}
      keys={[[0, F.central], ["odisha", F.east]]}
      extra={() => ({ "West Bengal": { fill: COLOUR["West Bengal"]!, lift: 0.15 + 0.35 * m.pulse(dn + 4, 14), trace: m.lerp([yn, yn + 20], [0, 1]) } })}
      items={[{ state: "Odisha", at: "odisha", tagAt: "tag", figKey: "year", fallback: 20, stamp: "alag", dx: -120, dy: -300 }]}
      children={() => (
        <>
          <At at={PIN["West Bengal"]!}>{(x, y) => <FoodTag x={x} y={y} name={labels["West Bengal"] ?? ""} k={m.pop(yn - 4, 8)} hit={dn} dx={-40} dy={-260} />}</At>
          <At at={[85.4, 20.0]}>{(x, y) => <Bowl x={x + 60} y={y + 30} s={0.8 * Math.min(1, m.pop(od + 2, 8))} hit={dn + 4} t={m.t} />}</At>
          <At at={[87.6, 22.4]}>{(x, y) => <Bowl x={x} y={y + 60} s={0.8} hit={m.at("par", 2) + 6} t={m.t} />}</At>
        </>
      )}
    />
  );
};
export default Odisha;
