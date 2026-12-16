// Boots: "जूतों के मोटे तलवे में भी हवा भरी है, बर्फ़ के ऊपर एक दीवार।"
// Back at the boot on the ice: "जूतों": the boot stamps down and opens in section; "तलवे": the thick sole fills with
// air cells; "हवा": they lock still; "ऊपर": the heat falling from the foot now stops at the sole, above the ice.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BootSection, SuitLeg } from "../../three/daylight/siachen";
import { SnowSpray } from "../../three/daylight/kashmir";
import { BOOT_AT, camAt, k01, World } from "./props";

const Boots: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const boot = m.at("जूतों", 4);
  const sole = m.at("तलवे", 22);
  const air = m.at("हवा", 44);
  const up = m.at("ऊपर", 74);
  const [x, , z] = BOOT_AT;
  const pose = camAt(f, [
    { at: 0, pos: [x + 0.7, 0.55, z + 1.5], look: [x, 0.15, z], fov: 40 },
    { at: sole, pos: [x + 0.4, 0.32, z + 1.2], look: [x + 0.01, 0.1, z], fov: 38 },
    { at: up, pos: [x + 0.65, 0.5, z + 1.6], look: [x, 0.1, z], fov: 40 },
  ], 18);
  const drop = 1 - k01(f, boot - 10, 10);
  return (
    <World f={f} pose={pose} focus={[x, 0.05, z]} wind={0.5} trench flakes={700}>
      <group position={BOOT_AT}>
        <BootSection t={f} open={k01(f, boot + 4, 14)} cells={k01(f, sole, 24) * (0.7 + 0.3 * k01(f, air, 10))} heat={1} ice={1} drain={0.6 * (1 - k01(f, up, 30))} stampY={0.18 * drop} hit={k01(f, boot, 10)} />
        <group position={[0, 0.18 * drop, 0]}><SuitLeg heat={0.3 * k01(f, up, 20)} /></group>
      </group>
      <SnowSpray from={[x, 0.02, z + 0.1]} dir={[0.4, 0.3, 0.4]} t={f} at={boot} n={50} spread={0.6} speed={0.05} size={0.008} seed="stomp" />
    </World>
  );
};
export default Boots;
