// Kaise Chalta Hai, social day 2026-12-29, item 1: a living root bridge in the Khasi hills, in metres. The bridge runs
// along x from the rubber fig on the left bank (x about -9.6) to the right bank; the stream runs along z toward the
// viewer. Every root is its own strand: most rise out of the trunk, sweep down, cross the stream and dive into the far bank.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x: number, y: number, z: number) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
/** a seeded number 0..1 */
const R = (s: number, i: number) => hash(s * 7 + 13, i * 3 + 1, 77);
const RR = (s: number, i: number, a: number, b: number) => lerp(a, b, R(s, i));
/** smooth noise, about -1..1 */
const noise = (x: number, y = 0, z = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = (t: number) => t * t * (3 - 2 * t), u = f(x - xi), v = f(y - yi), w = f(z - zi);
  const c = (a: number, b: number, d: number) => hash(xi + a, yi + b, zi + d);
  return (lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w)) * 2 - 1;
};
const fbm = (x: number, y = 0, z = 0) => noise(x, y, z) * 0.6 + noise(x * 2.1, y * 2.1, z * 2.1 + 9) * 0.3 + noise(x * 4.3, y * 4.3 + 5, z * 4.3) * 0.15;

type RGB = [number, number, number];
const rgb = (h: string): RGB => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mixc = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mul = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];

/** triangles gathered into one mesh */
class Bag {
  P: number[] = []; N: number[] = []; C: number[] = []; U: number[] = []; I: number[] = [];
  get n() { return this.P.length / 3; }
  geo(normals = false) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.C, 3));
    if (this.U.length) g.setAttribute("uv", new THREE.Float32BufferAttribute(this.U, 2));
    if (!normals) g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3));
    g.setIndex(this.I);
    if (normals) g.computeVertexNormals();
    return g;
  }
}

const BARK = [rgb("#6e4a2f"), rgb("#8a6242"), rgb("#5a3b27"), rgb("#7b5a41"), rgb("#94704f"), rgb("#64452f")], MOSS = rgb("#5d7426"), WET = rgb("#2f2018");
type StrandO = { seed: number; r: number; r1?: number; seg?: number; sides?: number; wob?: number; wf?: number; moss?: number; col?: RGB; plain?: boolean };
/** one root: a knotted, uneven tube through `pts`, never a perfect pipe */
function strand(b: Bag, pts: V3[], o: StrandO) {
  const { seed, r, r1 = r * 0.6, sides = 8, wob = 0, wf = 1.1, moss = 0.4, plain = false } = o;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const L = curve.getLength(), seg = o.seg ?? Math.max(6, Math.min(130, Math.round(L * 8)));
  const base = o.col ?? mul(BARK[Math.floor(R(seed, 91) * BARK.length)]!, RR(seed, 92, 0.8, 1.25));
  const Q: THREE.Vector3[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = curve.getPoint(t), d = t * L * wf, k = wob * Math.min(1, t * 8, (1 - t) * 8);
    p.x += noise(d, seed * 1.7, 1) * k * 0.5; p.y += noise(d, seed * 1.7, 20) * k * 0.7; p.z += noise(d, seed * 1.7, 40) * k;
    Q.push(p);
  }
  const T = new THREE.Vector3(), A = new THREE.Vector3(0.3, 0.2, 1), B = new THREE.Vector3(), n0 = b.n;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, d = t * L, p = Q[i]!;
    T.copy(Q[Math.min(seg, i + 1)]!).sub(Q[Math.max(0, i - 1)]!).normalize();
    A.addScaledVector(T, -A.dot(T)); if (A.lengthSq() < 1e-6) A.set(T.y, -T.x, 0.1); A.normalize(); B.crossVectors(T, A);
    const rad = lerp(r, r1, t) * (plain ? 1 : 1 + 0.26 * noise(d * 2.3, seed, 3) + 0.14 * noise(d * 7, seed, 8));
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * TAU, ca = Math.cos(a), sa = Math.sin(a), aa = j === sides ? 0 : a;
      const lump = plain ? 1 : 1 + 0.2 * noise(Math.cos(aa) * 1.4 + seed, Math.sin(aa) * 1.4, d * 1.6);
      const nx = A.x * ca + B.x * sa, ny = A.y * ca + B.y * sa, nz = A.z * ca + B.z * sa;
      b.P.push(p.x + nx * rad * lump, p.y + ny * rad * lump, p.z + nz * rad * lump); b.N.push(nx, ny, nz);
      b.U.push((j / sides) * Math.max(1, Math.round(r * 12)), d * 0.9);
      let c = base;
      if (!plain) {
        c = mul(c, 1 + 0.28 * noise(d * 3 + aa, seed, 2));
        c = mixc(c, WET, clamp(0.35 - ny * 0.5) * 0.6);
        c = mixc(c, MOSS, moss * clamp(ny * 0.9 + 0.1) * smooth(0.0, 0.5, noise(p.x * 0.9, p.y * 0.9, p.z * 0.9 + 50) + 0.1));
      }
      b.C.push(...c);
    }
  }
  const w = sides + 1;
  for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) { const k = n0 + i * w + j; b.I.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
}

// ---- the ground and the stream ------------------------------------------------------------------------------
const cx = (z: number) => 0.2 + 0.9 * Math.sin(z * 0.16) - 0.0012 * z * z * (z < 0 ? 1 : 0);
const STEPS: [number, number][] = [[-22, 0.7], [-15, 0.8], [-9.5, 0.6], [-4.2, 0.55], [1.6, 0.5], [5.2, 0.45], [9, 0.4]];
const waterY = (x: number, z: number) => { let y = -3.05; for (const [s, h] of STEPS) y -= h * smooth(-0.45, 0.55, z - s - 0.7 * noise(x * 0.5, s)); return y - 0.012 * z; };
export const ground = (x: number, z: number) => {
  const side = x - cx(z), d = Math.abs(side), w = 4.3 + 0.7 * noise(z * 0.4, side > 0 ? 3 : 8);
  const bed = waterY(x, z) - 0.5, near = side > 0 ? smooth(1, 9, z) : 0;
  const top = -0.55 + 0.25 * fbm(x * 0.4, z * 0.4) - near * 1.6;
  const y = lerp(bed, top, smooth(w, w + 2.6, d));
  const hill = Math.max(0, d - w - 5) * (side > 0 ? 0.42 : 0.5) * lerp(1, 0.15, near);
  const wall = smooth(w - 0.4, w + 0.6, d) * smooth(w + 3.4, w + 2, d);
  return y + hill + 0.35 * fbm(x * 0.7, z * 0.7, 3) * smooth(w, w + 2, d) + wall * (0.75 * Math.abs(noise(x * 1.1, z * 1.1, 6)) + 0.3 * noise(x * 2.7, z * 2.7, 6) + 0.12 * noise(x * 7, z * 7, 6) - 0.2);
};
type Rock = [number, number, number, number];
const ROCKS: Rock[] = (() => {
  const out: Rock[] = [[-2.6, 3.4, 1.15, 1], [2.4, 0.2, 0.95, 2], [0.4, 6.4, 0.9, 3], [-3.9, -1.6, 1.2, 4], [3.6, 4.4, 1.25, 5], [0.2, -4.6, 1.0, 6], [-1.2, -9.8, 1.3, 7], [4.4, -3.4, 1.35, 8], [-4.3, 6.6, 1.3, 9], [2.4, 8.4, 0.8, 10], [2, -14, 1.4, 11], [-3.4, -14.6, 1.5, 12]];
  for (let i = 0; i < 130; i++) { const z = RR(21, i, -26, 12), s = R(22, i) > 0.5 ? 1 : -1; out.push([cx(z) + s * lerp(1.2, 6, R(23, i) ** 0.6), z, lerp(0.16, 0.72, R(24, i) ** 2), 20 + i]); }
  return out;
})();
const ROCKC = [rgb("#565750"), rgb("#686659"), rgb("#494c47"), rgb("#706a5a")];
/** a water-worn boulder, mossy on top, dark and wet at its foot */
function boulder(b: Bag, x: number, y: number, z: number, r: number, seed: number, flat = 0.72, moss = 1, wetTo = -99) {
  const g = new THREE.IcosahedronGeometry(1, r > 0.7 ? 14 : r > 0.3 ? 8 : 5), p = g.getAttribute("position"), base = mul(ROCKC[seed % 4]!, RR(seed, 4, 0.8, 1.15));
  const sx = RR(seed, 1, 0.85, 1.3), sz = RR(seed, 2, 0.8, 1.2);
  for (let i = 0; i < p.count; i += 3) {
    const tri = [0, 1, 2].map((q) => {
      const vx = p.getX(i + q), vy = p.getY(i + q), vz = p.getZ(i + q);
      const f = (ax: number, ay: number, az: number) => { const l = Math.hypot(ax, ay, az), X = ax / l, Y = ay / l, Z = az / l, k = 1 + 0.3 * noise(X * 1.3 + seed, Y * 1.3, Z * 1.3) + 0.1 * noise(X * 4 + seed, Y * 4, Z * 4) + 0.03 * noise(X * 12, Y * 12 + seed, Z * 12); return new THREE.Vector3(X * k * sx, Y * k * flat, Z * k * sz); };
      const o = f(vx, vy, vz), e = 0.03, up = Math.abs(vy) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(vx, vy, vz);
      const t1 = up.cross(v).normalize(), t2 = v.clone().cross(t1);
      const n = f(vx + t1.x * e, vy + t1.y * e, vz + t1.z * e).sub(o).cross(f(vx + t2.x * e, vy + t2.y * e, vz + t2.z * e).sub(o)).normalize();
      if (n.dot(v) < 0) n.negate();
      return [o, n] as const;
    });
    for (const [o, n] of tri) {
      const Y = y + o.y * r;
      let c = mul(base, 1 + 0.35 * fbm((x + o.x * r) * 3, Y * 3, (z + o.z * r) * 3));
      c = mixc(c, mul(MOSS, 0.8), moss * 0.85 * smooth(0.45, 0.85, n.y) * smooth(-0.15, 0.3, noise((x + o.x * r) * 1.6, 2, (z + o.z * r) * 1.6 + seed)));
      c = mixc(c, mul(base, 0.35), 1 - smooth(wetTo + 0.12, wetTo + 0.35, Y));
      b.P.push(x + o.x * r, Y, z + o.z * r); b.N.push(n.x, n.y, n.z); b.C.push(...c); b.I.push(b.n - 1);
    }
  }
}

function groundGeo() {
  const b = new Bag(), nx = 460, nz = 420, soil = rgb("#4a3a26"), leaf = rgb("#3f5320"), rock = rgb("#5f5e55");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx - 0.5, x = u * (34 + 80 * u * u * 2), z = lerp(-60, 15, (j / nz) ** 0.6), y = ground(x, z);
    b.P.push(x, y, z);
    const steep = Math.abs(ground(x + 0.2, z) - ground(x - 0.2, z)) / 0.4, n = fbm(x * 1.1, z * 1.1);
    let c = mixc(soil, leaf, smooth(-0.3, 0.3, n)); c = mixc(c, rock, smooth(0.6, 1.4, steep)); c = mixc(c, mul(MOSS, 0.75), 0.8 * smooth(-0.15, 0.35, fbm(x * 1.7, z * 1.7, 12))); c = mul(c, 0.8 + 0.55 * fbm(x * 5, z * 5, y * 4));
    b.C.push(...mixc(c, mul(rock, 0.5), 1 - smooth(0.1, 0.7, y - waterY(x, z))));
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, w = nx + 1; b.I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  return b.geo(true);
}
function waterGeo() {
  const b = new Bag(), nx = 330, nz = 900, deep = rgb("#1b3f31"), shal = rgb("#4a6b4a"), foam = rgb("#f4faf8");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const z = lerp(-34, 14, j / nz), x = cx(z) + lerp(-6.4, 6.4, i / nx), y0 = waterY(x, z);
    const drop = clamp((waterY(x, z - 0.15) - waterY(x, z + 0.15)) * 2.2), after = clamp((waterY(x, z - 1.5) - y0) * 1.3);
    let ring = 0;
    for (const [rx, rz, r] of ROCKS) { const dx = x - rx, dz = z - rz; if (Math.abs(dx) < r + 1 && dz > -r - 0.5 && dz < r + 2.4) { const d = Math.hypot(dx, dz > 0 ? dz * 0.45 : dz * 1.1) - r * 0.95; ring = Math.max(ring, 1 - smooth(0, 0.42, d)); } }
    const st = noise(x * 5 + noise(z) * 2, z * 0.9) * 0.6 + noise(x * 11, z * 2.4, 4) * 0.4, cell = noise(x * 6, z * 5, 9);
    const fine = noise(x * 14, z * 9, 2), web = 1 - smooth(0.02, 0.2, Math.abs(noise(x * 2.6 + 0.6 * noise(x * 3, z * 3), z * 1.5, 7)));
    const f = clamp(drop * 1.6 * (0.7 + 0.5 * st + 0.2 * fine) + after * 1.1 * smooth(-0.3, 0.4, st * 0.5 + cell * 0.4 + fine * 0.35) + ring * smooth(-0.5, 0.35, cell * 0.7 + fine * 0.5 + 0.2) + 0.55 * web * smooth(-0.3, 0.4, fine + cell * 0.4));
    const edge = smooth(0, 0.5, y0 - ground(x, z));
    b.P.push(x, y0 + 0.09 * noise(x * 1.6, z * 1.2) + 0.05 * noise(x * 3.6, z * 2.6) + 0.02 * noise(x * 9, z * 6) + f * 0.07 * (0.5 + 0.8 * noise(x * 9, z * 7)), z);
    b.C.push(...mixc(mixc(shal, deep, edge * (0.7 + 0.3 * noise(x, z * 0.5))), foam, f * 0.95));
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, w = nx + 1; b.I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  return b.geo(true);
}

// ---- the bridge ---------------------------------------------------------------------------------------------
const X0 = -7.4, X1 = 7.2;
/** the walkway's middle at `t` (0 the tree's bank, 1 the far bank): it sags and bends a little */
export const deckAt = (t: number, s = 0, h = 0): V3 => {
  const wide = 1 + 0.55 * smooth(0.2, 0, t) + 0.5 * smooth(0.85, 1, t);
  return [lerp(X0, X1, t), 0.15 - 1.02 * 4 * t * (1 - t) * 0.92 + h, 0.35 * Math.sin(t * 5.2 + 0.4) + s * wide];
};
export const TREE: V3 = [-9.7, 0, -0.5];
const trunkR = (y: number, a: number) => 1.0 + 1.35 * Math.exp(-(y + 0.6) / 1.25) * (1 + 0.35 * Math.sin(a * 5 + 1)) + 0.05 * Math.max(0, y - 5);
const onTrunk = (a: number, y: number, out = 0): V3 => { const r = trunkR(y, a) + out; return [TREE[0] + r * Math.cos(a), y, TREE[2] + r * Math.sin(a)]; };

/** the strand's way out of the tree: down along the trunk from `y0`, then off it at `y1` */
const fromTree = (seed: number, side: number, y0: number, y1: number): V3[] => {
  const a1 = side * RR(seed, 61, 0.15, 0.95), a0 = a1 + side * RR(seed, 62, -0.1, 0.8);
  return [onTrunk(a0, y0, 0.05), onTrunk(lerp(a0, a1, 0.5), lerp(y0, y1, 0.55), 0.1), onTrunk(a1, y1, 0.16)];
};
function bridgeGeo() {
  const b = new Bag();
  const TS = [0.03, 0.1, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.72, 0.81, 0.89, 0.96];
  const intoBank = (seed: number, s: number): V3[] => { const x = RR(seed, 71, 8, 9.6), z = s * RR(seed, 72, 1.6, 3.2); return [[lerp(X1, x, 0.6), ground(x, z) + 0.22, z * 0.8], [x + 0.7, ground(x + 0.7, z) - 0.5, z * 1.2]]; };
  // the floor: a mat of roots crossing over and under each other
  for (let i = 0; i < 78; i++) {
    const sd = 100 + i, big = i < 16, s0 = big ? (i % 2 ? 1 : -1) * RR(sd, 1, 0.5, 0.8) : RR(sd, 1, -0.78, 0.78), r = big ? RR(sd, 2, 0.075, 0.13) : lerp(0.02, 0.07, R(sd, 2) ** 1.4), low = big ? -0.16 : RR(sd, 3, -0.2, -0.03);
    const mid = TS.map((t, k) => deckAt(t + 0.02 * noise(k, sd), clamp(s0 + (big ? 0.14 : 0.42) * noise(t * 5, sd, 5), -0.86, 0.86), low + 0.07 * noise(t * 9, sd, 6)));
    strand(b, [...fromTree(sd, Math.sign(s0), RR(sd, 4, 1.4, 6), RR(sd, 5, 0.25, 1.2)), ...mid, ...intoBank(sd, s0)], { seed: sd, r: r * 1.15, r1: r * 0.8, wob: 0.09, wf: 1.7, moss: 0.35 });
  }
  for (const side of [-1, 1]) {
    // the hand rails: thick roots wound loosely round each other, leaving the trunk high up
    for (let i = 0; i < 9; i++) {
      const sd = 300 + i + side * 40, r = i < 3 ? RR(sd, 2, 0.06, 0.09) : RR(sd, 2, 0.022, 0.05), ph = R(sd, 3) * TAU, tw = RR(sd, 4, 5, 13), off = RR(sd, 5, 0.03, 0.12);
      const mid = Array.from({ length: 22 }, (_, k) => { const t = lerp(0.02, 0.97, k / 21); return deckAt(t, side * (0.98 + 0.05 * noise(t * 6, side)) + off * Math.cos(ph + t * tw), 0.92 + 0.45 * smooth(0.2, 0, t) + 0.07 * noise(t * 7, side, 3) + off * Math.sin(ph + t * tw)); });
      strand(b, [...fromTree(sd, side, RR(sd, 6, 4.5, 8.5), RR(sd, 7, 2.2, 3.8)), ...mid, ...intoBank(sd, side)], { seed: sd, r: r * 1.35, r1: r, wob: 0.06, wf: 1.6, moss: 0.5 });
    }
    // the middle roots wander between the floor and the rail
    for (let i = 0; i < 11; i++) {
      const sd = 400 + i + side * 40, h0 = RR(sd, 1, 0.08, 0.75), r = RR(sd, 2, 0.016, 0.045);
      const mid = TS.map((t) => deckAt(t, side * (0.93 + 0.08 * noise(t * 6, sd)), clamp(h0 + 0.42 * noise(t * 5, sd, 4), 0, 0.95)));
      strand(b, [...fromTree(sd, side, RR(sd, 6, 2.5, 6), RR(sd, 7, 1, 2.6)), ...mid, ...intoBank(sd, side)], { seed: sd, r: r * 1.3, r1: r, wob: 0.12, wf: 1.8 });
    }
    // thin roots tie the rail down to the floor, slanting both ways, some split in two
    for (let i = 0; i < 88; i++) {
      const sd = 500 + i + side * 200, t = clamp((i + R(sd, 1)) / 88, 0.02, 0.98), dt = RR(sd, 2, -0.045, 0.045), r = lerp(0.009, 0.032, R(sd, 3) ** 2), bow = RR(sd, 4, -0.05, 0.14);
      const top = deckAt(t, side * 1.05, 0.98 + 0.45 * smooth(0.2, 0, t)), low = deckAt(clamp(t + dt), side * 0.84, -0.18);
      strand(b, [deckAt(t - dt * 0.2, side * 0.92, 0.9 + 0.45 * smooth(0.2, 0, t)), top, deckAt(t + dt * 0.5, side * (0.98 + bow), 0.42), low, deckAt(clamp(t + dt * 1.2), side * 0.5, -0.24)], { seed: sd, r, r1: r * 0.8, wob: 0.07, wf: 2.4, sides: 6, seg: 16 });
    }
  }
  // roots wrapped under the floor from side to side, and fine ones hanging free
  for (let i = 0; i < 60; i++) { const sd = 900 + i, t = R(sd, 1), d = RR(sd, 2, -0.03, 0.03), r = RR(sd, 3, 0.014, 0.035); strand(b, [deckAt(t, -0.9, 0.05), deckAt(t + d * 0.3, -0.6, -0.27), deckAt(t + d * 0.6, 0.3, -0.31), deckAt(t + d, 0.9, 0.04)], { seed: sd, r, r1: r, wob: 0.05, seg: 16, sides: 6 }); }
  for (let i = 0; i < 90; i++) { const sd = 1000 + i, t = RR(sd, 1, 0.03, 0.97), s = RR(sd, 2, -0.9, 0.95), l = lerp(0.15, 1.5, R(sd, 3) ** 2.4), p = deckAt(t, s, -0.2); strand(b, [p, [p[0] + 0.05, p[1] - l * 0.5, p[2] + 0.04], [p[0] + RR(sd, 4, -0.12, 0.12), p[1] - l, p[2] + RR(sd, 5, -0.1, 0.1)]], { seed: sd, r: RR(sd, 6, 0.007, 0.018), r1: 0.003, wob: 0.06, seg: 9, sides: 5, wf: 3 }); }
  return b.geo();
}
/** flat stones pressed into the root floor, with earth round them */
function stonesGeo() {
  const b = new Bag();
  for (let i = 0; i < 74; i++) { const t = lerp(0.0, 1.02, (i + 0.5) / 74), s = (i % 3 - 1) * 0.4 + RR(1200, i, -0.12, 0.12), p = deckAt(t, s, 0.015 + RR(1201, i, -0.02, 0.02)); boulder(b, p[0], p[1], p[2], RR(1202, i, 0.17, 0.27), 1300 + i, 0.26, 0.12); }
  return b.geo();
}

// ---- the tree -----------------------------------------------------------------------------------------------
const LIMBS: V3[][] = [
  [[-9.4, 6.4, 0], [-7.4, 8.2, 0.9], [-4.4, 9, 1.6], [-0.6, 9.7, 1.6], [3.5, 10.6, 1]],
  [[-9.6, 7, -0.6], [-8.4, 9.2, -2], [-5.5, 10.8, -4], [-1, 12, -6]],
  [[-9.8, 6.6, 0.2], [-10, 8.4, 2], [-8.6, 9.6, 4.4], [-6, 10.2, 6.4]],
  [[-10.2, 7, -0.5], [-12, 9, 0.6], [-15, 10.6, 2]],
  [[-10, 7.4, -1], [-11, 10, -3], [-13, 12, -6]],
  [[-9.3, 3.9, -1.1], [-7.8, 5.2, -2.2], [-5.6, 5.7, -3.2], [-3, 5.9, -4.2], [-0.6, 5.7, -5]],
  [[-9.6, 7.5, -0.4], [-9, 11, -0.4], [-7.6, 14, -0.6]],
];
function treeGeo() {
  const b = new Bag();
  strand(b, [[-9.7, -2, -0.5], [-9.7, 2, -0.5], [-9.7, 5, -0.5], [-9.6, 8.5, -0.5]], { seed: 1, r: 1.05, r1: 0.8, sides: 26, seg: 40, col: rgb("#4a3324") });
  for (let i = 0; i < 74; i++) {
    const sd = 2000 + i, a = (i / 74) * TAU + RR(sd, 1, -0.1, 0.1), tw = RR(sd, 2, -0.7, 0.7), r = lerp(0.07, 0.27, R(sd, 3) ** 1.6), pts: V3[] = [];
    for (let k = 0; k <= 9; k++) { const y = lerp(-1.6, 8.6, k / 9); pts.push(onTrunk(a + tw * noise(y * 0.35, sd) + 0.12 * noise(y, sd, 3), y, RR(sd, 4, -0.06, 0.1))); }
    strand(b, pts, { seed: sd, r: r * 1.15, r1: r * 0.85, wob: 0.1, sides: 10, moss: 0.55 });
  }
  // roots creeping over the bank and down to the water
  for (let i = 0; i < 40; i++) {
    const sd = 2200 + i, a0 = RR(sd, 1, -1.9, 2.3), len = RR(sd, 2, 2.5, 6.5), r = lerp(0.05, 0.2, R(sd, 3) ** 1.5), pts: V3[] = [onTrunk(a0, 1.5, 0), onTrunk(a0, 0.4, 0.1)]; let a = a0;
    for (let k = 1; k <= 7; k++) { a += 0.25 * noise(k * 0.8, sd); const d = 2.1 + (len * k) / 7, x = TREE[0] + d * Math.cos(a), z = TREE[2] + d * Math.sin(a); pts.push([x, ground(x, z) + r * 0.35, z]); }
    strand(b, pts, { seed: sd, r: r * 1.2, r1: r * 0.25, wob: 0.08, moss: 0.6 });
  }
  LIMBS.forEach((p, i) => { strand(b, p, { seed: 2400 + i, r: i === 5 ? 0.3 : 0.46, r1: 0.12, sides: 14, wob: 0.2, wf: 0.6, moss: 0.7 }); strand(b, p.map((q) => [q[0], q[1] - 0.25, q[2] + 0.2] as V3), { seed: 2420 + i, r: 0.2, r1: 0.05, wob: 0.35, moss: 0.5 }); });
  // aerial roots hanging from the limbs: some free, some reaching the rail or the bank
  for (let i = 0; i < 74; i++) {
    const sd = 2500 + i, l = LIMBS[[0, 0, 0, 2, 5, 1][i % 6]!]!, c = new THREE.CatmullRomCurve3(l.map((q) => new THREE.Vector3(...q))).getPoint(R(sd, 1) ** 1.3 * 0.75), long = R(sd, 2) < 0.3 && i % 6 < 3 && c.x < -4;
    const t = clamp((c.x - X0) / (X1 - X0), 0.02, 0.9), end: V3 = long ? deckAt(t, i % 2 ? 1 : -1, 0.95) : [c.x + RR(sd, 4, -0.3, 0.3), c.y - lerp(1, i % 6 === 4 ? 3 : 5.2, R(sd, 3) ** 1.4), c.z + RR(sd, 5, -0.2, 0.2)], r = lerp(0.012, 0.05, R(sd, 6) ** 2);
    strand(b, [[c.x, c.y, c.z], [lerp(c.x, end[0], 0.4), lerp(c.y, end[1], 0.35), lerp(c.z, end[2], 0.25)], [lerp(c.x, end[0], 0.8), lerp(c.y, end[1], 0.75), lerp(c.z, end[2], 0.7)], end], { seed: sd, r, r1: long ? r * 1.2 : 0.005, wob: 0.13, wf: 0.9, sides: 6 });
  }
  return b.geo();
}

// ---- leaves -------------------------------------------------------------------------------------------------
/** one leaf: folded along its midrib, drooping */
function leaf(b: Bag, at: THREE.Vector3, dir: THREE.Vector3, len: number, wid: number, c: RGB, droop = 0.3) {
  const d = dir.clone().normalize(), side = new THREE.Vector3(0, 1, 0).cross(d); if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize();
  const up = d.clone().cross(side).normalize(), n0 = b.n, W = [0.06, 0.75, 1, 0.7, 0.05];
  W.forEach((w, i) => {
    const t = i / 4, p = at.clone().addScaledVector(d, len * t); p.y -= droop * len * t * t;
    for (const s of [-1, 0, 1]) {
      const q = p.clone().addScaledVector(side, s * w * wid * 0.5).addScaledVector(up, s ? 0.16 * w * wid : 0), n = up.clone().addScaledVector(side, -s * 0.3).normalize();
      b.P.push(q.x, q.y, q.z); b.N.push(n.x, n.y, n.z); b.C.push(...mul(c, s ? 1 : 1.25));
    }
  });
  for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const k = n0 + i * 3 + s; b.I.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); }
}
const G1 = rgb("#ffffff");
/** a round bunch of leaves, radius about 1 */
function clump(seed: number, n: number, len: number, wid: number) {
  const b = new Bag();
  for (let i = 0; i < n; i++) {
    const y = RR(seed, i * 5, -0.6, 1), a = R(seed, i * 5 + 1) * TAU, h = Math.sqrt(Math.max(0, 1 - y * y)), k = R(seed, i * 5 + 2) ** 0.45 * 0.85, v = new THREE.Vector3(Math.cos(a) * h, y * 0.8, Math.sin(a) * h);
    leaf(b, v.clone().multiplyScalar(k), v.clone().add(new THREE.Vector3(noise(i, seed) * 0.6, 0.15, noise(i, seed, 4) * 0.6)), len * RR(seed, i * 5 + 3, 0.7, 1.2), wid * RR(seed, i * 5 + 4, 0.8, 1.2), mul(G1, lerp(0.3, 1.1, k * (0.6 + 0.4 * (y + 0.6) / 1.6))));
  }
  return b.geo();
}
/** a fern: arching fronds with small leaflets */
function fern(seed: number) {
  const b = new Bag();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + R(seed, i) * 0.4, el = RR(seed, i + 20, 0.7, 1.4), l = RR(seed, i + 40, 0.8, 1.15);
    for (let k = 2; k < 15; k++) { const t = k / 15, r = l * t, y = el * t * (1 - t * 0.62) * 0.95, p = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), w = Math.sin(t * Math.PI * 0.92 + 0.15) * 0.3; for (const s of [-1, 1]) leaf(b, p, new THREE.Vector3(Math.cos(a) * 0.35 - Math.sin(a) * s, 0.12, Math.sin(a) * 0.35 + Math.cos(a) * s), w, 0.075, mul(G1, lerp(0.55, 1.1, t))); }
  }
  return b.geo();
}
/** the crown of an areca palm */
function palm(seed: number) {
  const b = new Bag();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + R(seed, i) * 0.5, el = RR(seed, i + 20, 0.2, 1.3); for (let k = 1; k < 24; k++) { const t = k / 24, r = 1.9 * t, y = el * t * 1.9 - 1.75 * t * t, p = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); for (const s of [-1, 1]) leaf(b, p, new THREE.Vector3(Math.cos(a) * 0.7 - Math.sin(a) * s, 0.05, Math.sin(a) * 0.7 + Math.cos(a) * s), 0.6 * Math.sin(t * 2.6 + 0.4), 0.07, G1, 0.5); } }
  return b.geo();
}
type Inst = { p: V3; s: number; c: RGB; ry: number; sy?: number };
const Many: React.FC<{ g: THREE.BufferGeometry; list: Inst[]; m: THREE.Material; shadow?: boolean }> = ({ g, list, m, shadow = true }) => {
  const im = useMemo(() => {
    const o = new THREE.InstancedMesh(g, m, list.length), d = new THREE.Object3D(), c = new THREE.Color();
    list.forEach((q, i) => { d.position.set(...q.p); d.scale.set(q.s, q.s * (q.sy ?? 1), q.s); d.rotation.set(0.2 * Math.sin(i * 3), q.ry, 0.2 * Math.cos(i * 5)); d.updateMatrix(); o.setMatrixAt(i, d.matrix); o.setColorAt(i, c.setRGB(...q.c)); });
    o.castShadow = shadow; o.receiveShadow = true; o.frustumCulled = false;
    return o;
  }, [g, list, m, shadow]);
  return <primitive object={im} />;
};
const GREENS = ["#6b9a2c", "#4f8226", "#86ab36", "#3f7022", "#9cb940", "#5c8c2c"].map(rgb);
const green = (s: number, i: number, k = 1): RGB => mul(GREENS[Math.floor(R(s, i) * 6)]!, k * RR(s, i + 5000, 0.8, 1.25));

// ---- people -------------------------------------------------------------------------------------------------
/** stacked oval sections [y, middle x, middle z, half depth x, half width z] */
function loft(b: Bag, S: [number, number, number, number, number][], c: RGB | ((y: number, a: number) => RGB), fold = 0, seed = 1) {
  const n0 = b.n, na = 30, ny = (S.length - 1) * 6, w = na + 1;
  const at5 = (t: number) => { const f = t * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), u = f - i, g = u * u * (3 - 2 * u); return S[i]!.map((v, k) => lerp(v, S[i + 1]![k]!, k ? g : u)); };
  for (let j = 0; j <= ny; j++) { const [y, x, z, rx, rz] = at5(j / ny) as [number, number, number, number, number]; for (let i = 0; i <= na; i++) { const a = ((i % na) / na) * TAU, k = 1 + fold * (Math.sin(a * 7 + seed + y * 2) * 0.6 + Math.sin(a * 13 + seed * 2) * 0.4) * (1 - j / ny); b.P.push(x + rx * k * Math.cos(a), y, z + rz * k * Math.sin(a)); b.C.push(...(typeof c === "function" ? c(y, a) : c)); } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < na; i++) { const k = n0 + j * w + i; b.I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
}
type Who = { woman?: boolean; top: string; low: string; basket?: boolean; skin?: string; phase?: number; hand?: number };
/** a person walking toward +x, about 1.6 m tall */
function personGeo({ woman, top, low, basket, skin = "#a8714c", phase = 1, hand = 1 }: Who) {
  const cloth = new Bag(), limb = new Bag(), sk = rgb(skin), T = rgb(top), L = rgb(low), hair = rgb("#17110d"), shoe = rgb("#3a2a20"), lean = basket ? 0.1 : 0.03, p = { seed: 1, plain: true, sides: 12, seg: 12 };
  for (const s of [-1, 1]) {
    const f = s * phase, foot: V3 = [f * 0.23 + 0.02, f < 0 ? 0.11 : 0.05, s * 0.085], knee: V3 = [f * 0.12 + 0.07, 0.47, s * 0.09], hip: V3 = [0, 0.88, s * 0.09];
    strand(limb, [hip, knee, foot], { ...p, r: woman ? 0.06 : 0.088, r1: woman ? 0.038 : 0.06, col: woman ? sk : L });
    strand(limb, [[foot[0] - 0.07, foot[1] - 0.01, foot[2]], [foot[0] + 0.03, foot[1] - 0.012, foot[2]], [foot[0] + 0.15, foot[1] - 0.025, foot[2]]], { ...p, r: 0.042, r1: 0.032, col: shoe });
    const sh: V3 = [lean * 0.9, 1.3, s * 0.185], swing = -f * 0.17, up = s === hand;
    const el: V3 = up ? [lean + 0.05, 1.05, s * 0.31] : [lean * 0.5 + swing * 0.6, 1.04, s * 0.25], ha: V3 = up ? [lean + 0.2, 0.93, s * 0.44] : [lean * 0.4 + swing * 1.4 + 0.06, 0.8, s * 0.25];
    strand(limb, [sh, [lerp(sh[0], el[0], 0.6), lerp(sh[1], el[1], 0.55), lerp(sh[2], el[2], 0.75)], el], { ...p, r: 0.062, r1: 0.05, col: T });
    strand(limb, [el, ha], { ...p, r: 0.038, r1: 0.028, col: sk }); strand(limb, [ha, [ha[0] + 0.045, ha[1] - 0.05, ha[2]]], { ...p, r: 0.032, r1: 0.024, col: sk });
  }
  const chk = (y: number, a: number): RGB => (Math.sin(y * 70) > 0.75 || Math.sin(a * 16) > 0.86 ? mul(L, 1.7) : L);
  if (woman) {
    // the jainsem: two lengths of cloth from the shoulders to below the knee, over a blouse
    loft(cloth, [[0.2, 0.03, 0, 0.29, 0.24], [0.55, 0.03, 0, 0.225, 0.21], [0.88, 0, 0, 0.155, 0.185], [1.04, lean * 0.4, 0, 0.125, 0.155], [1.22, lean * 0.8, 0, 0.13, 0.17], [1.35, lean, 0, 0.085, 0.15], [1.39, lean, 0, 0.05, 0.06]], chk, 0.09, 3);
  } else {
    loft(cloth, [[0.8, 0, 0, 0.13, 0.175], [0.98, 0, 0, 0.125, 0.165], [1.18, lean * 0.7, 0, 0.135, 0.185], [1.33, lean, 0, 0.09, 0.165], [1.39, lean, 0, 0.055, 0.065]], T, 0.03, 5);
  }
  const hx = lean * 1.4 + 0.02;
  strand(limb, [[lean, 1.34, 0], [hx, 1.46, 0]], { ...p, r: 0.05, r1: 0.047, col: sk });
  loft(cloth, [[1.41, hx + 0.035, 0, 0.03, 0.028], [1.44, hx + 0.02, 0, 0.075, 0.058], [1.52, hx + 0.005, 0, 0.096, 0.077], [1.59, hx, 0, 0.09, 0.075], [1.635, hx, 0, 0.03, 0.03]], sk);
  loft(cloth, [[1.45, hx - 0.055, 0, 0.05, 0.06], [1.53, hx - 0.028, 0, 0.082, 0.085], [1.59, hx - 0.012, 0, 0.092, 0.084], [1.635, hx - 0.008, 0, 0.066, 0.06], [1.652, hx - 0.008, 0, 0.004, 0.004]], hair);
  if (woman) loft(cloth, [[1.41, hx - 0.105, 0, 0.01, 0.01], [1.45, hx - 0.11, 0, 0.05, 0.055], [1.5, hx - 0.1, 0, 0.012, 0.012]], hair);
  for (const s of [-1, 1]) strand(limb, [[hx + 0.086, 1.527, s * 0.03], [hx + 0.094, 1.527, s * 0.03]], { ...p, r: 0.008, r1: 0.006, seg: 2, sides: 8, col: hair });
  if (basket) {
    // the khoh: a cone of woven bamboo carried on the back by a strap over the head
    const cane = rgb("#c49a55"), x = -0.29 + lean;
    loft(cloth, [[0.66, x + 0.07, 0, 0.035, 0.035], [0.95, x + 0.03, 0, 0.13, 0.14], [1.22, x, 0, 0.195, 0.215], [1.4, x - 0.02, 0, 0.225, 0.25]], (y, a) => mul(cane, (Math.sin(y * 150) > 0 ? 1 : 0.72) * (Math.sin(a * 15 + (Math.sin(y * 150) > 0 ? 0 : Math.PI)) > 0 ? 1.08 : 0.78)));
    strand(limb, Array.from({ length: 13 }, (_, i) => [x - 0.02 + 0.227 * Math.cos((i / 12) * TAU), 1.4, 0.252 * Math.sin((i / 12) * TAU)] as V3), { ...p, r: 0.017, r1: 0.017, seg: 40, col: mul(cane, 0.7) });
    for (let i = 0; i < 16; i++) { const a = R(3100, i) * TAU, r = R(3101, i) ** 0.5 * 0.16; strand(limb, [[x + r * Math.cos(a), 1.3, r * Math.sin(a)], [x + r * 1.2 * Math.cos(a), 1.44, r * 1.2 * Math.sin(a)], [x + r * 1.5 * Math.cos(a), 1.47 + 0.06 * R(3102, i), r * 1.5 * Math.sin(a)]], { ...p, r: 0.05, r1: 0.02, seg: 6, col: rgb(i % 3 ? "#5f8a2d" : "#86a83e") }); }
    for (const s of [-1, 1]) strand(limb, [[x + 0.06, 1.3, s * 0.2], [hx - 0.06, 1.56, s * 0.1], [hx + 0.05, 1.605, s * 0.065], [hx + 0.088, 1.6, 0]], { ...p, r: 0.014, r1: 0.014, col: mul(cane, 0.9) });
  }
  return [cloth.geo(true), limb.geo()] as const;
}
export const Walker: React.FC<Who & { t: number; side?: number; back?: boolean; s?: number }> = ({ t, side = 0, back, s = 1, ...who }) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const [a, b] = useMemo(() => personGeo(who), []);
  const p = deckAt(t, side, 0.05), q = deckAt(t + (back ? -0.03 : 0.03), side, 0.05);
  return <group position={p} rotation-y={Math.atan2(-(q[2] - p[2]), q[0] - p[0])} scale={s}>{[a, b].map((g, i) => <mesh key={i} geometry={g} material={clothM()} castShadow receiveShadow />)}</group>;
};

// ---- surfaces -----------------------------------------------------------------------------------------------
const once = <T,>(f: () => T) => { let v: T | null = null; return () => (v ??= f()); };
const clothM = once(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }));
/** bark: long wrinkles along the root and rings across it */
const barkBump = once(() => {
  const c = document.createElement("canvas"); c.width = 128; c.height = 512; const g = c.getContext("2d")!, im = g.createImageData(128, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) {
    const a = (x / 128) * TAU, w = noise(Math.cos(a) * 5, Math.sin(a) * 5, y / 60) * 0.5 + noise(Math.cos(a) * 13, Math.sin(a) * 13, y / 26) * 0.4, v = 130 + 85 * w - (noise(y / 5, Math.cos(a) * 1.2, Math.sin(a) * 1.2) > 0.55 ? 45 : 0), k = (y * 128 + x) * 4;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
});
/** the same wrinkles as a colour: dark in the cracks */
const barkTone = once(() => { const s = barkBump().image as HTMLCanvasElement, c = document.createElement("canvas"); c.width = s.width; c.height = s.height; const g = c.getContext("2d")!; g.filter = "brightness(1.25) contrast(1.25)"; g.drawImage(s, 0, 0); g.filter = "none"; g.globalAlpha = 0.3; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; });
const rootM = once(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, map: barkTone(), bumpMap: barkBump(), bumpScale: 4 }));
const rockM = once(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }));
const soilM = once(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
const waterM = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.12 }));
/** a leaf seen edge-on can give an undefined pixel: it takes the leaf's plain colour */
const leafM = once(() => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "#include <opaque_fragment>\n{ vec3 q = gl_FragColor.rgb; float l = q.r + q.g + q.b; if (!(l > 0.0 && l < 60.0)) gl_FragColor.rgb = clamp(diffuseColor.rgb, 0.02, 0.6); }"); };
  return m;
});

// ---- the place ----------------------------------------------------------------------------------------------
/** is a spot kept clear, so nothing grows over the bridge or in front of the lens */
const clear = (x: number, z: number) => (x > -8.8 && x < 9.6 && Math.abs(z) < 1.7) || Math.hypot(x - TREE[0], z - TREE[2]) < 2.6 || (z > 2.2 && x > 5.5);
export const Place: React.FC = () => {
  const s = useMemo(() => {
    const rocks = new Bag();
    ROCKS.forEach(([x, z, r, sd]) => { const y = Math.max(waterY(x, z), ground(x, z)); boulder(rocks, x, y + r * 0.08, z, r, sd, 0.72, 1, waterY(x, z + r)); });
    for (let i = 0; i < 34; i++) { const z = RR(31, i, -16, 8), sd = i % 2 ? 1 : -1, x = cx(z) + sd * RR(32, i, 5, 7.6); if (!clear(x, z)) boulder(rocks, x, ground(x, z), z, RR(33, i, 0.35, 1), 400 + i); }
    const big: Inst[] = [], broad: Inst[] = [], ferns: Inst[] = [], palms: Inst[] = [], wood = new Bag();
    // the fig's own crown: large glossy leaves along its limbs
    LIMBS.forEach((l, li) => { const c = new THREE.CatmullRomCurve3(l.map((q) => new THREE.Vector3(...q))); for (let i = 0; i < 38; i++) { const q = c.getPoint(RR(41 + li, i, 0.3, 1)); big.push({ p: [q.x + RR(51 + li, i, -1.7, 1.7), q.y + (li === 5 ? RR(61, i, -0.5, 1) : RR(61 + li, i, -0.1, 2.3)), q.z + RR(71 + li, i, -1.7, 1.7)], s: RR(81 + li, i, 0.6, 1.1), c: green(91 + li, i, 1.5), ry: R(li, i) * 6 }); } });
    // undergrowth on both banks
    for (let i = 0; i < 2300; i++) {
      const z = lerp(8, -48, R(101, i) ** 1.2), sd = R(102, i) > 0.5 ? 1 : -1, d = lerp(5.0, 24, R(103, i) ** 1.3), x = cx(z) + sd * d; if (clear(x, z)) continue;
      const y = ground(x, z), far = clamp((8 - z) / 40);
      if (R(104, i) < 0.4 && far < 0.6) ferns.push({ p: [x, y - 0.05, z], s: RR(105, i, 0.55, 1.25), c: green(106, i, 1.15), ry: R(107, i) * 6 });
      else broad.push({ p: [x, y + 0.25, z], s: lerp(0.45, 1.6, R(108, i) * 0.6 + far * 0.6), c: green(109, i, 1), ry: R(110, i) * 6 });
    }
    for (let i = 0; i < 170; i++) { const z = RR(111, i, -5, 6.5), x = cx(z) - RR(112, i, 4.3, 6.6), y = ground(x, z); if (Math.abs(z) < 0.7) continue; (i % 3 ? broad : ferns).push({ p: [x + 0.15, y + 0.05, z], s: RR(113, i, 0.28, 0.62), c: green(114, i, 1.05), ry: R(115, i) * 6 }); }
    // the forest: trees up both slopes and across the head of the valley
    for (let i = 0; i < 150; i++) {
      const z = RR(121, i, -52, -3), end = i % 4 === 0, sd = R(122, i) > 0.5 ? 1 : -1, x = end ? RR(123, i, -14, 14) : cx(z) + sd * RR(123, i, 7.5, 24), zz = end ? RR(125, i, -56, -34) : z; if (clear(x, zz)) continue;
      const y = ground(x, zz), h = RR(124, i, 5, 12);
      strand(wood, [[x, y - 0.5, zz], [x + RR(126, i, -0.3, 0.3), y + h * 0.5, zz], [x + RR(127, i, -0.8, 0.8), y + h, zz]], { seed: 4000 + i, r: RR(128, i, 0.12, 0.3), r1: 0.06, seg: 12, sides: 7, moss: 0.8 });
      if (i % 5 === 1 && !end) { palms.push({ p: [x + RR(127, i, -0.8, 0.8), y + h, zz], s: RR(129, i, 0.9, 1.3), c: green(130, i, 1.2), ry: R(131, i) * 6 }); continue; }
      const tone = RR(132, i, 0.75, 1.25);
      for (let k = 0; k < 17; k++) { const a = R(133 + i, k) * TAU, q = R(300 + i, k) ** 0.5 * 2.6; broad.push({ p: [x + q * Math.cos(a), y + h + RR(500 + i, k, -2.4, 1.6), zz + q * Math.sin(a)], s: RR(700 + i, k, 1, 1.7), c: green(900, i, tone), ry: a }); }
    }
    return { rocks: rocks.geo(), big, broad, ferns, palms, wood: wood.geo(), ground: groundGeo(), water: waterGeo(), bridge: bridgeGeo(), stones: stonesGeo(), tree: treeGeo(), gBig: clump(5, 46, 0.62, 0.27), gBroad: clump(9, 85, 0.36, 0.2), gFern: fern(3), gPalm: palm(4) };
  }, []);
  return (
    <group>
      <mesh geometry={s.ground} material={soilM()} receiveShadow />
      <mesh geometry={s.water} material={waterM()} receiveShadow />
      {[s.rocks, s.stones].map((g, i) => <mesh key={i} geometry={g} material={rockM()} castShadow receiveShadow />)}
      {[s.tree, s.bridge, s.wood].map((g, i) => <mesh key={i} geometry={g} material={rootM()} castShadow receiveShadow />)}
      <Many g={s.gBig} list={s.big} m={leafM()} shadow={false} />
      <Many g={s.gBroad} list={s.broad} m={leafM()} />
      <Many g={s.gFern} list={s.ferns} m={leafM()} />
      <Many g={s.gPalm} list={s.palms} m={leafM()} />
    </group>
  );
};
