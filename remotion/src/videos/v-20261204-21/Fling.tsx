// Fling: "Its blades fling the air straight back, and that shoves the whole engine forward."
// The engine from the side, its skin turned to glass (medium). "blades": they light; "air": a cloud of dots pulled into
// the intake; "fling" (wide): the dots shoot out behind; "shoves": a push arrow grows from the nose; "whole": the
// engine nudges forward; "forward" (medium): the arrow pulses.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, EngineAir, Label3D, PushArrow3D, Stage3D, TECH } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing } from "./props";

export const SIDE: [number, number, number] = [-0.35, 0.3, 0.89];

const Fling: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const blades = m.at("blades", 2);
  const air = m.at("air", 14);
  const fling = m.at("fling", 8);
  const shoves = m.at("shoving", 44);
  const shoving = shoves;
  const whole = m.at("whole", 54);
  const forward = m.at("forward", 62);
  const end = Math.max(m.end, forward + 20);
  const nudge = 0.25 * k01(f, whole, 14);
  const speed = 0.03 + 0.07 * k01(f, fling, 8);
  const pulse = f >= forward ? 1 + 0.15 * Math.sin((f - forward) * 0.5) : 1;
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.2, EY + 0.2, 0], dir: SIDE, from: 9.6, to: 9.0, dur: Math.max(10, fling), fov: 42 },
    { at: fling, move: "pullback", look: [1.6, EY + 0.3, 0], dir: SIDE, to: 11.5, dur: Math.max(14, forward - fling) },
    { at: forward, move: "push", look: [0.4, EY + 0.2, 0], dir: SIDE, to: 9.2, dur: Math.max(12, end - forward) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={12} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-fling" />
        <Apron f={f} seed="fling" />
        <group position={[-nudge, 0, 0]}>
          <OnWing spin={f * 0.2} open={1} openCore={0} fan={k01(f, blades, 8)} f={f} hit={[fling, shoving]} wing={false} />
          <group position={[0, EY, 0]}>
            <EngineAir f={f} speed={speed} n={320} core={false} k={0.35 + 0.65 * k01(f, air, 12)} size={0.07} x0={-2.5} x1={6} seed="fl" />
            <group scale={[pulse, pulse, pulse]}>
              <PushArrow3D at={[-0.6, 1.7, 0]} len={1.8} k={k01(f, shoves, 14)} dir={-1} color={TECH.amber} />
            </group>
          </group>
        </group>
        <Label3D at={[-0.6, EY + 1.7, 0]} offset={[-0.4, 0.6, 0]} text="push" start={shoves + 6} px={58} color={TECH.amber} align="center" />
        <Label3D at={[4.5, EY + 0.6, 0]} offset={[0.2, 0.9, 0]} text="air flung back" start={fling + 6} end={shoves} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Fling;
