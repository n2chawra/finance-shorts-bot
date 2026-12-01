// Hook: "Only two countries on Earth are locked in twice from the sea, and Liechtenstein is one of them."
// Liechtenstein in its flag from frame 0, its border tracing; a padlocked ring closes round its neighbours, a second
// round the countries beyond; the camera pulls back and the far coasts glow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AlpsMap } from "./Alps";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const li = m.at("liechtenstein", 0), on = m.at("only", 14), lo = m.at("locked", 26), tw = m.at("twice", 40), se = m.at("sea", 54);
  const ea = on;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <AlpsMap t={m.t} pull1={m.lerp([ea - 4, lo + 6], [0, 1])} pull2={m.lerp([tw - 2, se + 10], [0, 1])} trace={m.lerp([li, li + 26], [0, 1])}
          ring1={m.lerp([ea, lo], [0, 1])} shut1={m.lerp([lo, lo + 6], [0, 1])} ring2={m.lerp([tw, tw + 16], [0, 1])} shut2={m.lerp([tw + 14, tw + 20], [0, 1])}
          coasts={m.lerp([se, se + 18], [0, 1])} label={m.pulse(li + 6, 10)} glow={m.pulse(li + 6, 12)} />
      </View>
    </Stage>
  );
};
export default Hook;
