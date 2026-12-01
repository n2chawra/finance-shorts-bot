// Hook: "कन्याकुमारी भारत का सबसे दक्षिणी कोना नहीं है।" Tamil Nadu painted with Kanyakumari's pin pulsing at the tip of
// the mainland at frame 0; the tag pops on "कन्याकुमारी", Tamil Nadu lifts on "भारत", an arrow points down at the tip on
// "दक्षिणी", the camera closes on the tip on "कोना" and a red cross stamps over the pin on "नहीं".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Arrow, Cross, IndiaView, KANYA, OnMap, Pill, Pin, TN, frame, lerpF, SeaBands } from "./props";

export const HOOK_FRAME = frame(78.2, 10.4, 12500, 200);
export const TIP_FRAME = frame(77.6, 8.5, 19000, 60);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ka = m.at("kanya", 2), bh = m.at("bharat", 14), da = m.at("dakshini", 26), ko = m.at("kona", 38), na = m.at("nahin", 50);
  const f = lerpF(HOOK_FRAME, TIP_FRAME, m.lerp([ko - 4, ko + 22], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(na + 2, 6)}>
        <IndiaView f={f} states={{ "Tamil Nadu": { fill: TN, lift: 0.2 + 0.5 * m.lerp([bh, bh + 12], [0, 1]) - 0.2 * m.lerp([ko, ko + 12], [0, 1]) } }}>
          <SeaBands t={m.t} />
          <OnMap ll={KANYA}>{(x, y) => (
            <g>
              <Arrow x={x} y={y + 60} k={m.lerp([da, da + 12], [0, 1]) * m.lerp([na - 2, na + 4], [1, 0])} angle={90} len={140} />
              <Pin x={x} y={y} k={Math.max(0.8, m.pop(ka - 2, 12))} t={m.t} r={30} />
              <Pill x={x} y={y} text="कन्याकुमारी" k={Math.max(0.85, m.pop(ka, 12))} size={60} dy={-230} />
              <Cross x={x} y={y - 40} k={m.pop(na, 8)} r={120} />
            </g>
          )}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};
export default Hook;
