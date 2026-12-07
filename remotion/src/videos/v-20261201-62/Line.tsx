// Line: "पर घड़ी चलती है एक ही लाइन से, उत्तर प्रदेश में मिर्ज़ापुर के पास।" A big clock swings in at the top on "घड़ी"; on
// "लाइन" a bright line drops down India; on "उत्तर" Uttar Pradesh traces and the camera pushes in; on "मिर्ज़ापुर" a pin drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { At, Clock, F, GOLD, MIRZAPUR, MapWith, Meridian, Pin, lerpF } from "./props";

const Line: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gh = m.at("ghadi", 2), ln = m.at("line", 20), ut = m.at("uttar", 36), mz = m.at("mirzapur", 54);
  const west = { center: [F.wide.center[0] - 3, F.wide.center[1]] as [number, number], scale: F.wide.scale * 1.15 };
  const f = lerpF(lerpF(west, F.wide, m.lerp([0, gh + 14], [0, 1])), F.up, m.lerp([ut - 2, ut + 20], [0, 1]));
  const all = { fill: "#ffe2a8", k: 1 - m.lerp([ut - 4, ut + 10], [0, 1]) };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.03 * m.pulse(mz + 2, 6)}>
        <MapWith f={f} t={m.t} states={{ Gujarat: { fill: GOLD, lift: 0.2 }, "Madhya Pradesh": all, "Uttar Pradesh": { fill: "#f5c542", k: m.lerp([ut, ut + 10], [0, 1]), lift: 0.3, trace: m.lerp([ut, ut + 22], [0, 1]) } }}>
          <Meridian k={m.lerp([ln, ln + 20], [0, 1])} glow={m.pulse(mz, 14)} />
          <At ll={MIRZAPUR}>{(x, y) => <Pin x={x} y={y} k={m.pop(mz, 10)} text="मिर्ज़ापुर" />}</At>
        </MapWith>
      </View>
      <g transform={`rotate(${Math.sin(m.t / 9) * 3 * (1 - m.lerp([gh, gh + 30], [0, 1]))} 540 150)`}>
        <Clock x={540} y={330} r={110} k={m.pop(gh, 12)} h={6} mi={0} ring="#ff5fa8" />
      </g>
    </Stage>
  );
};
export default Line;
