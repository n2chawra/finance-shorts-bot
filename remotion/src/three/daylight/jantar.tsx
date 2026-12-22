// Pieces for Jantar Mantar stories on the Samrat Yantra set (first made for v-20261223-71): a palm-sized copy of the
// yantra on a carved pedestal, the fine 2-second lines cut between two minute lines, the plane of the equator as a
// glowing ring with a small globe, the sun's disc, a bead that rides the gnomon's shadow edge on the west scale, and
// a spring that brings a thing up into place. Each acts on its spoken word through `hit` (the frame of that word,
// with `f` the beat's frame). Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { SamratYantra, SY, scaleAt, polar, C0, sunAt } from "./samrat";
import { ScaleGlow } from "./jaipur";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** a 0..1 flash that peaks a few frames after `hit` and fades */
const flash = (f: number, hit: number, len = 16) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
/** a spring settling to 0 after `hit` (a bounce) */
const spring = (f: number, hit: number) => { const t = f - hit; return t < 0 ? 0 : Math.exp(-t / 6) * Math.sin(t * 0.6); };

/** the copy's scale factor and where its plinth sits */
export const MS = 0.014;
export const MINI: V3 = [5.2, 0.55, 30.5];
/** a point of the copy's west scale, in the world */
export const miniPt = (th: number): V3 => { const p = scaleAt(-1, th); return [MINI[0] + p[0] * MS, MINI[1] + p[1] * MS, MINI[2] + p[2] * MS]; };
/** two seconds of the shadow on the west scale (radians of th) */
export const D2S = (Math.PI / 2) / (6 * 1800);

/** the copy of the yantra on a carved stone pedestal; `drop` 0..1 sets it down from above, `k` shows it */
export const MiniYantra: React.FC<{ drop?: number; k?: number; f?: number; hit?: number }> = ({ drop = 1, k = 1, f = 0, hit = 1e9 }) => {
  const sq = 1 + 0.12 * spring(f, hit);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cdbf9f", roughness: 0.85 }), []);
  const band = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9503a", roughness: 0.75 }), []);
  return (
    <group>
      {/* the pedestal: plinth stone, shaft, a sandstone band and the top slab */}
      <mesh position={[MINI[0], -0.33, MINI[2]]} material={stone} castShadow receiveShadow><boxGeometry args={[1.0, 0.14, 1.2]} /></mesh>
      <mesh position={[MINI[0], 0.05, MINI[2]]} material={stone} castShadow receiveShadow><boxGeometry args={[0.74, 0.66, 0.94]} /></mesh>
      <mesh position={[MINI[0], 0.41, MINI[2]]} material={band} castShadow><boxGeometry args={[0.8, 0.06, 1.0]} /></mesh>
      <mesh position={[MINI[0], 0.5, MINI[2]]} material={stone} castShadow receiveShadow><boxGeometry args={[0.9, 0.1, 1.1]} /></mesh>
      {k > 0.01 && (
        <group position={[MINI[0], MINI[1] + (1 - drop) * 0.35, MINI[2]]} scale={[MS * Math.max(0.001, k) * sq, MS * Math.max(0.001, k) * (2 - sq), MS * Math.max(0.001, k) * sq]}>
          <SamratYantra />
        </group>
      )}
    </group>
  );
};

/** the fine 2-second lines cut between minute line `th0` and the next, `k` 0..1 reveals them from the middle out; on `hit` they flash gold, one after another */
export const FineMarks: React.FC<{ th0: number; k: number; f?: number; hit?: number }> = ({ th0, k, f = 0, hit = 1e9 }) => {
  if (k < 0.01) return null;
  return (
    <group>
      {Array.from({ length: 29 }, (_, i) => {
        const d = Math.abs(i - 14) / 14;
        const v = Math.min(1, Math.max(0, (k * 1.3 - d) * 4));
        const g = flash(f, hit + i * 0.7, 14);
        return v > 0.01 ? <ScaleGlow key={i} th={th0 + (i + 1) * D2S} k={v * 0.9} w={0.0011 + 0.0006 * g} col={g > 0.3 ? "#d99a1e" : "#2b2a28"} /> : null;
      })}
    </group>
  );
};

/** the plane of the equator: a glowing ring round the yantra's centre (normal along the polar axis) with a small
 * globe and its axis; `r` the ring's radius, `k` how much it shows, `g` the globe */
export const EquatorRing: React.FC<{ r: number; k: number; g: number; f?: number; hit?: number }> = ({ r, k, g, f = 0, hit = 1e9 }) => {
  const pf = flash(f, hit, 20);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...polar).normalize()), []);
  const qa = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...polar).normalize()), []);
  if (k < 0.01) return null;
  return (
    <group position={C0}>
      <mesh quaternion={q}><torusGeometry args={[r, (0.09 + 0.02 * r) * (1 + 1.2 * pf), 10, 96]} /><meshBasicMaterial color="#ffd75a" transparent opacity={Math.min(1, (0.75 + 0.25 * pf) * k)} depthWrite={false} toneMapped={false} /></mesh>
      <mesh quaternion={q}><circleGeometry args={[r, 96]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.12 * k} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      {g > 0.01 && (
        <group scale={g}>
          <mesh><sphereGeometry args={[1.3, 32, 20]} /><meshStandardMaterial color="#3d7cc0" roughness={0.6} /></mesh>
          <mesh quaternion={q}><torusGeometry args={[1.33, 0.05, 8, 64]} /><meshBasicMaterial color="#ffd75a" toneMapped={false} /></mesh>
          <mesh quaternion={qa}><cylinderGeometry args={[0.04, 0.04, 3.6, 8]} /><meshStandardMaterial color="#e9e2d2" /></mesh>
        </group>
      )}
    </group>
  );
};

/** the sun's disc low in the sky for an hour angle, seen from `from` */
export const SunDisc: React.FC<{ ha: number; from: V3; k: number; f?: number; hit?: number }> = ({ ha, from, k, f = 0, hit = 1e9 }) => {
  const s = 1 + 0.6 * flash(f, hit, 24);
  if (k < 0.01) return null;
  const d = new THREE.Vector3(...sunAt(ha, 1)).normalize();
  return (
    <mesh position={[from[0] + d.x * 300, from[1] + d.y * 300, from[2] + d.z * 300]}>
      <sphereGeometry args={[9 * s, 24, 16]} /><meshBasicMaterial color="#fff4cf" transparent opacity={k} toneMapped={false} />
    </mesh>
  );
};

/** a bead of light riding the gnomon's shadow edge on the west scale at th (lifted `r` off the stone), `s` its size;
 * it swells and rings on `hit` */
export const EdgeBead: React.FC<{ th: number; f: number; hit: number; s?: number; k?: number }> = ({ th, f, hit, s = 0.12, k = 1 }) => {
  if (k < 0.01) return null;
  const p = scaleAt(-1, th, SY.R - s * 0.6, 0);
  const g = flash(f, hit, 18);
  return (
    <group position={p}>
      <mesh><sphereGeometry args={[s * (1 + 0.8 * g), 16, 12]} /><meshBasicMaterial color="#ffd75a" transparent opacity={0.85 * k} toneMapped={false} /></mesh>
      {g > 0.01 && <mesh><sphereGeometry args={[s * (1.6 + 2.5 * (1 - g)), 16, 12]} /><meshBasicMaterial color="#ffe9a8" transparent opacity={0.35 * g * k} depthWrite={false} toneMapped={false} /></mesh>}
    </group>
  );
};

/** brings its children up into place with a spring on `hit` (from `d` below), hidden before */
export const Arrive: React.FC<{ f: number; hit: number; d?: number; children: React.ReactNode }> = ({ f, hit, d = 1.5, children }) => {
  if (f < hit) return null;
  const t = clamp01((f - hit) / 12);
  const y = -d * (1 - t) * (1 - t) + 0.08 * d * spring(f, hit + 10);
  return <group position={[0, y, 0]}>{children}</group>;
};

export default {};
