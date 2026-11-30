// Push: "Why? The copper moving through the magnet's field pushes its electrons along, between the axle and the rim."
// "Why": the camera dives toward the copper; close on the disc's face between the poles, the field lines across
// it; "moving": the copper sweeps through them; "field": they brighten; "pushes" (extreme): blue electron dots start
// to drift; "electrons": a stream runs along the copper, labelled; "axle" (medium): pull back to see them run from
// the axle out to the rim; "rim": they pour out at the rim.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, Stage3D } from "../../three/index";
import { Bench, camAt, CY, Electrons, k01, POLE_X, PoleField, R, WARM } from "./Parts";

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 2);
  const field = m.at("field", 24);
  const pushes = m.at("pushes", 32);
  const electrons = m.at("electrons", 42);
  const axle = m.at("axle", 60);
  const rim = m.at("rim", 72);
  const c = camAt(f, [
    { at: 0, pos: [2.0, CY + 0.8, 3.6], look: [0.5, CY, 0], fov: 40 },
    { at: why, pos: [0.9, CY + 0.3, 2.2], look: [0.55, CY, 0], fov: 40, blend: 16 },
    { at: pushes, pos: [0.7, CY + 0.15, 1.6], look: [0.55, CY, 0], fov: 40 },
    { at: axle, pos: [0.6, CY + 0.5, 3.0], look: [0.45, CY, 0], fov: 40, blend: 18 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={1.15} dof={0} blur={0.6} shadowBox={4}>
        <Camera3D keys={keys} seed="v3022-push" />
        <Bench angle={-f * 0.2} rim={0.4} poles={0.8} contacts={0.5 + 0.5 * k01(f, rim, 8)} f={f} candles={false} />
        <PoleField k={0.6 + 0.4 * k01(f, field, 8)} f={f} />
        <Electrons f={f} k={k01(f, pushes, 10)} speed={0.006 + 0.012 * k01(f, electrons, 12)} />
        {f >= electrons && f < axle + 10 && <Label3D at={[0.5, CY + 0.12, 0.05]} offset={[-0.1, 0.25, 0.1]} text="electrons" start={electrons} px={52} color="#8cc8ff" align="center" />}
        {f >= axle && <Label3D at={[0, CY, 0.05]} offset={[-0.35, -0.35, 0.1]} text="axle" start={axle + 2} px={50} color="#fff1dc" align="center" />}
        {f >= rim && <Label3D at={[R - 0.02, CY, 0.05]} offset={[0.1, -0.45, 0.2]} text="rim" start={rim} px={50} color="#fff1dc" align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Push;
