// Loop: "वही बारिश आज भी दोनों पर बरसती है, आपकी ग्रिल किसके जैसी है?"
// The courtyard again: "बारिश": rain sheets across; "दोनों": the camera settles between the gate and the dark pillar;
// "बरसती": rain bounces off the pillar while a fresh flake drops off the gate; "ग्रिल": the gate shudders and sheds
// more flakes as the camera lands on the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { PillarBounce, PillarStream, RustGate } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, FIRST, k01, PL, Qutub } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const baarish = m.at("बारिश", 2);
  const donon = m.at("दोनों", 40);
  const barasti = m.at("बरसती", 60);
  const grill = m.at("ग्रिल", 80);
  const pose = camAt(f, [
    { at: 0, pos: [-1.5, 4.2, 10.4], look: [1, 3.2, 0], fov: 48 },
    { at: donon - 4, pos: [0.6, 3.0, 9.4], look: [1.4, 2.8, 0], fov: 47 },
    { at: grill - 6, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], 30);
  return (
    <Qutub ownGate f={f + 800} look={pose.look} cam={pose.pos} rain={0.6 + 0.4 * k01(f, baarish, 10)}>
      <Cam pose={pose} />
      <Punch f={f} hit={grill} at={[PL.gateX, 0, 0.6]} amt={0.07}><RustGate rust={1} f={f} flakes={Math.max(-1, f - barasti + 6)} /></Punch>
      <PillarStream t={f} k={1} />
      <PillarBounce t={f} k={k01(f, barasti - 4, 8)} />
    </Qutub>
  );
};
export default Loop;
