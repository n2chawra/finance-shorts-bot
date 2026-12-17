// Suck: "{fact1} सीसी सिलेंडर में पिस्टन नीचे जाकर पेट्रोल-हवा खींचता है।"
// The whole engine on the bench, the piston at the top. "सिलेंडर": a tag with the cylinder's size pins onto the cylinder's
// side, clear of the bore. "पिस्टन": the blue intake valve opens and lights. "नीचे": the camera eases in on the cylinder (one
// push) as the piston slides down. "खींचता": the injector sprays and bright blue fuel-air beads stream in through the valve
// and fill the cylinder behind the falling piston.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { TermPin } from "../../three/daylight/termpin";
import { BenchWorld, camAt, eng, figOf, k01 } from "./props";

const Suck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cyl = m.at("सिलेंडर", 30);
  const pist = m.at("पिस्टन", 50);
  const down = m.at("नीचे", 70);
  const draw = m.at("खींचता", 105);
  const pose = camAt(f, [
    { at: 0, pos: [0.8, 1.75, 2.4], look: [0, 1.6, -0.6], fov: 38 },
    { at: down, pos: [0.6, 1.8, 1.8], look: [0, 1.7, -0.6], fov: 38 },
  ], 38);
  // the intake stroke: th 0 → π from "पिस्टन" to the end (the valve opens with it)
  const th = Math.PI * 0.98 * k01(f, pist, Math.max(30, m.end - pist - 4));
  const cc = figOf(p, "cc");
  return (
    <BenchWorld f={f} pose={pose} th={th} hit={pist} injector={k01(f, draw - 6, 8)} focus={[0, 1.8, -0.55]}>
      <TermPin at={eng(0.42, 1.05, 0.1)} term={`${cc} cc`} sub="सिलेंडर" start={cyl} offset={[0.22, 0.12, 0.1]} px={64} badge={0.035} f={f} />
    </BenchWorld>
  );
};
export default Suck;
