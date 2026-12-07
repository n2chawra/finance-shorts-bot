// Squeeze: "Turning on, the gap shrinks, squeezing that mix up against the wall."
// The housing's top under the spark plugs (medium). "Turning": the rotor carries the blue gap up the right side;
// "gap": it glows cyan; "shrinks": it narrows; "squeezing" (close): onto the sliver under the plugs; "mix": brighter;
// "wall": the face presses close to the wall.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, RotaryCut, Stage3D } from "../../three/index";
import { BLUE, C_RIGHT, C_TOP, FOG, k01, thetaFor } from "./props";

const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const turning = m.at("turning", 0);
  const gap = m.at("gap", 10);
  const shrinks = m.at("shrinks", 16);
  const squeezing = m.at("squeezing", 26);
  const mix = m.at("mix", 38);
  const wall = m.at("wall", 48);
  const end = Math.max(m.end, wall + 14);
  const c = C_RIGHT + (C_TOP - C_RIGHT) * k01(f, turning, Math.max(12, wall - turning));
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.2, -0.1, 0], dir: [0.35, 0.18, 0.92], from: 6.4, to: 6.0, dur: Math.max(8, squeezing), fov: 40 },
    { at: squeezing, move: "push", look: [0, 0.45, 0], dir: [0.2, 0.25, 0.95], from: 6.0, to: 3.4, dur: 16 },
    { at: wall, move: "push", look: [0, 0.4, 0], dir: [0.15, 0.22, 0.96], from: 3.4, to: 3.2, dur: Math.max(10, end - wall) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#0a1d26", bottom: "#02070a", glow: "rgba(56,225,255,0.16)" }} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-squeeze" />
        <RotaryCut f={f} hit={[gap, shrinks, mix]} angle={thetaFor(c)} follow={0} mark chamber={0.5 + 0.4 * k01(f, mix, 10)} />
      </Stage3D>
    </Freeze>
  );
};
export default Squeeze;
