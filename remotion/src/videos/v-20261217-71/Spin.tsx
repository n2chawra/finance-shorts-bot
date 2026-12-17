// Spin: "यहाँ सेपरेटर मशीन सारा दूध लट्टू से भी तेज़ घुमाती है।"
// The district dairy's process hall, the whole cream separator in frame with a worker in white beside it. "यहाँ": milk runs
// down the inlet into its top; "सेपरेटर": its steel bowl turns to glass and the stack of discs shows, turning slowly;
// "लट्टू": the camera dips as a lattu top drops onto the floor in front and spins; "घुमाती": the camera pushes in on the
// bowl as it spins up hard, its blue marks and discs smearing into a blur.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cap, Lattu, mat, SEP, Separator } from "../../three/daylight/dairy";
import { Person } from "../../three/daylight/models";
import { camAt, HallWorld, k01 } from "./props";

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const here = m.at("यहाँ", 9);
  const sep = m.at("सेपरेटर", 15);
  const top = m.at("लट्टू", 69);
  const spin = m.at("घुमाती", 103);
  const pose = camAt(f, [
    { at: 0, pos: [2.0, 2.2, 7.2], look: [0.15, 1.5, 0], fov: 42 },
    { at: sep, pos: [1.7, 2.06, 6.2], look: [0.1, 1.5, 0.1], fov: 42 },
    { at: top, pos: [1.57, 1.8, 5.5], look: [0.45, 1.2, 0.45], fov: 42 },
    { at: spin, pos: [0.78, 1.88, 3.8], look: [0, SEP.bowlY, 0], fov: 40 },
  ], 24);
  // the bowl turns slowly, then spins up on "घुमाती"
  const fast = k01(f, spin, 18);
  const w = 0.04 + 0.12 * k01(f, here, 20) + 1.1 * fast;
  const ang = f * w;
  return (
    <HallWorld f={f} pose={pose} focus={f < top ? [0, SEP.bowlY, 0] : f < spin ? [0.8, 0.5, 1.0] : [0, SEP.bowlY, 0]}>
      <Separator f={f} spin={ang} see={k01(f, sep, 12)} split={0} feed={k01(f, here, 6)} hit={spin} />
      {fast > 0.05 && <mesh position={[0, SEP.bowlY, 0]} material={mat("spinblur", "#cfe0f0", 0.2, 0.3, 0.35 * fast)}><cylinderGeometry args={[SEP.bowlR + 0.03, SEP.bowlR + 0.03, 0.34, 40, 1, true]} /></mesh>}
      <Lattu at={[1.0, 0, 1.25]} spin={f * 0.9} k={k01(f, top, 10)} s={1.7} />
      <Person feet={[-1.25, 0, 0.7]} yaw={-0.35} shirt="#f4f6f7" hands={[[-0.75, 1.1, 0.45], [-0.95, 0.95, 0.8]]} />
      <Cap at={[-1.2, 1.72, 0.68]} />
    </HallWorld>
  );
};
export default Spin;
