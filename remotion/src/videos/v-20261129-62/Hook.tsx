// Hook: "केरल का नाम अब केरल नहीं है?" Kerala painted green at the south-west tip with its name tag at frame 0; Kerala
// lifts on "केरल", the tag swings on "नाम", the camera pushes in on "अब" and a red line strikes the name on "नहीं".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, FRAMES, MapWith, NamePill, R, lerpF } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ke = m.at("kerala", 2), na = m.at("naam", 10), ab = m.at("ab", 18), nh = m.at("nahin", 28);
  const f = lerpF(FRAMES.hook, FRAMES.kerala, m.lerp([ab - 2, ab + 20], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(nh + 2, 6)}>
        <MapWith f={f} t={m.t} done={[]} kerala={{ fill: R.kerala.fill, lift: 0.3 + 0.4 * m.pulse(ke + 4, 12), trace: m.lerp([ke, ke + 24], [0, 1]) }}>
          <AtState state="Kerala">{(x, y) => (
            <g transform={`rotate(${4 * Math.sin(m.lerp([na, na + 20], [0, Math.PI * 2]))} ${x} ${y - 160})`}>
              <NamePill x={x + 60} y={y - 180} text={R.kerala.old} k={Math.max(0.85, m.pop(ke, 12))} size={78} strike={m.lerp([nh, nh + 10], [0, 1])} />
            </g>
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Hook;
