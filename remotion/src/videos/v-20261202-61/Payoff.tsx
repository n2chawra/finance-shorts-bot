// "ऊपर बना गुजरात, नीचे मुंबई के साथ महाराष्ट्र, एक ही सुबह। इसलिए मई की पहली तारीख आज भी दोनों का जन्मदिन है।" Gujarat
// paints saffron on "ऊपर" and bobs up on "गुजरात"; Maharashtra paints blue with the Mumbai star on "महाराष्ट्र"; the
// sun rises over the sea on "सुबह"; the May calendar drops on "मई", its first day circled on "पहली"; the camera eases
// back on "आज", and two cakes light their candles on "जन्मदिन".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Cake, DayPage, F, GJ, GJ_C, MH, MH_C, MapView, OnMap, Star, Sun, lerpFrame } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("upar", 2), gj = m.at("gujarat", 8), mh = m.at("maharashtra", 22), sb = m.at("subah", 32), mi = m.at("mai", 44), ph = m.at("pehli", 50), aj = m.at("aaj", 62), jd = m.at("janmdin", 72);
  const frame = lerpFrame(lerpFrame(F.both, F.mid, m.lerp([mi - 4, mi + 14], [0, 0.8])), F.both, m.lerp([aj, aj + 20], [0, 1]));
  const states: Record<string, StateFx> = {
    [GJ]: { fill: GJ_C, paint: m.lerp([up, up + 14], [0.2, 1]), from: AT[GJ], lift: 0.4 + 0.4 * m.pulse(gj + 4, 10) },
    [MH]: { fill: MH_C, paint: m.lerp([mh - 4, mh + 12], [0.2, 1]), from: AT.mumbai, lift: 0.4 + 0.4 * m.pulse(mh + 4, 10) },
  };
  const sky = m.lerp([sb, sb + 20], [0, 1]);
  return (
    <Stage p={p} bg={sky > 0.5 ? "#1d4a63" : "#16354d"} vignette={0.3 - 0.1 * sky}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(jd + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5 - 0.15 * sky}>
          <StateTag state={GJ} at={AT[GJ]} k={m.pop(up, 10)} size={58} dy={-30} bg={GJ_C} />
          <StateTag state={MH} at={AT[MH]} k={m.pop(mh, 10)} size={58} dy={-30} bg={MH_C} />
          <OnMap at={AT.mumbai!}>{(x, y) => <Star x={x} y={y - 10 + m.pulse(mh + 4, 10) * -20} r={46} k={1} />}</OnMap>
          <OnMap at={[71.4, 20.0]}>{(x, y) => <Sun x={x - 80} y={y + 40} k={m.lerp([sb, sb + 18], [0, 1])} t={m.t} />}</OnMap>
          <OnMap at={[71.6, 22.4]}>{(x, y) => <Cake x={x + 30} y={y + 120} s={0.55} k={m.pop(jd, 10)} lit={m.lerp([jd + 4, jd + 12], [0, 1])} t={m.t} />}</OnMap>
          <OnMap at={[76.6, 19.2]}>{(x, y) => <Cake x={x} y={y + 120} s={0.55} k={m.pop(jd + 4, 10)} lit={m.lerp([jd + 8, jd + 16], [0, 1])} t={m.t} />}</OnMap>
        </MapView>
      </View>
      <DayPage x={790} y={240} k={m.pop(mi, 12)} t={m.t} circle={m.lerp([ph, ph + 16], [0, 1])} month="मई" s={0.8} />
    </Stage>
  );
};

export default Payoff;
