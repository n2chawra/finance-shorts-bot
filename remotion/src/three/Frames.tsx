// Frames: the pieces of a "how a graphics card makes frames" story (2026-12-01, for v-20261201-23, DLSS): a picture
// made of pixels (PixelFrame: an n × n grid of coloured tiles painted from a little racing scene, coarse when `res`
// is low), motion arrows over a picture (MotionField), a gaming monitor (Monitor) and the scene's paint function
// (raceScene). The picture faces +z, centred on the origin, `size` wide. Pure functions of their props; instanced
// tiles are recoloured in a layout effect. Illustrations, not to scale.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { glow, mat } from "./Proc";
import { TECH } from "./core";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

/** The little racing scene every frame shows: sky, hills, a road with lane stripes, a red car whose centre is at
 * `car` (0..1 across). u, v in 0..1 (v = 0 at the bottom). Returns an RGB triple 0..1. */
export function raceScene(u: number, v: number, car: number): [number, number, number] {
  // the car
  const cx = car, cy = 0.27;
  if (Math.abs(u - cx) < 0.11 && v > cy - 0.05 && v < cy + 0.05) return [0.9, 0.12, 0.15];
  if (Math.abs(u - cx) < 0.06 && v >= cy + 0.05 && v < cy + 0.1) return [0.75, 0.85, 0.95];
  if ((Math.abs(u - (cx - 0.07)) < 0.025 || Math.abs(u - (cx + 0.07)) < 0.025) && v > cy - 0.08 && v <= cy - 0.05) return [0.08, 0.08, 0.1];
  // road and stripes
  if (v < 0.36) {
    if (v > 0.15 && v < 0.17 && Math.floor(u * 8 + car * 3) % 2 === 0) return [0.95, 0.9, 0.6];
    return v < 0.05 ? [0.18, 0.45, 0.2] : [0.25, 0.26, 0.3];
  }
  // hills
  const hill = 0.45 + 0.08 * Math.sin(u * 9 + 1.3) + 0.05 * Math.sin(u * 23);
  if (v < hill) return [0.2, 0.55 - 0.15 * (v - 0.36), 0.28];
  // sun
  if ((u - 0.78) ** 2 + (v - 0.8) ** 2 < 0.006) return [1.0, 0.85, 0.45];
  return [0.12 + 0.25 * v, 0.35 + 0.3 * v, 0.85];
}

/** A picture of `res` × `res` pixel tiles, `size` wide and tall, painted by `paint(u, v)` sampled at each tile's
 * centre. `gen(i, j)` 0..1 tints a tile cyan (a pixel the AI made), `gap` the space between tiles (0..0.4 of a
 * tile), `frame` draws a dark border. */
export const PixelFrame: React.FC<Group & {
  res?: number; size?: number; paint: (u: number, v: number) => [number, number, number]; gen?: (i: number, j: number) => number;
  gap?: number; frame?: boolean; glowK?: number;
}> = ({ res = 16, size = 2, paint, gen, gap = 0.08, frame = true, glowK = 0.15, ...g }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = res * res;
  const tile = size / res;
  const geom = useMemo(() => new THREE.BoxGeometry(tile * (1 - gap), tile * (1 - gap), tile * 0.25), [tile, gap]);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(0.7 + 0.2 * Math.min(1, glowK), 0.7 + 0.2 * Math.min(1, glowK), 0.7 + 0.2 * Math.min(1, glowK)) }), [glowK]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    for (let j = 0; j < res; j++) {
      for (let i = 0; i < res; i++) {
        const k = j * res + i;
        o.position.set(-size / 2 + (i + 0.5) * tile, -size / 2 + (j + 0.5) * tile, 0);
        o.updateMatrix();
        m.setMatrixAt(k, o.matrix);
        const [r, gg, b] = paint((i + 0.5) / res, (j + 0.5) / res);
        const t = gen ? Math.min(1, Math.max(0, gen(i, j))) : 0;
        c.setRGB(r * (1 - 0.55 * t), gg * (1 - 0.55 * t) + 0.55 * t * 0.88, b * (1 - 0.55 * t) + 0.55 * t * 1.0);
        m.setColorAt(k, c);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <group {...g}>
      <instancedMesh ref={ref} args={[geom, material, n]} />
      {frame && (
        <mesh position={[0, 0, -tile * 0.2]} material={mat("glossy", "#0b0e16")}>
          <boxGeometry args={[size * 1.06, size * 1.06, tile * 0.1]} />
        </mesh>
      )}
    </group>
  );
};

/** Motion arrows over a picture `size` wide (facing +z, at z = `z`): a `cols` × `rows` grid; each arrow points along
 * `vec(u, v)` (in picture units; zero = a dot) and draws on with `k` 0..1. */
export const MotionField: React.FC<Group & { size?: number; cols?: number; rows?: number; vec: (u: number, v: number) => [number, number]; k?: number; z?: number; color?: string }> = ({
  size = 2, cols = 8, rows = 8, vec, k = 1, z = 0.08, color = TECH.amber, ...g
}) => (
  <group {...g}>
    {k > 0.02 && Array.from({ length: cols * rows }, (_, idx) => {
      const i = idx % cols, j = Math.floor(idx / cols);
      const u = (i + 0.5) / cols, v = (j + 0.5) / rows;
      const [dx, dy] = vec(u, v);
      const len = Math.hypot(dx, dy) * size * k;
      const x = -size / 2 + u * size, y = -size / 2 + v * size;
      if (len < 0.01) {
        return (
          <mesh key={idx} position={[x, y, z]} material={glow(color, 0.4)}><sphereGeometry args={[size * 0.008, 6, 4]} /></mesh>
        );
      }
      const a = Math.atan2(dy, dx);
      return (
        <group key={idx} position={[x, y, z]} rotation-z={a}>
          <mesh position={[len / 2, 0, 0]} material={glow(color, qz(0.6 + 0.4 * k))}><boxGeometry args={[len, size * 0.012, size * 0.01]} /></mesh>
          <mesh position={[len, 0, 0]} rotation-z={-Math.PI / 2} material={glow(color, qz(0.6 + 0.4 * k))}><coneGeometry args={[size * 0.022, size * 0.05, 8]} /></mesh>
        </group>
      );
    })}
  </group>
);

/** A gaming monitor: bezel, a screen `w` × `h` (children are drawn on it, at z = 0.06 in front of the panel), a
 * neck and a foot. Origin at the screen's centre. `lit` 0..1 glows the screen edge. */
export const Monitor: React.FC<Group & { w?: number; h?: number; lit?: number }> = ({ w = 3.2, h = 1.9, lit = 0, children, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0, -0.06]} material={mat("glossy", "#14161c")} castShadow><boxGeometry args={[w + 0.16, h + 0.16, 0.1]} /></mesh>
    <mesh position={[0, 0, -0.005]} material={mat("glossy", "#050608")}><boxGeometry args={[w, h, 0.01]} /></mesh>
    {lit > 0.05 && (
      <mesh position={[0, -h / 2 - 0.09, 0]} material={glow(TECH.lime, qz(lit))}><boxGeometry args={[w * 0.5, 0.02, 0.02]} /></mesh>
    )}
    <mesh position={[0, -h / 2 - 0.45, -0.12]} material={mat("brushed", "#3a3f49")}><boxGeometry args={[0.18, 0.8, 0.1]} /></mesh>
    <mesh position={[0, -h / 2 - 0.86, 0]} material={mat("brushed", "#3a3f49")}><boxGeometry args={[1.2, 0.05, 0.6]} /></mesh>
    {children}
  </group>
);
