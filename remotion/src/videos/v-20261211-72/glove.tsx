// A gloved hand (blue nitrile) pinching at a point: a palm and four fingers, the thumb and finger meeting at `at`.
import React from "react";
import type { V3 } from "../../three/daylight/stage";

export const Glove: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => (
  <group position={at} rotation-y={yaw} scale={s}>
    <mesh position={[0.05, 0.03, 0.0]} castShadow scale={[1.25, 0.55, 0.9]}><sphereGeometry args={[0.04, 20, 14]} /><meshStandardMaterial color="#5a8fd6" roughness={0.45} /></mesh>
    {[-0.016, -0.004, 0.008].map((dz, i) => <mesh key={i} position={[0.0, 0.02, dz + 0.0]} rotation-z={0.5} castShadow><capsuleGeometry args={[0.008, 0.04, 4, 10]} /><meshStandardMaterial color="#5a8fd6" roughness={0.45} /></mesh>)}
    <mesh position={[0.012, 0.004, 0.02]} rotation-x={0.9} rotation-z={0.3} castShadow><capsuleGeometry args={[0.009, 0.03, 4, 10]} /><meshStandardMaterial color="#5a8fd6" roughness={0.45} /></mesh>
    <mesh position={[0.11, 0.05, 0]} rotation-z={Math.PI / 2 - 0.4} castShadow><capsuleGeometry args={[0.03, 0.08, 6, 14]} /><meshStandardMaterial color="#5a8fd6" roughness={0.5} /></mesh>
    {/* the nurse's forearm in a teal scrub sleeve, running back up out of frame */}
    <mesh position={[0.3, 0.14, 0.06]} rotation-z={Math.PI / 2 - 0.45} rotation-x={0.2} castShadow><capsuleGeometry args={[0.038, 0.34, 6, 16]} /><meshStandardMaterial color="#c9906a" roughness={0.55} /></mesh>
    <mesh position={[0.5, 0.24, 0.1]} rotation-z={Math.PI / 2 - 0.45} rotation-x={0.2} castShadow><capsuleGeometry args={[0.055, 0.22, 6, 16]} /><meshStandardMaterial color="#2f8f8a" roughness={0.8} /></mesh>
  </group>
);
export default {};
