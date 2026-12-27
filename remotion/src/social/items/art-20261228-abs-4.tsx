// A Billion Switches, social day 2026-12-28, Story abs-4: the models. Concorde to scale (61.66 m long, 25.6 m span: needle
// nose, ogival delta, four engines in two boxes under the wing, one tall fin, no tailplane), plain white, and the view
// down on the clouds from very high up. Units are metres; the nose points to +z. `STRETCH` lengthens the whole airframe
// from the nose back: 8 inches drawn 25 times bigger, so the eye can see it (the picture says so).
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle, type Pose } from "./art-20261225-abs-1";

export const LEN = 61.66, NOSE = 31, EXAG = 25, STRETCH = 1 + (8 * 0.0254 * EXAG) / LEN;
const pw = (keys: [number, number][], v: number) => {
  for (let i = 1; i < keys.length; i++) if (v <= keys[i]![0] || i === keys.length - 1) { const [a, x] = keys[i - 1]!, [b, y] = keys[i]!; return x + ((y - x) * (v - a)) / (b - a); }
  return 0;
};
const c01 = (t: number) => Math.min(1, Math.max(0, t));

/** the camera: a normal still camera, rolled by `roll` degrees */
export type RollPose = Pose & { roll: number };
const aim = (c: THREE.PerspectiveCamera, p: RollPose) => {
  c.position.set(...p.pos); c.up.set(0, 1, 0); c.lookAt(...p.look); c.rotateZ((p.roll * Math.PI) / 180);
  c.fov = p.fov; c.near = 1; c.far = 900; c.updateProjectionMatrix(); c.updateMatrixWorld();
};
export const RollCam: React.FC<{ pose: RollPose }> = ({ pose }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => aim(camera, pose));
  return null;
};
export function project(p: V3, pose: RollPose, w: number, h: number): [number, number] {
  const c = new THREE.PerspectiveCamera(pose.fov, w / h, 1, 900); aim(c, pose);
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
}

const phys = (key: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs28-${key}`, () => new THREE.MeshPhysicalMaterial(p));
const HOT = new THREE.Color("#ff7f42"), WHITE = new THREE.Color("#ffffff");
const heat = (t: number) => WHITE.clone().lerp(HOT, c01(t) * 0.85);
const M = {
  body: () => phys("body", { vertexColors: true, map: canvasTex("abs28-body", 1024, 4096, (g) => {
    g.fillStyle = "#f3f4f3"; g.fillRect(0, 0, 1024, 4096);
    speckle(g, "b", 1024, 4096, 80, ["#e6e8e8", "#fbfbfa"], 30, 140, 0.3);
    g.fillStyle = "rgba(96,106,116,.55)";
    for (let i = 1; i < 21; i++) g.fillRect(0, i * 195, 1024, i % 4 ? 2 : 5);
    for (const u of [130, 330, 694, 894]) g.fillRect(u, 700, 2, 3400);
  }), roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.22, side: THREE.DoubleSide }),
  wing: () => phys("wing", { vertexColors: true, map: canvasTex("abs28-wing", 1536, 4096, (g) => {
    // x = 0..13 m out from the axis, y = 14..54 m behind the nose
    const X = (m: number) => (m / 13) * 1536, Y = (d: number) => ((d - 14) / 40) * 4096;
    g.fillStyle = "#f1f2f1"; g.fillRect(0, 0, 1536, 4096);
    speckle(g, "w", 1536, 4096, 90, ["#e4e7e8", "#fafaf9"], 40, 190, 0.3);
    const ln = (a: [number, number], b: [number, number], w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); };
    const thin = "rgba(96,106,116,.5)", bold = "#5b6570";
    for (let d = 20; d < 50; d += 2.5) ln([0, d], [13, d], 3, thin);
    for (const y of [2.6, 4.1, 5.6, 7.1, 8.6, 10.1, 11.6]) ln([y, 14], [y, 50], 3, thin);
    // the elevons: three each side, inner one beside the engines
    ln([1.6, 49.6], [12.5, 49.6], 11, bold);
    for (const y of [1.6, 4.0, 6.85, 9.7, 12.5]) ln([y, 49.6], [y, 54], 9, bold);
  }), roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.25, side: THREE.DoubleSide }),
  white: () => phys("white", { color: "#eff1f1", roughness: 0.32, clearcoat: 0.5, side: THREE.DoubleSide }),
  nacelle: () => phys("nacelle", { color: "#d3d8dc", roughness: 0.36, clearcoat: 0.4, side: THREE.DoubleSide }),
  glass: () => phys("glass", { color: "#0d141c", roughness: 0.07, metalness: 0.2, clearcoat: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }),
  seam: () => phys("seam", { color: "#5b6570", roughness: 0.6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }),
  metal: () => phys("metal", { color: "#8d8a88", roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide }),
  dark: () => phys("dark", { color: "#15181c", roughness: 0.7, side: THREE.DoubleSide }),
  core: () => phys("core", { color: "#ff9b45", emissive: "#ff7a22", emissiveIntensity: 1.5 }),
};

/** the body's section `d` metres behind the nose tip: half width, half height, centre height */
export function sect(d: number) {
  const n = (1 - (1 - c01(d / 14)) ** 1.75) ** 0.92, t = c01((d - 45) / (LEN - 45)), k = 1 - t ** 1.75;
  return { w: 1.44 * n * k, h: 1.66 * n * k, y: -0.55 * (1 - n) + 0.95 * t ** 1.7 };
}
const skinAt = (d: number, phi: number, o = 0): V3 => { const s = sect(d); return [Math.sin(phi) * (s.w + o), s.y + Math.cos(phi) * (s.h + o), NOSE - d]; };

function grid(nu: number, nv: number, at: (u: number, v: number) => { p: V3; uv?: [number, number]; c?: THREE.Color }) {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [], w = nv + 1;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = at(i / nu, j / nv); pos.push(...q.p); uv.push(...(q.uv ?? [0, 0])); const c = q.c ?? WHITE; col.push(c.r, c.g, c.b); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a patch on the skin between two stations and two angles (degrees from the crown) */
const Patch: React.FC<{ d: [number, number]; a: [number, number]; m?: THREE.Material; slant?: number }> = ({ d, a, m, slant = 0 }) => {
  const g = useMemo(() => grid(8, 8, (u, v) => ({ p: skinAt(d[0] + (d[1] - d[0]) * u + slant * v, ((a[0] + (a[1] - a[0]) * v) * Math.PI) / 180, 0.02) })), [d, a, slant]);
  return <mesh geometry={g} material={m ?? M.glass()} />;
};

const DOORS = [11.2, 25.4, 42.8];
const Body: React.FC = () => {
  const g = useMemo(() => grid(260, 64, (u, v) => { const d = LEN * u ** 1.35; return { p: skinAt(d, v * Math.PI * 2), uv: [v, 1 - d / LEN], c: heat(1.1 - d / 15) }; }), []);
  return (
    <group>
      <mesh geometry={g} material={M.body()} castShadow receiveShadow />
      {[1, -1].map((s) => (
        <group key={s}>
          {/* the visor's glass and the side panes */}
          <Patch d={[6.3, 8.5]} a={[2 * s, 27 * s]} /><Patch d={[6.7, 8.7]} a={[30 * s, 56 * s]} slant={0.5} />
          {Array.from({ length: 62 }, (_, i) => 12.6 + i * 0.52).filter((d) => DOORS.every((e) => d < e - 0.35 || d > e + 1.1)).map((d) => <Patch key={d} d={[d, d + 0.21]} a={[62 * s, 69 * s]} />)}
          {DOORS.map((d) => ([[d, d + 0.08, 52, 92], [d + 0.8, d + 0.88, 52, 92], [d, d + 0.88, 52, 54], [d, d + 0.88, 90, 92]] as const).map((q) => <Patch key={q.join()} d={[q[0], q[1]]} a={[q[2] * s, q[3] * s]} m={M.seam()} />))}
        </group>
      ))}
    </group>
  );
};

// the ogee leading edge: metres behind the nose at each distance out from the axis
const EDGE: [number, number][] = [[0.9, 15.4], [1.3, 16.6], [1.6, 18], [2.0, 20], [2.95, 24], [4.1, 28], [5.6, 32], [7.5, 36], [9.7, 40], [11.6, 43.6], [12.4, 45.7], [12.72, 47.4], [12.8, 48.8]];
const curve = new THREE.CatmullRomCurve3(EDGE.map(([y, d]) => new THREE.Vector3(y, d, 0)));
const LE = curve.getPoints(600).map((p) => [p.x, p.y] as [number, number]);
export const TE = (y: number) => pw([[0, 52.6], [6.9, 52.4], [12.8, 51.0]], y);
export const WY = -0.95;
const wingY = (y: number) => WY - 0.75 * c01((y - 3) / 9.8) ** 2;

const Wing: React.FC<{ side: number }> = ({ side }) => {
  const g = useMemo(() => grid(180, 64, (u, v) => {
    const y = 0.9 + 11.9 * Math.sin((u * Math.PI) / 2) ** 0.9, a = pw(LE, y), b = TE(y), ch = b - a, top = v <= 0.5, q = top ? v * 2 : 2 - v * 2, c = (1 - Math.cos(q * Math.PI)) / 2;
    const d = a + ch * c, th = Math.min(0.62, 0.021 * ch + 0.05) * Math.sin(Math.PI * c ** 0.8) ** 0.75, droop = 0.35 * (1 - c01((d - a) / 3)) ** 2;
    return { p: [side * y, wingY(y) + (top ? th : -th * 0.6) - droop, NOSE - d], uv: [y / 13, 1 - (d - 14) / 40], c: heat(0.9 - (d - a) / 2.6) };
  }), [side]);
  return <mesh geometry={g} material={M.wing()} receiveShadow />;
};

/** a box of two engines under one wing: two intakes in front, two round nozzles behind the wing's back edge */
const Engines: React.FC<{ side: number }> = ({ side }) => {
  const cowl = useMemo(() => grid(24, 48, (u, v) => {
    const d = 38.4 + u * 14.6, a = v * Math.PI * 2, n = 0.34 + 0.22 * c01((u - 0.75) / 0.25), sq = (t: number) => Math.sign(t) * Math.abs(t) ** n;
    return { p: [side * 5.42 + sq(Math.cos(a)) * 1.5, -2.15 + sq(Math.sin(a)) * (0.92 - 0.1 * u), NOSE - d] };
  }), [side]);
  const noz = useMemo(() => new THREE.LatheGeometry([[0.6, 0], [0.72, 0], [0.76, -0.9], [0.7, -2], [0.6, -2.3], [0.54, -2.2], [0.5, -0.8]].map(([r, y]) => new THREE.Vector2(r, y)), 48), []);
  return (
    <group>
      <mesh geometry={cowl} material={M.nacelle()} castShadow receiveShadow />
      <mesh position={[side * 5.42, -2.15, NOSE - 38.5]} material={M.dark()}><boxGeometry args={[2.7, 1.6, 0.1]} /></mesh>
      <mesh position={[side * 5.42, -2.1, NOSE - 52.95]} material={M.dark()}><boxGeometry args={[2.7, 1.45, 0.1]} /></mesh>
      {[-0.74, 0.74].map((x) => (
        <group key={x} position={[side * 5.42 + x, -2.05, NOSE - 52.6]}>
          <group rotation-x={Math.PI / 2}><mesh geometry={noz} material={M.metal()} castShadow receiveShadow /></group>
          <mesh position={[0, 0, -1.1]} material={M.dark()}><cylinderGeometry args={[0.1, 0.1, 0.1, 8]} /></mesh>
          <mesh position={[0, 0, -1.0]} rotation-y={Math.PI} material={M.core()}><circleGeometry args={[0.4, 32]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** the fin's edge line, (metres behind the nose, height) */
export const FIN: [number, number][] = [[42.2, 1.35], [45.6, 2.25], [54.3, 8.05], [57.6, 8.05], [57.9, 4.6], [57.0, 0.9]];
const Fin: React.FC = () => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); FIN.forEach(([d, y], i) => (i ? s.lineTo(d - NOSE, y) : s.moveTo(d - NOSE, y))); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.1, bevelSegments: 4 }); e.translate(0, 0, -0.07); e.rotateY(Math.PI / 2); return e;
  }, []);
  // the rudder's hinge and the split between its two halves
  const seam = (a: [number, number], b: [number, number]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return <mesh key={a.join()} position={[0, (a[1] + b[1]) / 2, NOSE - (a[0] + b[0]) / 2]} rotation-x={Math.atan2(b[1] - a[1], b[0] - a[0])} material={M.seam()}><boxGeometry args={[0.36, 0.035, L]} /></mesh>; };
  return <group><mesh geometry={g} material={M.white()} castShadow receiveShadow />{[seam([53.9, 1.6], [56.1, 8.0]), seam([54.9, 4.5], [57.9, 4.5])]}</group>;
};

export const Concorde: React.FC<{ stretch?: number }> = ({ stretch = STRETCH }) => (
  <group position={[0, 0, NOSE * (1 - stretch)]} scale={[1, 1, stretch]}>
    <Body /><Fin />{[1, -1].map((s) => <group key={s}><Wing side={s} /><Engines side={s} /></group>)}
  </group>
);

// ---- the Earth from very high: a painted plate behind the plane, clouds by noise on a ball, haze toward the limb
const hash = (x: number, y: number, z: number) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function noise(x: number, y: number, z: number) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t: number) => t * t * t * (t * (t * 6 - 15) + 10), a = f(x - X), b = f(y - Y), c = f(z - Z), L = (p: number, q: number, t: number) => p + (q - p) * t;
  return L(L(L(hash(X, Y, Z), hash(X + 1, Y, Z), a), L(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), a), b), L(L(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), a), L(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), a), b), c);
}
const fbm = (x: number, y: number, z: number, o: number) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 4.7; z = z * 2.03 + 7.1; a *= 0.5; } return s; };
const smooth = (a: number, b: number, v: number) => { const t = c01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const earthTex = () => canvasTex("abs28-earth", 810, 1440, (g) => {
  const W = 810, H = 1440, img = g.createImageData(W, H), R = 100, h = 22, foc = 1350, apexX = 250, limb = 455;
  const dip = Math.acos(R / (R + h)); // the angle from level down to the limb
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    // a camera whose middle ray points at the limb's highest point
    const a = (i - apexX) / foc, b = -(j - limb) / foc, n = 1 / Math.hypot(a, b, 1), cd = Math.cos(dip), sd = Math.sin(dip);
    const dx = a * n, dy = (b * cd - sd) * n, dz = (cd + b * sd) * n, oy = R + h;
    const B = oy * dy, C = oy * oy - R * R, D = B * B - C;
    let r: number, gr: number, bl: number;
    if (D > 0) {
      const t = -B - Math.sqrt(D), x = dx * t, y = oy + dy * t, z = dz * t, mu = -(dx * x + dy * y + dz * z) / R; // how squarely we look at it
      const s = 0.2, wx = fbm(x * s, y * s, z * s, 3) * 2.4, wz = fbm(x * s + 9, y * s, z * s + 3, 3) * 2.4;
      const cl = (o: number) => fbm(x * 0.34 + wx - o, y * 0.34, z * 0.34 + wz + o * 0.4, 7);
      const c0 = cl(0), c = smooth(0.47, 0.66, c0), lit = c01(0.62 + (c0 - cl(0.09)) * 6.5);
      const sea = [7, 40, 84], cloud = [104 + 118 * lit, 124 + 104 * lit, 156 + 76 * lit];
      r = sea[0]! + (cloud[0]! - sea[0]!) * c; gr = sea[1]! + (cloud[1]! - sea[1]!) * c; bl = sea[2]! + (cloud[2]! - sea[2]!) * c;
      const hz = Math.exp(-mu * 5.2); r += (150 - r) * hz; gr += (203 - gr) * hz; bl += (246 - bl) * hz;
      const dim = 0.86 - 0.16 * c01((j - 900) / 540); r *= dim; gr *= dim; bl *= dim;
    } else {
      const near = Math.sqrt(Math.max(0, oy * oy - B * B)) - R, e = Math.exp(-near / 0.9), k = Math.exp(-near / 4.2); // height of the ray over the ground
      r = 4 + 16 * k + 150 * e; gr = 9 + 58 * k + 150 * e; bl = 26 + 140 * k + 90 * e;
    }
    const o = (j * W + i) * 4; img.data[o] = Math.min(255, r); img.data[o + 1] = Math.min(255, gr); img.data[o + 2] = Math.min(255, bl); img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
/** the plate stands square to the camera, `dist` metres away, filling the frame */
export const EarthBelow: React.FC<{ pose: RollPose; dist?: number; aspect: number }> = ({ pose, dist = 260, aspect }) => {
  const { p, q, h } = useMemo(() => {
    const c = new THREE.PerspectiveCamera(pose.fov, aspect, 1, 900); aim(c, pose);
    return { p: new THREE.Vector3(0, 0, -dist).applyQuaternion(c.quaternion).add(c.position), q: c.quaternion.clone(), h: 2 * dist * Math.tan((pose.fov * Math.PI) / 360) };
  }, [pose, dist, aspect]);
  return <mesh position={p} quaternion={q}><planeGeometry args={[h * aspect * 1.01, h * 1.01]} /><meshBasicMaterial map={earthTex()} fog={false} toneMapped={false} /></mesh>;
};
