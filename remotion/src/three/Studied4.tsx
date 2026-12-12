// Study-rule piece for the 3D kit (2026-12-12): from Kaise Chalta Hai's study of "Behati Nadi Ke Beech Bridge Ka
// Pillar Kaise Banta Hai?" (rule force-diagram-overlay). A pure function of the frame (`f`, default the Sequence's);
// it types no figures: a label comes in as a prop from params.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Label3D } from "./Label3D";
import type { V3 } from "./core";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export type Force = {
  /** where the arrow starts (its tail), in the scene's units */
  from: V3;
  /** the way it pushes (any length) */
  dir: V3;
  /** its length at full */
  len?: number;
  color?: string;
  /** frames after `at` before this one grows (a row of arrows ripples in) */
  delay?: number;
};

const Arrow: React.FC<{ f: Force; k: number; pulse: number; width: number; color: string; onTop: boolean; march: number }> = ({ f, k, pulse, width, color, onTop, march }) => {
  const d = useMemo(() => new THREE.Vector3(...f.dir).normalize(), [f.dir[0], f.dir[1], f.dir[2]]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), [d]);
  if (k <= 0) return null;
  const len = (f.len ?? 1) * k;
  const head = Math.min(len * 0.4, width * 3.2);
  const shaft = Math.max(0.001, len - head);
  const at = (s: number): V3 => [f.from[0] + d.x * s, f.from[1] + d.y * s, f.from[2] + d.z * s];
  const mat = { color: f.color ?? color, transparent: true, opacity: 0.55 + 0.4 * pulse, depthTest: !onTop, toneMapped: false };
  const w = width * (1 + 0.12 * pulse);
  return (
    <group userData={{ noClip: true, noFade: true }}>
      <mesh position={at(shaft / 2)} quaternion={q} renderOrder={onTop ? 22 : 0}>
        <cylinderGeometry args={[w, w, shaft, 12]} />
        <meshBasicMaterial {...mat} />
      </mesh>
      <mesh position={at(shaft + head / 2)} quaternion={q} renderOrder={onTop ? 22 : 0}>
        <coneGeometry args={[w * 2.4, head, 16]} />
        <meshBasicMaterial {...mat} />
      </mesh>
      {/* a bright bead running tail to tip, so the push reads as moving even when the arrow holds */}
      <mesh position={at(shaft * march)} renderOrder={onTop ? 23 : 0}>
        <sphereGeometry args={[w * 1.6, 12, 10]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8 * k} depthTest={!onTop} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Visual force arrows (rule force-diagram-overlay): when the line names an invisible push (the river's current on a
 * pillar, water pressure on a wall, the load on a beam, wind on a tower), bold 3D arrows grow out from their tails
 * (`forces`: where, which way, how long; a row of them can ripple in with `delay`) on the spoken word `at`, then
 * pulse in brightness and thickness while a bright bead runs along each, so the force keeps reading as alive;
 * `end` fades them. Red for a load or a threat, blue for water, green for the part that resists. `label` (from
 * params) names the force beside the first arrow. Drawn over the model (`onTop`) unless the arrows sit in open air. */
export const ForceArrows: React.FC<{
  forces: Force[];
  at: number;
  end?: number;
  grow?: number;
  color?: string;
  width?: number;
  label?: string;
  labelOffset?: V3;
  onTop?: boolean;
  px?: number;
  f?: number;
}> = ({ forces, at, end, grow = 10, color = "#ff4a3d", width = 0.08, label, labelOffset = [0.4, 0.4, 0], onTop = true, px = 46, f }) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  if (frame < at) return null;
  const fade = end === undefined ? 1 : 1 - clamp01((frame - end) / 8);
  if (fade <= 0) return null;
  const pulse = 0.5 + 0.5 * Math.sin(((frame - at) / 18) * Math.PI * 2);
  const first = forces[0];
  return (
    <group userData={{ noClip: true }} scale={1}>
      {forces.map((x, i) => {
        const k = ease((frame - at - (x.delay ?? 0)) / grow) * fade;
        const march = (((frame - at - (x.delay ?? 0)) / 24) % 1 + 1) % 1;
        return <Arrow key={i} f={x} k={k} pulse={pulse} width={width} color={color} onTop={onTop} march={march} />;
      })}
      {label && first && <Label3D at={first.from} offset={labelOffset} text={label} color={first.color ?? color} start={at + 4} end={end} px={px} />}
    </group>
  );
};
