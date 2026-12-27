// The Darjeeling Himalayan Railway's hillside reversing set (first made for v-20261227-71): a steep tea-garden
// mountainside where the 2 ft gauge line climbs in a Z, and a spiral loop higher up where it circles a knoll and
// crosses over itself on a bridge (after the DHR zig-zag reverses and Batasia Loop).
//
// The Z: the LOWER leg climbs gently (a drawn 1 in 15) to the right along a ledge cut into the hill, levels off and
// runs through a set of points into a short level HEADSHUNT that ends at a buffer stop. The points are then thrown and
// the train backs out onto the UPPER leg, which curves away uphill and climbs back to the left above the lower one on
// its own ledge. Below the ledges stand stone retaining walls; uphill of them the cut faces of soil and rock. The Hill
// Cart Road runs beside the lower leg on the valley side with a painted stone parapet, little tin-roofed houses stand
// on stilts below it and on the slope above; tea bushes in rows and Japanese cedars ("pines") cover the hill.
// The LOOP sits on the ridge behind and above: the track comes in from the back, circles a knoll the long way
// (310 degrees) and crosses over its own entry on a plate-girder bridge whose stone abutments line a deep cutting.
//
// Props: `throw` 0..1 moves the points (0: lower leg <-> headshunt, 1: headshunt <-> upper leg): both switch blades
// slide together, the stretcher bars and rod follow, the counterweighted point lever swings over and the points
// indicator turns. Everything is a pure function of its props (seeded `random` only, no clocks, no figures).
//
// Units: metres. y up (y = 0 is the lower leg's rail top at its left start, x = -50), x along the hill (the lower leg
// climbs toward +x), z out of the hill toward the valley (+z downhill; the hill rises toward -z). Track poses from
// `zigzagPath` / `loopPath` are at the rail top on the centreline; a train whose length is along +x placed with
// `<OnTrack pose>` faces the direction of increasing s.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { bevelBoxGeometry } from "../Bevel";
import type { ThreeElements } from "@react-three/fiber";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smin = (a: number, b: number, k: number) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));

// ---- the line -------------------------------------------------------------------------------------------------------

/** 2 ft gauge, between the rails' inner faces */
export const GAUGE = 0.61;
/** the drawn ruling grade (1 in 15) */
export const GRADE = 1 / 15;
/** a rail's centre from the track centreline */
export const RAIL_C = GAUGE / 2 + 0.022;
const RAIL_H = 0.09;
/** the formation (ground the ballast sits on) below the rail top */
const FORM = 0.42;

export const ZZ = {
  /** the lower leg starts at the set's left edge (x), levels off at levelX, the points' toe at toeX, the buffer at bufferX */
  x0: -50, levelX: 14, toeX: 20, bufferX: 48,
  /** the upper leg's reverse curves (radius) and how far it ends up behind the lower leg (z) */
  R: 20, sep: 7.5,
  /** switch blade length (from the toe toward -x); the upper leg is level until `heel` metres from the toe */
  blade: 3.6, heel: 4,
  /** the road's centreline (z) and half-width */
  road: 4.5, roadHalf: 2.4,
};
const TH = Math.acos(1 - ZZ.sep / (2 * ZZ.R));
const ARC = ZZ.R * TH;
const C2X = ZZ.toeX - 2 * ZZ.R * Math.sin(TH);
/** rail-top height of the level section (end of the lower leg, the points, the headshunt) */
export const Y_LEVEL = (ZZ.levelX - ZZ.x0) * GRADE;
/** the buffer beam's face (x), and its centre's height above the rail top */
export const BUFFER_FACE_X = ZZ.bufferX - 0.42;
export const BUFFER_H = 0.55;
/** each leg's length (s runs 0..len): lower from the left edge to the toe; headshunt from the toe to the buffer beam's
 * face; upper from the toe (it starts there, s = 0, heading -x) to the left edge */
export const LEG_LEN = { lower: ZZ.toeX - ZZ.x0, headshunt: BUFFER_FACE_X - ZZ.toeX, upper: 2 * ARC + (C2X - ZZ.x0) } as const;
export type Leg = keyof typeof LEG_LEN;

type Plan = { x: number; z: number; hx: number; hz: number; y: number; g: number };

function legPlan(leg: Leg, s: number): Plan {
  if (leg === "lower") {
    const x = ZZ.x0 + s;
    return { x, z: 0, hx: 1, hz: 0, y: (Math.min(x, ZZ.levelX) - ZZ.x0) * GRADE, g: x < ZZ.levelX ? GRADE : 0 };
  }
  if (leg === "headshunt") return { x: ZZ.toeX + s, z: 0, hx: 1, hz: 0, y: Y_LEVEL, g: 0 };
  const y = Y_LEVEL + Math.max(0, s - ZZ.heel) * GRADE, g = s > ZZ.heel ? GRADE : 0;
  if (s < ARC) {
    const t = Math.max(0, s) / ZZ.R;
    return { x: ZZ.toeX - ZZ.R * Math.sin(t) + Math.min(0, s), z: -ZZ.R * (1 - Math.cos(t)), hx: -Math.cos(t), hz: -Math.sin(t), y, g };
  }
  if (s < 2 * ARC) {
    const a = TH - (s - ARC) / ZZ.R;
    return { x: C2X + ZZ.R * Math.sin(a), z: -ZZ.sep + ZZ.R - ZZ.R * Math.cos(a), hx: -Math.cos(a), hz: -Math.sin(a), y, g };
  }
  return { x: C2X - (s - 2 * ARC), z: -ZZ.sep, hx: -1, hz: 0, y, g };
}

/** where a vehicle stands: rail-top centreline point, the yaw that turns +x onto the direction of increasing s, the
 * nose-up pitch of the grade, and the unit vector to the right of travel */
export type TrackPose = { pos: V3; yaw: number; pitch: number; right: V3 };
const poseOf = (p: Plan): TrackPose => ({ pos: [p.x, p.y, p.z], yaw: Math.atan2(-p.hz, p.hx), pitch: Math.atan(p.g), right: [-p.hz, 0, p.hx] });

/** a point on the Z at distance s along a leg (clamped to the leg) */
export function zigzagPath(leg: Leg, s: number): TrackPose {
  return poseOf(legPlan(leg, clamp(s, 0, LEG_LEN[leg])));
}

// the loop: local frame with the crossing toward +lz, turned half round onto the ridge (crossing at the back)
const LA = (25 * Math.PI) / 180;
export const LOOP = (() => {
  const R = 12, lead = 26, T = R * Math.tan(LA), arc = R * (2 * Math.PI - 2 * LA);
  return {
    /** the knoll's centre (plan), the circle's radius, the entry's rail-top height at s = 0 */
    cx: 8, cz: -36, R, y0: 12.5,
    lead, T, arc,
    /** s where the track passes the crossing the first time (below, in the cutting) and the second (on the bridge) */
    sX1: lead, sX2: lead + 2 * T + arc,
    sMid: lead + T + arc / 2,
    len: 2 * lead + 2 * T + arc,
  };
})();
/** the bridge's half-length along the upper track */
export const LOOP_BRIDGE = 5.8;

function loopPlan(s: number): Plan {
  const { R, lead, T, arc } = LOOP;
  const D = R / Math.cos(LA);
  let lx: number, lz: number, hx: number, hz: number;
  if (s <= lead + T) { hx = Math.cos(LA); hz = -Math.sin(LA); lx = hx * (s - lead); lz = D + hz * (s - lead); }
  else if (s <= lead + T + arc) { const ph = LA + (s - lead - T) / R; lx = R * Math.sin(ph); lz = R * Math.cos(ph); hx = Math.cos(ph); hz = -Math.sin(ph); }
  else { const q = s - (lead + T + arc); hx = Math.cos(LA); hz = Math.sin(LA); lx = -R * Math.sin(LA) + hx * q; lz = R * Math.cos(LA) + hz * q; }
  return { x: LOOP.cx - lx, z: LOOP.cz - lz, hx: -hx, hz: -hz, y: LOOP.y0 + s * GRADE, g: GRADE };
}
/** a point on the loop at distance s (0 at the back edge where it comes in, LOOP.len where it leaves) */
export function loopPath(s: number): TrackPose {
  return poseOf(loopPlan(clamp(s, 0, LOOP.len)));
}
/** the crossing (plan) and the rail tops of the lower and the upper track there */
export const LOOP_CROSS = { x: LOOP.cx, z: LOOP.cz - LOOP.R / Math.cos(LA), yLow: LOOP.y0 + LOOP.sX1 * GRADE, yHigh: LOOP.y0 + LOOP.sX2 * GRADE };

/** places children on a track pose (their +x along the direction of travel, y = 0 on the rail top) */
export const OnTrack: React.FC<{ pose: TrackPose; children: React.ReactNode }> = ({ pose, children }) => (
  <group position={pose.pos} rotation={[0, pose.yaw, pose.pitch]}>{children}</group>
);

// ---- the ground -----------------------------------------------------------------------------------------------------

/** the set's extent (plan) and the diorama's base */
export const ZZ_BOUNDS = { x0: -56, x1: 60, z0: -60, z1: 22, base: -16 };
/** the size box for a turntable: length (x), height (y), depth (z), and the middle of its base */
export const ZZ_SIZE: V3 = [ZZ_BOUNDS.x1 - ZZ_BOUNDS.x0, 50, ZZ_BOUNDS.z1 - ZZ_BOUNDS.z0];
export const ZZ_AT: V3 = [(ZZ_BOUNDS.x0 + ZZ_BOUNDS.x1) / 2, ZZ_BOUNDS.base, (ZZ_BOUNDS.z0 + ZZ_BOUNDS.z1) / 2];

const roadY = (x: number) => (Math.min(x, ZZ.levelX) - ZZ.x0) * GRADE - 0.3;

/** the hill before the line was cut into it: a steep face rising into -z, a ridge on top, the knoll in the loop */
function nat(x: number, z: number): number {
  const S = 1.2 + 0.03 * x - 0.62 * z + 0.7 * Math.sin(x * 0.083 + 1.3) * Math.cos(z * 0.061) + 0.35 * Math.sin(x * 0.21 - z * 0.17 + 0.4);
  const ridge = 16.2 - 0.1 * (x - LOOP.cx) + 0.5 * Math.sin(x * 0.07 + z * 0.05);
  let h = smin(S, ridge, 2.2);
  const r = Math.hypot(x - LOOP.cx, z - LOOP.cz);
  h += 5.2 * (1 - sstep(1.5, LOOP.R - 3.4, r)) + 0.4 * Math.sin(x * 0.4) * Math.cos(z * 0.33) * (1 - sstep(0, LOOP.R - 3, r));
  return Math.max(h, ZZ_BOUNDS.base + 1.5);
}

type TLine = { xs: Float32Array; zs: Float32Array; ys: Float32Array; ss: Float32Array; n: number; w: number; cut: number; fill: number; bb: [number, number, number, number]; skip?: (s: number) => boolean; deep?: (s: number) => boolean };
function mkLine(fn: (s: number) => Plan, s0: number, s1: number, yOff: number, w: number, cut: number, fill: number, o: Partial<Pick<TLine, "skip" | "deep">> = {}): TLine {
  const n = Math.ceil((s1 - s0) / 0.5) + 1;
  const xs = new Float32Array(n), zs = new Float32Array(n), ys = new Float32Array(n), ss = new Float32Array(n);
  const bb: [number, number, number, number] = [1e9, -1e9, 1e9, -1e9];
  for (let i = 0; i < n; i++) {
    const s = lerp(s0, s1, i / (n - 1)), p = fn(s);
    xs[i] = p.x; zs[i] = p.z; ys[i] = p.y + yOff; ss[i] = s;
    bb[0] = Math.min(bb[0], p.x); bb[1] = Math.max(bb[1], p.x); bb[2] = Math.min(bb[2], p.z); bb[3] = Math.max(bb[3], p.z);
  }
  return { xs, zs, ys, ss, n, w, cut, fill, bb, ...o };
}
const roadPlan = (s: number): Plan => ({ x: s, z: ZZ.road, hx: 1, hz: 0, y: roadY(s), g: 0 });
const lowerExt = (s: number): Plan => legPlan("lower", s);
const upperExt = (s: number): Plan => {
  if (s <= LEG_LEN.upper) return legPlan("upper", s);
  const p = legPlan("upper", LEG_LEN.upper), q = s - LEG_LEN.upper;
  return { ...p, x: p.x - q, y: p.y + q * GRADE };
};
const loopExt = (s: number): Plan => {
  const p = loopPlan(clamp(s, 0, LOOP.len)), q = s < 0 ? s : s > LOOP.len ? s - LOOP.len : 0;
  return { ...p, x: p.x + p.hx * q, z: p.z + p.hz * q, y: p.y + q * GRADE };
};
const inBridge = (s: number) => Math.abs(s - LOOP.sX2) < LOOP_BRIDGE;
const inDeep = (s: number) => Math.abs(s - LOOP.sX1) < 8.5;

let LINES: TLine[] | null = null;
function lines(): TLine[] {
  if (LINES) return LINES;
  // clamp order: road, lower, headshunt, upper, loop (bridge half), loop (cutting half)
  LINES = [
    mkLine(roadPlan, ZZ_BOUNDS.x0 - 6, ZZ_BOUNDS.x1 + 6, -0.1, ZZ.roadHalf + 0.15, 1.3, 10),
    mkLine(lowerExt, -12, LEG_LEN.lower, -FORM, 1.8, 1.3, 10),
    mkLine((s) => legPlan("headshunt", s), 0, ZZ.bufferX + 3.5 - ZZ.toeX, -FORM, 1.8, 1.3, 10),
    mkLine(upperExt, 0, LEG_LEN.upper + 12, -FORM, 1.8, 1.3, 10),
    mkLine(loopExt, LOOP.sMid, LOOP.len + 6, -FORM, 1.8, 1.3, 10, { skip: inBridge }),
    mkLine(loopExt, -6, LOOP.sMid, -FORM, 1.8, 1.3, 10, { deep: inDeep }),
  ];
  return LINES;
}
const CORE_ORDER = [5, 1, 2, 3, 0, 4];

function nearest(L: TLine, x: number, z: number): { d: number; y: number; s: number } | null {
  if (x < L.bb[0] - 40 || x > L.bb[1] + 40 || z < L.bb[2] - 40 || z > L.bb[3] + 40) return null;
  let best = 1e18, bi = 0;
  for (let i = 0; i < L.n; i++) {
    const dx = L.xs[i]! - x, dz = L.zs[i]! - z, d = dx * dx + dz * dz;
    if (d < best) { best = d; bi = i; }
  }
  return { d: Math.sqrt(best), y: L.ys[bi]!, s: L.ss[bi]! };
}

/** the finished ground at (x, z): the hill with the benches cut and filled for the line and the road, and `edge`, how
 * far it is outside the nearest bench (negative on one) */
export function groundInfo(x: number, z: number): { h: number; edge: number } {
  const Ls = lines();
  const near = Ls.map((L) => nearest(L, x, z));
  let h = nat(x, z), edge = 1e9;
  near.forEach((n, i) => {
    const L = Ls[i]!;
    if (!n || L.skip?.(n.s)) return;
    const e = n.d - L.w;
    edge = Math.min(edge, e);
    if (e <= 0) { h = n.y; return; }
    const cut = L.deep?.(n.s) ? 12 : L.cut;
    h = Math.min(Math.max(h, n.y - L.fill * e), n.y + cut * e);
  });
  for (const i of CORE_ORDER) {
    const n = near[i], L = Ls[i]!;
    if (n && n.d <= L.w && !L.skip?.(n.s)) { h = n.y; break; }
  }
  return { h: Math.max(h, ZZ_BOUNDS.base + 1), edge };
}
/** the finished ground height at (x, z) */
export const groundAt = (x: number, z: number) => groundInfo(x, z).h;

const STEP = 0.6;
type Grid = { nx: number; nz: number; h: Float32Array; edge: Float32Array };
let GRID: Grid | null = null;
function grid(): Grid {
  if (GRID) return GRID;
  const nx = Math.round((ZZ_BOUNDS.x1 - ZZ_BOUNDS.x0) / STEP) + 1, nz = Math.round((ZZ_BOUNDS.z1 - ZZ_BOUNDS.z0) / STEP) + 1;
  const h = new Float32Array(nx * nz), edge = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const g = groundInfo(ZZ_BOUNDS.x0 + i * STEP, ZZ_BOUNDS.z0 + j * STEP);
    h[j * nx + i] = g.h; edge[j * nx + i] = g.edge;
  }
  GRID = { nx, nz, h, edge };
  return GRID;
}
/** the ground as drawn (the terrain mesh's own surface, bilinear): use it to stand small things on the hill */
export function surfaceAt(x: number, z: number): number {
  const G = grid();
  const fx = clamp((x - ZZ_BOUNDS.x0) / STEP, 0, G.nx - 1.001), fz = clamp((z - ZZ_BOUNDS.z0) / STEP, 0, G.nz - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  const a = G.h[j * G.nx + i]!, b = G.h[j * G.nx + i + 1]!, c = G.h[(j + 1) * G.nx + i]!, d = G.h[(j + 1) * G.nx + i + 1]!;
  // the mesh's triangles split each cell on the (i, j+1)-(i+1, j) diagonal
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
function edgeAt(x: number, z: number): number {
  const G = grid();
  const i = clamp(Math.round((x - ZZ_BOUNDS.x0) / STEP), 0, G.nx - 1), j = clamp(Math.round((z - ZZ_BOUNDS.z0) / STEP), 0, G.nz - 1);
  return G.edge[j * G.nx + i]!;
}
function slopeAt(x: number, z: number): number {
  const e = 0.6;
  return Math.hypot(surfaceAt(x + e, z) - surfaceAt(x - e, z), surfaceAt(x, z + e) - surfaceAt(x, z - e)) / (2 * e);
}

// ---- textures and materials ---------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function ctex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const rr = (seed: string, i: number) => random(`zz:${seed}:${i}`);
function dots(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a = 0.5) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.4 + 0.6 * rr(seed, i * 5));
    g.fillStyle = cols[Math.floor(rr(seed, i * 5 + 1) * cols.length)]!;
    const r = r0 + rr(seed, i * 5 + 2) * (r1 - r0);
    g.beginPath(); g.ellipse(rr(seed, i * 5 + 3) * w, rr(seed, i * 5 + 4) * h, r, r * (0.6 + 0.5 * rr(seed, i * 7)), rr(seed, i * 9) * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
}

/** random rubble masonry, 512 px = 2 m: coursed grey-brown stones, dark mortar, moss low down, weep holes */
const stoneTex = () => ctex("stone", 512, 512, (g) => {
  g.fillStyle = "#4e4a43"; g.fillRect(0, 0, 512, 512);
  let y = 0, row = 0;
  while (y < 512) {
    const hgt = 34 + rr("sh", row) * 34;
    let x = -rr("sx", row) * 60, k = 0;
    while (x < 512) {
      const wd = 46 + rr("sw", row * 50 + k) * 80, t = rr("sc", row * 50 + k);
      const base = [118 + t * 50, 110 + t * 44, 98 + t * 40].map((v) => Math.round(v + (rr("sv", row * 50 + k) - 0.5) * 18));
      g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
      g.beginPath(); g.roundRect(x + 3, y + 3, wd - 6, hgt - 6, 9 + rr("sr", row * 50 + k) * 8); g.fill();
      g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x + 6, y + 5, wd - 14, 4);
      g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + 6, y + hgt - 9, wd - 12, 4);
      x += wd; k++;
    }
    y += hgt; row++;
  }
  dots(g, "sd", 512, 512, 3000, ["#2f2b26", "#a49c8e", "#6f675b"], 0.6, 2, 0.5);
  for (let i = 0; i < 26; i++) { g.globalAlpha = 0.35; g.fillStyle = rr("mo", i) > 0.5 ? "#3f5a2a" : "#2c2a22"; g.fillRect(rr("mx", i) * 512, 300 + rr("my", i) * 212, 6 + rr("mw", i) * 30, 40 + rr("mh", i) * 120); }
  g.globalAlpha = 1;
  g.fillStyle = "#1a1714"; g.fillRect(120, 380, 16, 16); g.fillRect(380, 380, 16, 16);
  g.fillStyle = "rgba(40,30,20,0.4)"; g.fillRect(124, 396, 8, 90); g.fillRect(384, 396, 8, 90);
});
const ballastTex = () => ctex("ballast", 256, 256, (g) => {
  g.fillStyle = "#6f6b66"; g.fillRect(0, 0, 256, 256);
  dots(g, "b1", 256, 256, 1400, ["#8d8984", "#56524d", "#a19c95", "#7a6655", "#3f3c39"], 2.5, 6.5, 0.9);
  dots(g, "b2", 256, 256, 300, ["#6a4a34", "#5a3e2c"], 2, 8, 0.35);
});
const asphaltTex = () => ctex("asphalt", 512, 512, (g) => {
  g.fillStyle = "#4b4a48"; g.fillRect(0, 0, 512, 512);
  dots(g, "a1", 512, 512, 6000, ["#5f5d59", "#3a3937", "#6e6b66"], 0.6, 2, 0.6);
  for (let i = 0; i < 7; i++) { g.fillStyle = rr("ap", i) > 0.5 ? "rgba(30,30,30,0.35)" : "rgba(120,115,105,0.25)"; g.fillRect(rr("ax", i) * 460, rr("ay", i) * 460, 30 + rr("aw", i) * 90, 20 + rr("ah", i) * 70); }
  g.strokeStyle = "rgba(20,20,20,0.5)"; g.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) { g.beginPath(); let x = rr("cx", i) * 512, y = rr("cy", i) * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rr("cdx", i * 9 + k) - 0.5) * 50; y += (rr("cdy", i * 9 + k) - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
});
/** grey detail for the ground (multiplies the vertex colours), 512 px = 4 m */
const detailTex = () => ctex("detail", 512, 512, (g) => {
  g.fillStyle = "#dcdcdc"; g.fillRect(0, 0, 512, 512);
  dots(g, "g1", 512, 512, 260, ["#c4c4c4", "#efefef", "#b8b8b8"], 18, 60, 0.35);
  dots(g, "g2", 512, 512, 9000, ["#a8a8a8", "#ffffff", "#c0c0c0"], 0.7, 2.2, 0.7);
});
const soilTex = () => ctex("soil", 512, 512, (g) => {
  const bands = ["#5b4330", "#7c5a3c", "#8d6a48", "#6e665e", "#857a6d", "#5d5650"];
  let y = 0, i = 0;
  while (y < 512) { const h = 40 + rr("lb", i) * 70; g.fillStyle = bands[i % bands.length]!; g.fillRect(0, y, 512, h + 2); y += h; i++; }
  dots(g, "so", 512, 512, 7000, ["#3e2e22", "#a48a6a", "#6a5a4a", "#9d958b"], 0.8, 3, 0.6);
});
const woodTex = () => ctex("wood", 128, 512, (g) => {
  g.fillStyle = "#b9b0a4"; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 46; i++) { g.globalAlpha = 0.5; g.fillStyle = rr("wg", i) > 0.5 ? "#7f7468" : "#d6cdc0"; g.fillRect(rr("wx", i) * 128, 0, 1 + rr("ww", i) * 3, 512); }
  g.globalAlpha = 0.55; g.fillStyle = "#4a4038";
  for (let i = 0; i < 6; i++) g.fillRect(20 + rr("ck", i) * 88, rr("cy", i) * 512, 2, 30 + rr("cl", i) * 80);
  g.globalAlpha = 1;
});
function tinTex(paint: string) {
  return ctex(`tin${paint}`, 256, 512, (g) => {
    g.fillStyle = paint; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 40; i++) { g.globalAlpha = 0.25 + rr(`tf${paint}`, i) * 0.3; g.fillStyle = rr(`tc${paint}`, i) > 0.4 ? "#7a4a2a" : "#c8b8a0"; g.fillRect(rr(`tx${paint}`, i) * 256, rr(`ty${paint}`, i) * 512, 2 + rr(`tw${paint}`, i) * 10, 20 + rr(`th${paint}`, i) * 160); }
    dots(g, `td${paint}`, 256, 512, 400, ["#5a3420", "#8a5a34"], 1, 4, 0.6);
    g.globalAlpha = 0.5; g.fillStyle = "#3a2a1e"; g.fillRect(0, 500, 256, 12); g.fillRect(0, 254, 256, 4);
    g.globalAlpha = 1;
  });
}
const plasterTex = () => ctex("plaster", 256, 256, (g) => {
  g.fillStyle = "#f0f0f0"; g.fillRect(0, 0, 256, 256);
  dots(g, "pl", 256, 256, 900, ["#d6d6d6", "#ffffff", "#c8c8c8"], 1, 5, 0.5);
  const gr = g.createLinearGradient(0, 170, 0, 256); gr.addColorStop(0, "rgba(90,80,60,0)"); gr.addColorStop(1, "rgba(90,80,60,0.45)");
  g.fillStyle = gr; g.fillRect(0, 170, 256, 86);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(80,70,55,0.18)"; g.fillRect(rr("ps", i) * 256, 0, 3 + rr("pw", i) * 6, 60 + rr("ph", i) * 120); }
});
const beamTex = () => ctex("beam", 512, 64, (g) => {
  g.fillStyle = "#b8261d"; g.fillRect(0, 0, 512, 64);
  g.fillStyle = "#eeeae0";
  for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(i * 64, 64); g.lineTo(i * 64 + 32, 64); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 + 32, 0); g.closePath(); g.fill(); }
  dots(g, "bm", 512, 64, 300, ["#5a2a1a", "#3a2a20"], 0.6, 2.5, 0.6);
});

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  let m = matCache.get(key);
  if (!m) { m = make(); matCache.set(key, m); }
  return m;
}
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
const M = {
  ground: () => mat("ground", () => std({ vertexColors: true, map: detailTex(), roughness: 0.97 })),
  skirt: () => mat("skirt", () => std({ map: soilTex(), roughness: 1 })),
  stone: () => mat("stone", () => std({ map: stoneTex(), roughness: 0.92, bumpMap: stoneTex(), bumpScale: 1.2, side: THREE.DoubleSide })),
  stoneBox: () => mat("stoneBox", () => { const t = stoneTex().clone(); t.repeat.set(3, 2); t.needsUpdate = true; return std({ map: t, roughness: 0.92 }); }),
  ballast: () => mat("ballast", () => std({ map: ballastTex(), roughness: 0.95, bumpMap: ballastTex(), bumpScale: 2 })),
  asphalt: () => mat("asphalt", () => std({ map: asphaltTex(), roughness: 0.9 })),
  railHead: () => mat("railHead", () => finish(std({ color: "#c9c6c0", roughness: 0.28, metalness: 0.95, side: THREE.DoubleSide }), "metal")),
  railRust: () => mat("railRust", () => finish(std({ color: "#6b4630", roughness: 0.85, metalness: 0.35, side: THREE.DoubleSide }), "metal")),
  sleeper: () => mat("sleeper", () => std({ map: woodTex(), color: "#ffffff", roughness: 0.9 })),
  ironDark: () => mat("ironDark", () => finish(std({ color: "#34302c", roughness: 0.7, metalness: 0.6 }), "metal")),
  steelGrey: () => mat("steelGrey", () => finish(std({ color: "#5c6266", roughness: 0.6, metalness: 0.55 }), "paint")),
  black: () => mat("black", () => finish(std({ color: "#1d1d1d", roughness: 0.55, metalness: 0.3 }), "paint")),
  white: () => mat("white", () => finish(std({ color: "#e8e4da", roughness: 0.5, metalness: 0.1 }), "paint")),
  red: () => mat("red", () => finish(std({ color: "#a32a1f", roughness: 0.5, metalness: 0.2 }), "paint")),
  yellow: () => mat("yellow", () => finish(std({ color: "#e0b429", roughness: 0.5, metalness: 0.1 }), "paint")),
  beam: () => mat("beam", () => std({ map: beamTex(), roughness: 0.75 })),
  dirt: () => mat("dirt", () => std({ color: "#7a6048", map: detailTex(), roughness: 1, flatShading: true })),
  bark: () => mat("bark", () => std({ color: "#5a4636", roughness: 0.95 })),
  cedar: () => mat("cedar", () => std({ color: "#ffffff", roughness: 0.85, flatShading: true })),
  tea: () => mat("tea", () => std({ color: "#ffffff", map: detailTex(), roughness: 0.8 })),
  concrete: () => mat("concrete", () => std({ color: "#a39d92", map: detailTex(), roughness: 0.9 })),
  glass: () => mat("glass", () => std({ color: "#28323a", roughness: 0.08, metalness: 0.7 })),
  door: () => mat("door", () => std({ color: "#6a4026", map: woodTex(), roughness: 0.7 })),
  tank: () => mat("tank", () => std({ color: "#202224", roughness: 0.45 })),
  plaster: (c: string) => mat(`plaster${c}`, () => std({ color: c, map: plasterTex(), roughness: 0.9 })),
  tin: (c: string) => mat(`tin${c}`, () => finish(std({ map: tinTex(c), roughness: 0.55, metalness: 0.45, side: THREE.DoubleSide }), "metal")),
};

// ---- geometry helpers ---------------------------------------------------------------------------------------------

/** a surface through rings of points (each ring the same length); u along the rings in metres, v around a ring */
function loft(rings: V3[][], us: number[], uScale = 1, vScale = 1): THREE.BufferGeometry {
  const nr = rings.length, np = rings[0]!.length;
  const pos = new Float32Array(nr * np * 3), uv = new Float32Array(nr * np * 2);
  for (let i = 0; i < nr; i++) {
    let v = 0;
    for (let j = 0; j < np; j++) {
      const p = rings[i]![j]!;
      if (j > 0) { const q = rings[i]![j - 1]!; v += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
      const k = i * np + j;
      pos[k * 3] = p[0]; pos[k * 3 + 1] = p[1]; pos[k * 3 + 2] = p[2];
      uv[k * 2] = us[i]! * uScale; uv[k * 2 + 1] = v * vScale;
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < np - 1; j++) {
    const a = i * np + j, b = a + 1, c = a + np, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** double-sided fix: winding can come out either way for a loft; we draw these with DoubleSide where it matters */

type Samp = { s: number; p: V3; r: [number, number] };
function sampleLine(fn: (s: number) => Plan, s0: number, s1: number, step = 0.5): Samp[] {
  const n = Math.max(2, Math.ceil((s1 - s0) / step) + 1);
  return Array.from({ length: n }, (_, i) => {
    const s = lerp(s0, s1, i / (n - 1)), p = fn(s);
    return { s, p: [p.x, p.y, p.z] as V3, r: [-p.hz, p.hx] as [number, number] };
  });
}
/** a profile (u to the right, v up from the rail top) swept along samples; `off(s)` shifts it to the right */
function sweep(sm: Samp[], prof: [number, number][], off: (s: number) => number = () => 0, uScale = 1, vScale = 1): THREE.BufferGeometry {
  const rings = sm.map(({ s, p, r }) => { const o = off(s); return prof.map(([u, v]) => [p[0] + r[0] * (o + u), p[1] + v, p[2] + r[1] * (o + u)] as V3); });
  return loft(rings, sm.map((m) => m.s), uScale, vScale);
}

const RAIL_BASE: [number, number][] = [[-0.04, -0.09], [-0.04, -0.083], [-0.009, -0.072], [-0.008, -0.028], [-0.022, -0.022], [0.022, -0.022], [0.008, -0.028], [0.009, -0.072], [0.04, -0.083], [0.04, -0.09], [-0.04, -0.09]];
const RAIL_HEAD: [number, number][] = [[0.022, -0.022], [0.023, -0.003], [0.016, 0], [-0.016, 0], [-0.023, -0.003], [-0.022, -0.022]];
const BALLAST: [number, number][] = [[1.3, -FORM - 0.03], [0.82, -0.17], [-0.82, -0.17], [-1.3, -FORM - 0.03]];

function railPair(sm: Samp[], off: (s: number) => number): [THREE.BufferGeometry, THREE.BufferGeometry] {
  return [sweep(sm, RAIL_HEAD, off), sweep(sm, RAIL_BASE, off)];
}

type Mat4 = THREE.Matrix4;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function m4(p: V3, rot: V3, scale: V3): Mat4 {
  return new THREE.Matrix4().compose(_v.set(...p), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), _s.set(...scale));
}
const Inst: React.FC<{ geometry: THREE.BufferGeometry; material: THREE.Material; mats: Mat4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geometry, material, mats, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  if (!mats.length) return null;
  return <instancedMesh ref={ref} args={[geometry, material, mats.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

const geoCache = new Map<string, THREE.BufferGeometry>();
const geo = (key: string, make: () => THREE.BufferGeometry) => { let g = geoCache.get(key); if (!g) { g = make(); geoCache.set(key, g); } return g; };
const G = {
  bevel: () => geo("bevel", () => bevelBoxGeometry([1, 1, 1], 0.08, 2)),
  box: () => geo("box", () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: () => geo("cyl", () => new THREE.CylinderGeometry(1, 1, 1, 12)),
  sleeper: () => geo("sleeper", () => bevelBoxGeometry([0.2, 0.11, 1.37], 0.015, 2)),
  bush: () => geo("bush", () => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const k = 0.88 + 0.2 * random(`zzb${Math.round(p.getX(i) * 30)},${Math.round(p.getY(i) * 30)},${Math.round(p.getZ(i) * 30)}`);
      p.setXYZ(i, p.getX(i) * k, Math.max(-0.2, p.getY(i)) * k * 0.75, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  }),
  /** a Japanese cedar's crown, 1 m tall: tiers of ragged cones from a quarter of the way up */
  cedar: () => geo("cedar", () => {
    const parts: THREE.BufferGeometry[] = [];
    const tiers = 6;
    for (let t = 0; t < tiers; t++) {
      const k = t / (tiers - 1);
      const rad = lerp(0.2, 0.05, k), h = lerp(0.24, 0.16, k);
      const c = new THREE.ConeGeometry(rad, h, 9, 2, true);
      const p = c.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const j = 1 + (random(`zzc${t}:${Math.round(p.getX(i) * 400)}:${Math.round(p.getZ(i) * 400)}:${Math.round(p.getY(i) * 400)}`) - 0.5) * 0.45;
        p.setXYZ(i, p.getX(i) * j, p.getY(i), p.getZ(i) * j);
      }
      c.translate(0, 0.25 + k * 0.62 + h / 2, 0);
      parts.push(c.toNonIndexed());
    }
    const m = mergeGeometries(parts, false)!;
    m.computeVertexNormals();
    return m;
  }),
};

// ---- the terrain --------------------------------------------------------------------------------------------------

const Terrain: React.FC = () => {
  const geom = useMemo(() => {
    const Gd = grid();
    const { nx, nz } = Gd;
    const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
    const c = new THREE.Color();
    const cols = { grass: new THREE.Color("#5c7a30"), grass2: new THREE.Color("#6f8c3a"), soil: new THREE.Color("#7b5b3e"), rock: new THREE.Color("#7a746a"), bench: new THREE.Color("#7c7264"), wall: new THREE.Color("#6a6458"), path: new THREE.Color("#8a7458") };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = ZZ_BOUNDS.x0 + i * STEP, z = ZZ_BOUNDS.z0 + j * STEP, h = Gd.h[k]!;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
      uv[k * 2] = x / 4; uv[k * 2 + 1] = z / 4;
      const hx = Gd.h[j * nx + Math.min(nx - 1, i + 1)]! - Gd.h[j * nx + Math.max(0, i - 1)]!;
      const hz = Gd.h[Math.min(nz - 1, j + 1) * nx + i]! - Gd.h[Math.max(0, j - 1) * nx + i]!;
      const sl = Math.hypot(hx, hz) / (2 * STEP);
      const n = random(`zzg${Math.floor(x / 3)}:${Math.floor(z / 3)}`), n2 = random(`zzh${i}:${j}`);
      if (Gd.edge[k]! <= 0.05) c.copy(cols.bench);
      else if (sl > 3) c.copy(cols.wall);
      else if (sl > 0.95) c.copy(cols.soil).lerp(cols.rock, clamp01(n * 1.4 - 0.2 + (sl - 1) * 0.3));
      else {
        c.copy(cols.grass).lerp(cols.grass2, n);
        // the red-brown earth between tea rows and on worn paths shows through
        if (n2 > 0.72) c.lerp(cols.path, 0.45);
        c.lerp(cols.soil, clamp01((sl - 0.7) * 2.5));
      }
      col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
    const idx: number[] = [];
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1;
      idx.push(a, cc, b, b, cc, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  // the diorama's cut sides: soil and rock layers down to the base
  const skirt = useMemo(() => {
    const Gd = grid();
    const edges: V3[][][] = [];
    const side = (pts: [number, number][]) => edges.push(pts.map(([x, z]) => [[x, surfaceAt(x, z), z] as V3, [x, ZZ_BOUNDS.base, z] as V3]));
    const { x0, x1, z0, z1 } = ZZ_BOUNDS;
    const along = (a: [number, number], b: [number, number], n: number) => Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)] as [number, number]);
    side(along([x0, z1], [x1, z1], Gd.nx - 1));
    side(along([x1, z1], [x1, z0], Gd.nz - 1));
    side(along([x1, z0], [x0, z0], Gd.nx - 1));
    side(along([x0, z0], [x0, z1], Gd.nz - 1));
    return mergeGeometries(edges.map((rings) => {
      let u = 0;
      const us = rings.map((r, i) => { if (i > 0) { const q = rings[i - 1]![0]!; u += Math.hypot(r[0]![0] - q[0], r[0]![2] - q[2]); } return u; });
      return loft(rings, us, 1 / 6, 1 / 6).toNonIndexed();
    }), false)!;
  }, []);
  return (
    <group>
      <mesh geometry={geom} material={M.ground()} receiveShadow castShadow />
      <mesh geometry={skirt} receiveShadow>
        <meshStandardMaterial map={soilTex()} roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// ---- retaining walls ----------------------------------------------------------------------------------------------

/** stone walls under every bench that stands on fill, and breast walls in the loop's deep cutting */
const Walls: React.FC = () => {
  const geom = useMemo(() => {
    const Ls = lines();
    const out: THREE.BufferGeometry[] = [];
    const defs: { fn: (s: number) => Plan; s0: number; s1: number; w: number; yOff: number; skip?: (s: number) => boolean; deep?: (s: number) => boolean }[] = [
      { fn: roadPlan, s0: ZZ_BOUNDS.x0, s1: ZZ_BOUNDS.x1, w: Ls[0]!.w, yOff: -0.1 },
      { fn: lowerExt, s0: ZZ_BOUNDS.x0 - ZZ.x0, s1: LEG_LEN.lower, w: 1.8, yOff: -FORM },
      { fn: (s) => legPlan("headshunt", s), s0: 0, s1: ZZ.bufferX + 3.5 - ZZ.toeX, w: 1.8, yOff: -FORM },
      { fn: upperExt, s0: 0, s1: LEG_LEN.upper + 6, w: 1.8, yOff: -FORM },
      { fn: loopExt, s0: -4, s1: LOOP.len + 4, w: 1.8, yOff: -FORM, skip: inBridge, deep: inDeep },
    ];
    const inside = (x: number, z: number) => x > ZZ_BOUNDS.x0 + 0.3 && x < ZZ_BOUNDS.x1 - 0.3 && z > ZZ_BOUNDS.z0 + 0.3 && z < ZZ_BOUNDS.z1 - 0.3;
    for (const d of defs) {
      const sm = sampleLine(d.fn, d.s0, d.s1, 0.5);
      for (const sd of [-1, 1]) {
        let run: V3[][] = [], us: number[] = [];
        const flush = () => { if (run.length > 1) out.push(loft(run, us, 0.5, 0.5).toNonIndexed()); run = []; us = []; };
        let kind = "";
        for (const m of sm) {
          const yF = m.p[1] + d.yOff;
          const at = (o: number): [number, number] => [m.p[0] + m.r[0] * o * sd, m.p[2] + m.r[1] * o * sd];
          const [ex, ez] = at(d.w + 0.6);
          if (d.skip?.(m.s) || !inside(ex, ez)) { flush(); kind = ""; continue; }
          // fill: the wall face leans back 1 in 8 from the bench edge down to the ground
          let hgt = 0;
          for (let it = 0; it < 3; it++) { const [x, z] = at(d.w + 0.3 + 0.125 * hgt); hgt = Math.max(0, yF - groundAt(x, z)); }
          const cutH = d.deep?.(m.s) ? groundAt(...at(d.w + 0.9)) - yF : 0;
          const k = hgt > 0.25 ? "fill" : cutH > 0.3 ? "cut" : "";
          if (k !== kind) { flush(); kind = k; }
          if (!k) continue;
          const P = (o: number, y: number): V3 => { const [x, z] = at(o); return [x, y, z]; };
          if (k === "fill") {
            const top = yF + 0.12, o1 = d.w + 0.3, bot = yF - hgt - 0.5;
            run.push([P(d.w - 0.25, top), P(o1, top), P(o1, top), P(o1, top - 0.12), P(o1 + 0.125 * (hgt + 0.5), bot)]);
          } else {
            const o0 = d.w + 0.05, H = cutH + 0.2;
            run.push([P(o0, yF - 0.15), P(o0 + 0.1 * H, yF + H), P(o0 + 0.1 * H, yF + H), P(o0 + 0.1 * H + 0.6, yF + H)]);
          }
          us.push(m.s);
        }
        flush();
      }
    }
    return mergeGeometries(out, false)!;
  }, []);
  return <mesh geometry={geom} material={M.stone()} castShadow receiveShadow />;
};

// ---- the track ----------------------------------------------------------------------------------------------------

type Run = { fn: (s: number) => Plan; s0: number; s1: number; sleepers?: (s: number) => boolean; turnout?: boolean };

/** sleepers, tie plates and dog spikes, instanced, for every run */
const Sleepers: React.FC<{ runs: Run[] }> = ({ runs }) => {
  const data = useMemo(() => {
    const sl: Mat4[] = [], sc: THREE.Color[] = [], pl: Mat4[] = [], sp: Mat4[] = [];
    const base = new THREE.Color("#5d4a36");
    runs.forEach((R, ri) => {
      const n = Math.floor((R.s1 - R.s0) / 0.6);
      for (let i = 0; i <= n; i++) {
        const s = R.s0 + 0.3 + i * 0.6;
        if (s > R.s1 || (R.sleepers && !R.sleepers(s))) continue;
        const p = R.fn(s), yaw = Math.atan2(-p.hz, p.hx), rx = -p.hz, rz = p.hx;
        const key = `${ri}:${i}`, jx = (random(`zzsj${key}`) - 0.5) * 0.05;
        let len = 1.37, mid = 0;
        // long timbers through the points: they carry the diverging road too
        if (R.turnout && p.x > ZZ.toeX - 9.2 && p.x <= ZZ.toeX + 0.4) {
          const t = Math.asin(clamp((ZZ.toeX - p.x) / ZZ.R, 0, 1)), zc = -ZZ.R * (1 - Math.cos(t));
          len = 1.37 + Math.abs(zc); mid = zc / 2;
        }
        sl.push(m4([p.x + jx * p.hx, p.y - 0.155, p.z + jx * p.hz + mid], [0, yaw + (random(`zzsr${key}`) - 0.5) * 0.04, 0], [1, 1, len / 1.37]));
        const t = random(`zzsc${key}`);
        sc.push(base.clone().offsetHSL((t - 0.5) * 0.03, (t - 0.5) * 0.1, (random(`zzsl${key}`) - 0.5) * 0.12 + (t > 0.93 ? 0.12 : 0)));
        for (const sd of [-1, 1]) {
          const ox = p.x + rx * RAIL_C * sd, oz = p.z + rz * RAIL_C * sd;
          pl.push(m4([ox, p.y - RAIL_H - 0.004, oz], [0, yaw, 0], [0.16, 0.01, 0.22]));
          for (const a of [-1, 1]) for (const b of [-1, 1]) sp.push(m4([ox + rx * b * 0.055 + p.hx * a * 0.045, p.y - RAIL_H + 0.012, oz + rz * b * 0.055 + p.hz * a * 0.045], [0, yaw, 0], [0.02, 0.03, 0.02]));
        }
      }
    });
    return { sl, sc, pl, sp };
  }, [runs]);
  return (
    <group>
      <Inst geometry={G.sleeper()} material={M.sleeper()} mats={data.sl} colors={data.sc} />
      <Inst geometry={G.box()} material={M.ironDark()} mats={data.pl} shadow={false} />
      <Inst geometry={G.bevel()} material={M.ironDark()} mats={data.sp} shadow={false} />
    </group>
  );
};

// the rails of the Z, named by which side of the ground they lie on
const lowerRun = (s0: number, s1: number) => sampleLine(lowerExt, s0, s1, 1);
const hsFn = (s: number) => legPlan("headshunt", s);
const upFn = (s: number) => upperExt(s);

/** where the upper leg's left rail crosses the lower leg's left rail (the frog): upper s and the plan point */
const FROG = (() => {
  let lo = 0, hi = ARC;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2, p = legPlan("upper", m);
    const z = p.z + p.hx * -RAIL_C; // left rail: right vector (-hz, hx) times -RAIL_C
    if (z > -RAIL_C) lo = m; else hi = m;
  }
  const p = legPlan("upper", lo);
  return { s: lo, x: p.x + -p.hz * -RAIL_C, z: -RAIL_C };
})();
/** the switch blades' sideways shift (to the right of their own road) at u metres from the toe, for a throw */
const bladeS = (u: number, t: number) => (0.045 + 0.09 * t) * clamp01(1 - u / ZZ.blade);
const bladeC = (u: number, t: number) => (0.135 - 0.09 * t) * clamp01(1 - u / ZZ.blade);

const TrackZ: React.FC<{ throw: number }> = ({ throw: t }) => {
  const statics = useMemo(() => {
    const L0 = ZZ_BOUNDS.x0 - ZZ.x0 - 4;
    const heelS = LEG_LEN.lower - ZZ.blade;
    const hsEnd = ZZ.bufferX - 0.8 - ZZ.toeX;
    const parts: [THREE.BufferGeometry, THREE.BufferGeometry][] = [
      railPair(lowerRun(L0, LEG_LEN.lower), () => RAIL_C),
      railPair(lowerRun(L0, heelS), () => -RAIL_C),
      railPair(sampleLine(hsFn, 0, hsEnd, 1), () => RAIL_C),
      railPair(sampleLine(hsFn, 0, hsEnd, 1), () => -RAIL_C),
      railPair(sampleLine(upFn, 0, LEG_LEN.upper + 6, 0.5), () => RAIL_C),
      railPair(sampleLine(upFn, ZZ.blade, LEG_LEN.upper + 6, 0.5), () => -RAIL_C),
      // check rails opposite the frog
      railPair(lowerRun(ZZ.toeX - ZZ.x0 - (ZZ.toeX - FROG.x) - 1.1, ZZ.toeX - ZZ.x0 - (ZZ.toeX - FROG.x) + 1.1), () => RAIL_C - 0.065),
      railPair(sampleLine(upFn, FROG.s - 1.1, FROG.s + 1.1, 0.25), () => RAIL_C - 0.065),
    ];
    const ball = [
      sweep(sampleLine(lowerExt, L0, LEG_LEN.lower, 1), BALLAST, () => 0, 0.8, 0.8),
      sweep(sampleLine(hsFn, 0, ZZ.bufferX + 2 - ZZ.toeX, 1), BALLAST, () => 0, 0.8, 0.8),
      sweep(sampleLine(upFn, 0, LEG_LEN.upper + 6, 0.5), BALLAST.map(([u, v]) => [u, v - 0.012] as [number, number]), () => 0, 0.8, 0.8),
    ];
    return {
      head: mergeGeometries(parts.map((p) => p[0].toNonIndexed()), false)!,
      base: mergeGeometries(parts.map((p) => p[1].toNonIndexed()), false)!,
      ballast: mergeGeometries(ball.map((b) => b.toNonIndexed()), false)!,
      runs: [
        { fn: lowerExt, s0: L0, s1: LEG_LEN.lower - 0.1, turnout: true },
        { fn: hsFn, s0: 0.3, s1: ZZ.bufferX + 1.6 - ZZ.toeX },
        { fn: upFn, s0: 9.4, s1: LEG_LEN.upper + 6 },
      ] as Run[],
    };
  }, []);
  // the two switch blades and the parts that move with them
  const blades = useMemo(() => {
    const sS = sampleLine(lowerExt, LEG_LEN.lower - ZZ.blade, LEG_LEN.lower, 0.2);
    const sC = sampleLine(upFn, 0, ZZ.blade, 0.2);
    const a = railPair(sS, (s) => -RAIL_C + bladeS(LEG_LEN.lower - s, t));
    const b = railPair(sC, (s) => -RAIL_C + bladeC(s, t));
    return { head: mergeGeometries([a[0], b[0]], false)!, base: mergeGeometries([a[1], b[1]], false)! };
  }, [t]);
  // blade positions (plan z) at u from the toe
  const zS = (u: number) => -RAIL_C + bladeS(u, t);
  const zC = (u: number) => { const p = legPlan("upper", u); return p.z + p.hx * (-RAIL_C + bladeC(u, t)); };
  const yL = Y_LEVEL;
  const lever = lerp(0.85, -0.85, t);
  const LX = ZZ.toeX - 0.3, LZ = 1.5, PIV = yL + 0.02;
  const crankZ = LZ - 0.06 * Math.sin(lever), crankY = PIV - 0.06 * Math.cos(lever);
  return (
    <group>
      <mesh geometry={statics.ballast} material={M.ballast()} receiveShadow />
      <mesh geometry={statics.head} material={M.railHead()} castShadow receiveShadow />
      <mesh geometry={statics.base} material={M.railRust()} castShadow receiveShadow />
      <mesh geometry={blades.head} material={M.railHead()} castShadow receiveShadow />
      <mesh geometry={blades.base} material={M.railRust()} castShadow receiveShadow />
      <Sleepers runs={statics.runs} />
      {/* slide chairs under the blades */}
      {Array.from({ length: 6 }, (_, i) => {
        const u = 0.3 + i * 0.6;
        return (
          <group key={i}>
            <mesh position={[ZZ.toeX - u, yL - RAIL_H - 0.002, -RAIL_C + 0.02]} material={M.ironDark()} castShadow><BevelGeometryBox args={[0.18, 0.016, 0.3]} /></mesh>
            <mesh position={[ZZ.toeX - u, yL - RAIL_H - 0.002, RAIL_C - 0.02]} material={M.ironDark()} castShadow><BevelGeometryBox args={[0.18, 0.016, 0.3]} /></mesh>
          </group>
        );
      })}
      {/* stretcher bars between the blades, and the rod out to the lever */}
      {[0.25, 1.25].map((u) => {
        const a = zS(u), b = zC(u);
        return <mesh key={u} position={[ZZ.toeX - u, yL - 0.072, (a + b) / 2]} material={M.ironDark()} castShadow><BevelGeometryBox args={[0.05, 0.035, Math.abs(b - a) + 0.08]} /></mesh>;
      })}
      <Bar a={[ZZ.toeX - 0.25, yL - 0.072, zC(0.25)]} b={[LX + 0.17, crankY, crankZ]} w={0.035} material={M.ironDark()} />
      {/* the ground lever: a cast frame on a timber, the arm with its counterweight swings over in the plane across the track */}
      <group position={[LX, PIV - 0.36, LZ]}>
        <BB a={[1.2, 0.14, 0.26]} position={[0, -0.02, 0]} rotation-y={Math.PI / 2} material={M.sleeper()} />
        <BB a={[0.3, 0.16, 0.62]} position={[0, 0.12, 0]} material={M.black()} />
        {[-1, 1].map((k) => <BB key={k} a={[0.04, 0.26, 0.36]} position={[k * 0.11, 0.3, 0]} material={M.black()} />)}
        <mesh position={[0, 0.36, 0]} rotation-z={Math.PI / 2} material={M.steelGrey()}><cylinderGeometry args={[0.03, 0.03, 0.3, 12]} /></mesh>
        <group position={[0, 0.36, 0]} rotation-x={lever}>
          <mesh position={[0, 0.5, 0]} material={M.white()} castShadow><cylinderGeometry args={[0.022, 0.028, 1.0, 10]} /></mesh>
          <mesh position={[0, 1.02, 0]} material={M.black()} castShadow><cylinderGeometry args={[0.03, 0.03, 0.16, 10]} /></mesh>
          {/* the counterweight: a heavy cast disc on the arm */}
          <mesh position={[0, 0.3, 0]} rotation-z={Math.PI / 2} material={M.red()} castShadow><cylinderGeometry args={[0.15, 0.15, 0.09, 20]} /></mesh>
          <mesh position={[0, 0.3, 0]} rotation-z={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.05, 0.05, 0.12, 12]} /></mesh>
          {/* the crank below the pivot that drives the rod */}
          <mesh position={[0.17, -0.035, 0]} material={M.black()}><BevelGeometryBox args={[0.04, 0.09, 0.04]} /></mesh>
        </group>
      </group>
      {/* the points indicator: a target that turns face-on when the points are set for the upper leg */}
      <group position={[ZZ.toeX + 1.1, yL - 0.4, 1.7]}>
        <mesh position={[0, 0.75, 0]} material={M.black()} castShadow><cylinderGeometry args={[0.035, 0.045, 1.5, 10]} /></mesh>
        <BB a={[0.3, 0.2, 0.3]} position={[0, 0.05, 0]} material={M.concrete()} />
        <group position={[0, 1.6, 0]} rotation-y={(t * Math.PI) / 2}>
          <mesh rotation-x={Math.PI / 2} material={M.yellow()} castShadow><cylinderGeometry args={[0.22, 0.22, 0.025, 24]} /></mesh>
          <mesh position={[0, 0, 0.014]} material={M.black()}><boxGeometry args={[0.4, 0.07, 0.006]} /></mesh>
          <mesh position={[0, 0, -0.014]} material={M.black()}><boxGeometry args={[0.07, 0.4, 0.006]} /></mesh>
        </group>
      </group>
      {/* the frog: a cast crossing where the upper leg's left rail cuts the lower leg's */}
      <mesh position={[FROG.x - 0.15, yL - RAIL_H + 0.005, FROG.z]} rotation-y={-legPlan("upper", FROG.s).hz * 0.5} material={M.ironDark()} castShadow>
        <BevelGeometryBox args={[1.6, 0.03, 0.26]} />
      </mesh>
      <BufferStop />
    </group>
  );
};

/** a bevelled box mesh (size `a`), casting and taking shadows */
const BB: React.FC<Omit<ThreeElements["mesh"], "args"> & { a: [number, number, number]; radius?: number }> = ({ a, radius, ...mesh }) => {
  const g = useMemo(() => bevelBoxGeometry(a, radius ?? Math.min(...a) * 0.12, 2), [a[0], a[1], a[2], radius]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh castShadow receiveShadow {...mesh} geometry={g} />;
};

/** a square bar from a to b */
const Bar: React.FC<{ a: V3; b: V3; w: number; material: THREE.Material }> = ({ a, b, w, material }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} material={material} castShadow><BevelGeometryBox args={[w, w, len]} /></mesh>;
};

/** a bevelled box geometry child (memoised by size) */
const BevelGeometryBox: React.FC<{ args: [number, number, number] }> = ({ args }) => {
  const g = useMemo(() => bevelBoxGeometry(args, Math.min(...args) * 0.25, 2), [args[0], args[1], args[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return <primitive object={g} attach="geometry" />;
};

/** a profile swept along a curve in the x-y plane (at a fixed z): the rail bent up into a buffer post, or a strut */
function sweepXY(pts: [number, number][], z: number, prof: [number, number][]): THREE.BufferGeometry {
  const rings: V3[][] = [], us: number[] = [];
  let u = 0;
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!;
    const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
    const nx = -ty / l, ny = tx / l; // the rail's "up" turns with the curve
    if (i > 0) u += Math.hypot(p[0] - pts[i - 1]![0], p[1] - pts[i - 1]![1]);
    rings.push(prof.map(([pu, pv]) => [p[0] + nx * pv, p[1] + ny * pv, z + pu] as V3));
    us.push(u);
  });
  return loft(rings, us);
}

/** the headshunt's end: both running rails bend up into posts, a red-and-white baulk across them, raking struts behind,
 * a stop target on top and a bank of earth and stones behind it all */
export const BufferStop: React.FC = () => {
  const g = useMemo(() => {
    const x0 = ZZ.bufferX - 0.8, y = Y_LEVEL, rb = 0.5;
    const bend: [number, number][] = [];
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); bend.push([x0 + rb * Math.sin(a), y + rb * (1 - Math.cos(a))]); }
    bend.push([x0 + rb, y + 1.05]);
    const posts = [RAIL_C, -RAIL_C].flatMap((z) => [sweepXY(bend, z, RAIL_HEAD).toNonIndexed(), sweepXY(bend, z, RAIL_BASE).toNonIndexed()]);
    const strut: [number, number][] = [[x0 + rb + 0.02, y + 0.95], [x0 + rb + 1.7, y - 0.15]];
    const struts = [RAIL_C, -RAIL_C].flatMap((z) => [sweepXY(strut, z, RAIL_HEAD).toNonIndexed(), sweepXY(strut, z, RAIL_BASE).toNonIndexed()]);
    return { head: mergeGeometries([posts[0]!, posts[2]!, struts[0]!, struts[2]!], false)!, base: mergeGeometries([posts[1]!, posts[3]!, struts[1]!, struts[3]!], false)! };
  }, []);
  const X = ZZ.bufferX - 0.3, Y = Y_LEVEL;
  return (
    <group>
      <mesh geometry={g.head} material={M.railHead()} castShadow />
      <mesh geometry={g.base} material={M.railRust()} castShadow />
      {/* the baulk, bolted to the posts */}
      <BB a={[0.24, 0.3, 1.5]} position={[BUFFER_FACE_X + 0.12, Y + BUFFER_H, 0]} material={M.beam()} radius={0.03} />
      {[-1, 1].map((k) => (
        <group key={k}>
          <BB a={[0.1, 0.22, 0.12]} position={[X - 0.02, Y + BUFFER_H, k * RAIL_C]} material={M.ironDark()} />
          {[-0.07, 0.07].map((dy) => <mesh key={dy} position={[BUFFER_FACE_X - 0.01, Y + BUFFER_H + dy, k * 0.62]} rotation-z={Math.PI / 2} material={M.steelGrey()}><cylinderGeometry args={[0.022, 0.022, 0.03, 10]} /></mesh>)}
        </group>
      ))}
      {/* the stop target */}
      <mesh position={[X, Y + 1.25, 0]} material={M.black()}><cylinderGeometry args={[0.025, 0.025, 0.5, 8]} /></mesh>
      <mesh position={[X - 0.02, Y + 1.55, 0]} rotation-z={Math.PI / 2} material={M.white()} castShadow><cylinderGeometry args={[0.25, 0.25, 0.03, 28]} /></mesh>
      <mesh position={[X - 0.04, Y + 1.55, 0]} rotation-z={Math.PI / 2} material={M.red()}><cylinderGeometry args={[0.2, 0.2, 0.03, 28]} /></mesh>
      {/* the bank behind: earth heaped against old sleepers, a few stones */}
      <mesh position={[ZZ.bufferX + 1.8, Y - 0.5, 0]} scale={[1.9, 1.0, 1.7]} material={M.dirt()} castShadow receiveShadow><icosahedronGeometry args={[1, 2]} /></mesh>
      {[0, 1, 2].map((i) => <BB key={i} a={[0.22, 0.16, 1.6]} position={[ZZ.bufferX + 0.85, Y - 0.06 + i * 0.16, 0]} rotation-y={(i - 1) * 0.04} material={M.sleeper()} />)}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[ZZ.bufferX + 1.2 + random(`zzbs${i}`) * 1.6, Y - 0.1 + random(`zzby${i}`) * 0.4, (random(`zzbz${i}`) - 0.5) * 2.6]} scale={0.16 + random(`zzbr${i}`) * 0.14} material={M.concrete()} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  );
};

// ---- the loop -----------------------------------------------------------------------------------------------------

const TrackLoop: React.FC = () => {
  const g = useMemo(() => {
    const sm = sampleLine(loopExt, -4, LOOP.len + 4, 0.4);
    const r = [railPair(sm, () => RAIL_C), railPair(sm, () => -RAIL_C)];
    const bal = [sampleLine(loopExt, -4, LOOP.sX2 - LOOP_BRIDGE, 0.5), sampleLine(loopExt, LOOP.sX2 + LOOP_BRIDGE, LOOP.len + 4, 0.5)].map((x) => sweep(x, BALLAST, () => 0, 0.8, 0.8).toNonIndexed());
    return {
      head: mergeGeometries([r[0]![0].toNonIndexed(), r[1]![0].toNonIndexed()], false)!,
      base: mergeGeometries([r[0]![1].toNonIndexed(), r[1]![1].toNonIndexed()], false)!,
      ballast: mergeGeometries(bal, false)!,
      runs: [{ fn: loopExt, s0: -4, s1: LOOP.len + 4, sleepers: (s: number) => !inBridge(s) }] as Run[],
    };
  }, []);
  return (
    <group>
      <mesh geometry={g.ballast} material={M.ballast()} receiveShadow />
      <mesh geometry={g.head} material={M.railHead()} castShadow receiveShadow />
      <mesh geometry={g.base} material={M.railRust()} castShadow receiveShadow />
      <Sleepers runs={g.runs} />
      <LoopBridge />
    </group>
  );
};

const I_BEAM: [number, number][] = [[-0.15, -0.99], [0.15, -0.99], [0.15, -0.965], [0.007, -0.965], [0.007, -0.315], [0.15, -0.315], [0.15, -0.29], [-0.15, -0.29], [-0.15, -0.315], [-0.007, -0.315], [-0.007, -0.965], [-0.15, -0.965], [-0.15, -0.99]];

/** a plate-girder span carrying the loop's upper track over its own entry, on stone abutments lining the cutting */
const LoopBridge: React.FC = () => {
  const d = useMemo(() => {
    const s0 = LOOP.sX2 - LOOP_BRIDGE, s1 = LOOP.sX2 + LOOP_BRIDGE;
    const sm = sampleLine(loopExt, s0, s1, 0.5);
    const girders = mergeGeometries([0.6, -0.6].map((o) => sweep(sm, I_BEAM, () => o).toNonIndexed()), false)!;
    const tubes = mergeGeometries([1.0, -1.0].flatMap((o) => [0.55, 1.0].map((h) => sweep(sm, Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [Math.cos(a) * 0.022, h + Math.sin(a) * 0.022] as [number, number]; }), () => o).toNonIndexed())), false)!;
    const tim: Mat4[] = [], stiff: Mat4[] = [], posts: Mat4[] = [], cross: Mat4[] = [];
    for (let s = s0 + 0.2; s < s1; s += 0.42) {
      const p = loopExt(s), yaw = Math.atan2(-p.hz, p.hx);
      tim.push(m4([p.x, p.y - RAIL_H - 0.1, p.z], [0, yaw, 0], [0.2, 0.2, 2.15]));
    }
    for (let s = s0 + 0.4; s < s1; s += 0.95) {
      const p = loopExt(s), yaw = Math.atan2(-p.hz, p.hx), rx = -p.hz, rz = p.hx;
      for (const o of [0.6 + 0.012, 0.6 - 0.012, -0.6 + 0.012, -0.6 - 0.012]) stiff.push(m4([p.x + rx * o, p.y - 0.64, p.z + rz * o], [0, yaw, 0], [0.09, 0.64, 0.012]));
      cross.push(m4([p.x, p.y - 0.9, p.z], [0, yaw, 0], [0.08, 0.08, 1.2]));
    }
    for (let s = s0 + 0.3; s < s1; s += 1.4) {
      const p = loopExt(s), yaw = Math.atan2(-p.hz, p.hx), rx = -p.hz, rz = p.hx;
      for (const o of [1.0, -1.0]) posts.push(m4([p.x + rx * o, p.y - 0.19 + 0.55, p.z + rz * o], [0, yaw, 0], [0.05, 1.1, 0.05]));
    }
    // the abutments: walls along the entry's cutting, under where each girder end bears
    const e = loopExt(LOOP.sX1), ex = loopExt(LOOP.sX2);
    const er: [number, number] = [-e.hz, e.hx];
    const dot = ex.hx * er[0] + ex.hz * er[1];
    const abut = [1, -1].map((k) => {
      const o = k * 2.55;
      const sAt = LOOP.sX2 + o / dot, top = loopExt(sAt).y - 1.0;
      const bottom = e.y - FORM - 0.4;
      return { pos: [e.x + er[0] * o, (top + bottom) / 2, e.z + er[1] * o] as V3, yaw: Math.atan2(-e.hz, e.hx), h: top - bottom, top, cap: [e.x + er[0] * o, top + 0.06, e.z + er[1] * o] as V3 };
    });
    return { girders, tubes, tim, stiff, posts, cross, abut };
  }, []);
  return (
    <group>
      <mesh geometry={d.girders} material={M.steelGrey()} castShadow receiveShadow />
      <mesh geometry={d.tubes} material={M.steelGrey()} castShadow />
      <Inst geometry={G.bevel()} material={M.sleeper()} mats={d.tim} />
      <Inst geometry={G.box()} material={M.steelGrey()} mats={d.stiff} />
      <Inst geometry={G.box()} material={M.steelGrey()} mats={d.cross} />
      <Inst geometry={G.cyl()} material={M.steelGrey()} mats={d.posts} />
      {d.abut.map((a, i) => (
        <group key={i}>
          <mesh position={a.pos} rotation-y={a.yaw} material={M.stoneBox()} castShadow receiveShadow><BevelGeometryBox args={[7.6, a.h, 1.4]} /></mesh>
          <mesh position={a.cap} rotation-y={a.yaw} material={M.concrete()} castShadow><BevelGeometryBox args={[7.8, 0.12, 1.55]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---- the road -----------------------------------------------------------------------------------------------------

/** where houses stand by the road (x ranges) so the parapet leaves a gap for their steps */
const HOUSES: { x: number; z: number; yaw: number; w: number; d: number; floors: number; wall: string; roof: string; road?: boolean; tank?: boolean }[] = [
  { x: -30, z: 10.6, yaw: Math.PI, w: 6.4, d: 5, floors: 2, wall: "#c9d8de", roof: "#8e3b2b", road: true, tank: true },
  { x: -12, z: 10.2, yaw: Math.PI, w: 5.2, d: 4.4, floors: 1, wall: "#e6c7a3", roof: "#3f6b4a", road: true },
  { x: 33, z: 10.8, yaw: Math.PI, w: 7, d: 5.2, floors: 2, wall: "#e8a8a0", roof: "#2f5a7a", road: true, tank: true },
  { x: 55, z: -4.5, yaw: -0.25, w: 5.4, d: 4.4, floors: 1, wall: "#f1e7c8", roof: "#8e3b2b" },
  { x: -42, z: -16, yaw: 0.05, w: 6, d: 4.6, floors: 2, wall: "#d7d0e6", roof: "#7a2f2a", tank: true },
  { x: 33, z: -38, yaw: 0.3, w: 5.6, d: 4.4, floors: 1, wall: "#cfe0c0", roof: "#3f6b4a" },
];

const Road: React.FC = () => {
  const d = useMemo(() => {
    const sm = sampleLine(roadPlan, ZZ_BOUNDS.x0, ZZ_BOUNDS.x1, 1);
    const surf = sweep(sm, [[ZZ.roadHalf, -0.06], [ZZ.roadHalf - 0.3, 0], [0, 0.04], [-ZZ.roadHalf + 0.3, 0], [-ZZ.roadHalf, -0.06]], () => 0, 0.25, 0.25);
    const blocks: Mat4[] = [], cols: THREE.Color[] = [];
    const white = new THREE.Color("#ece8de"), black = new THREE.Color("#262422");
    let i = 0;
    for (let x = ZZ_BOUNDS.x0 + 0.6; x < ZZ_BOUNDS.x1 - 0.5; x += 1.15, i++) {
      if (HOUSES.some((h) => h.road && Math.abs(x - h.x) < 0.9)) continue;
      blocks.push(m4([x, roadY(x) + 0.22, ZZ.road + ZZ.roadHalf + 0.12], [0, (random(`zzpk${i}`) - 0.5) * 0.03, 0], [0.9, 0.58, 0.32]));
      cols.push((i % 2 ? white : black).clone().offsetHSL(0, 0, (random(`zzpc${i}`) - 0.5) * 0.06));
    }
    return { surf, blocks, cols };
  }, []);
  return (
    <group>
      <mesh geometry={d.surf} material={M.asphalt()} receiveShadow />
      <Inst geometry={G.bevel()} material={M.white()} mats={d.blocks} colors={d.cols} />
    </group>
  );
};

// ---- houses -------------------------------------------------------------------------------------------------------

function roofGeo(len: number, slope: number, pitch: number): THREE.BufferGeometry {
  // one side of a gable roof: corrugated tin sheet, ridge at y = 0 along x, falling toward +z
  const na = Math.ceil(len / 0.0375), nb = 3, amp = 0.018, wave = 0.15;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let b = 0; b <= nb; b++) for (let a = 0; a <= na; a++) {
    const x = -len / 2 + (a / na) * len, t = (b / nb) * slope, n = amp * Math.sin((x / wave) * Math.PI * 2);
    pos.push(x, -t * Math.sin(pitch) + n * Math.cos(pitch), t * Math.cos(pitch) + n * Math.sin(pitch));
    uv.push(x / len, t / slope);
  }
  for (let b = 0; b < nb; b++) for (let a = 0; a < na; a++) {
    const i0 = b * (na + 1) + a, i1 = i0 + 1, i2 = i0 + na + 1, i3 = i2 + 1;
    idx.push(i0, i2, i1, i1, i2, i3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const Window: React.FC<{ at: V3; ry: number; w?: number; h?: number }> = ({ at, ry, w = 0.9, h = 1.1 }) => (
  <group position={at} rotation-y={ry}>
    <mesh position={[0, 0, 0.01]} material={M.glass()}><planeGeometry args={[w - 0.08, h - 0.08]} /></mesh>
    <BB a={[w, 0.07, 0.09]} position={[0, h / 2, 0.03]} material={M.white()} castShadow={false} />
    <BB a={[w, 0.07, 0.09]} position={[0, -h / 2, 0.03]} material={M.white()} castShadow={false} />
    <BB a={[0.07, h, 0.09]} position={[w / 2, 0, 0.03]} material={M.white()} castShadow={false} />
    <BB a={[0.07, h, 0.09]} position={[-w / 2, 0, 0.03]} material={M.white()} castShadow={false} />
    <mesh position={[0, 0, 0.03]} material={M.white()}><boxGeometry args={[0.035, h, 0.04]} /></mesh>
    <mesh position={[0, h * 0.12, 0.03]} material={M.white()}><boxGeometry args={[w, 0.035, 0.04]} /></mesh>
    <BB a={[w + 0.16, 0.06, 0.16]} position={[0, -h / 2 - 0.05, 0.07]} material={M.concrete()} castShadow={false} />
  </group>
);

/** a little hill house: plastered walls, windows with white frames, a door, a pitched corrugated tin roof with a ridge
 * cap and a stove pipe, a black water tank; on stilts where the ground falls away */
const House: React.FC<(typeof HOUSES)[number] & { seed: number }> = (h) => {
  const d = useMemo(() => {
    const c = Math.cos(h.yaw), s = Math.sin(h.yaw);
    const W = (lx: number, lz: number): [number, number] => [h.x + lx * c + lz * s, h.z - lx * s + lz * c];
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => W((a! * h.w) / 2, (b! * h.d) / 2));
    const gs = corners.map(([x, z]) => groundAt(x, z));
    const floor = h.road ? roadY(h.x) + 0.15 : Math.max(...gs) + 0.3;
    const cols: { lx: number; lz: number; g: number }[] = [];
    for (const a of [-1, 0, 1]) for (const b of [-1, 1]) {
      const lx = (a * (h.w - 0.4)) / 2, lz = (b * (h.d - 0.4)) / 2, [x, z] = W(lx, lz);
      cols.push({ lx, lz, g: groundAt(x, z) });
    }
    return { floor, cols, minG: Math.min(...gs) };
  }, [h]);
  const H = 2.7 * h.floors, pitch = 0.42, over = 0.45;
  const slope = (h.d / 2 + over) / Math.cos(pitch);
  const roof = useMemo(() => roofGeo(h.w + over * 2, slope, pitch), [h.w, slope]);
  const rise = (h.d / 2) * Math.tan(pitch);
  const gable = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-h.d / 2, 0); sh.lineTo(h.d / 2, 0); sh.lineTo(0, rise); sh.closePath(); return new THREE.ShapeGeometry(sh); }, [h.d, rise]);
  const stilts = d.floor - d.minG > 1.0;
  return (
    <group position={[h.x, d.floor, h.z]} rotation-y={h.yaw}>
      {stilts ? (
        <>
          {d.cols.map((cl, i) => { const len = d.floor - cl.g + 0.4; return <BB key={i} a={[0.3, len, 0.3]} position={[cl.lx, -len / 2, cl.lz]} material={M.concrete()} />; })}
          {[-1, 1].map((b) => <BB key={b} a={[h.w - 0.2, 0.25, 0.25]} position={[0, -Math.min(1.6, (d.floor - d.minG) * 0.5), (b * (h.d - 0.4)) / 2]} material={M.concrete()} />)}
        </>
      ) : (
        <BB a={[h.w + 0.1, d.floor - d.minG + 0.6, h.d + 0.1]} position={[0, -(d.floor - d.minG + 0.6) / 2, 0]} material={M.stoneBox()} />
      )}
      <BB a={[h.w + 0.3, 0.22, h.d + 0.3]} position={[0, -0.05, 0]} material={M.concrete()} />
      <BB a={[h.w, H, h.d]} position={[0, H / 2, 0]} material={M.plaster(h.wall)} radius={0.04} />
      {h.floors > 1 && <BB a={[h.w + 0.08, 0.16, h.d + 0.08]} position={[0, 2.7, 0]} material={M.concrete()} />}
      {[0, 1].map((k) => (
        <mesh key={k} geometry={gable} position={[k ? -h.w / 2 : h.w / 2, H, 0]} rotation-y={k ? -Math.PI / 2 : Math.PI / 2} material={M.plaster(h.wall)} castShadow>{null}</mesh>
      ))}
      {/* the roof: two corrugated sheets, a ridge cap, barge boards */}
      {[1, -1].map((k) => <mesh key={k} geometry={roof} position={[0, H + rise + 0.04, 0]} rotation-y={k > 0 ? 0 : Math.PI} material={M.tin(h.roof)} castShadow receiveShadow>{null}</mesh>)}
      <mesh position={[0, H + rise + 0.05, 0]} rotation-z={Math.PI / 2} material={M.tin(h.roof)} castShadow><cylinderGeometry args={[0.07, 0.07, h.w + over * 2 + 0.02, 10]} /></mesh>
      {[1, -1].map((k) => [1, -1].map((j) => (
        <BB key={`${k}${j}`} a={[0.04, 0.16, slope]} position={[(k * (h.w + over * 2)) / 2, H + rise - (slope * Math.sin(pitch)) / 2 + 0.02, (j * slope * Math.cos(pitch)) / 2]} rotation-x={j * pitch} material={M.white()} />
      )))}
      {/* stove pipe */}
      <mesh position={[h.w * 0.28, H + rise + 0.4, -h.d * 0.18]} material={M.steelGrey()} castShadow><cylinderGeometry args={[0.07, 0.07, 1.2, 10]} /></mesh>
      <mesh position={[h.w * 0.28, H + rise + 1.05, -h.d * 0.18]} material={M.steelGrey()} castShadow><coneGeometry args={[0.16, 0.14, 10]} /></mesh>
      {/* door with a step, on the front (+z local) */}
      <BB a={[0.95, 2.05, 0.08]} position={[h.w * 0.22, 1.02, h.d / 2 + 0.02]} material={M.door()} />
      <BB a={[1.15, 0.1, 0.1]} position={[h.w * 0.22, 2.1, h.d / 2 + 0.04]} material={M.white()} />
      <BB a={[1.4, 0.15, 0.7]} position={[h.w * 0.22, -0.06, h.d / 2 + 0.35]} material={M.concrete()} />
      {Array.from({ length: h.floors }, (_, f) => (
        <group key={f}>
          <Window at={[-h.w * 0.22, 1.45 + f * 2.7, h.d / 2 + 0.005]} ry={0} />
          {f > 0 && <Window at={[h.w * 0.22, 1.45 + f * 2.7, h.d / 2 + 0.005]} ry={0} />}
          <Window at={[-h.w * 0.25, 1.45 + f * 2.7, -h.d / 2 - 0.005]} ry={Math.PI} />
          <Window at={[h.w * 0.25, 1.45 + f * 2.7, -h.d / 2 - 0.005]} ry={Math.PI} />
          <Window at={[h.w / 2 + 0.005, 1.45 + f * 2.7, 0]} ry={Math.PI / 2} w={0.8} />
          <Window at={[-h.w / 2 - 0.005, 1.45 + f * 2.7, 0]} ry={-Math.PI / 2} w={0.8} />
        </group>
      ))}
      {h.tank && (
        <group position={[-h.w / 2 - 0.9, 0, -h.d * 0.15]}>
          {[-1, 1].map((a) => [-1, 1].map((b) => <mesh key={`${a}${b}`} position={[a * 0.45, H * 0.45, b * 0.45]} material={M.steelGrey()}><boxGeometry args={[0.06, H * 0.9, 0.06]} /></mesh>))}
          <BB a={[1.1, 0.08, 1.1]} position={[0, H * 0.9, 0]} material={M.steelGrey()} />
          <mesh position={[0, H * 0.9 + 0.55, 0]} material={M.tank()} castShadow>
            <latheGeometry args={[[[0, 0], [0.5, 0], [0.52, 0.08], [0.52, 0.9], [0.42, 1.02], [0.16, 1.06], [0.16, 1.12], [0, 1.12]].map(([x, y]) => new THREE.Vector2(x!, y! - 0.55)), 20]} />
          </mesh>
          {[0.15, 0.45, 0.75].map((y) => <mesh key={y} position={[0, H * 0.9 + y, 0]} material={M.tank()}><torusGeometry args={[0.525, 0.012, 6, 28]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

// ---- planting -----------------------------------------------------------------------------------------------------

const houseNear = (x: number, z: number, m: number) => HOUSES.some((h) => Math.abs(x - h.x) < h.w / 2 + m + 1.2 && Math.abs(z - h.z) < h.d / 2 + m + 1.2);

/** tea bushes clipped into rows along the slope, and Japanese cedars, instanced */
const Planting: React.FC = () => {
  const d = useMemo(() => {
    const tea: Mat4[] = [], teaC: THREE.Color[] = [], trunks: Mat4[] = [], crowns: Mat4[] = [], crownC: THREE.Color[] = [];
    const tc = new THREE.Color("#7aa43e"), cc = new THREE.Color("#33502c");
    let row = 0;
    for (let z = ZZ_BOUNDS.z0 + 1; z < ZZ_BOUNDS.z1 - 0.8; z += 1.55, row++) {
      for (let x = ZZ_BOUNDS.x0 + 0.8; x < ZZ_BOUNDS.x1 - 0.8; x += 1.05) {
        const key = `${row}:${Math.round(x * 10)}`;
        const jx = x + (random(`zztx${key}`) - 0.5) * 0.3, jz = z + Math.sin(x * 0.09 + row) * 0.35 + (random(`zztz${key}`) - 0.5) * 0.2;
        if (edgeAt(jx, jz) < 1.6 || slopeAt(jx, jz) > 1.05 || houseNear(jx, jz, 0.5)) continue;
        if (Math.hypot(jx - LOOP.cx, jz - LOOP.cz) < LOOP.R - 2.5) continue; // the knoll is a garden of cedars
        if (random(`zztg${row}:${Math.floor(x / 7)}`) < 0.06 || random(`zztm${key}`) < 0.04) continue;
        const sc = 0.55 + random(`zzts${key}`) * 0.18;
        tea.push(m4([jx, surfaceAt(jx, jz) + 0.12, jz], [0, random(`zztr${key}`) * 3, 0], [sc * 1.05, sc * 1.0, sc * 0.9]));
        teaC.push(tc.clone().offsetHSL((random(`zzth${key}`) - 0.5) * 0.04, (random(`zztS${key}`) - 0.5) * 0.15, (random(`zztl${key}`) - 0.5) * 0.12));
      }
    }
    const tree = (x: number, z: number, k: string) => {
      const hgt = 9 + random(`zzph${k}`) * 8, y = surfaceAt(x, z) - 0.2;
      trunks.push(m4([x, y + hgt * 0.35, z], [0, 0, (random(`zzpl${k}`) - 0.5) * 0.04], [0.17 + hgt * 0.008, hgt * 0.7, 0.17 + hgt * 0.008]));
      crowns.push(m4([x, y, z], [0, random(`zzpr${k}`) * 6, 0], [hgt * (0.85 + random(`zzpw${k}`) * 0.3), hgt, hgt * (0.85 + random(`zzpd${k}`) * 0.3)]));
      crownC.push(cc.clone().offsetHSL((random(`zzpH${k}`) - 0.5) * 0.04, 0, (random(`zzpL${k}`) - 0.5) * 0.08));
    };
    let placed = 0;
    for (let i = 0; i < 900 && placed < 70; i++) {
      const x = lerp(ZZ_BOUNDS.x0 + 2, ZZ_BOUNDS.x1 - 2, random(`zzpx${i}`)), z = lerp(ZZ_BOUNDS.z0 + 2, ZZ_BOUNDS.z1 - 2, random(`zzpz${i}`));
      // cedars stand in belts above the line and on the ridge; few in the open tea
      const belt = z < -18 || random(`zzpb${i}`) < 0.25;
      if (!belt || edgeAt(x, z) < 3.2 || slopeAt(x, z) > 1.3 || houseNear(x, z, 2)) continue;
      if (Math.hypot(x - LOOP.cx, z - LOOP.cz) < LOOP.R + 3.5) continue;
      tree(x, z, `${i}`);
      placed++;
    }
    // the knoll inside the loop: a ring of cedars round its top
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, r = 3 + random(`zzkr${i}`) * 4.5;
      tree(LOOP.cx + Math.cos(a) * r, LOOP.cz + Math.sin(a) * r, `k${i}`);
    }
    return { tea, teaC, trunks, crowns, crownC };
  }, []);
  return (
    <group>
      <Inst geometry={G.bush()} material={M.tea()} mats={d.tea} colors={d.teaC} />
      <Inst geometry={G.cyl()} material={M.bark()} mats={d.trunks} />
      <Inst geometry={G.cedar()} material={M.cedar()} mats={d.crowns} colors={d.crownC} />
    </group>
  );
};

// ---- the set ------------------------------------------------------------------------------------------------------

/** the whole hillside: terrain, walls, road, houses, planting, the Z with its points and buffer stop, and the loop.
 * `throw` 0..1 sets the points (0: lower leg <-> headshunt; 1: headshunt <-> upper leg). `loop` false leaves the loop's
 * track and bridge out (the ground stays cut for it). */
export const Zigzag: React.FC<{ throw?: number; loop?: boolean; houses?: boolean; trees?: boolean }> = ({ throw: t = 0, loop = true, houses = true, trees = true }) => (
  <group>
    <Terrain />
    <Walls />
    <Road />
    <TrackZ throw={clamp01(t)} />
    {loop && <TrackLoop />}
    {houses && HOUSES.map((h, i) => <House key={i} {...h} seed={i} />)}
    {trees && <Planting />}
  </group>
);

/** the points' toe (rail top, plan), the frog, and the ground lever: close-up targets */
export const ZZ_POINTS = { toe: [ZZ.toeX, Y_LEVEL, 0] as V3, frog: [FROG.x, Y_LEVEL, FROG.z] as V3, lever: [ZZ.toeX - 0.3, Y_LEVEL + 0.4, 1.5] as V3 };
