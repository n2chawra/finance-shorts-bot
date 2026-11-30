// Payoff: "That's up to {spin_years} turns every second, each one timed by the chip."
// Inside the spinning motor, close beside the blurred magnet, the coils flashing round it. "That's": a turn counter
// on the casing starts counting; "turns": the coils flash faster; "second" (medium): a one-second ring closes round
// the motor as the counter lands; "chip" (wide): the camera pulls back to the board, the chip pulsing; "times": each
// coil flash lines up with a pulse down its wire.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BRUSHLESS, BrushlessMotor, Camera3D, direct, FigLabel3D, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, k01 } from "./props";

type Params = { fig?: { per_second?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const thats = m.at("that's", 2);
  const up = m.at("up", 6);
  const every = m.at("every", 36);
  const turns = m.at("turns", 30);
  const second = m.at("second", 44);
  const chip = m.at("chip", 60);
  const each = m.at("each", 52);
  const times = m.at("timed", 70);
  const end = Math.max(m.end, times + 30);
  const n = BRUSHLESS.coils;
  const rate = 0.5 + 1.0 * k01(f, turns, 10);
  const idx = Math.floor(f * rate) % n;
  const sweep = k01(f, every, Math.max(8, second - every));
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, 0.4, 0], dir: [0.55, 0.35, 0.76], from: 4.4, to: 3.9, dur: Math.max(10, second), fov: 42 },
    { at: second, move: "pullback", look: [0, 0.2, 0], dir: [0.3, 0.3, 0.9], to: 4.8, dur: Math.max(8, chip - second) },
    { at: chip, move: "pullback", look: [BRUSHLESS.boardX + 0.4, 0.2, 0], dir: [-0.6, 0.35, 0.72], to: 5.8, dur: Math.max(14, end - chip) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={5} fog={{ color: "#05070f", near: 9, far: 24 }}>
        <Camera3D keys={keys} seed="v120121-payoff" />
        <group position={[0, 0.2, 0]}>
          <BrushlessMotor angle={f * 1.4} blur={1} see={0.6} board={1} chip={f >= chip ? (f % 3 === 0 ? 1 : 0.6) : 0.4}
            coil={(i) => (i === idx ? 1 : 0.4)} wire={(i) => (f >= Math.min(chip, each) && i === idx ? 1 : 0)} magnetGlow={0.8} />
          {/* the one-second ring closing round the motor */}
          <mesh rotation-y={Math.PI / 2} position={[-1.1, 0, 0]} material={glow(TECH.amber, 0.9)}>
            <torusGeometry args={[1.02, 0.025, 8, 64, Math.max(0.01, sweep) * Math.PI * 2]} />
          </mesh>
          <FigLabel3D fig={fig.per_second ?? ""} caption="turns a second" at={[0.2, 2.35, 0]} start={up} count={Math.max(14, second - up)} px={110} />
          <Label3D at={[BRUSHLESS.boardX - 0.05, 0, 0]} offset={[-0.4, -1.0, 0.4]} text="chip" start={chip + 2} px={60} color={TECH.cyan} align="center" />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
