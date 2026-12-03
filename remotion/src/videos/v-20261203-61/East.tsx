// Build: "पूरब में मणिपुर का मणिपुरी, और असम का सत्रिया।" The camera swings east on "पूरब"; Manipur paints in on "मणिपुर" and its
// stage rises on "मणिपुरी" (a stiff round skirt); Assam paints in on "असम" and the Sattriya stage rises with a NEW star.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AS, AtState, COL, DanceStage, F, MN, MapWith, OD, TN, UP, lerpF, zoomF } from "./props";

const East: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pb = m.at("purab", 2), mn = m.at("manipur", 14), mi = m.at("manipuri", 26), as = m.at("assam", 40), sa = m.at("sattriya", 50);
  const f0 = lerpF(zoomF(F.north, 1.05, 1.5, -1.2), zoomF(F.east, 1.2, 0, 0), m.lerp([pb, mn + 10], [0, 1]));
  const f = lerpF(f0, zoomF(F.east, 1.0, 0, 0), m.lerp([as - 4, as + 18], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[TN, UP, OD]} cur={{
          [MN]: { fill: COL[MN]!, paint: m.lerp([mn, mn + 14], [0, 1]), lift: 0.4, trace: m.lerp([mn, mn + 20], [0, 1]) },
          [AS]: { fill: COL[AS]!, paint: m.lerp([as, as + 14], [0, 1]), lift: 0.35 * m.lerp([as, as + 10], [0, 1]), trace: m.lerp([as, as + 22], [0, 1]) },
        }}>
          <AtState state={MN}>{(x, y) => (
            <DanceStage x={x + 10} y={y + 100} k={m.pop(mi - 4, 12)} s={0.62} name="मणिपुरी" kind="manipuri" t={m.t} pose={0.5 + 0.3 * Math.sin(m.t / 10)} lights={0.8} flash={m.pulse(mi + 4, 10)} signDy={-40} />
          )}</AtState>
          <AtState state={AS}>{(x, y) => (
            <DanceStage x={x - 150} y={y + 60} k={m.pop(sa - 4, 12)} s={0.62} name="सत्रिया" kind="sattriya" t={m.t} pose={m.lerp([sa, sa + 12], [0.2, 1])} lights={0.8} flash={m.pulse(sa + 4, 10)} star={m.pop(sa + 8, 10)} signDy={-20} />
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default East;
