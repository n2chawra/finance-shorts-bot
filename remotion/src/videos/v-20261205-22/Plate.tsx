// Plate: "Its pilot tips one plate under the spinning rotor."
// The helicopter's own cabin roof, close, its rotor head on top (medium). "pilot": the camera rides down from the
// rotor to the roof, the cockpit lit; "tips": the plate round the mast starts to tip forward; "plate" (close): its rim
// lights and its label writes on; "spinning": the blades sweep round above; "rotor" (medium): the plate settles tipped.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Helicopter, Label3D, RotorHead, Stage3D, TECH } from "../../three/index";
import { BACK, Field, FOG, k01, LIVERY, SPIN } from "./props";

/** the helicopter drawn four times larger so its roof carries the rotor head at the head's own size */
const S = 4;

const Plate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pilot = m.at("pilot", 4);
  const tips = m.at("tips", 18);
  const plate = m.at("plate", 34);
  const spin = m.at("spinning", 56);
  const rotor = m.at("rotor", 76);
  const end = Math.max(m.end, rotor + 20);
  const tilt = -0.22 * k01(f, tips, 22);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.5, 0.35, 0], dir: [0.62, 0.3, 0.72], from: 4.8, to: 4.3, dur: Math.max(8, plate), fov: 40 },
    { at: plate, move: "push", look: [0.1, 0.6, 0], dir: [0.5, 0.32, 0.8], from: 4.3, to: 3.0, dur: 16 },
    { at: rotor, move: "pullback", look: [0.3, 0.5, 0], dir: [0.55, 0.3, 0.78], from: 3.3, to: 4.4, dur: Math.max(10, end - rotor) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-plate" />
        <group position={[0, -8, 0]}><Field f={f} /></group>
        <group position={[-0.08 * S, -0.35 * S + 0.42, 0]} scale={S}>
          <Helicopter length={2.2} rotor={0} tail={f * 2.2} blur={0} livery={LIVERY} lights={k01(f, pilot, 8)} wrap={{ rotor: () => null }} />
        </group>
        <RotorHead psi={f * SPIN} tiltX={tilt} plateLit={k01(f, plate, 8)} f={f} hit={[pilot, tips, plate, rotor]} blur={0.1} servos={false} />
        <Label3D at={[0.45, 0.55, 0.2]} offset={[0.5, -0.5, 0.3]} text="swashplate" start={plate} px={58} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Plate;
