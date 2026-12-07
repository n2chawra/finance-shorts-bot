// Shaft: "The turbine turns a shaft running forward, back to the fan."
// Close on the turbine; "shaft": the shaft lights from the turbine end; "running" (medium): a light runs forward along
// it, the camera following; "forward": it reaches the core's front; "fan" (wide): the hub lights and the fan turns.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing } from "./props";

const Shaft: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shaft = m.at("shaft", 12);
  const running = m.at("running", 20);
  const forward = m.at("forward", 32);
  const fanW = m.at("fan", 46);
  const end = Math.max(m.end, fanW + 24);
  const run = k01(f, running, Math.max(10, fanW - running));
  const x = 2.8 - 2.9 * run;
  const spin = f * 0.08 + k01(f, fanW, 10) * (f - fanW) * 0.12;
  const keys = direct({}, [
    { at: 0, move: "push", look: [2.6, EY, 0], dir: [0.3, 0.25, 0.92], from: 3.0, to: 2.8, dur: Math.max(10, running), fov: 42 },
    { at: running, move: "push", look: [1.2, EY, 0], dir: [0.1, 0.28, 0.95], to: 4.6, dur: Math.max(12, fanW - running) },
    { at: fanW, move: "pullback", look: [0.6, EY + 0.2, 0], dir: [-0.3, 0.25, 0.92], to: 6.8, dur: Math.max(12, end - fanW) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.3} dof={0} blur={1} shadowBox={10} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-shaft" />
        <Apron f={f} seed="shaft" />
        <OnWing spin={spin} open={1} openCore={1} turbine={0.8} fire={0.5} shaft={k01(f, shaft, 8)} fan={k01(f, fanW, 8)} f={f} hit={[shaft, fanW]} wing={false} />
        {f >= running && run < 1 && (
          <mesh position={[x, EY, 0]} material={glow(TECH.lime, 1)}><sphereGeometry args={[0.09, 16, 12]} /></mesh>
        )}
        <Label3D at={[1.6, EY, 0]} offset={[0.2, -0.9, 0.3]} text="shaft" start={shaft + 2} px={60} color={TECH.lime} align="center" />
        <Label3D at={[2.6, EY + 0.3, 0]} offset={[0.3, 0.9, 0.2]} text="turbine" start={0} end={running} px={56} color={TECH.white} align="center" />
        <Label3D at={[0.05, EY + 0.8, 0]} offset={[-0.4, 0.8, 0.2]} text="fan" start={fanW + 2} px={60} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Shaft;
