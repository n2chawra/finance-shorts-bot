// Bone (2026-12-28, for v-20261228-81, Body Opened Up: how a broken shin bone heals): a long-bone shaft cut open
// lengthwise (a longitudinal section), broken in the middle and healing, after OpenStax Anatomy & Physiology 2e 6.3
// (fig. 6.7, anatomy of a long bone; fig. 6.11, compact bone and osteons; fig. 6.12, spongy bone) and 6.5 (fig. 6.20,
// fracture repair: hematoma, internal and external callus of cartilage, bony callus of spongy bone, remodeling).
// Its own units: about 1.6 long along x (x = -0.8 the ankle end, +0.8 the knee end, a little wider), the shaft 0.19
// across, centred on the origin, the cut face on z = 0 facing +z (a camera at +z sees the section). Everything lies
// behind the cut (z <= 0): the shaft is a half tube whose cut face shows its layers.
//
//   `BoneCut`    the section: periosteum (outer membrane, its cut rim, torn and lifted at the break), compact bone wall
//                (osteons as elongated concentric rings with their Haversian canals on the cut face, round rings on the
//                fracture faces and the end caps), endosteum (inner lining), yellow marrow (fat globules, sinusoids) in the
//                medullary cavity, spongy bone lattice (trabeculae) with red marrow in the flared ends, the nutrient
//                artery and vein entering through their canal at an angle and branching in the marrow, periosteal
//                vessels on the surface, a sleeve of muscle and fat cut back from the break, a transverse-oblique
//                fracture with jagged edges, splinters and torn vessel ends.
//                Healing, each 0..1 so beats can animate it: `gap` the ends sit apart; `bleed` blood leaks from the torn
//                vessels; `clot` it thickens into a dark hematoma with fibrin strands; `callus` a glossy bluish-white
//                cartilage bridge grows in from both ends and bulges round the break; `spongy` it turns into spongy
//                bone from the edges in; `hard` compact bone forms at its edges; `remodel` the bulge slims back to the
//                bone's outline and the marrow returns. `lit` the break glows (BODYC.risk); `f` living motion; `hit` frames.
//   `BoneCells`  osteoclasts (big, multinucleate, ruffled, purple: eat dead bone at the fragment ends, `eat` leaves
//                pits) and osteoblasts (small, cuboidal, golden, in rows on the new bone, `build` lays the pale seam).
//   `BONE`       layout points (break, callus, marrow, vessel ends ...); `boneGapX(y, gap)` where each fragment ends.
// Pure functions of their props: no clocks, no Math.random. No lettering.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BODYC } from "./Body";
import { rnd, type V3 } from "./core";
import { hitK } from "./Stomach";
import { lumpGeometry, tissue } from "./Tissue";

type Group = React.JSX.IntrinsicElements["group"];
const PI = Math.PI, TAU = PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sstep = (a: number, b: number, x: number) => { const t = c01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const BONEC = {
  bone: "#efe2c4", dead: "#e2cda2", osteon: "#cfb68a", canal: "#8f4436", peri: "#f1c7bb", endo: "#e9a99b",
  yellow: "#e8c25a", red: "#a32634", redDeep: "#5c1018", muscle: "#b23d47", muscleCut: "#c04a53", fat: "#eec463",
  fascia: "#f1e8de", artery: "#b9283b", vein: "#4e5ea8", blood: "#b8121f", clot: "#560c14", fibrin: "#efdca0",
  cart: "#c3d8f0", woven: "#e6cfa4", oclast: "#9a66b8", oclastNuc: "#4a2468", oblast: "#e3b142", oblastNuc: "#7a4c16", osteoid: "#f6efd9",
};

// ---------------------------------------------------------------------------------------------------------------
// shape of the bone

const XE = 0.8;                                   // the shaft's ends
const R0 = 0.126, T0 = 0.057, RIN0 = R0 - T0;     // mid-shaft outer radius, wall, cavity
/** outer radius: straight mid-shaft, flaring toward the ends (the knee end wider) */
export const boneR = (x: number) => R0 + (x > 0 ? 0.058 : 0.042) * sstep(0.38, 0.8, Math.abs(x));
/** compact wall thickness: thick mid-shaft, a thin shell over the spongy ends */
const wall = (x: number) => T0 - 0.04 * sstep(0.34, 0.74, Math.abs(x));
export const boneRin = (x: number) => boneR(x) - wall(x);
/** how much spongy bone fills the cavity */
const spongyAt = (x: number) => sstep(0.42, 0.62, Math.abs(x));
/** the fracture surface: transverse-oblique (rising toward +x), jagged */
export const fracX = (y: number, z = 0) =>
  0.3 * y + 0.011 * Math.sin(y * 61 + 0.7) + 0.006 * Math.sin(y * 149 + 2.1) + 0.005 * Math.sin(z * 53 + y * 17) + 0.004 * Math.sin(z * 131 + 1.3);
const tri = (t: number) => 2 * Math.abs(t - Math.floor(t + 0.5));
/** each fragment's own broken edge: the shared line plus its own saw teeth, so the two ends do not match */
export const fracS = (y: number, z: number, s: -1 | 1) => fracX(y, z) + s * 0.016 * (tri(y * 26 + (s > 0 ? 0.37 : 0.81)) - 0.5) + 0.006 * Math.sin(y * 233 + s * 4.1);
/** how far each fragment's end has moved from the break line */
const gapD = (gap: number) => 0.1 * c01(gap);
/** where the left and right fragments end at height y on the cut face */
export const boneGapX = (y: number, gap: number): [number, number] => [fracX(y) - gapD(gap), fracX(y) + gapD(gap)];

export const BONE = {
  centre: [0, 0, -0.04] as V3,
  break: [0, 0, 0] as V3,
  breakTop: [fracX(R0 - 0.02), R0 - 0.02, 0] as V3,
  breakBottom: [fracX(-R0 + 0.02), -R0 + 0.02, 0] as V3,
  callusTop: [fracX(R0) , R0 + 0.04, 0] as V3,
  callusBottom: [fracX(-R0), -R0 - 0.04, 0] as V3,
  marrow: [-0.25, 0, 0.005] as V3,
  redMarrow: [0.66, 0.02, -0.01] as V3,
  spongy: [0.62, 0.05, 0] as V3,
  osteons: [-0.3, R0 - T0 / 2, 0] as V3,
  periosteum: [-0.2, R0 + 0.004, 0] as V3,
  nutrient: [-0.37, R0, 0] as V3,
  vesselEndL: [fracX(0.006) - 0.035, 0.006, 0.006] as V3,
  vesselEndR: [fracX(0.006) + 0.035, 0.006, 0.006] as V3,
  muscle: [-0.55, -0.16, 0] as V3,
  length: 2 * XE,
  radius: R0,
};

// ---------------------------------------------------------------------------------------------------------------
// geometry helpers (cached by key)

const G = new Map<string, unknown>();
function cached<T>(key: string, make: () => T): T { if (!G.has(key)) G.set(key, make()); return G.get(key) as T; }

function grid(nu: number, nv: number, fn: (u: number, v: number) => V3, keep?: (p: V3) => boolean): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [], ok: boolean[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i / nu, j / nv); pos.push(...p); ok.push(keep ? keep(p) : true); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    if (keep && !(ok[a] && ok[b] && ok[a + 1] && ok[b + 1])) continue;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a half tube behind the cut: a = 0 the top edge on the cut plane, PI/2 the back, PI the bottom edge */
const tubePt = (x: number, r: number, a: number): V3 => [x, r * Math.cos(a), -r * Math.sin(a)];
function halfTube(x0: (a: number) => number, x1: (a: number) => number, rad: (x: number, a: number) => number, nu: number, na: number, a0 = 0, a1 = PI) {
  return grid(nu, na, (i, j) => { const a = lerp(a0, a1, j), x = lerp(x0(a), x1(a), i); return tubePt(x, rad(x, a), a); });
}
/** vertex colours from a grid's own (u, v) and position */
function paintUV<T extends THREE.BufferGeometry>(g: T, nu: number, nv: number, fn: (u: number, v: number, x: number, y: number) => THREE.Color): T {
  const p = g.attributes.position!, col: number[] = [];
  for (let i = 0; i < p.count; i++) { const c = fn(Math.floor(i / (nv + 1)) / nu, (i % (nv + 1)) / nv, p.getX(i), p.getY(i)); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
/** vertex colours from position */
function paint<T extends THREE.BufferGeometry>(g: T, fn: (x: number, y: number, z: number) => THREE.Color): T {
  const p = g.attributes.position!, col: number[] = [];
  for (let i = 0; i < p.count; i++) { const c = fn(p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const C = (h: string) => new THREE.Color(h);
const mixC = (a: THREE.Color, b: THREE.Color, t: number) => a.clone().lerp(b, c01(t));
function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  let off = 0;
  for (const p of parts) {
    const P = p.attributes.position!, N = p.attributes.normal!;
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); }
    const I = p.index!;
    for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + off);
    off += P.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}
/** a curved strut from a to b, bowed sideways by `bow`, thick at both ends and thin in the middle (`r` its waist), its
 * cross-section an ellipse `flat` times wider than deep: a rod at 1, a plate at 3 */
function strut(a: V3, b: V3, r: number, bow: V3, flat = 1, seg = 9, radial = 7): THREE.BufferGeometry {
  const m: V3 = [(a[0] + b[0]) / 2 + bow[0], (a[1] + b[1]) / 2 + bow[1], (a[2] + b[2]) / 2 + bow[2]];
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...m), new THREE.Vector3(...b));
  const fr = c.computeFrenetFrames(seg, false);
  const g = grid(seg, radial, (u, v) => {
    const i = Math.round(u * seg), p = c.getPoint(u), th = v * TAU, w = r * (1 + 1.1 * (2 * u - 1) ** 4);
    const n = fr.normals[i]!, bn = fr.binormals[i]!, cx = Math.cos(th) * w * flat, cy = Math.sin(th) * w;
    return [p.x + n.x * cx + bn.x * cy, p.y + n.y * cx + bn.y * cy, p.z + n.z * cx + bn.z * cy];
  });
  return g;
}
/** an organic lattice: nodes joined to their nearest neighbours by curved, tapered rods and plates, with a rounded
 * blob at each node so the struts merge */
function organic(seed: string, nodes: V3[], maxD: number, r0: number, r1: number, links = 3): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [], seen = new Set<string>();
  const used = new Array(nodes.length).fill(0) as number[];
  nodes.forEach((a, i) => {
    const near = nodes.map((b, j) => ({ j, d: Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * 1.3) })).filter((e) => e.j !== i && e.d < maxD).sort((p, q2) => p.d - q2.d).slice(0, links);
    for (const e of near) {
      const key = i < e.j ? `${i}-${e.j}` : `${e.j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const k = seen.size, b = nodes[e.j]!, rr = lerp(r0, r1, rnd(`${seed}r`, k));
      const bow: V3 = [(rnd(`${seed}a`, k) - 0.5) * e.d * 0.5, (rnd(`${seed}b`, k) - 0.5) * e.d * 0.5, (rnd(`${seed}c`, k) - 0.5) * e.d * 0.3];
      parts.push(strut(a, b, rr, bow, k % 4 === 0 ? 2.6 : 1 + 0.4 * rnd(`${seed}f`, k)));
      used[i]!++; used[e.j]!++;
    }
  });
  nodes.forEach((a, i) => {
    if (!used[i]) return;
    const g = lumpGeometry(i % 7, 0.25, 10), sc = lerp(r0, r1, rnd(`${seed}j`, i)) * 1.9;
    g.scale(sc, sc * (0.8 + 0.4 * rnd(`${seed}k`, i)), sc * 0.8);
    g.translate(...a);
    parts.push(g);
  });
  return merge(parts);
}
const tube = (pts: V3[], r: number, seg = 32, radial = 8) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), seg, r, radial, false);
/** a vessel tree on a surface S(x, a): a trunk from x0 to x1 near angle a0, side branches wandering by da */
function twigs(key: string, S: (x: number, a: number) => V3, x0: number, x1: number, a0: number, da: number, r: number, seed: number, depth = 2) {
  return cached(key, () => {
    const parts: THREE.BufferGeometry[] = [];
    const run = (xa: number, xb: number, aa: number, ab: number, rr: number, s: number, d: number) => {
      const pts = Array.from({ length: 12 }, (_, i) => { const t = i / 11; return S(lerp(xa, xb, t), lerp(aa, ab, t) + 0.05 * Math.sin(t * 8 + s)); });
      parts.push(tube(pts, rr, 24, 6));
      if (d > 0) for (let b = 0; b < 3; b++) {
        const t = 0.2 + 0.27 * b, xm = lerp(xa, xb, t), am = lerp(aa, ab, t);
        run(xm, xm + (xb - xa) * (0.18 + 0.2 * rnd(`tw${s}`, b)), am, am + da * (b % 2 ? 1 : -1) * (0.5 + rnd(`tv${s}`, b)), rr * 0.6, s * 3 + b + 1, d - 1);
      }
    };
    run(x0, x1, a0, a0 + da * 0.2, r, seed, depth);
    return merge(parts);
  });
}

type It = { p: V3; s: V3; r?: V3; qn?: THREE.Quaternion; c?: string };
/** an instanced mesh whose matrices and colours are set from the list each render (pure function of the props) */
const Inst: React.FC<{ list: It[]; geometry: THREE.BufferGeometry; material: THREE.Material; shadow?: boolean }> = ({ list, geometry, material, shadow }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    list.forEach((it, i) => {
      tmp.position.set(...it.p);
      if (it.qn) tmp.quaternion.copy(it.qn); else tmp.rotation.set(...(it.r ?? [0, 0, 0]));
      tmp.scale.set(...it.s);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      m.setColorAt(i, col.set(it.c ?? "#ffffff"));
    });
    m.count = list.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  if (!list.length) return null;
  return <instancedMesh key={list.length} ref={ref} args={[geometry, material, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const Z = new THREE.Vector3(0, 0, 1);
const facing = (n: V3) => new THREE.Quaternion().setFromUnitVectors(Z, new THREE.Vector3(...n).normalize());
const along = (a: V3, b: V3) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length() || 1e-6;
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3, l, qn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l)) };
};

// shared small geometries
const ringGeo = new THREE.RingGeometry(0.74, 1, 28);
const discGeo = new THREE.CircleGeometry(1, 20);
const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 7, 1);
const ballGeo = new THREE.SphereGeometry(1, 12, 9);
const shardGeo = (() => { const g = new THREE.OctahedronGeometry(1, 0); g.computeVertexNormals(); return g; })();
const lumps = [0, 1, 2].map((i) => lumpGeometry(41 + i * 7, 0.2, 18));
const globGeo = lumpGeometry(19, 0.06, 20);

// ---------------------------------------------------------------------------------------------------------------
// materials

const M = {
  bone: tissue("bone", BONEC.bone, { size: 0.35, side: THREE.DoubleSide, along: "x" }),
  boneOuter: tissue("bone", "#ecdab4", { size: 0.18, side: THREE.DoubleSide, along: "x" }),
  dead: (lit: number) => tissue("bone", BONEC.dead, { size: 0.3, side: THREE.DoubleSide, lit, glow: BODYC.risk }),
  osteon: tissue("bone", "#ffffff", { size: 1, side: THREE.DoubleSide }),
  canal: tissue("lining", BONEC.canal, { size: 1, side: THREE.DoubleSide }),
  peri: tissue("cut", "#f8e6dc", { size: 0.22, side: THREE.DoubleSide, along: "x", opacity: 0.72 }),
  periGap: tissue("lining", "#9c5a4e", { size: 0.2, side: THREE.DoubleSide }),
  periRim: tissue("cut", "#f6dcd0", { size: 0.2, side: THREE.DoubleSide, along: "x" }),
  endo: tissue("lining", "#ffffff", { size: 0.25, side: THREE.DoubleSide, vertexColors: true }),
  endoRim: tissue("cut", BONEC.endo, { size: 0.2, side: THREE.DoubleSide }),
  marrow: tissue("fat", "#ffffff", { size: 0.25, side: THREE.DoubleSide, vertexColors: true }),
  fatBall: tissue("fat", "#ffffff", { size: 1 }),
  redLump: tissue("lining", "#ffffff", { size: 1 }),
  trab: tissue("bone", "#ffffff", { size: 1 }),
  trabO: tissue("bone", "#e6d1a6", { size: 0.12, side: THREE.DoubleSide }),
  muscle: tissue("lining", "#bf4c55", { size: 0.3, along: "x", side: THREE.DoubleSide }),
  muscleCut: tissue("cut", BONEC.muscleCut, { size: 0.3, along: "x", side: THREE.DoubleSide }),
  perimysium: tissue("lining", "#d9a39c", { size: 0.2, side: THREE.DoubleSide }),
  fascicle: tissue("muscle", "#ffffff", { size: 1, along: "y" }),
  fat: tissue("fat", BONEC.fat, { size: 0.3, side: THREE.DoubleSide }),
  fascia: tissue("lining", BONEC.fascia, { size: 0.2, side: THREE.DoubleSide }),
  artery: tissue("vessel", BONEC.artery, { size: 0.12, along: "x" }),
  vein: tissue("vessel", BONEC.vein, { size: 0.12, along: "x" }),
  torn: tissue("lining", "#8e1a26", { size: 0.1, side: THREE.DoubleSide }),
  callus: tissue("cell", "#ffffff", { size: 0.25, side: THREE.DoubleSide, vertexColors: true }),
  fibro: tissue("cut", "#ffffff", { size: 0.2, side: THREE.DoubleSide, vertexColors: true, along: "x" }),
  blood: (k: number, lit: number) => tissue("lining", `#${new THREE.Color(BONEC.blood).lerp(new THREE.Color(BONEC.clot), q(Math.sqrt(c01(k)) * 0.9, 5)).getHexString()}`, { size: 0.15, side: THREE.DoubleSide, lit: lit * 0.6, glow: BODYC.risk }),
  rbc: tissue("cell", "#ffffff", { size: 1 }),
  clotV: (lit: number) => tissue("lining", "#ffffff", { size: 0.12, side: THREE.DoubleSide, vertexColors: true, lit: lit * 0.6, glow: BODYC.risk }),
  fibrin: tissue("cell", BONEC.fibrin, { size: 1 }),
  shard: (lit: number) => tissue("bone", BONEC.dead, { size: 1, lit, glow: BODYC.risk }),
  cell: tissue("cell", "#ffffff", { size: 1 }),
};

// ---------------------------------------------------------------------------------------------------------------
// one fragment of the shaft (s = -1 the left, ankle end; +1 the right, knee end), in its own rest place

const range = (s: -1 | 1, end: (a: number) => number) => s < 0 ? [() => -XE, end] as const : [end, () => XE] as const;
const endAt = (r: number, a: number, s: -1 | 1 = 1) => fracS(r * Math.cos(a), -r * Math.sin(a), s);
/** the yellow marrow pulls back from the break (torn), further as the internal callus fills it */
const recess = (y: number, z: number, cg: number) => 0.012 + 0.005 * Math.sin(y * 97 + z * 53 + 1) + 0.004 * Math.sin(y * 211) + 0.055 * cg;
/** the marrow face swells a little out of the cut */
const marrowZ = (v: number) => 0.005 * Math.sqrt(Math.max(0, Math.sin(PI * v)));
/** where the yellow marrow face gives way to the spongy end */
const yellowEnd = (y: number) => 0.5 + 0.02 * Math.sin(y * 83 + 0.4) + 0.012 * Math.sin(y * 191);

function osteonsFace(s: -1 | 1): It[] {
  return cached(`ost-face-${s}`, () => {
    const out: It[] = [];
    for (const side of [1, -1]) {
      let k = 0;
      for (let x = s < 0 ? -XE + 0.02 : 0.06; x < (s < 0 ? -0.04 : XE - 0.02); x += 0.024) {
        const r0 = boneRin(x) + 0.0045, r1 = boneR(x) - 0.004;
        for (let y = r0, row = 0; y <= r1; y += 0.0088, row++) {
          k++;
          const xx = x + 0.012 * (row % 2) + 0.008 * (rnd(`ox${s}${side}`, k) - 0.5);
          const yy = side * (y + 0.002 * (rnd(`oy${s}${side}`, k) - 0.5));
          const fx = fracS(yy, 0, s);
          if (s < 0 ? xx > fx - 0.022 : xx < fx + 0.022) continue;
          const L = 0.016 + 0.01 * rnd(`ol${s}${side}`, k), W = 0.0036 + 0.0008 * rnd(`ow${s}`, k);
          const tint = ["#d2b98d", "#cdb184", "#d9c398"][k % 3]!;
          out.push({ p: [xx, yy, 0.0005], s: [L, W, 1], c: tint, r: [0, 0, 0.04 * (rnd(`or${s}`, k) - 0.5)] });
          out.push({ p: [xx, yy, 0.0006], s: [L * 0.62, W * 0.6, 1], c: "#c6a777", r: [0, 0, 0.04 * (rnd(`or${s}`, k) - 0.5)] });
        }
      }
    }
    return out;
  });
}
function canalsFace(s: -1 | 1): It[] {
  // Haversian canals in the middle of each osteon, plus a few Volkmann's canals crossing the wall
  return cached(`can-face-${s}`, () => {
    const out: It[] = osteonsFace(s).filter((_, i) => i % 2 === 0).map((o) => ({ p: [o.p[0], o.p[1], 0.0008] as V3, s: [o.s[0] * 0.5, 0.00085, 1] as V3, r: o.r }));
    return out;
  });
}
/** round osteons (lamellae rings round a canal) on a transverse face: the fracture surface or an end cap */
function osteonsRound(key: string, at: (r: number, a: number) => { p: V3; n: V3 }, r0: number, r1: number): { rings: It[]; canals: It[] } {
  return cached(key, () => {
    const rings: It[] = [], canals: It[] = [];
    const step = 0.0085;
    let k = 0;
    for (let r = r0 + 0.0045; r <= r1 - 0.004; r += step) {
      const n = Math.max(3, Math.floor((PI * r) / step));
      for (let i = 0; i < n; i++) {
        k++;
        const a = ((i + 0.5 + 0.3 * (rnd(`${key}a`, k) - 0.5)) / n) * PI;
        if (a < 0.04 || a > PI - 0.04) continue;
        const { p, n: nn } = at(r + 0.0015 * (rnd(`${key}r`, k) - 0.5), a);
        const qn = facing(nn), sz = 0.0038 + 0.0008 * rnd(`${key}s`, k);
        const o: V3 = [p[0] + nn[0] * 0.0006, p[1] + nn[1] * 0.0006, p[2] + nn[2] * 0.0006];
        rings.push({ p: o, s: [sz, sz, 1], qn, c: ["#cdb386", "#d6be93"][k % 2] });
        rings.push({ p: [o[0] + nn[0] * 0.0002, o[1] + nn[1] * 0.0002, o[2] + nn[2] * 0.0002], s: [sz * 0.58, sz * 0.58, 1], qn, c: "#c2a273" });
        canals.push({ p: [o[0] + nn[0] * 0.0004, o[1] + nn[1] * 0.0004, o[2] + nn[2] * 0.0004], s: [sz * 0.2, sz * 0.2, 1], qn });
      }
    }
    return { rings, canals };
  });
}

/** the spongy lattice of one end: nodes biased toward the cut face, each joined to its nearest neighbours */
function lattice(s: -1 | 1) {
  return cached(`lat-${s}`, () => {
    const nodes: V3[] = [];
    for (let i = 0; nodes.length < 420 && i < 8000; i++) {
      const ax = lerp(0.42, XE - 0.01, rnd(`lx${s}`, i)), x = s * ax;
      if (rnd(`lk${s}`, i) > Math.pow(spongyAt(x), 1.3)) continue;
      const rin = boneRin(x) - 0.003, v = rnd(`lv${s}`, i) * 2 - 1, y = v * rin;
      const z = -Math.sqrt(Math.max(0, 1 - v * v)) * rin * 0.85 * Math.pow(rnd(`lz${s}`, i), 1.7);
      nodes.push([x, y, Math.min(0.0015, z + 0.002)]);
    }
    // anchors on the inner face of the cortex, so the trabeculae grow out of the wall
    for (let i = 0; i < 70; i++) {
      const x = s * lerp(0.44, XE - 0.01, rnd(`an${s}`, i));
      if (rnd(`ak${s}`, i) > spongyAt(x)) continue;
      const a = (i % 2 ? 0.04 : 0.96) * PI + (rnd(`aa${s}`, i) - 0.5) * 0.5 * (i % 2 ? 1 : -1), rin = boneRin(x) + 0.001;
      nodes.push([x, rin * Math.cos(a), Math.min(0.0015, -rin * Math.sin(a))]);
    }
    const geo = organic(`lat${s}`, nodes, 0.05, 0.0014, 0.003);
    // red marrow pockets between the trabeculae
    const red: It[] = [];
    for (let i = 0; red.length < 280 && i < 6000; i++) {
      const x = s * lerp(0.44, XE - 0.01, rnd(`rx${s}`, i));
      if (rnd(`rk${s}`, i) > spongyAt(x)) continue;
      const rin = boneRin(x) - 0.004, v = rnd(`rv${s}`, i) * 2 - 1;
      const z = -Math.sqrt(Math.max(0, 1 - v * v)) * rin * (0.05 + 0.5 * rnd(`rz${s}`, i)) - 0.004;
      const sz = 0.008 + 0.009 * rnd(`rs${s}`, i);
      red.push({ p: [x, v * rin, z], s: [sz, sz * 0.85, sz * 0.7], r: [rnd(`ra${s}`, i) * 3, rnd(`rb${s}`, i) * 3, 0], c: ["#a7283a", "#8f1d2c", "#b9374a", "#7a1622"][i % 4] });
    }
    return { geo, red };
  });
}

function fatGlobules(s: -1 | 1, cg: number): It[] {
  return cached(`fatg-${s}-${cg}`, () => {
    const out: It[] = [];
    for (let i = 0; i < 900; i++) {
      const x = s * lerp(0.02, 0.52, rnd(`fx${s}`, i)), v = rnd(`fv${s}`, i);
      const rin = boneRin(x) - 0.0035, y = lerp(-rin, rin, v);
      if (Math.abs(x) > yellowEnd(y) - 0.012) continue;
      const fx = fracS(y, 0, s), rc = recess(y, 0, cg);
      if (s < 0 ? x > fx - rc - 0.008 : x < fx + rc + 0.008) continue;
      const sz = 0.0042 + 0.0045 * rnd(`fs${s}`, i);
      out.push({ p: [x, y, marrowZ(v) - 0.0008], s: [sz, sz * (0.8 + 0.3 * rnd(`fw${s}`, i)), 0.0022], r: [0, 0, rnd(`fr${s}`, i) * 3], c: ["#f2cf6c", "#e7b54b", "#f4dc8e", "#eabf55"][i % 4] });
    }
    return out;
  });
}

const Fragment: React.FC<{ s: -1 | 1; lift: number; cg: number; lit: number }> = ({ s, lift, cg, lit }) => {
  const k = `${s}`;
  const endR = (a: number) => endAt(R0, a, s), endIn = (a: number) => endAt(RIN0, a, s);
  // periosteum ends torn short of the break and is lifted off the bone there
  const periEnd = (a: number) => endR(a) + s * (0.034 + 0.006 * Math.sin(a * 13 + s) + 0.004 * Math.sin(a * 31));
  const periLift = (x: number, a: number) => 0.022 * lift * (1 - sstep(0.03, 0.11, Math.abs(x - endR(a))));
  const [px0, px1] = range(s, periEnd);
  const [bx0, bx1] = range(s, endR);
  const [ix0, ix1] = range(s, endIn);
  const geo = {
    outer: cached(`b-out-${k}`, () => halfTube(bx0, bx1, (x) => boneR(x), 140, 26)),
    peri: cached(`b-peri-${k}-${lift}`, () => halfTube(px0, px1, (x, a) => boneR(x) + 0.011 + periLift(x, a), 140, 26)),
    endo: cached(`b-endo-${k}`, () => paint(halfTube(ix0, ix1, (x) => boneRin(x), 140, 26), (x, _y, z) => {
      const d = 1 - 0.5 * c01(-z / 0.1);
      return mixC(C(BONEC.endo), C(BONEC.redDeep), spongyAt(x) * 0.9).multiplyScalar(d);
    })),
    // the cut face of the wall, top and bottom
    wallFace: [1, -1].map((side) => cached(`b-wf-${k}-${side}`, () => grid(170, 40, (u, v) => {
      const yN = side * lerp(RIN0, R0, v), xe = fracS(yN, 0, s);
      const x = s < 0 ? lerp(-XE, xe, u) : lerp(xe, XE, u);
      return [x, side * lerp(boneRin(x), boneR(x), v), 0];
    }))),
    periRim: [1, -1].map((side) => cached(`b-pr-${k}-${side}-${lift}`, () => grid(150, 2, (u, v) => {
      const a = side > 0 ? 0 : PI, xe = periEnd(a);
      const x = s < 0 ? lerp(-XE, xe, u) : lerp(xe, XE, u);
      return [x, side * (boneR(x) + 0.0035 + periLift(x, a) + 0.0075 * v), 0.0003 + 0.0018 * Math.sin(PI * v)];
    }))),
    periGap: [1, -1].map((side) => cached(`b-pg-${k}-${side}-${lift}`, () => grid(150, 1, (u, v) => {
      const a = side > 0 ? 0 : PI, xe = periEnd(a);
      const x = s < 0 ? lerp(-XE, xe, u) : lerp(xe, XE, u);
      return [x, side * (boneR(x) + (0.0035 + periLift(x, a)) * v), 0.0002];
    }))),
    periEdge: cached(`b-pe-${k}-${lift}`, () => tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * PI, x = periEnd(a); return tubePt(x, boneR(x) + 0.0115 + periLift(x, a), a); }), 0.0026, 48, 6)),
    endoRim: [1, -1].map((side) => cached(`b-er-${k}-${side}`, () => grid(150, 1, (u, v) => {
      const yN = side * RIN0, xe = fracS(yN, 0, s);
      const x = s < 0 ? lerp(-XE, xe, u) : lerp(xe, XE, u);
      return [x, side * (boneRin(x) - 0.0028 * v), 0.0004];
    }))),
    // the broken end of the wall
    fracFace: cached(`b-ff-${k}`, () => grid(10, 90, (u, v) => { const r = lerp(RIN0, R0, u), a = v * PI; return tubePt(endAt(r, a, s), r, a); })),
    // yellow marrow: the cut face, then its torn end at the break
    marrowFace: cached(`b-mf-${k}-${cg}`, () => paint(grid(150, 24, (u, v) => {
      const yN = lerp(-RIN0 + 0.0028, RIN0 - 0.0028, v);
      const xb = fracS(yN, 0, s) + s * recess(yN, 0, cg), xy = s * yellowEnd(yN);
      const x = s < 0 ? lerp(xy, xb, u) : lerp(xb, xy, u);
      const rin = boneRin(x) - 0.0028;
      return [x, lerp(-rin, rin, v), marrowZ(v) + 0.0008 * Math.sin(x * 210 + v * 17)];
    }), (x, y) => {
      const n = 0.5 + 0.5 * Math.sin(x * 93 + y * 211) * Math.sin(y * 57 - x * 31);
      return mixC(C(BONEC.yellow), C("#f3d98c"), n * 0.6).lerp(C("#c9963a"), 0.25 * (1 - n));
    })),
    marrowEnd: cached(`b-me-${k}-${cg}`, () => paint(grid(8, 24, (u, v) => {
      const r = (RIN0 - 0.0028) * u, a = v * PI, y = r * Math.cos(a), z = -r * Math.sin(a);
      return [fracS(y, z, s) + s * recess(y, z, cg), y, z];
    }), (x, y) => mixC(C("#c98f3e"), C("#9c3a2c"), 0.5 + 0.5 * Math.sin(y * 150 + x * 40)))),
    // the cut through the far end (transverse): compact ring + spongy inside
    capRing: cached(`b-cr-${k}`, () => grid(4, 40, (u, v) => { const x = s * XE, r = lerp(boneRin(x), boneR(x), u); return tubePt(x, r, v * PI); })),
    capPeri: cached(`b-cp-${k}`, () => grid(1, 40, (u, v) => { const x = s * XE, r = lerp(boneR(x), boneR(x) + 0.0065, u); return tubePt(x + s * 0.0004, r, v * PI); })),
    capMarrow: cached(`b-cm-${k}`, () => paint(grid(8, 40, (u, v) => { const x = s * XE, r = (boneRin(x) - 0.001) * u; return tubePt(x, r, v * PI); }), (_x, y, z) => {
      const n = 0.5 + 0.5 * Math.sin(y * 170) * Math.sin(z * 190 + 1);
      return mixC(C(BONEC.redDeep), C(BONEC.red), n);
    })),
  };
  const ost = osteonsFace(s), can = canalsFace(s);
  const fr = osteonsRound(`ost-fr-${k}`, (r, a) => { const y = r * Math.cos(a), z = -r * Math.sin(a); return { p: [endAt(r, a, s), y, z], n: [-s, s * 0.3, 0] }; }, RIN0, R0);
  const capX = s * XE;
  const cap = osteonsRound(`ost-cap-${k}`, (r, a) => ({ p: tubePt(capX, r, a), n: [s, 0, 0] }), boneRin(capX), boneR(capX));
  const lat = lattice(s);
  const fatG = fatGlobules(s, cg);
  // vessels on the periosteum, torn at the break end
  const vesS = (x: number, a: number) => tubePt(x, boneR(x) + 0.0145 + periLift(x, a), a);
  const vx0 = s * 0.72, vx1 = periEnd(0.18 * PI) + s * 0.004;
  const tornAt = (a: number): V3 => vesS(periEnd(a) + s * 0.004, a);
  // the central artery along the marrow, torn at its recessed end
  const cy = 0.006, cEnd = fracS(cy, 0, s) + s * (recess(cy, 0, cg) + 0.006);
  const central = cached(`b-ca-${k}-${cg}`, () => tube([[s * 0.48, cy - 0.004, marrowZ(0.5) + 0.002], [lerp(s * 0.48, cEnd, 0.4), cy + 0.004, marrowZ(0.5) + 0.002], [lerp(s * 0.48, cEnd, 0.75), cy - 0.002, marrowZ(0.5) + 0.0025], [cEnd, cy, marrowZ(0.5) + 0.0025]], 0.0029, 40));
  const marrowS = (x: number, a: number): V3 => { const v = c01(0.5 + a / PI), rin = boneRin(x) - 0.004; return [x, lerp(-rin, rin, v), marrowZ(v) + 0.0018]; };
  const sinus = twigs(`b-sin-${k}-${cg}`, marrowS, s * 0.46, lerp(s * 0.46, cEnd, 0.92), 0.02, 0.45, 0.0016, s > 0 ? 7 : 3, 1);
  return (
    <group>
      {/* compact bone */}
      <mesh geometry={geo.outer} material={M.boneOuter} castShadow receiveShadow />
      {geo.wallFace.map((g, i) => <mesh key={`wf${i}`} geometry={g} material={M.bone} receiveShadow />)}
      <Inst list={ost} geometry={ringGeo} material={M.osteon} />
      <Inst list={can} geometry={discGeo} material={M.canal} />
      <mesh geometry={geo.fracFace} material={M.dead(lit)} castShadow />
      <Inst list={fr.rings} geometry={ringGeo} material={M.osteon} />
      <Inst list={fr.canals} geometry={discGeo} material={M.canal} />
      {/* periosteum */}
      <mesh geometry={geo.peri} material={M.peri} castShadow receiveShadow />
      {geo.periRim.map((g, i) => <mesh key={`pr${i}`} geometry={g} material={M.periRim} />)}
      {geo.periGap.map((g, i) => <mesh key={`pg${i}`} geometry={g} material={M.periGap} />)}
      <mesh geometry={geo.periEdge} material={M.periRim} castShadow />
      <mesh geometry={twigs(`b-pa-${k}-${lift}`, vesS, vx0, vx1, 0.2 * PI, 0.09 * PI, 0.0032, s > 0 ? 11 : 5)} material={M.artery} castShadow />
      <mesh geometry={twigs(`b-pv-${k}-${lift}`, vesS, vx0 + s * 0.03, periEnd(0.27 * PI) + s * 0.004, 0.27 * PI, 0.08 * PI, 0.0034, s > 0 ? 13 : 9, 1)} material={M.vein} castShadow />
      {[0.2 * PI, 0.27 * PI].map((a, i) => <mesh key={`te${i}`} position={tornAt(a)} scale={[0.006, 0.0045, 0.0045]} geometry={lumps[i]!} material={M.torn} />)}
      {/* endosteum and the cavity */}
      <mesh geometry={geo.endo} material={M.endo} receiveShadow />
      {geo.endoRim.map((g, i) => <mesh key={`er${i}`} geometry={g} material={M.endoRim} />)}
      {/* yellow marrow */}
      <mesh geometry={geo.marrowFace} material={M.marrow} receiveShadow />
      <mesh geometry={geo.marrowEnd} material={M.marrow} />
      <Inst list={fatG} geometry={globGeo} material={M.fatBall} />
      <mesh geometry={central} material={M.artery} />
      <mesh geometry={sinus} material={M.artery} />
      <mesh position={[cEnd, cy, marrowZ(0.5) + 0.0025]} scale={[0.005, 0.0042, 0.0035]} geometry={lumps[2]!} material={M.torn} />
      {[0, 1, 2].map((i) => <mesh key={`fray${i}`} geometry={cached(`b-fray-${k}-${cg}-${i}`, () => tube([[cEnd, cy, marrowZ(0.5) + 0.0025], [cEnd - s * 0.006, cy + 0.004 * (i - 1), marrowZ(0.5) + 0.003], [cEnd - s * (0.01 + 0.003 * i), cy + 0.008 * (i - 1) + 0.002, marrowZ(0.5) + 0.002]], 0.0008, 8, 4))} material={M.torn} />)}
      {/* spongy ends with red marrow */}
      <Inst list={lat.red} geometry={lumps[1]!} material={M.redLump} />
      <mesh geometry={lat.geo} material={M.trabO} castShadow receiveShadow />
      {/* the far end cut across */}
      <mesh geometry={geo.capRing} material={M.bone} />
      <mesh geometry={geo.capPeri} material={M.periRim} />
      <mesh geometry={geo.capMarrow} material={M.marrow} />
      <Inst list={cap.rings} geometry={ringGeo} material={M.osteon} />
      <Inst list={cap.canals} geometry={discGeo} material={M.canal} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the sleeve of muscle and fat, cut back from the break

const MA0 = 0.32 * PI;
const Sleeve: React.FC<{ s: -1 | 1 }> = ({ s }) => {
  const k = `${s}`;
  const back = (a: number) => s * (0.3 + 0.012 * Math.sin(a * 9 + s) + 0.006 * Math.sin(a * 23));
  const [x0, x1] = range(s, back);
  const rIn = (x: number) => boneR(x) + 0.016, rMu = (x: number) => boneR(x) + 0.1, rFa = (x: number) => boneR(x) + 0.122;
  const g = {
    muscle: cached(`s-mu-${k}`, () => halfTube(x0, x1, (x, a) => rMu(x) + 0.004 * Math.sin(a * 11 + x * 9), 90, 24, MA0, PI)),
    inner: cached(`s-in-${k}`, () => halfTube(x0, x1, (x) => rIn(x), 60, 16, MA0, PI)),
    fat: cached(`s-fa-${k}`, () => halfTube(x0, x1, (x, a) => rFa(x) + 0.005 * Math.sin(a * 17 + x * 23) * Math.sin(x * 11), 90, 20, 0.55 * PI, PI)),
    fatEdge: cached(`s-fe-${k}`, () => grid(80, 3, (u, v) => { const a = 0.55 * PI, x = lerp(x0(a), x1(a), u); return tubePt(x, lerp(rMu(x), rFa(x), v), a); })),
    // cut face at the bottom (a = PI, on z = 0)
    faceMu: cached(`s-fm-${k}`, () => grid(90, 10, (u, v) => { const x = lerp(x0(PI), x1(PI), u); return [x, -lerp(rIn(x), rMu(x), v), 0]; })),
    faceFa: cached(`s-ff-${k}`, () => grid(90, 3, (u, v) => { const x = lerp(x0(PI), x1(PI), u); return [x, -lerp(rMu(x), rFa(x), v), 0]; })),
    faceFs: cached(`s-fs-${k}`, () => grid(90, 1, (u, v) => { const x = lerp(x0(PI), x1(PI), u); return [x, -(rMu(x) - 0.001 + 0.003 * v), 0.0004]; })),
    // cut at the top edge of the sleeve
    top: cached(`s-tp-${k}`, () => grid(90, 6, (u, v) => { const x = lerp(x0(MA0), x1(MA0), u); return tubePt(x, lerp(rIn(x), rMu(x), v), MA0); })),
    // the cut-back end, ragged
    end: cached(`s-en-${k}`, () => grid(8, 30, (u, v) => { const a = lerp(MA0, PI, v), x = back(a) + s * 0.004 * Math.sin(u * 7 + a * 5); return tubePt(x, lerp(rIn(x), rMu(x), u), a); })),
    endFat: cached(`s-ef-${k}`, () => grid(2, 20, (u, v) => { const a = lerp(0.55 * PI, PI, v), x = back(a); return tubePt(x, lerp(rMu(x), rFa(x), u), a); })),
  };
  const bundles = cached(`s-bn-${k}`, () => {
    const length: It[] = [], ends: It[] = [], fat: It[] = [];
    const MUS = ["#b83a45", "#a8303c", "#c44b55", "#9c2a36", "#bd4650"];
    // fascicles cut lengthwise on the bottom face: rounded bundles lying along the bone, in runs end to end
    let i = 0;
    for (let t = 0.04; t < 0.97; t += 0.075 + 0.03 * rnd(`ft${s}`, i)) {
      let x = x0(PI) + 0.01 * rnd(`fx${s}`, i);
      while (x < x1(PI) - 0.01) {
        i++;
        const len = 0.05 + 0.12 * rnd(`fl${s}`, i), xe = Math.min(x1(PI) - 0.004, x + len), xm = (x + xe) / 2;
        const ry = 0.0035 + 0.0035 * rnd(`fr${s}`, i), y = -lerp(rIn(xm), rMu(xm), t);
        length.push({ p: [xm, y + 0.002 * Math.sin(xm * 20 + i), 0], s: [ry, xe - x, ry * 0.55], r: [0, 0, PI / 2 + 0.03 * (rnd(`fa${s}`, i) - 0.5)], c: MUS[i % 5] });
        x = xe + 0.003;
      }
    }
    // fascicles cut across on the cut-back end: rounded polygonal bundles in their fascia
    const ex = (a: number) => back(a);
    for (let rr = 0.06; rr < 0.97; rr += 0.09) for (let j = 0; j < 30; j++) {
      i++;
      const a = lerp(MA0 + 0.03, PI - 0.02, (j + 0.5 * (rr * 10 % 2)) / 30);
      const x = ex(a), rad = lerp(rIn(x), rMu(x), rr + 0.03 * (rnd(`er${s}`, i) - 0.5));
      const p = tubePt(x, rad, a), sz = 0.0045 + 0.003 * rnd(`es${s}`, i);
      ends.push({ p: [p[0] + s * 0.0006, p[1], p[2]], s: [0.0016, sz, sz * 1.1], r: [a, 0, 0], c: MUS[i % 5] });
    }
    // fat lobules: on the fat's cut face and its outer surface, of differing size
    for (let j = 0; j < 260; j++) {
      const a = lerp(0.56 * PI, PI, j < 90 ? 1 : rnd(`la${s}`, j)), x = lerp(x0(a), x1(a), rnd(`lx${s}`, j));
      const rad = j < 90 ? lerp(rMu(x), rFa(x), rnd(`lr${s}`, j)) : rFa(x) - 0.003;
      const p = tubePt(x, rad, a), sz = 0.004 + 0.01 * rnd(`ls${s}`, j) ** 1.5;
      fat.push({ p: j < 90 ? [p[0], p[1], 0.0005] : p, s: [sz, sz * (0.75 + 0.4 * rnd(`lw${s}`, j)), j < 90 ? 0.002 : sz * 0.6], r: [a, rnd(`lb${s}`, j) * 2, 0], c: ["#f0c75f", "#e9b94a", "#f5d77f", "#e5b045"][j % 4] });
    }
    return { length, ends, fat };
  });
  return (
    <group>
      <mesh geometry={g.muscle} material={M.muscle} castShadow receiveShadow />
      <mesh geometry={g.inner} material={M.muscleCut} />
      <mesh geometry={g.fat} material={M.fat} castShadow receiveShadow />
      <mesh geometry={g.fatEdge} material={M.fat} />
      <mesh geometry={g.faceMu} material={M.perimysium} receiveShadow />
      <mesh geometry={g.faceFa} material={M.fat} />
      <mesh geometry={g.faceFs} material={M.fascia} />
      <Inst list={bundles.length} geometry={cylGeo} material={M.fascicle} />
      <Inst list={bundles.ends} geometry={lumps[2]!} material={M.fascicle} />
      <Inst list={bundles.fat} geometry={lumps[0]!} material={M.fatBall} shadow />
      <mesh geometry={g.top} material={M.muscleCut} />
      <mesh geometry={g.end} material={M.perimysium} />
      <mesh geometry={g.endFat} material={M.fat} />
    </group>
  );
};

/** the nutrient artery and vein: from the muscle, through their canal across the wall (at an angle), into the marrow */
const Nutrient: React.FC<{ cg: number }> = () => {
  const xF = -0.37, xI = -0.31;
  const art = cached("nu-a", () => tube([[-0.6, 0.15, -0.17], [-0.52, 0.17, -0.1], [-0.44, R0 + 0.022, -0.035], [xF - 0.01, R0 + 0.006, -0.004], [xF, R0, 0.0016], [lerp(xF, xI, 0.5), lerp(R0, RIN0, 0.5), 0.0018], [xI, RIN0 - 0.002, 0.0022], [xI + 0.012, RIN0 - 0.014, marrowZ(0.4) + 0.002], [xI + 0.025, 0.012, marrowZ(0.5) + 0.002]], 0.0034, 60));
  const vein = cached("nu-v", () => tube([[-0.62, 0.14, -0.18], [-0.53, 0.155, -0.11], [-0.45, R0 + 0.026, -0.045], [xF - 0.02, R0 + 0.012, -0.01], [xF - 0.008, R0 + 0.001, 0.0012], [lerp(xF, xI, 0.5) - 0.008, lerp(R0, RIN0, 0.5), 0.0014], [xI - 0.008, RIN0 - 0.002, 0.0018]], 0.0028, 50));
  const canal = cached("nu-c", () => grid(24, 1, (u, v) => { const x = lerp(xF - 0.006, xI - 0.004, u) + 0.013 * (v - 0.5) * 1.1, y = lerp(R0, RIN0 - 0.001, u); return [x, y, 0.0007]; }));
  return (
    <group>
      <mesh geometry={canal} material={M.canal} />
      <mesh geometry={vein} material={M.vein} castShadow />
      <mesh geometry={art} material={M.artery} castShadow />
      {/* the foramen on the outer surface */}
      <mesh position={[xF - 0.006, R0 + 0.0062, -0.0035]} rotation-x={-PI / 2} scale={[0.009, 0.006, 1]} geometry={ringGeo} material={M.periRim} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the healing break, in place between the fragments

const bell = (t: number) => Math.exp(-((t / 0.105) ** 2));
const SPONGE_COL = [C("#e6c79a"), C("#c97b62"), C("#efd9b0")];
/** the callus's colour: glossy cartilage, then spongy (woven bone with red marrow) from the edges in, compact at its rim */
function callusColour(x: number, y: number, ks: number, kh: number, rem: number, outer: boolean): THREE.Color {
  const d = Math.abs(x - fracX(y, 0));
  const ossified = sstep(-0.06, 0.03, ks * 1.08 - (1 - c01(d / 0.12)));
  const n = 0.5 + 0.5 * Math.sin(x * 260 + y * 90) * Math.sin(y * 230 - x * 70);
  let c = mixC(C(BONEC.cart), C("#eef5fa"), 0.35 * n);
  c = mixC(c, mixC(SPONGE_COL[0]!, SPONGE_COL[1]!, n * 0.8), ossified);
  const rim = outer ? 1 : sstep(RIN0 - 0.005, RIN0 + 0.005, Math.abs(y)) * (1 - sstep(R0 - 0.002, R0 + 0.012, Math.abs(y)));
  c = mixC(c, SPONGE_COL[2]!, kh * rim * ossified);
  if (rem > 0) {
    const marrowBand = 1 - sstep(RIN0 - 0.006, RIN0, Math.abs(y));
    c = mixC(c, marrowBand > 0.5 && !outer ? C(BONEC.yellow) : C(BONEC.bone), rem * 0.9);
  }
  return c;
}

const Healing: React.FC<{ f: number; gap: number; bleed: number; clot: number; callus: number; spongy: number; hard: number; remodel: number; lit: number }> = ({ f, gap, bleed, clot, callus, spongy, hard, remodel, lit }) => {
  const dG = gapD(gap);
  const grow = q(sstep(0, 1, callus), 20), ks = q(spongy, 20), kh = q(hard, 10), rem = q(remodel, 10);
  const A = 0.072 * grow * (1 - 0.85 * rem);
  const key = `${q(gap, 20)}-${grow}-${ks}-${kh}-${rem}`;
  const cgr = q(callus, 10);
  const yTop = (x: number) => R0 + 0.002 + (A + 0.006) * bell(x - fracX(R0));
  const yBot = (x: number) => -(R0 + 0.002 + (A + 0.006) * bell(x - fracX(-R0)));
  // each broken end (in place), and how far the internal callus has grown out of it into the gap
  const endOf = (y: number, s: -1 | 1) => fracS(y, 0, s) + s * dG;
  const reach = (y: number, s: -1 | 1) => Math.min(0.97, 0.62 * grow * (1 + 0.14 * Math.sin(y * 70 + s * 2) + 0.07 * Math.sin(y * 190 + s)));
  const front = (y: number, s: -1 | 1) => { const e = endOf(y, s), o = endOf(y, s === 1 ? -1 : 1); return lerp(e, (e + o) / 2, reach(y, s)); };
  const present = (x: number, y: number) => {
    if (Math.abs(y) >= R0) return true;
    const l = front(y, -1), rr = front(y, 1);
    return !(x > l && x < rr);
  };
  const faces: THREE.BufferGeometry[] = [], fibro: THREE.BufferGeometry[] = [];
  if (grow > 0.02) {
    const col = (x: number, y: number) => callusColour(x, y, ks, kh, rem, true);
    // external callus (hyaline cartilage): the collar's cut face above and below the break, its inner edge under the bone
    faces.push(cached(`h-top-${key}`, () => paint(grid(150, 14, (u, v) => { const x = lerp(-0.27, 0.27, u); return [x, lerp(R0 - 0.004, yTop(x), v), -0.0009]; }), col)));
    faces.push(cached(`h-bot-${key}`, () => paint(grid(150, 14, (u, v) => { const x = lerp(-0.27, 0.27, u); return [x, lerp(yBot(x), -R0 + 0.004, v), -0.0009]; }), col)));
    // internal callus (fibrocartilage, streaked): out of each broken end and from under the torn marrow toward the other
    for (const s of [-1, 1] as const) fibro.push(cached(`h-tg-${key}-${s}`, () => paint(grid(18, 140, (u, v) => {
      const y = lerp(-R0 + 0.001, R0 - 0.001, v), end = endOf(y, s);
      const under = Math.abs(y) < RIN0 ? recess(y, 0, cgr) + 0.003 : 0.003;
      return [lerp(end + s * under, front(y, s), u), y, (Math.abs(y) < RIN0 ? 0.0012 : 0.0003) + 0.0015 * Math.sin(PI * u)];
    }), (x, y) => {
      const c = callusColour(x, y, ks, kh, rem, false), streak = 0.5 + 0.5 * Math.sin(y * 420 + 6 * Math.sin(x * 90));
      return c.lerp(C("#eef3f8"), 0.45 * streak).lerp(C("#9fb8d6"), 0.25 * (1 - streak));
    })));
  }
  const collar = grow > 0.02 ? cached(`h-col-${key}`, () => paint(halfTube(() => -0.27, () => 0.27, (x, a) => R0 + 0.002 + (A + 0.006) * bell(x - endAt(R0, a)) + 0.0025 * grow * Math.sin(x * 70 + a * 9) * bell(x - endAt(R0, a)), 120, 30),
    (x, y) => callusColour(x, y, ks, kh, rem, true))) : null;
  // spongy bone growing into the callus: an organic lattice that spreads in from both tails and both broken ends
  const ingrowth = grow > 0.02 && ks > 0 ? cached(`h-sp-${key}`, () => {
    const nodes: V3[] = [];
    for (let i = 0; i < 6000 && nodes.length < 600; i++) {
      const x = lerp(-0.26, 0.26, rnd("cx", i)), v = rnd("cv", i), y = lerp(yBot(x) + 0.004, yTop(x) - 0.004, v);
      if (Math.abs(y) <= R0 + 0.003) continue;
      if (1 - c01(Math.abs(x - fracX(y, 0)) / 0.12) > ks * 1.08 - 0.02) continue;
      nodes.push([x, y, 0.0004 - 0.0026 * rnd("cz", i)]);
    }
    const outer = organic("cal", nodes, 0.028, 0.0011, 0.0022, 3);
    // inside: a dense band growing out of each broken end, as far into the internal callus as `spongy` has reached
    const inner: V3[] = [];
    const SP = 0.0055;
    for (const s of [-1, 1] as const) for (let y = -R0 + 0.004, row = 0; y < R0 - 0.004; y += SP, row++) {
      const e = endOf(y, s), fr2 = front(y, s), len = Math.abs(fr2 - e), reachK = Math.min(1, ks * 1.25);
      if (reachK * len < SP * 0.8) continue;
      for (let t = 0, c = 0; t <= reachK * len; t += SP, c++) {
        const jx = (rnd("ijx", row * 31 + c + (s > 0 ? 5000 : 0)) - 0.5) * SP * 0.6, jy = (rnd("ijy", row * 31 + c + (s > 0 ? 5000 : 0)) - 0.5) * SP * 0.6;
        inner.push([e - s * (t - 0.002) + jx, y + jy, 0.0012 - 0.0016 * rnd("ijz", row * 31 + c)]);
      }
    }
    return inner.length > 1 ? merge([outer, organic("cin", inner, SP * 1.6, 0.0011, 0.0019, 4)]) : outer;
  }) : null;
  // chondrocytes in the hyaline collar: pairs and fours in their lacunae, only where it has not turned to bone yet
  const chon: It[] = [];
  if (grow > 0.02 && rem < 0.5) for (let i = 0; i < 1600; i++) {
    const x = lerp(-0.26, 0.26, rnd("hx", i)), v = rnd("hv", i), y = lerp(yBot(x), yTop(x), v);
    const external = Math.abs(y) > R0 + 0.004 && Math.abs(y) < (y > 0 ? yTop(x) : -yBot(x)) - 0.003;
    let internal = false;
    if (!external && Math.abs(y) < R0 - 0.003) {
      const ss = x < fracX(y) ? -1 : 1, e = endOf(y, ss), fr2 = front(y, ss), len = Math.abs(fr2 - e), t = (x - e) * -ss;
      internal = t > len * Math.min(1, ks * 1.25) + 0.002 && t < len - 0.002;
    }
    if (!external && !internal) continue;
    if (external && 1 - c01(Math.abs(x - fracX(y, 0)) / 0.12) < ks * 1.08 - 0.02) continue;
    const n2 = 1 + (i % 3 === 0 ? 3 : 1), th = rnd("ht", i) * PI;
    for (let k = 0; k < n2; k++) {
      const o = (k - (n2 - 1) / 2) * 0.0034;
      chon.push({ p: [x + Math.cos(th) * o, y + Math.sin(th) * o, 0.0016], s: [0.0017, 0.0013, 0.0006], r: [0, 0, th], c: ["#9cb2cf", "#8aa1c2"][k % 2] });
    }
  }
  // the hematoma: a dark, uneven, glossy mass filling what the callus has not, swelling out past the bone's outline
  const fill = Math.max(c01(bleed), c01(clot)) * (1 - 0.45 * grow) * (1 - rem);
  const bulge = 0.075 * fill;
  const Yc = R0 + bulge;
  const halfW = (y: number) => {
    const out = c01((Math.abs(y) - R0 + 0.014) / 0.014), w0 = dG + 0.012 + 0.07 * fill;
    return w0 * Math.sqrt(Math.max(0, 1 - ((Math.abs(y) - R0) / Math.max(bulge, 1e-4)) ** 2 * (Math.abs(y) > R0 ? 1 : 0))) * out;
  };
  const clotAt = (u: number, v: number): V3 => {
    const y = lerp(-Yc, Yc, v), out = c01((Math.abs(y) - R0 + 0.014) / 0.014);
    const l = lerp(front(Math.max(-R0, Math.min(R0, y)), -1) - 0.0025, fracX(y) - halfW(y), out);
    const rr = lerp(front(Math.max(-R0, Math.min(R0, y)), 1) + 0.0025, fracX(y) + halfW(y), out);
    const x = lerp(l, rr, u), dome = Math.pow(Math.sin(PI * u), 0.5) * Math.pow(Math.max(0, Math.sin(PI * v)), 0.12);
    const lump = 0.0022 * Math.sin(x * 260 + y * 37) * Math.sin(y * 190) + 0.0014 * Math.sin(x * 610 - y * 330) + 0.0016 * Math.sin(y * 95 + x * 120 + 1.3);
    return [x, y, 0.0015 + (0.004 + 0.009 * fill) * dome + lump * dome];
  };
  const clotFace = fill > 0.01 ? cached(`h-clot-${key}-${q(fill, 20)}-${q(clot, 10)}`, () => paintUV(grid(60, 160, clotAt), 60, 160, (u, v, x, y) => {
    const d = Math.pow(Math.sin(PI * u), 0.7) * Math.pow(Math.max(0, Math.sin(PI * v)), 0.15) * (0.85 + 0.15 * Math.sin(x * 300 + y * 140)), layer = 0.5 + 0.5 * Math.sin(d * 16 + 3 * Math.sin(y * 80 + x * 50));
    const rim = mixC(C("#a81a26"), C("#76101a"), c01(clot));
    let c = mixC(rim, C("#2e0408"), Math.pow(d, 0.6) * (0.7 + 0.3 * c01(clot)));
    c = mixC(c, C("#a3262c"), 0.22 * layer * (1 - d));
    const fleck = Math.sin(x * 900 + y * 410) * Math.sin(y * 760 - x * 300);
    return fleck > 0.85 ? mixC(c, C("#d9a98a"), 0.4 * c01(clot)) : c;
  })) : null;
  const clotLumps: It[] = [];
  if (fill > 0.01) for (let i = 0; i < 46; i++) {
    const p = clotAt(0.15 + 0.7 * rnd("cu", i), 0.08 + 0.84 * rnd("cw", i)), sz = 0.003 + 0.006 * rnd("cs", i);
    clotLumps.push({ p: [p[0], p[1], p[2] - sz * 0.45], s: [sz, sz * (0.7 + 0.5 * rnd("ch", i)), sz * 0.6], r: [0, 0, rnd("cr", i) * 3], c: ["#7c0f1a", "#650b15", "#931823"][i % 3] });
  }
  const litB = q(lit, 10);
  // fibrin strands and red cells trapped in the clot's surface
  const fib: It[] = [], rbc: It[] = [];
  const nF = Math.round(260 * c01(clot) * fill);
  for (let i = 0; i < nF; i++) {
    const p = clotAt(0.2 + 0.6 * rnd("fu", i), 0.1 + 0.8 * rnd("fv", i));
    const t = rnd("ft", i) * PI, l = 0.004 + 0.007 * rnd("fl", i);
    fib.push({ p: [p[0], p[1], p[2] - 0.0002], s: [0.00028, l, 0.00028], r: [0.2 * (rnd("fa", i) - 0.5), 0.2 * (rnd("fb", i) - 0.5), t] });
  }
  const nR = Math.round(200 * fill);
  for (let i = 0; i < nR; i++) {
    const drift = 0.0012 * Math.sin(f * 0.05 + i * 1.7) * (1 - c01(clot));
    const p = clotAt(0.04 + 0.92 * rnd("ru", i), 0.03 + 0.94 * rnd("rv", i) + drift);
    rbc.push({ p: [p[0], p[1], p[2] - 0.0009], s: [0.0028, 0.0028, 0.001], r: [rnd("ra", i) * 1.2, rnd("rb", i) * 1.2, 0], c: ["#b3121f", "#8e0d1a", "#c42230"][i % 3] });
  }
  // the torn vessels feeding it: the central arteries' ends run on into the clot
  const feeders = fill > 0.01 ? ([-1, 1] as const).map((s) => cached(`h-feed-${key}-${s}`, () => {
    const cy = 0.006, e: V3 = [fracS(cy, 0, s) + s * dG + s * (recess(cy, 0, cgr) + 0.006), cy, marrowZ(0.5) + 0.0025];
    const t: V3 = [lerp(front(cy, s), fracX(cy), 0.35), cy + 0.01 * s, 0.006];
    return tube([e, [lerp(e[0], t[0], 0.5), cy - 0.004 * s, 0.006], t], 0.0026, 16, 7);
  })) : [];
  // splinters: chipped off the edges, carried out into the hematoma, cleared away in remodeling
  const SH: [number, number, number, number, number][] = [
    [R0 - 0.014, 1, 0.006, 0.6, 1.2], [R0 + 0.014, -1, 0.002, -0.4, 1.5], [-R0 + 0.012, -1, 0.004, 0.9, 1.1], [-R0 - 0.016, 1, 0.003, -0.2, 1.6],
    [RIN0 + 0.014, 1, 0.003, 1.3, 1], [-RIN0 - 0.012, -1, 0.002, 2.1, 1], [R0 + 0.03, 1, 0.002, 0.3, 1.3], [-R0 - 0.034, -1, 0.002, -0.7, 1.2],
  ];
  const shards: It[] = SH.map(([y, s, , th, k], i) => ({
    p: (fill > 0.01 ? (() => { const v = c01((y + Yc) / (2 * Yc)), pp = clotAt(s > 0 ? 0.72 : 0.28, Math.min(0.94, Math.max(0.06, v))); return [pp[0], pp[1], pp[2] - 0.002] as V3; })()
      : [fracX(y) + s * dG * 0.55, y, 0.0012] as V3),
    s: [0.016 * k * (1 - 0.75 * rem) * (0.8 + 0.4 * rnd("sh", i)), 0.0042 * (1 - 0.75 * rem), 0.004] as V3,
    r: [0.3 * i, 0.2, th] as V3,
  }));
  return (
    <group>
      {faces.map((gg, i) => <mesh key={`cf${i}`} geometry={gg} material={M.callus} receiveShadow />)}
      {fibro.map((gg, i) => <mesh key={`fb${i}`} geometry={gg} material={M.fibro} receiveShadow />)}
      {collar && <mesh geometry={collar} material={M.callus} castShadow receiveShadow />}
      {ingrowth && <mesh geometry={ingrowth} material={M.trabO} castShadow />}
      <Inst list={chon} geometry={ballGeo} material={M.cell} />
      {clotFace && <mesh geometry={clotFace} material={M.clotV(litB)} receiveShadow />}
      <Inst list={clotLumps} geometry={lumps[2]!} material={M.redLump} />
      {feeders.map((gg, i) => <mesh key={`fd${i}`} geometry={gg} material={M.torn} />)}
      <Inst list={fib} geometry={cylGeo} material={M.fibrin} />
      <Inst list={rbc} geometry={ballGeo} material={M.rbc} />
      {rem < 0.95 && <Inst list={shards} geometry={shardGeo} material={M.shard(litB)} shadow />}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the bone

export type BoneCutProps = Group & {
  f?: number; gap?: number; bleed?: number; clot?: number; callus?: number; spongy?: number; hard?: number; remodel?: number;
  lit?: number; hit?: number | number[]; muscle?: boolean;
};
export const BoneCut: React.FC<BoneCutProps> = ({ f = 0, gap = 0, bleed = 0, clot = 0, callus = 0, spongy = 0, hard = 0, remodel = 0, lit = 0, hit, muscle = true, ...g }) => {
  const hk = hitK(f, hit);
  const dG = gapD(q(gap, 20));
  const litE = q(lit + 0.6 * hk, 10);
  const lift = q(Math.max(c01(gap) * 1.6, c01(bleed), c01(callus)) * (1 - 0.8 * c01(remodel)), 5);
  const cg = q(callus * (1 - 0.6 * c01(remodel)), 10);
  return (
    <group {...g}>
      <group scale={[1, 1 + 0.02 * hk, 1]}>
        <group position-x={-dG}><Fragment s={-1} lift={lift} cg={cg} lit={litE} /><Nutrient cg={cg} /></group>
        <group position-x={dG}><Fragment s={1} lift={lift} cg={cg} lit={litE} /></group>
        {muscle && <><group position-x={-dG}><Sleeve s={-1} /></group><group position-x={dG}><Sleeve s={1} /></group></>}
        <Healing f={f} gap={gap} bleed={bleed} clot={clot} callus={callus} spongy={spongy} hard={hard} remodel={remodel} lit={litE} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the cells of repair

const ruffleGeo = lumpGeometry(77, 0.3, 16);
export type BoneCellsProps = Group & { f?: number; eat?: number; build?: number; gap?: number; callus?: number; n?: number };
/** Osteoclasts on the dead fragment ends and splinters; osteoblasts in rows on the new bone of the callus. Placed for the
 * same `gap` and `callus` as the BoneCut beside it. */
export const BoneCells: React.FC<BoneCellsProps> = ({ f = 0, eat = 0, build = 0, gap = 0.4, callus = 0.6, n = 1, ...g }) => {
  const dG = gapD(q(gap, 20)), grow = sstep(0, 1, callus), A = 0.072 * grow;
  const e = c01(eat), b = c01(build);
  const bodies: It[] = [], nuclei: It[] = [], ruffles: It[] = [], pits: It[] = [];
  // osteoclasts: sitting on the broken ends of the wall, where the dead bone is
  const OC: [number, -1 | 1][] = [[R0 - 0.01, -1], [RIN0 + 0.015, -1], [-R0 + 0.014, -1], [-RIN0 - 0.01, -1], [R0 - 0.018, 1], [-R0 + 0.022, 1], [RIN0 + 0.008, 1], [-RIN0 - 0.016, 1]];
  OC.slice(0, Math.max(1, Math.round(OC.length * n))).forEach(([y, s], i) => {
    const crawl = 0.0015 * Math.sin(f * 0.04 + i * 2.1);
    const x = fracS(y, 0, s) + s * dG - s * 0.006, yy = y + crawl;
    const sx = 0.0075 + 0.0015 * rnd("ocs", i), sy = 0.0055 + 0.001 * rnd("ocy", i);
    bodies.push({ p: [x, yy, 0.0045], s: [sx, sy, 0.0034], r: [0, 0, s * 0.3 + 0.4 * rnd("ocr", i)], c: ["#9a66b8", "#8c5aa8", "#a676c2"][i % 3] });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + rnd("ocn", i * 7 + k);
      nuclei.push({ p: [x + Math.cos(a) * sx * 0.45, yy + Math.sin(a) * sy * 0.45, 0.0068], s: [0.0012, 0.001, 0.0008], c: BONEC.oclastNuc });
    }
    // the ruffled border on the side that eats, facing the bone end
    for (let k = 0; k < 7; k++) {
      const t = (k / 6 - 0.5) * 1.6, w = 0.6 + 0.4 * Math.sin(f * 0.12 + k + i);
      ruffles.push({ p: [x + s * sx * 0.9, yy + t * sy, 0.003], s: [0.0013 * w, 0.0011, 0.0016], c: "#b88ad0" });
    }
    // a resorption pit (Howship's lacuna) bitten into the bone end
    const pz = 0.0013 + 0.0055 * e;
    if (e > 0.02) pits.push({ p: [x + s * (sx + 0.001), yy, 0.0006], s: [pz, pz * 1.4, 0.001], c: "#8b5a3c" });
  });
  // osteoblasts: rows on the new bone of the external callus (both sides of the break, top and bottom) and inside it
  const ob: It[] = [], obNuc: It[] = [], seam: It[] = [];
  const rows: { y: (x: number) => number; x0: number; x1: number }[] = [];
  for (const side of [1, -1]) for (const s of [-1, 1]) {
    rows.push({ y: (x) => side * (R0 + 0.004 + (A + 0.006) * 0.6 * bell(x - fracX(side * R0))), x0: fracX(side * R0) + s * 0.05, x1: fracX(side * R0) + s * 0.14 });
  }
  rows.push({ y: () => RIN0 - 0.008, x0: fracX(RIN0) - dG - 0.05, x1: fracX(RIN0) - dG - 0.012 });
  rows.push({ y: () => -RIN0 + 0.008, x0: fracX(-RIN0) + dG + 0.012, x1: fracX(-RIN0) + dG + 0.05 });
  // a cuboidal layer: cells packed side by side, each its own width, height and lean, nucleus off-centre toward the far side
  rows.forEach((r, ri) => {
    const span = r.x1 - r.x0, shown = Math.min(1, 0.3 + b) * n;
    let x = r.x0, i = 0;
    while ((x - r.x0) / span < shown && i < 40) {
      const id = ri * 50 + i, kind = rnd("obk", id), w = kind < 0.3 ? 0.0024 + 0.001 * rnd("obw", id) : kind < 0.7 ? 0.0034 + 0.0016 * rnd("obw", id) : 0.005 + 0.0022 * rnd("obw", id);
      const h = kind < 0.3 ? 0.0065 + 0.0025 * rnd("obh", id) : kind < 0.7 ? 0.0042 + 0.0016 * rnd("obh", id) : 0.0022 + 0.0008 * rnd("obh", id);
      const xc = x + (Math.sign(span) * w) / 2, crawl = 0.0005 * Math.sin(f * 0.05 + i + ri * 3);
      const sgn = Math.sign(r.y(xc)) || 1, y = r.y(xc) + sgn * (h / 2 - 0.0008), lean = 0.22 * (rnd("obl", id) - 0.5);
      const slope = Math.atan2(r.y(xc + 0.002) - r.y(xc - 0.002), 0.004);
      ob.push({ p: [xc + crawl, y, 0.0028 + 0.0012 * rnd("obq", id)], s: [w * 0.6, h * 0.56, 0.0022 + 0.0014 * rnd("obz", id)], r: [0, 0, slope + lean * 1.6], c: ["#e3b142", "#c98f2a", "#f0c866", "#d6a23a", "#b98026", "#e8bb4e"][Math.floor(rnd("obc", id) * 6)] });
      const nz = 0.0009 + 0.0006 * rnd("obn", id);
      obNuc.push({ p: [xc + crawl + 0.0008 * (rnd("obx", id) - 0.5), y + sgn * h * (0.12 + 0.12 * rnd("oby", id)), 0.0056], s: [nz, nz * 1.2, 0.0007], c: BONEC.oblastNuc });
      if (b > 0.02) seam.push({ p: [xc, r.y(xc) - sgn * (0.0006 + 0.0012 * b), 0.0016], s: [w * 0.85, 0.0008 + 0.0016 * b, 0.0012], r: [0, 0, slope], c: BONEC.osteoid });
      x += Math.sign(span) * w * (0.68 + 0.2 * rnd("obg", id));
      i++;
    }
  });
  return (
    <group {...g}>
      <Inst list={pits} geometry={discGeo} material={M.cell} />
      <Inst list={ruffles} geometry={ruffleGeo} material={M.cell} />
      <Inst list={bodies} geometry={lumps[2]!} material={M.cell} shadow />
      <Inst list={nuclei} geometry={ballGeo} material={M.cell} />
      <Inst list={seam} geometry={ballGeo} material={M.cell} />
      <Inst list={ob} geometry={lumps[0]!} material={M.cell} shadow />
      <Inst list={obNuc} geometry={ballGeo} material={M.cell} />
    </group>
  );
};
