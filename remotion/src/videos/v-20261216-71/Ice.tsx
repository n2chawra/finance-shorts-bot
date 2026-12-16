// Ice: "और पैरों के नीचे की बर्फ़, गर्मी चूस लेती है।"
// Down at his boot on the ice: "पैरों": the camera cranes down to the boot on the packed snow; "बर्फ़": the ice below
// opens in section, blue and deep, and the boot opens to show the warm foot; "चूस": heat drains out of the sole into
// the ice, leaving a warm stain spreading down.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BootSection, HeatWisps, SuitLeg } from "../../three/daylight/siachen";
import { BOOT_AT, camAt, k01, World } from "./props";

const Ice: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const feet = m.at("पैरों", 8);
  const ice = m.at("बर्फ़", 40);
  const suck = m.at("चूस", 64);
  const [x, , z] = BOOT_AT;
  const pose = camAt(f, [
    { at: 0, pos: [x + 1.2, 1.4, z + 2.2], look: [x, 0.5, z], fov: 40 },
    { at: feet, pos: [x + 0.7, 0.55, z + 1.5], look: [x, 0.15, z], fov: 40 },
    { at: ice, pos: [x + 0.6, 0.45, z + 1.45], look: [x, 0.05, z], fov: 40 },
    { at: suck, pos: [x + 0.75, 0.55, z + 1.7], look: [x, 0.0, z], fov: 40 },
  ], 18);
  return (
    <World f={f} pose={pose} focus={[x, 0, z]} wind={0.5} trench flakes={700}>
      <group position={BOOT_AT}>
        <BootSection t={f} open={k01(f, ice, 18)} cells={0} heat={k01(f, ice + 8, 14)} ice={k01(f, ice, 18)} drain={k01(f, suck, 40)} hit={k01(f, ice, 10)} />
        <SuitLeg heat={0.25 * (1 - k01(f, suck, 40))} />
        <HeatWisps from={[0.03, -0.02, 0.06]} r={0.07} dir={[0, -0.42, 0]} t={f} rate={k01(f, suck - 4, 12)} n={40} life={26} size={0.011} jitter={0.08} seed="icedrain" cool streak={3} />
      </group>
    </World>
  );
};
export default Ice;
