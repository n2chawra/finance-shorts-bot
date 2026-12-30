// Zojila cut open (first made for v-20261230-71): a block of the Zoji La mountain between Sonamarg and Drass seen as a
// museum diorama, in metres, compressed (not to scale) but with the tunnel kept tiny under the mountain. On top: the old
// pass road climbing the left flank in six hairpins and running over the saddle between snow walls taller than a truck,
// under the steep back slopes; an avalanche chute down those slopes onto the road, with a snow slab in its release zone
// that slides down on `slide` (crown scar, tumbling snow chunks and rocks, a powder cloud, a deposit that buries the road);
// cornices along the high crest; a snowfield with rock breaking through on the steep parts. Cut faces (front z = 0 and
// right x = X) show the folded, dipping beds of rock and the snow layer on top. Far below, inside the rock: the main road
// tunnel (horseshoe, concrete lining in cast segments with soot near the crown and a painted dado, a two-lane road with
// edge lines and a dashed centre line, a raised walkway, drain, cable tray, lamps, pairs of jet fans hung in the crown,
// SOS cabinets, cross-passage doors with lit exit signs), cut lengthwise by the front face; beside it, smaller, the escape
// tunnel; a cross passage with a steel door joining them, cut open at the right face; at the left end the portal (concrete
// headwall, wing walls, an arched canopy with ribs) and the approach road in its cleared trench; small trucks for scale.
//
// Units: metres inside <ZojilaScale> (one stage unit = 1 / ZJ.S m; the block's base sits on stage y = 0). Tunnels run along
// x (portal at x = PX, out through the right face); road level in the tunnel is y = 0; the front cut is the plane z = 0
// and cut pieces keep z <= 0. `cut` 0 is the whole mountain (a front slab z 0..F is in place), 1 cut open. Pure functions
// of their props; seeded noise only; no figure is drawn as text.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "./stage";
import { rockMaterial, Debris } from "./nature";
import { concreteMap, galvanised } from "./materials";
import { bevelBoxGeometry } from "../Bevel";
import { glass, paintedMetal, rubber, steel } from "../materials";

const TAU = Math.PI * 2;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const R = (k: string) => random(`zj:${k}`);

// ---- the numbers (metres) -------------------------------------------------------------------------------------------

const S = 0.06;
const X = 280; // half length of the block (x)
const D = 220; // the block runs back from z = 0 to z = -D
const F = 40; // the uncut slab in front of the cut (seen while cut < 1)
const B = -30; // the block's base
const PX = -215; // the main tunnel's portal (headwall face)
const CAN = 24; // the canopy's length out from the portal
const AX = -2.5; // main tunnel axis z (the cut passes 2.5 m in front of it)
const EXZ = -22; // escape tunnel axis z
const EX0 = -200; // where the escape tunnel starts (its own portal is off the block)
const CP = X - 4.5; // the cut-open cross passage runs between CP and X
const DOORS = [-140, -10, 120]; // the other cross passages (doors on the main tunnel's far wall)
const FANS = [-170, -60, 50, 160]; // pairs of jet fans
const SHAFTS = [-115, 5, 105]; // vertical ventilation shafts up to the surface
const SHAFT_R = 4;
const shaftHalf = Math.sqrt(SHAFT_R ** 2 - AX ** 2); // half width of a shaft where the front cut slices it
const MAIN = { hw: 5, yc: 3, out: 5.55, floor: -0.8 };
const ESC = { hw: 2.75, yc: 2, out: 3.15 };
const ROAD_W = 3.75; // half width of the two-lane road in the tunnel
const PASS_W = 3.5; // half width of the pass road
const TOP = 415; // the highest summit (measured on the field)
/** the tunnels are drawn K times their size (not to scale) so they read under the mountain: everything in the tunnel
 * system is built in inner metres (AX, MAIN, ESC, TX, TPX...) inside <group scale={K}>; world = K * inner */
const K = 2.5;
const TX = X / K, TPX = PX / K, TCP = TX - 4.5, TEX0 = EX0 / K;
const TDOORS = DOORS.map((x) => x / K), TFANS = FANS.map((x) => x / K), TSHAFTS = SHAFTS.map((x) => x / K);
const AXW = AX * K; // the main axis in world metres
const shaftHalfW = shaftHalf * K;

/** metres to stage units (the block's base on y = 0) */
export const zj = (p: V3): V3 => [p[0] * S, (p[1] - B) * S, p[2] * S];
export const ZojilaScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={S} position={[0, -B * S, 0]}>{children}</group>;

export const ZJ = {
  /** stage units per metre */
  S,
  /** metres: block half length, depth, front slab, base, portal x, tunnel axes */
  X, D, F, base: B, PX, AX: AX * K, EXZ: EXZ * K, CP: TCP * K,
  /** the tunnels' drawing scale (not to scale) */
  K,
  /** stage units: the cut-open block and its middle on the ground */
  size: [2 * X * S, (TOP - B) * S, D * S] as V3,
  centre: [0, 0, (-D / 2) * S] as V3,
  /** stage points: the main tunnel's axis at road+4 m, from the portal to the right face */
  axisFrom: zj([PX, 4 * K, AX * K]), axisTo: zj([X, 4 * K, AX * K]),
  /** the escape tunnel at the right face, the cut cross passage, the canopy mouth, a jet fan pair, a door */
  escape: zj([X, 2.5 * K, EXZ * K]), passage: zj([X - 3, 1.5 * K, ((AX + EXZ) / 2) * K]), portal: zj([PX - CAN * K, 4 * K, AX * K]),
  fan: zj([FANS[2]!, 6.6 * K, AX * K]), door: zj([DOORS[2]!, 1.2 * K, (AX - MAIN.hw) * K]),
};

// ---- noise ----------------------------------------------------------------------------------------------------------

function hsh(i: number, j: number, s: number) { const h = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); }
function vn(x: number, z: number, s = 0) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hsh(i, j, s), b = hsh(i + 1, j, s), c = hsh(i, j + 1, s), d = hsh(i + 1, j + 1, s);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
function fbm(x: number, z: number, o = 5, s = 0) { let a = 0.5, f = 1, t = 0, n = 0; for (let k = 0; k < o; k++) { t += a * vn(x * f, z * f, s + k * 13); n += a; a *= 0.5; f *= 2.03; } return t / n; }
function ridged(x: number, z: number, o = 4, s = 0) { let a = 0.5, f = 1, t = 0, n = 0; for (let k = 0; k < o; k++) { const v = 1 - Math.abs(2 * vn(x * f, z * f, s + k * 7) - 1); t += a * v * v; n += a; a *= 0.5; f *= 2.1; } return t / n; }

// ---- the mountain ---------------------------------------------------------------------------------------------------

/** the avalanche chute's centre line on the back slope */
export const chuteX = (z: number) => 74 + 9 * Math.sin((z + 60) * 0.035);
const PEAKS: [number, number, number, number][] = [[-150, -180, 45, 40], [10, -170, 70, 45], [150, -184, 55, 38], [248, -168, 42, 34]];
/** the mountain before the road and the portal trench are cut into it */
function hBase(x: number, z: number): number {
  const fl = sm(-262, -50, x);
  const y = -0.4 + 178 * fl + 7 * Math.sin(x * 0.017 + 0.4) * fl;
  const along = 0.35 + 0.65 * sm(-300, -80, x);
  const crest = 160 * Math.exp(-(((z + 165) / 62) ** 2)) * along * (0.84 + 0.12 * Math.sin(x * 0.013 + 0.5) + 0.08 * Math.sin(x * 0.031 + 2));
  let pk = 0;
  for (const [px, pz, ph, pr] of PEAKS) pk += ph * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (pr * pr));
  const front = -55 * sm(-44, 0, z) * fl;   // the front shoulder falls away below the saddle, so the pass road shows from the front
  const rough = 0.06 + 0.94 * fl;
  const back = sm(-80, -150, z);
  const n = (fbm(x / 70, z / 70, 5, 1) - 0.5) * 24 * rough + (ridged(x / 30, z / 46, 4, 2) - 0.45) * 22 * rough * back;
  const cw = sm(-205, -175, z) * (1 - sm(-74, -62, z));
  const ch = -12 * Math.exp(-(((x - chuteX(z)) / 20) ** 2)) * cw;
  return y + crest + pk * along + front + n + ch;
}

// ---- the pass road --------------------------------------------------------------------------------------------------

type Road = { x: Float32Array; z: Float32Array; y: Float32Array; tx: Float32Array; tz: Float32Array; s: Float32Array; n: number; hairEnd: number };
let _road: Road | null = null;
function road(): Road {
  if (_road) return _road;
  const way: [number, number][] = [[-284, -24], [-266, -25]];
  const zA = -30, zB = -104;
  for (let i = 0; i < 6; i++) {
    const x0 = -252 + 32 * i, x1 = x0 + 14;
    const [za, zb] = i % 2 === 0 ? [zA, zB] : [zB, zA];
    way.push([x0, za], [x0 + 7, (za + zb) / 2], [x1, zb]);
    if (i < 5) way.push([x1 + 9, zb + (i % 2 === 0 ? -11 : 11)]);
  }
  way.push([-60, -42], [-30, -55], [20, -58], [80, -54], [140, -57], [200, -54], [292, -55]);
  const curve = new THREE.CatmullRomCurve3(way.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const n = Math.round(curve.getLength() / 1.5);
  const pts = curve.getSpacedPoints(n);
  const N = pts.length;
  const r: Road = { x: new Float32Array(N), z: new Float32Array(N), y: new Float32Array(N), tx: new Float32Array(N), tz: new Float32Array(N), s: new Float32Array(N), n: N, hairEnd: 0 };
  const raw: number[] = [];
  pts.forEach((p, i) => { r.x[i] = p.x; r.z[i] = p.z; raw.push(hBase(p.x, p.z)); if (i > 0) r.s[i] = r.s[i - 1]! + p.distanceTo(pts[i - 1]!); });
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(N - 1, i + 1)]!;
    const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    r.tx[i] = (b.x - a.x) / l; r.tz[i] = (b.z - a.z) / l;
  }
  const avg = (v: number[], w: number) => v.map((_, i) => { let t = 0, c = 0; for (let k = Math.max(0, i - w); k <= Math.min(v.length - 1, i + w); k++) { t += v[k]!; c++; } return t / c; });
  let hair = N - 1;
  for (let i = 0; i < N; i++) if (r.x[i]! > -40 && r.z[i]! < -46) { hair = i; break; }
  r.hairEnd = hair;
  let y = avg(raw, 12);
  // the hairpins climb steadily: never down
  let m = Math.max(0, y[0]!);
  y = y.map((v, i) => (i <= hair ? (m = Math.max(m, v)) : v));
  const sad = avg(y, 28);
  y = y.map((v, i) => lerp(v, sad[i]!, sm(hair - 20, hair + 20, i)));
  y = avg(y, 6);
  y.forEach((v, i) => { r.y[i] = Math.max(0.2, v); });
  _road = r;
  return r;
}
/** the nearest point of the pass road: distance, its height, its index */
function roadNear(x: number, z: number): { d: number; y: number; i: number } {
  const r = road();
  let best = 1e9, bi = 0;
  for (let i = 0; i < r.n; i += 2) { const dx = r.x[i]! - x, dz = r.z[i]! - z; const d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
  for (let i = Math.max(0, bi - 2); i <= Math.min(r.n - 1, bi + 2); i++) { const dx = r.x[i]! - x, dz = r.z[i]! - z; const d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
  return { d: Math.sqrt(best), y: r.y[bi]!, i: bi };
}

// ---- the field: heights and snow on a 2 m grid ----------------------------------------------------------------------

const GS = 2, NX = (2 * X) / GS + 1, NZ = (D + F) / GS + 1;
const RELEASE = { z0: -162, z1: -130, hw: 24 };
const SLAB_T = 5; // the slab's thickness, metres
const inSlab = (x: number, z: number) => z >= RELEASE.z0 && z <= RELEASE.z1 && Math.abs(x - chuteX(z)) <= RELEASE.hw;
type Field = { h: Float32Array; s: Float32Array; s0: Float32Array; rd: Float32Array };
let _field: Field | null = null;
function field(): Field {
  if (_field) return _field;
  const h = new Float32Array(NX * NZ), s = new Float32Array(NX * NZ), s0 = new Float32Array(NX * NZ), rd = new Float32Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = -X + i * GS, z = -D + j * GS;
    let y = hBase(x, z);
    // the portal: a cleared trench for the approach, and solid rock over the headwall
    const tw = Math.abs(z - AXW);
    if (x < PX + 1) y = lerp(-0.3, y, sm(8.5 * K, 20 * K, tw));
    else if (x < PX + 50 && tw < 22 * K) y = Math.max(y, 22 * K + (x - PX) * 0.5);
    const rn = roadNear(x, z);
    if (rn.d < 15) y = lerp(rn.y - 0.15, y, sm(5, 15, rn.d));
    h[j * NX + i] = y; rd[j * NX + i] = rn.d;
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = -X + i * GS, z = -D + j * GS, k = j * NX + i;
    const gx = (h[j * NX + Math.min(NX - 1, i + 1)]! - h[j * NX + Math.max(0, i - 1)]!) / (2 * GS);
    const gz = (h[Math.min(NZ - 1, j + 1) * NX + i]! - h[Math.max(0, j - 1) * NX + i]!) / (2 * GS);
    const slope = Math.hypot(gx, gz);
    let d = 1.9 - 2.8 * sm(1.2, 2.0, slope) + (fbm(x / 22, z / 22, 3, 5) - 0.5) * 1.8;
    d = lerp(-1.2, d, sm(9.5, 12, rd[k]!));                        // cleared road, its walls are their own mesh
    if (x < PX + 1) d = lerp(-1.2, d, sm(9 * K, 14 * K, Math.abs(z - AXW)));  // the approach trench is ploughed
    const cw = sm(-205, -175, z) * (1 - sm(-74, -62, z));
    d -= 3 * cw * Math.exp(-(((Math.abs(x - chuteX(z)) - 25) / 4) ** 2));
    if (!inSlab(x, z)) d -= 2.4 * cw * Math.exp(-(((x - chuteX(z)) / 7) ** 2)) * sm(0.3, 0.7, fbm(x / 9, z / 9, 2, 17) + 0.25);   // dark rock ribs either side of the gully
    s0[k] = d;
    // the release zone: a thick wind slab all round, the slab itself is its own mesh
    const rz = sm(RELEASE.z0 - 14, RELEASE.z0 - 2, z) * (1 - sm(RELEASE.z1 + 2, RELEASE.z1 + 14, z)) * (1 - sm(RELEASE.hw + 4, RELEASE.hw + 20, Math.abs(x - chuteX(z))));
    s[k] = inSlab(x, z) ? Math.max(d, 0.25) : d + SLAB_T * rz;
  }
  _field = { h, s, s0, rd };
  return _field;
}
function bil(a: Float32Array, x: number, z: number) {
  const fx = cl((x + X) / GS / (NX - 1)) * (NX - 1), fz = cl((z + D) / GS / (NZ - 1)) * (NZ - 1);
  const i = Math.min(NX - 2, Math.floor(fx)), j = Math.min(NZ - 2, Math.floor(fz)), u = fx - i, v = fz - j;
  const k = j * NX + i;
  return lerp(lerp(a[k]!, a[k + 1]!, u), lerp(a[k + NX]!, a[k + NX + 1]!, u), v);
}
export const groundAt = (x: number, z: number) => bil(field().h, x, z);
const snowAt = (x: number, z: number) => bil(field().s, x, z);
/** the top of the snow (or rock where there is none) */
export const surfaceAt = (x: number, z: number) => groundAt(x, z) + Math.max(0, snowAt(x, z));
/** a point on the pass road (metres): 0 = its foot in the valley, 1 = where it leaves the block */
export function passPoint(k: number): V3 {
  const r = road();
  let i = Math.round(cl(k) * (r.n - 1));
  while (i > 0 && r.x[i]! > X) i--;
  return [r.x[i]!, r.y[i]!, r.z[i]!];
}

// ---- textures -------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache.set(key, t);
  return t;
}
function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, alpha: number) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + 0.6 * R(`${seed}a${i}`));
    g.fillStyle = cols[Math.floor(R(`${seed}c${i}`) * cols.length)]!;
    const r = r0 + R(`${seed}r${i}`) * (r1 - r0);
    g.beginPath(); g.ellipse(R(`${seed}x${i}`) * w, R(`${seed}y${i}`) * h, r, r * (0.5 + 0.5 * R(`${seed}f${i}`)), R(`${seed}o${i}`) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
/** one 12 m cast segment of the lining, unrolled: v 0 and 1 are the two floors, 0.5 the crown */
const liningTex = () => canvasTex("zj-lining", 512, 1024, (g) => {
  g.fillStyle = "#bdb9b0"; g.fillRect(0, 0, 512, 1024);
  speckle(g, "ln1", 512, 1024, 140, ["#a9a59c", "#cbc7be", "#9f9b92"], 20, 90, 0.25);
  speckle(g, "ln2", 512, 1024, 5000, ["#8f8b83", "#d4d0c7"], 0.6, 2, 0.45);
  // soot from exhausts, heaviest in the crown
  const grd = g.createLinearGradient(0, 0, 0, 1024);
  grd.addColorStop(0.15, "rgba(40,36,32,0)"); grd.addColorStop(0.5, "rgba(40,36,32,0.42)"); grd.addColorStop(0.85, "rgba(40,36,32,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 512, 1024);
  // seepage streaks running down from the segment joint
  for (let i = 0; i < 9; i++) {
    const x = 6 + R(`st${i}`) * 60, y = 260 + R(`sy${i}`) * 300;
    const gr = g.createLinearGradient(0, y, 0, y + 260);
    gr.addColorStop(0, "rgba(70,64,54,0.35)"); gr.addColorStop(1, "rgba(70,64,54,0)");
    g.fillStyle = gr; g.fillRect(x, y, 3 + R(`sw${i}`) * 5, 260);
  }
  // the painted dado on both walls with a reflective strip
  for (const [y0, y1] of [[0, 92], [932, 1024]] as [number, number][]) { g.fillStyle = "#e9e6dd"; g.fillRect(0, y0, 512, y1 - y0); }
  g.fillStyle = "#d8a92c"; g.fillRect(0, 88, 512, 8); g.fillRect(0, 928, 512, 8);
  speckle(g, "ln3", 512, 1024, 600, ["#8a857c"], 0.5, 1.6, 0.4);
  // the joint between segments, and the shutter's faint horizontal lines
  g.fillStyle = "#4a4640"; g.fillRect(0, 0, 4, 1024);
  g.globalAlpha = 0.12; g.fillStyle = "#57534c";
  for (let y = 150; y < 900; y += 75) g.fillRect(0, y, 512, 2);
  g.globalAlpha = 1;
});
const asphaltTex = () => canvasTex("zj-asphalt", 512, 512, (g) => {
  g.fillStyle = "#47484a"; g.fillRect(0, 0, 512, 512);
  speckle(g, "as1", 512, 512, 9000, ["#2f3032", "#5f6062", "#3a3b3d"], 0.5, 1.6, 0.6);
  speckle(g, "as2", 512, 512, 50, ["#3a3b3c", "#525355"], 30, 90, 0.2);
  // darker wheel paths of the two lanes
  g.globalAlpha = 0.25; g.fillStyle = "#26272a";
  for (const y of [60, 170, 330, 440]) g.fillRect(0, y, 512, 34);
  g.globalAlpha = 1;
});
const snowTex = () => canvasTex("zj-snow", 512, 512, (g) => {
  g.fillStyle = "#f1f4f8"; g.fillRect(0, 0, 512, 512);
  speckle(g, "sn1", 512, 512, 500, ["#dfe6ef", "#ffffff", "#d3dce8"], 8, 46, 0.2);
  speckle(g, "sn2", 512, 512, 2500, ["#c9d3df", "#ffffff"], 0.5, 1.5, 0.3);
});
/** the face of a snow wall cut by the cutter: compacted layers, a dusty one from last season */
const wallTex = () => canvasTex("zj-wall", 256, 512, (g) => {
  g.fillStyle = "#b9c4d2"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 26; i++) {
    const y = i * 20 + R(`wl${i}`) * 8;
    g.globalAlpha = 0.18 + R(`wa${i}`) * 0.25;
    g.fillStyle = R(`wc${i}`) > 0.7 ? "#7d705e" : "#8193ab"; g.fillRect(0, y, 256, 2 + R(`wh${i}`) * 6);
  }
  g.globalAlpha = 0.3; g.fillStyle = "#cfd8e3";
  for (let x = 0; x < 256; x += 21) g.fillRect(x + R(`wx${x}`) * 6, 0, 4, 512);  // the cutter's drum marks
  g.globalAlpha = 1;
  g.fillStyle = "#f2f5f9"; g.fillRect(0, 0, 256, 250);   // the top and outer slope: clean snow (v above 0.5)
  speckle(g, "wl2", 256, 512, 900, ["#c2ccd8", "#ffffff"], 0.5, 1.6, 0.4);
});
/** a lit emergency-exit sign: a running figure through a door, an arrow (no words) */
const exitTex = () => canvasTex("zj-exit", 256, 128, (g) => {
  g.fillStyle = "#1f8f4a"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#f4fff6"; g.fillRect(150, 18, 60, 92); g.fillStyle = "#1f8f4a"; g.fillRect(158, 26, 44, 84);
  g.strokeStyle = "#f4fff6"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.arc(112, 30, 10, 0, TAU); g.fillStyle = "#f4fff6"; g.fill();
  g.beginPath(); g.moveTo(108, 45); g.lineTo(98, 78); g.lineTo(118, 96); g.moveTo(98, 78); g.lineTo(78, 104); g.moveTo(106, 52); g.lineTo(128, 64); g.moveTo(104, 52); g.lineTo(84, 60); g.stroke();
  g.beginPath(); g.moveTo(20, 64); g.lineTo(60, 64); g.moveTo(42, 46); g.lineTo(60, 64); g.lineTo(42, 82); g.stroke();
});
/** a soft round puff of powder snow */
const puffTex = () => canvasTex("zj-puff", 128, 128, (g) => {
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, "rgba(255,255,255,0.9)"); grd.addColorStop(0.5, "rgba(255,255,255,0.45)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
});
const stripeTex = () => canvasTex("zj-stripe", 32, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#1d1d1d" : "#e8b818"; g.fillRect(0, i * 16, 32, 16); }
});
const tarpTex = (col: string) => canvasTex(`zj-tarp${col}`, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  g.globalAlpha = 0.25; g.strokeStyle = "#000"; g.lineWidth = 3;
  for (let x = 20; x < 256; x += 48) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 10, 128, x, 256); g.stroke(); }
  g.globalAlpha = 1;
  speckle(g, `tp${col}`, 256, 256, 400, ["rgba(255,255,255,0.4)", "rgba(0,0,0,0.5)"], 1, 4, 0.2);
});

// ---- materials ------------------------------------------------------------------------------------------------------

const mc = new Map<string, THREE.Material>();
function cache<M extends THREE.Material>(k: string, make: () => M): M { let m = mc.get(k) as M | undefined; if (!m) { m = make(); mc.set(k, m); } return m; }
const std = (col: string, rough = 0.8, metal = 0) => cache(`std${col}${rough}${metal}`, () => new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }));
const glowM = (col: string, k: number) => { const q = Math.round(cl(k) * 10) / 10; return cache(`glow${col}${q}`, () => new THREE.MeshStandardMaterial({ color: "#2a2722", emissive: col, emissiveIntensity: 0.05 + 3 * q, roughness: 0.4 })); };
function useMats(lights: number) {
  const q = Math.round(cl(lights) * 10) / 10;
  return useMemo(() => ({
    rockTop: rockMaterial({ tint: "#ffffff", vertexColors: true, scale: 16, cracks: 0.55, dust: 0.3, seed: 4 }),
    rockFace: rockMaterial({ tint: "#ffffff", vertexColors: true, scale: 7, cracks: 0.75, dust: 0.04, seed: 7, side: THREE.DoubleSide }),
    snow: cache("snow", () => { const t = snowTex(); return new THREE.MeshStandardMaterial({ map: t, color: "#ffffff", vertexColors: true, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }); }),
    snowPlain: cache("snowPlain", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#ffffff", roughness: 0.82, metalness: 0 })),
    wall: cache("wall", () => new THREE.MeshStandardMaterial({ map: wallTex(), color: "#ffffff", roughness: 0.85, side: THREE.DoubleSide })),
    lining: cache(`lining${q}`, () => new THREE.MeshStandardMaterial({ map: liningTex(), color: "#ffffff", roughness: 0.9, side: THREE.DoubleSide, emissive: "#ffe2b0", emissiveMap: liningTex(), emissiveIntensity: 0.12 + 0.5 * q })),
    rim: cache(`rim${q}`, () => new THREE.MeshStandardMaterial({ color: "#e9e4d8", roughness: 0.7, emissive: "#ffe6b8", emissiveIntensity: 0.25 + 1.1 * q, side: THREE.DoubleSide })),
    concrete: cache("concrete", () => new THREE.MeshStandardMaterial({ map: concreteMap([0.08, 0.08], "#b4b0a7"), color: "#ffffff", roughness: 0.92, side: THREE.DoubleSide })),
    portal: cache("portal", () => new THREE.MeshStandardMaterial({ map: concreteMap([0.12, 0.12], "#ece8df"), color: "#ffffff", roughness: 0.8, emissive: "#5a544a", emissiveIntensity: 0.55 })),
    asphalt: cache(`asphalt${q}`, () => new THREE.MeshStandardMaterial({ map: asphaltTex(), color: "#f4efe8", roughness: 0.96, envMapIntensity: 0.4, emissive: "#ffe2b0", emissiveMap: asphaltTex(), emissiveIntensity: 0.03 + 0.12 * q })),
    paint: cache("paintline", () => new THREE.MeshStandardMaterial({ color: "#f2f0e8", roughness: 0.6 })),
    yellow: cache("yline", () => new THREE.MeshStandardMaterial({ color: "#e8b818", roughness: 0.6 })),
    galv: cache("galv", () => new THREE.MeshStandardMaterial({ map: galvanised(), color: "#ffffff", roughness: 0.45, metalness: 0.75 })),
    darkSteel: std("#2d2f33", 0.6, 0.6),
    lamp: glowM("#ffe7bd", q),
    exit: cache(`exit${q}`, () => new THREE.MeshStandardMaterial({ map: exitTex(), emissive: "#ffffff", emissiveMap: exitTex(), emissiveIntensity: 0.3 + 1.2 * q, roughness: 0.4 })),
    door: cache("door", () => new THREE.MeshStandardMaterial({ color: "#2f7a4e", roughness: 0.5, metalness: 0.4 })),
    sos: cache("sos", () => new THREE.MeshStandardMaterial({ color: "#e05a1c", roughness: 0.45, metalness: 0.3 })),
    stripe: cache("stripe", () => new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.6 })),
    grate: std("#3a3c3f", 0.7, 0.6),
  }), [q]);
}
type Mats = ReturnType<typeof useMats>;

// ---- geometry helpers -----------------------------------------------------------------------------------------------

const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
function mat4(p: V3, rot: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): THREE.Matrix4 {
  return new THREE.Matrix4().compose(v3(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])), v3(s));
}
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, mat: material, mats, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!mats.length) return null;
  return <instancedMesh key={mats.length} ref={ref} args={[geo, material, mats.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
function finishGeo(pos: number[], idx: number[], cols?: number[], uv?: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (cols) g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  if (uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a height field over a rectangle, wound to face up */
function heightGeo(x0: number, x1: number, z0: number, z1: number, h: (x: number, z: number) => number, col: (x: number, y: number, z: number) => THREE.Color, step = GS, uvScale = 18): THREE.BufferGeometry {
  const nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step));
  const pos: number[] = [], uv: number[] = [], cols: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz), y = h(x, z);
    pos.push(x, y, z); uv.push(x / uvScale, z / uvScale);
    const c = col(x, y, z); cols.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  return finishGeo(pos, idx, cols, uv);
}
/** a vertical face as strips over `us`, from bot(u) to top(u), minus an optional hole interval per u */
function faceGeo(us: number[], top: (u: number) => number, bot: (u: number) => number, hole: ((u: number) => [number, number] | null) | null,
  place: (u: number, y: number) => V3, col: (p: V3) => THREE.Color, dy = 2): THREE.BufferGeometry {
  const pos: number[] = [], cols: number[] = [], idx: number[] = [];
  const strip = (u0: number, a0: number, b0: number, u1: number, a1: number, b1: number) => {
    if (b0 - a0 < 1e-3 && b1 - a1 < 1e-3) return;
    const n = Math.max(1, Math.ceil(Math.max(b0 - a0, b1 - a1) / dy));
    const base = pos.length / 3;
    for (let k = 0; k <= n; k++) for (const [u, a, b] of [[u0, a0, b0], [u1, a1, b1]] as [number, number, number][]) {
      const p = place(u, a + ((b - a) * k) / n); pos.push(...p);
      const c = col(p); cols.push(c.r, c.g, c.b);
    }
    for (let k = 0; k < n; k++) { const a = base + 2 * k; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  };
  const clampY = (y: number, a: number, b: number) => Math.min(b, Math.max(a, y));
  for (let i = 0; i < us.length - 1; i++) {
    const u0 = us[i]!, u1 = us[i + 1]!;
    const t0 = top(u0), t1 = top(u1), b0 = Math.min(bot(u0), t0), b1 = Math.min(bot(u1), t1);
    const h = hole ? hole((u0 + u1) / 2) : null;
    if (!h) { strip(u0, b0, t0, u1, b1, t1); continue; }
    const h0 = hole!(u0) ?? h, h1 = hole!(u1) ?? h;
    strip(u0, b0, clampY(h0[0], b0, t0), u1, b1, clampY(h1[0], b1, t1));
    strip(u0, clampY(h0[1], b0, t0), t0, u1, clampY(h1[1], b1, t1), t1);
  }
  return finishGeo(pos, idx, cols);
}
const range = (a: number, b: number, step: number, extra: number[] = []) => {
  const out: number[] = [];
  for (let x = a; x < b; x += step) out.push(x);
  out.push(b, ...extra.filter((e) => e > a && e < b));
  return [...new Set(out.map((v) => Math.round(v * 1000) / 1000))].sort((p, q) => p - q);
};
/** a loft: one cross-section (lateral offset, height) per path point, given the point's frame */
function loftGeo(n: number, frame: (i: number) => { p: V3; side: [number, number] } | null, section: (i: number) => [number, number][], uvAt?: (i: number, k: number) => [number, number], col?: (i: number, k: number) => THREE.Color): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [], uv: number[] = [], cols: number[] = [];
  let prev = -1, m = 0;
  for (let i = 0; i < n; i++) {
    const f = frame(i);
    if (!f) { prev = -1; continue; }
    const sec = section(i);
    m = sec.length;
    const base = pos.length / 3;
    sec.forEach(([o, y], k) => {
      pos.push(f.p[0] + f.side[0] * o, f.p[1] + y, f.p[2] + f.side[1] * o);
      const t: [number, number] = uvAt ? uvAt(i, k) : [i * 0.1, k / (m - 1)]; uv.push(t[0], t[1]);
      if (col) { const c = col(i, k); cols.push(c.r, c.g, c.b); }
    });
    if (prev >= 0) for (let k = 0; k < m - 1; k++) { const a = prev + k, b = base + k; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    prev = base;
  }
  return finishGeo(pos, idx, col ? cols : undefined, uv);
}

// ---- rock colours ---------------------------------------------------------------------------------------------------

const GREY = new THREE.Color("#8f8a80");
const BEDS = ["#857e74", "#a3977f", "#635e58", "#b3ab9b", "#7a7f70", "#8e7b67", "#9b958a", "#6f6a62"].map((c) => new THREE.Color(c));
const bed = (k: number) => BEDS[Math.floor(hsh(k, 3, 9) * BEDS.length)]!;
/** folded beds dipping toward the valley, a few metres thick, as the cut shows them */
function strata(p: V3): THREE.Color {
  const [x, y, z] = p;
  const ph = y + 0.42 * x - 0.12 * z + 16 * Math.sin(x * 0.011 + 0.3) + 5 * Math.sin(x * 0.037 + y * 0.02);
  const b = ph / (6 + 3 * vn(ph / 40, 0, 2));
  const i = Math.floor(b), f = b - i;
  const c = bed(i).clone().lerp(bed(i + 1), sm(0.8, 1, f));
  c.multiplyScalar((1 - 0.16 * Math.exp(-(((f - 0.04) / 0.06) ** 2))) * (0.88 + 0.22 * vn((x + z) / 7, y / 7, 4)));
  return c.lerp(GREY, 0.22);
}
const topCol = (x: number, y: number, z: number) => strata([x, y, z]).lerp(GREY, 0.45).multiplyScalar(0.92 + 0.16 * vn(x / 11, z / 11, 6));
const SCAR = new THREE.Color("#9fb0c6");
const SNOW_W = new THREE.Color("#ffffff"), SNOW_B = new THREE.Color("#c7d4e6"), SNOW_D = new THREE.Color("#8f877b");
function snowCol(x: number, _y: number, z: number): THREE.Color {
  const c = SNOW_W.clone().lerp(SNOW_B, 0.35 * fbm(x / 30, z / 30, 3, 8));
  const inChute = Math.exp(-(((x - chuteX(z)) / 13) ** 2)) * sm(-200, -170, z) * (1 - sm(-70, -60, z));
  c.lerp(SNOW_D, 0.55 * inChute * fbm(x / 6, z / 6, 2, 3));               // old avalanche debris, dirty and lumpy
  if (inSlab(x, z)) c.lerp(SCAR, 0.8);                                     // the bed surface the slab slides off
  const rd = bil(field().rd, x, z);
  c.lerp(SNOW_D, 0.4 * (1 - sm(10, 16, rd)));                              // grit thrown up by the ploughs
  return c;
}

// ---- the mountain block ---------------------------------------------------------------------------------------------

/** the main tunnel's outer top at z (the hole the rock face leaves), and the escape tunnel's, and the passage */
const arcTop = (z: number, axis: number, r: number, yc: number) => (Math.abs(z - axis) <= r ? yc + Math.sqrt(r * r - (z - axis) ** 2) : -1e9);
const PASS_TOP = 3.5;
function notchTop(z: number, passage: boolean): number {
  let t = arcTop(z, AX, MAIN.out, MAIN.yc);
  if (passage) {
    t = Math.max(t, arcTop(z, EXZ, ESC.out, ESC.yc));
    if (z > EXZ + ESC.out - 0.4 && z < AX - MAIN.out + 0.05) t = Math.max(t, PASS_TOP);
  }
  return t;
}
const mainHole = (z: number): [number, number] | null => { const t = notchTop(z / K, false); return t > MAIN.floor ? [MAIN.floor * K, t * K] : null; };
const rightHole = (z: number): [number, number] | null => { const t = notchTop(z / K, true); return t > MAIN.floor ? [MAIN.floor * K, t * K] : null; };

const Block: React.FC<{ m: Mats }> = ({ m }) => {
  const geo = useMemo(() => {
    const f = field();
    const top = heightGeo(-X, X, -D, 0, groundAt, topCol);
    const snow = heightGeo(-X, X, -D, 0, (x, z) => groundAt(x, z) + bil(f.s, x, z), snowCol);
    const fx = [...new Set([...range(-X, X, 2, [PX, PX - 0.01]), ...SHAFTS.flatMap((c) => range(c - shaftHalfW - 0.6, c + shaftHalfW + 0.6, 0.3, [c - shaftHalfW, c + shaftHalfW]))])].sort((a, b) => a - b);
    const zNotch = [...range(-68, 0, 0.25), ...range(-D, -68, 2)];
    const sideZ = [...new Set(zNotch)].sort((a, b) => a - b);
    const front = faceGeo(fx, (x) => (x < PX ? Math.min(groundAt(x, 0), MAIN.floor * K) : groundAt(x, 0)), () => B, (x) => (SHAFTS.some((c) => Math.abs(x - c) <= shaftHalfW) ? [MAIN.floor * K, 1e4] : x >= PX ? [MAIN.floor * K, notchTop(0, false) * K] : null), (u, y) => [u, y, 0], strata);
    const right = faceGeo(sideZ, (z) => groundAt(X, z), () => B, rightHole, (u, y) => [X, y, u], strata);
    const left = faceGeo(range(-D, 0, 2), (z) => groundAt(-X, z), () => B, null, (u, y) => [-X, y, u], strata);
    const back = faceGeo(range(-X, X, 2), (x) => groundAt(x, -D), () => B, null, (u, y) => [u, y, -D], strata);
    // the snow lying on top, cut with the rock
    const skirt = (us: number[], at: (u: number) => [number, number]) =>
      faceGeo(us, (u) => { const [x, z] = at(u); return groundAt(x, z) + Math.max(0, snowAt(x, z)); }, (u) => { const [x, z] = at(u); return groundAt(x, z) - 0.05; }, null,
        (u, y) => { const [x, z] = at(u); return [x, y, z]; }, () => SNOW_B.clone().lerp(SNOW_W, 0.6), 0.6);
    const skirts = [skirt(fx, (u) => [u, 0]), skirt(range(-D, 0, 2), (u) => [X, u]), skirt(range(-D, 0, 2), (u) => [-X, u]), skirt(range(-X, X, 2), (u) => [u, -D])];
    return { top, snow, faces: [front, right, left, back], skirts };
  }, []);
  return (
    <group>
      <mesh geometry={geo.top} material={m.rockTop} castShadow receiveShadow />
      <mesh geometry={geo.snow} material={m.snow} castShadow receiveShadow />
      {geo.faces.map((g, i) => <mesh key={i} geometry={g} material={m.rockFace} receiveShadow castShadow />)}
      {geo.skirts.map((g, i) => <mesh key={`s${i}`} geometry={g} material={m.snow} receiveShadow />)}
    </group>
  );
};

/** the mountain still uncut in front of the section, from x = k to the right edge (the knife moves left to right) */
const Slab: React.FC<{ m: Mats; cut: number }> = ({ m, cut }) => {
  const k = Math.round((-X + 2 * X * sm(0, 1, cut)) / GS) * GS;
  const geo = useMemo(() => {
    if (k >= X) return null;
    const f = field();
    const top = heightGeo(k, X, 0, F, groundAt, topCol);
    const snow = heightGeo(k, X, 0, F, (x, z) => groundAt(x, z) + bil(f.s, x, z), snowCol);
    const zs = [...range(0, 10, 0.25), ...range(10, F, 2)];
    const tunnel = k >= PX;
    const faces = [
      faceGeo(range(k, X, 2), (x) => groundAt(x, F), () => B, null, (u, y) => [u, y, F], strata),
      faceGeo([...new Set(zs)].sort((a, b) => a - b), (z) => groundAt(k, z), () => B, tunnel ? mainHole : null, (u, y) => [k, y, u], strata),
      faceGeo([...new Set(zs)].sort((a, b) => a - b), (z) => groundAt(X, z), () => B, mainHole, (u, y) => [X, y, u], strata),
    ];
    return { top, snow, faces };
  }, [k]);
  if (!geo) return null;
  return (
    <group>
      <mesh geometry={geo.top} material={m.rockTop} castShadow receiveShadow />
      <mesh geometry={geo.snow} material={m.snow} castShadow receiveShadow />
      {geo.faces.map((g, i) => <mesh key={i} geometry={g} material={m.rockFace} receiveShadow castShadow />)}
    </group>
  );
};

// ---- cornices along the high crest ----------------------------------------------------------------------------------

const Cornices: React.FC<{ m: Mats }> = ({ m }) => {
  const geo = useMemo(() => {
    const pts: { x: number; z: number; y: number }[] = [];
    for (let x = -250; x <= 272; x += 3) {
      let bz = -200, by = -1e9;
      for (let z = -212; z <= -120; z += 2) { const y = surfaceAt(x, z); if (y > by) { by = y; bz = z; } }
      pts.push({ x, z: bz, y: by });
    }
    // smooth the crest line, keep only the high, snowy stretches
    const sz = pts.map((_, i) => { let t = 0, c = 0; for (let k = Math.max(0, i - 3); k <= Math.min(pts.length - 1, i + 3); k++) { t += pts[k]!.z; c++; } return t / c; });
    const sec: [number, number][] = [[-5, -2.6], [-3.4, 0.4], [-0.6, 1.5], [2.4, 1.3], [4.8, 0.3], [6.0, -1.0], [5.2, -2.2], [3.4, -1.6], [1.0, -3.2]];
    const gs: THREE.BufferGeometry[] = [];
    let run: number[] = [];
    const flush = () => {
      if (run.length > 8) {
        const ids = run;
        gs.push(loftGeo(ids.length, (j) => {
          const i = ids[j]!, p = pts[i]!, z = sz[i]!;
          return { p: [p.x, surfaceAt(p.x, z) - 0.3, z], side: [0, 1] };
        }, (j) => {
          const w = 0.2 + 0.8 * Math.sin((Math.PI * j) / (ids.length - 1)) ** 0.5;                // tapers at its ends
          const g = 0.75 + 0.5 * vn(ids[j]! * 0.21, 0, 11);
          return sec.map(([o, y]) => [o * (0.4 + 0.6 * w) * g, y * (0.3 + 0.7 * w) * g] as [number, number]);
        }, undefined, (_j, k) => (k >= 5 ? SNOW_B.clone().lerp(SNOW_W, 0.35) : SNOW_W.clone())));
      }
      run = [];
    };
    pts.forEach((p, i) => { if (p.y > 285 && vn(i * 0.13, 4, 12) > 0.3) run.push(i); else flush(); });
    flush();
    return gs;
  }, []);
  return <group>{geo.map((g, i) => <mesh key={i} geometry={g} material={m.snow} castShadow receiveShadow />)}</group>;
};

// ---- the pass road --------------------------------------------------------------------------------------------------

const PassRoad: React.FC<{ m: Mats }> = ({ m }) => {
  const geo = useMemo(() => {
    const r = road();
    let last = r.n - 1;
    while (last > 0 && r.x[last]! > X) last--;
    const n = last + 1;
    const frame = (i: number) => ({ p: [r.x[i]!, r.y[i]!, r.z[i]!] as V3, side: [-r.tz[i]!, r.tx[i]!] as [number, number] });
    const deck = loftGeo(n, frame, () => [[-PASS_W - 0.4, -0.3], [-PASS_W, 0.02], [PASS_W, 0.02], [PASS_W + 0.4, -0.3]], (i, k) => [r.s[i]! / 10, k / 3]);
    // the snow walls: a cutter-sliced face toward the road, a rounded top, an outer slope into the snowfield
    const wallH = (i: number, sd: number) => (7 + 4 * sm(r.hairEnd * 0.5, r.hairEnd + 40, i)) * (0.85 + 0.3 * vn(i * 0.05, sd, 13));
    const wall = (sd: number) => loftGeo(n, frame, (i) => {
      const H = wallH(i, sd), e = PASS_W + 0.3;
      const sec: [number, number][] = [[e, -0.4], [e + 0.05, H * 0.5], [e, H * 0.94], [e + 0.5, H], [e + 1.6, H * 0.94], [e + 3.8, H * 0.55], [e + 6.5, -0.6]];
      return sec.map(([o, y]) => [o * sd, y] as [number, number]);
    }, (i, k) => [r.s[i]! / 14, k < 3 ? (k / 2) * 0.5 : 0.5 + (k - 2) * 0.12]);
    // the markings: edge lines and a dashed centre line
    const line = (o: number, w: number, dash: number) => loftGeo(n, (i) => (dash > 0 && Math.floor(r.s[i]! / dash) % 2 === 1 ? null : frame(i)), () => [[o - w, 0.05], [o + w, 0.05]]);
    const poles: THREE.Matrix4[] = [];
    for (let i = 4; i < n; i += 10) {
      const sd = i % 20 < 10 ? 1 : -1;
      const H = wallH(i, sd);
      const p = frame(i);
      poles.push(mat4([p.p[0] + p.side[0] * sd * (PASS_W + 1.4), p.p[1] + H - 0.4, p.p[2] + p.side[1] * sd * (PASS_W + 1.4)], [0, 0, 0], [1, 2.4, 1]));
    }
    return { deck, walls: [wall(1), wall(-1)], lines: [line(0, 0.07, 3), line(PASS_W - 0.25, 0.08, 0), line(-PASS_W + 0.25, 0.08, 0)], poles };
  }, []);
  const poleGeo = useMemo(() => new THREE.CylinderGeometry(0.05, 0.05, 1, 6), []);
  return (
    <group>
      <mesh geometry={geo.deck} material={m.asphalt} receiveShadow />
      {geo.lines.map((g, i) => <mesh key={i} geometry={g} material={i === 0 ? m.yellow : m.paint} />)}
      {geo.walls.map((g, i) => <mesh key={`w${i}`} geometry={g} material={m.wall} castShadow receiveShadow />)}
      <Inst geo={poleGeo} mat={m.stripe} mats={geo.poles} />
    </group>
  );
};

// ---- tunnels: profiles and lining -----------------------------------------------------------------------------------

type PP = { z: number; y: number; v: number };
/** a horseshoe from the near floor up the near wall, over the crown, down to the far floor; v = arc length / perimeter */
function horseshoe(axis: number, hw: number, yc: number, floor: number, n = 36): PP[] {
  const pts: { z: number; y: number }[] = [{ z: axis + hw, y: floor }, { z: axis + hw, y: yc }];
  for (let i = 1; i < n; i++) { const a = (Math.PI * i) / n; pts.push({ z: axis + hw * Math.cos(a), y: yc + hw * Math.sin(a) }); }
  pts.push({ z: axis - hw, y: yc }, { z: axis - hw, y: floor });
  let L = 0;
  const ls = pts.map((p, i) => (i === 0 ? 0 : (L += Math.hypot(p.z - pts[i - 1]!.z, p.y - pts[i - 1]!.y))));
  return pts.map((p, i) => ({ ...p, v: ls[i]! / L }));
}
/** keep the part of a profile with z <= zMax (and, optionally, y >= yMin on the far side or near side) */
function clip(pts: PP[], keep: (p: PP) => boolean): PP[] {
  const out: PP[] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, q = pts[i + 1];
    if (keep(p)) out.push(p);
    if (q && keep(p) !== keep(q)) {
      // bisect the crossing
      let a = p, b = q;
      for (let k = 0; k < 24; k++) { const mid = { z: (a.z + b.z) / 2, y: (a.y + b.y) / 2, v: (a.v + b.v) / 2 }; if (keep(mid) === keep(a)) a = mid; else b = mid; }
      out.push(keep(a) ? a : b);
    }
  }
  return out;
}
/** a profile swept straight along x, textured one cast segment per 12 m */
function sweepGeo(prof: PP[], x0: number, x1: number, seg = 12): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const xs = range(x0, x1, seg);
  xs.forEach((x) => prof.forEach((p) => { pos.push(x, p.y, p.z); uv.push(x / seg, 1 - p.v); }));
  const m = prof.length;
  for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = a + m; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return finishGeo(pos, idx, undefined, uv);
}
/** a flat polygon in a plane x = const, given as (z, y) points; seen from +x */
function sectionGeo(pts: [number, number][], x: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
  const g = new THREE.ShapeGeometry(shape);
  g.rotateY(Math.PI / 2);
  g.translate(x, 0, 0);
  return g;
}
const arcPts = (axis: number, r: number, yc: number, a0: number, a1: number, n = 28): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [axis + r * Math.cos(a), yc + r * Math.sin(a)] as [number, number]; });

const Tunnels: React.FC<{ m: Mats; t: number; lights: number }> = ({ m, t, lights }) => {
  const geo = useMemo(() => {
    const main = clip(horseshoe(AX, MAIN.hw, MAIN.yc, 0), (p) => p.z <= 0);
    const mainOpen = main.filter((p) => !(p.z < AX - MAIN.hw + 0.01 && p.y < MAIN.yc - 0.01));    // the far wall opens for the cut passage
    const esc = horseshoe(EXZ, ESC.hw, ESC.yc, 0);
    const escOpen = clip(esc, (p) => !(p.z > EXZ && p.y < 3.0));
    const lining = [sweepGeo(main, TPX, TCP), sweepGeo(mainOpen, TCP, TX), sweepGeo(esc, TEX0, TCP), sweepGeo(escOpen, TCP, TX)];
    // the lining's cut edges in the front face: the crown and the road slab under it
    const yIn = arcTop(0, AX, MAIN.hw, MAIN.yc), yOut = arcTop(0, AX, MAIN.out, MAIN.yc);
    // the C-shaped section at the right face: main lining, the passage, the escape lining and the slab under them
    const aOut = Math.acos(cl((0 - AX) / MAIN.out)), aIn = Math.acos(cl((0 - AX) / MAIN.hw));
    const aMainFar = Math.PI - Math.asin((PASS_TOP - MAIN.yc) / MAIN.out);
    const aEscNear = Math.asin((PASS_TOP - ESC.yc) / ESC.out);
    const aEscIn = Math.asin((3.0 - ESC.yc) / ESC.hw);
    const band: [number, number][] = [
      ...arcPts(AX, MAIN.out, MAIN.yc, aOut, aMainFar),
      ...arcPts(EXZ, ESC.out, ESC.yc, aEscNear, Math.PI),
      [EXZ - ESC.out, MAIN.floor], [0, MAIN.floor], [0, 0], [EXZ - ESC.hw, 0], [EXZ - ESC.hw, ESC.yc],
      ...arcPts(EXZ, ESC.hw, ESC.yc, Math.PI, aEscIn),
      [AX - MAIN.hw, 3.0],
      ...arcPts(AX, MAIN.hw, MAIN.yc, Math.PI, aIn),
    ];
    const section = sectionGeo(band, TX + 0.03);
    return { lining, yIn, yOut, section };
  }, []);
  const L = TX - TPX;
  // lamps along the far wall, small ones in the escape crown
  const lampsMain = useMemo(() => range(TPX + 4, TX - 2, 8).map((x) => mat4([x, 5.6, AX - Math.sqrt(MAIN.hw ** 2 - (5.6 - MAIN.yc) ** 2) + 0.12], [0, 0, 0.55], [1, 1, 1])), []);
  const lampsEsc = useMemo(() => range(TEX0 + 6, TX - 1, 12).map((x) => mat4([x, ESC.yc + ESC.hw - 0.12, EXZ], [0, 0, 0], [0.8, 1, 0.5])), []);
  const lampGeo = useMemo(() => bevelBoxGeometry([1.3, 0.14, 0.32], 0.04), []);
  // walkway, kerb, drain, cable tray, SOS cabinets
  const sos = useMemo(() => range(TPX + 60, TX - 20, 150).map((x) => mat4([x, 1.3, AX - MAIN.hw + 0.22])), []);
  return (
    <group>
      {geo.lining.map((g, i) => <mesh key={i} geometry={g} material={m.lining} receiveShadow castShadow />)}
      {/* the cut edges */}
      <mesh position={[(TPX + TX) / 2, (geo.yIn + geo.yOut) / 2, 0.02]} material={m.rim}><planeGeometry args={[L, geo.yOut - geo.yIn]} /></mesh>
      <mesh position={[(TPX + TX) / 2, MAIN.floor / 2, 0.03]} material={m.rim}><planeGeometry args={[L, -MAIN.floor]} /></mesh>
      <mesh geometry={geo.section} material={m.rim} />
      {TSHAFTS.map((x) => <Shaft key={x} m={m} x={x} />)}
      {/* the road slab, the deck with its markings, the far walkway */}
      <mesh position={[0, MAIN.floor / 2 - 0.01, (AX - MAIN.hw) / 2]} material={m.concrete} receiveShadow><boxGeometry args={[2 * TX, -MAIN.floor - 0.02, MAIN.hw - AX]} /></mesh>
      <mesh position={[0, 0.01, (AX - ROAD_W) / 2]} rotation-x={-Math.PI / 2} material={m.asphalt} receiveShadow>
        <planeGeometry args={[2 * TX, -(AX - ROAD_W)]} />
      </mesh>
      <RoadLines m={m} x0={-TX} x1={TX} z={AX} />
      <mesh position={[(TPX + TX) / 2, 0.15, AX - MAIN.hw + (MAIN.hw - ROAD_W) / 2]} material={m.concrete} receiveShadow castShadow>
        <boxGeometry args={[TX - TPX, 0.3, MAIN.hw - ROAD_W]} />
      </mesh>
      <mesh position={[(TPX + TX) / 2, 0.31, AX - ROAD_W - 0.12]} material={m.paint} receiveShadow><boxGeometry args={[TX - TPX, 0.04, 0.24]} /></mesh>
      <mesh position={[(TPX + TX) / 2, 0.005, AX - ROAD_W + 0.25]} material={m.grate}><boxGeometry args={[TX - TPX, 0.03, 0.35]} /></mesh>
      <mesh position={[(TPX + TX) / 2, 2.7, AX - MAIN.hw + 0.18]} material={m.galv} castShadow><boxGeometry args={[TX - TPX, 0.12, 0.34]} /></mesh>
      <mesh position={[(TPX + TX) / 2, 2.62, AX - MAIN.hw + 0.18]} material={m.darkSteel}><boxGeometry args={[TX - TPX, 0.08, 0.26]} /></mesh>
      <Inst geo={lampGeo} mat={m.lamp} mats={lampsMain} shadow={false} />
      <Inst geo={lampGeo} mat={m.lamp} mats={lampsEsc} shadow={false} />
      <Inst geo={useMemo(() => bevelBoxGeometry([0.8, 1.1, 0.36], 0.05), [])} mat={m.sos} mats={sos} />
      {/* the escape tunnel's floor */}
      <mesh position={[(TEX0 + TX) / 2, MAIN.floor / 2, EXZ]} material={m.concrete} receiveShadow><boxGeometry args={[TX - TEX0, -MAIN.floor, ESC.hw * 2]} /></mesh>
      <mesh position={[(TEX0 + TX) / 2, 0.01, EXZ]} rotation-x={-Math.PI / 2} material={std("#77746d", 0.9)} receiveShadow><planeGeometry args={[TX - TEX0, ESC.hw * 2 - 0.3]} /></mesh>
      {TDOORS.map((x) => <WallDoor key={x} m={m} x={x} />)}
      <CutPassage m={m} />
      {TFANS.map((x) => <FanPair key={x} m={m} x={x} t={t} on={lights} />)}
    </group>
  );
};

/** edge lines and the dashed centre line of the two-lane road, along x */
const RoadLines: React.FC<{ m: Mats; x0: number; x1: number; z: number }> = ({ m, x0, x1, z }) => {
  const dashes = useMemo(() => range(x0 + 1.5, x1 - 1.5, 9).map((x) => mat4([x, 0.02, z], [0, 0, 0], [3, 1, 1])), [x0, x1, z]);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 0.015, 0.15), []);
  return (
    <group>
      <Inst geo={geo} mat={m.paint} mats={dashes} shadow={false} />
      <mesh position={[(x0 + x1) / 2, 0.02, z - ROAD_W + 0.2]} material={m.paint}><boxGeometry args={[x1 - x0, 0.015, 0.15]} /></mesh>
    </group>
  );
};

/** a vertical ventilation shaft from the tunnel crown to a louvred head house on the surface, sliced by the front cut */
const Shaft: React.FC<{ m: Mats; x: number }> = ({ m, x }) => {
  const y0 = MAIN.yc + MAIN.hw - 0.3, top = Math.min(groundAt(x * K, 0), groundAt(x * K, (AX - 6) * K)) / K + 0.3, h = top - y0;
  const a0 = Math.acos(cl(-AX / SHAFT_R));
  return (
    <group>
      <mesh position={[x, y0 + h / 2, AX]} material={m.lining}><cylinderGeometry args={[SHAFT_R, SHAFT_R, h, 40, 1, true, a0, TAU - 2 * a0]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[x + sd * (shaftHalf + 0.3), y0 + h / 2, 0.03]} material={m.rim}><planeGeometry args={[0.6, h]} /></mesh>)}
      {/* the head house: a concrete box with louvres and a flat roof, standing in the snow */}
      <mesh position={[x, top + 2.5, AX - 6]} material={m.portal} castShadow receiveShadow><primitive object={bevelBoxGeometry([11, 6, 9], 0.25)} attach="geometry" /></mesh>
      <mesh position={[x, top + 5.7, AX - 6]} material={m.darkSteel} castShadow><boxGeometry args={[11.6, 0.4, 9.6]} /></mesh>
      {[-3, 0, 3].map((dx) => <mesh key={dx} position={[x + dx, top + 3.2, AX - 1.45]} material={m.grate}><boxGeometry args={[2.2, 2.4, 0.12]} /></mesh>)}
    </group>
  );
};

/** a cross-passage door on the main tunnel's far wall: steel frame, green leaf, a lit exit sign above */
const WallDoor: React.FC<{ m: Mats; x: number }> = ({ m, x }) => {
  const z = AX - MAIN.hw;
  return (
    <group position={[x, 0.3, z]}>
      <mesh position={[0, 1.25, 0.06]} material={m.darkSteel} castShadow><boxGeometry args={[2.0, 2.5, 0.1]} /></mesh>
      <mesh position={[0, 1.2, 0.13]} material={m.door}><primitive object={bevelBoxGeometry([1.6, 2.25, 0.08], 0.02)} attach="geometry" /></mesh>
      <mesh position={[0.55, 1.15, 0.2]} material={steel()}><boxGeometry args={[0.18, 0.05, 0.06]} /></mesh>
      <mesh position={[-0.3, 1.2, 0.18]} material={std("#d6e9dc", 0.3)}><boxGeometry args={[0.35, 0.45, 0.01]} /></mesh>
      <mesh position={[0, 2.85, 0.1]} material={m.exit}><primitive object={bevelBoxGeometry([1.0, 0.5, 0.12], 0.02)} attach="geometry" /></mesh>
    </group>
  );
};

/** the cross passage at the right face, cut open: floor, ceiling, back wall, its door, a lamp */
const CutPassage: React.FC<{ m: Mats }> = ({ m }) => {
  const z0 = EXZ + ESC.hw - 0.05, z1 = AX - MAIN.hw + 0.05, len = z1 - z0, zc = (z0 + z1) / 2, xc = (TCP + TX) / 2, w = TX - TCP;
  return (
    <group>
      <mesh position={[xc, 0.0, zc]} rotation-x={-Math.PI / 2} material={std("#8a867e", 0.9)} receiveShadow><planeGeometry args={[w, len]} /></mesh>
      <mesh position={[xc, 3.0, zc]} rotation-x={Math.PI / 2} material={m.lining}><planeGeometry args={[w, len]} /></mesh>
      <mesh position={[TCP, 1.5, zc]} rotation-y={Math.PI / 2} material={m.lining} receiveShadow><planeGeometry args={[len, 3]} /></mesh>
      {/* the door frame across the passage near the main tunnel, the leaf standing open */}
      <group position={[xc, 0, z1 - 2.5]}>
        <mesh position={[0, 2.75, 0]} material={m.concrete}><boxGeometry args={[w, 0.5, 0.4]} /></mesh>
        <mesh position={[-w / 2 + 0.6, 1.25, 0]} material={m.concrete}><boxGeometry args={[1.2, 2.5, 0.4]} /></mesh>
        <mesh position={[w / 2 - 0.4, 1.25, 0]} material={m.concrete}><boxGeometry args={[0.8, 2.5, 0.4]} /></mesh>
        <mesh position={[-w / 2 + 1.2 + 0.05, 1.22, -0.05]} material={m.darkSteel}><boxGeometry args={[0.1, 2.44, 0.3]} /></mesh>
        <group position={[-w / 2 + 1.25, 0.02, -0.2]} rotation-y={-1.0}>
          <mesh position={[1.25, 1.2, 0]} material={m.door} castShadow><primitive object={bevelBoxGeometry([2.4, 2.36, 0.09], 0.02)} attach="geometry" /></mesh>
          <mesh position={[2.2, 1.15, 0.07]} material={steel()}><boxGeometry args={[0.2, 0.05, 0.06]} /></mesh>
        </group>
        <mesh position={[0, 2.75, 0.22]} material={m.exit}><primitive object={bevelBoxGeometry([0.9, 0.42, 0.06], 0.02)} attach="geometry" /></mesh>
      </group>
      <mesh position={[TCP + 0.12, 1.5, z1 + 0.1]} material={m.darkSteel}><boxGeometry args={[0.24, 3.0, 0.25]} /></mesh>
      <mesh position={[xc, 3.12, z1 + 0.1]} material={m.darkSteel}><boxGeometry args={[w, 0.24, 0.25]} /></mesh>
      <mesh position={[xc, 3.55, z1 + 0.18]} material={m.exit}><primitive object={bevelBoxGeometry([1.2, 0.55, 0.12], 0.02)} attach="geometry" /></mesh>
      <mesh position={[xc, 2.92, zc - 3]} material={m.lamp}><boxGeometry args={[0.4, 0.1, 1.4]} /></mesh>
      <mesh position={[xc, 2.92, zc + 3]} material={m.lamp}><boxGeometry args={[0.4, 0.1, 1.4]} /></mesh>
    </group>
  );
};

// ---- jet fans -------------------------------------------------------------------------------------------------------

const FAN = { len: 4.2, r: 0.56, y: 6.55 };
function fanCasing(): THREE.BufferGeometry {
  const L = FAN.len / 2, r = FAN.r;
  const prof = [[r + 0.12, -L], [r + 0.06, -L + 0.05], [r, -L + 0.3], [r, L - 0.3], [r + 0.06, L - 0.05], [r + 0.12, L]].map(([a, b]) => new THREE.Vector2(a!, b!));
  return new THREE.LatheGeometry(prof, 28).rotateZ(-Math.PI / 2);
}
const FanPair: React.FC<{ m: Mats; x: number; t: number; on: number }> = ({ m, x, t, on }) => {
  const casing = useMemo(fanCasing, []);
  const blade = useMemo(() => new THREE.BoxGeometry(0.04, FAN.r * 0.9, 0.16).translate(0, FAN.r * 0.47, 0), []);
  const spin = t * 22 * on;
  const zs = [AX - 1.35, AX + 1.35];
  const blades = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (const z of zs) for (const end of [-1, 1]) for (let b = 0; b < 8; b++) out.push(mat4([x + end * (FAN.len / 2 - 0.55), FAN.y, z], [spin + (b * TAU) / 8, 0, 0]).multiply(new THREE.Matrix4().makeRotationY(0.5)));
    return out;
  }, [x, spin]);
  return (
    <group>
      {zs.map((z) => (
        <group key={z} position={[x, FAN.y, z]}>
          <mesh geometry={casing} castShadow><meshStandardMaterial attach="material" color="#b8bcc0" metalness={0.75} roughness={0.38} side={THREE.DoubleSide} /></mesh>
          <mesh rotation-z={Math.PI / 2} material={m.darkSteel}><cylinderGeometry args={[0.2, 0.2, FAN.len - 1.4, 16]} /></mesh>
          {[-1, 1].map((e) => <mesh key={e} position={[e * (FAN.len / 2 - 0.55), 0, 0]} rotation-z={Math.PI / 2} material={m.darkSteel}><sphereGeometry args={[0.16, 12, 8]} /></mesh>)}
          {[-1.2, 1.2].map((dx) => (
            <group key={dx} position={[dx, 0, 0]}>
              <mesh material={m.darkSteel} rotation-y={Math.PI / 2}><torusGeometry args={[FAN.r + 0.02, 0.05, 6, 24]} /></mesh>
              <mesh position={[0, FAN.r + 0.45, 0]} material={m.darkSteel}><boxGeometry args={[0.08, 0.9, 0.08]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      <mesh position={[x, FAN.y + FAN.r + 0.92, AX]} material={m.darkSteel} castShadow><boxGeometry args={[3.0, 0.14, 3.6]} /></mesh>
      <Inst geo={blade} mat={m.darkSteel} mats={blades} shadow={false} />
    </group>
  );
};

// ---- the portal -----------------------------------------------------------------------------------------------------

const Portal: React.FC<{ m: Mats; near: boolean }> = ({ m, near }) => {
  const geo = useMemo(() => {
    const out = 5.95, inr = MAIN.hw;
    const half = (zMax: number, zMin: number) => {
      // the canopy shell between the outer and inner horseshoes, kept between zMin and zMax
      const o = clip(horseshoe(AX, out, MAIN.yc, MAIN.floor), (p) => p.z <= zMax && p.z >= zMin);
      const i = clip(horseshoe(AX, inr, MAIN.yc, 0), (p) => p.z <= zMax && p.z >= zMin);
      const pts: [number, number][] = [...o.map((p) => [p.z, p.y] as [number, number]), ...i.reverse().map((p) => [p.z, p.y] as [number, number])];
      return pts;
    };
    const extr = (pts: [number, number][], x0: number, len: number) => {
      const shape = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
      const g = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false, curveSegments: 4 });
      g.rotateY(Math.PI / 2); g.translate(x0, 0, 0);
      return g;
    };
    const far = half(0, -20), nearH = half(20, 0);
    const canopy = [extr(far, TPX - CAN, CAN + 1), extr(nearH, TPX - CAN, CAN + 1)];
    // ribs: a slightly proud band every 4 m, and a heavy end frame at the mouth
    const ribPts = (zMax: number, zMin: number) => {
      const o = clip(horseshoe(AX, out + 0.25, MAIN.yc, MAIN.floor), (p) => p.z <= zMax && p.z >= zMin);
      const i = clip(horseshoe(AX, out - 0.05, MAIN.yc, MAIN.floor), (p) => p.z <= zMax && p.z >= zMin);
      return [...o.map((p) => [p.z, p.y] as [number, number]), ...i.reverse().map((p) => [p.z, p.y] as [number, number])];
    };
    const ribs = [ribPts(0, -20), ribPts(20, 0)].map((pts) => range(TPX - CAN, TPX - 2, 4).map((x) => extr(pts, x, x === TPX - CAN ? 1.2 : 0.5)));
    // the headwall: a tall slab with the canopy's opening, coping on top
    const arcOut = (zMax: number, zMin: number) => clip(horseshoe(AX, out, MAIN.yc, MAIN.floor), (p) => p.z <= zMax && p.z >= zMin).reverse().map((p) => [p.z, p.y] as [number, number]);
    const headFar = extr([[0, 20], [-19, 20], [-19, MAIN.floor], ...arcOut(0, -20)], TPX - 1.6, 1.6);
    const headNear = extr([[14, 20], [0, 20], ...arcOut(20, 0), [14, MAIN.floor]], TPX - 1.6, 1.6);
    return { canopy, ribs, headFar, headNear };
  }, []);
  return (
    <group>
      <mesh geometry={geo.canopy[0]} material={m.portal} castShadow receiveShadow />
      {near && <mesh geometry={geo.canopy[1]} material={m.portal} castShadow receiveShadow />}
      {geo.ribs[0]!.map((g, i) => <mesh key={i} geometry={g} material={m.portal} castShadow receiveShadow />)}
      {near && geo.ribs[1]!.map((g, i) => <mesh key={`n${i}`} geometry={g} material={m.portal} castShadow receiveShadow />)}
      <mesh geometry={geo.headFar} material={m.portal} castShadow receiveShadow />
      {near && <mesh geometry={geo.headNear} material={m.portal} castShadow receiveShadow />}
      {/* coping and a dark stone band across the headwall, wing walls holding the trench sides */}
      <mesh position={[TPX - 0.8, 20.25, -9.5]} material={m.concrete} castShadow><primitive object={bevelBoxGeometry([2.2, 0.5, 19], 0.1)} attach="geometry" /></mesh>
      <mesh position={[TPX - 1.65, 16.5, -12.2]} material={std("#6f6a62", 0.9)}><boxGeometry args={[0.1, 1.2, 9.6]} /></mesh>
      {[-1].map((s) => (
        <group key={s}>
          <mesh position={[TPX - 8, 3.2, AX - 9.2]} rotation-y={0.25} material={m.portal} castShadow receiveShadow><primitive object={bevelBoxGeometry([14, 8, 0.9], 0.1)} attach="geometry" /></mesh>
          <mesh position={[TPX - 18, 1.0, AX - 10.8]} rotation-y={0.08} material={m.portal} castShadow receiveShadow><primitive object={bevelBoxGeometry([8, 3.6, 0.8], 0.1)} attach="geometry" /></mesh>
        </group>
      ))}
      {[-4, -9, -14].map((z) => <mesh key={z} position={[TPX - 2.0, 18.6, z]} material={m.lamp}><boxGeometry args={[0.5, 0.7, 1.4]} /></mesh>)}
      {range(TPX - CAN + 3, TPX - 3, 6).map((x) => <mesh key={x} position={[x, MAIN.yc + 4.3, AX - 2.6]} rotation-x={0.5} material={m.lamp}><boxGeometry args={[1.3, 0.14, 0.32]} /></mesh>)}
      {/* lamp posts and a crash barrier along the approach */}
      {[TPX - 34, TPX - 64].map((x) => (
        <group key={x} position={[x, 0, AX - ROAD_W - 1.6]}>
          <mesh position={[0, 4.5, 0]} material={m.galv} castShadow><cylinderGeometry args={[0.09, 0.13, 9, 10]} /></mesh>
          <mesh position={[0, 8.9, 0.8]} rotation-x={Math.PI / 2} material={m.galv}><cylinderGeometry args={[0.06, 0.06, 1.6, 8]} /></mesh>
          <mesh position={[0, 8.85, 1.5]} material={m.lamp}><boxGeometry args={[0.35, 0.12, 0.6]} /></mesh>
        </group>
      ))}
      <Barrier m={m} x0={-TX} x1={TPX - CAN - 1} z={AX - ROAD_W - 0.9} />
    </group>
  );
};
const Barrier: React.FC<{ m: Mats; x0: number; x1: number; z: number }> = ({ m, x0, x1, z }) => {
  const posts = useMemo(() => range(x0, x1, 4).map((x) => mat4([x, 0.4, z])), [x0, x1, z]);
  const pg = useMemo(() => new THREE.BoxGeometry(0.12, 0.8, 0.12), []);
  return (
    <group>
      <Inst geo={pg} mat={m.galv} mats={posts} />
      <mesh position={[(x0 + x1) / 2, 0.62, z + 0.1]} material={m.galv} castShadow><boxGeometry args={[x1 - x0, 0.32, 0.05]} /></mesh>
    </group>
  );
};

/** the approach road outside the portal: the deck in its ploughed trench, snow banks either side */
const Approach: React.FC<{ m: Mats; near: boolean }> = ({ m, near }) => {
  const x0 = -TX, x1 = TPX - CAN, len = x1 - x0;
  return (
    <group>
      {near && <mesh position={[(x0 + TPX) / 2, -0.15, (0 + AX + ROAD_W + 1) / 2]} material={m.concrete}><boxGeometry args={[TPX - x0, 0.3, AX + ROAD_W + 1]} /></mesh>}
      {near && <mesh position={[(x0 + TPX) / 2, 0.01, (0 + AX + ROAD_W) / 2]} rotation-x={-Math.PI / 2} material={m.asphalt}><planeGeometry args={[TPX - x0, AX + ROAD_W]} /></mesh>}
      {[AX - ROAD_W - 3.6].map((z) => (
        <mesh key={z} position={[(x0 + x1) / 2, 0.2, z]} scale={[1, 0.55, 1]} rotation-z={Math.PI / 2} material={m.snowPlain} castShadow receiveShadow>
          <cylinderGeometry args={[2.2, 2.6, len, 14]} />
        </mesh>
      ))}
    </group>
  );
};

// ---- the avalanche --------------------------------------------------------------------------------------------------

const CHUTE = { z0: -139, z1: -60 };
/** avalanche debris: lumpy grey-white, dirtier than the snow it lands on */
const debrisMat = () => cache("debris", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#c9c3b8", vertexColors: true, roughness: 0.95 }));
const chutePath = (u: number): V3 => { const z = lerp(CHUTE.z0, CHUTE.z1, cl(u)); const x = chuteX(z); return [x, surfaceAt(x, z), z]; };
const FOOT = { x: chuteX(-56), z: -56 };
const CHUNKS = 260;

const Avalanche: React.FC<{ m: Mats; slide: number; t: number }> = ({ m, slide, t }) => {
  const slab = useMemo(() => {
    const f = field();
    const nx = 20, nz = 14, top: V3[] = [];
    const topH = (x: number, z: number) => groundAt(x, z) + Math.max(0, bil(f.s0, x, z)) + SLAB_T;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const z = lerp(RELEASE.z0, RELEASE.z1, j / nz), x = chuteX(z) + lerp(-RELEASE.hw, RELEASE.hw, i / nx);
      top.push([x, topH(x, z), z]);
    }
    const pos: number[] = [], idx: number[] = [], uv: number[] = [];
    top.forEach((p) => { pos.push(...p); uv.push(p[0] / 18, p[2] / 18); });
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    // the slab's broken edges, 2.2 m of layered snow
    const ring: number[] = [];
    for (let i = 0; i <= nx; i++) ring.push(i);
    for (let j = 1; j <= nz; j++) ring.push(j * (nx + 1) + nx);
    for (let i = nx - 1; i >= 0; i--) ring.push(nz * (nx + 1) + i);
    for (let j = nz - 1; j >= 1; j--) ring.push(j * (nx + 1));
    ring.push(0);
    const base = pos.length / 3;
    ring.forEach((k, n) => { const p = top[k]!; pos.push(p[0], p[1] - SLAB_T - 0.3, p[2]); uv.push(n / 6, 0); });
    for (let n = 0; n < ring.length - 1; n++) { const a = ring[n]!, b = ring[n + 1]!, c = base + n, d = base + n + 1; idx.push(a, c, b, b, c, d); }
    const g = finishGeo(pos, idx, undefined, uv);
    // the slab's cut sides: layered, blue-grey toward its bed, so the block reads against the snow round it
    const cols: number[] = [];
    for (let i = 0; i < pos.length / 3; i++) { const c = i < base ? SNOW_W.clone() : new THREE.Color("#6f7f96"); cols.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }, []);
  const buried = useMemo(() => { const r = road(); let i = r.hairEnd; while (i < r.n - 1 && r.x[i]! < FOOT.x - 17) i++; return { p: [r.x[i]!, r.y[i]!, r.z[i]!] as V3, yaw: Math.atan2(-r.tz[i]!, r.tx[i]!) }; }, []);
  const parts = useMemo(() => Array.from({ length: CHUNKS }, (_, i) => ({
    a: R(`ca${i}`), l: 2 * R(`cl${i}`) - 1, s: 0.5 + 1.6 * R(`cs${i}`) ** 2, ph: R(`cp${i}`) * TAU, v: i % 3,
    fx: (2 * R(`fx${i}`) - 1), fz: (2 * R(`fz${i}`) - 1), e: [R(`e1${i}`) * 3, R(`e2${i}`) * 3, R(`e3${i}`) * 3] as V3,
  })), []);
  const chunkGeos = useMemo(() => [0, 1, 2].map((v) => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const k = 0.72 + 0.4 * hsh(Math.round(p.getX(i) * 50), Math.round(p.getY(i) * 50 + p.getZ(i) * 31), v); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.75, p.getZ(i) * k); }
    g.computeVertexNormals();
    const cols: number[] = [];
    for (let i = 0; i < p.count; i++) { const c = SNOW_W.clone().lerp(SNOW_D, 0.35 + 0.4 * hsh(i, v, 7)).lerp(SCAR, 0.25); cols.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }), []);
  const mound = useMemo(() => {
    const nr = 14, na = 36, pos: number[] = [], idx: number[] = [], uv: number[] = [];
    for (let r = 0; r <= nr; r++) for (let a = 0; a <= na; a++) {
      const rr = r / nr, aa = (a / na) * TAU;
      const lump = 0.75 + 0.5 * vn(Math.cos(aa) * 3 + rr * 4, Math.sin(aa) * 3, 21);
      const hh = Math.max(0, 1 - rr * rr) ** 0.7 * lump;
      const x = Math.cos(aa) * rr, z = Math.sin(aa) * rr;
      pos.push(x, hh, z); uv.push(x * 2, z * 2);
    }
    for (let r = 0; r < nr; r++) for (let a = 0; a < na; a++) { const i0 = r * (na + 1) + a, i1 = i0 + 1, i2 = i0 + na + 1, i3 = i2 + 1; idx.push(i0, i2, i1, i1, i2, i3); }
    const g = finishGeo(pos, idx, undefined, uv);
    const cols: number[] = [];
    for (let i = 0; i < pos.length / 3; i++) { const c = SNOW_W.clone().lerp(SNOW_D, 0.45 + 0.35 * hsh(i, 1, 5)).lerp(SCAR, 0.3); cols.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }, []);
  const crown = useMemo(() => loftGeo(29, (i) => {
    const z = RELEASE.z0 + 0.3, x = chuteX(z) - RELEASE.hw - 1 + i * ((2 * RELEASE.hw + 2) / 28);
    return { p: [x, groundAt(x, z) + Math.max(0, bil(field().s0, x, z)) - 0.2, z], side: [0, 1] };
  }, () => [[-0.8, -0.5], [0.4, 6], [3.5, 5.8]]), []);
  const s = cl(slide);
  const footY = groundAt(FOOT.x, FOOT.z);
  // the slab slides intact a little way, then breaks up
  const p0 = chutePath(0), pA = chutePath(0.3);
  const dir = v3(pA).sub(v3(p0)).normalize();
  const slabMove = 34 * sm(0, 0.46, s) ** 1.6;
  const slabOn = s < 0.46;
  // the first of the snow runs ahead of the slab: it is on the road while the slab is still sliding
  const front = sm(0.05, 0.32, s);
  const settle = sm(0.3, 0.6, s);
  const deposit = sm(0.15, 0.5, s);
  const mats: THREE.Matrix4[][] = [[], [], []];
  if (s > 0.18) parts.forEach((c, i) => {
    const u = cl(front * 1.1 - c.a * (0.15 + 0.4 * front));
    const p = chutePath(u);
    const width = 9 + 14 * u;
    const bounce = Math.abs(Math.sin(t * (3 + c.a * 2) + c.ph)) * 1.4 * (1 - settle);
    const flow: V3 = [p[0] + c.l * width, p[1] + c.s * 0.6 + bounce, p[2] + (c.fz * 3)];
    const fin: V3 = [FOOT.x + c.fx * 26 * Math.sqrt(1 - c.fz * c.fz * 0.5), 0, FOOT.z + c.fz * 12 + 3];
    const rr = Math.min(1, Math.hypot((fin[0] - FOOT.x) / 29, (fin[2] - FOOT.z - 3) / 17));
    fin[1] = Math.max(groundAt(fin[0], fin[2]), footY + 12 * deposit * Math.max(0, 1 - rr * rr) ** 0.7) + c.s * 0.35;
    const q: V3 = [lerp(flow[0], fin[0], settle), lerp(flow[1], fin[1], settle), lerp(flow[2], fin[2], settle)];
    const roll = (1 - settle) * t * 2 + c.ph;
    const sc = c.s * sm(0.18, 0.28, s);
    mats[c.v]!.push(mat4(q, [c.e[0] + roll, c.e[1], c.e[2] + roll * 0.6], [sc, sc, sc]));
  });
  // the powder cloud at the flow's head
  const cloud = Math.sin(Math.PI * sm(0.16, 0.95, s)) * 0.5;
  const puffs: { p: V3; r: number }[] = [];
  if (cloud > 0.02) for (let i = 0; i < 26; i++) {
    const u = cl(front * 1.05 - R(`pu${i}`) * 0.25);
    const p = chutePath(u);
    const r = 6 + 9 * R(`pr${i}`) * (0.5 + front);
    puffs.push({ p: [p[0] + (2 * R(`px${i}`) - 1) * 12, p[1] + 3 + r * 0.5 + R(`py${i}`) * 8, p[2] + (2 * R(`pz${i}`) - 1) * 6], r });
  }
  return (
    <group>
      {s > 0.02 && <mesh geometry={crown} material={std("#262b33", 0.9)} castShadow />}
      {slabOn && <mesh geometry={slab} material={m.snow} position={[dir.x * slabMove, dir.y * slabMove, dir.z * slabMove]} castShadow receiveShadow />}
      {[0, 1, 2].map((v) => <Inst key={v} geo={chunkGeos[v]!} mat={debrisMat()} mats={mats[v]!} />)}
      {deposit > 0.001 && (
        <mesh geometry={mound} material={debrisMat()} position={[FOOT.x, footY - 0.6, FOOT.z + 3]} scale={[30, 13 * deposit, 18]} rotation-y={0.12} castShadow receiveShadow />
      )}
      {deposit > 0.05 && (
        <group position={[buried.p[0], buried.p[1] - 1.6 * deposit, buried.p[2]]} rotation={[0.06, buried.yaw + 0.25, 0.1 * deposit]} scale={2.6}>
          <Truck at={[0, 0, 0]} paint={PAINTS[1]!} lights={0.6} />
        </group>
      )}
      {s > 0.62 && <Debris kind="rock" at={[FOOT.x, footY + 18, FOOT.z - 12]} t={(s - 0.62) * 6} area={[18, 4, 10]} size={0.9} count={21} push={[0, -1, 7]} spread={2.5} floorY={footY + 1.2 * deposit} dust={0.3} tint="#6f6a63" seed={5} />}
      {puffs.map((p, i) => (
        <sprite key={i} position={p.p} scale={[p.r * 2.4, p.r * 2.4, 1]} material={cache(`puff${Math.round(cloud * 20)}`, () => new THREE.SpriteMaterial({ map: puffTex(), color: "#f2f5f9", transparent: true, opacity: 0.1 + 0.55 * cloud, depthWrite: false }))} />
      ))}
    </group>
  );
};

// ---- trucks ---------------------------------------------------------------------------------------------------------

export type Paint = { cab: string; body: string; tarp: string };
export const PAINTS: Paint[] = [
  { cab: "#5a6136", body: "#4f5530", tarp: "#5d6538" },  // an army convoy truck
  { cab: "#d2491f", body: "#c58a2c", tarp: "#2f5f9e" },
  { cab: "#e3a321", body: "#a13a2a", tarp: "#3a6b3f" },
  { cab: "#2f5f9e", body: "#d1b27a", tarp: "#7a2f2f" },
];
/** a two-axle Indian goods truck about 9 m long, along +x, standing on y = 0 */
export const Truck: React.FC<{ at: V3; yaw?: number; paint: Paint; lights?: number }> = ({ at, yaw = 0, paint, lights = 0 }) => {
  const g = useMemo(() => ({
    cab: bevelBoxGeometry([2.1, 2.0, 2.4], 0.18),
    bonnet: bevelBoxGeometry([0.9, 0.9, 2.3], 0.12),
    body: bevelBoxGeometry([5.8, 1.2, 2.5], 0.06),
    tarp: bevelBoxGeometry([5.6, 1.2, 2.42], 0.45),
    wheel: new THREE.CylinderGeometry(0.52, 0.52, 0.36, 20).rotateX(Math.PI / 2),
    hub: new THREE.CylinderGeometry(0.25, 0.25, 0.38, 12).rotateX(Math.PI / 2),
  }), []);
  const wheels: [number, number][] = [];
  for (const x of [2.9, -1.6, -2.75]) for (const z of [-1.05, 1.05]) wheels.push([x, z]);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0.75, 0]} material={std("#26282b", 0.6, 0.5)} castShadow><boxGeometry args={[8.4, 0.28, 0.9]} /></mesh>
      <mesh position={[3.2, 2.1, 0]} geometry={g.cab} material={paintedMetal(paint.cab)} castShadow />
      <mesh position={[4.15, 1.4, 0]} geometry={g.bonnet} material={paintedMetal(paint.cab)} castShadow />
      <mesh position={[4.27, 2.55, 0]} rotation-z={-0.12} material={glass("#9fb6c4", { opacity: 0.75 })}><boxGeometry args={[0.04, 0.85, 2.1]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[3.35, 2.55, s * 1.205]} material={glass("#9fb6c4", { opacity: 0.75 })}><boxGeometry args={[1.0, 0.7, 0.02]} /></mesh>)}
      <mesh position={[4.62, 1.35, 0]} material={std("#1c1d1f", 0.5, 0.4)}><boxGeometry args={[0.04, 0.6, 1.6]} /></mesh>
      <mesh position={[4.7, 0.75, 0]} material={steel("#8d9196")} castShadow><boxGeometry args={[0.2, 0.3, 2.45]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[4.64, 1.35, s * 0.95]} rotation-z={Math.PI / 2} material={glowM("#fff4d8", lights)}><cylinderGeometry args={[0.13, 0.13, 0.05, 14]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`m${s}`} position={[4.1, 2.6, s * 1.42]} material={std("#1c1d1f", 0.5, 0.4)}><boxGeometry args={[0.06, 0.4, 0.14]} /></mesh>)}
      <mesh position={[2.05, 3.1, 0.75]} material={std("#2b2b2b", 0.5, 0.6)}><cylinderGeometry args={[0.07, 0.07, 1.4, 8]} /></mesh>
      <mesh position={[-0.95, 1.5, 0]} geometry={g.body} material={paintedMetal(paint.body)} castShadow receiveShadow />
      {[-1, 1].map((s) => <mesh key={`r${s}`} position={[-0.95, 2.12, s * 1.26]} material={std("#2b2a27", 0.7, 0.3)}><boxGeometry args={[5.8, 0.06, 0.04]} /></mesh>)}
      <mesh position={[-0.95, 2.55, 0]} geometry={g.tarp} castShadow receiveShadow><meshStandardMaterial attach="material" map={tarpTex(paint.tarp)} roughness={0.85} /></mesh>
      <mesh position={[1.2, 0.95, 1.1]} rotation-x={Math.PI / 2} material={steel("#b2b6ba")}><cylinderGeometry args={[0.3, 0.3, 0.8, 16]} /></mesh>
      {wheels.map(([x, z], i) => (
        <group key={i} position={[x, 0.52, z]}>
          <mesh geometry={g.wheel} material={rubber()} castShadow />
          <mesh geometry={g.hub} material={steel("#9a9ea3")} />
        </group>
      ))}
      {[2.9, -2.2].map((x) => <mesh key={x} position={[x, 1.12, 0]} material={std("#1c1d1f", 0.7)}><boxGeometry args={[x > 0 ? 1.3 : 2.2, 0.08, 2.5]} /></mesh>)}
      <mesh position={[-3.86, 1.25, 0]} material={glowM("#ff3a2a", 0.3 + 0.5 * lights)}><boxGeometry args={[0.05, 0.12, 2.2]} /></mesh>
    </group>
  );
};

const Traffic: React.FC<{ tt: number; lights: number; slide: number }> = ({ tt, lights, slide }) => {
  const r = road();
  const span = 2 * TX + 40;
  const lanes = [
    { z: AX - ROAD_W / 2 - 0.1, dir: -1, offs: [0.08, 0.44, 0.71] },
    { z: AX + 1.2, dir: 1, offs: [0.27, 0.6, 0.9] },
  ];
  const atX = (x: number) => { let i = r.hairEnd; while (i < r.n - 1 && r.x[i]! < x) i++; return i; };
  // trucks waiting on the pass road short of the avalanche, one coming down the hairpins
  const pass = [atX(FOOT.x - 42), atX(FOOT.x - 70), Math.round(r.hairEnd * 0.55)];
  void slide;
  return (
    <group>
      {lanes.map((l, li) => l.offs.map((o, k) => {
        const x = -TX - 20 + ((((l.dir * tt * 9 + o * span) % span) + span) % span);
        if (x > TX - 5 || x < -TX + 5) return null;
        return <group key={`${li}${k}`} scale={K}><Truck at={[x, 0, l.z]} yaw={l.dir > 0 ? 0 : Math.PI} paint={PAINTS[(li * 3 + k) % PAINTS.length]!} lights={lights} /></group>;
      }))}
      {pass.map((i, k) => (
        <group key={`p${k}`} position={[r.x[i]! - r.tz[i]! * 0.2 * (k === 2 ? -1 : 1), r.y[i]! + 0.02, r.z[i]! + r.tx[i]! * 0.2 * (k === 2 ? -1 : 1)]} rotation-y={Math.atan2(-r.tz[i]!, r.tx[i]!) + (k === 2 ? Math.PI : 0)} scale={2.2}>
          <Truck at={[0, 0, 0]} paint={PAINTS[k === 0 ? 1 : k + 1]!} lights={0.4} />
        </group>
      ))}
    </group>
  );
};

// ---- the whole model ------------------------------------------------------------------------------------------------

export type ZojilaProps = {
  /** seconds (fans, the avalanche's tumbling) */
  t: number;
  /** 0 the whole mountain, 1 cut open along the main tunnel */
  cut?: number;
  /** 0..1 the snow slab sliding down the chute and burying the pass road */
  slide?: number;
  /** seconds for the trucks (default t) */
  trucks?: number;
  /** 0..1 tunnel lamps and fans */
  lights?: number;
  /** draw the trucks */
  traffic?: boolean;
};

export const ZojilaMountain: React.FC<ZojilaProps> = ({ t, cut = 1, slide = 0, trucks, lights = 1, traffic = true }) => {
  const m = useMats(lights);
  const k = Math.round((-X + 2 * X * sm(0, 1, cut)) / GS) * GS;
  const near = k < PX;
  return (
    <ZojilaScale>
      <Block m={m} />
      {cut < 0.999 && <Slab m={m} cut={cut} />}
      <Cornices m={m} />
      <PassRoad m={m} />
      <group scale={K}>
        <Tunnels m={m} t={t} lights={lights} />
        <Portal m={m} near={near} />
        <Approach m={m} near={near} />
      </group>
      <Avalanche m={m} slide={slide} t={t} />
      {traffic && <Traffic tt={trucks ?? t} lights={lights} slide={slide} />}
    </ZojilaScale>
  );
};

export default {};
