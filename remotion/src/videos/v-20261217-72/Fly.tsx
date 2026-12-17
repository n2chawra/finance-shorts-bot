// Fly: "भारी फ्लाईव्हील धमाके का ज़ोर घूमकर जमा रखता है, बाकी तीन चालें उसी से।"
// The whole engine on the bench from the front, the crankcase see-through. "भारी": a heavy steel flywheel drops onto the
// crank's end with weight (a small overshoot, then it settles); "फ्लाईव्हील": the camera eases in on it; "धमाका": the bang
// lights the chamber and the flywheel's rim glows as the push spins it up; "घूमकर": its yellow mark whirls with a blur
// trail; "बाकी": the camera eases back to the whole engine as the flywheel carries the piston through the three dark
// strokes, the rim glowing again only on each bang.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { strokeOf, strokeK } from "../../three/daylight/bike";
import { BenchWorld, camAt, k01 } from "./props";

const Fly: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heavy = m.at("भारी", 3);
  const fly = m.at("फ्लाईव्हील", 25);
  const spin = m.at("घूमकर", 60);
  const rest = m.at("बाकी", 100);
  const pose = camAt(f, [
    { at: 0, pos: [0.9, 1.6, 2.5], look: [0, 1.45, -0.7], fov: 40 },
    { at: fly, pos: [0.55, 1.35, 1.75], look: [0, 1.25, -0.75], fov: 38 },
    { at: rest, pos: [0.9, 1.65, 2.5], look: [0, 1.5, -0.7], fov: 40 },
  ], 28);
  // the crank creeps until the flywheel is on, then the bang spins it up and it keeps going
  const sp = k01(f, fly, 24);
  const th = f * 0.04 + Math.max(0, f - fly) * 0.17 * sp;
  const st = strokeOf(th);
  const power = st === 2 ? 1 - strokeK(th) : 0;
  return (
    <BenchWorld f={f} pose={pose} th={th} hit={heavy + 22} flyK={k01(f, heavy + 2, 24)} flyGlow={Math.max(power, 0.2 * sp)} heat={0.35}
      spin={k01(f, spin - 10, 18)} caseO={0.12} focus={[0, 1.25, -0.75]} />
  );
};
export default Fly;
