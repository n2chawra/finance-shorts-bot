// Bearing: "Here's the odd part: the plate is two rings. The top one spins with the blades, the bottom one never turns."
// The plate lifted off the mast over a dark turntable, exploded (medium). "odd": the plate lifts off; "two": it splits
// into two rings with balls between; "rings": both labels; "top" (close): the top ring; "spins": it spins, amber;
// "bottom": the bottom ring lights cyan; "never" (medium): it stays still while the balls roll.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, mat, RotorHead, Stage3D, SWASH, TECH } from "../../three/index";
import { BACK, FOG, k01 } from "./props";

const Bearing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const odd = m.at("odd", 8);
  const two = m.at("two", 44);
  const rings = m.at("rings", 52);
  const top = m.at("top", 70);
  const spins = m.at("spins", 80);
  const bottom = m.at("bottom", 104);
  const never = m.at("never", 120);
  const end = Math.max(m.end, never + 20);
  const split = k01(f, odd, 20) * 0.5 + 0.5 * k01(f, two, 12);
  const py = SWASH.plateY + split * 1.1;
  const psi = f >= spins ? (f - spins) * 0.12 : 0;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.0, 0], dir: [0.3, 0.35, 0.89], from: 3.4, to: 3.1, dur: Math.max(8, top), fov: 40 },
    { at: top, move: "push", look: [0, py + 0.4, 0], dir: [0.3, 0.45, 0.84], from: 3.1, to: 2.3, dur: 14 },
    { at: never, move: "pullback", look: [0, py, 0], dir: [0.3, 0.35, 0.89], from: 2.3, to: 3.0, dur: Math.max(10, end - never) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-bearing" />
        <mesh position={[0, -0.5, 0]} material={mat("brushed", "#262b33")}><cylinderGeometry args={[1.8, 1.9, 0.1, 56]} /></mesh>
        <RotorHead psi={psi} split={split} topLit={f >= spins ? 0.8 : 0} bottomLit={f >= bottom ? 0.8 : 0} blades={4} bladeR={0.01}
          f={f} hit={[odd, two, spins, bottom]} servos={false} />
        <Label3D at={[0.45, py + 0.45, 0.2]} offset={[0.4, 0.4, 0.3]} text="top ring" sub={f >= spins ? "spins" : undefined} start={rings} px={58} color={TECH.amber} align="center" />
        <Label3D at={[0.45, py - 0.35, 0.2]} offset={[0.4, -0.5, 0.3]} text="bottom ring" sub={f >= never ? "never turns" : undefined} start={rings + 6} px={58} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Bearing;
