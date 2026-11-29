// Turn: "इसके दक्षिणी सिरे पर है इंदिरा पॉइंट। पर ये कितना नीचे है?" Close on Great Nicobar: the camera drifts to its
// southern end on "इसके", the tip glows on "सिरे", a pin drops on Indira Point on "इंदिरा", a lighthouse rises with its
// beam sweeping and the name tag pops on "पॉइंट।", the camera eases back on "कितना" and a question mark bobs on "नीचे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { GN, INDIRA, IndiaView, Isles, Lighthouse, NICOBAR_ONE_BY_ONE, OnMap, Pill, Pin, Question, frame, lerpF, SeaBands } from "./props";
import { GN_FRAME } from "./Nicobar";

const TIP = frame(93.84, 6.9, 30000, 120);
const BACK = frame(93.7, 7.2, 16000, 120);

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const is = m.at("iske", 2), si = m.at("sire", 12), in_ = m.at("indira", 24), po = m.at("point", 34), ki = m.at("kitna", 50), ne = m.at("neeche", 60);
  const f0 = lerpF(GN_FRAME, TIP, m.lerp([is - 2, is + 22], [0, 1]));
  const f = lerpF(f0, BACK, m.lerp([ki - 4, ki + 22], [0, 1]));
  const n = NICOBAR_ONE_BY_ONE.length;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(in_ + 2, 6)}>
        <IndiaView f={f}>
          <SeaBands t={m.t} />
          {NICOBAR_ONE_BY_ONE.map((ft, i) => <Isles key={i} feat={ft} fill={i === n - 1 ? GN : "#2fb37a"} k={1} lift={i === n - 1 ? 0.8 : 0.3} trace={i === n - 1 ? 1 : 0} />)}
          <OnMap ll={INDIRA}>{(x, y) => (
            <g>
              <circle cx={x} cy={y} r={70 + 10 * Math.sin(m.t / 6)} fill="#ffd84a" opacity={0.5 * m.lerp([si, si + 10], [0, 1])} data-probe="skip" />
              <Lighthouse x={x - 150} y={y - 20} k={m.lerp([po - 2, po + 12], [0, 1])} t={m.t} s={0.9} />
              <Pin x={x} y={y} k={m.pop(in_ - 2, 12)} t={m.t} r={32} />
              <Pill x={x} y={y} text="इंदिरा पॉइंट" k={m.pop(po, 12)} size={62} dy={-330} dx={-60} />
              <Question x={x + 30} y={y + 230} k={m.pop(ne, 10)} r={80} t={m.t} />
            </g>
          )}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};
export default Turn;
