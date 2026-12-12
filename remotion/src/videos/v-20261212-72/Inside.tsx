// Inside: "पर तार धातु का है, और ठंड में धातु सिकुड़ती है।"
// A length of the conductor lying across a steel rule, its far end held in a yellow clamp, the street soft behind:
// "तार": the outer layer of strands loosens from the cut end so the layers show; "धातु": a glint runs along the
// aluminium; "ठंड": the light turns blue and frost creeps over it as the camera leans in on the cut end; "सिकुड़ती":
// the camera eases back and the cut end slides back along the rule, away from the red mark where it began.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Conductor } from "../../three/daylight/powerline";
import { camFlow, Cut, k01 } from "./props";

const L = 1.6;

/** a steel rule along x under the conductor, a tick every 5 cm (long every 10), and a red start mark at the cut end */
const Rule: React.FC<{ mark: number }> = ({ mark }) => (
  <group position={[0, -0.115, 0]}>
    <mesh receiveShadow castShadow position={[0.05, 0, 0]}><boxGeometry args={[2.0, 0.012, 0.12]} /><meshStandardMaterial color="#b7bcc1" roughness={0.3} metalness={0.85} /></mesh>
    {Array.from({ length: 39 }, (_, i) => (
      <mesh key={i} position={[-0.9 + i * 0.05, 0.0065, -0.035 + (i % 2 ? 0.012 : 0)]}><boxGeometry args={[0.006, 0.002, i % 2 ? 0.026 : 0.05]} /><meshBasicMaterial color="#23262a" /></mesh>
    ))}
    {mark > 0.01 && <mesh position={[L / 2, 0.008, 0]} scale={[1, 1, mark]}><boxGeometry args={[0.018, 0.004, 0.13]} /><meshBasicMaterial color="#e3333a" toneMapped={false} /></mesh>}
  </group>
);

/** a yellow bench clamp gripping the far end */
const Clamp: React.FC = () => (
  <group position={[-L / 2 + 0.04, 0, 0]}>
    <mesh castShadow position={[0, 0.09, 0]}><boxGeometry args={[0.1, 0.06, 0.24]} /><meshStandardMaterial color="#d6a52c" roughness={0.4} metalness={0.5} /></mesh>
    <mesh castShadow position={[0, -0.09, 0]}><boxGeometry args={[0.1, 0.06, 0.24]} /><meshStandardMaterial color="#d6a52c" roughness={0.4} metalness={0.5} /></mesh>
    <mesh castShadow position={[0, 0.17, 0]}><cylinderGeometry args={[0.012, 0.012, 0.14, 8]} /><meshStandardMaterial color="#5c6166" roughness={0.35} metalness={0.8} /></mesh>
  </group>
);

const Inside: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wire = m.at("तार", 2);
  const metal = m.at("धातु", 16);
  const cold = m.at("ठंड", 34);
  const shrink = m.at("सिकुड़ती", 50);
  const pose = camFlow(f, [
    { at: 0, pos: [2.05, 0.62, 0.95], look: [0.05, -0.02, 0], fov: 36 },
    { at: cold, pos: [1.55, 0.42, 0.62], look: [0.5, -0.02, 0], fov: 34 },
    { at: shrink, pos: [2.15, 0.7, 1.05], look: [0.25, -0.04, 0], fov: 36 },
  ], 22, 0.1);
  // a glint that travels along the strands on "धातु"
  const glint = Math.max(0, 1 - Math.abs(f - metal - 10) / 12);
  const sh = k01(f, shrink, 26);
  // the bundle shortens about the clamped far end: the cut end slides back along the rule
  const sx = 1 - 0.13 * sh;
  return (
    <Cut f={f} pose={pose} cold={k01(f, cold, 20)}>
      <Rule mark={k01(f, wire + 6, 10)} />
      <Clamp />
      <Punch f={f} hit={shrink} at={[L / 2, 0, 0]} amt={0.03}>
        <group position={[-L / 2, 0, 0]} scale={[sx, 1, 1]}>
          <group position={[L / 2, 0, 0]}>
            <Conductor peel={0.55 * k01(f, wire, 18)} glint={glint} frost={k01(f, cold, 24)} />
          </group>
        </group>
      </Punch>
    </Cut>
  );
};
export default Inside;
