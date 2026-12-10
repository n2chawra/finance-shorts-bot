// "दोनों रख दिए, फिर भी भारत भरा नहीं। आखिर कितना बचा?" Mexico and the seven dim to ghosts on "दोनों", India's uncovered
// land lights gold on "फिर", a "भरा नहीं" stamp slams on "भरा", a question badge pops on "कितना".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CA, F, IndiaView, MEX, MEX_ROT, MX, Question, SEVEN, Shape, Tag, lerpFrame } from "./props";

const Left: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dn = m.at("donon", 2), ph = m.at("phir", 12), bh = m.at("bhara", 22), kt = m.at("kitna", 36);
  const frame = lerpFrame(F.india, { center: [F.india.center[0] - 2, F.india.center[1] + 2], scale: F.india.scale * 1.1 }, m.lerp([kt - 4, kt + 16], [0, 1]));
  const ghost = m.lerp([dn, dn + 12], [1, 0.4]);
  return (
    <Stage p={p} bg="#0e2438" vignette={0.36}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <IndiaView frame={frame} gold={0.4 + 0.6 * m.lerp([ph, ph + 14], [0, 1]) + 0.15 * m.pulse(ph + 16, 14)}>
          <Shape name="Mexico" at={MEX} fill={MX} rot={MEX_ROT} o={ghost} flagK={ghost} />
          {SEVEN.map((c) => <Shape key={c.name} name={c.name} at={c.slot} fill={CA} o={ghost} flagK={ghost} />)}
        </IndiaView>
      </View>
      <Alive x={520} y={330} hit={bh + 4}><Tag x={520} y={330} k={m.pop(bh, 9)} text="भरा नहीं" bg="#e8453c" fg="#ffffff" size={70} /></Alive>
      <Alive x={820} y={560} hit={kt}><Question x={820} y={560} k={m.pop(kt, 9)} t={m.t} /></Alive>
    </Stage>
  );
};

export default Left;
