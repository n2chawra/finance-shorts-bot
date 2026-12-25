// Kedarnath: the valley, the town and the June 2013 flood (first made for v-20261226-72), in metres, modelled from
// Commons photographs of Kedarnath (Category:Kedarnath), Uttarakhand Tourism's destination page and the 2013 North India
// floods article. A U-shaped glacial valley at about 3,580 m: a flat floor between steep walls of meadow, scree and
// crag, snow on the ridges, and the Kedarnath range (Kedarnath peak, Kedar Dome, Bharatekhunta) closing it at the back
// with the Chorabari glacier and its moraine lake below them. The Mandakini runs down the west side of the town in a
// stony channel and the Saraswati down the east side; they meet below the town. The town: the temple's open courtyard at
// the origin (its footprint is left empty for the temple model), the straight bazaar lane running south from the
// temple's door with shops on both sides (rolled shutters, awnings, sign boards, goods on the counters), dharamshalas
// with flat roofs, water tanks and saffron flags, two- and three-storey houses behind them with tin roofs in blue, green
// and red, windows, balconies and doors; electric poles with lamps and wires along the lane; the pilgrim path that
// leaves the lane's end, crosses the Saraswati on a steel footbridge and climbs the east slope behind a parapet wall.
// Alpine scrub (juniper) on the slopes, blue pines lower down the valley, boulders along the banks and on the moraine.
// `night` dims the sky and the sun and lights the windows and lamps; `rain` draws falling rain; mist hangs in the valley.
// The flood (`Flood`): brown, translucent, foaming water filling the valley floor from the glacier down, its front
// (`front`) moving down the valley with a surge and spray, splitting around an obstacle (`split`) into two streams that
// rejoin below it, carrying planks, tin roof sheets, logs and gas cylinders (`debris`) and tumbling boulders
// (`boulders`); each house can be swept away (`gone(i)`).
// Axes: the valley runs along z, downstream (south, toward the town's lane) is +z, the glacier is at -z; x is across
// (east +x). The temple sits at the origin facing +z. Draw everything inside `<KedarScale>` (one stage unit = 20 m);
// `kv(p)` turns a point in metres into stage units. Pure functions of their props and the frame; no figure is typed here.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { bevelBoxGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (e0: number, e1: number, x: number) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** the valley's numbers (metres) */
export const KV = {
  /** stage units per metre (one unit = 20 m) */
  S: 0.05,
  /** the temple model's place: its plinth stands on y = 0 at the origin, its door facing +z */
  temple: [0, 0, 0] as V3,
  /** the open courtyard left flat at y = 0 for the temple and its paving */
  yard: { x0: -44, x1: 44, z0: -56, z1: 38 },
  /** where Bhim Shila lodged behind the temple (the default place the flood splits) */
  shila: [0, 0, -24] as V3,
  /** the bazaar lane: centre x, from z0 (the yard's front) to z1, width */
  lane: { x: 0, z0: 40, z1: 318, w: 8 },
  /** the moraine lake below the glacier (Chorabari): centre, radii */
  lake: { x: -40, z: -720, rx: 85, rz: 50 },
  /** the flood's start (the lake) and the end of the model down the valley */
  floodZ0: -700, floodZ1: 840,
  /** the model's extent */
  x0: -760, x1: 760, z0: -1500, z1: 860,
  /** the bottom of the diorama block */
  base: -70,
};
export const kv = (p: V3): V3 => [p[0] * KV.S, p[1] * KV.S, p[2] * KV.S];
export const KedarScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={KV.S}>{children}</group>;

/** the sun and air of the valley for a beat's DayStage (morning sun over the eastern ridge, thin mountain haze) */
export const KEDAR_SUN: V3 = [24, 20, 10];
export const KEDAR_FOG = { near: 60, far: 260 };
export const KEDAR_FOG_COLOR = "#dfe6ec";
/** DayStage props for a time of day: `night` 0 (day) .. 1 (the night of the flood) */
export const kedarStage = (night = 0) => ({
  sun: KEDAR_SUN, fog: { near: lerp(KEDAR_FOG.near, 25, night), far: lerp(KEDAR_FOG.far, 140, night) },
  fogColor: night > 0.5 ? "#1c2432" : KEDAR_FOG_COLOR, exposure: lerp(1.35, 1.15, night), grade: (night > 0.5 ? "night" : "day") as "night" | "day",
});

// ---- the ground ---------------------------------------------------------------------------------------------------

/** the valley floor's height along the valley (no walls, no noise): falls gently downstream, rises behind the temple
 * toward the moraine and the glacier */
export function floorBase(z: number): number {
  let y = z > 880 ? -0.04 * 880 - 0.012 * (z - 880) : -0.04 * z;
  if (z < -90) { const b = -z - 90; y += b * 0.05 + b * b * 0.00003; }
  return y;
}
/** the Mandakini's centre line (west of the town) and the Saraswati's (east of it, joining the Mandakini at z = 640) */
export const mandakiniX = (z: number) => -160 + 18 * Math.sin(z * 0.0045 + 0.6) + (z > 300 ? (z - 300) * 0.12 : 0);
const SARAS_JOIN = 640;
export const saraswatiX = (z: number) => lerp(175 + 12 * Math.sin(z * 0.006), mandakiniX(SARAS_JOIN), smooth(300, SARAS_JOIN, z));
const MAND_Z0 = KV.lake.z + 40, SARAS_Z0 = -520;

const n2 = (x: number, z: number) => Math.sin(x * 0.011 + z * 0.007) + 0.6 * Math.sin(x * 0.023 - z * 0.019 + 1.3) + 0.35 * Math.sin(x * 0.051 + z * 0.043 + 2.1) + 0.2 * Math.sin(x * 0.11 - z * 0.097 + 0.4);
const ridged = (x: number, z: number) => 1 - Math.abs(Math.sin(x * 0.013 + z * 0.006 + Math.sin(z * 0.004) * 2)) * 0.6 - Math.abs(Math.sin(x * 0.031 - z * 0.022 + 1.1)) * 0.4;

/** the peaks at the head of the valley: Kedarnath (the highest, centre), Kedar Dome (east), Bharatekhunta (west) and
 * their shoulders; heights compressed to fit the model */
export const PEAKS = [
  { x: -60, z: -1260, h: 720, r: 620 },
  { x: 380, z: -1150, h: 600, r: 520 },
  { x: -480, z: -1080, h: 580, r: 500 },
  { x: 680, z: -860, h: 420, r: 420 },
  { x: -720, z: -800, h: 400, r: 420 },
  { x: 150, z: -1450, h: 640, r: 480 },
];

/** the river channels: depth carved below the floor at (x, z) */
function carve(x: number, z: number): number {
  let c = 0;
  if (z > MAND_Z0) { const s = Math.abs(x - mandakiniX(z)) / 16; if (s < 1) c = 5.5 * (1 - s ** 4); }
  if (z > SARAS_Z0 && z < SARAS_JOIN + 10) { const s = Math.abs(x - saraswatiX(z)) / 11.5; if (s < 1) c = Math.max(c, 4.5 * (1 - s ** 4) * smooth(SARAS_Z0, SARAS_Z0 + 60, z)); }
  return c;
}
/** how much of the town's smooth ground (no lumps) a point is in */
const townK = (x: number, z: number) => 1 - smooth(0, 60, Math.max(Math.abs(x) - 150, -160 - z, z - 360, 0));

export const lakeLevel = () => floorBase(KV.lake.z) - 2;

/** the terrain's height at (x, z) in metres */
export function kedarGround(x: number, z: number): number {
  const fb = floorBase(z);
  const W = 235 + 0.04 * Math.abs(z - 100);
  const a = Math.abs(x) - W;
  let h = fb + 1.6 * n2(x * 2.3, z * 2.3) * (1 - townK(x, z));
  if (a > 0) {
    const ramp = clamp01(a / 70);
    const raw = a * a * 0.0017 + a * 0.2;
    // the walls fall lower down the valley (and toward the model's near corners, so a distant camera sees over them)
    h += (raw < 520 ? raw : 520 + (raw - 520) * 0.15) * (1 - 0.6 * smooth(250, 860, z)) + ramp * (18 * n2(x, z) + 26 * ridged(x * 1.4, z * 1.4) - 12 + 7 * ridged(x * 4.2, z * 3.6) + 3 * ridged(x * 9, z * 8));
    // the walls step in crags and benches
    const st = Math.sin(a * 0.07 + n2(x * 0.5, z) * 2); h += 6 * st * Math.abs(st) * ramp;
  }
  // the lateral moraines of the glacier, either side behind the town, and the hummocky moraine floor
  const mor = smooth(-150, -420, z) * (1 - smooth(-900, -1150, z));
  h += mor * (30 * Math.exp(-(((Math.abs(x) - 165) / 48) ** 2)) + 4 * Math.max(0, n2(x * 3, z * 3)));
  // the mountain mass at the head of the valley and the peaks on it
  const back = smooth(-760, -1350, z);
  h += back * (330 + 110 * n2(x * 0.7, z * 0.7));
  for (const p of PEAKS) {
    const d = Math.hypot(x - p.x, (z - p.z) * 1.1);
    if (d < p.r) {
      const s = 1 - d / p.r;
      const faces = 12 * s * ridged(x * 3.5, z * 3.2) + 22 * s * (Math.sin(Math.atan2(z - p.z, x - p.x) * 5 + d * 0.012) + 0.6 * Math.sin(d * 0.05 + x * 0.01));
      h = Math.max(h, 300 * smooth(0, 0.75, s) + p.h * s ** 1.15 * (0.85 + 0.15 * ridged(x, z)) + faces);
    }
  }
  // the moraine lake's basin
  const L = KV.lake, e = Math.hypot((x - L.x) / L.rx, (z - L.z) / L.rz);
  if (e < 1.5) { const ly = lakeLevel(); h = lerp(Math.min(h, ly - 9 * (1 - Math.min(1, e) ** 2)), h, smooth(1.0, 1.5, e)); }
  h -= carve(x, z);
  // the temple's courtyard: flat at y = 0
  const Y = KV.yard, ey = Math.max(Y.x0 - x, x - Y.x1, Y.z0 - z, z - Y.z1, 0);
  h = lerp(0, h, smooth(0, 20, ey));
  return h;
}
const slopeOf = (x: number, z: number) => { const y = kedarGround(x, z); return Math.max(Math.abs(kedarGround(x + 4, z) - y), Math.abs(kedarGround(x, z + 4) - y)) / 4; };

// ---- textures -----------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const R = (k: string) => random(`kv-${k}`);
/** fine ground grain under the vertex colours: grit, stones, grass tufts (one tile = 25 m) */
const grainTex = () => canvasTex("kv-grain", 512, 512, (g) => {
  g.fillStyle = "#c4c4c4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { const x = R(`gx${i}`) * 512, y = R(`gy${i}`) * 512, r = 30 + R(`gr${i}`) * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R(`gc${i}`) > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 6000; i++) { const v = 150 + Math.floor(R(`gv${i}`) * 90); g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(R(`gpx${i}`) * 512, R(`gpy${i}`) * 512, 1 + R(`gs${i}`) * 3, 1 + R(`gt${i}`) * 3); }
  g.strokeStyle = "rgba(40,40,40,0.12)"; g.lineWidth = 1.5;
  for (let i = 0; i < 70; i++) { const x = R(`jx${i}`) * 512, y = R(`jy${i}`) * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R(`jd${i}`) - 0.5) * 30, y + 10 + R(`jl${i}`) * 40); g.stroke(); }
}, [1, 1]);
/** plaster wall: soft mottling, damp at the foot, rain streaks under the eaves (tinted by each house's paint) */
const plasterTex = () => canvasTex("kv-plaster", 512, 512, (g) => {
  g.fillStyle = "#f4f4f2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = R(`px${i}`) * 512, y = R(`py${i}`) * 512, r = 30 + R(`pr${i}`) * 80; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R(`pc${i}`) > 0.5 ? "rgba(255,255,255,0.3)" : "rgba(80,70,60,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 46; i++) { const x = R(`sx${i}`) * 512, l = 40 + R(`sl${i}`) * 200; const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, "rgba(70,60,50,0.32)"); gr.addColorStop(1, "rgba(70,60,50,0)"); g.fillStyle = gr; g.fillRect(x, 0, 2 + R(`sw${i}`) * 5, l); }
  const damp = g.createLinearGradient(0, 400, 0, 512); damp.addColorStop(0, "rgba(60,50,40,0)"); damp.addColorStop(1, "rgba(60,50,40,0.45)"); g.fillStyle = damp; g.fillRect(0, 400, 512, 112);
  for (let i = 0; i < 25; i++) { g.fillStyle = "rgba(90,80,70,0.35)"; g.fillRect(R(`cx${i}`) * 512, R(`cy${i}`) * 512, 4 + R(`cw${i}`) * 10, 2 + R(`ch${i}`) * 4); }
});
/** dressed grey stone masonry for plinths and walls */
const masonryTex = () => canvasTex("kv-masonry", 512, 256, (g) => {
  g.fillStyle = "#4a4743"; g.fillRect(0, 0, 512, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 9; col++) {
    const x = col * 60 + (row % 2) * 30 + (R(`mo${row}.${col}`) - 0.5) * 12, y = row * 32, w = 52 + R(`mw${row}.${col}`) * 14;
    const v = 120 + Math.floor(R(`mv${row}.${col}`) * 60);
    g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x + 2, y + 2, w - 4, 28);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x + 2, y + 2, w - 4, 6);
    g.fillStyle = "rgba(30,40,20,0.25)"; if (R(`ml${row}.${col}`) > 0.7) g.fillRect(x + 6, y + 18, 14, 9);
  }
});
/** corrugated tin: ribs across u, rust at the eaves and nail rows (tinted by each roof's paint) */
const tinTex = () => canvasTex("kv-tin", 256, 256, (g) => {
  g.fillStyle = "#ececec"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, "rgba(0,0,0,0.28)"); gr.addColorStop(0.5, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(0,0,0,0.28)"); g.fillStyle = gr; g.fillRect(x, 0, 8, 256); }
  for (let i = 0; i < 30; i++) { const x = R(`tx${i}`) * 256, l = 20 + R(`tl${i}`) * 80; const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, "rgba(120,60,25,0.55)"); gr.addColorStop(1, "rgba(120,60,25,0)"); g.fillStyle = gr; g.fillRect(x, 0, 3 + R(`tw${i}`) * 6, l); }
  g.fillStyle = "rgba(40,30,20,0.6)"; for (let y = 40; y < 256; y += 70) for (let x = 4; x < 256; x += 16) g.fillRect(x, y, 2, 2);
}, [1, 1]);
/** rolling shutter: horizontal slats, scuffs */
const shutterTex = () => canvasTex("kv-shutter", 128, 128, (g) => {
  g.fillStyle = "#9aa0a3"; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 6) { g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, y, 128, 1.5); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, y + 2, 128, 1); }
  for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(110,60,30,0.35)"; g.fillRect(R(`shx${i}`) * 128, R(`shy${i}`) * 128, 6, 2); }
}, [1, 6]);
/** a painted sign board: border, sun-faded patches (no lettering; the beat writes on it) */
const signTex = () => canvasTex("kv-sign", 256, 64, (g) => {
  g.fillStyle = "#f0f0f0"; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 5; g.strokeRect(6, 6, 244, 52);
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2; g.strokeRect(2, 2, 252, 60);
  for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(R(`sgx${i}`) * 256, R(`sgy${i}`) * 64, 20 + R(`sgw${i}`) * 40, 6); }
});
/** woven awning cloth / tarp */
const clothTex = () => canvasTex("kv-cloth", 128, 128, (g) => {
  g.fillStyle = "#eeeeee"; g.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 16) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x, 0, 8, 128); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(R(`clx${i}`) * 128, R(`cly${i}`) * 128, 3, 1); }
  const gr = g.createLinearGradient(0, 96, 0, 128); gr.addColorStop(0, "rgba(60,40,20,0)"); gr.addColorStop(1, "rgba(60,40,20,0.35)"); g.fillStyle = gr; g.fillRect(0, 96, 128, 32);
});
/** the lane's stone slabs (one tile = 4 m x 4 m) with worn joints and puddle stains */
const slabTex = () => canvasTex("kv-slab", 512, 512, (g) => {
  g.fillStyle = "#56524c"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) {
    const w = 128, h = 512 / 6, x = col * w + (row % 2) * 40, y = row * h, v = 120 + Math.floor(R(`sl${row}.${col}`) * 50);
    g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x + 3, y + 3, w - 6, h - 6); if (x + w > 512) g.fillRect(x - 512 + 3, y + 3, w - 6, h - 6);
  }
  for (let i = 0; i < 2500; i++) { g.fillStyle = R(`slc${i}`) > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)"; g.fillRect(R(`slx${i}`) * 512, R(`sly${i}`) * 512, 2, 2); }
  for (let i = 0; i < 6; i++) { const x = R(`pdx${i}`) * 512, y = R(`pdy${i}`) * 512, r = 30 + R(`pdr${i}`) * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(30,30,35,0.35)"); gr.addColorStop(1, "rgba(30,30,35,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}, [2, 1]);
/** glacial meltwater: milky grey-green with white streaks along v */
const riverTex = () => canvasTex("kv-river", 256, 512, (g) => {
  g.fillStyle = "#5f8487"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.2 + R(`rw${i}`) * 0.5; g.fillStyle = R(`rc${i}`) > 0.6 ? "#f1f4f2" : R(`rd${i}`) > 0.5 ? "#6f8783" : "#b9c8c4"; g.fillRect(R(`rx${i}`) * 256, R(`ry${i}`) * 512, 1 + R(`rww${i}`) * 3, 14 + R(`rl${i}`) * 50); }
  g.globalAlpha = 1;
});
/** the flood: mud swirls, foam streaks and bubbles, grey so the vertex colour sets the brown */
const floodTex = () => canvasTex("kv-flood", 512, 512, (g) => {
  g.fillStyle = "#c4c4c4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const x = R(`fx${i}`) * 512, y = R(`fy${i}`) * 512, r = 20 + R(`fr${i}`) * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R(`fc${i}`) > 0.5 ? "rgba(255,255,255,0.3)" : "rgba(40,30,20,0.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = R(`fs${i}`) > 0.6 ? `rgba(255,255,255,${0.25 + R(`fa${i}`) * 0.4})` : "rgba(50,35,20,0.35)";
    g.lineWidth = 1 + R(`fw${i}`) * 2.5;
    const x = R(`fsx${i}`) * 512, y = R(`fsy${i}`) * 512, l = 10 + R(`fl${i}`) * 50;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + l / 3, x - 6, y + (2 * l) / 3, x + (R(`fe${i}`) - 0.5) * 10, y + l); g.stroke();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(R(`bx${i}`) * 512, R(`by${i}`) * 512, 0.8 + R(`br${i}`) * 2, 0, TAU); g.fill(); }
});
/** granite: grain, cracks, lichen */
const graniteTex = () => canvasTex("kv-granite", 512, 512, (g) => {
  g.fillStyle = "#8d8a84"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = R(`grv${i}`); g.fillStyle = v < 0.3 ? "rgba(30,30,30,0.5)" : v < 0.6 ? "rgba(230,225,215,0.5)" : "rgba(150,120,100,0.35)"; g.fillRect(R(`grx${i}`) * 512, R(`gry${i}`) * 512, 1 + R(`grs${i}`) * 2.5, 1 + R(`grt${i}`) * 2.5); }
  g.strokeStyle = "rgba(30,28,25,0.5)"; g.lineWidth = 1.5;
  for (let i = 0; i < 22; i++) { let x = R(`ckx${i}`) * 512, y = R(`cky${i}`) * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R(`ck${i}.${k}`) - 0.5) * 50; y += 10 + R(`cl${i}.${k}`) * 25; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = R(`lc${i}`) > 0.5 ? "rgba(170,175,110,0.45)" : "rgba(210,200,150,0.4)"; g.beginPath(); g.arc(R(`lx${i}`) * 512, R(`ly${i}`) * 512, 3 + R(`lr${i}`) * 12, 0, TAU); g.fill(); }
}, [1, 1]);
/** the diorama block's cut face: soil and rock strata */
const sectionTex = () => canvasTex("kv-section", 256, 512, (g) => {
  const bands = ["#6b5a45", "#7c6a52", "#5f5a52", "#77726a", "#55504a", "#6a655d", "#4d4944"];
  let y = 0; let i = 0;
  while (y < 512) { const h = 30 + R(`sb${i}`) * 70; g.fillStyle = bands[i % bands.length]!; g.fillRect(0, y, 256, h + 2); y += h; i++; }
  for (let k = 0; k < 3000; k++) { g.fillStyle = R(`ss${k}`) > 0.5 ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.15)"; g.fillRect(R(`sx${k}`) * 256, R(`sy${k}`) * 512, 2, 2); }
}, [1, 1]);

// ---- materials ----------------------------------------------------------------------------------------------------

type Mats = ReturnType<typeof makeMats>;
let _m: Mats | null = null;
function makeMats() {
  const std = (p: THREE.MeshStandardMaterialParameters, hint?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(p), hint);
  const rep = (t: THREE.CanvasTexture, r: [number, number]) => { const c = t.clone(); c.repeat.set(...r); c.needsUpdate = true; return c; };
  return {
    terrain: std({ map: rep(grainTex(), [1, 1]), vertexColors: true, roughness: 0.96, flatShading: true }, "clay"),
    section: std({ map: sectionTex(), roughness: 0.95 }, "clay"),
    wall: std({ map: plasterTex(), roughness: 0.86 }, "paint"),
    gable: std({ map: plasterTex(), roughness: 0.86, side: THREE.DoubleSide }, "paint"),
    stone: std({ map: masonryTex(), roughness: 0.92 }, "concrete"),
    concrete: std({ color: "#b3ada2", roughness: 0.9 }, "concrete"),
    tin: std({ map: tinTex(), roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }, "paint"),
    ridge: std({ color: "#8b8f92", roughness: 0.4, metalness: 0.8 }, "metal"),
    frame: std({ color: "#ffffff", roughness: 0.6 }, "paint"),
    glassDark: new THREE.MeshStandardMaterial({ color: "#2a3740", roughness: 0.08, metalness: 0.55 }),
    glassLit: new THREE.MeshStandardMaterial({ color: "#2a3740", roughness: 0.08, metalness: 0.55, emissive: "#ffb257", emissiveIntensity: 0 }),
    door: std({ color: "#6b4528", roughness: 0.7 }, "paint"),
    recess: new THREE.MeshStandardMaterial({ color: "#1d1813", roughness: 1 }),
    goods: std({ color: "#ffffff", roughness: 0.7 }, "plastic"),
    shutter: std({ map: shutterTex(), roughness: 0.5, metalness: 0.6 }, "metal"),
    cloth: std({ map: clothTex(), roughness: 0.92, side: THREE.DoubleSide }, "rubber"),
    sign: std({ map: signTex(), roughness: 0.6 }, "paint"),
    rail: std({ color: "#3c4a52", roughness: 0.5, metalness: 0.6 }, "metal"),
    tank: std({ color: "#1e2124", roughness: 0.45 }, "plastic"),
    flag: new THREE.MeshStandardMaterial({ color: "#f07818", roughness: 0.85, side: THREE.DoubleSide }),
    pole: std({ color: "#7d8386", roughness: 0.55, metalness: 0.7 }, "metal"),
    wire: new THREE.MeshStandardMaterial({ color: "#1b1b1b", roughness: 0.6 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#fff4d6", emissive: "#ffd58a", emissiveIntensity: 0.2 }),
    slab: std({ map: slabTex(), roughness: 0.85 }, "concrete"),
    path: std({ map: rep(slabTex(), [1, 1]), color: "#d8d2c6", roughness: 0.9 }, "concrete"),
    river: new THREE.MeshStandardMaterial({ map: riverTex(), roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.92 }),
    lakeWater: new THREE.MeshPhysicalMaterial({ color: "#6f8d93", roughness: 0.12, metalness: 0.05, clearcoat: 0.6, transparent: true, opacity: 0.9 }),
    flood: new THREE.MeshPhysicalMaterial({ map: floodTex(), vertexColors: true, roughness: 0.3, metalness: 0, clearcoat: 0.08, clearcoatRoughness: 0.35, envMapIntensity: 0.05, transparent: true, bumpMap: floodTex(), bumpScale: 0.9 }),
    granite: std({ map: graniteTex(), roughness: 0.9, flatShading: true }, "clay"),
    crag: std({ map: graniteTex(), color: "#8b8378", roughness: 0.95, flatShading: true }, "clay"),
    scrub: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true }),
    pine: new THREE.MeshStandardMaterial({ color: "#33502e", roughness: 1, flatShading: true }),
    pine2: new THREE.MeshStandardMaterial({ color: "#2a4228", roughness: 1, flatShading: true }),
    bark: new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 1 }),
    wood: std({ color: "#ffffff", roughness: 0.85 }, "clay"),
    debrisTin: std({ map: tinTex(), roughness: 0.45, metalness: 0.45, side: THREE.DoubleSide }, "paint"),
    cylinder: std({ color: "#ffffff", roughness: 0.4, metalness: 0.5 }, "paint"),
    bridge: std({ color: "#5e7d8c", roughness: 0.45, metalness: 0.6 }, "paint"),
  };
}
const useMats = () => useMemo(() => (_m ??= makeMats()), []);

// ---- geometry helpers ---------------------------------------------------------------------------------------------

const M4 = THREE.Matrix4;
type Mat = THREE.Matrix4;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
/** a matrix from a position, a size and Euler angles */
function mk(p: V3, s: V3 = [1, 1, 1], r: V3 = [0, 0, 0]): Mat {
  _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e);
  return new M4().compose(_v.set(...p), _q, _s.set(...s));
}
/** a matrix that stretches a unit cylinder (along y) from a to b with radius r */
function between(a: V3, b: V3, r: number): Mat {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return new M4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(r, len, r));
}

const geoCache = new Map<string, THREE.BufferGeometry>();
const geo = (key: string, make: () => THREE.BufferGeometry) => { let g = geoCache.get(key); if (!g) { g = make(); geoCache.set(key, g); } return g; };
const G = {
  bevel: () => geo("bevel", () => bevelBoxGeometry([1, 1, 1], 0.035, 2)),
  box: () => geo("box", () => new THREE.BoxGeometry(1, 1, 1)),
  plane: () => geo("plane", () => new THREE.PlaneGeometry(1, 1)),
  cyl: () => geo("cyl", () => new THREE.CylinderGeometry(1, 1, 1, 10)),
  cyl6: () => geo("cyl6", () => new THREE.CylinderGeometry(1, 1, 1, 6)),
  cone: () => geo("cone", () => new THREE.ConeGeometry(1, 1, 7)),
  bush: () => geo("bush", () => { const g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = 0.8 + 0.35 * random(`kvb${Math.round(p.getX(i) * 50)},${Math.round(p.getY(i) * 50)},${Math.round(p.getZ(i) * 50)}`); p.setXYZ(i, p.getX(i) * k, Math.max(-0.2, p.getY(i) * k), p.getZ(i) * k); } g.computeVertexNormals(); return g; }),
  /** a rock: an icosahedron pushed in and out at its corners (shared corners move together so it stays closed) */
  rock: (seed: number) => geo(`rock${seed}`, () => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    const moved = new Map<string, number>();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
      let m = moved.get(k); if (m === undefined) { m = 0.72 + 0.42 * random(`kvr${seed}:${k}`); moved.set(k, m); }
      // a flatter, broken face on one side (boulders split along their joints)
      p.setXYZ(i, x * m * 1.15, y * m * 0.8, Math.max(-0.75, z * m));
    }
    g.computeVertexNormals();
    return g;
  }),
  /** the two slopes of a gable roof: x across (-0.5..0.5), the ridge along z at y = 1; u along the ridge, v up the slope */
  roof: () => geo("roof", () => {
    const g = new THREE.BufferGeometry();
    const P = [-0.5, 0, -0.5, 0, 1, -0.5, 0, 1, 0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5, 0, 1, -0.5, 0.5, 0, -0.5];
    const U = [0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0];
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    g.computeVertexNormals();
    return g;
  }),
  /** the two gable triangles at z = ±0.5 under a roof */
  gable: () => geo("gable", () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5, 0, 1, -0.5], 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1], 2));
    g.computeVertexNormals();
    return g;
  }),
  /** a ribbed plastic water tank (the black rooftop kind), lathed: radius 1, height 1 */
  tank: () => geo("tank", () => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(0.92, 0), new THREE.Vector2(1, 0.05)];
    for (let i = 1; i <= 6; i++) { const y = 0.05 + i * 0.13; pts.push(new THREE.Vector2(1, y - 0.07), new THREE.Vector2(1.04, y - 0.04), new THREE.Vector2(1, y)); }
    pts.push(new THREE.Vector2(0.95, 0.9), new THREE.Vector2(0.6, 0.98), new THREE.Vector2(0.34, 1.0), new THREE.Vector2(0.34, 1.06), new THREE.Vector2(0, 1.06));
    return new THREE.LatheGeometry(pts, 18);
  }),
  /** a gas cylinder, lathed: radius 1, height 1 */
  gasCyl: () => geo("gascyl", () => new THREE.LatheGeometry(([[0, 0], [0.9, 0], [1, 0.08], [1, 0.72], [0.8, 0.86], [0.3, 0.92], [0.3, 1], [0, 1]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 14)),
  /** a triangular pennant along +x from the pole */
  flag: () => geo("flag", () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.5, 0, 0, -0.5, 0, 1, 0, 0], 3)); g.computeVertexNormals(); return g; }),
};

/** one instanced mesh whose matrices (and colours) are set on every render */
const Inst: React.FC<{ geometry: THREE.BufferGeometry; material: THREE.Material; mats: Mat[]; colors?: (THREE.Color | null)[]; shadow?: boolean }> = ({ geometry, material, mats, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  // the capacity only grows in steps, so the mesh is not rebuilt every frame as counts change
  const cap = Math.max(16, 2 ** Math.ceil(Math.log2(Math.max(1, mats.length))));
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => c && m.setColorAt(i, c));
    m.count = mats.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
  });
  if (!mats.length) return null;
  return <instancedMesh key={cap} ref={ref} args={[geometry, material, cap]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

// ---- the town -------------------------------------------------------------------------------------------------------

export type HouseKind = "house" | "shop" | "dharamshala";
export type House = { x: number; y: number; z: number; yaw: number; w: number; d: number; floors: number; kind: HouseKind; wall: string; roof: string; frame: string; flat: boolean; balcony: boolean; seed: string };
const WALLS = ["#ece6d6", "#f1e7cc", "#ddd3bd", "#ecd9ae", "#cdd9db", "#e6cdbd", "#c3c8bb", "#f3efe6", "#d9c79f", "#e9dfc9"];
const ROOFS = ["#2f6fa3", "#3c7f5a", "#a63a2e", "#8a9096", "#285d8c", "#5b8f4a", "#b24d2c", "#3d6f9c", "#9aa1a6"];
const FRAMES = ["#5a3b24", "#2d5f8c", "#2f6a4a", "#6b4a2c", "#f0ece2", "#7a2f26"];
const CLOTHS = ["#e2742a", "#2e6db4", "#c9322c", "#e9b32a", "#2f8a5a", "#3b4fa0", "#d85a8a"];
const SIGNS = ["#c62f2a", "#f1c232", "#2f63b0", "#f08a1c", "#2e8b57", "#7b2c8c", "#f6f2e8"];
const GOODS = ["#e94b3c", "#f4c430", "#ff8c1a", "#d23c8c", "#7cc242", "#4aa3df", "#f7f1e1", "#a0522d"];
const pick = <T,>(a: T[], k: string) => a[Math.floor(R(k) * a.length) % a.length]!;
/** the storey height and the shop's taller ground floor */
const FLOOR_H = 3.0, SHOP_H = 3.6, PLINTH = 0.6;
export const houseHeight = (h: House) => PLINTH + (h.kind === "shop" ? SHOP_H + (h.floors - 1) * FLOOR_H : h.floors * FLOOR_H);

function clearOf(x: number, z: number, r: number): boolean {
  if (Math.abs(x - mandakiniX(z)) < 15 + r) return false;
  if (z > SARAS_Z0 && z < SARAS_JOIN + 30 && Math.abs(x - saraswatiX(z)) < 13 + r) return false;
  const Y = KV.yard;
  // an open ring round the courtyard so the temple stands clear at the head of the town
  if (x > Y.x0 - 18 - r && x < Y.x1 + 18 + r && z > Y.z0 - 14 - r && z < Y.z1 + 2 + r) return false;
  if (Math.abs(x) < KV.lane.w / 2 + 0.5 && z > KV.lane.z0 - 4 && z < KV.lane.z1) return false;
  // keep the strip behind the temple open where the rock lodged
  if (Math.abs(x) < 26 && z < Y.z0 && z > Y.z0 - 40) return false;
  return true;
}

/** every building of the town, in a fixed order (indices for `gone`): the lane's shops and dharamshalas first (west side
 * then east, from the temple down), then the rows behind them, then the cluster behind the temple */
export const HOUSES: House[] = (() => {
  const out: House[] = [];
  const add = (x: number, z: number, yaw: number, w: number, d: number, kind: HouseKind, key: string) => {
    const r = Math.hypot(w, d) / 2;
    if (!clearOf(x, z, kind === "shop" ? 0 : r * 0.6)) return;
    // the plinth sits on the highest corner
    const c = Math.cos(yaw), s = Math.sin(yaw);
    let y = -1e9;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { const lx = (a * w) / 2, lz = (b * d) / 2; y = Math.max(y, kedarGround(x + lx * c + lz * s, z - lx * s + lz * c)); }
    const floors = kind === "dharamshala" ? 4 + Math.floor(R(`fl${key}`) * 2) : 2 + Math.floor(R(`fl${key}`) * 2.4);
    out.push({ x, y, z, yaw, w, d, floors, kind, wall: pick(WALLS, `wl${key}`), roof: pick(ROOFS, `rf${key}`), frame: pick(FRAMES, `fr${key}`),
      flat: kind === "dharamshala" ? R(`ft${key}`) < 0.4 : R(`ft${key}`) < 0.04, balcony: kind !== "shop" ? R(`bc${key}`) < 0.85 : R(`bc${key}`) < 0.35, seed: key });
  };
  const L = KV.lane;
  // the lane: shops facing it on both sides, a dharamshala every few plots, a small square half way
  for (const side of [-1, 1]) {
    let z = L.z0 + 2, n = 0;
    while (z < L.z1 - 4) {
      const dh = n % 6 === 4;
      const w = dh ? 13 + R(`lw${side}${n}`) * 3 : 6.4 + R(`lw${side}${n}`) * 2.4, d = dh ? 12 : 9 + R(`ld${side}${n}`) * 1.6;
      const zc = z + w / 2;
      if (!(zc > 170 && zc < 188)) add(side * (L.w / 2 + 0.4 + d / 2), zc, side > 0 ? -Math.PI / 2 : Math.PI / 2, w, d, dh ? "dharamshala" : "shop", `l${side}.${n}`);
      z += w + 0.4 + (R(`lg${side}${n}`) < 0.15 ? 2.5 : 0); n++;
    }
  }
  // rows of houses behind the shops, back to back across narrow alleys
  const rows = [17, 30, 45, 58, 73, 87, 101, 116];
  rows.forEach((o, r) => {
    for (const side of [-1, 1]) {
      let z = r < 2 ? L.z0 + 2 : -46, n = 0;
      while (z < L.z1 - 10 - r * 6) {
        const w = 7 + R(`rw${r}${side}${n}`) * 4, d = 8 + R(`rd${r}${side}${n}`) * 2.5;
        const big = r >= 2 && R(`rb${r}${side}${n}`) < 0.12;
        const ww = big ? w + 6 : w;
        const x = side * (o + d / 2 + (R(`rj${r}${side}${n}`) - 0.5) * 1.5), zc = z + ww / 2;
        const skip = R(`rs${r}${side}${n}`) < 0.08 + r * 0.07;
        const facesLane = r % 2 === 1;
        const yaw = (side > 0) === facesLane ? -Math.PI / 2 : Math.PI / 2;
        if (!skip) add(x, zc, yaw + (R(`ry${r}${side}${n}`) - 0.5) * 0.12, ww, d, big ? "dharamshala" : "house", `r${r}.${side}.${n}`);
        z += ww + 1 + R(`rg${r}${side}${n}`) * 3; n++;
      }
    }
  });
  // the cluster behind the temple (the buildings the flood took first), facing down the valley
  [-64, -80, -97, -115].forEach((zr, r) => {
    let x = -128, n = 0;
    while (x < 128) {
      const w = 7 + R(`bw${r}${n}`) * 4, d = 8 + R(`bd${r}${n}`) * 2;
      if (R(`bs${r}${n}`) > 0.12 + r * 0.1) add(x + w / 2, zr + (R(`bj${r}${n}`) - 0.5) * 3, (R(`by${r}${n}`) - 0.5) * 0.25, w, d, R(`bk${r}${n}`) < 0.15 ? "dharamshala" : "house", `b${r}.${n}`);
      x += w + 1.5 + R(`bg${r}${n}`) * 4; n++;
    }
  });
  return out;
})();

type Part = { h: number; L: Mat; c?: string; roof?: boolean };
type Layer = "plinth" | "body" | "band" | "gable" | "roof" | "ridge" | "parapet" | "frame" | "glassLit" | "glassDark" | "sill" | "door" | "recess" | "goods" | "shutter" | "awning" | "sign" | "slab" | "rail" | "tank" | "flagpole" | "flag";

/** every part of every house in its house's own frame (x across the front, the front at +z, y up from the ground) */
function houseParts(): Partial<Record<Layer, Part[]>> {
  const P: Partial<Record<Layer, Part[]>> = {};
  const put = (l: Layer, p: Part) => (P[l] ??= []).push(p);
  HOUSES.forEach((H, h) => {
    const { w, d, floors, kind, seed } = H;
    const top = houseHeight(H);
    const fy = (j: number) => PLINTH + (kind === "shop" ? (j === 0 ? 0 : SHOP_H + (j - 1) * FLOOR_H) : j * FLOOR_H);
    const fh = (j: number) => (kind === "shop" && j === 0 ? SHOP_H : FLOOR_H);
    put("plinth", { h, L: mk([0, PLINTH - 1.25, 0], [w + 0.5, 2.5, d + 0.5]) });
    put("body", { h, L: mk([0, (PLINTH + top) / 2, 0], [w, top - PLINTH, d]), c: H.wall });
    for (let j = 1; j < floors; j++) put("band", { h, L: mk([0, fy(j), 0], [w + 0.3, 0.22, d + 0.3]) });
    if (H.flat) {
      put("parapet", { h, L: mk([0, top + 0.45, 0], [w + 0.2, 0.9, d + 0.2]) });
      put("tank", { h, L: mk([w * 0.25, top + 0.9, -d * 0.2], [0.75, 1.5, 0.75]) });
      if (R(`tk2${seed}`) < 0.6) put("tank", { h, L: mk([-w * 0.22, top + 0.9, -d * 0.25], [0.6, 1.2, 0.6]) });
      if (kind === "dharamshala") {
        const px = -w / 2 + 0.6, pz = d / 2 - 0.6;
        put("flagpole", { h, L: mk([px, top + 3.4, pz], [0.05, 5, 0.05]) });
        put("flag", { h, L: mk([px, top + 5.3, pz], [2.2, 1.3, 1], [0, R(`fg${seed}`) * TAU, 0]) });
      }
    } else {
      const rh = Math.min(4.2, w * 0.4);
      put("roof", { h, L: mk([0, top - 0.15, 0], [w + 1.7, rh + 0.15, d + 1.8]), c: H.roof, roof: true });
      put("gable", { h, L: mk([0, top, 0], [w, rh * 0.98, d]), c: H.wall, roof: true });
      put("ridge", { h, L: mk([0, top + rh + 0.05, 0], [0.4, 0.16, d + 1.2]), roof: true });
    }
    // windows on the four faces: frames, glass (some lit at night), sills
    const faces: { n: number; len: number; at: (u: number) => [number, number]; ry: number }[] = [
      { n: Math.max(1, Math.floor((w - 1.2) / 2.6)), len: w, at: (u) => [u, d / 2], ry: 0 },
      { n: Math.max(1, Math.floor((w - 1.2) / 2.6)), len: w, at: (u) => [-u, -d / 2], ry: Math.PI },
      { n: Math.max(1, Math.floor((d - 1.5) / 3.2)), len: d, at: (u) => [w / 2, -u], ry: Math.PI / 2 },
      { n: Math.max(1, Math.floor((d - 1.5) / 3.2)), len: d, at: (u) => [-w / 2, u], ry: -Math.PI / 2 },
    ];
    faces.forEach((F, fi) => {
      for (let j = 0; j < floors; j++) {
        if (fi === 0 && kind === "shop" && j === 0) continue;
        for (let k = 0; k < F.n; k++) {
          const u = ((k + 0.5) / F.n - 0.5) * F.len;
          if (fi === 0 && j === 0 && kind !== "shop" && k === Math.floor(F.n / 2)) continue; // the door's slot
          const [ax, az] = F.at(u);
          const yw = fy(j) + fh(j) * 0.55;
          const nx = Math.sin(F.ry), nz = Math.cos(F.ry);
          const tall = kind === "dharamshala" ? 1.5 : 1.35, wide = kind === "dharamshala" ? 1.3 : 1.15;
          put("frame", { h, L: mk([ax + nx * 0.05, yw, az + nz * 0.05], [wide + 0.2, tall + 0.2, 0.14], [0, F.ry, 0]), c: H.frame });
          put(R(`lit${seed}.${fi}.${j}.${k}`) < 0.55 ? "glassLit" : "glassDark", { h, L: mk([ax + nx * 0.125, yw, az + nz * 0.125], [wide, tall, 1], [0, F.ry, 0]) });
          put("sill", { h, L: mk([ax + nx * 0.12, yw - tall / 2 - 0.16, az + nz * 0.12], [wide + 0.4, 0.1, 0.28], [0, F.ry, 0]) });
          // the concrete sunshade (chajja) over every window
          put("sill", { h, L: mk([ax + nx * 0.3, yw + tall / 2 + 0.2, az + nz * 0.3], [wide + 0.7, 0.09, 0.6], [0, F.ry, 0]) });
        }
      }
    });
    if (kind === "shop") {
      // the open shop: dark inside, a counter of goods, the shutter rolled up, an awning, the sign board above
      const ow = w - 1.4;
      put("recess", { h, L: mk([0, PLINTH + 1.3, d / 2 + 0.01], [ow, 2.6, 1]) });
      put("body", { h, L: mk([-(w / 2 - 0.35), PLINTH + 1.4, d / 2 + 0.08], [0.6, 2.8, 0.2]), c: H.wall });
      put("body", { h, L: mk([w / 2 - 0.35, PLINTH + 1.4, d / 2 + 0.08], [0.6, 2.8, 0.2]), c: H.wall });
      put("goods", { h, L: mk([0, PLINTH + 0.45, d / 2 + 0.4], [ow - 0.4, 0.9, 0.7]), c: "#7a5a3a" });
      for (let g = 0; g < 5; g++) put("goods", { h, L: mk([(g / 4 - 0.5) * (ow - 1.2), PLINTH + 1.05, d / 2 + 0.4], [0.5 + R(`gs${seed}${g}`) * 0.4, 0.3 + R(`gh${seed}${g}`) * 0.4, 0.5]), c: pick(GOODS, `gc${seed}${g}`) });
      put("shutter", { h, L: mk([0, PLINTH + 2.82, d / 2 + 0.12], [ow + 0.2, 0.36, 0.24]) });
      put("awning", { h, L: mk([0, PLINTH + 2.85, d / 2 + 0.85], [w - 0.3, 0.05, 1.7], [0.3, 0, 0]), c: pick(CLOTHS, `aw${seed}`) });
      put("sign", { h, L: mk([0, PLINTH + 3.3, d / 2 + 0.06], [w - 0.9, 0.55, 0.08]), c: pick(SIGNS, `sg${seed}`) });
    } else {
      // the door and its hood
      const dw = kind === "dharamshala" ? 2.2 : 1.1;
      put("door", { h, L: mk([0, PLINTH + 1.05, d / 2 + 0.04], [dw, 2.1, 0.12]) });
      put("band", { h, L: mk([0, PLINTH + 2.3, d / 2 + 0.35], [dw + 0.8, 0.1, 0.7]) });
      if (kind === "dharamshala") put("sign", { h, L: mk([0, PLINTH + 2.75, d / 2 + 0.06], [Math.min(w - 2, 7), 0.7, 0.08]), c: pick(SIGNS, `dsg${seed}`) });
    }
    if (H.balcony) {
      for (let j = 1; j < floors; j++) {
        const bw = Math.min(w * 0.7, kind === "dharamshala" ? w - 2 : 6), y0 = fy(j);
        put("slab", { h, L: mk([0, y0 - 0.08, d / 2 + 0.55], [bw, 0.16, 1.1]) });
        put("rail", { h, L: mk([0, y0 + 0.95, d / 2 + 1.05], [bw, 0.07, 0.07]) });
        put("rail", { h, L: mk([-bw / 2, y0 + 0.95, d / 2 + 0.55], [0.07, 0.07, 1.1]) });
        put("rail", { h, L: mk([bw / 2, y0 + 0.95, d / 2 + 0.55], [0.07, 0.07, 1.1]) });
        const nb = Math.round(bw / 0.32);
        for (let b = 0; b <= nb; b++) put("rail", { h, L: mk([(b / nb - 0.5) * bw, y0 + 0.47, d / 2 + 1.05], [0.035, 0.9, 0.035]) });
      }
    }
  });
  return P;
}

/** where house i stands this frame, swept away by `g` 0..1: it tips over downstream (+z), sinks and drifts; null = gone */
function houseMatrix(H: House, g: number): Mat | null {
  if (g >= 0.999) return null;
  const base = mk([H.x, H.y, H.z], [1, 1, 1], [0, H.yaw, 0]);
  if (g <= 0.001) return base;
  const top = houseHeight(H);
  const e = Math.max(Math.abs(Math.sin(H.yaw)) * H.w, Math.abs(Math.cos(H.yaw)) * H.d) / 2;
  const piv = new THREE.Vector3(H.x, H.y, H.z + e);
  const side = (R(`gs${H.seed}`) - 0.5) * 2;
  const G1 = new M4().makeTranslation(side * 8 * g * g, -top * 0.7 * g ** 1.6, 34 * g * g);
  const tilt = new M4().makeTranslation(piv.x, piv.y, piv.z).multiply(new M4().makeRotationFromEuler(new THREE.Euler(1.15 * g ** 1.2, side * 0.3 * g, side * 0.25 * g))).multiply(new M4().makeTranslation(-piv.x, -piv.y, -piv.z));
  return G1.multiply(tilt).multiply(base);
}
/** the roof lifting off a house as it goes (in the house's frame) */
function roofLift(H: House, g: number): Mat {
  const k = clamp01((g - 0.25) / 0.6);
  if (k <= 0) return new M4();
  const top = houseHeight(H);
  return new M4().makeTranslation(0, top + 1.5 * k, 3 * k).multiply(new M4().makeRotationFromEuler(new THREE.Euler(0.5 * k, 0.3 * k, -0.4 * k))).multiply(new M4().makeTranslation(0, -top, 0));
}

const LAYER_LOOK: Record<Layer, { g: () => THREE.BufferGeometry; m: (M: Mats) => THREE.Material; shadow?: boolean }> = {
  plinth: { g: G.box, m: (M) => M.stone },
  body: { g: G.bevel, m: (M) => M.wall },
  band: { g: G.box, m: (M) => M.concrete },
  parapet: { g: G.bevel, m: (M) => M.concrete },
  gable: { g: G.gable, m: (M) => M.gable },
  roof: { g: G.roof, m: (M) => M.tin },
  ridge: { g: G.box, m: (M) => M.ridge },
  frame: { g: G.box, m: (M) => M.frame, shadow: false },
  glassLit: { g: G.plane, m: (M) => M.glassLit, shadow: false },
  glassDark: { g: G.plane, m: (M) => M.glassDark, shadow: false },
  sill: { g: G.box, m: (M) => M.concrete, shadow: false },
  door: { g: G.box, m: (M) => M.door, shadow: false },
  recess: { g: G.plane, m: (M) => M.recess, shadow: false },
  goods: { g: G.bevel, m: (M) => M.goods, shadow: false },
  shutter: { g: G.box, m: (M) => M.shutter },
  awning: { g: G.box, m: (M) => M.cloth },
  sign: { g: G.box, m: (M) => M.sign, shadow: false },
  slab: { g: G.box, m: (M) => M.concrete },
  rail: { g: G.box, m: (M) => M.rail, shadow: false },
  tank: { g: G.tank, m: (M) => M.tank },
  flagpole: { g: G.cyl6, m: (M) => M.pole, shadow: false },
  flag: { g: G.flag, m: (M) => M.flag, shadow: false },
};

/** the town's buildings: `houses` how many (the first n of HOUSES) or which ones (indices); `gone(i)` 0..1 sweeps house i
 * away */
export const Town: React.FC<{ houses?: number | number[]; gone?: (i: number) => number }> = ({ houses, gone }) => {
  const M = useMats();
  const parts = useMemo(() => houseParts(), []);
  const show = useMemo(() => {
    const s = new Array<boolean>(HOUSES.length).fill(houses === undefined);
    if (typeof houses === "number") for (let i = 0; i < Math.min(houses, HOUSES.length); i++) s[i] = true;
    else if (Array.isArray(houses)) houses.forEach((i) => { if (i >= 0 && i < s.length) s[i] = true; });
    return s;
  }, [houses]);
  const g = HOUSES.map((_, i) => (gone ? clamp01(gone(i)) : 0));
  const hm = HOUSES.map((H, i) => (show[i] ? houseMatrix(H, g[i]!) : null));
  const lift = HOUSES.map((H, i) => (g[i]! > 0.25 ? roofLift(H, g[i]!) : null));
  return (
    <group>
      {(Object.keys(LAYER_LOOK) as Layer[]).map((l) => {
        const list = parts[l] ?? [];
        const mats: Mat[] = [], cols: (THREE.Color | null)[] = [];
        for (const p of list) {
          const H = hm[p.h];
          if (!H) continue;
          const m = H.clone();
          const lf = p.roof ? lift[p.h] : null;
          if (lf) m.multiply(lf);
          mats.push(m.multiply(p.L));
          cols.push(p.c ? new THREE.Color(p.c) : null);
        }
        const look = LAYER_LOOK[l];
        return <Inst key={l} geometry={look.g()} material={look.m(M)} mats={mats} colors={list.some((p) => p.c) ? cols : undefined} shadow={look.shadow ?? true} />;
      })}
    </group>
  );
};

// ---- the lane, poles, the pilgrim path, the bridge -------------------------------------------------------------------

/** a ribbon along points (x, z), `half` wide each side; per-vertex height `y(x, z, centreGroundY)` */
function ribbon(pts: [number, number][], half: number, y: (x: number, z: number, cy: number) => number, vPer = 4): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let dist = 0;
  pts.forEach(([x, z], i) => {
    const [px, pz] = pts[Math.max(0, i - 1)]!, [nx, nz] = pts[Math.min(pts.length - 1, i + 1)]!;
    const tx = nx - px, tz = nz - pz, l = Math.hypot(tx, tz) || 1;
    const ox = -tz / l, oz = tx / l;
    if (i > 0) dist += Math.hypot(x - pts[i - 1]![0], z - pts[i - 1]![1]);
    const cy = kedarGround(x, z);
    for (const s of [-1, 1]) { const vx = x + ox * half * s, vz = z + oz * half * s; pos.push(vx, y(vx, vz, cy), vz); uv.push(s < 0 ? 0 : 1, dist / vPer); }
    if (i > 0) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** the pilgrim path's centre line: from the lane's end down the valley, over the Saraswati and up the east slope */
export const PATH: [number, number][] = (() => {
  const keys = [[0, 318], [3, 360], [10, 410], [22, 460], [44, 510], [80, 560], [130, 610], [190, 650], [245, 690], [285, 730], [250, 770], [300, 805], [345, 850]] as const;
  const c = new THREE.CatmullRomCurve3(keys.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  return c.getSpacedPoints(260).map((p) => [p.x, p.z] as [number, number]);
})();
/** the path's height: on the floor, or on the slope it climbs; it never dips into a channel (the bridge carries it) */
const pathY = (x: number, z: number) => Math.max(kedarGround(x, z), floorBase(z) - 0.2) + 0.12;
/** where the path crosses the Saraswati */
const CROSS = (() => { let best = 0, bd = 1e9; PATH.forEach(([x, z], i) => { if (z > SARAS_JOIN) return; const d = Math.abs(x - saraswatiX(z)); if (d < bd) { bd = d; best = i; } }); return best; })();

const Lane: React.FC<{ night: number }> = ({ night }) => {
  const M = useMats();
  const L = KV.lane;
  const lane = useMemo(() => { const pts: [number, number][] = []; for (let z = L.z0 - 2; z <= L.z1 + 2; z += 2) pts.push([L.x, z]); return ribbon(pts, L.w / 2, (x, z) => kedarGround(x, z) + 0.07, 4); }, [L]);
  const path = useMemo(() => ribbon(PATH, 2.1, (x, z, cy) => Math.max(pathY(x, z), Math.max(cy, floorBase(z) - 0.2) + 0.12), 4), []);
  // the path's parapet on its downhill side, a stone block every step, and its lamp posts
  const walls = useMemo(() => {
    const out: Mat[] = [], posts: Mat[] = [], heads: Mat[] = [];
    for (let i = 1; i < PATH.length - 1; i += 1) {
      if (Math.abs(i - CROSS) < 6) continue;
      const [x, z] = PATH[i]!, [nx, nz] = PATH[i + 1]!;
      const tx = nx - x, tz = nz - z, l = Math.hypot(tx, tz) || 1, ox = -tz / l, oz = tx / l;
      const s = kedarGround(x + ox * 4, z + oz * 4) < kedarGround(x - ox * 4, z - oz * 4) ? 1 : -1;
      const wx = x + ox * 2.35 * s, wz = z + oz * 2.35 * s, y = pathY(x, z);
      const drop = Math.max(0, y - kedarGround(wx, wz));
      out.push(mk([wx, y + 0.42 - drop / 2, wz], [0.45, 0.85 + drop, l * 0.95], [0, Math.atan2(tx, tz), 0]));
      if (i % 14 === 0) { posts.push(mk([wx, y + 2.2, wz], [0.07, 3.6, 0.07])); heads.push(mk([wx, y + 4.05, wz], [0.35, 0.18, 0.35])); }
    }
    return { out, posts, heads };
  }, []);
  // electric poles along the lane with lamps, and the wires between them
  const poles = useMemo(() => {
    const posts: Mat[] = [], arms: Mat[] = [], heads: Mat[] = [], wires: Mat[] = [];
    for (const side of [-1, 1]) {
      let prev: V3 | null = null;
      for (let z = L.z0 + 8 + (side > 0 ? 13 : 0); z < L.z1; z += 26) {
        const x = side * (L.w / 2 - 0.35), y = kedarGround(x, z), top: V3 = [x, y + 8.5, z];
        posts.push(mk([x, y + 4.25, z], [0.13, 8.5, 0.13]));
        arms.push(mk([x - side * 0.6, y + 7.6, z], [1.4, 0.1, 0.1]));
        heads.push(mk([x - side * 1.25, y + 7.45, z], [0.45, 0.16, 0.25]));
        if (prev) for (const dy of [0, -0.5]) wires.push(between([prev[0], prev[1] + dy, prev[2]], [top[0], top[1] + dy, top[2]], 0.025));
        prev = top;
      }
    }
    return { posts, arms, heads, wires };
  }, [L]);
  // the steel footbridge over the Saraswati: deck, top and mid rails, posts, stone abutments
  const bridge = useMemo(() => {
    const [x, z] = PATH[CROSS]!, [nx, nz] = PATH[CROSS + 1]!;
    const yaw = Math.atan2(nx - x, nz - z), y = floorBase(z) - 0.1, len = 30;
    const deck = mk([x, y, z], [3.4, 0.4, len], [0, yaw, 0]);
    const parts: Mat[] = [], posts: Mat[] = [];
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const side of [-1, 1]) {
      const ox = side * 1.65 * c, oz = -side * 1.65 * s;
      parts.push(mk([x + ox, y + 1.1, z + oz], [0.1, 0.1, len], [0, yaw, 0]), mk([x + ox, y + 0.55, z + oz], [0.06, 0.06, len], [0, yaw, 0]));
      for (let k = 0; k <= 12; k++) { const u = (k / 12 - 0.5) * len; posts.push(mk([x + ox + s * u, y + 0.6, z + oz + c * u], [0.08, 1.1, 0.08])); }
    }
    const abut = [-1, 1].map((e) => mk([x + s * (len / 2) * e, y - 1.5, z + c * (len / 2) * e], [5, 3, 3], [0, yaw, 0]));
    return { deck, parts, posts, abut };
  }, []);
  M.lamp.emissiveIntensity = 0.15 + night * 2.6;
  return (
    <group>
      <mesh geometry={lane} material={M.slab} receiveShadow />
      <mesh geometry={path} material={M.path} receiveShadow />
      <Inst geometry={G.bevel()} material={M.stone} mats={walls.out} />
      <Inst geometry={G.cyl6()} material={M.pole} mats={[...walls.posts, ...poles.posts]} />
      <Inst geometry={G.box()} material={M.lamp} mats={[...walls.heads, ...poles.heads]} shadow={false} />
      <Inst geometry={G.box()} material={M.pole} mats={poles.arms} />
      <Inst geometry={G.cyl6()} material={M.wire} mats={poles.wires} shadow={false} />
      <Inst geometry={G.box()} material={M.bridge} mats={[bridge.deck, ...bridge.parts, ...bridge.posts]} />
      <Inst geometry={G.bevel()} material={M.stone} mats={bridge.abut} />
    </group>
  );
};

// ---- the land: terrain block, rivers, lake, rocks, scrub, pines ------------------------------------------------------

const HAZE = new THREE.Color("#aebdcc");
/** the land beyond the block: the block's edge carried outward, easing down to low hills (so no edge stands over a void
 * and no wall rises in front of a distant camera) */
export function outerGround(x: number, z: number): number {
  const cx = Math.min(KV.x1, Math.max(KV.x0, x)), cz = Math.min(KV.z1, Math.max(KV.z0, z));
  const d = Math.hypot(x - cx, z - cz);
  if (x > KV.x0 + 1 && x < KV.x1 - 1 && z > KV.z0 + 1 && z < KV.z1 - 1) return kedarGround(x, z) - 30;
  const far = smooth(1600, 4000, d) * (260 + 260 * ridged(x * 0.22, z * 0.22) + 100 * n2(x * 0.5, z * 0.5));
  return lerp(kedarGround(cx, cz), floorBase(Math.min(Math.max(z, KV.z0), 2000)) + 25 + 30 * n2(x * 0.6, z * 0.6) + far, smooth(0, 260, d));
}
/** heights, colours and world-scaled uvs for a ground plane; `outer`: the land beyond the block, sunk inside it */
function paintGround(g: THREE.BufferGeometry, outer: boolean) {
    const p = g.attributes.position as THREE.BufferAttribute;
    const uvs: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color(), tmp = new THREE.Color();
    const C = { meadow: new THREE.Color("#7c8a4a"), dry: new THREE.Color("#a39a64"), rock: new THREE.Color("#6e6962"), dark: new THREE.Color("#4e4a46"),
      snow: new THREE.Color("#f3f5f8"), ice: new THREE.Color("#c3cfd6"), bed: new THREE.Color("#a8a49b"), town: new THREE.Color("#857a69"), moraine: new THREE.Color("#8f8a80") };
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), hf = outer ? outerGround : kedarGround, y = hf(x, z);
      p.setY(i, y);
      // the grain follows the slope: it runs up the walls instead of stretching down them
      const rise = Math.max(0, y - floorBase(z));
      uvs.push(x / 25 + (Math.sign(x) * rise) / 30, z / 25 - rise / 40);
      const s = outer ? Math.max(Math.abs(hf(x + 20, z) - y), Math.abs(hf(x, z + 20) - y)) / 20 : slopeOf(x, z), n = n2(x * 1.7, z * 1.7), fb = floorBase(z);
      const snowLine = 310 + 45 * n + 30 * Math.sin(x * 0.004);
      // meadow on gentle slopes, dry grass on the sunny side, rock on the steep, snow up high (bare on the steepest faces)
      c.copy(C.meadow).lerp(C.dry, clamp01(0.5 + 0.4 * n2(x * 3, z * 3) + (x > 0 ? 0.15 : -0.1)));
      c.lerp(C.rock, clamp01((s - 0.55) * 2.2));
      c.lerp(C.dark, clamp01((s - 1.2) * 1.5) * 0.45);
      // rock strata and gullies on the big faces
      // rock tones blended by noise and slope (no bands): lighter buttresses, darker gullies, lichen-brown patches
      if (s > 0.8) { const k = clamp01((s - 0.8) * 2); c.multiplyScalar(1 + k * (0.12 * n2(x * 2.6, z * 2.6) * 0.5 + 0.1 * (ridged(x * 5, z * 5) - 0.4))); c.lerp(tmp.set("#6a5a48"), k * clamp01(n2(x * 1.2 + 7, z * 1.2) * 0.4) * 0.5); }
      const snowK = clamp01((y - snowLine) / 50) * (1 - 0.6 * clamp01((s - 1.5) * 1.5)) * (0.6 + 0.4 * clamp01(n2(x * 3.3, z * 3.3) * 0.8 + 0.6)) + clamp01((y - snowLine + 140) / 60) * clamp01((n2(x * 5, z * 5) - 0.9) * 2) * (1 - clamp01((s - 1) * 2));
      c.lerp(C.snow, clamp01(snowK));
      // the glacier's dirty ice at the head of the valley
      if (z < -760 && Math.abs(x + 30) < 260 && y < snowLine + 60) c.lerp(tmp.copy(C.ice).lerp(C.moraine, clamp01(0.5 + 0.5 * Math.sin(x * 0.06 + z * 0.01))), smooth(-760, -840, z) * (1 - clamp01((s - 0.8) * 2)));
      // the moraine and the valley floor's gravel near the rivers
      const floorK = 1 - clamp01((y - fb - 6) / 14);
      if (z < -100) c.lerp(C.moraine, floorK * smooth(-100, -260, z) * 0.8);
      const cv = carve(x, z);
      const nearR = Math.min(Math.abs(x - mandakiniX(z)), z > SARAS_Z0 && z < SARAS_JOIN ? Math.abs(x - saraswatiX(z)) : 1e9);
      c.lerp(C.bed, clamp01(cv / 2 + floorK * clamp01(1 - nearR / 34) * 0.95));
      c.lerp(C.town, townK(x, z) * floorK * 0.75);
      const v = 0.92 + 0.12 * random(`kvt${i}`);
      // the far ranges fade into the blue haze
      if (outer) c.multiplyScalar(v).lerp(HAZE, smooth(1200, 4200, Math.hypot(x, z + 300)) * 0.75);
      else c.multiplyScalar(v);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.computeVertexNormals();
}

const SEG = 4; // metres per terrain cell
const Land: React.FC<{ t: number; lake: number; trees: boolean }> = ({ t, lake, trees }) => {
  const M = useMats();
  const terrain = useMemo(() => {
    const W = KV.x1 - KV.x0, D = KV.z1 - KV.z0, nx = Math.round(W / SEG), nz = Math.round(D / SEG);
    const g = new THREE.PlaneGeometry(W, D, nx, nz);
    g.rotateX(-Math.PI / 2);
    g.translate((KV.x0 + KV.x1) / 2, 0, (KV.z0 + KV.z1) / 2);
    paintGround(g, false);
    return g;
  }, []);
  // the land beyond the block: the same valley, coarser, out to the horizon (no edge over a void)
  const apron = useMemo(() => {
    const g = new THREE.PlaneGeometry(9520, 9600, 238, 240);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -300);
    paintGround(g, true);
    return g;
  }, []);
  // the block's four cut faces down to the base
  const skirts = useMemo(() => {
    const sides: [number, number, number, number][] = [[KV.x0, KV.z0, KV.x1, KV.z0], [KV.x1, KV.z0, KV.x1, KV.z1], [KV.x1, KV.z1, KV.x0, KV.z1], [KV.x0, KV.z1, KV.x0, KV.z0]];
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    let base = 0;
    for (const [ax, az, bx, bz] of sides) {
      const n = Math.round(Math.hypot(bx - ax, bz - az) / SEG);
      for (let k = 0; k <= n; k++) {
        const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n), y = kedarGround(x, z);
        pos.push(x, y, z, x, KV.base, z); uv.push(k / 20, (y - KV.base) / 120, k / 20, 0);
        if (k > 0) { const a = base + (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
      }
      base += (n + 1) * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, []);
  // the rivers: milky meltwater in their channels
  const rivers = useMemo(() => {
    const strip = (xf: (z: number) => number, z0: number, z1: number, half: number) => {
      const pts: [number, number][] = []; for (let z = z0; z <= z1; z += 4) pts.push([xf(z), z]);
      return ribbon(pts, half, (_x, _z, cy) => cy + 1.5, 12);
    };
    return [strip(mandakiniX, MAND_Z0 + 4, KV.z1 - 1, 12.5), strip(saraswatiX, SARAS_Z0 + 30, SARAS_JOIN, 9)];
  }, []);
  // boulders on the river banks and the moraine; crags on the steep faces
  const rocks = useMemo(() => {
    const small: Mat[][] = [[], [], []], crags: Mat[][] = [[], []];
    for (let i = 0; i < 1500; i++) {
      const onM = R(`bm${i}`) < 0.6, z = onM ? lerp(MAND_Z0, KV.z1, R(`bz${i}`)) : lerp(SARAS_Z0 + 40, SARAS_JOIN, R(`bz${i}`));
      const xc = onM ? mandakiniX(z) : saraswatiX(z), side = R(`bsd${i}`) < 0.5 ? -1 : 1;
      const x = xc + side * ((onM ? 9.5 : 7) + R(`bo${i}`) * 10);
      const s = 0.6 + R(`bsz${i}`) ** 2 * 3.2, y = kedarGround(x, z);
      small[i % 3]!.push(mk([x, y + s * 0.25, z], [s, s * 0.8, s * 1.1], [R(`ba${i}`) * 3, R(`bb${i}`) * 3, 0]));
    }
    for (let i = 0; i < 700; i++) {
      const x = lerp(-240, 240, R(`mx${i}`)), z = lerp(-700, -130, R(`mz${i}`)), y = kedarGround(x, z);
      if (Math.hypot((x - KV.lake.x) / KV.lake.rx, (z - KV.lake.z) / KV.lake.rz) < 1.1) continue;
      if (z > -135 && Math.abs(x) < 135) continue;
      const s = 0.6 + R(`ms${i}`) ** 3 * 4;
      small[i % 3]!.push(mk([x, y + s * 0.2, z], [s, s * 0.75, s], [R(`ma${i}`) * 3, R(`mb${i}`) * 3, 0]));
    }
    for (let i = 0; i < 1500; i++) {
      const x = lerp(KV.x0 + 20, KV.x1 - 20, R(`cx${i}`)), z = lerp(KV.z0 + 20, KV.z1 - 20, R(`cz${i}`));
      const y = kedarGround(x, z), sl = slopeOf(x, z);
      if (sl < 1.0 || sl > 1.6 || y > 280 || i % 2 === 1) continue;
      const s = 4 + R(`cs${i}`) * 7;
      crags[i % 2]!.push(mk([x, y - s * 0.35, z], [s * 1.4, s * 0.6, s], [R(`ca${i}`) * 0.5, R(`cb${i}`) * 3, Math.sign(x) * 0.4]));
    }
    return { small, crags };
  }, []);
  // juniper scrub on the slopes and the floor's edges; blue pines lower down the valley
  const plants = useMemo(() => {
    const bush: Mat[] = [], bcol: THREE.Color[] = [], trunk: Mat[] = [], tiers: Mat[][] = [[], [], []];
    const BC = ["#4f6a34", "#5d7438", "#3e5a2e", "#76703c", "#6a5a34", "#4a6440"];
    for (let i = 0; i < 2600; i++) {
      const x = lerp(KV.x0 + 10, KV.x1 - 10, R(`px${i}`)), z = lerp(-500, KV.z1 - 10, R(`pz${i}`)), y = kedarGround(x, z);
      const sl = slopeOf(x, z), snowLine = 300 + 45 * n2(x * 1.7, z * 1.7);
      if (sl > 0.9 || y > snowLine - 50 || carve(x, z) > 0.1 || (townK(x, z) > 0.2 && Math.abs(x) < 145 && z < 340) || Math.hypot(x - PATH[0]![0], 0) < 0) continue;
      if (Math.sin(x * 0.02 + z * 0.013) + Math.sin(x * 0.047 - z * 0.03) < -0.4) continue;
      const s = 1.2 + R(`ps${i}`) * 2.4;
      bush.push(mk([x, y + s * 0.25, z], [s * 1.3, s * 0.6, s], [0, R(`pr${i}`) * TAU, 0]));
      bcol.push(new THREE.Color(pick(BC, `pc${i}`)));
    }
    for (let i = 0; i < 700; i++) {
      const x = lerp(KV.x0 + 30, KV.x1 - 30, R(`tx${i}`)), z = lerp(380, KV.z1 - 10, R(`tz${i}`)), y = kedarGround(x, z);
      const sl = slopeOf(x, z), a = Math.abs(x) - 235;
      if (sl > 0.8 || a < 20 || y - floorBase(z) > 180) continue;
      if (Math.sin(x * 0.015 + z * 0.02) + Math.sin(x * 0.033 - z * 0.017) < -0.1) continue;
      const h = 9 + R(`th${i}`) * 12, ry = R(`tr${i}`) * TAU;
      trunk.push(mk([x, y + h * 0.3, z], [h * 0.03, h * 0.6, h * 0.03]));
      [0.42, 0.65, 0.86].forEach((k, j) => tiers[j]!.push(mk([x, y + h * k, z], [h * (0.24 - j * 0.06), h * 0.36, h * (0.24 - j * 0.06)], [0, ry + j, 0])));
    }
    return { bush, bcol, trunk, tiers };
  }, []);
  const L = KV.lake, ly = lakeLevel() - 7 * (1 - clamp01(lake));
  M.river.map!.offset.set(0, -t * 0.012);
  return (
    <group>
      <mesh geometry={terrain} material={M.terrain} receiveShadow castShadow />
      <mesh geometry={skirts} material={M.section} />
      <mesh geometry={apron} material={M.terrain} receiveShadow />
      <mesh rotation-x={-Math.PI / 2} position={[(KV.yard.x0 + KV.yard.x1) / 2, 0.02, (KV.yard.z0 + KV.yard.z1) / 2]} material={M.slab} receiveShadow>
        <planeGeometry args={[KV.yard.x1 - KV.yard.x0, KV.yard.z1 - KV.yard.z0]} />
      </mesh>
      {rivers.map((g, i) => <mesh key={i} geometry={g} material={M.river} receiveShadow />)}
      {lake > 0.01 && <mesh rotation-x={-Math.PI / 2} position={[L.x, ly, L.z]} scale={[L.rx * 0.98, L.rz * 0.98, 1]} material={M.lakeWater}><circleGeometry args={[1, 48]} /></mesh>}
      {rocks.small.map((m, i) => <Inst key={`s${i}`} geometry={G.rock(i)} material={M.granite} mats={m} />)}
      {rocks.crags.map((m, i) => <Inst key={`c${i}`} geometry={G.rock(10 + i)} material={M.crag} mats={m} />)}
      <Inst geometry={G.bush()} material={M.scrub} mats={plants.bush} colors={plants.bcol} />
      {trees && <Inst geometry={G.cyl6()} material={M.bark} mats={plants.trunk} />}
      {trees && plants.tiers.map((m, j) => <Inst key={j} geometry={G.cone()} material={j === 1 ? M.pine2 : M.pine} mats={m} />)}
    </group>
  );
};

// ---- weather and night ------------------------------------------------------------------------------------------------

/** dims the stage's sun, sky light, sky dome and image light for the night, and darkens the fog (restored at night 0) */
const NightAir: React.FC<{ night: number }> = ({ night }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const k = clamp01(night);
    scene.traverse((o) => {
      const l = o as THREE.Light;
      if (l.isLight) { if (l.userData.kvBase === undefined) l.userData.kvBase = l.intensity; l.intensity = (l.userData.kvBase as number) * (1 - 0.86 * k); }
      if (o.userData.sky && (o as THREE.Mesh).isMesh) { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial; m.color.setRGB(1 - 0.84 * k, 1 - 0.8 * k, 1 - 0.7 * k); }
    });
    const fog = scene.fog as (THREE.Fog & { kvBase?: THREE.Color }) | null;
    if (fog && fog.color) { if (!fog.kvBase) fog.kvBase = fog.color.clone(); fog.color.copy(fog.kvBase).lerp(new THREE.Color("#1a2232"), k); }
    scene.environmentIntensity = 1 - 0.75 * k;
  });
  return null;
};

/** falling rain in a box around `at` (metres), `k` 0..1 how hard */
export const Rain: React.FC<{ t: number; k: number; at?: V3; box?: V3; night?: number }> = ({ t, k, at = [0, 40, 140], box = [420, 120, 520], night = 0 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#dfe7f0", transparent: true, opacity: 0.4, depthWrite: false }), []);
  const n = Math.round(3000 * clamp01(k));
  const mats: Mat[] = [];
  for (let i = 0; i < n; i++) {
    const x = at[0] + (R(`rx${i}`) - 0.5) * box[0], z = at[2] + (R(`rz${i}`) - 0.5) * box[2];
    const fall = (R(`rp${i}`) * box[1] + t * 7) % box[1];
    mats.push(mk([x, at[1] + box[1] / 2 - fall, z], [0.04, 1.6, 0.04], [0.12, 0, 0.05]));
  }
  mat.opacity = 0.25 + 0.2 * night;
  mat.color.set(night > 0.5 ? "#9fb0c6" : "#e3eaf2");
  return <Inst geometry={G.box()} material={mat} mats={mats} shadow={false} />;
};

const spriteMats = new Map<string, THREE.SpriteMaterial>();
const spriteMat = (color: string, o: number) => {
  const q = Math.round(clamp01(o) * 20) / 20, key = `${color}|${q}`;
  let m = spriteMats.get(key);
  if (!m) { m = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity: q, depthWrite: false, fog: true }); spriteMats.set(key, m); }
  return m;
};
/** mist low in the valley and cloud on the peaks; `k` 0..1 how thick */
export const Mist: React.FC<{ t: number; k: number; night?: number }> = ({ t, k, night = 0 }) => {
  const puffs = useMemo(() => [
    ...Array.from({ length: 16 }, (_, i) => ({ x: lerp(-260, 260, R(`mx${i}`)), z: lerp(-500, 700, R(`mz${i}`)), y: 25 + R(`my${i}`) * 50, s: 140 + R(`ms${i}`) * 160, low: true, i })),
    ...Array.from({ length: 12 }, (_, i) => ({ x: lerp(-650, 650, R(`cx${i}`)), z: lerp(-1300, -700, R(`cz${i}`)), y: 520 + R(`cy${i}`) * 260, s: 260 + R(`cs${i}`) * 240, low: false, i: i + 16 })),
  ], []);
  const color = night > 0.5 ? "#7d889c" : "#f1f3f5";
  return (
    <group>
      {puffs.map((p) => {
        const o = (p.low ? k : 0.35 + 0.4 * k) * (0.35 + 0.25 * Math.sin(t * 0.01 + p.i));
        if (o < 0.03) return null;
        const y = p.low ? floorBase(p.z) + p.y : p.y;
        return <sprite key={p.i} position={[p.x + Math.sin(t * 0.004 + p.i) * 20 + t * 0.05, y, p.z]} scale={[p.s, p.s * 0.45, 1]} material={spriteMat(color, o)} />;
      })}
    </group>
  );
};

/** the valley and the town: `night` 0..1, `rain` 0..1, `mist` 0..1 (default from night and rain), `houses` how many or
 * which, `gone(i)` 0..1 for each house being swept away, `lake` 0..1 the moraine lake's water (empty after it burst),
 * `t` the frame (default the composition's), `trees` the pines down the valley */
export const KedarValley: React.FC<{ night?: number; rain?: number; mist?: number; houses?: number | number[]; gone?: (i: number) => number; lake?: number; t?: number; trees?: boolean; rainAt?: V3; rainBox?: V3 }> = ({
  night = 0, rain = 0, mist, houses, gone, lake = 1, t, trees = true, rainAt, rainBox,
}) => {
  const f = useCurrentFrame();
  const tt = t ?? f;
  const M = useMats();
  M.glassLit.emissiveIntensity = night * 1.8;
  return (
    <group>
      <NightAir night={night} />
      <Land t={tt} lake={lake} trees={trees} />
      <Lane night={night} />
      <Town houses={houses} gone={gone} />
      {rain > 0.01 && <Rain t={tt} k={rain} at={rainAt} box={rainBox} night={night} />}
      <Mist t={tt} k={mist ?? clamp01(0.12 + 0.35 * night + 0.35 * rain)} night={night} />
    </group>
  );
};

// ---- the flood --------------------------------------------------------------------------------------------------------

export type Split = { at: [number, number]; width: number };
export type FloodProps = { t: number; level?: number; front?: number; split?: Split | null; debris?: number; boulders?: number };
const FZ0 = KV.floodZ0, FZ1 = KV.floodZ1;
/** how far down the valley the flood's front has come at `front` 0..1 (the centre runs ahead of the edges) */
export const floodFrontZ = (front: number, x = 0) => lerp(FZ0, FZ1, clamp01(front)) + 6 * Math.sin(0.045 * x + 1) - 0.0011 * x * x;
/** the half-width of the dry pocket behind an obstacle at distance v downstream of it (round in front, closing behind) */
export function pocketHalf(v: number, w: number): number {
  const r = w / 2, L = 3 * w;
  if (v < -r || v > L) return 0;
  if (v < 0) return Math.sqrt(r * r - v * v);
  const k = v / L;
  return r * (1 - k * k);
}
/** the flood's surface at (x, z): its height, how foamy, whether there is water there; `g` the ground's height */
export function floodAt(x: number, z: number, p: FloodProps, g = kedarGround(x, z)): { y: number; foam: number; wet: boolean } {
  const { t, level = 6, front = 1, split } = p;
  const fb = floorBase(z);
  const amp = 0.7 + 0.14 * level;
  // turbulent, not regular: standing waves and boils from noise drifting down the valley
  const zt = z - t * 0.6;
  let y = fb + level + amp * (0.5 * n2(x * 3.1, zt * 2.3) * 0.5 + 0.35 * ridged(x * 7, zt * 5.5) + 0.2 * Math.sin(n2(x * 9, zt * 9) * 3 + t * 0.4));
  // foam streaks drawn out along the flow and carried down it
  // foam in clusters and broken streaks, carried down the flow
  let foam = clamp01((n2(x * 4.5 + 13 * Math.sin(z * 0.011), zt * 0.8) - 1.0) * 1.4) * clamp01(n2(x * 1.3, zt * 1.1) * 0.9 + 0.3) * 0.85
    + clamp01((ridged(x * 6, zt * 4) - 0.72) * 3) * 0.45;
  const dz = floodFrontZ(front, x) - z;
  if (dz < 0) return { y: g - 2, foam: 1, wet: false };
  // foam rafts: big floating mats of froth and trash
  foam = Math.max(foam, clamp01((n2(x * 1.8 + 3, zt * 1.4) - 1.1) * 2.2) * 0.9);
  if (dz < 70) { const k = 1 - dz / 70; y += level * 0.7 * k * k + 1.6 * Math.sin(x * 0.2 + t * 0.6) * k; foam = Math.max(foam, k ** 0.45); }
  if (split) {
    const u = x - split.at[0], v = z - split.at[1], w = split.width;
    const hw = pocketHalf(v, w), e = Math.abs(u) - hw;
    if (hw > 0 && e < 0) return { y: g - 1.5, foam: 1, wet: false };
    const L = 3 * w;
    if (hw > 0) {
      // white water torn along both sides of the obstacle, the surface falling to the dry edge
      const k = Math.exp(-e / 3); foam = Math.max(foam, k); y = lerp(g + 0.3, y, smooth(0, 12, e)) + 0.6 * k * Math.sin(t * 0.6 + v * 0.25);
    }
    // the two streams' foam lines curving in behind the pocket until they meet
    if (v > 0 && v < L + 150) {
      const half = v < L ? pocketHalf(v, w) + 6 : Math.max(0, 6 * (1 - (v - L) / 40));
      const d = Math.abs(Math.abs(u) - half);
      foam = Math.max(foam, clamp01(1 - d / 8) * clamp01(1 - (v - L) / 150));
    }
    // the bow wave piling up against the obstacle
    if (v > -w * 1.1 && v < -w * 0.35 && Math.abs(u) < w * 0.8) { const k = (1 - Math.abs(u) / (w * 0.8)) * Math.sin(((v + w * 1.1) / (w * 0.75)) * Math.PI); y += 2.2 * k; foam = Math.max(foam, k); }
    // where the two streams meet again: a churning seam
    if (v > L - 10 && v < L + 90 && Math.abs(u) < 12) { const k = (1 - Math.abs(u) / 12) * (1 - (v - L + 10) / 100); y += 0.8 * k * Math.sin(t * 0.5 + v * 0.3); foam = Math.max(foam, k); }
  }
  const depth = y - g;
  if (depth < 0.05) return { y: g - 2, foam, wet: false };
  foam = Math.max(foam, Math.exp(-depth / 1.1) * 0.85);
  return { y, foam, wet: true };
}

const FX0 = -330, FX1 = 330, FSEG = 5;
const MUD = new THREE.Color("#5a3210"), MUD2 = new THREE.Color("#844e20"), FOAM = new THREE.Color("#efe8da");

/** the flood: `t` the frame, `level` its depth over the valley floor (metres, default 6), `front` 0..1 how far down the
 * valley its front has come, `split` where it parts around an obstacle and rejoins below, `debris` 0..1 floating planks,
 * roof sheets, logs and gas cylinders, `boulders` 0..1 rocks tumbling in it */
export const Flood: React.FC<FloodProps> = (p) => {
  const { t, front = 1, debris = 0, boulders = 0, split } = p;
  const M = useMats();
  const surf = useMemo(() => {
    const W = FX1 - FX0, D = FZ1 - FZ0;
    const g = new THREE.PlaneGeometry(W, D, Math.round(W / FSEG), Math.round(D / FSEG));
    g.rotateX(-Math.PI / 2);
    g.translate((FX0 + FX1) / 2, 0, (FZ0 + FZ1) / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const ground = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) ground[i] = kedarGround(pos.getX(i), pos.getZ(i));
    g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(pos.count * 4), 4));
    return { g, ground };
  }, []);
  useLayoutEffect(() => {
    const pos = surf.g.attributes.position as THREE.BufferAttribute, col = surf.g.attributes.color as THREE.BufferAttribute;
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), r = floodAt(x, z, p, surf.ground[i]!);
      pos.setY(i, r.y);
      // darker turbulent patches and lighter silt plumes
      c.copy(MUD).lerp(MUD2, clamp01(0.5 + 0.35 * n2(x * 1.7, (z - t * 0.6) * 1.2))).multiplyScalar(0.8 + 0.25 * clamp01(ridged(x * 2.5, z * 2) )).lerp(FOAM, clamp01(r.foam));
      col.setXYZW(i, c.r, c.g, c.b, r.wet ? 0.9 + 0.08 * clamp01(r.foam) : 0);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
    surf.g.computeVertexNormals();
    surf.g.computeBoundingSphere();
  });
  const map = M.flood.map!, bump = M.flood.bumpMap!;
  map.repeat.set((FX1 - FX0) / 70, (FZ1 - FZ0) / 95); bump.repeat.set((FX1 - FX0) / 23, (FZ1 - FZ0) / 31);
  map.offset.set(Math.sin(t * 0.01) * 0.02, t * 0.0075); bump.offset.set(0.3, t * 0.02);
  // what the water carries: planks, roof sheets, logs, gas cylinders; and boulders rolling along the bed
  const items = useMemo(() => Array.from({ length: 280 }, (_, i) => ({ i, kind: i % 5, x0: lerp(-160, 160, R(`dx${i}`)), ph: R(`dp${i}`), v: 0.22 + R(`dv${i}`) * 0.14, spin: (R(`ds${i}`) - 0.5) * 0.03, s: 0.7 + R(`dz${i}`) * 0.6 })), []);
  const rocks = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ i, x0: lerp(-140, 140, R(`kx${i}`)), ph: R(`kp${i}`), v: 0.1 + R(`kv${i}`) * 0.1, s: 1.5 + R(`ks${i}`) ** 2 * 4 })), []);
  // carried through the town's stretch, where the camera is
  const DZ0 = -480, span = 760;
  const place = (x0: number, ph: number, v: number, i: number) => {
    const z = DZ0 + ((ph * span + t * v) % span);
    let x = x0 + 8 * Math.sin(t * 0.01 + i);
    if (split) { const u = x - split.at[0], hw = pocketHalf(z - split.at[1], split.width); if (hw > 0 && Math.abs(u) < hw + 3) x = split.at[0] + Math.sign(u || 1) * (hw + 3); }
    return { x, z, w: floodAt(x, z, p) };
  };
  const dm: Mat[][] = [[], [], [], [], []], dc: THREE.Color[][] = [[], [], [], [], []];
  items.slice(0, Math.round(items.length * clamp01(debris))).forEach((d) => {
    const { x, z, w } = place(d.x0, d.ph, d.v, d.i);
    if (!w.wet) return;
    const yaw = d.spin * t + d.i, roll = 0.2 * Math.sin(t * 0.1 + d.i);
    const S: V3[] = [[6 * d.s, 0.35, 0.6], [4.5 * d.s, 0.1, 2.8 * d.s], [0.5 * d.s, 9 * d.s, 0.5 * d.s], [0.36, 1.2, 0.36], [6 * d.s, 1.8 * d.s, 5 * d.s]];
    const rot: V3[] = [[roll, yaw, 0], [roll, yaw, roll * 0.5], [Math.PI / 2, yaw, roll], [Math.PI / 2 + roll, yaw, 0], [0.35 + roll, yaw, 0.25 * Math.sin(d.i)]];
    dm[d.kind]!.push(mk([x, w.y + (d.kind === 2 ? 0.15 : d.kind === 4 ? -0.4 : 0.2), z], S[d.kind]!, [rot[d.kind]![0] + (d.kind === 1 ? 0.25 * Math.sin(d.i) : 0), rot[d.kind]![1], rot[d.kind]![2]]));
    dc[d.kind]!.push(new THREE.Color(d.kind === 0 ? pick(["#8a6a48", "#6e5236", "#a07d58"], `dk${d.i}`) : d.kind === 1 ? pick(ROOFS, `dr${d.i}`) : d.kind === 3 ? pick(["#c8312a", "#c8312a", "#2f5fa8"], `dg${d.i}`) : d.kind === 4 ? pick(ROOFS, `dq${d.i}`) : "#ffffff"));
  });
  const spray: { x: number; y: number; z: number; s: number; o: number; i: number }[] = [];
  const rm: Mat[][] = [[], [], []];
  rocks.slice(0, Math.round(rocks.length * clamp01(boulders))).forEach((b) => {
    const { x, z, w } = place(b.x0, b.ph, b.v, b.i + 500);
    if (!w.wet) return;
    const roll = (t * b.v) / b.s;
    const up = Math.abs(Math.sin(t * 0.09 + b.i));
    spray.push({ x, y: w.y + 1, z: z - b.s * 0.6, s: b.s * 2.4, o: 0.35 + 0.3 * up, i: 300 + b.i });
    rm[b.i % 3]!.push(mk([x, w.y - b.s * 0.2 + 0.45 * b.s * up, z], [b.s, b.s * 0.85, b.s], [roll + b.i, b.i * 1.7, 0.3 * Math.sin(b.i)]));
  });
  // spray thrown up along the front and at the bow of the split
  if (front > 0.01 && front < 0.999) {
    for (let i = 0; i < 34; i++) {
      const x = lerp(-230, 230, (i + 0.5) / 34) + 4 * Math.sin(t * 0.07 + i), z = floodFrontZ(front, x) - 4;
      const w = floodAt(x, z - 6, p);
      if (!w.wet) continue;
      spray.push({ x, y: w.y + 5, z, s: 28 + 8 * Math.sin(t * 0.13 + i * 1.7), o: 0.6 + 0.25 * Math.sin(t * 0.21 + i), i });
    }
  }
  if (split) for (let i = 0; i < 7; i++) {
    const x = split.at[0] + ((i - 3) / 3) * split.width * 0.55, z = split.at[1] - split.width * 0.62;
    const w = floodAt(x, z, p);
    if (w.wet) spray.push({ x, y: w.y + 2.5, z, s: 10 + 4 * Math.sin(t * 0.17 + i), o: 0.5 + 0.2 * Math.sin(t * 0.23 + i * 2), i: 100 + i });
  }
  if (front <= 0.001) return null;
  return (
    <group>
      <mesh geometry={surf.g} material={M.flood} receiveShadow />
      <Inst geometry={G.box()} material={M.wood} mats={dm[0]!} colors={dc[0]} />
      <Inst geometry={G.box()} material={M.debrisTin} mats={dm[1]!} colors={dc[1]} />
      <Inst geometry={G.cyl()} material={M.bark} mats={dm[2]!} />
      <Inst geometry={G.gasCyl()} material={M.cylinder} mats={dm[3]!} colors={dc[3]} />
      <Inst geometry={G.roof()} material={M.debrisTin} mats={dm[4]!} colors={dc[4]} />
      {rm.map((m, i) => <Inst key={i} geometry={G.rock(20 + i)} material={M.granite} mats={m} />)}
      {spray.map((s) => <sprite key={s.i} position={[s.x, s.y, s.z]} scale={[s.s * 1.6, s.s, 1]} material={spriteMat("#e2d8c4", s.o)} />)}
    </group>
  );
};

export default {};
