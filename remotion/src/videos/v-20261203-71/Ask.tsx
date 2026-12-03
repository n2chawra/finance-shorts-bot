// Ask: "पर इतना भारी टुकड़ा, खंभों के ऊपर पहुँचे कैसे?"
// Frame 0 (close): the finished grey span in its mould; "भारी" (medium): the mould's steel sides swing open off it;
// "खंभों": the camera lifts to the tall piers of the viaduct far behind the yard; "पहुँचे" (wide): the orange straddle
// carrier rolls in over the span.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Mould, StraddleCarrier } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, k01, Yard } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heavy = m.at("भारी", 14);
  const piers = m.at("खंभों", 40);
  const reach = m.at("पहुँचे", 66);
  const open = k01(f, heavy - 4, 24);
  const cx = -80 + 80 * k01(f, piers, reach - piers + 26);
  const pose = drift(camAt(f, [
    { at: 0, pos: [9, 6.5, 11], look: [0, 2.4, 1], fov: 44 },
    { at: heavy, pos: [26, 9, 28], look: [0, 2.5, 0], fov: 44 },
    { at: piers, pos: [22, 14, 44], look: [-10, 14, -170], fov: 42 },
    { at: reach, pos: [56, 30, 78], look: [-6, 8, 0], fov: 46 },
  ], 18), f);
  return (
    <Yard f={f}>
      <Cam pose={pose} />
      <Mould at={[0, 0, 0]} cast={1} open={open} />
      <StraddleCarrier x={cx} hook={12} roll={cx} />
    </Yard>
  );
};
export default Ask;
