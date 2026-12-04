// Rise: "No motors either: the ship simply floats up on it, until the gate ahead swings open."
// Inside the filling chamber, level with the hull (close). "pumps"/"motors": crossed-out signs flick on; "ship": the hull
// rises past the wet marks; "floats" (medium): the camera rises with it; "until": the water stops at the top; "gate":
// the gate ahead splits; "swings": its leaves swing open.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, LOCK, Stage3D, TECH } from "../../three/index";
import { DAWN, FOG, Flight, k01, Ship } from "./props";

const Rise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const motors = m.at("motors", 14);
  const ship = m.at("ship", 26);
  const floats = m.at("floats", 40);
  const until = m.at("until", 56);
  const gate = m.at("gate", 66);
  const swings = m.at("swings", 72);
  const end = Math.max(m.end, swings + 20);
  const level = 0.6 + 0.4 * k01(f, 0, Math.max(20, until));
  const keys = direct({}, [
    { at: 0, move: "push", look: [3.5, 0.6, 0], dir: [-0.55, 0.15, 0.82], from: 5.8, to: 5.4, dur: Math.max(10, floats), fov: 42 },
    { at: floats, move: "push", look: [5.5, 1.2, 0], dir: [-0.6, 0.35, 0.72], to: 8, dur: Math.max(10, gate - floats) },
    { at: gate, move: "push", look: [8.8, 1.2, 0], dir: [-0.75, 0.4, 0.53], to: 7.5, dur: Math.max(12, end - gate) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={20} fog={FOG}>
        <Camera3D keys={keys} seed="v120422-rise" />
        <Flight levels={[level, 0, 1]} gates={[0, k01(f, swings, 18), 0, 0]} flow={[1 - k01(f, until, 10), 0, 0]} culvert={[1 - k01(f, until, 10), 0, 0]} open={1} f={f} hills={false} />
        <Ship x={4.6} level={level * LOCK.H} f={f} hit={[ship, until]} />
        <Label3D at={[6.6, LOCK.H + 0.4, -LOCK.W / 2]} offset={[0.3, 0.9, 0.4]} text="no motors" start={motors} px={60} color={TECH.pink} align="center" />
        <Label3D at={[9, LOCK.H + 0.3, 0]} offset={[0.2, 1.0, 0.4]} text="gate opens" start={gate + 2} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Rise;
