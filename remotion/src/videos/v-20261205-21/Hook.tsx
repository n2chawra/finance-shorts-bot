// Hook: "Shift a manual gearbox: two gears, two speeds."
// Frame 0: the gearbox cut open on a dark stage, already turning, its stick on top (medium). "Shift": the stick rocks;
// "gearbox": its label and a bracket over the gap between the teeth;
// "gears" (close): the camera pushes in on the sleeve and the gear, both spinning; "different": two dials, one needle
// high, one low; "lock": a bracket flashes across the gap between the two rings of teeth; "shift" (medium): the stick rocks.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GEARBOX, GearboxCut, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, DIR_MED, Dials, FAST, FOG, k01, LOOK_MED, SHAFT, TEETH } from "./props";

export const OPEN_FROM = 6.4;
const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const box = m.at("gearbox", 8);
  const gears = m.at("gears", 26);
  const diff = m.at("speeds", 70);
  const lock = m.at("gearbox", 20);
  const shift = m.at("shift", 6);
  const end = Math.max(m.end, diff + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: LOOK_MED, dir: DIR_MED, from: OPEN_FROM, to: 6.0, dur: Math.max(8, gears), fov: 40 },
    { at: gears, move: "push", look: TEETH, dir: [0.5, 0.25, 0.83], from: 6.0, to: 3.8, dur: 22 },
    { at: diff, move: "pullback", look: LOOK_MED, dir: DIR_MED, from: 3.8, to: 6.4, dur: Math.max(12, end - diff) },
  ]);
  const flash = f >= lock && f < diff ? 1 - k01(f, lock + 10, 30) : 0;
  const stick = 0.22 * k01(f, shift, 10) - 0.08 * k01(f, shift + 12, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0521-hook" />
        <GearboxCut f={f} hit={[box, gears, lock]} slide={0.14} shaft={f * SHAFT} gear={f * FAST} ring stick={stick} stickLit={k01(f, shift, 6) * (1 - k01(f, shift + 20, 10))}
          sleeveLit={f >= gears && f < diff ? 0.5 : 0} dogLit={f >= gears && f < diff ? 0.5 : 0} litColor={TECH.cyan} />
        <Dials gear={0.82} sleeve={0.42} show={k01(f, gears + 8, 10)} at={[0.6, 2.6, 0.9]} />
        {flash > 0.05 && (
          <mesh position={[0.3, GEARBOX.teethR + 0.2, 0.3]} rotation-z={Math.PI / 2} material={glow(TECH.amber, Math.round(flash * 10) / 10)}>
            <boxGeometry args={[0.05, 0.42, 0.05]} />
          </mesh>
        )}
        <Label3D at={[-1.1, -0.9, 0.9]} offset={[0, -0.5, 0.2]} text="manual gearbox" start={box} end={gears + 4} px={60} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
