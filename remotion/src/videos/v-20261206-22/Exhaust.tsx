// Exhaust: "Then it opens onto the exhaust, and the face sweeps the burnt gas out."
// The housing's lower left, the exhaust port, grey light (medium). "Then": the orange gap cools to grey as it swings
// down the left; "opens": the port lights; "exhaust" (close): onto the port; "face": the face punches; "sweeps": it
// pushes the grey gap to the port; "burnt"/"gas": smoke curls and streams out; "out" (medium): the gap shrinks away.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, RotaryCut, ROTARY, Stage3D } from "../../three/index";
import { ASH, C_DOWN, C_LEFT, FOG, FRONT, k01, LOOK, Stream, thetaFor } from "./props";

const Exhaust: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const then = m.at("then", 0);
  const opens = m.at("opens", 8);
  const exhaust = m.at("exhaust", 18);
  const face = m.at("face", 28);
  const sweeps = m.at("sweeps", 34);
  const burnt = m.at("burnt", 42);
  const gas = m.at("gas", 48);
  const out = m.at("out", 56);
  const end = Math.max(m.end, out + 14);
  const c = C_LEFT - 0.3 + (C_DOWN - 0.12 - (C_LEFT - 0.3)) * k01(f, then, Math.max(16, out - then));
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.3, -0.4, 0], dir: [0.1, 0.12, 0.99], from: 6.6, to: 6.0, dur: Math.max(8, exhaust), fov: 40 },
    { at: exhaust, move: "push", look: [-0.3, -0.85, 0], dir: [-0.25, -0.05, 0.97], from: 6.0, to: 4.8, dur: 14 },
    { at: out, move: "pullback", look: LOOK, dir: FRONT, from: 4.8, to: 6.6, dur: Math.max(10, end - out) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ASH} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-exhaust" />
        <RotaryCut f={f} hit={[face, sweeps]} angle={thetaFor(c)} follow={0} mark chamber={0.5 * (1 - 0.6 * k01(f, out, 12))} exhaustLit={f >= opens ? 0.8 : 0} />
        <Stream a={[-0.45, -0.6, 0.1]} b={[-0.35, -1.8, 0.1]} f={f} color={ROTARY.exhaust} k={f >= burnt ? 0.5 + 0.3 * k01(f, gas, 8) : 0} r={0.08} />
      </Stage3D>
    </Freeze>
  );
};
export default Exhaust;
