// Twistlock: "Every box has a steel casting on each corner. A twistlock sits between two, and a quarter turn of its
// cone locks them." Close on the corners of two boxes under a work lamp. "box": the upper box hangs above; "casting":
// the lower corner casting lights, labelled; "corner": the camera drifts round it; "twistlock" (extreme): a twistlock
// drops into the casting, labelled; "between": the upper box lowers onto it; "quarter": the handle swings; "turn": the
// cones turn sideways; "cone": they glow where they hook; "locks" (close): a clunk, the upper box tugs and holds.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BOX, Camera3D, Container, direct, glow, Label3D, Stage3D, TECH, Twistlock as Lock } from "../../three/index";
import { NIGHT, k01 } from "./props";

const C = Math.min(BOX.h, BOX.w) * 0.13;
const CX = BOX.l / 2 - C / 2, CZ = BOX.w / 2 - C / 2;

const TwistlockBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const casting = m.at("casting", 26);
  const corner = m.at("corner", 40);
  const twist = m.at("twistlock", 56);
  const between = m.at("between", 70);
  const quarter = m.at("quarter", 90);
  const turn = m.at("turn", 100);
  const cone = m.at("cone", 110);
  const locks = m.at("locks", 122);
  const end = Math.max(m.end, locks + 20);
  const lockY = BOX.h + 0.025 + 0.6 * (1 - k01(f, twist, 10, (t) => t * t));
  const upperY = BOX.h + 0.05 + 0.75 * (1 - k01(f, between, Math.max(10, quarter - between - 2))) + 0.03 * Math.max(0, Math.sin(Math.min(Math.PI, (f - locks) / 3))) * (f >= locks ? 1 : 0);
  const at: [number, number, number] = [CX, BOX.h, CZ];
  const keys = direct({}, [
    { at: 0, move: "push", look: [CX, BOX.h + 0.2, CZ], dir: [0.55, 0.3, 0.78], from: 2.6, to: 2.2, dur: Math.max(10, corner), fov: 38 },
    { at: corner, move: "orbit", center: [CX, BOX.h + 0.1, CZ], radius: 2.0, height: 0.5, from: 0.12, to: 0.2, dur: Math.max(10, twist - corner) },
    { at: twist, move: "push", look: [CX, BOX.h + 0.08, CZ], dir: [0.5, 0.35, 0.79], to: 1.1, dur: Math.max(10, quarter - twist) },
    { at: quarter, move: "orbit", center: [CX, BOX.h + 0.08, CZ], radius: 1.1, height: 0.3, from: 0.15, to: 0.24, dur: Math.max(10, locks - quarter) },
    { at: locks, move: "pullback", look: [CX, BOX.h + 0.1, CZ], dir: [0.5, 0.3, 0.81], to: 1.9, dur: Math.max(10, end - locks) },
  ]);
  const castLit = k01(f, casting, 8) * (1 - 0.6 * k01(f, twist, 10));
  const coneLit = k01(f, cone, 6);
  const clunk = f >= locks ? Math.max(0, 1 - (f - locks) / 10) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={3} fog={{ color: "#04070f", near: 4, far: 14 }}>
        <Camera3D keys={keys} seed="v120221-lock" />
        {/* the work lamp */}
        <mesh position={[CX + 1.4, BOX.h + 1.6, CZ + 1.2]} material={glow("#ffe2b0", 0.9)}><sphereGeometry args={[0.08, 16, 12]} /></mesh>
        <pointLight position={[CX + 1.2, BOX.h + 1.3, CZ + 1]} intensity={6} distance={6} color="#ffe2b0" />
        <Container color="#1f5fa8" corners={castLit} />
        {/* the neighbours: the row behind and the tier below, so the corner sits inside a wall of boxes */}
        <Container color="#1d8a6e" position={[0, 0, -(BOX.w + 0.04)]} />
        <Container color="#6f7a82" position={[0, BOX.h + 0.05, -(BOX.w + 0.04)]} />
        <Container color="#c85a1a" position={[0, -(BOX.h + 0.015), 0]} />
        <Container color="#6b3fa0" position={[0, -(BOX.h + 0.015), -(BOX.w + 0.04)]} />
        <Container color="#d9a21b" position={[0, 2 * (BOX.h + 0.05), -(BOX.w + 0.04)]} />
        <Container color="#b8322a" position={[0, upperY, 0]} />
        {f >= twist - 1 && <Lock position={[CX, lockY, CZ]} turn={k01(f, quarter, Math.max(8, turn - quarter + 6))} lit={coneLit} s={0.62} />}
        {clunk > 0 && (
          <mesh position={[CX, BOX.h + 0.03, CZ]} material={glow(TECH.amber, clunk)}>
            <torusGeometry args={[0.12 + 0.2 * (1 - clunk), 0.008, 8, 32]} />
          </mesh>
        )}
        <Label3D at={at} offset={[-0.35, -0.35, 0.2]} text="corner casting" start={casting + 2} end={twist} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[CX, BOX.h + 0.06, CZ]} offset={[-0.3, 0.32, 0.1]} text="twistlock" start={twist + 6} end={end + 10} px={62} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default TwistlockBeat;
