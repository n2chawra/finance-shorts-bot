// Lean: "On the low side it flattens and bites less. The spinning disc tips, and the helicopter leans after it. But how do
// spinning rods ride a plate that tilts?"
// The helicopter from the side in the night sky (medium). "low": the low side of its rotor glows cyan; "flattens":
// a cyan flash on the flat blade's side; "less": it dims; "disc" (wide): the rotor disc as a glowing ring, one big
// lift arrow through its middle; "tips": the ring tips forward and the arrow leans with it; "leans" (medium): the
// helicopter tilts nose-down and slides forward; "ride": the camera drifts up to the rotor head.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, LiftArrow, Stage3D, TECH } from "../../three/index";
import { BACK, Field, FOG, Heli, HOVER, k01 } from "./props";

const Lean: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const low = m.at("low", 4);
  const flat = m.at("flattens", 14);
  const less = m.at("less", 30);
  const disc = m.at("disc", 50);
  const tips = m.at("tips", 62);
  const leans = m.at("leans", 84);
  const ride = m.at("ride", 140);
  const but = m.at("but", 120);
  const heliW = m.at("helicopter", 96);
  const tiltsW = m.at("tilts", 160);
  const end = Math.max(m.end, tiltsW + 10);
  const tip = k01(f, tips, 14);
  const go = k01(f, leans, 30);
  const x = 1.6 * go;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, HOVER[1], 0], dir: [0.66, 0.24, 0.71], from: 3.0, to: 2.8, dur: Math.max(8, disc), fov: 40 },
    { at: disc, move: "pullback", look: [0.2, HOVER[1] + 0.2, 0], dir: [0.66, 0.28, 0.7], from: 2.8, to: 3.7, dur: Math.max(10, leans - disc) },
    { at: leans, move: "push", look: [1.5, HOVER[1], 0], dir: [0.7, 0.24, 0.67], from: 3.7, to: 3.1, dur: Math.max(10, ride - leans) },
    { at: ride, move: "push", look: [1.6, HOVER[1] + 0.3, 0], dir: [0.7, 0.4, 0.59], from: 3.1, to: 2.9, dur: Math.max(8, end - ride) },
  ]);
  const lowGlow = f >= low && f < disc ? (f >= less ? 0.4 : 0.9) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-lean" />
        <Field y={-0.4} f={f} />
        <group position={[x, 0, 0]}>
          <Heli f={f} hit={[low, flat, tips, leans, heliW, but, tiltsW]} pitch={0.2 * tip} ring={k01(f, disc, 8)} />
          {lowGlow > 0.05 && (
            <mesh position={[1.0, HOVER[1] + 0.4, 0.3]} material={glow(TECH.cyan, Math.round(lowGlow * 10) / 10)}><sphereGeometry args={[0.12, 12, 10]} /></mesh>
          )}
          <group position={[0.04, HOVER[1] + 0.4, 0]} rotation-z={-0.2 * tip}>
            <LiftArrow len={1.3 * k01(f, disc, 12)} />
          </group>
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Lean;
