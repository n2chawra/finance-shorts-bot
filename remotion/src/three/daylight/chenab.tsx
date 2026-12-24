// The Chenab Rail Bridge, Reasi, Jammu & Kashmir (first made for v-20261225-72), in metres, modelled from the
// Wikipedia article, the Indian Railways release and the ENR / Railway Gazette construction reports: a two-rib steel
// truss arch of 467 m span over the Chenab gorge, its deck 359 m above the river bed. Each rib is a pair of curved
// trusses 2.6 m apart (four hollow box chords, top and bottom, linked by box webs), about 9 m deep at the crown and
// deeper toward the springings; the ribs stand about 25 m apart at the springings and lean in to about 6 m at the
// crown, braced to each other by long wind-bracing members. They spring from concrete foundations (skewbacks) cut
// into each cliff. Steel lattice piers stand on the arch every 48 m (up to about 130 m tall near the springings)
// under a steel box-girder deck carrying the track, walkways, handrails and overhead-line masts; concrete piers
// next to the arch and a steel-pier viaduct on the Kauri (east, +x) slope carry the approaches.
// The build: each half-arch grows from its own cliff as a cantilever, panel by panel, tied back by temporary stay
// cables over steel towers on the end piers to anchors on its bank; at the end hydraulic jacks at the arm tips push
// the arms apart so the crown piece drops in and joins them; then the stays come off and the deck goes on top.
// Units: metres; x along the bridge (west, Bakkal side, -x), y up from the river bed, z across (the river flows along
// z). Pure functions of their props (no clocks, no Math.random); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { mergeBufferGeometries } from "three-stdlib";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { galvanised, paintedIron } from "./materials";
import { bevelExtrude } from "../Bevel";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const k = clamp01(v); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- the bridge's numbers ---------------------------------------------------------------------------------------------

/** metres. `L` half span; `gap` half the crown gap the closure piece fills; the lower chord springs at `spring` and
 * rises `rise` to the crown; truss depth `dCrown`..`dSpring`; rib centre lines `zCrown`..`zSpring` off the axis; the
 * two trusses of a rib `truss` either side of its centre line; `N` panels in each half-arch. */
export const CH = {
  span: 467, L: 233.5, gap: 3, closer: 3.2, spring: 190, rise: 150, dCrown: 10, dSpring: 18,
  zCrown: 3.2, zSpring: 13.5, truss: 1.5, N: 20,
  /** rail level, the girder's underside, its depth, the deck width */
  deck: 359, soffit: 352, top: 358.4, width: 13.5,
  /** the bridge's two ends (Bakkal abutment west, Kauri abutment east), the concrete end piers beside the arch */
  west: -392, east: 922, endPier: 262,
  /** the temporary stay towers on the end piers: height */
  towerH: 100,
  /** the river surface */
  water: 1.6,
};
/** the deck's piers: on the arch every 48 m, concrete beside it and on the Bakkal slope, steel on the Kauri viaduct */
export const ARCH_PIERS = [-216, -168, -120, -72, -24, 24, 72, 120, 168, 216];
export const CONCRETE_PIERS = [-350, -310, -CH.endPier, CH.endPier];
export const STEEL_PIERS = [310, 360, 410, 460, 510, 560, 610, 660, 710, 760, 810, 860];

/** the lower chord's height at x (a parabola from the springings to the crown) */
export const yB = (x: number) => CH.spring + CH.rise * (1 - (x / CH.L) ** 2);
const dyB = (x: number) => (-2 * CH.rise * x) / CH.L ** 2;
/** truss depth and rib centre-line offset at x */
export const depth = (x: number) => CH.dCrown + (CH.dSpring - CH.dCrown) * (x / CH.L) ** 2;
export const zc = (x: number) => CH.zCrown + (CH.zSpring - CH.zCrown) * (x / CH.L) ** 2;
/** the arch's outward normal in the x-y plane at x (from the lower chord toward the upper) */
const nrm = (x: number): [number, number] => { const d = dyB(x), l = Math.hypot(d, 1); return [-d / l, 1 / l]; };
/** unit tangent toward +x */
const tng = (x: number): V3 => { const d = dyB(x), l = Math.hypot(1, d); return [1 / l, d / l, 0]; };

/** a point of the arch: x along the lower chord, rib r (-1 / +1, the side of z), truss t (-1 / +1 within the rib, 0
 * the rib's centre line), c from the lower chord (0) to the upper chord (1) along the normal */
export function archPt(x: number, r: number, t: number, c: number): V3 {
  const [nx, ny] = nrm(x), d = depth(x) * c;
  return [x + nx * d, yB(x) + ny * d, r * zc(x) + t * CH.truss];
}

/** arc length along the half-arch's lower chord, |x| from L (springing) to gap (tip) */
const ARC = (() => {
  const n = 3000;
  const xs = new Float64Array(n + 1), s = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) {
    xs[i] = CH.L - ((CH.L - CH.gap) * i) / n;
    if (i > 0) s[i] = s[i - 1]! + Math.hypot(xs[i - 1]! - xs[i]!, yB(xs[i - 1]!) - yB(xs[i]!));
  }
  return { xs, s, S: s[n]! };
})();
/** |x| of node k (0 = springing, N = tip; fractional k between) */
export function nodeX(k: number): number {
  const v = (clamp01(k / CH.N)) * ARC.S;
  let lo = 0, hi = ARC.s.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ARC.s[m]! <= v) lo = m; else hi = m; }
  const f = (v - ARC.s[lo]!) / Math.max(1e-9, ARC.s[hi]! - ARC.s[lo]!);
  return lerp(ARC.xs[lo]!, ARC.xs[hi]!, f);
}
/** a node of half h (-1 west, +1 east) */
const nodePt = (h: number, k: number, r: number, t: number, c: number) => archPt(h * nodeX(k), r, t, c);

/** |x| along the lower chord at which the upper chord's centre is at |x| = X (the foot of a pier on the arch) */
function footBase(X: number): number {
  let lo = CH.gap, hi = CH.L;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (archPt(m, 1, 0, 1)[0] < X) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

// ---- the gorge --------------------------------------------------------------------------------------------------------

const fract = (v: number) => v - Math.floor(v);
const hash = (i: number, j: number) => fract(Math.sin(i * 127.1 + j * 311.7) * 43758.5453);
function vnoise(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1;
}
const fbm = (x: number, z: number) => vnoise(x, z) * 0.55 + vnoise(x * 2.1 + 3.1, z * 2.1 - 1.7) * 0.28 + vnoise(x * 4.3 - 5.2, z * 4.3 + 2.4) * 0.17;
const smooth = (v: number) => ease(v);
/** the river's centre line wanders along z (straight under the bridge) */
export const meander = (z: number) => 34 * Math.sin(z / 520) + 12 * Math.sin(z / 210);
const widen = (z: number) => 1 + 0.08 * Math.sin(z / 650);

/** the gorge's cross profile: height at distance b from the river's centre, on the west (-1) or east (+1) bank */
function profile(b: number, side: number): number {
  if (b < 22) return -1.5;
  if (b < 40) return lerp(-1.5, 3, smooth((b - 22) / 18));
  if (b < CH.L) return 3 + 179 * ((b - 40) / (CH.L - 40)) ** 1.08;
  if (side < 0) {
    if (b < 392) return 182 + 172 * ((b - CH.L) / (392 - CH.L)) ** 0.95;
    if (b < 1400) return 354 + 320 * smooth((b - 392) / 1008);
    return 674 + Math.min(500, (b - 1400) * 0.28);
  }
  if (b < 450) return 182 + 118 * ((b - CH.L) / (450 - CH.L)) ** 0.9;
  if (b < 950) return 300 + (50 * (b - 450)) / 500 - 42 * Math.exp(-(((b - 655) / 70) ** 2));
  if (b < 1600) return 350 + 330 * smooth((b - 950) / 650);
  return 680 + Math.min(500, (b - 1600) * 0.28);
}

/** the ground's height at (x, z): the V gorge, its rock ribs and gullies, the benches cut for the arch foundations */
export function chenabGround(x: number, z: number): number {
  const u = x - meander(z);
  const side = u < 0 ? -1 : 1;
  const b = Math.abs(u) / widen(z);
  let h = profile(b, side);
  // rock ribs and gullies down the walls, softer near the bridge so its feet sit where they are drawn
  const wall = smooth((b - 30) / 40) * (1 - 0.65 * Math.exp(-((z / 70) ** 2)));
  const gully = Math.abs(Math.sin(z / 46 + vnoise(b / 90, z / 140) * 2.2)) * 2 - 1;
  h += wall * (10 * fbm(x / 70, z / 70) + 4 * fbm(x / 22 + 4, z / 22 - 8) + 7 * gully * smooth((b - 60) / 120));
  // spurs running down to the river
  h += 26 * vnoise(z / 160 + 11, b / 400) * smooth((b - 70) / 80) * smooth((900 - b) / 300) * (1 - Math.exp(-((z / 90) ** 2)));
  // far ridges
  h += 140 * fbm(x / 900 + 7, z / 900 - 3) * smooth((b - 480) / 900);
  // ledges: the bedded rock weathers into steep risers (bare strata) and narrow treads (scree and scrub)
  const ledge = smooth((b - 42) / 25) * smooth((1100 - b) / 300) * (1 - 0.45 * Math.exp(-((z / 50) ** 2)));
  if (ledge > 0) {
    const T = 15 + 9 * (vnoise(z / 220, x / 400) * 0.5 + 0.5), hv = h + 9 * vnoise(x / 70, z / 70);
    const f = fract(hv / T);
    const ter = (Math.floor(hv / T) + smooth((f - 0.45) / 0.55)) * T - (hv - h);
    h = lerp(h, ter, (0.4 + 0.3 * (vnoise(x / 150 + 5, z / 150) * 0.5 + 0.5)) * ledge);
  }
  // the benches cut into each cliff for the arch foundations and end piers
  if (b > 200 && b < 300 && Math.abs(z) < 60) {
    const k = smooth((300 - b) / 30) * smooth((b - 200) / 20) * smooth((60 - Math.abs(z)) / 22);
    h = lerp(h, Math.min(h, 186 + (b - 224) * 0.5), k);
  }
  // the benches cut for the back-stay anchor blocks
  for (const sd of [-1, 1]) {
    const ax = sd * (CH.endPier + 150), d = Math.hypot((x - ax) / 16, (Math.abs(z) - 18) / 13);
    if (d < 1.6) h = lerp(h, profile(CH.endPier + 150, sd) - 1, smooth((1.6 - d) / 0.6));
  }
  // never above the deck's underside under the bridge
  if (x > CH.west - 6 && x < CH.east + 6 && Math.abs(z) < 34) h = Math.min(h, 349 + Math.max(0, Math.abs(z) - 12) * 0.6);
  return h;
}
const groundN = (x: number, z: number): THREE.Vector3 => {
  const e = 3;
  return new THREE.Vector3(chenabGround(x - e, z) - chenabGround(x + e, z), 2 * e, chenabGround(x, z - e) - chenabGround(x, z + e)).normalize();
};

// ---- textures and materials -------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const rnd = (s: string, i: number) => random(`chn${s}:${i}`);
function dots(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a: number) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.4 + rnd(seed, i * 5) * 0.6);
    g.fillStyle = cols[Math.floor(rnd(seed, i * 5 + 1) * cols.length)]!;
    const rr = r0 + rnd(seed, i * 5 + 2) * (r1 - r0);
    g.beginPath();
    g.ellipse(rnd(seed, i * 5 + 3) * w, rnd(seed, i * 5 + 4) * h, rr * 1.6, rr, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Himalayan rock walls: bands of grey, buff and rust-brown strata (v runs up the wall), fractures, lichen */
const rockTex = () => canvasTex("rock2", 1024, 1024, (g) => {
  g.fillStyle = "#8a8175"; g.fillRect(0, 0, 1024, 1024);
  // faint strata: thin beds of slightly different tone (v runs up the wall)
  let y = 0, i = 0;
  const cols = ["#9a8f7f", "#6f675c", "#8f8476", "#a89c8a", "#7e6f5e", "#5f584f", "#b0a28c", "#8a7258"];
  while (y < 1024) {
    const hh = 8 + rnd("bh", i) * 46;
    g.globalAlpha = 0.6 + rnd("ba", i) * 0.4;
    g.fillStyle = cols[Math.floor(rnd("bc", i) * cols.length)]!;
    g.fillRect(0, y, 1024, hh + 1);
    y += hh; i++;
  }
  g.globalAlpha = 1;
  dots(g, "rb", 1024, 1024, 900, ["#5f574d", "#a89d8c", "#6e665a", "#b3a894"], 5, 26, 0.22);
  dots(g, "rg", 1024, 1024, 22000, ["#4f483f", "#bdb3a2", "#3f3a33", "#cfc5b3"], 0.6, 2, 0.45);
  // joints and fractures across the beds, with shadowed edges
  for (let k = 0; k < 260; k++) {
    const x = rnd("fx", k) * 1024, y0 = rnd("fy", k) * 1024, l = 15 + rnd("fl", k) * 70;
    const dx = (rnd("fd", k) - 0.5) * 30;
    g.lineWidth = 0.8 + rnd("fw", k) * 2;
    g.strokeStyle = "rgba(28,22,16,0.55)";
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + dx, y0 + l); g.stroke();
    g.strokeStyle = "rgba(230,222,205,0.25)";
    g.beginPath(); g.moveTo(x + 2, y0); g.lineTo(x + dx + 2, y0 + l); g.stroke();
  }
  // lichen, iron stains and dark seepage
  dots(g, "lc", 1024, 1024, 300, ["#7d7f52", "#6a6c45", "#99916a"], 3, 12, 0.3);
  dots(g, "fe", 1024, 1024, 120, ["#8a5a36", "#9b6a40"], 8, 30, 0.12);
  for (let k = 0; k < 40; k++) {
    const x = rnd("sx", k) * 1024, y0 = rnd("sy", k) * 1024;
    const gr = g.createLinearGradient(0, y0, 0, y0 + 220);
    gr.addColorStop(0, "rgba(40,34,28,0.3)"); gr.addColorStop(1, "rgba(40,34,28,0)");
    g.fillStyle = gr; g.fillRect(x, y0, 5 + rnd("sw", k) * 16, 220);
  }
});
/** cast concrete in lifts: pour joints across the length (u), rain streaks, form-tie holes */
const liftTex = () => canvasTex("lift", 1024, 512, (g) => {
  g.fillStyle = "#b9b3a7"; g.fillRect(0, 0, 1024, 512);
  dots(g, "cg", 1024, 512, 9000, ["#8f897e", "#d2ccc0", "#7b766c"], 0.6, 2, 0.45);
  dots(g, "cb", 1024, 512, 120, ["#a39d92", "#c8c2b6"], 30, 110, 0.18);
  for (let k = 0; k < 4; k++) {
    g.fillStyle = "rgba(60,55,48,0.45)"; g.fillRect(k * 256, 0, 3, 512);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(k * 256 + 3, 0, 2, 512);
    for (let j = 0; j < 8; j++) { g.fillStyle = "rgba(50,46,40,0.5)"; g.beginPath(); g.arc(k * 256 + 128, 32 + j * 64, 3, 0, 7); g.fill(); }
  }
  for (let k = 0; k < 40; k++) {
    const y0 = rnd("ry", k) * 512, x0 = rnd("rx", k) * 1024;
    const gr = g.createLinearGradient(x0, 0, x0 - 260, 0);
    gr.addColorStop(0, "rgba(70,62,52,0.32)"); gr.addColorStop(1, "rgba(70,62,52,0)");
    g.fillStyle = gr; g.fillRect(x0 - 260, y0, 260, 3 + rnd("rw", k) * 8);
  }
});
/** formwork concrete: horizontal pour lifts every quarter, vertical panel joints, tie holes, rust and rain stains */
const formTex = () => canvasTex("form", 1024, 1024, (g) => {
  g.fillStyle = "#b3ada2"; g.fillRect(0, 0, 1024, 1024);
  dots(g, "fg", 1024, 1024, 14000, ["#8f897e", "#d0cabe", "#7b766c"], 0.6, 2, 0.45);
  dots(g, "fb", 1024, 1024, 160, ["#a29c91", "#c6c0b4", "#9a9388"], 30, 120, 0.2);
  for (let k = 0; k < 8; k++) {
    g.fillStyle = "rgba(55,50,44,0.5)"; g.fillRect(0, k * 128, 1024, 3);
    g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(0, k * 128 + 3, 1024, 2);
    for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(60,56,50,0.3)"; g.fillRect(i * 256 + (k % 2) * 128, k * 128, 2, 128); }
    for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(45,40,35,0.55)"; g.beginPath(); g.arc(64 + i * 128, k * 128 + 64, 4, 0, 7); g.fill(); }
  }
  for (let k = 0; k < 60; k++) {
    const x0 = rnd("frx", k) * 1024, y0 = rnd("fry", k) * 1024, l = 80 + rnd("frl", k) * 300;
    const gr = g.createLinearGradient(0, y0, 0, y0 + l);
    const rust = rnd("frc", k) > 0.7;
    gr.addColorStop(0, rust ? "rgba(130,80,40,0.35)" : "rgba(60,54,46,0.35)"); gr.addColorStop(1, "rgba(60,54,46,0)");
    g.fillStyle = gr; g.fillRect(x0, y0, 3 + rnd("frw", k) * 10, l);
  }
});
/** the green Chenab: emerald water with long flow streaks and a little foam */
const riverTex = () => canvasTex("river", 256, 1024, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, "#56786a"); gr.addColorStop(0.18, "#2a6455"); gr.addColorStop(0.5, "#1d5547"); gr.addColorStop(0.82, "#2a6455"); gr.addColorStop(1, "#56786a");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 160; i++) {
    g.globalAlpha = 0.12 + rnd("ws", i) * 0.25;
    g.fillStyle = rnd("wc", i) > 0.6 ? "#e8f4ee" : "#6fae98";
    g.fillRect(rnd("wx", i) * 256, rnd("wy", i) * 1024, 1 + rnd("ww", i) * 3, 40 + rnd("wh", i) * 200);
  }
  g.globalAlpha = 1;
  dots(g, "fm", 256, 1024, 90, ["#ffffff", "#dfeee8"], 2, 6, 0.4);
});
/** steel walkway grating */
const gratingTex = () => canvasTex("grating", 256, 256, (g) => {
  g.fillStyle = "#4b4d4f"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#8d9194";
  for (let i = 0; i < 256; i += 8) g.fillRect(i, 0, 3, 256);
  for (let j = 0; j < 256; j += 32) g.fillRect(0, j, 256, 2);
});

const matCache = new Map<string, THREE.Material>();
function mat<M extends THREE.Material>(key: string, make: () => M): M {
  const hit = matCache.get(key);
  if (hit) return hit as M;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (key: string, p: THREE.MeshStandardMaterialParameters, f?: Parameters<typeof finish>[1]) =>
  mat(key, () => (f ? finish(new THREE.MeshStandardMaterial(p), f) : new THREE.MeshStandardMaterial(p)));
const M = {
  /** the arch's red-orange paint, chipped and rust-streaked */
  arch: () => std("arch", { map: paintedIron("#b2532c", "chenab"), roughness: 0.55, metalness: 0.25 }, "paint"),
  /** grey primer on the bolted splice plates and fresh pieces */
  primer: () => std("primer", { map: paintedIron("#8c8f8a", "chprimer"), roughness: 0.6, metalness: 0.2 }, "paint"),
  /** the deck girder's grey paint */
  girder: () => std("girder", { map: paintedIron("#8f938f", "chgirder"), roughness: 0.55, metalness: 0.25 }, "paint"),
  bolt: () => std("bolt", { color: "#3d3b38", roughness: 0.5, metalness: 0.7 }),
  concrete: () => std("conc", { map: liftTex(), color: "#b4afa5", roughness: 0.92 }, "concrete"),
  tower: () => std("tower", { map: galvanised(), color: "#c9ccce", roughness: 0.45, metalness: 0.6 }),
  rope: () => std("rope", { color: "#2e3134", roughness: 0.4, metalness: 0.75 }),
  yellow: () => std("yellow", { map: paintedIron("#d9a82a", "chyel"), roughness: 0.55, metalness: 0.2 }, "paint"),
  jack: () => std("jack", { color: "#2c58a0", roughness: 0.35, metalness: 0.4 }, "paint"),
  chrome: () => std("chrome", { color: "#dfe3e8", roughness: 0.12, metalness: 1 }),
  hivis: () => std("hivis", { color: "#ff7a1a", roughness: 0.8 }),
  helmet: () => std("helmet", { color: "#f4f1e8", roughness: 0.4 }),
  red: () => mat("redlamp", () => new THREE.MeshStandardMaterial({ color: "#ff2a1a", emissive: "#ff2a1a", emissiveIntensity: 2.2 })),
  rail: () => std("railm", { color: "#6f6a64", roughness: 0.35, metalness: 0.85 }),
  slab: () => std("slab", { color: "#a8a398", roughness: 0.9 }),
  grating: () => std("grat", { map: gratingTex(), roughness: 0.6, metalness: 0.5 }),
  rock: () => mat("rockm", () => {
    const t = rockTex();
    return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.5, vertexColors: true, roughness: 0.95 });
  }),
  water: () => std("water", { map: riverTex(), color: "#8fb3a2", roughness: 0.5, metalness: 0, envMapIntensity: 0.4 }),
  boulder: () => std("bould", { map: rockTex(), roughness: 0.9 }),
  bark: () => std("bark", { color: "#5a4431", roughness: 0.95 }),
  pine: () => std("pine", { color: "#ffffff", roughness: 0.9 }),
  trousers: () => std("trous", { color: "#2f3542", roughness: 0.85 }),
  strap: () => std("strap", { color: "#1d1d1f", roughness: 0.7 }),
  skin: () => std("skin", { color: "#8d5a3b", roughness: 0.7 }),
  brass: () => std("brass", { color: "#b8913f", roughness: 0.3, metalness: 0.9 }),
  /** formed concrete of the foundations: lifts, panel joints, tie holes, stains (UVs in metres) */
  form: () => mat("form", () => {
    const t = formTex().clone();
    t.repeat.set(1 / 12, 1 / 12);
    t.needsUpdate = true;
    return finish(new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }), "concrete");
  }),
};

// ---- geometry helpers -------------------------------------------------------------------------------------------------

type P2 = [number, number];
/** a rounded rectangle, counter-clockwise */
function rrect(w: number, h: number, r: number, seg = 3): P2[] {
  const out: P2[] = [];
  const hw = w / 2 - r, hh = h / 2 - r;
  const cs: [number, number, number][] = [[hw, hh, 0], [-hw, hh, Math.PI / 2], [-hw, -hh, Math.PI], [hw, -hh, Math.PI * 1.5]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= seg; i++) { const a = a0 + (i / seg) * (Math.PI / 2); out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}
const ZV = new THREE.Vector3(0, 0, 1);
/** a profile swept along a path (a lofted member): profile x across the path (about z), y along the path's normal in
 * its vertical plane; `scale` per ring (a tapering pier); capped at both ends; faces turned outward */
function sweep(path: V3[], prof: P2[], scale?: (i: number) => [number, number], uScale = 6): THREE.BufferGeometry {
  const n = path.length, m = prof.length;
  const P = path.map((p) => new THREE.Vector3(...p));
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let per = 0;
  const perAt: number[] = [0];
  for (let j = 1; j <= m; j++) { const a = prof[j - 1]!, b = prof[j % m]!; per += Math.hypot(a[0] - b[0], a[1] - b[1]); perAt.push(per); }
  const rings: THREE.Vector3[][] = [];
  const Ts: THREE.Vector3[] = [];
  let len = 0;
  for (let i = 0; i < n; i++) {
    const T = P[Math.min(n - 1, i + 1)]!.clone().sub(P[Math.max(0, i - 1)]!).normalize();
    const U = new THREE.Vector3().crossVectors(ZV, T);
    if (U.lengthSq() < 1e-8) U.set(1, 0, 0);
    U.normalize();
    if (U.y < -1e-6) U.negate();
    const S = new THREE.Vector3().crossVectors(T, U).normalize();
    Ts.push(T);
    if (i > 0) len += P[i]!.distanceTo(P[i - 1]!);
    const [sx, sy] = scale ? scale(i) : [1, 1];
    const ring: THREE.Vector3[] = [];
    for (let j = 0; j <= m; j++) {
      const q = prof[j % m]!;
      const v = P[i]!.clone().addScaledVector(S, q[0] * sx).addScaledVector(U, q[1] * sy);
      ring.push(v);
      pos.push(v.x, v.y, v.z);
      uv.push(len / uScale, perAt[j]! / uScale);
    }
    rings.push(ring);
  }
  const tri = (a: number, b: number, c: number, out: THREE.Vector3) => {
    const A = new THREE.Vector3(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]);
    const B = new THREE.Vector3(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]);
    const C = new THREE.Vector3(pos[c * 3], pos[c * 3 + 1], pos[c * 3 + 2]);
    const nn = B.clone().sub(A).cross(C.clone().sub(A));
    if (nn.dot(out) >= 0) idx.push(a, b, c); else idx.push(a, c, b);
  };
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j, b = (i + 1) * (m + 1) + j, c = b + 1, d = a + 1;
      const out = rings[i]![j]!.clone().add(rings[i + 1]![j + 1]!).multiplyScalar(0.5).sub(P[i]!.clone().add(P[i + 1]!).multiplyScalar(0.5));
      tri(a, b, c, out); tri(a, c, d, out);
    }
  }
  for (const end of [0, n - 1]) {
    const base = pos.length / 3;
    const ctr = P[end]!;
    pos.push(ctr.x, ctr.y, ctr.z); uv.push(0.5, 0.5);
    for (let j = 0; j < m; j++) { const v = rings[end]![j]!; pos.push(v.x, v.y, v.z); uv.push(prof[j]![0] / uScale, prof[j]![1] / uScale); }
    const out = Ts[end]!.clone().multiplyScalar(end === 0 ? -1 : 1);
    for (let j = 0; j < m; j++) tri(base, base + 1 + j, base + 1 + ((j + 1) % m), out);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const merge = (gs: THREE.BufferGeometry[]) => (gs.length ? mergeBufferGeometries(gs) ?? new THREE.BufferGeometry() : new THREE.BufferGeometry());

/** unit members, each along +x from -0.5 to 0.5, 1 x 1 across: a rounded box section, a box, a cylinder, a hex bolt */
const unitBeam = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    const p = rrect(1, 1, 0.14, 2);
    s.moveTo(p[0]![0], p[0]![1]);
    p.slice(1).forEach((q) => s.lineTo(q[0], q[1]));
    s.closePath();
    g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5);
    g.rotateY(Math.PI / 2);
    return g;
  };
})();
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYLX = new THREE.CylinderGeometry(0.5, 0.5, 1, 12, 1).rotateZ(-Math.PI / 2);
const CYLX6 = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1).rotateZ(-Math.PI / 2);
const CYLY = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1);
const ICO = new THREE.IcosahedronGeometry(1, 1);
const SPH = new THREE.SphereGeometry(1, 12, 8);
const CAPS = new THREE.CapsuleGeometry(0.22, 1.05, 3, 8);

const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
/** a member from a to b, w wide (across) by h deep (toward `up`) */
function beam(a: V3, b: V3, w: number, h: number, up: V3 = [0, 1, 0]): THREE.Matrix4 {
  const A = v3(a), B = v3(b);
  const d = B.clone().sub(A);
  const L = Math.max(1e-4, d.length());
  d.divideScalar(L);
  const u = v3(up);
  u.addScaledVector(d, -u.dot(d));
  if (u.lengthSq() < 1e-6) { u.set(1, 0, 0); u.addScaledVector(d, -u.dot(d)); if (u.lengthSq() < 1e-6) { u.set(0, 0, 1); u.addScaledVector(d, -u.dot(d)); } }
  u.normalize();
  const s = new THREE.Vector3().crossVectors(d, u);
  const m = new THREE.Matrix4().makeBasis(d.multiplyScalar(L), u.multiplyScalar(h), s.multiplyScalar(w));
  m.setPosition(A.add(B).multiplyScalar(0.5));
  return m;
}
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const at = (p: V3, s: V3): THREE.Matrix4 => new THREE.Matrix4().compose(v3(p), new THREE.Quaternion(), v3(s));

const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat: material, mats, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const done = useRef<unknown>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m || done.current === mats) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    done.current = mats;
  });
  if (!mats.length) return null;
  return <instancedMesh key={mats.length} ref={ref} args={[geo, material, mats.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

/** a rope from a to b with a small sag, as straight pieces */
function ropeMats(a: V3, b: V3, d: number, out: THREE.Matrix4[], sag = 0.004, pieces = 6) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  let prev = a;
  for (let i = 1; i <= pieces; i++) {
    const u = i / pieces;
    const p: V3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * L * 4 * u * (1 - u), lerp(a[2], b[2], u)];
    out.push(beam(prev, p, d, d));
    prev = p;
  }
}

// ---- the half-arch --------------------------------------------------------------------------------------------------

const CHORD = rrect(1.5, 1.8, 0.2, 3);
const LINK = rrect(1.6, 0.6, 0.1, 2);
type Parts = { chords: THREE.BufferGeometry; members: THREE.Matrix4[]; light: THREE.Matrix4[]; plates: THREE.Matrix4[]; sleeves: THREE.Matrix4[]; bolts: THREE.Matrix4[] };

/** bolted splice sleeve and its bolt heads round a chord at point p (tangent T, normal U, lateral S) */
function splice(p: V3, x: number, out: Parts, w = 1.5, h = 1.8) {
  const T = tng(x), [nx, ny] = nrm(x), U: V3 = [nx, ny, 0];
  out.sleeves.push(beam(add(p, T, -0.6), add(p, T, 0.6), w + 0.16, h + 0.16, U));
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) for (const row of [-0.6, -0.2, 0.2, 0.6]) {
    const q = add(add(add(p, T, -0.45 + i * 0.225), U, row), [0, 0, 1], sd * ((w + 0.16) / 2));
    out.bolts.push(beam(q, add(q, [0, 0, 1], sd * 0.07), 0.09, 0.09));
  }
}

/** panels a..b of half h: the eight box chords (swept along the curve), the truss verticals and diagonals in each truss,
 * cross frames inside each rib, wind bracing between the ribs, gusset plates, and the bolted splices at the joints */
function halfParts(h: number, a: number, b: number): Parts {
  const out: Parts = { chords: new THREE.BufferGeometry(), members: [], light: [], plates: [], sleeves: [], bolts: [] };
  if (b <= a) return out;
  const geos: THREE.BufferGeometry[] = [];
  const sub = 4;
  const ks: number[] = [];
  for (let k = a; k < b; k++) for (let j = 0; j < sub; j++) ks.push(k + j / sub);
  ks.push(b);
  for (const r of [-1, 1]) {
    for (const c of [0, 1]) {
      for (const t of [-1, 1]) {
        let pts = ks.map((k) => nodePt(h, k, r, t, c));
        if (h > 0) pts = pts.reverse();
        geos.push(sweep(pts, CHORD));
      }
      let lp = ks.map((k) => nodePt(h, k, r, 0, c));
      if (h > 0) lp = lp.reverse();
      geos.push(sweep(lp, LINK));
    }
  }
  out.chords = merge(geos);
  geos.forEach((g) => g.dispose());
  const upAt = (k: number): V3 => { const [nx, ny] = nrm(h * nodeX(k)); return [nx, ny, 0]; };
  for (let k = a; k <= b; k++) {
    const x = h * nodeX(k);
    const own = k > a || a === 0; // this range draws node k's frame (the node a frame belongs to the range before)
    for (const r of [-1, 1]) {
      const inner = -r;
      if (own) {
        for (const t of [-1, 1]) {
          // vertical (radial) post
          out.members.push(beam(nodePt(h, k, r, t, 0.07), nodePt(h, k, r, t, 0.93), 1.0, 1.0, tng(x)));
          // gussets on both faces of the chords where the web members meet
          for (const c of [0, 1]) for (const f of [-1, 1]) {
            const sg = c === 0 ? 1 : -1;
            const p = add(add(nodePt(h, k, r, t, c), upAt(k), sg * 1.0), [0, 0, 1], f * 0.8);
            out.plates.push(beam(add(p, tng(x), -1.8), add(p, tng(x), 1.8), 0.07, 3.6, upAt(k)));
            // bolt rows where the post and the diagonals land on the plate, and along the chord
            for (let i = -3; i <= 3; i++) for (const row of [-0.55, 0.15, 0.75]) {
              const qq = add(add(add(p, tng(x), i * 0.48), upAt(k), sg * row), [0, 0, 1], f * 0.035);
              out.bolts.push(beam(qq, add(qq, [0, 0, 1], f * 0.07), 0.1, 0.1));
            }
          }
        }
        // cross frame inside the rib: an X between its two trusses
        out.light.push(beam(nodePt(h, k, r, -1, 0.1), nodePt(h, k, r, 1, 0.9), 0.45, 0.45));
        out.light.push(beam(nodePt(h, k, r, 1, 0.1), nodePt(h, k, r, -1, 0.9), 0.45, 0.45));
        // splice sleeves at the joints (not at the springing, not at the tip of a finished half)
        if (k > 0 && k < CH.N) for (const c of [0, 1]) for (const t of [-1, 1]) splice(nodePt(h, k, r, t, c), x, out);
      }
      if (r === -1 && own) {
        // struts between the ribs at the lower and upper chords
        for (const c of [0, 1]) out.members.push(beam(nodePt(h, k, -1, 1, c), nodePt(h, k, 1, -1, c), 1.0, 1.0, upAt(k)));
      }
      if (k < b) {
        for (const t of [-1, 1]) {
          const even = k % 2 === 0;
          out.members.push(beam(nodePt(h, k, r, t, even ? 0.06 : 0.94), nodePt(h, k + 1, r, t, even ? 0.94 : 0.06), 0.95, 0.95, [0, 0, 1]));
        }
        if (r === -1) {
          // wind bracing between the ribs: an X in each panel at both chord levels
          for (const c of [0, 1]) {
            out.members.push(beam(nodePt(h, k, -1, inner, c), nodePt(h, k + 1, 1, -inner, c), 0.95, 0.95, upAt(k + 0.5)));
            out.members.push(beam(nodePt(h, k, 1, -inner, c), nodePt(h, k + 1, -1, inner, c), 0.95, 0.95, upAt(k + 0.5)));
          }
        }
      }
    }
  }
  return out;
}

const HalfArch: React.FC<{ h: number; a: number; b: number; dx?: number; dy?: number }> = ({ h, a, b, dx = 0, dy = 0 }) => {
  const parts = useMemo(() => halfParts(h, a, b), [h, a, b]);
  useLayoutEffect(() => () => parts.chords.dispose(), [parts]);
  return (
    <group position={[h * dx, dy, 0]}>
      <mesh geometry={parts.chords} material={M.arch()} castShadow receiveShadow />
      <Inst geo={unitBeam()} mat={M.arch()} mats={parts.members} />
      <Inst geo={unitBeam()} mat={M.arch()} mats={parts.light} />
      <Inst geo={BOX} mat={M.arch()} mats={parts.plates} />
      <Inst geo={BOX} mat={M.primer()} mats={parts.sleeves} />
      <Inst geo={CYLX6} mat={M.bolt()} mats={parts.bolts} shadow={false} />
    </group>
  );
};

/** the crane's trolley height the hoist ropes rise to (the cable crane is its own model) */
export const HOIST_TOP = 412;
/** slings from lug points to a hook block, and the two falls of the hoist rope up to the trolley */
function slingMats(lugs: V3[], top: V3, rope: THREE.Matrix4[], blocks: THREE.Matrix4[], sheaves: THREE.Matrix4[]) {
  for (const l of lugs) ropeMats(l, add(top, [0, -0.9, 0]), 0.1, rope, 0, 1);
  blocks.push(beam(add(top, [0, -0.9, 0]), add(top, [0, 0.9, 0]), 0.9, 1.3, [1, 0, 0]));
  blocks.push(at(add(top, [0, -1.3, 0]), [0.5, 0.4, 0.5]));
  for (const e of [-0.32, 0.32]) {
    sheaves.push(beam(add(top, [-0.12, 1.4, e]), add(top, [0.12, 1.4, e]), 1.1, 1.1));
    rope.push(beam(add(top, [0, 1.95, e]), [top[0], HOIST_TOP, top[2] + e], 0.07, 0.07));
  }
}

/** the crown closure piece: a short panel of each rib (four hollow box chords with their link webs), end posts and
 * diagonals in both trusses, the cross frame and wind bracing, end flanges with rows of bolt heads on every chord
 * face, lifting lugs where the slings attach */
const CrownPiece: React.FC<{ dy: number; ropes: boolean }> = ({ dy, ropes }) => {
  const parts = useMemo(() => {
    const G = CH.closer - 0.02;
    const xs = [-G, -G / 2, 0, G / 2, G];
    const geos: THREE.BufferGeometry[] = [];
    const members: THREE.Matrix4[] = [], lugs: THREE.Matrix4[] = [], rope: THREE.Matrix4[] = [], flanges: THREE.Matrix4[] = [], bolts: THREE.Matrix4[] = [];
    const blocks: THREE.Matrix4[] = [], sheaves: THREE.Matrix4[] = [], gussets: THREE.Matrix4[] = [];
    for (const r of [-1, 1]) {
      for (const c of [0, 1]) {
        for (const t of [-1, 1]) {
          geos.push(sweep(xs.map((x) => archPt(x, r, t, c)), CHORD));
          for (const e of [-1, 1]) {
            // end flange plate on the chord's end face, its bolt heads round the edge
            const p = archPt(e * G, r, t, c);
            flanges.push(beam(add(p, [-e * 0.16, 0, 0]), p, 2.0, 2.3));
            for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) {
              bolts.push(beam(add(p, [-e * 0.2, sd * 1.0, -0.66 + i * 0.44]), add(p, [-e * 0.3, sd * 1.0, -0.66 + i * 0.44]), 0.11, 0.11));
              bolts.push(beam(add(p, [-e * 0.2, -0.72 + i * 0.48, sd * 0.85]), add(p, [-e * 0.3, -0.72 + i * 0.48, sd * 0.85]), 0.11, 0.11));
            }
          }
          // gussets where the end posts meet the chords
          for (const e of [-1, 1]) for (const f of [-1, 1]) {
            const q = add(archPt(e * (G - 0.9), r, t, c), [0, c === 0 ? 1.0 : -1.0, f * 0.8]);
            gussets.push(beam(add(q, [-1.0, 0, 0]), add(q, [1.0, 0, 0]), 0.07, 2.6));
            for (let i = -1; i <= 1; i++) bolts.push(beam(add(q, [i * 0.55, c === 0 ? 0.4 : -0.4, f * 0.035]), add(q, [i * 0.55, c === 0 ? 0.4 : -0.4, f * 0.1]), 0.1, 0.1));
          }
        }
        geos.push(sweep(xs.map((x) => archPt(x, r, 0, c)), LINK));
      }
      for (const t of [-1, 1]) {
        for (const e of [-1, 1]) members.push(beam(archPt(e * (G - 0.9), r, t, 0.08), archPt(e * (G - 0.9), r, t, 0.92), 0.95, 0.95));
        members.push(beam(archPt(-G + 0.9, r, t, 0.08), archPt(G - 0.9, r, t, 0.92), 0.85, 0.85, [0, 0, 1]));
        members.push(beam(archPt(-G + 0.9, r, t, 0.92), archPt(G - 0.9, r, t, 0.08), 0.85, 0.85, [0, 0, 1]));
      }
      members.push(beam(archPt(0, r, -1, 0.1), archPt(0, r, 1, 0.9), 0.5, 0.5));
      members.push(beam(archPt(0, r, 1, 0.1), archPt(0, r, -1, 0.9), 0.5, 0.5));
      const lugPts: V3[] = [];
      for (const t of [-1, 1]) for (const e of [-1, 1]) {
        const p = add(archPt(e * 1.6, r, t, 1), [0, 1.25, 0]);
        lugs.push(beam(add(p, [-0.45, 0, 0]), add(p, [0.45, 0, 0]), 0.1, 0.9));
        lugs.push(beam(add(p, [0, 0.35, -0.16]), add(p, [0, 0.35, 0.16]), 0.34, 0.34, [1, 0, 0]));
        lugPts.push(add(p, [0, 0.5, 0]));
      }
      if (ropes) slingMats(lugPts, add(archPt(0, r, 0, 1), [0, 8, 0]), rope, blocks, sheaves);
    }
    for (const c of [0, 1]) {
      members.push(beam(archPt(-G + 0.9, -1, 1, c), archPt(G - 0.9, 1, -1, c), 0.8, 0.8));
      members.push(beam(archPt(-G + 0.9, 1, -1, c), archPt(G - 0.9, -1, 1, c), 0.8, 0.8));
    }
    const chords = merge(geos);
    geos.forEach((g) => g.dispose());
    return { chords, members, lugs, rope, flanges, bolts, blocks, sheaves, gussets };
  }, [ropes]);
  useLayoutEffect(() => () => parts.chords.dispose(), [parts]);
  return (
    <group position={[0, dy, 0]}>
      <mesh geometry={parts.chords} material={M.arch()} castShadow receiveShadow />
      <Inst geo={unitBeam()} mat={M.arch()} mats={parts.members} />
      <Inst geo={BOX} mat={M.arch()} mats={parts.gussets} />
      <Inst geo={BOX} mat={M.primer()} mats={parts.flanges} />
      <Inst geo={CYLX6} mat={M.bolt()} mats={parts.bolts} shadow={false} />
      <Inst geo={BOX} mat={M.primer()} mats={parts.lugs} />
      <Inst geo={unitBeam()} mat={M.yellow()} mats={parts.blocks} />
      <Inst geo={CYLX} mat={M.bolt()} mats={parts.sheaves} />
      <Inst geo={CYLX} mat={M.rope()} mats={parts.rope} />
    </group>
  );
};

/** hoist slings, hook blocks and ropes over the panel being lowered into place at node k..k+1 of half h */
function hoistParts(h: number, k: number) {
  const rope: THREE.Matrix4[] = [], blocks: THREE.Matrix4[] = [], sheaves: THREE.Matrix4[] = [];
  for (const r of [-1, 1]) {
    const lugs: V3[] = [];
    for (const e of [0.15, 0.85]) for (const t of [-1, 1]) lugs.push(add(nodePt(h, k + e, r, t, 1), [0, 1.2, 0]));
    slingMats(lugs, add(nodePt(h, k + 0.5, r, 0, 1), [0, 12, 0]), rope, blocks, sheaves);
  }
  return { rope, blocks, sheaves };
}

const Hoist: React.FC<{ h: number; k: number }> = ({ h, k }) => {
  const p = useMemo(() => hoistParts(h, k), [h, k]);
  return (
    <group>
      <Inst geo={CYLX} mat={M.rope()} mats={p.rope} />
      <Inst geo={unitBeam()} mat={M.yellow()} mats={p.blocks} />
      <Inst geo={CYLX} mat={M.bolt()} mats={p.sheaves} />
    </group>
  );
};

/** a worker standing at q facing +x or -x (`face`): boots, trousers, hi-vis jacket, arms, harness, head and helmet */
function workerMats(q: V3, face: number, pose: number, out: Record<"legs" | "torso" | "arms" | "skin" | "helmet" | "strap" | "boots", THREE.Matrix4[]>) {
  const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), face > 0 ? 0 : Math.PI);
  const put = (list: THREE.Matrix4[], p: V3, s: V3, rot?: THREE.Euler) => {
    const local = new THREE.Vector3(...p).applyQuaternion(yaw);
    const qq = yaw.clone();
    if (rot) qq.multiply(new THREE.Quaternion().setFromEuler(rot));
    list.push(new THREE.Matrix4().compose(local.add(new THREE.Vector3(...q)), qq, new THREE.Vector3(...s)));
  };
  for (const e of [-1, 1]) {
    put(out.legs, [0, 0.47, e * 0.11], [1, 1, 1], new THREE.Euler(0, 0, e * pose * 0.15));
    put(out.boots, [0.05, 0.05, e * 0.11], [0.28, 0.1, 0.12]);
    put(out.arms, [0.04, 1.2, e * 0.27], [1, 1, 1], new THREE.Euler(e * 0.18, 0, -0.35 - pose * 0.5 * (e > 0 ? 1 : 0)));
  }
  put(out.torso, [0, 1.22, 0], [1, 1, 0.75]);
  for (const e of [-1, 1]) put(out.strap, [0.15, 1.25, e * 0.09], [0.03, 0.62, 0.05], new THREE.Euler(e * 0.25, 0, 0));
  put(out.strap, [0.15, 0.98, 0], [0.03, 0.06, 0.38]);
  put(out.skin, [0.02, 1.67, 0], [1, 1.1, 1]);
  put(out.helmet, [0.02, 1.72, 0], [1, 0.85, 1]);
}
const LEG = new THREE.CapsuleGeometry(0.085, 0.74, 3, 8);
const TORSO = new THREE.CapsuleGeometry(0.2, 0.42, 3, 10);
const ARM = new THREE.CapsuleGeometry(0.06, 0.52, 3, 6);
const HEAD = new THREE.SphereGeometry(0.11, 12, 8);
const HELMET = (() => { const g = new THREE.SphereGeometry(0.135, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2); return mergeBufferGeometries([g, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 14).translate(0, 0.005, 0)])!; })();

/** working platforms with railings, a hydraulic pack, a lamp and workers at the front of half h (node k) */
const TipPlatform: React.FC<{ h: number; k: number; dx: number }> = ({ h, k, dx }) => {
  const parts = useMemo(() => {
    const deck: THREE.Matrix4[] = [], posts: THREE.Matrix4[] = [], rails: THREE.Matrix4[] = [], packs: THREE.Matrix4[] = [], lamps: THREE.Matrix4[] = [], hangers: THREE.Matrix4[] = [];
    const w = { legs: [] as THREE.Matrix4[], torso: [] as THREE.Matrix4[], arms: [] as THREE.Matrix4[], skin: [] as THREE.Matrix4[], helmet: [] as THREE.Matrix4[], strap: [] as THREE.Matrix4[], boots: [] as THREE.Matrix4[] };
    const x0 = h * nodeX(k), x1 = h * nodeX(Math.max(0, k - 0.45));
    let n = 0;
    for (const r of [-1, 1]) {
      for (const c of [0, 1]) {
        const lift = c === 0 ? -2.6 : 1.35;
        const p0 = add(archPt(x0, r, 0, c), [h * 1.2, lift, 0]), p1 = add(archPt(x1, r, 0, c), [0, lift, 0]);
        const wd = 6.2;
        deck.push(beam(p0, p1, wd, 0.16, [0, 1, 0]));
        if (c === 0) for (const e of [-1, 1]) for (const u of [0.1, 0.9]) {
          const q: V3 = [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), p0[2] + e * 2.0];
          hangers.push(beam(q, add(q, [0, 2.3, 0]), 0.14, 0.14));
        }
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const nPost = Math.max(2, Math.round(len / 1.6));
        for (const e of [-1, 1]) {
          for (let i = 0; i <= nPost; i++) {
            const q = add([lerp(p0[0], p1[0], i / nPost), lerp(p0[1], p1[1], i / nPost), p0[2]], [0, 0, e * (wd / 2 - 0.05)]);
            posts.push(beam(q, add(q, [0, 1.1, 0]), 0.06, 0.06));
          }
          for (const hh of [0.55, 1.1]) rails.push(beam(add(p0, [0, hh, e * (wd / 2 - 0.05)]), add(p1, [0, hh, e * (wd / 2 - 0.05)]), 0.05, 0.05));
          rails.push(beam(add(p0, [0, 0.1, e * (wd / 2 - 0.05)]), add(p1, [0, 0.1, e * (wd / 2 - 0.05)]), 0.03, 0.18));
        }
        for (let i = 0; i <= 3; i++) {
          const q = add(p0, [0, 0, -wd / 2 + (i * wd) / 3]);
          posts.push(beam(q, add(q, [0, 1.1, 0]), 0.06, 0.06));
        }
        rails.push(beam(add(p0, [0, 1.1, -wd / 2]), add(p0, [0, 1.1, wd / 2]), 0.05, 0.05));
        rails.push(beam(add(p0, [0, 0.55, -wd / 2]), add(p0, [0, 0.55, wd / 2]), 0.05, 0.05));
        if (c === 1) {
          packs.push(beam(add(p1, [h * 1.4, 0.5, -r * 2.0]), add(p1, [h * 2.6, 0.5, -r * 2.0]), 0.8, 0.95));
          lamps.push(at(add(p0, [0, 1.25, r * 3.05]), [0.12, 0.12, 0.12]));
        }
        for (const wk of [0, 1]) {
          const u = 0.3 + wk * 0.38, zz = (wk ? 1.4 : -0.9) * r;
          workerMats([lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + 0.08, p0[2] + zz], wk ? -h : h, (n++ % 3) / 2, w);
        }
      }
    }
    return { deck, posts, rails, packs, lamps, hangers, w };
  }, [h, k]);
  return (
    <group position={[h * dx, 0, 0]}>
      <Inst geo={unitBeam()} mat={M.grating()} mats={parts.deck} />
      <Inst geo={BOX} mat={M.yellow()} mats={parts.posts} shadow={false} />
      <Inst geo={CYLX} mat={M.yellow()} mats={parts.rails} shadow={false} />
      <Inst geo={CYLX} mat={M.yellow()} mats={parts.hangers} />
      <Inst geo={unitBeam()} mat={M.yellow()} mats={parts.packs} />
      <Inst geo={SPH} mat={M.red()} mats={parts.lamps} shadow={false} />
      <Inst geo={LEG} mat={M.trousers()} mats={parts.w.legs} />
      <Inst geo={BOX} mat={M.bolt()} mats={parts.w.boots} />
      <Inst geo={TORSO} mat={M.hivis()} mats={parts.w.torso} />
      <Inst geo={ARM} mat={M.hivis()} mats={parts.w.arms} />
      <Inst geo={BOX} mat={M.strap()} mats={parts.w.strap} shadow={false} />
      <Inst geo={HEAD} mat={M.skin()} mats={parts.w.skin} />
      <Inst geo={HELMET} mat={M.helmet()} mats={parts.w.helmet} />
    </group>
  );
};

/** the hydraulic jacks at the crown, one on the outer face of every chord: a stiffened bracket plate bolted to each
 * tip's chord, the jack body (flanged base, end caps, hose fittings) on the west bracket, the polished ram out by the
 * arms' opening, a spacer with a bearing pad from the east bracket; bolted bearing plates on every tip face */
const CrownJacks: React.FC<{ dx: number; ext: number }> = ({ dx, ext }) => {
  const parts = useMemo(() => {
    const brk: THREE.Matrix4[] = [], body: THREE.Matrix4[] = [], ram: THREE.Matrix4[] = [], spacer: THREE.Matrix4[] = [], rings: THREE.Matrix4[] = [], hose: THREE.Matrix4[] = [];
    const plates: THREE.Matrix4[] = [], bolts: THREE.Matrix4[] = [], fittings: THREE.Matrix4[] = [];
    const xL = -CH.gap - dx, xR = CH.gap + dx;
    for (const r of [-1, 1]) for (const t of [-1, 1]) for (const c of [0, 1]) {
      const p = archPt(0, r, t, c);
      const zf = p[2] + t * 0.75, z = p[2] + t * 1.35, y = p[1];
      for (const [x0, x1] of [[xL - 2.4, xL], [xR, xR + 2.4]] as [number, number][]) {
        // bracket plate bolted on the chord's side face, a bearing block and stiffeners on it
        brk.push(beam([x0, y, zf + t * 0.04], [x1, y, zf + t * 0.04], 0.08, 1.7));
        brk.push(beam([x0 + (x1 > 0 ? 0 : 1.0), y, z], [x1 - (x1 > 0 ? 1.0 : 0), y, z], 1.1, 1.5));
        for (const sy of [-0.6, 0.6]) brk.push(beam([lerp(x0, x1, 0.5), y + sy, zf + t * 0.1], [lerp(x0, x1, 0.5), y + sy, z + t * 0.5], 0.06, 0.06 + 0.3));
        for (let i = 0; i < 5; i++) for (const sy of [-0.7, 0.7]) {
          const q: V3 = [x0 + 0.2 + i * 0.5, y + sy, zf + t * 0.08];
          bolts.push(beam(q, add(q, [0, 0, t * 0.08]), 0.1, 0.1));
        }
      }
      // bearing plates on the tip faces (where the closure piece bears), bolted round the edge
      for (const [xf, e] of [[xL, 1], [xR, -1]] as [number, number][]) {
        plates.push(beam([xf, y, p[2]], [xf + e * 0.12, y, p[2]], 2.0, 2.3));
        for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) bolts.push(beam([xf + e * 0.12, y + sd * 1.0, p[2] - 0.66 + i * 0.44], [xf + e * 0.2, y + sd * 1.0, p[2] - 0.66 + i * 0.44], 0.1, 0.1));
      }
      const b0 = xL - 0.2, b1 = b0 + 2.3;
      rings.push(beam([b0 - 0.1, y, z], [b0 + 0.08, y, z], 1.0, 1.0));
      body.push(beam([b0, y, z], [b1, y, z], 0.74, 0.74));
      rings.push(beam([b0 + 0.25, y, z], [b0 + 0.4, y, z], 0.84, 0.84));
      rings.push(beam([b1 - 0.18, y, z], [b1, y, z], 0.84, 0.84));
      for (const fx of [b0 + 0.6, b1 - 0.5]) {
        fittings.push(beam([fx, y + 0.35, z], [fx, y + 0.6, z], 0.14, 0.14));
        fittings.push(beam([fx, y + 0.6, z], [fx + 0.18, y + 0.6, z], 0.12, 0.12));
        hose.push(beam([fx + 0.18, y + 0.6, z], [fx - 1.2, y + (c === 0 ? -2.4 : 1.4), z + t * 0.6], 0.07, 0.07));
      }
      const r0 = b1, r1 = xR + 0.2 - 2.0;
      ram.push(beam([r0, y, z], [Math.max(r0 + 0.08, r1), y, z], 0.44, 0.44));
      spacer.push(beam([r1, y, z], [xR + 0.2, y, z], 0.55, 0.55));
      spacer.push(beam([r1 - 0.08, y, z], [r1 + 0.08, y, z], 0.95, 0.95));
    }
    void ext;
    return { brk, body, ram, spacer, rings, hose, plates, bolts, fittings };
  }, [dx, ext]);
  return (
    <group>
      <Inst geo={unitBeam()} mat={M.yellow()} mats={parts.brk} />
      <Inst geo={BOX} mat={M.primer()} mats={parts.plates} />
      <Inst geo={CYLX6} mat={M.bolt()} mats={parts.bolts} shadow={false} />
      <Inst geo={CYLX} mat={M.jack()} mats={parts.body} />
      <Inst geo={CYLX} mat={M.bolt()} mats={parts.rings} />
      <Inst geo={CYLX} mat={M.chrome()} mats={parts.ram} />
      <Inst geo={CYLX} mat={M.brass()} mats={parts.fittings} shadow={false} />
      <Inst geo={unitBeam()} mat={M.yellow()} mats={parts.spacer} />
      <Inst geo={CYLX} mat={M.rope()} mats={parts.hose} shadow={false} />
    </group>
  );
};

// ---- foundations, piers, towers, stays ------------------------------------------------------------------------------

/** the skewback of the west springing (the east one is its mirror): a stepped concrete block cut into the cliff (a
 * wide plinth, the main block with its face square to the arch, a stepped back), the end pier standing on its top */
const skewShapes = (() => {
  let s: { main: THREE.Shape; plinth: THREE.Shape; back: THREE.Shape } | null = null;
  const shape = (pts: P2[]) => {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0]![0], pts[0]![1]);
    pts.slice(1).forEach((p) => sh.lineTo(p[0], p[1]));
    sh.closePath();
    return sh;
  };
  return () => {
    if (s) return s;
    const x = -CH.L, [nx, ny] = nrm(x);
    const S0: P2 = [x, yB(x)];
    const A: P2 = [S0[0] - nx * 5, S0[1] - ny * 5];
    const B: P2 = [S0[0] + nx * (CH.dSpring + 5), S0[1] + ny * (CH.dSpring + 5)];
    s = {
      main: shape([A, B, [B[0] - 2, 216], [-282, 216], [-282, 160], [A[0] + 4, 160]]),
      plinth: shape([[A[0] + 9, 150], [A[0] + 9, A[1] - 7], [A[0] + 3, A[1] - 7], [A[0] + 3, A[1] - 13], [-300, A[1] - 13], [-300, 150]]),
      back: shape([[-282, 160], [-282, 222], [-296, 222], [-296, 212], [-306, 212], [-306, 160]]),
    };
    return s;
  };
})();
const Skewback: React.FC<{ h: number }> = ({ h }) => {
  const geos = useMemo(() => {
    const sh = skewShapes();
    return [bevelExtrude(sh.main, 60, 0.5, 2), bevelExtrude(sh.plinth, 74, 0.5, 2), bevelExtrude(sh.back, 52, 0.5, 2)];
  }, []);
  const parts = useMemo(() => {
    const plates: THREE.Matrix4[] = [], seats: THREE.Matrix4[] = [], bolts: THREE.Matrix4[] = [];
    const x = -CH.L, T = tng(x), [nx, ny] = nrm(x), U: V3 = [nx, ny, 0];
    for (const r of [-1, 1]) {
      // a raised concrete seat under each rib
      const m = archPt(x, r, 0, 0.5);
      seats.push(beam(add(m, T, -1.6), add(m, T, 0.15), 6.8, CH.dSpring + 4.5, U));
      for (const t of [-1, 1]) for (const c of [0, 1]) {
        // the steel bearing where each chord lands: a thick base plate, a shoe, anchor bolt heads
        const p = archPt(x, r, t, c);
        plates.push(beam(add(p, T, 0.15), add(p, T, 0.45), 2.8, 3.1, U));
        plates.push(beam(add(p, T, 0.45), add(p, T, 1.2), 1.9, 2.2, U));
        for (const a of [-1.1, 1.1]) for (const b of [-1.2, 1.2]) {
          const q = add(add(add(p, T, 0.45), U, a), [0, 0, b]);
          bolts.push(beam(q, add(q, T, 0.18), 0.18, 0.18));
        }
      }
    }
    return { plates, seats, bolts };
  }, []);
  return (
    <group>
      <group scale={[h < 0 ? 1 : -1, 1, 1]}>
        {geos.map((g, i) => <mesh key={i} geometry={g} material={M.form()} castShadow receiveShadow />)}
      </group>
      <group scale={[h < 0 ? 1 : -1, 1, 1]}>
        <Inst geo={unitBeam()} mat={M.form()} mats={parts.seats} />
        <Inst geo={BOX} mat={M.primer()} mats={parts.plates} />
        <Inst geo={CYLX6} mat={M.bolt()} mats={parts.bolts} shadow={false} />
      </group>
    </group>
  );
};

/** a concrete pier: a tapering rounded-rectangle shaft from its footing to the deck, a cap with two bearings */
const ConcretePier: React.FC<{ x: number }> = ({ x }) => {
  const parts = useMemo(() => {
    const y0 = Math.abs(x) === CH.endPier ? 216 : chenabGround(x, 0) - 3;
    const top = CH.soffit - 2.6;
    const H = top - y0;
    const n = 12;
    const path: V3[] = Array.from({ length: n + 1 }, (_, i) => [x, y0 + (H * i) / n, 0]);
    const k0 = 1 + H / 260;
    const shaft = sweep(path, rrect(12, 7, 1.4, 3), (i) => [lerp(k0, 1, i / n), lerp(k0, 1, i / n)], 16);
    return { shaft, y0, top };
  }, [x]);
  useLayoutEffect(() => () => parts.shaft.dispose(), [parts]);
  const cap = useMemo(() => (Math.abs(x) === CH.endPier ? bevelBox(15, 2.6, 21) : bevelBox(8.5, 2.6, 15)), [x]);
  const footing = useMemo(() => bevelBox(18, 6, 22), []);
  return (
    <group>
      <mesh geometry={parts.shaft} material={M.concrete()} castShadow receiveShadow />
      <mesh position={[x, parts.top + 1.3, 0]} geometry={cap} material={M.concrete()} castShadow receiveShadow />
      {Math.abs(x) !== CH.endPier && <mesh position={[x, parts.y0 + 1, 0]} geometry={footing} material={M.concrete()} castShadow receiveShadow />}
    </group>
  );
};
const bevelBox = (w: number, hh: number, d: number) => {
  const s = new THREE.Shape();
  const p = rrect(w, hh, Math.min(w, hh) * 0.08, 2);
  s.moveTo(p[0]![0], p[0]![1]);
  p.slice(1).forEach((q) => s.lineTo(q[0], q[1]));
  return bevelExtrude(s, d, Math.min(0.4, d * 0.04), 2);
};

/** a steel box pier of the Kauri viaduct: shaft with splice bands every 11 m and stiffeners, a footing and a cap */
function steelPierMats(x: number, out: { shaft: THREE.Matrix4[]; bands: THREE.Matrix4[]; foot: THREE.Matrix4[] }) {
  const y0 = chenabGround(x, 0) - 2, top = CH.soffit - 2.2;
  out.shaft.push(beam([x, y0, 0], [x, top, 0], 8, 5, [1, 0, 0]));
  for (let y = y0 + 11; y < top - 2; y += 11) out.bands.push(beam([x, y, 0], [x, y + 0.7, 0], 8.3, 5.3, [1, 0, 0]));
  for (const e of [-1, 1]) for (const f of [-1.2, 1.2]) out.bands.push(beam([x + e * 2.55, y0, f], [x + e * 2.55, top, f], 0.35, 0.18, [1, 0, 0]));
  out.foot.push(at([x, y0 + 1.5, 0], [12, 5, 14]));
  out.shaft.push(beam([x, top, 0], [x, top + 2.2, 0], 12.5, 4.2, [1, 0, 0]));
}

/** a lattice pier on the arch at x: two legs (one on each rib), each two posts laced together, X-braced to each
 * other, on pedestals across each rib's upper chords, a cap under the deck */
function archPierMats(x: number, out: { posts: THREE.Matrix4[]; lace: THREE.Matrix4[]; caps: THREE.Matrix4[] }) {
  const b = footBase(Math.abs(x)), xb = Math.sign(x) * b;
  const capY = CH.soffit - 2.2;
  const foot = (r: number): V3 => add(archPt(xb, r, 0, 1), [0, 0.65, 0]);
  const fy = foot(1)[1];
  for (const r of [-1, 1]) out.caps.push(beam(add(foot(r), [-3.2, 0.5, 0]), add(foot(r), [3.2, 0.5, 0]), 4.4, 1.2));
  const y0 = fy + 1.1;
  const H = capY - y0;
  if (H < 7) {
    for (const r of [-1, 1]) for (const e of [-1.4, 1.4]) out.posts.push(beam([x + e, y0, r * zc(xb)], [x + e, capY, r * 4.2], 1.3, 1.3, [1, 0, 0]));
  } else {
    const zAt = (y: number) => lerp(zc(xb), 4.2, (y - y0) / H);
    const xw = (y: number) => lerp(3.0, 2.2, (y - y0) / H);
    for (const r of [-1, 1]) for (const e of [-1, 1]) out.posts.push(beam([x + e * xw(y0), y0, r * zAt(y0)], [x + e * xw(capY), capY, r * zAt(capY)], 1.5, 1.5, [1, 0, 0]));
    const levels = Math.max(1, Math.round(H / 11));
    for (let i = 0; i <= levels; i++) {
      const ya = y0 + (H * i) / levels;
      for (const e of [-1, 1]) out.lace.push(beam([x + e * xw(ya), ya, -zAt(ya)], [x + e * xw(ya), ya, zAt(ya)], 0.8, 0.8));
      if (i === levels) break;
      const yb = y0 + (H * (i + 1)) / levels;
      for (const e of [-1, 1]) {
        out.lace.push(beam([x + e * xw(ya), ya, -zAt(ya)], [x + e * xw(yb), yb, zAt(yb)], 0.65, 0.65));
        out.lace.push(beam([x + e * xw(ya), ya, zAt(ya)], [x + e * xw(yb), yb, -zAt(yb)], 0.65, 0.65));
      }
      // lacing between the two posts of each leg
      for (const r of [-1, 1]) {
        const ym = (ya + yb) / 2;
        out.lace.push(beam([x - xw(ya), ya, r * zAt(ya)], [x + xw(ym), ym, r * zAt(ym)], 0.45, 0.45));
        out.lace.push(beam([x + xw(ym), ym, r * zAt(ym)], [x - xw(yb), yb, r * zAt(yb)], 0.45, 0.45));
        out.lace.push(beam([x - xw(ya), ya, r * zAt(ya)], [x + xw(ya), ya, r * zAt(ya)], 0.45, 0.45));
      }
    }
  }
  out.caps.push(beam([x, capY + 1.1, -6.6], [x, capY + 1.1, 6.6], 4.4, 2.2, [0, 1, 0]));
  // knee braces from the posts out to the cap ends, under the deck truss
  if (H >= 7) for (const r of [-1, 1]) for (const e of [-1, 1]) out.lace.push(beam([x + e * 2.2, capY - 6, r * 4.4], [x + e * 0.6, capY, r * 6.4], 0.5, 0.5));
}

/** the temporary stay tower on the end pier of side h, a heavy square lattice: four built-up legs tapering up, struts
 * and X bracing on every face, splice plates at every section joint, a base grillage bolted to the pier cap, a cable
 * head of two saddle beams with sheaves between cheek plates, a top platform with railings, a caged ladder with rest
 * platforms; its red light */
function towerMats(h: number) {
  const legs: THREE.Matrix4[] = [], brace: THREE.Matrix4[] = [], head: THREE.Matrix4[] = [], sheaves: THREE.Matrix4[] = [], lamps: THREE.Matrix4[] = [], rungs: THREE.Matrix4[] = [];
  const plates: THREE.Matrix4[] = [], grate: THREE.Matrix4[] = [], bolts: THREE.Matrix4[] = [];
  const x = h * CH.endPier, y0 = CH.soffit + 1.2, y1 = y0 + CH.towerH;
  const hx = (y: number) => lerp(6.2, 3.6, (y - y0) / CH.towerH), hz = (y: number) => lerp(9.4, 8.2, (y - y0) / CH.towerH);
  const P = (ex: number, ez: number, y: number): V3 => [x + ex * hx(y), y, ez * hz(y)];
  for (const ex of [-1, 1]) for (const ez of [-1, 1]) {
    legs.push(beam(P(ex, ez, y0), P(ex, ez, y1), 1.6, 1.6, [1, 0, 0]));
    // base plate with anchor bolts on the grillage
    const b = P(ex, ez, y0);
    plates.push(at(add(b, [0, 0.1, 0]), [2.8, 0.2, 2.8]));
    for (const a of [-1, 1]) for (const c of [-1, 1]) bolts.push(beam(add(b, [a * 1.1, 0.2, c * 1.1]), add(b, [a * 1.1, 0.45, c * 1.1]), 0.16, 0.16));
  }
  const lv = 12;
  for (let i = 0; i <= lv; i++) {
    const ya = y0 + (CH.towerH * i) / lv, yb = y0 + (CH.towerH * (i + 1)) / lv;
    for (const e of [-1, 1]) {
      brace.push(beam(P(e, -1, ya), P(e, 1, ya), 0.6, 0.6));
      brace.push(beam(P(-1, e, ya), P(1, e, ya), 0.6, 0.6));
    }
    if (i > 0 && i < lv) for (const ex of [-1, 1]) for (const ez of [-1, 1]) plates.push(beam(add(P(ex, ez, ya), [0, -0.5, 0]), add(P(ex, ez, ya), [0, 0.5, 0]), 1.9, 1.9, [1, 0, 0]));
    if (i === lv) break;
    for (const e of [-1, 1]) {
      brace.push(beam(P(e, -1, ya), P(e, 1, yb), 0.42, 0.42));
      brace.push(beam(P(e, 1, ya), P(e, -1, yb), 0.42, 0.42));
      brace.push(beam(P(-1, e, ya), P(1, e, yb), 0.42, 0.42));
      brace.push(beam(P(1, e, ya), P(-1, e, yb), 0.42, 0.42));
    }
    // plan bracing every third level
    if (i % 3 === 0) { brace.push(beam(P(-1, -1, ya), P(1, 1, ya), 0.4, 0.4)); brace.push(beam(P(1, -1, ya), P(-1, 1, ya), 0.4, 0.4)); }
  }
  // base grillage on the pier cap
  for (const ez of [-1, 1]) head.push(beam([x - 7.2, y0 - 0.6, ez * hz(y0)], [x + 7.2, y0 - 0.6, ez * hz(y0)], 1.2, 1.2));
  for (const ex of [-1, 1]) head.push(beam([x + ex * hx(y0), y0 - 0.6, -10.4], [x + ex * hx(y0), y0 - 0.6, 10.4], 1.2, 1.2));
  // the cable head: per rib a saddle beam between two cheek plates on a frame across the tower top
  for (const ez of [-1, 1]) head.push(beam(P(-1, ez, y1), P(1, ez, y1), 1.4, 1.4));
  for (const ex of [-1, 1]) head.push(beam([x + ex * hx(y1), y1 + 0.2, -11.8], [x + ex * hx(y1), y1 + 0.2, 11.8], 1.4, 1.6));
  for (const r of [-1, 1]) {
    head.push(beam([x, y1 + 1.5, r * 2.6], [x, y1 + 1.5, r * 11.4], 2.2, 1.4));
    for (const e of [-1, 1]) head.push(beam([x + e * 1.15, y1 + 2.6, r * 2.6], [x + e * 1.15, y1 + 2.6, r * 11.4], 0.12, 3.6));
    for (let j = 0; j < 5; j++) {
      const z = r * (3.5 + j * 1.7);
      sheaves.push(beam([x, y1 + 2.9, z - 0.3], [x, y1 + 2.9, z + 0.3], 2.3, 2.3, [1, 0, 0]));
      sheaves.push(beam([x, y1 + 2.9, z - 0.45], [x, y1 + 2.9, z + 0.45], 0.35, 0.35, [1, 0, 0]));
    }
  }
  // top platform with railings
  grate.push(at([x, y1 + 0.75, 0], [2 * hx(y1) + 3, 0.12, 2 * hz(y1) + 3]));
  for (const ex of [-1, 1]) for (const ez of [-1, 1]) {
    const c: V3 = [x + ex * (hx(y1) + 1.5), y1 + 0.8, ez * (hz(y1) + 1.5)];
    rungs.push(beam(c, add(c, [0, 1.1, 0]), 0.08, 0.08));
  }
  for (const ex of [-1, 1]) rungs.push(beam([x + ex * (hx(y1) + 1.5), y1 + 1.9, -(hz(y1) + 1.5)], [x + ex * (hx(y1) + 1.5), y1 + 1.9, hz(y1) + 1.5], 0.06, 0.06));
  for (const ez of [-1, 1]) rungs.push(beam([x - (hx(y1) + 1.5), y1 + 1.9, ez * (hz(y1) + 1.5)], [x + hx(y1) + 1.5, y1 + 1.9, ez * (hz(y1) + 1.5)], 0.06, 0.06));
  lamps.push(at([x, y1 + 5.0, 0], [0.9, 0.9, 0.9]));
  // caged ladder up the outside face, rest platforms every 25 m
  const lx = (y: number) => x + h * (hx(y) + 0.9);
  for (let y = y0 + 0.4; y < y1; y += 0.4) rungs.push(beam([lx(y), y, -0.4], [lx(y), y, 0.4], 0.05, 0.05));
  for (const e of [-0.4, 0.4]) rungs.push(beam([lx(y0), y0, e], [lx(y1), y1, e], 0.09, 0.09));
  for (let y = y0 + 2.5; y < y1; y += 1.2) {
    rungs.push(beam([lx(y) + h * 0.8, y, -0.45], [lx(y) + h * 0.8, y, 0.45], 0.04, 0.04));
    for (const e of [-0.45, 0.45]) rungs.push(beam([lx(y), y, e], [lx(y) + h * 0.8, y, e], 0.04, 0.04));
  }
  for (const e of [-0.45, 0.45, 0]) rungs.push(beam([lx(y0 + 2.5) + h * (e === 0 ? 0.8 : 0.8), y0 + 2.5, e === 0 ? 0 : e], [lx(y1) + h * 0.8, y1, e === 0 ? 0 : e], 0.04, 0.04));
  for (let y = y0 + 25; y < y1 - 5; y += 25) grate.push(at([lx(y) - h * 0.2, y, 0], [2.6, 0.1, 2.6]));
  return { legs, brace, head, sheaves, lamps, rungs, plates, grate, bolts };
}
/** the nodes of each half-arch tied back by a forward stay (one per rib each) */
export const STAY_NODES = [6, 10, 13, 16, 19];

/** the tower top's saddle point for the j-th stay of rib r on side h */
const saddle = (h: number, r: number, j: number): V3 => [h * CH.endPier, CH.soffit + 1.2 + CH.towerH + 4.0, r * (3.5 + j * 1.7)];
/** the back-stay anchor blocks: one per rib on each bank, set into a bench cut in the slope */
const ANCHOR_D = 150;
export const anchorBase = (h: number) => profile(CH.endPier + ANCHOR_D, h) - 1;
const anchorAt = (h: number, r: number): V3 => [h * (CH.endPier + ANCHOR_D), anchorBase(h), r * 18];
/** the anchor head on the block's face for back-stay j */
const anchorHead = (h: number, r: number, j: number): V3 => {
  const a = anchorAt(h, r);
  return [a[0] - h * 8.2, a[1] + 3 + (j % 2) * 1.6, a[2] + (j - 2) * 1.8];
};

/** each stay runs from its node bracket on the arm over its sheave on the tower head down to its anchor head */
const Stays: React.FC<{ h: number; built: number; stays: number }> = ({ h, built, stays }) => {
  const parts = useMemo(() => {
    const t = towerMats(h);
    const fore: THREE.Matrix4[] = [], back: THREE.Matrix4[] = [], blocks: THREE.Matrix4[] = [], brackets: THREE.Matrix4[] = [], heads: THREE.Matrix4[] = [];
    STAY_NODES.forEach((k, j) => {
      if (k > built || stays * STAY_NODES.length <= j) return;
      for (const r of [-1, 1]) {
        const p = add(nodePt(h, k, r, 0, 1), [0, 1.3, 0]);
        brackets.push(at(add(p, [0, -0.5, 0]), [2.6, 1.2, 2.2]));
        brackets.push(beam(add(p, [0, 0.1, -1.0]), add(p, [0, 0.1, 1.0]), 0.5, 0.5));
        const sd = add(saddle(h, r, j), [0, 1.1, 0]);
        ropeMats(sd, p, 0.75, fore, 0.003, 8);
        const ah = anchorHead(h, r, j);
        ropeMats(sd, ah, 0.75, back, 0.002, 8);
        heads.push(beam(ah, add(ah, [-h * 0.9, 0, 0]), 0.9, 0.9));
        heads.push(beam(add(ah, [-h * 0.9, 0, 0]), add(ah, [-h * 1.3, 0, 0]), 1.25, 1.25));
      }
    });
    for (const r of [-1, 1]) {
      const a = anchorAt(h, r);
      blocks.push(at(add(a, [0, 1.5, 0]), [16, 9, 13]));
      blocks.push(at(add(a, [-h * 7.6, 3.6, 0]), [1.2, 5.2, 10.5]));
    }
    return { ...t, fore, back, blocks, brackets, heads };
  }, [h, built, stays]);
  return (
    <group>
      <Inst geo={unitBeam()} mat={M.tower()} mats={parts.legs} />
      <Inst geo={unitBeam()} mat={M.tower()} mats={parts.brace} />
      <Inst geo={BOX} mat={M.tower()} mats={parts.plates} />
      <Inst geo={CYLX6} mat={M.bolt()} mats={parts.bolts} shadow={false} />
      <Inst geo={unitBeam()} mat={M.yellow()} mats={parts.head} />
      <Inst geo={BOX} mat={M.grating()} mats={parts.grate} />
      <Inst geo={CYLX} mat={M.bolt()} mats={parts.sheaves} />
      <Inst geo={SPH} mat={M.red()} mats={parts.lamps} shadow={false} />
      <Inst geo={CYLX} mat={M.yellow()} mats={parts.rungs} shadow={false} />
      <Inst geo={CYLX} mat={M.rope()} mats={parts.fore} />
      <Inst geo={CYLX} mat={M.rope()} mats={parts.back} />
      <Inst geo={BOX} mat={M.form()} mats={parts.blocks} />
      <Inst geo={CYLX} mat={M.bolt()} mats={parts.heads} />
      <Inst geo={unitBeam()} mat={M.yellow()} mats={parts.brackets} />
    </group>
  );
};

// ---- the deck ------------------------------------------------------------------------------------------------------------

/** one length of the deck from x0 to x1: two Warren side trusses (box chords, diagonals, verticals, gussets) 6 m deep
 * at z = +-4.6, cross girders and plan bracing at the bottom chords, the steel deck plate on top with its edge
 * girders, the track slab, rails on twin-block sleepers, walkway gratings, handrails both sides, overhead-line masts
 * and wires */
const TR = { z: 4.6, top: CH.top - 1.0, bot: CH.soffit + 0.55, panel: 8 };
const DeckRun: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => {
  const parts = useMemo(() => {
    const chords: THREE.Matrix4[] = [], web: THREE.Matrix4[] = [], plates: THREE.Matrix4[] = [], cross: THREE.Matrix4[] = [];
    const sleepers: THREE.Matrix4[] = [], posts: THREE.Matrix4[] = [], rails: THREE.Matrix4[] = [], masts: THREE.Matrix4[] = [], wires: THREE.Matrix4[] = [], slab: THREE.Matrix4[] = [], grate: THREE.Matrix4[] = [], deckP: THREE.Matrix4[] = [];
    const y = CH.top;
    for (const e of [-1, 1]) {
      chords.push(beam([x0, TR.top, e * TR.z], [x1, TR.top, e * TR.z], 0.9, 1.1));
      chords.push(beam([x0, TR.bot, e * TR.z], [x1, TR.bot, e * TR.z], 0.9, 1.1));
    }
    const n = Math.max(1, Math.round((x1 - x0) / TR.panel));
    const pw = (x1 - x0) / n;
    for (let i = 0; i <= n; i++) {
      const xa = x0 + i * pw;
      for (const e of [-1, 1]) {
        web.push(beam([xa, TR.bot + 0.5, e * TR.z], [xa, TR.top - 0.5, e * TR.z], 0.55, 0.55, [1, 0, 0]));
        for (const yy of [TR.top - 0.8, TR.bot + 0.8]) plates.push(beam([xa - 1.0, yy, e * (TR.z + 0.48)], [xa + 1.0, yy, e * (TR.z + 0.48)], 0.05, 1.6));
        if (i < n) {
          const up = i % 2 === 0;
          web.push(beam([xa, up ? TR.bot + 0.5 : TR.top - 0.5, e * TR.z], [xa + pw, up ? TR.top - 0.5 : TR.bot + 0.5, e * TR.z], 0.6, 0.6, [0, 0, 1]));
        }
      }
      cross.push(beam([xa, TR.bot, -TR.z], [xa, TR.bot, TR.z], 0.6, 1.2));
      if (i < n) {
        cross.push(beam([xa, TR.bot + 0.1, -TR.z], [xa + pw, TR.bot + 0.1, TR.z], 0.3, 0.3));
        cross.push(beam([xa, TR.bot + 0.1, TR.z], [xa + pw, TR.bot + 0.1, -TR.z], 0.3, 0.3));
      }
    }
    deckP.push(beam([x0, y - 0.25, 0], [x1, y - 0.25, 0], CH.width, 0.5));
    for (const e of [-1, 1]) deckP.push(beam([x0, y - 0.6, e * (CH.width / 2 - 0.2)], [x1, y - 0.6, e * (CH.width / 2 - 0.2)], 0.3, 0.9));
    slab.push(beam([x0, y + 0.18, 0], [x1, y + 0.18, 0], 4.4, 0.36));
    for (const e of [-1, 1]) {
      grate.push(beam([x0, y + 0.06, e * 4.4], [x1, y + 0.06, e * 4.4], 3.6, 0.1));
      rails.push(beam([x0, y + 0.52, e * 0.84], [x1, y + 0.52, e * 0.84], 0.08, 0.17));
      for (const hh of [0.55, 1.15]) rails.push(beam([x0, y + hh, e * 6.6], [x1, y + hh, e * 6.6], 0.06, 0.06));
      rails.push(beam([x0, y + 0.06, e * 6.62], [x1, y + 0.06, e * 6.62], 0.08, 0.16));
    }
    for (let x = x0 + 0.3; x < x1; x += 0.65) for (const e of [-1, 1]) sleepers.push(at([x, y + 0.42, e * 0.84], [0.28, 0.2, 0.7]));
    for (let x = x0 + 1; x < x1; x += 2) for (const e of [-1, 1]) posts.push(at([x, y + 0.6, e * 6.6], [0.07, 1.2, 0.07]));
    const mast0 = Math.ceil((x0 - CH.west) / 45) * 45 + CH.west;
    for (let x = mast0; x < x1; x += 45) {
      const e = Math.round((x - CH.west) / 45) % 2 === 0 ? 1 : -1;
      masts.push(beam([x, y, e * 5.9], [x, y + 8.4, e * 5.9], 0.32, 0.32, [1, 0, 0]));
      masts.push(beam([x, y + 7.8, e * 5.9], [x, y + 7.8, -e * 0.4], 0.12, 0.12));
      masts.push(beam([x, y + 6.6, e * 5.9], [x, y + 6.4, -e * 0.3], 0.1, 0.1));
    }
    for (const hh of [6.4, 7.6]) wires.push(beam([x0, y + hh, 0], [x1, y + hh, 0], 0.05, 0.05));
    return { chords, web, plates, cross, sleepers, posts, rails, masts, wires, slab, grate, deckP };
  }, [x0, x1]);
  return (
    <group>
      <Inst geo={unitBeam()} mat={M.arch()} mats={parts.chords} />
      <Inst geo={unitBeam()} mat={M.arch()} mats={parts.web} />
      <Inst geo={BOX} mat={M.arch()} mats={parts.plates} shadow={false} />
      <Inst geo={unitBeam()} mat={M.arch()} mats={parts.cross} />
      <Inst geo={BOX} mat={M.girder()} mats={parts.deckP} />
      <Inst geo={BOX} mat={M.slab()} mats={parts.slab} />
      <Inst geo={BOX} mat={M.grating()} mats={parts.grate} />
      <Inst geo={BOX} mat={M.slab()} mats={parts.sleepers} shadow={false} />
      <Inst geo={BOX} mat={M.rail()} mats={parts.rails} shadow={false} />
      <Inst geo={BOX} mat={M.tower()} mats={parts.posts} shadow={false} />
      <Inst geo={unitBeam()} mat={M.tower()} mats={parts.masts} />
      <Inst geo={BOX} mat={M.rope()} mats={parts.wires} shadow={false} />
    </group>
  );
};

/** the abutments at both ends */
const Abutments: React.FC = () => {
  const geo = useMemo(() => bevelBox(16, 14, 24), []);
  return (
    <group>
      {[CH.west - 8, CH.east + 8].map((x) => (
        <mesh key={x} geometry={geo} position={[x, CH.top - 4.4 - 7, 0]} material={M.concrete()} castShadow receiveShadow />
      ))}
    </group>
  );
};

// ---- the bridge ---------------------------------------------------------------------------------------------------------

/** the deck's progress: the west run reaches x = west + deck * (0 - west), the east run east - deck * east */
const deckFronts = (deck: number) => [CH.west + clamp01(deck) * -CH.west, CH.east - clamp01(deck) * CH.east] as const;
/** is a pier at x up yet: the piers go up just ahead of the deck */
const pierUp = (x: number, deck: number) => {
  if (deck <= 0.001) return false;
  const [w, e] = deckFronts(deck);
  return x < 0 ? x <= w + 55 : x >= e - 55;
};

/**
 * The Chenab Rail Bridge in its gorge's frame, in metres (wrap it in `ChenabScale`):
 * - `grow` 0..1: each half-arch grows from its springing toward the crown, panel by panel (the panel in work comes
 *   down on the cable crane's slings and settles); at 1 both arms are complete with the crown gap left open.
 * - `close` 0..1: the crown piece is lowered into the gap (0.1..0.7) and joined with bolted splices (0.85).
 * - `jack` 0..1: the hydraulic jacks at the tips push the arms apart (the rams come out) so the piece fits.
 * - `stays` 0..1: the stay towers and stay cables; at 1 all forward stays, they come off one by one toward 0.
 * - `deck` 0..1: the steel piers and the deck girder (with track, handrails and masts) from both ends to the middle.
 */
export const ChenabBridge: React.FC<{ grow?: number; close?: number; stays?: number; deck?: number; jack?: number }> = ({
  grow = 1, close = 1, stays = 0, deck = 1, jack = 0,
}) => {
  const g = clamp01(grow) * CH.N;
  const full = Math.floor(g + 1e-6), frac = g - full;
  const closeK = clamp01(close);
  const seated = closeK >= 0.7;
  const dx = Math.max(seated ? CH.closer - CH.gap : 0, 0.4 * clamp01(jack));
  const done = full >= CH.N;
  const drop = (1 - ease((closeK - 0.1) / 0.6)) * 30;
  const q = (v: number, n: number) => Math.round(clamp01(v) * n) / n;
  const dq = q(deck, 60);
  const [w, e] = deckFronts(dq);
  const piers = useMemo(() => {
    const posts: THREE.Matrix4[] = [], lace: THREE.Matrix4[] = [], caps: THREE.Matrix4[] = [];
    const sp = { shaft: [] as THREE.Matrix4[], bands: [] as THREE.Matrix4[], foot: [] as THREE.Matrix4[] };
    if (done && seated) for (const x of ARCH_PIERS) if (pierUp(x, dq)) archPierMats(x, { posts, lace, caps });
    for (const x of STEEL_PIERS) if (pierUp(x, dq)) steelPierMats(x, sp);
    return { posts, lace, caps, sp };
  }, [dq, done, seated]);
  const sq = q(stays, 20);
  const dropK = Math.round(frac * 12) / 12;
  return (
    <group>
      {[-1, 1].map((h) => <Skewback key={h} h={h} />)}
      {CONCRETE_PIERS.map((x) => <ConcretePier key={x} x={x} />)}
      <Abutments />
      {[-1, 1].map((h) => (
        <group key={h}>
          <HalfArch h={h} a={0} b={full} dx={dx} />
          {!done && dropK > 0.01 && (
            <group position={[0, (1 - ease(dropK)) * 16, 0]}>
              <HalfArch h={h} a={full} b={full + 1} />
              {dropK < 0.999 && <Hoist h={h} k={full} />}
            </group>
          )}
          {full >= 1 && !(done && closeK >= 0.85) && <TipPlatform h={h} k={full} dx={dx} />}
          {sq > 0 && <Stays h={h} built={full} stays={sq} />}
        </group>
      ))}
      {done && closeK > 0 && <CrownPiece dy={drop} ropes={closeK < 0.85} />}
      {done && closeK < 0.9 && <CrownJacks dx={dx} ext={clamp01(jack)} />}
      {done && closeK >= 0.85 && <CrownSplices />}
      <Inst geo={unitBeam()} mat={M.arch()} mats={piers.posts} />
      <Inst geo={unitBeam()} mat={M.arch()} mats={piers.lace} />
      <Inst geo={unitBeam()} mat={M.arch()} mats={piers.caps} />
      <Inst geo={unitBeam()} mat={M.arch()} mats={piers.sp.shaft} />
      <Inst geo={unitBeam()} mat={M.primer()} mats={piers.sp.bands} />
      <Inst geo={BOX} mat={M.concrete()} mats={piers.sp.foot} />
      {dq > 0 && <DeckRun x0={CH.west} x1={w} />}
      {dq > 0 && <DeckRun x0={e} x1={CH.east} />}
      <AviationLights deck={dq} />
    </group>
  );
};

/** bolted splices across the two crown joints once the piece is in */
const CrownSplices: React.FC = () => {
  const parts = useMemo(() => {
    const out: Parts = { chords: new THREE.BufferGeometry(), members: [], light: [], plates: [], sleeves: [], bolts: [] };
    for (const s of [-1, 1]) for (const r of [-1, 1]) for (const t of [-1, 1]) for (const c of [0, 1]) splice(archPt(s * CH.closer, r, t, c), s * CH.closer, out);
    return out;
  }, []);
  return (
    <group>
      <Inst geo={BOX} mat={M.primer()} mats={parts.sleeves} />
      <Inst geo={CYLX6} mat={M.bolt()} mats={parts.bolts} shadow={false} />
    </group>
  );
};

/** red aviation lights on the crown and, with the deck on, on masts at mid-span */
const AviationLights: React.FC<{ deck: number }> = ({ deck }) => {
  const mats = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (const r of [-1, 1]) out.push(at(add(archPt(0, r, 0, 1), [0, 0.9, 0]), [0.35, 0.35, 0.35]));
    if (deck >= 1) for (const x of [-120, 0, 120]) out.push(at([x, CH.top + 8.8, 5.9], [0.3, 0.3, 0.3]));
    return out;
  }, [deck]);
  return <Inst geo={SPH} mat={M.red()} mats={mats} shadow={false} />;
};

// ---- the gorge ------------------------------------------------------------------------------------------------------------

/** grid lines dense near the bridge, wider out to the far ridges */
function axis(max: number, near: number, step: number, grow: number): number[] {
  const out: number[] = [0];
  let v = 0;
  while (v < max) { v += step + Math.max(0, v - near) * grow; out.push(Math.min(v, max)); }
  return [...out.slice(1).reverse().map((a) => -a), ...out];
}

/**
 * The Chenab gorge round the bridge, in metres: a deep V cut into banded rock (strata, fractures, gullies), scrub on
 * the gentler ground, pale scree and gravel bars at the foot, sparse chir pines, boulders, and the green river flowing
 * along z on `t` (frames). The far ridges fade into the haze.
 */
export const ChenabGorge: React.FC<{ t?: number }> = ({ t = 0 }) => {
  const terrain = useMemo(() => {
    const xs = axis(3600, 520, 6, 0.06), zs = axis(3200, 330, 7, 0.06);
    const nx = xs.length, nz = zs.length;
    const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
    const idx: number[] = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = xs[i]!, z = zs[j]!, y = chenabGround(x, z), k = j * nx + i;
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      uv[k * 2] = (z + 0.35 * x) / 90; uv[k * 2 + 1] = (y + 0.08 * z) / 150;
    }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const nrmA = g.attributes.normal!;
    const rock = new THREE.Color(1.3, 1.14, 0.96), scrub = new THREE.Color(0.5, 0.62, 0.34), dark = new THREE.Color(0.36, 0.47, 0.27), dry = new THREE.Color(0.98, 0.9, 0.62);
    const scree = new THREE.Color(1.4, 1.32, 1.2), haze = new THREE.Color(1.35, 1.55, 1.75);
    const c = new THREE.Color();
    for (let k = 0; k < nx * nz; k++) {
      const x = pos[k * 3]!, y = pos[k * 3 + 1]!, z = pos[k * 3 + 2]!, ny = nrmA.getY(k);
      const b = Math.abs(x - meander(z));
      // scrub clings wherever the slope lets it; bare rock on the steep walls; patches by noise
      const flat = clamp01((ny - 0.62) / 0.25);
      const n1 = fbm(x / 60, z / 60) * 0.5 + 0.5, n2 = vnoise(x / 23 + 9, z / 23) * 0.5 + 0.5;
      const veg = clamp01(flat * 1.3 * (0.35 + 0.9 * n1) - 0.15);
      c.copy(rock).lerp(dry, clamp01(flat * 0.8) * (1 - n1) * 0.7).lerp(n2 > 0.5 ? scrub : dark, veg);
      const foot = clamp01(1 - (y - 8) / 50) * clamp01((b - 24) / 10);
      c.lerp(scree, foot * 0.7);
      c.lerp(haze, clamp01((Math.hypot(x, z) - 1400) / 2600) * 0.75);
      col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  const river = useMemo(() => {
    const pts: number[] = [], uvs: number[] = [], idx: number[] = [];
    const n = 360;
    for (let i = 0; i <= n; i++) {
      const z = -3200 + (6400 * i) / n, cx = meander(z), w = 30 * widen(z);
      pts.push(cx - w, CH.water, z, cx + w, CH.water, z);
      uvs.push(0, z / 90, 1, z / 90);
      if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  const water = M.water();
  const map = water.map;
  if (map) map.offset.y = -t * 0.012;
  const trees = useMemo(() => {
    const trunks: THREE.Matrix4[] = [], crowns: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    for (let i = 0; i < 2600 && crowns.length < 650; i++) {
      const x = (rnd("tx", i) * 2 - 1) * 1700, z = (rnd("tz", i) * 2 - 1) * 1500;
      if (Math.abs(z) < 45 && x > CH.west - 30 && x < CH.east + 30) continue;
      const y = chenabGround(x, z);
      if (y < 40) continue;
      const n = groundN(x, z);
      if (n.y < 0.8 || rnd("tk", i) > 0.35 + 0.5 * (vnoise(x / 160, z / 160) * 0.5 + 0.5)) continue;
      const s = 0.8 + rnd("ts", i) * 0.8;
      trunks.push(at([x, y + 3 * s, z], [0.5 * s, 6 * s, 0.5 * s]));
      crowns.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + 2.5 * s, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd("tr", i) * 6), new THREE.Vector3(s, s * (0.9 + rnd("th", i) * 0.4), s)));
      cols.push(new THREE.Color().setHSL(0.26 + rnd("tc", i) * 0.06, 0.32, 0.2 + rnd("tl", i) * 0.08));
    }
    const boulders: THREE.Matrix4[] = [];
    for (let i = 0; i < 700 && boulders.length < 320; i++) {
      const z = (rnd("bz", i) * 2 - 1) * 1600, side = rnd("bs", i) > 0.5 ? 1 : -1;
      const b = 26 + rnd("bb", i) ** 2 * 90, x = meander(z) + side * b * widen(z);
      const s = 1.2 + rnd("bsz", i) ** 2 * 5;
      boulders.push(new THREE.Matrix4().compose(new THREE.Vector3(x, chenabGround(x, z) + s * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd("b1", i) * 3, rnd("b2", i) * 3, 0)), new THREE.Vector3(s * 1.3, s * 0.8, s)));
    }
    const bushes: THREE.Matrix4[] = [], bcols: THREE.Color[] = [];
    for (let i = 0; i < 16000 && bushes.length < 7000; i++) {
      const x = (rnd("ux", i) * 2 - 1) * 1300, z = (rnd("uz", i) * 2 - 1) * 1200;
      if (Math.abs(z) < 30 && x > CH.west - 20 && x < CH.east + 20) continue;
      const y = chenabGround(x, z);
      if (y < 12) continue;
      const n = groundN(x, z);
      if (n.y < 0.45 || rnd("uk", i) > (fbm(x / 60, z / 60) * 0.5 + 0.5) * 1.3 * clamp01((n.y - 0.45) / 0.3)) continue;
      const s = 1.2 + rnd("us", i) * 2.2;
      bushes.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + s * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd("ur", i) * 6, 0)), new THREE.Vector3(s * 1.3, s * 0.7, s)));
      bcols.push(new THREE.Color().setHSL(0.2 + rnd("uc", i) * 0.09, 0.38 + rnd("ua", i) * 0.15, 0.07 + rnd("ul", i) * 0.06));
    }
    for (let i = 0; i < 9000 && boulders.length < 2600; i++) {
      const x = (rnd("sx", i) * 2 - 1) * 900, z = (rnd("sz", i) * 2 - 1) * 900;
      if (Math.abs(z) < 30 && x > CH.west - 20 && x < CH.east + 20) continue;
      const y = chenabGround(x, z), n = groundN(x, z);
      if (y < 4 || n.y < 0.55 || n.y > 0.93) continue;
      const s = 0.4 + rnd("ss", i) ** 2 * 1.6;
      boulders.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + s * 0.2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd("s1", i) * 3, rnd("s2", i) * 3, 0)), new THREE.Vector3(s * 1.3, s * 0.7, s)));
    }
    return { trunks, crowns, cols, boulders, bushes, bcols };
  }, []);
  const crownGeo = useMemo(() => new THREE.LatheGeometry(
    ([[0, 0], [2.6, 1.2], [1.8, 3], [2.4, 3.6], [1.5, 6], [1.9, 6.4], [0.9, 9], [1.1, 9.3], [0, 12]] as P2[]).map(([a, b]) => new THREE.Vector2(a, b)), 9), []);
  return (
    <group>
      <mesh geometry={terrain} material={M.rock()} receiveShadow castShadow />
      <mesh geometry={river} material={water} receiveShadow />
      <Inst geo={CYLY} mat={M.bark()} mats={trees.trunks} />
      <Inst geo={crownGeo} mat={M.pine()} mats={trees.crowns} colors={trees.cols} />
      <Inst geo={ICO} mat={M.boulder()} mats={trees.boulders} />
      <Inst geo={ICO} mat={M.pine()} mats={trees.bushes} colors={trees.bcols} shadow={false} />
    </group>
  );
};

// ---- scale and anchors -------------------------------------------------------------------------------------------------

/** the set is drawn at a fortieth of its size (one stage unit = 40 m) so the whole gorge fits the stage's camera range
 * and sky; every piece is built in metres inside `<ChenabScale>`, and `cs(p)` turns a point in metres into stage units */
export const CS = 0.025;
export const cs = (p: V3): V3 => [p[0] * CS, p[1] * CS, p[2] * CS];
export const ChenabScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={CS}>{children}</group>;

/** points to aim cameras at, in metres (pass through `cs` for the stage) */
export const CHENAB = {
  /** the river surface and its bed under the crown */
  river: [0, CH.water, 0] as V3,
  bed: [0, 0, 0] as V3,
  /** the crown: on top of the upper chords, between the ribs; and its lower chord */
  crown: [0, yB(0) + depth(0), 0] as V3,
  crownLow: [0, yB(0), 0] as V3,
  /** the arm tips either side of the crown gap, at mid-depth */
  tipW: archPt(-CH.gap, 0, 0, 0.5),
  tipE: archPt(CH.gap, 0, 0, 0.5),
  /** the springings on the skewbacks (lower chord) */
  springW: [-CH.L, CH.spring, 0] as V3,
  springE: [CH.L, CH.spring, 0] as V3,
  /** the stay tower tops (the saddles) */
  towerTopW: [-CH.endPier, CH.soffit + CH.towerH + 2, 0] as V3,
  towerTopE: [CH.endPier, CH.soffit + CH.towerH + 2, 0] as V3,
  /** rail level at mid-span and at the two ends */
  deck: [0, CH.deck, 0] as V3,
  deckW: [CH.west, CH.deck, 0] as V3,
  deckE: [CH.east, CH.deck, 0] as V3,
  /** the end piers' tops */
  endPierW: [-CH.endPier, CH.soffit, 0] as V3,
  endPierE: [CH.endPier, CH.soffit, 0] as V3,
};
/** a point of the arch for the director (x along the lower chord, c 0 lower .. 1 upper chord, on the axis) */
export const chenabArch = (x: number, c = 0.5): V3 => archPt(x, 0, 0, c);
