// Intake: "Follow one face. Sweeping past the inlet, its gap grows and draws in air and fuel."
// The housing's lower right, the intake port open, blue light (medium). "Follow"/"face": one face's tip seals turn
// white and a dot marks it; "Sweeping": it sweeps up from the bottom; "inlet" (close): onto the intake port, lit;
// "gap"/"grows": the gap in front of it glows blue and widens; "draws"/"air": blue mist streams in; "fuel" (medium).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, RotaryCut, ROTARY, Stage3D } from "../../three/index";
import { BLUE, C_BOTTOM, C_RIGHT, FOG, FRONT, k01, LOOK, Stream, thetaFor } from "./props";

const Intake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const follow = m.at("follow", 2);
  const face = m.at("face", 10);
  const sweeping = m.at("sweeping", 22);
  const inlet = m.at("inlet", 34);
  const gap = m.at("gap", 44);
  const grows = m.at("grows", 50);
  const draws = m.at("draws", 58);
  const air = m.at("air", 66);
  const fuel = m.at("fuel", 76);
  const end = Math.max(m.end, fuel + 14);
  const c = C_BOTTOM + 0.15 + (C_RIGHT - C_BOTTOM - 0.15) * k01(f, sweeping, Math.max(12, fuel - sweeping));
  const angle = thetaFor(c);
  const keys = direct({}, [
    { at: 0, move: "push", look: LOOK, dir: FRONT, from: 8.2, to: 7.6, dur: Math.max(8, inlet), fov: 40 },
    { at: inlet, move: "push", look: [0.35, -0.85, 0], dir: [0.3, -0.05, 0.95], from: 7.6, to: 5.0, dur: 16 },
    { at: fuel, move: "pullback", look: [0.25, -0.5, 0], dir: FRONT, from: 5.0, to: 6.6, dur: Math.max(12, end - fuel) },
  ]);
  const mist = f >= draws ? k01(f, draws, 10) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BLUE} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-intake" />
        <RotaryCut f={f} hit={[face, air]} angle={angle} follow={0} mark={f >= follow} chamber={f >= gap ? 0.4 + 0.3 * k01(f, grows, 16) : 0} intakeLit={f >= inlet ? 1 : 0} />
        <Stream a={[0.3, -1.75, 0.1]} b={[0.55, -0.5, 0.1]} f={f} color={ROTARY.intake} k={mist} />
      </Stage3D>
    </Freeze>
  );
};
export default Intake;
