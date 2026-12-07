// Anchor: "ज़मीन वाली बाँह नीचे बँधी है, इसलिए नदी वाली बाँह झुकती नहीं।"
// "ज़मीन": the river arm starts to tip toward the water like a seesaw, the land end lifting; "बँधी": steel ties clamp
// the land end down into its concrete anchor block, glowing; "नदी": swing out along the river arm; "झुकती": it lifts
// back level and stays.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Side, Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, Traffic, World } from "./props";

const Anchor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const zameen = m.at("ज़मीन", 2);
  const bandhi = m.at("बँधी", 30);
  const nadi = m.at("नदी", 56);
  const jhukti = m.at("झुकती", 76);
  const pose = camAt(f, [
    { at: 0, pos: [-128, 22, 58], look: [-158, 8, 0], fov: 46 },
    { at: bandhi, pos: [-156, 9, 24], look: [-165, 5, 0], fov: 42 },
    { at: nadi, pos: [-96, 38, 118], look: [-80, 14, 0], fov: 50 },
    { at: jhukti, pos: [-60, 34, 124], look: [-70, 14, 0], fov: 50 },
  ], 20);
  const tie = k01(f, bandhi - 4, 10);
  const back = k01(f, bandhi + 2, Math.max(24, jhukti - bandhi));
  const droop = 0.05 * k01(f, zameen, 22) * (1 - back);
  const river = { glow: 0.6 * k01(f, nadi - 4, 8) };
  const land = { glow: 0.5 * (1 - k01(f, nadi, 16)) };
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={bandhi} at={[-165, 3, 0]} amt={0.05}><Side droop={droop} tie={tie} tieGlow={1.4 * tie * (1 - k01(f, jhukti + 8, 20)) + 0.2} river={river} land={land} /></Punch>
      <Side mirror droop={droop} tie={tie} river={river} />
      <Traffic f={f + 300} />
    </World>
  );
};
export default Anchor;
