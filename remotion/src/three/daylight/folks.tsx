// Cartoon people for the daylight kit (built-like-that, 2027-01-02): Dave and Ray of "Pick a Lane", and the rig any
// other story's people can be dressed on. Ported from the owner-approved stills' plain three.js
// (channels/_labs/giant-structures/mackinac/people.js) to React Three Fiber, with every pose a plain number prop.
//
// Units are metres. A figure stands on y = 0 at its origin and faces +z; its left hand is on the +x side.
// Everything is a pure function of the props and `f` (the frame): no clocks, no Math.random. Geometry is built once
// per shape and cached (a continuous prop such as `grip` or `brow` is quantised into a handful of cached shapes).
//
//   <Dave f={f} at={[0,0,0]} yaw={0.3} brow={1} lids={0} mouth="clench" sweat={1} pray={1} />
//   <Ray f={f} at={[1,0,0]} mouth="halfSmile" handR={[-0.1,1,0.4]} poseR="pinch" palmR={[0,-1,0]} />
//   <Keys at={bodyPoint(rayProps, "pinchR")} swing={0.2} />
//
// `bodyPoint(props, name)` answers where a figure's head, eyes, mouth, chest, wrists, palms and fingertips are (in its
// parent's space) for the camera and for props such as the keys.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./stage";

export type Who = "dave" | "ray";
export type Mouth = "neutral" | "smile" | "halfSmile" | "clench" | "open" | "horror" | "pray";
export type HandPose = "open" | "grip" | "point" | "pray" | "pinch";
export type ArmPose = "down" | "hips" | "wave" | "wheel" | "head" | "offer";

// ---- small helpers ------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const arr = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const q = (x: number, n: number) => Math.round(clamp(x, -1, 1) * n) / n;
/** a seeded generator (same seed → same numbers) */
function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const CACHE = new Map<string, unknown>();
function once<T>(key: string, make: () => T): T {
  if (!CACHE.has(key)) CACHE.set(key, make());
  return CACHE.get(key) as T;
}

// ---- geometry builders (ported from people.js) --------------------------------------------------------------------
/** a rounded box with flat faces (the three.js add-on's loses them) */
export class RoundBoxGeometry extends THREE.BoxGeometry {
  constructor(w: number, h: number, d: number, seg = 4, r = 0.05) {
    const n = 2 * seg + 1;
    super(1, 1, 1, n, n, n);
    r = Math.min(r, w / 2, h / 2, d / 2);
    const p = this.attributes.position!, N = this.attributes.normal!, S = [w / 2, h / 2, d / 2];
    const v = [0, 0, 0], qq = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      const c = [p.getX(i), p.getY(i), p.getZ(i)];
      if (Math.max(...c.map(Math.abs)) < 0.4999) continue;
      const o = [0, 0, 0];
      c.forEach((x, a) => {
        const k = Math.round((x + 0.5) * n), neg = k <= seg, e = neg ? k / seg : (n - k) / seg;
        qq[a] = (neg ? -1 : 1) * (S[a]! - r);
        o[a] = (neg ? -1 : 1) * Math.tan(((1 - e) * Math.PI) / 4);
      });
      const l = Math.hypot(o[0]!, o[1]!, o[2]!) || 1;
      v[0] = o[0]! / l; v[1] = o[1]! / l; v[2] = o[2]! / l;
      p.setXYZ(i, qq[0]! + v[0] * r, qq[1]! + v[1] * r, qq[2]! + v[2] * r);
      N.setXYZ(i, v[0], v[1], v[2]);
    }
  }
}

/** a tapered tube with round ends along a smooth curve; `col` gives a vertex colour along it (t 0..1) */
function taper(pts: THREE.Vector3[], radii: number[], o: { seg?: number; rad?: number; uv?: number; col?: (t: number) => [number, number, number] } = {}) {
  const { seg = 28, rad = 18, uv = 6, col } = o;
  const cu = new THREE.CatmullRomCurve3(pts, false, "centripetal"), L = cu.getLength(), fr = cu.computeFrenetFrames(seg, false);
  const R = (t: number) => {
    const x = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(x));
    return radii[i]! + (radii[i + 1]! - radii[i]!) * (x - i);
  };
  const P: number[] = [], U: number[] = [], I: number[] = [], C: number[] = [], ring: [number, number, number][] = [];
  for (let k = 4; k > 0; k--) { const a = (k / 4) * (Math.PI / 2); ring.push([0, R(0) * Math.cos(a), -R(0) * Math.sin(a)]); }
  for (let i = 0; i <= seg; i++) ring.push([i, R(i / seg), 0]);
  for (let k = 1; k <= 4; k++) { const a = (k / 4) * (Math.PI / 2); ring.push([seg, R(1) * Math.cos(a), R(1) * Math.sin(a)]); }
  ring.forEach(([i, r, off], j) => {
    const c = cu.getPointAt(i / seg).addScaledVector(fr.tangents[i]!, off);
    for (let k = 0; k <= rad; k++) {
      const a = (k / rad) * TAU;
      const n = fr.normals[i]!.clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i]!, Math.sin(a));
      P.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
      U.push(((i / seg) * L + off) * uv, (k / rad) * R(0.4) * TAU * uv);
      if (col) C.push(...col(i / seg));
      if (j && k) { const s = rad + 1, z = j * s + k; I.push(z - s - 1, z - 1, z - s, z - s, z - 1, z); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  if (col) g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
const merge = (gs: THREE.BufferGeometry[]) => {
  const m = mergeGeometries(gs, false);
  if (!m) throw new Error("folks: geometries don't merge");
  gs.forEach((g) => g.dispose());
  return m;
};

// ---- the head: unit radius, facing +z ------------------------------------------------------------------------------
const front = (x: number, y: number) => 0.97 * Math.sqrt(Math.max(0, 1 - (x / 0.92) ** 2 - (y / 1.14) ** 2));
function skull(v: THREE.Vector3, k = 1) {
  const y = v.y;
  v.x *= 0.92 * k * (1 - 0.1 * sm(-0.2, -1, y) + 0.05 * sm(0.5, 0, Math.abs(y + 0.25)));
  v.y *= 1.14 * k;
  v.z *= 0.97 * k;
}
function shell(fn: (v: THREE.Vector3) => [number, number, number] | void, n = 110) {
  const g = new THREE.SphereGeometry(1, n, n), p = g.attributes.position!, v = V(0, 0, 0), col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const c = fn(v) || [1, 1, 1];
    p.setXYZ(i, v.x, v.y, v.z);
    col.push(...c);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
const curveOn = (pts: [number, number][], z = 0.02) => pts.map(([x, y]) => V(x, y, front(x, y) + z));
function patch(w: number, up: (u: number) => number, lo: (u: number) => number, z: number, nx = 40, ny = 10) {
  const P: number[] = [], I: number[] = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
    const u = (i / nx) * 2 - 1, x = u * w, a = up(u), b = lo(u), y = a + ((b - a) * j) / ny;
    P.push(x, y, front(x, y) + z);
    if (i && j) { const s = ny + 1, k = i * s + j; I.push(k - s - 1, k - s, k - 1, k - s, k, k - 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
const rgb = (c: THREE.Color, k: number): [number, number, number] => [c.r * k, c.g * k, c.b * k];

/** everything of the two looks that never changes */
const LOOK = {
  dave: { skin: "#e6a683", blush: "#d9745c", nose: "#e0906f", ear: "#c9785e", hair: "#4a2a17", beard: "#6b3c20", brow: ["#5a3320", "#4a2916"], stache: ["#6b3c20", "#7a4727", "#5a3019"], iris: "#4f8a4a", ring: "#24451f" },
  ray: { skin: "#d69873", blush: "#c2694f", nose: "#cb805f", ear: "#b8705a", hair: "#a9a8a4", beard: "#c9c7c1", brow: ["#a8a6a0", "#c4c2bc"], stache: ["#bdbbb5", "#dad8d2", "#aeaca6"], iris: "#5c86a3", ring: "#26445c" },
} as const;

const phys = (color: string, roughness: number, o: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, side: THREE.DoubleSide, ...o });
const skinMat = (c: string | THREE.Color) =>
  new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.52, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ff9a78"), side: THREE.DoubleSide });

function headMats(who: Who) {
  return once(`mat:head:${who}`, () => {
    const L = LOOK[who];
    const vc = skinMat("#ffffff"); vc.vertexColors = true;
    const hair = phys("#ffffff", 0.66, { vertexColors: true, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffd6a8") });
    return {
      skinV: vc, skin: skinMat(L.skin), nose: skinMat(L.nose), ear: skinMat(L.ear), lip: skinMat(who === "dave" ? "#b85f4c" : "#b0604f"),
      crease: skinMat(who === "dave" ? "#b56c52" : "#a65d46"),
      lash: skinMat("#4a2519"), lashLow: skinMat("#b36a52"),
      white: phys("#fdfaf2", 0.22, { clearcoat: 1, clearcoatRoughness: 0.08 }),
      iris: phys(L.iris, 0.3, { clearcoat: 1 }), ring: phys(L.ring, 0.4), pupil: phys("#07080a", 0.15, { clearcoat: 1 }),
      spark: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
      hair, beard: phys("#ffffff", 0.74, { vertexColors: true, sheen: 0.55, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffbe8c") }),
      brow: L.brow.map((c) => phys(c, 0.8)), stache: L.stache.map((c) => phys(c, 0.75)),
      inside: new THREE.MeshStandardMaterial({ color: "#4a1113", roughness: 0.6, side: THREE.DoubleSide }),
      tongue: skinMat("#c4545a"),
      teeth: phys("#fffaf0", 0.25, { clearcoat: 0.6 }), gap: new THREE.MeshStandardMaterial({ color: "#b9a493", roughness: 0.6 }),
      sweat: new THREE.MeshPhysicalMaterial({ color: "#dff3ff", roughness: 0.05, transparent: true, opacity: 0.8, clearcoat: 1, envMapIntensity: 2 }),
      navy: phys("#24407a", 0.85, { sheen: 0.4 }), navyDark: phys("#1c3262", 0.85), badge: phys("#f2b92c", 0.45, { metalness: 0.4 }),
    };
  });
}

/** the parts of a head that never change (per person) */
function headGeo(who: Who) {
  return once(`geo:head:${who}`, () => {
    const D = who === "dave", L = LOOK[who];
    const sk = new THREE.Color(L.skin), pk = new THREE.Color(L.blush);
    const skin = shell((v) => {
      skull(v);
      const c = sk.clone();
      // cheeks: a warm blush; a hint of it on the nose side
      const a = Math.exp(-(((Math.abs(v.x) - 0.5) / 0.22) ** 2 + ((v.y + 0.2) / 0.2) ** 2)) * (v.z > 0 ? 0.55 : 0);
      c.lerp(pk, a);
      return [c.r, c.g, c.b];
    });
    const H = new THREE.Color(L.hair), B = new THREE.Color(L.beard);
    // the hair cap: Dave's is a dark base under his locks (fine grooves, not clay); Ray's shows under his cap
    const hair = shell((v) => {
      const a = Math.atan2(v.x, v.z);
      const line = (D ? 0.72 : 0.66) - 0.5 * sm(0.55, 1.25, Math.abs(a)) - 0.75 * sm(1.5, 2.1, Math.abs(a));
      const k = sm(line - 0.02, line + 0.2, v.y);
      const w = 0.5 + 0.5 * Math.sin(a * (D ? 70 : 38) + v.y * 13 + Math.sin(v.y * 9) * 1.5);
      const top = sm(0.3, 0.9, v.y);
      const h = -0.05 + k * (D ? 0.1 + 0.06 * top : 0.075) + k * (D ? 0.012 : 0.02) * w;
      skull(v, 1 + h);
      return rgb(H, D ? 0.32 + 0.22 * w : 0.5 + 0.4 * w);
    }, 150);
    const locks = D ? daveLocks() : null;
    const beard = D ? beardShell(B) : null;
    const beardLocks = D ? daveBeardLocks(B) : null;
    const cap = D ? null : capGeo();
    // age: Ray's forehead, crow's feet and smile folds
    const lines = D ? null : merge([
      ...[0.66, 0.74].map((y) => taper(curveOn([[-0.3, y - 0.02], [-0.12, y + 0.02], [0.12, y + 0.02], [0.3, y - 0.02]], 0.004), [0.006, 0.011, 0.011, 0.006], { seg: 14, rad: 8 })),
      ...[-1, 1].flatMap((s) => [0, 1].map((i) => taper(curveOn([[s * 0.64, 0.19 - i * 0.07], [s * 0.72, 0.15 - i * 0.1], [s * 0.78, 0.12 - i * 0.14]], 0.004), [0.006, 0.009, 0.004], { seg: 8, rad: 6 }))),
      ...[-1, 1].map((s) => taper(curveOn([[s * 0.24, -0.22], [s * 0.33, -0.36], [s * 0.36, -0.5]], 0.006), [0.005, 0.011, 0.005], { seg: 12, rad: 8 })),
    ]);
    return { skin, hair, locks, beard, beardLocks, cap, lines };
  });
}

/** Dave's tousled hair: many fine locks over the cap, swept up and to his right, a few curls on the forehead */
function daveLocks() {
  const rr = rng(8), gs: THREE.BufferGeometry[] = [];
  const cols = ["#3b2011", "#4a2a17", "#5b351d", "#2f1a0e", "#6a3f22"].map((c) => new THREE.Color(c));
  const N = 420;
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996, t = Math.sqrt((i + 0.5) / N) * 0.97;
    const n = V(Math.sin(a) * t, Math.sqrt(1 - t * t), Math.cos(a) * t);
    if (n.z > 0.5 && n.y < 0.72) continue; // the face
    if (n.y < 0.34 && n.z > -0.15) continue; // the temples and ears
    if (n.y < 0.12) continue;
    const base = V(n.x * 0.95, n.y * 1.2, n.z * 1.0);
    const side = n.x > 0.55 ? 0.08 : 0.3;
    const sw = V(side + (rr() - 0.5) * 0.5, (rr() - 0.5) * 0.15, 0.25 * (n.z > 0 ? 1 : -0.7) + (rr() - 0.5) * 0.4);
    sw.addScaledVector(n, -sw.dot(n)).normalize();
    const curl = n.clone().cross(sw).normalize(), ph = rr() * TAU, len = 0.34 + rr() * 0.22, lift = 0.07 + rr() * 0.05;
    const pts = [0, 0.22, 0.45, 0.68, 0.86, 1].map((k) => base.clone()
      .addScaledVector(sw, (k - 0.08) * len)
      .addScaledVector(n, -0.03 + lift * Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.75))
      .addScaledVector(curl, 0.05 * Math.sin(k * 6 + ph) * k));
    const c = cols[i % cols.length]!, r0 = 0.034 + rr() * 0.02;
    gs.push(taper(pts, [r0, r0 * 1.15, r0, r0 * 0.7, r0 * 0.4, 0.004], { seg: 14, rad: 9, col: (u) => rgb(c, 0.65 + 0.45 * u) }));
  }
  // forehead curls, falling forward over the hairline
  for (let i = 0; i < 16; i++) {
    const x = -0.42 + (i / 15) * 0.84 + (rr() - 0.5) * 0.06, y = 0.97 + (rr() - 0.5) * 0.05;
    const base = V(x, y, front(x, y) * 0.9 + 0.08), ph = rr() * TAU, c = cols[i % cols.length]!;
    const pts = [0, 0.25, 0.5, 0.75, 1].map((k) => base.clone().add(V(0.05 * Math.sin(k * 5 + ph), 0.04 - k * 0.11, 0.06 * Math.sin(k * 3.1) + k * 0.05)));
    gs.push(taper(pts, [0.03, 0.036, 0.03, 0.018, 0.004], { seg: 12, rad: 9, col: (u) => rgb(c, 0.7 + 0.4 * u) }));
  }
  return merge(gs);
}

function beardFn(B: THREE.Color) {
  return (v: THREE.Vector3): [number, number, number] => {
    const az = Math.atan2(v.x, v.z), a = Math.abs(az);
    const line = -0.3 + 0.42 * sm(0.55, 1.15, a), back = sm(1.9, 1.5, a);
    const m = Math.exp(-((v.x / 0.4) ** 4 + ((v.y + 0.52) / 0.2) ** 4));
    const k = sm(line + 0.04, line - 0.22, v.y) * back;
    const w = 0.5 + 0.5 * Math.sin(az * 55 + Math.sin(v.y * 8) * 1.5);
    const side = sm(-0.05, -0.55, v.y);
    const h = -0.04 + k * (0.07 + 0.11 * side + 0.16 * sm(-0.5, -1, v.y)) + k * 0.025 * w * (0.4 + 0.6 * side);
    skull(v, 1 + h * (1 - m) + -0.05 * m);
    if (k > 0.3) v.y -= 0.12 * sm(-0.75, -1.1, v.y);
    return rgb(B, 0.42 + 0.5 * w);
  };
}
const beardShell = (B: THREE.Color) => shell(beardFn(B), 170);

/** soft locks on the beard's surface, pointing down with a little curl: breaks the clay look */
function daveBeardLocks(B: THREE.Color) {
  const rr = rng(21), fn = beardFn(B), gs: THREE.BufferGeometry[] = [];
  const cols = ["#6b3c20", "#7a4727", "#5a3019", "#84512c"].map((c) => new THREE.Color(c));
  for (let i = 0; i < 260; i++) {
    const az = (rr() - 0.5) * 3.2, y = -0.2 - rr() * 0.78;
    const d = V(Math.sin(az) * Math.sqrt(1 - y * y), y, Math.cos(az) * Math.sqrt(1 - y * y));
    // keep the mouth and the cheeks above the beard line clear
    const a = Math.abs(az), line = -0.3 + 0.42 * sm(0.55, 1.15, a);
    if (y > line - 0.12 || a > 1.75) continue;
    if (Math.exp(-((d.x / 0.42) ** 4 + ((d.y + 0.52) / 0.22) ** 4)) > 0.25) continue;
    const p = d.clone(); fn(p);
    const out = d.clone().normalize(), c = cols[i % cols.length]!, ph = rr() * TAU, len = 0.12 + rr() * 0.1;
    const down = V(0, -1, 0).addScaledVector(out, 0.25).normalize();
    const pts = [0, 0.33, 0.66, 1].map((k) => p.clone().addScaledVector(out, -0.025 + 0.02 * Math.sin(k * Math.PI)).addScaledVector(down, k * len)
      .add(V(0.02 * Math.sin(k * 5 + ph), 0, 0)));
    gs.push(taper(pts, [0.028, 0.03, 0.02, 0.004], { seg: 8, rad: 8, col: (u) => rgb(c, 0.55 + 0.4 * u) }));
  }
  return merge(gs);
}

/** Ray's navy cap: crown, curved brim, gold badge, button */
function capGeo() {
  const crown = shell((v) => {
    const k = sm(0.36, 0.4, v.y);
    skull(v, 1 + (k ? 0.15 + 0.06 * sm(0.5, 1, v.y) : -0.3));
  }, 120);
  const g = new THREE.CylinderGeometry(0.86, 0.86, 0.06, 48, 6, false, -1.15, 2.3), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setZ(i, z + (Math.hypot(x, z) > 0.4 ? 0.55 * Math.cos(x * 1.2) : 0));
    p.setY(i, p.getY(i) - 0.22 * x * x - 0.1 * Math.max(0, z - 0.4));
  }
  g.computeVertexNormals();
  // the crown's panel seams
  const seams = merge([-0.5, 0, 0.5].map((x) => taper([V(x * 0.9, 0.5, front(x * 0.9, 0.5) * 1.17 + 0.01), V(x * 0.6, 1.0, 0.62), V(x * 0.2, 1.3, 0.28), V(0, 1.37, 0)], [0.008, 0.008, 0.008, 0.006], { seg: 16, rad: 6 })));
  return { crown, brim: g, badge: new RoundBoxGeometry(0.42, 0.2, 0.05, 4, 0.03), seams };
}

/** brows (both sides, two layers each) for a brow value: -1 angry .. 0 .. 1 lifted and afraid */
function browGeo(who: Who, b: number) {
  return once(`geo:brow:${who}:${b}`, () => {
    const N: [number, number][] = [[0.12, 0.56], [0.34, 0.64], [0.58, 0.55]];
    const UP: [number, number][] = [[0.1, 0.75], [0.32, 0.71], [0.6, 0.53]];
    const DN: [number, number][] = [[0.1, 0.46], [0.32, 0.6], [0.6, 0.62]];
    const to = b >= 0 ? UP : DN, k = Math.abs(b);
    const pts = N.map(([x, y], i) => [lerp(x, to[i]![0], k), lerp(y, to[i]![1], k)] as [number, number]);
    const thick = who === "dave" ? 1.15 : 1;
    return [0, 1].map((layer) => merge([-1, 1].map((s) =>
      taper(pts.map(([x, y]) => V(s * x, y + layer * 0.045, front(x, y) + 0.055 + layer * 0.01)), [0.055 * thick, 0.078 * thick, 0.062 * thick, 0.02], { seg: 16, rad: 12 }))));
  });
}

/** moustache strands (droop or lift with the mouth) */
function stacheGeo(who: Who, lift: number) {
  return once(`geo:stache:${who}:${lift}`, () => {
    const D = who === "dave";
    return [0, 1, 2].map((layer) => merge([-1, 1].map((s) => {
      const pts: [number, number][] = [[s * 0.03, -0.335], [s * 0.2, -0.345], [s * 0.38, -0.41 + lift], [s * 0.5, -0.55 + lift * 1.2]];
      return taper(pts.map(([x, y], i) => V(x, y + (layer - 1) * 0.035 - (D ? 0 : 0.01), front(x, y) + 0.06 + (layer === 1 ? 0.03 : 0) - i * 0.008)),
        D ? [0.06, 0.085, 0.07, 0.015] : [0.065, 0.095, 0.08, 0.02], { seg: 16, rad: 12 });
    })));
  });
}

type MouthGeo = { inside?: THREE.BufferGeometry; teeth?: THREE.BufferGeometry; gaps?: THREE.BufferGeometry; tongue?: THREE.BufferGeometry; lips: THREE.BufferGeometry; crease?: THREE.BufferGeometry };
/** a mouth shape; `o` is how far a praying mouth is open (0..1) */
function mouthGeo(kind: Mouth, o: number): MouthGeo {
  return once(`geo:mouth:${kind}:${o}`, () => {
    const lipLine = (w: number, f: (u: number) => number, rad: number) => {
      const p: [number, number][] = [];
      for (let i = 0; i <= 12; i++) { const u = (i / 12) * 2 - 1; p.push([u * w, f(u)]); }
      return taper(curveOn(p, 0.03), [rad * 0.5, rad, rad, rad * 0.5], { seg: 24, rad: 10 });
    };
    const shapes: Partial<Record<Mouth, [number, (u: number) => number, (u: number) => number, "both" | "upper" | "apart" | "none"]>> = {
      clench: [0.36, (u) => -0.45 - 0.07 * u * u + 0.012 * Math.sin(u * 9), (u) => -0.66 - 0.05 * u * u + 0.1 * u ** 4 + 0.012 * Math.sin(u * 11), "both"],
      smile: [0.34, (u) => -0.47 + 0.06 * u * u, (u) => -0.66 + 0.2 * u * u, "both"],
      open: [0.24, (u) => -0.42 - 0.1 * u * u, (u) => -0.78 + 0.26 * u * u, "upper"],
      horror: [0.36, (u) => -0.44 - 0.1 * u ** 4, (u) => -0.84 + 0.28 * u * u, "apart"],
      pray: [0.15, (u) => -0.5 - 0.02 * u * u, (u) => -0.5 - (0.02 + 0.13 * o) * (1 - u * u) - 0.02 * u * u, "none"],
    };
    const M = shapes[kind];
    if (!M) {
      // closed mouths: a lip line (neutral straight, half smile lifted on one side with a dimple)
      if (kind === "halfSmile") {
        const f = (u: number) => -0.56 + 0.06 * u * u + 0.045 * u + 0.03 * u ** 4 * (u > 0 ? 1 : 0);
        return { lips: lipLine(0.3, f, 0.032), crease: taper(curveOn([[0.31, -0.43], [0.35, -0.5], [0.34, -0.56]], 0.01), [0.005, 0.01, 0.004], { seg: 8, rad: 6 }) };
      }
      return { lips: lipLine(0.27, (u) => -0.56 + 0.025 * u * u, 0.032) };
    }
    const [w, up, lo, teeth] = M, mid = (x: number) => (up(x) + lo(x)) / 2;
    const out: MouthGeo = { inside: patch(w, up, lo, 0.015), lips: merge([lipLine(w, up, 0.028), lipLine(w, lo, 0.036)]) };
    if (teeth === "upper" || teeth === "apart") {
      out.teeth = patch(w * 0.76, (x) => up(x) - 0.005, (x) => up(x) - 0.075, 0.022);
      if (teeth === "apart") out.teeth = merge([out.teeth, patch(w * 0.7, (x) => lo(x) + 0.065, (x) => lo(x) + 0.006, 0.02)]);
      out.tongue = patch(w * 0.5, (x) => lo(x) + 0.09 - 0.03 * x * x, (x) => lo(x) + 0.01, 0.018, 20, 6);
    } else if (teeth === "both") {
      out.teeth = merge([patch(w * 0.93, (x) => up(x) - 0.008, (x) => mid(x) + 0.006, 0.024), patch(w * 0.9, (x) => mid(x) - 0.006, (x) => lo(x) + 0.008, 0.022)]);
      const gs: THREE.BufferGeometry[] = [];
      for (let i = -3; i <= 3; i++) {
        const x = (i / 3.6) * w, u = x / w;
        gs.push(taper([V(x, up(u) - 0.01, front(x, up(u)) + 0.027), V(x, lo(u) + 0.01, front(x, lo(u)) + 0.027)], [0.0035, 0.0035], { seg: 3, rad: 6 }));
      }
      gs.push(taper(curveOn(Array.from({ length: 9 }, (_, i) => { const u = (i / 8) * 2 - 1; return [u * w * 0.9, mid(u)] as [number, number]; }), 0.027), [0.003, 0.004, 0.003], { seg: 16, rad: 6 }));
      out.gaps = merge(gs);
    }
    return out;
  });
}

/** iris, ring and pupil caps for a pupil size */
function eyeCaps(iris: number) {
  return once(`geo:eye:${iris}`, () => {
    const r = 0.285;
    const cap = (k: number, a: number) => { const g = new THREE.SphereGeometry(r * k, 40, 16, 0, TAU, 0, a * iris); g.rotateX(Math.PI / 2); return g; };
    return { ring: cap(1.012, 0.5), iris: cap(1.02, 0.43), pupil: cap(1.028, 0.23) };
  });
}
const UNIT = () => once("geo:sphere", () => new THREE.SphereGeometry(1, 32, 24));
const EYEGEO = () => once("geo:eyeparts", () => {
  const r = 0.285;
  const lid = new THREE.SphereGeometry(r * 1.06, 40, 20, 0, TAU, 0, Math.PI / 2);
  const rim = new THREE.TorusGeometry(r * 1.055, 0.016, 8, 48); rim.rotateX(Math.PI / 2);
  const rimLow = new THREE.TorusGeometry(r * 1.055, 0.009, 8, 48); rimLow.rotateX(Math.PI / 2);
  const drop = new THREE.SphereGeometry(0.055, 20, 20), tip = new THREE.ConeGeometry(0.04, 0.12, 16);
  return { white: new THREE.SphereGeometry(r, 40, 32), lid, rim, rimLow, drop, tip };
});

/** a blink curve from the frame: about one blink every 2.5-4.5 s, 7 frames long (0 open .. 1 shut) */
export function blinkAt(f: number, seed = 1): number {
  const r = rng(seed * 7919 + 3);
  let t = -Math.floor(r() * 40);
  for (let i = 0; i < 400; i++) {
    const len = 75 + Math.floor(r() * 60);
    if (f < t + len) {
      const d = f - (t + len - 9);
      return d >= 0 && d < 7 ? [0.5, 1, 1, 0.85, 0.55, 0.25, 0.05][d]! : 0;
    }
    t += len;
  }
  return 0;
}

export type FaceProps = {
  /** pupils toward head-local +x (the person's left) and up, about -0.5..0.5 */
  look?: [number, number];
  /** 0 wide open .. 1 shut (default 0.18, relaxed) */
  lids?: number;
  /** a seed: blinks from the frame */
  blink?: number;
  /** -1 angry .. 0 .. 1 lifted and afraid */
  brow?: number;
  mouth?: Mouth;
  /** lips moving (with mouth "pray") */
  talk?: number;
  /** 0..1: running sweat drops (up to five) */
  sweat?: number;
  /** pupil size (1 normal; 0.75 the small pupils of fear) */
  iris?: number;
};

const SWEAT: [number, number, number, number][] = [[0.68, 0.42, 1.25, 0], [-0.7, 0.36, 1, 23], [0.5, 0.82, 0.8, 41], [-0.38, 0.86, 0.95, 12], [0.77, 0.02, 0.9, 55]];

/** A cartoon head of unit radius (scale it with `size`), facing +z, centred on its middle. */
export const CartoonHead: React.FC<FaceProps & { who: Who; f?: number; size?: number; position?: V3; quaternion?: THREE.Quaternion; rotation?: V3 }> = ({
  who, f = 0, size = 1, position = [0, 0, 0], quaternion, rotation, look = [0, 0], lids = 0.18, blink, brow = 0, mouth = "neutral", talk = 0, sweat = 0, iris = 1,
}) => {
  const D = who === "dave", m = headMats(who), g = headGeo(who), E = EYEGEO(), U = UNIT();
  const shut = clamp(Math.max(lids, blink === undefined ? 0 : blinkAt(f, blink)));
  const open = 1 - shut;
  const caps = eyeCaps(Math.round(clamp(iris, 0.5, 1.2) * 20) / 20);
  const bq = q(brow, 10);
  const brows = browGeo(who, bq);
  const o = mouth === "pray" ? Math.round(clamp(talk) * Math.abs(Math.sin(f * 0.55)) * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.23 + 1))) * 6) / 6 : 0;
  const mg = mouthGeo(mouth, o);
  const lift = mouth === "smile" || mouth === "halfSmile" ? 0.05 : mouth === "horror" || mouth === "open" ? -0.03 : 0;
  const st = stacheGeo(who, lift);
  const drops = Math.ceil(clamp(sweat) * SWEAT.length - 1e-6);
  return (
    <group position={position} quaternion={quaternion} rotation={rotation}>
      <group scale={size}>
        <mesh geometry={g.skin} material={m.skinV} castShadow receiveShadow />
        {/* ears */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh geometry={U} material={m.skin} position={[s * 0.93, -0.02, -0.02]} scale={[0.1, 0.24, 0.17]} rotation={[0, s * 0.35, -s * 0.12]} castShadow />
            <mesh geometry={U} material={m.ear} position={[s * 0.97, -0.02, 0.04]} scale={[0.07, 0.14, 0.09]} />
          </group>
        ))}
        {/* nose and its bridge */}
        <mesh geometry={U} material={m.nose} position={[0, -0.16, 1.02]} scale={[0.19, 0.17, 0.2]} castShadow />
        {[-1, 1].map((s) => <mesh key={s} geometry={U} material={m.nose} position={[s * 0.15, -0.2, 0.94]} scale={[0.1, 0.1, 0.11]} />)}
        <mesh geometry={U} material={m.skin} position={[0, 0.02, 0.87]} scale={[0.15, 0.36, 0.13]} />
        {/* eyes: white, iris, pupil and two sparks that follow the look; lids with a dark lash line */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.335, 0.17, front(0.335, 0.17) - 0.14]}>
            <mesh geometry={E.white} material={m.white} />
            <group rotation={[-look[1], look[0] - s * 0.05, 0]}>
              <mesh geometry={caps.ring} material={m.ring} />
              <mesh geometry={caps.iris} material={m.iris} />
              <mesh geometry={caps.pupil} material={m.pupil} />
              <mesh geometry={U} material={m.spark} position={[0.085, 0.1, 0.285 * 0.965]} scale={0.042} />
              <mesh geometry={U} material={m.spark} position={[-0.07, -0.085, 0.285 * 0.98]} scale={0.02} />
            </group>
            <group rotation={[-(open * 1.25 - 0.1), 0, s * 0.06 * bq]}>
              <mesh geometry={E.lid} material={m.skin} castShadow />
              <mesh geometry={E.rim} material={m.lash} />
            </group>
            <group rotation={[Math.PI + (lerp(0.95, 0.5, shut) * 1.15 - 0.05), 0, 0]}>
              <mesh geometry={E.lid} material={m.skin} />
              <mesh geometry={E.rimLow} material={m.lashLow} />
            </group>
          </group>
        ))}
        {/* brows */}
        {brows.map((b, i) => <mesh key={i} geometry={b} material={m.brow[i]!} castShadow />)}
        {/* worry lines when the brows lift */}
        {bq > 0.35 && [0.78, 0.86].map((y) => (
          <mesh key={y} geometry={once(`geo:worry:${y}`, () => taper(curveOn([[-0.24, y - 0.01], [-0.1, y + 0.025], [0.1, y + 0.025], [0.24, y - 0.01]], 0.004), [0.006, 0.011, 0.011, 0.006], { seg: 14, rad: 8 }))} material={m.crease} />
        ))}
        {g.lines && <mesh geometry={g.lines} material={m.crease} />}
        {/* the mouth */}
        {mg.inside && <mesh geometry={mg.inside} material={m.inside} />}
        {mg.tongue && <mesh geometry={mg.tongue} material={m.tongue} />}
        {mg.teeth && <mesh geometry={mg.teeth} material={m.teeth} />}
        {mg.gaps && <mesh geometry={mg.gaps} material={m.gap} />}
        <mesh geometry={mg.lips} material={m.lip} castShadow />
        {mg.crease && <mesh geometry={mg.crease} material={m.crease} />}
        {/* hair, beard, moustache */}
        <mesh geometry={g.hair} material={m.hair} castShadow receiveShadow />
        {g.locks && <mesh geometry={g.locks} material={m.hair} castShadow receiveShadow />}
        {g.beard && <mesh geometry={g.beard} material={m.beard} castShadow receiveShadow />}
        {g.beardLocks && <mesh geometry={g.beardLocks} material={m.beard} castShadow receiveShadow />}
        {st.map((s, i) => <mesh key={i} geometry={s} material={m.stache[i]!} castShadow />)}
        {g.cap && (
          <group>
            <mesh geometry={g.cap.crown} material={m.navy} castShadow receiveShadow />
            <mesh geometry={g.cap.seams} material={m.navyDark} />
            <mesh geometry={g.cap.brim} material={m.navy} position={[0, 0.55, 0.52]} castShadow receiveShadow />
            <mesh geometry={g.cap.badge} material={m.badge} position={[0, 0.84, 0.93]} rotation-x={-0.62} castShadow />
            <mesh geometry={U} material={m.navy} position={[0, 1.38, 0]} scale={0.05} />
          </group>
        )}
        {/* sweat: drops that run down the forehead and temples */}
        {SWEAT.slice(0, drops).map(([x, y0, k, ph], i) => {
          const p = ((f + ph) % 70) / 70, y = y0 - 0.32 * p * p, grow = sm(0, 0.15, p) * (1 - sm(0.85, 1, p));
          const xx = x * (1 + 0.02 * p), z = front(xx, y) + 0.03;
          return (
            <group key={i} position={[xx, y, z]} scale={k * (0.35 + 0.65 * grow)}>
              <mesh geometry={E.drop} material={m.sweat} scale={[0.8, 1.25, 0.7]} />
              <mesh geometry={E.tip} material={m.sweat} position={[0, 0.085, -0.008]} scale={[1, 1, 0.7]} />
            </group>
          );
        })}
      </group>
    </group>
  );
};

// ---- the hand: wrist at the origin, fingers +y, palm faces +z; side 1 = right hand (thumb +x), -1 = left ----------
const CURL = {
  open: [[0.12, 0.15, 0.12], [0.06, 0.12, 0.1], [0.08, 0.14, 0.12], [0.14, 0.2, 0.16]],
  relax: [[0.35, 0.45, 0.3], [0.4, 0.5, 0.35], [0.45, 0.55, 0.4], [0.5, 0.6, 0.45]],
  fist: [[0.62, 1.25, 1.0], [0.62, 1.28, 1.0], [0.62, 1.28, 1.0], [0.66, 1.25, 1.0]],
  flat: [[0.0, 0.05, 0.05], [0.0, 0.04, 0.05], [0.0, 0.05, 0.05], [0.02, 0.06, 0.05]],
  pinch: [[0.75, 0.95, 0.45], [1.1, 1.25, 0.8], [1.25, 1.35, 0.9], [1.3, 1.4, 0.9]],
};
const THUMB = {
  open: [[0.05, 0.045, 0.005], [0.078, 0.075, 0.01], [0.095, 0.108, 0.014]],
  relax: [[0.046, 0.05, 0.012], [0.06, 0.082, 0.022], [0.06, 0.11, 0.032]],
  fist: [[0.05, 0.055, 0.014], [0.072, 0.078, 0.032], [0.05, 0.1, 0.045]],
  flat: [[0.044, 0.045, 0.0], [0.056, 0.078, -0.002], [0.06, 0.11, -0.004]],
  pinch: [[0.042, 0.055, 0.03], [0.046, 0.085, 0.052], [0.036, 0.112, 0.062]],
};
type Curl = number[][];
const mixCurl = (a: Curl, b: Curl, t: number) => a.map((r, i) => r.map((x, j) => lerp(x, b[i]![j]!, t)));

/** finger curls, spread and thumb of a pose */
function handShape(pose: HandPose, g: number): { curl: Curl; spread: number; thumb: Curl } {
  switch (pose) {
    case "grip": return { curl: mixCurl(CURL.relax, CURL.fist, g), spread: 0, thumb: mixCurl(THUMB.relax, THUMB.fist, g) };
    case "point": return { curl: [CURL.flat[0]!, ...mixCurl(CURL.relax, CURL.fist, Math.max(g, 0.85)).slice(1)], spread: 0.02, thumb: THUMB.fist };
    case "pray": return { curl: CURL.flat, spread: 0, thumb: THUMB.flat };
    case "pinch": return { curl: CURL.pinch, spread: 0, thumb: THUMB.pinch };
    default: return { curl: g < 0.5 ? mixCurl(CURL.open, CURL.relax, g * 2) : mixCurl(CURL.relax, CURL.fist, g * 2 - 1), spread: 0.13 * (1 - g), thumb: g < 0.5 ? mixCurl(THUMB.open, THUMB.relax, g * 2) : mixCurl(THUMB.relax, THUMB.fist, g * 2 - 1) };
  }
}

/** the digits of a hand (fingers + thumb in one geometry, nails in another), and its fingertips */
function digitGeo(side: 1 | -1, pose: HandPose, g: number) {
  return once(`geo:digits:${side}:${pose}:${g}`, () => {
    const { curl, spread, thumb } = handShape(pose, g);
    const fingers: THREE.BufferGeometry[] = [], nails: THREE.BufferGeometry[] = [], tips: THREE.Vector3[] = [];
    const bump = (t: number, o: number) => Math.exp(-(((t - o) / 0.07) ** 2));
    [-1.5, -0.5, 0.5, 1.5].forEach((qx, i) => {
      const f = side > 0 ? 3 - i : i; // f 0 = index, next to the thumb
      const x = qx * 0.0236, c = curl[f]!, ln = [0.048, 0.054, 0.05, 0.04][f]!, L = [ln, ln * 0.72, ln * 0.58];
      let a = 0, at = V(x, 0.1 - (f === 3 ? 0.009 : 0), -0.001);
      // start well inside the palm so the knuckle joins it without a seam
      const P = [V(x * 0.8, 0.05, -0.003), V(x * 0.95, 0.078, -0.002), at.clone()];
      for (let j = 0; j < 3; j++) { a += c[j]!; at = at.clone().add(V(spread * qx * L[j]!, Math.cos(a) * L[j]!, Math.sin(a) * L[j]!)); P.push(at.clone()); }
      const tot = 0.05 + L[0]! + L[1]! + L[2]!, j1 = 0.05 / tot, j2 = (0.05 + L[0]!) / tot, j3 = (0.05 + L[0]! + L[1]!) / tot;
      const rr: number[] = [];
      for (let j = 0; j <= 18; j++) { const t = j / 18; rr.push(0.0146 - 0.0036 * t + 0.0011 * (bump(t, j2) + bump(t, j3) + 0.6 * bump(t, j1))); }
      rr[0] = 0.012;
      fingers.push(taper(P, rr, { seg: 40, rad: 18 }));
      // the nail on the back of the last segment
      const dir = V(0, Math.cos(a), Math.sin(a)), back = V(0, Math.sin(a), -Math.cos(a));
      const n = new THREE.SphereGeometry(0.0085, 14, 12);
      n.scale(0.85, 1, 0.55);
      n.applyMatrix4(new THREE.Matrix4().makeBasis(V(1, 0, 0), dir, back.clone().negate()));
      n.translate(at.x - dir.x * 0.006 + back.x * 0.0085, at.y - dir.y * 0.006 + back.y * 0.0085, at.z - dir.z * 0.006 + back.z * 0.0085);
      nails.push(n);
      tips[f] = at.clone();
    });
    const T = [V(side * 0.022, 0.018, 0.004), ...thumb.map((t) => V(side * t[0]!, t[1]!, t[2]!))];
    fingers.push(taper(T, [0.0135, 0.0195, 0.017, 0.0128], { seg: 24, rad: 16 }));
    const tt = T[3]!, td = T[3]!.clone().sub(T[2]!).normalize();
    const tn = new THREE.SphereGeometry(0.009, 14, 12); tn.scale(0.85, 1, 0.55);
    const tb = td.clone().cross(V(0, 0, 1)).multiplyScalar(-side).normalize();
    tn.applyMatrix4(new THREE.Matrix4().makeBasis(td.clone().cross(tb).normalize(), td, tb));
    tn.translate(tt.x - td.x * 0.004 + tb.x * 0.009, tt.y - td.y * 0.004 + tb.y * 0.009, tt.z + tb.z * 0.009);
    nails.push(tn);
    tips[4] = tt.clone();
    return { digits: merge(fingers), nails: merge(nails), tips };
  });
}

function palmGeo(side: 1 | -1) {
  return once(`geo:palm:${side}`, () => {
    const g = new THREE.SphereGeometry(1, 48, 48), p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const e = (v: number, k: number) => Math.sign(v) * Math.abs(v) ** k;
      x = e(x, 0.62); y = e(y, 0.7); z = e(z, 0.85);
      const t = (y + 1) / 2;
      const pad = z > 0 ? z * (0.02 * Math.exp(-(((x * side - 0.62) / 0.5) ** 2) - ((t - 0.33) / 0.26) ** 2) + 0.009 * Math.exp(-(((x * side + 0.6) / 0.4) ** 2) - ((t - 0.35) / 0.3) ** 2)) : 0;
      const kn = z < 0 ? Math.exp(-(((t - 0.93) / 0.12) ** 2)) * 0.006 : 0;
      p.setXYZ(i, x * (0.036 + 0.0125 * t), t * 0.116 - 0.004, z * (0.021 + (z > 0 ? 0.003 * Math.cos(x * 1.5) : 0)) + pad - kn * (0.6 + 0.4 * Math.cos(x * 12.5)));
    }
    g.computeVertexNormals();
    const wrist = taper([V(0, -0.05, 0), V(0, 0.0, 0), V(0, 0.035, 0)], [0.031, 0.029, 0.012], { seg: 12 });
    return { palm: g, wrist };
  });
}

/** the palm's length from the wrist to the knuckles, and the pinch point (between thumb and index tips) */
export const HAND = { palm: 0.11, reach: 0.25 };
export function handTip(side: 1 | -1, pose: HandPose, grip: number, which: "pinch" | "index" | "thumb" | "palm" = "pinch"): THREE.Vector3 {
  const { tips } = digitGeo(side, pose, Math.round(clamp(grip) * 10) / 10);
  if (which === "palm") return V(0, 0.06, 0.03);
  if (which === "index") return tips[0]!.clone();
  if (which === "thumb") return tips[4]!.clone();
  return tips[0]!.clone().lerp(tips[4]!, 0.5);
}

function handMats(skin: string, pale: number) {
  const c = new THREE.Color(skin).lerp(new THREE.Color("#f8e2d4"), pale * 0.55);
  return { c, nail: new THREE.Color("#f6cdb8").lerp(new THREE.Color("#fff4ee"), pale * 0.6) };
}

/** A cartoon hand: thumb and four fingers. `grip` 0 open palm .. 1 fist; `pale` 0..1 knuckles going white. */
export const CartoonHand: React.FC<{ side: 1 | -1; pose?: HandPose; grip?: number; pale?: number; skin?: string; k?: number; position?: V3 | THREE.Vector3; quaternion?: THREE.Quaternion }> = ({
  side, pose = "open", grip, pale = 0, skin = LOOK.dave.skin, k = 1.25, position = [0, 0, 0], quaternion,
}) => {
  const g = Math.round(clamp(grip ?? (pose === "grip" ? 1 : 0.15)) * 10) / 10;
  const d = digitGeo(side, pose, g), p = palmGeo(side);
  const mat = useMemo(() => skinMat(skin), [skin]);
  const nail = useMemo(() => phys("#f6cdb8", 0.35, { clearcoat: 0.5 }), []);
  const hm = handMats(skin, pale);
  mat.color.copy(hm.c);
  nail.color.copy(hm.nail);
  const pos = position instanceof THREE.Vector3 ? position : v3(position);
  return (
    <group position={pos} quaternion={quaternion} scale={k}>
      <mesh geometry={p.palm} material={mat} castShadow receiveShadow />
      <mesh geometry={p.wrist} material={mat} castShadow />
      <mesh geometry={d.digits} material={mat} castShadow receiveShadow />
      <mesh geometry={d.nails} material={nail} />
    </group>
  );
};

// ---- keys -----------------------------------------------------------------------------------------------------------
function keysGeo() {
  return once("geo:keys", () => {
    const ring = new THREE.TorusGeometry(0.017, 0.0024, 10, 32); ring.translate(0, -0.014, 0);
    const key = (ang: number, l: number) => {
      const bow = new THREE.CylinderGeometry(0.014, 0.014, 0.004, 24); bow.rotateX(Math.PI / 2); bow.translate(0, -0.014, 0);
      const hole = new THREE.TorusGeometry(0.004, 0.0016, 6, 16); hole.translate(0, -0.008, 0.0021);
      const blade = new THREE.BoxGeometry(0.008, l, 0.0035); blade.translate(0, -0.026 - l / 2, 0);
      const teeth = [0, 1, 2, 3].map((i) => { const b = new THREE.BoxGeometry(0.005, 0.004 + (i % 2) * 0.002, 0.0034); b.translate(0.005, -0.034 - i * 0.008, 0); return b; });
      const m = merge([bow, hole, blade, ...teeth]);
      m.translate(0, -0.026, 0); m.rotateZ(ang);
      m.translate(0, 0, 0);
      return m;
    };
    const fob = new RoundBoxGeometry(0.03, 0.05, 0.012, 4, 0.006); fob.rotateZ(-0.55); fob.translate(-0.028, -0.056, 0.004);
    const fobBtn = new THREE.CylinderGeometry(0.007, 0.007, 0.004, 16); fobBtn.rotateX(Math.PI / 2); fobBtn.translate(-0.026, -0.052, 0.011);
    return { ring, steel: key(0.38, 0.042), brass: key(-0.1, 0.046), fob, fobBtn };
  });
}
const keyMats = () => once("mat:keys", () => ({
  steel: new THREE.MeshStandardMaterial({ color: "#e8ebee", roughness: 0.22, metalness: 0.9 }),
  brass: new THREE.MeshStandardMaterial({ color: "#e8b53c", roughness: 0.25, metalness: 0.85 }),
  fob: phys("#e0392b", 0.35, { clearcoat: 1 }),
  btn: phys("#2b2b2e", 0.5),
}));

/** A keyring with two keys and a red fob, hanging down from `at` (the top of the ring). `swing` tilts it about z
 * (a pendulum, radians), `spin` turns it about y, `k` its scale (1.6 reads on a phone in a person's hand). */
export const Keys: React.FC<{ at?: V3 | THREE.Vector3; swing?: number; spin?: number; tilt?: number; k?: number }> = ({ at = [0, 0, 0], swing = 0, spin = 0, tilt = 0, k = 1.6 }) => {
  const g = keysGeo(), m = keyMats();
  const pos = at instanceof THREE.Vector3 ? at : v3(at);
  return (
    <group position={pos} rotation={[tilt, spin, swing, "YXZ"]} scale={k}>
      <mesh geometry={g.ring} material={m.steel} castShadow />
      <mesh geometry={g.steel} material={m.steel} castShadow />
      <mesh geometry={g.brass} material={m.brass} castShadow />
      <mesh geometry={g.fob} material={m.fob} castShadow />
      <mesh geometry={g.fobBtn} material={m.btn} />
    </group>
  );
};

// ---- the body ------------------------------------------------------------------------------------------------------
/** per person: shoulder height (the rig's origin point between the shoulders), half width, head size, bones */
export const SPEC = {
  dave: { sh: 1.47, w: 0.225, hk: 0.165, headAt: [0, 0.235, 0.06] as V3, upper: 0.33, fore: 0.3, hip: 0.91, hipX: 0.115, thigh: 0.415, shin: 0.395, handK: 1.3, arm: [0.088, 0.078, 0.068, 0.06], leg: [0.118, 0.1, 0.09, 0.072] },
  ray: { sh: 1.31, w: 0.185, hk: 0.155, headAt: [0, 0.25, 0.04] as V3, upper: 0.29, fore: 0.27, hip: 0.75, hipX: 0.095, thigh: 0.33, shin: 0.318, handK: 1.22, arm: [0.074, 0.066, 0.056, 0.05], leg: [0.095, 0.082, 0.074, 0.06] },
};
/** height of the seat under the pelvis when `sit` is 1 (the figure's origin is the floor under it) */
export const SEAT_H = 0.42;

function torsoProfile(who: Who): [number, number, number][] {
  const D = who === "dave", w = SPEC[who].w;
  return [[0.16, 0.045, 0.05], [0.14, 0.075, 0.08], [0.1, 0.16, 0.105], [0.04, w, 0.13], [-0.08, w * 1.06, 0.16], [-0.25, w * (D ? 1.1 : 0.98), D ? 0.2 : 0.15], [-0.42, w * (D ? 1.12 : 0.95), D ? 0.215 : 0.16], [-0.56, w * 1.04, D ? 0.19 : 0.15], [-0.64, w * 1.03, D ? 0.185 : 0.145]];
}
const fpow = (x: number) => Math.sign(x) * Math.abs(x) ** 0.85;
function torsoCurve(who: Who) {
  return once(`curve:${who}`, () => {
    const cu = new THREE.CatmullRomCurve3(torsoProfile(who).map((t) => V(t[0], t[1], t[2])));
    const samples = Array.from({ length: 241 }, (_, i) => cu.getPoint(i / 240));
    /** the torso's x and z radius at a height (shoulder-origin space) */
    const at = (y: number) => {
      let best = samples[0]!, d = 1e9;
      for (const s of samples) { const e = Math.abs(s.x - y); if (e < d) { d = e; best = s; } }
      return best;
    };
    return { cu, at };
  });
}
/** a point on the torso surface (shoulder-origin space) at height y and angle a from the front (+z), pushed out by k */
function torsoPoint(who: Who, y: number, a: number, k = 0) {
  const s = torsoCurve(who).at(y);
  return V(fpow(Math.sin(a)) * (s.y + k), y, fpow(Math.cos(a)) * (s.z + k));
}

function torsoGeo(who: Who) {
  return once(`geo:torso:${who}`, () => {
    const { cu } = torsoCurve(who), P: number[] = [], I: number[] = [], U: number[] = [], N = 60, K = 48;
    for (let i = 0; i <= N; i++) {
      const p = cu.getPoint(i / N);
      for (let j = 0; j <= K; j++) {
        const a = (j / K) * TAU;
        P.push(fpow(Math.sin(a)) * p.y, p.x, fpow(Math.cos(a)) * p.z);
        U.push((j / K) * 8, p.x * 6);
        if (i && j) { const s = K + 1, z = i * s + j; I.push(z - s - 1, z - 1, z - s, z - s, z - 1, z); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  });
}

/** a band of cloth around the torso from y0 to y1 (shoulder space), k out from it, open at the front by `open`
 * radians; `hole(y, a)` cuts armholes */
function wrapGeo(who: Who, y0: number, y1: number, k: number, open: number, vneck: number, hole?: (y: number, a: number) => boolean) {
  const P: number[] = [], I: number[] = [], U: number[] = [], keep: boolean[] = [], n = 48, r = 16;
  for (let i = 0; i <= r; i++) {
    const y = y0 + ((y1 - y0) * i) / r, op = open + vneck * sm(-0.1, 0.12, y);
    for (let j = 0; j <= n; j++) {
      const a = op / 2 + ((TAU - op) * j) / n, p = torsoPoint(who, y, a, k);
      P.push(p.x, p.y, p.z); U.push(j / n, i / r);
      keep.push(!hole || !hole(y, a));
      if (i && j) {
        const s = n + 1, z = i * s + j, tri = [z - s - 1, z - 1, z - s, z - s, z - 1, z];
        if (tri.every((t) => keep[t])) I.push(...tri);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

/** red plaid flannel, drawn once: dark bands both ways, thin cream and black lines, a twill weave */
function plaidTexture() {
  return once("tex:plaid", () => {
    const c = document.createElement("canvas"), W = 512, H = 512;
    c.width = W; c.height = H;
    const g = c.getContext("2d")!;
    g.fillStyle = "#b8241f"; g.fillRect(0, 0, W, H);
    const band = (pos: number, size: number, col: string) => {
      g.fillStyle = col;
      g.fillRect(pos, 0, size, H);
      g.fillRect(0, pos, W, size);
    };
    band(0, W * 0.36, "rgba(22,10,16,0.55)");
    band(W * 0.08, W * 0.2, "rgba(22,10,16,0.35)");
    band(W * 0.56, 10, "rgba(18,8,12,0.55)");
    band(W * 0.7, 5, "rgba(255,226,186,0.5)");
    band(W * 0.9, 8, "rgba(18,8,12,0.45)");
    band(W * 0.45, 4, "rgba(255,226,186,0.22)");
    // twill: fine diagonals and a soft fibre noise
    g.globalAlpha = 0.07; g.fillStyle = "#000";
    for (let i = -H; i < W; i += 6) { g.save(); g.translate(i, 0); g.rotate(Math.PI / 4); g.fillRect(0, 0, 2, H * 1.5); g.restore(); }
    g.globalAlpha = 1;
    const r = rng(5);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 220 : 0},${r() > 0.5 ? 200 : 0},0.05)`; g.fillRect(r() * W, r() * H, 2, 1); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    return t;
  });
}

function bodyMats(who: Who) {
  return once(`mat:body:${who}`, () => {
    const D = who === "dave";
    const shirt = D
      ? phys("#ffffff", 0.95, { map: plaidTexture(), sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color("#ff8a70") })
      : phys("#2f4a80", 0.9, { sheen: 0.4, sheenColor: new THREE.Color("#8aa4d8") });
    return {
      shirt,
      cuff: D ? shirt : phys("#1a2a4b", 0.9),
      skin: skinMat(LOOK[who].skin),
      tee: phys("#3b3f46", 0.9),
      button: phys(D ? "#f0e6d2" : "#1a2a4b", 0.4),
      pants: phys(D ? "#33476b" : "#2b303c", 0.9, { sheen: 0.4, sheenColor: new THREE.Color(D ? "#6f86b0" : "#59606e") }),
      seam: phys(D ? "#c48a3a" : "#20242d", 0.8),
      boot: phys(D ? "#6b4426" : "#1d1d20", D ? 0.7 : 0.45, D ? {} : { clearcoat: 0.4 }),
      sole: phys(D ? "#2b2119" : "#101012", 0.8),
      lace: phys(D ? "#d9c7a0" : "#2a2a2e", 0.8),
      vest: phys("#d8f022", 0.7, { emissive: new THREE.Color("#5f6e00"), emissiveIntensity: 0.35 }),
      vestEdge: phys("#b9cc16", 0.7, { emissive: new THREE.Color("#4a5600"), emissiveIntensity: 0.3 }),
      silver: new THREE.MeshStandardMaterial({ color: "#eef2f4", roughness: 0.3, metalness: 0.25, side: THREE.DoubleSide }),
      zip: new THREE.MeshStandardMaterial({ color: "#9aa0a6", roughness: 0.4, metalness: 0.6 }),
    };
  });
}

function bodyGeo(who: Who) {
  return once(`geo:body:${who}`, () => {
    const S = SPEC[who], D = who === "dave";
    const [a0, a1, a2, a3] = S.arm as [number, number, number, number];
    const [l0, l1, l2, l3] = S.leg as [number, number, number, number];
    const seg = (len: number, r0: number, r1: number) => taper([V(0, 0, 0), V(0, len / 2, 0), V(0, len, 0)], [r0, (r0 + r1) / 2 * 1.02, r1], { seg: 16, rad: 22, uv: 5 });
    const g = {
      torso: torsoGeo(who),
      neck: taper([V(0, 0.04, 0), V(0, 0.2, 0.02)], [0.072, 0.066], { seg: 6 }),
      upper: seg(S.upper, a0, a1), fore: seg(S.fore - 0.035, a2, a3),
      cuff: taper([V(0, 0, 0), V(0, 0.032, 0)], [a3 * 1.06, a3 * 1.04], { seg: 4, rad: 22 }),
      shoulder: new THREE.SphereGeometry(a0 * 0.98, 24, 18),
      elbow: new THREE.SphereGeometry((a1 + a2) / 2, 20, 14),
      thigh: seg(S.thigh, l0, l1), shin: seg(S.shin, l2, l3), knee: new THREE.SphereGeometry((l1 + l2) / 2 * 1.02, 20, 14),
      pelvis: new THREE.SphereGeometry(1, 32, 20),
      boot: new RoundBoxGeometry(D ? 0.15 : 0.12, D ? 0.13 : 0.085, D ? 0.31 : 0.27, 4, D ? 0.05 : 0.04),
      sole: new RoundBoxGeometry(D ? 0.16 : 0.125, 0.035, D ? 0.32 : 0.275, 3, 0.015),
      collar: new RoundBoxGeometry(0.085, 0.06, 0.016, 4, 0.007),
      pocket: new RoundBoxGeometry(0.1, 0.035, 0.014, 3, 0.006),
      button: new THREE.SphereGeometry(0.009, 12, 10),
      lace: new THREE.BoxGeometry(0.07, 0.007, 0.007),
    } as Record<string, THREE.BufferGeometry>;
    if (!D) {
      // the hi-vis vest: armholes so his shoulders and arms come out of it, never through it
      const hole = (y: number, a: number) => y > -0.2 && Math.abs(Math.sin(a)) > 0.74;
      g.vest = wrapGeo(who, 0.1, -0.61, 0.016, 0.14, 0.55, hole);
      g.vestIn = wrapGeo(who, 0.1, -0.61, 0.011, 0.14, 0.55, hole);
      g.stripes = merge([-0.29, -0.47].map((y) => wrapGeo(who, y + 0.026, y - 0.026, 0.021, 0.16, 0)));
      g.zip = merge([-1, 1].map((s) => taper(Array.from({ length: 8 }, (_, i) => { const y = 0.06 - (i / 7) * 0.66; return torsoPoint(who, y, s * (0.07 + 0.275 * sm(-0.1, 0.12, y)), 0.018); }), [0.007, 0.007], { seg: 24, rad: 6 })));
    }
    return g;
  });
}

/** A spring 0..1..0 over ~14 frames after each hit frame: how hard the person starts on their word. */
export function hitJolt(f: number, hit?: number | number[]): number {
  let k = 0;
  for (const h of hit === undefined ? [] : Array.isArray(hit) ? hit : [hit]) {
    const d = f - h;
    if (d >= 0 && d < 14) k = Math.max(k, Math.sin((d / 14) * Math.PI) * (1 - d / 28));
  }
  return k;
}

// ---- the rig: pure maths shared by the figure and bodyPoint --------------------------------------------------------
export type FigureProps = FaceProps & {
  who: Who;
  /** the frame(s) of the words the person acts on: a short jolt of the body and head (a flinch, a start) */
  hit?: number | number[];
  /** the frame: breathing, blinks, sweat and lips run from it */
  f?: number;
  at?: V3;
  yaw?: number;
  /** body lean forward (radians; negative leans back) and to the side */
  lean?: number;
  sway?: number;
  /** head turn (yaw, + toward the person's left), nod (+ down), tilt (+ toward the left shoulder) */
  turn?: number;
  nod?: number;
  tilt?: number;
  /** idle breathing amount (default 1) and chest puffed out 0..1 */
  breath?: number;
  puff?: number;
  /** 0 standing .. 1 seated on a seat SEAT_H (or `seatH`) above the floor; feet forward on the floor */
  sit?: number;
  seatH?: number;
  /** hand targets (the wrists), figure-local unless `space` is "world" (the parent's space) */
  handL?: V3;
  handR?: V3;
  space?: "local" | "world";
  armL?: ArmPose;
  armR?: ArmPose;
  /** where the palm faces and the fingers point, figure-local */
  palmL?: V3;
  palmR?: V3;
  fingersL?: V3;
  fingersR?: V3;
  /** a direction the elbow bends toward */
  elbowL?: V3;
  elbowR?: V3;
  poseL?: HandPose;
  poseR?: HandPose;
  gripL?: number;
  gripR?: number;
  pale?: number;
  paleL?: number;
  paleR?: number;
  /** 0..1: both hands together in front of the chest, palms pressed, fingers up */
  pray?: number;
  children?: React.ReactNode;
};

type Arm = { shoulder: THREE.Vector3; elbow: THREE.Vector3; wrist: THREE.Vector3; hand: THREE.Quaternion; pose: HandPose; grip: number; pale: number; side: 1 | -1 };

function ik(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const dv = t.clone().sub(s);
  const d = clamp(dv.length(), 0.05, l1 + l2 - 0.002);
  const dir = dv.lengthSq() > 1e-9 ? dv.normalize() : V(0, -1, 0);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (bend.lengthSq() < 1e-6) bend = V(0, 0, -1).sub(dir.clone().multiplyScalar(dir.z));
  bend.normalize();
  return [s.clone().add(dir.clone().multiplyScalar(a)).add(bend.multiplyScalar(h)), s.clone().add(dir.multiplyScalar(d))];
}
/** a hand's rotation from where the fingers point and where the palm faces */
function aim(fingers: THREE.Vector3, palm: THREE.Vector3) {
  const y = fingers.clone().normalize();
  let z = palm.clone().addScaledVector(y, -palm.dot(y));
  if (z.lengthSq() < 1e-6) z = V(0, 0, 1).addScaledVector(y, -y.z);
  z.normalize();
  const x = y.clone().cross(z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

export type Rig = ReturnType<typeof rig>;
/** every joint of a figure in its own space (origin on the floor, facing +z) */
export function rig(p: FigureProps) {
  const { who, f = 0 } = p, S = SPEC[who];
  const sit = clamp(p.sit ?? 0), puff = clamp(p.puff ?? 0);
  const br = Math.sin((f / 30) * (TAU / 3.8)) * (p.breath ?? 1);
  const jolt = hitJolt(f, p.hit);
  const pelvis = V(0, lerp(S.hip, p.seatH ?? SEAT_H, sit), 0);
  const upperQ = new THREE.Quaternion().setFromEuler(new THREE.Euler((p.lean ?? 0) - 0.16 * sit - 0.05 * jolt, 0, p.sway ?? 0));
  const up = (v: THREE.Vector3) => v.clone().applyQuaternion(upperQ).add(pelvis);
  const lift = S.sh - S.hip + 0.004 * br + 0.02 * puff;
  const origin = up(V(0, lift, 0));
  const pivot = up(V(0, lift + 0.1, 0.02));
  const headQ = upperQ.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((p.nod ?? 0) - 0.09 * jolt, p.turn ?? 0, -(p.tilt ?? 0), "YXZ")));
  const head = pivot.clone().add(v3(S.headAt).sub(V(0, 0.1, 0.02)).applyQuaternion(headQ));
  const hp = (x: number, y: number, z: number) => head.clone().add(V(x, y, z).multiplyScalar(S.hk).applyQuaternion(headQ));
  const chest = up(V(0, lift - 0.22, torsoCurve(who).at(-0.22).z + 0.02));

  const toLocal = (t: V3) => {
    if (p.space !== "world") return v3(t);
    const at = v3(p.at ?? [0, 0, 0]);
    return v3(t).sub(at).applyAxisAngle(V(0, 1, 0), -(p.yaw ?? 0));
  };
  const pray = clamp(p.pray ?? 0);
  const arms = ([1, -1] as const).map((s): Arm => {
    const L = s > 0; // +x side = left
    const shoulder = up(V(s * (S.w - 0.03), lift, -0.01));
    const preset = (L ? p.armL : p.armR) ?? "down";
    const reach = S.upper + S.fore;
    // preset targets in the upper body's space, then placed
    let t: THREE.Vector3, palm: THREE.Vector3, fingers: THREE.Vector3, pole: THREE.Vector3, pose: HandPose = "open", grip = 0.3;
    const uq = (v: THREE.Vector3) => v.clone().applyQuaternion(upperQ);
    switch (preset) {
      case "hips": t = up(V(s * (S.w + 0.04), lift - 0.52, 0.05)); fingers = uq(V(-s * 0.3, -0.5, 0.8)); palm = uq(V(-s, 0, 0)); pole = uq(V(s, 0, -0.5)); grip = 0.35; break;
      case "wave": t = up(V(s * (S.w + 0.2), lift + 0.36, 0.1)); fingers = uq(V(s * 0.15, 1, 0)); palm = uq(V(0, 0, 1)); pole = uq(V(s, -0.7, -0.2)); grip = 0; break;
      case "wheel": t = up(V(s * 0.19, lift - 0.24, 0.5)); fingers = uq(V(-s * 0.15, 0.85, 0.5)); palm = uq(V(0, -0.45, 0.9)); pole = uq(V(s, -1, -0.2)); pose = "grip"; grip = 1; break;
      case "head": t = hp(s * 1.0, 0.35, -0.2); fingers = uq(V(-s * 0.55, 1, 0.1)); palm = uq(V(-s, -0.2, 0)); pole = uq(V(s, 0.1, -0.3)); grip = 0.25; break;
      case "offer": t = up(V(s * 0.1, lift - 0.34, 0.4)); fingers = uq(V(-s * 0.15, 0.05, 1)); palm = uq(V(0, 1, 0)); pole = uq(V(s * 0.6, -1, -0.3)); grip = 0.1; break;
      default: t = up(V(s * (S.w + 0.03), lift - reach * 0.95, 0.04)); fingers = uq(V(0, -1, 0.06)); palm = uq(V(-s, 0, 0.15)); pole = uq(V(s * 0.3, 0, -1)); grip = 0.35;
    }
    const ht = L ? p.handL : p.handR;
    if (ht) t = toLocal(ht);
    const pl = L ? p.palmL : p.palmR, fg = L ? p.fingersL : p.fingersR, el = L ? p.elbowL : p.elbowR;
    if (pl) palm = v3(pl);
    if (fg) fingers = v3(fg);
    if (el) pole = v3(el);
    if (ht && !fg) fingers = t.clone().sub(shoulder).normalize();
    if (ht && !pl) palm = V(-s, 0, 0);
    if (ht && !el) pole = uq(V(s * 0.7, -0.6, -0.5));
    pose = (L ? p.poseL : p.poseR) ?? pose;
    grip = (L ? p.gripL : p.gripR) ?? (pose === "grip" ? 1 : grip);
    if (pray > 0) {
      const tp = up(V(s * 0.031 * S.handK, lift - 0.24, 0.3));
      t = t.clone().lerp(tp, pray);
      fingers = fingers.clone().normalize().lerp(uq(V(0, 0.82, 0.55)), pray);
      palm = palm.clone().normalize().lerp(uq(V(-s, 0, 0)), pray);
      pole = pole.clone().lerp(uq(V(s, -0.8, -0.2)), pray);
      if (pray > 0.5) pose = "pray";
    }
    const [elbow, wrist] = ik(shoulder, t, S.upper, S.fore, pole);
    const side = L ? -1 : 1;
    return { shoulder, elbow, wrist, hand: aim(fingers, palm), pose, grip, pale: (L ? p.paleL : p.paleR) ?? p.pale ?? 0, side };
  });
  const [armL, armR] = arms as [Arm, Arm];

  const legs = ([1, -1] as const).map((s) => {
    const hip = pelvis.clone().add(V(s * S.hipX, 0, 0));
    const foot = V(s * (S.hipX + 0.01 + 0.03 * sit), lerp(0.11, 0.09, sit), lerp(0.03, 0.5, sit));
    const [knee, ankle] = ik(hip, foot, S.thigh, S.shin, V(0, 0.4 * sit, 1));
    return { hip, knee, ankle };
  });
  const pt = (arm: Arm, which: "pinch" | "index" | "thumb" | "palm") =>
    handTip(arm.side, arm.pose, arm.grip, which).multiplyScalar(S.handK).applyQuaternion(arm.hand).add(arm.wrist);
  const points = {
    head, eyes: hp(0, 0.17, 0.9), eyeL: hp(0.335, 0.17, 0.9), eyeR: hp(-0.335, 0.17, 0.9), mouth: hp(0, -0.55, 0.95), chin: hp(0, -1.0, 0.6),
    top: hp(0, 1.3, 0), neck: pivot, chest, pelvis, seat: V(0, p.seatH ?? SEAT_H, 0),
    wristL: armL.wrist, wristR: armR.wrist, palmL: pt(armL, "palm"), palmR: pt(armR, "palm"),
    pinchL: pt(armL, "pinch"), pinchR: pt(armR, "pinch"), indexL: pt(armL, "index"), indexR: pt(armR, "index"),
    elbowL: armL.elbow, elbowR: armR.elbow, feet: V(0, 0, lerp(0.03, 0.5, sit)),
  };
  return { S, pelvis, upperQ, lift, br, puff, headQ, head, arms, legs, points };
}

export type BodyPointName = keyof Rig["points"];
/** where a part of a figure is, in its parent's space (the figure's `at` and `yaw` applied) */
export function bodyPoint(p: FigureProps, name: BodyPointName): V3 {
  const r = rig(p);
  const v = r.points[name].clone().applyAxisAngle(V(0, 1, 0), p.yaw ?? 0).add(v3(p.at ?? [0, 0, 0]));
  return arr(v);
}

const Bone: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; geo: THREE.BufferGeometry; mat: THREE.Material }> = ({ a, b, geo, mat }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  return <mesh geometry={geo} material={mat} position={a} quaternion={q} castShadow receiveShadow />;
};

/** One rig for every cartoon person: body, legs, two-bone arms reaching their targets, the head and the hands. */
export const Figure: React.FC<FigureProps> = (p) => {
  const { who, f = 0 } = p, D = who === "dave";
  const r = rig(p), S = r.S, m = bodyMats(who), g = bodyGeo(who);
  const chestScale: V3 = [1 + 0.01 * r.br + 0.05 * r.puff, 1, 1 + 0.02 * r.br + 0.12 * r.puff];
  const tp = (y: number, a: number, k = 0) => torsoPoint(who, y, a, k);
  return (
    <group position={p.at ?? [0, 0, 0]} rotation-y={p.yaw ?? 0}>
      {/* legs and boots */}
      {r.legs.map((l, i) => {
        const fwd = V(0, 0, 1);
        return (
          <group key={i}>
            <Bone a={l.hip} b={l.knee} geo={g.thigh!} mat={m.pants} />
            <mesh geometry={g.knee} material={m.pants} position={l.knee} castShadow />
            <Bone a={l.knee} b={l.ankle} geo={g.shin!} mat={m.pants} />
            <group position={[l.ankle.x, 0, l.ankle.z]} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), fwd)}>
              <mesh geometry={g.boot} material={m.boot} position={[0, D ? 0.085 : 0.06, 0.06]} castShadow receiveShadow />
              <mesh geometry={g.sole} material={m.sole} position={[0, 0.018, 0.06]} castShadow receiveShadow />
              {D && [0, 1, 2].map((k) => <mesh key={k} geometry={g.lace} material={m.lace} position={[0, 0.14 - k * 0.012, 0.11 + k * 0.03]} rotation-x={0.6} />)}
            </group>
          </group>
        );
      })}
      {/* pelvis: the seat of the trousers joins the legs */}
      <mesh geometry={g.pelvis} material={m.pants} position={r.pelvis.clone().add(V(0, 0.04, -0.005))} quaternion={r.upperQ} scale={[S.w * 0.98, 0.15, (D ? 0.18 : 0.145)]} castShadow receiveShadow />
      {/* upper body: torso, collar, buttons or the vest, in shoulder-origin space */}
      <group position={r.pelvis} quaternion={r.upperQ}>
        <group position={[0, r.lift, 0]}>
          <group scale={chestScale}>
            <mesh geometry={g.torso} material={m.shirt} castShadow receiveShadow />
            {D && [0.02, -0.1, -0.22, -0.34, -0.46].map((y) => <mesh key={y} geometry={g.button} material={m.button} position={tp(y, 0, 0.006)} />)}
            {D && [-1, 1].map((s) => {
              const pp = tp(-0.07, s * 0.55, 0.008);
              return <mesh key={s} geometry={g.pocket} material={m.shirt} position={pp} rotation={[0.1, s * 0.5, 0]} castShadow />;
            })}
            {!D && (
              <>
                <mesh geometry={g.vest} material={m.vest} castShadow receiveShadow />
                <mesh geometry={g.vestIn} material={m.vestEdge} />
                <mesh geometry={g.stripes} material={m.silver} castShadow />
                <mesh geometry={g.zip} material={m.zip} />
                {[0.02, -0.14].map((y) => <mesh key={y} geometry={g.button} material={m.button} position={tp(y, 0, 0.004)} />)}
              </>
            )}
          </group>
          <mesh geometry={g.neck} material={m.skin} castShadow />
          {D && <mesh geometry={g.button} material={m.tee} position={[0, 0.118, 0.075]} scale={[5, 5, 2.5]} />}
          {[-1, 1].map((s) => <mesh key={s} geometry={g.collar} material={D ? m.shirt : m.cuff} position={[s * 0.047, 0.135, 0.088]} rotation={[-0.55, s * 0.55, s * 0.55]} castShadow />)}
        </group>
      </group>
      {/* arms: a shoulder cap, the sleeve to the wrist, a cuff, the hand */}
      {r.arms.map((a, i) => {
        const dir = a.wrist.clone().sub(a.elbow).normalize();
        const cuffAt = a.wrist.clone().addScaledVector(dir, -0.045);
        return (
          <group key={i}>
            <mesh geometry={g.shoulder} material={m.shirt} position={a.shoulder} castShadow />
            <Bone a={a.shoulder} b={a.elbow} geo={g.upper!} mat={m.shirt} />
            <mesh geometry={g.elbow} material={m.shirt} position={a.elbow} castShadow />
            <Bone a={a.elbow} b={a.wrist} geo={g.fore!} mat={m.shirt} />
            <Bone a={cuffAt} b={a.wrist} geo={g.cuff!} mat={m.cuff} />
            <CartoonHand side={a.side} pose={a.pose} grip={a.grip} pale={a.pale} skin={LOOK[who].skin} k={S.handK} position={a.wrist} quaternion={a.hand} />
          </group>
        );
      })}
      <CartoonHead who={who} f={f} size={S.hk} position={arr(r.head)} quaternion={r.headQ}
        look={p.look} lids={p.lids} blink={p.blink} brow={p.brow} mouth={p.mouth} talk={p.talk} sweat={p.sweat} iris={p.iris} />
      {p.children}
    </group>
  );
};

/** Dave: big, thick brown beard, dark tousled hair, no cap, red plaid flannel, jeans, work boots. About 1.9 m. */
export const Dave: React.FC<Omit<FigureProps, "who">> = (p) => <Figure who="dave" {...p} />;
/** Ray: about 60, grey moustache, navy cap with a badge, hi-vis vest with silver stripes over a navy shirt. About 1.78 m. */
export const Ray: React.FC<Omit<FigureProps, "who">> = (p) => <Figure who="ray" {...p} />;

/** standing heights (to the top of hair or cap) and the neutral head centres, for framing */
export const HEIGHTS = { dave: 1.93, ray: 1.79 };
export const HEAD_AT = { dave: [0, SPEC.dave.sh + SPEC.dave.headAt[1], SPEC.dave.headAt[2]] as V3, ray: [0, SPEC.ray.sh + SPEC.ray.headAt[1], SPEC.ray.headAt[2]] as V3 };
