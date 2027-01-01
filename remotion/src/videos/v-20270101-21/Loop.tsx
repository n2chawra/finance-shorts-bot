// Loop: "That's why, at full speed," → the hook's "The Valkyrie bomber folded its own wings down…"
// Back over the Mojave, from ahead and a little above, tips level. "why": the bomber streaks on, the desert faster;
// "speed" (close, almost head-on, on the right wing): the outer panel starts to swing down on its glowing hinge line,
// landing on the hook's first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { glideKeys, IllTag, k01, Sky } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 4);
  const speed = m.at("speed", 20);
  // ends where the hook's frame 0 starts: the panel at 0.12, already moving
  const droop = 0.12 * k01(f, speed, Math.max(10, m.end - speed));
  const anchors: Record<string, CamAnchor> = {
    plane: { look: [-0.8, -0.4, 0.6], dir: [0.9, 0.4, 0.6], d: 11 },
    tip: { look: [-2.0, -0.4, 1.6], dir: [0.75, 0.8, 1], d: 22 },
  };
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={1.6 + 0.8 * k01(f, why, 10)} pitch={0.01 * Math.sin(f / 18)} roll={0.02 * Math.sin(f / 23)}
        plane={{ droop, hingeLit: 0.9 * k01(f, speed, 10), tipLit: 0.5 * k01(f, speed, 10), burn: 0.8, trail: 0.6 }} hit={[why]}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, anchors, m.end, 30)} seed="v0121-loop" />
        <Focus at={f < speed ? anchors.plane!.look : anchors.tip!.look} range={14} />
      </Sky>
    </Freeze>
  );
};
export default Loop;
