// The art of 2026-12-31, Kaise Chalta Hai item 1: Kuttanad (Kerala) cut open across a canal, its earth bund and a paddy field,
// in metres. The canal's water is y = 0 (the sea level the picture marks), the cut plane is z = 0, the viewer stands on +z.
// Left (x < 0) the backwater with a kettuvallam (thatched houseboat), in the middle the bund with coconut palms, right the
// field (y = FIELD), lower than the water. No depth is ever written: the sources disagree on it.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { earthMaterial, RiverSurface } from "../../three/daylight/nature";
import { canvasTex, mat, speckle, std } from "./art-20261222-kch";

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const R = (k: string, a = 0, b = 1) => a + (b - a) * random(`kut${k}`);

export const FIELD = -1.45;
export const CROWN = 0.5;
const BED = -2.7, FAR = -110;
/** the bund's outline from the canal's bed to the field */
const BUND: [number, number][] = [[-0.75, BED], [0.15, -0.1], [0.45, CROWN - 0.06], [0.9, CROWN], [2.3, CROWN], [2.6, CROWN - 0.12], [3.7, FIELD]];

const two = (key: string, color: string, rough = 0.8, vc = false) => mat(`kut2${key}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, side: THREE.DoubleSide, vertexColors: vc }));

/** a tapered limb or pole from a to b */
const Rod: React.FC<{ a: V3; b: V3; r: number; r2?: number; m: THREE.Material; seg?: number }> = ({ a, b, r, r2 = r, m, seg = 12 }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const c = A.add(B).multiplyScalar(0.5);
  return <mesh position={c} quaternion={q} material={m} castShadow receiveShadow><cylinderGeometry args={[r2, r, l, seg]} /></mesh>;
};
const Ball: React.FC<{ p: V3; r: number; s?: V3; m: THREE.Material }> = ({ p, r, s = [1, 1, 1], m }) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 20, 16]} /></mesh>
);
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3 }> = ({ p, s, m, r = [0, 0, 0] }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>
);

type Put = { p: V3; ry?: number; s?: number | V3; c?: THREE.Color; rz?: number };
const Many: React.FC<{ geo: THREE.BufferGeometry; m: THREE.Material; list: Put[]; shadow?: boolean }> = ({ geo, m, list, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = ref.current; if (!o) return;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion();
    list.forEach((e, i) => {
      const s = e.s ?? 1;
      M.compose(new THREE.Vector3(...e.p), q.setFromEuler(new THREE.Euler(0, e.ry ?? 0, e.rz ?? 0, "YXZ")), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
      o.setMatrixAt(i, M); if (e.c) o.setColorAt(i, e.c);
    });
    o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true;
  }, [list]);
  return <instancedMesh ref={ref} args={[geo, m, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

// ---- plants ----------------------------------------------------------------------------------------------------

/** a clump of rice: thin arching blades, 1 unit high, dark at the foot and yellow-green at the tip */
function clump(seed: string, blades: number, spread: number): THREE.BufferGeometry {
  const P: number[] = [], C: number[] = [], I: number[] = [];
  const foot = new THREE.Color("#3f7a1e"), tip = new THREE.Color("#b6e04c");
  for (let b = 0; b < blades; b++) {
    const a = R(`${seed}a${b}`) * TAU, h = R(`${seed}h${b}`, 0.68, 1), out = R(`${seed}o${b}`, 0.3, 1) * spread, w = 0.022;
    const dx = Math.cos(a), dz = Math.sin(a), s = P.length / 3, x0 = R(`${seed}x${b}`, -0.06, 0.06), z0 = R(`${seed}z${b}`, -0.06, 0.06);
    for (let i = 0; i <= 4; i++) {
      const t = i / 4, r = out * t * t, y = h * (t - 0.22 * t * t * t * (out / spread)), ww = w * (1 - t * 0.9), c = foot.clone().lerp(tip, t);
      P.push(x0 + dx * r - dz * ww, y, z0 + dz * r + dx * ww, x0 + dx * r + dz * ww, y, z0 + dz * r - dx * ww);
      C.push(c.r, c.g, c.b, c.r, c.g, c.b);
      if (i < 4) { const k = s + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  // lit like a lawn, not like cards
  g.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(I);
  return g;
}

/** a coconut palm's crown: arching ribs with two rows of hanging leaflets; 1 unit = 1 m */
function crown(seed: string): THREE.BufferGeometry {
  const P: number[] = [], C: number[] = [], I: number[] = [];
  const N = 24, dark = new THREE.Color("#2f5f22"), lite = new THREE.Color("#86b53c"), dry = new THREE.Color("#a98a4a");
  const UP = new THREE.Vector3(0, 1, 0);
  for (let f = 0; f < N; f++) {
    const a = f * 2.39996 + R(`${seed}fa${f}`, -0.2, 0.2), age = f / (N - 1), lift = lerp(1.25, -0.35, age), L = R(`${seed}fl${f}`, 3.3, 4.1) * lerp(0.8, 1, age);
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    const at = (t: number) => dir.clone().multiplyScalar(L * (Math.cos(lift) * t * 0.95 + 0.05 * t)).add(UP.clone().multiplyScalar(L * (Math.sin(lift) * t - (0.42 + 0.2 * age) * t * t)));
    const base = age > 0.95 ? dry : dark.clone().lerp(lite, R(`${seed}fc${f}`, 0.15, 0.9) * (1 - age * 0.5));
    const M = 34;
    for (let i = 0; i < M; i++) {
      const t0 = i / M, t1 = (i + 1) / M, p0 = at(t0), p1 = at(t1), s0 = P.length / 3;
      for (const [q, w] of [[p0, 0.045 * (1 - t0) + 0.012], [p1, 0.045 * (1 - t1) + 0.012]] as [THREE.Vector3, number][]) for (const k of [-1, 1]) { P.push(q.x + side.x * w * k, q.y, q.z + side.z * w * k); C.push(0.42, 0.44, 0.13); }
      I.push(s0, s0 + 1, s0 + 2, s0 + 1, s0 + 3, s0 + 2);
      if (t0 < 0.14) continue;
      const len = 0.95 * Math.sin(Math.PI * Math.min(1, 0.16 + t0 * 0.82)) + 0.1, tan = p1.clone().sub(p0).normalize();
      for (const k of [-1, 1]) {
        const c = base.clone().multiplyScalar(R(`${seed}lc${f}-${i}-${k}`, 0.8, 1.2)), s = P.length / 3;
        const o = side.clone().multiplyScalar(k * 0.74).add(tan.clone().multiplyScalar(0.55));
        const mid = p0.clone().add(o.clone().multiplyScalar(len * 0.55)).add(new THREE.Vector3(0, -len * 0.12, 0));
        const end = p0.clone().add(o.clone().multiplyScalar(len * 0.95)).add(new THREE.Vector3(0, -len * R(`${seed}ld${f}-${i}-${k}`, 0.45, 0.7), 0));
        const w = tan.clone().multiplyScalar(0.042);
        for (const q of [p0.clone().sub(w.clone().multiplyScalar(0.5)), p0.clone().add(w.clone().multiplyScalar(0.5)), mid.clone().sub(w), mid.clone().add(w), end]) { P.push(q.x, q.y, q.z); C.push(c.r, c.g, c.b); }
        I.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
const trunkTex = () => canvasTex("kutTrunk", 128, 1024, (g) => {
  g.fillStyle = "#9c8a72"; g.fillRect(0, 0, 128, 1024);
  speckle(g, "kutt", 128, 1024, 500, ["#7c6b55", "#b7a68c", "#8d9a72"], 2, 9, 0.5);
  g.fillStyle = "#5d4e3d";
  for (let y = 0; y < 1024; y += 26) { g.globalAlpha = 0.55; g.fillRect(0, y + R(`tt${y}`) * 6, 128, 5); }
  g.globalAlpha = 1;
});
const Palm: React.FC<{ at: V3; h: number; lean: [number, number]; seed: string; s?: number }> = ({ at, h, lean, seed, s = 1 }) => {
  const { tube, top, leaves } = useMemo(() => {
    const top: V3 = [lean[0], h, lean[1]];
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(lean[0] * 0.75, h * 0.42, lean[1] * 0.75), new THREE.Vector3(...top));
    const g = new THREE.TubeGeometry(c, 40, 0.15, 14), p = g.attributes.position!;
    for (let i = 0; i <= 40; i++) {                                                     // thick swollen foot, slim top
      const t = i / 40, o = c.getPointAt(t), k = lerp(1.02, 0.66, t) + 0.7 * Math.exp(-t * 26);
      for (let j = 0; j <= 14; j++) { const n = i * 15 + j; p.setXYZ(n, o.x + (p.getX(n) - o.x) * k, o.y + (p.getY(n) - o.y) * k, o.z + (p.getZ(n) - o.z) * k); }
    }
    return { tube: g, top, leaves: crown(seed) };
  }, [h, lean, seed]);
  const tm = mat("kutTrunkM", () => new THREE.MeshStandardMaterial({ map: (() => { const t = trunkTex().clone(); t.rotation = Math.PI / 2; t.repeat.set(1, 1); t.needsUpdate = true; return t; })(), roughness: 0.95 }));
  return (
    <group position={at} scale={s}>
      <mesh geometry={tube} material={tm} castShadow receiveShadow />
      <mesh geometry={leaves} position={top} rotation-y={R(`${seed}r`) * TAU} material={two("leaf", "#ffffff", 0.62, true)} castShadow receiveShadow />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.93 + 0.4; return <Ball key={i} p={[top[0] + Math.cos(a) * 0.3, top[1] - 0.28 - (i % 2) * 0.17, top[2] + Math.sin(a) * 0.3]} r={0.15} s={[1, 1.2, 1]} m={std(i % 3 ? "#7f9a32" : "#b98a2f", 0.5)} />; })}
    </group>
  );
};

// ---- the ground ------------------------------------------------------------------------------------------------

const SOIL = [{ color: "#6a4c33", depth: 0.5 }, { color: "#8a6644", depth: 1.7 }, { color: "#5b5148", depth: 3.6 }, { color: "#45403c", depth: 12 }];
function strip(a: [number, number], b: [number, number], z0: number, z1: number, n = 60): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1, 1, 4, n), p = g.attributes.position!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), z = lerp(z0, z1, v);
    p.setXYZ(i, lerp(a[0], b[0], u), lerp(a[1], b[1], u), z);
    g.attributes.uv!.setXY(i, (u * l) / 3, z / 3);
  }
  g.computeVertexNormals();
  return g;
}
const groundTex = (key: string, base: string, cols: string[]) => canvasTex(`kutg${key}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, `kg${key}`, 512, 512, 1500, cols, 2, 11, 0.55);
});
const texMat = (key: string, base: string, cols: string[], rough = 0.95) => mat(`kutgm${key}`, () => new THREE.MeshStandardMaterial({ map: groundTex(key, base, cols), roughness: rough, side: THREE.DoubleSide }));

const Ground: React.FC = () => {
  const s = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-40, -30); sh.lineTo(-40, BED);
    for (const [x, y] of BUND) sh.lineTo(x, y);
    sh.lineTo(60, FIELD); sh.lineTo(60, -30); sh.closePath();
    const wall = BUND.slice(0, -1).map((p, i) => strip(p, BUND[i + 1]!, 0, FAR));
    const wat = new THREE.Shape();
    wat.moveTo(-40, BED); wat.lineTo(-0.75, BED); wat.lineTo(0.16, 0); wat.lineTo(-40, 0); wat.closePath();
    return { face: new THREE.ShapeGeometry(sh), wall, wat: new THREE.ShapeGeometry(wat), field: strip([3.6, FIELD], [120, FIELD], 0, FAR, 2), bed: strip([-90, BED], [-0.7, BED], 0, FAR, 2) };
  }, []);
  const mud = texMat("mud", "#7a5a3c", ["#5f452d", "#977250", "#6d7a3a"]), grass = texMat("grass", "#6f8d3a", ["#55752b", "#8ea84a", "#8a6c45", "#5d8130"]), wetmud = texMat("wet", "#5f5a34", ["#4a4a2a", "#6f7a3a", "#7d7748"], 0.35);
  const front = mat("kutWater", () => new THREE.MeshStandardMaterial({ map: canvasTex("kutWaterT", 64, 512, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 512);
    l.addColorStop(0, "#6fc3bd"); l.addColorStop(0.12, "#3f9c9d"); l.addColorStop(0.6, "#23707a"); l.addColorStop(1, "#184f59");
    g.fillStyle = l; g.fillRect(0, 0, 64, 512);
  }), transparent: true, opacity: 0.86, roughness: 0.2, side: THREE.DoubleSide }));
  useMemo(() => { const g = s.wat, p = g.attributes.position!; for (let i = 0; i < p.count; i++) g.attributes.uv!.setXY(i, 0.5, 1 - p.getY(i) / BED); }, [s]);
  const tuft = useMemo(() => [clump("gr", 12, 0.55), clump("gs", 9, 0.8)], []);
  const grassy = useMemo(() => {
    const out: Put[] = [];
    for (let i = 0; i < 5200; i++) {
      const z = -0.05 - (i < 2600 ? R(`gz${i}`) * 14 : R(`gz${i}`) * 70), u = R(`gx${i}`);
      // the crown's edges and the slope to the field; the footpath in the middle stays bare
      const x = u < 0.22 ? lerp(0.4, 1.05, u / 0.22) : lerp(1.75, 3.62, (u - 0.22) / 0.78);
      const y = x < 0.9 ? CROWN - 0.04 : x < 2.3 ? CROWN : x < 2.6 ? lerp(CROWN, CROWN - 0.12, (x - 2.3) / 0.3) : lerp(CROWN - 0.12, FIELD, (x - 2.6) / 1.1);
      out.push({ p: [x, y - 0.03, z], ry: R(`gr${i}`) * TAU, s: R(`gs${i}`, 0.12, 0.34), c: new THREE.Color().setHSL(R(`gc${i}`, 0.2, 0.27), 0.5, R(`gl${i}`, 0.5, 0.78)) });
    }
    return out;
  }, []);
  const piles = useMemo(() => { const o: Put[] = []; for (let z = -0.12; z > -60; z -= 0.27) o.push({ p: [0.2 + R(`pz${z}`, -0.03, 0.03), -0.55, z], s: [1, R(`ph${z}`, 0.88, 1.08), 1], ry: R(`pr${z}`) * 6, c: new THREE.Color().setHSL(0.09, 0.25, R(`pl${z}`, 0.5, 0.8)) }); return o; }, []);
  const pile = useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 1.75, 10), []);
  return (
    <>
      <mesh geometry={s.face} material={earthMaterial({ top: CROWN, layers: SOIL, depth: 5, wave: 0.12, stones: 0.35, stone: 0.07, seed: 4 })} receiveShadow />
      {s.wall.map((g, i) => <mesh key={i} geometry={g} material={i < 2 ? mud : i === 3 ? texMat("path", "#a5815a", ["#8d6c49", "#b99870", "#7f8a45"]) : grass} castShadow receiveShadow />)}
      <mesh geometry={s.field} material={wetmud} receiveShadow />
      <mesh geometry={s.bed} material={mud} />
      <mesh geometry={s.wat} material={front} position-z={-0.02} renderOrder={3} />
      <RiverSurface size={[90, 110]} at={[-44.85, 0, -55.02]} t={2.4} flow={[0.15, 0.3]} wave={0.07} scale={5.5} deep="#1f6670" shallow="#5fb0a8" foam={0.02} segments={[300, 340]} />
      <Many geo={pile} m={std("#c9b08a", 0.95)} list={piles} />
      {grassy.length ? [0, 1].map((k) => <Many key={k} geo={tuft[k]!} m={two("grassb", "#ffffff", 0.8, true)} list={grassy.filter((_, i) => i % 2 === k)} shadow={false} />) : null}
    </>
  );
};

export const MAN: V3 = [5.75, FIELD, -1.0];
const Paddy: React.FC = () => {
  const geos = useMemo(() => [clump("p1", 30, 0.55), clump("p2", 28, 0.62), clump("p3", 32, 0.46)], []);
  const list = useMemo(() => {
    const out: Put[] = [];
    let i = 0;
    for (let z = -0.1; z > -70;) {
      const step = z > -9 ? 0.2 : z > -25 ? 0.36 : 0.75, k = step / 0.2;
      const wide = 7 + -z * 0.62;
      for (let x = 3.8; x < 5 + wide; x += step) {
        i++;
        const px = x + R(`px${i}`, -0.04, 0.04) * k, pz = z + R(`pz${i}`, -0.04, 0.04) * k;
        if (Math.hypot(px - MAN[0], (pz - MAN[2]) * 0.8) < 0.3) continue;
        if (pz < -23 && pz > -24.6) continue;                                             // a small cross bund
        const h = R(`ph${i}`, 0.5, 0.66) * (pz > MAN[2] ? 0.8 : 1), w = Math.min(2, k) * 0.6;
        out.push({ p: [px, FIELD, pz], ry: R(`pr${i}`) * TAU, s: [w, h, w], c: new THREE.Color().setHSL(R(`pc${i}`, 0.2, 0.25), 0.55, R(`pl${i}`, 0.62, 0.86)) });
      }
      z -= step;
    }
    return out;
  }, []);
  return <>{geos.map((g, k) => <Many key={k} geo={g} m={two("paddy", "#ffffff", 0.7, true)} list={list.filter((_, i) => i % 3 === k)} />)}</>;
};

// ---- the houseboat ----------------------------------------------------------------------------------------------

const HALF = 7.2;
const beam = (t: number) => 1.72 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.7)), 0.72) + 0.05;
const sheer = (t: number) => 0.62 + 0.3 * t * t + 1.75 * Math.pow(Math.abs(t), 7);
const keel = (t: number) => -0.55 + 2.35 * Math.pow(Math.abs(t), 7.5);
function hullGeo(): THREE.BufferGeometry {
  const A = 72, B = 18, P: number[] = [], U: number[] = [], I: number[] = [];
  for (let i = 0; i <= A; i++) {
    const t = -1 + (2 * i) / A, b = beam(t), y1 = sheer(t), y0 = keel(t);
    for (let j = 0; j <= B; j++) {
      const a = -Math.PI / 2 + (Math.PI * j) / B, s = Math.sin(a), c = Math.cos(a);
      P.push(t * HALF, y1 - (y1 - y0) * Math.pow(c, 0.75), Math.sign(s) * b * Math.pow(Math.abs(s), 0.72));
      U.push((i / A) * 5, (j / B) * 1.25);
    }
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const k = i * (B + 1) + j; I.push(k, k + 1, k + B + 1, k + 1, k + B + 2, k + B + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
/** the thatched roof: arch sections whose size swells and dips along the boat; `edge` thickens it */
const roofAt = (x: number) => {
  const u = (x + 5.2) / 9.6, hump = 0.16 * Math.abs(Math.sin(u * Math.PI * 3)), front = Math.max(0, (x - 3.1) / 1.3);
  return { w: 1.66 + 0.06 * hump + front * 0.1, h: 1.32 + hump + 0.4 * front * front, y: 1.72 + 0.22 * front };
};
function roofGeo(x0: number, x1: number, grow: number): THREE.BufferGeometry {
  const A = 64, B = 28, P: number[] = [], U: number[] = [], I: number[] = [];
  for (let i = 0; i <= A; i++) {
    const x = lerp(x0, x1, i / A), r = roofAt(x);
    for (let j = 0; j <= B; j++) {
      const a = (Math.PI * j) / B, c = Math.cos(a), s = Math.sin(a);
      P.push(x, r.y + Math.pow(s, 0.85) * (r.h + grow), Math.sign(c) * Math.pow(Math.abs(c), 0.8) * (r.w + grow)); U.push((x - x0) / 1.6, (j / B) * 3);
    }
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const k = i * (B + 1) + j; I.push(k, k + B + 1, k + 1, k + 1, k + B + 1, k + B + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
const Houseboat: React.FC<{ at: V3; yaw: number; s?: number }> = ({ at, yaw, s = 1 }) => {
  const g = useMemo(() => ({ hull: hullGeo(), roof: roofGeo(-5.2, 4.4, 0.09), lining: roofGeo(-5.2, 4.4, 0) }), []);
  const hullM = mat("kutHull", () => new THREE.MeshStandardMaterial({ map: canvasTex("kutHullT", 1024, 512, (c) => {
    c.fillStyle = "#3b2618"; c.fillRect(0, 0, 1024, 512);
    speckle(c, "hl", 1024, 512, 900, ["#2a1a10", "#523620", "#5f4128"], 3, 26, 0.35);
    for (let y = 0; y < 512; y += 32) { c.fillStyle = "#160d07"; c.fillRect(0, y, 1024, 4); c.fillStyle = "#6f5434"; for (let x = 0; x < 1024; x += 40) c.fillRect(x, y - 4, 4, 10); }   // coir stitches
  }), roughness: 0.5, side: THREE.DoubleSide }));
  const thatch = mat("kutThatch", () => new THREE.MeshStandardMaterial({ map: canvasTex("kutThatchT", 512, 512, (c) => {
    c.fillStyle = "#b78f55"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) { c.globalAlpha = R(`tha${i}`, 0.2, 0.7); c.fillStyle = ["#8a6637", "#d8b57a", "#a47c45", "#6e5029", "#e6c98f"][i % 5]!; c.save(); c.translate(R(`thx${i}`) * 512, R(`thy${i}`) * 512); c.rotate(R(`thr${i}`, -0.18, 0.18)); c.fillRect(0, 0, 2.4, R(`thl${i}`, 12, 44)); c.restore(); }
    c.globalAlpha = 0.5; c.fillStyle = "#4d3719"; for (let y = 0; y < 512; y += 128) c.fillRect(0, y, 512, 7);
    c.globalAlpha = 1;
  }), roughness: 0.96, side: THREE.DoubleSide }));
  const matt = mat("kutMat", () => new THREE.MeshStandardMaterial({ map: canvasTex("kutMatT", 256, 256, (c) => {
    for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) { c.fillStyle = (x + y) % 2 ? "#c89f62" : "#a87f45"; c.fillRect(x * 16, y * 16, 15, 15); }
  }, [5, 1.4]), roughness: 0.85 }));
  const wood = std("#7a4a26", 0.45), cane = std("#d0a566", 0.6), pale = std("#efe3c8", 0.8), dark = std("#24170f", 0.9), brass = std("#d9a33a", 0.3, 0.7);
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      <mesh geometry={g.hull} material={hullM} castShadow receiveShadow />
      <Box p={[0, 0.6, 0]} s={[8.6, 0.08, 2.9]} m={std("#a97a48", 0.6)} />
      <Box p={[4.95, 0.82, 0]} s={[1.5, 0.07, 2.0]} m={std("#a97a48", 0.6)} />
      {/* rub rails and the tall carved stem */}
      {[-1, 1].map((k) => Array.from({ length: 30 }, (_, i) => { const a = -0.97 + (1.94 * i) / 30, b = a + 1.94 / 30; return <Rod key={`${k}${i}`} a={[a * HALF, sheer(a) + 0.02, k * (beam(a) + 0.02)]} b={[b * HALF, sheer(b) + 0.02, k * (beam(b) + 0.02)]} r={0.06} m={wood} seg={8} />; }))}
      {[1, -1].map((k) => <group key={k}><Rod a={[k * 7.05, 2.0, 0]} b={[k * 7.32, 2.95, 0]} r={0.13} r2={0.08} m={wood} /><Ball p={[k * 7.34, 3.02, 0]} r={0.13} m={brass} /></group>)}
      {/* cabin walls of woven mat with windows and white curtains */}
      <Box p={[-1.35, 1.18, 0]} s={[7.1, 1.2, 2.86]} m={matt} />
      {[-1, 1].map((k) => [-4.0, -2.35, -0.7, 0.95].map((x) => (
        <group key={`${k}${x}`} position={[x, 1.24, k * 1.44]}>
          <Box p={[0, 0, 0]} s={[1.02, 0.86, 0.07]} m={wood} /><Box p={[0, 0, k * 0.025]} s={[0.86, 0.7, 0.07]} m={dark} />
          {[-1, 1].map((j) => <Box key={j} p={[j * 0.31, 0, k * 0.05]} s={[0.22, 0.68, 0.06]} m={pale} />)}
        </group>
      )))}
      <Box p={[2.22, 1.3, 0]} s={[0.06, 1.35, 0.8]} m={dark} />
      <mesh geometry={g.roof} material={thatch} castShadow receiveShadow />
      <mesh geometry={g.lining} material={std("#8b6636", 0.9)} />
      {[-5.2, -2.0, 1.2, 4.4].map((x) => { const r = roofAt(x); return Array.from({ length: 16 }, (_, j) => { const p = (q: number): V3 => { const a = (Math.PI * q) / 16, c = Math.cos(a); return [x, r.y + Math.pow(Math.sin(a), 0.85) * (r.h + 0.12), Math.sign(c) * Math.pow(Math.abs(c), 0.8) * (r.w + 0.12)]; }; return <Rod key={`${x}${j}`} a={p(j)} b={p(j + 1)} r={0.065} m={cane} seg={8} />; }); })}
      {[-1, 1].map((k) => <Rod key={k} a={[-5.2, roofAt(-5.2).y, k * 1.76]} b={[3.1, 1.72, k * 1.76]} r={0.05} m={cane} seg={8} />)}
      {/* the open front veranda: posts, rail, a cane chair */}
      {[-1, 1].map((k) => [2.35, 4.3].map((x) => <Rod key={`${k}${x}`} a={[x, 0.6, k * 1.36]} b={[x, roofAt(x).y + 0.35, k * 1.5]} r={0.055} m={cane} />))}
      {[-1, 1].map((k) => [0.95, 1.2].map((y) => <Rod key={`${k}${y}`} a={[2.35, y, k * 1.38]} b={[4.3, y, k * 1.38]} r={0.03} m={cane} />))}
      <Box p={[3.1, 0.86, -0.55]} s={[0.55, 0.12, 0.55]} m={cane} /><Box p={[2.86, 1.14, -0.55]} s={[0.08, 0.6, 0.55]} m={cane} />
    </group>
  );
};

// ---- people ------------------------------------------------------------------------------------------------------

const Face: React.FC<{ y: number; skin: THREE.Material; wrap?: string }> = ({ y, skin, wrap }) => (
  <group position={[0, y, 0]}>
    <Ball p={[0, 0, 0]} r={0.108} s={[1, 1.16, 0.92]} m={skin} />
    <Ball p={[0.108, -0.01, 0]} r={0.02} s={[1, 1.4, 0.9]} m={skin} />
    {[-1, 1].map((k) => <React.Fragment key={k}><Ball p={[0.093, 0.028, k * 0.04]} r={0.013} m={std("#1a100b", 0.4)} /><Box p={[0.097, 0.055, k * 0.04]} s={[0.012, 0.01, 0.045]} m={std("#1a100b", 0.9)} /><Ball p={[0, 0, k * 0.1]} r={0.025} m={skin} /></React.Fragment>)}
    <Box p={[0.095, -0.045, 0]} s={[0.02, 0.014, 0.07]} m={std("#1a100b", 0.9)} />
    <Ball p={[-0.022, 0.035, 0]} r={0.113} s={[0.98, 1.05, 0.96]} m={std("#17110d", 0.9)} />
    {wrap ? <><mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0.1, 0]} material={std(wrap, 0.9)} castShadow><torusGeometry args={[0.1, 0.034, 10, 24]} /></mesh><Ball p={[-0.01, 0.1, 0]} r={0.098} s={[1, 0.6, 1]} m={std(wrap, 0.9)} /></> : null}
  </group>
);
/** a Kerala man, 1.65 m, facing +x: folded mundu, hands where `l` and `r` say */
const Man: React.FC<{ at: V3; yaw: number; shirt: string; cloth: string; skin?: string; wrap?: string; l: V3; r: V3; children?: React.ReactNode }> = ({ at, yaw, shirt, cloth, skin = "#7d4f33", wrap, l, r, children }) => {
  const sk = std(skin, 0.65), sh = std(shirt, 0.85), cl = std(cloth, 0.9);
  const arm = (k: number, h: V3) => {
    const s: V3 = [0, 1.34, k * 0.2], m: V3 = [(s[0] + h[0]) / 2 - 0.05, (s[1] + h[1]) / 2 - 0.1, (s[2] + h[2]) / 2 + k * 0.08], u: V3 = [lerp(s[0], m[0], 0.6), lerp(s[1], m[1], 0.6), lerp(s[2], m[2], 0.6)];
    return <><Ball p={s} r={0.075} m={sh} /><Rod a={s} b={u} r={0.068} r2={0.062} m={sh} /><Rod a={u} b={m} r={0.045} m={sk} /><Ball p={m} r={0.045} m={sk} /><Rod a={m} b={h} r={0.043} r2={0.032} m={sk} /><Ball p={h} r={0.046} s={[1.2, 1, 0.8]} m={sk} /></>;
  };
  return (
    <group position={at} rotation-y={yaw}>
      {[-1, 1].map((k) => <React.Fragment key={k}><Rod a={[k * 0.04, 0.02, k * 0.1]} b={[0, 0.5, k * 0.09]} r={0.042} r2={0.058} m={sk} /><Ball p={[k * 0.04 + 0.06, 0.03, k * 0.1]} r={0.05} s={[1.9, 0.7, 0.9]} m={sk} /></React.Fragment>)}
      <mesh position={[0, 0.66, 0]} scale={[0.8, 1, 1]} material={cl} castShadow receiveShadow><cylinderGeometry args={[0.165, 0.215, 0.5, 20]} /></mesh>
      <mesh position={[0, 0.9, 0]} scale={[0.82, 1, 1]} rotation-x={Math.PI / 2} material={cl} castShadow><torusGeometry args={[0.15, 0.04, 10, 24]} /></mesh>
      <mesh position={[0, 1.13, 0]} scale={[0.72, 1, 1]} material={sh} castShadow receiveShadow><capsuleGeometry args={[0.18, 0.28, 8, 18]} /></mesh>
      <Rod a={[0, 1.38, 0]} b={[0.01, 1.48, 0]} r={0.05} m={sk} />
      <Face y={1.555} skin={sk} wrap={wrap} />
      {arm(-1, l)}{arm(1, r)}{children}
    </group>
  );
};

/** a motor and pump at the foot of the bund; its pipe climbs over the crown and pours into the canal */
export const PUMP: V3 = [4.05, FIELD, -0.75];
const Pump: React.FC = () => {
  const z = PUMP[2], blue = std("#2368a8", 0.4, 0.3), steel = std("#c4ccd0", 0.35, 0.5), dark = std("#30363b", 0.6, 0.3);
  const pipe = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[4.05, FIELD + 0.62, z], [3.88, FIELD + 1.0, z], [2.95, CROWN - 0.02, z], [2.45, CROWN + 0.26, z], [1.6, CROWN + 0.3, z], [0.6, CROWN + 0.27, z], [-0.05, CROWN + 0.17, z]].map((p) => new THREE.Vector3(...(p as V3))), false, "catmullrom", 0.35), 90, 0.105, 18), [z]);
  const jet = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.03, CROWN + 0.17, z], [-0.3, CROWN + 0.08, z], [-0.55, CROWN - 0.2, z], [-0.7, -0.03, z]].map((p) => new THREE.Vector3(...(p as V3)))), 24, 0.085, 14), [z]);
  const water = mat("kutJet", () => new THREE.MeshStandardMaterial({ color: "#e4f6f5", roughness: 0.15, transparent: true, opacity: 0.88 }));
  return (
    <group>
      <Box p={[4.1, FIELD + 0.17, z]} s={[0.95, 0.34, 0.6]} m={std("#a39c90", 0.95)} />
      <mesh position={[4.05, FIELD + 0.52, z]} rotation-x={Math.PI / 2} material={blue} castShadow><cylinderGeometry args={[0.22, 0.22, 0.2, 28]} /></mesh>
      <mesh position={[4.35, FIELD + 0.52, z]} rotation-z={Math.PI / 2} material={blue} castShadow><cylinderGeometry args={[0.16, 0.16, 0.42, 24]} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[4.22 + i * 0.07, FIELD + 0.52, z]} rotation-y={Math.PI / 2} material={blue}><torusGeometry args={[0.165, 0.013, 6, 24]} /></mesh>)}
      <mesh position={[4.59, FIELD + 0.52, z]} rotation-z={Math.PI / 2} material={dark} castShadow><cylinderGeometry args={[0.15, 0.17, 0.08, 24]} /></mesh>
      <Rod a={[4.05, FIELD + 0.5, z + 0.1]} b={[4.05, FIELD + 0.5, z + 0.36]} r={0.09} m={steel} /><Rod a={[4.05, FIELD + 0.54, z + 0.36]} b={[4.05, FIELD - 0.05, z + 0.4]} r={0.09} m={steel} />
      <mesh geometry={pipe} material={steel} castShadow receiveShadow />
      {[2.05, 0.95].map((x) => <group key={x}><Box p={[x, CROWN + 0.1, z]} s={[0.12, 0.24, 0.34]} m={std("#7a4a26", 0.8)} /></group>)}
      <mesh geometry={jet} material={water} />
      {[0.2, 0.34, 0.5].map((r, i) => <mesh key={r} position={[-0.72, 0.05 + i * 0.004, z]} rotation-x={Math.PI / 2} material={water}><torusGeometry args={[r, 0.022 - i * 0.004, 8, 36]} /></mesh>)}
      {Array.from({ length: 26 }, (_, i) => <Ball key={i} p={[-0.72 + R(`jx${i}`, -0.3, 0.26), R(`jy${i}`, 0.04, 0.24), z + R(`jz${i}`, -0.26, 0.26)]} r={R(`jr${i}`, 0.012, 0.035)} m={water} />)}
    </group>
  );
};

/** the far side: a palm-lined shore with tiled houses, cheap crowns in two copies */
const FarShore: React.FC = () => {
  const g = useMemo(() => [crown("fa"), crown("fb")], []), trunk = useMemo(() => new THREE.CylinderGeometry(0.13, 0.2, 1, 7).translate(0, 0.5, 0), []);
  const s = useMemo(() => {
    const crowns: Put[] = [], trunks: Put[] = [], bush: Put[] = [];
    const put = (x: number, y: number, z: number, i: number) => { const h = R(`fh${i}`, 6, 11), lx = R(`fl${i}`, -0.12, 0.12); trunks.push({ p: [x, y, z], s: [1, h, 1], rz: -lx }); crowns.push({ p: [x + Math.sin(lx) * h, y + Math.cos(lx) * h, z], ry: R(`fr${i}`) * TAU, s: R(`fs${i}`, 0.85, 1.15), c: new THREE.Color().setHSL(0.25, 0.25, R(`fc${i}`, 0.62, 0.85)) }); };
    for (let i = 0; i < 70; i++) put(-72 + i * 2.1 + R(`fx${i}`, -1, 1), 0.6, -88 - R(`fz${i}`) * 12, i);
    for (let i = 0; i < 9; i++) put(lerp(0.9, 2.2, R(`bx${i}`)), CROWN, -27 - i * 6.5, 100 + i);
    for (let i = 0; i < 12; i++) put(8 + i * 4.6, FIELD + 0.5, -46 - R(`cz${i}`) * 3, 130 + i);
    for (let i = 0; i < 90; i++) bush.push({ p: [-72 + i * 1.7, 0.7, -86 - R(`uz${i}`) * 5], s: [R(`uw${i}`, 1.6, 3.4), R(`uh${i}`, 0.9, 1.8), 1.6], c: new THREE.Color().setHSL(R(`uc${i}`, 0.24, 0.31), 0.4, R(`ul${i}`, 0.07, 0.15)) });
    return { crowns, trunks, bush };
  }, []);
  return (
    <>
      {[0, 1].map((k) => <Many key={k} geo={g[k]!} m={two("leaf", "#ffffff", 0.62, true)} list={s.crowns.filter((_, i) => i % 2 === k)} shadow={false} />)}
      <Many geo={trunk} m={std("#8b7a62", 0.95)} list={s.trunks} shadow={false} />
      <Many geo={useMemo(() => new THREE.IcosahedronGeometry(1, 2), [])} m={std("#ffffff", 0.95)} list={s.bush} shadow={false} />
      <Box p={[-10, 0.1, -96]} s={[180, 1.2, 20]} m={std("#5c6b34", 0.95)} />
      <Box p={[60, FIELD + 0.25, -47.5]} s={[112, 0.7, 4]} m={std("#5f7a34", 0.95)} />
      <Box p={[60, FIELD + 0.16, -23.8]} s={[111, 0.4, 0.9]} m={std("#7d8a45", 0.95)} />
      {([[-26, "#e9dcc0"], [-9, "#c9dfe0"]] as const).map(([x, c]) => (
        <group key={x} position={[x, 0.7, -84]}><Box p={[0, 1.5, 0]} s={[6, 3, 4]} m={std(c, 0.9)} />
          <mesh position={[0, 3.9, 0]} rotation-y={Math.PI / 4} scale={[1.35, 1, 0.95]} material={std("#b4512f", 0.85)}><coneGeometry args={[3.9, 1.9, 4]} /></mesh></group>
      ))}
    </>
  );
};

/** the houseboat's place: its middle at the waterline */
export const BOAT: V3 = [-4.15, -0.02, -7.4];
export const Kuttanad: React.FC = () => {
  const S = 0.84, yaw = -1.0, bow = (x0: number, y: number, z = 0, x = x0 * S): V3 => [BOAT[0] + x * Math.cos(yaw) + z * Math.sin(yaw), BOAT[1] + y, BOAT[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
  return (
    <>
      <Ground />
      <Paddy />
      <Pump />
      <Houseboat at={BOAT} yaw={yaw} s={S} />
      {/* the boatman on the bow with his bamboo pole */}
      <Man at={bow(5.15, 0.76, 0.1)} yaw={yaw + 0.5} shirt="#f0ece0" cloth="#f7f3e6" wrap="#d8452e" l={[0.3, 1.12, -0.12]} r={[0.3, 1.42, 0.16]}>
        <Rod a={[0.22, 2.9, 0.75]} b={[0.42, -1.6, -0.72]} r={0.024} m={std("#c9a860", 0.6)} />
      </Man>
      {/* the farmer, one hand on his spade, looking up at the boat */}
      <Man at={MAN} yaw={Math.PI + 0.55} shirt="#e8742c" cloth="#3d6fb0" wrap="#f3ead2" r={[0.17, 1.63, 0.07]} l={[0.22, 1.04, -0.32]}>
        <Rod a={[0.26, 1.35, -0.33]} b={[0.24, 0.05, -0.38]} r={0.022} m={std("#b88a52", 0.7)} />
      </Man>
      <Palm at={[1.05, CROWN, -3.4]} h={6.7} lean={[-0.7, -0.3]} seed="pa" />
      <Palm at={[2.15, CROWN, -7.2]} h={8.6} lean={[1.5, -0.4]} seed="pb" />
      <Palm at={[1.1, CROWN, -13]} h={9.4} lean={[-1.0, 0]} seed="pc" />
      <Palm at={[2.2, CROWN, -20]} h={10} lean={[0.9, 0]} seed="pd" />
      <FarShore />
    </>
  );
};
