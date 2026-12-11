// Loop: "Now set Russia back on Moscow's pin."
// The floor clears on "Now" (Spain slides away), Russia's fallen plate rises back on "Russia", swings back over its pin
// on "back" and settles level under Moscow on "Moscow's": the hook's first frame again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Backdrop, Bench, Scene, trackOf } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const track = trackOf(p);
  if (!track) return null;
  const no = m.at("now", 0), ru = m.at("russia", 12), ba = m.at("back", 24);
  const out = m.lerp([no, no + 14], [0, 1]);
  return (
    <Scene p={p} zoom={1.0 + 0.05 * m.lerp([ru, m.end], [0, 1])}>
      <g transform={`translate(${-1200 * out} 0)`} opacity={1 - out}>
        <Bench m={m} track={track} c={{ name: "Spain", drop: -10, tipAt: 1e9, az: 15 }} />
      </g>
      <g opacity={m.lerp([ru - 2, ru + 8], [0, 1])}>
        <Backdrop name="Russia" scale={700} o={0.55} colors={{ "Russia": { fill: "#0039a6", k: 1, flag: "Russia" } }} />
        <Bench m={m} track={track} c={{ name: "Russia", drop: ru, tipAt: 1e9, reverse: ba - 20, sign: "MOSCOW", signAt: m.at("moscow", 40) }} hit={m.at("moscow", 40)} />
      </g>
    </Scene>
  );
};
export default Loop;
