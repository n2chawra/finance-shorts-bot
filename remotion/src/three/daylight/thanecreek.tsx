// Thane creek cut open (first made for v-20261226-73, the bullet train's undersea tunnel): a block of the creek
// near Ghansoli seen as a museum diorama. On top: the brown-green creek water with ripples, grey mud flats with tide
// pools and pencil roots, mangrove belts on both banks (grey mangroves with prop roots in the water), lesser
// flamingos feeding on the flats, a small wooden jetty, three painted Koli fishing boats (plank hulls, wheelhouse,
// flags on bamboo poles, nets, floats, tyre fenders, an outrigger canoe with an outboard) and, behind the mangroves,
// the Thane / Navi Mumbai towers and the high-voltage pylons whose lines cross the creek. The front (z = 0) is cut
// open: the water in section (murky, darker with depth, fish and a gill net seen through it), soft black silt, the
// soft grey-brown marine clay with shells, the weathered rock with clasts and iron-stained fissures, and the dark
// jointed basalt with calcite veins. Through the ground under the creek bed runs the bored tunnel (one tube for both
// tracks), cut in half along its length: concrete rings of staggered segments with black gaskets and bolt pockets,
// the grout, the invert fill with the slab track and rails, a walkway, cable troughs, wall lamps, the slurry pipes and
// the yellow vent duct. The rings stop short of the face: the empty bore between `ringEnd` and `faceX` is the
// machine's place (another kit file builds the Mixshield; this one never draws it).
//
// Units: metres. Mean water level y = 0, the tunnel runs along x (it enters the block's left side, from the Thane
// bank), the cut is the plane z = 0 (cut pieces keep z <= 0, facing the camera at +z). Draw everything inside
// `<CreekScale>` (one stage unit = 10 m). Pure functions of their props; seeded random only, no figure drawn as text.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BevelGeometry } from "../Bevel";
import { barkMap, concreteMap, galvanised, leafMap } from "./materials";
import { Person } from "./models";
import type { V3 } from "./stage";

const R = (k: string) => random(`tcr:${k}`);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = Math.PI * 2;

/** the set's proportions in metres: tunnel 13.6 m bore, about 26 m of ground between the creek bed and its crown */
export const CREEK = {
  /** stage units per metre (draw inside <CreekScale>) */
  S: 0.1,
  W: 170, // the block's half width (x)
  D: 240, // the block runs back from z = 0 to z = -D
  bottom: -80, // the block's base
  front: 26, // how deep the uncut slab in front of the cut is (seen while `cut` < 1)
  channel: 40, // half width of the deep channel
  flatIn: 84, // where the mud flats begin (|x|)
  bank: 116, // where the mangrove ground begins
  deep: -7.5, // the creek bed in the channel
  water: 106, // |x| the water surface reaches
  axis: -52, // the tunnel's axis (crown at axis + Rb, about 37 m under the deepest bed)
  Rb: 6.8, // the bore (the machine's cutterhead is 13.6 m across)
  Ro: 6.65, // the rings' outside
  Ri: 6.3, // the rings' inside (12.6 m clear)
  ringW: 2, // one ring's width along x
  fillH: 1.7, // the invert fill's height above the ring's lowest point
  start: -170, // where the tunnel enters the block (its left side)
  faceX: 38, // default: the bored face
  machineLen: 15, // the empty bore behind the face kept for the machine (shield + tail)
};
/** the creek bed's top, the clay's base and the weathered rock's base (metres); x across, z back */
const wig = (z: number, s: number) => 5 * Math.sin(z * 0.021 + s * 1.3) + 2.5 * Math.sin(z * 0.057 + s * 2.1);
export function bedAt(x: number, z: number): number {
  const s = x < 0 ? -1 : 1;
  const ax = Math.abs(x) - wig(z, s);
  const C = CREEK;
  if (ax < C.channel) return C.deep + 0.5 * Math.sin(x * 0.09 + z * 0.03) + 0.35 * Math.sin(z * 0.05 + x * 0.02);
  if (ax < C.flatIn) return lerp(C.deep + 0.5 * Math.sin(x * 0.09 + z * 0.03), -0.75, sm((ax - C.channel) / (C.flatIn - C.channel)));
  if (ax < C.bank) return lerp(-0.75, 0.85, (ax - C.flatIn) / (C.bank - C.flatIn)) + 0.12 * Math.sin(x * 0.7 + z * 0.4) * Math.sin(z * 0.13);
  return 0.85 + 0.7 * sm((ax - C.bank) / 22) + 0.1 * Math.sin(x * 0.5 + z * 0.3);
}
const clayBot = (x: number) => -22 + 1.6 * Math.sin(x * 0.035) + 0.8 * Math.sin(x * 0.11 + 1) + (Math.abs(x) > 100 ? 2 : 0) * sm((Math.abs(x) - 100) / 40);
const weathBot = (x: number) => -39 + 2.2 * Math.sin(x * 0.028 + 0.7) + 1 * Math.sin(x * 0.09);
const siltBot = (x: number, z: number) => bedAt(x, z) - 0.9 - 0.25 * Math.sin(x * 0.2 + z * 0.1);

/** where the machine goes: the face's centre (metres, inside <CreekScale>), the bore radius, the last ring's end */
export function creekFace(tunnelTo = CREEK.faceX): { at: V3; r: number; ringEnd: number } {
  return { at: [tunnelTo, CREEK.axis, 0], r: CREEK.Rb, ringEnd: tunnelTo - CREEK.machineLen };
}
/** the default face (metres): put the Mixshield's cutterhead here, its axis along +x */
export const CREEK_FACE: V3 = [CREEK.faceX, CREEK.axis, 0];
/** metres to stage units */
export const ck = (p: V3): V3 => [p[0] * CREEK.S, p[1] * CREEK.S, p[2] * CREEK.S];
export const CreekScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={CREEK.S}>{children}</group>;

// ---- textures ------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache.set(key, t);
  return t;
}
function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], rMin: number, rMax: number, alpha = 0.5, flat = 1) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + R(`${seed}a${i}`) * 0.6);
    g.fillStyle = cols[Math.floor(R(`${seed}c${i}`) * cols.length)]!;
    const rad = rMin + R(`${seed}r${i}`) * (rMax - rMin);
    g.beginPath();
    g.ellipse(R(`${seed}x${i}`) * w, R(`${seed}y${i}`) * h, rad, rad * flat * (0.6 + R(`${seed}f${i}`) * 0.6), R(`${seed}o${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
/** a wavy line across the tile that wraps at its edges */
function wavy(g: CanvasRenderingContext2D, y: number, amp: number, k: number, ph: number, w = 512) {
  g.beginPath();
  for (let x = 0; x <= w; x += 8) g.lineTo(x, y + amp * Math.sin((x / w) * TAU * k + ph) + amp * 0.4 * Math.sin((x / w) * TAU * (k + 2) + ph * 2));
  g.stroke();
}
function polyline(g: CanvasRenderingContext2D, seed: string, x: number, y: number, n: number, step: number, down: number) {
  g.beginPath(); g.moveTo(x, y);
  let a = Math.PI / 2 + (R(`${seed}a`) - 0.5) * 2;
  for (let i = 0; i < n; i++) {
    a += (R(`${seed}t${i}`) - 0.5) * 1.3;
    a = lerp(a, Math.PI / 2, down);
    x += Math.cos(a) * step * (0.5 + R(`${seed}l${i}`)); y += Math.sin(a) * step * (0.5 + R(`${seed}l${i}`));
    g.lineTo(x, y);
  }
  g.stroke();
}
function shells(g: CanvasRenderingContext2D, seed: string, n: number) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.55 + R(`${seed}h${i}`) * 0.4;
    g.strokeStyle = R(`${seed}k${i}`) > 0.3 ? "#e4dccb" : "#b7aa92"; g.lineWidth = 1.5 + R(`${seed}w${i}`) * 1.5;
    const x = R(`${seed}x${i}`) * 512, y = R(`${seed}y${i}`) * 512, r = 2 + R(`${seed}r${i}`) * 5, a = R(`${seed}o${i}`) * TAU;
    g.beginPath(); g.arc(x, y, r, a, a + 2.2); g.stroke();
  }
  g.globalAlpha = 1;
}

/** soft black silt at the bed (one tile 8 m) */
const siltTex = () => canvasTex("tc-silt", 512, 512, (g) => {
  g.fillStyle = "#47433c"; g.fillRect(0, 0, 512, 512);
  speckle(g, "si1", 512, 512, 70, ["#3a3631", "#57524a", "#2f2c28"], 30, 90, 0.3, 0.4);
  g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { g.globalAlpha = 0.18 + R(`sil${i}`) * 0.2; g.strokeStyle = i % 2 ? "#605a50" : "#2a2723"; wavy(g, i * 20 + R(`sily${i}`) * 10, 3, 1 + (i % 3), i); }
  speckle(g, "si2", 512, 512, 6000, ["#5a564e", "#34322d", "#6a655b"], 0.6, 2, 0.5);
  shells(g, "sish", 60);
  // root traces near the mangrove banks
  g.globalAlpha = 0.5; g.strokeStyle = "#2a2117"; g.lineWidth = 2;
  for (let i = 0; i < 10; i++) polyline(g, `sir${i}`, R(`sirx${i}`) * 512, R(`siry${i}`) * 200, 6, 14, 0.4);
  g.globalAlpha = 1;
});
/** soft grey-brown marine clay: laminations, blue-grey lenses, shell fragments, dark organic streaks (tile 8 m) */
const clayTex = () => canvasTex("tc-clay", 512, 512, (g) => {
  g.fillStyle = "#6e675a"; g.fillRect(0, 0, 512, 512);
  speckle(g, "cl1", 512, 512, 50, ["#6b6f6e", "#8c8472", "#6a6153"], 40, 120, 0.22, 0.25);
  for (let i = 0; i < 54; i++) {
    g.globalAlpha = 0.22 + R(`cll${i}`) * 0.3; g.strokeStyle = R(`clc${i}`) > 0.5 ? "#9a917e" : "#5e564a"; g.lineWidth = 1 + R(`clw${i}`) * 3;
    wavy(g, (i / 54) * 512 + R(`cly${i}`) * 6, 2 + R(`cla${i}`) * 3, 1 + (i % 2), i * 0.7);
  }
  speckle(g, "cl2", 512, 512, 7000, ["#91887a", "#625a4e", "#a09684", "#575049"], 0.6, 1.8, 0.45);
  shells(g, "clsh", 55);
  for (let i = 0; i < 22; i++) {
    g.globalAlpha = 0.35; g.fillStyle = "#3d352b";
    g.beginPath(); g.ellipse(R(`clox${i}`) * 512, R(`cloy${i}`) * 512, 6 + R(`clow${i}`) * 18, 1 + R(`cloh${i}`) * 1.5, 0, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
});
/** weathered rock: angular clasts in a yellow-brown matrix, iron staining, fissures (tile 8 m) */
const weathTex = () => canvasTex("tc-weath", 512, 512, (g) => {
  g.fillStyle = "#7a6c58"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 10; i++) {
    const x = R(`wsx${i}`) * 512, y = R(`wsy${i}`) * 512, r = 40 + R(`wsr${i}`) * 90;
    const grd = g.createRadialGradient(x, y, 4, x, y, r);
    grd.addColorStop(0, "rgba(140,84,44,0.28)"); grd.addColorStop(1, "rgba(140,84,44,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  }
  speckle(g, "we1", 512, 512, 8000, ["#8e806a", "#625646", "#9c8f78", "#54493c"], 0.6, 2, 0.5);
  const cl = ["#8f897e", "#6a665f", "#8c7a5e", "#5a554c", "#77706a", "#9a9182"];
  for (let i = 0; i < 110; i++) {
    const x = R(`wcx${i}`) * 512, y = R(`wcy${i}`) * 512, s = 4 + R(`wcs${i}`) * 20, n = 5 + Math.floor(R(`wcn${i}`) * 3);
    g.globalAlpha = 0.9; g.fillStyle = cl[i % cl.length]!; g.strokeStyle = "rgba(40,30,20,0.6)"; g.lineWidth = 1.2;
    g.beginPath();
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU + R(`wca${i}${k}`) * 0.6; const rr = s * (0.6 + R(`wcr${i}${k}`) * 0.5); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75); }
    g.closePath(); g.fill(); g.stroke();
  }
  for (let i = 0; i < 12; i++) {
    g.globalAlpha = 0.25; g.strokeStyle = "#94603a"; g.lineWidth = 6; const sx = R(`wfx${i}`) * 512, sy = R(`wfy${i}`) * 512;
    polyline(g, `wf${i}`, sx, sy, 7, 16, 0.2);
    g.globalAlpha = 0.85; g.strokeStyle = "#2b2016"; g.lineWidth = 2;
    polyline(g, `wf${i}`, sx, sy, 7, 16, 0.2);
  }
  g.globalAlpha = 1;
});
/** fresh basalt: dark grey, joint blocks, amygdales and calcite veins (tile 8 m) */
const basaltTex = () => canvasTex("tc-basalt", 512, 512, (g) => {
  g.fillStyle = "#4b4e50"; g.fillRect(0, 0, 512, 512);
  speckle(g, "ba0", 512, 512, 40, ["#5a5f62", "#3a3d3f"], 40, 110, 0.2, 0.7);
  speckle(g, "ba1", 512, 512, 9000, ["#5b5f62", "#3b3e40", "#6c7174", "#2e3032"], 0.5, 1.6, 0.55);
  g.globalAlpha = 0.75; g.strokeStyle = "#252729";
  for (let i = 0; i < 14; i++) { g.lineWidth = 1.2 + R(`bjw${i}`) * 1.6; polyline(g, `bj${i}`, R(`bjx${i}`) * 512, -10, 9, 22, 0.75); }
  for (let i = 0; i < 18; i++) { g.lineWidth = 1 + R(`bhw${i}`) * 1.2; g.beginPath(); const x0 = R(`bhx${i}`) * 512, y0 = R(`bhy${i}`) * 512, L = 40 + R(`bhl${i}`) * 90; g.moveTo(x0, y0); g.lineTo(x0 + L * 0.5, y0 + (R(`bha${i}`) - 0.5) * 16); g.lineTo(x0 + L, y0 + (R(`bhb${i}`) - 0.5) * 20); g.stroke(); }
  speckle(g, "bam", 512, 512, 160, ["#d8d6cc", "#9bb59a", "#c9c3b0"], 1.2, 3.2, 0.85);
  g.globalAlpha = 0.7; g.strokeStyle = "#dcd6c4"; g.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) polyline(g, `bv${i}`, R(`bvx${i}`) * 512, R(`bvy${i}`) * 512, 8, 14, 0);
  g.globalAlpha = 1;
});
/** wet grey mud of the flats: blobs, drainage rills, crab holes, shell grit (tile 6 m) */
const mudTex = () => canvasTex("tc-mud", 512, 512, (g) => {
  g.fillStyle = "#8a8070"; g.fillRect(0, 0, 512, 512);
  speckle(g, "mu1", 512, 512, 120, ["#6f6656", "#9e9482", "#7a705f"], 20, 70, 0.35);
  speckle(g, "mu2", 512, 512, 8000, ["#5e564a", "#a49a88", "#726958"], 0.6, 2.2, 0.5);
  g.lineWidth = 2;
  for (let i = 0; i < 16; i++) { g.globalAlpha = 0.45; g.strokeStyle = "#4a433a"; polyline(g, `mur${i}`, R(`murx${i}`) * 512, R(`mury${i}`) * 512, 9, 18, 0.1); }
  speckle(g, "muh", 512, 512, 140, ["#2c2722"], 1.5, 3, 0.85);
  shells(g, "mush", 80);
});
/** the water in section: pale, with turbid streaks and specks (multiplied by the depth tint) */
const murkTex = () => canvasTex("tc-murk", 512, 512, (g) => {
  g.fillStyle = "#e4e7df"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) {
    g.globalAlpha = 0.15 + R(`mk${i}`) * 0.25; g.fillStyle = R(`mkc${i}`) > 0.5 ? "#b9bba8" : "#ffffff";
    g.fillRect(R(`mkx${i}`) * 512, R(`mky${i}`) * 512, 30 + R(`mkl${i}`) * 110, 2 + R(`mkh${i}`) * 4);
  }
  speckle(g, "mkd", 512, 512, 900, ["#a89f86", "#f2f2ea", "#8e8a74"], 0.6, 2, 0.7);
});
/** a tiling ripple normal map, from a sum of waves with whole-number wave vectors */
const rippleTex = () => canvasTex("tc-ripple", 256, 256, (g) => {
  const N = 256;
  const waves = Array.from({ length: 12 }, (_, i) => ({ kx: Math.round((R(`rk${i}`) - 0.5) * 14), ky: Math.round((R(`rl${i}`) - 0.5) * 14) || 1, a: 0.4 + R(`ra${i}`), p: R(`rp${i}`) * TAU }));
  const h = (x: number, y: number) => waves.reduce((s, w) => s + w.a * Math.sin(TAU * (w.kx * x + w.ky * y) / N + w.p), 0);
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (h(x + 1, y) - h(x - 1, y)) * 0.9, dy = (h(x, y + 1) - h(x, y - 1)) * 0.9;
    const l = Math.hypot(dx, dy, 1);
    const o = (y * N + x) * 4;
    img.data[o] = ((-dx / l) * 0.5 + 0.5) * 255; img.data[o + 1] = ((-dy / l) * 0.5 + 0.5) * 255; img.data[o + 2] = ((1 / l) * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}, false);
/** a boat's painted plank hull: u along the hull (one tile 6 m), v from keel (0) to gunwale (1) */
type Paint = { rail: string; stripe: string; top: string; low: string };
const hullTex = (p: Paint) => canvasTex(`tc-hull${p.rail}${p.stripe}${p.top}${p.low}`, 512, 256, (g) => {
  const band = (a: number, b: number, c: string) => { g.fillStyle = c; g.fillRect(0, (1 - b) * 256, 512, (b - a) * 256); };
  band(0, 0.4, p.low); band(0.4, 0.45, "#ece6d6"); band(0.45, 0.83, p.top); band(0.83, 0.9, p.stripe); band(0.9, 1, p.rail);
  speckle(g, `hp${p.top}`, 512, 256, 60, ["rgba(255,255,255,0.6)", "rgba(0,0,0,0.6)"], 20, 60, 0.07);
  // plank seams along, butt joints staggered
  g.globalAlpha = 0.45; g.fillStyle = "#1e1a16";
  for (let k = 1; k < 11; k++) { const y = (1 - k / 11) * 256; g.fillRect(0, y, 512, 1.6); for (let b = 0; b < 3; b++) g.fillRect(((b + (k % 2) * 0.5) / 3) * 512, y, 1.5, 256 / 11); }
  // worn paint: bare wood scuffs at the rail, rust-brown streaks from the fastenings, a green weed line
  speckle(g, `hw${p.top}`, 512, 50, 50, ["#8c6a46", "#6b5136"], 2, 7, 0.7);
  for (let i = 0; i < 28; i++) {
    const x = R(`hsx${p.top}${i}`) * 512, y = 26 + R(`hsy${i}`) * 40;
    const grd = g.createLinearGradient(0, y, 0, y + 70);
    grd.addColorStop(0, "rgba(90,52,28,0.45)"); grd.addColorStop(1, "rgba(90,52,28,0)");
    g.fillStyle = grd; g.globalAlpha = 1; g.fillRect(x, y, 2 + R(`hsw${i}`) * 3, 70);
  }
  g.globalAlpha = 0.5; g.fillStyle = "#3e4a2a"; g.fillRect(0, 0.58 * 256, 512, 5);
  g.globalAlpha = 1;
});
const woodTex = () => canvasTex("tc-wood", 256, 256, (g) => {
  g.fillStyle = "#8a6c4a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.globalAlpha = 0.2 + R(`wd${i}`) * 0.3; g.fillStyle = R(`wdc${i}`) > 0.5 ? "#6a5034" : "#a5855e"; g.fillRect(0, R(`wdy${i}`) * 256, 256, 1 + R(`wdh${i}`) * 2); }
  g.globalAlpha = 0.6; g.fillStyle = "#3d2e1f"; for (let k = 0; k < 8; k++) g.fillRect(0, k * 32, 256, 2);
  g.globalAlpha = 1;
});
/** a fishing net: diamond mesh on transparent */
const netTex = (col: string) => canvasTex(`tc-net${col}`, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.strokeStyle = col; g.lineWidth = 2.2;
  for (let k = -8; k <= 16; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k * 32, 256); g.lineTo(k * 32 + 256, 0); g.stroke(); }
});
/** a tower's face: floors of windows with frames, balconies, split AC boxes and monsoon stains (one tile 12 m x 48 m) */
const towerTex = (base: string) => canvasTex(`tc-tower${base}`, 256, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  const fl = 16, fh = 512 / fl;
  for (let f = 0; f < fl; f++) {
    const y = f * fh;
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, y + fh - 5, 256, 4); // slab edge / balcony
    for (let w = 0; w < 4; w++) {
      const x = 10 + w * 62;
      g.fillStyle = "#3a4650"; g.fillRect(x, y + 7, 40, fh - 15);
      g.fillStyle = R(`twl${base}${f}${w}`) > 0.7 ? "#8fa3ae" : "#56656f"; g.fillRect(x + 3, y + 9, 16, fh - 19); g.fillRect(x + 21, y + 9, 16, fh - 19);
      if (R(`twa${base}${f}${w}`) > 0.55) { g.fillStyle = "#e6e4dc"; g.fillRect(x + 42, y + fh - 14, 11, 7); }
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = R(`tsx${base}${i}`) * 256, y = R(`tsy${base}${i}`) * 512;
    const grd = g.createLinearGradient(0, y, 0, y + 90);
    grd.addColorStop(0, "rgba(60,58,50,0.3)"); grd.addColorStop(1, "rgba(60,58,50,0)");
    g.fillStyle = grd; g.fillRect(x, y, 4 + R(`tsw${i}`) * 8, 90);
  }
});
const ductTex = () => canvasTex("tc-duct", 64, 256, (g) => {
  g.fillStyle = "#d9a524"; g.fillRect(0, 0, 64, 256);
  for (let k = 0; k < 16; k++) { g.fillStyle = "rgba(70,50,10,0.45)"; g.fillRect(0, k * 16, 64, 3); g.fillStyle = "rgba(255,240,180,0.3)"; g.fillRect(0, k * 16 + 4, 64, 2); }
  speckle(g, "dct", 64, 256, 200, ["#7d6a3a", "#f0d27a"], 0.6, 2, 0.4);
});
/** the bored face: the cutter's concentric kerfs through weathered rock over basalt (mapped on the half disc) */
const faceTex = () => canvasTex("tc-face", 512, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#7e6c50"); grd.addColorStop(0.42, "#6f644f"); grd.addColorStop(0.55, "#4c4f50"); grd.addColorStop(1, "#45484a");
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  speckle(g, "fc1", 512, 512, 7000, ["#8d7d60", "#4f4a40", "#5e6264", "#3a3c3e"], 0.6, 2.2, 0.5);
  for (let k = 1; k < 22; k++) { g.globalAlpha = 0.35 + R(`fck${k}`) * 0.2; g.strokeStyle = k % 2 ? "#2a2722" : "#9a8f7c"; g.lineWidth = k % 2 ? 2.5 : 1.2; g.beginPath(); g.arc(256, 256, k * 11.6, 0, TAU); g.stroke(); }
  g.globalAlpha = 1;
});

// ---- small helpers -------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function flat(col: string, rough = 0.8, metal = 0): THREE.MeshStandardMaterial {
  const k = `${col}|${rough}|${metal}`;
  let m = matCache.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }); matCache.set(k, m); }
  return m;
}
const glowCache = new Map<string, THREE.MeshBasicMaterial>();
function glow(col: string): THREE.MeshBasicMaterial {
  let m = glowCache.get(col);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); glowCache.set(col, m); }
  return m;
}
const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
function mat(p: V3, rot: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): THREE.Matrix4 {
  return new THREE.Matrix4().compose(v3(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])), v3(s));
}
/** a unit cylinder (along y, height 1) from a to b with radius r */
function rod(a: V3, b: V3, r: number): THREE.Matrix4 {
  const A = v3(a), B = v3(b);
  const d = B.clone().sub(A); const L = d.length(); d.normalize();
  const ref = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const s = new THREE.Vector3().crossVectors(d, ref).normalize();
  const u = new THREE.Vector3().crossVectors(s, d).normalize();
  const m = new THREE.Matrix4().makeBasis(u.multiplyScalar(r), d.multiplyScalar(L), s.multiplyScalar(r));
  m.setPosition(A.add(B).multiplyScalar(0.5));
  return m;
}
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

/** a vertical face as strips over `us`: between bot(u) and top(u), minus an optional hole interval per u */
function faceGeo(us: number[], top: (u: number) => number, bot: (u: number) => number, place: (u: number, y: number) => V3, uvOf: (u: number, y: number) => [number, number],
  hole?: (u: number) => [number, number] | null, col?: (u: number, y: number) => THREE.Color): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], cols: number[] = [], idx: number[] = [];
  const quad = (u0: number, a0: number, b0: number, u1: number, a1: number, b1: number) => {
    if (b0 - a0 < 1e-4 && b1 - a1 < 1e-4) return;
    const base = pos.length / 3;
    for (const [u, y] of [[u0, a0], [u1, a1], [u1, b1], [u0, b0]] as [number, number][]) {
      pos.push(...place(u, y)); uv.push(...uvOf(u, y));
      if (col) { const c = col(u, y); cols.push(c.r, c.g, c.b); }
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  for (let i = 0; i < us.length - 1; i++) {
    const u0 = us[i]!, u1 = us[i + 1]!;
    const t0 = top(u0), t1 = top(u1), b0 = Math.min(bot(u0), t0), b1 = Math.min(bot(u1), t1);
    const h = hole ? hole((u0 + u1) / 2) : null;
    if (!h) { quad(u0, b0, t0, u1, b1, t1); continue; }
    const h0 = hole!(u0) ?? h, h1 = hole!(u1) ?? h;
    quad(u0, b0, Math.max(b0, Math.min(t0, h0[0])), u1, b1, Math.max(b1, Math.min(t1, h1[0])));
    quad(u0, Math.min(t0, Math.max(b0, h0[1])), t0, u1, Math.min(t1, Math.max(b1, h1[1])), t1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (col) g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const range = (a: number, b: number, step: number, extra: number[] = []) => {
  const out: number[] = [];
  for (let x = a; x < b; x += step) out.push(x);
  out.push(b, ...extra.filter((e) => e > a && e < b));
  return [...new Set(out)].sort((p, q) => p - q);
};
/** a height field over a rectangle, wound to face up */
function heightGeo(x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, h: (x: number, z: number) => number, col: (x: number, z: number, y: number) => THREE.Color): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], cols: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz), y = h(x, z);
    pos.push(x, y, z); uv.push(x / 6, z / 6);
    const c = col(x, z, y); cols.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---- materials -----------------------------------------------------------------------------------------------------

function useSoil() {
  return useMemo(() => ({
    silt: new THREE.MeshStandardMaterial({ map: siltTex(), vertexColors: true, color: "#8c8678", roughness: 0.55, side: THREE.DoubleSide }),
    clay: new THREE.MeshStandardMaterial({ map: clayTex(), vertexColors: true, color: "#e4e2e6", roughness: 0.72, side: THREE.DoubleSide }),
    weath: new THREE.MeshStandardMaterial({ map: weathTex(), vertexColors: true, color: "#f4e6cf", roughness: 0.9, side: THREE.DoubleSide }),
    basalt: new THREE.MeshStandardMaterial({ map: basaltTex(), vertexColors: true, color: "#b9bec4", roughness: 0.8, side: THREE.DoubleSide }),
    mud: new THREE.MeshStandardMaterial({ map: mudTex(), vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }),
    waterCut: new THREE.MeshStandardMaterial({ map: murkTex(), vertexColors: true, roughness: 0.25, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }),
    surfaceFlat: new THREE.MeshPhysicalMaterial({ color: "#4e5442", roughness: 0.1, metalness: 0, normalMap: rippleTex(), normalScale: new THREE.Vector2(0.16, 0.16), envMapIntensity: 1.1 }),
    surface: new THREE.MeshPhysicalMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.1, metalness: 0, normalMap: rippleTex(), normalScale: new THREE.Vector2(0.16, 0.16), envMapIntensity: 1.1, side: THREE.DoubleSide }),
    pool: new THREE.MeshPhysicalMaterial({ color: "#6d7663", roughness: 0.04, metalness: 0, envMapIntensity: 1.2 }),
  }), []);
}
type Soil = ReturnType<typeof useSoil>;

const WATER_TOP = new THREE.Color("#8fa088"), WATER_DEEP = new THREE.Color("#26332e");
const waterCol = (_u: number, y: number) => WATER_TOP.clone().lerp(WATER_DEEP, clamp01(-y / 8));
const groundCol = (x: number, z: number, y: number) => {
  const n = R(`gc${Math.round(x / 3)}:${Math.round(z / 3)}`);
  if (y < -0.1) return new THREE.Color("#5a5245");
  const ax = Math.abs(x) - wig(z, x < 0 ? -1 : 1);
  if (ax < CREEK.bank - 4) return new THREE.Color("#5e564a").lerp(new THREE.Color("#7b705e"), clamp01(y * 0.9 + n * 0.3)); // wet to drier mud
  return new THREE.Color("#4d4434").lerp(new THREE.Color("#55583a"), n * 0.6); // mangrove floor: litter and algae
};

/** the strata under any vertical face: [top, bottom, material] per layer, the water first */
function layers(top: (u: number) => number, xOf: (u: number) => number, zOf: (u: number) => number, soil: Soil) {
  const bed = (u: number) => Math.min(top(u), bedAt(xOf(u), zOf(u)));
  const silt = (u: number) => siltBot(xOf(u), zOf(u));
  return [
    { m: soil.silt, top: bed, bot: silt },
    { m: soil.clay, top: silt, bot: (u: number) => clayBot(xOf(u)) },
    { m: soil.weath, top: (u: number) => clayBot(xOf(u)), bot: (u: number) => weathBot(xOf(u)) },
    { m: soil.basalt, top: (u: number) => weathBot(xOf(u)), bot: () => CREEK.bottom },
  ];
}
const LayerFace: React.FC<{ us: number[]; place: (u: number, y: number) => V3; uvOf: (u: number, y: number) => [number, number]; xOf: (u: number) => number; zOf: (u: number) => number; hole?: (u: number) => [number, number] | null; water?: boolean; soil: Soil }> = ({ us, place, uvOf, xOf, zOf, hole, water = true, soil }) => {
  const key = `${us[0]}|${us[us.length - 1]}|${us.length}|${place(1, 1).join(",")}|${hole ? hole((us[0]! + us[us.length - 1]!) / 2)?.join(",") : ""}`;
  const geos = useMemo(() => {
    const top = (u: number) => bedAt(xOf(u), zOf(u));
    const L = layers(top, xOf, zOf, soil).map((l) => ({ m: l.m, g: faceGeo(us, l.top, l.bot, place, uvOf, hole, mottle) }));
    const w = water ? faceGeo(us, (u) => (Math.abs(xOf(u)) <= CREEK.water ? 0 : -50), (u) => Math.min(0, bedAt(xOf(u), zOf(u))), place, uvOf, undefined, waterCol) : null;
    return { L, w };
  }, [key]);
  return (
    <group>
      {geos.L.map((l, i) => <mesh key={i} geometry={l.g} material={l.m} receiveShadow />)}
      {geos.w && <mesh geometry={geos.w} material={soil.waterCut} renderOrder={2} />}
    </group>
  );
};

/** large-scale mottling and bedding of a cut face (vertex colours), so the layers read from across the room */
const mottle = (u: number, y: number) => {
  const n = 0.5 + 0.5 * Math.sin(u * 0.07 + y * 0.13) * Math.sin(u * 0.023 - y * 0.05 + 1.3);
  const v = 0.8 + 0.26 * n + 0.07 * Math.sin(y * 1.7 + Math.sin(u * 0.05) * 2) + 0.05 * Math.sin(u * 0.31 + y * 0.4);
  return new THREE.Color(v, v, v);
};

// ---- the ground block ----------------------------------------------------------------------------------------------

const Block: React.FC<{ soil: Soil; tunnelTo: number; cut: number }> = ({ soil, tunnelTo, cut }) => {
  const C = CREEK;
  const ground = useMemo(() => heightGeo(-C.W, C.W, -C.D, 0, 220, 130, bedAt, groundCol), []);
  const band = (x: number): [number, number] | null => (x >= C.start - 1 && x <= tunnelTo + 1e-6 ? [C.axis - C.Rb, C.axis + C.Rb] : null);
  const circ = (z: number): [number, number] | null => (z >= -C.Rb && z <= 0 ? [C.axis - Math.sqrt(Math.max(0, C.Rb * C.Rb - z * z)), C.axis + Math.sqrt(Math.max(0, C.Rb * C.Rb - z * z))] : null);
  const frontXs = useMemo(() => range(-C.W, C.W, 1.5, [tunnelTo, -C.water, C.water]), [tunnelTo]);
  const sideZs = useMemo(() => range(-C.D, 0, 0.5), []);
  const xc = -C.W + 2 * C.W * sm(cut);
  return (
    <group>
      <mesh geometry={ground} material={soil.mud} receiveShadow castShadow />
      {/* the cut face, the tunnel's band cut out up to the face */}
      <LayerFace soil={soil} us={frontXs} place={(u, y) => [u, y, 0]} uvOf={(u, y) => [u / 8, y / 8]} xOf={(u) => u} zOf={() => 0} hole={band} />
      {/* the left side (the tunnel's mouth as a half circle), the right side and the back */}
      <LayerFace soil={soil} us={sideZs} place={(u, y) => [-C.W, y, u]} uvOf={(u, y) => [u / 8, y / 8]} xOf={() => -C.W} zOf={(u) => u} hole={circ} water={false} />
      <LayerFace soil={soil} us={sideZs} place={(u, y) => [C.W, y, u]} uvOf={(u, y) => [u / 8, y / 8]} xOf={() => C.W} zOf={(u) => u} water={false} />
      <LayerFace soil={soil} us={range(-C.W, C.W, 2, [-C.water, C.water])} place={(u, y) => [u, y, -C.D]} uvOf={(u, y) => [u / 8, y / 8]} xOf={(u) => u} zOf={() => -C.D} />
      {cut < 0.999 && <Slab soil={soil} xc={xc} tunnelTo={tunnelTo} />}
    </group>
  );
};

/** the ground still uncut in front of the section, from x = xc to the right edge (the knife moves left to right) */
const Slab: React.FC<{ soil: Soil; xc: number; tunnelTo: number }> = ({ soil, xc, tunnelTo }) => {
  const C = CREEK;
  const F = C.front;
  const k = Math.round(xc * 2) / 2;
  const top = useMemo(() => heightGeo(k, C.W, 0, F, Math.max(2, Math.round((C.W - k) / 2)), 13, bedAt, groundCol), [k]);
  const wx0 = Math.max(k, -C.water), wx1 = C.water;
  const ringEnd = tunnelTo - C.machineLen;
  const inTunnel = k >= C.start && k < tunnelTo;
  const circ = (z: number): [number, number] | null => (inTunnel && z >= 0 && z <= C.Rb ? [C.axis - Math.sqrt(Math.max(0, C.Rb * C.Rb - z * z)), C.axis + Math.sqrt(Math.max(0, C.Rb * C.Rb - z * z))] : null);
  const zs = useMemo(() => range(0, F, 0.5), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(C.Ri, C.Ro, 48, 1, -Math.PI / 2, Math.PI), []);
  const groutGeo = useMemo(() => new THREE.RingGeometry(C.Ro, C.Rb, 48, 1, -Math.PI / 2, Math.PI), []);
  const holeGeo = useMemo(() => new THREE.CircleGeometry(C.Rb, 48, -Math.PI / 2, Math.PI), []);
  return (
    <group>
      <mesh geometry={top} material={soil.mud} receiveShadow castShadow />
      {wx1 > wx0 && <mesh position={[(wx0 + wx1) / 2, 0, F / 2]} rotation-x={-Math.PI / 2} material={soil.surfaceFlat} receiveShadow><planeGeometry args={[wx1 - wx0, F]} /></mesh>}
      <LayerFace soil={soil} us={range(k, C.W, 1.5, [C.water])} place={(u, y) => [u, y, F]} uvOf={(u, y) => [u / 8, y / 8]} xOf={(u) => u} zOf={() => F} />
      <LayerFace soil={soil} us={zs} place={(u, y) => [k, y, u]} uvOf={(u, y) => [u / 8, y / 8]} xOf={() => k} zOf={(u) => u} hole={circ} water={Math.abs(k) < C.water} />
      <LayerFace soil={soil} us={zs} place={(u, y) => [C.W, y, u]} uvOf={(u, y) => [u / 8, y / 8]} xOf={() => C.W} zOf={(u) => u} water={false} />
      {inTunnel && (
        <group position={[k, C.axis, 0]} rotation-y={-Math.PI / 2}>
          {k < ringEnd && <mesh geometry={ringGeo} material={flat("#bdb8ad", 0.85)} position={[0, 0, 0.01]} />}
          <mesh geometry={groutGeo} material={flat("#9b968a", 0.95)} position={[0, 0, 0.01]} />
          {k >= ringEnd && <mesh geometry={ringGeo} material={flat("#6a6258", 0.9)} position={[0, 0, 0.01]} />}
          <mesh geometry={holeGeo} material={flat("#1d1c1a", 1)} position={[0, 0, -0.6]} />
        </group>
      )}
    </group>
  );
};

/** pebbles, clasts and shells standing out of the cut face, and real cracks in the rock (none in the tunnel's band) */
const FaceDetail: React.FC<{ tunnelTo: number; seep: number }> = ({ tunnelTo, seep }) => {
  const C = CREEK;
  const inBand = (x: number, y: number) => x < tunnelTo + 1 && Math.abs(y - C.axis) < C.Rb + 0.4;
  const stoneGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const shellGeo = useMemo(() => new THREE.SphereGeometry(1, 8, 4, 0, TAU, 0, Math.PI / 2), []);
  const stoneMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, flatShading: true }), []);
  const { stones, stoneCols, shellMs } = useMemo(() => {
    const stones: THREE.Matrix4[] = [], stoneCols: THREE.Color[] = [], shellMs: THREE.Matrix4[] = [];
    const sc = ["#9a8f7e", "#6f6a62", "#8a7a5e", "#a59a86", "#5e5a52"];
    for (let i = 0; i < 420 && stones.length < 230; i++) {
      const x = (R(`ps${i}`) - 0.5) * 2 * C.W, y = lerp(clayBot(x), weathBot(x), R(`py${i}`));
      if (inBand(x, y)) continue;
      const s = 0.12 + Math.pow(R(`pz${i}`), 2) * 0.55;
      stones.push(mat([x, y, 0.02], [R(`pa${i}`) * 3, R(`pb${i}`) * 3, R(`pc${i}`) * 3], [s * 1.3, s, s * 0.6]));
      stoneCols.push(new THREE.Color(sc[i % sc.length]!));
    }
    for (let i = 0; i < 200; i++) {
      const x = (R(`sh${i}`) - 0.5) * 2 * C.W, b = bedAt(x, 0);
      const y = lerp(b - 0.3, clayBot(x) + 0.5, Math.pow(R(`shy${i}`), 1.6));
      if (b > 1.6) continue;
      const s = 0.05 + R(`shs${i}`) * 0.08;
      shellMs.push(mat([x, y, 0.005], [Math.PI / 2, 0, R(`sha${i}`) * 3], [s * 1.3, s * 0.3, s]));
    }
    return { stones, stoneCols, shellMs };
  }, [tunnelTo]);
  // cracks: ribbons of quads along a seeded walk, in the weathered rock and basalt; calcite veins in the basalt
  const cracks = useMemo(() => {
    const dark: number[] = [], wet: number[] = [], vein: number[] = [];
    const ribbon = (out: number[], pts: [number, number][], w: number) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i]!, [x1, y1] = pts[i + 1]!;
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
        const nx = (-dy / L) * w * (1 - i / pts.length), ny = (dx / L) * w * (1 - i / pts.length);
        const nx1 = (-dy / L) * w * (1 - (i + 1) / pts.length), ny1 = (dx / L) * w * (1 - (i + 1) / pts.length);
        out.push(x0 - nx, y0 - ny, 0.03, x1 - nx1, y1 - ny1, 0.03, x1 + nx1, y1 + ny1, 0.03, x0 - nx, y0 - ny, 0.03, x1 + nx1, y1 + ny1, 0.03, x0 + nx, y0 + ny, 0.03);
      }
    };
    for (let i = 0; i < 60; i++) {
      let x = (R(`cx${i}`) - 0.5) * 2 * (C.W - 6);
      const basalt = i % 3 === 0;
      let y = basalt ? lerp(weathBot(x) - 2, C.bottom + 4, R(`cy${i}`)) : lerp(clayBot(x) - 1, weathBot(x) + 1, R(`cy${i}`));
      const pts: [number, number][] = [[x, y]];
      let a = -Math.PI / 2 + (R(`ca${i}`) - 0.5) * 2.2;
      const n = 6 + Math.floor(R(`cn${i}`) * 7);
      let ok = true;
      for (let k = 0; k < n; k++) {
        a += (R(`ct${i}:${k}`) - 0.5) * 1.1;
        const st = 0.7 + R(`cs${i}:${k}`) * 1.8;
        x += Math.cos(a) * st; y += Math.sin(a) * st;
        if (inBand(x, y) || y > clayBot(x) || y < C.bottom + 1) { ok = pts.length > 2; break; }
        pts.push([x, y]);
      }
      if (!ok || pts.length < 3) continue;
      const nearFace = Math.abs(pts[0]![0] - tunnelTo) < 30;
      const out = i % 7 === 3 && basalt ? vein : nearFace ? wet : dark;
      ribbon(out, pts, 0.03 + R(`cw${i}`) * 0.06);
    }
    const mk = (a: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; };
    return { dark: mk(dark), wet: mk(wet), vein: mk(vein) };
  }, [tunnelTo]);
  const wetMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#1b1712", side: THREE.DoubleSide }), []);
  wetMat.color.set(new THREE.Color("#1b1712").lerp(new THREE.Color("#3f8fbf"), sm(seep)));
  return (
    <group>
      <Inst geo={stoneGeo} mat={stoneMat} mats={stones} colors={stoneCols} />
      <Inst geo={shellGeo} mat={flat("#e3dbc8", 0.5)} mats={shellMs} shadow={false} />
      <mesh geometry={cracks.dark} material={useMemo(() => new THREE.MeshBasicMaterial({ color: "#2a2118", side: THREE.DoubleSide }), [])} />
      <mesh geometry={cracks.wet} material={wetMat} />
      <mesh geometry={cracks.vein} material={useMemo(() => new THREE.MeshBasicMaterial({ color: "#d5cfbd", side: THREE.DoubleSide }), [])} />
      {/* thin dark lines where the layers meet */}
      <LayerLines tunnelTo={tunnelTo} />
    </group>
  );
};
const LayerLines: React.FC<{ tunnelTo: number }> = ({ tunnelTo }) => {
  const C = CREEK;
  const geo = useMemo(() => {
    const out: number[] = [];
    const line = (fy: (x: number) => number, w: number) => {
      for (let x = -C.W; x < C.W; x += 1.5) {
        const x1 = Math.min(C.W, x + 1.5), y0 = fy(x), y1 = fy(x1);
        const mid = (y0 + y1) / 2;
        if (x < tunnelTo + 1 && Math.abs(mid - C.axis) < C.Rb) continue;
        out.push(x, y0 - w, 0.025, x1, y1 - w, 0.025, x1, y1 + w, 0.025, x, y0 - w, 0.025, x1, y1 + w, 0.025, x, y0 + w, 0.025);
      }
    };
    line((x) => Math.min(0, bedAt(x, 0)) - 0.05, 0.14); line((x) => siltBot(x, 0), 0.1); line(clayBot, 0.2); line(weathBot, 0.2);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
    return g;
  }, [tunnelTo]);
  return <mesh geometry={geo} material={useMemo(() => new THREE.MeshBasicMaterial({ color: "#1c1610", transparent: true, opacity: 0.6, side: THREE.DoubleSide }), [])} />;
};

// ---- the water ------------------------------------------------------------------------------------------------------

const Water: React.FC<{ soil: Soil; t: number }> = ({ soil, t }) => {
  const C = CREEK;
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2 * C.water, C.D, 104, 120);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -C.D / 2);
    const p0 = g.attributes.position as THREE.BufferAttribute, cols: number[] = [];
    const sh = new THREE.Color("#8d8565"), dp = new THREE.Color("#33402f");
    for (let i = 0; i < p0.count; i++) { const d = clamp01(-bedAt(p0.getX(i), p0.getZ(i)) / 7.5); const c = sh.clone().lerp(dp, Math.pow(d, 0.6)); cols.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }, []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const edge = clamp01(-z / 3); // the cut's edge stays level so the section meets it
    p.setY(i, edge * (0.05 * Math.sin(0.33 * x + 0.21 * z - t * 0.09) + 0.035 * Math.sin(-0.21 * x + 0.47 * z - t * 0.13) + 0.02 * Math.sin(0.9 * x - 0.6 * z - t * 0.21)));
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  const n = soil.surface.normalMap!;
  n.repeat.set(17.3, 19.7);
  n.offset.set(t * 0.0009, t * 0.0013);
  (soil.waterCut.map as THREE.Texture).offset.set(t * 0.0006, 0);
  (soil.waterCut.map as THREE.Texture).repeat.set(1, 1);
  // a brighter waterline on the cut, and the meniscus foam
  return (
    <group>
      <mesh geometry={geo} material={soil.surface} receiveShadow />
      <mesh position={[0, -0.12, 0.04]} renderOrder={3}><planeGeometry args={[2 * C.water, 0.24]} /><meshBasicMaterial color="#d7e0d2" transparent opacity={0.6} toneMapped={false} depthWrite={false} /></mesh>
      {Array.from({ length: 70 }, (_, i) => {
        const x = -C.water + 4 + ((i * 3.01 + t * 0.03 * (i % 3 ? 1 : -1)) % (2 * C.water - 8) + 2 * C.water - 8) % (2 * C.water - 8);
        if (bedAt(x, 0) > -0.1) return null;
        return <mesh key={i} position={[x, -0.06 + 0.04 * Math.sin(t * 0.15 + i), 0.05]} material={glow("#eef1e8")}><circleGeometry args={[0.12 + 0.1 * R(`fo${i}`), 8]} /></mesh>;
      })}
      <Fish t={t} />
    </group>
  );
};

/** grey mullet drifting in the water behind the glass of the section */
const Fish: React.FC<{ t: number }> = ({ t }) => {
  const body = useMemo(() => new THREE.SphereGeometry(1, 12, 8), []);
  const tail = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-0.5, 0.35); s.lineTo(-0.42, 0); s.lineTo(-0.5, -0.35); s.closePath(); return new THREE.ShapeGeometry(s); }, []);
  const bm = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9b0ac", roughness: 0.3, metalness: 0.55 }), []);
  const bodies: THREE.Matrix4[] = [], tails: THREE.Matrix4[] = [];
  for (let i = 0; i < 22; i++) {
    const dir = R(`fd${i}`) > 0.5 ? 1 : -1;
    const span = 140;
    const x = ((R(`fx${i}`) * span + dir * t * (0.05 + R(`fv${i}`) * 0.05)) % span + span) % span - span / 2;
    const b = bedAt(x, -1);
    const y = lerp(b + 0.6, -0.8, R(`fy${i}`)) + 0.15 * Math.sin(t * 0.08 + i);
    if (y > -0.5 || y < b + 0.3) continue;
    const z = -0.6 - R(`fz${i}`) * 2.5;
    const s = 0.22 + R(`fs${i}`) * 0.14;
    const wag = 0.35 * Math.sin(t * 0.5 + i * 2);
    const base = mat([x, y, z], [0, dir > 0 ? 0 : Math.PI, 0], [1, 1, 1]);
    bodies.push(base.clone().multiply(mat([0, 0, 0], [0, 0, 0], [s, s * 0.26, s * 0.18])));
    tails.push(base.clone().multiply(mat([-s * 0.9, 0, 0], [0, wag, 0], [s * 0.9, s * 0.8, 1])));
  }
  return (
    <group>
      <Inst geo={body} mat={bm} mats={bodies} shadow={false} />
      <Inst geo={tail} mat={useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d958f", roughness: 0.4, side: THREE.DoubleSide }), [])} mats={tails} shadow={false} />
    </group>
  );
};

/** tide pools on the mud flats */
const Pools: React.FC<{ soil: Soil }> = ({ soil }) => {
  const geo = useMemo(() => new THREE.CircleGeometry(1, 20), []);
  const ms = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 400 && out.length < 90; i++) {
      const x = (R(`pl${i}`) > 0.5 ? 1 : -1) * lerp(CREEK.water - 2, CREEK.bank + 2, R(`plx${i}`)), z = -4 - R(`plz${i}`) * (CREEK.D - 8);
      const y = bedAt(x, z);
      if (y < 0.05 || y > 0.8) continue;
      const s = 0.6 + R(`pls${i}`) * 2.2;
      out.push(mat([x, y + 0.03, z], [-Math.PI / 2, 0, R(`pla${i}`) * 3], [s * 1.6, s, 1]));
    }
    return out;
  }, []);
  return <Inst geo={geo} mat={soil.pool} mats={ms} shadow={false} />;
};

// ---- mangroves -----------------------------------------------------------------------------------------------------

const Mangroves: React.FC = () => {
  const C = CREEK;
  const g = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.55, 1, 1, 7, 1); trunk.translate(0, 0.5, 0);
    const branch = new THREE.CylinderGeometry(0.6, 1, 1, 5, 1);
    const blob = new THREE.IcosahedronGeometry(1, 2);
    const bp = blob.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bp.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(bp, i);
      const k = 1 + 0.22 * Math.sin(v.x * 5.1 + v.y * 3.3) * Math.sin(v.z * 4.7 + 1) + 0.12 * Math.sin(v.y * 9 + v.x * 7);
      bp.setXYZ(i, v.x * k, v.y * k * 0.72, v.z * k);
    }
    blob.computeVertexNormals();
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.3, 0.9, 0), new THREE.Vector3(0.72, 0.5, 0), new THREE.Vector3(1, -0.15, 0)]);
    const root = new THREE.TubeGeometry(curve, 12, 0.035, 5, false);
    const pencil = new THREE.ConeGeometry(1, 1, 5); pencil.translate(0, 0.5, 0);
    // a flatter, more ragged crown for the grey mangroves (Avicennia) behind the fringe
    const flatBlob = new THREE.IcosahedronGeometry(1, 2);
    const fp = flatBlob.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(fp, i);
      const k = 1 + 0.3 * Math.sin(v.x * 7.3 + v.z * 2.1) * Math.sin(v.z * 6.1 - v.y * 3) + 0.15 * Math.sin(v.y * 13 + v.x * 11);
      fp.setXYZ(i, v.x * k, v.y * k * 0.5 - (v.y < 0 ? v.y * 0.2 : 0), v.z * k);
    }
    flatBlob.computeVertexNormals();
    return { trunk, branch, blob, root, pencil, flatBlob };
  }, []);
  const m = useMemo(() => ({
    bark: new THREE.MeshStandardMaterial({ map: barkMap(), color: "#9a8f80", roughness: 0.95 }),
    leaf: new THREE.MeshStandardMaterial({ map: leafMap(), color: "#ffffff", roughness: 0.85 }),
    root: new THREE.MeshStandardMaterial({ color: "#6a5a48", roughness: 0.9 }),
    pencil: new THREE.MeshStandardMaterial({ color: "#7d705c", roughness: 0.9 }),
  }), []);
  const data = useMemo(() => {
    const trunks: THREE.Matrix4[] = [], branches: THREE.Matrix4[] = [], blobs: THREE.Matrix4[] = [], blobCols: THREE.Color[] = [], roots: THREE.Matrix4[] = [], pencils: THREE.Matrix4[] = [], flats: THREE.Matrix4[] = [], flatCols: THREE.Color[] = [];
    const greens = ["#4a6330", "#56703a", "#3d5629", "#62734a", "#5a6b43", "#45602f", "#34492a", "#6e7d4c"];
    const greys = ["#6b7a5a", "#7a8a58", "#5d6c4c", "#869266", "#71805a"];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 900 && trunks.length < (s < 0 ? 330 : 660); i++) {
        const z = -3 - R(`mz${s}${i}`) * (C.D - 6);
        const back = z < -150 ? 126 : C.W - 3;
        const ax = lerp(C.water - 4, back, Math.pow(R(`mx${s}${i}`), 0.8));
        const x = s * (ax + wig(z, s));
        if (Math.abs(x) > C.W - 2) continue;
        const y0 = bedAt(x, z);
        if (y0 < -0.5) continue;
        const front = Math.abs(x) - wig(z, s) < C.bank - 4; // the seaward fringe: stilt roots in the water
        const H = (front ? 3.5 : 4.5) + R(`mh${s}${i}`) * (front ? 3 : 4.5);
        const tr = 0.14 + R(`mr${s}${i}`) * 0.12;
        const lean: V3 = [(R(`ml${s}${i}`) - 0.5) * 0.18, 0, (R(`mn${s}${i}`) - 0.5) * 0.18];
        const base: V3 = [x, y0 + (front ? 1.1 : 0), z];
        trunks.push(mat(base, lean, [tr, H * 0.72 - (front ? 1.1 : 0), tr]));
        const top: V3 = [x + lean[2] * H * 0.5, y0 + H * 0.72, z - lean[0] * H * 0.5];
        const nb = 3 + Math.floor(R(`mb${s}${i}`) * 2);
        for (let b = 0; b < nb; b++) {
          const a = (b / nb) * TAU + R(`mba${s}${i}${b}`);
          const from: V3 = [top[0], top[1] - H * (0.12 + 0.1 * b / nb), top[2]];
          const to: V3 = [from[0] + Math.cos(a) * (1 + R(`mbl${i}${b}`) * 1.4), from[1] + 1 + R(`mbh${i}${b}`) * 0.8, from[2] + Math.sin(a) * (1 + R(`mbl${i}${b}`) * 1.4)];
          branches.push(rod(from, to, tr * 0.45));
          const bs = 1 + R(`mbs${s}${i}${b}`) * 0.9;
          if (front) {
            blobs.push(mat([to[0], to[1] + 0.3, to[2]], [0, R(`mbr${i}${b}`) * 3, 0], [bs * 1.2, bs, bs * 1.2]));
            blobCols.push(new THREE.Color(greens[(i + b) % greens.length]!).multiplyScalar(0.8 + R(`mbc${i}${b}`) * 0.4));
          } else {
            flats.push(mat([to[0], to[1] + 0.2, to[2]], [0, R(`mbr${i}${b}`) * 3, 0], [bs * 1.6, bs * (0.8 + R(`mbf${i}${b}`) * 0.6), bs * 1.4]));
            flatCols.push(new THREE.Color(greys[(i + b) % greys.length]!).multiplyScalar(0.8 + R(`mbc${i}${b}`) * 0.4));
          }
        }
        const cs = 1.4 + R(`mcs${s}${i}`) * 1.2;
        blobs.push(mat([top[0], top[1] + 1.4, top[2]], [0, R(`mct${i}`) * 3, 0], [cs * 1.3, cs, cs * 1.3]));
        blobCols.push(new THREE.Color(greens[i % greens.length]!));
        if (front) {
          const nr = 9 + Math.floor(R(`mrn${s}${i}`) * 6);
          for (let k = 0; k < nr; k++) {
            const a = (k / nr) * TAU + R(`mra${i}${k}`) * 0.5;
            const spread = 1.1 + R(`mrs${i}${k}`) * 1.2, hh = 1.2 + R(`mrh${i}${k}`) * 0.9;
            roots.push(mat([x, y0 + 0.05, z], [0, a, 0], [spread, hh, 1.4]));
          }
        }
      }
      // the seaward fringe all along the bank: red mangroves on arching stilt roots, standing in the shallows
      for (let k = 0; k < 110; k++) {
        const z = -3 - (k + R(`fz${s}${k}`) * 0.8) * ((C.D - 6) / 110);
        const ax = C.water - 5 + R(`fx${s}${k}`) * 6;
        const x = s * (ax + wig(z, s));
        const y0 = bedAt(x, z);
        if (y0 < -0.8) continue;
        const H = 3.2 + R(`fh${s}${k}`) * 2.6, lift = 1.2 + R(`fl${s}${k}`) * 0.5, tr = 0.12 + R(`fr${s}${k}`) * 0.08;
        trunks.push(mat([x, y0 + lift, z], [(R(`fa${k}`) - 0.5) * 0.2, 0, (R(`fb${k}`) - 0.5) * 0.2], [tr, H - lift, tr]));
        const nr = 11 + Math.floor(R(`fn${s}${k}`) * 6);
        for (let q = 0; q < nr; q++) {
          const a = (q / nr) * TAU + R(`fra${s}${k}${q}`) * 0.6;
          roots.push(mat([x, y0 + 0.05, z], [0, a, 0], [1.3 + R(`frs${k}${q}`) * 1.4, lift + 0.2 + R(`frh${k}${q}`) * 0.5, 1.6]));
        }
        const nb = 3 + Math.floor(R(`fnb${s}${k}`) * 3);
        for (let b = 0; b < nb; b++) {
          const a = (b / nb) * TAU + R(`fba${s}${k}${b}`);
          const rr = 0.8 + R(`fbr${k}${b}`) * 1.4, bs = 0.9 + R(`fbs${k}${b}`) * 0.9;
          blobs.push(mat([x + Math.cos(a) * rr, y0 + H + R(`fby${k}${b}`) * 0.8, z + Math.sin(a) * rr], [0, a, 0], [bs * 1.3, bs * 0.8, bs * 1.2]));
          blobCols.push(new THREE.Color(greens[(k + b) % greens.length]!).multiplyScalar(0.75 + R(`fbc${k}${b}`) * 0.45));
        }
      }
      // pencil roots (pneumatophores) in the mud around the trees
      for (let i = 0; i < 5200; i++) {
        const z = -2 - R(`pz${s}${i}`) * (C.D - 4);
        const ax = lerp(C.water - 8, C.bank + 10, R(`px${s}${i}`));
        const x = s * (ax + wig(z, s));
        const y0 = bedAt(x, z);
        if (y0 < -0.3) continue;
        const h = 0.12 + R(`ph${s}${i}`) * 0.25;
        pencils.push(mat([x, y0 - 0.02, z], [(R(`pa${i}`) - 0.5) * 0.3, 0, (R(`pb${i}`) - 0.5) * 0.3], [0.018, h, 0.018]));
      }
    }
    return { trunks, branches, blobs, blobCols, roots, pencils, flats, flatCols };
  }, []);
  return (
    <group>
      <Inst geo={g.trunk} mat={m.bark} mats={data.trunks} />
      <Inst geo={g.branch} mat={m.bark} mats={data.branches} />
      <Inst geo={g.blob} mat={m.leaf} mats={data.blobs} colors={data.blobCols} />
      <Inst geo={g.flatBlob} mat={m.leaf} mats={data.flats} colors={data.flatCols} />
      <Inst geo={g.root} mat={m.root} mats={data.roots} />
      <Inst geo={g.pencil} mat={m.pencil} mats={data.pencils} shadow={false} />
    </group>
  );
};

// ---- flamingos -----------------------------------------------------------------------------------------------------

/** lesser flamingos feeding in the shallows of the left bank (heads down) and a few standing */
const Flamingos: React.FC<{ t: number }> = ({ t }) => {
  const g = useMemo(() => {
    const neckUp = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, 0.68, 0), new THREE.Vector3(0.3, 0.86, 0), new THREE.Vector3(0.18, 1.0, 0), new THREE.Vector3(0.26, 1.12, 0)]), 10, 0.028, 5);
    const neckDown = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, 0.66, 0), new THREE.Vector3(0.38, 0.62, 0), new THREE.Vector3(0.48, 0.32, 0), new THREE.Vector3(0.44, 0.08, 0)]), 10, 0.028, 5);
    return { body: new THREE.SphereGeometry(1, 14, 10), neckUp, neckDown, leg: new THREE.CylinderGeometry(1, 1, 1, 5), beak: new THREE.ConeGeometry(1, 1, 6) };
  }, []);
  const m = useMemo(() => ({
    pink: new THREE.MeshStandardMaterial({ color: "#efb1bb", roughness: 0.75 }),
    deep: new THREE.MeshStandardMaterial({ color: "#d9566f", roughness: 0.7 }),
    black: new THREE.MeshStandardMaterial({ color: "#1d1a1b", roughness: 0.6 }),
    leg: new THREE.MeshStandardMaterial({ color: "#c95a6c", roughness: 0.6 }),
  }), []);
  const parts = useMemo(() => {
    const P = { body: [] as THREE.Matrix4[], wing: [] as THREE.Matrix4[], tip: [] as THREE.Matrix4[], up: [] as THREE.Matrix4[], down: [] as THREE.Matrix4[], head: [] as THREE.Matrix4[], beak: [] as THREE.Matrix4[], leg: [] as THREE.Matrix4[] };
    for (let i = 0; i < 300 && P.body.length < 46; i++) {
      const z = -26 - R(`flz${i}`) * 80;
      const x = -(lerp(CREEK.flatIn - 6, CREEK.water - 1, R(`flx${i}`)) + wig(z, -1));
      const y0 = Math.max(bedAt(x, z), -0.25);
      if (bedAt(x, z) < -0.45) continue;
      const feeding = R(`flf${i}`) > 0.3;
      const B = mat([x, y0, z], [0, R(`fly${i}`) * TAU, 0], [1.1, 1.1, 1.1]);
      const L = (p: V3, r: V3, s: V3) => B.clone().multiply(mat(p, r, s));
      P.body.push(L([0, 0.66, 0], [0, 0, feeding ? -0.25 : -0.1], [0.32, 0.17, 0.16]));
      P.wing.push(L([-0.05, 0.7, 0], [0, 0, feeding ? -0.25 : -0.1], [0.24, 0.12, 0.165]));
      P.tip.push(L([-0.27, 0.68, 0], [0, 0, -0.2], [0.1, 0.05, 0.1]));
      (feeding ? P.down : P.up).push(L([0, 0, 0], [0, 0, 0], [1, 1, 1]));
      const hp: V3 = feeding ? [0.44, 0.07, 0] : [0.27, 1.14, 0];
      P.head.push(L(hp, [0, 0, 0], [0.05, 0.045, 0.045]));
      P.beak.push(L([hp[0] + (feeding ? -0.02 : 0.06), hp[1] + (feeding ? -0.05 : -0.02), 0], [0, 0, feeding ? Math.PI : -1.9], [0.022, 0.09, 0.022]));
      const one = !feeding && R(`flo${i}`) > 0.5;
      P.leg.push(L([0.02, 0.27, 0.05], [0, 0, 0], [0.011, 0.6, 0.011]));
      if (!one) P.leg.push(L([-0.02, 0.27, -0.05], [0, 0, 0.08], [0.011, 0.6, 0.011]));
    }
    return P;
  }, []);
  void t;
  return (
    <group>
      <Inst geo={g.body} mat={m.pink} mats={parts.body} />
      <Inst geo={g.body} mat={m.deep} mats={parts.wing} />
      <Inst geo={g.body} mat={m.black} mats={parts.tip} />
      <Inst geo={g.neckUp} mat={m.pink} mats={parts.up} />
      <Inst geo={g.neckDown} mat={m.pink} mats={parts.down} />
      <Inst geo={g.body} mat={m.pink} mats={parts.head} />
      <Inst geo={g.beak} mat={m.black} mats={parts.beak} />
      <Inst geo={g.leg} mat={m.leg} mats={parts.leg} />
    </group>
  );
};

// ---- the jetty -----------------------------------------------------------------------------------------------------

const Jetty: React.FC = () => {
  const z0 = -34, x0 = -(CREEK.bank + wig(z0, -1)) - 2, x1 = -(CREEK.flatIn + wig(z0, -1)) + 6;
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: woodTex(), color: "#b7a088", roughness: 0.9 }), []);
  const { planks, posts } = useMemo(() => {
    const planks: THREE.Matrix4[] = [], posts: THREE.Matrix4[] = [];
    for (let x = x0; x < x1; x += 0.32) planks.push(mat([x, 1.6, z0 + (R(`jp${x.toFixed(2)}`) - 0.5) * 0.05], [0, (R(`jr${x.toFixed(2)}`) - 0.5) * 0.04, 0], [0.26, 0.06, 2.2 + (R(`jl${x.toFixed(2)}`) - 0.5) * 0.15]));
    for (let x = x0; x <= x1; x += 2.4) for (const dz of [-1, 1]) posts.push(rod([x, bedAt(x, z0 + dz) - 1, z0 + dz], [x + 0.05, 2.4, z0 + dz * 1.02], 0.09));
    return { planks, posts };
  }, []);
  const bx = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 7), []);
  return (
    <group>
      <Inst geo={bx} mat={wood} mats={planks} />
      <Inst geo={cyl} mat={flat("#5e4b38", 0.95)} mats={posts} />
      {[-1, 1].map((s) => <mesh key={s} position={[(x0 + x1) / 2, 1.48, z0 + s * 0.95]} material={flat("#6b553e", 0.9)} castShadow><BevelGeometry args={[x1 - x0, 0.18, 0.16]} /></mesh>)}
    </group>
  );
};

// ---- the fishing boats ---------------------------------------------------------------------------------------------

/** a lofted plank hull: x stern (-L/2) to bow (+L/2), y up from the keel, gunwale sheer rising to a tall bow */
function hullGeo(L: number, B: number, D: number, rise: number, inset = 0): THREE.BufferGeometry {
  const NS = 32, NG = 10;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const st = (t: number) => {
    const hb = Math.max(0.01, (B / 2) * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * t)), 0.55) - inset);
    const keel = -D * (1 - 0.85 * Math.pow(Math.max(0, (t - 0.7) / 0.3), 2)) * (0.9 + 0.1 * Math.sin(Math.PI * t)) + inset;
    const gun = rise * Math.pow(Math.max(0, (t - 0.62) / 0.38), 2) + 0.14 * Math.max(0, (0.14 - t) / 0.14) - inset * 0.3;
    return { hb, keel, gun };
  };
  for (let i = 0; i <= NS; i++) {
    const t = i / NS, x = -L / 2 + t * L;
    const { hb, keel, gun } = st(t);
    for (let j = 0; j <= 2 * NG; j++) {
      const s = (j - NG) / NG, a = Math.abs(s);
      pos.push(x, keel + (gun - keel) * Math.pow(a, 1.45), Math.sign(s) * hb * Math.pow(Math.sin((a * Math.PI) / 2), 0.7));
      uv.push((t * L) / 6, a);
    }
  }
  const row = 2 * NG + 1;
  for (let i = 0; i < NS; i++) for (let j = 0; j < 2 * NG; j++) { const a = i * row + j, b = a + row; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  // the transom: a fan from its centre
  const { keel, gun } = st(0);
  const c = pos.length / 3; pos.push(-L / 2, (keel + gun) / 2, 0); uv.push(0, 0.5);
  for (let j = 0; j < 2 * NG; j++) idx.push(c, j + 1, j);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function gunwale(L: number, B: number, D: number, rise: number, side: number): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const hb = (B / 2) * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * t)), 0.55);
    const gun = rise * Math.pow(Math.max(0, (t - 0.62) / 0.38), 2) + 0.14 * Math.max(0, (0.14 - t) / 0.14);
    pts.push(new THREE.Vector3(-L / 2 + t * L, gun, side * hb));
  }
  void D;
  return new THREE.CatmullRomCurve3(pts);
}
/** a flag on a pole, waving: a plane whose vertices ripple with the frame */
const Flag: React.FC<{ at: V3; w: number; h: number; col: string; t: number; ph: number; tri?: boolean }> = ({ at, w, h, col, t, ph, tri = false }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 10, 2);
    g.translate(w / 2, 0, 0);
    if (tri) { const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 - (p.getX(i) / w) * 0.95)); }
    return g;
  }, [w, h, tri]);
  const base = useMemo(() => Float32Array.from((geo.attributes.position as THREE.BufferAttribute).array), [geo]);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = base[i * 3]!;
    p.setZ(i, Math.sin(x * 5 - t * 0.35 + ph) * 0.09 * (x / w) + Math.sin(x * 11 - t * 0.6 + ph) * 0.025 * (x / w));
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return <mesh geometry={geo} position={at} material={useMemo(() => new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide }), [col])} castShadow />;
};
/** a heap of net: a lumpy mound wearing the net texture over a darker core */
const NetPile: React.FC<{ at: V3; s: V3; col: string; seed: string }> = ({ at, s, col, seed }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 1 + 0.18 * Math.sin(v.x * 7 + R(seed) * 9) * Math.sin(v.z * 6 + 2) + 0.08 * Math.sin(v.y * 14); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
    g.computeVertexNormals();
    return g;
  }, [seed]);
  const netM = useMemo(() => { const t = netTex(col).clone(); t.needsUpdate = true; t.repeat.set(6, 3); return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, roughness: 0.9, side: THREE.DoubleSide }); }, [col]);
  return (
    <group position={at} scale={s}>
      <mesh geometry={geo} material={flat(new THREE.Color(col).multiplyScalar(0.45).getStyle(), 0.95)} scale={0.94} castShadow />
      <mesh geometry={geo} material={netM} />
    </group>
  );
};
type BoatSpec = { L: number; B: number; D: number; rise: number; paint: Paint; cabin?: boolean; outrigger?: boolean; awning?: string; net: string; flags: string[]; crew: number; seed: string };
const BOATS: { spec: BoatSpec; at: V3; yaw: number; drift: number; netDown?: boolean }[] = [
  { spec: { L: 12.5, B: 3.7, D: 1.55, rise: 1.0, paint: { rail: "#b8322a", stripe: "#f0c23a", top: "#2f63ab", low: "#5d2a20" }, cabin: true, net: "#3f8a5e", flags: ["#f07a1e", "#d8262e", "#2a9a4a", "#f2d23a", "#2f5fc0"], crew: 2, seed: "b1" }, at: [-58, 0, -13], yaw: 0.25, drift: 0.012, netDown: true },
  { spec: { L: 7.2, B: 1.45, D: 0.72, rise: 0.55, paint: { rail: "#f2efe4", stripe: "#d0302a", top: "#2c8a6a", low: "#3a2a22" }, outrigger: true, net: "#e0702a", flags: ["#e5332a"], crew: 1, seed: "b2" }, at: [34, 0, -44], yaw: Math.PI + 0.35, drift: -0.02 },
  { spec: { L: 9.4, B: 2.7, D: 1.15, rise: 0.75, paint: { rail: "#2a2a2a", stripe: "#ffffff", top: "#d9a62a", low: "#7a2a22" }, awning: "#2f6fc0", net: "#4c6fb0", flags: ["#f07a1e", "#2a9a4a", "#d8262e"], crew: 1, seed: "b3" }, at: [-72, 0, -60], yaw: -0.6, drift: 0 },
];
const Boat: React.FC<{ spec: BoatSpec; t: number }> = ({ spec, t }) => {
  const { L, B, D, rise, paint } = spec;
  const outer = useMemo(() => hullGeo(L, B, D, rise), [L]);
  const inner = useMemo(() => hullGeo(L * 0.985, B, D, rise, 0.08), [L]);
  const rails = useMemo(() => [-1, 1].map((s) => new THREE.TubeGeometry(gunwale(L, B, D, rise, s), 40, 0.075, 6)), [L]);
  const m = useMemo(() => ({
    paint: new THREE.MeshStandardMaterial({ map: hullTex(paint), roughness: 0.6, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ map: woodTex(), color: "#c9b296", roughness: 0.9, side: THREE.DoubleSide }),
  }), [L]);
  const deckY = -D * 0.45;
  const deck = useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [];
    for (let i = 0; i <= 20; i++) { const t2 = 0.03 + (i / 20) * 0.84; const hb = (B / 2) * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * t2)), 0.55) * 0.86; pts.push([-L / 2 + t2 * L, hb]); }
    s.moveTo(pts[0]![0], -pts[0]![1]);
    pts.forEach(([x, z]) => s.lineTo(x, z));
    [...pts].reverse().forEach(([x, z]) => s.lineTo(x, -z));
    return new THREE.ShapeGeometry(s);
  }, [L]);
  const thwarts = useMemo(() => [0.25, 0.45, 0.62].map((f) => -L / 2 + f * L), [L]);
  const ribs = useMemo(() => Array.from({ length: Math.round(L / 0.6) }, (_, i) => -L / 2 + 0.5 + i * 0.6).filter((x) => x < L * 0.36), [L]);
  const tyre = useMemo(() => new THREE.TorusGeometry(0.28, 0.1, 8, 16), []);
  const floatG = useMemo(() => new THREE.SphereGeometry(0.13, 10, 8), []);
  const floatMs = useMemo(() => Array.from({ length: 9 }, (_, i) => mat([-L * 0.08 + (i % 3) * 0.3 + R(`fl${spec.seed}${i}`) * 0.1, deckY + 0.5 + Math.floor(i / 3) * 0.14, -B * 0.18 + (i % 3) * 0.15])), [L]);
  return (
    <group>
      <mesh geometry={outer} material={m.paint} castShadow receiveShadow />
      <mesh geometry={inner} material={m.wood} receiveShadow />
      {rails.map((g, i) => <mesh key={i} geometry={g} material={flat(paint.rail, 0.6)} castShadow />)}
      {/* the stem post rising at the bow, the sternpost */}
      <mesh position={[L / 2 - 0.05, rise * 0.75, 0]} rotation-z={-0.35} material={flat(paint.rail, 0.6)} castShadow><BevelGeometry args={[0.18, rise * 1.1 + 0.5, 0.16]} /></mesh>
      <mesh position={[-L / 2 + 0.04, 0.1, 0]} material={flat("#3a2a20", 0.8)}><BevelGeometry args={[0.14, 0.5, 0.2]} /></mesh>
      <mesh geometry={deck} position={[0, deckY, 0]} rotation-x={-Math.PI / 2} material={m.wood} receiveShadow />
      {ribs.map((x) => <mesh key={x} position={[x, deckY + 0.04, 0]} material={flat("#6a5034", 0.9)}><boxGeometry args={[0.07, 0.05, B * 0.7]} /></mesh>)}
      {thwarts.map((x) => <mesh key={x} position={[x, -0.25, 0]} material={m.wood} castShadow><BevelGeometry args={[0.28, 0.07, B * 0.82]} /></mesh>)}
      <NetPile at={[L * 0.04, deckY, B * 0.08]} s={[L * 0.11, 0.55, B * 0.22]} col={spec.net} seed={spec.seed} />
      <Inst geo={floatG} mat={flat("#f06a1e", 0.5)} mats={floatMs} />
      {/* tyres hung as fenders */}
      {!spec.outrigger && [-0.2, 0.1].map((f) => [-1, 1].map((s) => <mesh key={`${f}${s}`} geometry={tyre} position={[f * L, -0.2, s * (B / 2 + 0.06)]} rotation-y={0} material={flat("#1c1c1c", 0.85)} castShadow />))}
      {/* a coil of rope at the bow */}
      <mesh position={[L * 0.3, deckY + 0.08, 0]} rotation-x={Math.PI / 2} material={flat("#c9b07a", 0.9)}><torusGeometry args={[0.32, 0.07, 6, 18]} /></mesh>
      {spec.cabin && <Wheelhouse L={L} B={B} deckY={deckY} t={t} />}
      {spec.awning && (
        <group position={[-L * 0.3, 0, 0]}>
          {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 0.9, 0.9, sz * B * 0.36]} material={flat("#a88a5a", 0.9)} castShadow><cylinderGeometry args={[0.045, 0.05, 2, 6]} /></mesh>))}
          <mesh position={[0, 1.92, 0]} rotation-x={Math.PI / 2} material={flat(spec.awning, 0.85)} castShadow><cylinderGeometry args={[B * 0.42, B * 0.42, 2.1, 16, 1, true, 0, Math.PI]} /></mesh>
          <mesh position={[0.3, deckY + 0.3, 0]} material={flat("#efefe8", 0.5)} castShadow><BevelGeometry args={[0.9, 0.6, 0.7]} /></mesh>
          {[0, 1].map((k) => <mesh key={k} position={[1.6 + k * 0.55, deckY + 0.22, -B * 0.2]} material={flat("#8a6a3a", 0.95)} castShadow><cylinderGeometry args={[0.24, 0.19, 0.44, 12]} /></mesh>)}
        </group>
      )}
      {spec.outrigger && (
        <group>
          {[-0.12, 0.18].map((f) => <mesh key={f} position={[f * L, 0.12, -B * 0.5 - 1.1]} rotation-x={0.1} material={flat("#9c8058", 0.9)} castShadow><BevelGeometry args={[0.12, 0.1, 2.6]} /></mesh>)}
          <mesh position={[0.03 * L, -0.25, -B * 0.5 - 2.3]} rotation-z={Math.PI / 2} material={flat("#6f5638", 0.9)} castShadow><capsuleGeometry args={[0.16, L * 0.48, 4, 10]} /></mesh>
          {/* the outboard */}
          <group position={[-L / 2 - 0.15, 0.25, 0]}>
            <mesh material={flat("#262626", 0.45, 0.3)} castShadow><BevelGeometry args={[0.42, 0.5, 0.34]} /></mesh>
            <mesh position={[0, 0.3, 0]} material={flat("#d9d9d4", 0.4)} castShadow><BevelGeometry args={[0.46, 0.14, 0.38]} /></mesh>
            <mesh position={[-0.05, -0.7, 0]} material={flat("#3a3a3a", 0.5, 0.4)}><cylinderGeometry args={[0.05, 0.06, 1.0, 8]} /></mesh>
            <mesh position={[0.25, 0.05, 0]} rotation-z={-1.3} material={flat("#444", 0.6)}><cylinderGeometry args={[0.025, 0.025, 0.6, 6]} /></mesh>
          </group>
          {/* a paddle across the thwarts */}
          <mesh position={[L * 0.05, 0.02, 0.2]} rotation={[0, 0.2, Math.PI / 2 - 0.05]} material={flat("#a07a50", 0.9)}><cylinderGeometry args={[0.03, 0.03, 2.2, 6]} /></mesh>
        </group>
      )}
      {/* tall bamboo flag poles */}
      {spec.flags.map((c, i) => {
        const x = (spec.cabin ? -L * 0.42 : L * 0.38) + i * 0.08 * (spec.cabin ? 1 : -1), z = (i % 2 ? 1 : -1) * 0.25 * (i ? 1 : 0), h = (spec.cabin ? 5.2 : 3.4) - i * 0.35;
        return (
          <group key={i}>
            <mesh position={[x, h / 2 - 0.2, z]} material={flat("#b49a62", 0.85)} castShadow><cylinderGeometry args={[0.035, 0.05, h, 6]} /></mesh>
            <Flag at={[x, h - 0.6, z]} w={spec.cabin ? 1.1 : 0.8} h={spec.cabin ? 0.65 : 0.45} col={c} t={t} ph={i * 1.7} tri={i % 2 === 1} />
          </group>
        );
      })}
    </group>
  );
};
const Wheelhouse: React.FC<{ L: number; B: number; deckY: number; t: number }> = ({ L, B, deckY }) => {
  const x = -L * 0.3, w = 2.6, d = B * 0.62, h = 2.0;
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#2b3a42", roughness: 0.08, metalness: 0.1, envMapIntensity: 1.3 }), []);
  return (
    <group position={[x, deckY, 0]}>
      <mesh position={[0, h / 2, 0]} material={flat("#efe9d8", 0.7)} castShadow receiveShadow><BevelGeometry args={[w, h, d]} /></mesh>
      <mesh position={[0, 0.25, 0]} material={flat("#2f63ab", 0.6)}><BevelGeometry args={[w + 0.02, 0.18, d + 0.02]} /></mesh>
      {/* windows with frames, front and sides */}
      {[-0.55, 0.55].map((zz) => <group key={zz}><mesh position={[w / 2 + 0.005, h * 0.7, zz * d * 0.55]} rotation-y={Math.PI / 2} material={flat("#3a2a20", 0.8)}><planeGeometry args={[0.7, 0.62]} /></mesh><mesh position={[w / 2 + 0.012, h * 0.7, zz * d * 0.55]} rotation-y={Math.PI / 2} material={glass}><planeGeometry args={[0.6, 0.52]} /></mesh></group>)}
      {[-1, 1].map((s) => [-0.5, 0.35].map((xx) => <group key={`${s}${xx}`}><mesh position={[xx, h * 0.7, s * (d / 2 + 0.005)]} rotation-y={s > 0 ? 0 : Math.PI} material={flat("#3a2a20", 0.8)}><planeGeometry args={[0.6, 0.52]} /></mesh><mesh position={[xx, h * 0.7, s * (d / 2 + 0.012)]} rotation-y={s > 0 ? 0 : Math.PI} material={glass}><planeGeometry args={[0.5, 0.42]} /></mesh></group>))}
      {/* the door, open-dark */}
      <mesh position={[-0.9, h * 0.45, d / 2 + 0.006]} material={flat("#3c2e24", 0.8)}><planeGeometry args={[0.55, 1.4]} /></mesh>
      {/* roof with overhang, a lamp, an exhaust and a horn */}
      <mesh position={[0.15, h + 0.06, 0]} material={flat("#d8d2c0", 0.7)} castShadow><BevelGeometry args={[w + 0.8, 0.1, d + 0.4]} /></mesh>
      <mesh position={[-0.9, h + 0.8, -d * 0.3]} material={flat("#2b2b2b", 0.5, 0.4)} castShadow><cylinderGeometry args={[0.07, 0.07, 1.5, 8]} /></mesh>
      <mesh position={[0.9, h + 0.3, 0]} material={flat("#e8e4d4", 0.4)}><cylinderGeometry args={[0.1, 0.12, 0.35, 10]} /></mesh>
      <mesh position={[0.4, h + 0.35, 0.3]} rotation-z={Math.PI / 2} material={flat("#c7c7c7", 0.3, 0.8)}><coneGeometry args={[0.08, 0.3, 10]} /></mesh>
      {/* a mast with the antenna and a light */}
      <mesh position={[0.6, h + 1.6, -0.2]} material={flat("#cfcfcf", 0.4, 0.6)}><cylinderGeometry args={[0.04, 0.05, 3.2, 6]} /></mesh>
      <mesh position={[0.6, h + 2.6, -0.2]} rotation-x={Math.PI / 2} material={flat("#cfcfcf", 0.4, 0.6)}><cylinderGeometry args={[0.02, 0.02, 1.2, 4]} /></mesh>
    </group>
  );
};

/** the boats on the water, bobbing and drifting with `t`, their wakes as rings; boat one's gill net hangs in the water */
const Boats: React.FC<{ t: number }> = ({ t }) => {
  const ringMats = useMemo(() => Array.from({ length: 9 }, () => new THREE.MeshBasicMaterial({ color: "#e8ece0", transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })), []);
  const ring = useMemo(() => new THREE.RingGeometry(0.94, 1, 48), []);
  const netCurtain = useMemo(() => { const tx = netTex("#2f5a44").clone(); tx.needsUpdate = true; tx.repeat.set(40, 10); return new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.35, roughness: 0.9, side: THREE.DoubleSide }); }, []);
  return (
    <group>
      {BOATS.map((b, i) => {
        const x = b.at[0] + b.drift * t, z = b.at[2];
        const bob = 0.07 * Math.sin(t * 0.11 + i * 2) + 0.03 * Math.sin(t * 0.23 + i);
        const roll = 0.03 * Math.sin(t * 0.09 + i * 1.3), pitch = 0.015 * Math.sin(t * 0.13 + i);
        return (
          <group key={i}>
            <group position={[x, b.spec.D * 0.68 + bob, z]} rotation={[roll, b.yaw, pitch]}>
              <Boat spec={b.spec} t={t + i * 40} />
              {b.spec.crew > 0 && <Person feet={[b.spec.L * 0.12, -b.spec.D * 0.45, -b.spec.B * 0.3]} yaw={Math.PI / 2 + 0.3} hands={[[b.spec.L * 0.12 + 0.3, 0.05, -b.spec.B * 0.46], [b.spec.L * 0.12 - 0.15, 0.08, -b.spec.B * 0.47]]} lean={0.35} shirt={["#d46a2a", "#e8e2cf", "#3a6ab0"][i]!} />}
              {b.spec.crew > 1 && <Person feet={[-b.spec.L * 0.12, -b.spec.D * 0.45, b.spec.B * 0.15]} yaw={-0.4} hands={[[-b.spec.L * 0.12 + 0.3, 0.6, b.spec.B * 0.32], [-b.spec.L * 0.12 + 0.35, 0.65, b.spec.B * 0.02]]} lean={0.1} shirt="#7a3a8a" />}
            </group>
            {[0, 1, 2].map((k) => {
              const u = ((t * 0.006 + k / 3 + i * 0.17) % 1 + 1) % 1;
              const mm = ringMats[i * 3 + k]!;
              mm.opacity = 0.28 * (1 - u);
              return <mesh key={k} geometry={ring} material={mm} position={[x, 0.12, z]} rotation-x={-Math.PI / 2} scale={[b.spec.L * (0.55 + u * 0.6), b.spec.L * (0.22 + u * 0.45), 1]} renderOrder={4} />;
            })}
            {b.netDown && (
              <group position={[x + 3, 0, -3.2]}>
                <mesh position={[8, -1.7, 0]} material={netCurtain}><planeGeometry args={[18, 3.2]} /></mesh>
                {Array.from({ length: 14 }, (_, k) => <mesh key={k} position={[-0.6 + k * 1.35, 0.06 + 0.03 * Math.sin(t * 0.12 + k), 0]} material={flat(k % 4 ? "#f06a1e" : "#f2f2ea", 0.5)} castShadow><sphereGeometry args={[0.16, 10, 8]} /></mesh>)}
                <mesh position={[8, -0.04, 0]} rotation-z={Math.PI / 2} material={flat("#d8c69a", 0.9)}><cylinderGeometry args={[0.025, 0.025, 18, 5]} /></mesh>
                <mesh position={[8, -3.3, 0]} rotation-z={Math.PI / 2} material={flat("#3a3a3a", 0.7)}><cylinderGeometry args={[0.04, 0.04, 18, 5]} /></mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

// ---- the far banks: towers and pylons ------------------------------------------------------------------------------

const TOWER_COLS = ["#e9e3d4", "#e3c6a2", "#cdd5d8", "#d8b98d", "#c8bba8", "#efe6d6", "#b8c3c8", "#d9a888", "#dcd3bf"];
const ACCENT = ["#b5492f", "#3d6f9c", "#2f7a6a", "#c08a2a", "#7a4a8a"];
type TowerSpec = { p: V3; s: V3; m: number; rot: number; kind: number; face: number };
const City: React.FC = () => {
  const C = CREEK;
  const mats = useMemo(() => TOWER_COLS.map((c) => new THREE.MeshStandardMaterial({ map: towerTex(c), roughness: 0.85 })), []);
  const towers = useMemo(() => {
    const out: TowerSpec[] = [];
    for (const s of [-1, 1]) for (let i = 0; i < 120 && out.filter((o) => Math.sign(o.p[0]) === s).length < 15; i++) {
      const mid = R(`tk${s}${i}`) < 0.4;
      const w = (mid ? 22 : 15) + R(`tw${s}${i}`) * 10, d = (mid ? 14 : 13) + R(`td${s}${i}`) * 8;
      const h = mid ? 12 + Math.floor(R(`th${s}${i}`) * 5) * 3 : (s < 0 ? 48 : 40) + Math.floor(R(`th${s}${i}`) * 26) * 3;
      const x = s * lerp(124 + w / 2, C.W - w / 2 - 1, R(`tx${s}${i}`)), z = -150 - d / 2 - R(`tz${s}${i}`) * (C.D - 154 - d);
      if (out.some((o) => Math.abs(o.p[0] - x) < (o.s[0] + w) / 2 + 2.5 && Math.abs(o.p[2] - z) < (o.s[2] + d) / 2 + 2.5)) continue;
      out.push({ p: [x, 1.4, z], s: [w, h, d], m: Math.floor(R(`tm${s}${i}`) * mats.length), rot: (R(`tr${s}${i}`) - 0.5) * 0.3, kind: mid ? 0 : Math.floor(R(`tq${s}${i}`) * 3), face: -s });
    }
    return out;
  }, []);
  return (
    <group>
      {towers.map((o, i) => <Tower key={i} spec={o} mat={mats[o.m]!} seed={`t${i}`} />)}
      {[-1, 1].map((s) => [-130, -178].map((z) => <Pylon key={`${s}${z}`} at={[s * (C.bank - 2 + wig(z, s)), bedAt(s * (C.bank - 2 + wig(z, s)), z), z]} />))}
      <Wires />
    </group>
  );
};
/** one block: a box, a box with a setback top, or two offset wings; balconies on the creek side, a parapet, a lift
 * room, water tanks, a telecom mast or a painted crown frame on the roof */
const Tower: React.FC<{ spec: TowerSpec; mat: THREE.MeshStandardMaterial; seed: string }> = ({ spec, mat: m, seed }) => {
  const [w, h, d] = spec.s;
  const parts = useMemo(() => {
    if (spec.kind === 1) return [{ c: [0, 0] as [number, number], s: [w, h * 0.72, d] as V3 }, { c: [0, 0] as [number, number], s: [w * 0.72, h, d * 0.8] as V3 }];
    if (spec.kind === 2) return [{ c: [-w * 0.22, -d * 0.18] as [number, number], s: [w * 0.56, h, d * 0.64] as V3 }, { c: [w * 0.22, d * 0.18] as [number, number], s: [w * 0.56, h * 0.9, d * 0.64] as V3 }];
    return [{ c: [0, 0] as [number, number], s: [w, h, d] as V3 }];
  }, [w, h, d, spec.kind]);
  const faceMats = useMemo(() => parts.map((pt) => {
    const mk = (rx: number) => { const mm = m.clone(); mm.map = m.map!.clone(); mm.map.needsUpdate = true; mm.map.repeat.set(rx / 12, pt.s[1] / 48); return mm; };
    const top = flat("#9a958a", 0.9);
    return [mk(pt.s[2]), mk(pt.s[2]), top, top, mk(pt.s[0]), mk(pt.s[0])];
  }), [parts]);
  const accent = ACCENT[Math.floor(R(`${seed}ac`) * ACCENT.length)]!;
  const bal = useMemo(() => {
    const slabs: THREE.Matrix4[] = [], rails: THREE.Matrix4[] = [];
    parts.forEach((pt) => {
      const fx = pt.c[0] + spec.face * (pt.s[0] / 2 + 0.6);
      for (let y = 7.5; y < pt.s[1] - 1; y += 3) for (const zz of [-0.25, 0.25]) {
        const zc = pt.c[1] + zz * pt.s[2];
        slabs.push(mat([fx, y, zc], [0, 0, 0], [1.2, 0.18, pt.s[2] * 0.32]));
        rails.push(mat([fx + spec.face * 0.58, y + 0.55, zc], [0, 0, 0], [0.06, 0.95, pt.s[2] * 0.32]));
      }
    });
    return { slabs, rails };
  }, [parts]);
  const bx = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const tall = parts.reduce((a, pt) => (pt.s[1] > a.s[1] ? pt : a), parts[0]!);
  const roof = R(`${seed}rf`);
  return (
    <group position={spec.p} rotation-y={spec.rot}>
      {parts.map((pt, i) => (
        <group key={i}>
          <mesh position={[pt.c[0], pt.s[1] / 2, pt.c[1]]} material={faceMats[i]!} castShadow receiveShadow><boxGeometry args={pt.s} /></mesh>
          <mesh position={[pt.c[0], pt.s[1] + 0.6, pt.c[1]]} material={flat("#cfc9bc", 0.9)}><BevelGeometry args={[pt.s[0] + 0.3, 1.2, pt.s[2] + 0.3]} /></mesh>
          {/* a painted band up the corner */}
          <mesh position={[pt.c[0] - spec.face * 0.0 + spec.face * (pt.s[0] / 2 + 0.05), pt.s[1] / 2, pt.c[1] + pt.s[2] * 0.47]} material={flat(accent, 0.8)}><boxGeometry args={[0.2, pt.s[1], pt.s[2] * 0.08]} /></mesh>
        </group>
      ))}
      <Inst geo={bx} mat={flat("#dcd7cc", 0.85)} mats={bal.slabs} />
      <Inst geo={bx} mat={flat("#7d8a90", 0.4, 0.4)} mats={bal.rails} shadow={false} />
      <mesh position={[0, 2.4, 0]} material={flat("#8f877a", 0.9)} castShadow><BevelGeometry args={[w + 1.2, 4.8, d + 1.2]} /></mesh>
      <group position={[tall.c[0], tall.s[1], tall.c[1]]}>
        <mesh position={[tall.s[0] * 0.15, 2.4, 0]} material={flat("#d9d3c6", 0.85)} castShadow><BevelGeometry args={[tall.s[0] * 0.3, 3.6, tall.s[2] * 0.35]} /></mesh>
        {[0, 1, 2].map((k) => <mesh key={k} position={[-tall.s[0] * 0.3 + k * 2.4, 2.0, tall.s[2] * 0.25]} material={flat(k % 2 ? "#2d2d2d" : "#3a5c8a", 0.6)} castShadow><cylinderGeometry args={[0.9, 0.9, 1.9 + R(`${seed}k${k}`), 12]} /></mesh>)}
        {roof < 0.4 && (
          <group position={[-tall.s[0] * 0.25, 0, -tall.s[2] * 0.25]}>
            <mesh position={[0, 6, 0]} material={flat("#c9c9c9", 0.4, 0.6)} castShadow><cylinderGeometry args={[0.12, 0.2, 12, 6]} /></mesh>
            <mesh position={[0.4, 9, 0]} rotation-z={Math.PI / 2} material={flat("#eeeeee", 0.5)}><cylinderGeometry args={[0.6, 0.6, 0.15, 14]} /></mesh>
            <mesh position={[0, 7.5, 0.35]} material={flat("#dddddd", 0.5)}><boxGeometry args={[0.3, 1.6, 0.2]} /></mesh>
          </group>
        )}
        {roof >= 0.4 && roof < 0.75 && [-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * tall.s[0] * 0.4, 3, sz * tall.s[2] * 0.4]} material={flat(accent, 0.7)} castShadow><BevelGeometry args={[0.6, 6, 0.6]} /></mesh>))}
        {roof >= 0.4 && roof < 0.75 && <mesh position={[0, 6.2, 0]} material={flat(accent, 0.7)} castShadow><BevelGeometry args={[tall.s[0] * 0.86, 0.6, tall.s[2] * 0.86]} /></mesh>}
        {roof >= 0.75 && Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[-tall.s[0] * 0.3 + (k % 3) * 2.2, 1.0, -tall.s[2] * 0.25 + Math.floor(k / 3) * 2]} rotation-x={-0.3} material={flat("#24324a", 0.25, 0.5)}><boxGeometry args={[1.9, 0.08, 1.2]} /></mesh>)}
      </group>
    </group>
  );
};
/** a lattice transmission tower: four legs tapering to a waist, X-bracing, three cross-arms with insulator strings */
export const PYLON = { h: 52, base: 10, waist: 2.6, arms: [[38, 8], [44, 7], [50, 5]] as [number, number][] };
function pylonMembers(): { a: V3; b: V3; r: number }[] {
  const out: { a: V3; b: V3; r: number }[] = [];
  const half = (y: number) => (y < 36 ? lerp(PYLON.base / 2, PYLON.waist / 2, Math.pow(y / 36, 0.8)) : PYLON.waist / 2);
  const lv = [0, 6, 12, 18, 24, 30, 36, 42, 48, PYLON.h];
  const corner = (y: number, k: number): V3 => { const hw = half(y); return [k & 1 ? hw : -hw, y, k & 2 ? hw : -hw]; };
  const ring = [0, 1, 3, 2];
  for (let i = 0; i < lv.length - 1; i++) {
    const y0 = lv[i]!, y1 = lv[i + 1]!;
    for (let k = 0; k < 4; k++) out.push({ a: corner(y0, k), b: corner(y1, k), r: 0.13 });
    for (let e = 0; e < 4; e++) {
      const k0 = ring[e]!, k1 = ring[(e + 1) % 4]!;
      out.push({ a: corner(y1, k0), b: corner(y1, k1), r: 0.07 });
      out.push({ a: corner(y0, k0), b: corner(y1, k1), r: 0.05 });
      out.push({ a: corner(y0, k1), b: corner(y1, k0), r: 0.05 });
    }
  }
  for (const [y, len] of PYLON.arms) for (const s of [-1, 1]) {
    const hw = PYLON.waist / 2;
    out.push({ a: [s * hw, y, -hw], b: [s * (hw + len), y, 0], r: 0.08 }, { a: [s * hw, y, hw], b: [s * (hw + len), y, 0], r: 0.08 });
    out.push({ a: [s * hw, y + 2.2, -hw], b: [s * (hw + len), y, 0], r: 0.06 }, { a: [s * hw, y + 2.2, hw], b: [s * (hw + len), y, 0], r: 0.06 });
  }
  out.push({ a: [0, PYLON.h, 0], b: [0, PYLON.h + 3, 0], r: 0.1 });
  return out;
}
const Pylon: React.FC<{ at: V3 }> = ({ at }) => {
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 4), []);
  const ms = useMemo(() => pylonMembers().map((m) => rod(m.a, m.b, m.r)), []);
  const gal = useMemo(() => new THREE.MeshStandardMaterial({ map: galvanised(), color: "#c9cdd0", roughness: 0.5, metalness: 0.6 }), []);
  // the pylon's arms run along z, across the creek's line along x: rotate so the lines cross the creek
  return (
    <group position={at} rotation-y={Math.PI / 2}>
      <Inst geo={cyl} mat={gal} mats={ms} />
      {[-1, 1].map((s) => PYLON.arms.map(([y, len], k) => (
        <mesh key={`${s}${k}`} position={[s * (PYLON.waist / 2 + len), y - 1.3, 0]} material={flat("#5b6a74", 0.4, 0.2)}><cylinderGeometry args={[0.18, 0.18, 2.6, 8]} /></mesh>
      )))}
      {[-1.5, 1.5].map((x) => [-1.5, 1.5].map((z) => <mesh key={`${x}${z}`} position={[x * PYLON.base / 3, 0.4, z * PYLON.base / 3]} material={flat("#a6a094", 0.95)} castShadow><BevelGeometry args={[1.6, 1.2, 1.6]} /></mesh>))}
    </group>
  );
};
/** conductors sagging across the creek between the pylon pairs */
const Wires: React.FC = () => {
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 4), []);
  const ms = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (const z of [-130, -178]) {
      const xl = -(CREEK.bank - 2 + wig(z, -1)), xr = CREEK.bank - 2 + wig(z, 1);
      const yl = bedAt(xl, z), yr = bedAt(xr, z);
      for (const [y, len] of PYLON.arms) for (const s of [-1, 1]) {
        const zz = z + s * (PYLON.waist / 2 + len);
        const a: V3 = [xl, yl + y - 2.6, zz], b: V3 = [xr, yr + y - 2.6, zz];
        const n = 24;
        for (let k = 0; k < n; k++) {
          const p = (u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 9 * 4 * u * (1 - u), zz];
          out.push(rod(p(k / n), p((k + 1) / n), 0.07));
        }
      }
    }
    return out;
  }, []);
  return <Inst geo={cyl} mat={flat("#4a4f52", 0.5, 0.5)} mats={ms} shadow={false} />;
};

// ---- the tunnel ----------------------------------------------------------------------------------------------------

/** half a ring (z <= 0) as extruded segments, joints every 36 degrees turned by `stagger` (a shape in (-z, y)) */
/** the two tracks' centres across the tube (the near one stands on the floor that runs on past the cut) */
const TRACKS = [-2.55, 2.55];
function halfRingGeo(stagger: number): THREE.BufferGeometry {
  const C = CREEK, gap = 0.012;
  const joints: number[] = [-Math.PI / 2, Math.PI / 2];
  for (let k = -6; k <= 6; k++) { const a = stagger + (k * Math.PI) / 5; if (a > -Math.PI / 2 + 0.02 && a < Math.PI / 2 - 0.02) joints.push(a); }
  joints.sort((a, b) => a - b);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < joints.length - 1; i++) {
    const a0 = joints[i]! + (i > 0 ? gap : 0), a1 = joints[i + 1]! - (i < joints.length - 2 ? gap : 0);
    const s = new THREE.Shape();
    const n = Math.max(3, Math.ceil(((a1 - a0) / Math.PI) * 40));
    for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n); const p: [number, number] = [Math.cos(a) * C.Ro, Math.sin(a) * C.Ro]; if (k === 0) s.moveTo(...p); else s.lineTo(...p); }
    for (let k = n; k >= 0; k--) { const a = lerp(a0, a1, k / n); s.lineTo(Math.cos(a) * C.Ri, Math.sin(a) * C.Ri); }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: C.ringW - 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 1, curveSegments: 1 });
    parts.push(g.toNonIndexed());
  }
  const g = mergeGeometries(parts, false)!;
  g.rotateY(Math.PI / 2); // extrusion along +x, shape x -> world -z
  g.computeVertexNormals();
  shadeRound(g);
  return g;
}
/** vertex colours that darken toward the crown and the invert (the curve turning away), so the half tube reads round */
function shadeRound(g: THREE.BufferGeometry, lo = 0.5) {
  const p = g.attributes.position as THREE.BufferAttribute, cols: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), z = p.getZ(i), r = Math.hypot(y, z) || 1;
    const back = clamp01(-z / r);
    const v = lo + (1 - lo) * Math.pow(back, 0.55) * (y > 0 ? 1 : 0.92);
    cols.push(v, v, v);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
}
/** a half annulus (z <= 0) from r0 to r1, extruded `len` along +x */
function halfBand(r0: number, r1: number, len: number, a0 = -Math.PI / 2, a1 = Math.PI / 2): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const n = 48;
  for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n); const p: [number, number] = [Math.cos(a) * r1, Math.sin(a) * r1]; if (k === 0) s.moveTo(...p); else s.lineTo(...p); }
  for (let k = n; k >= 0; k--) { const a = lerp(a0, a1, k / n); s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 1 });
  g.rotateY(Math.PI / 2);
  return g;
}
/** the invert fill: the circle's segment under its flat top (z <= 0), extruded 1 m along +x */
function fillGeo(): THREE.BufferGeometry {
  const C = CREEK;
  const yt = -C.Ri + C.fillH;
  const uc = Math.sqrt(C.Ri * C.Ri - yt * yt) - 0.01;
  const s = new THREE.Shape();
  s.moveTo(-uc, yt);
  for (let k = 0; k <= 40; k++) { const u = lerp(-uc, uc, k / 40); s.lineTo(u, -Math.sqrt(Math.max(0, (C.Ri - 0.01) ** 2 - u * u))); }
  s.lineTo(uc, yt);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 1 });
  g.rotateY(Math.PI / 2);
  return g;
}
/** the bare bore for the machine: a rough half tube of rock (z <= 0), 1 m long along +x, shaded round */
function boreGeo(): THREE.BufferGeometry {
  const C = CREEK;
  const g = new THREE.CylinderGeometry(C.Rb, C.Rb, 1, 64, 6, true, Math.PI / 2, Math.PI);
  g.rotateZ(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, z);
    const k = 1 + 0.012 * Math.sin(a * 23 + x * 9) + 0.008 * Math.sin(a * 51 - x * 17);
    p.setY(i, y * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  shadeRound(g, 0.4);
  return g;
}

const Tunnel: React.FC<{ tunnelTo: number; t: number; lights: number; seep: number }> = ({ tunnelTo, t, lights, seep }) => {
  const C = CREEK;
  const ringEnd = tunnelTo - C.machineLen;
  const geos = useMemo(() => ({
    ringA: halfRingGeo(0.0), ringB: halfRingGeo(Math.PI / 10),
    gasket: halfBand(C.Ri + 0.06, C.Ro - 0.04, 0.05),
    grout: halfBand(C.Ro, C.Rb, 1),
    fill: fillGeo(),
    bore: boreGeo(),
    rim: (() => { const g = new THREE.TorusGeometry(C.Rb - 0.08, 0.16, 8, 64, Math.PI); g.rotateZ(Math.PI / 2); g.rotateY(-Math.PI / 2); return g; })(),
    face: (() => { const g = new THREE.CircleGeometry(C.Rb - 0.02, 48, Math.PI / 2, Math.PI); g.rotateY(-Math.PI / 2); return g; })(),
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
    flange: (() => { const g = new THREE.CylinderGeometry(1, 1, 1, 18); g.rotateZ(Math.PI / 2); return g; })(),
  }), []);
  const m = useMemo(() => ({
    seg: new THREE.MeshStandardMaterial({ map: concreteMap([0.15, 0.15], "#b2ada3"), vertexColors: true, roughness: 0.88 }),
    segB: new THREE.MeshStandardMaterial({ map: concreteMap([0.15, 0.15], "#a7a297"), vertexColors: true, roughness: 0.9 }),
    gasket: new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.7 }),
    grout: new THREE.MeshStandardMaterial({ color: "#8f8a80", roughness: 1 }),
    fill: new THREE.MeshStandardMaterial({ map: concreteMap([0.2, 0.2], "#a7a297"), roughness: 0.95 }),
    bore: new THREE.MeshStandardMaterial({ map: basaltTex(), vertexColors: true, color: "#c9c4bb", roughness: 0.6, side: THREE.DoubleSide }),
    face: new THREE.MeshPhysicalMaterial({ map: faceTex(), roughness: 0.6, clearcoat: 0, clearcoatRoughness: 0.15 }),
    slab: new THREE.MeshStandardMaterial({ map: concreteMap([0.3, 0.3], "#c2beb4"), roughness: 0.8 }),
    rail: new THREE.MeshStandardMaterial({ color: "#8e9296", roughness: 0.3, metalness: 0.85 }),
    clip: new THREE.MeshStandardMaterial({ color: "#2a2a2a", roughness: 0.5, metalness: 0.4 }),
    duct: new THREE.MeshStandardMaterial({ map: ductTex(), roughness: 0.6 }),
    pipeFeed: new THREE.MeshStandardMaterial({ map: paintedIronLike("#5b6f84"), roughness: 0.5, metalness: 0.4 }),
    pipeOut: new THREE.MeshStandardMaterial({ map: paintedIronLike("#b0602a"), roughness: 0.55, metalness: 0.3 }),
    lampBody: new THREE.MeshStandardMaterial({ color: "#3b3f42", roughness: 0.5, metalness: 0.5 }),
    lamp: new THREE.MeshBasicMaterial({ color: "#fff2d2", toneMapped: false }),
    rail2: new THREE.MeshStandardMaterial({ color: "#d9b322", roughness: 0.5, metalness: 0.3 }),
  }), []);
  m.face.clearcoat = sm(seep);
  m.face.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color("#a8b6bd"), sm(seep) * 0.6));
  m.lamp.color.set(new THREE.Color("#3a3a36").lerp(new THREE.Color("#fff2d2"), clamp01(lights)));
  const inst = useMemo(() => {
    const ringA: THREE.Matrix4[] = [], ringB: THREE.Matrix4[] = [], gaskets: THREE.Matrix4[] = [], pockets: THREE.Matrix4[] = [], joints: THREE.Matrix4[] = [];
    const slabs: THREE.Matrix4[] = [], clips: THREE.Matrix4[] = [], lampB: THREE.Matrix4[] = [], lampG: THREE.Matrix4[] = [], flanges: THREE.Matrix4[] = [], brackets: THREE.Matrix4[] = [], posts: THREE.Matrix4[] = [], hangers: THREE.Matrix4[] = [];
    const n = Math.max(0, Math.floor((ringEnd - C.start) / C.ringW));
    const yTop = C.axis - C.Ri + C.fillH;
    for (let i = 0; i < n; i++) {
      const x = C.start + i * C.ringW;
      (i % 2 ? ringB : ringA).push(mat([x + 0.035, C.axis, 0]));
      if (i > 0) gaskets.push(mat([x - 0.025, C.axis, 0]));
      const st = i % 2 ? Math.PI / 10 : 0;
      for (let k = -6; k <= 6; k++) {
        const a = st + (k * Math.PI) / 5;
        if (a < -Math.PI / 2 + 0.1 || a > Math.PI / 2 - 0.1) continue;
        const y = C.axis + Math.sin(a) * (C.Ri - 0.02), z = -Math.cos(a) * (C.Ri - 0.02);
        if (y < yTop + 0.1) continue;
        for (const dx of [0.45, 1.5]) pockets.push(mat([x + dx, y, z], [-a, 0, 0], [0.22, 0.05, 0.12]));
        joints.push(mat([x + C.ringW / 2, C.axis + Math.sin(a) * (C.Ri - 0.005), -Math.cos(a) * (C.Ri - 0.005)], [-a, 0, 0], [C.ringW - 0.06, 0.05, 0.05]));
        pockets.push(mat([x + 0.08, C.axis + Math.sin(a + 0.25) * (C.Ri - 0.02), -Math.cos(a + 0.25) * (C.Ri - 0.02)], [-(a + 0.25), 0, 0], [0.14, 0.05, 0.2]));
      }
      if (i % 3 === 0) {
        const ly = C.axis + 3.1, lz = -Math.sqrt(C.Ri * C.Ri - 3.1 * 3.1) + 0.14;
        lampB.push(mat([x + 1, ly, lz], [0, 0, 0], [1.25, 0.16, 0.2]));
        lampG.push(mat([x + 1, ly - 0.09, lz + 0.03], [0, 0, 0], [1.1, 0.04, 0.14]));
        hangers.push(rod([x + 1, C.axis + 5.75, -2.3], [x + 1, C.axis + 4.45 + 0.75, -2.6], 0.02));
      }
      if (i % 3 === 1) for (const py of [-2.7, -1.75]) {
        const pz = -Math.sqrt(C.Ri * C.Ri - py * py) + 0.5;
        brackets.push(mat([x + 1, C.axis + py - 0.36, pz + 0.05], [0, 0, 0], [0.12, 0.08, 0.9]));
      }
    }
    const L = Math.max(0, ringEnd - C.start);
    for (let x = C.start + 0.5; x < ringEnd - 0.5; x += 5.0) for (const tz of TRACKS) slabs.push(mat([x + 2.45, yTop + 0.42, tz], [0, 0, 0], [4.92, 0.2, 2.34]));
    for (let x = C.start + 0.3; x < ringEnd - 0.3; x += 0.65) for (const tz of TRACKS) for (const dz of [-0.7175, 0.7175]) clips.push(mat([x, yTop + 0.56, tz + dz], [0, 0, 0], [0.18, 0.08, 0.3]));
    for (let x = C.start + 3; x < ringEnd - 1; x += 6) for (const py of [-2.7, -1.75]) flanges.push(mat([x, C.axis + py, -Math.sqrt(C.Ri * C.Ri - py * py) + 0.5], [0, 0, 0], [0.12, py < -2 ? 0.4 : 0.34, py < -2 ? 0.4 : 0.34]));
    for (let x = C.start + 1; x < ringEnd - 0.5; x += 2) posts.push(mat([x, yTop + 1.55, -4.15], [0, 0, 0], [0.04, 1.1, 0.04]));
    return { ringA, ringB, gaskets, pockets, joints, slabs, clips, lampB, lampG, flanges, brackets, posts, hangers, L, yTop };
  }, [tunnelTo]);
  const { L, yTop } = inst;
  const boreLen = Math.max(0.01, tunnelTo - Math.max(C.start, ringEnd));
  const mid = (C.start + ringEnd) / 2;
  return (
    <group>
      <Inst geo={geos.ringA} mat={m.seg} mats={inst.ringA} />
      <Inst geo={geos.ringB} mat={m.segB} mats={inst.ringB} />
      <Inst geo={geos.gasket} mat={m.gasket} mats={inst.gaskets} shadow={false} />
      <Inst geo={geos.box} mat={flat("#4a4741", 0.9)} mats={inst.pockets} shadow={false} />
      <Inst geo={geos.box} mat={flat("#2b2926", 0.9)} mats={inst.joints} shadow={false} />
      {L > 0 && (
        <group>
          <mesh geometry={geos.grout} material={m.grout} position={[C.start, C.axis, 0]} scale={[L, 1, 1]} />
          <mesh geometry={geos.fill} material={m.fill} position={[C.start, C.axis, 0]} scale={[L, 1, 1]} receiveShadow />
          {/* the slab track on its mortar, two rails, the clips; the raised walkway with its cable trough and handrail */}
          {TRACKS.map((tz) => <mesh key={tz} position={[mid, yTop + 0.16, tz]} material={flat("#6f6a60", 0.95)} receiveShadow><boxGeometry args={[L, 0.32, 2.5]} /></mesh>)}
          <Inst geo={geos.box} mat={m.slab} mats={inst.slabs} />
          {TRACKS.flatMap((tz) => [-0.7175, 0.7175].map((dz) => (
            <group key={`${tz}${dz}`}>
              <mesh position={[mid, yTop + 0.62, tz + dz]} material={m.rail} castShadow><boxGeometry args={[L, 0.05, 0.075]} /></mesh>
              <mesh position={[mid, yTop + 0.56, tz + dz]} material={m.rail}><boxGeometry args={[L, 0.09, 0.018]} /></mesh>
              <mesh position={[mid, yTop + 0.535, tz + dz]} material={m.rail}><boxGeometry args={[L, 0.02, 0.15]} /></mesh>
            </group>
          )))}
          <Inst geo={geos.box} mat={m.clip} mats={inst.clips} shadow={false} />
          <mesh position={[mid, yTop + 0.5, -4.6]} material={m.fill} castShadow receiveShadow><BevelGeometry args={[L, 1.0, 1.0]} /></mesh>
          <mesh position={[mid, yTop + 0.3, -3.75]} material={flat("#8b877d", 0.9)}><BevelGeometry args={[L, 0.6, 0.5]} /></mesh>
          <mesh position={[mid, yTop + 0.61, -3.75]} material={flat("#9d998e", 0.8)}><boxGeometry args={[L, 0.03, 0.52]} /></mesh>
          <Inst geo={geos.cyl} mat={m.rail2} mats={inst.posts} />
          <mesh position={[mid, yTop + 2.1, -4.15]} rotation-z={Math.PI / 2} material={m.rail2}><cylinderGeometry args={[0.035, 0.035, L, 6]} /></mesh>
          {/* slurry feed and discharge on brackets, with flanges; air and water lines above */}
          <mesh position={[mid, C.axis - 2.7, -Math.sqrt(C.Ri * C.Ri - 7.29) + 0.5]} rotation-z={Math.PI / 2} material={m.pipeOut} castShadow><cylinderGeometry args={[0.32, 0.32, L, 18]} /></mesh>
          <mesh position={[mid, C.axis - 1.75, -Math.sqrt(C.Ri * C.Ri - 3.06) + 0.5]} rotation-z={Math.PI / 2} material={m.pipeFeed} castShadow><cylinderGeometry args={[0.27, 0.27, L, 18]} /></mesh>
          <Inst geo={geos.flange} mat={flat("#55585b", 0.45, 0.6)} mats={inst.flanges} />
          <Inst geo={geos.box} mat={flat("#4a5a3a", 0.6, 0.3)} mats={inst.brackets} />
          {[[-0.9, "#3a72b8"], [-0.5, "#3f8a4a"]].map(([py, c]) => <mesh key={String(c)} position={[mid, C.axis + (py as number), -Math.sqrt(C.Ri * C.Ri - (py as number) ** 2) + 0.22]} rotation-z={Math.PI / 2} material={flat(c as string, 0.5, 0.2)}><cylinderGeometry args={[0.08, 0.08, L, 8]} /></mesh>)}
          {/* the vent duct hung under the crown */}
          <mesh position={[mid, C.axis + 4.45, -2.6]} rotation-z={Math.PI / 2} material={m.duct} castShadow><cylinderGeometry args={[0.75, 0.75, L, 24, 1, true]} /></mesh>
          <Inst geo={geos.cyl} mat={flat("#777", 0.5, 0.6)} mats={inst.hangers} shadow={false} />
          {/* the wall lamps */}
          <Inst geo={geos.box} mat={m.lampBody} mats={inst.lampB} />
          <Inst geo={geos.box} mat={m.lamp} mats={inst.lampG} shadow={false} />
        </group>
      )}
      {lights > 0.01 && [0.2, 0.5, 0.8].map((u) => <pointLight key={u} position={[lerp(C.start, ringEnd, u), C.axis + 2, -3]} intensity={60 * clamp01(lights) * CREEK.S * CREEK.S} distance={45 * CREEK.S} decay={2} color="#ffe9c4" />)}
      {/* the empty bore for the machine, and the face */}
      <mesh geometry={geos.bore} material={m.bore} position={[Math.max(C.start, ringEnd) + boreLen / 2, C.axis, 0]} scale={[boreLen, 1, 1]} receiveShadow />
      <mesh geometry={geos.grout} material={m.grout} position={[Math.max(C.start, ringEnd), C.axis, 0]} scale={[0.02, 1, 1]} />
      <mesh geometry={geos.face} material={m.face} position={[tunnelTo, C.axis, 0]} receiveShadow />
      <mesh geometry={geos.rim} material={flat("#3a3631", 0.7)} position={[tunnelTo - 0.05, C.axis, 0]} />
      <Seep tunnelTo={tunnelTo} seep={seep} t={t} />
    </group>
  );
};
function paintedIronLike(col: string) {
  return canvasTex(`tc-pipe${col}`, 256, 256, (g) => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256);
    speckle(g, `pp${col}`, 256, 256, 1500, ["rgba(0,0,0,0.5)", "rgba(255,255,255,0.4)"], 0.6, 1.6, 0.15);
    speckle(g, `pq${col}`, 256, 256, 40, ["#5a3a22", "#3a2a1e"], 2, 6, 0.4);
    g.globalAlpha = 0.25; g.fillStyle = "#2a2622"; g.fillRect(0, 200, 256, 56);
    g.globalAlpha = 1;
  });
}

/** groundwater pushing on the face: arrows in the section aimed at the face (from ahead and from the creek above),
 * a wet sheen on the face and beads running down it; `seep` 0..1 */
const Seep: React.FC<{ tunnelTo: number; seep: number; t: number }> = ({ tunnelTo, seep, t }) => {
  const C = CREEK;
  const k = sm(seep);
  const arrow = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.18); s.lineTo(2.2, -0.18); s.lineTo(2.2, -0.5); s.lineTo(3.2, 0); s.lineTo(2.2, 0.5); s.lineTo(2.2, 0.18); s.lineTo(0, 0.18); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const am = useMemo(() => new THREE.MeshBasicMaterial({ color: "#7fd0ff", transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }), []);
  const halo = useMemo(() => {
    const tx = canvasTex("tc-wethalo", 256, 256, (g) => { const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128); grd.addColorStop(0, "rgba(40,90,130,0.7)"); grd.addColorStop(1, "rgba(40,90,130,0)"); g.fillStyle = grd; g.fillRect(0, 0, 256, 256); });
    return new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  }, []);
  const bead = useMemo(() => new THREE.SphereGeometry(0.07, 8, 6), []);
  const beadM = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#cfe6f0", roughness: 0.05, transmission: 0, metalness: 0.1, clearcoat: 1 }), []);
  am.opacity = 0.85 * k;
  halo.opacity = 0.4 * k;
  if (k < 0.01) return null;
  const pulse = (i: number) => ((t * 0.02 + i * 0.23) % 1);
  const arrows: { p: V3; rot: number; s: number }[] = [];
  for (let i = 0; i < 5; i++) { const y = C.axis + (i - 2) * 2.5; arrows.push({ p: [tunnelTo + 9.5 - pulse(i) * 2.5, y, 0.08], rot: Math.PI, s: 1 }); }
  for (let i = 0; i < 4; i++) { const x = tunnelTo - 7 + i * 4.5; arrows.push({ p: [x, C.axis + C.Rb + 6 - pulse(i + 5) * 2.2, 0.08], rot: -Math.PI / 2, s: 0.9 }); }
  const beads: THREE.Matrix4[] = [];
  for (let i = 0; i < 40; i++) {
    const a = R(`sb${i}`) * Math.PI - Math.PI / 2, rr = Math.sqrt(R(`sr${i}`)) * (C.Rb - 0.4);
    const y0 = C.axis + Math.sin(a) * rr, z = -Math.abs(Math.cos(a) * rr);
    const fall = ((t * 0.03 + R(`sf${i}`)) % 1) * 3;
    const y = y0 - fall;
    if ((y - C.axis) ** 2 + z * z > (C.Rb - 0.2) ** 2) continue;
    beads.push(mat([tunnelTo - 0.06, y, z], [0, 0, 0], [0.6, 1.4, 1]));
  }
  return (
    <group>
      <mesh position={[tunnelTo + 4, C.axis + 2, 0.04]} material={halo}><planeGeometry args={[26, 26]} /></mesh>
      {arrows.map((a, i) => <mesh key={i} geometry={arrow} material={am} position={a.p} rotation-z={a.rot} scale={a.s} renderOrder={5} />)}
      <Inst geo={bead} mat={beadM} mats={beads} shadow={false} />
    </group>
  );
};

// ---- the whole set -------------------------------------------------------------------------------------------------

/**
 * Thane creek cut open. Props:
 * - `t`: the frame for the water, boats, flags and seep (boat drift and ripples)
 * - `cut` 0..1: how much of the section is open (1 = all; below, an uncut slab in front from x = -W + 2W·cut)
 * - `tunnelTo`: the bored face's x in metres (default CREEK.faceX); rings stop `machineLen` short of it
 * - `seep` 0..1: water pushing on the face: arrows, a wet halo, wet cracks, a sheen and beads on the face
 * - `lights` 0..1: the tunnel's wall lamps; `boats`, `city`, `birds` turn those parts off for close shots
 * - `faceLight`: a soft light from the front so the section reads (the sun stands behind-left)
 */
export const ThaneCreek: React.FC<{ t: number; cut?: number; tunnelTo?: number; seep?: number; lights?: number; boats?: boolean; city?: boolean; birds?: boolean; faceLight?: boolean }> = ({
  t, cut = 1, tunnelTo = CREEK.faceX, seep = 0, lights = 1, boats = true, city = true, birds = true, faceLight = true,
}) => {
  const soil = useSoil();
  return (
    <group>
      {faceLight && <directionalLight position={[30, 60, 260]} intensity={1.1} color="#fff4e4" />}
      <Block soil={soil} tunnelTo={tunnelTo} cut={cut} />
      <FaceDetail tunnelTo={tunnelTo} seep={seep} />
      <Water soil={soil} t={t} />
      <Pools soil={soil} />
      <Mangroves />
      <Jetty />
      {birds && <Flamingos t={t} />}
      {boats && <Boats t={t} />}
      {city && <City />}
      <Tunnel tunnelTo={tunnelTo} t={t} lights={lights} seep={seep} />
    </group>
  );
};

export default {};
