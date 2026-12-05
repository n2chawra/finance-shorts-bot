// Hook: "No wings: so how does a Bell helicopter turn?"
// Frame 0: a white Bell helicopter hovering low over a dark field at night, rotor a blur (medium). "wings": a red
// cross where wings would be; "rudder": a cross over its tail; "Bell" (wide): its name, the camera pulls back to the
// whole helicopter; "turn" (medium): its rotor disc tips forward and it slides after it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Cross, Field, FOG, Heli, HOVER, k01 } from "./props";

export const OPEN_LOOK: [number, number, number] = [0.1, 1.55, 0];
export const OPEN_DIR: [number, number, number] = [0.84, 0.24, 0.48];
export const OPEN_FROM = 2.9;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wings = m.at("wings", 6);
  const rudder = m.at("helicopter", 40);
  const how = m.at("how", 26);
  const bell = m.at("bell", 60);
  const turn = m.at("turn", 90);
  const end = Math.max(m.end, turn + 20);
  const lean = k01(f, turn, 14);
  const keys = direct({}, [
    { at: 0, move: "push", look: OPEN_LOOK, dir: OPEN_DIR, from: OPEN_FROM, to: 2.75, dur: Math.max(8, bell), fov: 40 },
    { at: bell, move: "pullback", look: [0.0, 1.6, 0], dir: [0.8, 0.26, 0.54], from: 2.75, to: 3.6, dur: Math.max(10, turn - bell) },
    { at: turn, move: "push", look: [0.8, 1.5, 0], dir: [0.84, 0.24, 0.48], from: 3.6, to: 3.1, dur: Math.max(10, end - turn) },
  ]);
  const xw = k01(f, wings, 8) * (1 - k01(f, bell, 10));
  const xr = k01(f, rudder, 8) * (1 - k01(f, bell, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-hook" />
        <Field f={f} />
        <Heli f={f} hit={[wings, how, rudder, bell, turn]} pitch={0.18 * lean} x={0.9 * lean} ring={0.4 + 0.5 * k01(f, turn, 6)} />
        <Cross at={[0.1, HOVER[1] + 0.1, 0.6]} k={xw} />
        <Cross at={[-1.45, HOVER[1] + 0.3, 0.1]} k={xr} s={0.45} />
        <Label3D at={[0, HOVER[1] - 0.4, 0]} offset={[0, -0.7, 0.2]} text="Bell helicopter" start={bell} end={turn + 8} px={60} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
