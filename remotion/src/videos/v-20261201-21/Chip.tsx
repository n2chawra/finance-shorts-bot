// Chip: "Dyson swaps the brushes for a chip. It switches the current from coil to coil, and each coil pulls the magnet
// round to the next." The Dyson motor's back end, its round board and chip wired to the coil ring (medium). "swaps":
// two ghost carbon brushes shrink away as the board slides in; "chip" (close): the chip lights, labelled; "switches":
// a pulse runs down one wire; "coil" (medium): coils light one after another round the ring; "pulls": the magnet
// swings to the lit coil; "next": the next coil lights ahead and the magnet chases it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BRUSHLESS, BrushlessMotor, Camera3D, coilAngle, direct, glow, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { BACK, k01 } from "./props";

const STEP = 9; // frames per coil once the chip is switching

const Chip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const swaps = m.at("swaps", 10);
  const chip = m.at("chip", 26);
  const switches = m.at("switches", 38);
  const coil = m.at("coil", 60);
  const pulls = m.at("pulling", 90);
  const magnetW = m.at("magnet", 100);
  const next = m.at("next", 110);
  const end = Math.max(m.end, next + 24);
  const n = BRUSHLESS.coils;
  // before "coil": the chip feeds coil 0 only; after: one coil every STEP frames, the magnet trailing it
  const run = Math.max(0, f - coil) / STEP;
  const idx = f < coil ? 0 : Math.floor(run) % n;
  const lag = f < coil ? 0.5 * (1 - k01(f, switches + 6, 14)) : 0.45 * (1 - (run % 1));
  const angle = (f < coil ? 0 : run * ((Math.PI * 2) / n)) + coilAngle(0) - lag;
  const board = k01(f, swaps, 14, (t) => 1 - (1 - t) * (1 - t));
  const wireOn = (i: number) => (f >= switches && i === idx ? 1 : 0);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.4, 0.3, 0], dir: [-0.4, 0.35, 0.85], from: 5.6, to: 5.1, dur: Math.max(8, chip), fov: 40 },
    { at: chip, move: "push", look: [BRUSHLESS.boardX, 0.3, 0], dir: [-0.5, 0.3, 0.81], to: 3.0, dur: Math.max(10, coil - chip) },
    { at: coil, move: "pullback", look: [-0.3, 0.3, 0], dir: [-0.3, 0.4, 0.87], to: 4.8, dur: Math.max(12, end - coil) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={5} fog={{ color: "#05070f", near: 9, far: 24 }}>
        <Camera3D keys={keys} seed="v120121-chip" />
        <group position={[0, 0.3, 0]}>
          <BrushlessMotor angle={angle} see={0.2} fan={false} board={Math.max(0.02, board)} chip={f >= chip ? 0.6 + 0.4 * (f >= switches && (f - switches) % STEP < 4 ? 1 : 0) : 0}
            wire={wireOn} coil={(i) => (f >= switches && i === idx ? 1 : 0.1)} magnetGlow={0.55 + 0.45 * k01(f, magnetW, 8)} />
          {/* the old brushes, fading out where the board slides in */}
          {board < 0.98 && [1, -1].map((s) => (
            <mesh key={s} position={[BRUSHLESS.boardX - 0.3, s * 0.45, 0]} scale={1 - board} material={board > 0.3 ? glow("#ff7a2e", 0.5) : mat("clay", "#2c2c33")}>
              <boxGeometry args={[0.2, 0.4, 0.2]} />
            </mesh>
          ))}
          <Label3D at={[BRUSHLESS.boardX - 0.1, 0, 0]} offset={[-0.2, -1.1, 0.4]} text="chip" start={chip + 2} end={coil + 8} px={62} color={TECH.cyan} align="center" />
          <Label3D at={[0, 0.75, 0.2]} offset={[0.2, 0.9, 0.3]} text="lit coil pulls the magnet" start={pulls} px={54} color={TECH.amber} align="center" />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Chip;
