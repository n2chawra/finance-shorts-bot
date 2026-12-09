// "दूसरे नंबर का कांगो भी, भारत से छोटा।" Algeria slides off India on "दूसरे", DR Congo with its flag lands on "कांगो",
// India traces on "भारत", a छोटा tag pops on "छोटा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Lift } from "../../flat/map";
import { StateUnion, INDIA_STATES } from "../../flat/india";
import { F, GOLD, IndiaView, MID, SAFF, SX, Tag, lerpFrame } from "./props";

const Congo: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const du = m.at("dusre", 2), cg = m.at("congo", 10), bh = m.at("bharat", 20), ch = m.at("chhota", 28);
  const frame = lerpFrame(F.india, F.close, m.lerp([ch - 2, ch + 14], [0, 1]));
  const off = m.lerp([du, du + 14], [0, 1]);
  const land = m.lerp([du + 4, cg + 6], [0, 1]);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(cg + 14, 8)}>
        <IndiaView frame={frame}>
          <StateUnion names={[...INDIA_STATES]} fill={SAFF} lift={0.2} />
          <g opacity={0.85 * (1 - off)}><Lift name="Algeria" to={[MID[0] - 30 * off, MID[1] + 10 * off]} k={1} fill="#3f9a6a" flag="Algeria" sx={SX} /></g>
          <g opacity={0.85 * Math.min(1, land * 2)}><Lift name="Dem. Rep. Congo" to={[MID[0] + 25 * (1 - land), MID[1] - 18 * (1 - land)]} k={1} fill="#3a7bd5" flag="Dem. Rep. Congo" sx={SX} /></g>
          <g opacity={0.25 + 0.7 * m.pulse(bh + 6, 14)}><StateUnion names={[...INDIA_STATES]} fill="none" trace={m.lerp([bh, bh + 14], [0, 1])} traceColor={GOLD} /></g>
        </IndiaView>
      </View>
      <Alive x={540} y={330} hit={ch + 4}><Tag x={540} y={330} k={m.pop(ch, 10)} text="कांगो भी छोटा" bg={GOLD} size={60} /></Alive>
    </Stage>
  );
};

export default Congo;
