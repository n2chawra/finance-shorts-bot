// Nicobar: "फिर नीचे निकोबार, और उसका आखिरी टापू, ग्रेट निकोबार।" The route runs south down the chain on "फिर", the
// camera pans south with it on "नीचे", the Nicobar Islands paint in one by one on "निकोबार,", the last one glows on
// "आखिरी", Great Nicobar lifts on "टापू," and the camera closes on it as a bright line traces its coast on "ग्रेट".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { GN, ISLE, IndiaView, Isles, NICOBAR_ONE_BY_ONE, OnMap, Pill, Route, frame, lerpF, SeaBands } from "./props";
import { AND_FRAME } from "./Andaman";

export const NIC_FRAME = frame(93.3, 8.4, 12000, 160);
export const GN_FRAME = frame(93.85, 7.0, 26000, 60);

const Nicobar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ph = m.at("phir", 2), ne = m.at("neeche", 12), ni = m.at("nicobar", 22), aa = m.at("aakhri", 40), ta = m.at("taapu", 52), gr = m.at("great", 62);
  const f0 = lerpF(AND_FRAME, NIC_FRAME, m.lerp([ne - 4, ne + 24], [0, 1]));
  const f = lerpF(f0, GN_FRAME, m.lerp([gr - 4, gr + 22], [0, 1]));
  const n = NICOBAR_ONE_BY_ONE.length;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(gr + 2, 6)}>
        <IndiaView f={f}>
          <SeaBands t={m.t} />
          <Isles group="andaman" fill={ISLE} k={1} lift={0.3} />
          <Route pts={[[92.4, 11.6], [92.9, 9.4], [93.3, 8.0], [93.7, 7.1]]} k={m.lerp([ph - 2, gr], [0, 1])} t={m.t} />
          {NICOBAR_ONE_BY_ONE.map((ft, i) => {
            const last = i === n - 1;
            const k0 = ni - 2 + (i * 16) / n;
            return <Isles key={i} feat={ft} fill={last ? GN : ISLE} k={m.lerp([k0, k0 + 8], [0, 1])} min={last ? 0 : 14}
              lift={last ? 0.2 + 0.6 * m.lerp([ta, ta + 10], [0, 1]) + 0.3 * m.pulse(aa + 4, 12) : 0.3} trace={last ? m.lerp([gr, gr + 26], [0, 1]) : 0} />;
          })}
          <OnMap ll={[92.9, 9.0]}>{(x, y) => <Pill x={x} y={y} text="निकोबार" k={m.pop(ni + 2, 12) * m.lerp([gr - 4, gr + 4], [1, 0])} size={56} dy={-160} dx={-150} />}</OnMap>
          <OnMap ll={[93.85, 7.25]}>{(x, y) => <Pill x={x} y={y} text="ग्रेट निकोबार" k={m.pop(gr + 6, 12)} size={60} dy={-260} dx={-80} />}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};
export default Nicobar;
