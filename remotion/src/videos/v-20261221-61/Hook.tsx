// Hook: "त्रिपुरा, भारत का लगभग एक टापू है।" Frame 0: Tripura painted and lifted on India's official map with Bangladesh
// round it under a blue sea, waves lapping its shore. "त्रिपुरा" traces its edge bright and lifts it with its tag;
// "लगभग" lights the one thin eastern edge that is not sea (green) as the rings roll harder; "टापू" pushes in on the island.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, C, Edge, GREEN, MapBeat, Pill, Rings, TRI, lit } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tr = m.at("tripura", 2), lg = m.at("lagbhag", 14), ta = m.at("tapu", 26);
  return (
    <MapBeat p={p} keys={[[0, C.hook], ["tapu", C.close, 30]]} sea={() => 1}
      states={() => ({ Tripura: lit("Tripura", { fill: TRI, lift: 0.45 + 0.45 * m.pulse(tr + 8, 12) + 0.4 * m.pulse(ta + 6, 14), trace: m.lerp([tr, tr + 26], [0, 1]) }) })}>
      {() => (
        <g>
          <Rings m={m} from={0} k={0.85 + 0.15 * m.lerp([lg, lg + 10], [0, 1])} n={4 + (m.t > lg ? 1 : 0)} color="#dff4ff" />
          <Edge part="inland" k={m.lerp([lg - 2, lg + 16], [0, 1])} color={GREEN} width={22 + 12 * m.pulse(lg + 14, 10)} glow={1.4} />
          <At at={[91.72, 24.05]}>{(x, y) => <Pill x={x} y={y} text="त्रिपुरा" k={m.pop(tr)} hit={ta + 2} fs={76} stem={50} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Hook;
