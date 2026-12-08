// Flat: "सिरे पर पटरियाँ पास आती हैं, और सीढ़ियाँ सपाट हो जाती हैं।"
// The camera rides up to the top landing ("सिरे"), the two rails glow as they curve level ("पटरियाँ"), the white
// bracket between them closes ("पास"), the risers sink between the steps ("सीढ़ियाँ"), the steps lie flat in a line
// and slide under the comb ("सपाट").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ESC, GapMark, chainY } from "../../three/daylight/escalator";
import { Cam, camAt, k01, Station, stepAt, travelAt, stepPose } from "./props";

const Flat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const sire = m.at("सिरे", 4);
  const patri = m.at("पटरियाँ", 16);
  const paas = m.at("पास", 30);
  const seedh = m.at("सीढ़ियाँ", 46);
  const sapat = m.at("सपाट", 60);
  const tr = travelAt(g);
  const k = stepAt(ESC.xb + 0.4, travelAt(p.beat.from));
  const q = stepPose(k, tr);
  const rx = q.p[0] + ESC.rear;
  const r = ESC.wheel + 0.025;
  const T = ESC.xb;
  const pose = camAt(f, [
    { at: 0, pos: [T + 0.2, 4.5, 4.6], look: [T + 0.6, 3.9, 0], fov: 44 },
    { at: sire, pos: [T + 0.9, 4.5, 4.4], look: [T + 1.3, 3.95, 0], fov: 44 },
    { at: paas, pos: [T + 1.3, 4.25, 3.0], look: [T + 1.5, 3.85, 0], fov: 42 },
    { at: seedh, pos: [T + 1.7, 4.45, 3.6], look: [T + 1.9, 4.0, 0], fov: 42 },
    { at: sapat, pos: [T + 2.2, 4.6, 4.4], look: [T + 2.4, 4.05, 0], fov: 44 },
  ], 16);
  return (
    <Station g={g} look={pose.look} floor={1} f={f} hit={m.at("सपाट", 60)} glass={1} hi={k} dim={1} blue={1 + 0.5 * k01(f, patri, 6) * (1 - k01(f, patri + 12, 10))} orange={1} railsOn={1}>
      <Cam pose={pose} />
      <GapMark a={[rx, chainY(rx) - r, ESC.zTrail + 0.06]} b={[rx, chainY(q.p[0]) - r, ESC.zTrail + 0.06]} k={k01(f, sire, 10) * (1 - k01(f, sapat, 10))} />
    </Station>
  );
};
export default Flat;
