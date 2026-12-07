// Build: "उत्तर प्रदेश से आता है कथक, और ओडिशा से ओडिसी।" From all of India the camera comes to Uttar Pradesh, which paints in
// on "उत्तर"; its Kathak stage rises on "कथक" with the dancer spinning; the camera pans to Odisha, which paints in on
// "ओडिशा", and its Odissi stage rises on "ओडिसी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, COL, DanceStage, F, MapWith, OD, TN, UP, lerpF, zoomF } from "./props";

const North: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("uttar", 2), kt = m.at("kathak", 22), od = m.at("odisha", 34), os = m.at("odissi", 48);
  const f0 = lerpF(F.allBig, zoomF(F.north, 1.05, -1.5, 0.8), m.lerp([up - 2, up + 20], [0, 1]));
  const f = lerpF(f0, zoomF(F.north, 1.05, 1.5, -1.2), m.lerp([od - 4, od + 18], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[TN]} cur={{
          [UP]: { fill: COL[UP]!, paint: m.lerp([up, up + 16], [0, 1]), lift: 0.35, trace: m.lerp([up, up + 22], [0, 1]) },
          [OD]: { fill: COL[OD]!, paint: m.lerp([od, od + 16], [0, 1]), lift: 0.35 * m.lerp([od, od + 10], [0, 1]), trace: m.lerp([od, od + 22], [0, 1]) },
        }}>
          <AtState state={UP}>{(x, y) => (
            <DanceStage x={x + 20} y={y + 90} k={m.pop(kt - 4, 12)} s={0.7} name="कथक" kind="kathak" t={m.t} spin={0.6 + 0.4 * Math.abs(Math.sin(m.t / 6))} pose={0.6} lights={0.8} flash={m.pulse(kt + 4, 10)} />
          )}</AtState>
          <AtState state={OD}>{(x, y) => (
            <DanceStage x={x} y={y + 80} k={m.pop(os - 4, 12)} s={0.7} name="ओडिसी" kind="odissi" t={m.t} pose={m.lerp([os, os + 14], [0.2, 1])} lights={0.8} flash={m.pulse(os + 4, 10)} />
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default North;
