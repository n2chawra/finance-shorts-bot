// A small red Indian-street hatchback (first made for v-20261228-71, "films blow up a car when its petrol tank is shot;
// a bullet only makes a hole"), in metres: a generic 5-door city hatch of about 3.7 m (no brand, no badge), nose to +x,
// its right side (+z) the side with the fuel flap. The body is lofted from real sections (sill, shoulder, tumblehome,
// raked windscreen, near-upright hatch), with wheel arches, panel seams, black window frames, swept headlamps, tall
// tail lamps, a honeycomb grille, blank plates, pull handles, mirrors, wipers, mud flaps, a roof spoiler and antenna,
// and dust low on the paint. Under it the real parts: tyres with tread on 5-spoke alloys, front discs and calipers,
// rear drums, MacPherson struts and drive shafts in front, a twist-beam rear axle with coil springs and shocks, the
// exhaust with its resonator and silencer, and the moulded saddle tank (pinch-off seam, pump module under a lock ring,
// straps) in a pocket of the floor under the front-hinged rear cushion, in front of the rear axle, with its filler pipe
// running from the flap on the rear quarter down in front of the arch to the tank.
// `cut` 0..1 slices the rear lower body open on the +z side (rear door skin, sill, floor pan, rear seat) so the tank
// and pipe show, with red cut edges; `hole` 0..1 puts a bullet hole through the sill and the tank's side, then petrol
// runs out in a thin stream and the puddle under the car grows. Pure functions of their props and the frame.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { bevelExtrude, BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the car's real dimensions --------------------------------------------------------------------------------------

/** metres: length, width (body), height, wheelbase, axles (x), track, tyre 165/80 R14 */
export const CAR = {
  length: 3.7, width: 1.66, height: 1.52, wheelbase: 2.57, frontAxle: 1.25, rearAxle: -1.32, track: 1.44,
  tyreR: 0.31, tyreW: 0.165, rimR: 0.178,
};
/** the turntable size with the mirrors: length (x), height (y), width (z); the car stands on y = 0 around the origin */
export const HATCH_SIZE: V3 = [3.75, 1.55, 1.95];
/** the model is in metres: one unit = 1 m; `hs` and `HatchScale` are for a caller that wants it bigger or smaller */
export const HS = 1;
export const hs = (p: V3, s = HS): V3 => [p[0] * s, p[1] * s, p[2] * s];
export const HatchScale: React.FC<{ s?: number; children: React.ReactNode }> = ({ s = HS, children }) => <group scale={s}>{children}</group>;

/** the petrol tank: centre, size (x along the car, y, z across), under the rear seat, in front of the rear axle */
export const TANK = { at: [-0.66, 0.34, 0] as V3, size: [0.4, 0.21, 0.64] as V3, x0: -0.86, x1: -0.46, y0: 0.235, y1: 0.445, z0: -0.32, z1: 0.32 };
/** the fuel flap on the right rear quarter (+z), and the filler cap behind it */
export const FILLER = { flap: [-1.32, 0.86, 0.8] as V3, cap: [-1.32, 0.86, 0.77] as V3 };
/** the bullet hole: where it goes through the sill skin, where it goes into the tank, where the petrol lands */
export const HOLE = { skin: [-0.7, 0.29, 0.83] as V3, tank: [-0.7, 0.3, 0.32] as V3, puddle: [-0.7, 0, 0.6] as V3 };
/** the cut-away box (rear lower body, +z side) at cut = 1 */
export const CUT = { x0: -1.72, x1: -0.42, yTop: 0.965, z: 0.0 };

const X0 = -1.85, X1 = 1.85;

// ---- profiles (smooth curves through measured points) ---------------------------------------------------------------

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

/** the bottom of the body (sill, bumpers) */
const yB = curve([[-1.85, 0.4], [-1.83, 0.35], [-1.78, 0.32], [-1.62, 0.3], [-1.5, 0.25], [-1.3, 0.215], [-0.9, 0.205], [0, 0.205], [0.9, 0.21], [1.4, 0.23], [1.6, 0.255], [1.76, 0.27], [1.83, 0.285], [1.85, 0.31]]);
/** the top of the lower body: the waist (belt) line along the cabin, the bonnet in front */
const yT = curve([[-1.85, 0.97], [-1.83, 1.01], [-1.8, 1.025], [-1.6, 1.03], [-1.0, 1.015], [0, 0.99], [0.78, 0.962], [1.0, 0.93], [1.3, 0.877], [1.6, 0.822], [1.72, 0.785], [1.79, 0.735], [1.83, 0.66], [1.85, 0.57]]);
/** half the width in plan */
const wP = curve([[-1.85, 0.71], [-1.82, 0.775], [-1.75, 0.81], [-1.5, 0.828], [-1.0, 0.83], [0, 0.83], [0.9, 0.83], [1.3, 0.82], [1.55, 0.8], [1.7, 0.77], [1.8, 0.72], [1.85, 0.66]]);
/** the side's bulge from the sill (0) to the waist (1) */
const vP = curve([[0, 0.955], [0.12, 0.985], [0.45, 1], [0.8, 0.99], [1, 0.968]]);

const WS_BASE = 0.78, WS_TOP = -0.1, HATCH_TOP = -1.48, HATCH_BASE = -1.8;
/** the roof line: windscreen, roof, hatch glass */
const yR = curve([[-1.8, 1.015], [-1.77, 1.14], [-1.72, 1.26], [-1.64, 1.355], [-1.52, 1.425], [-1.3, 1.475], [-0.8, 1.515], [-0.3, 1.522], [-0.1, 1.5], [0.15, 1.385], [0.45, 1.19], [0.68, 1.04], [0.78, 0.951]]);

const R_T = 0.06, R_B = 0.05, CROWN = 0.03;
const ARCH_R = 0.37, ARCH_DEPTH = 0.26;
const ARCHES = [CAR.frontAxle, CAR.rearAxle];

/** the rising character line along the side (its height at x), from the front wheel to the tail lamp */
const creaseY = (x: number) => lerp(0.8, 0.915, clamp01((1.45 - x) / 3.2));
function hwAt(x: number, y: number): number {
  const b = yB(x), t = yT(x);
  const fade = clamp01((1.55 - x) / 0.25) * clamp01((x + 1.8) / 0.12);
  const c = creaseY(x), shoulder = 0.0075 * sm((y - c + 0.012) / 0.016) - 0.0035 * Math.exp(-(((y - c + 0.016) / 0.012) ** 2));
  return wP(x) * vP(clamp01((y - b) / Math.max(1e-3, t - b))) + fade * shoulder;
}
function radii(x: number) {
  const h = yT(x) - yB(x);
  return { rT: Math.min(R_T, 0.3 * h), rB: Math.min(R_B, 0.3 * h) };
}
function archY(x: number): number | null {
  for (const a of ARCHES) {
    const d = Math.abs(x - a);
    if (d <= ARCH_R) return CAR.tyreR + Math.sqrt(ARCH_R * ARCH_R - d * d);
  }
  return null;
}
const cabin = (x: number) => x < WS_BASE && x > HATCH_BASE;
const crownAt = (x: number) => (x >= WS_BASE ? CROWN : x <= HATCH_BASE ? 0.008 : 0);
/** the skin's z (half width) at height y, through the top and bottom rounds */
function skinZ(x: number, y: number): number {
  const b = yB(x), t = yT(x), { rT, rB } = radii(x);
  if (y > t - rT) { const c = hwAt(x, t - rT) - rT, d = y - (t - rT); return c + Math.sqrt(Math.max(0, rT * rT - d * d)); }
  if (y < b + rB) { const c = hwAt(x, b + rB) - rB, d = b + rB - y; return c + Math.sqrt(Math.max(0, rB * rB - d * d)); }
  return hwAt(x, y);
}
/** the bonnet's top at (x, z) */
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

// ---- the greenhouse (glass, pillars, roof) --------------------------------------------------------------------------

function ghFrame(x: number) {
  const t = yT(x), { rT } = radii(x);
  const y0 = t - 0.012;
  const c = hwAt(x, t - rT) - rT, d = y0 - (t - rT);
  const hb = c + Math.sqrt(Math.max(0, rT * rT - d * d)) - 0.006;
  const yr = Math.max(y0 + 1e-4, yR(x));
  const H = yr - y0;
  const hr = hb - 0.17 * clamp01(H / 0.35);
  const rr = Math.min(0.09, 0.4 * H);
  const cr = 0.025 * clamp01(H / 0.3);
  return { y0, hb, yr, hr, rr, cr };
}
/** a point on the windscreen / roof / hatch top at (x, z) */
function ghTop(x: number, z: number): number {
  const { yr, hr, rr, cr } = ghFrame(x);
  const c = Math.max(1e-3, hr - rr);
  return yr + cr * (1 - Math.min(1, (z / c) ** 2));
}

type Cls = 0 | 1 | 2; // paint, glass, black
const SIDE_WIN: P2[] = [[0.62, -0.3], [-0.44, -0.98], [-1.04, -1.28]];
function sideCls(x: number, k: number, n: number): Cls {
  for (const [a, b] of SIDE_WIN) {
    if (x <= a && x >= b) {
      if (x > a - 0.022 || x < b + 0.022 || k <= 1 || k >= n) return 2;
      return 1;
    }
  }
  if (x < -1.28) return 0;
  return 2;
}
function topCls(x: number, k: number): Cls {
  if (x > WS_TOP) return x > WS_BASE - 0.035 || x < WS_TOP + 0.045 || k <= 1 ? 2 : 1;
  if (x < HATCH_TOP) {
    if (k <= 2) return 0;
    return k === 3 || x > HATCH_TOP - 0.04 || x < HATCH_BASE + 0.035 ? 2 : 1;
  }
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
  for (let k = 1; k <= 44; k++) { const y = yN + ((yTop - yN) * k) / 44; out.push({ z: hwAt(x, y), y, s: "C" }); }
  const czT = hwAt(x, yTop) - rT;
  for (let k = 1; k <= 6; k++) { const a = (k / 6) * (Math.PI / 2); out.push({ z: czT + rT * Math.cos(a), y: yTop + rT * Math.sin(a), s: "B" }); }
  const cr = crownAt(x);
  for (let k = 1; k <= 8; k++) { const z = czT * (1 - k / 8); out.push({ z, y: t + cr * (1 - (z / czT) ** 2), s: "A" }); }
  return out;
}
function ghSectionRight(x: number): SP[] {
  const { y0, hb, yr, hr, rr, cr } = ghFrame(x);
  const out: SP[] = [];
  const NS = 11, NC = 7, NT = 10;
  for (let k = 0; k <= NS; k++) {
    const s = k / NS;
    out.push({ z: lerp(hb, hr, s * 0.55 + s * s * 0.45), y: y0 + (yr - rr - y0) * s, s: "s", k, n: NS });
  }
  const cx = hr - rr, cy = yr - rr;
  for (let k = 1; k <= NC; k++) { const a = (k / NC) * (Math.PI / 2); out.push({ z: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a), s: "c" }); }
  const c = Math.max(1e-3, cx);
  for (let k = 1; k <= NT; k++) { const z = cx * (1 - k / NT); out.push({ z, y: yr + cr * (1 - (z / c) ** 2), s: "t", k }); }
  return out;
}
/** the whole loop from a right half: the left half mirrored, each edge keeping its tag */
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

/** a patch on the body (lamp lenses, grille, flap): an oval chart (U, V) at O, projected along D onto the skin */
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
  // face the outside (against D)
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
const mirrorZ = (p: V3): V3 => [p[0], p[1], -p[2]];

function tube(pts: V3[], r: number, closed = false, radial = 6, perPt = 6): THREE.TubeGeometry {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, "centripetal");
  return new THREE.TubeGeometry(c, Math.max(8, pts.length * perPt), r, radial, closed);
}
/** a line on the side skin through (x, y) points */
const onSide = (pts: P2[], side: 1 | -1, off = 0.0006): V3[] => pts.map(([x, y]) => [x, y, side * (skinZ(x, y) + off)]);
function sampleLine(a: P2, b: P2, n: number): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)] as P2);
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, n: number): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * (Math.PI / 180); return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as P2; });
}

// ---- textures -------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const R = (seed: string) => random(`hb-${seed}`);

/** the red paint, dusty low down (v is height / 1.6 m) with chips and streaks */
const paintTex = () => canvasTex("paint", 2048, 1024, (g, w, h) => {
  g.fillStyle = "#b5161e"; g.fillRect(0, 0, w, h);
  // faint mottling of old paint
  for (let i = 0; i < 900; i++) {
    const x = R(`m${i}x`) * w, y = R(`m${i}y`) * h, r = 8 + R(`m${i}r`) * 40;
    g.fillStyle = `rgba(${R(`m${i}c`) > 0.5 ? "120,8,14" : "205,60,58"},0.05)`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // a light film of street dust everywhere, thick low down
  g.fillStyle = "rgba(190,168,132,0.09)"; g.fillRect(0, 0, w, h);
  const grd = g.createLinearGradient(0, h, 0, h * 0.45);
  grd.addColorStop(0, "rgba(168,142,104,0.82)");
  grd.addColorStop(0.3, "rgba(170,146,110,0.5)");
  grd.addColorStop(0.65, "rgba(176,152,118,0.16)");
  grd.addColorStop(1, "rgba(176,152,118,0)");
  g.fillStyle = grd; g.fillRect(0, h * 0.45, w, h * 0.55);
  // mud splashes behind the wheels and along the sill
  for (let i = 0; i < 2600; i++) {
    const x = R(`s${i}x`) * w, y = h - Math.pow(R(`s${i}y`), 2.2) * h * 0.4, r = 0.6 + R(`s${i}r`) * 2.6;
    g.fillStyle = `rgba(${110 + R(`s${i}c`) * 50},${92 + R(`s${i}c`) * 40},${66 + R(`s${i}c`) * 30},${0.25 + R(`s${i}a`) * 0.45})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // rain streaks of dust running down from the waist line
  for (let i = 0; i < 160; i++) {
    const x = R(`r${i}x`) * w, y0 = h * (0.36 + R(`r${i}y`) * 0.08), len = h * (0.05 + R(`r${i}l`) * 0.14);
    g.strokeStyle = `rgba(178,156,122,${0.1 + R(`r${i}a`) * 0.14})`; g.lineWidth = 1 + R(`r${i}w`) * 2.5;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (R(`r${i}d`) - 0.5) * 6, y0 + len); g.stroke();
  }
  // stone chips (primer showing) low on the doors and bumpers
  for (let i = 0; i < 260; i++) {
    const x = R(`c${i}x`) * w, y = h * (0.7 + R(`c${i}y`) * 0.2), r = 0.8 + R(`c${i}r`) * 1.8;
    g.fillStyle = R(`c${i}k`) > 0.5 ? "rgba(225,218,205,0.85)" : "rgba(95,92,88,0.8)";
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // a few fine scratches round the door handles (u of the handles)
  for (const u of [0.4405, 0.257]) for (let i = 0; i < 14; i++) {
    const x = u * w + (R(`k${u}${i}x`) - 0.5) * 40, y = h * (1 - 0.537) + (R(`k${u}${i}y`) - 0.5) * 30;
    g.strokeStyle = "rgba(240,215,210,0.35)"; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + R(`k${u}${i}l`) * 16, y + (R(`k${u}${i}d`) - 0.5) * 6); g.stroke();
  }
});
/** tyre: tread blocks on the crown, ribbed sidewalls with dust */
const TYRE_PTS: P2[] = [[0.18, -0.07], [0.215, -0.083], [0.25, -0.087], [0.28, -0.083], [0.298, -0.074], [0.308, -0.062], [0.311, -0.04], [0.312, -0.02], [0.312, 0], [0.312, 0.02], [0.311, 0.04], [0.308, 0.062], [0.298, 0.074], [0.28, 0.083], [0.25, 0.087], [0.215, 0.083], [0.18, 0.07]];
const tyreTex = () => canvasTex("tyre", 2048, 256, (g, w, h) => {
  const v2y = (v: number) => (1 - v) * h;
  g.fillStyle = "#1e1e1e"; g.fillRect(0, 0, w, h);
  const n = TYRE_PTS.length - 1;
  const t0 = v2y(5 / n), t1 = v2y(11 / n);
  g.fillStyle = "#262626"; g.fillRect(0, t1, w, t0 - t1);
  // circumferential grooves
  g.fillStyle = "#0b0b0b";
  for (const f of [0.3, 0.5, 0.7]) g.fillRect(0, t1 + (t0 - t1) * f - 3, w, 6);
  // lateral grooves (blocks), slanted
  const N = 72;
  for (let i = 0; i < N; i++) {
    const x = (i / N) * w;
    g.strokeStyle = "#0d0d0d"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(x, t1); g.lineTo(x + 10, t1 + (t0 - t1) * 0.3); g.stroke();
    g.beginPath(); g.moveTo(x + 14, t1 + (t0 - t1) * 0.3); g.lineTo(x + 20, t1 + (t0 - t1) * 0.5); g.stroke();
    g.beginPath(); g.moveTo(x + 7, t1 + (t0 - t1) * 0.5); g.lineTo(x + 13, t1 + (t0 - t1) * 0.7); g.stroke();
    g.beginPath(); g.moveTo(x + 13, t1 + (t0 - t1) * 0.7); g.lineTo(x + 23, t0); g.stroke();
    g.strokeStyle = "#161616"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + 14, t1 + (t0 - t1) * 0.05); g.lineTo(x + 20, t1 + (t0 - t1) * 0.25); g.stroke();
  }
  // sidewall ribs and lettering-free bands; street dust on the shoulders
  g.fillStyle = "#353535"; for (const v of [2.2 / n, (n - 2.2) / n]) g.fillRect(0, v2y(v) - 2, w, 4);
  for (const [a, b] of [[0, 5], [11, n]] as P2[]) {
    const grd = g.createLinearGradient(0, v2y(a / n), 0, v2y(b / n));
    grd.addColorStop(0, "rgba(150,128,96,0.06)"); grd.addColorStop(0.5, "rgba(150,128,96,0.16)"); grd.addColorStop(1, "rgba(150,128,96,0.06)");
    g.fillStyle = grd; g.fillRect(0, v2y(b / n), w, v2y(a / n) - v2y(b / n));
  }
});
/** woven seat cloth, repeating (extrude UVs are in metres) */
const fabricTex = () => {
  const t = canvasTex("fabric", 256, 256, (g, w, h) => {
    g.fillStyle = "#5a554e"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      const on = ((x >> 2) + (y >> 2)) % 2 === 0;
      g.fillStyle = on ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(x, y, 4, 4);
    }
    for (let y = 0; y < h; y += 32) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y, w, 2); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${R(`f${i}c`) > 0.5 ? "255,255,255" : "0,0,0"},0.05)`; g.fillRect(R(`f${i}x`) * w, R(`f${i}y`) * h, 1, 1); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
  return t;
};
const foamTex = () => {
  const t = canvasTex("foam", 256, 256, (g, w, h) => {
    g.fillStyle = "#e4cf8e"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const r = 0.5 + R(`o${i}r`) * 1.8; g.fillStyle = `rgba(150,120,50,${0.15 + R(`o${i}a`) * 0.25})`; g.beginPath(); g.arc(R(`o${i}x`) * w, R(`o${i}y`) * h, r, 0, Math.PI * 2); g.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
  return t;
};
/** wet road round the puddle: a soft irregular dark blot with grit (as fueltank.tsx) */
const wetTex = () => canvasTex("wet", 256, 256, (g) => {
  for (let i = 0; i < 40; i++) {
    const a = R(`wt${i}`) * 6.28, d = R(`wd${i}`) * 70, x = 128 + Math.cos(a) * d * 1.2, y = 128 + Math.sin(a) * d, r = 30 + R(`wr${i}`) * 50;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(40,34,26,0.3)"); gr.addColorStop(1, "rgba(40,34,26,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
  for (let i = 0; i < 900; i++) { const x = R(`wgx${i}`) * 256, y = R(`wgy${i}`) * 256, d = Math.hypot((x - 128) / 1.2, y - 128); if (d < 100) { g.fillStyle = `rgba(20,18,14,${0.25 * (1 - d / 100)})`; g.fillRect(x, y, 2, 2); } }
});
const plateTex = () => canvasTex("plate", 512, 128, (g, w, h) => {
  g.fillStyle = "#f1efe8"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#1d1d1d"; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18);
  // the small chrome hologram patch top-left (no text)
  g.fillStyle = "#b9bfc6"; g.fillRect(22, 20, 26, 22);
  for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(150,128,96,${0.1 + R(`p${i}a`) * 0.25})`; g.fillRect(R(`p${i}x`) * w, h * (0.4 + R(`p${i}y`) * 0.6), 2, 2); }
  const grd = g.createLinearGradient(0, h, 0, h * 0.4); grd.addColorStop(0, "rgba(160,138,104,0.45)"); grd.addColorStop(1, "rgba(160,138,104,0)");
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
});
const headTex = () => canvasTex("head", 512, 256, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#3a3e44"); bg.addColorStop(1, "#15171a");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // two chrome reflector bowls with projector lenses
  for (const [u, r] of [[0.3, 0.3], [0.58, 0.27]] as P2[]) {
    const cx = u * w, cy = h * 0.5, rad = r * h;
    const rg = g.createRadialGradient(cx - rad * 0.2, cy - rad * 0.25, rad * 0.05, cx, cy, rad);
    rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.35, "#c9cfd6"); rg.addColorStop(0.75, "#6f767e"); rg.addColorStop(1, "#2b2f34");
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#20252b"; g.beginPath(); g.arc(cx, cy, rad * 0.42, 0, Math.PI * 2); g.fill();
    const lg = g.createRadialGradient(cx - rad * 0.12, cy - rad * 0.12, 1, cx, cy, rad * 0.38); lg.addColorStop(0, "#e9f2ff"); lg.addColorStop(1, "#5b6670");
    g.fillStyle = lg; g.beginPath(); g.arc(cx, cy, rad * 0.36, 0, Math.PI * 2); g.fill();
  }
  // amber indicator at the outer end
  const ag = g.createLinearGradient(w * 0.78, 0, w, 0); ag.addColorStop(0, "#c9771a"); ag.addColorStop(1, "#f0a53a");
  g.fillStyle = ag; g.fillRect(w * 0.78, h * 0.18, w * 0.22, h * 0.64);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(255,220,150,0.5)"; g.fillRect(w * (0.8 + i * 0.033), h * 0.2, 3, h * 0.6); }
  // LED daytime strip along the bottom edge
  g.fillStyle = "#f3f7ff"; g.fillRect(w * 0.08, h * 0.83, w * 0.68, h * 0.05);
  g.strokeStyle = "#0b0c0d"; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
});
const tailTex = () => canvasTex("tail", 256, 512, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, w, 0); bg.addColorStop(0, "#7d0b10"); bg.addColorStop(1, "#b0141a");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // brake/tail chambers with ring optics (top), indicator (amber), reverse (white), reflector (bottom)
  for (let i = 0; i < 3; i++) {
    const cy = h * (0.12 + i * 0.12), cx = w * 0.52;
    const rg = g.createRadialGradient(cx, cy, 2, cx, cy, h * 0.06); rg.addColorStop(0, "#ff6a5e"); rg.addColorStop(0.6, "#c71d22"); rg.addColorStop(1, "#6d0a0d");
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, h * 0.055, 0, Math.PI * 2); g.fill();
  }
  const sec = (y0: number, y1: number, a: string, b: string) => { const lg = g.createLinearGradient(0, h * y0, 0, h * y1); lg.addColorStop(0, a); lg.addColorStop(0.5, b); lg.addColorStop(1, a); g.fillStyle = lg; g.fillRect(w * 0.08, h * y0, w * 0.86, h * (y1 - y0)); g.fillStyle = "#1a0607"; g.fillRect(0, h * y1, w, h * 0.015); };
  sec(0.47, 0.62, "#d07a12", "#ffb43c");
  sec(0.635, 0.78, "#cfd2d4", "#ffffff");
  sec(0.795, 0.93, "#5e0a0d", "#a3141a");
  g.fillStyle = "#1a0607"; g.fillRect(0, h * 0.455, w, h * 0.015);
  for (let y = 0; y < h; y += 10) { g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(0, y, w, 3); }
  g.strokeStyle = "#140405"; g.lineWidth = 8; g.strokeRect(0, 0, w, h);
});
const grilleTex = () => canvasTex("grille", 512, 192, (g, w, h) => {
  g.fillStyle = "#0e0f10"; g.fillRect(0, 0, w, h);
  const s = 14;
  for (let row = 0; row * s * 0.86 < h + s; row++) for (let col = 0; col * s < w + s; col++) {
    const cx = col * s + (row % 2) * s * 0.5, cy = row * s * 0.86;
    g.fillStyle = "#262829"; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; g.lineTo(cx + Math.cos(a) * s * 0.52, cy + Math.sin(a) * s * 0.52); }
    g.closePath(); g.fill();
    g.fillStyle = "#050505"; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; g.lineTo(cx + Math.cos(a) * s * 0.36, cy + Math.sin(a) * s * 0.36); }
    g.closePath(); g.fill();
  }
  // chrome surround strip along the top
  const cg = g.createLinearGradient(0, 0, 0, h * 0.14); cg.addColorStop(0, "#f2f4f6"); cg.addColorStop(0.5, "#8d949b"); cg.addColorStop(1, "#d7dbe0");
  g.fillStyle = cg; g.fillRect(0, 0, w, h * 0.12);
  g.strokeStyle = "#1a1b1c"; g.lineWidth = 8; g.strokeRect(0, 0, w, h);
});
const holeTex = () => canvasTex("hole", 128, 128, (g, w) => {
  g.clearRect(0, 0, w, w);
  const c = w / 2;
  // chipped paint ring (bare metal), jagged
  g.fillStyle = "#a9a7a2"; g.beginPath();
  for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2, r = c * (0.78 + R(`h${k}`) * 0.2); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); }
  g.fill();
  g.fillStyle = "#5c5a57"; g.beginPath(); g.arc(c, c, c * 0.6, 0, Math.PI * 2); g.fill();
  // the petals torn inward and the dark hole
  g.fillStyle = "#050505"; g.beginPath();
  for (let k = 0; k <= 18; k++) { const a = (k / 18) * Math.PI * 2, r = c * (0.36 + (k % 2) * 0.1 + R(`j${k}`) * 0.06); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); }
  g.fill();
  g.strokeStyle = "rgba(30,28,26,0.7)"; g.lineWidth = 2;
  for (let k = 0; k < 7; k++) { const a = R(`q${k}`) * Math.PI * 2; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.45, c + Math.sin(a) * c * 0.45); g.lineTo(c + Math.cos(a) * c * 0.95, c + Math.sin(a) * c * 0.95); g.stroke(); }
});
/** a puddle's outline: a union of soft blobs (alpha) */
function blobTex(key: string, color: string, alpha: number, soft: number) {
  return canvasTex(key, 512, 512, (g, w) => {
    g.clearRect(0, 0, w, w);
    const c = w / 2;
    for (let i = 0; i < 26; i++) {
      const a = R(`${key}a${i}`) * Math.PI * 2, d = Math.pow(R(`${key}d${i}`), 0.8) * c * 0.55, r = c * (0.14 + R(`${key}r${i}`) * 0.24);
      const x = c + Math.cos(a) * d * 1.1, y = c + Math.sin(a) * d * 0.85;
      const rg = g.createRadialGradient(x, y, r * (1 - soft), x, y, r);
      rg.addColorStop(0, `rgba(${color},${alpha})`); rg.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
}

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
const M = {
  paint: () => cached("paint", () => finish(new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: paintTex(), roughness: 0.36, metalness: 0.1, clearcoat: 0.75, clearcoatRoughness: 0.14 }), "paint")),
  glass: () => cached("glass", () => new THREE.MeshPhysicalMaterial({ color: "#3a4a52", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.5, clearcoat: 1 })),
  trim: () => std("trim", "#111213", 0.4, 0.1),
  liner: () => std("liner", "#18191a", 0.85, 0),
  plastic: () => std("plastic", "#1d1e1f", 0.7, 0),
  cupMat: () => std("cupMat", "#1b1c1d", 0.7, 0, { side: THREE.DoubleSide }),
  under: () => std("under", "#6b6964", 0.7, 0.35),
  steelCut: () => std("steelCut", "#9a9893", 0.45, 0.6),
  dashLow: () => std("dashLow", "#a39a88", 0.75, 0),
  valance: () => std("valance", "#1c1d1e", 0.62, 0),
  inner: () => cached("inner", () => finish(new THREE.MeshStandardMaterial({ color: "#3b3a39", roughness: 0.85, side: THREE.BackSide }))),
  headliner: () => cached("headliner", () => finish(new THREE.MeshStandardMaterial({ color: "#a39d93", roughness: 0.95, side: THREE.BackSide }))),
  hidden: () => cached("hidden", () => new THREE.MeshBasicMaterial({ visible: false })),
  rubber: () => cached("rubber", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: tyreTex(), bumpMap: tyreTex(), bumpScale: 2.5, roughness: 0.92 }), "rubber")),
  hose: () => std("hose", "#141414", 0.75, 0),
  alloy: () => std("alloy", "#bfc3c7", 0.3, 0.85),
  alloyDark: () => std("alloyDark", "#8a8e93", 0.4, 0.75),
  disc: () => std("disc", "#b0ada7", 0.3, 0.85),
  hdpe: () => std("hdpe", "#252628", 0.8, 0, { envMapIntensity: 0.35 }),
  module: () => std("module", "#7d7c78", 0.5, 0.1, { envMapIntensity: 0.4 }),
  nylon: () => std("nylon", "#d5d0c2", 0.5, 0),
  foam: () => cached("foamT", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: foamTex(), roughness: 0.97 })),
  piping: () => std("piping", "#2a2724", 0.8, 0),
  pudM: () => cached("pudM", () => new THREE.MeshPhysicalMaterial({ color: "#b87622", roughness: 0.04, transparent: true, opacity: 0.74, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.35, iridescenceIOR: 1.3, iridescenceThicknessRange: [300, 700], envMapIntensity: 1.1, polygonOffset: true, polygonOffsetFactor: -3 })),
  meniscus: () => cached("menis", () => new THREE.MeshPhysicalMaterial({ color: "#ffd47a", roughness: 0.02, transparent: true, opacity: 0.9, depthWrite: false, clearcoat: 1, emissive: "#a35a00", emissiveIntensity: 0.35 })),
  wet: () => cached("wetM", () => new THREE.MeshStandardMaterial({ map: wetTex(), color: "#ffffff", roughness: 0.25, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
  jet: () => cached("jetM", () => new THREE.MeshPhysicalMaterial({ color: "#f4ac3a", roughness: 0.03, transparent: true, opacity: 0.85, depthWrite: false, clearcoat: 1, emissive: "#7a4200", emissiveIntensity: 0.25 })),
  strap: () => std("strap", "#1b1c1d", 0.5, 0.5),
  felt: () => std("felt", "#6d655a", 0.98, 0),
  bolster: () => std("bolster", "#3f3b36", 0.9, 0),
  steel: () => std("steel", "#8f8c87", 0.42, 0.85),
  zinc: () => std("zinc", "#a7a9a5", 0.38, 0.8),
  black: () => std("black", "#3a3c3f", 0.5, 0.4),
  tankM: () => std("tankM", "#35373a", 0.62, 0.45),
  rust: () => std("rust", "#6c5444", 0.72, 0.55),
  chrome: () => std("chrome", "#e2e6e9", 0.1, 1),
  caliper: () => std("caliper", "#6a6863", 0.45, 0.6),
  spring: () => std("spring", "#3f9a4a", 0.38, 0.35),
  seat: () => cached("seatF", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: fabricTex(), roughness: 0.96 })),
  dash: () => std("dash", "#3a3a3d", 0.7, 0),
  carpet: () => std("carpet", "#2b2a29", 0.98, 0),
  amber: () => std("amber", "#e08a1c", 0.2, 0.1, { emissive: "#6a3400", emissiveIntensity: 0.3 }),
  mirror: () => std("mirror", "#c9d3dc", 0.05, 1),
  plate: () => cached("plate", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: plateTex(), roughness: 0.45, metalness: 0.2 }))),
  head: () => cached("head", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: headTex(), roughness: 0.12, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03 })),
  tail: () => cached("tail", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: tailTex(), roughness: 0.15, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, emissive: "#ff2a1a", emissiveMap: tailTex(), emissiveIntensity: 0.22 })),
  grille: () => cached("grille", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: grilleTex(), roughness: 0.5, metalness: 0.3 }))),
  hole: () => cached("hole", () => new THREE.MeshStandardMaterial({ map: holeTex(), transparent: true, alphaTest: 0.25, roughness: 0.6, metalness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })),
  cutEdge: () => std("cutEdge", "#d8392b", 0.5, 0.1, { emissive: "#8a1b10", emissiveIntensity: 0.45 }),
  petrol: (o: number) => cached(`petrol${Math.round(o * 20)}`, () => new THREE.MeshPhysicalMaterial({ color: "#d49a2e", roughness: 0.02, metalness: 0, transparent: true, opacity: Math.round(o * 20) / 20, depthWrite: false, clearcoat: 1, envMapIntensity: 1.6 })),
  stain: () => cached("stain", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: blobTex("stain", "38,28,18", 0.85, 0.5), transparent: true, depthWrite: false, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -1 })),
  film: () => cached("film", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: blobTex("film", "176,118,34", 0.88, 0.25), transparent: true, depthWrite: false, roughness: 0.04, metalness: 0, clearcoat: 1, iridescence: 0.7, specularIntensity: 0.5, iridescenceIOR: 1.35, iridescenceThicknessRange: [250, 700], envMapIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -2 })),
};

// ---- the cut (world-space clipping planes from the car's own frame) -------------------------------------------------

function useCut(cut: number, group: React.RefObject<THREE.Group | null>) {
  const set = useMemo(() => ({ local: [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()], world: [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()], mats: new Map<THREE.Material, THREE.Material>() }), []);
  const k = sm(cut);
  const zc = lerp(0.9, CUT.z, k);
  set.local[0]!.set(new THREE.Vector3(0, 0, -1), zc);
  set.local[1]!.set(new THREE.Vector3(1, 0, 0), -CUT.x1);
  set.local[2]!.set(new THREE.Vector3(-1, 0, 0), CUT.x0);
  set.local[3]!.set(new THREE.Vector3(0, 1, 0), -CUT.yTop);
  useLayoutEffect(() => {
    const g = group.current;
    if (g) g.updateWorldMatrix(true, false);
    const mw = g ? g.matrixWorld : new THREE.Matrix4();
    set.local.forEach((p, i) => set.world[i]!.copy(p).applyMatrix4(mw));
  });
  const on = cut > 0.001;
  return (m: THREE.Material): THREE.Material => {
    if (!on) return m;
    let c = set.mats.get(m);
    if (!c) { c = m.clone(); c.clippingPlanes = set.world; c.clipIntersection = true; c.clipShadows = true; set.mats.set(m, c); }
    return c;
  };
}

// ---- geometry, built once -------------------------------------------------------------------------------------------

type Geo = ReturnType<typeof buildGeo>;
let GEO: Geo | null = null;
const geo = () => (GEO ??= buildGeo());

/** a closed outline through (x, y, corner radius) points */
function roundShape(pts: [number, number, number][]): THREE.Shape {
  const n = pts.length, s = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const p = pts[i]!, a = pts[(i - 1 + n) % n]!, b = pts[(i + 1) % n]!;
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(p[2], da / 2), rb = Math.min(p[2], db / 2);
    const p0: P2 = [p[0] + ((a[0] - p[0]) / da) * ra, p[1] + ((a[1] - p[1]) / da) * ra];
    const p1: P2 = [p[0] + ((b[0] - p[0]) / db) * rb, p[1] + ((b[1] - p[1]) / db) * rb];
    if (i === 0) s.moveTo(p0[0], p0[1]); else s.lineTo(p0[0], p0[1]);
    s.quadraticCurveTo(p[0], p[1], p1[0], p1[1]);
  }
  s.closePath();
  return s;
}
const polyShape = (pts: P2[]) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };

/** a pressed-steel floor panel across the car (half width w, length len along x): ribs along it, a tunnel if asked */
function panGeo(w: number, len: number, tunnel: boolean): THREE.BufferGeometry {
  const top: P2[] = [];
  const ribs = [-0.5, -0.36, -0.22, 0.22, 0.36, 0.5];
  for (let i = 0; i <= 120; i++) {
    const z = -w + (2 * w * i) / 120;
    let y = 0;
    for (const c of ribs) { const d = Math.abs(z - c); if (d < 0.035) y += 0.026 * 0.5 * (1 + Math.cos((d / 0.035) * Math.PI)); }
    if (tunnel) { const d = Math.abs(z); y += d < 0.09 ? 0.1 : d < 0.16 ? 0.1 * 0.5 * (1 + Math.cos(((d - 0.09) / 0.07) * Math.PI)) : 0; }
    top.push([z, y]);
  }
  const pts: P2[] = [...top, ...top.slice().reverse().map(([z, y]) => [z, y - 0.004] as P2)];
  return bevelExtrude(polyShape(pts), len, 0.001, 1, 4).rotateY(Math.PI / 2);
}
/** a cut face (sheet steel shown in section): the ring between an outer and an inner line, `t` thick, in the plane x */
function sectionGeo(outer: (y: number) => number, inner: (y: number) => number, y0: number, y1: number, t = 0.004): THREE.BufferGeometry {
  const N = 14, o: P2[] = [], h: P2[] = [];
  for (let i = 0; i <= N; i++) { const y = lerp(y0, y1, i / N); o.push([-outer(y), y]); }
  for (let i = N; i >= 0; i--) { const y = lerp(y0, y1, i / N); o.push([-inner(y), y]); }
  for (let i = 0; i <= N; i++) { const y = lerp(y0 + t, y1 - t, i / N); h.push([-(outer(y) - t), y]); }
  for (let i = N; i >= 0; i--) { const y = lerp(y0 + t, y1 - t, i / N); h.push([-(inner(y) + t), y]); }
  const s = polyShape(o);
  s.holes.push(polyShape(h.reverse()));
  return new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }).rotateY(Math.PI / 2);
}

function buildGeo() {
  // the lower body
  const archEdges = ARCHES.flatMap((a) => [a - ARCH_R - 0.0015, a - ARCH_R, a + ARCH_R, a + ARCH_R + 0.0015]);
  const xs = stations(0.02, X0, X1, [...archEdges, WS_BASE, HATCH_BASE, CUT.x1, CUT.x0]);
  const lowerLoops = xs.map((x) => mirrorLoop(lowerSectionRight(x)));
  const lower = loft(xs, lowerLoops, (xm, e) => {
    if (e.s === "X" || e.s === "G") return -1;
    if (e.s === "A" && cabin(xm)) return -1;
    if (e.s === "D" || e.s === "E") return 1;
    return 0;
  }, 2, [{ at: 0, dir: -1 }, { at: xs.length - 1, dir: 1 }]);
  // the greenhouse
  const winEdges = SIDE_WIN.flatMap(([a, b]) => [a, a - 0.022, b, b + 0.022]);
  const gx = stations(0.012, HATCH_BASE, WS_BASE, [...winEdges, WS_TOP, WS_TOP + 0.045, HATCH_TOP, HATCH_TOP - 0.04, HATCH_BASE + 0.035, WS_BASE - 0.035]);
  const ghLoops = gx.map((x) => mirrorLoop(ghSectionRight(x)));
  const green = loft(gx, ghLoops, (xm, e) => {
    if (e.s === "s") return sideCls(xm, e.k ?? 0, e.n ?? 11);
    if (e.s === "t") return topCls(xm, e.k ?? 0);
    return 0;
  }, 3);

  // seams (both sides): doors, bumpers, bonnet, tailgate, flap
  const seams: THREE.BufferGeometry[] = [];
  const doorLines: P2[][] = [
    [[0.725, 0.955], [0.75, 0.8], [0.755, 0.55], [0.74, 0.315]],
    sampleLine([0.74, 0.315], [-0.92, 0.315], 14),
    [[-0.365, 0.985], [-0.375, 0.7], [-0.38, 0.315]],
    [[-1.0, 1.0], [-1.01, 0.88], [-1.03, 0.66], ...arc(CAR.rearAxle, CAR.tyreR, 0.43, 46, 22, 7), [-0.92, 0.4], [-0.92, 0.315]],
    [...arc(CAR.frontAxle, CAR.tyreR, 0.43, 36, 52, 3), [1.6, 0.645], [1.66, 0.648]],
    [...arc(CAR.rearAxle, CAR.tyreR, 0.43, 146, 128, 3), [-1.66, 0.625], [-1.72, 0.625], [-1.78, 0.625]],
  ];
  for (const side of [1, -1] as const) for (const l of doorLines) seams.push(tube(onSide(l, side), 0.0028));
  const rb: V3[] = [];
  for (let x = -1.78; x >= X0 + 0.001; x -= 0.01) rb.push([x, 0.625, skinZ(x, 0.625) + 0.0006]);
  for (let z = skinZ(X0, 0.625) - 0.01; z >= -skinZ(X0, 0.625) + 0.01; z -= 0.06) rb.push([X0 - 0.0006, 0.625, z]);
  for (let x = X0 + 0.001; x <= -1.78; x += 0.01) rb.push([x, 0.625, -(skinZ(x, 0.625) + 0.0006)]);
  seams.push(tube(rb, 0.0028, false, 6, 2));
  for (const s of [1, -1]) seams.push(tube([[X0 - 0.0006, 0.628, s * 0.5], [X0 - 0.0006, 0.8, s * 0.5], [X0 - 0.0006, 0.97, s * 0.5]], 0.0028));
  const bonnetC = (x: number) => hwAt(x, yT(x) - radii(x).rT) - radii(x).rT - 0.015;
  const bf: V3[] = [];
  for (let z = -bonnetC(1.72); z <= bonnetC(1.72) + 1e-6; z += bonnetC(1.72) / 8) bf.push([1.72, topY(1.72, z) + 0.0008, z]);
  seams.push(tube(bf, 0.0028));
  for (const s of [1, -1]) {
    const pts: V3[] = [];
    for (let x = 1.72; x >= WS_BASE + 0.02; x -= 0.04) { const z = s * bonnetC(x); pts.push([x, topY(x, z) + 0.0008, z]); }
    seams.push(tube(pts, 0.0028, false, 6, 2));
  }
  const flapPts: V3[] = [];
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x = FILLER.flap[0] + Math.sign(c) * Math.abs(c) ** 0.5 * 0.062, y = FILLER.flap[1] + Math.sign(s) * Math.abs(s) ** 0.5 * 0.055;
    flapPts.push([x, y, skinZ(x, y) + 0.0008]);
  }
  const flapSeam = tube(flapPts, 0.0024, true, 5, 3);
  const flap = projPatch([FILLER.flap[0], FILLER.flap[1], 1.2], [1, 0, 0], [0, 1, 0], [0, 0, -1], 0.118, 0.104, { n: 5, lift: () => 0.0018, rings: 4, segs: 32 });

  // lamps: headlamps swept back along the bonnet edge, tall tail lamps on the corners
  const hl = (s: 1 | -1) => projPatch([1.64, 0.745, s * 0.6], [-0.4, 0.09, s * 0.3], [0.05, 1, s * 0.1], [-0.62, -0.55, -s * 0.56], 0.5, 0.15, { n: 4, taper: 0.45, lift: (r) => 0.004 + 0.008 * (1 - r * r) });
  const tl = (s: 1 | -1) => projPatch([-1.81, 0.875, s * 0.69], [0.37, 0, s * 0.93], [0, 1, 0], [0.93, 0, -s * 0.37], 0.25, 0.31, { n: 5, lift: (r) => 0.004 + 0.007 * (1 - r * r) });
  const headR = hl(1), headL = hl(-1), tailR = tl(1), tailL = tl(-1);
  const grille = projPatch([1.85, 0.655, 0], [0, 0, 1], [0.25, 0.97, 0], [-1, -0.2, 0], 0.66, 0.13, { n: 6, taper: 0, lift: () => 0.003, rings: 6, segs: 48 });
  const intake = projPatch([1.9, 0.355, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0], 0.86, 0.075, { n: 6, lift: () => 0.002, rings: 5, segs: 48 });
  // slats across the grille and the intake, following the nose
  const slat = (y: number, w: number, d: V3) => {
    const pts: V3[] = [];
    for (let i = 0; i <= 12; i++) { const z = -w + (2 * w * i) / 12; const p = project(new THREE.Vector3(2.3, y - d[1] * 0.45, z), new THREE.Vector3(...d)); pts.push([p.x + 0.006, p.y, p.z]); }
    return tube(pts, 0.0055, false, 6, 3);
  };
  const slats = [slat(0.625, 0.3, [-1, -0.2, 0]), slat(0.655, 0.31, [-1, -0.2, 0]), slat(0.685, 0.31, [-1, -0.2, 0]), slat(0.345, 0.4, [-1, 0, 0]), slat(0.37, 0.41, [-1, 0, 0])];
  // fog lamps: a pocket in the bumper, a chrome bowl and a lens
  const fogAt = ([1, -1] as const).map((s) => { const p = project(new THREE.Vector3(2.3, 0.36, s * 0.53), new THREE.Vector3(-1, 0, 0)); return [p.x, p.y, p.z] as V3; });
  const fogR = projPatch([1.9, 0.36, 0.53], [0, 0, 1], [0, 1, 0], [-1, 0, 0], 0.11, 0.085, { n: 2.6, lift: () => 0.003, rings: 4, segs: 28 });
  const fogL = projPatch([1.9, 0.36, -0.53], [0, 0, -1], [0, 1, 0], [-1, 0, 0], 0.11, 0.085, { n: 2.6, lift: () => 0.003, rings: 4, segs: 28 });
  const fogCup = new THREE.LatheGeometry([new THREE.Vector2(0.034, 0), new THREE.Vector2(0.03, -0.012), new THREE.Vector2(0.018, -0.022), new THREE.Vector2(0.001, -0.026)], 24).rotateZ(-Math.PI / 2);
  const reflR = projPatch([-1.9, 0.38, 0.5], [0, 0, 1], [0, 1, 0], [1, 0, 0], 0.1, 0.03, { n: 6, lift: () => 0.009, rings: 3, segs: 24 });
  const reflL = projPatch([-1.9, 0.38, -0.5], [0, 0, -1], [0, 1, 0], [1, 0, 0], 0.1, 0.03, { n: 6, lift: () => 0.009, rings: 3, segs: 24 });
  const repR = projPatch([1.0, 0.78, 1.2], [1, 0, 0], [0, 1, 0], [0, 0, -1], 0.06, 0.022, { n: 2.5, lift: () => 0.003, rings: 3, segs: 24 });
  const repL = projPatch([1.0, 0.78, -1.2], [-1, 0, 0], [0, 1, 0], [0, 0, 1], 0.06, 0.022, { n: 2.5, lift: () => 0.003, rings: 3, segs: 24 });
  const cowl = projPatch([WS_BASE + 0.02, 1.3, 0], [0, 0, 1], [1, 0, 0], [0, -1, 0], 1.3, 0.05, { n: 8, lift: () => 0.002, rings: 3, segs: 48 });
  const dish = (x: number, side: 1 | -1) => projPatch([x, 0.88, side * 1.2], [side, 0, 0], [0, 1, 0], [0, 0, -side], 0.13, 0.05, { n: 2.4, lift: () => 0.0012, rings: 3, segs: 28 });
  const dishes = [dish(-0.22, 1), dish(-0.9, 1), dish(-0.22, -1), dish(-0.9, -1)];

  // wheels: tyre, 5-spoke alloy with open windows, nuts, cap; discs and drums
  const tyre = new THREE.LatheGeometry(TYRE_PTS.map(([r, a]) => new THREE.Vector2(r, a)), 72).rotateX(Math.PI / 2);
  const face = new THREE.Shape();
  face.absarc(0, 0, 0.168, 0, Math.PI * 2, false);
  for (let k = 0; k < 5; k++) {
    const ph = (k / 5) * Math.PI * 2 + Math.PI / 2, hw = 0.47;
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.152, ph - hw, ph + hw, false);
    hole.absarc(0, 0, 0.058, ph + hw - 0.08, ph - hw + 0.08, true);
    hole.closePath();
    face.holes.push(hole);
  }
  const rimFace = bevelExtrude(face, 0.026, 0.006, 3, 36);
  const barrel = new THREE.CylinderGeometry(0.176, 0.176, 0.13, 48, 1, true).rotateX(Math.PI / 2);
  const lip = new THREE.TorusGeometry(0.172, 0.007, 8, 56);
  const hubCap = new THREE.LatheGeometry([new THREE.Vector2(0, 0.02), new THREE.Vector2(0.02, 0.018), new THREE.Vector2(0.034, 0.008), new THREE.Vector2(0.04, 0)], 24).rotateX(Math.PI / 2);
  const nut = new THREE.CylinderGeometry(0.009, 0.009, 0.02, 6).rotateX(Math.PI / 2);
  const disc = new THREE.CylinderGeometry(0.125, 0.125, 0.018, 48).rotateX(Math.PI / 2);
  const drum = new THREE.CylinderGeometry(0.112, 0.112, 0.06, 40).rotateX(Math.PI / 2);
  const hubHat = new THREE.CylinderGeometry(0.068, 0.068, 0.05, 32).rotateX(Math.PI / 2);
  const shell = new THREE.LatheGeometry([new THREE.Vector2(0.056, 0), new THREE.Vector2(0.055, 0.025), new THREE.Vector2(0.048, 0.052), new THREE.Vector2(0.03, 0.07), new THREE.Vector2(0.001, 0.075)], 32);
  shell.rotateZ(-Math.PI / 2);
  const mirrorGlass = new THREE.CircleGeometry(0.052, 32).rotateY(-Math.PI / 2);

  // the tank: a blow-moulded saddle tank (a tunnel under its middle), extruded along the car, with its pinch-off seam
  const tank = bevelExtrude(roundShape([[-0.32, 0, 0.04], [-0.085, 0, 0.02], [-0.06, 0.085, 0.03], [0.06, 0.085, 0.03], [0.085, 0, 0.02], [0.32, 0, 0.04], [0.32, 0.165, 0.05], [0.27, 0.21, 0.03], [-0.32, 0.21, 0.04]]), 0.4, 0.016, 3, 10).rotateY(Math.PI / 2);
  const seamShape = roundShape([[-0.226, -0.348, 0.05], [0.226, -0.348, 0.05], [0.226, 0.348, 0.05], [-0.226, 0.348, 0.05]]);
  seamShape.holes.push(roundShape([[-0.198, -0.318, 0.04], [-0.198, 0.318, 0.04], [0.198, 0.318, 0.04], [0.198, -0.318, 0.04]]));
  const tankSeam = bevelExtrude(seamShape, 0.011, 0.003, 2, 12).rotateX(-Math.PI / 2);
  const lockTab = new THREE.BoxGeometry(0.014, 0.012, 0.02);
  // the filler: cup behind the flap -> steel pipe inside the quarter, in front of the arch -> rubber hose -> tank spigot
  const pipePts: V3[] = [[-1.32, 0.855, 0.765], [-1.26, 0.83, 0.72], [-1.1, 0.77, 0.69], [-0.95, 0.68, 0.66], [-0.86, 0.58, 0.6], [-0.83, 0.5, 0.5]];
  const hosePts: V3[] = [[-0.83, 0.5, 0.5], [-0.815, 0.465, 0.41], [-0.8, 0.44, 0.33]];
  const pipe = tube(pipePts, 0.021, false, 12, 10);
  const hose = tube(hosePts, 0.026, false, 12, 10);
  const vent = tube([...pipePts.map(([x, y, z], i) => [x + 0.035, y + (i === 0 ? 0.02 : 0.03), z - 0.005] as V3), [-0.74, 0.5, 0.36], [-0.6, 0.47, 0.2]], 0.0055, false, 6, 8);
  const feed = tube([[-0.68, 0.49, 0.1], [-0.5, 0.5, -0.16], [-0.42, 0.47, -0.2], [-0.4, 0.27, -0.22], [0.2, 0.24, -0.24], [1.0, 0.27, -0.26]], 0.005, false, 6, 10);
  const ret = tube([[-0.71, 0.49, 0.1], [-0.5, 0.505, -0.13], [-0.43, 0.475, -0.18], [-0.41, 0.27, -0.2], [0.2, 0.24, -0.21], [1.0, 0.27, -0.23]], 0.004, false, 6, 10);
  const harness = tube([[-0.66, 0.5, 0.12], [-0.6, 0.53, -0.04], [-0.5, 0.52, 0.06], [-0.43, 0.48, 0.1]], 0.006, false, 6, 8);
  // exhaust: front pipe, converter, under the floor beside the tank (resonator), under the beam, silencer, tailpipe
  const exPts: V3[] = [[1.32, 0.32, -0.05], [1.08, 0.25, -0.04], [0.3, 0.245, -0.02], [-0.1, 0.25, 0], [-0.46, 0.275, 0], [-0.86, 0.275, 0], [-1.0, 0.25, -0.04], [-1.19, 0.226, -0.18], [-1.42, 0.27, -0.3]];
  const exhaust = tube(exPts, 0.022, false, 10, 10);
  const tail = tube([[-1.72, 0.28, -0.46], [-1.82, 0.275, -0.47], [-1.9, 0.268, -0.475]], 0.024, false, 12, 6);
  const sil = new THREE.Shape(); sil.absellipse(0, 0, 0.15, 0.065, 0, Math.PI * 2, false, 0);
  const silencer = bevelExtrude(sil, 0.42, 0.02, 3, 32);
  const resonator = new THREE.LatheGeometry([new THREE.Vector2(0.022, -0.17), new THREE.Vector2(0.05, -0.13), new THREE.Vector2(0.056, -0.1), new THREE.Vector2(0.056, 0.1), new THREE.Vector2(0.05, 0.13), new THREE.Vector2(0.022, 0.17)], 28).rotateZ(Math.PI / 2);
  const cat = new THREE.LatheGeometry([new THREE.Vector2(0.022, -0.17), new THREE.Vector2(0.05, -0.1), new THREE.Vector2(0.055, 0), new THREE.Vector2(0.05, 0.1), new THREE.Vector2(0.022, 0.17)], 24).rotateZ(Math.PI / 2);
  const helix = (r: number, h: number, turns: number) => {
    const pts: V3[] = [];
    const N = turns * 16;
    for (let i = 0; i <= N; i++) { const a = (i / 16) * Math.PI * 2; pts.push([r * Math.cos(a), (i / N) * h, r * Math.sin(a)]); }
    return tube(pts, 0.0068, false, 6, 3);
  };
  const rearSpring = helix(0.055, 0.215, 5);
  const frontSpring = helix(0.07, 0.2, 5);
  // seats: front buckets with raised bolsters, a rear bench whose cushion lifts on its front hinge
  const seatShape = polyShape([[0.15, 0.4], [0.16, 0.5], [0.12, 0.535], [-0.2, 0.525], [-0.25, 0.56], [-0.31, 1.06], [-0.36, 1.1], [-0.43, 1.08], [-0.41, 0.95], [-0.37, 0.48], [-0.32, 0.4]]);
  const seat = bevelExtrude(seatShape, 0.36, 0.03, 3, 12).translate(0.1, 0, 0);
  const bolster = bevelExtrude(seatShape, 0.07, 0.03, 3, 12).translate(0.115, 0.02, 0);
  const cushionShape = polyShape([[-0.5, 0.49], [-0.49, 0.6], [-0.53, 0.635], [-0.9, 0.625], [-0.94, 0.6], [-0.95, 0.49]]);
  const cushion = bevelExtrude(cushionShape, 1.26, 0.035, 3, 12);
  const backShape = polyShape([[-0.92, 0.47], [-0.93, 0.62], [-0.97, 0.66], [-1.05, 1.08], [-1.1, 1.12], [-1.16, 1.1], [-1.15, 0.98], [-1.07, 0.47]]);
  const benchBack = bevelExtrude(backShape, 1.26, 0.04, 3, 12);
  const cushionFoam = bevelExtrude(polyShape([[-0.52, 0.49], [-0.515, 0.53], [-0.93, 0.53], [-0.935, 0.49]]), 1.22, 0.01, 2, 6);
  const cushionSeams = [-0.63, -0.21, 0.21, 0.63].map((z) => tube([[-0.495, 0.6, z], [-0.53, 0.64, z], [-0.9, 0.63, z], [-0.945, 0.6, z]], Math.abs(z) > 0.5 ? 0.006 : 0.0035, false, 5, 6));
  const backSeams = [-0.63, -0.21, 0.21, 0.63].map((z) => tube([[-0.925, 0.63, z], [-0.965, 0.665, z], [-1.045, 1.085, z], [-1.1, 1.125, z], [-1.16, 1.105, z]], Math.abs(z) > 0.5 ? 0.006 : 0.0035, false, 5, 6));
  const backCap = new THREE.ExtrudeGeometry(backShape, { depth: 0.002, bevelEnabled: false });
  const backFoam = (() => { const g = new THREE.ExtrudeGeometry(backShape, { depth: 0.002, bevelEnabled: false }); g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox!.getCenter(c); return g.translate(-c.x, -c.y, 0).scale(0.86, 0.94, 1).translate(c.x, c.y, 0); })();
  const valance = projPatch([-2.2, 0.375, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0], 1.3, 0.09, { n: 7, lift: () => 0.006, rings: 4, segs: 48 });
  const dashShape = polyShape([[0.84, 0.95], [0.54, 0.95], [0.43, 0.9], [0.42, 0.76], [0.51, 0.62], [0.68, 0.5], [0.84, 0.5]]);
  const dash = bevelExtrude(dashShape, 1.42, 0.03, 3, 12);
  const binnacle = bevelExtrude(polyShape([[0.56, 0.95], [0.5, 0.99], [0.47, 0.985], [0.48, 0.95]]), 0.34, 0.012, 2, 8);
  // the roof spoiler over the hatch glass, with its stop lamp
  const y0s = yR(-1.38);
  const spoiler = bevelExtrude(polyShape([[-1.38, y0s + 0.004], [-1.5, y0s - 0.01], [-1.62, y0s - 0.04], [-1.665, y0s - 0.07], [-1.6, y0s - 0.09], [-1.5, yR(-1.5) - 0.012], [-1.4, yR(-1.4) - 0.012]]), 1.06, 0.012, 3, 16);
  // rear axle: a twist beam (V section) welded to two trailing arms
  const beam = bevelExtrude(polyShape([[-0.045, 0.03], [0, -0.035], [0.045, 0.03], [0.035, 0.035], [0, -0.02], [-0.035, 0.035]]), 1.12, 0.004, 1, 4);
  const arm = bevelExtrude(polyShape([[0.04, 0.035], [-0.46, 0.03], [-0.51, 0.0], [-0.46, -0.035], [0.04, -0.025], [0.06, 0.005]]), 0.05, 0.008, 2, 8);
  // floor pans (pressed, ribbed): front with its tunnel, the pocket over the tank, the boot
  const panFront = panGeo(0.68, 1.18, true);
  const panTank = panGeo(0.68, 0.44, false);
  const panBoot = panGeo(0.55, 0.82, false);
  // the petrol: a stream from the tank's hole under gravity
  const streamPts: V3[] = [];
  const v = 0.85, h0 = HOLE.tank[1] - 0.004, tl2 = Math.sqrt((2 * h0) / 9.8);
  for (let i = 0; i <= 24; i++) { const t = (i / 24) * tl2; streamPts.push([HOLE.tank[0], HOLE.tank[1] - 4.9 * t * t, HOLE.tank[2] + 0.004 + v * t]); }
  const landing: V3 = [HOLE.tank[0], 0.003, HOLE.tank[2] + v * tl2];
  const stream = tube(streamPts, 0.0085, false, 12, 4);
  const Rr = (a: number) => 0.5 * (1 + 0.16 * Math.sin(a * 3 + 1.2) + 0.08 * Math.sin(a * 7 + 0.4) + 0.04 * Math.sin(a * 13 + 2));
  const pudGeo = (() => {
    const NR = 16, NS = 96, pos: number[] = [0, 0.0012, 0], idx: number[] = [];
    for (let j = 1; j <= NR; j++) for (let i = 0; i < NS; i++) { const a = (i / NS) * Math.PI * 2, f2 = j / NR, r0 = Rr(a) * f2; pos.push(Math.cos(a) * r0 * 1.25, 0.0012 * (1 - f2 * f2) + 0.0002 * Math.sin(a * 23) * f2, Math.sin(a) * r0); }
    for (let i = 0; i < NS; i++) idx.push(0, 1 + ((i + 1) % NS), 1 + i);
    for (let j = 1; j < NR; j++) for (let i = 0; i < NS; i++) { const a = 1 + (j - 1) * NS + i, b2 = 1 + (j - 1) * NS + ((i + 1) % NS), c = a + NS, d = b2 + NS; idx.push(a, b2, c, b2, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  })();
  const pudRim = tube(Array.from({ length: 97 }, (_, i) => { const a = (i / 96) * Math.PI * 2; return [Math.cos(a) * Rr(a) * 1.25, 0.0004, Math.sin(a) * Rr(a)] as V3; }), 0.0022, true, 6, 2);
  const seals = ([1, -1] as const).map((s) => tube(Array.from({ length: 25 }, (_, i) => { const x = lerp(0.62, -1.28, i / 24), fr = ghFrame(x); return [x, fr.y0 + 0.012, s * (fr.hb + 0.004)] as V3; }), 0.0065, false, 6, 3));
  const handle = (() => {
    const s = new THREE.Shape();
    s.moveTo(-0.055, -0.012); s.lineTo(0.055, -0.012); s.quadraticCurveTo(0.065, -0.012, 0.065, 0); s.quadraticCurveTo(0.065, 0.012, 0.055, 0.012); s.lineTo(-0.055, 0.012); s.quadraticCurveTo(-0.065, 0.012, -0.065, 0); s.quadraticCurveTo(-0.065, -0.012, -0.055, -0.012);
    return bevelExtrude(s, 0.02, 0.006, 3, 12);
  })();
  const cup = new THREE.LatheGeometry([new THREE.Vector2(0.001, -0.05), new THREE.Vector2(0.042, -0.05), new THREE.Vector2(0.046, -0.04), new THREE.Vector2(0.048, 0)], 28).rotateX(Math.PI / 2);
  const capG = new THREE.CylinderGeometry(0.03, 0.032, 0.026, 18).rotateX(Math.PI / 2);
  // the cut: sheet-steel sections where the box meets the body (door: skin and inner panel; sill: a box section;
  // the quarter behind the arch), and the skin's top edge
  const sk = (x: number) => (y: number) => skinZ(x, y);
  const cutSections = [
    sectionGeo(sk(CUT.x1), (y) => skinZ(CUT.x1, y) - 0.075, 0.338, CUT.yTop),
    sectionGeo(sk(CUT.x1), () => 0.6, yB(CUT.x1) + 0.006, 0.332),
    sectionGeo(sk(CUT.x0), (y) => skinZ(CUT.x0, y) - 0.03, yB(CUT.x0) + 0.01, CUT.yTop),
  ];
  const edgeO: V3[] = [], edgeI: V3[] = [];
  for (let x = CUT.x0; x <= CUT.x1 + 1e-6; x += 0.05) { edgeO.push([x, CUT.yTop, skinZ(x, CUT.yTop) - 0.002]); edgeI.push([x, CUT.yTop, skinZ(x, CUT.yTop) - 0.075]); }
  const cutEdges = [tube(edgeO, 0.004), tube(edgeI, 0.004)];

  return {
    lower, green, seams, flapSeam, flap, headR, headL, tailR, tailL, grille, intake, slats, fogAt, fogR, fogL, fogCup, reflR, reflL, repR, repL, cowl, dishes,
    tyre, rimFace, barrel, lip, hubCap, nut, disc, drum, hubHat, shell, mirrorGlass, tank, tankSeam, lockTab, pipe, hose, vent, feed, ret, harness, exhaust, tail,
    silencer, resonator, cat, seals, rearSpring, frontSpring, seat, bolster, cushion, cushionFoam, cushionSeams, backSeams, backCap, backFoam, valance, benchBack, pudGeo, pudRim, dash, binnacle, spoiler, beam, arm, panFront, panTank, panBoot,
    stream, landing, handle, cup, capG, cutSections, cutEdges,
    dot: new THREE.SphereGeometry(1, 10, 8), ring: new THREE.TorusGeometry(1, 0.06, 6, 40), cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
    plane: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), disk: new THREE.CircleGeometry(1, 24),
  };
}

// ---- small parts ----------------------------------------------------------------------------------------------------

/** a bevelled box (BevelGeometry) */
const Box: React.FC<{ args: V3; radius?: number; material: THREE.Material; position?: V3; "rotation-z"?: number; castShadow?: boolean }> = ({ args, radius, material, position, castShadow, ...rest }) => (
  <mesh material={material} position={position} rotation-z={rest["rotation-z"] ?? 0} castShadow={castShadow ?? true} receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={q} scale={[r, len, r]} material={m} geometry={geo().cyl} castShadow />;
};

/** one wheel: tyre, 5-spoke alloy, nuts, cap; a disc and caliper in front, a drum at the back. Outer face +z. */
const Wheel: React.FC<{ at: V3; side: 1 | -1; front: boolean; roll: number; off?: boolean }> = ({ at, side, front, roll, off = false }) => {
  const G = geo();
  const nuts = useMemo(() => Array.from({ length: 4 }, (_, k) => { const a = (k / 4) * Math.PI * 2 + Math.PI / 4; return [Math.cos(a) * 0.05, Math.sin(a) * 0.05] as P2; }), []);
  return (
    <group position={at} scale={[1, 1, side]}>
      <group rotation-z={-roll / CAR.tyreR} visible={!off}>
        <mesh geometry={G.tyre} material={M.rubber()} castShadow receiveShadow />
        <mesh geometry={G.rimFace} material={M.alloy()} position-z={0.045} castShadow />
        <mesh geometry={G.barrel} material={M.alloyDark()} />
        <mesh geometry={G.lip} material={M.alloy()} position-z={0.06} />
        <mesh geometry={G.hubCap} material={M.chrome()} position-z={0.058} />
        {nuts.map(([x, y], i) => <mesh key={i} geometry={G.nut} material={M.chrome()} position={[x, y, 0.064]} />)}
        <mesh geometry={G.hubHat} material={M.steel()} position-z={0.012} />
      </group>
      {front ? (
        <>
          <mesh geometry={G.disc} material={M.disc()} position-z={-0.004} />
          <Box args={[0.06, 0.11, 0.055]} radius={0.012} material={M.caliper()} position={[-0.078, 0.078, -0.004]} rotation-z={0.78} />
        </>
      ) : (
        off ? (
          <>
            <mesh geometry={G.hubHat} material={M.steel()} position-z={-0.03} scale={[0.85, 0.85, 1]} />
            {nuts.map(([x, y], i) => <mesh key={i} geometry={G.nut} material={M.zinc()} position={[x * 0.9, y * 0.9, 0.0]} scale={[0.6, 0.6, 1.6]} />)}
          </>
        ) : <mesh geometry={G.drum} material={M.caliper()} position-z={-0.02} />
      )}
      <mesh geometry={G.disk} material={M.liner()} scale={0.1} position-z={-0.07} />
    </group>
  );
};

// ---- the car --------------------------------------------------------------------------------------------------------

export type HatchbackProps = {
  /** 0..1: the rear lower body (+z side) sliced open: rear door skin, sill, floor pan and seat back, so the tank shows;
   * the rear cushion lifts on its front hinge */
  cut?: number;
  /** 0..1: the bullet hole (from 0.02), then the petrol stream (from 0.06) and the puddle growing (to 1) */
  hole?: number;
  /** metres rolled forward (turns the wheels) */
  roll?: number;
  /** the frame for the dripping petrol (default: the current frame) */
  frame?: number;
};

export const Hatchback: React.FC<HatchbackProps> = ({ cut = 0, hole = 0, roll = 0, frame }) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  const ref = useRef<THREE.Group>(null);
  const C = useCut(cut, ref);
  const G = geo();
  const k = sm(cut);
  const paint = C(M.paint()), trim = C(M.trim()), liner = C(M.liner());
  const lowerMats = [paint, liner];
  const ghMats = [M.paint(), M.glass(), M.trim()];
  const innerMats = [C(M.inner()), C(M.inner())];
  const holeOn = hole > 0.02;
  const flow = sm((hole - 0.06) / 0.2);
  const pud = sm((hole - 0.08) / 0.92);
  const T = TANK;

  const wiper = (pz: number, tz: number) => {
    const a: V3 = [WS_BASE - 0.025, ghTop(WS_BASE - 0.025, pz) + 0.02, pz], b: V3 = [WS_BASE - 0.07, ghTop(WS_BASE - 0.07, tz) + 0.016, tz];
    return (
      <group key={pz}>
        <Rod a={a} b={b} r={0.006} m={M.trim()} />
        <Rod a={[a[0] + 0.003, a[1] - 0.006, a[2]]} b={[a[0], a[1] - 0.02, a[2]]} r={0.012} m={M.trim()} />
        <Rod a={[b[0] + 0.006, b[1] - 0.004, b[2] + (a[2] - b[2]) * 0.85]} b={[b[0] - 0.002, b[1] - 0.006, b[2] - 0.02]} r={0.005} m={M.plastic()} />
      </group>
    );
  };
  const hatchW: [V3, V3] = [[-1.795, ghTop(-1.785, 0), 0], [-1.745, ghTop(-1.735, 0.34), 0.34]];
  // the front-hinged rear cushion: lifted up and forward when cut
  const lift = -1.4 * k;

  return (
    <group ref={ref}>
      {/* body shell and its inside */}
      <mesh geometry={G.lower} material={lowerMats} castShadow receiveShadow />
      <mesh geometry={G.lower} material={innerMats} />
      <mesh geometry={G.green} material={ghMats} castShadow receiveShadow />
      <mesh geometry={G.green} material={[M.headliner(), M.hidden(), M.headliner()]} />
      {G.seams.map((g, i) => <mesh key={i} geometry={g} material={C(M.trim())} />)}
      {G.seals.map((g, i) => <mesh key={i} geometry={g} material={M.trim()} />)}
      {/* fuel flap and the filler cup behind it */}
      <mesh geometry={G.flap} material={paint} castShadow />
      <mesh geometry={G.flapSeam} material={trim} />
      <mesh geometry={G.cup} material={M.cupMat()} position={[FILLER.cap[0], FILLER.cap[1], skinZ(FILLER.cap[0], FILLER.cap[1]) - 0.004]} />
      <mesh geometry={G.capG} material={M.hose()} position={[FILLER.cap[0], FILLER.cap[1], skinZ(FILLER.cap[0], FILLER.cap[1]) - 0.035]} />
      {/* lamps, grille, plates */}
      <mesh geometry={G.headR} material={M.head()} />
      <mesh geometry={G.headL} material={M.head()} />
      <mesh geometry={G.tailR} material={M.tail()} />
      <mesh geometry={G.tailL} material={M.tail()} />
      <mesh geometry={G.grille} material={M.grille()} />
      <mesh geometry={G.intake} material={M.grille()} />
      {G.slats.map((g, i) => <mesh key={i} geometry={g} material={i === 2 ? M.chrome() : M.trim()} />)}
      <mesh geometry={G.fogR} material={M.trim()} />
      <mesh geometry={G.fogL} material={M.trim()} />
      {G.fogAt.map((p, i) => (
        <group key={i} position={[p[0] + 0.012, p[1], p[2]]}>
          <mesh geometry={G.fogCup} material={M.chrome()} scale={[1, 0.95, 1.1]} />
          <mesh geometry={G.disk} material={M.glass()} rotation-y={Math.PI / 2} scale={0.033} position-x={0.002} />
          <mesh geometry={G.ring} material={M.trim()} rotation-y={Math.PI / 2} scale={[0.036, 0.036, 0.05]} />
        </group>
      ))}
      <mesh geometry={G.valance} material={M.valance()} />
      <mesh geometry={G.reflR} material={M.tail()} />
      <mesh geometry={G.reflL} material={M.tail()} />
      <mesh geometry={G.repR} material={M.amber()} />
      <mesh geometry={G.repL} material={M.amber()} />
      <mesh geometry={G.cowl} material={M.plastic()} />
      <Box args={[0.012, 0.125, 0.51]} radius={0.003} material={M.plastic()} position={[X1 + 0.004, 0.475, 0]} />
      <Box args={[0.006, 0.12, 0.5]} radius={0.002} material={M.plate()} position={[X1 + 0.012, 0.475, 0]} />
      <Box args={[0.012, 0.125, 0.51]} radius={0.003} material={M.plastic()} position={[X0 - 0.004, 0.77, 0]} />
      <Box args={[0.006, 0.12, 0.5]} radius={0.002} material={M.plate()} position={[X0 - 0.012, 0.77, 0]} />
      <Box args={[0.012, 0.022, 0.42]} radius={0.004} material={M.chrome()} position={[X0 - 0.006, 0.865, 0]} />
      {/* door handles */}
      {G.dishes.map((g, i) => <mesh key={i} geometry={g} material={i < 2 ? C(M.trim()) : M.trim()} />)}
      {([[-0.22, 1], [-0.9, 1], [-0.22, -1], [-0.9, -1]] as [number, 1 | -1][]).map(([x, s], i) => (
        <mesh key={i} geometry={G.handle} material={i < 2 ? paint : M.paint()} position={[x, 0.885, s * (skinZ(x, 0.885) + 0.006)]} castShadow />
      ))}
      <mesh geometry={G.cyl} material={M.chrome()} scale={[0.008, 0.006, 0.008]} rotation-x={Math.PI / 2} position={[-0.16, 0.885, skinZ(-0.16, 0.885) + 0.012]} />
      {/* mirrors on stalks */}
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <Rod a={[0.69, 0.985, s * 0.79]} b={[0.65, 1.015, s * 0.9]} r={0.016} m={M.trim()} />
          <group position={[0.64, 1.03, s * 0.95]} scale={[1.3, 1.05, 1.8]}>
            <mesh geometry={G.shell} material={M.paint()} castShadow />
            <mesh geometry={G.mirrorGlass} material={M.mirror()} position-x={-0.001} />
          </group>
          <mesh geometry={G.cyl} material={M.amber()} scale={[0.005, 0.07, 0.005]} rotation-x={Math.PI / 2} position={[0.66, 0.99, s * 0.95]} />
        </group>
      ))}
      {/* wipers, rear wiper, antenna, spoiler */}
      {wiper(0.3, -0.2)}
      {wiper(-0.25, -0.6)}
      <Rod a={hatchW[0]} b={hatchW[1]} r={0.006} m={M.trim()} />
      <Rod a={[-1.405, ghTop(-1.4, 0) - 0.005, 0]} b={[-1.52, ghTop(-1.4, 0) + 0.17, 0]} r={0.003} m={M.trim()} />
      <Box args={[0.05, 0.025, 0.035]} radius={0.008} material={M.trim()} position={[-1.4, ghTop(-1.4, 0) + 0.008, 0]} />
      <mesh geometry={G.spoiler} material={M.paint()} castShadow />
      <Box args={[0.012, 0.012, 0.22]} radius={0.003} material={M.tail()} position={[-1.66, yR(-1.38) - 0.075, 0]} />
      {[CAR.frontAxle - 0.4, CAR.rearAxle - 0.4].flatMap((x) => [1, -1].map((s) => (
        <Box key={`${x}${s}`} args={[0.008, 0.17, 0.15]} radius={0.002} material={M.hose()} position={[x, 0.2, s * 0.73]} />
      )))}

      {/* inside: dashboard, steering, front seats with bolsters, rear bench */}
      <mesh geometry={G.dash} material={C(M.dash())} />
      <mesh geometry={G.binnacle} material={C(M.dash())} position-z={0.36} />
      <Box args={[0.2, 0.16, 1.36]} radius={0.03} material={C(M.dashLow())} position={[0.6, 0.62, 0]} />
      <group position={[0.43, 0.84, 0.36]} rotation-z={-0.4}>
        <mesh geometry={G.ring} material={C(M.dash())} scale={0.18} rotation-y={Math.PI / 2} />
        <Rod a={[0, 0, -0.17]} b={[0, 0, 0.17]} r={0.012} m={C(M.dash())} />
        <Rod a={[0, 0, 0]} b={[0, -0.17, 0]} r={0.012} m={C(M.dash())} />
        <mesh geometry={G.cyl} material={C(M.dash())} scale={[0.04, 0.03, 0.04]} rotation-z={Math.PI / 2} />
      </group>
      <Rod a={[0.43, 0.84, 0.36]} b={[0.6, 0.75, 0.36]} r={0.025} m={C(M.dash())} />
      <Box args={[0.3, 0.16, 0.18]} radius={0.02} material={C(M.dash())} position={[0.38, 0.36, 0]} />
      <Rod a={[0.3, 0.44, 0]} b={[0.25, 0.6, 0]} r={0.008} m={C(M.chrome())} />
      {[0.36, -0.36].map((z) => (
        <group key={z} position-z={z}>
          <mesh geometry={G.seat} material={C(M.seat())} castShadow />
          {[0.215, -0.215].map((b) => <mesh key={b} geometry={G.bolster} material={C(M.bolster())} position-z={b} castShadow />)}
          <Box args={[0.08, 0.15, 0.26]} radius={0.03} material={C(M.seat())} position={[-0.29, 1.2, 0]} rotation-z={0.1} />
          {[0.07, -0.07].map((b) => <Rod key={b} a={[-0.3, 1.1, b]} b={[-0.29, 1.15, b]} r={0.005} m={C(M.chrome())} />)}
        </group>
      ))}
      <group position={[-0.5, 0.49, 0]} rotation-z={lift}>
        <group position={[0.5, -0.49, 0]}>
          <mesh geometry={G.cushion} material={M.seat()} castShadow />
          <mesh geometry={G.cushionFoam} material={M.foam()} />
          {G.cushionSeams.map((g, i) => <mesh key={i} geometry={g} material={M.piping()} />)}
          {/* its steel frame underneath */}
          {[-0.6, 0.6].map((z) => <Rod key={z} a={[-0.52, 0.485, z]} b={[-0.93, 0.485, z]} r={0.007} m={M.black()} />)}
          {[-0.52, -0.93].map((x) => <Rod key={x} a={[x, 0.485, -0.6]} b={[x, 0.485, 0.6]} r={0.007} m={M.black()} />)}
        </group>
      </group>
      <mesh geometry={G.benchBack} material={C(M.seat())} castShadow />
      {G.backSeams.map((g, i) => <mesh key={i} geometry={g} material={C(M.piping())} />)}
      {k > 0.95 && (
        <>
          <mesh geometry={G.backCap} material={M.seat()} position-z={-0.0042} />
          <mesh geometry={G.backFoam} material={M.foam()} position-z={-0.0021} />
        </>
      )}
      {[0.42, -0.42].map((z) => <Box key={z} args={[0.08, 0.14, 0.24]} radius={0.03} material={C(M.seat())} position={[-1.12, 1.19, z]} rotation-z={0.2} />)}
      {/* carpet over the floor pans */}
      <Box args={[1.18, 0.012, 1.42]} radius={0.004} material={C(M.carpet())} position={[0.16, 0.29, 0]} />
      <Box args={[0.44, 0.012, 1.42]} radius={0.004} material={C(M.carpet())} position={[-0.66, 0.484, 0]} />
      <Box args={[0.012, 0.19, 1.42]} radius={0.004} material={C(M.carpet())} position={[-0.43, 0.385, 0]} />
      <Box args={[0.82, 0.012, 1.1]} radius={0.004} material={C(M.carpet())} position={[-1.31, 0.424, 0]} />
      {/* the pressed floor pans, the pocket the tank sits in, the cross member */}
      <mesh geometry={G.panFront} material={C(M.under())} position={[0.16, 0.262, 0]} receiveShadow />
      <mesh geometry={G.panTank} material={C(M.under())} position={[-0.66, 0.462, 0]} receiveShadow />
      <mesh geometry={G.panBoot} material={C(M.under())} position={[-1.31, 0.402, 0]} receiveShadow />
      <Box args={[0.006, 0.2, 1.4]} radius={0.002} material={C(M.under())} position={[-0.437, 0.362, 0]} />
      <Box args={[0.006, 0.07, 1.2]} radius={0.002} material={C(M.under())} position={[-0.885, 0.43, 0]} />
      {[1, -1].map((s) => <Box key={s} args={[0.44, 0.15, 0.006]} radius={0.002} material={C(M.under())} position={[-0.66, 0.39, s * 0.36]} />)}
      <Box args={[0.07, 0.06, 1.3]} radius={0.01} material={C(M.under())} position={[-0.92, 0.37, 0]} />
      <Box args={[0.6, 0.02, 1.0]} radius={0.005} material={M.under()} position={[1.35, 0.245, 0]} />

      {/* the saddle tank: moulded HDPE with its pinch-off seam, straps, pump module and lock ring, filler, vent, lines */}
      <group position={[T.at[0], T.y0, 0]}>
        <mesh geometry={G.tank} material={M.hdpe()} castShadow receiveShadow />
        <mesh geometry={G.tankSeam} material={M.strap()} position-y={0.105} castShadow />
        {[-0.12, 0, 0.12].map((x) => <Box key={x} args={[0.022, 0.008, 0.44]} radius={0.003} material={M.hdpe()} position={[x, 0.212, -0.02]} />)}
        {/* pump module through its flange, held by a steel lock ring */}
        <group position={[-0.04, 0.21, 0.1]}>
          <mesh geometry={G.cyl} material={M.hdpe()} scale={[0.078, 0.012, 0.078]} position-y={0.006} />
          <mesh geometry={G.cyl} material={M.zinc()} scale={[0.09, 0.01, 0.09]} position-y={0.014} />
          {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <mesh key={i} geometry={G.lockTab} material={M.zinc()} position={[Math.cos(a) * 0.094, 0.016, Math.sin(a) * 0.094]} rotation-y={-a} />; })}
          <mesh geometry={G.cyl} material={M.module()} scale={[0.062, 0.03, 0.062]} position-y={0.034} />
          <Box args={[0.04, 0.025, 0.03]} radius={0.004} material={M.hose()} position={[0.03, 0.06, 0.03]} />
          {[-0.025, 0.0].map((z) => <mesh key={z} geometry={G.cyl} material={M.nylon()} scale={[0.008, 0.03, 0.008]} position={[-0.03, 0.06, z]} />)}
        </group>
        {/* rollover vent valve, the filler spigot */}
        <mesh geometry={G.cyl} material={M.hdpe()} scale={[0.022, 0.03, 0.022]} position={[0.12, 0.225, 0.2]} />
        <Rod a={[-0.14, 0.18, 0.29]} b={[-0.15, 0.215, 0.34]} r={0.03} m={M.hdpe()} />
        {/* the straps under it, bolted up to the floor, with rubber pads */}
        {[-0.1, 0.1].map((x) => (
          <group key={x}>
            <Box args={[0.036, 0.004, 0.68]} radius={0.0012} material={M.strap()} position={[x, -0.003, 0]} />
            <Box args={[0.036, 0.004, 0.62]} radius={0.0012} material={M.strap()} position={[x, 0.213, 0]} />
            {[1, -1].map((s) => <Box key={s} args={[0.036, 0.23, 0.004]} radius={0.0012} material={M.strap()} position={[x, 0.11, s * 0.336]} />)}
            {[1, -1].map((s) => <mesh key={s} geometry={G.cyl} material={M.zinc()} scale={[0.012, 0.012, 0.012]} position={[x, 0.222, s * 0.345]} />)}
            <Box args={[0.04, 0.012, 0.08]} radius={0.003} material={M.hose()} position={[x, 0.214, 0.22]} />
          </group>
        ))}
      </group>
      <mesh geometry={G.pipe} material={M.black()} castShadow />
      <mesh geometry={G.hose} material={M.hose()} castShadow />
      <mesh geometry={G.vent} material={M.hose()} />
      <mesh geometry={G.feed} material={M.nylon()} />
      <mesh geometry={G.ret} material={M.nylon()} />
      <mesh geometry={G.harness} material={M.hose()} />
      {([[-0.83, 0.5, 0.5], [-0.805, 0.445, 0.345]] as V3[]).map((p, i) => <mesh key={i} geometry={G.ring} material={M.zinc()} position={p} scale={0.03} rotation={[0.9, 0.5, 0]} />)}
      <Box args={[0.04, 0.05, 0.004]} radius={0.001} material={M.zinc()} position={[-1.1, 0.77, 0.66]} />

      {/* exhaust with its rubber hangers and heat shields */}
      <mesh geometry={G.exhaust} material={M.rust()} castShadow />
      <mesh geometry={G.cat} material={M.steel()} position={[0.85, 0.238, -0.065]} />
      <mesh geometry={G.resonator} material={M.rust()} position={[-0.2, 0.25, 0]} castShadow />
      <Box args={[0.44, 0.003, 0.11]} radius={0.001} material={M.zinc()} position={[-0.66, T.y0 + 0.08, 0]} />
      <mesh geometry={G.silencer} material={M.rust()} position={[-1.58, 0.285, -0.27]} castShadow />
      <mesh geometry={G.tail} material={M.rust()} />
      <Box args={[0.36, 0.006, 0.44]} radius={0.002} material={M.zinc()} position={[-1.58, 0.37, -0.27]} />
      {([[0.1, -0.02], [-0.42, 0], [-0.98, -0.03], [-1.4, -0.12], [-1.72, -0.42]] as P2[]).map(([x, z], i) => (
        <group key={i}>
          <Rod a={[x, 0.25, z]} b={[x, 0.29, z]} r={0.004} m={M.steel()} />
          <Rod a={[x, 0.28, z]} b={[x, 0.335, z]} r={0.015} m={M.hose()} />
          <Box args={[0.05, 0.006, 0.04]} radius={0.002} material={M.zinc()} position={[x, 0.338, z]} />
        </group>
      ))}
      {/* suspension: struts and shafts in front; behind, trailing arms on bushes, the twist beam, springs on their
          seats, dampers */}
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <Rod a={[CAR.frontAxle - 0.02, 0.36, s * 0.6]} b={[CAR.frontAxle - 0.05, 0.8, s * 0.55]} r={0.024} m={M.black()} />
          <group position={[CAR.frontAxle - 0.045, 0.56, s * 0.555]} rotation-x={s * 0.1}><mesh geometry={G.frontSpring} material={M.spring()} /></group>
          <Rod a={[CAR.frontAxle, 0.31, s * 0.6]} b={[CAR.frontAxle - 0.03, 0.29, s * 0.12]} r={0.014} m={M.steel()} />
          <Rod a={[CAR.frontAxle, 0.31, s * 0.57]} b={[CAR.frontAxle - 0.005, 0.305, s * 0.5]} r={0.03} m={M.hose()} />
          <Rod a={[CAR.frontAxle + 0.05, 0.25, s * 0.58]} b={[CAR.frontAxle - 0.25, 0.25, s * 0.3]} r={0.016} m={M.black()} />
          <group position={[-0.82, 0.335, s * 0.6]}><mesh geometry={G.arm} material={M.black()} rotation-y={-0.07 * s} castShadow /></group>
          <mesh geometry={G.cyl} material={M.hose()} scale={[0.035, 0.07, 0.035]} rotation-x={Math.PI / 2} position={[-0.77, 0.335, s * 0.6]} />
          <mesh geometry={G.cyl} material={M.zinc()} scale={[0.014, 0.09, 0.014]} rotation-x={Math.PI / 2} position={[-0.77, 0.335, s * 0.6]} />
          <Box args={[0.08, 0.1, 0.012]} radius={0.003} material={M.black()} position={[-0.77, 0.385, s * 0.64]} />
          <Box args={[0.08, 0.1, 0.012]} radius={0.003} material={M.black()} position={[-0.77, 0.385, s * 0.56]} />
          <mesh geometry={G.cyl} material={M.black()} scale={[0.075, 0.008, 0.075]} position={[-1.36, 0.312, s * 0.5]} />
          <group position={[-1.36, 0.316, s * 0.5]}><mesh geometry={G.rearSpring} material={M.spring()} /></group>
          <mesh geometry={G.cyl} material={M.hose()} scale={[0.07, 0.014, 0.07]} position={[-1.36, 0.538, s * 0.5]} />
          <Rod a={[-1.43, 0.25, s * 0.6]} b={[-1.49, 0.5, s * 0.58]} r={0.021} m={M.black()} />
          <Rod a={[-1.48, 0.45, s * 0.583]} b={[-1.51, 0.64, s * 0.57]} r={0.009} m={M.chrome()} />
          <Rod a={[-1.49, 0.52, s * 0.58]} b={[-1.51, 0.6, s * 0.57]} r={0.019} m={M.hose()} />
          <mesh geometry={G.cyl} material={M.zinc()} scale={[0.012, 0.06, 0.012]} rotation-x={Math.PI / 2} position={[-1.43, 0.25, s * 0.6]} />
        </group>
      ))}
      <mesh geometry={G.beam} material={M.black()} position={[-1.19, 0.3, 0]} castShadow />

      {([[CAR.frontAxle, 1, true], [CAR.frontAxle, -1, true], [CAR.rearAxle, 1, false], [CAR.rearAxle, -1, false]] as [number, 1 | -1, boolean][]).map(([x, s, fr]) => (
        <Wheel key={`${x}${s}`} at={[x, CAR.tyreR, s * (CAR.track / 2)]} side={s} front={fr} roll={roll} off={!fr && s > 0 && k > 0.5} />
      ))}

      {k > 0.5 && <pointLight position={[-1.3, 0.42, 1.05]} intensity={2.2 * k} distance={2.2} decay={1.5} color="#fff2df" />}
      {k > 0.5 && <pointLight position={[-0.62, 0.42, 0.95]} intensity={2.6 * k} distance={2.4} decay={1.5} color="#fff2df" />}
      {k > 0.5 && <pointLight position={[-0.7, 0.75, 0.5]} intensity={1.2 * k} distance={1.6} decay={1.5} color="#fff2df" />}
      {/* the cut: sheet steel in section, the floor's layers (pan, felt, carpet), the seat back's foam */}
      {k > 0.5 && (
        <>
          <mesh geometry={G.cutSections[0]} material={M.steelCut()} position-x={CUT.x1 + 0.0005} />
          <mesh geometry={G.cutSections[1]} material={M.steelCut()} position-x={CUT.x1 + 0.0005} />
          <mesh geometry={G.cutSections[2]} material={M.steelCut()} position-x={CUT.x0 - 0.0035} />
          {G.cutEdges.map((g, i) => <mesh key={i} geometry={g} material={M.cutEdge()} />)}
        </>
      )}
      {k > 0.95 && (
        <>
          {([[-0.66, 0.44, 0.462, 0.474, 0.49], [-1.31, 0.82, 0.402, 0.416, 0.43]] as [number, number, number, number, number][]).map(([x, l, y0, y1, y2], i) => (
            <group key={i}>
              <Box args={[l, 0.006, 0.002]} radius={0.0005} material={M.steelCut()} position={[x, y0 - 0.001, -0.0015]} castShadow={false} />
              <Box args={[l, 0.0016, 0.0024]} radius={0.0004} material={M.cutEdge()} position={[x, y0 + 0.0025, -0.0015]} castShadow={false} />
              <Box args={[l, y1 - y0, 0.002]} radius={0.0005} material={M.felt()} position={[x, (y0 + y1) / 2 + 0.002, -0.0015]} castShadow={false} />
              <Box args={[l, y2 - y1 - 0.004, 0.002]} radius={0.0005} material={M.carpet()} position={[x, (y1 + y2) / 2 + 0.002, -0.0015]} castShadow={false} />
            </group>
          ))}
        </>
      )}

      {/* the bullet hole, the stream and the puddle */}
      {holeOn && (
        <>
          <mesh geometry={G.disk} material={C(M.hole())} position={[HOLE.skin[0], HOLE.skin[1], skinZ(HOLE.skin[0], HOLE.skin[1]) + 0.0015]} scale={0.014} />
          <mesh geometry={G.disk} material={M.hole()} position={[HOLE.tank[0], HOLE.tank[1], HOLE.tank[2] + 0.0014]} scale={0.017} />
        </>
      )}
      {flow > 0 && <Petrol f={f} flow={flow} />}
      {pud > 0 && (
        <group position={[HOLE.puddle[0], 0, G.landing[2] + 0.12 * pud]}>
          <mesh geometry={G.plane} material={M.wet()} position-y={0.0022} scale={[0.4 + 1.5 * pud, 1, 0.33 + 1.2 * pud]} />
          <group position-y={0.0032} scale={[0.25 + 0.95 * pud, 1, 0.22 + 0.8 * pud]}>
            <mesh geometry={G.pudGeo} material={M.pudM()} receiveShadow />
            <mesh geometry={G.pudRim} material={M.meniscus()} scale={[1, 1, 1]} />
          </group>
        </group>
      )}
    </group>
  );
};

/** the petrol running out of the hole: a glossy stream, drops sliding down it, rings where it lands */
const Petrol: React.FC<{ f: number; flow: number }> = ({ f, flow }) => {
  const G = geo();
  const pts = useMemo(() => {
    const out: V3[] = [];
    const v = 0.85, h0 = HOLE.tank[1] - 0.004, tl = Math.sqrt((2 * h0) / 9.8);
    for (let i = 0; i <= 40; i++) { const t = (i / 40) * tl; out.push([HOLE.tank[0], HOLE.tank[1] - 4.9 * t * t, HOLE.tank[2] + 0.004 + v * t]); }
    return out;
  }, []);
  const drops = Array.from({ length: 10 }, (_, i) => {
    const s = (i / 10 + f * 0.045) % 1;
    const p = pts[Math.min(pts.length - 1, Math.floor(s * (pts.length - 1)))]!;
    return { p, r: 0.006 + 0.002 * ((i * 7) % 3) };
  });
  const r1 = (f % 18) / 18, r2 = ((f + 9) % 18) / 18;
  return (
    <group>
      <mesh geometry={G.stream} material={M.jet()} />
      <mesh geometry={G.dot} material={M.petrol(0.8)} position={[HOLE.tank[0], HOLE.tank[1] - 0.004, HOLE.tank[2] + 0.006]} scale={0.009} />
      {drops.map((d, i) => <mesh key={i} geometry={G.dot} material={M.jet()} position={d.p} scale={d.r * (0.6 + 0.4 * flow)} />)}
      {Array.from({ length: 7 }, (_, i) => {
        const life = ((f * 0.06 + i / 7) % 1), a = i * 0.9 + 0.4, sp = 0.05 + 0.02 * (i % 3);
        return <mesh key={`s${i}`} geometry={G.dot} material={M.jet()} position={[G.landing[0] + Math.cos(a) * sp * life, 0.004 + Math.sin(life * Math.PI) * 0.03, G.landing[2] + Math.sin(a) * sp * life]} scale={0.004 * (1 - 0.5 * life)} />;
      })}
      {[r1, r2].map((r, i) => (
        <mesh key={i} geometry={G.ring} material={M.petrol(0.6 * (1 - r))} position={[G.landing[0], 0.006, G.landing[2]]} rotation-x={Math.PI / 2} scale={[0.02 + 0.09 * r, 0.02 + 0.09 * r, 0.3]} />
      ))}
    </group>
  );
};

export default {};
