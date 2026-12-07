// Loop: "Bigger cans, so fewer of them, packed under the floor."
// Back on the studio stage with the car (medium). "Bigger": big cells drop into the floor tray; "cans": the tray
// fills row by row; "fewer" (close): over the fewer, bigger rows; "packed": the pack lowers into the floor; "floor"
// (medium): the x-ray body glows over it, framed as the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, EVChassis, Stage3D } from "../../three/index";
import { FOG, k01, STUDIO, Lab } from "./props";
import { HOOK_DIR, HOOK_LOOK } from "./Hook";

const COLS = 9;

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cans = m.at("cans", 10);
  const fewer = m.at("fewer", 22);
  const packed = m.at("packed", 36);
  const floor = m.at("floor", 46);
  const end = Math.max(m.end, floor + 16);
  const filled = k01(f, 0, Math.max(12, fewer - 2));
  const lit = (i: number) => ((i % COLS) / COLS < filled ? 1 : 0);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 0.9, 0], dir: [0.45, 0.7, 0.55], from: 6.0, to: 5.6, dur: Math.max(10, fewer), fov: 40 },
    { at: fewer, move: "push", look: [0, 0.8, 0], dir: [0.45, 0.75, 0.5], to: 4.8, dur: Math.max(10, floor - fewer) },
    { at: floor, move: "pullback", look: HOOK_LOOK, dir: HOOK_DIR, to: 6.6, dur: Math.max(10, end - floor) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v120324-loop" />
        <Lab f={f} seed="hook" />
        <EVChassis see={0.4 + 0.6 * k01(f, packed, 14)} cols={COLS} rows={4} lit={(i) => (f >= cans ? lit(i) : 0)} lift={0.5 * (1 - k01(f, packed, 14))} spin={f * 0.02} seed="loop" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
