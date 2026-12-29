// Float: "So what turns the pump on? A float, riding up on the water."
// Close in the open pit, water pouring in from the drain tile: on "pump" the sleeping pump on the pit's floor catches the
// light; on "float" the white float on its arm bobs and the camera rises to it; on "riding" the water climbs fast and the
// float rides up with it, rings spreading round it, its arm swinging up toward the switch on the pump's head.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight } from "../../flat/home/sump";
import { cam } from "./props";

const Float: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pump = m.at("pump", 10), fl = m.at("float", 40), ride = m.at("riding", 56);
  const level = 0.6 + 0.05 * m.lerp([fl - 6, ride], [0, 1]) + 0.3 * m.lerp([ride, m.end + 4], [0, 1]);
  const bob = m.lerp([fl, fl + 6], [0, 1]) * 0.02 * Math.sin(f / 4);
  const c = cam(m, [{ f: 0, z: 1.24, cx: 540, cy: 1180 }, { f: fl - 4, z: 1.28, cx: 480, cy: 1060 }], 40);
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <g transform="translate(540 1080) scale(1.6) translate(-540 -1220)"><SumpCorner t={f} rain={1} peel={1} pit={{ t: f, level, inflow: 1 + 0.4 * m.lerp([ride, ride + 8], [0, 1]), float: level + bob }} hit={fl} /></g>
        <SumpLight night={0.5} lamp={1} open={0} />
        <Glow x={540} y={1272} r={170} color="#fff3c4" o={0.45 * m.pulse(pump + 6, 12)} />
        {/* the float catches the light on "float" and keeps a soft sheen while it rides */}
        <Glow x={415} y={1080 + (Math.min(1390 - 330 * (level + bob) - 6, 1290) - 1220) * 1.6} r={110} color="#ffffff" o={0.5 * m.pulse(fl + 4, 10) + 0.18 * m.lerp([fl, fl + 10], [0, 1])} />
      </View>
    </Stage>
  );
};
export default Float;
