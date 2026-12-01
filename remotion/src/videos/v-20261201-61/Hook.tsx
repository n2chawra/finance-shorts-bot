// Hook: "महाराष्ट्र के पास कानून का दूसरा सदन है, पड़ोसी गुजरात के पास नहीं।" Frame 0: Maharashtra painted orange with its
// "विधान सभा" plate, Gujarat beside it. On "दूसरा" a "विधान परिषद" plate drops beside the first; on "गुजरात" the camera
// pans west, Gujarat traces blue and its one plate pops; on "नहीं" its empty second slot is crossed out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, COL, F, GJ, MH, MapWith, NamePlate, lerpF } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mh = m.at("maha", 2), ds = m.at("dusra", 26), gj = m.at("gujarat", 44), nh = m.at("nahin", 62);
  const pan = m.lerp([gj - 6, gj + 16], [0, 1]);
  const f0 = lerpF(F.hook, { center: [F.hook.center[0] - 1.2, F.hook.center[1]], scale: F.hook.scale * 1.08 }, pan);
  const f = lerpF(f0, { center: [f0.center[0] - 0.4, f0.center[1] + 0.3], scale: f0.scale * 1.12 }, m.lerp([nh - 4, m.end], [0, 1]));
  const gjOn = 1;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.03 * m.pulse(nh + 2, 6)}>
        <MapWith f={f} t={m.t} done={[]} cur={{
          [MH]: { fill: COL[MH]!, lift: 0.25 + 0.35 * m.pulse(mh + 4, 16) + 0.3 * m.pulse(ds + 2, 14), trace: m.lerp([mh, mh + 22], [0, 1]) },
          [GJ]: { fill: COL[GJ]!, k: gjOn, lift: 0.3 * gjOn, trace: m.lerp([gj, gj + 22], [0, 1]), traceColor: "#bfe6ff" },
        }}>
          <AtState state={MH}>{(x, y) => (
            <g>
              <NamePlate x={x + 70} y={y - 60} k={1} text="विधान सभा" t={m.t} bg="#ffe2c9" />
              <NamePlate x={x + 70} y={y + 100} k={1} text="विधान परिषद" t={m.t + 7} bg={m.pulse(ds + 4, 16) > 0.2 ? "#ffe07a" : "#ffc43d"} />
            </g>
          )}</AtState>
          <AtState state={GJ}>{(x, y) => (
            <g>
              <NamePlate x={x - 20} y={y - 30} k={1} text="विधान सभा" t={m.t + 3} bg="#d6eeff" />
              <NamePlate x={x - 20} y={y + 110} k={1} text="विधान परिषद" t={m.t + 5} empty cross={m.lerp([nh, nh + 14], [0, 1])} />
            </g>
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Hook;
