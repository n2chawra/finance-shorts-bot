// Hook: "मेघालय का मतलब है, बादलों का घर।" Frame 0: India's official map close on the north-east, Meghalaya already painted
// green, the blackboard hanging above. Meghalaya lifts and traces on its name, chalk starts on "मतलब", rain clouds roll in on
// "बादलों", and the board finishes बादलों का घर with a punch on "घर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { At, Blackboard, Cloud, COLOUR, F, MapView, StateTag, lerpFrame } from "./props";

type Params = { labels?: Record<string, string> };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const label = (p.beat.params as Params).labels?.Meghalaya ?? "";
  const mg = m.at("meghalaya", 2), mt = m.at("matlab", 14), bd = m.at("badalon", 24), gh = m.at("ghar", 34);
  const frame = lerpFrame(lerpFrame(F.india, F.meghalaya, 0.85), F.meghalaya, m.lerp([bd - 4, bd + 16], [0, 1]));
  const roll = m.lerp([bd - 6, bd + 14], [0, 1]);
  return (
    <Stage p={p} bg="#1c2a1f" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={{ Meghalaya: { fill: COLOUR.Meghalaya!, lift: 0.3 + 0.5 * m.pulse(mg + 4, 12), trace: m.lerp([mg, mg + 20], [0.3, 1]) } }}>
          <StateTag state="Meghalaya" k={1 + 0.2 * m.pulse(mg + 3, 8)} size={52} dy={110} />
          <At at={[91.3, 25.6]}>{(x, y) => (
            <g>
              <Cloud x={x - 260 + 140 * roll} y={y - 120} s={0.9} t={m.t} rain={roll} o={0.4 + 0.6 * roll} />
              <Cloud x={x + 220 - 120 * roll} y={y - 60} s={0.7} t={m.t + 30} rain={roll} o={0.3 + 0.7 * roll} />
            </g>
          )}</At>
        </MapView>
      </View>
      <Blackboard x={540} y={330} k={1} text={label} write={1} hit={gh} />
    </Stage>
  );
};
export default Hook;
