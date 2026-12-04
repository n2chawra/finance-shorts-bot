// Loop: "इसीलिए इसके आगे, सिर्फ़ ड्राइवर का केबिन है, जबकि"
// Close on the Vande Bharat's nose easing out past the platform end; "आगे": the camera glides along the nose;
// "ड्राइवर": the cab window; "केबिन": it pulls back; "जबकि": it rises to the first frame's view, the red
// locomotive hauling its coaches alongside on the near track (it runs straight into the hook).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { OldTrain, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { Cam, FIRST, HOOK_X, OLD_V, ride, VB_LEAD, World } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("इसीलिए", 4);
  const front = m.at("आगे", 20);
  const driver = m.at("ड्राइवर", 44);
  const cabin = m.at("केबिन", 60);
  const whereas = m.at("जबकि", 80);
  // both trains end where the hook begins
  const oh = HOOK_X - OLD_V * (m.end - f);
  const vh = oh + VB_LEAD;
  const pose = ride(f, [
    { at: 0, pos: [VB_LEAD + 8, 3.0, 5.5], look: [VB_LEAD - 2, 2.4, VBX.vbZ], fov: 40 },
    { at: so, pos: [VB_LEAD + 8, 3.1, 5.0], look: [VB_LEAD - 2, 2.5, VBX.vbZ], fov: 40 },
    { at: front, pos: [VB_LEAD + 6.5, 3.8, 4.5], look: [VB_LEAD - 3, 3.0, VBX.vbZ], fov: 40 },
    { at: driver, pos: [VB_LEAD + 4.5, 4.8, 4.5], look: [VB_LEAD - 3.5, 3.5, VBX.vbZ], fov: 40 },
    { at: cabin, pos: [VB_LEAD + 12, 4.0, 8], look: [VB_LEAD - 6, 2.4, VBX.vbZ], fov: 42 },
    { at: whereas, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], oh, Math.max(18, m.end - whereas - 2));
  return (
    <World f={f} look={pose.look} station={false}>
      <Cam pose={pose} />
      <OldTrain head={oh} roll={oh} n={6} />
      <VandeBharat head={vh} roll={vh} n={8} t={f} />
    </World>
  );
};
export default Loop;
