// "अब लोगों को गिनिए। भारत में लोग भरते ही जाते हैं, पूरा मैप चमक उठता है।" India's map goes dark on "अब", a tally counter sign
// swings in on "गिनिए", the first dots rain on the Ganga plain on "भारत", pour into every state on "भरते", the camera pulls
// back on "मैप" and the whole map glows on "चमक".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { F, IndiaDots, IndiaView, NIGHT, STATES, lerpFrame } from "./props";

const CLOSE = { center: [83, 25] as [number, number], scale: F.india.scale * 1.25 };

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ab = m.at("ab", 2), gn = m.at("ginie", 12), bh = m.at("bharat", 24), br = m.at("bharte", 34), mp = m.at("map", 50), ch = m.at("chamak", 58);
  const frame = lerpFrame(lerpFrame(F.india, CLOSE, m.lerp([gn, bh + 8], [0, 1])), F.india, m.lerp([mp, mp + 18], [0, 1]));
  const k = m.lerp([gn, ch + 6], [0.08, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ch + 2, 10)}>
        <IndiaView frame={frame} t={m.t} sheet="#2c4560" dim={0.3}>
          <StateUnion names={STATES} fill="#2f4a63" k={m.lerp([ab, ab + 10], [1, 0.9])} lift={0.3 * m.pulse(ch + 4, 14)} />
          <IndiaDots k={k} t={m.t} n={1500} />
          <g opacity={0.6 * m.pulse(ch + 6, 18)}><StateUnion names={STATES} fill="#ffe9a8" /></g>
        </IndiaView>
      </View>
      <Sign x={540} y={560} w={420} h={130} size={64} text="गिनती" k={m.pop(gn, 10)} hit={br} />
    </Stage>
  );
};

export default Count;
