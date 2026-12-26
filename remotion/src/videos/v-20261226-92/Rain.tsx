// Rain: "But after a wet spring, the groundwater under the yard climbs,"
// The full pool in its yard: "wet" a storm cloud rolls over and rain pours; "spring" the lawn darkens and a SPRING tag
// drops on the fence; "groundwater" a blue water table appears deep in the soil; "yard" the camera drops under the
// lawn; "climbs" the water table rises up the soil round the shell.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { Rain as RainFx, StormCloud } from "../../flat/nature";
import { PY, Seep, Yard, cam } from "./props";

const Rain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wet = m.at("wet", 6), spring = m.at("spring", 14), gw = m.at("groundwater", 26), yard = m.at("yard", 40), climbs = m.at("climbs", 52);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 760 }, { f: gw, z: 1.04, cx: 540, cy: 900 }], 44);
  const table = PY + 1020 - 620 * m.lerp([gw, gw + 20], [0, 0.2]) - 540 * m.lerp([climbs, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#8fb3c9">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} sky="#8fb3c9" table={f >= gw ? table : undefined} wet={m.lerp([spring, spring + 14], [0, 0.7])} pool={{ water: 1 }}>
          <Seep t={f} k={m.lerp([spring, spring + 10], [0, 1])} table={f >= gw ? table : PY + 1200} />
        </Yard>
        <StormCloud x={540} y={180} w={900} t={f} k={m.pop(wet - 6)} rain={m.lerp([wet, wet + 10], [0, 1])} />
        <RainFx x={-200} y={200} w={1500} h={PY - 200} t={f} k={m.lerp([wet, wet + 10], [0, 1])} />
        <Tag x={600} y={520} w={260} h={88} text="SPRING" rot={-5} k={m.pop(spring)} hit={climbs} bg="#ffffff" />
      </View>
    </Stage>
  );
};
export default Rain;
