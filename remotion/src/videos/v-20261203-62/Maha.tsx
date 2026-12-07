// Build: "सुरंग से निकलकर ठाणे, फिर विरार और बोईसर, सब महाराष्ट्र में। आगे कहाँ?" The train comes up out of the creek on "निकलकर"; each
// station's board pops on its name as the line draws north up the Konkan coast; on "महाराष्ट्र" the camera pulls back and
// Maharashtra glows under the four boards.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AT_STN, Board, COL, Skyline, MH, MapWith, Route, SCALE, lerpF, on } from "./props";

const Maha: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ph = m.at("nikal", 2), w = [0, m.at("thane2", 18), m.at("virar", 28), m.at("boisar", 40)], mh = m.at("maharashtra", 52);
  const k = m.lerp([ph, w[1]!], [1 / 12, AT_STN[1]!]) + m.lerp([w[1]!, w[3]!], [0, AT_STN[3]! - AT_STN[1]!]);
  const f0 = lerpF(on(73.05, 19.15, SCALE.coast * 6, 60), on(73.2, 19.45, SCALE.coast * 5, 120), m.lerp([ph, w[2]! + 10], [0, 1]));
  const f = lerpF(f0, on(73.6, 19.6, SCALE.coast * 2.2, 160), m.lerp([mh - 4, mh + 20], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[]} cur={{ [MH]: { fill: COL[MH]!, lift: 0.3 + 0.3 * m.pulse(mh + 6, 14), trace: m.lerp([mh, mh + 24], [0, 1]), traceColor: "#ffd84a" } }}>
          <Skyline k={1 - m.lerp([mh - 4, mh + 10], [0, 1])} t={m.t} s={0.8} />
          <Route k={k} ts={0.6 - 0.25 * m.lerp([mh, mh + 20], [0, 1])} t={m.t} />
          {w.map((at, i) => <Board key={i} i={i} k={i === 0 ? 1 : m.pop(at, 12)} flash={m.pulse(at + 4, 10) + m.pulse(mh + 6, 12)} />)}
        </MapWith>
      </View>
    </Stage>
  );
};
export default Maha;
