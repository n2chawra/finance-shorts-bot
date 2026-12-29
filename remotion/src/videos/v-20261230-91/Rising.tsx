// Rising: "every time it rains. Tonight it's already half full, and what keeps this whole floor dry is still asleep down there."
// The open pit, water pouring in from the drain tile and climbing past its middle, the float lifting with it; on "whole"
// the camera eases back to the whole dark basement, rain on the window; on "asleep" it sinks to the pump on the pit's
// floor, its switch light dark, the water still climbing round it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight } from "../../flat/home/sump";
import { cam } from "./props";

const Rising: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const every = m.at("every", 2), rains = m.at("rains", 16), half = m.at("half", 40), whole = m.at("keeps", 66), asleep = m.at("asleep", 100);
  const ton = m.at("tonight", 30);
  const level = 0.4 + 0.1 * m.lerp([0, half], [0, 1]) + 0.1 * m.lerp([half, m.end], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.24, cx: 540, cy: 1020 }, { f: whole, z: 1.0, cx: 540, cy: 900 }, { f: asleep - 4, z: 1.34, cx: 540, cy: 1230 }], 36);
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SumpCorner t={f + 120} rain={1} peel={1} pit={{ t: f, level, inflow: 0.8 + 0.2 * m.lerp([every, every + 8], [0, 1]), float: level, hit: ton }} hit={rains + 120} />
        {/* the sleeping pump: its switch light dark, a faint glint on its handle as the camera finds it */}
        <Glow x={540} y={1300} r={150} color="#fff3c4" o={0.35 * m.pulse(asleep + 10, 14)} />
        <SumpLight night={0.82} lamp={1} open={1} />
      </View>
    </Stage>
  );
};
export default Rising;
