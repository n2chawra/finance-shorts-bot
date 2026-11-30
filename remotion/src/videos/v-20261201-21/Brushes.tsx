// Brushes: "In an old motor it's the other way round: the coils spin, so carbon brushes rub a copper ring to feed
// them current." An old brushed motor cut in half on a workbench (wide). "coils": the armature's windings light;
// "spin": it turns; "carbon" (close): the brushes, labelled; "rub": springs press them on the ring; "ring": the ring
// labelled; "current" (medium): a wire lights, then a brush, then the ring and the coils.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BRUSHED, BrushedMotor, Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Bench, OLD_SPIN, k01 } from "./props";

const Brushes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const coils = m.at("coils", 30);
  const spin = m.at("spin", 40);
  const carbon = m.at("carbon", 52);
  const rub = m.at("rub", 70);
  const ring = m.at("ring", 84);
  const current = m.at("current", 110);
  const end = Math.max(m.end, current + 24);
  const sp = k01(f, spin, 16);
  const angle = 0.3 + Math.max(0, f - spin) * OLD_SPIN * sp;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.2, 0, 0], dir: [0.3, 0.35, 0.89], from: 7.2, to: 6.6, dur: Math.max(10, carbon), fov: 40 },
    { at: carbon, move: "push", look: [BRUSHED.commX, 0.2, 0], dir: [-0.3, 0.25, 0.92], to: 2.8, dur: Math.max(10, current - carbon) },
    { at: current, move: "pullback", look: [-0.6, 0.1, 0], dir: [-0.15, 0.3, 0.94], to: 5.2, dur: Math.max(12, end - current) },
  ]);
  const cur = k01(f, current, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 10, far: 28 }}>
        <Camera3D keys={keys} seed="v120121-brushes" />
        <Bench />
        <BrushedMotor spin={angle} coils={0.25 + 0.75 * k01(f, coils, 8) * (0.5 + 0.5 * cur)} current={cur} see={0.35} seed="brushes"
          scale={[1, 1 + 0.03 * k01(f, rub, 4) * (1 - k01(f, rub + 6, 6)), 1]} />
        <Label3D at={[0, 0.6, 0]} offset={[0.3, 1.0, 0.3]} text="spinning coils" start={coils} end={carbon + 4} px={58} color={TECH.amber} align="center" />
        <Label3D at={[BRUSHED.commX, 0.55, 0.1]} offset={[0.5, 0.6, 0.4]} text="carbon brush" start={carbon + 2} end={current + 8} px={56} color={TECH.white} align="left" />
        <Label3D at={[BRUSHED.commX, -0.2, 0.3]} offset={[0.6, -0.6, 0.4]} text="copper ring" start={ring} px={56} color={TECH.amber} align="left" />
        <Label3D at={[BRUSHED.commX - 0.6, 0.95, 0]} offset={[-0.3, 0.6, 0.3]} text="current in" start={current + 2} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Brushes;
