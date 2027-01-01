// Dave's old teal car (first made for v-20270102-111, "Pick a Lane", Built Like That): a mid-size American sedan of
// about 4.6 m, no brand or badge, in metres. AXES: the car stands on y = 0 around the origin, its NOSE TOWARD -z (the
// Mackinac deck's driving direction), the driver's (left) side toward -x, the passenger's (right) side toward +x.
// (Inside, everything is modelled with the nose to +x and the right side +z, as hatchback.tsx, and turned by a group;
// every exported point is already in the car's own axes above.)
//
// The body is lofted from real sections (sill, shoulder crease, tumblehome, raked windscreen, sloping rear glass and a
// short boot), with closed wheel arches (an inner wall behind every tyre: nothing shows through), panel seams (bonnet,
// doors, boot, bumpers, fuel flap), black window frames, a chrome belt strip, rubbing strips, swept headlamps with
// amber indicators, wrap-round tail lamps, a chrome-barred grille, letters-only plates, pull handles, mirrors, wipers
// and an antenna. Tyres with tread and "STRAITS A/T" sidewalls on 6-spoke rims, discs and calipers behind them.
// Inside, in worn tan: a sun-faded cracked dash with stitched seams, four vents with slats, a centre stack (radio,
// knobs), a glovebox, a binnacle with a speedometer and tachometer whose needles move, a steering wheel on its column,
// the rear-view mirror with a pine-tree air freshener on a string, a compass ball and a sticky note on the dash, two
// cloth bucket seats and a rear bench with headrests, seat belts, door cards with armrests, pull handles, window
// cranks, speakers and lock knobs, a console with a shifter and a coffee cup, carpet, headliner, visors, dome light.
// Pure functions of their props and the frame.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { bevelExtrude } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the car's real dimensions --------------------------------------------------------------------------------------

/** metres: length, body width, roof height, wheelbase, axles (along the car, + forward), track, tyre 215/60 R16 */
export const TC = {
  length: 4.6, width: 1.81, height: 1.455, wheelbase: 2.72, frontAxle: 1.38, rearAxle: -1.34, track: 1.56,
  tyreR: 0.335, tyreW: 0.215, rimR: 0.2,
};
/** the turntable size with the mirrors: width (x), height (y), length (z); the car stands on y = 0 around the origin */
export const TEALCAR_SIZE: V3 = [2.08, 1.47, 4.62];

/** the modelling frame (nose +x, right +z) to the car's frame (nose -z, right +x) */
const W = (p: V3): V3 => [p[2], p[1], -p[0]];

const X0 = -2.3, X1 = 2.3;
type P2 = [number, number];

function curve(pts: P2[]): (x: number) => number {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const n = pts.length;
  const m = ys.map((_, i) => {
    if (i === 0) return (ys[1]! - ys[0]!) / (xs[1]! - xs[0]!);
    if (i === n - 1) return (ys[n - 1]! - ys[n - 2]!) / (xs[n - 1]! - xs[n - 2]!);
    return (ys[i + 1]! - ys[i - 1]!) / (xs[i + 1]! - xs[i - 1]!);
  });
  return (x: number) => {
    if (x <= xs[0]!) return ys[0]!;
    if (x >= xs[n - 1]!) return ys[n - 1]!;
    let i = 0;
    while (x > xs[i + 1]!) i++;
    const h = xs[i + 1]! - xs[i]!, t = (x - xs[i]!) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i]! + (t3 - 2 * t2 + t) * h * m[i]! + (-2 * t3 + 3 * t2) * ys[i + 1]! + (t3 - t2) * h * m[i + 1]!;
  };
}

// ---- profiles (x along the car, + forward) --------------------------------------------------------------------------

/** the bottom of the body (bumpers, sill) */
const yB = curve([[-2.3, 0.42], [-2.27, 0.35], [-2.18, 0.3], [-1.95, 0.27], [-1.72, 0.22], [-1.0, 0.2], [0, 0.195], [1.0, 0.2], [1.76, 0.22], [2.05, 0.25], [2.22, 0.27], [2.3, 0.33]]);
/** the top of the lower body: the boot deck, the waist (belt) line along the cabin, the bonnet */
const yT = curve([[-2.3, 0.9], [-2.27, 0.975], [-2.2, 1.025], [-2.05, 1.045], [-1.7, 1.05], [-1.2, 1.03], [-0.6, 1.013], [0, 1.0], [0.5, 0.988], [0.92, 0.975], [1.1, 0.962], [1.5, 0.94], [1.9, 0.905], [2.1, 0.87], [2.2, 0.83], [2.26, 0.77], [2.29, 0.69], [2.3, 0.6]]);
/** half the width in plan */
const wP = curve([[-2.3, 0.74], [-2.26, 0.82], [-2.15, 0.87], [-1.8, 0.895], [-1.0, 0.905], [0, 0.905], [1.0, 0.9], [1.6, 0.885], [2.0, 0.85], [2.2, 0.8], [2.3, 0.72]]);
/** the side's bulge from the sill (0) to the waist (1) */
const vP = curve([[0, 0.95], [0.12, 0.985], [0.45, 1], [0.8, 0.99], [1, 0.965]]);

const WS_BASE = 0.92, WS_TOP = 0.0, RG_TOP = -1.05, RG_BASE = -1.62;
/** the roof line: windscreen, roof, rear glass */
const yR = curve([[-1.62, 1.05], [-1.45, 1.18], [-1.3, 1.31], [-1.15, 1.4], [-1.0, 1.44], [-0.6, 1.455], [-0.2, 1.447], [0.0, 1.415], [0.2, 1.35], [0.45, 1.23], [0.7, 1.1], [0.92, 0.983]]);

const R_T = 0.06, R_B = 0.05, CROWN = 0.045;
const ARCH_R = 0.4, ARCH_DEPTH = 0.3;
const ARCHES = [TC.frontAxle, TC.rearAxle];
/** the front doors' seams (front, rear) and the rear doors' rear seam */
const DOOR_F = 0.92, DOOR_R = -0.355, RDOOR_R = -1.15;

/** the shoulder crease along the side */
const creaseY = (x: number) => lerp(0.845, 0.885, clamp01((1.7 - x) / 3.8));
function hwAt(x: number, y: number): number {
  const b = yB(x), t = yT(x);
  const fade = clamp01((1.75 - x) / 0.3) * clamp01((x + 2.2) / 0.12);
  const c = creaseY(x), shoulder = 0.007 * sm((y - c + 0.012) / 0.016) - 0.0035 * Math.exp(-(((y - c + 0.016) / 0.012) ** 2));
  return wP(x) * vP(clamp01((y - b) / Math.max(1e-3, t - b))) + fade * shoulder;
}
function radii(x: number) {
  const h = yT(x) - yB(x);
  return { rT: Math.min(R_T, 0.3 * h), rB: Math.min(R_B, 0.3 * h) };
}
function archY(x: number): number | null {
  for (const a of ARCHES) {
    const d = Math.abs(x - a);
    if (d <= ARCH_R) return TC.tyreR + Math.sqrt(ARCH_R * ARCH_R - d * d);
  }
  return null;
}
const cabin = (x: number) => x < WS_BASE && x > RG_BASE;
const crownAt = (x: number) => (x >= WS_BASE ? CROWN : x <= RG_BASE ? 0.02 : 0);
/** the skin's half width at height y, through the top and bottom rounds */
function skinZ(x: number, y: number): number {
  const b = yB(x), t = yT(x), { rT, rB } = radii(x);
  if (y > t - rT) { const c = hwAt(x, t - rT) - rT, d = y - (t - rT); return c + Math.sqrt(Math.max(0, rT * rT - d * d)); }
  if (y < b + rB) { const c = hwAt(x, b + rB) - rB, d = b + rB - y; return c + Math.sqrt(Math.max(0, rB * rB - d * d)); }
  return hwAt(x, y);
}
/** the bonnet's or boot's top at (x, z) */
function topY(x: number, z: number): number {
  const t = yT(x), { rT } = radii(x);
  const c = hwAt(x, t - rT) - rT;
  return t + crownAt(x) * (1 - Math.min(1, (z / c) ** 2));
}
function inside(x: number, y: number, z: number): boolean {
  if (x < X0 || x > X1) return false;
  const b = yB(x), t = yT(x);
  if (y < b || t - b <= 0) return false;
  const { rT, rB } = radii(x);
  const az = Math.abs(z), yTop = t - rT, yBot = b + rB;
  if (y > yTop) {
    const c = hwAt(x, yTop) - rT;
    if (az <= c) return y <= t + crownAt(x) * (1 - (az / c) ** 2);
    return (az - c) ** 2 + (y - yTop) ** 2 <= rT * rT;
  }
  if (y < yBot) {
    const c = hwAt(x, yBot) - rB;
    if (az <= c) return true;
    return (az - c) ** 2 + (y - yBot) ** 2 <= rB * rB;
  }
  return az <= hwAt(x, y);
}
/** the first point of the body met going from p along d */
function project(p: THREE.Vector3, d: THREE.Vector3): THREE.Vector3 {
  const a = p.clone();
  const step = d.clone().normalize().multiplyScalar(0.004);
  for (let i = 0; i < 300; i++) {
    const b = a.clone().add(step);
    if (inside(b.x, b.y, b.z)) {
      let lo = a, hi = b;
      for (let k = 0; k < 14; k++) {
        const mid = lo.clone().add(hi).multiplyScalar(0.5);
        if (inside(mid.x, mid.y, mid.z)) hi = mid; else lo = mid;
      }
      return lo;
    }
    a.copy(b);
  }
  return a;
}

// ---- the greenhouse -------------------------------------------------------------------------------------------------

function ghFrame(x: number) {
  const t = yT(x), { rT } = radii(x);
  const y0 = t - 0.012;
  const c = hwAt(x, t - rT) - rT, d = y0 - (t - rT);
  const hb = c + Math.sqrt(Math.max(0, rT * rT - d * d)) - 0.006;
  const yr = Math.max(y0 + 1e-4, yR(x));
  const H = yr - y0;
  const hr = hb - 0.19 * clamp01(H / 0.4);
  const rr = Math.min(0.1, 0.4 * H);
  const cr = 0.03 * clamp01(H / 0.3);
  return { y0, hb, yr, hr, rr, cr };
}
function ghTop(x: number, z: number): number {
  const { yr, hr, rr, cr } = ghFrame(x);
  const c = Math.max(1e-3, hr - rr);
  return yr + cr * (1 - Math.min(1, (z / c) ** 2));
}
const NS = 11, NC = 7, NT = 10;
/** a point on the side glass at (x, s), s 0 (belt) .. 1 (the top of the side) */
function ghSide(x: number, s: number): P2 {
  const { y0, hb, yr, hr, rr } = ghFrame(x);
  return [lerp(hb, hr, s * 0.55 + s * s * 0.45), y0 + (yr - rr - y0) * s];
}

type Cls = -1 | 0 | 1 | 2; // none (open: a window that lowers), paint, glass, black
/** the side windows: front door, rear door (x from, x to) */
const SIDE_WIN: P2[] = [[0.62, -0.31], [-0.4, -1.12]];
const FRAME = 0.024;
function sideCls(x: number, k: number, n: number): Cls {
  for (const [a, b] of SIDE_WIN) {
    if (x <= a && x >= b) {
      if (x > a - FRAME || x < b + FRAME || k <= 1 || k >= n) return 2;
      return -1;
    }
  }
  if (x > 0.62 && x < 0.8) return 2; // the black sail under the mirror
  if (x < -0.31 && x > -0.4) return 2; // blacked-out B pillar
  return 0;
}
function topCls(x: number, k: number): Cls {
  if (x > WS_TOP) return x > WS_BASE - 0.03 || x < WS_TOP + 0.05 || k <= 1 ? 2 : 1;
  if (x < RG_TOP) return x > RG_TOP - 0.05 || x < RG_BASE + 0.03 || k <= 1 ? 2 : 1;
  return 0;
}

// ---- geometry builders ----------------------------------------------------------------------------------------------

type SP = { z: number; y: number; s: string; k?: number; n?: number };

function lowerSectionRight(x: number): SP[] {
  const b = yB(x), t = yT(x), { rT, rB } = radii(x);
  const ay = archY(x);
  const yN = ay !== null ? Math.min(ay, t - rT - 0.02) : b + rB;
  const zIn = ay !== null ? hwAt(x, yN) - ARCH_DEPTH : hwAt(x, b + rB);
  const out: SP[] = [];
  const czB = zIn - rB;
  for (let k = 0; k <= 5; k++) out.push({ z: (czB * k) / 5, y: b, s: "G" });
  for (let k = 1; k <= 5; k++) { const a = -Math.PI / 2 + (k / 5) * (Math.PI / 2); out.push({ z: czB + rB * Math.cos(a), y: b + rB + rB * Math.sin(a), s: "F" }); }
  for (let k = 1; k <= 3; k++) out.push({ z: zIn, y: b + rB + ((yN - b - rB) * k) / 3, s: "E" });
  out.push({ z: zIn, y: yN, s: "X" });
  const zOut = hwAt(x, yN);
  for (let k = 1; k <= 3; k++) out.push({ z: zIn + ((zOut - zIn) * k) / 3, y: yN, s: "D" });
  out.push({ z: zOut, y: yN, s: "X" });
  const yTop = t - rT;
  for (let k = 1; k <= 40; k++) { const y = yN + ((yTop - yN) * k) / 40; out.push({ z: hwAt(x, y), y, s: "C" }); }
  const czT = hwAt(x, yTop) - rT;
  for (let k = 1; k <= 6; k++) { const a = (k / 6) * (Math.PI / 2); out.push({ z: czT + rT * Math.cos(a), y: yTop + rT * Math.sin(a), s: "B" }); }
  const cr = crownAt(x);
  for (let k = 1; k <= 8; k++) { const z = czT * (1 - k / 8); out.push({ z, y: t + cr * (1 - (z / czT) ** 2), s: "A" }); }
  return out;
}
function ghSectionRight(x: number): SP[] {
  const { yr, hr, rr, cr } = ghFrame(x);
  const out: SP[] = [];
  for (let k = 0; k <= NS; k++) { const [z, y] = ghSide(x, k / NS); out.push({ z, y, s: "s", k, n: NS }); }
  const cx = hr - rr, cy = yr - rr;
  for (let k = 1; k <= NC; k++) { const a = (k / NC) * (Math.PI / 2); out.push({ z: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a), s: "c" }); }
  const c = Math.max(1e-3, cx);
  for (let k = 1; k <= NT; k++) { const z = cx * (1 - k / NT); out.push({ z, y: yr + cr * (1 - (z / c) ** 2), s: "t", k }); }
  return out;
}
function mirrorLoop(R: SP[]): SP[] {
  const L: SP[] = [];
  for (let k = R.length - 2; k >= 0; k--) {
    const e = R[k + 1]!;
    L.push({ z: -R[k]!.z, y: R[k]!.y, s: e.s, k: e.k, n: e.n });
  }
  return [...R, ...L];
}
function stations(step: number, a: number, b: number, extra: number[]): number[] {
  const xs: number[] = [];
  for (let x = a; x < b - 1e-6; x += step) xs.push(x);
  xs.push(b);
  for (const e of extra) if (e > a && e < b) xs.push(e);
  xs.sort((p, q) => p - q);
  return xs.filter((x, i) => i === 0 || x - xs[i - 1]! > 1e-5);
}
/** a lofted mesh: rows of section loops along x, triangles sorted into material groups (-1 = none) */
function loft(xs: number[], loops: SP[][], group: (xm: number, e: SP) => number, ngroups: number, caps?: { at: number; dir: 1 | -1 }[]): THREE.BufferGeometry {
  const nj = loops[0]!.length;
  const pos: number[] = [], uv: number[] = [];
  xs.forEach((x, i) => {
    for (const p of loops[i]!) { pos.push(x, p.y, p.z); uv.push((x - X0) / (X1 - X0), p.y / 1.6); }
  });
  const idx: number[][] = Array.from({ length: ngroups }, () => []);
  for (let i = 0; i < xs.length - 1; i++) {
    const xm = (xs[i]! + xs[i + 1]!) / 2;
    for (let j = 0; j < nj - 1; j++) {
      const e = loops[i]![j + 1]!;
      const g = group(xm, e);
      if (g < 0) continue;
      const a = i * nj + j, b = a + 1, c = a + nj, d = c + 1;
      idx[g]!.push(a, c, b, b, c, d);
    }
  }
  for (const cap of caps ?? []) {
    const i = cap.at, loopP = loops[i]!, x = xs[i]!;
    let cy = 0;
    for (const p of loopP) cy += p.y;
    cy /= loopP.length;
    const base = pos.length / 3;
    pos.push(x, cy, 0); uv.push((x - X0) / (X1 - X0), cy / 1.6);
    for (const p of loopP) { pos.push(x, p.y, p.z); uv.push((x - X0) / (X1 - X0) + p.z * 0.02, p.y / 1.6); }
    for (let j = 0; j < nj - 1; j++) {
      const p = base + 1 + j, q = p + 1;
      if (cap.dir > 0) idx[0]!.push(base, q, p); else idx[0]!.push(base, p, q);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  const all: number[] = [];
  idx.forEach((list, g) => { geo.addGroup(all.length, list.length, g); for (const v of list) all.push(v); });
  geo.setIndex(all);
  geo.computeVertexNormals();
  return geo;
}
/** a patch on the body (lamps, grille): an oval chart (U, V) at O, projected along D onto the skin */
function projPatch(O: V3, U: V3, V: V3, D: V3, w: number, h: number, o: { n?: number; lift?: (r: number) => number; taper?: number; rings?: number; segs?: number } = {}): THREE.BufferGeometry {
  const n = o.n ?? 4, rings = o.rings ?? 8, segs = o.segs ?? 44, lift = o.lift ?? (() => 0.003), taper = o.taper ?? 0;
  const vo = new THREE.Vector3(...O), vu = new THREE.Vector3(...U).normalize(), vv = new THREE.Vector3(...V).normalize(), vd = new THREE.Vector3(...D).normalize();
  const pos: number[] = [], uv: number[] = [];
  const put = (a: number, b: number, r: number) => {
    const tb = b * (1 + taper * (a / w));
    const s = vo.clone().addScaledVector(vu, a).addScaledVector(vv, tb).addScaledVector(vd, -0.35);
    const p = project(s, vd).addScaledVector(vd, -lift(r));
    pos.push(p.x, p.y, p.z);
    uv.push(a / w + 0.5, b / h + 0.5);
  };
  put(0, 0, 0);
  for (let r = 1; r <= rings; r++) {
    const rr = r / rings;
    for (let k = 0; k < segs; k++) {
      const th = (k / segs) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      put(rr * Math.sign(c) * Math.abs(c) ** (2 / n) * (w / 2), rr * Math.sign(s) * Math.abs(s) ** (2 / n) * (h / 2), rr);
    }
  }
  const idx: number[] = [];
  for (let k = 0; k < segs; k++) idx.push(0, 1 + k, 1 + ((k + 1) % segs));
  for (let r = 1; r < rings; r++) {
    const a0 = 1 + (r - 1) * segs, b0 = 1 + r * segs;
    for (let k = 0; k < segs; k++) {
      const k1 = (k + 1) % segs;
      idx.push(a0 + k, b0 + k, b0 + k1, a0 + k, b0 + k1, a0 + k1);
    }
  }
  const p0 = new THREE.Vector3(pos[0], pos[1], pos[2]);
  const p1 = new THREE.Vector3(pos[3], pos[4], pos[5]);
  const p2 = new THREE.Vector3(pos[6], pos[7], pos[8]);
  const nrm = p1.clone().sub(p0).cross(p2.clone().sub(p0));
  if (nrm.dot(vd) > 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]!; idx[i + 1] = idx[i + 2]!; idx[i + 2] = t; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function tube(pts: V3[], r: number, closed = false, radial = 6, perPt = 6): THREE.TubeGeometry {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, "centripetal");
  return new THREE.TubeGeometry(c, Math.max(8, pts.length * perPt), r, radial, closed);
}
const onSide = (pts: P2[], side: 1 | -1, off = 0.0006): V3[] => pts.map(([x, y]) => [x, y, side * (skinZ(x, y) + off)]);
function sampleLine(a: P2, b: P2, n: number): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)] as P2);
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, n: number): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * (Math.PI / 180); return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as P2; });
}
/** a closed outline with every corner rounded by r (a point's third number overrides r) */
function roundShape(pts: [number, number, number?][], r = 0.02): THREE.Shape {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!, a = pts[(i - 1 + n) % n]!, b = pts[(i + 1) % n]!;
    const rr = p[2] ?? r;
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(rr, da / 2), rb = Math.min(rr, db / 2);
    const pa: P2 = [p[0] + ((a[0] - p[0]) / da) * ra, p[1] + ((a[1] - p[1]) / da) * ra];
    const pb: P2 = [p[0] + ((b[0] - p[0]) / db) * rb, p[1] + ((b[1] - p[1]) / db) * rb];
    if (i === 0) s.moveTo(pa[0], pa[1]); else s.lineTo(pa[0], pa[1]);
    s.quadraticCurveTo(p[0], p[1], pb[0], pb[1]);
  }
  s.closePath();
  return s;
}
/** a side window's glass: the side surface between its frames, `inset` inward */
function paneGeo(a: number, b: number, inset: number): THREE.BufferGeometry {
  const xs = stations(0.02, b + 0.006, a - 0.006, []);
  const NSP = 10, pos: number[] = [], idx: number[] = [];
  for (const x of xs) for (let k = 0; k <= NSP; k++) { const [z, y] = ghSide(x, (0.6 + (NS - 0.4 - 0.6) * (k / NSP)) / NS); pos.push(x, y, z - inset); }
  for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < NSP; k++) {
    const p = i * (NSP + 1) + k, q = p + NSP + 1;
    idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a strip standing in the plane x: from the skin inward by `deep`, between heights y0 and y1 (a door's shut face) */
function shutFace(x: number, y0: number, y1: number, deep: number): THREE.BufferGeometry {
  const N = 16, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) { const y = lerp(y0, y1, i / N), z = skinZ(x, y); pos.push(x, y, z - 0.002, x, y, z - deep); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---- textures -------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, o: { srgb?: boolean; repeat?: P2; offset?: P2; wrapT?: boolean } = {}): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  if (o.srgb ?? true) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (o.repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = o.wrapT === false ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  if (o.offset) t.offset.set(...o.offset);
  texCache.set(key, t);
  return t;
}
const R = (seed: string) => random(`tc-${seed}`);
const TEAL = "#177a80";

/** teal paint, a little sun-faded on top, road dust low down, stone chips */
const paintTex = () => canvasTex("paint", 2048, 1024, (g, w, h) => {
  g.fillStyle = TEAL; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 800; i++) {
    const x = R(`m${i}x`) * w, y = R(`m${i}y`) * h, r = 8 + R(`m${i}r`) * 40;
    g.fillStyle = `rgba(${R(`m${i}c`) > 0.5 ? "10,70,76" : "60,150,150"},0.05)`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // the top (roof, bonnet, boot above v 0.6) faded a touch by the sun
  const top = g.createLinearGradient(0, 0, 0, h * 0.42);
  top.addColorStop(0, "rgba(170,210,205,0.16)"); top.addColorStop(1, "rgba(170,210,205,0)");
  g.fillStyle = top; g.fillRect(0, 0, w, h * 0.42);
  const grd = g.createLinearGradient(0, h, 0, h * 0.5);
  grd.addColorStop(0, "rgba(150,140,118,0.6)"); grd.addColorStop(0.35, "rgba(150,140,118,0.25)"); grd.addColorStop(1, "rgba(150,140,118,0)");
  g.fillStyle = grd; g.fillRect(0, h * 0.5, w, h * 0.5);
  for (let i = 0; i < 1800; i++) {
    const x = R(`s${i}x`) * w, y = h - Math.pow(R(`s${i}y`), 2.2) * h * 0.36, r = 0.6 + R(`s${i}r`) * 2.2;
    g.fillStyle = `rgba(${110 + R(`s${i}c`) * 40},${104 + R(`s${i}c`) * 36},${86 + R(`s${i}c`) * 30},${0.2 + R(`s${i}a`) * 0.35})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 220; i++) {
    const x = R(`c${i}x`) * w, y = h * (0.62 + R(`c${i}y`) * 0.25), r = 0.8 + R(`c${i}r`) * 1.6;
    g.fillStyle = R(`c${i}k`) > 0.5 ? "rgba(222,226,222,0.8)" : "rgba(70,72,70,0.75)";
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
});
const TYRE_PTS: P2[] = [[0.2, -0.094], [0.24, -0.104], [0.28, -0.107], [0.31, -0.101], [0.326, -0.09], [0.333, -0.07], [0.335, -0.04], [0.336, -0.013], [0.336, 0.013], [0.335, 0.04], [0.333, 0.07], [0.326, 0.09], [0.31, 0.101], [0.28, 0.107], [0.24, 0.104], [0.2, 0.094]];
/** tread blocks on the crown, ribbed sidewalls, raised letters on the outer wall */
const tyreTex = () => canvasTex("tyre", 2048, 512, (g, w, h) => {
  const n = TYRE_PTS.length - 1;
  const v2y = (v: number) => (1 - v) * h;
  g.fillStyle = "#1d1d1e"; g.fillRect(0, 0, w, h);
  const t0 = v2y(5 / n), t1 = v2y(10 / n);
  g.fillStyle = "#252526"; g.fillRect(0, t1, w, t0 - t1);
  g.fillStyle = "#0b0b0b";
  for (const f of [0.28, 0.5, 0.72]) g.fillRect(0, t1 + (t0 - t1) * f - 4, w, 8);
  const N = 64;
  for (let i = 0; i < N; i++) {
    const x = (i / N) * w;
    g.strokeStyle = "#0c0c0c"; g.lineWidth = 9;
    g.beginPath(); g.moveTo(x, t1); g.lineTo(x + 12, t1 + (t0 - t1) * 0.28); g.stroke();
    g.beginPath(); g.moveTo(x + 16, t1 + (t0 - t1) * 0.28); g.lineTo(x + 22, t1 + (t0 - t1) * 0.5); g.stroke();
    g.beginPath(); g.moveTo(x + 6, t1 + (t0 - t1) * 0.5); g.lineTo(x + 12, t1 + (t0 - t1) * 0.72); g.stroke();
    g.beginPath(); g.moveTo(x + 14, t1 + (t0 - t1) * 0.72); g.lineTo(x + 26, t0); g.stroke();
  }
  g.fillStyle = "#333334"; for (const v of [2.4 / n, (n - 2.4) / n]) g.fillRect(0, v2y(v) - 2, w, 4);
  // the outer wall's letters (v from 10/n to 1: the top of the canvas)
  const yText = v2y((n - 3.1) / n);
  g.fillStyle = "#e9e6dc"; g.font = "bold 44px sans-serif"; g.textBaseline = "middle"; g.textAlign = "center";
  for (const u of [0.125, 0.625]) g.fillText("S T R A I T S    A / T", u * w, yText);
  for (const u of [0.375, 0.875]) { g.font = "bold 30px sans-serif"; g.fillText("ALL TERRAIN", u * w, yText); g.font = "bold 44px sans-serif"; }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(150,138,112,${0.05 + R(`td${i}`) * 0.1})`; g.fillRect(R(`tx${i}`) * w, R(`ty${i}`) * h, 3, 2); }
}, { srgb: true });
/** seat cloth in warm tan with a fine weave and quilted lines */
const fabricTex = () => canvasTex("fabric", 256, 256, (g, w, h) => {
  g.fillStyle = "#8a6f52"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
    const on = ((x >> 2) + (y >> 2)) % 2 === 0;
    g.fillStyle = on ? "rgba(255,240,210,0.06)" : "rgba(40,20,0,0.08)"; g.fillRect(x, y, 4, 4);
  }
  for (let y = 0; y < h; y += 64) { g.fillStyle = "rgba(40,25,10,0.32)"; g.fillRect(0, y, w, 3); g.fillStyle = "rgba(255,235,200,0.1)"; g.fillRect(0, y + 3, w, 2); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${R(`f${i}c`) > 0.5 ? "255,240,210" : "30,15,0"},0.06)`; g.fillRect(R(`f${i}x`) * w, R(`f${i}y`) * h, 1, 1); }
  for (let i = 0; i < 14; i++) { const x = R(`fs${i}x`) * w, y = R(`fs${i}y`) * h, r = 4 + R(`fs${i}r`) * 14; const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, "rgba(60,40,20,0.14)"); rg.addColorStop(1, "rgba(60,40,20,0)"); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
}, { repeat: [4, 4] });
/** the dash's worn vinyl: grain, sun-faded patches, hairline cracks, scuffs (tiles every half metre) */
const dashTex = () => canvasTex("dash", 512, 512, (g, w, h) => {
  g.fillStyle = "#8a7b64"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${R(`dg${i}`) > 0.5 ? "255,245,225" : "30,20,10"},${0.03 + R(`da${i}`) * 0.04})`; g.fillRect(R(`dx${i}`) * w, R(`dy${i}`) * h, 2, 2); }
  for (let i = 0; i < 18; i++) {
    const x = R(`df${i}x`) * w, y = R(`df${i}y`) * h, r = 30 + R(`df${i}r`) * 90;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, "rgba(190,175,150,0.16)"); rg.addColorStop(1, "rgba(190,175,150,0)");
    g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 16; i++) {
    let x = R(`dc${i}x`) * w, y = R(`dc${i}y`) * h;
    g.strokeStyle = "rgba(35,25,15,0.55)"; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(x, y);
    const n = 4 + Math.floor(R(`dc${i}n`) * 6);
    for (let k = 0; k < n; k++) { x += (R(`dc${i}${k}a`) - 0.3) * 22; y += (R(`dc${i}${k}b`) - 0.5) * 14; g.lineTo(x, y); }
    g.stroke();
    g.strokeStyle = "rgba(210,195,170,0.25)"; g.lineWidth = 1; g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = R(`ds${i}x`) * w, y = R(`ds${i}y`) * h;
    g.strokeStyle = `rgba(200,188,165,${0.12 + R(`ds${i}a`) * 0.15})`; g.lineWidth = 1 + R(`ds${i}w`) * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + R(`ds${i}l`) * 24, y + (R(`ds${i}d`) - 0.5) * 8); g.stroke();
  }
}, { repeat: [2, 2] });
/** the door cards: carpet strip low, vinyl with a stitched line and scuffs at the kick area (v is height y 0.28..0.98) */
const cardTex = () => canvasTex("card", 512, 512, (g, w, h) => {
  const yv = (y: number) => h * (1 - (y - 0.28) / 0.7);
  g.fillStyle = "#a08d72"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${R(`cg${i}`) > 0.5 ? "255,245,225" : "40,25,10"},0.04)`; g.fillRect(R(`cx${i}`) * w, R(`cy${i}`) * h, 2, 2); }
  g.fillStyle = "#5b4d3e"; g.fillRect(0, yv(0.44), w, h - yv(0.44));
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${R(`cc${i}`) > 0.5 ? "120,105,85" : "40,30,20"},0.5)`; g.fillRect(R(`ca${i}`) * w, yv(0.44) + R(`cb${i}`) * (h - yv(0.44)), 2, 2); }
  g.fillStyle = "#7a6a56"; g.fillRect(0, yv(0.455), w, 8);
  for (let x = 0; x < w; x += 12) { g.fillStyle = "rgba(60,45,30,0.6)"; g.fillRect(x, yv(0.8), 7, 2); }
  g.fillStyle = "rgba(255,245,225,0.1)"; g.fillRect(0, yv(0.8) + 3, w, 2);
  for (let i = 0; i < 30; i++) { const x = R(`ck${i}x`) * w, y = yv(0.46 + R(`ck${i}y`) * 0.1); g.strokeStyle = "rgba(50,40,30,0.3)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20, y + (R(`ck${i}d`) - 0.5) * 10); g.stroke(); }
}, { repeat: [1 / 0.6, 1 / 0.7], offset: [0, -0.28 / 0.7] });
const dialTex = (key: string, label: string, ticks: number) => canvasTex(key, 256, 256, (g, w) => {
  const c = w / 2;
  g.fillStyle = "#111214"; g.fillRect(0, 0, w, w);
  const rg = g.createRadialGradient(c, c, 10, c, c, c); rg.addColorStop(0, "#22252a"); rg.addColorStop(1, "#0c0d0f");
  g.fillStyle = rg; g.beginPath(); g.arc(c, c, c - 4, 0, Math.PI * 2); g.fill();
  for (let i = 0; i <= ticks * 2; i++) {
    const a = (-225 + (270 * i) / (ticks * 2)) * (Math.PI / 180), big = i % 2 === 0;
    const r0 = c * (big ? 0.72 : 0.8), r1 = c * 0.9;
    g.strokeStyle = i > ticks * 1.6 && label === "RPM" ? "#e0433a" : "#f1ede2"; g.lineWidth = big ? 5 : 2.5;
    g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke();
  }
  g.fillStyle = "#d9d4c6"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(label, c, c * 1.45);
  g.strokeStyle = "#8c9096"; g.lineWidth = 6; g.beginPath(); g.arc(c, c, c - 5, 0, Math.PI * 2); g.stroke();
});
const radioTex = () => canvasTex("radio", 512, 160, (g, w, h) => {
  g.fillStyle = "#1a1b1d"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#0b2a22"; g.fillRect(w * 0.3, h * 0.2, w * 0.4, h * 0.34);
  g.fillStyle = "#5dffc0"; g.font = "bold 34px monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FM  ST", w * 0.5, h * 0.37);
  for (let i = 0; i < 6; i++) { g.fillStyle = "#3b3d41"; g.fillRect(w * (0.3 + i * 0.068), h * 0.66, w * 0.055, h * 0.18); }
  g.strokeStyle = "#55585d"; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
});
const grilleTex = () => canvasTex("grille", 512, 128, (g, w, h) => {
  g.fillStyle = "#08090a"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) {
    const y = h * (0.12 + i * 0.19), cg = g.createLinearGradient(0, y, 0, y + h * 0.09);
    cg.addColorStop(0, "#f3f5f7"); cg.addColorStop(0.5, "#8a9097"); cg.addColorStop(1, "#d5d9de");
    g.fillStyle = cg; g.fillRect(0, y, w, h * 0.085);
  }
  for (let x = w * 0.1; x < w; x += w * 0.1) { g.fillStyle = "#15171a"; g.fillRect(x, 0, 5, h); }
  g.strokeStyle = "#dfe3e7"; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
});
const headTex = () => canvasTex("head", 512, 256, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#4a4f56"); bg.addColorStop(1, "#1a1c20");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (const [u, r] of [[0.33, 0.36], [0.62, 0.3]] as P2[]) {
    const cx = u * w, cy = h * 0.5, rad = r * h;
    const rg = g.createRadialGradient(cx - rad * 0.2, cy - rad * 0.25, rad * 0.05, cx, cy, rad);
    rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.4, "#cdd3da"); rg.addColorStop(0.8, "#727982"); rg.addColorStop(1, "#2b2f34");
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e9f1fa"; g.beginPath(); g.arc(cx, cy, rad * 0.32, 0, Math.PI * 2); g.fill();
  }
  // the amber corner (the indicator is its own glowing lens over it)
  g.fillStyle = "#b8721c"; g.fillRect(w * 0.82, 0, w * 0.18, h);
  g.strokeStyle = "#0b0c0d"; g.lineWidth = 12; g.strokeRect(0, 0, w, h);
});
const tailTex = () => canvasTex("tail", 512, 192, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#c0151b"); bg.addColorStop(1, "#7a0b10");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 14) { g.fillStyle = "rgba(255,120,110,0.14)"; g.fillRect(x, 0, 6, h); }
  g.fillStyle = "#e8e6e2"; g.fillRect(w * 0.08, h * 0.15, w * 0.2, h * 0.7);
  g.fillStyle = "#c27512"; g.fillRect(w * 0.72, h * 0.15, w * 0.2, h * 0.7);
  g.strokeStyle = "#2a0506"; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
});
/** a US-style plate with letters only: the state at the top, D A V E in the middle */
const plateTex = () => canvasTex("plate", 512, 256, (g, w, h) => {
  g.fillStyle = "#f4f2ea"; g.fillRect(0, 0, w, h);
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "rgba(120,170,220,0.35)"); sky.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "#1f3b6e"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("MICHIGAN", w / 2, h * 0.17);
  g.font = "bold 124px sans-serif"; g.fillText("DAVE", w / 2, h * 0.58);
  g.font = "bold 24px sans-serif"; g.fillText("GREAT LAKES STATE", w / 2, h * 0.9);
  g.strokeStyle = "#1f3b6e"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  for (const [x, y] of [[0.2, 0.17], [0.8, 0.17]] as P2[]) { g.fillStyle = "#9aa0a6"; g.beginPath(); g.arc(x * w, y * h, 10, 0, Math.PI * 2); g.fill(); }
});
const treeTex = () => canvasTex("tree", 128, 192, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const tree = (col: string, inset: number) => {
    g.fillStyle = col; g.beginPath();
    const pts: P2[] = [[0.5, 0.04], [0.68, 0.24], [0.6, 0.24], [0.8, 0.46], [0.68, 0.46], [0.92, 0.72], [0.56, 0.72], [0.56, 0.84], [0.44, 0.84], [0.44, 0.72], [0.08, 0.72], [0.32, 0.46], [0.2, 0.46], [0.4, 0.24], [0.32, 0.24]];
    pts.forEach(([x, y], i) => { const px = lerp(w * 0.5, x * w, 1 - inset), py = lerp(h * 0.45, y * h, 1 - inset); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
    g.closePath(); g.fill();
  };
  tree("#1f5a26", 0); tree("#5f9e37", 0.08);
  g.fillStyle = "rgba(255,255,220,0.25)"; for (let i = 0; i < 60; i++) g.fillRect(R(`tr${i}x`) * w, R(`tr${i}y`) * h * 0.7, 2, 2);
  g.fillStyle = "#e9e6d6"; g.beginPath(); g.arc(w * 0.5, h * 0.1, 4, 0, Math.PI * 2); g.fill();
});
const noteTex = () => canvasTex("note", 128, 128, (g, w, h) => {
  g.fillStyle = "#f4dd5c"; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(0, 0, w, 16);
  g.strokeStyle = "#2c3a7a"; g.lineWidth = 3;
  for (let i = 0; i < 3; i++) { g.beginPath(); let x = 14; const y = 40 + i * 24; g.moveTo(x, y); while (x < w - 20 - i * 18) { x += 8; g.lineTo(x, y + (R(`n${i}${x}`) - 0.5) * 8); } g.stroke(); }
});
const speakerTex = () => canvasTex("speaker", 128, 128, (g, w) => {
  g.fillStyle = "#2b2a28"; g.fillRect(0, 0, w, w);
  for (let y = 4; y < w; y += 8) for (let x = 4 + ((y / 8) % 2) * 4; x < w; x += 8) { g.fillStyle = "#0d0d0c"; g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill(); }
});

// ---- materials ------------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function cached<M extends THREE.Material>(key: string, make: () => M): M {
  const hit = matCache.get(key);
  if (hit) return hit as M;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (key: string, color: string, rough: number, metal = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  cached(key, () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra })));
const glow = (key: string, color: string, emissive: string, level: number) => {
  const q = Math.round(clamp01(level) * 10) / 10;
  return cached(`${key}${q}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, emissive, emissiveIntensity: 0.05 + q * 2.2 }));
};
const M = {
  paint: () => cached("paint", () => finish(new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: paintTex(), roughness: 0.34, metalness: 0.15, clearcoat: 0.85, clearcoatRoughness: 0.1 }), "paint")),
  paintSolid: () => cached("paintS", () => finish(new THREE.MeshPhysicalMaterial({ color: TEAL, roughness: 0.34, metalness: 0.15, clearcoat: 0.85, clearcoatRoughness: 0.1 }), "paint")),
  glass: () => cached("glass", () => new THREE.MeshPhysicalMaterial({ color: "#5d7680", roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.3, clearcoat: 1 })),
  trim: () => std("trim", "#121314", 0.42, 0.1),
  rubberSeal: () => std("seal", "#0d0d0e", 0.7, 0),
  liner: () => std("liner", "#161617", 0.9, 0),
  under: () => std("under", "#2b2b2a", 0.85, 0.2),
  inner: () => cached("inner", () => finish(new THREE.MeshStandardMaterial({ color: "#6f6352", roughness: 0.85, side: THREE.BackSide }))),
  headliner: () => cached("headliner", () => finish(new THREE.MeshStandardMaterial({ color: "#c9bea9", roughness: 0.95, side: THREE.BackSide }))),
  pillarIn: () => cached("pillarIn", () => finish(new THREE.MeshStandardMaterial({ color: "#8c7f6a", roughness: 0.8, side: THREE.BackSide }))),
  hidden: () => cached("hidden", () => new THREE.MeshBasicMaterial({ visible: false })),
  rubber: () => cached("rubber", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: tyreTex(), bumpMap: tyreTex(), bumpScale: 2, roughness: 0.9 }), "rubber")),
  alloy: () => std("alloy", "#c4c8cc", 0.28, 0.9),
  alloyDark: () => std("alloyDark", "#5d6166", 0.45, 0.7),
  disc: () => std("disc", "#a9a6a0", 0.32, 0.85),
  caliper: () => std("caliper", "#4a4a4c", 0.5, 0.5),
  chrome: () => std("chrome", "#e4e8ec", 0.08, 1),
  steel: () => std("steel", "#8f8c87", 0.42, 0.85),
  head: () => cached("head", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: headTex(), roughness: 0.1, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03 })),
  tail: () => cached("tail", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: tailTex(), roughness: 0.15, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, emissive: "#ff2a1a", emissiveMap: tailTex(), emissiveIntensity: 0.18 })),
  grille: () => cached("grille", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: grilleTex(), roughness: 0.25, metalness: 0.6 }))),
  plate: () => cached("plate", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: plateTex(), roughness: 0.45, metalness: 0.15 }))),
  mirror: () => std("mirror", "#cfd8df", 0.03, 1),
  dash: () => cached("dash", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: dashTex(), roughness: 0.78 }), "plastic")),
  dashDark: () => std("dashDark", "#4f463a", 0.72, 0),
  tan: () => std("tan", "#a08d72", 0.75, 0),
  card: () => cached("card", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: cardTex(), roughness: 0.8 }), "plastic")),
  plastic: () => std("plastic", "#24221f", 0.62, 0),
  seat: () => cached("seat", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: fabricTex(), roughness: 0.97 })),
  seatDark: () => std("seatDark", "#5e4a36", 0.92, 0),
  carpet: () => std("carpet", "#4a3f33", 0.99, 0),
  belt: () => std("belt", "#3a3631", 0.8, 0),
  leather: () => std("leather", "#2e2924", 0.55, 0),
  needle: () => cached("needle", () => new THREE.MeshStandardMaterial({ color: "#ff5a2a", emissive: "#ff4a1a", emissiveIntensity: 0.8, roughness: 0.4 })),
  speedo: () => cached("speedo", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: dialTex("speedo", "MPH", 8), emissive: "#ffffff", emissiveMap: dialTex("speedo", "MPH", 8), emissiveIntensity: 0.25, roughness: 0.4 })),
  tacho: () => cached("tacho", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: dialTex("tacho", "RPM", 7), emissive: "#ffffff", emissiveMap: dialTex("tacho", "RPM", 7), emissiveIntensity: 0.25, roughness: 0.4 })),
  dialGlass: () => cached("dialGlass", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false, clearcoat: 1 })),
  radio: () => cached("radio", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: radioTex(), emissive: "#ffffff", emissiveMap: radioTex(), emissiveIntensity: 0.15, roughness: 0.5 })),
  tree: () => cached("tree", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: treeTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 })),
  string: () => std("string", "#e8e2cf", 0.9, 0),
  note: () => cached("note", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: noteTex(), roughness: 0.9, side: THREE.DoubleSide })),
  speaker: () => cached("speaker", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: speakerTex(), roughness: 0.85 })),
  cup: () => std("cup", "#f1ede4", 0.6, 0),
  sleeve: () => std("sleeve", "#8a5a33", 0.9, 0),
  compass: () => cached("compass", () => new THREE.MeshPhysicalMaterial({ color: "#1b1c1f", roughness: 0.05, transmission: 0, clearcoat: 1, metalness: 0.2 })),
};

// ---- key points (modelling frame: nose +x, right +z) ----------------------------------------------------------------

const EYE_L: V3 = [-0.48, 1.18, -0.38];
const WHEEL_C: V3 = [-0.06, 0.93, -0.38];
const WHEEL_AXIS = new THREE.Vector3(-0.9, 0.44, 0).normalize(); // toward the driver
const WHEEL_R = 0.19;
const MIRROR_C: V3 = [-0.035, 1.315, 0];
const MIRROR_W = 0.27, MIRROR_H = 0.075;
const mirrorNormal = (() => {
  const c = new THREE.Vector3(...MIRROR_C);
  const toEye = new THREE.Vector3(...EYE_L).sub(c).normalize();
  const toBack = new THREE.Vector3(-1.5, 1.1, 0).sub(c).normalize();
  return toEye.add(toBack).normalize();
})();
const mirrorQuat = (() => {
  const n = mirrorNormal.clone();
  const up = new THREE.Vector3(0, 1, 0);
  const x = up.clone().cross(n).normalize(); // driver's right as seen in the glass... (up x n)
  const y = n.clone().cross(x).normalize();
  const m = new THREE.Matrix4().makeBasis(x, y, n);
  return new THREE.Quaternion().setFromRotationMatrix(m);
})();
const wheelQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), WHEEL_AXIS);
/** the passenger's door pull handle (on the front right door card), at doorR = 0 */
const HANDLE_R: V3 = [0.07, 0.715, 0.735];
const SEAT_Z = 0.38;

const wv = (v: THREE.Vector3): V3 => W([v.x, v.y, v.z]);
const wheelGrip = (a: number): V3 => {
  const p = new THREE.Vector3(Math.cos(a) * WHEEL_R, Math.sin(a) * WHEEL_R, 0).applyQuaternion(wheelQuat).add(new THREE.Vector3(...WHEEL_C));
  return wv(p);
};

/** Points for placing people and cameras, in the car's axes (nose -z, driver's side -x, ground y = 0), at rest (no
 * bounce, doors shut). Seats are the hip (H) point on the cushion; a sitter faces -z. */
export const CARPT = {
  seatDriver: W([-0.42, 0.52, -SEAT_Z]),
  seatPassenger: W([-0.42, 0.52, SEAT_Z]),
  seatBack: W([-1.2, 0.5, 0]),
  seatBackLeft: W([-1.2, 0.5, -0.4]),
  seatBackRight: W([-1.2, 0.5, 0.4]),
  /** the driver's eyes (look toward -z for the road; the mirror is up and to the right) */
  eyeDriver: W(EYE_L),
  eyePassenger: W([-0.48, 1.16, SEAT_Z]),
  /** a back-seat viewpoint between the two rear seats, a little raised: sees both men, the dash and the freshener */
  eyeBack: W([-1.25, 1.2, 0.05]),
  /** the rear-view mirror's glass: centre, unit normal (toward the driver's eyes and the rear window), up, size */
  mirror: { at: W(MIRROR_C), normal: wv(mirrorNormal), up: wv(new THREE.Vector3(0, 1, 0).applyQuaternion(mirrorQuat)), w: MIRROR_W, h: MIRROR_H },
  /** the steering wheel: centre, axis toward the driver, rim radius, the 10-to-2 grips (left, right hand) at steer 0 */
  wheel: { at: W(WHEEL_C), axis: wv(WHEEL_AXIS), r: WHEEL_R, gripL: wheelGrip(Math.PI * 0.8), gripR: wheelGrip(Math.PI * 0.2) },
  /** the speedometer's face centre */
  speedo: W([0.445, 0.9, -0.31]),
  /** the passenger's door pull handle inside (where a fist holds it), and the outside handle of that door */
  doorHandleR: W(HANDLE_R),
  doorHandleOutR: W([-0.2, 0.9, 0.91]),
  /** the front door windows' openings (centre of the glass when up): Dave leans out of windowL */
  windowL: W([0.18, 1.15, -0.86]),
  windowR: W([0.18, 1.15, 0.86]),
  /** the front right tyre: where it touches the road, and its centre (outer face toward +x) */
  tyreFR: W([TC.frontAxle, 0, TC.track / 2]),
  tyreFRCentre: W([TC.frontAxle, TC.tyreR, TC.track / 2]),
  /** the air freshener's string top (it hangs 0.13 m below) */
  freshener: W([-0.03, 1.28, 0.05]),
  /** the door hinge of the front right door (a vertical axis) */
  hingeR: W([DOOR_F, 0.6, 0.9]),
};

// ---- geometry (built once) ------------------------------------------------------------------------------------------

type Geo = ReturnType<typeof buildGeo>;
let GEO: Geo | null = null;
const geo = () => (GEO ??= buildGeo());

const isDoorR = (xm: number, s: string, z: number) => z > 0 && xm < DOOR_F && xm > DOOR_R && (s === "C" || s === "B");

function buildGeo() {
  const archEdges = ARCHES.flatMap((a) => [a - ARCH_R - 0.0015, a - ARCH_R, a + ARCH_R, a + ARCH_R + 0.0015]);
  const xs = stations(0.02, X0, X1, [...archEdges, WS_BASE, RG_BASE, DOOR_F, DOOR_R]);
  const lowerLoops = xs.map((x) => mirrorLoop(lowerSectionRight(x)));
  const lowerGroup = (xm: number, e: SP) => {
    if (e.s === "X") return -1;
    if (e.s === "G") return 2;
    if (e.s === "A" && cabin(xm)) return -1;
    if (isDoorR(xm, e.s, e.z)) return -1;
    if (e.s === "D" || e.s === "E") return 1;
    return 0;
  };
  const lower = loft(xs, lowerLoops, lowerGroup, 3, [{ at: 0, dir: -1 }, { at: xs.length - 1, dir: 1 }]);
  const door = loft(xs, lowerLoops, (xm, e) => (isDoorR(xm, e.s, e.z) ? 0 : -1), 1);
  const winEdges = SIDE_WIN.flatMap(([a, b]) => [a, a - FRAME, b, b + FRAME]);
  const gx = stations(0.012, RG_BASE, WS_BASE, [...winEdges, 0.8, -0.4, WS_TOP, WS_TOP + 0.05, RG_TOP, RG_TOP - 0.05, RG_BASE + 0.03, WS_BASE - 0.03]);
  const ghLoops = gx.map((x) => mirrorLoop(ghSectionRight(x)));
  const green = loft(gx, ghLoops, (xm, e) => {
    if (e.s === "s") return sideCls(xm, e.k ?? 0, e.n ?? NS);
    if (e.s === "t") return topCls(xm, e.k ?? 0);
    return 0;
  }, 3);
  const panes = SIDE_WIN.map(([a, b]) => paneGeo(a, b, 0.012));

  // seams: doors (with the rear door's cut round the arch), bonnet, boot, bumpers, fuel flap
  const doorSeamR: P2[][] = [
    [[DOOR_F, 0.955], [DOOR_F + 0.01, 0.75], [DOOR_F, 0.3]],
    [[DOOR_R + 0.005, 0.99], [DOOR_R, 0.7], [DOOR_R, 0.28]],
  ];
  const bodySeams: P2[][] = [
    sampleLine([DOOR_F, 0.285], [-0.93, 0.285], 14),
    [[RDOOR_R, 1.01], [RDOOR_R - 0.005, 0.85], [RDOOR_R + 0.01, 0.75], ...arc(TC.rearAxle, TC.tyreR, ARCH_R + 0.03, 62, 8, 7)],
    [...arc(TC.frontAxle, TC.tyreR, ARCH_R + 0.03, 20, 0, 2), [1.82, 0.52], [1.86, 0.53]],
    [...arc(TC.rearAxle, TC.tyreR, ARCH_R + 0.03, 160, 180, 2), [-1.78, 0.55], [-1.84, 0.56]],
  ];
  const seams: THREE.BufferGeometry[] = [];
  for (const side of [1, -1] as const) {
    for (const l of bodySeams) seams.push(tube(onSide(l, side), 0.0028));
    if (side < 0) for (const l of doorSeamR) seams.push(tube(onSide(l, side), 0.0028));
  }
  const doorSeams = doorSeamR.map((l) => tube(onSide(l, 1, 0.0016), 0.0028));
  // the bumper lines across the nose and the tail
  const across = (x: number, y: number, off: number) => {
    const pts: V3[] = [];
    const z0 = skinZ(x, y);
    for (let i = 0; i <= 16; i++) { const z = lerp(-z0, z0, i / 16); const p = project(new THREE.Vector3(x + off * 0.5, y, z), new THREE.Vector3(-Math.sign(off), 0, 0)); pts.push([p.x + Math.sign(off) * 0.001, p.y, p.z]); }
    return tube(pts, 0.0028);
  };
  seams.push(across(2.28, 0.53, 1), across(-2.28, 0.56, -1));
  const lidC = (x: number) => hwAt(x, yT(x) - radii(x).rT) - radii(x).rT - 0.02;
  const bf: V3[] = [];
  for (let i = 0; i <= 16; i++) { const z = lerp(-lidC(2.18), lidC(2.18), i / 16); bf.push([2.18, topY(2.18, z) + 0.0008, z]); }
  seams.push(tube(bf, 0.0028));
  const bb: V3[] = [];
  for (let i = 0; i <= 16; i++) { const z = lerp(-lidC(1.0), lidC(1.0), i / 16); bb.push([WS_BASE + 0.08, topY(WS_BASE + 0.08, z) + 0.0008, z]); }
  seams.push(tube(bb, 0.0028));
  for (const s of [1, -1]) {
    const pts: V3[] = [];
    for (let x = 2.18; x >= WS_BASE + 0.08 - 1e-6; x -= 0.04) { const z = s * lidC(x); pts.push([x, topY(x, z) + 0.0008, z]); }
    seams.push(tube(pts, 0.0028, false, 6, 2));
    const bt: V3[] = [];
    for (let x = RG_BASE - 0.04; x >= -2.25; x -= 0.04) { const z = s * lidC(x); bt.push([x, topY(x, z) + 0.0008, z]); }
    seams.push(tube(bt, 0.0028, false, 6, 2));
  }
  const bk: V3[] = [];
  for (let i = 0; i <= 16; i++) { const z = lerp(-lidC(RG_BASE - 0.04), lidC(RG_BASE - 0.04), i / 16); bk.push([RG_BASE - 0.04, topY(RG_BASE - 0.04, z) + 0.0008, z]); }
  seams.push(tube(bk, 0.0028));
  seams.push(tube([[X0 - 0.001, 0.75, -0.52], [X0 - 0.001, 0.75, 0.52]], 0.0028));
  const flapPts: V3[] = [];
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x = -1.72 + Math.sign(c) * Math.abs(c) ** 0.5 * 0.07, y = 0.88 + Math.sign(s) * Math.abs(s) ** 0.5 * 0.06;
    flapPts.push([x, y, -(skinZ(x, y) + 0.0008)]);
  }
  seams.push(tube(flapPts, 0.0024, true, 5, 3));

  // brightwork and rubbing strips
  const beltLine = (s: 1 | -1) => tube(Array.from({ length: 30 }, (_, i) => { const x = lerp(WS_BASE - 0.05, RG_BASE + 0.05, i / 29), fr = ghFrame(x); return [x, fr.y0 + 0.008, s * (fr.hb + 0.004)] as V3; }), 0.0075, false, 8, 3);
  const belts = [beltLine(1), beltLine(-1)];
  const rub = (s: 1 | -1, a: number, b: number) => tube(onSide(sampleLine([a, 0.6], [b, 0.6], 12), s, 0.008), 0.014, false, 8, 3);
  const rubs = [rub(-1, DOOR_F - 0.02, DOOR_R + 0.01), rub(-1, DOOR_R - 0.01, -0.93), rub(1, DOOR_R - 0.01, -0.93)];
  const rubDoor = rub(1, DOOR_F - 0.02, DOOR_R + 0.01);
  const bumperStrip = (x: number, y: number, dir: 1 | -1) => {
    const pts: V3[] = [];
    const xs2 = dir > 0 ? [1.95, 2.1, 2.2, 2.26] : [-1.95, -2.1, -2.2, -2.26];
    for (const xx of xs2) pts.push([xx, y, -(skinZ(xx, y) + 0.008)]);
    const z0 = skinZ(x, y) - 0.05;
    for (let i = 0; i <= 10; i++) { const z = lerp(-z0, z0, i / 10); const p = project(new THREE.Vector3(x + dir * 0.4, y, z), new THREE.Vector3(-dir, 0, 0)); pts.push([p.x + dir * 0.008, p.y, p.z]); }
    for (const xx of [...xs2].reverse()) pts.push([xx, y, skinZ(xx, y) + 0.008]);
    return tube(pts, 0.016, false, 8, 3);
  };
  const bumpers = [bumperStrip(2.29, 0.45, 1), bumperStrip(-2.29, 0.5, -1)];

  // lamps, grille
  const hl = (s: 1 | -1) => projPatch([2.22, 0.73, s * 0.6], [-0.28, 0.03, s * 0.96], [0.3, 0.95, 0], [-0.94, -0.18, -s * 0.3], 0.38, 0.15, { n: 4, taper: 0.25, lift: (r) => 0.004 + 0.008 * (1 - r * r) });
  const ind = (s: 1 | -1) => projPatch([2.1, 0.75, s * 0.78], [-0.6, 0.0, s * 0.8], [0.2, 0.98, 0], [-0.6, -0.1, -s * 0.8], 0.1, 0.1, { n: 3, lift: (r) => 0.011 + 0.004 * (1 - r * r), rings: 4, segs: 28 });
  const tl = (s: 1 | -1) => projPatch([-2.26, 0.84, s * 0.6], [0.3, 0, s * 0.95], [0, 1, 0], [0.95, 0, -s * 0.3], 0.44, 0.15, { n: 5, lift: (r) => 0.004 + 0.006 * (1 - r * r) });
  const grille = projPatch([2.3, 0.665, 0], [0, 0, 1], [0.3, 0.95, 0], [-1, -0.25, 0], 0.76, 0.15, { n: 6, lift: () => 0.004, rings: 6, segs: 48 });
  const valance = projPatch([2.3, 0.355, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0], 1.1, 0.06, { n: 6, lift: () => 0.004, rings: 4, segs: 48 });
  const repeater = (s: 1 | -1) => projPatch([1.78, 0.7, s * 1.2], [s, 0, 0], [0, 1, 0], [0, 0, -s], 0.07, 0.024, { n: 2.5, lift: () => 0.003, rings: 3, segs: 24 });
  const cowl = projPatch([WS_BASE + 0.035, 1.3, 0], [0, 0, 1], [1, 0, 0], [0, -1, 0], 1.45, 0.06, { n: 8, lift: () => 0.002, rings: 3, segs: 48 });
  const dish = (x: number, side: 1 | -1) => projPatch([x, 0.895, side * 1.2], [side, 0, 0], [0, 1, 0], [0, 0, -side], 0.14, 0.055, { n: 2.4, lift: () => 0.0012, rings: 3, segs: 28 });

  // wheels: tyre, 6-spoke rim, nuts, cap, disc
  const tyre = new THREE.LatheGeometry(TYRE_PTS.map(([r, a]) => new THREE.Vector2(r, a)), 80).rotateX(Math.PI / 2);
  const face = new THREE.Shape();
  face.absarc(0, 0, 0.19, 0, Math.PI * 2, false);
  for (let k = 0; k < 6; k++) {
    const ph = (k / 6) * Math.PI * 2 + Math.PI / 6, hw = 0.36;
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.168, ph - hw, ph + hw, false);
    hole.absarc(0, 0, 0.07, ph + hw - 0.1, ph - hw + 0.1, true);
    hole.closePath();
    face.holes.push(hole);
  }
  const rimFace = bevelExtrude(face, 0.03, 0.007, 3, 36);
  const barrel = new THREE.CylinderGeometry(0.196, 0.196, 0.17, 48, 1, true).rotateX(Math.PI / 2);
  const lip = new THREE.TorusGeometry(0.193, 0.008, 8, 64);
  const hubCap = new THREE.LatheGeometry([new THREE.Vector2(0, 0.024), new THREE.Vector2(0.025, 0.021), new THREE.Vector2(0.042, 0.01), new THREE.Vector2(0.05, 0)], 28).rotateX(Math.PI / 2);
  const nut = new THREE.CylinderGeometry(0.01, 0.01, 0.022, 6).rotateX(Math.PI / 2);
  const disc = new THREE.CylinderGeometry(0.15, 0.15, 0.022, 48).rotateX(Math.PI / 2);

  // the dash: a deep top under the windscreen, a rounded brow, the face falling to the footwell
  const dash = bevelExtrude(roundShape([[0.9, 0.955, 0.01], [0.56, 0.962, 0.06], [0.47, 0.935, 0.04], [0.455, 0.86, 0.03], [0.47, 0.66, 0.05], [0.58, 0.5, 0.06], [0.9, 0.46, 0.02]]), 1.58, 0.02, 3, 10);
  const binnacle = bevelExtrude(roundShape([[0.62, 0.96, 0.02], [0.5, 1.0, 0.03], [0.425, 0.985, 0.012], [0.43, 0.955, 0.01], [0.5, 0.965, 0.01]]), 0.46, 0.012, 2, 8);
  const stack = bevelExtrude(roundShape([[0.5, 0.88, 0.02], [0.445, 0.87, 0.02], [0.44, 0.56, 0.03], [0.52, 0.42, 0.04], [0.62, 0.42, 0.02]]), 0.32, 0.015, 2, 8);
  const dashSeam = tube(Array.from({ length: 13 }, (_, i) => [0.515, 0.961, lerp(-0.76, 0.76, i / 12)] as V3), 0.0022, false, 5, 2);
  const glovebox = tube(([[0.458, 0.8, 0.2], [0.458, 0.8, 0.62], [0.466, 0.66, 0.62], [0.466, 0.66, 0.2]] as V3[]), 0.0025, true, 5, 8);
  // front seats (modelled for either side, centred on z), the rear bench
  const seatShape = roundShape([[-0.08, 0.34, 0.03], [-0.05, 0.49, 0.04], [-0.11, 0.54, 0.05], [-0.5, 0.52, 0.04], [-0.58, 0.57, 0.05], [-0.69, 1.08, 0.05], [-0.73, 1.15, 0.05], [-0.81, 1.13, 0.04], [-0.82, 1.0, 0.04], [-0.72, 0.42, 0.04], [-0.64, 0.34, 0.03]]);
  const seat = bevelExtrude(seatShape, 0.44, 0.035, 3, 10);
  const bolster = bevelExtrude(seatShape, 0.07, 0.03, 3, 10);
  const cushion = bevelExtrude(roundShape([[-0.86, 0.33, 0.03], [-0.83, 0.47, 0.04], [-0.88, 0.51, 0.04], [-1.3, 0.5, 0.04], [-1.38, 0.44, 0.03], [-1.38, 0.32, 0.02]]), 1.2, 0.035, 3, 10);
  const bench = bevelExtrude(roundShape([[-1.32, 0.44, 0.03], [-1.34, 0.52, 0.04], [-1.42, 1.0, 0.05], [-1.47, 1.05, 0.04], [-1.56, 1.03, 0.03], [-1.55, 0.94, 0.03], [-1.48, 0.44, 0.03]]), 1.36, 0.04, 3, 10);
  const seatSeams = [-0.13, 0.13].map((z) => tube([[-0.06, 0.5, z], [-0.11, 0.545, z], [-0.5, 0.527, z], [-0.585, 0.58, z], [-0.69, 1.09, z]], 0.004, false, 5, 6));
  const benchSeams = [-0.55, -0.2, 0.2, 0.55].map((z) => tube([[-0.84, 0.48, z], [-0.88, 0.515, z], [-1.3, 0.505, z], [-1.34, 0.53, z], [-1.42, 1.01, z], [-1.47, 1.055, z]], 0.004, false, 5, 6));
  const headrest = new RoundedBoxGeometry(0.09, 0.17, 0.26, 4, 0.04);
  // door cards: front (x from DOOR_R to the dash) and rear (notched over the arch)
  const cardF = bevelExtrude(roundShape([[DOOR_R + 0.02, 0.3], [0.86, 0.3], [0.86, 0.94], [DOOR_R + 0.02, 0.96]], 0.03), 0.035, 0.01, 2, 6);
  const cardR = bevelExtrude(roundShape([[-0.94, 0.3], [DOOR_R - 0.02, 0.3], [DOOR_R - 0.02, 0.97], [RDOOR_R + 0.03, 0.99], [RDOOR_R + 0.03, 0.78], [-0.94, 0.76]], 0.03), 0.035, 0.01, 2, 6);
  const armrest = new RoundedBoxGeometry(0.38, 0.055, 0.085, 4, 0.02);
  const pull = tube([[-0.02, 0.705, 0.745], [0.0, 0.73, 0.725], [0.07, 0.742, 0.718], [0.14, 0.73, 0.725], [0.16, 0.705, 0.745]], 0.012, false, 8, 6);
  const shut = [shutFace(DOOR_F - 0.004, 0.3, 0.95, 0.11), shutFace(DOOR_R + 0.004, 0.28, 0.98, 0.11)];
  // the steering wheel (axis +z), the freshener's string
  const rim = new THREE.TorusGeometry(WHEEL_R, 0.017, 12, 64);
  const spoke = new RoundedBoxGeometry(0.15, 0.03, 0.018, 3, 0.008);
  const hub = new RoundedBoxGeometry(0.13, 0.1, 0.05, 4, 0.022);
  const string = tube([[0, 0, 0], [0, -0.06, 0], [0, -0.115, 0]], 0.0012, false, 4, 3);
  const cupG = new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.03, 0), new THREE.Vector2(0.042, 0.13), new THREE.Vector2(0.044, 0.135), new THREE.Vector2(0.001, 0.138)], 24);
  const seal = ([1, -1] as const).map((s) => tube(Array.from({ length: 25 }, (_, i) => { const x = lerp(WS_BASE - 0.1, RG_TOP + 0.0, i / 24), fr = ghFrame(x); return [x, fr.y0 + 0.006, s * (fr.hb - 0.035)] as V3; }), 0.007, false, 6, 3));
  const handle = bevelExtrude(roundShape([[-0.065, -0.013], [0.065, -0.013], [0.065, 0.013], [-0.065, 0.013]], 0.012), 0.022, 0.006, 3, 8);

  return {
    lower, door, green, panes, seams, doorSeams, belts, rubs, rubDoor, bumpers,
    headR: hl(1), headL: hl(-1), indR: ind(1), indL: ind(-1), tailR: tl(1), tailL: tl(-1), grille, valance, repR: repeater(1), repL: repeater(-1), cowl,
    dishes: [dish(-0.2, 1), dish(-1.0, 1), dish(-0.2, -1), dish(-1.0, -1)],
    tyre, rimFace, barrel, lip, hubCap, nut, disc,
    dash, binnacle, stack, dashSeam, glovebox, seat, bolster, cushion, bench, seatSeams, benchSeams, headrest, cardF, cardR, armrest, pull, shut,
    rim, spoke, hub, string, cupG, seal, handle,
    dot: new THREE.SphereGeometry(1, 16, 12), cyl: new THREE.CylinderGeometry(1, 1, 1, 18), box: new RoundedBoxGeometry(1, 1, 1, 2, 0.08),
    plane: new THREE.PlaneGeometry(1, 1), disk: new THREE.CircleGeometry(1, 32), ring: new THREE.TorusGeometry(1, 0.08, 6, 40),
  };
}

// ---- small parts ----------------------------------------------------------------------------------------------------

const rbCache = new Map<string, THREE.BufferGeometry>();
/** a rounded box, its geometry shared by size */
const RB: React.FC<{ args: V3; r?: number; m: THREE.Material; p?: V3; rot?: V3; shadow?: boolean }> = ({ args, r, m, p, rot, shadow = true }) => {
  const rr = r ?? Math.min(...args) * 0.25;
  const key = `${args.join(",")}:${rr}`;
  let g = rbCache.get(key);
  if (!g) { g = new RoundedBoxGeometry(args[0], args[1], args[2], 3, Math.min(rr, Math.min(...args) / 2 - 1e-4)); rbCache.set(key, g); }
  return <mesh geometry={g} material={m} position={p} rotation={rot} castShadow={shadow} receiveShadow />;
};
const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={q} scale={[r, len, r]} material={m} geometry={geo().cyl} castShadow />;
};

/** one wheel at its hub; outer face toward `side` */
const Wheel: React.FC<{ at: V3; side: 1 | -1; spin: number; yaw: number }> = ({ at, side, spin, yaw }) => {
  const G = geo();
  const nuts = Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * Math.PI * 2; return [Math.cos(a) * 0.055, Math.sin(a) * 0.055] as P2; });
  return (
    <group position={at} rotation-y={yaw + (side < 0 ? Math.PI : 0)}>
      <group rotation-z={side > 0 ? -spin : spin}>
        <mesh geometry={G.tyre} material={M.rubber()} castShadow receiveShadow />
        <mesh geometry={G.rimFace} material={M.alloy()} position-z={0.05} castShadow />
        <mesh geometry={G.barrel} material={M.alloyDark()} />
        <mesh geometry={G.lip} material={M.alloy()} position-z={0.078} />
        <mesh geometry={G.hubCap} material={M.chrome()} position-z={0.066} />
        {nuts.map(([x, y], i) => <mesh key={i} geometry={G.nut} material={M.chrome()} position={[x, y, 0.07]} />)}
      </group>
      <mesh geometry={G.disc} material={M.disc()} position-z={-0.01} />
      <RB args={[0.07, 0.12, 0.06]} r={0.015} m={M.caliper()} p={[-0.1, 0.1, -0.01]} rot={[0, 0, 0.78]} />
      <mesh geometry={G.disk} material={M.liner()} scale={0.12} position-z={-0.08} />
    </group>
  );
};

/** a door card on the +z side, its inner face toward -z */
const DoorCard: React.FC<{ front: boolean; win: number; pullHandle?: boolean }> = ({ front, win, pullHandle = false }) => {
  const G = geo();
  const x0 = front ? DOOR_R : -0.94, x1 = front ? 0.86 : DOOR_R;
  const xm = (x0 + x1) / 2;
  const crankA = -win * Math.PI * 5;
  const ax = front ? 0.02 : -0.62;
  return (
    <group>
      <mesh geometry={front ? G.cardF : G.cardR} material={M.card()} position-z={0.8} receiveShadow castShadow />
      {/* the window sill on top, its rubber seal, the lock knob */}
      <RB args={[x1 - x0 - 0.04, 0.03, 0.095]} r={0.012} m={M.dashDark()} p={[xm, front ? 0.955 : 0.975, 0.805]} />
      <RB args={[0.012, 0.03, 0.012]} r={0.005} m={M.chrome()} p={[x0 + 0.08, (front ? 0.955 : 0.975) + 0.025, 0.79]} />
      {/* the armrest and (front) the pull handle */}
      <mesh geometry={G.armrest} material={M.dashDark()} position={[ax + 0.05, 0.68, 0.765]} castShadow />
      {pullHandle && <mesh geometry={G.pull} material={M.dashDark()} castShadow />}
      {/* the release lever in its chrome cup */}
      <RB args={[0.09, 0.035, 0.012]} r={0.006} m={M.plastic()} p={[front ? 0.5 : -0.5, 0.84, 0.78]} />
      <RB args={[0.06, 0.014, 0.014]} r={0.006} m={M.chrome()} p={[front ? 0.5 : -0.5, 0.84, 0.772]} />
      {/* speaker grille low in the front */}
      <mesh geometry={G.disk} material={M.speaker()} position={[front ? 0.58 : -0.5, 0.4, 0.781]} rotation-y={Math.PI} scale={0.075} />
      <mesh geometry={G.ring} material={M.plastic()} position={[front ? 0.58 : -0.5, 0.4, 0.78]} scale={[0.078, 0.078, 0.1]} />
      {/* the window crank */}
      <group position={[front ? 0.25 : -0.72, 0.58, 0.775]} rotation-z={crankA}>
        <mesh geometry={G.cyl} material={M.chrome()} scale={[0.02, 0.016, 0.02]} rotation-x={Math.PI / 2} />
        <RB args={[0.11, 0.016, 0.01]} r={0.005} m={M.chrome()} p={[0.05, 0, -0.012]} />
        <mesh geometry={G.cyl} material={M.plastic()} scale={[0.011, 0.04, 0.011]} rotation-x={Math.PI / 2} position={[0.1, 0, -0.032]} />
      </group>
      {/* the map pocket */}
      <RB args={[x1 - x0 - 0.35, 0.09, 0.03]} r={0.012} m={M.dashDark()} p={[xm - 0.05, 0.36, 0.775]} />
    </group>
  );
};

/** a front bucket seat, centred on z */
const FrontSeat: React.FC = () => {
  const G = geo();
  return (
    <group>
      <mesh geometry={G.seat} material={M.seat()} castShadow receiveShadow />
      {[0.235, -0.235].map((b) => <mesh key={b} geometry={G.bolster} material={M.seatDark()} position-z={b} castShadow />)}
      {G.seatSeams.map((g, i) => <mesh key={i} geometry={g} material={M.seatDark()} />)}
      <mesh geometry={G.headrest} material={M.seat()} position={[-0.77, 1.27, 0]} rotation-z={0.12} castShadow />
      {[0.08, -0.08].map((b) => <Rod key={b} a={[-0.77, 1.12, b]} b={[-0.775, 1.2, b]} r={0.006} m={M.chrome()} />)}
      {/* its runners */}
      {[0.18, -0.18].map((b) => <RB key={b} args={[0.55, 0.03, 0.03]} r={0.008} m={M.steel()} p={[-0.36, 0.27, b]} />)}
    </group>
  );
};

/** the gauges in the binnacle: speedo (speed 0..1) and tach */
const Gauge: React.FC<{ at: V3; r: number; v: number; m: THREE.Material }> = ({ at, r, v, m }) => {
  const G = geo();
  const a = lerp(225, -45, clamp01(v)) * (Math.PI / 180);
  return (
    <group position={at} rotation={[0, -Math.PI / 2, 0]}>
      <group rotation-x={-0.28}>
        <mesh geometry={G.cyl} material={M.dashDark()} scale={[r * 1.18, 0.03, r * 1.18]} rotation-x={Math.PI / 2} position-z={-0.018} />
        <mesh geometry={G.disk} material={m} scale={r} />
        <mesh geometry={G.ring} material={M.chrome()} scale={[r * 1.02, r * 1.02, 0.12]} position-z={0.002} />
        <group rotation-z={a} position-z={0.004}>
          <RB args={[r * 0.82, 0.004, 0.002]} r={0.0009} m={M.needle()} p={[r * 0.36, 0, 0]} shadow={false} />
        </group>
        <mesh geometry={G.cyl} material={M.plastic()} scale={[r * 0.1, 0.006, r * 0.1]} rotation-x={Math.PI / 2} position-z={0.006} />
        <mesh geometry={G.disk} material={M.dialGlass()} scale={r * 1.05} position-z={0.01} />
      </group>
    </group>
  );
};

// ---- the car --------------------------------------------------------------------------------------------------------

export type TealCarProps = {
  /** radians the wheels have turned (forward roll is positive; metres rolled / TC.tyreR) */
  wheelSpin?: number;
  /** radians the steering wheel is turned (positive turns left); the front wheels follow at 1/14 */
  steer?: number;
  /** 0..1: the speedometer needle (and the tach with it) */
  speed?: number;
  /** metres: the body's small vertical buzz over the grating (the wheels stay on the road) */
  bounce?: number;
  /** 0 or 1: the indicator is on (it blinks by itself, 1.5 a second) */
  indicator?: number;
  /** which side blinks (default the left) */
  blinkSide?: "left" | "right" | "both";
  /** radians the front right (passenger) door is open, 0..1.1 */
  doorR?: number;
  /** 0..1: the front left (driver's) and front right windows wound down */
  winL?: number;
  winR?: number;
  /** radians the air freshener swings (side to side, with a little twist) */
  sway?: number;
  /** 0..1 headlamps and tail lamps on */
  lights?: number;
  /** What the rear-view mirror shows. Rendered in the glass's own frame: origin at its centre, +z out of the glass
   * toward the driver, +y up, the glass CARPT.mirror.w x h wide. Give it e.g. a plane with a drei RenderTexture (a
   * second camera looking at Dave's face) or a photo; leave it out for plain silvered glass. */
  mirror?: React.ReactNode;
  /** the frame for the blinking (default: the current frame) */
  frame?: number;
  /** hide the roof and greenhouse (for a camera placed above the seats looking down into the car) */
  noRoof?: boolean;
};

export const TealCar: React.FC<TealCarProps> = ({
  wheelSpin = 0, steer = 0, speed = 0, bounce = 0, indicator = 0, blinkSide = "left", doorR = 0, winL = 0, winR = 0, sway = 0,
  lights = 0, mirror, frame, noRoof = false,
}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  const G = geo();
  const blinkOn = indicator > 0.5 && Math.floor(f / 10) % 2 === 0;
  const onL = blinkOn && blinkSide !== "right", onR = blinkOn && blinkSide !== "left";
  const indM = (on: boolean) => glow("ind", "#e6921f", "#ff8a10", on ? 1 : 0);
  const headM = lights > 0.05 ? glow("headOn", "#f4f6ff", "#fff6e0", lights) : M.head();
  const yaw = steer / 14;
  const wy = TC.tyreR, wz = TC.track / 2;
  const paint = M.paint();
  const lowerMats = [paint, M.liner(), M.under()];
  const innerMats = [M.inner(), M.liner(), M.hidden()];
  const ghMats = [paint, M.glass(), M.trim()];
  const ghIn = [M.headliner(), M.hidden(), M.pillarIn()];
  const dropL = 0.5 * clamp01(winL), dropR = 0.5 * clamp01(winR);
  const inL = 0.032 * sm(winL * 6), inR = 0.032 * sm(winR * 6);

  const wiper = (pz: number, tz: number) => {
    const a: V3 = [WS_BASE - 0.025, ghTop(WS_BASE - 0.025, pz) + 0.008, pz], b: V3 = [WS_BASE - 0.09, ghTop(WS_BASE - 0.09, tz) + 0.008, tz];
    return (
      <group key={pz}>
        <Rod a={a} b={b} r={0.006} m={M.trim()} />
        <Rod a={[a[0] + 0.004, a[1] - 0.004, a[2]]} b={[a[0], a[1] - 0.02, a[2]]} r={0.011} m={M.trim()} />
      </group>
    );
  };
  const wheelQ = wheelQuat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), steer));
  const speedo: V3 = [0.445, 0.9, -0.31], tach: V3 = [0.445, 0.9, -0.45];

  return (
    <group rotation-y={Math.PI / 2}>
      <Wheel at={[TC.frontAxle, wy, wz]} side={1} spin={wheelSpin} yaw={yaw} />
      <Wheel at={[TC.frontAxle, wy, -wz]} side={-1} spin={wheelSpin} yaw={yaw} />
      <Wheel at={[TC.rearAxle, wy, wz]} side={1} spin={wheelSpin} yaw={0} />
      <Wheel at={[TC.rearAxle, wy, -wz]} side={-1} spin={wheelSpin} yaw={0} />
      <group position-y={bounce}>
        {/* the shell and its inside faces */}
        <mesh geometry={G.lower} material={lowerMats} castShadow receiveShadow />
        <mesh geometry={G.lower} material={innerMats} />
        {!noRoof && (
          <>
            <mesh geometry={G.green} material={ghMats} castShadow receiveShadow />
            <mesh geometry={G.green} material={ghIn} />
          </>
        )}
        {G.seams.map((g, i) => <mesh key={i} geometry={g} material={M.trim()} />)}
        {G.belts.map((g, i) => <mesh key={i} geometry={g} material={M.chrome()} />)}
        {G.rubs.map((g, i) => <mesh key={i} geometry={g} material={M.trim()} castShadow />)}
        {G.bumpers.map((g, i) => <mesh key={i} geometry={g} material={M.trim()} castShadow />)}
        {G.seal.map((g, i) => <mesh key={i} geometry={g} material={M.rubberSeal()} />)}
        {/* windows: the left front winds down; the rear ones stay up */}
        <mesh geometry={G.panes[0]} material={M.glass()} position={[0, -dropL, -inL]} scale={[1, 1, -1]} />
        <mesh geometry={G.panes[1]} material={M.glass()} />
        <mesh geometry={G.panes[1]} material={M.glass()} scale={[1, 1, -1]} />
        {/* lamps, grille, plates */}
        <mesh geometry={G.headR} material={headM} />
        <mesh geometry={G.headL} material={headM} />
        <mesh geometry={G.indR} material={indM(onR)} />
        <mesh geometry={G.indL} material={indM(onL)} />
        <mesh geometry={G.repR} material={indM(onR)} />
        <mesh geometry={G.repL} material={indM(onL)} />
        <mesh geometry={G.tailR} material={lights > 0.05 ? glow("tailOn", "#ff3a2a", "#ff1a0a", lights * 0.6) : M.tail()} />
        <mesh geometry={G.tailL} material={lights > 0.05 ? glow("tailOn", "#ff3a2a", "#ff1a0a", lights * 0.6) : M.tail()} />
        {/* the tail lamps' indicator corners */}
        {([1, -1] as const).map((s) => <RB key={s} args={[0.01, 0.07, 0.06]} r={0.004} m={indM(s > 0 ? onR : onL)} p={[X0 + 0.02, 0.84, s * 0.79]} shadow={false} />)}
        <mesh geometry={G.grille} material={M.grille()} />
        <mesh geometry={G.valance} material={M.plastic()} />
        <mesh geometry={G.cowl} material={M.plastic()} />
        <RB args={[0.014, 0.162, 0.315]} r={0.004} m={M.plastic()} p={[X1 + 0.004, 0.46, 0]} />
        <mesh geometry={G.plane} material={M.plate()} position={[X1 + 0.0115, 0.46, 0]} rotation-y={Math.PI / 2} scale={[0.305, 0.152, 1]} />
        <RB args={[0.014, 0.162, 0.315]} r={0.004} m={M.plastic()} p={[X0 - 0.004, 0.64, 0]} />
        <mesh geometry={G.plane} material={M.plate()} position={[X0 - 0.0115, 0.64, 0]} rotation-y={-Math.PI / 2} scale={[0.305, 0.152, 1]} />
        <RB args={[0.012, 0.02, 0.5]} r={0.006} m={M.chrome()} p={[X0 - 0.004, 0.755, 0]} />
        {/* door handles in their dishes, the fuel flap's cap */}
        {G.dishes.map((g, i) => (i === 0 ? null : <mesh key={i} geometry={g} material={M.trim()} />))}
        {([[-1.0, 1], [-0.2, -1], [-1.0, -1]] as [number, 1 | -1][]).map(([x, s], i) => (
          <mesh key={i} geometry={G.handle} material={M.chrome()} position={[x, 0.895, s * (skinZ(x, 0.895) + 0.008)]} castShadow />
        ))}
        {/* mirrors on their sails */}
        {([1, -1] as const).map((s) => (
          <group key={s} position={[0.72, 1.02, s * 0.93]}>
            <RB args={[0.11, 0.05, 0.08]} r={0.02} m={M.trim()} p={[0, -0.01, -s * 0.03]} />
            <RB args={[0.1, 0.135, 0.2]} r={0.045} m={M.paintSolid()} p={[0.01, 0.03, s * 0.08]} rot={[0, s * 0.12, 0]} />
            <mesh geometry={G.plane} material={M.mirror()} position={[-0.042, 0.03, s * 0.085]} rotation-y={-Math.PI / 2 - s * 0.12} scale={[0.17, 0.105, 1]} />
          </group>
        ))}
        {wiper(0.42, -0.1)}
        {wiper(-0.2, -0.66)}
        <Rod a={[1.2, topY(1.2, 0.74) - 0.01, 0.74]} b={[0.95, topY(1.2, 0.74) + 0.7, 0.76]} r={0.0025} m={M.chrome()} />
        <Rod a={[-1.95, 0.24, -0.5]} b={[-2.36, 0.25, -0.5]} r={0.028} m={M.steel()} />

        {/* the front right door: skin, shut faces, window, card, handles */}
        <group position={[DOOR_F, 0, skinZ(DOOR_F, 0.6)]} rotation-y={doorR}>
          <group position={[-DOOR_F, 0, -skinZ(DOOR_F, 0.6)]}>
            <mesh geometry={G.door} material={paint} castShadow receiveShadow />
            <mesh geometry={G.door} material={M.inner()} />
            {G.shut.map((g, i) => <mesh key={i} geometry={g} material={M.paintSolid()} />)}
            {G.doorSeams.map((g, i) => <mesh key={i} geometry={g} material={M.trim()} />)}
            <mesh geometry={G.rubDoor} material={M.trim()} castShadow />
            <mesh geometry={G.dishes[0]} material={M.trim()} />
            <mesh geometry={G.handle} material={M.chrome()} position={[-0.2, 0.895, skinZ(-0.2, 0.895) + 0.008]} castShadow />
            <mesh geometry={G.panes[0]} material={M.glass()} position={[0, -dropR, -inR]} />
            <DoorCard front win={winR} pullHandle />
          </group>
        </group>

        {/* inside: the floor, the firewall, the parcel shelf */}
        <RB args={[1.88, 0.05, 1.56]} r={0.01} m={M.carpet()} p={[-0.02, 0.225, 0]} />
        <RB args={[0.66, 0.05, 1.16]} r={0.01} m={M.carpet()} p={[-1.27, 0.225, 0]} />
        <RB args={[1.5, 0.12, 0.2]} r={0.05} m={M.carpet()} p={[0.1, 0.29, 0]} />
        <RB args={[0.05, 0.3, 1.56]} r={0.01} m={M.carpet()} p={[0.86, 0.36, 0]} rot={[0, 0, -0.5]} />
        <RB args={[0.12, 0.025, 1.5]} r={0.008} m={M.dashDark()} p={[-1.6, 1.035, 0]} />
        {/* the dash */}
        <mesh geometry={G.dash} material={M.dash()} castShadow receiveShadow />
        <mesh geometry={G.binnacle} material={M.dash()} position-z={-0.38} castShadow />
        <mesh geometry={G.stack} material={M.dashDark()} castShadow />
        <mesh geometry={G.dashSeam} material={M.dashDark()} />
        <mesh geometry={G.glovebox} material={M.dashDark()} />
        <RB args={[0.02, 0.025, 0.07]} r={0.006} m={M.chrome()} p={[0.458, 0.785, 0.41]} />
        <Gauge at={speedo} r={0.055} v={speed} m={M.speedo()} />
        <Gauge at={tach} r={0.045} v={speed * 0.7 + 0.1} m={M.tacho()} />
        {/* the indicator arrows on the cluster */}
        {([[-1, onL], [1, onR]] as [number, boolean][]).map(([s, on]) => (
          <mesh key={s} geometry={G.dot} material={glow("arrow", "#2bd46a", "#1aff5a", on ? 1 : 0)} scale={0.006} position={[0.442, 0.965, -0.38 + s * 0.035]} />
        ))}
        {/* vents: two at the ends, two in the stack */}
        {[-0.66, -0.1, 0.1, 0.66].map((z) => (
          <group key={z} position={[0.458, 0.87, z]}>
            <RB args={[0.03, 0.075, Math.abs(z) > 0.5 ? 0.11 : 0.09]} r={0.012} m={M.plastic()} />
            <RB args={[0.02, 0.058, Math.abs(z) > 0.5 ? 0.092 : 0.074]} r={0.006} m={M.liner()} p={[-0.008, 0, 0]} />
            {[-0.02, -0.007, 0.007, 0.02].map((y) => <RB key={y} args={[0.02, 0.005, Math.abs(z) > 0.5 ? 0.088 : 0.07]} r={0.002} m={M.dashDark()} p={[-0.016, y, 0]} rot={[0, 0, 0.35]} shadow={false} />)}
          </group>
        ))}
        {/* the radio and the climate knobs */}
        <mesh geometry={G.plane} material={M.radio()} position={[0.441, 0.77, 0]} rotation-y={-Math.PI / 2} rotation-x={0} scale={[0.2, 0.063, 1]} />
        {[-0.08, 0.08].map((z) => <mesh key={z} geometry={G.cyl} material={M.chrome()} scale={[0.012, 0.012, 0.012]} rotation-z={Math.PI / 2} position={[0.436, 0.77, z]} />)}
        {[-0.08, 0, 0.08].map((z) => (
          <group key={z} position={[0.445, 0.66, z]}>
            <mesh geometry={G.cyl} material={M.plastic()} scale={[0.022, 0.025, 0.022]} rotation-z={Math.PI / 2} />
            <mesh geometry={G.cyl} material={M.chrome()} scale={[0.023, 0.004, 0.023]} rotation-z={Math.PI / 2} position-x={-0.013} />
          </group>
        ))}
        {/* on the dash: a compass ball, a sticky note on the binnacle */}
        <group position={[0.58, 0.965, -0.08]}>
          <mesh geometry={G.cyl} material={M.plastic()} scale={[0.035, 0.012, 0.035]} position-y={0.006} />
          <mesh geometry={G.dot} material={M.compass()} scale={0.032} position-y={0.035} />
          <mesh geometry={G.ring} material={M.chrome()} scale={[0.033, 0.033, 0.15]} rotation-x={Math.PI / 2} position-y={0.02} />
        </group>
        <mesh geometry={G.plane} material={M.note()} position={[0.437, 0.965, -0.2]} rotation={[0, -Math.PI / 2, 0.08]} scale={0.055} />
        {/* the steering column and wheel */}
        <Rod a={WHEEL_C} b={[0.42, 0.72, -0.38]} r={0.03} m={M.plastic()} />
        <RB args={[0.2, 0.09, 0.11]} r={0.03} m={M.plastic()} p={[0.2, 0.82, -0.38]} rot={[0, 0, -0.45]} />
        <Rod a={[0.14, 0.84, -0.33]} b={[0.12, 0.86, -0.2]} r={0.006} m={M.plastic()} />
        <group position={WHEEL_C} quaternion={wheelQ}>
          <mesh geometry={G.rim} material={M.leather()} castShadow />
          {[0, Math.PI, -Math.PI / 2].map((a) => (
            <mesh key={a} geometry={G.spoke} material={M.plastic()} rotation-z={a} position={[Math.cos(a) * 0.09, Math.sin(a) * 0.09, -0.015]} />
          ))}
          <mesh geometry={G.hub} material={M.plastic()} position-z={-0.01} castShadow />
        </group>
        {/* the pedals */}
        {[-0.3, -0.45].map((z, i) => <RB key={z} args={[0.02, 0.07, i ? 0.1 : 0.06]} r={0.008} m={M.plastic()} p={[0.66, 0.36, z]} rot={[0, 0, -0.4]} />)}
        {/* the rear-view mirror, the freshener under it */}
        <Rod a={[0.02, ghTop(0.02, 0) - 0.005, 0]} b={[MIRROR_C[0] + 0.01, MIRROR_C[1] + 0.03, 0]} r={0.008} m={M.plastic()} />
        <group position={MIRROR_C} quaternion={mirrorQuat}>
          <RB args={[MIRROR_W + 0.022, MIRROR_H + 0.022, 0.03]} r={0.012} m={M.plastic()} p={[0, 0, -0.018]} />
          {mirror ?? <mesh geometry={G.plane} material={M.mirror()} scale={[MIRROR_W, MIRROR_H, 1]} position-z={0.0005} />}
        </group>
        <group position={[-0.03, 1.28, 0.05]} rotation={[sway, sway * 0.6, sway * 0.3]}>
          <mesh geometry={G.string} material={M.string()} />
          <mesh geometry={G.plane} material={M.tree()} position-y={-0.16} scale={[0.07, 0.1, 1]} rotation-y={-Math.PI / 2 + 0.3} />
        </group>
        {/* sun visors, the dome light */}
        {[-SEAT_Z, SEAT_Z].map((z) => <RB key={z} args={[0.16, 0.02, 0.36]} r={0.008} m={M.tan()} p={[-0.06, 1.405, z]} rot={[0, 0, 0.35]} />)}
        <RB args={[0.12, 0.02, 0.08]} r={0.008} m={M.dashDark()} p={[-0.6, 1.44, 0]} />
        {/* seats */}
        {[-SEAT_Z, SEAT_Z].map((z) => <group key={z} position-z={z}><FrontSeat /></group>)}
        <mesh geometry={G.cushion} material={M.seat()} castShadow receiveShadow />
        <mesh geometry={G.bench} material={M.seat()} castShadow receiveShadow />
        {G.benchSeams.map((g, i) => <mesh key={i} geometry={g} material={M.seatDark()} />)}
        {[-0.4, 0.4].map((z) => <mesh key={z} geometry={G.headrest} material={M.seat()} position={[-1.52, 1.12, z]} rotation-z={0.15} castShadow />)}
        {/* seat belts down the B pillars */}
        {[1, -1].map((s) => <Rod key={s} a={[-0.37, 1.3, s * 0.78]} b={[-0.42, 0.42, s * 0.76]} r={0.014} m={M.belt()} />)}
        {/* the console: shifter in its boot, a coffee in the cup holder */}
        <RB args={[0.9, 0.22, 0.2]} r={0.04} m={M.dashDark()} p={[-0.28, 0.38, 0]} />
        <RB args={[0.3, 0.05, 0.22]} r={0.02} m={M.tan()} p={[-0.6, 0.5, 0]} />
        <mesh geometry={G.cyl} material={M.leather()} scale={[0.04, 0.05, 0.04]} position={[0.08, 0.515, 0]} />
        <Rod a={[0.08, 0.53, 0]} b={[0.06, 0.66, 0]} r={0.008} m={M.chrome()} />
        <mesh geometry={G.dot} material={M.plastic()} scale={0.025} position={[0.06, 0.67, 0]} />
        <mesh geometry={G.cupG} material={M.cup()} position={[-0.2, 0.43, 0]} />
        <mesh geometry={G.cyl} material={M.sleeve()} scale={[0.043, 0.05, 0.043]} position={[-0.2, 0.5, 0]} />
        {/* door cards: front left (driver), rear both */}
        <group scale={[1, 1, -1]}><DoorCard front win={winL} /></group>
        <DoorCard front={false} win={0} />
        <group scale={[1, 1, -1]}><DoorCard front={false} win={0} /></group>
      </group>
    </group>
  );
};

export default {};
