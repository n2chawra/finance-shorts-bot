// Low: "because he is only {fact2} feet up, lower than a football field is long,"
// Out on the grass by the runway edge: a red-banded height pole stands beside the jet. On "only" its mark lights level
// with the seat; on "feet" the figure writes on beside the mark; on "lower" the camera goes wide and, on "football", a
// football field rises up on end beside the jet, goalposts at its top; on "long" it towers far above the jet and the
// seat, the pole's mark low on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus } from "../../three/index";
import { HeightPole } from "../../three/daylight/r44";
import { EJECT_ALT, FieldStage, IllTag, Jet, k01, seatAt, shot } from "./props";

type P = { fig?: { height?: string } };

/** a football field (with end zones) stood on end, `k` 0..1 how far it has risen; ~110 m tall */
const FieldOnEnd: React.FC<{ k: number }> = ({ k }) => {
  const L = 110, W = 49;
  return (
    <group rotation-x={0} scale={[1, Math.max(0.001, k), 1]}>
      <mesh position={[0, L / 2, 0]} receiveShadow castShadow><boxGeometry args={[W, L, 0.4]} /><meshStandardMaterial color="#3f8a3c" roughness={0.9} /></mesh>
      {Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[0, 10 + i * 9, 0.22]}><planeGeometry args={[W, 0.5]} /><meshBasicMaterial color="#f4f4ee" /></mesh>)}
      {[5, L - 5].map((y) => <mesh key={y} position={[0, y, 0.22]}><planeGeometry args={[W, 9.6]} /><meshStandardMaterial color="#2f6fa8" roughness={0.9} /></mesh>)}
      {/* goalposts at the top end */}
      <mesh position={[0, L + 2, 0]}><boxGeometry args={[0.3, 4, 0.3]} /><meshStandardMaterial color="#f2d03a" /></mesh>
      <mesh position={[0, L + 4, 0]}><boxGeometry args={[6, 0.3, 0.3]} /><meshStandardMaterial color="#f2d03a" /></mesh>
      {[-3, 3].map((x) => <mesh key={x} position={[x, L + 7, 0]}><boxGeometry args={[0.3, 6, 0.3]} /><meshStandardMaterial color="#f2d03a" /></mesh>)}
    </group>
  );
};

const Low: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const only = m.at("only", 6);
  const feet = m.at("feet", 24);
  const football = m.at("football", 44);
  const fig = (p.beat.params as P).fig ?? {};
  const seat = seatAt(1.8);
  const lower = m.at("lower", 30);
  // medium: the jet, the seat and the whole pole beside it, the mark level with the seat; on "lower" far back so the
  // football field stood on end rises full height beside them, the jet and the mark low against it
  const keys = [
    shot(0, [8, -14, 5], [0.25, 0.08, 0.96], 85),
    shot(lower, [8, -14, 5], [0.25, 0.08, 0.96], 85),
    shot(lower + 26, [-12, 14, -8], [0.25, 0.1, 0.96], 180),
  ];
  return (
    <FieldStage f={f} alt={EJECT_ALT} slide={-150} overlay={<><IllTag /><SourceLine p={p} y={250} /></>} dof={0.02}>
      <Camera3D keys={keys} seed="v101-low" />
      <Focus at={[10, -20, 6]} range={60} />
      <Jet f={f + 340} hit={only} canopy={2.5} see={0} pull={1} rocket={1} rise={1.8} nose={0.32} />
      <group position={[16, -EJECT_ALT, 10]}>
        <HeightPole h={EJECT_ALT + 4} mark={EJECT_ALT + seat[1]} lit={k01(f, only, 10)} />
      </group>
      <FigLabel3D fig={fig.height ?? ""} caption="feet above the grass" at={[16.6, seat[1], 10.4]} start={feet - 6} count={18} px={84} />
      <group position={[-34, -EJECT_ALT, -24]} rotation-y={0.35}><FieldOnEnd k={k01(f, football, 30, (x) => 1 - Math.pow(1 - x, 3))} /></group>
    </FieldStage>
  );
};
export default Low;
