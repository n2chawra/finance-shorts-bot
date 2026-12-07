// Old: "यहाँ आगे लगा एक इंजन, पूरी भारी ट्रेन को अकेले खींचता है।"
// Medium beside the red locomotive; "इंजन": its body turns see-through, motors over its six wheels light;
// "पूरी": the camera pulls back along the coaches; "ट्रेन": the couplings pull taut one after another;
// "अकेले": back on the locomotive, only its wheels driven.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { OldTrain, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { Cam, HOOK_X, k01, OLD_V, ride, VB_LEAD, World } from "./props";

/** the hook ran about this long: the trains carry on from there */
const START = HOOK_X + OLD_V * 120;

const Old: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ahead = m.at("आगे", 4);
  const engine = m.at("इंजन", 18);
  const whole = m.at("पूरी", 40);
  const train = m.at("ट्रेन", 56);
  const alone = m.at("अकेले", 80);
  const oh = START + OLD_V * f;
  const see = 0.4 + 0.6 * k01(f, engine - 4, 14);
  const pose = ride(f, [
    { at: 0, pos: [3, 3.6, 13], look: [-10, 2.3, VBX.oldZ], fov: 42 },
    { at: ahead, pos: [0, 3.4, 12.5], look: [-11, 2.2, VBX.oldZ], fov: 42 },
    { at: whole, pos: [14, 8, 20], look: [-30, 2.0, VBX.oldZ], fov: 42 },
    { at: train, pos: [10, 8.5, 21], look: [-40, 2.0, VBX.oldZ], fov: 42 },
    { at: alone, pos: [-2, 3.4, 12.5], look: [-11, 1.8, VBX.oldZ], fov: 42 },
  ], oh, 20);
  return (
    <World f={f} look={pose.look} station={false}>
      <Cam pose={pose} />
      <OldTrain head={oh} roll={oh} n={6} see={see} power={k01(f, engine - 4, 14)} t={f} hot={k01(f, alone, 10) * 0.8}
        taut={(i) => k01(f, train + i * 5, 6)} />
      <VandeBharat head={oh + VB_LEAD + 30 + OLD_V * f * 0.6} roll={oh} n={8} t={f} />
    </World>
  );
};
export default Old;
