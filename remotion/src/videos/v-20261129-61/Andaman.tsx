// Andaman: "समंदर के पार पूरब में अंडमान। पर ये तो ऊपर है, तो फिर कहाँ?" Waves ripple over the Bay of Bengal on
// "समंदर", the camera glides east on "पार", a dotted route sets off east from Kanyakumari on "पूरब", the Andaman Islands
// paint in green with their tag on "अंडमान।", Kanyakumari's latitude line glows under them on "ऊपर", and a question
// mark pops south of the line on "कहाँ?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ISLE, IndiaView, Isles, KANYA, KANYA_LAT, LatLine, OnMap, Pill, Pin, Question, Route, TN, frame, lerpF, SeaBands } from "./props";
import { SEA_FRAME } from "./Promise";

export const AND_FRAME = frame(90.6, 10.6, 5600, 160);

const Andaman: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sa = m.at("samandar", 2), pa = m.at("paar", 12), po = m.at("poorab", 22), an = m.at("andaman", 36), oo = m.at("oopar", 52), ka = m.at("kahan", 66);
  const f = lerpF(SEA_FRAME, AND_FRAME, m.lerp([pa - 2, pa + 30], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(an + 2, 6)}>
        <IndiaView f={f} states={{ "Tamil Nadu": { fill: TN, lift: 0.3 } }}>
          <SeaBands t={m.t} />
          <LatLine lat={KANYA_LAT} a={KANYA[0]} b={96} k={1} t={m.t} glow={0.8 * m.pulse(oo + 4, 14)} />
          <Route pts={[KANYA, [83, 8.6], [89.5, 10.4], [92.4, 11.6]]} k={m.lerp([po - 2, an + 4], [0, 1])} t={m.t} />
          <Isles group="andaman" fill={ISLE} k={m.lerp([an - 2, an + 10], [0, 1])} lift={0.4 + 0.3 * m.pulse(an + 6, 10)} trace={m.lerp([an, an + 26], [0, 1])} min={60} />
          <OnMap ll={[92.7, 12.4]}>{(x, y) => <Pill x={x} y={y} text="अंडमान" k={m.pop(an + 2, 12)} size={62} dy={-120} dx={-260} />}</OnMap>
          <OnMap ll={KANYA}>{(x, y) => <Pin x={x} y={y} k={1} t={m.t} r={22} />}</OnMap>
          <OnMap ll={[91.0, 6.9]}>{(x, y) => <Question x={x} y={y} k={m.pop(ka, 10)} r={85} t={m.t} />}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};
export default Andaman;
