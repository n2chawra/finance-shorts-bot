// Loop: "Stairs or the elevator: which do you trust? The spring is ready the moment an elevator's rope snaps."
// Back in the glass shaft at night (wide), a stairwell beside it: "stairs": the stairs light up; "elevator": the car
// glides up the shaft; "trust": both glow side by side; "spring" (medium): the camera rises to the spring; "ready": its
// ends glint by the teeth; "moment": the rope glows taut; "rope": the camera holds on it; "snaps" (close): the rope
// parts with a flash, as the Short began.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, ELEV, glow, Label3D, springShape, Stage3D, TECH } from "../../three/index";
import { NIGHT, Rig, k01, pawlY } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stairs = m.at("stairs", 2);
  const elevator = m.at("elevator", 12);
  const trust = m.at("trust", 24);
  const spring = m.at("all", 40);
  const ready = m.at("began", 50);
  const moment = m.at("moment", 60);
  const snaps = m.at("snapped", 80);
  const end = Math.max(m.end, snaps + 8);
  const carY = 1.4 + 0.022 * f;
  const py = pawlY(carY);
  const { span } = springShape(1);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-1.6, 4.4, 0], dir: [0.5, 0.15, 0.85], from: 15, to: 13.5, dur: Math.max(10, spring), fov: 40 },
    { at: spring, move: "push", look: [0, py + 0.2, 0], dir: [0.55, 0.15, 0.82], to: 6.6, dur: Math.max(10, snaps - spring) },
    { at: snaps, move: "push", look: [0, py + 0.6, 0], dir: [0.55, 0.12, 0.83], to: 7.4, dur: Math.max(8, end - snaps) },
  ]);
  const stairLit = k01(f, stairs, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#03060d", near: 10, far: 34 }}>
        <Camera3D keys={keys} seed="v120321-loop" />
        <Rig carY={carY} squeeze={1} taut={f >= moment ? k01(f, moment, 6) : 0} cut={f >= snaps ? k01(f, snaps, 6) : 0} teethLit={0.5 * k01(f, ready, 6)} teethAt={py} />
        {/* the stairwell beside the shaft: steps climbing, lit on "stairs" */}
        <group position={[-4.2, -1, 0]}>
          {Array.from({ length: 30 }, (_, i) => (
            <Block key={i} size={[1.6, 0.18, 0.45]} preset="clay" color="#3d4658" position={[0, 0.2 + i * 0.32 + Math.floor(i / 10) * 0.0, -0.6 + (i % 10) * 0.12]} />
          ))}
          <mesh position={[0, 5, -0.95]} material={glow("#ffd59a", 0.15 + 0.25 * stairLit)}><boxGeometry args={[1.8, 10, 0.04]} /></mesh>
        </group>
        {f >= trust && f < spring + 6 && [-4.2, 0].map((x, i) => (
          <mesh key={i} position={[x, carY + 1, 0.9]} material={glow(TECH.cyan, 0.25 * k01(f, trust, 6) * (1 - k01(f, spring, 6)))}><boxGeometry args={[1.9, 2.6, 0.02]} /></mesh>
        ))}
        {f >= ready && [-1, 1].map((s) => (
          <mesh key={`e${s}`} position={[s * (span + 0.14), py, 0]} material={glow(TECH.amber, 0.5 * k01(f, ready, 6))}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
        ))}
        {f >= snaps && f < snaps + 8 && <mesh position={[0, carY + ELEV.h + 0.5 + (15 - carY - ELEV.h) * 0.25, 0.1]} material={glow("#fff1c4", 1 - (f - snaps) / 8)}><sphereGeometry args={[0.3, 16, 12]} /></mesh>}
        <Label3D at={[-4.2, 3.2, 0]} offset={[0, 1.2, 0.4]} text="stairs" start={stairs + 2} end={spring} px={60} color={TECH.white} align="center" />
        <Label3D at={[0, carY + 2.6, 0]} offset={[0.9, 0.9, 0.3]} text="elevator" start={elevator + 2} end={spring} px={60} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
