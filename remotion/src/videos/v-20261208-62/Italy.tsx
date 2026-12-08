// "दो बार यूरोप जीता। तो क्या इटली भी महाराष्ट्र से बड़ा निकलेगा?" A scoreboard with two ticks on Europe's side drops on
// "दो" and its ticks punch on "यूरोप"; Italy's boot swoops in over the sea on "इटली"; Maharashtra traces on
// "महाराष्ट्र"; a question mark pops on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag } from "../../flat/india";
import { AT, F, IT_C, Laid, MH, MH_C, MapView, Question, Score, lerpFrame, mix } from "./props";

const Italy: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = m.at("do", 2), eu = m.at("europe", 10), it = m.at("italy", 30), mh = m.at("mh", 40), bd = m.at("bada", 52);
  const frame = lerpFrame(F.west, F.mh, m.lerp([it, bd + 6], [0, 1]));
  return (
    <Stage p={p} bg="#12304a" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01) + 0.03 * m.pulse(bd + 2, 7)}>
        <MapView frame={frame} states={{ [MH]: { fill: MH_C, lift: 0.3 + 0.5 * m.lerp([mh, mh + 10], [0, 1]), trace: m.lerp([mh, mh + 20], [0, 1]) } }}>
          <Laid name="Italy" to={mix(AT.itHover, AT.mh, m.lerp([it - 4, it + 20], [0, 0.45]))} fill={IT_C} o={m.lerp([it - 8, it], [0, 1])} up={40 + m.wave(40, 8)} />
          <StateTag state={MH} at={AT.mh} k={m.t >= mh ? 1 + 0.15 * m.pulse(mh + 4, 8) : 0} size={50} dy={-30} bg={MH_C} />
        </MapView>
      </View>
      <Alive x={540} y={1180} hit={eu}><Score x={540} y={1180} k={m.pop(d, 11)} eu={2} in_={0} hitEu={m.pulse(eu + 4, 8)} /></Alive>
      <Alive x={540} y={420} hit={bd + 4}><Question x={540} y={420} k={m.pop(bd, 10)} r={80} /></Alive>
    </Stage>
  );
};

export default Italy;
