// Promise: "कन्याकुमारी है {fact3} डिग्री नॉर्थ पर, पूरा मेनलैंड इसके ऊपर।" From the tip close-up the
// cross fades and a latitude signpost rises on Kanyakumari ("कन्याकुमारी"), its board pulses on "डिग्री", a dashed
// latitude line runs east across the sea on "पर", the camera pulls back over the sea on "नक्शा", an arrow slides below
// the line on "नीचे" and bounces south-east on "जाता".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Arrow, Cross, IndiaView, KANYA, KANYA_LAT, LatLine, LatSign, OnMap, Pin, TN, frame, lerpF, SeaBands } from "./props";
import { TIP_FRAME } from "./Hook";

type Params = { fig?: { lat?: string } };
export const SEA_FRAME = frame(83.5, 9.5, 3400, 200);

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const lat = (p.beat.params as Params).fig?.lat ?? "";
  const ka = m.at("kanya", 2), hai = m.at("hai", 8), dg = m.at("degree", 30), pa = m.at("north", 38), nk = m.at("poora", 50), ne = m.at("mainland", 58), ja = m.at("oopar", 68);
  const f = lerpF(TIP_FRAME, SEA_FRAME, m.lerp([nk - 4, nk + 24], [0, 1]));
  const signK = m.pop(ka + 2, 14) * m.lerp([nk + 4, nk + 14], [1, 0.0001]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(dg + 2, 6)}>
        <IndiaView f={f} states={{ "Tamil Nadu": { fill: TN, lift: 0.3 + 0.4 * m.pulse(ne + 4, 14) } }}>
          <SeaBands t={m.t} />
          <LatLine lat={KANYA_LAT} a={KANYA[0]} b={96} k={m.lerp([pa - 2, pa + 30], [0, 1])} t={m.t} glow={0.3 * m.pulse(ne, 10)} />
          <OnMap ll={KANYA}>{(x, y) => (
            <g>
              <Cross x={x} y={y - 40} k={m.lerp([ka, ka + 8], [1, 0])} r={120} />
              <Pin x={x} y={y} k={1} t={m.t} r={m.t < nk ? 30 : 22} />
              {m.t < nk + 14 ? <LatSign x={x} y={y - 20} k={signK} lat={lat} big glow={m.pulse(hai + 2, 10) + m.pulse(dg + 4, 10)} t={m.t} pole={320} bx={x + 160} /> : null}
              {m.t >= nk ? <LatSign x={x} y={y - 20} k={m.pop(nk + 10, 12)} lat={lat} t={m.t} pole={220} bx={x + 60} /> : null}
            </g>
          )}</OnMap>
          <OnMap ll={[80.6, 8.3]}>{(x, y) => (
            <Arrow x={x} y={y - 20 * m.pulse(ja + 4, 12)} k={m.lerp([ja - 2, ja + 10], [0, 1])} angle={-90} len={200} />
          )}</OnMap>
        </IndiaView>
      </View>
      <SourceLine p={p} y={190} />
    </Stage>
  );
};
export default Promise;
