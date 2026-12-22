// Shaft: "From it, one long shaft runs along the Chinook's spine to the front rotor."
// "long": the shaft lights cyan out of the gearbox; "shaft": its collars turn, a glow running forward; "spine" (medium):
// the camera travels along the spine with the glow; "front" (close): the front gearbox lights and the front rotor turns.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, Focus, glow, Label3D, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, Valley3D } from "./props";

const Shaft: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const long = m.at("long", 4);
  const shaft = m.at("shaft", 14);
  const spine = m.at("spine", 30);
  const front = m.at("front", 44);
  // a glow pulse running forward along the shaft from "shaft" to "front"
  const u = k01(f, shaft, Math.max(10, front - shaft));
  const gx = CHK.comb[0] + (CHK.fwd[0] - CHK.comb[0]) * u;
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi: f * 0.1, blur: 0.4, see: 1, engLit: 0.15, combLit: 0.4, shaftLit: k01(f, long, 8), shaftSpin: f * 0.6 * k01(f, shaft, 6), fwdLit: k01(f, front, 8), frontLit: 0.7 * k01(f, front + 4, 8) }} hit={[long, front]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v2221-shaft" />
        <Focus at={at([gx, CHK.shaftY, 0])} range={7} />
        {f >= shaft && f < front + 20 && (
          <group position={at([gx, CHK.shaftY, 0])}>
            {/* the turn travelling forward: a bright collar of light with a short fading trail behind it */}
            <mesh rotation-y={Math.PI / 2} material={glow("#e9fbff", 0.95)}><torusGeometry args={[0.22, 0.07, 10, 28]} /></mesh>
            {[1, 2, 3].map((j) => <mesh key={j} position={[-0.28 * j, 0, 0]} rotation-z={Math.PI / 2} material={glow("#38e1ff", 0.55 - 0.15 * j)}><cylinderGeometry args={[0.1, 0.1, 0.26, 14]} /></mesh>)}
          </group>
        )}
        <Label3D at={at([0, CHK.shaftY, 0])} offset={[0, 0.9, 1.3]} text="ONE SHAFT" start={shaft} end={front + 10} px={56} color={TECH.cyan} />
      </Valley3D>
    </Freeze>
  );
};
export default Shaft;
