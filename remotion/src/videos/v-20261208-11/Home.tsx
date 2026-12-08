// "Slide it back home, down the west edge of South America, and see what squeezes it." Chile lifts off the US,
// glides south over the Caribbean as the camera follows, swings upright and drops onto the west coast.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Ring } from "../../flat/life";
import { CHILE, ChileShape, Map, SEA, SIDEWAYS, TRAVEL, US, mix, On } from "./props";

const Home: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sl = m.at("slide", 2), ba = m.at("back", 12), ho = m.at("home", 22), we = m.at("west", 34), ed = m.at("edge", 42);
  const so = m.at("south", 54), am = m.at("america", 62), sq = m.at("squeezes", 84);
  const k = m.lerp([sl, we], [1, 0], (x) => x * x * (3 - 2 * x));
  const rot = m.lerp([ho, we], [SIDEWAYS, 0]);
  const a = m.lerp([sl, ho], [0, 1]), b = m.lerp([ho, we + 10], [0, 1]);
  const f = b > 0 ? mix(TRAVEL, CHILE, b) : mix(US, TRAVEL, a);
  const squeeze = 1 - 0.12 * m.pulse(sq, 14);
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(we, 10)}>
        <Map f={f} colors={{ Chile: { fill: "#e8d4a2", k: 1, trace: m.lerp([ed, ed + 20], [0, 1]), traceColor: "#ffffff" } }}>
          <g transform={`translate(${540 * (1 - squeeze)} 0) scale(${squeeze} 1)`}><ChileShape k={k} rot={rot} lift={m.lerp([sl, sl + 8], [0, 1]) * (1 - m.pop(we, 8))} /></g>
          <MapLabel at={[-58, -14]} text="SOUTH AMERICA" size={50} k={m.pop(so)} hit={am} />
          <On at={[-71, -37]} draw={(x, y) => <Ring x={x} y={y} r={120} ry={520} k={m.pop(we)} hit={ed} color="#ffd166" width={8} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Home;
