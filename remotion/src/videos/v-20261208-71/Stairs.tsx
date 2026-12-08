// Stairs: "ढलान पर पटरियाँ दूर होती हैं: हर सीढ़ी सीधी, पिछली से ऊँची रहती है।"
// The camera follows the lit step onto the slope ("ढलान"), both rails glow ("पटरियाँ"), the gap between the blue and
// orange rails opens and a white bracket marks it ("दूर"), a level line on the tread stays flat ("सीढ़ी"), the step
// behind gets its own level line ("पिछली"), the riser between them glows ("ऊँची").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ESC, GapMark, LevelMark, chainY } from "../../three/daylight/escalator";
import { Cam, k01, rideCam, Station, stepAt, travelAt, stepPose, treadPoint } from "./props";
import type { V3 } from "./props";

const Stairs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const door = m.at("दूर", 28);
  const seedhi = m.at("सीढ़ी", 44);
  const pichli = m.at("पिछली", 56);
  const unchi = m.at("ऊँची", 66);
  const tr = travelAt(g);
  const k = stepAt(1.0, travelAt(p.beat.from));
  const q = stepPose(k, tr);
  const rx = q.p[0] + ESC.rear;
  const r = ESC.wheel + 0.025;
  const target: V3 = [q.p[0] - 0.2, q.p[1] + 0.1, 0.4];
  const pose = rideCam(f, target, [
    { at: 0, pos: [-1.6, 0.6, 2.8], look: [0.3, 0.0, 0], fov: 44 },
    { at: door, pos: [-1.0, 0.1, 1.7], look: [-0.15, -0.2, 0.1], fov: 42 },
    { at: seedhi, pos: [-1.1, 0.8, 1.9], look: [0.0, 0.15, -0.1], fov: 42 },
    { at: unchi, pos: [-1.9, 0.9, 2.7], look: [-0.1, 0.1, -0.1], fov: 44 },
  ], 14);
  return (
    <Station g={g} look={pose.look} f={f} hit={m.at("ऊँची", 66)} glass={1} hi={k} dim={1} blue={1} orange={1} riser={k01(f, unchi, 8)} railsOn={1}>
      <Cam pose={pose} />
      <GapMark a={[rx, chainY(rx) - r, ESC.zTrail + 0.06]} b={[rx, chainY(q.p[0]) - r, ESC.zTrail + 0.06]} k={k01(f, door - 2, 10)} />
      <LevelMark at={treadPoint(k, tr, 0.04, 0.3)} len={0.34} k={k01(f, seedhi - 2, 10)} />
      <LevelMark at={treadPoint(k - 1, tr, 0.04, 0.3)} len={0.34} k={k01(f, pichli - 2, 10)} />
    </Station>
  );
};
export default Stairs;
