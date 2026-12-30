/**
 * NASA's crawler-transporter under the mobile launcher and an SLS Moon rocket, on its river-gravel crawlerway
 * (S-20261231-abs-4). Everything is modelled in metres and shrunk by S for the stage's shadows.
 * It drives toward +z. Real sizes: about 40 x 35 m, four trucks of two belts (12.5 m long, 3 m high, 57 shoes each), the launcher's
 * base about 48 x 41 m, the rocket 98 m; a one-gallon can 0.29 m; 32 ft = 9.75 m.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

export const S = 0.4, FEET32 = 32 * 0.3048;
const TAU = Math.PI * 2;

// ---- a level camera with its lens shifted up (verticals stay straight, like an architect's photo) ----------------
export type Shift = { pos: V3; yaw: number; f: number; horizon: number };
const setup = (c: THREE.PerspectiveCamera, v: Shift, w: number, h: number, s: number) => {
  c.position.set(v.pos[0] * s, v.pos[1] * s, v.pos[2] * s); c.rotation.set(0, v.yaw, 0);
  c.near = 0.05; c.far = 1500; c.fov = (Math.atan(v.horizon / v.f) * 360) / Math.PI; c.aspect = w / (2 * v.horizon);
  c.setViewOffset(w, 2 * v.horizon, 0, 0, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld();
};
export const ShiftCam: React.FC<{ view: Shift; w: number; h: number }> = ({ view, w, h }) => {
  const c = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => setup(c, view, w, h, S));
  return null;
};
/** a point in metres to px */
export const shiftPx = (p: V3, v: Shift): [number, number] => {
  const dx = p[0] - v.pos[0], dz = p[2] - v.pos[2], s = Math.sin(v.yaw), c = Math.cos(v.yaw);
  const depth = -dx * s - dz * c, lat = dx * c - dz * s;
  return [540 + (lat / depth) * v.f, v.horizon - ((p[1] - v.pos[1]) / depth) * v.f];
};

// ---- materials ----------------------------------------------------------------------------------------------------
const std = (k: string, p: () => THREE.MeshStandardMaterialParameters) => mat(`abs31-${k}`, () => new THREE.MeshStandardMaterial(p()));
const steelTex = (k: string, base: string, dirt: string) => canvasTex(`abs31-${k}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, k, 512, 512, 160, [dirt, "#ffffff", dirt], 8, 50, 0.07);
  for (let i = 0; i < 70; i++) { const x = random(`${k}x${i}`) * 512, y = random(`${k}y${i}`) * 512; g.globalAlpha = 0.12; g.fillStyle = dirt; g.fillRect(x, y, 2 + random(`${k}w${i}`) * 4, 40 + random(`${k}h${i}`) * 140); }
  g.globalAlpha = 1;
});
const M = {
  grey: () => std("grey", () => ({ map: steelTex("grey", "#b9bdbd", "#6d655a"), roughness: 0.62, metalness: 0.2 })),
  light: () => std("light", () => ({ map: steelTex("light", "#d3d6d5", "#7d776c"), roughness: 0.6, metalness: 0.15 })),
  mid: () => std("mid", () => ({ map: steelTex("mid", "#8d9394", "#4d463c"), roughness: 0.6, metalness: 0.3 })),
  dark: () => std("dark", () => ({ color: "#34383a", roughness: 0.75, metalness: 0.3 })),
  shoe: () => std("shoe", () => ({ color: "#6f655a", roughness: 0.55, metalness: 0.55 })),
  chrome: () => std("chrome", () => ({ color: "#d5dadd", roughness: 0.18, metalness: 0.95 })),
  glass: () => std("glass", () => ({ color: "#1d3240", roughness: 0.1, metalness: 0.6 })),
  tower: () => std("tower", () => ({ color: "#aab0b2", roughness: 0.6, metalness: 0.25 })),
  orange: () => std("orange", () => ({ map: canvasTex("abs31-foam", 512, 1024, (g) => {
    g.fillStyle = "#d9782f"; g.fillRect(0, 0, 512, 1024); speckle(g, "foam", 512, 1024, 900, ["#c2601d", "#e8954b", "#b85a1c"], 4, 30, 0.14);
    g.globalAlpha = 0.35; g.fillStyle = "#a9501a"; for (let i = 0; i < 9; i++) g.fillRect(0, 60 + i * 112, 512, 5); g.globalAlpha = 1;
  }), roughness: 0.9 })),
  white: () => std("white", () => ({ color: "#eef0ef", roughness: 0.5 })),
  black: () => std("black", () => ({ color: "#17191b", roughness: 0.6 })),
  yellow: () => std("yellow", () => ({ color: "#f2b90c", roughness: 0.42 })),
  lamp: () => std("lamp", () => ({ color: "#fff7da", emissive: "#fff0b8", emissiveIntensity: 1.6 })),
};
const Bx: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3 }> = ({ p, s, m, r }) => <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; m: THREE.Material; rot?: V3; seg?: number }> = ({ p, r, r2, h, m, rot, seg = 28 }) => <mesh position={p} rotation={rot} material={m} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /></mesh>;
/** many boxes in one draw */
type B = { p: V3; s: V3; q?: THREE.Quaternion };
const Boxes: React.FC<{ list: B[]; m: THREE.Material }> = ({ list, m }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const M4 = new THREE.Matrix4(), id = new THREE.Quaternion();
    list.forEach((b, i) => ref.current!.setMatrixAt(i, M4.compose(new THREE.Vector3(...b.p), b.q ?? id, new THREE.Vector3(...b.s))));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [list]);
  return <instancedMesh ref={ref} args={[undefined, undefined, list.length]} material={m} castShadow receiveShadow frustumCulled={false}><boxGeometry args={[1, 1, 1]} /></instancedMesh>;
};
const strut = (a: V3, b: V3, t: number): B => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), l = D.length();
  return { p: A.clone().addScaledVector(D, 0.5).toArray() as V3, s: [t, l, t], q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()) };
};
/** a handrail round a rectangle at height y */
const rail = (x0: number, x1: number, z0: number, z1: number, y: number): B[] => {
  const o: B[] = [], t = 0.07;
  for (const h of [0.55, 1.1]) { for (const z of [z0, z1]) o.push({ p: [(x0 + x1) / 2, y + h, z], s: [x1 - x0, t, t] }); for (const x of [x0, x1]) o.push({ p: [x, y + h, (z0 + z1) / 2], s: [t, t, z1 - z0] }); }
  for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.round((x1 - x0) / 2)) for (const z of [z0, z1]) o.push({ p: [x, y + 0.55, z], s: [t, 1.1, t] });
  for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / Math.round((z1 - z0) / 2)) for (const x of [x0, x1]) o.push({ p: [x, y + 0.55, z], s: [t, 1.1, t] });
  return o;
};

// ---- one truck: two belts of 57 shoes, their wheels and frames ----------------------------------------------------
const R = 1.42, HALF = 4.75, BELT = 2.3, SHOES = 57;
const TX = 13.7, TZ = 13.6;
const Belt: React.FC<{ x: number; out: number }> = ({ x, out }) => {
  const [pads, lugs] = useMemo(() => {
    const per = 4 * HALF + TAU * R, pitch = per / SHOES, a: B[] = [], b: B[] = [], X = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < SHOES; i++) {
      let d = i * pitch, y = 0, z = 0, t = 0; // t: turn about x, outward normal starts up
      if (d < 2 * HALF) { z = -HALF + d; y = R; t = 0; }
      else if ((d -= 2 * HALF) < Math.PI * R) { t = d / R; z = HALF + Math.sin(t) * R; y = Math.cos(t) * R; }
      else if ((d -= Math.PI * R) < 2 * HALF) { t = Math.PI; z = HALF - d; y = -R; }
      else { d -= 2 * HALF; t = Math.PI + d / R; z = -HALF + Math.sin(t) * R; y = Math.cos(t) * R; }
      const q = new THREE.Quaternion().setFromAxisAngle(X, t), n = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      a.push({ p: [0, y + n.y * 0.02, z + n.z * 0.02], s: [BELT, 0.2, pitch * 0.9], q });
      for (const lx of [-0.42, 0.42]) b.push({ p: [lx, y - n.y * 0.2, z - n.z * 0.2], s: [0.3, 0.3, pitch * 0.62], q });
      for (const lx of [-0.75, 0, 0.75]) b.push({ p: [lx, y + n.y * 0.13, z + n.z * 0.13], s: [0.5, 0.06, pitch * 0.55], q });
    }
    return [a, b];
  }, []);
  const face = out * (BELT / 2 - 0.22);
  return (
    <group position={[x, R + 0.16, 0]}>
      <Boxes list={pads} m={M.shoe()} /><Boxes list={lugs} m={M.shoe()} />
      <RoundedBox args={[BELT * 0.62, 1.2, 2 * HALF - 1]} radius={0.12} material={M.mid()} castShadow receiveShadow position={[0, 0.05, 0]} />
      {[-HALF, HALF].map((z) => <group key={z} position={[0, 0, z]}>
        <Cy p={[0, 0, 0]} r={R - 0.24} h={BELT * 0.72} m={M.mid()} rot={[0, 0, Math.PI / 2]} seg={40} />
        <Cy p={[face * 0.86, 0, 0]} r={0.74} h={0.26} m={M.dark()} rot={[0, 0, Math.PI / 2]} />
        <Cy p={[face, 0, 0]} r={0.36} h={0.3} m={M.light()} rot={[0, 0, Math.PI / 2]} />
      </group>)}
      {Array.from({ length: 9 }, (_, i) => -3.3 + i * 0.825).map((z) => <group key={z}>
        <Cy p={[0, -0.9, z]} r={0.38} h={BELT * 0.7} m={M.mid()} rot={[0, 0, Math.PI / 2]} seg={20} />
        <Cy p={[face * 0.96, -0.9, z]} r={0.16} h={0.14} m={M.dark()} rot={[0, 0, Math.PI / 2]} seg={12} />
      </group>)}
      <Bx p={[face * 0.8, 0.2, 0]} s={[0.2, 0.5, 6.4]} m={M.light()} />
    </group>
  );
};
const Truck: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <Belt x={-2.35} out={-1} /><Belt x={2.35} out={1} />
    <RoundedBox args={[2.2, 1.9, 9.4]} radius={0.12} position={[0, 1.8, 0]} material={M.grey()} castShadow receiveShadow />
    <Bx p={[0, 3.35, 0]} s={[6.6, 0.55, 4.6]} m={M.grey()} />
    <Bx p={[0, 3.2, 3.6]} s={[2.6, 0.9, 1.7]} m={M.light()} />
    {[-2.5, 2.5].map((a) => [-1.7, 1.7].map((b) => <group key={`${a}${b}`}>
      <Cy p={[a, 4.1, b]} r={0.42} h={1.1} m={M.light()} /><Cy p={[a, 5, b]} r={0.27} h={1.6} m={M.chrome()} /></group>))}
    <Cy p={[0, 4.6, 0]} r={1.15} h={2.6} m={M.mid()} />
  </group>
);

const DECK = 7.2; // the crawler's top
const Chassis: React.FC = () => {
  const { rails, louv, frames } = useMemo(() => {
    const louv: B[] = [], frames: B[] = [];
    for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) {
      if (k === 0) continue;
      for (let j = 0; j < 7; j++) { louv.push({ p: [s * 11.65, 4.35 + j * 0.24, k * 3.1], s: [0.12, 0.1, 2.3] }); louv.push({ p: [k * 3.1, 4.35 + j * 0.24, s * 11.65], s: [2.3, 0.1, 0.12] }); }
    }
    for (const s of [-1, 1]) for (let k = -4; k <= 4; k++) { frames.push({ p: [s * 11.62, 5.2, k * 2.4], s: [0.2, 3.2, 0.16] }); frames.push({ p: [k * 2.4, 5.2, s * 11.62], s: [0.16, 3.2, 0.2] }); }
    return { louv, frames, rails: [...rail(-13.2, 13.2, -13.2, 13.2, 3.55)] };
  }, []);
  return (
    <group>
      <Bx p={[0, 5.2, 0]} s={[23, 3.2, 23]} m={M.grey()} />
      <Bx p={[0, 6.85, 0]} s={[27.4, 0.7, 27.4]} m={M.light()} />
      {/* the outriggers to the four corners */}
      {[-1, 1].map((s) => <React.Fragment key={s}><Bx p={[s * TX, 6.45, 0]} s={[5.6, 1.4, 34]} m={M.light()} /><Bx p={[0, 6.3, s * TZ]} s={[33, 1.1, 5]} m={M.light()} /></React.Fragment>)}
      <Bx p={[0, 3.45, 0]} s={[26.6, 0.2, 26.6]} m={M.mid()} />
      <Boxes list={louv} m={M.dark()} /><Boxes list={frames} m={M.light()} /><Boxes list={rails} m={M.yellow()} />
      {/* the driver's cab on the front corner */}
      <group position={[7.2, 4.6, 16.2]}>
        <RoundedBox args={[3.1, 2.7, 2.6]} radius={0.14} material={M.white()} castShadow receiveShadow />
        <Bx p={[0, 0.35, 1.31]} s={[2.7, 1.1, 0.06]} m={M.glass()} /><Bx p={[1.56, 0.35, 0]} s={[0.06, 1.1, 2]} m={M.glass()} /><Bx p={[-1.56, 0.35, 0]} s={[0.06, 1.1, 2]} m={M.glass()} />
      </group>
      {[-4, -1.5, 1.5, 4].map((x) => <Cy key={x} p={[x, 6.2, 16.2]} r={0.26} h={0.2} m={M.lamp()} rot={[Math.PI / 2, 0, 0]} />)}
      {[-1, 1].map((a) => [-1, 1].map((b) => <Truck key={`${a}${b}`} x={a * TX} z={b * TZ} />))}
      {[-1, 1].map((a) => [-1, 1].map((b) => <Cy key={`m${a}${b}`} p={[a * 12, DECK + 0.45, b * 12]} r={0.9} h={0.9} m={M.dark()} />))}
    </group>
  );
};

// ---- the mobile launcher: base and tower --------------------------------------------------------------------------
const B0 = DECK + 0.9, B1 = B0 + 7.2, RZ = 0, TWZ = -18;
const Launcher: React.FC = () => {
  const { ribs, rails, tower, floors, pipes } = useMemo(() => {
    const ribs: B[] = [], pipes: B[] = [], tower: B[] = [], floors: B[] = [];
    for (const s of [-1, 1]) {
      for (let k = -11; k <= 11; k++) ribs.push({ p: [s * 20.55, (B0 + B1) / 2, k * 2.1], s: [0.3, 7.2, 0.24] });
      for (let k = -9; k <= 9; k++) ribs.push({ p: [k * 2.2, (B0 + B1) / 2, s * 24.05], s: [0.24, 7.2, 0.3] });
      for (const h of [0.15, 3.6, 7.05]) { ribs.push({ p: [s * 20.6, B0 + h, 0], s: [0.5, 0.34, 48.4] }); ribs.push({ p: [0, B0 + h, s * 24.1], s: [41.4, 0.34, 0.5] }); }
      for (const h of [1.3, 1.75, 5.2]) pipes.push({ p: [s * 20.85, B0 + h, 0], s: [0.22, 0.22, 44] }, { p: [0, B0 + h, s * 24.35], s: [38, 0.22, 0.22] });
    }
    const h = 5.6, top = 105, x0 = -h, x1 = h, z0 = TWZ - h, z1 = TWZ + h, step = 6.1;
    for (const x of [x0, x1]) for (const z of [z0, z1]) tower.push({ p: [x, B1 + top / 2, z], s: [0.62, top, 0.62] });
    for (let i = 0, y = B1; y < B1 + top - 1; i++, y += step) {
      const y2 = Math.min(y + step, B1 + top);
      for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]] as [number, number][][]) {
        const [p, q] = i % 2 ? [a!, b!] : [b!, a!];
        tower.push(strut([p[0]!, y, p[1]!], [q[0]!, y2, q[1]!], 0.3), strut([p[0]!, y2, p[1]!], [q[0]!, y2, q[1]!], 0.42));
      }
      floors.push({ p: [0, y2 - 0.15, TWZ], s: [11.6, 0.22, 11.6] });
      floors.push({ p: [-1.6, y + 3, TWZ - 1.5], s: [4.4, 5.8, 4.4] });
    }
    // the arms that reach the rocket
    for (const [y, reach] of [[34, 4.6], [52, 4.6], [66, 4.6], [75, 5.6], [86, 5.4]] as const) {
      const za = TWZ + h, zb = RZ - reach, w = 1.1;
      for (const x of [-w, w]) for (const d of [0, 2.4]) tower.push(strut([x, B1 + y + d, za], [x, B1 + y + d, zb], 0.26));
      for (let k = 0; k < 4; k++) for (const x of [-w, w]) { const a = za + ((zb - za) * k) / 4, b = za + ((zb - za) * (k + 1)) / 4; tower.push(strut([x, B1 + y, a], [x, B1 + y + 2.4, b], 0.18)); }
      floors.push({ p: [0, B1 + y, (za + zb) / 2], s: [2.2, 0.15, zb - za] });
    }
    return { ribs, pipes, tower, floors, rails: rail(-20.3, 20.3, -23.8, 23.8, B1) };
  }, []);
  return (
    <group>
      <Bx p={[0, (B0 + B1) / 2, 0]} s={[41, 7.2, 48]} m={M.grey()} />
      <Boxes list={ribs} m={M.light()} /><Boxes list={pipes} m={M.mid()} /><Boxes list={rails} m={M.tower()} />
      <Boxes list={tower} m={M.tower()} /><Boxes list={floors} m={M.mid()} />
      <Cy p={[2, B1 + 110, TWZ]} r={0.25} r2={0.08} h={11} m={M.white()} />
    </group>
  );
};

// ---- the Moon rocket: SLS with Orion ------------------------------------------------------------------------------
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 56);
const Rocket: React.FC = () => {
  const g = useMemo(() => ({
    core: lathe([[3.9, 3], [4.2, 5], [4.2, 58], [4.05, 60], [4.05, 61], [2.75, 69]]),
    ring: new THREE.CylinderGeometry(4.24, 4.24, 0.5, 56),
    upper: lathe([[2.75, 69], [2.75, 77], [2.8, 78.2], [2.62, 78.6], [2.62, 83], [2.55, 83.3], [0.62, 88.2], [0.5, 89], [0.42, 95.6], [0.5, 95.8], [0.06, 98]]),
    boost: lathe([[2.55, 0.6], [1.86, 3.4], [1.86, 48.6], [1.72, 49.6], [0.55, 53.2], [0.02, 54]]),
  }), []);
  return (
    <group position={[0, B1 + 0.6, RZ]}>
      <mesh geometry={g.core} material={M.orange()} castShadow receiveShadow />
      {[22, 40, 45].map((y) => <mesh key={y} geometry={g.ring} position-y={y} material={M.orange()} />)}
      <mesh geometry={g.upper} material={M.white()} castShadow receiveShadow />
      {[69.2, 77, 83.2].map((y, i) => <Cy key={y} p={[0, y, 0]} r={[2.79, 2.84, 2.66][i]!} h={0.45} m={M.mid()} seg={48} />)}
      {[-1, 1].map((a) => [-1, 1].map((b) => <mesh key={`${a}${b}`} position={[a * 1.9, 1.6, b * 1.9]} material={M.mid()}><cylinderGeometry args={[0.6, 1.2, 2.9, 24]} /></mesh>))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 6.15, 0, 0]}>
          <mesh geometry={g.boost} material={M.white()} castShadow receiveShadow />
          {[5.5, 14.6, 23.6, 32.8, 42].map((y) => <Cy key={y} p={[0, y, 0]} r={1.9} h={0.35} m={M.mid()} seg={40} />)}
          <Cy p={[0, 46.6, 0]} r={1.89} h={1.5} m={M.black()} seg={40} />
          <Bx p={[0, 26, 1.86]} s={[0.35, 44, 0.3]} m={M.mid()} />
          <Bx p={[0, -0.1, 0]} s={[4.6, 1.2, 4.6]} m={M.mid()} />
        </group>
      ))}
      <Bx p={[4.24, 34, 0]} s={[0.4, 48, 0.5]} m={M.orange()} />
      <Bx p={[0, 34, 4.2]} s={[0.4, 48, 0.4]} m={M.light()} />
    </group>
  );
};

// ---- the people, the can ------------------------------------------------------------------------------------------
const Limb: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const s = useMemo(() => strut(a, b, 1), [a, b]);
  return <mesh position={s.p} quaternion={s.q} material={m} castShadow><capsuleGeometry args={[r, s.s[1], 6, 14]} /></mesh>;
};
/** a crew member in a hi-vis vest and a hard hat, facing +z; `up` raises the left hand */
export const Worker: React.FC<{ at: V3; yaw?: number; vest?: string; skin?: string; up?: boolean }> = ({ at, yaw = 0, vest = "#d8f000", skin = "#a86b45", up }) => {
  const v = std(`vest${vest}`, () => ({ color: vest, roughness: 0.8 })), sk = std(`skin${skin}`, () => ({ color: skin, roughness: 0.7 })), pants = std("pants", () => ({ color: "#2f4568", roughness: 0.9 })), shirt = std("shirt", () => ({ color: "#33506f", roughness: 0.9 }));
  return (
    <group position={at} rotation-y={yaw}>
      {[-1, 1].map((s) => <React.Fragment key={s}>
        <Limb a={[s * 0.11, 0.9, 0]} b={[s * 0.14, 0.5, 0.03]} r={0.09} m={pants} /><Limb a={[s * 0.14, 0.5, 0.03]} b={[s * 0.15, 0.13, -0.02]} r={0.07} m={pants} />
        <RoundedBox args={[0.12, 0.11, 0.3]} radius={0.04} position={[s * 0.15, 0.055, 0.04]} material={M.black()} castShadow />
      </React.Fragment>)}
      <mesh position={[0, 1.2, 0]} scale={[1, 1, 0.66]} material={v} castShadow><cylinderGeometry args={[0.23, 0.19, 0.58, 24]} /></mesh>
      <mesh position={[0, 1.47, 0]} scale={[1, 0.4, 0.66]} material={v} castShadow><sphereGeometry args={[0.23, 24, 14]} /></mesh>
      <mesh position={[0, 1.13, 0]} scale={[1, 1, 0.68]} material={M.white()}><cylinderGeometry args={[0.216, 0.211, 0.06, 24]} /></mesh>
      <Limb a={[-0.25, 1.44, 0]} b={[-0.31, 1.16, 0.02]} r={0.06} m={shirt} /><Limb a={[-0.31, 1.16, 0.02]} b={[-0.27, 0.92, 0.12]} r={0.045} m={sk} />
      {up ? <><Limb a={[0.25, 1.44, 0]} b={[0.45, 1.5, 0.1]} r={0.06} m={shirt} /><Limb a={[0.45, 1.5, 0.1]} b={[0.5, 1.78, 0.16]} r={0.045} m={sk} /></>
        : <><Limb a={[0.25, 1.44, 0]} b={[0.31, 1.16, 0.02]} r={0.06} m={shirt} /><Limb a={[0.31, 1.16, 0.02]} b={[0.27, 0.92, 0.12]} r={0.045} m={sk} /></>}
      <Cy p={[0, 1.57, 0]} r={0.06} h={0.12} m={sk} />
      <mesh position={[0, 1.69, 0.01]} scale={[0.86, 1.1, 1]} material={sk} castShadow><sphereGeometry args={[0.105, 24, 18]} /></mesh>
      <mesh position={[0, 1.73, 0]} scale={[0.92, 1, 1.08]} material={M.white()} castShadow><sphereGeometry args={[0.13, 24, 14, 0, TAU, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, 1.735, 0.04]} scale={[0.95, 1, 1.15]} material={M.white()}><cylinderGeometry args={[0.145, 0.145, 0.015, 24]} /></mesh>
    </group>
  );
};
/** a one-gallon diesel can: US diesel cans are yellow */
export const Can: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.lineTo(0.1, 0.165); s.quadraticCurveTo(0.098, 0.19, 0.075, 0.2); s.lineTo(-0.055, 0.235); s.quadraticCurveTo(-0.1, 0.235, -0.1, 0.2); s.closePath();
    const h = new THREE.Path(); h.moveTo(-0.045, 0.178); h.lineTo(0.05, 0.158); h.lineTo(0.05, 0.176); h.lineTo(-0.045, 0.205); h.closePath(); s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.016, bevelSegments: 4, curveSegments: 12 }).translate(0, 0.012, -0.05);
  }, []);
  const label = mat("abs31-canlabel", () => new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex("abs31-canlabel", 512, 384, (c) => {
    c.fillStyle = "#f2b90c"; c.fillRect(0, 0, 512, 384); c.strokeStyle = "#1c1a12"; c.lineWidth = 12; c.strokeRect(14, 14, 484, 356);
    c.fillStyle = "#1c1a12"; c.textAlign = "center"; c.font = "900 118px Poppins, Arial"; c.fillText("DIESEL", 256, 178); c.font = "800 86px Poppins, Arial"; c.fillText("1 GAL", 256, 306);
  }) }));
  return (
    <group position={at} rotation-y={yaw}>
      <mesh geometry={g} material={M.yellow()} castShadow receiveShadow />
      <mesh position={[0, 0.088, 0.0675]} material={label}><planeGeometry args={[0.17, 0.125]} /></mesh>
      <Cy p={[-0.066, 0.262, 0]} r={0.028} h={0.045} m={M.black()} />
      <group position={[-0.066, 0.285, 0]} rotation-z={0.75}><Cy p={[0, 0.05, 0]} r={0.017} r2={0.011} h={0.11} m={M.black()} /></group>
    </group>
  );
};

// ---- the place ----------------------------------------------------------------------------------------------------
const rocks = ["#a88f6c", "#bda681", "#8f7656", "#cbb899", "#9c8b76", "#7f6a50", "#c7a67a"];
/** loose river gravel near the lens */
const Pebbles: React.FC<{ from: V3; yaw: number; clear: V3 }> = ({ from, yaw, clear }) => {
  const N = 26000, ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const d = 0.36 + random(`pd${i}`) ** 1.6 * 13, l = (random(`pl${i}`) - 0.5) * 2 * (d * 0.95 + 0.15), s = Math.sin(yaw), k = Math.cos(yaw);
      const x = from[0] - d * s + l * k, z = from[2] - d * k - l * s, near = Math.hypot(x - clear[0], z - clear[2]) < 0.13;
      const r = near ? 0.004 : (0.011 + random(`pr${i}`) ** 2 * 0.02) * (1 + d * 0.05);
      e.set(random(`pa${i}`) * 0.6, random(`pb${i}`) * 6, random(`pc${i}`) * 0.6); q.setFromEuler(e);
      m.compose(new THREE.Vector3(x, r * 0.25, z), q, new THREE.Vector3(r * 1.35, r * 0.75, r)); ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, c.set(rocks[Math.floor(random(`pk${i}`) * rocks.length)]!));
    }
    ref.current!.instanceMatrix.needsUpdate = true; if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [from, yaw, clear]);
  return <instancedMesh ref={ref} args={[undefined, undefined, N]} material={std("peb", () => ({ roughness: 0.8 }))} castShadow receiveShadow frustumCulled={false}><sphereGeometry args={[1, 10, 7]} /></instancedMesh>;
};
/** fair-weather cloud banks, soft and flat-bottomed */
const cloudMat = (i: number) => mat(`abs31-cloud${i}`, () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, opacity: 0.6, map: canvasTex(`abs31-cloud${i}`, 1024, 512, (g) => {
  for (const [col, dy, n] of [["#c9d6e2", 26, 80], ["#ffffff", 0, 130]] as const) for (let k = 0; k < n; k++) {
    const u = random(`c${i}u${k}`), h = Math.sin(u * Math.PI) ** 0.8 * (0.55 + 0.45 * Math.sin(u * 9 + i * 2)), x = 130 + u * 764, rr = 30 + h * 62 * (0.5 + random(`c${i}r${k}`)), y = 360 - random(`c${i}y${k}`) * h * 190 + dy;
    const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, col); q.addColorStop(1, `${col}00`); g.globalAlpha = 0.5; g.fillStyle = q; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}) }));
export const Place: React.FC<{ from: V3; yaw: number; clear: V3; vab: V3 }> = ({ from, yaw, clear, vab }) => {
  const gravel = std("gravel", () => {
    const map = canvasTex("abs31-gravel", 1024, 1024, (g) => { g.fillStyle = "#8d7757"; g.fillRect(0, 0, 1024, 1024); speckle(g, "gr", 1024, 1024, 9000, rocks, 4, 11, 1); }, [100, 150]);
    return { map, bumpMap: map, bumpScale: 1.2, roughness: 0.95 };
  });
  const grass = std("grass", () => ({ map: canvasTex("abs31-grass", 512, 512, (g) => { g.fillStyle = "#6d7f3c"; g.fillRect(0, 0, 512, 512); speckle(g, "gs", 512, 512, 2500, ["#5a6f2e", "#83914a", "#98a05a", "#4c6129"], 2, 9, 0.8); }, [220, 220]), roughness: 1 }));
  const leaf = std("leaf", () => ({ color: "#40562f", roughness: 1 }));
  const trees = useMemo(() => Array.from({ length: 420 }, (_, i) => { const a = random(`ta${i}`) * TAU, d = 230 + random(`td${i}`) * 160, h = 5 + random(`th${i}`) * 7; return { p: [Math.cos(a) * d, h * 0.3, Math.sin(a) * d] as V3, s: [9 + random(`tw${i}`) * 13, h, 12] as V3 }; }), []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const m = new THREE.Matrix4(); trees.forEach((t, i) => ref.current!.setMatrixAt(i, m.compose(new THREE.Vector3(...t.p), new THREE.Quaternion(), new THREE.Vector3(...t.s)))); ref.current!.instanceMatrix.needsUpdate = true; }, [trees]);
  const clouds = ([[-0.55, 0.50, 0.62], [0.05, 0.78, 0.75], [-0.8, 1.02, 0.6], [0.85, 0.45, 0.7], [0.75, 1.5, 0.7]] as const).map(([l, u, w]) => {
    const D = 610 / Math.hypot(1, l, u), sn = Math.sin(yaw), k = Math.cos(yaw);
    return { p: [from[0] - D * sn + l * D * k, u * D, from[2] - D * k - l * D * sn] as V3, s: [w * 610, w * 305] as [number, number] };
  });
  const wall = std("vab", () => ({ color: "#dfe2e0", roughness: 0.9 })), band = std("vabd", () => ({ color: "#5f676b", roughness: 0.9 }));
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.12, 0]} material={grass} receiveShadow><planeGeometry args={[1800, 1800]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[4, 0, 0]} material={gravel} receiveShadow><planeGeometry args={[66, 700]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]} material={grass} receiveShadow><planeGeometry args={[11, 700]} /></mesh>
      {clouds.map((c, i) => <mesh key={i} position={c.p} rotation-y={yaw} material={cloudMat(i)}><planeGeometry args={c.s} /></mesh>)}
      <Pebbles from={from} yaw={yaw} clear={clear} />
      <instancedMesh ref={ref} args={[undefined, undefined, trees.length]} material={leaf} frustumCulled={false}><sphereGeometry args={[1, 12, 8]} /></instancedMesh>
      {/* the Vehicle Assembly Building, 160 m high */}
      <group position={vab} rotation-y={0.9}>
        <Bx p={[0, 80, 0]} s={[158, 160, 130]} m={wall} />
        {[-38, 38].map((x) => <Bx key={x} p={[x, 70, 65.4]} s={[22, 139, 1]} m={band} />)}
        <Bx p={[0, 80, 65.4]} s={[30, 160, 1]} m={band} /><Bx p={[79.4, 80, 0]} s={[1, 160, 40]} m={band} />
        <Bx p={[-20, 32, 100]} s={[150, 64, 70]} m={wall} />
      </group>
    </group>
  );
};
export const Crawler: React.FC = () => <><Chassis /><Launcher /><Rocket /></>;
