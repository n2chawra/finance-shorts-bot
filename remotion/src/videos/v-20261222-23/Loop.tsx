// Loop: "One shaft or two computers: which would you trust? On the Chinook, the blades cross again."
// High over the x-rayed Chinook. "One"/"shaft": the shaft lights cyan along the spine, a pulse running down it;
// "computers": two flight-computer chips rise over the hubs on thin data lines; "trust": the chips sink away and the
// shaft stays lit; "blades": the skin turns solid again and the blades take their colours; "cross" (close over the
// overlap): the camera settles on the hook's first framing as a yellow blade sweeps into the patch, so the last frame
// runs straight into the first.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ChipPackage, CHK, Focus, glow } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shaft = m.at("shaft", 18);
  const computers = m.at("computers", 44);
  const trust = m.at("trust", 79);
  const blades = m.at("blades", 122);
  const cross = m.at("cross", 131);
  // the rotor angle lands on the hook's frame-0 angle at the beat's last frame, at the hook's speed
  const psi = Math.PI - 0.45 + (f - m.end) * 0.075;
  const chips = k01(f, computers, 10, Easing.out(Easing.back(1.4))) * (1 - k01(f, trust + 6, 14));
  const solid = k01(f, blades - 8, 14);
  const x0 = CHK.comb[0] + 0.3, x1 = CHK.fwd[0] - 0.25;
  const run = k01(f, shaft, 22);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi, blur: 0, see: 1 - solid, shaftLit: k01(f, shaft, 8), shaftSpin: f * 0.4, combLit: 0.4 * (1 - solid), fwdLit: 0.4 * (1 - solid), frontLit: 0.25 + 0.15 * (1 - solid), rearLit: 0.25 + 0.15 * (1 - solid), overlap: 0.6 * solid + 0.4 * (1 - solid), turns: 0.7 * solid, trail: solid, markFront: f >= blades ? 0 : -1, markRear: f >= blades ? 1 : -1 }} hit={[shaft, computers, cross]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 30)} seed="v2221-loop" />
        <Focus at={A.overlap!.look} range={9} />
        {run > 0.02 && run < 0.999 && <mesh position={at([x0 + (x1 - x0) * run, CHK.shaftY, 0])} rotation-y={Math.PI / 2} material={glow("#e9fbff", 0.95 * (1 - solid))}><torusGeometry args={[0.24, 0.08, 10, 28]} /></mesh>}
        {chips > 0.02 && [CHK.front, CHK.rear].map((h, i) => (
          <group key={i}>
            <mesh position={at([h[0], h[1] + 0.5 + 0.4 * chips, 0])} material={glow("#7fdcff", 0.6 * chips)}><cylinderGeometry args={[0.02, 0.02, 0.8 * chips + 0.05, 6]} /></mesh>
            <group position={at([h[0], h[1] + 0.8 + 0.8 * chips, 0])} rotation-y={0.5 + f * 0.03} scale={1.4 * Math.min(1.06, chips * 1.06)}>
              <ChipPackage size={1} seed={`v2221-loop${i}`} lit={0.5 + 0.4 * pulse(f, computers + 6 + i * 4, 8)} />
            </group>
          </group>
        ))}
      </Valley3D>
    </Freeze>
  );
};
export default Loop;
