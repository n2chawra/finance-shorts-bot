// Curve: "Scientists expected radio to fly straight off into space, past the curve of the Earth."
// A slice of the Earth on a dark stage, the Atlantic along its curve (medium): "scientists": the slice turns into view;
// "expected": a beam starts from Cornwall; "radio": it leaves the ground; "straight": it runs dead straight; "space"
// (wide): it flies off past the horizon; "curve" (medium): the ocean's curve lights; "earth": the far shore sits below.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Hut, Label3D, mat, Stage3D, TECH, type V3 } from "../../three/index";
import { SPACE, k01 } from "./props";

const RR = 6, A = 0.24; // the slice's radius and each shore's angle from the top
const shore = (s: number): V3 => [s * RR * Math.sin(A), RR * Math.cos(A) - RR, 0];

const Curve: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sci = m.at("scientists", 0);
  const exp = m.at("expected", 8);
  const straight = m.at("straight", 26);
  const space = m.at("space", 40);
  const curve = m.at("curve", 52);
  const earth = m.at("earth", 62);
  const end = Math.max(m.end, earth + 16);
  const c = shore(1), n = shore(-1);
  // the tangent at Cornwall, heading west (toward -x) and up
  const tan: V3 = [-Math.cos(A), Math.sin(A), 0];
  const len = 14 * k01(f, exp, Math.max(14, space + 10 - exp), (t) => t);
  const tip: V3 = [c[0] + tan[0] * len, c[1] + 0.3 + tan[1] * len, 0];
  const keys = direct({}, [
    { at: 0, move: "orbit", center: [0, -0.4, 0], radius: 9, height: 1.2, from: -0.04, to: 0.0, dur: Math.max(10, space), fov: 40 },
    { at: space, move: "pullback", look: [-1.5, 1, 0], dir: [0.05, 0.15, 1], to: 13, dur: Math.max(10, curve - space) },
    { at: curve, move: "push", look: [0, -0.5, 0], dir: [0.05, 0.25, 1], to: 9.5, dur: Math.max(10, end - curve) },
  ]);
  const lit = k01(f, curve, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SPACE} floor={false} bloom={1} dof={0} blur={1} shadowBox={10}>
        <Camera3D keys={keys} seed="v120322-curve" />
        <group rotation-y={-0.4 * (1 - k01(f, sci, 18))}>
          {/* the slice: a thick disc of ocean and rock */}
          <mesh position={[0, -RR, 0]} rotation-x={Math.PI / 2} material={mat("clay", "#3a2e26")}><cylinderGeometry args={[RR, RR, 2, 96]} /></mesh>
          <mesh position={[0, -RR, 0]} rotation-x={Math.PI / 2} material={glow("#38e1ff", 0.08 + 0.4 * lit)}><torusGeometry args={[RR + 0.02, 0.04, 8, 160, Math.PI * 0.4]} /></mesh>
          {/* rock strata and wave lines on the slice's face, so it reads as a cut-away Earth */}
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={`s${i}`} position={[0, -RR, 1.01]} rotation-z={Math.PI / 4} material={mat("clay", i < 2 ? "#1d5a8a" : i % 2 ? "#5a4636" : "#6e5640")}>
              <torusGeometry args={[RR - 0.12 - i * 0.32, 0.05, 6, 120, Math.PI * 0.5]} />
            </mesh>
          ))}
          {/* the shores: low land at each end */}
          {[1, -1].map((s) => (
            <mesh key={s} position={shore(s)} rotation-z={-s * A} material={mat("clay", "#3f6b3a")}><boxGeometry args={[1.6, 0.25, 2.05]} /></mesh>
          ))}
          <Hut position={[c[0], c[1] + 0.12, 0]} rotation-z={-A} w={0.5} d={0.4} h={0.35} />
          <Hut position={[n[0], n[1] + 0.12, 0]} rotation-z={A} w={0.5} d={0.4} h={0.35} />
          {/* the straight beam */}
          {len > 0.05 && (
            <mesh position={[(c[0] + tip[0]) / 2, (c[1] + 0.3 + tip[1]) / 2, 0]} rotation-z={Math.atan2(tan[1], tan[0])} material={glow(TECH.amber, 0.9)}>
              <boxGeometry args={[len, 0.05, 0.05]} />
            </mesh>
          )}
          {len > 0.05 && <mesh position={tip} material={glow("#ffffff", 1)}><sphereGeometry args={[0.1, 10, 8]} /></mesh>}
          {/* the gap between the beam and the far shore */}
          {f >= earth && <mesh position={[n[0], n[1] + 1.6, 0]} material={glow("#ff4d6d", 0.6 * k01(f, earth, 8))}><boxGeometry args={[0.04, 2.6, 0.04]} /></mesh>}
        </group>
        <Label3D at={[c[0], c[1] + 0.3, 0]} offset={[0.4, -0.7, 0.3]} text="Cornwall" start={exp} end={end + 10} px={54} color={TECH.amber} align="center" />
        <Label3D at={[n[0], n[1] + 0.3, 0]} offset={[-0.3, -0.8, 0.3]} text="Newfoundland" start={exp + 6} end={end + 10} px={54} color={TECH.cyan} align="center" />
        <Label3D at={tip} offset={[0.3, 0.5, 0]} text="into space" start={space + 2} end={end + 10} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Curve;
