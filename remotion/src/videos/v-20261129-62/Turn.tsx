// Turn: "पर सबसे नया नाम किसका है?" The camera pulls back over all of India on "पर", the five renamed states pulse one after
// another on "सबसे", a question mark drops over the map on "नया" and the south-west tip starts to glow on "किसका".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { AtState, FRAMES, MapWith, ORDER, Question, R, lerpF } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pa = m.at("par", 2), sa = m.at("sabse", 10), na = m.at("naya", 20), ki = m.at("kiska", 30);
  const f = lerpF(FRAMES.od, FRAMES.all, m.lerp([pa - 2, pa + 22], [0, 1]));
  const cur: Record<string, StateFx> = {};
  ORDER.forEach((k, i) => { cur[R[k].state] = { fill: R[k].fill, lift: 0.2 + 0.6 * m.pulse(sa + i * 4, 10) }; });
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapWith f={f} t={m.t} done={ORDER} cur={cur} kerala={{ fill: R.kerala.fill, lift: 0.3 + 0.5 * m.lerp([ki, ki + 10], [0, 1]), trace: m.lerp([ki, ki + 24], [0, 1]) }}>
          <AtState state="Madhya Pradesh">{(x, y) => <Question x={x} y={y - 120} k={m.pop(na, 10)} r={100} t={m.t} />}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Turn;
