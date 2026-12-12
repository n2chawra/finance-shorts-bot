// Pull: "रात ठंडी होती है, तार छोटा होता है, और खंभों को खींचता है।"
// The street on a freezing night with the straight wire: "रात": the street light comes on; "छोटा": red strain arrows
// appear at the wire; "खंभों": they run into the pole tops; "खींचता": both poles lean in, creaking.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Span, StrainArrows } from "../../three/daylight/powerline";
import { camAt, FIRST, k01, MID, Street } from "./props";

const Pull: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const night = m.at("रात", 2);
  const short = m.at("छोटा", 28);
  const poles = m.at("खंभों", 46);
  const pull = m.at("खींचता", 60);
  const lean = k01(f, pull, 16);
  const creak = f > pull ? Math.sin((f - pull) * 0.9) * Math.exp(-(f - pull) / 20) : 0;
  const pose = camAt(f, [
    { at: 0, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
    { at: short, pos: [0.6, 5.6, 7.5], look: [MID[0], MID[1] + 0.6, MID[2]], fov: 46 },
    { at: pull, pos: [0.8, 3.6, 12.5], look: [0, 5.0, -1.2], fov: 48 },
  ], 16);
  return (
    <Street f={f} pose={pose} weather="night" lean={lean} creak={creak} lamp={k01(f, night, 10)}>
      <Punch f={f} hit={pull} at={MID} amt={0.03}><Span sag={0.01} lean={lean} strain={0.4 * k01(f, short, 12)} ice={k01(f, night, 30)} /></Punch>
      <StrainArrows sag={0.01} lean={lean} k={k01(f, short, 10) * (0.5 + 0.5 * k01(f, poles, 14))} />
    </Street>
  );
};
export default Pull;
