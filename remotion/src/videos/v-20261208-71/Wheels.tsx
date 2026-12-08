// Wheels: "इसलिए आज की हर सीढ़ी के नीचे, दो जोड़ी पहिए हैं।"
// Cut back to the metro escalator running ("इसलिए"), its steel side panel turns to glass ("आज"), one step on the slope
// lights while the others dim ("सीढ़ी"), the camera dips under its tread ("नीचे"), the front pair of wheels lights blue
// ("दो"), the back pair orange ("पहिए"), both turning as the step climbs.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cam, k01, mixPose, rideCam, Station, stepAt, travelAt, stepPose } from "./props";
import type { V3 } from "./props";

const Wheels: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const aaj = m.at("आज", 12);
  const seedhi = m.at("सीढ़ी", 26);
  const neeche = m.at("नीचे", 44);
  const do2 = m.at("दो", 56);
  const pahiye = m.at("पहिए", 74);
  const k = stepAt(2.2, travelAt(p.beat.from));
  const q = stepPose(k, travelAt(g));
  const axle: V3 = [q.p[0] - 0.18, q.p[1] + 0.05, 0.6];
  const ride = rideCam(f, axle, [
    { at: 0, pos: [-1.6, 1.6, 4.2], look: [0.2, 0.4, -0.4], fov: 44 },
    { at: seedhi, pos: [-1.0, 1.0, 2.8], look: [0.1, 0.25, -0.3], fov: 42 },
    { at: neeche, pos: [-0.6, 0.1, 1.9], look: [0.0, 0.05, -0.1], fov: 42 },
    { at: pahiye, pos: [-0.85, 0.2, 1.6], look: [-0.05, 0.0, 0], fov: 40 },
  ], 14);
  const wide = { pos: [-3.5, 3.6, 9.5] as V3, look: [2.8, 2.0, 0] as V3, fov: 46 };
  const pose = mixPose(wide, ride, k01(f, aaj, 22));
  return (
    <Station g={g} look={pose.look} f={f} hit={m.at("सीढ़ी", 26)} glass={k01(f, aaj, 14)} hi={f >= seedhi - 2 ? k : -1} dim={k01(f, seedhi - 2, 8)} blue={k01(f, do2, 8)} orange={k01(f, pahiye, 8)} railsOn={0}>
      <Cam pose={pose} />
    </Station>
  );
};
export default Wheels;
