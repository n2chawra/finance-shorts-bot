// Weight: "सारा ज़ोर बस इसके पहियों पर, तो रफ़्तार धीरे-धीरे बनती है।"
// The camera drops to the locomotive's wheels; "ज़ोर": its six driven wheels glow warm; "पहियों": close on one
// wheel straining, sparks at the rail; "रफ़्तार": pull back as the heavy train creeps on; "बनती": a lineside
// board crawls past.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { LinesideBoard, LOCO, OldTrain, Sparks, VBX } from "../../three/daylight/vandebharat";
import { Cam, HOOK_X, k01, OLD_V, ride, World } from "./props";

const START = HOOK_X + OLD_V * 230;
const CREEP = 0.13;

const Weight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const all = m.at("सारा", 4);
  const force = m.at("ज़ोर", 18);
  const wheels = m.at("पहियों", 36);
  const speed = m.at("रफ़्तार", 62);
  const builds = m.at("बनती", 90);
  const oh = START + CREEP * f;
  const wx = -LOCO.len / 2 + LOCO.bogie + LOCO.axles[2]!; // the front wheel, relative to the head
  const hot = k01(f, force - 4, 12);
  const pose = ride(f, [
    { at: 0, pos: [-6, 3.0, 10.5], look: [-11, 1.6, VBX.oldZ], fov: 42 },
    { at: all, pos: [wx + 2.5, 1.1, 7.5], look: [wx - 3, 0.7, VBX.oldZ], fov: 42 },
    { at: wheels, pos: [wx + 3.2, 1.3, 8.2], look: [wx - 0.6, 0.75, VBX.oldZ + 0.8], fov: 40 },
    { at: speed, pos: [-2, 6, 20], look: [-26, 1.8, VBX.oldZ], fov: 42 },
    { at: builds, pos: [-10, 4.6, 16], look: [-34, 1.8, VBX.oldZ], fov: 42 },
  ], oh, 18);
  return (
    <World f={f} look={pose.look} station={false}>
      <Cam pose={pose} />
      <OldTrain head={oh} roll={oh} n={6} hot={hot * 0.9} />
      <Sparks at={[oh + wx, VBX.railTop + 0.02, VBX.oldZ + VBX.gauge / 2 + 0.05]} t={f} k={k01(f, wheels - 6, 8) * (1 - k01(f, speed, 20))} />
      <LinesideBoard x={START + CREEP * builds - 22} z={VBX.oldZ + 3.2} />
    </World>
  );
};
export default Weight;
