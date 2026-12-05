// Rods: "Rods ride on that plate, one for each of its {fact1} blades."
// Close round the rotor head, the plate tipped (close). "Rods": the pitch rods light; "ride": they rise and fall as they
// go round; "plate": its rim glows; "each" (medium): each rod's top lights at its blade; "blades": the count on the hub cap.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, RotorHead, Stage3D } from "../../three/index";
import { BACK, FOG, k01, SPIN } from "./props";

type Params = { fig?: { blades?: string } };

const Rods: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const rods = m.at("rods", 4);
  const ride = m.at("ride", 14);
  const plate = m.at("plate", 30);
  const each = m.at("each", 50);
  const blades = m.at("blades", 80);
  const end = Math.max(m.end, blades + 20);
  const keys = direct({}, [
    { at: 0, move: "orbit", center: [0, 0.9, 0], radius: 2.6, height: 1.4, from: 0.4, to: 0.9, dur: Math.max(10, each) },
    { at: each, move: "pullback", look: [0, 1.0, 0], dir: [0.4, 0.45, 0.8], from: 3.0, to: 4.4, dur: Math.max(12, end - each) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG} overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v0522-rods" />
        <RotorHead psi={f * SPIN * 0.7} tiltX={-0.22} rodLit={k01(f, rods, 8)} plateLit={f >= plate && f < each ? 0.8 : 0}
          f={f} hit={[rods, ride, plate, each]} bladeR={2.2} />
        {f >= blades && <FigLabel3D fig={fig.blades ?? ""} caption="blades" at={[0, 2.1, 0]} start={blades} count={10} px={110} />}
      </Stage3D>
    </Freeze>
  );
};
export default Rods;
