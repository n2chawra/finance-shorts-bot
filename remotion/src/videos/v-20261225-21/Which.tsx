// Which: "But which half turns?"
// The same stall, close on the hinge. "But": the camera rises up over the glass boiler, looking down on the two frames.
// "half" (medium): both frames rock a little on the pin, each twitching the other way. "turns": a "?" stamps onto each.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { BB } from "../../three/BigBoy";
import { Ask, camKeys, IllTag, k01, stall, StallStage } from "./props";

const Which: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const half = m.at("half", 20);
  const turns = m.at("turns", 34);
  // the rock: the front frame one way, the whole rear half (and the boiler) the other, about the pin
  const rock = 0.07 * Math.sin(((f - half) / 16) * Math.PI * 2) * k01(f, half, 6) * (1 - k01(f, turns + 20, 16));
  const A: Record<string, CamAnchor> = { ...stall(), hingeTop: { look: [BB.hinge, 1.2, 0], dir: [0.35, 0.75, 1], d: 22 }, frames: { look: [3.5, 1.6, 0], dir: [0.3, 0.8, 1], d: 34 } };
  return (
    <StallStage hit={[turns]} f={f} overlay={<IllTag />} turn={-rock * 0.5} loco={{ xray: 0, split: 1, swing: rock * 1.5 }}>
      <Camera3D keys={camKeys(p, A)} seed="v2521-which" />
      <Focus at={[BB.hinge, 1.1, 0]} range={10} />
      <Ask at={[8, 1.4, 0.3]} start={turns} offset={[0.3, 3.0, 1.2]} color="#7fd8ff" />
      <Ask at={[-0.5, 1.4, 0.3]} start={turns + 4} offset={[-0.3, 3.0, 1.2]} color="#ffad75" />
    </StallStage>
  );
};
export default Which;
