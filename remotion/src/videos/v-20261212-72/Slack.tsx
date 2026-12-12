// Slack: "ढीला तार ठंड में सिकुड़ता है, तो बस झोल कम होता है।"
// The same winter night, the wire hung with its curve: "ढीला": the wire drops back into its curve, the poles upright;
// "सिकुड़ता": frost forms and the wire shortens; "झोल": the curve lifts a little, the strain arrows stay short and green.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { insulator, Span, StrainArrows, wirePoint } from "../../three/daylight/powerline";
import { SAG } from "./Hook";
import { camAt, FIRST, k01, Street } from "./props";

const Slack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const loose = m.at("ढीला", 2);
  const shrink = m.at("सिकुड़ता", 18);
  const curve = m.at("झोल", 40);
  const drop = k01(f, loose, 14);
  const sag = 0.01 + (SAG + 0.2 - 0.01) * drop - 0.35 * k01(f, shrink, 30);
  const mid = wirePoint(insulator(0, 2), insulator(1, 2), 0.5, sag);
  const pose = camAt(f, [
    { at: 0, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
    { at: shrink, pos: [0.6, 4.0, 9.5], look: [mid[0], mid[1] - 1.6, mid[2]], fov: 46 },
  ], 16);
  return (
    <Street f={f} pose={pose} weather="night">
      <Punch f={f} hit={curve} at={mid} amt={0.05}><Span sag={sag} ice={k01(f, shrink, 16)} /></Punch>
      <StrainArrows sag={sag} k={k01(f, curve, 10) * 0.6} color="#3fdc74" size={0.7} />
    </Street>
  );
};
export default Slack;
