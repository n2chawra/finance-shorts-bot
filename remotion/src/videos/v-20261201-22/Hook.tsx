// Hook: "This cable on the Atlantic floor carried phone calls across an ocean as flashes of light."
// Frame 0: the dark seabed, the TAT-8 cable already carrying red flashes (medium, low over the sand). "cable": its
// name writes on; "floor": flecks drift as the camera tracks; "calls": a phone-calls tag; "ocean" (wide): the camera
// rises over the whole run of cable; "flashes": a burst races past; "light" (close): the camera dips onto a flash.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, SeaFloor, Stage3D, SubseaCable, TECH } from "../../three/index";
import { Flecks, SEA_BACK, SEA_FOG, k01 } from "./props";

export const HOOK_LOOK: [number, number, number] = [0.5, 0.3, 0];
export const HOOK_DIR: [number, number, number] = [0.5, 0.16, 0.85];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cable = m.at("cable", 6);
  const calls = m.at("calls", 30);
  const ocean = m.at("atlantic", 48);
  const flashes = m.at("light", 60) - 8;
  const light = m.at("light", 72);
  const end = Math.max(m.end, light + 20);
  const burst = k01(f, flashes, 4) * (1 - k01(f, flashes + 16, 10));
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 2.6, to: 2.2, dur: Math.max(10, ocean), fov: 40 },
    { at: ocean, move: "pullback", look: [2.5, 0.3, 0], dir: [0.3, 0.3, 0.9], to: 6.0, dur: Math.max(10, light - ocean) },
    { at: light, move: "push", look: [3.0, 0.4, 0], dir: [0.4, 0.2, 0.89], to: 2.8, dur: Math.max(10, end - light) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SEA_BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={8} fog={SEA_FOG}>
        <Camera3D keys={keys} seed="v120122-hook" />
        <SeaFloor seed="hook" />
        <SubseaCable x0={-20} x1={24} f={f} speed={0.16 + 0.25 * burst} pulse={1} gap={0.8 - 0.3 * burst} />
        <Flecks f={f} seed="hook" />
        <Label3D at={[0.3, 0.45, 0]} offset={[0.05, 0.22, 0]} text="TAT-Eight cable" sub="first fibre across an ocean" start={-20} end={ocean + 4} px={60} color={TECH.white} align="center" />
        <Label3D at={[1.6, 0.45, 0]} offset={[0.05, 0.25, 0]} text="phone calls" start={calls} end={ocean + 4} px={58} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
