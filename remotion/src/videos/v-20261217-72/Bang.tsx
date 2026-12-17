// Bang: "प्लग की चिंगारी, धमाका, पिस्टन ज़ोर से नीचे, बस यही एक धक्का।"
// Close on the head, the packed charge under the plug. "प्लग": the plug's tip in the middle of frame. "चिंगारी": a blue-white
// spark jumps. "धमाका": the charge bursts into an orange-white fireball, push arrows on the crown, the fins glowing. "ज़ोर":
// the camera eases back to the whole engine as the piston is driven down hard and the crank whips round. "एक": the piston at
// the bottom, the chamber's glow fading to ash, the fins still hot from the one push.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BenchWorld, camAt, k01, TAU } from "./props";

const Bang: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spark = m.at("चिंगारी", 25);
  const bang = m.at("धमाका", 45);
  const hard = m.at("ज़ोर", 70);
  const pose = camAt(f, [
    { at: 0, pos: [0.3, 2.0, 1.05], look: [0, 1.98, -0.6], fov: 34 },
    { at: hard, pos: [0.75, 1.7, 2.35], look: [0, 1.55, -0.6], fov: 38 },
  ], 38);
  // held at the top until the bang, a small push on the bang, then the power stroke driven fast
  const th = f < bang ? TAU - 0.02 : TAU + Math.PI * (0.12 * k01(f, bang, 6) + 0.86 * k01(f, hard - 4, 22));
  const boom = f < bang ? 0 : Math.max(0, 1 - (f - bang) / 40);
  return <BenchWorld f={f} pose={pose} th={th} hit={bang} boom={boom} spark={f >= spark && f < bang + 4 ? 1 : 0}
    heat={Math.min(1, 0.9 * k01(f, bang, 16))} focus={f < hard ? [0, 2.0, -0.55] : [0, 1.6, -0.55]} />;
};
export default Bang;
