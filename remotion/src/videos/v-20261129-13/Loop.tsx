// "Alps or no Alps: which Europe would you pick, the mountains or the plain? Because if you could" -> the hook. A sign
// with the mountains and a sign with flat fields pop up; the camera settles on Italy; the signs bob in turn; the
// fields sign glows; the peaks rise back across Italy's top as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { HookMap, ITALY } from "./Hook";
import { EU, Signpost, mix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const al = m.at("alps", 2), eu = m.at("europe", 30), pi = m.at("pick", 44), pl = m.at("plain", 70), te = m.at("tell", 80), co = m.at("could", 90);
  const signs = 1 - m.lerp([co - 4, co + 6], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <HookMap f={mix(EU, ITALY, m.lerp([eu, co + 10], [0, 1]))} flat={1 - m.lerp([co - 4, m.end - 2], [0, 1])} italy={0.4} strike={0} arrow={0} />
      </View>
      {signs > 0.01 ? (
        <g opacity={signs}>
          <Signpost x={300} y={640 - 20 * m.pulse(pi + 2, 8) - 20 * m.pulse(te + 2, 8)} w={400} text="MOUNTAINS" size={50} k={m.pop(al, 11)} />
          <Signpost x={770} y={640 - 20 * m.pulse(pi + 12, 8) - 20 * m.pulse(pl + 2, 8) - 20 * m.pulse(te + 2, 8)} w={300} text="PLAIN" size={50} k={m.pop(al + 6, 11)} bg={m.t >= pl ? "#fff2b0" : "#f4e6c4"} />
        </g>
      ) : null}
    </Stage>
  );
};
export default Loop;
