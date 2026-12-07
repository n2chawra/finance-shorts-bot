// Build: "फिर गुजरात: वापी, बिलिमोरा, सूरत, भरूच, वडोदरा, आणंद, अहमदाबाद, साबरमती।" Gujarat paints blue on "गुजरात"; the line draws
// north and each station's board pops on its name while the camera follows up the coast; on "साबरमती" the train pulls in
// and the camera pulls back over all of Gujarat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AT_STN, Board, COL, DNH, GJ, MH, MapWith, Route, SCALE, lerpF, on } from "./props";

const WORDS = ["vapi", "bilimora", "surat", "bharuch", "vadodara", "anand", "ahmedabad", "sabarmati"];

const Gujarat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gj = m.at("guj", 2);
  const at = WORDS.map((w, i) => m.at(w, 14 + i * 12));
  let k = AT_STN[4]! - 0.02;
  at.forEach((a, i) => { k = Math.max(k, m.lerp([a - 8, a], [AT_STN[3 + i]!, AT_STN[4 + i]!])); });
  const lat = m.lerp([at[0]!, at[7]!], [20.5, 22.4]);
  const f0 = lerpF(on(73.1, 20.2, SCALE.coast * 6, 140), on(73.3, lat, SCALE.coast * 3.2, 120), m.lerp([gj, at[0]!], [0, 1]));
  const f = lerpF(f0, on(72.6, 22.2, SCALE.coast * 1.7, 200), m.lerp([at[7]! - 4, at[7]! + 20], [0, 1]));
  const visible = (i: number) => (i < 2 ? 1 - m.lerp([at[3]!, at[4]!], [0, 1]) : 1) * (m.t > at[7]! + 8 ? 0 : 1);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[MH, DNH]} cur={{ [GJ]: { fill: COL[GJ]!, paint: m.lerp([gj, gj + 16], [0, 1]), lift: 0.35, trace: m.lerp([gj, gj + 24], [0, 1]) } }}>
          <Route k={k} ts={0.5} t={m.t} lights={0.8} />
          {at.map((a, i) => <Board key={i} i={4 + i} k={m.pop(a, 12) * (i === 7 || i === 6 ? 1 : visible(i))} flash={m.pulse(a + 4, 10)} />)}
        </MapWith>
      </View>
    </Stage>
  );
};
export default Gujarat;
