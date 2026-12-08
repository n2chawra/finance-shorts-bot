// Ask: "पर ये सपाट प्लेट, अपने आप सीढ़ी कैसे बन जाती है?"
// The camera rides beside one flat plate as it leaves the lower landing ("सपाट"), close on its grooved top under a
// rider's feet ("प्लेट"), the plate starting up the slope while the one behind sinks ("अपने"), a riser opening between
// them ("सीढ़ी", the riser lights), then a pull back to the whole flight ("बन").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cam, ESC, k01, mixPose, rideCam, Station, stepAt, travelAt, treadPoint } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const plate = m.at("प्लेट", 14);
  const apne = m.at("अपने", 30);
  const seedhi = m.at("सीढ़ी", 46);
  const ban = m.at("बन", 62);
  const k = stepAt(ESC.comb0 + 0.6, travelAt(p.beat.from));
  const target = treadPoint(k, travelAt(g), 0.5, 0);
  const ride = rideCam(f, target, [
    { at: 0, pos: [-1.6, 1.0, 2.9], look: [0.3, -0.1, 0], fov: 42 },
    { at: plate, pos: [-0.7, 0.55, 1.45], look: [0.1, -0.05, 0], fov: 40 },
    { at: apne, pos: [-0.9, 0.7, 1.9], look: [0.3, -0.1, 0], fov: 42 },
    { at: seedhi, pos: [-1.1, 0.8, 2.2], look: [0.1, -0.15, 0], fov: 42 },
  ], 14);
  const wide = { pos: [-4.5, 4.2, 10.5] as [number, number, number], look: [3.2, 2.3, 0] as [number, number, number], fov: 46 };
  const pose = mixPose(ride, wide, k01(f, ban - 2, 18));
  return (
    <Station g={g} look={pose.look} f={f} hit={m.at("सीढ़ी", 46)} hi={f >= seedhi - 4 ? k : -1} riser={k01(f, seedhi, 8) * (1 - k01(f, ban + 10, 12))}>
      <Cam pose={pose} />
    </Station>
  );
};
export default Ask;
