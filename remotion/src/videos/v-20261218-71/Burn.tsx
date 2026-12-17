// Burn: "उस दबी हवा में तरल ईंधन जलता है: जितनी तेज़ी, उतना धक्का ज़्यादा।"
// High over the sea, looking down on the cut-open missile on a diagonal (nose lower right): deep-blue packed air fills
// its duct. "तरल": the gold fuel ring sprays a fine yellow mist into it. "जलता": the mix lights and the chamber glows
// orange from inside, the air beads turning to fire. "तेज़ी": the burning gas races for the nozzle. "धक्का": a long flame
// shoots out of the nozzle and the missile surges forward, the camera pulling back to see the whole of it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrahMos } from "../../three/daylight/brahmos";
import { aim, follow, k01, SkyWorld } from "./props";

const Burn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fuel = m.at("तरल", 31);
  const lit = m.at("जलता", 45);
  const fast = m.at("तेज़ी", 75);
  const push = m.at("धक्का", 100);
  const surge = k01(f, push, 14);
  const dx = 0.6 * surge;
  // the whole cut-open missile on a diagonal, in on the chamber as it lights, back out for the push
  const pose = follow(f, [
    { at: 0, pose: aim([3.4 + dx, 0, 0], 13.5, [0.62, 0.62, 0.48], 40) },
    { at: lit - 6, pose: aim([2.4 + dx, 0, 0], 7.0, [0.5, 0.66, 0.56], 40) },
    { at: push, pose: aim([1.2 + dx, 0, 0], 14.5, [0.6, 0.62, 0.5], 42) },
  ], 28);
  return (
    <SkyWorld f={f} pose={pose} speed={1.2 + 1.0 * surge} focus={f < push ? [2.8, 0, 0] : null}>
      <group position={[dx, 0, 0]}>
        <BrahMos t={f} booster={false} open={1} air={1.4 + 0.8 * k01(f, fast, 10)} pack={1 - 0.3 * k01(f, fast, 12)} fuel={k01(f, fuel, 8)} fire={k01(f, lit, 10)} ram={0.2 * k01(f, lit, 12) + 1.1 * surge} beadSize={2.0} hit={push} />
      </group>
    </SkyWorld>
  );
};
export default Burn;
