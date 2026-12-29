// Switch: "At the top, it flips a switch, and the pump wakes with a hum,"
// The float reaches the top; on "flips" its arm snaps the switch on the pump's head and its light flares green; on "pump"
// the pump shudders on, rings of the hum running out through the water, the water churning and pulled down fast; on
// "wakes" the camera eases back so the white pipe is in frame, water rushing up it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight } from "../../flat/home/sump";
import { cam } from "./props";

const Switch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const top = m.at("top", 6), flips = m.at("flips", 24), pump = m.at("pump", 44), wakes = m.at("wakes", 56), hum = m.at("hum", 76);
  const run = m.lerp([pump, pump + 8], [0, 1]);
  const level = 0.92 - 0.6 * m.lerp([wakes, m.end + 20], [0, 1]);
  const shake = run * 2 * Math.sin(f * 1.9) * (1 + m.lerp([hum, hum + 6], [0, 1]));
  const c = cam(m, [{ f: 0, z: 1.3, cx: 520, cy: 1180 }, { f: wakes, z: 1.08, cx: 560, cy: 1020 }], 36);
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx + shake} cy={c.cy}>
        <g transform="translate(540 1080) scale(1.6) translate(-540 -1220)"><SumpCorner t={f} rain={1} peel={1} flow={run} pit={{ t: f, level, inflow: 0.6, pump: run, float: Math.min(0.95, level + 0.06 * m.lerp([top, flips], [0, 1])), click: m.lerp([flips, flips + 2], [0, 1]) }} hit={flips} /></g>
        <SumpLight night={0.5} lamp={1} open={0} />
        <Glow x={622} y={1234} r={110} color="#9cff7a" o={0.8 * m.pulse(flips + 3, 10)} />
      </View>
    </Stage>
  );
};
export default Switch;
