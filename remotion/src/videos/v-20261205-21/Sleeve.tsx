// Sleeve: "So why don't they grind? Push the stick, and a sleeve slides toward the spinning gear."
// Inside the gearbox under the fork (medium). "grind": a red flicker over the teeth; "Push": the stick tips;
// "stick": its foot swings the fork; "sleeve" (close): the sleeve lights and is labelled; "slides": it slides along the
// shaft toward the gear; "spinning" (medium): the gear spins on at its own speed, lit amber.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GearboxCut, Label3D, sleeveX, Stage3D, TECH } from "../../three/index";
import { BACK, DIR_MED, FAST, FOG, k01, LOOK_MED, SHAFT } from "./props";

const Sleeve: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const grind = m.at("grind", 18);
  const push = m.at("push", 40);
  const stickW = m.at("stick", 50);
  const sleeve = m.at("sleeve", 70);
  const slides = m.at("slides", 84);
  const spin = m.at("spinning", 110);
  const end = Math.max(m.end, spin + 20);
  const slide = 0.14 + 0.32 * k01(f, slides, 30);
  const sx = sleeveX(slide);
  const keys = direct({}, [
    { at: 0, move: "push", look: LOOK_MED, dir: DIR_MED, from: 6.4, to: 6.0, dur: Math.max(8, sleeve), fov: 40 },
    { at: sleeve, move: "push", look: [sx + 0.1, 0.4, 0], dir: [0.35, 0.3, 0.89], from: 6.0, to: 3.6, dur: 18 },
    { at: spin, move: "pullback", look: [0.7, 0.4, 0], dir: [0.55, 0.3, 0.78], from: 3.6, to: 5.4, dur: Math.max(12, end - spin) },
  ]);
  const red = f >= grind && f < push ? (Math.floor(f / 3) % 2 ? 0.8 : 0.3) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0521-sleeve" />
        <GearboxCut f={f} hit={[push, sleeve, spin]} slide={slide} shaft={f * SHAFT} gear={f * FAST} stick={0.25 * k01(f, push, 12)} stickLit={k01(f, push, 6) * (1 - k01(f, stickW + 10, 10))}
          forkLit={k01(f, stickW, 8) * (1 - k01(f, slides + 30, 10))}
          sleeveLit={red > 0 ? red : f >= sleeve ? 0.6 : 0} dogLit={red > 0 ? red : f >= spin ? 0.7 : 0}
          litColor={red > 0 ? "#ff4d3d" : f >= spin ? TECH.amber : TECH.cyan} />
        <Label3D at={[sx, -0.7, 0.4]} offset={[-0.2, -0.6, 0.3]} text="sliding sleeve" start={sleeve} end={spin + 2} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[1.0, -1.0, 0.4]} offset={[0.2, -0.5, 0.3]} text="spinning gear" start={spin} px={58} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Sleeve;
