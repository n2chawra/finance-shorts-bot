// Turn: "चार में धक्का सिर्फ़ एक, तो बाकी तीन में पिस्टन कौन चलाता है?"
// The whole engine on the bench, running. "चार": a cycle dial of four coloured quarters grows round the crank, a white pointer
// sweeping it once every two turns, the current stroke's quarter lit as the piston runs through suck, squeeze, bang and
// blow. "धक्का": only the bang's orange quarter and the blast in the cylinder glow. "बाकी": the other three quarters go dark
// while the piston keeps moving through them. "कौन": the camera eases low and round to the crank's bare back end, where
// nothing yet drives it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BenchWorld, camAt, k01 } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const four = m.at("चार", 3);
  const push = m.at("धक्का", 30);
  const rest = m.at("बाकी", 60);
  const who = m.at("कौन", 95);
  const pose = camAt(f, [
    { at: 0, pos: [0.5, 2.9, 1.7], look: [0, 1.45, -0.6], fov: 40 },
    { at: who, pos: [1.25, 1.15, 1.3], look: [0, 1.15, -0.85], fov: 38 },
  ], 30);
  // a full cycle (two turns) in about two and a half seconds, so every stroke is seen
  const th = f * 0.17;
  return <BenchWorld garage f={f} pose={pose} th={th} hit={push} heat={0.4} dial={k01(f, four, 12) * (1 - 0.6 * k01(f, who + 6, 14))} dialDark={k01(f, rest, 12)}
    focus={f >= who ? [0, 1.2, -0.85] : [0, 1.45, -0.55]} />;
};
export default Turn;
