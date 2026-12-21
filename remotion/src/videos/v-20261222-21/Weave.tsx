// Weave: "Blades from both rotors take turns through the same patch of sky, each slipping in just as the other's slips out."
// Close over the overlap. "Blades": a front blade is painted yellow, a rear one red; "turns": the rotors slow so the weave
// reads; "patch": the shared patch lights; "slipping": the yellow blade swings in; "out" (medium): the red one swings out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, glideKeys, IllTag, k01, Valley3D } from "./props";

const Weave: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const blade = m.at("blades", 2);
  const turns = m.at("turns", 14);
  const shared = m.at("patch", 30);
  const other = m.at("slipping", 44);
  const sky = m.at("sky", 38);
  const others = m.at("others", 56);
  const out = m.at("out", 70);
  // slow the rotors so one front blade arrives in the overlap on "swings" (angle π points it at the rear hub)
  const psi = Math.PI - 1.1 + f * (0.09 - 0.055 * k01(f, turns, 12)) + 0.055 * Math.max(0, Math.min(f, turns + 12) - turns) * 0;
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />} rise={-0.5 * k01(f, sky, 14)}
        heli={{ psi, blur: 0, frontLit: 0.3, rearLit: 0.3 + 0.3 * k01(f, other, 8) + 0.4 * k01(f, others, 6), overlap: 0.5 + 0.5 * k01(f, shared, 8), markFront: f >= blade ? 0 : -1, markRear: f >= blade ? 1 : -1 }} hit={[blade, shared, out]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 26)} seed="v2221-weave" />
        <Focus at={A.overlap!.look} range={6} />
      </Valley3D>
    </Freeze>
  );
};
export default Weave;
