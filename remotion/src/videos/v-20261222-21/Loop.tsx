// Loop: "One shaft or two computers: which would you trust? On the Chinook, the blades cross again."
// Above the hovering Chinook. "shaft": the shaft glows along the spine; "computers": two ghost chips over the hubs fade
// in and out; "trust": the camera rises over the rotors; "blades": both discs light; "cross" (close): down to the
// overlap as a blade sweeps in, the hook's first frame.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ChipPackage, CHK, Focus } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, Valley3D } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shaft = m.at("shaft", 4);
  const computers = m.at("computers", 16);
  const blades = m.at("blades", 50);
  const cross = m.at("cross", 58);
  const trust = m.at("trust", 40);
  // the two flight computers rise over the hubs on "computers" and sink away once "trust" has been asked
  const chips = k01(f, computers, 8, Easing.out(Easing.back(1.4))) * (1 - k01(f, trust + 8, 10));
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi: f * 0.11, blur: 0.25, see: 1 - k01(f, blades - 6, 12), shaftLit: k01(f, shaft, 8) * (1 - k01(f, blades, 10)), shaftSpin: f * 0.6, frontLit: 0.8 * k01(f, blades, 8), rearLit: 0.8 * k01(f, blades + 4, 8), overlap: k01(f, cross, 8) }} hit={[shaft, cross]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 36)} seed="v2221-loop" />
        <Focus at={A.top!.look} range={8} />
        {chips > 0.02 && [CHK.front, CHK.rear].map((h, i) => (
          <group key={i} position={at([h[0], h[1] + 0.6 + 0.6 * chips, 0])} rotation-y={0.5 + f * 0.03} scale={1.3 * Math.min(1.06, chips * 1.06)}>
            <ChipPackage size={1} seed={`v2221-loop${i}`} lit={0.7} />
          </group>
        ))}
      </Valley3D>
    </Freeze>
  );
};
export default Loop;
