// Share: "लद्दाख का सपना देखने वाले बाइकर दोस्त को, तब तक बर्फ़ पिघलने का इंतज़ार है।" (loop into the hook)
// "लद्दाख" wide: below the pass a line of trucks and a rider beside his loaded motorbike wait at a lowered barrier, snow
// falling; "बाइकर" the rider stamps his feet and looks up the road; "तब" the camera rises to the snow cutter working above;
// "बर्फ़" close: snow slides onto the cleared road again, as in the first frame; "पिघलने" the wall drips in the low sun but stands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Person } from "../../three/daylight/models";
import { Truck, PAINTS } from "../../three/daylight/zojila";
import { A, Barrier, Mountain, QUEUE_K, World, glide, k01, roadAt, view, type V3 } from "./world";

const Bike: React.FC<{ at: V3; yaw: number }> = ({ at, yaw }) => (
  <group position={at} rotation-y={yaw}>
    {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.33, 0]}><torusGeometry args={[0.3, 0.07, 10, 24]} /><meshStandardMaterial color="#1b1b1b" roughness={0.8} /></mesh>)}
    {[-0.7, 0.7].map((x) => <mesh key={`h${x}`} position={[x, 0.33, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.08, 0.08, 0.1, 10]} /><meshStandardMaterial color="#9aa0a6" metalness={0.8} /></mesh>)}
    <mesh position={[0, 0.62, 0]}><boxGeometry args={[1.1, 0.28, 0.3]} /><meshStandardMaterial color="#2d2f33" metalness={0.5} roughness={0.4} /></mesh>
    <mesh position={[0.15, 0.82, 0]}><boxGeometry args={[0.5, 0.22, 0.38]} /><meshStandardMaterial color="#8c1d18" metalness={0.3} roughness={0.35} /></mesh>
    <mesh position={[-0.25, 0.86, 0]}><boxGeometry args={[0.6, 0.1, 0.3]} /><meshStandardMaterial color="#1a1a1a" roughness={0.7} /></mesh>
    <mesh position={[-0.75, 0.98, 0]}><boxGeometry args={[0.5, 0.42, 0.62]} /><meshStandardMaterial color="#3e5b3a" roughness={0.9} /></mesh>
    <mesh position={[0.62, 0.95, 0]} rotation-z={0.35}><cylinderGeometry args={[0.03, 0.03, 0.7, 8]} /><meshStandardMaterial color="#9aa0a6" metalness={0.8} /></mesh>
    <mesh position={[0.72, 1.28, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.025, 0.025, 0.7, 8]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
  </group>
);

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const biker = m.at("बाइकर", 61);
  const tab = m.at("तब", 85);
  const barf = m.at("बर्फ़", 100);
  // the queue at the lowered barrier below the pass, snow falling; on 'बाइकर' close on the rider stamping his feet by his
  // loaded bike; on 'तब' the camera rises over the queue to the road ahead, where on 'बर्फ़' the slope pours onto it again
  const pose = glide(f, [
    { f: 0, pose: view(A.queueW!, 1) },
    { f: biker - 8, pose: view(A.bikerC!, 1), len: 24 },
    { f: tab - 4, pose: view(A.tabW!, 1), len: 30 },
  ], 0.02);
  const stamp = Math.max(0, Math.sin(f * 0.32)) * 0.12;
  const bar = roadAt(QUEUE_K + 0.008, -4.5);
  const bike = roadAt(QUEUE_K + 0.003, 1.0);
  const G = 2.2; // the pass's people and vehicles are drawn this much bigger, as zojila.tsx draws its pass trucks
  return (
    <World f={f} pose={pose} hit={barf + 16}>
      <Mountain t={24 + f / 30} traffic={false} bury={k01(f, barf - 10, 34)}>
        <group position={bar.p} rotation-y={bar.yaw} scale={G}><Barrier at={[0, 0, 0]} up={0} /></group>
        {[0, 1, 2].map((i) => {
          const r = roadAt(QUEUE_K - 0.006 - i * 0.013, -1.8);
          return <group key={i} position={r.p} rotation-y={r.yaw} scale={2.6}><Truck at={[0, 0.02, 0]} paint={PAINTS[i % PAINTS.length]!} lights={0.3} /></group>;
        })}
        <group position={bike.p} rotation-y={bike.yaw} scale={G}>
          <Bike at={[0, 0, 0]} yaw={0} />
          <Person feet={[0.1, stamp, 0.7]} yaw={0.15 * Math.sin(f * 0.05)} lean={0.04} shirt="#1f3d6b" hands={[[0.25, 1.0 + stamp, 0.45], [0.25, 1.0 + stamp, 0.95]] as [V3, V3]} />
        </group>
      </Mountain>
    </World>
  );
};
export default Share;
