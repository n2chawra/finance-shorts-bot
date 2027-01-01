// Shock: "and at full speed that wedge throws a shock wave back under the wing, a wall of squeezed air."
// Beside the bomber and a little below, the whole plane in frame, the air as dots streaming past. "speed": the dots
// stream faster, the nozzles flare; "throws" (the wedge lit): a cyan cone snaps out from the wedge's point;
// "shock" (close on the wedge): its bright edge flares; "back": the cone runs back under the wing, its bright back
// edge sweeping to the tail; "squeezed" (medium under the wing): the dots behind it bunch tight and turn amber.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { glideKeys, IllTag, k01, pulse, Sky } from "./props";

const Shock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const speed = m.at("speed", 6);
  const throws = m.at("throws", 20);
  const shock = m.at("shock", 32);
  const back = m.at("back", 44);
  const squeezed = m.at("squeezed", 70);
  // snaps out with a little overshoot on "throws", then runs back under the wing on "back"
  const grow = 0.22 * k01(f, throws, 8, Easing.out(Easing.back(2))) + 0.78 * k01(f, back, 22);
  const anchors: Record<string, CamAnchor> = {
    // from ahead and outboard, a little low: the long plane runs into the frame instead of across it
    side: { look: [-1.2, -0.6, 0], dir: [0.6, 0.12, 1], d: 14 },
    wedge: { look: [0.2, -0.6, 0.3], dir: [0.8, 0.05, 1], d: 12 },
    under: { look: [-3.0, -1.0, 0.8], dir: [0.55, -0.05, 1], d: 10 },
  };
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={1.8 + 1.2 * k01(f, speed, 10)}
        plane={{ droop: 1, shock: grow, shockGlow: 1, shockFlare: pulse(f, shock + 4, 12) + 0.4 * k01(f, squeezed, 10), wedgeLit: 0.9 * pulse(f, throws + 4, 16), burn: 0.8 + 0.2 * k01(f, speed, 8) }} hit={[throws, squeezed]}
        air={{ f, n: 220, size: 0.055, zMax: 3.6, speed: 0.16 + 0.1 * k01(f, speed, 10), squeeze: k01(f, squeezed, 14) }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, anchors, m.end, 30)} seed="v0121-shock" />
        <Focus at={f < back ? anchors.wedge!.look : anchors.under!.look} range={14} />
      </Sky>
    </Freeze>
  );
};
export default Shock;
