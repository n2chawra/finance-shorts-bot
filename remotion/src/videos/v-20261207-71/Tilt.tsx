// Tilt: "और अगर ये झुकने लगे? तो जैक दबाकर इसे सीधा करते हैं।"
// Cut back above the water at evening, the well's top on its sand island with a jack frame and cables to anchors;
// "झुकने": the well leans, the level bar on its rim turns red; "जैक": close on the jacks on the high side;
// "दबाकर": their rams press down, the cables pull taut; "सीधा": the well swings upright, the bar turns green.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Jacks, NM_EVENING, SandIsland, Well } from "../../three/daylight/narmada";
import { Worker } from "../../three/daylight/viaduct";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, orbit, River } from "./props";

const Tilt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const agar = m.at("अगर", 4);
  const jhuk = m.at("झुकने", 18);
  const jack = m.at("जैक", 56);
  const daba = m.at("दबाकर", 72);
  const sidha = m.at("सीधा", 96);
  const pose = orbit(camAt(f, [
    { at: 0, pos: [18, 9, 28], look: [0, 3, 0], fov: 44 },
    { at: agar, pos: [14, 8, 30], look: [0, 3, 0], fov: 44 },
    { at: jhuk, pos: [34, 16, 50], look: [0, 2, 0], fov: 44 },
    { at: jack, pos: [13, 7.5, 10], look: [4.5, 4.5, 0], fov: 42 },
    { at: sidha, pos: [20, 10, 30], look: [0, 3, 0], fov: 44 },
  ], 16), f, 0.006, 0.015);
  const lean = 0.12 * k01(f, jhuk - 2, 18) * (1 - k01(f, daba + 4, Math.max(20, sidha - daba + 8)));
  const ram = k01(f, daba - 2, 10);
  const taut = k01(f, jack, 16);
  const top = 2.6;
  const pivot = -30;
  return (
    <River f={f + 1500} look={pose.look} sun={NM_EVENING} fogColor="#ecd2b4">
      <Cam pose={pose} />
      <SandIsland x={0} r={18} />
      <group position={[0, pivot, 0]} rotation-z={-lean}>
        <group position={[0, -pivot, 0]}>
          <Well top={top} bottom={-40} water={0} />
          <Punch f={f} hit={daba} at={[0, top, 0]} amt={0.035}><Jacks top={top} ram={ram} taut={taut} lean={lean} f={f} /></Punch>
        </group>
      </group>
      <Worker feet={[-12 + 0.03 * f, 1, 6]} yaw={0.8 + 0.3 * Math.sin(f * 0.08)} wave={Math.max(k01(f, sidha, 10), 0.5 + 0.5 * Math.sin(f * 0.15))} />
      <Worker feet={[13, 1, 7 - 0.02 * f]} yaw={-0.9} shirt="#2e7fc4" wave={0.5 + 0.5 * Math.sin(f * 0.12 + 1)} />
    </River>
  );
};
export default Tilt;
