// Two places on one height scale (S-20261227-nb-4): on the right a cold-desert mountainside in Ladakh with a graded road
// zigzagging up to a pass (truck, painted parapet stones, prayer flags); on the left the rubble-covered Khumbu glacier
// with dome tents, mess tents and the icefall behind. The heights of the pass and the camp are the only true-to-scale
// thing: vehicles, people and tents are drawn larger. Pure functions, no figure typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";

export const PASS_Y = 6.7, CAMP_Y = 0, GAP = { l: -2.5, r: -1.1 };
const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- noise -----------------------------------------------------------------------------------------------
const GRID = Array.from({ length: 4096 }, (_, i) => random(`nb4n${i}`));
const cell = (x: number, y: number) => GRID[((x & 63) + (y & 63) * 64) & 4095]!;
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(cell(i, j), cell(i + 1, j), a), lerp(cell(i, j + 1), cell(i + 1, j + 1), a), b);
};
const fbm = (x: number, y: number, o = 5) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= 0.5; } return s; };
const ridge = (x: number, y: number, o = 5) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(noise(x, y) * 2 - 1); s += a * n * n; x = x * 2.07 + 11; y = y * 2.07 + 23; a *= 0.5; } return s; };

// ---- the road ----------------------------------------------------------------------------------------------
const ROAD = new THREE.CatmullRomCurve3(([
  [16, -4.6, 13.2], [9, -4.0, 12.6], [3, -3.3, 11.9], [0.6, -2.7, 10.9], [1.2, -1.9, 9.6], [4.5, -1.2, 8.9], [8.2, -0.5, 8.2], [9.7, 0.2, 7.1], [8.4, 1.0, 6.0],
  [4.6, 1.8, 5.4], [1.2, 2.5, 4.8], [0.0, 3.1, 3.9], [1.2, 3.9, 2.9], [4.6, 4.8, 2.3], [7.6, 5.5, 1.7], [8.6, 6.0, 0.8], [7.4, 6.45, 0.1], [4.6, PASS_Y, 0], [1.6, PASS_Y, 0], [0.5, 6.6, -1.2], [1.4, 6.3, -3.2], [4, 5.6, -5],
] as V3[]).map((p) => new THREE.Vector3(...p)), false, "centripetal");
const RS = ROAD.getSpacedPoints(420);
const HALF = 0.78;
/** the point on the road's top run at this x (the pass) */
export const onRoad = (k: number) => { const p = ROAD.getPointAt(k), t = ROAD.getTangentAt(k); return { p: [p.x, p.y, p.z] as V3, yaw: Math.atan2(-t.z, t.x), pitch: Math.asin(t.y) }; };

function ladakhY(x: number, z: number): { y: number; d: number } {
  let s = 0, w = 0, dm = 1e9, ry = 0;
  for (const p of RS) { const d2 = (p.x - x) ** 2 + (p.z - z) ** 2, q = 1 / (d2 * d2 + 0.02); s += p.y * q; w += q; if (d2 < dm) { dm = d2; ry = p.y; } }
  const d = Math.sqrt(dm), off = smooth(HALF, HALF + 1.3, d);
  let y = lerp(ry, s / w, off) + off * ((fbm(x * 0.55, z * 0.55) - 0.48) * 1.5 + (ridge(x * 1.3, z * 0.8) - 0.4) * 0.5);
  const back = Math.max(0, -z - 1.5);
  // the mountains behind the pass: a high one to the right, a shoulder to the left
  const m = 3.5 * Math.exp(-(((x - 8) / 4.6) ** 2)) + 2.6 * Math.exp(-(((x - 0.9) / 2.2) ** 2)) + 0.5;
  y += off * smooth(0, 12, back) * (m * (0.5 + 0.9 * ridge(x * 0.42 + 3, z * 0.42, 6)) + (ridge(x * 1.1, z * 1.1) - 0.4) * 0.9);
  y -= smooth(13, 28, back) * 14;
  return { y, d };
}
function khumbuY(x: number, z: number): number {
  const back = Math.max(0, -z - 4), front = Math.max(0, z - 4.5);
  let y = CAMP_Y + (fbm(x * 0.8, z * 0.8) - 0.48) * 0.7 - front * 0.62 + (ridge(x * 0.9, z * 0.6) - 0.4) * 1.5 * smooth(4, 9, z);
  // the icefall climbing behind the camp, broken into blocks and pinnacles, then the snow flanks
  y += Math.min(back, 14) * 0.3 + smooth(0, 3, back) * (ridge(x * 1.05, z * 0.8, 6) - 0.35) * 3 * (1 - smooth(12, 18, back));
  y += smooth(9, 24, back) * (7 * Math.exp(-(((x + 7.4) / 2.8) ** 2)) + 3.6 * Math.exp(-(((x + 3.4) / 1.7) ** 2))) * (0.45 + 0.95 * ridge(x * 0.4 + 7, z * 0.34, 6)) - smooth(20, 28, back) * 14;
  return y;
}
export const campGround = (x: number, z: number) => khumbuY(x, z);
export const passGround = (x: number, z: number) => ladakhY(x, z).y;

type Col = [number, number, number];
const hex = (h: string): Col => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mixC = (a: Col, b: Col, t: number): Col => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** a heightfield block with vertical cut sides down to `floor` */
function block(x0: number, x1: number, z0: number, z1: number, step: number, h: (x: number, z: number) => { y: number; c: (ny: number) => Col }, side: (x: number, y: number, z: number) => Col, cutX: number, floor = -16) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), P: number[] = [], C: Col[] = [], I: number[] = [], fn: ((ny: number) => Col)[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (i / nx) * (x1 - x0), z = z0 + (j / nz) * (z1 - z0), q = h(x, z); P.push(x, q.y, z); fn.push(q.c); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const N = g.getAttribute("normal"); for (let i = 0; i < fn.length; i++) C.push(fn[i]!(N.getY(i)));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C.flat(), 3));
  // the cut face along x = cutX
  const SP: number[] = [], SC: number[] = [], SI: number[] = [], rows = 40, col = cutX === x0 ? 0 : nx;
  for (let j = 0; j <= nz; j++) { const top = P[(j * (nx + 1) + col) * 3 + 1]!, z = P[(j * (nx + 1) + col) * 3 + 2]!; for (let k = 0; k <= rows; k++) { const y = lerp(top, floor, k / rows); SP.push(cutX, y, z); SC.push(...side(cutX, y, z)); } }
  for (let j = 0; j < nz; j++) for (let k = 0; k < rows; k++) { const a = j * (rows + 1) + k, b = a + 1, c = a + rows + 1, d = c + 1; SI.push(a, b, c, b, d, c); }
  const s = new THREE.BufferGeometry(); s.setAttribute("position", new THREE.Float32BufferAttribute(SP, 3)); s.setAttribute("color", new THREE.Float32BufferAttribute(SC, 3)); s.setIndex(SI); s.computeVertexNormals();
  return { g, s };
}

const Rocks: React.FC<{ n: number; at: (i: number) => [V3, number] | null; colors: string[]; seed: string }> = ({ n, at, colors, seed }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return; const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const q = at(i); const s = q ? q[1] : 0; o.position.set(...(q ? q[0] : ([0, -50, 0] as V3)));
      o.scale.set(s * (0.8 + random(`${seed}a${i}`) * 0.7), s * (0.5 + random(`${seed}b${i}`) * 0.5), s * (0.8 + random(`${seed}c${i}`) * 0.6)); o.rotation.set(random(`${seed}d${i}`) * 0.6, random(`${seed}e${i}`) * TAU, random(`${seed}f${i}`) * 0.6);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(colors[i % colors.length]!));
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial roughness={0.95} flatShading /></instancedMesh>;
};

export const Ladakh: React.FC = () => {
  const { g, s, road, tracks } = useMemo(() => {
    const A = hex("#8d6b47"), B = hex("#5c4633"), D = hex("#b8966a"), R = hex("#4d3d33"), S = hex("#f7fafc"), P = hex("#7d675c");
    const b = block(GAP.r, 15, -30, 17, 0.09, (x, z) => {
      const { y, d } = ladakhY(x, z), n = fbm(x * 0.9, z * 0.9 + y * 0.6), n2 = fbm(x * 3 + 5 + y * 1.7, z * 3 - y * 2.3), band = 0.5 + 0.5 * Math.sin(y * 2.3 + n * 7);
      return { y, c: (ny) => {
        let c = mixC(A, D, smooth(0.35, 0.65, n)); c = mixC(c, P, 0.35 * band); c = mixC(c, B, 1 - smooth(0.55, 0.86, ny)); c = mixC(c, R, 0.4 * smooth(0.5, 0.75, n2));
        const snow = smooth(7.6, 8.9, y + (n - 0.5) * 3.5) * smooth(0.4, 0.66, ny) + 0.95 * smooth(0.52, 0.57, n2 * 0.45 + n * 0.55) * smooth(-1, 5, y) * smooth(0.75, 0.9, ny) * smooth(HALF + 0.2, HALF + 0.7, d);
        return mixC(c, S, clamp01(snow));
      } };
    }, (x, y, z) => { const n = fbm(z * 0.5, y * 1.6), k = 0.5 + 0.5 * Math.sin(y * 3 + n * 6 + z * 0.4); return mixC(mixC(B, A, k), R, n * 0.6); }, GAP.r);
    const ribbon = (hw0: number, hw1: number, up: number) => {
      const P2: number[] = [], I: number[] = [], n = RS.length;
      RS.forEach((p, i) => { const a = RS[Math.max(0, i - 1)]!, c = RS[Math.min(n - 1, i + 1)]!, tx = c.x - a.x, tz = c.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
        P2.push(p.x + nx * hw0, p.y + up, p.z + nz * hw0, p.x + nx * hw1, p.y + up, p.z + nz * hw1); if (i < n - 1) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); });
      const r = new THREE.BufferGeometry(); r.setAttribute("position", new THREE.Float32BufferAttribute(P2, 3)); r.setIndex(I); r.computeVertexNormals(); return r;
    };
    return { ...b, road: ribbon(-0.66, 0.66, 0.05), tracks: [ribbon(-0.36, -0.2, 0.065), ribbon(0.2, 0.36, 0.065)] };
  }, []);
  // painted parapet stones on the valley side of the road
  const stones = useMemo(() => { const o: { p: V3; yaw: number; c: string }[] = []; const n = 150;
    for (let i = 6; i < n - 12; i++) { const k = i / n, p = ROAD.getPointAt(k), t = ROAD.getTangentAt(k), l = Math.hypot(t.x, t.z), sx = -t.z / l, sz = t.x / l, sgn = sz >= 0 ? 1 : -1; if (Math.abs(sz) < 0.45) continue; const x = p.x + sx * sgn * 0.74, z = p.z + sz * sgn * 0.74; if (x < GAP.r + 0.2) continue; o.push({ p: [x, p.y + 0.12, z], yaw: Math.atan2(-t.z, t.x), c: i % 2 ? "#f3f1ea" : "#f2b51c" }); } return o; }, []);
  return (
    <group>
      <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.96} /></mesh>
      <mesh geometry={s} receiveShadow><meshStandardMaterial vertexColors roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={road} receiveShadow><meshStandardMaterial color="#5d5a57" roughness={0.95} side={THREE.DoubleSide} /></mesh>
      {tracks.map((t, i) => <mesh key={i} geometry={t} receiveShadow><meshStandardMaterial color="#7d7770" roughness={0.95} side={THREE.DoubleSide} /></mesh>)}
      {stones.map((q, i) => <mesh key={i} position={q.p} rotation-y={q.yaw} castShadow><boxGeometry args={[0.26, 0.22, 0.14]} /><meshStandardMaterial color={q.c} roughness={0.8} /></mesh>)}
      <Rocks n={700} seed="lr" colors={["#8a6243", "#a98560", "#6f5140", "#94776a"]} at={(i) => { const x = GAP.r + 0.2 + random(`lx${i}`) * 13, z = -6 + random(`lz${i}`) * 22, q = ladakhY(x, z); return q.d < 1 ? null : [[x, q.y, z], 0.06 + random(`ls${i}`) ** 4 * 0.24]; }} />
    </group>
  );
};

export const Khumbu: React.FC = () => {
  const { g, s } = useMemo(() => {
    const G = hex("#8b8984"), G2 = hex("#b0aca3"), DK = hex("#5e5e60"), W = hex("#f8fbfd"), I = hex("#a9d3e6"), I2 = hex("#3f93bd"), RK = hex("#5b5a62");
    return block(-15, GAP.l, -32, 17, 0.09, (x, z) => {
      const y = khumbuY(x, z), n = fbm(x * 0.7 + 3, z * 0.7), n2 = fbm(x * 3.5, z * 3.5), back = -z - 4;
      return { y, c: (ny) => {
        let rub = mixC(mixC(G, G2, smooth(0.35, 0.65, n2)), DK, 0.5 * smooth(0.5, 0.7, n)); const ice = mixC(I2, W, smooth(0.35, 0.85, ny));
        rub = mixC(rub, ice, smooth(0.52, 0.6, n) * 0.75);
        rub = mixC(rub, mixC(I2, I, smooth(0.4, 0.8, ny)), smooth(4.5, 7.5, z) * smooth(0.95, 0.7, ny) * 0.8);
        let c = mixC(rub, ice, smooth(-0.8, 1.6, back + (n - 0.5) * 3));
        c = mixC(c, RK, smooth(10, 14, back) * (1 - smooth(0.42, 0.6, ny + (n2 - 0.5) * 0.35)));
        return c;
      } };
    }, (x, y, z) => { const n = fbm(z * 0.6, y * 2), k = 0.5 + 0.5 * Math.sin(y * 4 + n * 7); return mixC(mixC(I2, I, k), W, n * 0.7); }, GAP.l);
  }, []);
  return (
    <group>
      <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.85} /></mesh>
      <mesh geometry={s} receiveShadow><meshStandardMaterial vertexColors roughness={0.6} side={THREE.DoubleSide} /></mesh>
      <Rocks n={900} seed="kr" colors={["#7d7b78", "#a5a199", "#5d5c5e", "#c1bcb1"]} at={(i) => { const x = -13 + random(`kx${i}`) * 10.4, z = -3.5 + random(`kz${i}`) * 18; return [[x, khumbuY(x, z), z], 0.05 + random(`ks${i}`) ** 4 * 0.26]; }} />
    </group>
  );
};

/** an expedition dome tent, 1 unit in radius before scale: panels, black pole sleeves, a door, a white flysheet edge */
export const Dome: React.FC<{ x: number; z: number; yaw?: number; s?: number; color?: string; top?: string }> = ({ x, z, yaw = 0, s = 1, color = "#f7b500", top = "#e9632a" }) => {
  const skin = useMemo(() => { const g = new THREE.SphereGeometry(1, 48, 24, 0, TAU, 0, Math.PI / 2), p = g.getAttribute("position"), c: number[] = [], a = new THREE.Color(color), b = new THREE.Color(top);
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), th = Math.atan2(Z, X), sag = 1 - 0.09 * Math.abs(Math.sin(th * 3)) * (1 - Y * 0.6); p.setXYZ(i, X * sag, Math.pow(Y, 0.9) * 0.82, Z * sag); const q = Y > 0.62 ? b : a; c.push(q.r, q.g, q.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }, [color, top]);
  const poles = useMemo(() => [0, 1, 2].map((k) => { const t = (k * Math.PI) / 3; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI, X = Math.cos(a), Y = Math.sin(a); return new THREE.Vector3(X * Math.cos(t) * 1.01, Math.pow(Math.max(0, Y), 0.9) * 0.835, X * Math.sin(t) * 1.01); })), 40, 0.018, 6); }), []);
  return (
    <group position={[x, campGround(x, z) + 0.02, z]} rotation-y={yaw} scale={s}>
      <mesh geometry={skin} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.55} side={THREE.DoubleSide} /></mesh>
      {poles.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#2a2a2e" roughness={0.5} /></mesh>)}
      {/* the porch with its open door */}
      <mesh position={[0, 0.02, 0.62]} scale={[0.5, 0.66, 0.5]} castShadow><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
      <mesh position={[0, 0.02, 0.74]} scale={[0.33, 0.55, 0.42]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#2c2320" roughness={0.9} /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[1.04, 1.1, 0.08, 32]} /><meshStandardMaterial color="#d9d6cd" roughness={0.9} /></mesh>
      {[0.5, 1.9, 3.3, 4.6].map((a) => <mesh key={a} position={[Math.cos(a) * 1.25, 0.28, Math.sin(a) * 1.25]} rotation={[0, -a, 0.95]}><cylinderGeometry args={[0.008, 0.008, 0.85, 4]} /><meshStandardMaterial color="#f2f2ee" /></mesh>)}
    </group>
  );
};

/** a long mess tent with a round roof */
export const Mess: React.FC<{ x: number; z: number; yaw?: number; s?: number; color?: string }> = ({ x, z, yaw = 0, s = 1, color = "#f6a81c" }) => (
  <group position={[x, campGround(x, z) + 0.02, z]} rotation-y={yaw} scale={s}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow><cylinderGeometry args={[0.95, 0.95, 3, 32, 1, false, 0, Math.PI]} /><meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide} /></mesh>
    {[-1.5, -0.75, 0, 0.75, 1.5].map((v) => <mesh key={v} position={[v, 0, 0]} rotation-y={Math.PI / 2}><torusGeometry args={[0.96, 0.03, 6, 32, Math.PI]} /><meshStandardMaterial color="#c9721a" /></mesh>)}
    {[-0.75, 0.1, 0.75].map((v) => <mesh key={v} position={[v, 0.42, 0.87]} rotation-x={-0.42}><planeGeometry args={[0.34, 0.24]} /><meshStandardMaterial color="#e9f3f7" roughness={0.3} /></mesh>)}
  </group>
);

const FLAGS = ["#2f6fd0", "#f6f6f2", "#d8322c", "#2f9a4c", "#f5c322"];
/** a string of prayer flags sagging between two points */
export const PrayerFlags: React.FC<{ a: V3; b: V3; sag?: number; n?: number; size?: number }> = ({ a, b, sag = 0.7, n = 16, size = 0.3 }) => {
  const at = (t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
  const cord = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => new THREE.Vector3(...at(i / 14)))), 40, 0.015, 5), [a.join(), b.join()]);
  const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  return <group><mesh geometry={cord}><meshStandardMaterial color="#efe9dc" /></mesh>
    {Array.from({ length: n }, (_, i) => { const p = at((i + 0.5) / n); return <mesh key={i} position={[p[0], p[1] - size * 0.55, p[2]]} rotation={[0.25 * Math.sin(i * 2.1), yaw, 0.12 * Math.sin(i * 1.3)]} castShadow><planeGeometry args={[size * 0.85, size]} /><meshStandardMaterial color={FLAGS[i % 5]} side={THREE.DoubleSide} roughness={0.8} /></mesh>; })}</group>;
};
export const Pole: React.FC<{ at: V3; h: number }> = ({ at, h }) => <mesh position={[at[0], at[1] + h / 2, at[2]]} castShadow><cylinderGeometry args={[0.035, 0.05, h, 8]} /><meshStandardMaterial color="#6b4a30" roughness={0.9} /></mesh>;

/** a climber in a down suit */
export const Climber: React.FC<{ at: V3; yaw?: number; color: string }> = ({ at, yaw = 0, color }) => {
  const cap = (p: V3, r: number, l: number, c: string, rot: V3 = [0, 0, 0]) => <mesh position={p} rotation={rot} castShadow><capsuleGeometry args={[r, l, 6, 14]} /><meshStandardMaterial color={c} roughness={0.75} /></mesh>;
  return <group position={at} rotation-y={yaw}>
    {cap([-0.12, 0.38, 0], 0.1, 0.52, "#23262e", [0.12, 0, 0])}{cap([0.12, 0.38, 0], 0.1, 0.52, "#23262e", [-0.18, 0, 0])}
    {cap([0, 1.02, 0], 0.23, 0.32, color)}{cap([-0.31, 0.98, 0.05], 0.085, 0.42, color, [-0.3, 0, -0.2])}{cap([0.31, 0.98, 0.05], 0.085, 0.42, color, [-0.3, 0, 0.2])}
    <mesh position={[0, 1.02, -0.27]} castShadow><boxGeometry args={[0.36, 0.55, 0.22]} /><meshStandardMaterial color="#28507e" roughness={0.8} /></mesh>
    <mesh position={[0, 1.5, 0]} castShadow><sphereGeometry args={[0.16, 18, 14]} /><meshStandardMaterial color={color} /></mesh>
    <mesh position={[0, 1.49, 0.06]}><sphereGeometry args={[0.125, 18, 14]} /><meshStandardMaterial color="#b77a55" /></mesh>
  </group>;
};

/** a two-axle Indian tipper, front to +x: orange cab with glass, bumper, lamps and mirrors; ribbed steel body with gravel */
export const Tipper: React.FC<{ at: V3; yaw: number; pitch: number; s?: number }> = ({ at, yaw, pitch, s = 1 }) => {
  const box = (p: V3, d: V3, c: string, o: { r?: number; m?: number; rot?: V3; e?: string } = {}) => <mesh position={p} rotation={o.rot ?? [0, 0, 0]} castShadow receiveShadow><boxGeometry args={d} /><meshStandardMaterial color={c} roughness={o.r ?? 0.5} metalness={o.m ?? 0.05} emissive={o.e ?? "#000"} emissiveIntensity={o.e ? 0.5 : 0} /></mesh>;
  const cab = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.5, 0); sh.lineTo(1.55, 0.85); sh.lineTo(1.32, 1.72); sh.quadraticCurveTo(1.28, 1.86, 1.1, 1.86); sh.lineTo(0.05, 1.86); sh.lineTo(0, 0); return new THREE.ExtrudeGeometry(sh, { depth: 2.0, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }).translate(0, 0, -1.0); }, []);
  const wheel = (x: number, z: number, w: number) => <group key={`${x}${z}`} position={[x, 0.5, z]} rotation-x={Math.PI / 2}><mesh castShadow><cylinderGeometry args={[0.5, 0.5, w, 28]} /><meshStandardMaterial color="#1c1c1e" roughness={0.9} /></mesh><mesh><cylinderGeometry args={[0.28, 0.28, w + 0.03, 20]} /><meshStandardMaterial color="#c9ccce" roughness={0.4} metalness={0.5} /></mesh><mesh><cylinderGeometry args={[0.11, 0.11, w + 0.1, 12]} /><meshStandardMaterial color="#b4342a" /></mesh></group>;
  return <group position={at} rotation={[0, yaw, 0]} scale={s}><group rotation-z={pitch}>
    {box([-0.3, 0.78, 0], [5.4, 0.22, 0.9], "#2b2b2e")}
    <mesh geometry={cab} position={[1.05, 0.72, 0]} castShadow receiveShadow><meshStandardMaterial color="#e8761a" roughness={0.38} /></mesh>
    {box([2.55, 1.98, 0], [0.05, 0.78, 1.75], "#16242e", { r: 0.12, m: 0.3, rot: [0, 0, 0.26] })}
    {[-1.06, 1.06].map((z) => <React.Fragment key={z}>{box([1.72, 1.98, z], [0.95, 0.66, 0.03], "#16242e", { r: 0.12, m: 0.3 })}{box([1.7, 1.12, z], [0.05, 0.8, 0.03], "#a04c0c")}{box([2.0, 1.45, z], [0.2, 0.05, 0.05], "#23262a")}{box([2.62, 1.98, z * 1.17], [0.06, 0.5, 0.2], "#1c1c1e")}{box([1.72, 1.02, z], [1.3, 0.14, 0.035], "#f7f3e6")}</React.Fragment>)}
    {box([2.66, 0.72, 0], [0.16, 0.34, 2.2], "#f1ede0")}{box([2.64, 1.18, 0], [0.06, 0.34, 1.2], "#23262a")}
    {[-0.82, 0.82].map((z) => <mesh key={z} position={[2.67, 1.14, z]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.13, 0.13, 0.06, 18]} /><meshStandardMaterial color="#fff6d8" emissive="#fff0c0" emissiveIntensity={0.7} /></mesh>)}
    {box([1.75, 2.72, 0], [0.8, 0.16, 1.7], "#f2b51c")}
    {/* the tipping body */}
    {box([-1.15, 1.08, 0], [3.9, 0.14, 2.2], "#3c4246")}
    {[-1.08, 1.08].map((z) => <React.Fragment key={z}>{box([-1.15, 1.72, z], [3.9, 1.2, 0.09], "#f0c02a", { r: 0.55 })}{[-2.95, -2.3, -1.6, -0.9, -0.2, 0.6].map((x) => box([x, 1.72, z * 1.06], [0.12, 1.24, 0.1], "#cf9c12"))}{box([-1.15, 2.33, z * 1.03], [3.96, 0.1, 0.16], "#cf9c12")}</React.Fragment>)}
    {box([0.78, 1.95, 0], [0.09, 1.75, 2.2], "#f0c02a")}{box([-3.08, 1.7, 0], [0.09, 1.15, 2.2], "#e0ae1c")}
    <mesh position={[-1.15, 2.1, 0]} scale={[1.85, 0.55, 1.0]} castShadow><icosahedronGeometry args={[1, 3]} /><meshStandardMaterial color="#8f8a83" roughness={1} flatShading /></mesh>
    {[wheel(1.72, -0.92, 0.32), wheel(1.72, 0.92, 0.32), wheel(-1.9, -0.88, 0.56), wheel(-1.9, 0.88, 0.56)]}
  </group></group>;
};

/** the yellow road-marker board on its two masonry feet; the words are laid over it */
export const Marker: React.FC<{ at: V3; w: number; h: number; lift: number; yaw?: number }> = ({ at, w, h, lift, yaw = 0 }) => {
  const shape = (W: number, H: number, r: number) => { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(-W / 2, H - r); s.quadraticCurveTo(-W / 2, H, -W / 2 + r, H); s.lineTo(W / 2 - r, H); s.quadraticCurveTo(W / 2, H, W / 2, H - r); s.lineTo(W / 2, 0); s.closePath(); return s; };
  const mk = (W: number, H: number, r: number, d: number) => new THREE.ExtrudeGeometry(shape(W, H, r), { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  const [rim, face] = useMemo(() => [mk(w, h, 0.35, 0.24), mk(w - 0.24, h - 0.22, 0.27, 0.05)], [w, h]);
  return <group position={at} rotation-y={yaw}>
    {[-1, 1].map((q) => <mesh key={q} position={[q * w * 0.36, lift / 2 - 0.4, 0]} castShadow><boxGeometry args={[0.42, lift + 0.8, 0.36]} /><meshStandardMaterial color="#efece2" roughness={0.9} /></mesh>)}
    <group position={[0, lift, -0.1]}><mesh geometry={rim} castShadow receiveShadow><meshStandardMaterial color="#1d1d1f" roughness={0.6} /></mesh><mesh geometry={face} position={[0, 0.11, 0.25]}><meshStandardMaterial color="#ffb400" emissive="#ff9d00" emissiveIntensity={0.3} roughness={0.55} /></mesh></group>
  </group>;
};

/** the high-altitude sky behind both places: deep blue, paler near the ridges, with thin torn cloud */
export const Sky: React.FC = () => {
  const map = useMemo(() => { const c = document.createElement("canvas"); c.width = 540; c.height = 960; const g = c.getContext("2d")!, im = g.createImageData(540, 960), a = hex("#1d5fae"), b = hex("#8fc3ea");
    for (let y = 0; y < 960; y++) for (let x = 0; x < 540; x++) { const q = smooth(0.1, 0.5, y / 960), n = smooth(0.5, 0.72, fbm(x / 95, y / 34 + 5)) * 0.8 * smooth(0.18, 0.32, y / 960), k = mixC(mixC(a, b, q), [1, 1, 1], n), o = (y * 540 + x) * 4; const cc = new THREE.Color(...k).convertLinearToSRGB(); im.data[o] = cc.r * 255; im.data[o + 1] = cc.g * 255; im.data[o + 2] = cc.b * 255; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  return <mesh position={[0, -14.7, -84]} rotation-x={(-14 * Math.PI) / 180}><planeGeometry args={[46, 78]} /><meshBasicMaterial map={map} fog={false} /></mesh>;
};
