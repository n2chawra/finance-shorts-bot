// Throat (2026-12-27, for v-20261227-81, Body Opened Up: what happens when food goes down the wrong pipe): the throat
// cut down the middle (a sagittal section), after OpenStax Anatomy & Physiology 2e figs. 22.3/22.4 (pharynx, larynx)
// and 23.3 (pharynx, oesophagus). Its own units: about 1.1 tall, centred near the origin, the cut face on z = 0 facing
// +z, the front of the neck toward +x (a camera at +z sees the classic side view). Everything lies behind the cut
// (z <= 0): hollow tubes are half tubes whose cut rims show their layers (lining, submucosa, muscle).
//
//   `ThroatCut`   the section: tongue with lingual tonsil, mandible and geniohyoid, hard palate, soft palate + uvula,
//                 nasal wall with conchae, skull base, adenoid, pharynx (lateral wall with tonsil and Eustachian opening,
//                 constrictor wall), epiglottis on its stalk, vallecula, pre-epiglottic fat, hyoid, thyroid cartilage,
//                 cricoid, arytenoids, aryepiglottic folds, false and true vocal folds, trachea with C rings, thyroid
//                 gland, oesophagus with folded lining and upper sphincter, longus colli, cervical vertebrae and discs,
//                 spinal cord in its dura, spinous processes, fat and small vessels on the outer walls.
//                 `swallow` 0..1 larynx and hyoid rise and move forward, epiglottis folds over the inlet, soft palate
//                 seals the nose, the vocal folds close, the food pipe opens; `late` 0..1 the flap lags; `cough` 0..1
//                 folds clench then snap apart with a blast; `lit` 0..1 the epiglottis glows (BODYC.risk); `hit` frames.
//   `THROAT`      layout points (rest pose); `throatPath("food" | "air" | "wrong")` paths a crumb or air follows.
//   `Crumb`       a dry porous bread crumb; `CoughBlast` air bursting up out of the windpipe (`k` 0..1).
// Pure functions of their props: no clocks, no Math.random. No lettering.
import React from "react";
import * as THREE from "three";
import { BODYC } from "./Body";
import { rnd, type V3 } from "./core";
import { glow } from "./Proc";
import { hitK } from "./Stomach";
import { lumpGeometry, tissue } from "./Tissue";

type Group = React.JSX.IntrinsicElements["group"];
type P2 = [number, number];
const PI = Math.PI, TAU = PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sstep = (a: number, b: number, x: number) => { const t = c01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** piecewise-linear table over y (rows sorted by y descending) */
const tab = (y: number, rows: P2[]) => {
  if (y >= rows[0]![0]) return rows[0]![1];
  for (let i = 1; i < rows.length; i++) { const [y1, v1] = rows[i]!, [y0, v0] = rows[i - 1]!; if (y >= y1) return lerp(v0, v1, sstep(0, 1, (y0 - y) / (y0 - y1))); }
  return rows[rows.length - 1]![1];
};

export const THROATC = {
  lining: "#e8969b", tongue: "#d97880", muscle: "#b8434c", sub: "#f2cbb8", cart: "#dde8e8", elastic: "#efc65a", bone: "#efe2c6",
  marrow: "#d9b486", disc: "#c9d6e4", nucleus: "#eef2f7", fat: "#eec35a", artery: "#b9283b", vein: "#5263ab", cord: "#f4dccb",
  dura: "#e6e0d2", gland: "#b4525a", eso: "#cf7880", fold: "#f6e9e2", crumb: "#e3bf7c", crust: "#b9772f",
};

// ---------------------------------------------------------------------------------------------------------------
// geometry helpers (cached by key)

const G = new Map<string, THREE.BufferGeometry>();
function cached(key: string, make: () => THREE.BufferGeometry) { let g = G.get(key); if (!g) { g = make(); G.set(key, g); } return g; }
const G2 = new Map<string, unknown>();
function cachedT<T>(key: string, make: () => T): T { if (!G2.has(key)) G2.set(key, make()); return G2.get(key) as T; }

function grid(nu: number, nv: number, fn: (u: number, v: number) => V3): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

type Fr = { x: number; y: number; nx: number; ny: number };
type Spine = (u: number) => Fr;
function fromSamples(S: Fr[]): Spine {
  return (u) => {
    const t = c01(u) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(t)), k = t - i, a = S[i]!, b = S[i + 1]!;
    const nx = lerp(a.nx, b.nx, k), ny = lerp(a.ny, b.ny, k), l = Math.hypot(nx, ny) || 1;
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), nx: nx / l, ny: ny / l };
  };
}
/** a centreline in the cut plane; n points to the front for a path going down */
function spine(pts: P2[], N = 64): Spine {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
  return fromSamples(Array.from({ length: N + 1 }, (_, i) => { const p = c.getPointAt(i / N), t = c.getTangentAt(i / N); return { x: p.x, y: p.y, nx: -t.y, ny: t.x }; }));
}
/** a centreline grown from a base by a bend angle th(u) (0 = straight up, + leans back toward -x); n to the front */
function bentSpine(x0: number, y0: number, len: number, th: (u: number) => number, N = 32): Spine {
  const S: Fr[] = []; let x = x0, y = y0;
  for (let i = 0; i <= N; i++) { const a = th(i / N); S.push({ x, y, nx: Math.cos(a), ny: Math.sin(a) }); x -= (Math.sin(a) * len) / N; y += (Math.cos(a) * len) / N; }
  return fromSamples(S);
}
type RF = (u: number, a: number) => number;
/** a half-tube surface behind the cut: a = 0 the front edge on the cut plane, PI/2 the deepest point, PI the back edge */
const shellPt = (sp: Spine, R: RF, D: RF, u: number, a: number, off = 0): V3 => {
  const f = sp(u), r = R(u, a) * Math.cos(a) + off;
  return [f.x + f.nx * r, f.y + f.ny * r, -D(u, a) * Math.sin(a)];
};
function shell(sp: Spine, R: RF, D: RF, a0: (u: number) => number, a1: (u: number) => number, nu = 56, na = 24, u0 = 0, u1 = 1, off: RF = () => 0) {
  return grid(nu, na, (i, j) => { const u = lerp(u0, u1, i), a = lerp(a0(u), a1(u), j); return shellPt(sp, R, D, u, a, off(u, a)); });
}
/** a strip on the cut plane between in-plane offsets r0 and r1 (negative: behind the centreline) */
function ribbon(sp: Spine, r0: (u: number) => number, r1: (u: number) => number, nu = 56, u0 = 0, u1 = 1, zb?: [number, number, number]) {
  // zb: this strip is the part k0..k1 of a whole rim that swells b out of the cut, rounded over at both edges
  const nv = zb ? 6 : 1;
  return grid(nu, nv, (i, v) => { const u = lerp(u0, u1, i), f = sp(u), r = lerp(r0(u), r1(u), v), z = zb ? zb[2] * Math.sqrt(Math.sin(PI * lerp(zb[0], zb[1], v))) : 0; return [f.x + f.nx * r, f.y + f.ny * r, z]; });
}
/** a smooth closed outline from control points */
function loop(pts: P2[], n = 72): P2[] {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal");
  return c.getSpacedPoints(n).slice(0, n).map((p) => [p.x, p.y] as P2);
}
const area = (o: P2[]) => o.reduce((s, p, i) => { const r = o[(i + 1) % o.length]!; return s + p[0] * r[1] - r[0] * p[1]; }, 0) / 2;
const centroid = (o: P2[]): P2 => [o.reduce((s, p) => s + p[0], 0) / o.length, o.reduce((s, p) => s + p[1], 0) / o.length];
/** a solid's rounded back behind its cut outline: rings shrinking to the middle as they go back to z = -D */
function loft(o: P2[], D: number, amp = 0.05, seed = 1, K = 9) {
  const [cx, cy] = centroid(o), n = o.length;
  const pos: number[] = [], idx: number[] = [];
  for (let k = 0; k <= K; k++) {
    const ph = (k / K) * (PI / 2), s = Math.pow(Math.cos(ph), 0.55), z = -D * Math.sin(ph);
    for (let i = 0; i < n; i++) {
      const th = (i / n) * TAU, w = 1 + amp * Math.sin(ph * 2) * (Math.sin(3 * th + seed) + 0.5 * Math.sin(7 * th + 2 * seed + k));
      const p = o[i]!;
      pos.push(cx + (p[0] - cx) * s * w, cy + (p[1] - cy) * s * w, z);
    }
  }
  for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + ((i + 1) % n), c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** darken a lumen's wall with depth (vertex colours): the far side of a tube is in shadow, so it reads as hollow */
function deep<T extends THREE.BufferGeometry>(g: T, depth: number, k = 0.4): T {
  const p = g.attributes.position!, col: number[] = [];
  for (let i = 0; i < p.count; i++) { const t = 1 - (1 - k) * c01(-p.getZ(i) / depth); col.push(t, t * 0.97, t * 0.97); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const cap = (o: P2[], holes: P2[][] = []) => {
  const sh = new THREE.Shape(o.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of holes) sh.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
  return new THREE.ShapeGeometry(sh);
};
/** a strip inside the outline along part of it (from..to as fractions; w its width), for a layer on the cut face */
function band(o: P2[], w: number, from = 0, to = 1) {
  const n = o.length, sgn = area(o) > 0 ? 1 : -1;
  const i0 = Math.round(from * n), i1 = Math.round(to * n), m = i1 - i0;
  return grid(m, 1, (t, v) => {
    const i = (((i0 + Math.round(t * m)) % n) + n) % n, a = o[(i - 1 + n) % n]!, b = o[(i + 1) % n]!, p = o[i]!;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const taper = to - from < 1 ? Math.min(1, Math.sin(PI * t) * 3) : 1;
    return [p[0] + ((sgn * -dy) / l) * w * v * taper, p[1] + ((sgn * dx) / l) * w * v * taper, 0];
  });
}
/** a tube along 3D points with an elliptical cross-section (hw across, hh up); cap0 closes the start (on the cut) */
function ellTube(pts: V3[], hw: (u: number) => number, hh: (u: number) => number, radial = 14) {
  const n = pts.length, Y = new THREE.Vector3(0, 1, 0);
  const fr = pts.map((p, i) => {
    const a = new THREE.Vector3(...pts[Math.max(0, i - 1)]!), b = new THREE.Vector3(...pts[Math.min(n - 1, i + 1)]!);
    const t = b.sub(a).normalize();
    let side = new THREE.Vector3().crossVectors(t, Y);
    if (side.lengthSq() < 1e-6) side = new THREE.Vector3(1, 0, 0); else side.normalize();
    return { p, side, up: new THREE.Vector3().crossVectors(side, t).normalize() };
  });
  const at = (i: number, j: number): V3 => {
    const f = fr[i]!, u = i / (n - 1), a = (j / radial) * TAU, w = hw(u) * Math.cos(a), h = hh(u) * Math.sin(a);
    return [f.p[0] + f.side.x * w + f.up.x * h, f.p[1] + f.side.y * w + f.up.y * h, f.p[2] + f.side.z * w + f.up.z * h];
  };
  const body = grid(n - 1, radial, (u, v) => at(Math.round(u * (n - 1)), Math.round(v * radial)));
  const capPts: number[] = [...pts[0]!];
  for (let j = 0; j <= radial; j++) capPts.push(...at(0, j));
  const c = new THREE.BufferGeometry();
  c.setAttribute("position", new THREE.Float32BufferAttribute(capPts, 3));
  c.setIndex(Array.from({ length: radial }, (_, j) => [0, j + 1, j + 2]).flat());
  c.computeVertexNormals();
  return { body, cap0: c };
}
/** points round the back half of an ellipse (radius R in-plane, D deep) at height y(a), a from a0 to a1 */
const arc = (cx: number, R: (a: number) => number, D: number, y: (a: number) => number, a0: number, a1: number, n = 28): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + R(a) * Math.cos(a), y(a), -D * Math.sin(a)]; });

// ---------------------------------------------------------------------------------------------------------------
// layout (rest pose)

const LX = 0.06;                 // the larynx and windpipe's centre line
const POST = -0.085;             // the inner face of the back wall of the pharynx
export const THROAT = {
  mouth: [0.38, 0.365, -0.01] as V3,
  mouthBack: [0.17, 0.35, -0.01] as V3,
  nasal: [0.27, 0.48, -0.03] as V3,
  nasopharynx: [-0.03, 0.45, -0.02] as V3,
  epiglottisTip: [0.077, 0.115, 0] as V3,
  vallecula: [0.1, 0.03, -0.005] as V3,
  laryngealInlet: [LX, -0.035, -0.01] as V3,
  vocalFolds: [LX, -0.105, -0.01] as V3,
  tracheaTop: [LX, -0.2, -0.01] as V3,
  tracheaBottom: [0.043, -0.5, -0.01] as V3,
  foodPipeTop: [-0.05, -0.18, -0.01] as V3,
  foodPipeBottom: [-0.064, -0.48, -0.01] as V3,
  crossing: [0.015, 0.12, -0.01] as V3,
  hyoid: [0.168, -0.005, 0] as V3,
  centre: [0.04, 0.04, -0.06] as V3,
};
export function throatPath(which: "food" | "air" | "wrong"): V3[] {
  const T = THROAT;
  if (which === "food") return [T.mouth, T.mouthBack, [0.05, 0.24, -0.01], [-0.01, 0.07, -0.01], [-0.035, -0.04, -0.01], T.foodPipeTop, [-0.058, -0.33, -0.01], T.foodPipeBottom];
  if (which === "wrong") return [T.mouth, T.mouthBack, [0.05, 0.22, -0.01], [0.045, 0.08, -0.01], T.laryngealInlet, [LX, -0.07, -0.01], T.vocalFolds];
  return [[0.5, 0.49, -0.03], T.nasal, [0.09, 0.47, -0.03], T.nasopharynx, [-0.02, 0.28, -0.01], T.crossing, T.laryngealInlet, T.vocalFolds, T.tracheaTop, [0.052, -0.35, -0.01], T.tracheaBottom];
}

const TONGUE: P2[] = loop([[0.5, 0.2], [0.47, 0.265], [0.4, 0.31], [0.3, 0.332], [0.21, 0.325], [0.15, 0.3], [0.118, 0.25], [0.11, 0.18], [0.112, 0.1],
  [0.116, 0.05], [0.123, 0.022], [0.142, 0.024], [0.172, 0.032], [0.25, 0.046], [0.35, 0.062], [0.42, 0.088], [0.47, 0.13]], 96);
const MANDIBLE: P2[] = loop([[0.44, 0.12], [0.5, 0.14], [0.545, 0.1], [0.555, 0.03], [0.525, -0.03], [0.47, -0.045], [0.432, 0.0], [0.426, 0.07]], 48);
const GENIO: P2[] = loop([[0.19, 0.012], [0.3, 0.03], [0.428, 0.07], [0.43, 0.035], [0.3, 0.004], [0.19, -0.018]], 40);
const PALATE: P2[] = loop([[0.115, 0.386], [0.2, 0.393], [0.35, 0.401], [0.5, 0.41], [0.535, 0.425], [0.5, 0.444], [0.35, 0.43], [0.2, 0.419], [0.122, 0.41], [0.106, 0.398]], 56);
const SKULL: P2[] = loop([[-0.2, 0.512], [-0.1, 0.528], [0.0, 0.552], [0.08, 0.578], [0.11, 0.6], [-0.25, 0.605], [-0.27, 0.56]], 48);
const NASALWALL: P2[] = [[0.11, 0.42], [0.54, 0.42], [0.54, 0.6], [0.09, 0.6], [0.07, 0.5]];
const BODIES: [number, number][] = [[0.36, 0.22], [0.195, 0.11], [0.085, 0.0], [-0.025, -0.11], [-0.135, -0.22], [-0.245, -0.33], [-0.355, -0.44], [-0.465, -0.53]];
const bodyLoop = (t: number, b: number, x0 = -0.25, x1 = -0.13) => loop([[x0, t - 0.006], [lerp(x0, x1, 0.5), t], [x1, t - 0.004], [x1 + 0.004, (t + b) / 2], [x1, b + 0.004], [lerp(x0, x1, 0.5), b], [x0, b + 0.006], [x0 - 0.004, (t + b) / 2]], 40);
const VERTS = BODIES.map(([t, b]) => bodyLoop(t, b));
const DISCS = BODIES.slice(0, -1).map(([, b], i) => bodyLoop(b - 0.003, BODIES[i + 1]![0] + 0.003, -0.247, -0.133));
const DENS = loop([[-0.205, 0.36], [-0.2, 0.44], [-0.183, 0.472], [-0.165, 0.45], [-0.158, 0.36]], 32);
const ATLAS = loop([[-0.15, 0.44], [-0.13, 0.465], [-0.112, 0.445], [-0.118, 0.405], [-0.142, 0.4]], 28);
const ATLAS_B = loop([[-0.345, 0.45], [-0.37, 0.47], [-0.41, 0.455], [-0.405, 0.42], [-0.36, 0.415]], 28);
const SPINOUS = BODIES.slice(0, 7).map(([t, b], i) => { const L = [0.475, 0.43, 0.44, 0.455, 0.47, 0.515, 0.5][i]!, dr = 0.04 + 0.012 * i; return loop([[-0.335, t - 0.012], [-0.335, b + 0.008], [-L + 0.025, b - dr], [-L, b - dr + 0.004], [-L + 0.01, b - dr * 0.5 + 0.01], [-0.37, t - 0.006]], 36); });
const LONGUS: P2[] = loop([[-0.131, 0.43], [-0.114, 0.42], [-0.113, 0.0], [-0.112, -0.53], [-0.13, -0.53], [-0.131, 0.0]], 48);
const FATPAD: P2[] = loop([[0.09, 0.012], [0.125, 0.016], [0.152, 0.008], [0.16, -0.02], [0.13, -0.035], [0.104, -0.05], [0.094, -0.02]], 36);
const SKULL2: P2[] = loop([[0.08, 0.578], [0.3, 0.6], [0.56, 0.605], [0.56, 0.625], [0.3, 0.628], [0.1, 0.625]], 40);
const CANAL: P2[] = loop([[-0.252, 0.5], [-0.252, -0.53], [-0.336, -0.53], [-0.336, 0.5], [-0.3, 0.515]], 40);
const TOOTH_U: P2[] = loop([[0.503, 0.408], [0.532, 0.412], [0.548, 0.35], [0.534, 0.333], [0.514, 0.36]], 28);
const TOOTH_L: P2[] = loop([[0.497, 0.13], [0.523, 0.136], [0.537, 0.2], [0.524, 0.218], [0.506, 0.19]], 28);
/** the outline of the head and neck cut down the middle: forehead cut, nose, lips, chin, the curve of the neck front, the
 * bottom cut, the back of the neck and the bulge of the back of the skull */
const HEAD: P2[] = loop([[-0.58, 0.625], [0.0, 0.628], [0.58, 0.628], [0.625, 0.585], [0.7, 0.49], [0.715, 0.462], [0.68, 0.445], [0.648, 0.44],
  [0.652, 0.4], [0.642, 0.355], [0.625, 0.342], [0.648, 0.322], [0.646, 0.27], [0.612, 0.215], [0.625, 0.15], [0.628, 0.08], [0.6, 0.0],
  [0.53, -0.058], [0.44, -0.08], [0.33, -0.098], [0.262, -0.125], [0.232, -0.175], [0.221, -0.24], [0.208, -0.33], [0.196, -0.53], [0.0, -0.533], [-0.58, -0.533],
  [-0.575, -0.35], [-0.555, -0.1], [-0.53, 0.2], [-0.56, 0.38], [-0.6, 0.5]], 220);
const near = (o: P2[], p: P2) => { let b = 0, d = 1e9; o.forEach((q2, i) => { const e = Math.hypot(q2[0] - p[0], q2[1] - p[1]); if (e < d) { d = e; b = i; } }); return b / o.length; };
const SKIN_FRONT: [number, number] = [near(HEAD, [0.625, 0.585]), near(HEAD, [0.196, -0.53])], SKIN_BACK: [number, number] = [near(HEAD, [-0.58, -0.533]), 1];
/** the air spaces left open in that cut face (nose, mouth, throat, voice box, windpipe and the food pipe's slit); the
 * walls drawn over its edges are each tube's own cut rim */
const AIR: P2[] = loop([[0.1, 0.592], [0.58, 0.592], [0.635, 0.5], [0.6, 0.45], [0.54, 0.41], [0.532, 0.34], [0.47, 0.255], [0.35, 0.3], [0.2, 0.3],
  [0.128, 0.25], [0.122, 0.1], [0.116, 0.035], [0.1, 0.008], [0.1, -0.06], [0.104, -0.2], [0.1, -0.35], [0.092, -0.528], [-0.002, -0.528],
  [0.006, -0.35], [0.014, -0.2], [0.02, -0.12], [0.022, -0.05], [0.004, -0.045], [-0.006, -0.12], [-0.044, -0.17], [-0.057, -0.3], [-0.06, -0.528],
  [-0.072, -0.528], [-0.068, -0.3], [-0.062, -0.17], [-0.083, -0.1], [-0.084, 0.3], [-0.083, 0.5], [-0.06, 0.53], [0.04, 0.56]], 200);
const CHEEK: P2[] = loop([[0.1, 0.42], [0.6, 0.42], [0.6, 0.33], [0.5, 0.2], [0.3, 0.12], [0.12, 0.06], [0.1, 0.2]], 48);
const OCCIPUT: P2[] = loop([[-0.335, 0.525], [-0.36, 0.622], [-0.585, 0.622], [-0.6, 0.5], [-0.565, 0.465], [-0.45, 0.49]], 40);
// the larynx's cartilages where the cut passes through them (rest pose; they ride with the larynx)
const THY_CUT: P2[] = loop([[0.111, -0.026], [0.124, -0.012], [0.137, -0.02], [0.141, -0.045], [0.135, -0.09], [0.127, -0.138], [0.115, -0.141], [0.117, -0.09], [0.113, -0.045]], 40);
const CRI_FRONT: P2[] = loop([[0.111, -0.15], [0.125, -0.148], [0.13, -0.163], [0.124, -0.178], [0.111, -0.176], [0.107, -0.162]], 28);
const CRI_BACK: P2[] = loop([[0.0, -0.088], [0.016, -0.09], [0.02, -0.14], [0.017, -0.188], [-0.001, -0.19], [-0.005, -0.14]], 32);
const ARY_CUT: P2[] = loop([[-0.001, -0.086], [0.017, -0.086], [0.013, -0.066], [0.007, -0.052], [0.002, -0.066]], 24);
const HYO_CUT: P2[] = loop([[0.156, 0.013], [0.175, 0.019], [0.19, 0.006], [0.192, -0.016], [0.178, -0.031], [0.16, -0.027], [0.168, -0.014], [0.17, 0.0], [0.158, 0.002]], 36);
const GLAND: P2[] = loop([[0.112, -0.235], [0.135, -0.24], [0.148, -0.27], [0.14, -0.305], [0.118, -0.31], [0.11, -0.27]], 32);

// ---------------------------------------------------------------------------------------------------------------
// materials

const M = {
  lining: (lit = 0) => tissue("lining", THROATC.lining, { size: 0.4, side: THREE.DoubleSide, lit, glow: BODYC.risk }),
  lumen: tissue("lining", THROATC.lining, { size: 0.4, side: THREE.DoubleSide, vertexColors: true }),
  lumenT: tissue("lining", "#eda5a7", { size: 0.3, side: THREE.DoubleSide, vertexColors: true }),
  lumenE: tissue("lining", THROATC.eso, { size: 0.3, side: THREE.DoubleSide, vertexColors: true }),
  tongue: tissue("lining", THROATC.tongue, { size: 0.5, side: THREE.DoubleSide }),
  muscle: (along: "x" | "y" | "z" = "y") => tissue("muscle", THROATC.muscle, { size: 0.5, along, side: THREE.DoubleSide }),
  cutMuscle: tissue("cut", "#bf4a52", { size: 0.35, side: THREE.DoubleSide }),
  sub: tissue("fat", THROATC.sub, { size: 0.25, side: THREE.DoubleSide }),
  cutLining: tissue("cut", "#eaa0a2", { size: 0.25, side: THREE.DoubleSide }),
  cart: tissue("bone", THROATC.cart, { size: 0.4, side: THREE.DoubleSide }),
  elastic: (lit = 0) => tissue("bone", THROATC.elastic, { size: 0.25, side: THREE.DoubleSide, lit, glow: BODYC.risk }),
  bone: tissue("bone", THROATC.bone, { size: 0.5, side: THREE.DoubleSide }),
  marrow: tissue("bone", THROATC.marrow, { size: 0.3, side: THREE.DoubleSide }),
  disc: tissue("cut", THROATC.disc, { size: 0.3, side: THREE.DoubleSide }),
  nucleus: tissue("cell", THROATC.nucleus, { size: 0.3, side: THREE.DoubleSide }),
  fat: tissue("fat", THROATC.fat, { size: 0.3, side: THREE.DoubleSide }),
  artery: tissue("vessel", THROATC.artery, { size: 0.15 }),
  vein: tissue("vessel", THROATC.vein, { size: 0.15 }),
  cord: tissue("cut", THROATC.cord, { size: 0.4, side: THREE.DoubleSide }),
  dura: tissue("bone", THROATC.dura, { size: 0.5, side: THREE.DoubleSide }),
  gland: tissue("cell", THROATC.gland, { size: 0.2, side: THREE.DoubleSide }),
  eso: tissue("lining", THROATC.eso, { size: 0.3, side: THREE.DoubleSide }),
  fold: tissue("lining", THROATC.fold, { size: 0.2, side: THREE.DoubleSide }),
  ringBead: tissue("bone", "#f4ecd8", { size: 0.08, side: THREE.DoubleSide }),
  soft: tissue("cut", "#cf7579", { size: 0.35, side: THREE.DoubleSide }),
  skin: tissue("cut", "#f0c2ac", { size: 0.2, side: THREE.DoubleSide }),
  skinBack: tissue("cell", "#df9c88", { size: 0.4, side: THREE.DoubleSide }),
  fatCut: tissue("fat", "#f2d79a", { size: 0.25, side: THREE.DoubleSide }),
  tooth: tissue("bone", "#f6f0e2", { size: 0.15, side: THREE.DoubleSide }),
  enamel: tissue("bone", "#ffffff", { size: 0.15, side: THREE.DoubleSide }),
  dark: tissue("lining", "#7e2a36", { size: 0.2, side: THREE.DoubleSide }),
};

// a few branching vessels on a surface point function S(u, a) (radius scaled out by 1.04)
function vessels(key: string, S: (u: number, a: number) => V3, u0: number, u1: number, a: number, da: number, r: number, seed: number) {
  return cached(key, () => {
    const parts: THREE.BufferGeometry[] = [];
    const run = (ua: number, ub: number, aa: number, ab: number, rr: number, s: number, depth: number) => {
      const pts: V3[] = Array.from({ length: 12 }, (_, i) => { const t = i / 11; return S(lerp(ua, ub, t), lerp(aa, ab, t) + 0.06 * Math.sin(t * 9 + s)); });
      const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      parts.push(new THREE.TubeGeometry(c, 24, rr, 6, false));
      if (depth > 0) for (let b = 0; b < 3; b++) {
        const t = 0.25 + 0.25 * b, um = lerp(ua, ub, t), am = lerp(aa, ab, t);
        run(um, um + (ub - ua) * 0.3 * (rnd(`v${s}`, b) - 0.3), am, am + da * (b % 2 ? 1 : -1) * (0.5 + rnd(`w${s}`, b)), rr * 0.55, s * 3 + b, depth - 1);
      }
    };
    run(u0, u1, a, a + da * 0.3, r, seed, 2);
    const merged = new THREE.BufferGeometry();
    const pos: number[] = [], nor: number[] = [], idx: number[] = [];
    let off = 0;
    for (const p of parts) {
      const P = p.attributes.position!, N = p.attributes.normal!;
      for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); }
      const I = p.index!; for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + off);
      off += P.count;
    }
    merged.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    merged.setIndex(idx);
    return merged;
  });
}

/** a solid with a cut outline: rounded back + face + optional face layer bands */
/** a cut face that swells a little out of the cut and rounds over at its rim (soft tissue and bone bulge where they are
 * cut), its layers in vertex colours: `layers` from the rim inward (w their widths), `base` the core */
type Pil = { b: number; kind: "muscle" | "lining" | "bone" | "cut" | "fat" | "cell"; base: string; layers?: { w: number; c: string }[]; along?: "x" | "y" | "z"; size?: number };
function pillow(o: P2[], P: Pil, K = 16) {
  const [cx, cy] = centroid(o), n = o.length, pos: number[] = [], col: number[] = [], idx: number[] = [];
  const base = new THREE.Color(P.base), lc = (P.layers ?? []).map((l) => new THREE.Color(l.c));
  for (let k = 0; k <= K; k++) {
    const t = k / K, s = 1 - Math.pow(t, 1.7), z = P.b * Math.sqrt(Math.max(0, 1 - s * s));
    for (let i = 0; i < n; i++) {
      const p = o[i]!, r = Math.hypot(p[0] - cx, p[1] - cy), d = (1 - s) * r;
      let c = base, acc = 0;
      for (let j = 0; j < lc.length; j++) { acc += P.layers![j]!.w; if (d < acc) { c = lc[j]!; break; } }
      pos.push(cx + (p[0] - cx) * s, cy + (p[1] - cy) * s, z);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + ((i + 1) % n), c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const Solid: React.FC<{ id: string; o: P2[]; D: number; back: THREE.Material; face?: THREE.Material; bands?: { w: number; from?: number; to?: number; m: THREE.Material }[]; amp?: number; z?: number; pil?: Pil }> = ({ id, o, D, back, face, bands = [], amp = 0.05, z = 0.0005, pil }) => (
  <group>
    <mesh geometry={cached(`lf-${id}`, () => loft(o, D, amp, id.length))} material={back} castShadow receiveShadow />
    {pil ? <mesh geometry={cached(`pl-${id}`, () => pillow(o, pil))} material={tissue(pil.kind, "#ffffff", { vertexColors: true, size: pil.size ?? 0.3, along: pil.along, side: THREE.DoubleSide })} position-z={z} castShadow />
      : <mesh geometry={cached(`cp-${id}`, () => cap(o))} material={face} position-z={z} />}
    {!pil && bands.map((b, i) => <mesh key={i} geometry={cached(`bd-${id}-${i}`, () => band(o, b.w, b.from, b.to))} material={b.m} position-z={z + 0.0004 * (i + 1)} />)}
  </group>
);

// ---------------------------------------------------------------------------------------------------------------
// moving parts

/** a blade (epiglottis, soft palate): a half-ellipse section T thick in the cut plane and W deep, its cut face layered */
function Blade({ id, sp, T, W, curl, out, core, layers = [0.22, 0.78], z = 0.0012 }: { id: string; sp: Spine; T: (u: number) => number; W: (u: number) => number; curl: number; out: THREE.Material; core: THREE.Material; layers?: [number, number]; z?: number }) {
  const R: RF = (u) => T(u), D: RF = (u) => W(u);
  const s = cached(`bl-${id}`, () => shell(sp, R, D, () => 0, () => PI, 40, 20, 0, 1, (u, a) => -curl * W(u) * Math.sin(a) ** 2));
  const fr = (k: number) => (u: number) => lerp(T(u), -T(u), k);
  return (
    <group>
      <mesh geometry={s} material={out} castShadow />
      <mesh geometry={cached(`bf0-${id}`, () => ribbon(sp, fr(0), fr(layers[0]), 40))} material={out} position-z={z} />
      <mesh geometry={cached(`bf1-${id}`, () => ribbon(sp, fr(layers[0]), fr(layers[1]), 40))} material={core} position-z={z} />
      <mesh geometry={cached(`bf2-${id}`, () => ribbon(sp, fr(layers[1]), fr(1), 40))} material={out} position-z={z} />
    </group>
  );
}

export type ThroatCutProps = Group & { f?: number; swallow?: number; late?: number; cough?: number; lit?: number; hit?: number | number[] };

export const ThroatCut: React.FC<ThroatCutProps> = ({ f = 0, swallow = 0, late = 0, cough = 0, lit = 0, hit, ...g }) => {
  const hk = hitK(f, hit);
  const s = sstep(0, 1, swallow);
  const fold = q(s * (1 - 0.72 * c01(late)), 24);
  const lift = q(s, 16);
  const dx = 0.02 * lift, dy = 0.04 * lift;
  const open = q(sstep(0.45, 1, swallow), 8);
  const ck = c01(cough);
  // vocal folds: 0 open (breathing), 1 closed; a cough clenches them then snaps them wide
  const breathe = Math.sin(f * 0.11);
  const clench = ck < 0.3 ? ck / 0.3 : Math.max(0, 1 - (ck - 0.3) / 0.08);
  const shut = q(Math.max(0.18 + 0.06 * breathe, 0.85 * s * (1 - 0.6 * late), clench) - (ck > 0.3 ? 0.25 * (1 - (ck - 0.3) / 0.7) : 0), 12);
  const litE = c01(lit + 0.6 * hk);
  const sway = Math.round(Math.sin(f * 0.09) * 4) / 4;

  // ---- pharynx: back and lateral wall, open to the front
  const PH = spine([[-0.02, 0.5], [-0.022, 0.3], [-0.025, 0.1], [-0.036, -0.05], [-0.05, -0.16]]);
  const yAt = (u: number) => PH(u).y;
  const Rb = (u: number) => tab(yAt(u), [[0.5, 0.065], [-0.05, 0.05], [-0.16, 0.03]]);
  const Rf = (u: number) => tab(yAt(u), [[0.5, 0.13], [0.36, 0.13], [0.06, 0.125], [-0.02, 0.09], [-0.16, 0.035]]);
  const Dp = (u: number) => tab(yAt(u), [[0.5, 0.11], [0.1, 0.1], [-0.05, 0.085], [-0.16, 0.05]]);
  const RinP: RF = (u, a) => (a < PI / 2 ? Rf(u) : Rb(u)), DinP: RF = (u) => Dp(u);
  const TH = 0.03;
  const RoutP: RF = (u, a) => RinP(u, a) + TH, DoutP: RF = (u) => Dp(u) + TH;
  const a0P = (u: number) => tab(yAt(u), [[0.5, 0.14 * PI], [0.06, 0.14 * PI], [-0.03, 0.3 * PI], [-0.16, 0.22 * PI]]);
  const phIn = cached("ph-in", () => deep(shell(PH, RinP, DinP, a0P, () => PI, 70, 30), 0.1));
  const phOut = cached("ph-out", () => shell(PH, RoutP, DoutP, a0P, () => PI, 50, 22));
  const phEdge = cached("ph-edge", () => grid(50, 1, (i, v) => { const u = i; const a = a0P(u); return shellPt(PH, (uu, aa) => lerp(RinP(uu, aa), RoutP(uu, aa), v), (uu) => lerp(Dp(uu), Dp(uu) + TH, v), u, a); }));
  const phRim = (k0: number, k1: number, key: string) => cached(`ph-rim-${key}`, () => ribbon(PH, (u) => -(Rb(u) + TH * k0), (u) => -(Rb(u) + TH * k1), 56, 0, 1, [k0, k1, 0.007]));
  const phTop = cached("ph-top", () => grid(24, 1, (j, v) => shellPt(PH, (u, a) => lerp(RinP(u, a), RoutP(u, a), v), (u) => lerp(Dp(u), Dp(u) + TH, v), 0, lerp(a0P(0), PI, j))));
  const phS = (u: number, a: number) => shellPt(PH, (uu, aa) => RoutP(uu, aa) * 1.03, (uu) => (Dp(uu) + TH) * 1.03, u, a);

  // ---- soft palate and uvula (bends up and back on a swallow)
  const spSp = bentSpine(0.112, 0.394, 0.2, (u) => 2.0 - 0.45 * lift + (1.0 - 0.95 * lift) * u + 0.02 * sway * u);
  const spKey = `sp-${lift}-${sway}`;
  const spT = (u: number) => (0.016 + 0.014 * Math.sin(PI * Math.min(1, u * 1.2)) * (1 - sstep(0.55, 0.75, u)) + 0.009 * Math.exp(-(((u - 0.9) / 0.07) ** 2))) * Math.sqrt(c01((1 - u) / 0.07)) + 0.0005;
  const spW = (u: number) => (u < 0.6 ? 0.12 : lerp(0.12, 0.016, sstep(0.6, 0.76, u)) + 0.008 * Math.exp(-(((u - 0.9) / 0.07) ** 2))) * Math.sqrt(c01((1 - u) / 0.07)) + 0.0005;

  // ---- epiglottis: stalk at the thyroid angle, leaf rising behind the tongue; folds back over the inlet on a swallow
  const epSp = bentSpine(0.1, -0.07, 0.19, (u) => 0.24 - 0.35 * u * u + 0.75 * sstep(0.62, 1, u) + fold * 2.05 * sstep(0.12, 0.6, u) + 0.015 * sway * u);
  const epKey = `ep-${fold}-${sway}`;
  const epT = (u: number) => (0.006 + 0.005 * Math.sin(PI * u)) * Math.sqrt(c01((1 - u) / 0.06)) + 0.0006;
  const epW = (u: number) => (0.012 + 0.062 * sstep(0.12, 0.55, u)) * Math.sqrt(c01(1 - ((u - 0.55) / 0.45) ** 2 * (u > 0.55 ? 1 : 0))) + 0.0006;

  // ---- larynx tube (moves with the hyoid)
  const LA = spine([[LX, 0.0], [LX, -0.1], [LX, -0.2]], 40);
  const laR: RF = (u) => 0.04 - 0.006 * sstep(0.55, 0.75, u) + 0.008 * sstep(0.8, 1, u), laD: RF = (u) => 0.044 - 0.006 * sstep(0.55, 0.75, u) + 0.006 * sstep(0.8, 1, u);
  const laTop = (a: number) => lerp(0.1, 0.26, a / PI);
  const laIn = cached("la-in", () => deep(grid(40, 24, (i, j) => { const a = j * PI, u = lerp(laTop(a), 1, i); return shellPt(LA, laR, laD, u, a); }), 0.045, 0.35));
  const laOut = cached("la-out", () => grid(30, 20, (i, j) => { const a = j * PI, u = lerp(laTop(a), 1, i); return shellPt(LA, (uu, aa) => laR(uu, aa) + 0.017, (uu, aa) => laD(uu, aa) + 0.017, u, a); }));
  const laRim = (side: 1 | -1, k0: number, k1: number) => cached(`la-rim-${side}-${k0}`, () => ribbon(LA, (u) => side * (laR(u, 0) + 0.017 * k0), (u) => side * (laR(u, 0) + 0.017 * k1), 30, side > 0 ? laTop(0) : laTop(PI), 1, [k0, k1, 0.006]));
  const aryFold = cached("la-aef", () => ellTube(Array.from({ length: 22 }, (_, i) => { const a = lerp(0.12 * PI, 0.92 * PI, i / 21); return shellPt(LA, (u, aa) => laR(u, aa) - 0.003, (u, aa) => laD(u, aa) - 0.003, laTop(a) + 0.01, a); }), () => 0.0055, () => 0.007).body);
  // vocal folds and false folds: ridges along the lateral wall from front to back; `shut` swings them to the midline
  const foldGeo = (uy: number, bulge: number, rr: number, key: string) => cached(key, () => ellTube(Array.from({ length: 26 }, (_, i) => {
    const t = i / 25, a = lerp(0.06 * PI, 0.9 * PI, t), b = bulge * Math.sin(PI * t) ** 0.7;
    return shellPt(LA, (u, aa) => laR(u, aa) - b * 0.6, (u, aa) => laD(u, aa) - b, uy, a);
  }), (u) => rr * (0.4 + 0.6 * Math.sin(PI * u)), (u) => rr * 0.7 * (0.4 + 0.6 * Math.sin(PI * u))).body);
  const vf = foldGeo(0.53, 0.014 + 0.026 * shut, 0.013, `vf-${shut}`);
  const ff = foldGeo(0.36, 0.01 + 0.008 * shut, 0.01, `ff-${shut}`);
  const vent = cached("vent", () => ellTube(Array.from({ length: 20 }, (_, i) => shellPt(LA, (u, a) => laR(u, a) + 0.002, (u, a) => laD(u, a) + 0.002, 0.45, lerp(0.12 * PI, 0.85 * PI, i / 19))), () => 0.006, () => 0.009).body);
  // cartilages
  const thy = cachedT("thy", () => ellTube(arc(LX, (a) => 0.067 + 0.01 * Math.max(0, 1 - a / (0.25 * PI)), 0.072, (a) => lerp(-0.08, -0.06, sstep(0.3, 0.7, a / PI)), 0, 0.72 * PI, 30),
    (u) => 0.0045, (u) => lerp(0.055, 0.07, sstep(0.1, 0.4, u)) * (1 - 0.15 * sstep(0.85, 1, u)), 10));
  const thyHornS = cached("thy-hs", () => ellTube([[LX + 0.067 * Math.cos(0.7 * PI), -0.005, -0.072 * Math.sin(0.7 * PI)], [LX + 0.07 * Math.cos(0.72 * PI), 0.02, -0.07 * Math.sin(0.72 * PI)], [LX + 0.07 * Math.cos(0.74 * PI), 0.035, -0.066 * Math.sin(0.74 * PI)]], () => 0.005, () => 0.005, 8).body);
  const cri = cachedT("cri", () => ellTube(arc(LX, () => 0.063, 0.063, (a) => lerp(-0.165, -0.135, sstep(0.45, 0.85, a / PI)), 0, PI, 32), () => 0.006,
    (u) => lerp(0.013, 0.055, sstep(0.45, 0.85, u)), 10));
  const ary = cached("ary", () => { const l = lumpGeometry(7, 0.18, 24); l.scale(0.012, 0.02, 0.011); return l; });
  const aryAt = shellPt(LA, laR, laD, 0.32, 0.84 * PI);
  // hyoid (horseshoe from its cut body to the greater horn)
  const hyo = cachedT("hyo", () => ellTube([[0.168, -0.005, 0], [0.164, -0.003, -0.035], [0.14, 0.002, -0.068], [0.1, 0.008, -0.09], [0.055, 0.016, -0.1], [0.025, 0.022, -0.1]], (u) => lerp(0.012, 0.006, u), (u) => lerp(0.022, 0.006, sstep(0, 0.4, u)), 12));

  // ---- windpipe: from the cricoid down, top end following the larynx
  const TR = spine([[LX + dx, -0.195 + dy], [0.053 + dx * 0.5, -0.33 + dy * 0.4], [0.043, -0.52]], 40);
  const trKey = `tr-${lift}`;
  const trR: RF = () => 0.048, trD: RF = () => 0.05, trT = 0.012;
  const trIn = cached(`${trKey}-in`, () => deep(shell(TR, trR, trD, () => 0, () => PI, 40, 22), 0.05, 0.35));
  const trOut = cached(`${trKey}-out`, () => shell(TR, (u, a) => trR(u, a) + trT, (u, a) => trD(u, a) + trT, () => 0, () => PI, 30, 18));
  const trRim = (side: 1 | -1, k0: number, k1: number) => cached(`${trKey}-rim-${side}-${k0}`, () => ribbon(TR, () => side * (0.048 + trT * k0), () => side * (0.048 + trT * k1), 30, 0, 1, [k0, k1, 0.005]));
  const trEnd = cached(`${trKey}-end`, () => grid(20, 1, (j, v) => shellPt(TR, () => 0.048 + trT * v, () => 0.05 + trT * v, 1, j * PI)));
  const rings = Array.from({ length: 9 }, (_, i) => {
    const u = 0.06 + i * 0.112, fr = TR(u);
    return cached(`${trKey}-ring-${i}`, () => {
      const t = ellTube(arc(0, () => 0.0545, 0.0565, () => 0, 0, 0.8 * PI, 20).map(([x, , z]) => [fr.x + x, fr.y, z] as V3), () => 0.0045, () => 0.0085, 10);
      return t.body;
    });
  });
  const ringCaps = Array.from({ length: 9 }, (_, i) => { const fr = TR(0.06 + i * 0.112); return [fr.x + 0.0545, fr.y] as P2; });

  // ---- food pipe
  const ES = spine([[-0.05 + dx * 0.3, -0.13 + dy * 0.8], [-0.055, -0.25 + dy * 0.3], [-0.062, -0.38], [-0.066, -0.52]], 48);
  const esKey = `es-${lift}-${open}`;
  const esY = (u: number) => ES(u).y - ES(0).y;
  const sph = (u: number) => sstep(0.02, 0.08, -esY(u)) * (1 - sstep(0.1, 0.16, -esY(u)));
  const esRi: RF = (u, a) => (0.005 + 0.016 * open * sph(u) + 0.004 * (1 - sph(u))) * (1 - 0.3 * (0.5 + 0.5 * Math.cos(a * 9))) ;
  const esDi: RF = (u, a) => 0.042 * (1 - 0.14 * (0.5 + 0.5 * Math.cos(a * 9 + 0.6 * Math.sin(u * 14)))) * (1 - 0.15 * sph(u) * (1 - open));
  const esRo: RF = (u) => 0.03 + 0.01 * sph(u), esDo: RF = (u) => 0.062 + 0.01 * sph(u);
  const esIn = cached(`${esKey}-in`, () => deep(shell(ES, esRi, esDi, () => 0, () => PI, 60, 36), 0.045, 0.45));
  const esOut = cached(`es-out-${lift}`, () => shell(ES, esRo, esDo, () => 0, () => PI, 40, 20));
  const esRim = (side: 1 | -1, k0: number, k1: number) => cached(`${esKey}-rim-${side}-${k0}`, () => ribbon(ES, (u) => side * lerp(esRi(u, side > 0 ? 0 : PI), esRo(u, 0), k0), (u) => side * lerp(esRi(u, side > 0 ? 0 : PI), esRo(u, 0), k1), 48, 0, 1, [k0, k1, 0.006]));
  const esEnd = cached(`es-end-${lift}`, () => grid(24, 1, (j, v) => shellPt(ES, (u, a) => lerp(esRi(u, a), esRo(u, a), v), (u, a) => lerp(esDi(u, a), esDo(u, a), v), 1, j * PI)));
  const esS = (u: number, a: number) => shellPt(ES, (uu, aa) => esRo(uu, aa) * 1.06, (uu, aa) => esDo(uu, aa) * 1.04, u, a);
  const trS = (u: number, a: number) => shellPt(TR, () => 0.064, () => 0.066, u, a);

  // ---- spinal cord in its dura
  const CO = spine([[-0.29, 0.6], [-0.29, 0.0], [-0.292, -0.53]], 24);
  const cordShell = cached("cord", () => shell(CO, () => 0.022, () => 0.03, () => 0, () => PI, 24, 16));
  const duraShell = cached("dura", () => shell(CO, () => 0.033, () => 0.04, () => 0, () => PI, 24, 16));

  const blast = ck > 0.3 ? (ck - 0.3) / 0.7 : 0;
  const breatheZ = 1 + 0.012 * breathe;

  return (
    <group {...g}>
      <group scale={[1, 1, 1 - 0.03 * hk]}>
        {/* ---------- bone and spine at the back */}
        {VERTS.map((o, i) => <Solid key={`v${i}`} id={`vert${i}`} o={o} D={0.08} back={M.bone} pil={{ b: 0.012, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.008, c: THROATC.bone }] }} amp={0.03} />)}
        {DISCS.map((o, i) => <Solid key={`d${i}`} id={`disc${i}`} o={o} D={0.075} back={M.disc} pil={{ b: 0.007, kind: "cut", base: THROATC.nucleus, layers: [{ w: 0.006, c: "#aebfd4" }, { w: 0.007, c: THROATC.disc }] }} amp={0.02} />)}
        <Solid id="dens" o={DENS} D={0.03} back={M.bone} pil={{ b: 0.008, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.005, c: THROATC.bone }] }} />
        <Solid id="atlas" o={ATLAS} D={0.05} back={M.bone} pil={{ b: 0.008, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.005, c: THROATC.bone }] }} />
        <Solid id="atlasb" o={ATLAS_B} D={0.05} back={M.bone} pil={{ b: 0.008, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.005, c: THROATC.bone }] }} />
        {SPINOUS.map((o, i) => <Solid key={`s${i}`} id={`spin${i}`} o={o} D={0.06} back={M.bone} pil={{ b: 0.01, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.006, c: THROATC.bone }] }} amp={0.04} />)}
        {/* the one cut face of the head and neck, open only where air is */}
        <mesh geometry={cached("head-back", () => loft(HEAD, 0.27, 0.03, 5, 12))} material={M.skinBack} castShadow receiveShadow />
        <mesh geometry={cached("head-face", () => cap(HEAD, [AIR]))} material={M.soft} />
        {/* the far side's form: the ear, the long neck muscle running down from behind it, the back-of-neck muscles */}
        <mesh position={[-0.11, 0.44, -0.235]} rotation={[0.25, 0.3, 0.15]} scale={[0.05, 0.082, 0.03]} geometry={cached("ear", () => lumpGeometry(17, 0.12, 32))} material={M.skinBack} castShadow />
        <mesh position={[-0.11, 0.44, -0.262]} rotation={[0.25, 0.3, 0.15]} scale={[0.025, 0.045, 0.01]} material={tissue("cell", "#b9786a", { size: 0.2 })}><sphereGeometry args={[1, 18, 12]} /></mesh>
        <mesh position={[0.04, 0.12, -0.185]} rotation-z={-0.55} scale={[0.05, 0.3, 0.05]} geometry={cached("scm", () => lumpGeometry(23, 0.06, 32))} material={M.skinBack} castShadow />
        <mesh position={[-0.43, -0.05, -0.17]} rotation-z={0.06} scale={[0.09, 0.4, 0.07]} geometry={cached("trap", () => lumpGeometry(29, 0.06, 32))} material={M.skinBack} castShadow />
        <mesh position={[-0.3, 0.42, -0.215]} scale={[0.26, 0.17, 0.06]} geometry={cached("occ-bulge", () => lumpGeometry(31, 0.05, 32))} material={M.skinBack} castShadow />
        {[SKIN_FRONT, SKIN_BACK].map(([a, b], i) => <group key={`sk${i}`}>
          <mesh geometry={cached(`head-fat${i}`, () => band(HEAD, 0.024, a, b))} material={M.fatCut} position-z={0.0002} />
          <mesh geometry={cached(`head-skin${i}`, () => band(HEAD, 0.007, a, b))} material={M.skin} position-z={0.0004} />
        </group>)}
        <group position-z={-0.13}><Solid id="cheek" o={CHEEK} D={0.02} back={M.lining()} face={M.lining()} amp={0.01} /></group>
        <Solid id="occiput" o={OCCIPUT} D={0.2} back={M.bone} pil={{ b: 0.012, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.008, c: THROATC.bone }] }} />
        <Solid id="canal" o={CANAL} D={0.05} back={M.fat} face={M.fatCut} z={0.0001} />
        <Solid id="skull2" o={SKULL2} D={0.13} back={M.bone} pil={{ b: 0.006, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.006, c: THROATC.bone }] }} />
        <Solid id="skull" o={SKULL} D={0.12} back={M.bone} pil={{ b: 0.01, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.008, c: THROATC.bone }] }} />
        <Solid id="longus" o={LONGUS} D={0.06} back={M.muscle("y")} pil={{ b: 0.006, kind: "muscle", base: "#b9454f", along: "y" }} amp={0.02} />
        <mesh geometry={duraShell} material={M.dura} />
        <mesh geometry={cordShell} material={M.cord} />
        <mesh geometry={cached("cord-f", () => ribbon(CO, () => 0.022, () => -0.022, 20))} material={M.cord} position-z={0.0006} />
        <mesh geometry={cached("cord-g", () => ribbon(CO, () => 0.008, () => -0.008, 20))} material={tissue("cut", "#e9b9a8", { size: 0.3, side: THREE.DoubleSide })} position-z={0.0009} />
        <mesh geometry={cached("dura-f1", () => ribbon(CO, () => 0.031, () => 0.033, 20))} material={M.dura} position-z={0.0006} />
        <mesh geometry={cached("dura-f2", () => ribbon(CO, () => -0.031, () => -0.033, 20))} material={M.dura} position-z={0.0006} />

        {/* ---------- nose: lateral wall with its conchae, hard palate */}
        <group position-z={-0.115}><Solid id="nw" o={loop([[0.1, 0.42], [0.64, 0.44], [0.64, 0.6], [0.09, 0.6], [0.07, 0.5]], 48)} D={0.03} back={M.lining()} face={M.lining()} amp={0.01} /></group>
        {([[0.31, 0.468, 0.17, 0.024, 0.032], [0.3, 0.53, 0.13, 0.02, 0.026], [0.23, 0.575, 0.08, 0.014, 0.02]] as const).map(([x, y, sx, sy, sz], i) => (
          <mesh key={`cc${i}`} position={[x, y, -0.105]} scale={[sx, sy, sz]} rotation-z={-0.06} geometry={cached(`conch${i}`, () => lumpGeometry(11 + i, 0.08, 32))} material={M.lining()} castShadow />
        ))}
        <Solid id="palate" o={PALATE} D={0.13} back={M.lining()} pil={{ b: 0.008, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.006, c: "#e99aa0" }, { w: 0.004, c: THROATC.bone }] }} amp={0.02} />
        <mesh position={[-0.06, 0.5, -0.035]} scale={[0.028, 0.03, 0.05]} geometry={cached("adenoid", () => lumpGeometry(4, 0.22, 32))} material={M.lining()} />

        {/* ---------- mouth: tongue, floor, jaw */}
        <group position={[-0.01 * lift, 0.012 * lift, 0]}>
          <Solid id="tongue" o={TONGUE} D={0.15} back={M.tongue} pil={{ b: 0.022, kind: "cut", base: "#b9434f", along: "y", size: 0.4, layers: [{ w: 0.008, c: "#e8959b" }, { w: 0.006, c: "#f0c3b4" }] }} amp={0.04} />
          {/* lingual tonsil: lymph nodules on the tongue base */}
          {Array.from({ length: 9 }, (_, i) => <mesh key={`lt${i}`} position={[0.113 + 0.006 * rnd("ltx", i), 0.06 + 0.15 * (i / 8), -0.02 - 0.09 * rnd("ltz", i)]} scale={0.011 + 0.005 * rnd("lts", i)} geometry={cached(`lt${i % 3}`, () => lumpGeometry(20 + i, 0.2, 18))} material={M.lining()} />)}
        </group>
        <Solid id="toothU" o={TOOTH_U} D={0.02} back={M.tooth} pil={{ b: 0.006, kind: "bone", base: "#efe6d2", layers: [{ w: 0.005, c: "#ffffff" }] }} />
        <Solid id="toothL" o={TOOTH_L} D={0.02} back={M.tooth} pil={{ b: 0.006, kind: "bone", base: "#efe6d2", layers: [{ w: 0.005, c: "#ffffff" }] }} />
        <Solid id="mandible" o={MANDIBLE} D={0.06} back={M.bone} pil={{ b: 0.012, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.009, c: THROATC.bone }] }} />
        <Solid id="genio" o={GENIO} D={0.05} back={M.muscle("x")} pil={{ b: 0.008, kind: "muscle", base: "#b8434c", along: "x" }} />

        {/* ---------- soft palate and uvula */}
        <Blade id={spKey} sp={spSp} T={spT} W={spW} curl={-0.1} out={M.lining()} core={M.cutMuscle} layers={[0.18, 0.75]} />

        {/* ---------- pharynx */}
        <mesh geometry={phIn} material={M.lumen} receiveShadow />
        <mesh geometry={phOut} material={M.muscle("x")} />
        <mesh geometry={phEdge} material={M.cutLining} />
        <mesh geometry={phTop} material={M.cutMuscle} />
        <mesh geometry={phRim(0, 0.2, "a")} material={M.cutLining} position-z={0.0006} />
        <mesh geometry={phRim(0.2, 0.42, "b")} material={M.sub} position-z={0.0006} />
        <mesh geometry={phRim(0.42, 1, "c")} material={M.cutMuscle} position-z={0.0006} />
        {/* palatine tonsil and the Eustachian tube's opening on the lateral wall */}
        <mesh position={shellPt(PH, RinP, DinP, 0.33, 0.42 * PI, -0.004)} scale={[0.03, 0.045, 0.012]} geometry={cached("tonsil", () => lumpGeometry(9, 0.2, 28))} material={tissue("lining", "#de7f88", { size: 0.15, side: THREE.DoubleSide })} />
        {Array.from({ length: 6 }, (_, i) => { const p = shellPt(PH, RinP, DinP, 0.3 + 0.06 * rnd("tc", i), (0.39 + 0.06 * rnd("td", i)) * PI, -0.004); return <mesh key={`cr${i}`} position={[p[0], p[1], p[2] + 0.012]} material={M.dark}><sphereGeometry args={[0.0035, 8, 6]} /></mesh>; })}
        <group position={shellPt(PH, RinP, DinP, 0.075, 0.3 * PI)}>
          <mesh position-z={0.006} material={M.lining()}><torusGeometry args={[0.018, 0.008, 10, 28, PI * 1.5]} /></mesh>
          <mesh position-z={0.004} material={M.dark}><circleGeometry args={[0.012, 20]} /></mesh>
        </group>
        <mesh geometry={vessels("v-ph", phS, 0.1, 0.85, 0.75 * PI, 0.18 * PI, 0.0028, 3)} material={M.artery} />
        <mesh geometry={vessels("v-ph2", phS, 0.15, 0.8, 0.55 * PI, -0.15 * PI, 0.0024, 8)} material={M.vein} />
        {Array.from({ length: 7 }, (_, i) => { const p = phS(0.2 + 0.1 * i, (0.6 + 0.3 * rnd("pf", i)) * PI); return <mesh key={`pf${i}`} position={p} scale={0.012 + 0.008 * rnd("pfs", i)} geometry={cached(`fatl${i % 4}`, () => lumpGeometry(30 + i, 0.25, 16))} material={M.fat} />; })}

        {/* ---------- larynx, hyoid, epiglottis: rise and move forward on a swallow */}
        <group position={[dx, dy, 0]}>
          <Solid id="fatpad" o={FATPAD} D={0.05} back={M.fat} pil={{ b: 0.008, kind: "fat", base: "#f0d08a" }} amp={0.08} z={0.0004} />
          <mesh geometry={hyo.body} material={M.bone} castShadow />
          <Solid id="hyocut" o={HYO_CUT} D={0.02} back={M.bone} pil={{ b: 0.008, kind: "bone", base: THROATC.marrow, layers: [{ w: 0.005, c: THROATC.bone }] }} z={0.002} />
          {([["thycut", THY_CUT], ["crifront", CRI_FRONT], ["criback", CRI_BACK]] as const).map(([id, o]) => (
            <Solid key={id} id={id} o={o} D={0.02} back={M.cart} pil={{ b: 0.007, kind: "bone", base: "#e9e4cf", size: 0.15, layers: [{ w: 0.003, c: "#c9c3ae" }] }} z={0.0022} />
          ))}
          <Solid id="arycut" o={ARY_CUT} D={0.015} back={M.cart} pil={{ b: 0.006, kind: "bone", base: "#e6dcc4", size: 0.15, layers: [{ w: 0.003, c: "#e8a3a4" }] }} z={0.0022} />
          <group scale={[1, 1, breatheZ]}>
            <mesh geometry={laIn} material={M.lumen} />
            <mesh geometry={laOut} material={M.sub} />
            <mesh geometry={laRim(1, 0, 0.4)} material={M.cutLining} position-z={0.0007} />
            <mesh geometry={laRim(1, 0.4, 1)} material={M.sub} position-z={0.0007} />
            <mesh geometry={laRim(-1, 0, 0.4)} material={M.cutLining} position-z={0.0007} />
            <mesh geometry={laRim(-1, 0.4, 1)} material={M.sub} position-z={0.0007} />
            <mesh geometry={aryFold} material={M.lining()} />
            <mesh geometry={vent} material={tissue("lining", "#4a1520", { size: 0.2, side: THREE.DoubleSide })} />
            <mesh geometry={ff} material={tissue("lining", "#e58a92", { size: 0.15, side: THREE.DoubleSide })} />
            <mesh geometry={vf} material={M.fold} />
            <mesh position={aryAt} geometry={ary} material={M.cart} />
            <mesh position={[aryAt[0] + 0.004, aryAt[1] + 0.022, aryAt[2] + 0.004]} scale={0.006} geometry={cached("corn", () => lumpGeometry(3, 0.2, 14))} material={M.lining()} />
            <mesh geometry={thy.body} material={M.cart} castShadow />
            <mesh geometry={thy.cap0} material={M.cart} position-z={0.0015} />
            <mesh geometry={thyHornS} material={M.cart} />
            <mesh geometry={cri.body} material={M.cart} castShadow />
            <mesh geometry={cri.cap0} material={M.cart} position-z={0.0015} />
            <mesh geometry={cached("cri-c1", () => { const t = ellTube(arc(LX, () => 0.063, 0.063, (a) => lerp(-0.165, -0.135, sstep(0.45, 0.85, a / PI)), PI, 0, 32), () => 0.006, (u) => lerp(0.055, 0.013, sstep(0.15, 0.55, u)), 10); return t.cap0; })} material={M.cart} position-z={0.0015} />
          </group>
          {/* thyroid gland: isthmus in front of the windpipe, a lobe on each side */}
          <Solid id="gland" o={GLAND} D={0.03} back={M.gland} pil={{ b: 0.008, kind: "cell", base: "#b9565d", layers: [{ w: 0.003, c: "#d9a3a0" }] }} amp={0.1} />
          <mesh position={[0.075, -0.27, -0.075]} scale={[0.04, 0.06, 0.028]} geometry={cached("lobe", () => lumpGeometry(13, 0.14, 28))} material={M.gland} />
          {/* epiglottis */}
          <Blade id={epKey} sp={epSp} T={epT} W={epW} curl={0.8} out={M.lining(litE)} core={M.elastic(litE)} layers={[0.28, 0.72]} z={0.0019} />
        </group>

        {/* ---------- windpipe */}
        <group scale={[1, 1, breatheZ]}>
          <mesh geometry={trIn} material={M.lumenT} />
          <mesh geometry={trOut} material={M.sub} />
          {rings.map((r, i) => <mesh key={`r${i}`} geometry={r} material={M.cart} castShadow />)}
          {ringCaps.map(([x, y], i) => <mesh key={`rc${i}`} position={[x, y, 0.0005]} rotation-x={PI / 2} scale={[0.0058, 0.005, 0.0098]} material={M.ringBead}><sphereGeometry args={[1, 18, 12, 0, TAU, 0, PI / 2]} /></mesh>)}
          <mesh geometry={trRim(1, 0, 0.3)} material={M.cutLining} position-z={0.0007} />
          <mesh geometry={trRim(1, 0.3, 1)} material={M.sub} position-z={0.0007} />
          <mesh geometry={trRim(-1, 0, 0.3)} material={M.cutLining} position-z={0.0007} />
          <mesh geometry={trRim(-1, 0.3, 1)} material={M.cutMuscle} position-z={0.0007} />
          <mesh geometry={trEnd} material={M.cutLining} />
          <mesh geometry={vessels(`v-tr-${lift}`, trS, 0.15, 0.95, 0.35 * PI, 0.15 * PI, 0.0024, 5)} material={M.artery} />
        </group>

        {/* ---------- food pipe */}
        <mesh geometry={esIn} material={M.lumenE} />
        <mesh geometry={esOut} material={M.muscle("y")} />
        <mesh geometry={esRim(1, 0, 0.22)} material={M.cutLining} position-z={0.0007} />
        <mesh geometry={esRim(1, 0.22, 0.42)} material={M.sub} position-z={0.0007} />
        <mesh geometry={esRim(1, 0.42, 1)} material={M.cutMuscle} position-z={0.0007} />
        <mesh geometry={esRim(-1, 0, 0.22)} material={M.cutLining} position-z={0.0007} />
        <mesh geometry={esRim(-1, 0.22, 0.42)} material={M.sub} position-z={0.0007} />
        <mesh geometry={esRim(-1, 0.42, 1)} material={M.cutMuscle} position-z={0.0007} />
        <mesh geometry={esEnd} material={M.cutMuscle} />
        <mesh geometry={vessels(`v-es-${lift}`, esS, 0.2, 0.95, 0.6 * PI, 0.2 * PI, 0.0026, 11)} material={M.vein} />
        <mesh geometry={vessels(`v-es2-${lift}`, esS, 0.3, 0.9, 0.85 * PI, -0.15 * PI, 0.0022, 14)} material={M.artery} />
        {Array.from({ length: 6 }, (_, i) => { const p = esS(0.3 + 0.12 * i, (0.7 + 0.25 * rnd("ef", i)) * PI); return <mesh key={`ef${i}`} position={p} scale={0.011 + 0.007 * rnd("efs", i)} geometry={cached(`fatl${i % 4}`, () => lumpGeometry(30 + i, 0.25, 16))} material={M.fat} />; })}
      </group>
      {blast > 0 && <CoughBlast k={blast} f={f} />}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// crumb and cough

const crumbM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, flatShading: true });
crumbM.userData.finished = true;
/** an irregular dry bread crumb, about 1 across (scale it): faceted, porous, pale crumb with browner crust patches */
export const Crumb: React.FC<Group & { f?: number; seed?: number }> = ({ f = 0, seed = 1, ...g }) => {
  const geo = cached(`crumb-${seed}`, () => {
    const s = new THREE.IcosahedronGeometry(0.5, 3);
    const p = s.attributes.position as THREE.BufferAttribute, col: number[] = [];
    const a = new THREE.Color(THROATC.crumb), b = new THREE.Color(THROATC.crust), d = new THREE.Color("#8d6a3c"), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const n = Math.sin(x * 7 + seed) + 0.7 * Math.sin(y * 11 - z * 5 + seed * 2) + 0.5 * Math.sin(z * 17 + x * 9);
      const pore = Math.sin(x * 31 + seed) * Math.sin(y * 29) * Math.sin(z * 27 + seed);
      const k = 1 + 0.22 * n - (pore > 0.55 ? 0.12 : 0);
      p.setXYZ(i, x * k * 1.15, y * k * 0.85, z * k);
      t.copy(a).lerp(b, c01(0.5 + 0.5 * Math.sin(x * 5 + y * 3 + seed)) * 0.6);
      if (pore > 0.55) t.lerp(d, 0.6);
      col.push(t.r, t.g, t.b);
    }
    s.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    s.computeVertexNormals();
    return s;
  });
  return <group {...g}><mesh geometry={geo} material={crumbM} rotation={[f * 0.05, f * 0.07, 0]} castShadow /></group>;
};

const pathCurve = new Map<string, THREE.CatmullRomCurve3>();
const curveOf = (pts: V3[]) => { const k = JSON.stringify(pts); let c = pathCurve.get(k); if (!c) { c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); pathCurve.set(k, c); } return c; };
/** a point along a path (from throatPath) at u 0..1 */
export function throatPoint(pts: V3[], u: number): V3 { const p = curveOf(pts).getPointAt(c01(u)); return [p.x, p.y, p.z]; }

/** air blasting up out of the windpipe through the voice box and out of the mouth: streaks and dots, `k` 0..1 */
export const CoughBlast: React.FC<{ k: number; f: number; path?: V3[]; n?: number; color?: string }> = ({ k, f, path, n = 46, color = BODYC.air }) => {
  const P = path ?? [THROAT.tracheaBottom, [0.052, -0.35, -0.01], THROAT.tracheaTop, THROAT.vocalFolds, THROAT.laryngealInlet, [0.05, 0.12, -0.01], THROAT.mouthBack, THROAT.mouth, [0.56, 0.37, -0.01]];
  const c = curveOf(P);
  const kk = c01(k);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = kk * 1.5 - 0.5 * (i / n) - 0.1 * rnd("cb", i);
        if (u <= 0 || u >= 1) return null;
        const p = c.getPointAt(u), t = c.getTangentAt(u);
        const j = (rnd("cbj", i) - 0.5) * 0.05, jz = -0.005 - 0.03 * rnd("cbz", i);
        const pos: V3 = [p.x - t.y * j, p.y + t.x * j, jz];
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), t);
        const o = q((1 - u) * 0.9 + 0.1, 10) * (1 - Math.max(0, kk - 0.85) / 0.15);
        const len = 0.012 + 0.03 * (1 - u) * (0.5 + rnd("cbl", i));
        return <mesh key={i} position={pos} quaternion={quat} scale={[0.0035, len, 0.0035]} material={glow(color, q(o * 0.85, 10))} userData={{ noClip: true }}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
      {kk < 0.5 && [0, 1, 2].map((r) => {
        const t = c01(kk * 2 - r * 0.15);
        return t > 0 && t < 1 ? <mesh key={`ring${r}`} position={[THROAT.vocalFolds[0] + 0.015 * f * 0, THROAT.vocalFolds[1] + 0.03 * t, -0.012]} rotation-x={PI / 2} material={glow(color, q(0.6 * (1 - t), 10))} userData={{ noClip: true }}><torusGeometry args={[0.015 + 0.04 * t, 0.0018, 6, 28]} /></mesh> : null;
      })}
    </group>
  );
};
