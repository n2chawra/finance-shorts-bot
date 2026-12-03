// Hook: "Hair-thin glass carried phone calls under the Atlantic."
// Frame 0: close on the TAT-Eight cable on the dark seabed, red flashes already racing along its glowing glass seam.
// "glass": its label writes on; "carried": a burst races past; "calls" (medium): a phone-calls tag; "whole": the camera
// rises; "Atlantic" (wide): it pulls back over the whole run of cable.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, SeaFloor, Stage3D, SubseaCable, TECH } from "../../three/index";
import { Flecks, SEA_BACK, SEA_FOG, k01 } from "./props";

export const HOOK_LOOK: [number, number, number] = [0.6, 0.25, 0];
export const HOOK_DIR: [number, number, number] = [0.45, 0.3, 0.84];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const glass = m.at("glass", 2);
  const carried = m.at("carried", 40);
  const calls = m.at("calls", 52);
  const whole = m.at("under", 64);
  const atlantic = m.at("atlantic", 84);
  const end = Math.max(m.end, atlantic + 20);
  const burst = k01(f, carried, 4) * (1 - k01(f, carried + 18, 10));
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 2.9, to: 2.6, dur: Math.max(10, calls), fov: 40 },
    { at: calls, move: "pullback", look: [1.4, 0.4, 0], dir: [0.4, 0.35, 0.85], to: 4.2, dur: Math.max(10, atlantic - calls) },
    { at: atlantic, move: "pullback", look: [3.0, 0.4, 0], dir: [0.3, 0.38, 0.88], to: 7.0, dur: Math.max(14, end - atlantic) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SEA_BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={8} fog={SEA_FOG}>
        <Camera3D keys={keys} seed="v120323-hook" />
        <SeaFloor seed="hook" />
        <SubseaCable x0={-20} x1={24} f={f} speed={0.16 + 0.25 * burst} pulse={1} gap={0.8 - 0.3 * burst} />
        <Flecks f={f} seed="hook" />
        <Label3D at={[0.4, 0.45, 0]} offset={[0.05, 0.3, 0]} text="hair-thin glass" start={glass} end={whole + 4} px={62} color={TECH.white} align="center" />
        <Label3D at={[1.6, 0.45, 0]} offset={[0.05, 0.3, 0]} text="phone calls" start={calls} end={atlantic + 30} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[4.0, 0.45, 0]} offset={[0.05, 0.5, 0]} text="under the Atlantic" start={atlantic} px={58} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
