// Hook: "बाकी ट्रेनों को इंजन खींचता है, वंदे भारत को कौन?"
// Frame 0 (wide): both trains roll toward the camera on the two tracks, the red locomotive in front of its maroon
// coaches; "इंजन": the camera slides to the locomotive; "खींचता": back along it to the coupling pulling taut;
// "वंदे": across to the Vande Bharat's bare white nose; "कौन": close on the nose, nothing in front of it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { OldTrain, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { Cam, FIRST, HOOK_X, k01, OLD_V, ride, VB_LEAD, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engine = m.at("इंजन", 20);
  const pull = m.at("खींचता", 36);
  const vande = m.at("वंदे", 60);
  const who = m.at("कौन", 90);
  const oh = HOOK_X + OLD_V * f;
  const vh = oh + VB_LEAD;
  const pose = ride(f, [
    FIRST,
    { at: engine, pos: [7, 3.4, 10], look: [-9, 2.6, VBX.oldZ], fov: 42 },
    { at: pull, pos: [-14, 2.8, 9.5], look: [-21, 1.6, VBX.oldZ], fov: 42 },
    { at: vande, pos: [VB_LEAD + 9, 3.2, 5.5], look: [VB_LEAD - 3, 2.3, VBX.vbZ], fov: 42 },
    { at: who, pos: [VB_LEAD + 6, 2.6, 2.4], look: [VB_LEAD - 1.5, 2.3, VBX.vbZ], fov: 40 },
  ], oh, 18);
  return (
    <World f={f} look={pose.look} station={false}>
      <Cam pose={pose} />
      <OldTrain head={oh} roll={oh} n={6} taut={(i) => (i === 0 ? k01(f, pull, 10) : 0)} />
      <VandeBharat head={vh} roll={vh} n={8} t={f} />
    </World>
  );
};
export default Hook;
