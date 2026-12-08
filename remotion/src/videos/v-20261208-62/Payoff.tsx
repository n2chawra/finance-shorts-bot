// "इस बार उल्टा! महाराष्ट्र बड़ा, और पूरा इटली उसका बस {it_pct}।" Italy drops onto Maharashtra with a boom on "उल्टा!";
// Maharashtra's border lights gold on "महाराष्ट्र"; the camera pushes in on "पूरा"; the boot pulses on "इटली"; the share
// board drops and India's side of the scoreboard gets its tick on "बस".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag } from "../../flat/india";
import { AT, Board, F, GOLD, IT_C, Laid, MH, MH_C, MapView, Score, lerpFrame, mix } from "./props";

type Params = { fig?: { pct?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig ?? {};
  const ul = m.at("ulta", 2), mh = m.at("mh", 14), po = m.at("poora", 26), it = m.at("italy", 32), bs = m.at("bas", 42);
  const frame = lerpFrame(F.mh, F.west, m.lerp([bs, bs + 16], [0, 0.3]));
  const slide = m.lerp([ul - 2, ul + 8], [0.45, 1]);
  const shake = ul > 0 ? Math.sin((m.t - ul) * 1.7) * 9 * m.pulse(ul + 9, 12) : 0;
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01) + 0.06 * m.lerp([po, po + 12], [0, 1]) * (1 - m.lerp([bs, bs + 12], [0, 1]))} cx={540 + shake}>
        <MapView frame={frame} states={{ [MH]: { fill: MH_C, lift: 0.6, trace: m.lerp([mh, mh + 22], [0, 1]), traceColor: GOLD } }}>
          <Laid name="Italy" to={mix(AT.itHover, AT.mh, slide)} fill={IT_C} o={0.9} flagK={0.85} up={40 * (1 - slide) / 0.55 + 12 * m.pulse(it + 4, 8)} />
          <StateTag state={MH} at={AT.mh} k={1} size={50} dy={-30} bg={MH_C} />
        </MapView>
      </View>
      <Alive x={560} y={380} hit={bs + 6}><Board x={560} y={380} k={m.pop(bs, 11)} title="इटली = महाराष्ट्र का" value={fg.pct ?? ""} bg="#1f6a45" /></Alive>
      <Score x={540} y={1180} k={1} eu={2} in_={m.t >= bs ? 1 : 0} hitIn={m.pulse(bs + 4, 8)} />
    </Stage>
  );
};

export default Payoff;
