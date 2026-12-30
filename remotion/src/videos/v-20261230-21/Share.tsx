// Share: "Know someone who swears he'd stay with a burning jet? After one pull, he's just a passenger."
// Under the main chute high over the grey sea. "swears": the pilot swings round under his chute toward the smoke on the
// horizon. "burning": the camera turns to the empty jet far off, trailing fire and smoke down toward the sea. "pull":
// the yellow handle, still in his glove's reach on its cable, swings from his harness. "passenger": back on the pilot,
// arms at his sides, carried down under the canopy.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Plume } from "../../three/daylight/rocket";
import { Chute, Fighter, Glow, Pilot, Puff } from "../../three/daylight/ejection";
import { Sea, add, camFlow, k01, mix } from "./props";
import type { V3 } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const swears = m.at("swears", 24);
  const burning = m.at("burning", 70);
  const pull = m.at("pull", 101);
  const passenger = m.at("passenger", 132);
  const P: V3 = [0.03 * f, 28 - 0.06 * f, 0];
  // the empty jet far off, diving into the sea
  const jetAt = (t: number): V3 => [26 + 0.3 * t, Math.max(0.5, 30 - 0.2 * t), -36];
  const J = jetAt(f);
  const turn = -0.5 * k01(f, swears, 30);
  const pose = camFlow(f, [
    { at: 0, pos: add(P, [4.5, 2.2, 8.5]), look: add(P, [0, 2.2, 0]), fov: 46 },
    { at: burning, pos: add(P, [-17, 1, 9]), look: mix(add(P, [0, 1.5, 0]), [50, 14, -36], 0.28), fov: 48, glide: 26 },
    { at: passenger, pos: add(P, [3.2, 1.4, 5.6]), look: add(P, [0, 1.3, 0]), fov: 44, glide: 20 },
  ], 22, 0.1);
  const swing = Math.sin((f - pull) * 0.22) * 0.55 * k01(f, pull, 6) + 0.15 * Math.sin(f * 0.1);
  return (
    <Sea f={f} pose={pose} spray={0} speed={0.2} focus={f < burning || f > passenger ? add(P, [0, 0.8, 0]) : null}>
      <group position={P} rotation-y={turn} rotation-z={Math.sin(f * 0.08) * 0.07}>
        <Pilot detail hang={1} />
        {/* the firing handle on its cable from his harness, swinging */}
        <group position={[0.18, 0.12, 0.1]} rotation-z={swing} scale={1.5}>
          <mesh position={[0, -0.17, 0]}><cylinderGeometry args={[0.006, 0.006, 0.34, 6]} /><meshStandardMaterial color="#2a2a2a" roughness={0.6} /></mesh>
          {f > pull && <Glow at={[0, -0.36, 0.02]} s={0.4 + 0.05 * Math.sin(f * 0.5)} color="#ffd23a" o={0.85 * k01(f, pull, 6)} />}
          <Punch f={f} hit={pull} at={[0, -0.36, 0]} amt={0.3}>
            <mesh position={[0, -0.36, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.07, 0.016, 8, 20]} /><meshStandardMaterial color="#f4c21a" roughness={0.5} /></mesh>
            {[0.05, -0.05].map((x) => <mesh key={x} position={[x, -0.36, 0]}><boxGeometry args={[0.02, 0.035, 0.035]} /><meshStandardMaterial color="#111111" roughness={0.5} /></mesh>)}
          </Punch>
        </group>
        <group position={[-0.1, 4.5, 0]}><Chute open={1} r={3.0} to={[0.05, -3.45, 0]} f={f} /></group>
      </group>
      {/* the jet: tipped nose-down, fire at its back, a smoke trail behind it */}
      <group position={J} rotation-z={-0.35} rotation-y={0.4}>
        <Fighter f={f} plain shatter={1} />
        <group position={[-6.8, 1.35, 0]} rotation-z={-Math.PI / 2}><Plume f={f} k={0.9} r={0.6} len={6} seed="sh-fire" /></group>
        <Glow at={[-6, 1.4, 0]} s={6 + Math.sin(f * 0.7)} color="#ff7a2a" o={0.85} />
      </group>
      {Array.from({ length: 10 }, (_, i) => { const d = 4 + i * 4.5; return <Puff key={i} at={add(jetAt(f - d), [-4 - d * 0.1, 3, 0])} k={d} color="#55575a" s={2.4 + d * 0.06} seed={`shs${i}`} />; })}
    </Sea>
  );
};
export default Share;
