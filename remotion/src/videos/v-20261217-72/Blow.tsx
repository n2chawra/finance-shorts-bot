// Blow: "फिर पिस्टन ऊपर, और जला धुआँ बाहर, दूसरे वाल्व से।"
// The whole engine, the cylinder full of dark burnt gas. "पिस्टन": the rust-red exhaust valve on the right opens and lights.
// "ऊपर": the piston rises. "धुआँ": the camera eases in toward the exhaust side as the dark smoke beads are pushed up to the
// open valve. "बाहर": the smoke streams out of the exhaust port in puffs and the cylinder empties.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Puffs } from "../../three/daylight/bike";
import { BenchWorld, camAt, eng, k01 } from "./props";

const Blow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pist = m.at("पिस्टन", 6);
  const smoke = m.at("धुआँ", 50);
  const out = m.at("बाहर", 70);
  const pose = camAt(f, [
    { at: 0, pos: [1.9, 1.9, 1.3], look: [0.1, 1.7, -0.6], fov: 40 },
    { at: smoke, pos: [1.5, 2.2, 1.0], look: [0.35, 1.95, -0.6], fov: 40 },
  ], 38);
  const th = Math.PI * (3.01 + 0.97 * k01(f, pist, Math.max(30, m.end - pist - 4)));
  const port = eng(0.7, 1.78, 0);
  return (
    <BenchWorld garage f={f} pose={pose} th={th} hit={out} heat={0.6} focus={[0.3, 1.95, -0.55]}>
      <Puffs at={port} f={f} on={k01(f, smoke + 6, 10)} dir={1} color="#4a4540" size={0.8} o={0.8} />
    </BenchWorld>
  );
};
export default Blow;
