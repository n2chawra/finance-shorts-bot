// Answer: "Its magnet spins on the shaft, while the copper coils around it stay still."
// Inside the Dyson motor, casing gone (medium, three-quarter view). "magnet" (close): the red/blue magnet lights,
// labelled; "spins": it whirls; "shaft": shaft and fan labelled; "coils" (medium): the coil ring glows, labelled;
// "still": the coils hold their glow, locked, while the magnet blurs inside them.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BRUSHLESS, BrushlessMotor, Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, k01 } from "./props";

const Answer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const magnet = m.at("magnet", 2);
  const spins = m.at("spins", 12);
  const shaft = m.at("shaft", 26);
  const coils = m.at("coils", 46);
  const still = m.at("still", 66);
  const end = Math.max(m.end, still + 20);
  const sp = k01(f, spins, 24);
  const angle = 0.6 + (f - spins) * 0.5 * sp;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.2, 0, 0], dir: [0.55, 0.35, 0.76], from: 5.6, to: 5.0, dur: Math.max(8, magnet + 8), fov: 40 },
    { at: magnet + 2, move: "push", look: [0, 0, 0], dir: [0.6, 0.3, 0.74], to: 3.4, dur: Math.max(10, coils - magnet) },
    { at: coils, move: "pullback", look: [0.2, 0, 0], dir: [0.45, 0.35, 0.82], to: 5.2, dur: Math.max(12, end - coils) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={5} fog={{ color: "#05070f", near: 10, far: 26 }}>
        <Camera3D keys={keys} seed="v120121-answer" />
        <BrushlessMotor position={[0, 0.3, 0]} angle={angle} blur={sp > 0.9 && f > still ? 1 : 0} see={0.25} board={0}
          magnetGlow={0.3 + 0.7 * k01(f, magnet, 10)} coil={() => 0.6 * k01(f, coils, 10)} />
        <Label3D at={[0, 0.3, 0.42]} offset={[0.3, -0.9, 0.6]} text="magnet" start={magnet + 2} end={coils} px={60} color={TECH.pink} align="center" />
        <Label3D at={[BRUSHLESS.fanX, 0.3, 0]} offset={[0.4, 0.8, 0.3]} text="shaft and fan" start={shaft} end={coils + 4} px={56} color={TECH.white} align="center" />
        <Label3D at={[0, 1.05, 0]} offset={[-0.2, 0.8, 0.3]} text="copper coils" sub={f >= still ? "never move" : undefined} start={coils + 2} px={60} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Answer;
