// "पर कुछ नामों का पक्का मतलब, आज तक कोई नहीं जानता।" The colours dim and the blackboard is wiped on "पर", the camera pulls back
// to all of India as the first debated states go grey on "कुछ", the board shows a big question mark with a thud on "पक्का", the
// rest go grey on "आज" and question marks pop on every grey state on "कोई".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { Blackboard, COLOUR, F, GREY, GREY_C, MapView, PAINT, QOn, lerpFrame, type LL } from "./props";

export const MID: Record<string, LL> = {
  Assam: [92.9, 26.3], Goa: [74.0, 15.35], Kerala: [76.4, 10.4], Maharashtra: [75.7, 19.6], "West Bengal": [87.9, 23.2], Telangana: [79.0, 17.9],
  Haryana: [76.2, 29.2], Chhattisgarh: [81.9, 21.4], Tripura: [91.75, 23.75], Nagaland: [94.4, 26.1], Delhi: [77.1, 28.6],
};

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pr = m.at("par", 2), ku = m.at("kuch", 10), pk = m.at("pakka", 22), aj = m.at("aaj", 36), ko = m.at("koi", 48);
  const frame = lerpFrame(F.ne, F.india, m.lerp([ku - 4, ku + 20], [0, 1]));
  const dimK = 1 - 0.35 * m.lerp([pr, pr + 10], [0, 1]);
  const states: Record<string, StateFx> = {
    ...Object.fromEntries(PAINT.map((s) => [s, { fill: COLOUR[s]!, k: dimK }])),
    ...Object.fromEntries(GREY.map((s, i) => [s, { fill: GREY_C, k: m.lerp([(i < 5 ? ku : aj) + (i % 5) * 3, (i < 5 ? ku : aj) + (i % 5) * 3 + 8], [0, 1]), lift: 0.4 * m.pulse(ko + 4, 12) }])),
  };
  return (
    <Stage p={p} bg="#1c2a1f" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.03 * m.pulse(pk + 2, 8)}>
        <MapView t={m.t} frame={frame} states={states}>
          {GREY.map((s, i) => <QOn key={s} at={MID[s]!} k={m.pop(ko + (i % 6) * 2, 10)} r={36} />)}
        </MapView>
      </View>
      <Blackboard x={540} y={330} k={1} text="?" write={m.lerp([pk - 4, pk + 4], [0, 1])} hit={pk} size={130} />
    </Stage>
  );
};
export default Turn;
