// AllThree (turn): "And the clever part? The other two faces do the same, right now, each a stroke apart."
// The whole housing, every chamber lit in its own colour (medium). "clever": the rotor slows; "part": the rotor
// flashes; "other"/"two": the second and third faces light; "faces" (close): all three glow, blue, orange and grey;
// "same": the colours move round; "right": the plugs spark on one face; "now": the intake lights on another;
// "stroke": the camera pulls back; "apart" (wide): the three colours chase each other round the housing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, RotaryCut, Stage3D } from "../../three/index";
import { FOG, FRONT, k01, LOOK, NIGHT } from "./props";

const AllThree: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const clever = m.at("clever", 2);
  const part = m.at("part", 10);
  const other = m.at("other", 20);
  const two = m.at("two", 26);
  const faces = m.at("faces", 32);
  const same = m.at("same", 40);
  const right = m.at("right", 48);
  const now = m.at("now", 54);
  const stroke = m.at("stroke", 62);
  const apart = m.at("apart", 70);
  const end = Math.max(m.end, apart + 14);
  let angle = 4.2;
  for (let i = 0; i < f; i++) angle += i < clever ? 0.04 : i < same ? 0.012 : 0.012 + 0.04 * k01(i, same, 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: LOOK, dir: [0.25, 0.2, 0.95], from: 6.6, to: 6.2, dur: Math.max(8, faces), fov: 40 },
    { at: faces, move: "push", look: [0, -0.2, 0], dir: [0.2, 0.15, 0.97], from: 6.2, to: 4.6, dur: 14 },
    { at: stroke, move: "pullback", look: [0, -0.55, 0], dir: [0.3, 0.25, 0.92], from: 4.6, to: 8.0, dur: Math.max(12, end - stroke) },
  ]);
  const lit = f >= faces ? 3 : f >= two ? 2 : f >= other ? 1 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-all" />
        <RotaryCut f={f} hit={[part, now, apart]} angle={angle} faces={lit >= 3} follow={lit === 2 ? 1 : lit === 1 ? 2 : 0} mark={lit < 3}
          rotorLit={f >= part && f < other ? 1 : 0} chamber={0.6} spark={f >= right && f < right + 12 ? 1 : 0} intakeLit={f >= now ? 0.8 : 0} exhaustLit={f >= now ? 0.6 : 0} />
      </Stage3D>
    </Freeze>
  );
};
export default AllThree;
