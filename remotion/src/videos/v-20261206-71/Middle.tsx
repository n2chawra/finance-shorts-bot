// Middle: "और बीच का हिस्सा, इन्हीं दोनों बाँहों के सिरों से लटका है।"
// Cut wide: the two river arms reach toward each other with a gap; "बीच": the middle span comes down toward the
// gap; "दोनों": both arm tips glow; "सिरों": close as its end locks onto a tip, a flash; "लटका": it settles and hangs.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Middle as Span, Side, Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, Traffic, World } from "./props";

const MiddleBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bich = m.at("बीच", 14);
  const donon = m.at("दोनों", 34);
  const sire = m.at("सिरों", 56);
  const latka = m.at("लटका", 74);
  const pose = camAt(f, [
    { at: 0, pos: [58, 34, 62], look: [-18, 14, 0], fov: 54 },
    { at: sire, pos: [-34, 13, 19], look: [-44, 9, 0], fov: 38 },
    { at: latka, pos: [22, 16, 62], look: [0, 10, 0], fov: 44 },
  ], 18);
  const drop = 46 * (1 - k01(f, bich - 4, Math.max(24, sire - bich + 4)));
  const tips = { glow: 0.8 * k01(f, donon - 2, 8) * (1 - k01(f, latka, 16)) };
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Side river={tips} />
      <Side mirror river={tips} />
      {f >= bich - 8 && <Punch f={f} hit={sire} at={[0, 7, 0]} amt={0.04}><Span drop={drop} glow={0.3 * (1 - k01(f, latka, 14))} joint={k01(f, sire - 2, 6) * (1 - k01(f, latka + 4, 16))} /></Punch>}
      <Traffic f={f + 420} />
    </World>
  );
};
export default MiddleBeat;
