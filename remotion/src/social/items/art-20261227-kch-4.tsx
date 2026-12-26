// The Statue of Unity (1 unit = 10 m): the 182 m bronze figure in dhoti, long kurta, jacket and shawl, sculpted as a
// distance field and meshed here (surface nets), its chest opened to show the two oval concrete cores, the steel frame
// that carries the bronze skin and one damper mass on each core; the stepped base, plaza, river and hills round it.
// The damper's shape, the core's section and the frame's spacing are simplified; heights follow the real figure.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { BevelGeometry } from "../../three/Bevel";
import type { V3 } from "../../three/daylight/stage";
import { Bars, Human, canvasTex, mat, std } from "./art-20261222-kch";

const TAU = Math.PI * 2;
const { sin, cos, abs, sqrt, max, min, hypot, exp } = Math;
const cl = (x: number) => max(0, min(1, x));
const smooth = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const su = (a: number, b: number, k: number) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const ss = (a: number, b: number, k: number) => -su(-a, b, k); // a minus b
const sm = (a: number, b: number, k: number) => -su(-a, -b, k); // both, with a rounded edge
const ell = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = sqrt(a * a + b * b + c * c);
  const k1 = sqrt((a * a) / (rx * rx) + (b * b) / (ry * ry) + (c * c) / (rz * rz));
  return k1 < 1e-6 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};
const cap = (x: number, y: number, z: number, a: V3, b: V3, ra: number, rb: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const h = cl(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(x - a[0] - dx * h, y - a[1] - dy * h, z - a[2] - dz * h) - (ra + (rb - ra) * h);
};

// ---- the figure ------------------------------------------------------------------------------------------
type Sec = [y: number, rx: number, rz: number, cz: number];
const TORSO: Sec[] = [[4.3, 2.06, 1.6, 0.18], [6, 1.98, 1.52, 0.13], [8, 1.92, 1.4, 0.05], [10, 1.92, 1.46, 0.08], [11.5, 1.98, 1.46, 0.08], [13, 2.12, 1.4, 0], [14, 2.16, 1.25, -0.08], [14.7, 1.95, 1.02, -0.14], [15.2, 1.4, 0.82, -0.14], [15.7, 0.8, 0.7, -0.08]];
const LEG: Sec[] = [[0.35, 0.72, 0.8, 0], [1.2, 0.86, 0.98, 0], [3, 1.0, 1.1, 0], [5.6, 0.98, 1.05, 0]];
const sec = (S: Sec[], y: number): Sec => {
  if (y <= S[0]![0]) return S[0]!;
  for (let i = 1; i < S.length; i++) if (y <= S[i]![0]) {
    const a = S[i - 1]!, b = S[i]!, t = smooth(0, 1, (y - a[0]) / (b[0] - a[0])) * 0.5 + ((y - a[0]) / (b[0] - a[0])) * 0.5;
    return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
  }
  return S[S.length - 1]!;
};
const loft = (S: Sec[], x: number, y: number, z: number, cx = 0, cz = 0) => {
  const [, rx, rz, c] = sec(S, y), a = abs(x - cx) / rx, b = abs(z - c - cz) / rz;
  const k = (a ** 2.3 + b ** 2.3) ** (1 / 2.3), d = (k - 1) * (k < 1e-5 ? rx : hypot(x - cx, z - c - cz) / k);
  const dy = max(S[0]![0] - y, y - S[S.length - 1]![0]);
  return dy > 0 ? (d > 0 ? hypot(d, dy) : max(d, dy)) : max(d * 0.94, dy);
};
/** the legs: the viewer's right one (his left) steps forward */
const LZ = (s: number) => (s > 0 ? 0.42 : -0.25);
const body = (x: number, y: number, z: number) => {
  const an = Math.atan2(x, z + 0.3);
  // the long kurta, its hem and soft folds
  const f1 = (0.05 * sin(an * 15 + sin(y * 0.8) * 0.9) + 0.03 * sin(an * 27 + 1)) * smooth(10.5, 6, y);
  let d = loft(TORSO, x, y, z) + f1;
  // arms
  for (const s of [-1, 1]) {
    const arm = min(cap(x, y, z, [s * 1.95, 14.0, -0.1], [s * 2.52, 11.1, -0.2], 0.72, 0.62), cap(x, y, z, [s * 2.52, 11.1, -0.2], [s * 2.5, 8.35, 0.3], 0.62, 0.46));
    d = su(d, arm + 0.03 * sin(y * 5 + x * 2) * smooth(11.5, 10.8, y), 0.35);
  }
  // the dhoti: two legs of cloth with deep pleats running down
  let legs = 9;
  for (const s of [-1, 1]) {
    const lx = s * 0.92, lz = LZ(s), al = Math.atan2(x - lx, z - lz);
    const pl = 0.085 * sin(al * 9 + s + y * 0.35) + 0.04 * sin(al * 17 + y * 0.9);
    legs = su(legs, max(loft(LEG, x, y, z, lx, lz), y - 5.2) + pl * smooth(5.8, 4, y), 0.2 + 0.8 * smooth(1, 3.8, y));
  }
  return su(d, legs, 0.06);
};
const hands = (x: number, y: number, z: number) => {
  let d = 9;
  for (const s of [-1, 1]) {
    // the back of the hand turned to the rear, the fingers relaxed side by side
    const X0 = (x - s * 2.48) * s, Z0 = z - 0.36, X = X0 * 0.42 + Z0 * 0.91, Z = Z0 * 0.42 - X0 * 0.91;
    let h = su(ell(X, y, Z, 0, 7.72, 0, 0.36, 0.44, 0.22), cap(X, y, Z, [0, 8.5, 0], [0, 7.95, 0], 0.3, 0.27), 0.15);
    for (let i = 0; i < 4; i++) h = su(h, cap(X, y, Z, [-0.27 + i * 0.18, 7.5, 0], [-0.31 + i * 0.205, 6.93 + abs(i - 1.4) * 0.09, 0.12], 0.1, 0.08), 0.035);
    h = su(h, cap(X, y, Z, [0.3, 7.85, 0.05], [0.5, 7.3, 0.14], 0.12, 0.09), 0.08);
    d = min(d, h);
  }
  return d;
};
const feet = (x: number, y: number, z: number) => {
  let d = 9;
  for (const s of [-1, 1]) {
    const cx = s * 0.95, cz = LZ(s) + 0.75, w = 0.44 + 0.1 * smooth(-0.6, 0.9, z - cz);
    const sole = max(hypot(max(abs(x - cx) - w + 0.3, 0), max(abs(z - cz) - 1.0, 0)) - 0.34, abs(y - 0.09) - 0.09);
    let foot = ell(x, y, z, cx, 0.32, cz - 0.1, 0.44, 0.34, 1.15);
    for (let i = 0; i < 5; i++) foot = su(foot, ell(x, y, z, cx + s * (-0.33 + i * 0.165), 0.24, cz + 1.0 - i * 0.07, i ? 0.085 : 0.13, 0.12, 0.2), 0.08);
    const strap = max(abs(foot) - 0.06, abs(abs(z - cz - 0.35) - 0.0) - 0.16, 0.2 - y);
    d = min(d, sole, foot, strap);
  }
  return max(d, -y);
};
/** the shawl: over both shoulders and arms, its two edges falling down the front */
const shawl = (x: number, y: number, z: number, b: number) => {
  const s = x > 0 ? 1 : -1, ax = abs(x), an = Math.atan2(x, z + 0.3);
  // folds fan out from the shoulders and deepen on the way down
  const fold = (0.17 * abs(sin(an * 11 + sin(y * 0.45) * 0.8 + 0.6)) ** 1.4 - 0.08 + 0.045 * sin(an * 29 + y * 0.5 + 1)) * smooth(15.2, 13.3, y) * (z < 0 ? 0.12 + 0.88 * smooth(0.02, 0.6, windowAt(x, y, -1)) : 1);
  const cloth = b - 0.2 + fold;
  const edge = 0.42 + 0.72 * smooth(15.2, 13, y) + 0.1 * sin(y * 1.1 + s) - 0.08 * smooth(9, 6, y);
  const wrist = smooth(1.75, 2.1, ax);
  const front = max((s > 0 ? 7.3 : 6.3) * (1 - wrist) + 8.75 * wrist - y, edge - ax, -z - 0.2);
  const back = max(5.3 + 3.45 * wrist + 0.12 * sin(x * 3 + 1) - y, z + 0.1);
  let d = sm(sm(cloth, min(front, back), 0.16), y - 15.5, 0.3);
  // the rolled edge round the back of the neck
  const R = hypot(x * 0.96, z + 0.1), roll = hypot(R - 1.0, y - 15.42 + z * 0.12) - 0.2 + 0.03 * sin(an * 7 + y * 6);
  return su(d, max(roll, z - 0.3 - 0.4 * ax), 0.3);
};
const collar = (x: number, y: number, z: number) => sm(abs(hypot(x, z + 0.2) - 0.93 - (15.9 - y) * 0.2) - 0.08, abs(y - 15.74 + z * 0.16) - 0.24, 0.1);
const figure = (x: number, y: number, z: number) => {
  const b = body(x, y, z);
  let d = min(su(b, shawl(x, y, z, b), 0.07), hands(x, y, z));
  if (y < 1.4) d = min(d, feet(x, y, z));
  if (y > 14.9) d = su(d, collar(x, y, z), 0.08);
  // jacket front: the placket and its buttons
  if (z > 0 && abs(x) < 0.4 && y > 5 && y < 9.3) {
    const yy = ((y % 0.85) + 0.85) % 0.85 - 0.42, zf = sec(TORSO, y);
    if (y > 8) d = min(d, hypot(x, yy, (z - zf[3] - zf[2]) * 1.3) - 0.085);
  }
  return d;
};
/** the head: bald crown, heavy brow, strong nose, full cheeks, closed mouth; hair left at the sides and back */
const head = (X: number, Y: number, Z: number) => {
  const x = X / 1.1, y = 15.9 + (Y - 15.9) / 1.1, z = Z / 1.1; // a tenth larger than life-size proportions, as colossal statues are
  const a = abs(x);
  let d = ell(x, y, z, 0, 17.15, -0.12, 0.85, 0.91, 1.02);
  d = su(d, ell(x, y, z, 0, 16.72, 0.16, 0.74, 0.86, 0.8), 0.2);
  d = su(d, ell(a, y, z, 0.36, 16.52, 0.44, 0.34, 0.36, 0.38), 0.22);       // cheeks
  d = su(d, ell(x, y, z, 0, 16.0, 0.52, 0.36, 0.22, 0.32), 0.24);          // chin
  d = su(d, cap(a, y, z, [0.1, 17.06, 0.93], [0.5, 17.08, 0.7], 0.09, 0.08), 0.14); // brow
  d = ss(d, ell(a, y, z, 0.31, 16.87, 1.02, 0.2, 0.12, 0.2), 0.14);        // eye sockets
  d = su(d, ell(a, y, z, 0.31, 16.86, 0.74, 0.155, 0.1, 0.15), 0.03);     // eyes
  d = min(d, max(abs(ell(a, y, z, 0.31, 16.86, 0.74, 0.175, 0.125, 0.17)) - 0.018, 16.895 - y)); // upper lids
  d = su(d, cap(x, y, z, [0, 17.0, 0.93], [0, 16.6, 1.13], 0.075, 0.125), 0.1);  // nose
  d = su(d, ell(a, y, z, 0.12, 16.55, 0.99, 0.09, 0.08, 0.12), 0.06);
  d = ss(d, cap(a, y, z, [0.21, 16.56, 1.0], [0.36, 16.28, 0.86], 0.018, 0.018), 0.09); // folds beside the mouth
  d = su(d, cap(a, y, z, [0.0, 16.345, 0.965], [0.27, 16.3, 0.83], 0.042, 0.024), 0.05); // lips
  d = su(d, cap(a, y, z, [0.0, 16.235, 0.95], [0.23, 16.27, 0.84], 0.046, 0.024), 0.05);
  d = ss(d, cap(a, y, z, [0.0, 16.295, 1.01], [0.3, 16.283, 0.85], 0.018, 0.016), 0.03);
  d = su(d, cap(x, y, z, [0, 15.2, -0.25], [0, 16.5, -0.2], 0.7, 0.64), 0.3); // neck and nape
  // ears
  let e = ell(a - 0.18 * (-0.05 - z), y, z, 0.88, 16.82, -0.06, 0.085, 0.31, 0.2);
  e = ss(e, ell(a, y, z, 0.97, 16.86, 0.04, 0.07, 0.2, 0.11), 0.05);
  d = su(d, e, 0.05);
  return d * 1.1;
};
const hairAt = (x: number, y: number, z: number) => smooth(17.62, 17.3, y + z * 0.3) * smooth(0.05, -0.12, z) * smooth(16.3, 16.6, y) * (1 - smooth(0.88, 1.02, abs(x)));

// ---- the opening in the chest ----------------------------------------------------------------------------
export const WIN = { x: 1.78, y0: 10.85, y1: 14.55 };
const windowAt = (x: number, y: number, z: number) => {
  const c = (WIN.y0 + WIN.y1) / 2, h = (WIN.y1 - WIN.y0) / 2, r = 0.55;
  const qx = abs(x) - WIN.x + r, qy = abs(y - c) - h + r;
  return max(hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r, z - 0.35);
};
const SKIN = 0.13;
const cutFigure = (x: number, y: number, z: number) => {
  const f = figure(x, y, z);
  if (y < 8 || y > 16) return f;
  const hollow = max(loft(TORSO, x, y, z) + SKIN, 8.7 - y, y - 15.0);
  return sm(max(f, -hollow), -windowAt(x, y, z), 0.05);
};

/** surface nets over a box: one vertex a crossed cell, shared normals from the field */
function mesh(F: (x: number, y: number, z: number) => number, lo: V3, hi: V3, h: number, tint: (x: number, y: number, z: number) => [number, number, number], detail: (x: number, y: number, z: number) => number = F): THREE.BufferGeometry {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i]! - lo[i]!) / h) + 1) as V3, [nx, ny, nz] = n;
  const G = new Float32Array(nx * ny * nz).fill(9);
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  // coarse pass first: only blocks near the surface are sampled finely
  const B = 6;
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
    const c = F(lo[0] + (I + B / 2) * h, lo[1] + (J + B / 2) * h, lo[2] + (K + B / 2) * h);
    const far = abs(c) > B * h * 1.6;
    for (let k = K; k < min(nz, K + B); k++) for (let j = J; j < min(ny, J + B); j++) for (let i = I; i < min(nx, I + B); i++)
      G[id(i, j, k)] = far ? c : F(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  }
  const V = new Int32Array(nx * ny * nz).fill(-1), P: number[] = [], C: number[] = [], N: number[] = [], T: number[] = [];
  const E: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => G[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]!);
    let m = 0; for (let q = 0; q < 8; q++) if (v[q]! < 0) m |= 1 << q;
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) if (v[a]! < 0 !== v[b]! < 0) {
      const t = v[a]! / (v[a]! - v[b]!);
      x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++;
    }
    const X = lo[0] + (i + x / c) * h, Y = lo[1] + (j + y / c) * h, Z = lo[2] + (k + z / c) * h, e = h * 0.6;
    V[id(i, j, k)] = P.length / 3; P.push(X, Y, Z); C.push(...tint(X, Y, Z));
    const gx = detail(X + e, Y, Z) - detail(X - e, Y, Z), gy = detail(X, Y + e, Z) - detail(X, Y - e, Z), gz = detail(X, Y, Z + e) - detail(X, Y, Z - e), l = hypot(gx, gy, gz) || 1;
    N.push(gx / l, gy / l, gz / l);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) T.push(a, c, b, a, d, c); else T.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = G[id(i, j, k)]! < 0;
    if (s !== G[id(i + 1, j, k)]! < 0) quad(V[id(i, j - 1, k - 1)]!, V[id(i, j, k - 1)]!, V[id(i, j, k)]!, V[id(i, j - 1, k)]!, !s);
    if (s !== G[id(i, j + 1, k)]! < 0) quad(V[id(i - 1, j, k - 1)]!, V[id(i - 1, j, k)]!, V[id(i, j, k)]!, V[id(i, j, k - 1)]!, !s);
    if (s !== G[id(i, j, k + 1)]! < 0) quad(V[id(i - 1, j - 1, k)]!, V[id(i, j - 1, k)]!, V[id(i, j, k)]!, V[id(i - 1, j, k)]!, !s);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(T);
  return g;
}

const rgb = (hex: string): [number, number, number] => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const mixc = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const BRONZE = rgb("#6f573c"), SHAWL = rgb("#5c4730"), FLESH = rgb("#775e41"), HAIR = rgb("#4a3a29"), INNER = rgb("#5a4334"), EDGE = rgb("#ff9a3d");

/** weathered bronze plates: thin joints between the panels, drawn from the position */
const bronze = () => mat("sou-bronze", () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.62, envMapIntensity: 1.25, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOb;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOb = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vOb;
float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }`).replace("#include <color_fragment>", `#include <color_fragment>
{ float row = floor(vOb.y / 0.42); float u = (abs(vNormal.z) > 0.6 ? vOb.x : vOb.z) / 0.42;
  vec2 q = vec2(fract(u), fract(vOb.y / 0.42)); vec2 e = min(q, 1.0 - q);
  float seam = 1.0 - smoothstep(0.012, 0.045, min(e.x, e.y));
  float t = h1(vec2(floor(u), row));
  diffuseColor.rgb *= (0.95 + 0.1 * t) * (1.0 - 0.12 * seam * step(vOb.y, 15.6)); }`);
  };
  return m;
});

const Figure: React.FC = () => {
  const parts = useMemo(() => {
    const tint = (x: number, y: number, z: number): [number, number, number] => {
      const f = figure(x, y, z);
      const deep = smooth(-0.015, -0.05, f), cut = mixc(EDGE, INNER, smooth(0.045, 0.09, abs(windowAt(x, y, z))));
      if (deep < 1) { const s = shawl(x, y, z, body(x, y, z)); return mixc(abs(s) < 0.09 ? SHAWL : y < 1 || abs(hands(x, y, z)) < 0.04 ? FLESH : BRONZE, cut, deep); }
      return cut;
    };
    return [
      mesh(cutFigure, [-3.6, -0.1, -2.4], [3.6, 6.6, 2.9], 0.06, tint),
      mesh(cutFigure, [-3.6, 6.45, -2.4], [3.6, 16.3, 2.4], 0.032, tint),
      mesh((x, y, z) => head(x, y, z) - hairAt(x, y, z) * (0.05 + 0.0045 * sin(Math.atan2(x, z) * 58 + y * 2.5 + sin(y * 3) * 0.6)), [-1.25, 15.45, -1.4], [1.25, 18.5, 1.55], 0.026,
        (x, y, z) => mixc(FLESH, HAIR, max(hairAt(x, y, z), 0.6 * smooth(0.055, 0.02, hypot(max(0, abs(abs(x) - 0.36) - 0.18), y - 17.2)) * smooth(0.5, 0.65, z)))),
    ];
  }, []);
  return <>{parts.map((g, i) => <mesh key={i} geometry={g} material={bronze()} castShadow receiveShadow />)}</>;
};

// ---- inside ----------------------------------------------------------------------------------------------
export const CORE = { x: 0.86, rx: 0.56, rz: 0.78, top: 12.45 };
export const DAMP = { y: 13.06, w: 0.88, h: 0.5, d: 0.88, z: 0.24 };
const concrete = () => mat("sou-conc", () => new THREE.MeshStandardMaterial({ color: "#d6d2c8", roughness: 0.9, map: canvasTex("sou-conc", 512, 1024, (g) => {
  g.fillStyle = "#e4e0d6"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.08; g.fillStyle = i % 2 ? "#a49d90" : "#ffffff"; g.fillRect(random(`k${i}`) * 512, random(`l${i}`) * 1024, 6 + random(`m${i}`) * 40, 3 + random(`n${i}`) * 26); }
  g.globalAlpha = 0.6; g.strokeStyle = "#8f887c"; g.lineWidth = 5;
  for (let y = 0; y <= 1024; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
}, [2, 1]) }));
const Core: React.FC<{ s: number }> = ({ s }) => {
  const y0 = 8.8, h = CORE.top - y0;
  return (
    <group position={[s * CORE.x, 0, 0]}>
      <mesh position={[0, y0 + h / 2, 0]} scale={[CORE.rx, h, CORE.rz]} material={concrete()} castShadow receiveShadow><cylinderGeometry args={[1, 1, 1, 48]} /></mesh>
      {/* the top slab, and the lift door in the core's face */}
      <mesh position={[0, CORE.top + 0.05, 0.15]} material={std("#8d929a", 0.6, 0.4)} castShadow receiveShadow><BevelGeometry args={[1.22, 0.14, 1.62]} /></mesh>
      {/* springs and slanted dashpots that hold the mass */}
      {[-0.3, 0.3].map((x) => [-0.06, 0.54].map((z) => (
        <group key={`${x}${z}`} position={[x, CORE.top + 0.12, z]}>
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.03 + i * 0.062, 0]} rotation-x={Math.PI / 2} material={std("#2d3a46", 0.4, 0.6)} castShadow><torusGeometry args={[0.1, 0.026, 8, 20]} /></mesh>)}
        </group>
      )))}
      {/* the 250-tonne mass: thick steel plates bolted together in a yellow frame */}
      <group position={[0, DAMP.y, DAMP.z]}>
        <mesh material={std("#ee7d00", 0.5, 0.05)} castShadow receiveShadow><BevelGeometry args={[DAMP.w, DAMP.h - 0.06, DAMP.d]} radius={0.05} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} position={[0, k * (DAMP.h / 2), 0]} material={std("#33404c", 0.45, 0.5)} castShadow><BevelGeometry args={[DAMP.w + 0.08, 0.07, DAMP.d + 0.08]} radius={0.02} /></mesh>)}
        {[-0.27, 0.27].map((x) => <mesh key={x} position={[x, 0, DAMP.d / 2 + 0.02]} material={std("#33404c", 0.45, 0.5)} castShadow><BevelGeometry args={[0.085, DAMP.h + 0.06, 0.07]} /></mesh>)}
        {[-0.27, 0.27].map((x) => [-0.15, 0, 0.15].map((y) => <mesh key={`${x}${y}`} position={[x, y, DAMP.d / 2 + 0.06]} rotation-x={Math.PI / 2} material={std("#d9dee2", 0.3, 0.7)}><cylinderGeometry args={[0.026, 0.026, 0.03, 6]} /></mesh>))}
      </group>
    </group>
  );
};
const Frame: React.FC = () => {
  const [ring, thin] = useMemo(() => {
    const ring: { a: V3; b: V3; w: number }[] = [], thin: typeof ring = [], n = 22;
    const node = (i: number, y: number): V3 => { const t = (i / n) * TAU, s = sec(TORSO, y), k = 0.86, c = cos(t), q = sin(t), r = (abs(c) ** 2.3 + abs(q) ** 2.3) ** (-1 / 2.3); return [s[1] * k * c * r, y, s[3] + s[2] * k * q * r]; };
    const open = (p: V3) => p[2] < -0.1 && abs(p[0]) < 1.72;
    const lev = [9.1, 9.85, 10.6, 11.35, 12.1, 12.85, 13.6, 14.35];
    lev.forEach((y, j) => {
      for (let i = 0; i < n; i++) {
        const a = node(i, y), b = node(i + 1, y);
        if (!open(a) && !open(b)) ring.push({ a, b, w: 0.075 });
        if (j + 1 < lev.length && !open(a)) {
          const up = node(i, lev[j + 1]!), d = node(i + 1, lev[j + 1]!);
          ring.push({ a, b: up, w: 0.07 });
          if (!open(d)) thin.push({ a, b: d, w: 0.045 });
        }
        if (!open(a) && i % 2 === 0 && y < 12.3) thin.push({ a, b: [(a[0] > 0 ? 1 : -1) * CORE.x + (a[0] - (a[0] > 0 ? 1 : -1) * CORE.x) * 0.3, y + 0.25, a[2] * 0.3], w: 0.05 });
      }
      // beams tying the two cores
      if (y < 12) for (const z of [-0.4, 0.4]) ring.push({ a: [-CORE.x, y, z], b: [CORE.x, y, z], w: 0.1 });
    });
    return [ring, thin];
  }, []);
  const m = std("#b9c6cf", 0.5, 0.35);
  return <><Bars list={ring} material={m} /><Bars list={thin} material={m} /></>;
};

// ---- the base and the place ------------------------------------------------------------------------------
const star = (r: number, k: number, n = 8, turn = 0) => {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + turn, q = i % 2 ? r * k : r; const x = cos(a) * q, y = sin(a) * q; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
  s.closePath();
  return s;
};
const Tier: React.FC<{ r: number; k: number; y: number; h: number; m: THREE.Material; turn?: number }> = ({ r, k, y, h, m, turn = 0 }) => (
  <mesh position={[0, y, 0]} rotation-x={-Math.PI / 2} material={m} castShadow receiveShadow><extrudeGeometry args={[star(r, k, 8, turn), { depth: h, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 }]} /></mesh>
);
export const PLAZA = -2.5;
const paving = () => mat("sou-pave", () => new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex("sou-pave", 512, 512, (g) => {
  g.fillStyle = "#a98f72"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 64; i++) { g.globalAlpha = 0.35; g.fillStyle = ["#b89c7d", "#97795f", "#c2ab8c"][i % 3]!; g.fillRect((i % 8) * 64, Math.floor(i / 8) * 64, 64, 64); }
  g.globalAlpha = 0.8; g.strokeStyle = "#7d6751"; g.lineWidth = 3; for (let i = 0; i < 8; i++) g.strokeRect(i * 64, -4, 64, 520), g.strokeRect(-4, i * 64, 520, 64);
}, [0.4, 0.4]) }));
const Bus: React.FC<{ at: V3; yaw: number; col: string }> = ({ at, yaw, col }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[0, 0.19, 0]} material={std(col, 0.4)} castShadow><BevelGeometry args={[1.2, 0.27, 0.26]} radius={0.04} /></mesh>
    <mesh position={[0, 0.225, 0]} material={std("#1c2a36", 0.2, 0.3)}><BevelGeometry args={[1.14, 0.1, 0.268]} radius={0.01} /></mesh>
    <mesh position={[0, 0.34, 0]} material={std("#f4f4f0", 0.5)}><BevelGeometry args={[1.1, 0.04, 0.22]} /></mesh>
    {[-0.38, 0.38].map((x) => <mesh key={x} position={[x, 0.06, 0]} rotation-x={Math.PI / 2} material={std("#17181a", 0.9)}><cylinderGeometry args={[0.055, 0.055, 0.28, 14]} /></mesh>)}
  </group>
);
const WATER = -7.4;
const noise = (x: number, z: number) => sin(x * 0.31 + 1.3) * cos(z * 0.27) * 0.5 + sin(x * 0.11 - z * 0.13 + 2) * 0.8 + sin(x * 0.73 + z * 0.61) * 0.18;
const riverAt = (z: number) => -4 + 0.0016 * (z + 5) * (z + 5) * (z < -5 ? 1 : -0.4);
const land = (x: number, z: number) => {
  const u = abs(x - riverAt(z)) - 24;
  const bank = u * 0.22 + noise(x, z) * 0.7;
  const hill = smooth(6, 60, u) * (9 + 7 * noise(x * 0.35, z * 0.35)) * smooth(400, 60, abs(x)) + smooth(-90, -190, z) * (15 + 7 * sin(x * 0.045 + 0.6) + 4 * sin(x * 0.11 + 2) + 1.2 * noise(x, z));
  const island = 2.2 - (hypot(x * 0.92, z * 0.8) - 10.5) * 0.55 + noise(x * 1.6, z * 1.6) * 0.4;
  return max(-9.5, WATER + max(min(bank, 2.4 + noise(x, z)) + max(0, hill), min(island, 1.5)));
};
const Land: React.FC = () => {
  const g = useMemo(() => {
    const p = new THREE.PlaneGeometry(520, 330, 520, 330); p.rotateX(-Math.PI / 2); p.translate(0, 0, -115);
    const a = p.attributes.position!, c: number[] = [];
    const cols = ["#546f38", "#456332", "#6c7d42", "#a59361"].map(rgb);
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), z = a.getZ(i), y = land(x, z); a.setY(i, y);
      const t = cl(0.5 + noise(x * 2.1, z * 1.7) * 0.4);
      c.push(...(y < WATER + 0.5 ? rgb("#b8a880") : mixc(cols[0]!, t > 0.6 ? cols[2]! : cols[1]!, t)));
    }
    p.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); p.computeVertexNormals();
    return p;
  }, []);
  const trees = useMemo(() => {
    const list: [number, number, number, number, number][] = [];
    for (let i = 0; i < 30000; i++) {
      const near = i < 1500, x = (random(`tx${i}`) - 0.5) * (near ? 34 : 230), z = near ? (random(`tz${i}`) - 0.5) * 34 : 8 - random(`tz${i}`) * 200, y = land(x, z);
      if (y < WATER + 0.7 || hypot(x, z) < 12.4 || (!near && noise(x * 0.8, z * 0.8) < -0.45)) continue;
      list.push([x, y, z, 0.24 + random(`ts${i}`) * 0.34, random(`tc${i}`)]);
    }
    const geo = new THREE.IcosahedronGeometry(1, 1), m = new THREE.InstancedMesh(geo, mat("sou-tree", () => new THREE.MeshStandardMaterial({ roughness: 0.95 })), list.length);
    const M = new THREE.Matrix4(), col = new THREE.Color();
    list.forEach(([x, y, z, s, c], i) => { M.makeScale(s, s * 0.95, s); M.setPosition(x, y + s * 0.6, z); m.setMatrixAt(i, M); m.setColorAt(i, col.set(["#36532a", "#45652f", "#2e4826", "#587437"][Math.floor(c * 4)]!)); });
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    return m;
  }, []);
  return (
    <>
      <mesh geometry={g} receiveShadow material={mat("sou-land", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))} />
      <primitive object={trees} />
      <mesh position={[0, WATER, -100]} rotation-x={-Math.PI / 2} receiveShadow material={mat("sou-water", () => {
        const t = canvasTex("sou-water", 512, 512, (q) => {
          q.fillStyle = "#8080ff"; q.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 1400; i++) { q.globalAlpha = 0.13; q.fillStyle = i % 2 ? "#8c98ff" : "#7468ff"; q.beginPath(); q.ellipse(random(`wa${i}`) * 512, random(`wb${i}`) * 512, 10 + random(`wc${i}`) * 30, 2 + random(`wd${i}`) * 4, 0, 0, TAU); q.fill(); }
        }, [90, 90], false);
        return new THREE.MeshStandardMaterial({ color: "#3f7d8c", roughness: 0.2, metalness: 0.1, normalMap: t, normalScale: new THREE.Vector2(0.5, 0.5) });
      })}><planeGeometry args={[620, 420]} /></mesh>
    </>
  );
};
const SHIRTS = ["#d8432f", "#2f6fb5", "#f0b429", "#e9e6dc", "#3d8b5a", "#b04a8a", "#ef7d2e", "#35506b"];
const Crowd: React.FC = () => {
  const list = useMemo(() => {
    const out: { p: V3; yaw: number; c: number }[] = [];
    for (let i = 0; out.length < 90 && i < 1500; i++) {
      const a = -0.35 + random(`pa${i}`) * 3.85, r = 5.4 + random(`pr${i}`) * 4.4, x = cos(a) * r, z = sin(a) * r;
      if (hypot(x - 6.7, z - 1.4) < 0.9 || hypot(x + 6.6, z + 2.4) < 0.9 || out.some((o) => hypot(o.p[0] - x, o.p[2] - z) < 0.2)) continue;
      out.push({ p: [x, PLAZA + 0.1, z], yaw: random(`pw${i}`) * TAU, c: i });
    }
    return out;
  }, []);
  return <>{list.map((o, i) => <Human key={i} at={o.p} yaw={o.yaw} s={0.14} shirt={SHIRTS[o.c % 8]} pants={o.c % 3 ? "#2e3440" : "#6b5a45"} saree={o.c % 4 === 0} stride={o.c % 2 ? 0.7 : 0} />)}</>;
};

export const StatueOfUnity: React.FC = () => (
  <>
    <Figure />
    <group rotation-y={Math.PI}><Core s={-1} /><Core s={1} /></group>
    <Frame />
    {/* work lights inside the chest */}
    <pointLight position={[0, 13.9, -2.4]} intensity={3} distance={7} decay={1.6} color="#fff0d8" />
    <pointLight position={[0, 10.2, -2.3]} intensity={3} distance={5} decay={1.6} color="#fff0d8" />
    <Tier r={3.9} k={0.88} y={-0.55} h={0.45} m={std("#8d7a62", 0.75)} />
    <Tier r={4.5} k={0.86} y={-1.5} h={0.85} m={std("#7f6d57", 0.75)} turn={0.2} />
    <Tier r={5.0} k={0.86} y={-2.5} h={0.9} m={std("#927f68", 0.8)} />
    <Tier r={12.4} k={0.86} y={-3.4} h={0.85} m={paving()} turn={0.2} />
    <Tier r={13.6} k={0.86} y={-6.6} h={3.1} m={std("#a59a84", 0.9)} />
    <Bus at={[6.7, PLAZA + 0.05, 1.4]} yaw={0.35} col="#e4572e" />
    <Bus at={[-6.6, PLAZA + 0.05, -2.4]} yaw={-0.35} col="#f4f1e6" />
    <Crowd />
    <group rotation-y={Math.PI}><Land /></group>
  </>
);
