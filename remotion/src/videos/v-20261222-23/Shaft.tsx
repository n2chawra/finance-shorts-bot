// Shaft: "Out of it, one long shaft runs along the Chinook's spine to the front rotor."
// High over the x-rayed Chinook, the spine running corner to corner, so the whole shaft is in frame. "Out": the combining
// gearbox at the back pulses amber; "long": a cyan line of light grows out of it along the spine, its collars turning as it
// passes; "spine": the camera drifts forward with the head of the line; "front": the line reaches the forward gearbox,
// which lights; "rotor": the front rotor's rim lights cyan and the drive flashes once, end to end.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, Focus, glow, Label3D, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

const Shaft: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const out = m.at("speech", 9); // "Out" opens the line
  const long = m.at("long", 10);
  const spine = m.at("spine", 30);
  const front = m.at("front", 44);
  const rotor = m.at("rotor", front + 6);
  // the head of the light runs from the gearbox at "long" to the forward gearbox on "front"
  const u = k01(f, long, Math.max(12, front - long));
  const x0 = CHK.comb[0] + 0.3, x1 = CHK.fwd[0] - 0.25;
  const gx = x0 + (x1 - x0) * u;
  const flash = pulse(f, rotor + 4, 10);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi: f * 0.07, blur: 0.15, see: 1, engLit: 0.3, combLit: 0.5 + 0.5 * pulse(f, out + 4, 10) + 0.3 * flash, shaftLit: 0.15 + 0.85 * k01(f, front, 6), shaftSpin: f * 0.5 * k01(f, long, 8), fwdLit: k01(f, front, 8), frontLit: 0.85 * k01(f, rotor, 8), rearLit: 0.3 }} hit={[long, front, rotor]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v2221-shaft" />
        <Focus at={at([gx, CHK.shaftY, 0])} range={9} />
        {u > 0.01 && (
          <>
            {/* the lit length of the shaft, growing forward */}
            <mesh position={at([(x0 + gx) / 2, CHK.shaftY, 0])} rotation-z={Math.PI / 2} material={glow("#38e1ff", 0.75 + 0.25 * flash)}><cylinderGeometry args={[0.14, 0.14, Math.max(0.02, gx - x0), 16]} /></mesh>
            {/* its head: a bright collar of light */}
            {u < 0.999 && <mesh position={at([gx, CHK.shaftY, 0])} rotation-y={Math.PI / 2} material={glow("#e9fbff", 0.95)}><torusGeometry args={[0.24, 0.08, 10, 28]} /></mesh>}
          </>
        )}
        <Label3D at={at([0, CHK.shaftY, 0])} offset={[0.4, 1.0, 1.0]} text="ONE SHAFT" start={long + 6} end={m.end} px={60} color={TECH.cyan} />
      </Valley3D>
    </Freeze>
  );
};
export default Shaft;
