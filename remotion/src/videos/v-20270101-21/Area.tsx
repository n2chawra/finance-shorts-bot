// Area: "Folding them throws away wing, right when it needs every bit. So why did it fly better?"
// Straight above the bomber, the desert far below. "Folding": from the full delta the two outer panels fold down and
// vanish edge-on, the wing shrinking to a narrow dart; "away": strong red shapes flash where the panels were, the wing
// it gave up; "needs" (medium on the right wing): the camera pushes to the narrowed wing and its red ghost; "bit": the
// narrowed bomber surges ahead, the red ghosts left behind; "better": it banks gently, the ghosts fading.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { A, glideKeys, IllTag, k01, pulse, Sky } from "./props";

const Area: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const folding = m.at("folding", 4);
  const away = m.at("away", 20);
  const needs = m.at("needs", 40);
  const why = m.at("why", 70);
  const bit = m.at("bit", 50);
  const fly = m.at("fly", 62);
  // a replay from above: the full delta, then the fold on "Folding"
  const droop = k01(f, folding, 22);
  const lost = k01(f, away, 8) * (1 - 0.5 * k01(f, fly, 20));
  const anchors: Record<string, CamAnchor> = {
    top: A.top,
    tip: { look: [-3.6, 0, 2.0], dir: [0.05, 1, 0.08], d: 24 },
  };
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={2.0 + 1.6 * k01(f, bit, 12)} ground={-60} roll={0.16 * k01(f, fly, 14) * (1 - k01(f, why + 24, 24))}
        plane={{ droop, lost, lostFill: 1, tipLit: 0.5 * pulse(f, folding + 12, 14), burn: 0.8 + 0.2 * k01(f, bit, 8), trail: 0.7 }} hit={[away, bit]}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, anchors, m.end, 30)} seed="v0121-area" />
        <Focus at={[-2, 0, 1]} range={16} />
      </Sky>
    </Freeze>
  );
};
export default Area;
