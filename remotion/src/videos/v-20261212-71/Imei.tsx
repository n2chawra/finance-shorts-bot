// Imei: "फ़ोन के अंदर उसका अपना नंबर है, IMEI."
// The same lane, the phone held up big under the lamp: "फ़ोन": it turns and its back goes to glass; "अंदर": the
// board lights (battery, camera, empty SIM slot, the chip); "नंबर": a line of digits rises off the chip; "IMEI.": a
// term pin pops onto the chip and IMEI writes on beside it.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CHIP, Phone } from "../../three/daylight/imei";
import { TermPin } from "../../three/daylight/termpin";
import type { V3 } from "../../three/daylight/stage";
import { BIG, BIG_AT, camAt, k01, Lane } from "./big";

const Imei: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ph = m.at("फ़ोन", 2);
  const inside = m.at("अंदर", 14);
  const num = m.at("नंबर", 34);
  const term = m.at("IMEI.", 52);
  const see = k01(f, ph, 14);
  const turn = Math.sin(k01(f, ph, 24) * Math.PI) * 0.5;
  const chipW: V3 = [BIG_AT[0] + CHIP[0] * BIG, BIG_AT[1] + CHIP[1] * BIG, BIG_AT[2] + 0.02];
  const pose = camAt(f, [
    { at: 0, pos: [0.15, 1.22, 1.1], look: [BIG_AT[0], BIG_AT[1], BIG_AT[2]], fov: 36 },
    { at: inside, pos: [0.05, 1.24, 0.98], look: [BIG_AT[0], BIG_AT[1] + 0.04, BIG_AT[2]], fov: 34 },
    { at: term, pos: [0.02, 1.3, 0.85], look: [chipW[0] + 0.05, chipW[1] + 0.03, chipW[2]], fov: 34 },
  ], 14);
  return (
    <Lane f={f} pose={pose} focus={BIG_AT}>
      <Punch f={f} hit={inside} at={BIG_AT} amt={0.05}><Phone at={BIG_AT} s={BIG} rot={[0, turn, 0]} see={see} glowChip={k01(f, inside, 10)} slotGlow={0.3 * k01(f, inside, 10)} digits={k01(f, num, 16)} mode="home" /></Punch>
      <TermPin at={chipW} term="IMEI" start={term} offset={[0.1, 0.09, 0]} f={f} />
    </Lane>
  );
};
export default Imei;
