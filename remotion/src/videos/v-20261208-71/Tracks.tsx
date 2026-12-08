// Tracks: "आगे के पहिए एक पटरी पर, पीछे के पहिए दूसरी पर।"
// Inside the glass side: the lit step's blue front wheels roll forward ("आगे", "पहिए"), a blue rail lights under them
// along the whole escalator ("पटरी"), the orange back wheels roll ("पीछे"), a second rail lights orange beside the blue
// one ("दूसरी").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cam, k01, rideCam, Station, stepAt, travelAt, stepPose } from "./props";
import type { V3 } from "./props";

const Tracks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const pahiye = m.at("पहिए", 10);
  const patri = m.at("पटरी", 26);
  const peeche = m.at("पीछे", 40);
  const doosri = m.at("दूसरी", 62);
  const k = stepAt(0.6, travelAt(p.beat.from));
  const q = stepPose(k, travelAt(g));
  const axle: V3 = [q.p[0] - 0.18, q.p[1], 0.6];
  const pose = rideCam(f, axle, [
    { at: 0, pos: [-0.85, 0.25, 1.7], look: [-0.05, 0.0, 0], fov: 40 },
    { at: patri, pos: [-1.8, 0.7, 2.9], look: [0.5, -0.1, 0], fov: 44 },
    { at: peeche, pos: [-1.0, 0.35, 1.9], look: [-0.2, -0.05, 0], fov: 42 },
    { at: doosri, pos: [-2.2, 0.9, 3.4], look: [0.6, -0.1, 0], fov: 44 },
  ], 14);
  const blue = 1 + 0.6 * Math.max(0, 1 - Math.abs(f - pahiye) / 10);
  return (
    <Station g={g} look={pose.look} f={f} hit={m.at("पटरी", 26)} glass={1} hi={k} dim={1} blue={blue * (f >= patri - 2 ? 1 : 0.6)} orange={f >= doosri - 2 ? 1 : 0.5 * k01(f, peeche, 8)} railsOn={1}>
      <Cam pose={pose} />
    </Station>
  );
};
export default Tracks;
