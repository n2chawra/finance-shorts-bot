// "भारत पूरा अंदर आ जाता है, और आसपास ढेर सारी ज़मीन बची रहती है। तो लोग कहाँ हैं?" Australia fills the frame with India's
// saffron shape glowing inside it; India sinks in and its border traces on "अंदर", the bare red land all round pulses on
// "आसपास", tumbleweeds roll on "ज़मीन", a person icon pops on "लोग" and a question mark on "कहाँ".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { AusLift, F, GOLD, IndiaView, NIGHT, Person, Question, SAFFRON, STATES, Tumbleweed, lerpFrame } from "./props";

const Fit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bh = m.at("bharat", 2), an = m.at("andar", 12), ap = m.at("aaspaas", 30), zm = m.at("zameen", 42), lg = m.at("log", 60), kh = m.at("kahan", 70);
  const frame = lerpFrame(lerpFrame(F.india, F.over, m.lerp([0, ap + 12], [0.6, 1])), F.india, m.lerp([lg, lg + 16], [0, 0.55]));
  return (
    <Stage p={p} bg={NIGHT} vignette={0.4}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(an + 2, 8)}>
        <IndiaView frame={frame} t={m.t}>
          <g transform={`translate(0 ${4 * m.pulse(ap + 4, 14)})`}><AusLift k={1} fill={ap <= m.t ? "#e0583f" : "#d9452f"} /></g>
          <StateUnion names={STATES} fill={SAFFRON} k={m.lerp([bh, bh + 8], [0.5, 1])} lift={0.6 - 0.5 * m.lerp([an, an + 12], [0, 1])} trace={m.lerp([an, an + 20], [0, 1])} traceColor={GOLD} />
        </IndiaView>
      </View>
      <Tumbleweed x={m.lerp([zm - 4, m.end], [60, 700])} y={1180} r={46} t={m.t} o={m.lerp([zm - 4, zm + 4], [0, 1])} />
      <Tumbleweed x={m.lerp([zm + 4, m.end], [980, 420])} y={640} r={36} t={m.t + 20} o={m.lerp([zm + 2, zm + 10], [0, 1])} />
      <Alive x={430} y={330} hit={kh}><Person x={430} y={330} s={1.4} k={m.pop(lg, 10)} /></Alive>
      <Question x={640} y={300} k={m.pop(kh, 10)} r={70} />
    </Stage>
  );
};

export default Fit;
