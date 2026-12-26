// The Alang ship-breaking beach (Gulf of Khambhat shore, Gujarat), in metres, drawn at AB.S (1 unit = 10 m; wrap the
// set in `<BeachScale>`, convert points with `ab`). x runs along the shore, the land is toward -z, the sea toward +z,
// y is height above chart datum.
//
// - A wide brown mud flat sloping 1 in 50 from the yard wall (z = AB.zWall) out under the sea, with a wet sheen that
//   grows toward the water, ripple marks, meandering tidal channels and puddles, drag marks and rust and oil stains.
// - The sea (`BeachSea`): turbid brown-grey water whose edge moves with `tide` (0 = the lowest tide, the edge far out at
//   AB.lowZ; 1 = the month's highest tide, the edge up at AB.highZ), small waves and ripples moving with `t`, foam
//   along the edge and wavelets running in. `tideLevel(tide)` and `edgeZ(x, level)` give where the water stands.
// - Along the top: the yard wall with a gate, pillars and a blank plot board per plot (no figures), dividing walls,
//   tin sheds, a mobile crane lifting a plate, stacks of plates and scrap heaps; a road and the scrubland behind.
// - A row of beached, half-cut ships (`BeachedShip`), each at its own stage: plated hulls with weld seams, rust streaks
//   and faded red antifouling, decks with hatch covers, handrails, cranes, the accommodation block, funnel, mast and
//   free-fall lifeboat; where the bow is cut away the cut face shows the web frames, the hold, longitudinals and the
//   double bottom running further, with a burnt edge.
// - Shore winches on concrete blocks with steel wire ropes; `pull` (0..1) drags a cut piece up the hero plot to its
//   winch. Cut hull pieces lying on the flat. Workers in helmets with gas torches, hoses and cylinders; `cutting`
//   (0..1) lights the torches: sparks, glow and smoke.
// - The coast running on into the haze both ways with more ships, low hills inland, a faint far shore across the gulf.
//
// The hero ship (alangship.tsx) is not drawn here: its plot is kept clear at `HERO` (bow on the beach toward -z, the
// keel following the slope). `heroShip` draws a stand-in. Pure function of the props: seeded randoms only.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { bevelBoxGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (e0: number, e1: number, x: number) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const R = (k: string) => random(`ab-${k}`);

// ---- size constants (metres) ---------------------------------------------------------------------------------------

export const AB = {
  /** stage units per metre */
  S: 0.1,
  /** the detailed stretch of shore */
  x0: -400, x1: 400,
  /** the yard wall at the top of the beach, the back of the plots, the road behind */
  zWall: -200, zBack: -335, zRoad: -350,
  /** ground at the foot of the wall, the yard level, the beach slope (rise per metre toward the land) */
  yTop: 5.4, yYard: 6.6, slope: 0.02,
  /** where the sea's edge stands at the lowest tide (tide 0) and the month's highest tide (tide 1) */
  lowZ: 300, highZ: -150,
  /** plot width and the plot centres (the hero's plot is x = 0) */
  plotW: 90,
  plots: [-270, -180, -90, 0, 90, 180, 270],
  /** a person's height, for scale */
  person: 1.7,
};
export const ab = (p: V3): V3 => [p[0] * AB.S, p[1] * AB.S, p[2] * AB.S];
export const BeachScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={AB.S}>{children}</group>;

/** the beach profile without channels and puddles */
export const beachBase = (z: number) => AB.yTop - AB.slope * (z - AB.zWall);
/** the sea level for a tide 0..1 */
export const tideLevel = (tide: number) => lerp(beachBase(AB.lowZ), beachBase(AB.highZ), clamp01(tide));

/** the hero ship's spot: its stem stands on the beach at `bow`, its axis runs from the bow toward +z (stern seaward),
 * the keel rises toward the bow by `pitch` (radians) with the beach; `sink` is how deep the keel sits in the mud.
 * Build the ship bow toward -z, or turn it by `yaw` about y; `keelY(u)` is the keel height u metres aft of the stem. */
export const HERO = {
  x: 0, bowZ: -118, yaw: 0, pitch: Math.atan(AB.slope), sink: 1.0,
  bow: [0, beachBase(-118) - 1.0, -118] as V3,
  /** half the plot clear on each side of the axis */
  clear: 30,
  keelY: (u: number) => beachBase(-118 + u) - 1.0,
};

// ---- the ground ------------------------------------------------------------------------------------------------------

type Channel = { x: number; amp: number; k: number; ph: number; w: number; d: number; z0: number };
const CHANNELS: Channel[] = [
  { x: -345, amp: 11, k: 0.012, ph: 1.2, w: 8, d: 1.0, z0: -150 },
  { x: -225, amp: 10, k: 0.011, ph: 0.4, w: 9, d: 1.1, z0: -155 },
  { x: -134, amp: 8, k: 0.014, ph: 2.1, w: 7, d: 0.9, z0: -120 },
  { x: -44, amp: 6, k: 0.017, ph: 1.0, w: 6, d: 0.8, z0: -95 },
  { x: 46, amp: 8, k: 0.012, ph: 3.0, w: 8, d: 1.0, z0: -150 },
  { x: 136, amp: 7, k: 0.015, ph: 0.2, w: 6, d: 0.8, z0: -110 },
  { x: 228, amp: 11, k: 0.010, ph: 1.7, w: 10, d: 1.2, z0: -160 },
  { x: 335, amp: 9, k: 0.013, ph: 2.6, w: 8, d: 1.0, z0: -140 },
];
const chX = (c: Channel, z: number) => c.x + c.amp * Math.sin(z * c.k + c.ph) + 4 * Math.sin(z * c.k * 3.1 + c.ph * 2);

type Puddle = { x: number; z: number; rx: number; rz: number; d: number; a: number };
const PUDDLES: Puddle[] = Array.from({ length: 46 }, (_, i) => ({
  x: -390 + R(`px${i}`) * 780, z: -175 + R(`pz${i}`) * 400,
  rx: 4 + R(`pr${i}`) * 13, rz: 2.5 + R(`pq${i}`) * 6, d: 0.3 + R(`pd${i}`) * 0.25, a: (R(`pa${i}`) - 0.5) * 0.8,
}));

const undul = (x: number, z: number) => 0.22 * Math.sin(x * 0.013 + z * 0.009) + 0.14 * Math.sin(x * 0.037 - z * 0.021 + 1) + 0.06 * Math.sin(x * 0.09 + z * 0.07 + 2.2);

/** ground height at (x, z), metres: the yard terrace, the beach, the channels and puddles */
export function beachY(x: number, z: number): number {
  const yard = AB.yYard + 0.05 * Math.sin(x * 0.05) * Math.sin(z * 0.07);
  if (z < AB.zWall - 1) return yard;
  let y = beachBase(z) + undul(x, z) * smooth(AB.zWall, AB.zWall + 40, z);
  // the gate ramps run down from the yard through each gate
  for (const p of AB.plots) {
    const gx = p + 18, dx = Math.abs(x - gx);
    if (dx < 16) y = lerp(y, lerp(AB.yYard, beachBase(AB.zWall + 26), smooth(AB.zWall, AB.zWall + 26, z)), (1 - smooth(9, 16, dx)) * (1 - smooth(AB.zWall + 20, AB.zWall + 30, z)));
  }
  if (Math.abs(x) < 480) {
    for (const c of CHANNELS) {
      if (z < c.z0) continue;
      const w = c.w * (0.55 + 0.9 * smooth(c.z0, 420, z));
      const dx = Math.abs(x - chX(c, z));
      if (dx > w) continue;
      const depth = c.d * smooth(c.z0, c.z0 + 50, z) * (1 + 0.6 * smooth(0, 400, z));
      y -= depth * smooth(0, 0.55, 1 - dx / w);
    }
    for (const p of PUDDLES) {
      const cx = x - p.x, cz = z - p.z;
      const u = (cx * Math.cos(p.a) + cz * Math.sin(p.a)) / p.rx, v = (-cx * Math.sin(p.a) + cz * Math.cos(p.a)) / p.rz;
      const e = u * u + v * v;
      if (e < 1) y -= p.d * (1 - e) * (1 - e);
    }
  }
  return Math.max(-9, y);
}

/** the first point, coming down the beach at x, where the ground is under `level` */
export function edgeZ(x: number, level: number): number {
  let prev = beachY(x, AB.zWall);
  for (let z = AB.zWall + 1; z < 700; z += 1.5) {
    const y = beachY(x, z);
    if (y < level) return z - 1.5 * clamp01((level - y) / Math.max(1e-3, prev - y));
    prev = y;
  }
  return 700;
}

// ---- textures ---------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], srgb = true, wrap: THREE.Wrapping = THREE.RepeatWrapping): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = wrap; t.repeat.set(...repeat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
function blot(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a: number) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col.replace("A", String(a)));
  gr.addColorStop(1, col.replace("A", "0"));
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// the area map covers x -420..420, z -420..900
const AREA = { x0: -420, x1: 420, z0: -420, z1: 900 };
const AW = 2048, AH = 2048;
const ap = (x: number, z: number): [number, number] => [((x - AREA.x0) / (AREA.x1 - AREA.x0)) * AW, AH - ((z - AREA.z0) / (AREA.z1 - AREA.z0)) * AH];
const apr = (m: number) => (m / (AREA.x1 - AREA.x0)) * AW;

/** the mud's colour over the whole flat: drier and scrap-strewn up top, darker and greyer toward the sea, channels,
 * drag marks from the ships to the winches, rust and oil round the ships */
const mudArea = () => canvasTex("ab-mud", AW, AH, (g) => {
  const grd = g.createLinearGradient(0, ap(0, -420)[1], 0, ap(0, 900)[1]);
  const stop = (z: number, c: string) => grd.addColorStop((z - AREA.z0) / (AREA.z1 - AREA.z0), c);
  stop(-420, "#8f8270"); stop(-205, "#857565"); stop(-198, "#5f4f3f"); stop(-150, "#5d4b3a"); stop(-60, "#5a4838");
  stop(80, "#5a4a3a"); stop(250, "#52463a"); stop(500, "#4c4238"); stop(900, "#4a4036");
  g.fillStyle = grd; g.fillRect(0, 0, AW, AH);
  // mottling
  for (let i = 0; i < 900; i++) {
    const [x, y] = [R(`mx${i}`) * AW, R(`my${i}`) * AH];
    const v = R(`mv${i}`);
    blot(g, x, y, 10 + R(`mr${i}`) * 60, v < 0.5 ? "rgba(40,30,22,A)" : "rgba(118,100,80,A)", 0.1 + R(`ma${i}`) * 0.08);
  }
  // the yards: rust and tyre tracks and plate shadows
  for (let i = 0; i < 1400; i++) {
    const [x, y] = ap(-420 + R(`yx${i}`) * 840, -420 + R(`yz${i}`) * 220);
    blot(g, x, y, 2 + R(`yr${i}`) * 9, R(`yv${i}`) < 0.6 ? "rgba(120,62,30,A)" : "rgba(50,44,40,A)", 0.4);
  }
  g.globalAlpha = 0.18; g.strokeStyle = "#3d342c"; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const x = -420 + R(`tt${i}`) * 840, z = -340 + R(`tz${i}`) * 120;
    const [a, b] = ap(x, z); const [c, d] = ap(x + (R(`tu${i}`) - 0.5) * 140, z + (R(`tw${i}`) - 0.5) * 60);
    g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 20, (b + d) / 2, c, d); g.stroke();
  }
  g.globalAlpha = 1;
  // the drag marks: grooves from each ship's working face up to its winch, fanning out
  for (const p of AB.plots) {
    for (let i = 0; i < 26; i++) {
      const xs = p - 14 + (R(`dg${p}${i}`) - 0.5) * 8, xe = p - 30 + R(`dh${p}${i}`) * 50;
      const [a, b] = ap(xs, -190); const [c, d] = ap(xe, -90 + R(`dz${p}${i}`) * 40);
      g.strokeStyle = R(`dc${p}${i}`) > 0.5 ? "rgba(30,24,18,0.35)" : "rgba(84,70,56,0.25)";
      g.lineWidth = apr(0.6 + R(`dw${p}${i}`) * 2.5);
      g.beginPath(); g.moveTo(a, b); g.bezierCurveTo(a, b + apr(30), c, d - apr(30), c, d); g.stroke();
    }
    // rust bloom and oil round the working face, scrap specks on the upper beach
    for (let i = 0; i < 70; i++) {
      const [x, y] = ap(p + (R(`rb${p}${i}`) - 0.5) * 80, -150 + R(`rz${p}${i}`) * 150);
      blot(g, x, y, apr(1 + R(`rs${p}${i}`) * 7), R(`rk${p}${i}`) < 0.65 ? "rgba(128,60,26,A)" : "rgba(18,16,14,A)", 0.45);
    }
    for (let i = 0; i < 500; i++) {
      const [x, y] = ap(p + (R(`sp${p}${i}`) - 0.5) * 88, -198 + R(`sq${p}${i}`) * 90);
      g.fillStyle = ["#2b2622", "#7b4a2a", "#9a9086", "#5a3020", "#b07040"][Math.floor(R(`sc${p}${i}`) * 5)]!;
      g.fillRect(x, y, 1 + R(`sw${p}${i}`) * 3, 1 + R(`sh${p}${i}`) * 2);
    }
  }
  // channels: darker wet beds with a pale silt rim
  for (const c of CHANNELS) {
    for (const [lw, col] of [[c.w * 2.0, "rgba(120,104,86,0.12)"], [c.w * 1.3, "rgba(38,32,26,0.4)"], [c.w * 0.5, "rgba(30,28,26,0.35)"]] as const) {
      g.strokeStyle = col; g.lineWidth = apr(lw); g.lineCap = "round";
      g.beginPath();
      for (let z = c.z0; z < 900; z += 6) { const [x, y] = ap(chX(c, z), z); if (z === c.z0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
    }
  }
  for (const p of PUDDLES) { const [x, y] = ap(p.x, p.z); blot(g, x, y, apr(p.rx * 1.3), "rgba(32,26,20,A)", 0.35); }
  // fine grit
  for (let i = 0; i < 26000; i++) { const v = R(`gr${i}`); g.fillStyle = v < 0.5 ? "rgba(35,28,22,0.35)" : "rgba(170,150,125,0.3)"; g.fillRect(R(`gx${i}`) * AW, R(`gy${i}`) * AH, 1.5, 1.5); }
}, [1, 1], true, THREE.MirroredRepeatWrapping);

/** roughness over the flat: dusty up top, glossy wet low down, wettest in the channels */
const mudRough = () => canvasTex("ab-mudr", 1024, 1024, (g) => {
  const H = 1024;
  const grd = g.createLinearGradient(0, H - ((-420 - AREA.z0) / (AREA.z1 - AREA.z0)) * H, 0, 0);
  const stop = (z: number, v: number) => grd.addColorStop((z - AREA.z0) / (AREA.z1 - AREA.z0), `rgb(${v},${v},${v})`);
  stop(-420, 255); stop(-200, 255); stop(-150, 252); stop(-100, 215); stop(0, 150); stop(150, 112); stop(400, 92); stop(900, 85);
  g.fillStyle = grd; g.fillRect(0, 0, 1024, H);
  for (let i = 0; i < 700; i++) {
    const x = R(`ux${i}`) * 1024, y = R(`uy${i}`) * 1024, v = "rgba(255,255,255,A)";
    blot(g, x, y, 6 + R(`ur${i}`) * 30, v, 0.18);
  }
  for (const c of CHANNELS) {
    g.strokeStyle = "rgba(10,10,10,0.6)"; g.lineWidth = (c.w * 1.2 / 840) * 1024; g.lineCap = "round"; g.beginPath();
    for (let z = c.z0; z < 900; z += 8) { const x = ((chX(c, z) - AREA.x0) / 840) * 1024, y = H - ((z - AREA.z0) / 1320) * H; if (z === c.z0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
  }
}, [1, 1], false, THREE.MirroredRepeatWrapping);

/** ripple marks: wavy crests roughly along the shore, one tile = 6 m */
const RIPPLE_TILE = 6;
const rippleBump = () => canvasTex("ab-ripple", 512, 512, (g) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
  const n = 10;
  for (let k = 0; k < n; k++) {
    for (let pass = 0; pass < 2; pass++) {
      g.strokeStyle = pass ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.5)";
      g.lineWidth = pass ? 9 : 14;
      g.beginPath();
      for (let x = -8; x <= 520; x += 8) {
        const y = ((k + 0.5) / n) * 512 + Math.sin(x * 0.024 + k * 1.7) * 7 + Math.sin(x * 0.061 + k) * 3 + (pass ? -5 : 4);
        if (x === -8) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  for (let i = 0; i < 4000; i++) { g.fillStyle = R(`rp${i}`) < 0.5 ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.25)"; g.fillRect(R(`rx${i}`) * 512, R(`ry${i}`) * 512, 2, 2); }
  // worm casts and footprints
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(R(`fx${i}`) * 512, R(`fy${i}`) * 512, 7, 16, R(`fa${i}`) * 3, 0, TAU); g.fill(); }
}, [(AREA.x1 - AREA.x0) / RIPPLE_TILE, (AREA.z1 - AREA.z0) / RIPPLE_TILE], false);

/** the sea's colour: turbid silt with swirls and fine wave streaks */
const seaTex = () => canvasTex("ab-sea", 1024, 1024, (g) => {
  g.fillStyle = "#86704f"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 120; i++) blot(g, R(`sx${i}`) * 1024, R(`sy${i}`) * 1024, 40 + R(`sr${i}`) * 140, R(`sv${i}`) < 0.5 ? "rgba(84,66,44,A)" : "rgba(168,142,104,A)", 0.3);
  for (let i = 0; i < 3000; i++) {
    const v = R(`st${i}`);
    g.strokeStyle = v < 0.5 ? "rgba(66,52,36,0.4)" : v < 0.9 ? "rgba(182,160,124,0.45)" : "rgba(238,228,206,0.6)";
    g.lineWidth = 1 + R(`sh${i}`) * 2;
    const x = R(`su${i}`) * 1024, y = R(`sw${i}`) * 1024, l = 10 + R(`sl${i}`) * 40;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke();
  }
}, [60, 60]);
const seaBump = () => canvasTex("ab-seab", 512, 512, (g) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    g.strokeStyle = R(`bw${i}`) > 0.5 ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)";
    g.lineWidth = 1 + R(`bl${i}`) * 3;
    const x = R(`bx${i}`) * 512, y = R(`by${i}`) * 512, l = 8 + R(`bk${i}`) * 30;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke();
  }
}, [300, 300], false);
/** foam: broken white lace on a transparent ground */
const foamTex = () => canvasTex("ab-foam", 512, 128, (g) => {
  g.clearRect(0, 0, 512, 128);
  for (let i = 0; i < 260; i++) {
    const x = R(`fo${i}`) * 512, y = 64 + (R(`fp${i}`) - 0.5) * 70 * R(`fq${i}`);
    g.fillStyle = `rgba(250,248,240,${0.25 + R(`fa${i}`) * 0.6})`;
    g.beginPath(); g.ellipse(x, y, 4 + R(`fr${i}`) * 18, 2 + R(`fs${i}`) * 5, 0, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(R(`fh${i}`) * 512, R(`fk${i}`) * 128, 2 + R(`fl${i}`) * 6, 0, TAU); g.fill(); }
  g.globalCompositeOperation = "source-over";
}, [1, 1], true, THREE.ClampToEdgeWrapping);

/** a ship's shell plating, 48 m along x and 24 m up: paint above the waterline, faded red antifouling below a black
 * boot-top, strakes and butts, the frames showing through, rust streaks from the scuppers and at the waterline */
const HT = { u: 48, v: 24 };
function hullTex(seed: string, paint: string, wl: number, D: number, big = false) {
  return canvasTex(`ab-hull-${seed}${big ? "-hd" : ""}`, big ? 2048 : 1024, big ? 1024 : 512, (g) => {
    if (big) g.scale(2, 2);
    hullPaint(g, seed, paint, wl, D);
  });
}
function hullPaint(g: CanvasRenderingContext2D, seed: string, paint: string, wl: number, D: number) {
  {
    const W = 1024, H = 512, py = (y: number) => H - (y / HT.v) * H, px = (u: number) => (u / HT.u) * W;
    g.fillStyle = paint; g.fillRect(0, 0, W, py(wl));
    g.fillStyle = "#7f3427"; g.fillRect(0, py(wl), W, H - py(wl));
    // faded and patched paint above, weathered antifouling below
    for (let i = 0; i < 90; i++) blot(g, R(`${seed}p${i}`) * W, R(`${seed}q${i}`) * py(wl), 20 + R(`${seed}r${i}`) * 80, R(`${seed}s${i}`) < 0.5 ? "rgba(255,255,255,A)" : "rgba(0,0,0,A)", 0.07);
    for (let i = 0; i < 60; i++) {
      const x = R(`${seed}a${i}`) * W, y = py(wl) + R(`${seed}b${i}`) * (H - py(wl));
      blot(g, x, y, 15 + R(`${seed}c${i}`) * 50, R(`${seed}d${i}`) < 0.6 ? "rgba(150,90,70,A)" : "rgba(80,70,60,A)", 0.3);
    }
    // the boot-top and a grime band just over it
    g.fillStyle = "#1d1c1b"; g.fillRect(0, py(wl + 0.5), W, py(wl) - py(wl + 0.5));
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,48,36,${0.15 + R(`${seed}g${i}`) * 0.2})`; g.fillRect(R(`${seed}h${i}`) * W, py(wl + 0.5 + R(`${seed}k${i}`) * 1.2), 3 + R(`${seed}m${i}`) * 10, 2 + R(`${seed}n${i}`) * 6); }
    // mud splashed up from the beach
    const mud = g.createLinearGradient(0, py(2.2), 0, H);
    mud.addColorStop(0, "rgba(110,90,66,0)"); mud.addColorStop(1, "rgba(110,90,66,0.75)");
    g.fillStyle = mud; g.fillRect(0, py(2.2), W, H - py(2.2));
    // frames showing through the plating (every 0.8 m), then seams: strakes every 2.4 m, butts staggered every 12 m
    g.fillStyle = "rgba(0,0,0,0.05)";
    for (let u = 0; u < HT.u; u += 0.8) g.fillRect(px(u), 0, px(0.18), H);
    g.strokeStyle = "rgba(0,0,0,0.38)"; g.lineWidth = 1.5;
    for (let y = 1.2; y < HT.v; y += 2.4) { g.beginPath(); g.moveTo(0, py(y)); g.lineTo(W, py(y)); g.stroke(); }
    for (let k = 0; k < 10; k++) {
      for (let u = (k % 2) * 6; u < HT.u; u += 12) { g.beginPath(); g.moveTo(px(u), py(1.2 + k * 2.4)); g.lineTo(px(u), py(1.2 + (k + 1) * 2.4)); g.stroke(); }
    }
    g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 1;
    for (let y = 1.25; y < HT.v; y += 2.4) { g.beginPath(); g.moveTo(0, py(y) + 2); g.lineTo(W, py(y) + 2); g.stroke(); }
    // rust: streaks from the deck edge and from seams, runs at the waterline, blooms
    for (let i = 0; i < 70; i++) {
      const x = R(`${seed}x${i}`) * W, y0 = py(D - R(`${seed}y${i}`) * 3), l = 30 + R(`${seed}l${i}`) * 220;
      const gr = g.createLinearGradient(0, y0, 0, y0 + l);
      gr.addColorStop(0, "rgba(140,64,24,0.75)"); gr.addColorStop(1, "rgba(140,64,24,0)");
      g.fillStyle = gr; g.fillRect(x, y0, 2 + R(`${seed}w${i}`) * 7, l);
    }
    for (let i = 0; i < 140; i++) blot(g, R(`${seed}e${i}`) * W, R(`${seed}f${i}`) * H, 3 + R(`${seed}o${i}`) * 14, "rgba(125,58,24,A)", 0.55);
    // below the waterline: paint peeled back to grey primer and bare rust in ragged flakes, runs of rust from the seams
    for (let i = 0; i < 260; i++) {
      const cx = R(`${seed}bx${i}`) * W, cy = py(wl) + 4 + R(`${seed}by${i}`) * (H - py(wl) - 4), rr = 1.5 + R(`${seed}bw${i}`) ** 2 * 9;
      g.fillStyle = R(`${seed}bk${i}`) < 0.35 ? "rgba(104,92,82,0.45)" : "rgba(86,40,22,0.55)";
      g.beginPath();
      for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU, q = rr * (0.55 + R(`${seed}bq${i}:${k}`) * 0.6); const x = cx + Math.cos(a) * q * 1.3, y = cy + Math.sin(a) * q * 0.8; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
      g.closePath(); g.fill();
      g.strokeStyle = "rgba(60,30,18,0.3)"; g.lineWidth = 0.6; g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      const x = R(`${seed}rx${i}`) * W, y0 = py(wl) + R(`${seed}ry${i}`) * (H - py(wl)) * 0.7, l = 20 + R(`${seed}rl${i}`) * 90;
      const gr = g.createLinearGradient(0, y0, 0, y0 + l); gr.addColorStop(0, "rgba(95,40,18,0.6)"); gr.addColorStop(1, "rgba(95,40,18,0)");
      g.fillStyle = gr; g.fillRect(x, y0, 1.5 + R(`${seed}rw${i}`) * 4, l);
    }
  }
}
/** weld beads and plate pitting at close range: one tile = 12 m along, two strakes (4.8 m) up, matching hullTex's seams */
const weldBump = () => canvasTex("ab-weld", 1024, 512, (g) => {
  const W = 1024, H = 512, py = (y: number) => H - (y / 4.8) * H, px = (u: number) => (u / 12) * W;
  g.fillStyle = "#808080"; g.fillRect(0, 0, W, H);
  // hungry-horse dents between the frames (every 0.8 m)
  for (let u = 0; u < 12; u += 0.8) { const gr = g.createLinearGradient(px(u), 0, px(u + 0.8), 0); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(0.5, "rgba(0,0,0,0.10)"); gr.addColorStop(1, "rgba(255,255,255,0.10)"); g.fillStyle = gr; g.fillRect(px(u), 0, px(0.8), H); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = R(`wp${i}`) < 0.6 ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.25)"; g.fillRect(R(`wq${i}`) * W, R(`wr${i}`) * H, 1 + R(`ws${i}`) * 2.5, 1 + R(`wt${i}`) * 2.5); }
  const bead = (x0: number, y0: number, x1: number, y1: number) => {
    g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    // the ripples of the bead
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 1;
    const l = Math.hypot(x1 - x0, y1 - y0), nx = (x1 - x0) / l, ny = (y1 - y0) / l;
    for (let k = 0; k < l; k += 4) { const cx = x0 + nx * k, cy = y0 + ny * k; g.beginPath(); g.moveTo(cx - ny * 3, cy + nx * 3); g.lineTo(cx + ny * 3 + nx * 2, cy - nx * 3 + ny * 2); g.stroke(); }
  };
  for (const y of [1.2, 3.6]) bead(0, py(y), W, py(y));
  bead(px(6), py(0), px(6), py(1.2)); bead(px(0.02), py(1.2), px(0.02), py(3.6)); bead(px(6), py(3.6), px(6), py(4.8));
  // doubler patches welded on over the years
  for (let i = 0; i < 4; i++) {
    const x = px(1 + R(`wd${i}`) * 9), y = py(0.3 + R(`we${i}`) * 4), w = px(0.6 + R(`wf${i}`) * 1.2), h = (0.4 + R(`wg${i}`) * 0.6) / 4.8 * H;
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 4; g.strokeRect(x, y, w, h);
  }
}, [4, 5], false);
const interiorTex = () => canvasTex("ab-inner", 512, 512, (g) => {
  g.fillStyle = "#6a4634"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) blot(g, R(`ix${i}`) * 512, R(`iy${i}`) * 512, 6 + R(`ir${i}`) * 40, ["rgba(140,70,30,A)", "rgba(40,30,25,A)", "rgba(150,120,95,A)"][Math.floor(R(`ik${i}`) * 3)]!, 0.4);
  for (let i = 0; i < 5000; i++) { g.fillStyle = R(`iz${i}`) < 0.5 ? "rgba(30,20,15,0.4)" : "rgba(170,100,50,0.35)"; g.fillRect(R(`iu${i}`) * 512, R(`iv${i}`) * 512, 2, 2); }
}, [1, 1]);
const deckTex = () => canvasTex("ab-deck", 512, 512, (g) => {
  g.fillStyle = "#b0b0b0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) blot(g, R(`dx${i}`) * 512, R(`dy${i}`) * 512, 8 + R(`dr${i}`) * 50, R(`dk${i}`) < 0.6 ? "rgba(150,70,25,A)" : "rgba(40,36,32,A)", 0.45);
  g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 2;
  for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = "rgba(120,60,25,0.35)"; g.fillRect(R(`du${i}`) * 512, R(`dv${i}`) * 512, 2, 2); }
}, [1, 1]);
/** accommodation front: five decks of windows, doors, rust runs under them (one tile = 20 m by 14 m) */
const windowsTex = () => canvasTex("ab-win", 512, 512, (g) => {
  g.fillStyle = "#e9e4d6"; g.fillRect(0, 0, 512, 512);
  const fh = 512 / 5;
  for (let f = 0; f < 5; f++) {
    const y = f * fh;
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y + fh - 4, 512, 3);
    for (let i = 0; i < 9; i++) {
      const x = 18 + i * 55;
      if (R(`wd${f}${i}`) < 0.08) { g.fillStyle = "#6f6a60"; g.fillRect(x + 8, y + 22, 22, fh - 26); continue; }
      g.fillStyle = "#c9c3b4"; g.fillRect(x - 3, y + 26, 38, 30);
      g.fillStyle = R(`wb${f}${i}`) < 0.3 ? "#2a2f33" : "#3e4a52"; g.fillRect(x, y + 29, 32, 24);
      g.fillStyle = "rgba(200,220,235,0.35)"; g.fillRect(x + 2, y + 31, 12, 8);
      const gr = g.createLinearGradient(0, y + 56, 0, y + 56 + 30 + R(`wr${f}${i}`) * 30);
      gr.addColorStop(0, "rgba(150,75,30,0.55)"); gr.addColorStop(1, "rgba(150,75,30,0)");
      g.fillStyle = gr; g.fillRect(x + 4 + R(`wq${f}${i}`) * 20, y + 56, 3, 60);
    }
  }
  for (let i = 0; i < 40; i++) blot(g, R(`wx${i}`) * 512, R(`wy${i}`) * 512, 10 + R(`wz${i}`) * 40, "rgba(90,80,60,A)", 0.12);
});
const corrTex = () => canvasTex("ab-corr", 256, 256, (g) => {
  for (let x = 0; x < 256; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, "#777"); gr.addColorStop(0.5, "#ddd"); gr.addColorStop(1, "#777"); g.fillStyle = gr; g.fillRect(x, 0, 8, 256); }
  for (let i = 0; i < 50; i++) blot(g, R(`cx${i}`) * 256, R(`cy${i}`) * 256, 6 + R(`cr${i}`) * 30, "rgba(120,60,25,A)", 0.5);
  const gr = g.createLinearGradient(0, 200, 0, 256); gr.addColorStop(0, "rgba(90,60,40,0)"); gr.addColorStop(1, "rgba(90,60,40,0.6)"); g.fillStyle = gr; g.fillRect(0, 200, 256, 56);
}, [3, 1]);
const plasterTex = () => canvasTex("ab-plaster", 512, 128, (g) => {
  g.fillStyle = "#d9d2c2"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 120; i++) blot(g, R(`lx${i}`) * 512, R(`ly${i}`) * 128, 6 + R(`lr${i}`) * 26, R(`lk${i}`) < 0.5 ? "rgba(120,100,80,A)" : "rgba(255,255,255,A)", 0.25);
  const gr = g.createLinearGradient(0, 70, 0, 128); gr.addColorStop(0, "rgba(110,80,55,0)"); gr.addColorStop(1, "rgba(110,80,55,0.75)"); g.fillStyle = gr; g.fillRect(0, 70, 512, 58);
  for (let i = 0; i < 30; i++) { const gr2 = g.createLinearGradient(0, 0, 0, 60); gr2.addColorStop(0, "rgba(70,60,50,0.4)"); gr2.addColorStop(1, "rgba(70,60,50,0)"); g.fillStyle = gr2; g.fillRect(R(`lv${i}`) * 512, 0, 3, 40 + R(`lw${i}`) * 30); }
}, [12, 1]);
const concreteTex = () => canvasTex("ab-conc", 256, 256, (g) => {
  g.fillStyle = "#a39d92"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) { const v = 120 + Math.floor(R(`kc${i}`) * 70); g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.6)`; g.fillRect(R(`kx${i}`) * 256, R(`ky${i}`) * 256, 2, 2); }
  for (let i = 0; i < 30; i++) blot(g, R(`ka${i}`) * 256, R(`kb${i}`) * 256, 8 + R(`kr${i}`) * 30, "rgba(110,60,30,A)", 0.4);
  const gr = g.createLinearGradient(0, 150, 0, 256); gr.addColorStop(0, "rgba(70,55,40,0)"); gr.addColorStop(1, "rgba(70,55,40,0.6)"); g.fillStyle = gr; g.fillRect(0, 150, 256, 106);
});
const fieldTex = () => canvasTex("ab-field", 1024, 1024, (g) => {
  g.fillStyle = "#9a8c6c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { g.fillStyle = ["#8f875f", "#a39673", "#857b58", "#a8916a", "#7d7a55"][Math.floor(R(`fd${i}`) * 5)]!; g.save(); g.translate(R(`fx${i}`) * 1024, R(`fy${i}`) * 1024); g.rotate(R(`fr${i}`) * 0.4); g.fillRect(-120, -80, 140 + R(`fw${i}`) * 200, 90 + R(`fh${i}`) * 140); g.restore(); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = R(`fs${i}`) < 0.6 ? "rgba(70,78,48,0.55)" : "rgba(170,150,115,0.4)"; g.beginPath(); g.arc(R(`fu${i}`) * 1024, R(`fv${i}`) * 1024, 1 + R(`fz${i}`) * 4, 0, TAU); g.fill(); }
}, [6, 6]);
const boardTex = (seed: string) => canvasTex(`ab-board-${seed}`, 128, 64, (g) => {
  // a plot board: painted panel, a border and blocks of paint where its lettering would be (no figures)
  const cols = [["#1f4f9a", "#f2efe4"], ["#f2efe4", "#b3261e"], ["#e8c22a", "#1d1d1d"], ["#2c7a3f", "#f2efe4"]][Math.floor(R(`bc${seed}`) * 4)]!;
  g.fillStyle = cols[0]!; g.fillRect(0, 0, 128, 64);
  g.strokeStyle = cols[1]!; g.lineWidth = 4; g.strokeRect(5, 5, 118, 54);
  g.fillStyle = cols[1]!; g.fillRect(16, 16, 96, 12); g.fillRect(30, 36, 68, 8);
  for (let i = 0; i < 20; i++) blot(g, R(`bx${seed}${i}`) * 128, R(`by${seed}${i}`) * 64, 4 + R(`br${seed}${i}`) * 10, "rgba(120,60,30,A)", 0.35);
});

// ---- materials ----------------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat<M extends THREE.Material>(key: string, make: () => M): M { let m = matCache.get(key) as M | undefined; if (!m) { m = make(); matCache.set(key, m); } return m; }
const std = (key: string, p: THREE.MeshStandardMaterialParameters) => mat(`std-${key}`, () => new THREE.MeshStandardMaterial(p));
const M = {
  rust: () => std("rust", { map: interiorTex(), roughness: 0.9, metalness: 0.15, color: "#c9a28a" }),
  rustBack: () => mat("rustBack", () => new THREE.MeshStandardMaterial({ map: interiorTex(), roughness: 0.92, metalness: 0.1, color: "#9c7a66", side: THREE.BackSide })),
  rustDouble: () => mat("rustDouble", () => new THREE.MeshStandardMaterial({ map: interiorTex(), roughness: 0.9, metalness: 0.12, color: "#b08a74", side: THREE.DoubleSide })),
  burnt: () => std("burnt", { color: "#1e1712", roughness: 0.7, metalness: 0.4 }),
  steel: () => std("steel", { color: "#6b6e70", roughness: 0.45, metalness: 0.75 }),
  wire: () => std("wire", { color: "#3a3936", roughness: 0.35, metalness: 0.85 }),
  concrete: () => std("concrete", { map: concreteTex(), roughness: 0.92, color: "#d0cabf" }),
  plaster: () => std("plaster", { map: plasterTex(), roughness: 0.95, color: "#ffffff" }),
  brickCap: () => std("cap", { color: "#9c968a", roughness: 0.9 }),
  white: () => std("white", { map: windowsTex(), roughness: 0.6, metalness: 0.1, color: "#f2eee6" }),
  whitePlain: () => std("whitePlain", { color: "#e6e1d6", roughness: 0.6, metalness: 0.1 }),
  glass: () => std("glass", { color: "#2a343a", roughness: 0.08, metalness: 0.6 }),
  black: () => std("black", { color: "#1d1c1b", roughness: 0.6, metalness: 0.3 }),
  orange: () => std("orange", { color: "#e8691f", roughness: 0.5, metalness: 0.05 }),
  yellow: () => std("yellow", { color: "#e2b324", roughness: 0.55, metalness: 0.2 }),
  rubber: () => std("rubber", { color: "#1a1a1a", roughness: 0.85 }),
  hoseRed: () => std("hoseRed", { color: "#a8261d", roughness: 0.7 }),
  hoseGreen: () => std("hoseGreen", { color: "#2f6b34", roughness: 0.7 }),
  brass: () => std("brass", { color: "#b08a3a", roughness: 0.35, metalness: 0.9 }),
  skin: () => std("skin", { color: "#7a4e34", roughness: 0.65 }),
  boot: () => std("boot", { color: "#2b241e", roughness: 0.8 }),
  field: () => std("field", { map: fieldTex(), roughness: 1, color: "#ffffff" }),
  asphalt: () => std("asphalt", { color: "#5d5a55", roughness: 0.95 }),
  scrub: () => std("scrub", { color: "#5e6b3e", roughness: 1, flatShading: true }),
  hill: () => std("hill", { color: "#8f8a76", roughness: 1 }),
  corr: (color: string) => std(`corr-${color}`, { map: corrTex(), bumpMap: corrTex(), bumpScale: 1.2, roughness: 0.5, metalness: 0.25, color }),
  paint: (color: string, rough = 0.6) => std(`paint-${color}-${rough}`, { color, roughness: rough, metalness: 0.25 }),
  deck: (color: string) => std(`deck-${color}`, { map: deckTex(), color, roughness: 0.8, metalness: 0.2 }),
  deckBack: () => mat("deckBack", () => new THREE.MeshStandardMaterial({ map: interiorTex(), color: "#8a6a58", roughness: 0.9, side: THREE.BackSide })),
  cloth: (color: string) => std(`cloth-${color}`, { color, roughness: 0.9 }),
  helmet: (color: string) => std(`helmet-${color}`, { color, roughness: 0.35, metalness: 0.05 }),
  glow: (color: string) => mat(`glow-${color}`, () => new THREE.SpriteMaterial({ map: glowTexture(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })),
  smoke: () => mat("smoke", () => new THREE.SpriteMaterial({ map: glowTexture(), color: "#9a958c", transparent: true, opacity: 0.22, depthWrite: false })),
  spark: () => mat("spark", () => new THREE.MeshBasicMaterial({ color: "#ffffff", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })),
  kerf: () => mat("kerf", () => new THREE.MeshBasicMaterial({ color: "#ffb347", toneMapped: false })),
};

// ---- geometry helpers ---------------------------------------------------------------------------------------------------

type Mat4 = THREE.Matrix4;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function mk(p: V3, s: V3 = [1, 1, 1], r: V3 = [0, 0, 0]): Mat4 {
  _e.set(r[0], r[1], r[2], "YXZ"); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_v.set(...p), _q, _s.set(...s));
}
/** a unit cylinder (along y) stretched from a to b with radius r */
function between(a: V3, b: V3, r: number): Mat4 {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = Math.max(1e-4, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(r, len, r));
}
const geoCache = new Map<string, THREE.BufferGeometry>();
const geo = (key: string, make: () => THREE.BufferGeometry) => { let g = geoCache.get(key); if (!g) { g = make(); geoCache.set(key, g); } return g; };
const G = {
  bevel: () => geo("bevel", () => bevelBoxGeometry([1, 1, 1], 0.06, 2)),
  /** for big parts: a thin bevel once scaled up */
  bevelL: () => geo("bevelL", () => bevelBoxGeometry([1, 1, 1], 0.012, 2)),
  box: () => geo("box", () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: () => geo("cyl", () => new THREE.CylinderGeometry(1, 1, 1, 14)),
  cyl6: () => geo("cyl6", () => new THREE.CylinderGeometry(1, 1, 1, 6)),
  sphere: () => geo("sphere", () => new THREE.SphereGeometry(1, 16, 12)),
  bush: () => geo("bush", () => { const g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = 0.75 + 0.4 * random(`abb${Math.round(p.getX(i) * 40)},${Math.round(p.getY(i) * 40)},${Math.round(p.getZ(i) * 40)}`); p.setXYZ(i, p.getX(i) * k, Math.max(-0.25, p.getY(i) * k * 0.7), p.getZ(i) * k); } g.computeVertexNormals(); return g; }),
  gasCyl: () => geo("gascyl", () => new THREE.LatheGeometry(([[0, 0], [0.9, 0], [1, 0.06], [1, 0.8], [0.85, 0.9], [0.3, 0.95], [0.3, 1], [0, 1]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 16)),
};

/** an instanced mesh whose matrices (and colours) are set on every render */
const Inst: React.FC<{ geometry: THREE.BufferGeometry; material: THREE.Material; mats: Mat4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geometry, material, mats, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cap = Math.max(16, 2 ** Math.ceil(Math.log2(Math.max(1, mats.length))));
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.count = mats.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
  });
  if (!mats.length) return null;
  return <instancedMesh key={cap} ref={ref} args={[geometry, material, cap]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
/** a tube through points */
const Tube: React.FC<{ pts: V3[]; r: number; material: THREE.Material; seg?: number }> = ({ pts, r, material, seg }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg ?? Math.max(8, pts.length * 4), r, 6, false), [pts, r, seg]);
  useLayoutEffect(() => () => g.dispose(), [g]);
  return <mesh geometry={g} material={material} castShadow receiveShadow />;
};
/** a grid of x and z positions: fine in the middle, coarse outside */
function axis(ranges: [number, number, number][]): number[] {
  const out: number[] = [];
  for (const [a, b, step] of ranges) for (let v = a; v < b - 1e-6; v += step) out.push(v);
  out.push(ranges[ranges.length - 1]![1]);
  return out;
}
const XS = axis([[-3000, -1600, 100], [-1600, -420, 16], [-420, 420, 4], [420, 1600, 16], [1600, 3000, 100]]);

// ---- the flat ----------------------------------------------------------------------------------------------------------

const GZ = axis([[-420, -200, 4], [-200, 430, 3], [430, 900, 15]]);
const groundGeo = () => geo("ab-ground", () => {
  const nx = XS.length, nz = GZ.length;
  const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), col = new Float32Array(nx * nz * 3).fill(1);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = XS[i]!, z = GZ[j]!;
    pos[k * 3] = x; pos[k * 3 + 1] = beachY(x, z); pos[k * 3 + 2] = z;
    uv[k * 2] = (x - AREA.x0) / (AREA.x1 - AREA.x0); uv[k * 2 + 1] = (z - AREA.z0) / (AREA.z1 - AREA.z0);
  }
  const idx: number[] = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
});

/** the mud flat, the yard terrace and the land behind; mud the sea just left stays dark and wet */
export const MudFlat: React.FC<{ tide: number }> = ({ tide }) => {
  const g = groundGeo();
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: mudArea(), roughnessMap: mudRough(), bumpMap: rippleBump(), bumpScale: 0.9, vertexColors: true, roughness: 1, metalness: 0.0 }), []);
  const level = tideLevel(tide);
  useLayoutEffect(() => {
    const pos = g.attributes.position as THREE.BufferAttribute, col = g.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), z = pos.getZ(i);
      // just exposed: darker and wetter; under the high-water line: a little damp; the yard: dry
      const wet = smooth(level + 1.8, level + 0.05, y) * 0.32 + (z > AB.zWall ? 0.06 : 0);
      col.setXYZ(i, 1 - wet, 1 - wet * 1.02, 1 - wet * 1.05);
    }
    col.needsUpdate = true;
  }, [g, level]);
  return (
    <group>
      <mesh geometry={g} material={m} receiveShadow />
      {/* the scrubland behind the yards */}
      <mesh rotation-x={-Math.PI / 2} position={[0, AB.yYard - 0.05, -1735]} material={M.field()} receiveShadow>
        <planeGeometry args={[6000, 2630]} />
      </mesh>
    </group>
  );
};

// ---- the sea ----------------------------------------------------------------------------------------------------------

const SZ = axis([[-210, 430, 3], [430, 3000, 25]]);
const SX = XS;
const groundCache = new Map<string, Float32Array>();
/** the ground under the sea's vertices, worked out once */
function groundUnder(xs: number[], zs: number[], key: string): Float32Array {
  const hit = groundCache.get(key);
  if (hit) return hit;
  const out = new Float32Array(xs.length * zs.length);
  for (let j = 0; j < zs.length; j++) for (let i = 0; i < xs.length; i++) out[j * xs.length + i] = beachY(xs[i]!, zs[j]!);
  groundCache.set(key, out);
  return out;
}
const waves = (x: number, z: number, t: number) =>
  0.07 * Math.sin(x * 0.21 + z * 0.13 + t * 0.19) + 0.05 * Math.sin(x * 0.47 - z * 0.31 + t * 0.31) + 0.09 * Math.sin(z * 0.08 - t * 0.09 + Math.sin(x * 0.01) * 2);

/** the turbid gulf: the water stands at the tide's level; where the ground is higher its sheet dips deep under the mud
 * so the edge is the ground's own outline; shallow water is lighter and browner */
export const BeachSea: React.FC<{ t: number; tide: number }> = ({ t, tide }) => {
  const level = tideLevel(tide);
  const geom = useMemo(() => {
    const nx = SX.length, nz = SZ.length;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), col = new Float32Array(nx * nz * 3);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; pos[k * 3] = SX[i]!; pos[k * 3 + 2] = SZ[j]!; uv[k * 2] = SX[i]! / 50; uv[k * 2 + 1] = SZ[j]! / 50; }
    const idx: number[] = [];
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    return g;
  }, []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({
    map: seaTex(), bumpMap: seaBump(), bumpScale: 1.4, roughness: 0.55, metalness: 0.02, envMapIntensity: 0.4, vertexColors: true, transparent: true, opacity: 0.93,
    polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4,
  }), []);
  const st = seaTex(), sb = seaBump();
  st.offset.set((t * 0.0004) % 1, (t * -0.0006) % 1);
  sb.offset.set((t * 0.0013) % 1, (t * -0.0021) % 1);
  useLayoutEffect(() => {
    const ground = groundUnder(SX, SZ, "sea");
    const pos = geom.attributes.position as THREE.BufferAttribute, col = geom.attributes.color as THREE.BufferAttribute;
    const shallow = new THREE.Color("#a6865a"), deep = new THREE.Color("#7d6646"), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), gy = ground[i]!;
      const depth = level - gy;
      const calm = smooth(0, 1.2, depth);
      pos.setY(i, depth > 0.02 ? level + waves(x, z, t) * (0.35 + 0.65 * calm) : gy - 30);
      c.copy(shallow).lerp(deep, smooth(0.2, 4, depth));
      col.setXYZ(i, c.r, c.g, c.b);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
    geom.computeVertexNormals();
  }, [geom, level, t]);
  return (
    <group>
      <mesh geometry={geom} material={m} receiveShadow />
      <Foam t={t} level={level} />
    </group>
  );
};

/** foam along the water's edge, wavelets running in behind it */
const FOAM_X = axis([[-1500, -420, 9], [-420, 420, 2.6], [420, 1500, 9]]);
const Foam: React.FC<{ t: number; level: number }> = ({ t, level }) => {
  const edge = useMemo(() => FOAM_X.map((x) => edgeZ(x, level)), [level]);
  const rows = useMemo(() => {
    const out: { mats: Mat4[]; mat: THREE.Material }[] = [];
    const rowDefs = [{ off: 0.4, o: 0.85, w: 1.6 }, { off: 4.5, o: 0.5, w: 1.0 }, { off: 13, o: 0.3, w: 0.8 }];
    rowDefs.forEach((r, ri) => {
      const mats: Mat4[] = [];
      FOAM_X.forEach((x, i) => {
        if (R(`fm${ri}:${i}`) < 0.12 * ri) return;
        const e = edge[i]!;
        if (e > 690) return;
        const prev = edge[Math.max(0, i - 1)]!, next = edge[Math.min(edge.length - 1, i + 1)]!;
        const dx = FOAM_X[Math.min(edge.length - 1, i + 1)]! - FOAM_X[Math.max(0, i - 1)]!;
        const ang = Math.atan2(next - prev, dx);
        if (Math.abs(ang) > 1.2) return; // up a channel's bank: no surf line there
        const run = ri === 0 ? Math.sin(t * 0.08 + i * 0.7) * 0.5 : ((t * 0.035 + R(`fr${i}`)) % 1) * -3.5;
        const len = (dx / 2) * (1.6 + R(`fl${ri}:${i}`) * 0.8);
        mats.push(mk([x, level + 0.06 + ri * 0.01, e + r.off + run + R(`fo${ri}:${i}`) * 1.2], [len / Math.cos(ang), 1, r.w * (0.6 + R(`fw${ri}:${i}`) * 0.9)], [0, -ang, 0]));
      });
      out.push({ mats, mat: mat(`foam${ri}`, () => new THREE.MeshBasicMaterial({ map: foamTex(), transparent: true, opacity: r.o, depthWrite: false, color: "#f3efe6", polygonOffset: true, polygonOffsetUnits: -8 })) });
    });
    return out;
  }, [edge, level, t]);
  const plane = geo("ab-foamplane", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  return <group>{rows.map((r, i) => <Inst key={i} geometry={plane} material={r.mat} mats={r.mats} shadow={false} />)}</group>;
};

/** rain-and-tide puddles left on the flat: each a still sheet with a sky sheen, drawn only above the sea */
const Puddles: React.FC<{ tide: number }> = ({ tide }) => {
  const level = tideLevel(tide);
  const soft = useMemo(() => canvasTex("ab-puddle-a", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.55, "#e0e0e0"); gr.addColorStop(0.85, "#404040"); gr.addColorStop(1, "#000000");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }, [1, 1], false, THREE.ClampToEdgeWrapping), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#26231f", roughness: 0.1, metalness: 0, envMapIntensity: 0.35, transparent: true, opacity: 0.9, alphaMap: soft, depthWrite: false, polygonOffset: true, polygonOffsetUnits: -4 }), [soft]);
  const gs = useMemo(() => PUDDLES.map((p, pi) => {
    const water = beachY(p.x, p.z) + p.d * 0.5;
    const r = Math.max(p.rx, p.rz) * 1.1, n = 14;
    const g = new THREE.BufferGeometry();
    const pos: number[] = [], idx: number[] = [], uv: number[] = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const x = p.x - r + (2 * r * i) / n, z = p.z - r + (2 * r * j) / n, gy = beachY(x, z);
      pos.push(x, gy < water - 0.01 ? water : gy - 4, z);
      uv.push(i / n, j / n);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return { g, water, key: pi };
  }), []);
  // the upper beach drains dry: water stands only below the last tide's reach
  return <group>{gs.filter((p) => p.water > level + 0.1 && PUDDLES[p.key]!.z > -130).map((p) => <mesh key={p.key} geometry={p.g} material={m} receiveShadow />)}</group>;
};

// ---- the ships ---------------------------------------------------------------------------------------------------------

export type ShipSpec = {
  /** the stem's x and z on the beach (where the bow ran up), heading yaw from straight up the beach */
  x: number; bowZ: number; yaw: number;
  /** length, beam, depth to the main deck */
  L: number; B: number; D: number;
  /** the share of the length already cut away from the bow (0: whole) */
  cut: number;
  paint: string; deck: string; hatch: string; band: string; seed: string;
  cranes?: boolean; sup?: boolean; lod?: boolean;
  /** sections already cut out of the shell: stations u0..u1, everything above y0, on one side (1 starboard, -1 port)
   * or both (0); the deck over them goes too, so frames, holds and ragged edges show */
  open?: Opening[];
};
export type Opening = { u0: number; u1: number; y0: number; side: number };
/** the opening's ragged lower edge at a station: plates come off a strake (1.2 m) at a time */
const openY = (sp: ShipSpec, o: Opening, u: number) => o.y0 + Math.floor(R(`${sp.seed}oy${o.u0}:${Math.round(u / 2.5)}`) * 3) * 1.2;
const inOpen = (sp: ShipSpec, u0: number, u1: number) => (sp.open ?? []).some((o) => u0 >= o.u0 - 0.01 && u1 <= o.u1 + 0.01);
const SHIPS: ShipSpec[] = [
  { x: -270, bowZ: -128, yaw: 0.03, L: 150, B: 24, D: 13, cut: 0.62, paint: "#2e3236", deck: "#8a4a33", hatch: "#4f6a46", band: "#c8a23a", seed: "s1", sup: true,
    open: [{ u0: 40, u1: 57, y0: 5.5, side: 0 }, { u0: 27.5, u1: 40, y0: 4.2, side: 1 }] },
  { x: -180, bowZ: -122, yaw: -0.02, L: 186, B: 30, D: 16, cut: 0.36, paint: "#203752", deck: "#7c3e2e", hatch: "#3c5a8a", band: "#b8302a", seed: "s2", cranes: true, sup: true,
    open: [{ u0: 97.5, u1: 119.1, y0: 3.6, side: 0 }, { u0: 80, u1: 97.5, y0: 8.4, side: 1 }] },
  { x: -90, bowZ: -124, yaw: 0.025, L: 168, B: 27, D: 14.5, cut: 0.34, paint: "#5b2a25", deck: "#6f5a44", hatch: "#7a3a2c", band: "#2c5a9a", seed: "s3", sup: true,
    open: [{ u0: 92.5, u1: 111, y0: 6.5, side: 0 }, { u0: 52.5, u1: 75, y0: 4.2, side: -1 }, { u0: 60, u1: 72.5, y0: 6, side: 1 }] },
  { x: 90, bowZ: -120, yaw: -0.03, L: 142, B: 22, D: 12, cut: 0.48, paint: "#2f3f33", deck: "#7d4433", hatch: "#4a5a64", band: "#e0e0d8", seed: "s4", sup: true,
    open: [{ u0: 57.5, u1: 74, y0: 5.5, side: 0 }, { u0: 35, u1: 50, y0: 4.5, side: -1 }] },
  { x: 180, bowZ: -126, yaw: 0.015, L: 200, B: 32, D: 17, cut: 0.4, paint: "#26282b", deck: "#80412f", hatch: "#2e5d8c", band: "#d7a93a", seed: "s5", cranes: true, sup: true,
    open: [{ u0: 97.5, u1: 120.1, y0: 4, side: 0 }, { u0: 72.5, u1: 90, y0: 6, side: 1 }, { u0: 77.5, u1: 87.5, y0: 8.4, side: -1 }] },
  // all that is left of a big ship: its stern and accommodation block, down at the water's edge
  { x: 270, bowZ: -62, yaw: -0.04, L: 190, B: 30, D: 16, cut: 0.84, paint: "#3d434a", deck: "#8a5a40", hatch: "#5a6a4a", band: "#a03030", seed: "s6", sup: true,
    open: [{ u0: 27.5, u1: 30.5, y0: 3.4, side: 0 }] },
];
/** ships further along the shore, both ways, into the haze */
const FAR_SHIPS: ShipSpec[] = (() => {
  const out: ShipSpec[] = [];
  const paints = ["#2a2d31", "#3c2a26", "#24364a", "#3a3f3a", "#4a4d50", "#5a2c26"];
  for (const side of [-1, 1]) for (let i = 0; i < 13; i++) {
    const x = side * (365 + i * 80 + R(`fsx${side}${i}`) * 20);
    const L = 110 + R(`fsl${side}${i}`) * 100;
    out.push({ x, bowZ: -128 + R(`fsz${side}${i}`) * 10, yaw: (R(`fsy${side}${i}`) - 0.5) * 0.1, L, B: L * 0.155, D: L * 0.082, cut: R(`fsc${side}${i}`) < 0.3 ? 0 : 0.15 + R(`fsd${side}${i}`) * 0.6, paint: paints[Math.floor(R(`fsp${side}${i}`) * paints.length)]!, deck: "#7a4a35", hatch: "#4a5a5a", band: "#b8302a", seed: `f${side}${i}`, sup: R(`fss${side}${i}`) > 0.15, lod: true });
    const last = out[out.length - 1]!;
    if (last.cut > 0) { const uc = last.L * (1 - last.cut); last.open = [{ u0: Math.max(last.L * 0.2, uc - 16), u1: uc, y0: last.D * 0.45, side: 0 }]; }
  }
  return out;
})();
const SHIP_TRIM = Math.atan(AB.slope);
const SINK = 1.0;
/** where a ship's stern sits and how it is turned (bow toward -z, keel along the slope) */
function shipFrame(sp: ShipSpec) {
  const psi = Math.PI + sp.yaw;
  const sx = sp.x + sp.L * Math.sin(sp.yaw), sz = sp.bowZ + sp.L * Math.cos(sp.yaw);
  const mz = (sp.bowZ + sz) / 2;
  const y = beachBase(mz) - SINK - (sp.L / 2) * Math.sin(SHIP_TRIM);
  return { pos: [sx, y, sz] as V3, psi };
}
/** a point in a ship's own frame (x across, y up from the keel, u from the stern toward the bow) in the world */
export function shipPoint(sp: ShipSpec, [xl, yl, ul]: V3): V3 {
  const { pos, psi } = shipFrame(sp);
  const th = -SHIP_TRIM;
  const y1 = yl * Math.cos(th) - ul * Math.sin(th), z1 = yl * Math.sin(th) + ul * Math.cos(th);
  return [pos[0] + xl * Math.cos(psi) + z1 * Math.sin(psi), pos[1] + y1, pos[2] - xl * Math.sin(psi) + z1 * Math.cos(psi)];
}

/** the hull's lines at a station: deck and bottom half-breadths, the keel's rise at the stern, the deck height */
function lines(sp: ShipSpec, u: number) {
  const s = u / sp.L, hb = sp.B / 2;
  let bd = hb, bb = hb;
  if (s < 0.08) bd = hb * (0.84 + 0.16 * smooth(0, 0.08, s));
  if (s > 0.78) { const f = (s - 0.78) / 0.22; bd = hb * Math.max(0.03, 1 - Math.pow(f, 1.9)); }
  bb = Math.min(bd, hb * Math.max(0.03, smooth(0.0, 0.2, s) * (1 - smooth(0.74, 0.97, s))));
  const ybot = s < 0.07 ? sp.D * 0.42 * (1 - s / 0.07) ** 1.3 : 0;
  const top = sp.D + 2.6 * smooth(0.884, 0.89, s) * (sp.cut > 0 ? 0 : 1);
  return { bd, bb, ybot, top, s };
}
const RING_SIDE = 6, RING_BILGE = 5;
/** the section's half (starboard) from the deck edge down to the keel */
function halfSection(sp: ShipSpec, u: number): [number, number][] {
  const { bd, bb, ybot, top } = lines(sp, u);
  const Rb = Math.max(0.05, Math.min(2.4, bb * 0.9, (top - ybot) * 0.35));
  const yb = ybot + Rb;
  const pts: [number, number][] = [];
  for (let k = 0; k < RING_SIDE; k++) {
    const y = top - ((top - yb) * k) / (RING_SIDE - 1);
    const f = clamp01((y - yb) / Math.max(0.1, top - yb));
    pts.push([bb + (bd - bb) * Math.pow(f, 1.6), y]);
  }
  for (let k = 1; k <= RING_BILGE; k++) { const a = (-k / RING_BILGE) * (Math.PI / 2); pts.push([bb - Rb + Rb * Math.cos(a), yb + Rb * Math.sin(a)]); }
  pts.push([Math.max(0, (bb - Rb) * 0.5), ybot], [0, ybot]);
  return pts;
}
/** the full ring from the port deck edge to the starboard deck edge */
function ring(sp: ShipSpec, u: number): [number, number][] {
  const h = halfSection(sp, u);
  return [...h.map(([x, y]) => [-x, y] as [number, number]), ...h.slice(0, -1).reverse()];
}
const RAKE = (sp: ShipSpec, u: number, y: number) => (sp.cut > 0 ? 0 : sp.L * 0.045 * smooth(0.8, 1, u / sp.L) * (y / sp.D));

function shipStations(sp: ShipSpec): number[] {
  const end = sp.L * (1 - sp.cut);
  const step = sp.lod ? 8 : 2.5;
  const us: number[] = [];
  for (let u = 0; u < end - (sp.cut > 0 ? 3.4 : 0); u += u < sp.L * 0.1 || u > sp.L * 0.75 ? Math.min(step, 2.5) : step) us.push(u);
  if (sp.cut === 0) { us.push(sp.L * 0.884, sp.L * 0.89); us.push(sp.L); }
  else us.push(end - 3.4);
  return [...new Set(us.map((u) => Math.round(u * 100) / 100))].sort((a, b) => a - b);
}

/** the shell: a lofted hull with an open, ragged cut face where the bow has been taken off */
function hullGeometry(sp: ShipSpec) {
  return geo(`ab-hull-${sp.seed}`, () => {
    const us = shipStations(sp);
    const rings = us.map((u) => ring(sp, u).map(([x, y]) => [x, y, u + RAKE(sp, u, y)] as V3));
    if (sp.cut > 0) {
      // the cut: plates taken off in steps, a frame space at a time; the double bottom runs on further
      const uc = sp.L * (1 - sp.cut);
      const last = ring(sp, uc).map(([x, y], j) => {
        const grp = Math.floor(j / 3);
        const off = y < 2.6 ? 4.8 : [-3.2, -1.6, 0, -1.6][Math.floor(R(`${sp.seed}cut${grp}`) * 4)]!;
        return [x, y, uc + off] as V3;
      });
      rings.push(last);
    }
    const n = rings[0]!.length;
    const uq = rings.map((_, i) => (i < us.length ? us[i]! : sp.L * (1 - sp.cut)));
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    rings.forEach((r) => r.forEach(([x, y, z]) => { pos.push(x, y, z); uv.push(z / HT.u, y / HT.v); }));
    const gone = (i: number, j: number) => (sp.open ?? []).some((o) => {
      if (uq[i]! < o.u0 - 0.01 || uq[i + 1]! > o.u1 + 0.01) return false;
      const p = rings[i]![j]!, q = rings[i]![j + 1]!;
      if (o.side !== 0 && (Math.sign(p[0]) !== o.side || Math.sign(q[0]) !== o.side)) return false;
      return Math.min(p[1], q[1]) >= openY(sp, o, uq[i]!) - 0.01;
    });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n - 1; j++) {
      if (gone(i, j)) continue;
      const a = i * n + j, b = a + 1, d = a + n, c = d + 1;
      idx.push(a, b, d, b, c, d);
    }
    // the transom: a flat plate across the stern
    const base = pos.length / 3;
    const r0 = rings[0]!;
    const cy = r0.reduce((s, p) => s + p[1], 0) / n;
    pos.push(0, cy, 0); uv.push(0, cy / HT.v);
    r0.forEach(([x, y]) => { pos.push(x, y, 0); uv.push(x / HT.u, y / HT.v); });
    for (let j = 0; j < n - 1; j++) idx.push(base, base + 1 + j + 1, base + 1 + j);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
/** the main deck (and forecastle) between the deck edges */
function deckGeometry(sp: ShipSpec) {
  return geo(`ab-deck-${sp.seed}`, () => {
    const us = shipStations(sp);
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    us.forEach((u) => {
      const { bd, top } = lines(sp, u);
      const z = u + RAKE(sp, u, top);
      pos.push(-bd, top, z, bd, top, z);
      uv.push(-bd / 12, z / 12, bd / 12, z / 12);
    });
    for (let i = 0; i < us.length - 1; i++) { if (inOpen(sp, us[i]!, us[i + 1]!)) continue; const p = i * 2, s = p + 1, p2 = p + 2, s2 = p + 3; idx.push(p, p2, s, s, p2, s2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
/** the hold's outline inside a web frame (starboard half, from the deck down to the centre line) */
function holdHalf(sp: ShipSpec, u: number): [number, number][] {
  const { bd, bb, ybot, top } = lines(sp, u);
  const hx = bd - 2.4, tank = ybot + 1.8;
  return [[sp.B * 0.3, top - 0.7], [hx, top - 5.0], [hx, tank + 3.4], [Math.max(0.8, Math.min(hx - 1, bb - 4.4)), tank], [0, tank]];
}
/** a web frame: the section's plate with the hold cut out of it (double bottom, hoppers, wing tanks, the deck beam) */
function frameGeometry(sp: ShipSpec, u: number) {
  return geo(`ab-frame-${sp.seed}-${u.toFixed(1)}`, () => {
    const outer = ring(sp, u).map(([x, y]) => new THREE.Vector2(x * 0.995, y));
    const shape = new THREE.Shape(outer);
    const h = holdHalf(sp, u);
    const hole = [...h.map(([x, y]) => new THREE.Vector2(-x, y)), ...h.slice(0, -1).reverse().map(([x, y]) => new THREE.Vector2(x, y))];
    shape.holes.push(new THREE.Path(hole.reverse()));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
    g.translate(0, 0, u - 0.11);
    return g;
  });
}
/** the hold's lining (inner bottom, hopper and wing-tank plates) from a station to the cut */
function liningGeometry(sp: ShipSpec, u0: number, u1: number) {
  return geo(`ab-lining-${sp.seed}-${u0.toFixed(1)}-${u1.toFixed(1)}`, () => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const steps = 8;
    let n = 0;
    for (let i = 0; i <= steps; i++) {
      const u = u0 + ((u1 - u0) * i) / steps;
      const h = holdHalf(sp, u);
      const pts = [...h.map(([x, y]) => [-x, y]), ...h.slice(0, -1).reverse()];
      n = pts.length;
      pts.forEach(([x, y], j) => { pos.push(x!, y!, u); uv.push(j / 4, u / 10); });
    }
    for (let i = 0; i < steps; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, d = a + n, c = d + 1; idx.push(a, b, d, b, c, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
const funnelGeo = () => geo("ab-funnel", () => {
  const s = new THREE.Shape();
  const w = 0.5, d = 0.5, r = 0.22;
  s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 6 });
  g.rotateX(-Math.PI / 2);
  return g;
});
const lifeboatGeo = () => geo("ab-lifeboat", () => {
  const pts = Array.from({ length: 12 }, (_, i) => { const t = i / 11; return new THREE.Vector2(Math.max(0.02, Math.sin(t * Math.PI) ** 0.6 * (t < 0.5 ? 1 : 1 - (t - 0.5) * 0.4)), t - 0.5); });
  const g = new THREE.LatheGeometry(pts, 14);
  g.rotateX(Math.PI / 2);
  return g;
});

/** a beached ship at its stage of breaking (a stand-in hull for the background; the hero ship is alangship.tsx) */
export const BeachedShip: React.FC<{ sp: ShipSpec; glow?: number }> = ({ sp, glow = 0 }) => {
  const { pos, psi } = shipFrame(sp);
  const ht = hullTex(sp.seed, sp.paint, sp.D * 0.62, sp.D, !sp.lod);
  const hullM = useMemo(() => new THREE.MeshStandardMaterial({ map: ht, bumpMap: sp.lod ? ht : weldBump(), bumpScale: sp.lod ? 0.6 : 1.6, roughness: 0.72, metalness: 0.3 }), [ht, sp.lod]);
  const uc = sp.L * (1 - sp.cut);
  const uDeck = sp.cut > 0 ? uc - 3.4 : sp.L;
  const sup = sp.sup !== false && uc > sp.L * 0.15 + 1;
  // the parts on deck, instanced
  const parts = useMemo(() => {
    const posts: Mat4[] = [], rails: Mat4[] = [], hatch: Mat4[] = [], coam: Mat4[] = [], ribs: Mat4[] = [], longs: Mat4[] = [], dark: Mat4[] = [];
    if (!sp.lod) {
      for (const side of [-1, 1]) {
        let prev: V3 | null = null;
        for (let u = 1; u < uDeck - 1; u += 1.6) {
          const { bd, top } = lines(sp, u);
          const z = u + RAKE(sp, u, top);
          const p: V3 = [side * (bd - 0.12), top, z];
          if (inOpen(sp, u - 0.8, u + 0.8)) { prev = null; continue; }
          posts.push(between(p, [p[0], p[1] + 1.05, p[2]], 0.03));
          if (prev) { rails.push(between([prev[0], prev[1] + 1.05, prev[2]], [p[0], p[1] + 1.05, p[2]], 0.025), between([prev[0], prev[1] + 0.55, prev[2]], [p[0], p[1] + 0.55, p[2]], 0.02)); }
          prev = p;
        }
      }
    }
    // hatch covers between the accommodation and the forecastle, as far as the deck still runs
    const nh = Math.round((sp.L * 0.64) / 22);
    for (let i = 0; i < nh; i++) {
      const u0 = sp.L * 0.2 + i * ((sp.L * 0.66) / nh), len = ((sp.L * 0.66) / nh) * 0.72;
      if (u0 + len > uDeck - 1) continue;
      if ((sp.open ?? []).some((o) => u0 + len > o.u0 && u0 < o.u1)) continue;
      const w = sp.B * 0.58;
      coam.push(mk([0, sp.D + 0.75, u0 + len / 2], [w + 0.5, 1.5, len + 0.5]));
      hatch.push(mk([0, sp.D + 1.75, u0 + len / 2], [w, 0.6, len]));
      if (!sp.lod) for (let k = 1; k < 6; k++) ribs.push(mk([0, sp.D + 2.1, u0 + (len * k) / 6], [w * 0.98, 0.14, 0.25]));
    }
    // longitudinals sticking out of the cut face, along the inner shell and the tank top
    if (sp.cut > 0 && !sp.lod) {
      const { bd, top } = lines(sp, uc);
      for (const side of [-1, 1]) for (let y = 3.2; y < top - 1.2; y += 0.9) longs.push(mk([side * (bd - 0.35), y, uc - 8], [0.12, 0.32, 10.4]));
      for (let x = -sp.B / 2 + 2; x < sp.B / 2 - 2; x += 0.9) longs.push(mk([x, 1.8 + 0.18, uc - 6], [0.12, 0.3, 14]));
      // bitts and pipe stubs on what is left of the deck near the cut
      for (let i = 0; i < 6; i++) dark.push(mk([(R(`${sp.seed}pb${i}`) - 0.5) * sp.B * 0.7, top + 0.4, uDeck - 2 - R(`${sp.seed}pc${i}`) * 14], [0.5, 0.8, 0.5]));
    }
    return { posts, rails, hatch, coam, ribs, longs, dark };
  }, [sp, uDeck, uc]);
  const frames = sp.cut > 0 && !sp.lod ? [uc - 3.3, uc - 6.5, uc - 9.7, uc - 12.9] : [];
  if (!sp.lod) for (const o of sp.open ?? []) for (let u = o.u0 + 1.6; u < o.u1 - 0.5; u += 3.2) if (!frames.some((f) => Math.abs(f - u) < 1.6)) frames.push(Math.round(u * 10) / 10);
  const supU0 = sp.L * 0.035, supU1 = sp.L * 0.15, supW = sp.B * 0.78, floors = sp.L > 150 ? 5 : 4, supH = floors * 2.8;
  const crane = sp.cranes && !sp.lod;
  return (
    <group position={pos} rotation-y={psi}>
      <group rotation-x={-SHIP_TRIM}>
        <mesh geometry={hullGeometry(sp)} material={hullM} castShadow receiveShadow />
        <mesh geometry={hullGeometry(sp)} material={M.rustBack()} />
        <mesh geometry={deckGeometry(sp)} material={M.deck(sp.deck)} castShadow receiveShadow />
        <mesh geometry={deckGeometry(sp)} material={M.deckBack()} />
        <Inst geometry={G.bevelL()} material={M.paint(sp.hatch, 0.55)} mats={parts.coam} />
        <Inst geometry={G.bevelL()} material={M.deck(sp.hatch)} mats={parts.hatch} />
        <Inst geometry={G.box()} material={M.paint(sp.hatch, 0.6)} mats={parts.ribs} />
        <Inst geometry={G.cyl6()} material={M.paint("#d8d4c8", 0.5)} mats={parts.posts} shadow={false} />
        <Inst geometry={G.cyl6()} material={M.paint("#d8d4c8", 0.5)} mats={parts.rails} shadow={false} />
        <Inst geometry={G.box()} material={M.rust()} mats={parts.longs} />
        <Inst geometry={G.cyl()} material={M.black()} mats={parts.dark} />
        {frames.map((u) => <mesh key={u} geometry={frameGeometry(sp, u)} material={M.rust()} castShadow receiveShadow />)}
        {sp.cut > 0 && !sp.lod && Math.max(sp.L * 0.17, uc - 34) < uc - 4 && <mesh geometry={liningGeometry(sp, Math.max(sp.L * 0.17, uc - 34), uc - 3.3)} material={M.rustDouble()} receiveShadow />}
        {/* the torch-burnt edge of the cut, glowing where it is being cut */}
        {sp.cut > 0 && !sp.lod && <CutEdge sp={sp} glow={glow} />}
        {!sp.lod && (sp.open ?? []).map((o, k) => <mesh key={k} geometry={liningGeometry(sp, o.u0, o.u1)} material={M.rustDouble()} receiveShadow />)}
        {(sp.open ?? []).length > 0 && <OpenEdges sp={sp} />}
        {!sp.lod && (sp.open ?? []).filter((o) => o.side === 0 && o.u1 >= uc - 0.5).map((o) => <Bulkhead key={o.u0} sp={sp} u={o.u0 + 0.3} />)}
        {/* the stern: propeller and rudder */}
        <mesh position={[0, sp.D * 0.2, sp.L * 0.03]} rotation-x={Math.PI / 2} material={M.brass()} castShadow>
          <cylinderGeometry args={[0.7, 0.9, 1.8, 14]} />
        </mesh>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} position={[0, sp.D * 0.2, sp.L * 0.03 - 0.3]} rotation-z={(k * TAU) / 4 + 0.4} material={M.brass()} castShadow>
            <boxGeometry args={[0.35, sp.D * 0.34, 0.12]} />
          </mesh>
        ))}
        <mesh position={[0, sp.D * 0.25, sp.L * 0.008]} material={M.paint("#7f3427", 0.7)} castShadow>
          <boxGeometry args={[0.7, sp.D * 0.42, sp.L * 0.022]} />
        </mesh>
        {/* the accommodation block, bridge with wings, funnel, mast and radar, free-fall lifeboat */}
        {sup && (
          <group>
            <mesh position={[0, sp.D + supH / 2, (supU0 + supU1) / 2]} geometry={G.bevelL()} scale={[supW, supH, supU1 - supU0]} material={sp.lod ? M.whitePlain() : [M.white(), M.white(), M.whitePlain(), M.whitePlain(), M.white(), M.white()]} castShadow receiveShadow />
            <mesh position={[0, sp.D + supH + 1.4, supU1 - 2.6]} geometry={G.bevelL()} scale={[sp.B * 0.98, 2.8, 4.6]} material={M.whitePlain()} castShadow receiveShadow />
            <mesh position={[0, sp.D + supH + 1.6, supU1 - 0.28]} material={M.glass()}><boxGeometry args={[sp.B * 0.6, 1.1, 0.1]} /></mesh>
            <mesh position={[0, sp.D + supH + 3.1, supU1 - 4]} geometry={G.bevel()} scale={[sp.B * 0.4, 0.6, 6]} material={M.whitePlain()} castShadow />
            <group position={[0, sp.D + supH + 0.2, supU0 + 3.2]} rotation-x={0.12}>
              <mesh geometry={funnelGeo()} scale={[sp.B * 0.24, 9, 6]} material={M.paint(sp.paint === "#26282b" ? "#2e4a7a" : "#2b2a28", 0.5)} castShadow />
              <mesh position={[0, 6.2, 0]} geometry={funnelGeo()} scale={[sp.B * 0.245, 1.4, 6.05]} material={M.paint(sp.band, 0.5)} />
              <mesh position={[0, 8.4, 0]} geometry={funnelGeo()} scale={[sp.B * 0.246, 0.7, 6.06]} material={M.black()} />
            </group>
            {!sp.lod && (
              <group>
                <mesh position={[0, sp.D + supH + 3.4 + 4, supU1 - 4]} material={M.whitePlain()} castShadow><cylinderGeometry args={[0.15, 0.3, 8, 8]} /></mesh>
                <mesh position={[0, sp.D + supH + 3.4 + 5.5, supU1 - 4]} material={M.black()} castShadow><boxGeometry args={[4.5, 0.25, 0.35]} /></mesh>
                <mesh position={[0, sp.D + supH + 3.4 + 7.6, supU1 - 4]} material={M.whitePlain()}><boxGeometry args={[2.6, 0.12, 0.12]} /></mesh>
                <mesh position={[0, sp.D + 4.2, sp.L * 0.012]} rotation-x={0.6} geometry={lifeboatGeo()} scale={[1.5, 1.4, 8]} material={M.orange()} castShadow />
                <mesh position={[0, sp.D + 2.4, sp.L * 0.016]} rotation-x={0.6} material={M.paint("#d8d4c8", 0.5)} castShadow><boxGeometry args={[3.6, 0.3, 10]} /></mesh>
              </group>
            )}
          </group>
        )}
        {/* deck cranes between the hatches, jibs stowed toward the bow */}
        {crane && [0.27, 0.43, 0.59, 0.75].filter((s) => s * sp.L < uDeck - 8 && !(sp.open ?? []).some((o) => s * sp.L > o.u0 - 3 && s * sp.L < o.u1 + 3)).map((s) => (
          <group key={s} position={[sp.B * 0.05, sp.D, s * sp.L]}>
            <mesh position={[0, 3.5, 0]} material={M.paint("#e3dfd2", 0.5)} castShadow><cylinderGeometry args={[1.3, 1.5, 7, 16]} /></mesh>
            <mesh position={[0, 8.4, 0]} geometry={G.bevel()} scale={[4.2, 3.4, 4.6]} material={M.paint("#e3dfd2", 0.5)} castShadow />
            <mesh position={[1.3, 8.6, 2.35]} material={M.glass()}><boxGeometry args={[1.2, 1.1, 0.1]} /></mesh>
            <group position={[0, 8.6, 1.5]} rotation-x={-0.22}>
              <mesh position={[0, 0, 11]} geometry={G.bevelL()} scale={[1.1, 1.3, 22]} material={M.paint("#e3dfd2", 0.5)} castShadow />
            </group>
            <mesh position={[0, 10.8, 0]} rotation-x={-0.22} material={M.wire()}><boxGeometry args={[0.06, 0.06, 4]} /></mesh>
          </group>
        ))}
        {/* forecastle gear on a whole ship: windlass, bitts, foremast, anchors in the hawse pipes */}
        {sp.cut === 0 && !sp.lod && (
          <group>
            {[-1, 1].map((sd) => (
              <group key={sd}>
                <mesh position={[sd * 2.6, sp.D + 3.4, sp.L * 0.93]} rotation-z={Math.PI / 2} material={M.paint("#3f5a3a", 0.6)} castShadow><cylinderGeometry args={[0.8, 0.8, 1.6, 14]} /></mesh>
                <mesh position={[sd * (lines(sp, sp.L * 0.95).bd + 0.25), sp.D - 1.8, sp.L * 0.95 + 0.8]} rotation-y={sd * 0.5} geometry={G.bevel()} scale={[0.6, 2.6, 2.2]} material={M.black()} castShadow />
                <mesh position={[sd * (lines(sp, sp.L * 0.95).bd + 0.1), sp.D - 0.6, sp.L * 0.95 + 0.6]} rotation-z={Math.PI / 2} material={M.black()}><torusGeometry args={[0.55, 0.15, 8, 16]} /></mesh>
                {[0.9, 0.97].map((s) => <mesh key={s} position={[sd * lines(sp, s * sp.L).bd * 0.7, sp.D + 3.1, s * sp.L]} material={M.black()} castShadow><cylinderGeometry args={[0.3, 0.3, 0.9, 10]} /></mesh>)}
              </group>
            ))}
            <mesh position={[0, sp.D + 2.6 + 4.5, sp.L * 0.95]} material={M.paint("#e3dfd2", 0.5)} castShadow><cylinderGeometry args={[0.2, 0.35, 9, 8]} /></mesh>
            {/* the bulbous bow */}
            <mesh position={[0, sp.D * 0.24, sp.L + 1]} scale={[sp.B * 0.09, sp.D * 0.17, sp.L * 0.04]} material={hullM} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};

/** a transverse bulkhead closing the hold where the cutters have reached: plate with vertical corrugations */
const Bulkhead: React.FC<{ sp: ShipSpec; u: number }> = ({ sp, u }) => {
  const g = useMemo(() => geo(`ab-bh-${sp.seed}-${u.toFixed(1)}`, () => {
    const shape = new THREE.Shape(ring(sp, u).map(([x, y]) => new THREE.Vector2(x * 0.99, y)));
    const e = new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false });
    e.translate(0, 0, u - 0.12);
    return e;
  }), [sp, u]);
  const ribs = useMemo(() => {
    const { bd, top } = lines(sp, u);
    const out: Mat4[] = [];
    for (let x = -bd + 1.2; x < bd - 1.2; x += 1.1) out.push(mk([x, (top + 2) / 2, u + 0.3], [0.5, top - 2.4, 0.35], [0, 0.6, 0]));
    for (let y = 4; y < top - 1; y += 3.2) out.push(mk([0, y, u + 0.25], [bd * 1.9, 0.18, 0.2]));
    return out;
  }, [sp, u]);
  return (
    <group>
      <mesh geometry={g} material={M.rust()} castShadow receiveShadow />
      <Inst geometry={G.box()} material={M.rust()} mats={ribs} />
    </group>
  );
};

/** the torch-burnt edges round each opening: the stepped lower edge along the side and the uprights at its ends */
const OpenEdges: React.FC<{ sp: ShipSpec }> = ({ sp }) => {
  const mats = useMemo(() => {
    const out: Mat4[] = [];
    for (const o of sp.open ?? []) for (const side of o.side === 0 ? [-1, 1] : [o.side]) {
      let prev: V3 | null = null;
      for (let u = o.u0; u <= o.u1 + 0.01; u += 2.5) {
        const y = openY(sp, o, Math.min(u, o.u1 - 0.01));
        const p: V3 = [side * (halfWidthAt(sp, u, y) + 0.03), y, u];
        if (prev) {
          out.push(between(prev, [p[0], prev[1], p[2]], 0.045));
          if (Math.abs(prev[1] - p[1]) > 0.1) out.push(between([p[0], prev[1], p[2]], p, 0.045));
        }
        prev = p;
      }
      for (const u of [o.u0, o.u1]) {
        const y = openY(sp, o, Math.min(u, o.u1 - 0.01)), top = lines(sp, u).top;
        out.push(between([side * (halfWidthAt(sp, u, y) + 0.03), y, u], [side * (lines(sp, u).bd + 0.03), top, u], 0.045));
      }
    }
    return out;
  }, [sp]);
  return <Inst geometry={G.cyl6()} material={M.burnt()} mats={mats} shadow={false} />;
};

/** the cut edge: a burnt black seam round the ragged face; with `glow` its lower run shines where the torch is */
const CutEdge: React.FC<{ sp: ShipSpec; glow: number }> = ({ sp, glow }) => {
  const uc = sp.L * (1 - sp.cut);
  const pts = useMemo(() => ring(sp, uc).map(([x, y], j) => {
    const grp = Math.floor(j / 3);
    const off = y < 2.6 ? 4.8 : [-3.2, -1.6, 0, -1.6][Math.floor(R(`${sp.seed}cut${grp}`) * 4)]!;
    return [x * 1.004, y, uc + off + 0.05] as V3;
  }), [sp, uc]);
  const mats = useMemo(() => pts.slice(0, -1).map((p, i) => between(p, pts[i + 1]!, 0.09)), [pts]);
  return (
    <group>
      <Inst geometry={G.cyl6()} material={M.burnt()} mats={mats} shadow={false} />
      {glow > 0 && <mesh position={[pts[3]![0], pts[3]![1], pts[3]![2]]} material={M.kerf()}><sphereGeometry args={[0.16 * glow, 8, 6]} /></mesh>}
    </group>
  );
};

// ---- the yards -----------------------------------------------------------------------------------------------------------

const WALL_H = 2.6;
/** the yard wall along the top of the beach (gates in front of each plot), the walls between the plots, the plot boards */
const YardWalls: React.FC = () => {
  const parts = useMemo(() => {
    const walls: Mat4[] = [], piers: Mat4[] = [], caps: Mat4[] = [], posts: Mat4[] = [];
    const gates = AB.plots.map((p) => p + 18);
    // the front wall in runs between gates, also along the far yards
    const xs = [-1500, ...gates.flatMap((g) => [g - 11, g + 11]), 1500];
    const farGates: number[] = [];
    for (let x = -1500; x <= 1500; x += 90) if (Math.abs(x) > 380) farGates.push(x);
    const runs: [number, number][] = [];
    for (let i = 0; i < xs.length; i += 2) runs.push([xs[i]!, xs[i + 1]!]);
    for (const [a, b] of runs) {
      walls.push(mk([(a + b) / 2, AB.yYard + WALL_H / 2, AB.zWall], [b - a, WALL_H, 0.35]));
      caps.push(mk([(a + b) / 2, AB.yYard + WALL_H + 0.08, AB.zWall], [b - a, 0.16, 0.5]));
      for (let x = a + 2; x < b; x += 4.2) piers.push(mk([x, AB.yYard + WALL_H / 2, AB.zWall + 0.2], [0.45, WALL_H, 0.25]));
    }
    // the plinth under the front wall where the beach falls away
    walls.push(mk([0, AB.yYard - 0.7, AB.zWall + 0.3], [3000, 1.6, 0.9]));
    // dividing walls between plots, back from the front wall
    for (let x = -1485; x <= 1485; x += 90) {
      walls.push(mk([x, AB.yYard + 1.1, (AB.zWall + AB.zBack) / 2], [0.3, 2.2, AB.zWall - AB.zBack]));
    }
    // gate pillars and plot board posts
    for (const g of [...gates, ...farGates.map((x) => x + 18)]) {
      for (const s of [-1, 1]) {
        piers.push(mk([g + s * 11.4, AB.yYard + 1.7, AB.zWall], [1.2, 3.4, 1.2]));
        caps.push(mk([g + s * 11.4, AB.yYard + 3.5, AB.zWall], [1.5, 0.25, 1.5]));
      }
      posts.push(mk([g - 15.5, AB.yYard + 1.6, AB.zWall + 0.8], [0.12, 3.2, 0.12]), mk([g - 13.1, AB.yYard + 1.6, AB.zWall + 0.8], [0.12, 3.2, 0.12]));
    }
    return { walls, piers, caps, posts };
  }, []);
  return (
    <group>
      <Inst geometry={G.box()} material={M.plaster()} mats={parts.walls} />
      <Inst geometry={G.bevel()} material={M.plaster()} mats={parts.piers} />
      <Inst geometry={G.box()} material={M.brickCap()} mats={parts.caps} />
      <Inst geometry={G.box()} material={M.paint("#3a3836", 0.6)} mats={parts.posts} />
      {AB.plots.map((p) => {
        const g = p + 18;
        return (
          <group key={p}>
            {/* the plot board (painted blocks, no figures) */}
            <mesh position={[g - 14.3, AB.yYard + 2.6, AB.zWall + 0.9]}>
              <boxGeometry args={[3.2, 1.6, 0.08]} />
              <meshStandardMaterial map={boardTex(String(p))} roughness={0.7} />
            </mesh>
            {/* the gate leaves, swung open */}
            {[-1, 1].map((s) => (
              <group key={s} position={[g + s * 10.8, AB.yYard, AB.zWall]} rotation-y={s * -1.25}>
                <GateLeaf w={10.4} side={s} />
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};
/** a steel gate leaf: frame, uprights and a diagonal brace, rusty paint */
const GateLeaf: React.FC<{ w: number; side: number }> = ({ w, side }) => {
  const mats = useMemo(() => {
    const out: Mat4[] = [];
    const d = -side;
    const x = (u: number) => d * u;
    out.push(mk([x(w / 2), 0.3, 0], [w, 0.12, 0.1]), mk([x(w / 2), 2.4, 0], [w, 0.12, 0.1]), mk([x(w / 2), 1.35, 0], [w, 0.08, 0.08]));
    for (let u = 0.1; u <= w; u += 0.6) out.push(mk([x(u), 1.35, 0], [0.05, 2.1, 0.05]));
    out.push(mk([x(0.06), 1.35, 0], [0.14, 2.3, 0.12]), mk([x(w - 0.06), 1.35, 0], [0.14, 2.3, 0.12]));
    return out;
  }, [w, side]);
  return <Inst geometry={G.box()} material={M.paint("#4a5a6a", 0.65)} mats={mats} />;
};

/** a tin shed: corrugated walls on a steel frame, a pitched roof with an overhang, an open bay */
const ridgeGeo = () => geo("ab-ridge", () => {
  const g = new THREE.PlaneGeometry(1, 1, 64, 1).rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, 0.09 * Math.sin(p.getX(i) * 64 * Math.PI));
  g.computeVertexNormals();
  return g;
});
const ROOFS = ["#3f6a9a", "#a0472e", "#4f7a4a", "#9aa0a4", "#b8862e", "#2f5a8a", "#8a3a2a"];
export const TinShed: React.FC<{ at: V3; yaw?: number; w: number; d: number; h: number; color: string; roof?: string }> = ({ at, yaw = 0, w, d, h, color, roof }) => {
  const c = M.corr(color);
  const rc = roof ?? ROOFS[Math.floor(R(`roof${at[0]}${at[2]}`) * ROOFS.length)]!;
  const roofM = mat(`roofm-${rc}`, () => new THREE.MeshStandardMaterial({ color: rc, map: corrTex(), roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }));
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, h / 2, -d / 2]} material={c} castShadow receiveShadow><boxGeometry args={[w, h, 0.08]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * w / 2, h / 2, 0]} rotation-y={Math.PI / 2} material={c} castShadow receiveShadow><boxGeometry args={[d, h, 0.08]} /></mesh>)}
      <mesh position={[-w / 4 - 0.5, h / 2, d / 2]} material={c} castShadow receiveShadow><boxGeometry args={[w / 2 - 1, h, 0.08]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, h + 0.55, s * d / 4]} rotation-x={s * 0.2} geometry={ridgeGeo()} scale={[w + 1, 1, d / 2 + 0.9]} material={roofM} castShadow receiveShadow />
      ))}
      <mesh position={[0, h + 1.05, 0]} rotation-z={Math.PI / 2} material={roofM}><cylinderGeometry args={[0.18, 0.18, w + 1.1, 6]} /></mesh>
      {[-1, 1].map((s) => <mesh key={`g${s}`} position={[s * w / 2, h + 0.5, 0]} rotation-y={Math.PI / 2} material={c}><boxGeometry args={[d, 1.0, 0.08]} /></mesh>)}
      <mesh position={[w / 4 + 0.2, h * 0.42, d / 2 + 0.05]} material={M.paint("#2a2622", 0.9)}><planeGeometry args={[w / 2 - 1.5, h * 0.84]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 - 0.1), h / 2, d / 2]} material={M.paint("#55504a", 0.6)} castShadow><boxGeometry args={[0.15, h, 0.15]} /></mesh>)}
    </group>
  );
};

/** a stack of cut plates: each plate a little off square, painted outside and rusty, the top ones newest */
export const PlateStack: React.FC<{ at: V3; yaw?: number; n: number; w: number; l: number; seed: string }> = ({ at, yaw = 0, n, w, l, seed }) => {
  const { mats, cols } = useMemo(() => {
    const mats: Mat4[] = [], cols: THREE.Color[] = [];
    const pal = ["#7f3427", "#2e3236", "#6a4a36", "#8a5a3a", "#3b3a38", "#5b2a25", "#8f6a4a", "#4a3a2e"];
    for (let i = 0; i < n; i++) {
      const sw = w * (0.8 + R(`${seed}w${i}`) * 0.25), sl = l * (0.75 + R(`${seed}l${i}`) * 0.3);
      mats.push(mk([(R(`${seed}x${i}`) - 0.5) * 0.5, 0.05 + i * 0.11, (R(`${seed}z${i}`) - 0.5) * 0.8], [sw, 0.09, sl], [0, (R(`${seed}r${i}`) - 0.5) * 0.12, 0]));
      cols.push(new THREE.Color(pal[Math.floor(R(`${seed}c${i}`) * pal.length)]!));
    }
    return { mats, cols };
  }, [n, w, l, seed]);
  return (
    <group position={at} rotation-y={yaw}>
      <Inst geometry={G.box()} material={M.paint("#ffffff", 0.8)} mats={mats} colors={cols} />
    </group>
  );
};

/** a heap of scrap: pipe lengths, brackets, small plates, cable reels */
const ScrapHeap: React.FC<{ at: V3; seed: string; r?: number }> = ({ at, seed, r = 5 }) => {
  const { boxes, pipes, bc, pc } = useMemo(() => {
    const boxes: Mat4[] = [], pipes: Mat4[] = [], bc: THREE.Color[] = [], pc: THREE.Color[] = [];
    const pal = ["#6e3b22", "#3a3836", "#8a5a3a", "#55504a", "#7f3427", "#9a8a70"];
    for (let i = 0; i < 70; i++) {
      const a = R(`${seed}a${i}`) * TAU, d = Math.sqrt(R(`${seed}d${i}`)) * r, h = (1 - d / r) * r * 0.35 + R(`${seed}h${i}`) * 0.3;
      if (R(`${seed}k${i}`) < 0.55) { boxes.push(mk([Math.cos(a) * d, h, Math.sin(a) * d], [0.4 + R(`${seed}x${i}`) * 2.2, 0.06 + R(`${seed}y${i}`) * 0.3, 0.3 + R(`${seed}z${i}`) * 1.4], [R(`${seed}p${i}`) * 0.8, R(`${seed}q${i}`) * 3, R(`${seed}s${i}`) * 0.8])); bc.push(new THREE.Color(pal[Math.floor(R(`${seed}c${i}`) * pal.length)]!)); }
      else { pipes.push(mk([Math.cos(a) * d, h, Math.sin(a) * d], [0.08 + R(`${seed}x${i}`) * 0.2, 1 + R(`${seed}y${i}`) * 4, 0.08 + R(`${seed}x${i}`) * 0.2], [Math.PI / 2 + (R(`${seed}p${i}`) - 0.5) * 0.6, R(`${seed}q${i}`) * 3, 0])); pc.push(new THREE.Color(pal[Math.floor(R(`${seed}e${i}`) * pal.length)]!)); }
    }
    return { boxes, pipes, bc, pc };
  }, [seed, r]);
  return (
    <group position={at}>
      <Inst geometry={G.box()} material={M.paint("#ffffff", 0.85)} mats={boxes} colors={bc} />
      <Inst geometry={G.cyl()} material={M.paint("#ffffff", 0.7)} mats={pipes} colors={pc} />
    </group>
  );
};

/** a mobile crane in a yard: carrier with wheels, a cab, a telescopic boom raised over a plate on its hook */
const MobileCrane: React.FC<{ at: V3; yaw?: number; t: number }> = ({ at, yaw = 0, t }) => {
  const boom = 0.75, len = 22;
  const tip: V3 = [0, 3.2 + Math.sin(boom) * len, Math.cos(boom) * len];
  const sway = Math.sin(t * 0.05) * 0.15;
  const hookY = 2.2 + Math.sin(t * 0.02) * 0.3;
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 1.4, 0]} geometry={G.bevelL()} scale={[2.8, 1.2, 11]} material={M.yellow()} castShadow receiveShadow />
      {[-4, -2.4, 2.4, 4].map((z) => [-1, 1].map((s) => (
        <mesh key={`${z}${s}`} position={[s * 1.35, 0.6, z]} rotation-z={Math.PI / 2} material={M.rubber()} castShadow><cylinderGeometry args={[0.6, 0.6, 0.55, 18]} /></mesh>
      )))}
      <mesh position={[0, 2.5, -4.4]} geometry={G.bevel()} scale={[2.6, 1.8, 2]} material={M.yellow()} castShadow />
      <mesh position={[0, 2.6, -5.42]} material={M.glass()}><boxGeometry args={[2.1, 1.0, 0.05]} /></mesh>
      <mesh position={[0, 2.6, 0.6]} geometry={G.bevel()} scale={[2.4, 1.4, 3.6]} material={M.yellow()} castShadow />
      <mesh position={[0.9, 3.4, -0.6]} geometry={G.bevel()} scale={[1, 1.4, 1.4]} material={M.yellow()} castShadow />
      {[-1, 1].map((s) => [-4.6, 4.6].map((z) => <mesh key={`${s}${z}`} position={[s * 2.6, 0.5, z]} geometry={G.box()} scale={[2.4, 0.25, 0.3]} material={M.paint("#3a3836", 0.6)} castShadow />))}
      <group position={[0, 3.2, 0.4]} rotation-x={-boom}>
        <mesh position={[0, 0, len * 0.3]} geometry={G.bevelL()} scale={[1.1, 1.1, len * 0.62]} material={M.yellow()} castShadow />
        <mesh position={[0, 0, len * 0.72]} geometry={G.bevelL()} scale={[0.85, 0.85, len * 0.56]} material={M.yellow()} castShadow />
      </group>
      <mesh position={[0, 3.2 + Math.sin(boom) * len * 0.35, 0.4 + Math.cos(boom) * len * 0.35 - 0.8]} rotation-x={-boom - 0.25} material={M.steel()} castShadow><cylinderGeometry args={[0.22, 0.22, 6, 10]} /></mesh>
      <mesh position={[sway / 2, (tip[1] + hookY) / 2, tip[2] + 0.4]} material={M.wire()}><boxGeometry args={[0.05, tip[1] - hookY, 0.05]} /></mesh>
      <mesh position={[sway, hookY, tip[2] + 0.4]} geometry={G.bevel()} scale={[0.5, 0.7, 0.4]} material={M.yellow()} />
      {/* the plate on four slings */}
      <group position={[sway, hookY - 2.4, tip[2] + 0.4]} rotation-y={0.4}>
        <mesh geometry={G.box()} scale={[6, 0.1, 2.4]} material={M.paint("#7f3427", 0.85)} castShadow />
        {[[-2.8, -1.1], [2.8, -1.1], [-2.8, 1.1], [2.8, 1.1]].map(([x, z], i) => (
          <mesh key={i} matrixAutoUpdate={false} matrix={between([x!, 0, z!], [0, 2.1, 0], 0.025)} geometry={G.cyl6()} material={M.wire()} />
        ))}
      </group>
    </group>
  );
};

/** a shore winch on its concrete block: drum wound with wire, motor, gearbox, brake, a fairlead roller toward the sea */
export const ShoreWinch: React.FC<{ at: V3; yaw?: number; turn?: number }> = ({ at, yaw = 0, turn = 0 }) => {
  const wraps = useMemo(() => Array.from({ length: 14 }, (_, i) => mk([-0.9 + i * 0.14, 1.65, 0])), []);
  return (
    <group position={at} rotation-y={yaw}>
      {/* the block, set in the mud, with anchor bolts */}
      <mesh position={[0, 0.25, 0]} geometry={G.bevel()} scale={[4.6, 1.5, 3.4]} material={M.concrete()} castShadow receiveShadow />
      {[[-1.9, -1.4], [1.9, -1.4], [-1.9, 1.4], [1.9, 1.4]].map(([x, z], i) => <mesh key={i} position={[x!, 1.05, z!]} material={M.steel()}><cylinderGeometry args={[0.09, 0.12, 0.14, 6]} /></mesh>)}
      {/* side frames */}
      {[-1.25, 1.25].map((x) => <mesh key={x} position={[x, 1.6, 0]} geometry={G.bevel()} scale={[0.14, 1.3, 1.9]} material={M.paint("#2f6a8a", 0.55)} castShadow />)}
      <mesh position={[0, 1.05, 0]} geometry={G.box()} scale={[2.7, 0.14, 2.2]} material={M.paint("#2f6a8a", 0.55)} castShadow />
      {/* the drum with its flanges and the wire on it */}
      <group position={[0, 1.65, 0]} rotation-x={turn}>
        <mesh rotation-z={Math.PI / 2} material={M.paint("#2f6a8a", 0.55)} castShadow><cylinderGeometry args={[0.42, 0.42, 2.3, 18]} /></mesh>
        {[-1.12, 1.12].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={M.paint("#2f6a8a", 0.55)} castShadow><cylinderGeometry args={[0.78, 0.78, 0.07, 22]} /></mesh>)}
        <mesh position={[0, 0, 0.5]} material={M.black()}><boxGeometry args={[0.3, 0.12, 0.08]} /></mesh>
      </group>
      <Inst geometry={geo("ab-wrap", () => new THREE.TorusGeometry(0.55, 0.075, 6, 20).rotateY(Math.PI / 2))} material={M.wire()} mats={wraps} />
      {/* the motor (finned), the gearbox, the brake band */}
      <mesh position={[-1.85, 1.5, -0.7]} rotation-z={Math.PI / 2} material={M.paint("#3f4a3a", 0.5)} castShadow><cylinderGeometry args={[0.42, 0.42, 1.1, 16]} /></mesh>
      {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[-1.45 - k * 0.2, 1.5, -0.7]} rotation-z={Math.PI / 2} material={M.paint("#3f4a3a", 0.5)}><cylinderGeometry args={[0.47, 0.47, 0.05, 16]} /></mesh>)}
      <mesh position={[-1.6, 1.55, 0.25]} geometry={G.bevel()} scale={[0.6, 1.0, 0.9]} material={M.paint("#2f6a8a", 0.55)} castShadow />
      <mesh position={[1.45, 1.65, 0]} rotation-z={Math.PI / 2} material={M.steel()} castShadow><cylinderGeometry args={[0.6, 0.6, 0.18, 20]} /></mesh>
      <mesh position={[1.05, 2.4, 0.9]} geometry={G.bevel()} scale={[0.7, 0.5, 0.4]} material={M.paint("#d8c84a", 0.6)} castShadow />
      {/* the fairlead: two rollers on a frame toward the beach */}
      <group position={[0, 1.2, 1.9]}>
        <mesh position={[0, 0, 0]} geometry={G.bevel()} scale={[1.8, 0.2, 0.6]} material={M.paint("#2f6a8a", 0.55)} castShadow />
        <mesh position={[0, 0.25, 0]} rotation-z={Math.PI / 2} material={M.steel()}><cylinderGeometry args={[0.16, 0.16, 1.5, 12]} /></mesh>
        {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0.5, 0]} material={M.steel()}><cylinderGeometry args={[0.12, 0.12, 0.8, 10]} /></mesh>)}
      </group>
    </group>
  );
};

/** points of a wire rope from a to b: taut it runs nearly straight just off the ground, slack it lies along the mud */
function ropePts(a: V3, b: V3, taut: number, n = 24): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const x = lerp(a[0], b[0], f), z = lerp(a[2], b[2], f);
    const line = lerp(a[1], b[1], f) - (1 - taut) * 2.5 * Math.sin(f * Math.PI);
    const wobble = (1 - taut) * 0.6 * Math.sin(f * 9 + a[0]) * Math.sin(f * Math.PI);
    out.push([x + wobble, Math.max(beachY(x + wobble, z) + 0.06, line), z]);
  }
  return out;
}

/** a cut hull piece: curved shell plate lying outside-down on the mud, its web frames and longitudinals on top,
 * the paint underneath and on its edges */
export const HullPiece: React.FC<{ at: V3; yaw?: number; tilt?: number; len: number; r: number; arc: number; paint: string; seed: string }> = ({ at, yaw = 0, tilt = 0, len, r, arc, paint, seed }) => {
  const shell = useMemo(() => new THREE.CylinderGeometry(r, r, len, 20, 1, true, -arc / 2, arc).rotateZ(Math.PI / 2), [r, len, arc]);
  const web = useMemo(() => {
    const s = new THREE.Shape();
    const a0 = Math.PI - arc / 2, a1 = Math.PI + arc / 2, ro = r - 0.02, ri = r - 0.75;
    s.absarc(0, 0, ro, a0, a1, false);
    s.lineTo(ri * Math.cos(a1), ri * Math.sin(a1));
    s.absarc(0, 0, ri, a1, a0, true);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false, curveSegments: 16 });
    g.translate(0, 0, -0.08);
    return g.rotateY(Math.PI / 2);
  }, [r, arc]);
  const outM = useMemo(() => new THREE.MeshStandardMaterial({ map: hullTex(`p${seed}`, paint, -1, 20), roughness: 0.75, metalness: 0.3 }), [seed, paint]);
  const longs = useMemo(() => {
    const n = Math.max(2, Math.floor((arc * r) / 0.9));
    return Array.from({ length: n }, (_, i) => {
      const a = -arc / 2 + (i + 0.5) * (arc / n);
      return mk([0, Math.sin(a) * (r - 0.18), Math.cos(a) * (r - 0.18)], [len, 0.3, 0.1], [Math.PI / 2 - a, 0, 0]);
    });
  }, [arc, r, len]);
  return (
    <group position={at} rotation-y={yaw}>
      <group rotation-z={tilt} position-y={r}>
        <group rotation-x={Math.PI / 2}>
          <mesh geometry={shell} material={outM} castShadow receiveShadow />
          <mesh geometry={shell} material={M.rustBack()} />
          {[-0.42, -0.14, 0.14, 0.42].map((f) => <mesh key={f} position={[f * len, 0, 0]} geometry={web} material={M.rust()} castShadow />)}
          <Inst geometry={G.box()} material={M.rust()} mats={longs} />
        </group>
      </group>
    </group>
  );
};
/** a deck-and-side block cut out whole: an L of plate with stiffeners and a bracket, lying on its side */
export const BlockPiece: React.FC<{ at: V3; yaw?: number; len: number; w: number; h: number; paint: string }> = ({ at, yaw = 0, len, w, h, paint }) => {
  const stiff = useMemo(() => {
    const out: Mat4[] = [];
    for (let z = -len / 2 + 0.6; z < len / 2; z += 0.8) out.push(mk([w / 2 - 0.25, h / 2, z], [0.08, h - 0.4, 0.5]));
    for (let x = -w / 2 + 0.6; x < w / 2 - 0.4; x += 0.8) out.push(mk([x, 0.3, 0], [0.08, 0.4, len - 0.2]));
    return out;
  }, [len, w, h]);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0.06, 0]} geometry={G.box()} scale={[w, 0.12, len]} material={M.rust()} castShadow receiveShadow />
      <mesh position={[w / 2, h / 2, 0]} geometry={G.box()} scale={[0.12, h, len]} material={M.paint(paint, 0.75)} castShadow receiveShadow />
      <mesh position={[w / 2 - 0.07, h / 2, 0]} geometry={G.box()} scale={[0.02, h - 0.2, len - 0.2]} material={M.rust()} />
      <mesh position={[0, h - 0.1, 0]} geometry={G.box()} scale={[w * 0.5, 0.12, len]} material={M.rust()} castShadow />
      <Inst geometry={G.box()} material={M.rust()} mats={stiff} />
      {[-len / 2, len / 2].map((z) => <mesh key={z} position={[w / 4, h / 2, z]} geometry={G.box()} scale={[w / 2, h, 0.12]} material={M.rust()} castShadow />)}
      {/* the shackle the wire is made fast to */}
      <mesh position={[w / 2 + 0.2, 0.5, -len / 2 - 0.2]} rotation-y={Math.PI / 2} material={M.steel()}><torusGeometry args={[0.22, 0.05, 6, 12]} /></mesh>
    </group>
  );
};

// ---- people ---------------------------------------------------------------------------------------------------------------

type Pose = "cut" | "stand" | "walk" | "crouch" | "pull";
/** a yard worker: boots, trousers, shirt, a hard hat, a cloth over the neck; a cutter holds his torch to `tip` */
/** cloth folds: soft creases for shirts and trousers (one tile = 0.5 m) */
const foldBump = () => canvasTex("ab-fold", 256, 256, (g) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    const x = R(`cf${i}`) * 256, y = R(`cg${i}`) * 256, l = 30 + R(`ch${i}`) * 90, a = (R(`ci${i}`) - 0.5) * 0.9 + (i % 2 ? Math.PI / 2 : 0);
    g.strokeStyle = R(`cj${i}`) < 0.5 ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.3)"; g.lineWidth = 2 + R(`ck${i}`) * 5;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 8, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
}, [2, 2], false);
const clothM = (color: string) => mat(`clothf-${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.92, bumpMap: foldBump(), bumpScale: 1.5 }));
const WG = {
  /** torso from the hips (y 0) to the neck (y 0.6): waist, chest, shoulders; depth scaled to 0.7 */
  torso: () => geo("ab-torso", () => new THREE.LatheGeometry([[0.001, -0.02], [0.17, -0.02], [0.175, 0.06], [0.16, 0.18], [0.172, 0.32], [0.19, 0.44], [0.2, 0.5], [0.16, 0.57], [0.07, 0.61], [0.001, 0.62]].map(([x, y]) => new THREE.Vector2(x!, y!)), 18).scale(1, 1, 0.7)),
  /** a hard hat: dome, a ridge, the brim with a front peak */
  hat: () => geo("ab-hat", () => new THREE.LatheGeometry([[0.001, 0.13], [0.06, 0.125], [0.1, 0.1], [0.125, 0.06], [0.135, 0.02], [0.135, 0.0], [0.15, -0.005], [0.165, -0.012], [0.165, -0.02], [0.13, -0.02]].map(([x, y]) => new THREE.Vector2(x!, y!)), 20)),
  limb: () => geo("ab-limb", () => new THREE.CylinderGeometry(0.85, 1, 1, 10)),
  nose: () => geo("ab-nose", () => new THREE.ConeGeometry(0.018, 0.045, 6).rotateX(Math.PI / 2)),
};
/** a yard worker: boots, trousers with folds, a long-sleeved shirt with collar and belt, a hard hat; a cutter wears
 * leather gloves, goggles and a cloth over his mouth and holds his torch in both hands to `tip` */
export const Worker: React.FC<{ feet: V3; yaw?: number; pose?: Pose; tip?: V3; shirt?: string; helmet?: string; phase?: number; t?: number }> = ({
  feet, yaw = 0, pose = "stand", tip, shirt = "#3f5f8a", helmet = "#f1c21b", phase = 0, t = 0,
}) => {
  const crouch = pose === "crouch" ? 1 : pose === "cut" && tip && tip[1] - feet[1] < 0.9 ? 1 : 0;
  const face = tip ? Math.atan2(tip[0] - feet[0], tip[2] - feet[2]) : yaw;
  const hipY = crouch ? 0.55 : 0.92;
  const lean = pose === "pull" ? 0.35 : crouch ? 0.35 : pose === "cut" ? 0.16 : 0.04;
  const up: V3 = [0, Math.cos(lean), Math.sin(lean)];
  const at = (k: number): V3 => [0, hipY + up[1] * k, up[2] * k];
  const chest = at(0.46), neck = at(0.6);
  const head: V3 = [0, neck[1] + 0.13, neck[2] + 0.04];
  const stride = pose === "walk" ? Math.sin(t * 0.25 + phase) * 0.28 : 0;
  const local = (w: V3): V3 => { const dx = w[0] - feet[0], dz = w[2] - feet[2], c = Math.cos(-face), s = Math.sin(-face); return [dx * c + dz * s, w[1] - feet[1], -dx * s + dz * c]; };
  const shoulders: V3[] = [[-0.19, chest[1], chest[2]], [0.19, chest[1], chest[2]]];
  let hands: [V3, V3];
  let torch: { back: V3; bend: V3; tip: V3 } | null = null;
  if (pose === "cut" && tip) {
    // the torch: a 0.5 m handle held at the back by the right hand, the left hand forward on the valves, the head bent to the tip
    const tl = local(tip);
    const sh: V3 = [0.05, chest[1] - 0.05, chest[2]];
    const d = Math.hypot(tl[0] - sh[0], tl[1] - sh[1], tl[2] - sh[2]);
    const dir: V3 = [(tl[0] - sh[0]) / d, (tl[1] - sh[1]) / d, (tl[2] - sh[2]) / d];
    const bend: V3 = [tl[0] - dir[0] * 0.1, tl[1] - dir[1] * 0.1 + 0.06, tl[2] - dir[2] * 0.1];
    const back: V3 = [bend[0] - dir[0] * 0.5, bend[1] - dir[1] * 0.5 - 0.03, bend[2] - dir[2] * 0.5];
    torch = { back, bend, tip: tl };
    hands = [[lerp(back[0], bend[0], 0.45) - 0.01, lerp(back[1], bend[1], 0.45) - 0.025, lerp(back[2], bend[2], 0.45)], [back[0] + 0.01, back[1] - 0.02, back[2]]];
  } else if (pose === "pull") hands = [[-0.08, hipY + 0.3, 0.6], [0.1, hipY + 0.32, 0.75]];
  else hands = [[-0.27, hipY - 0.06 + stride * 0.2, -stride * 0.6], [0.27, hipY - 0.06 - stride * 0.2, stride * 0.6]];
  const elbow = (s: V3, h: V3, side: number): V3 => {
    const m: V3 = [(s[0] + h[0]) / 2, (s[1] + h[1]) / 2, (s[2] + h[2]) / 2];
    const d = Math.hypot(h[0] - s[0], h[1] - s[1], h[2] - s[2]);
    const sag = Math.sqrt(Math.max(0, 0.3 * 0.3 - (d / 2) ** 2));
    return [m[0] + side * sag * 0.7, m[1] - sag * 0.75, m[2] - sag * 0.15];
  };
  const legs = [-1, 1].map((s) => {
    const hip: V3 = [s * 0.1, hipY, 0];
    const foot: V3 = [s * 0.13, 0.09, crouch ? (s > 0 ? 0.3 : -0.05) : s * stride];
    const knee: V3 = crouch ? [s * 0.15, s > 0 ? 0.5 : 0.18, s > 0 ? 0.42 : 0.3] : [s * 0.115, (hipY + 0.09) / 2 + 0.02, foot[2] / 2 + 0.04];
    return { hip, knee, foot };
  });
  const sk = M.skin(), cl = clothM(shirt), tr = clothM(pose === "cut" ? "#5a4a3a" : "#3d4a5a"), glove = M.paint("#8a6a40", 0.85);
  const seg = (a: V3, b: V3, r: number, m: THREE.Material, key: string, g = G.cyl()) => <mesh key={key} matrixAutoUpdate={false} matrix={between(a, b, r)} geometry={g} material={m} castShadow />;
  return (
    <group position={feet} rotation-y={face}>
      {legs.map((l, i) => (
        <group key={i}>
          {seg(l.hip, l.knee, 0.082, tr, "a", WG.limb())}
          {seg(l.knee, l.foot, 0.07, tr, "b", WG.limb())}
          <mesh position={[l.foot[0], 0.055, l.foot[2] + 0.05]} geometry={G.bevel()} scale={[0.12, 0.11, 0.29]} material={M.boot()} castShadow />
          <mesh position={[l.foot[0], 0.015, l.foot[2] + 0.05]} geometry={G.box()} scale={[0.13, 0.03, 0.3]} material={M.rubber()} />
        </group>
      ))}
      {/* the shirt: torso, an untucked hem, collar, pocket; the belt under it */}
      <group position={at(0)} rotation-x={lean}>
        <mesh geometry={WG.torso()} material={cl} castShadow />
        <mesh position={[0, 0.02, 0]} scale={[1, 1, 0.72]} material={cl} castShadow><cylinderGeometry args={[0.18, 0.19, 0.09, 18, 1, true]} /></mesh>
        <mesh position={[0, 0.575, 0.01]} rotation-x={Math.PI / 2 - 0.25} scale={[1, 0.75, 1]} material={cl}><torusGeometry args={[0.075, 0.022, 6, 16]} /></mesh>
        <mesh position={[-0.08, 0.4, 0.13]} geometry={G.box()} scale={[0.09, 0.1, 0.012]} material={cl} />
        <mesh position={[0, 0.007, 0.0]} scale={[1, 1, 0.72]} material={M.boot()}><cylinderGeometry args={[0.177, 0.177, 0.035, 18, 1, true]} /></mesh>
      </group>
      {shoulders.map((s, i) => {
        const h = hands[i]!, e = elbow(s, h, i ? 1 : -1);
        const cutter = pose === "cut";
        return (
          <group key={i}>
            <mesh position={s} scale={0.072} geometry={G.sphere()} material={cl} castShadow />
            {seg(s, e, 0.062, cl, "u", WG.limb())}
            {seg(e, h, 0.052, cl, "f", WG.limb())}
            <mesh position={h} scale={cutter ? [0.05, 0.045, 0.065] : [0.042, 0.05, 0.035]} geometry={G.sphere()} material={cutter ? glove : sk} />
          </group>
        );
      })}
      {seg(neck, [0, head[1] - 0.06, head[2]], 0.048, sk, "neck")}
      <group position={head}>
        <mesh scale={[0.098, 0.12, 0.108]} geometry={G.sphere()} material={sk} castShadow />
        <mesh position={[0, -0.005, 0.105]} geometry={WG.nose()} material={sk} />
        {[-1, 1].map((x) => <mesh key={x} position={[x * 0.097, 0, -0.005]} scale={[0.015, 0.03, 0.02]} geometry={G.sphere()} material={sk} />)}
        {pose === "cut"
          ? <>
            <mesh position={[0, -0.055, 0.03]} scale={[0.106, 0.065, 0.1]} geometry={G.sphere()} material={clothM("#c9c2b0")} />
            <mesh position={[0, 0.025, 0.09]} geometry={G.box()} scale={[0.17, 0.045, 0.04]} material={M.glass()} />
            <mesh position={[0, 0.025, 0.02]} geometry={G.box()} scale={[0.2, 0.02, 0.15]} material={M.rubber()} />
          </>
          : <mesh position={[0, -0.03, 0.098]} geometry={G.box()} scale={[0.04, 0.008, 0.01]} material={M.paint("#1b1512", 0.7)} />}
        <group position={[0, 0.05, -0.005]} rotation-x={-0.12}>
          <mesh geometry={WG.hat()} material={M.helmet(helmet)} castShadow />
          <mesh position={[0, 0.115, 0]} geometry={G.box()} scale={[0.03, 0.03, 0.2]} material={M.helmet(helmet)} />
          <mesh position={[0, -0.012, 0.15]} scale={[0.09, 0.01, 0.06]} geometry={G.sphere()} material={M.helmet(helmet)} />
        </group>
      </group>
      {torch && (
        <group>
          {seg(torch.back, torch.bend, 0.017, M.brass(), "torch")}
          {seg(torch.bend, torch.tip, 0.009, M.steel(), "nozzle")}
          <mesh position={torch.tip} scale={0.014} geometry={G.sphere()} material={M.brass()} />
          {[0.3, 0.42].map((k) => <mesh key={k} position={[lerp(torch!.back[0], torch!.bend[0], k), lerp(torch!.back[1], torch!.bend[1], k) + 0.025, lerp(torch!.back[2], torch!.bend[2], k)]} scale={[0.022, 0.012, 0.022]} geometry={G.cyl()} material={M.paint(k < 0.35 ? "#2f6b34" : "#a8261d", 0.5)} />)}
          {/* the two hoses leaving the back of the torch, down to the mud */}
          {seg([torch.back[0] - 0.01, torch.back[1], torch.back[2] - 0.02], [torch.back[0] + 0.05, 0.03, torch.back[2] - 0.45], 0.012, M.hoseRed(), "h1")}
          {seg([torch.back[0] + 0.01, torch.back[1], torch.back[2] - 0.02], [torch.back[0] + 0.1, 0.03, torch.back[2] - 0.4], 0.012, M.hoseGreen(), "h2")}
        </group>
      )}
    </group>
  );
};

/** oxygen and LPG cylinders standing together, chained */
const Cylinders: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => (
  <group position={at} rotation-y={yaw}>
    {[[-0.3, 0, "#1d1d1d", 1.45, 0.11], [0, 0.05, "#1d1d1d", 1.45, 0.11], [0.32, -0.02, "#b8322a", 0.85, 0.16], [0.66, 0.08, "#b8322a", 0.85, 0.16]].map(([x, z, c, h, r], i) => (
      <group key={i} position={[x as number, 0, z as number]}>
        <mesh geometry={G.gasCyl()} scale={[r as number, h as number, r as number]} material={M.paint(c as string, 0.45)} castShadow />
        <mesh position={[0, (h as number) + 0.05, 0]} material={M.brass()}><cylinderGeometry args={[0.03, 0.03, 0.1, 8]} /></mesh>
      </group>
    ))}
  </group>
);

/** sparks thrown off the cut, falling and bouncing on the mud; a white-hot glow at the nozzle; smoke rising */
export const CutSparks: React.FC<{ tip: V3; normal: V3; ground: number; t: number; on: number; seed: string; n?: number }> = ({ tip, normal, ground, t, on, seed, n = 46 }) => {
  const { mats, cols } = useMemo(() => {
    const mats: Mat4[] = [], cols: THREE.Color[] = [];
    if (on <= 0) return { mats, cols };
    const hot = new THREE.Color("#fff3c0"), cool = new THREE.Color("#ff6a10");
    const count = Math.round(n * on);
    for (let i = 0; i < count; i++) {
      const life = 0.5 + R(`${seed}l${i}`) * 0.7;
      const age = (((t / 30) * 1.6 + R(`${seed}p${i}`)) % 1) * life;
      const sp = 1.5 + R(`${seed}s${i}`) * 3.5;
      const a = (R(`${seed}a${i}`) - 0.5) * 2.2, up = (R(`${seed}u${i}`) - 0.6) * 1.6;
      // thrown back out of the kerf, along the plate and down
      const vx = normal[0] * sp + Math.cos(a) * sp * 0.6 * normal[2], vz = normal[2] * sp - Math.cos(a) * sp * 0.6 * normal[0];
      const vy = up * sp * 0.6;
      let x = tip[0] + vx * age, z = tip[2] + vz * age, y = tip[1] + vy * age - 4.9 * age * age;
      let vyNow = vy - 9.8 * age;
      if (y < ground + 0.02) { y = ground + 0.02 + Math.abs(Math.sin(age * 20 + i)) * 0.05; vyNow = 0; x = tip[0] + vx * age * 0.7; z = tip[2] + vz * age * 0.7; }
      const v = new THREE.Vector3(vx, vyNow, vz);
      const len = Math.min(0.35, v.length() * 0.035) + 0.02;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.normalize());
      mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(0.018, 0.018, len)));
      cols.push(hot.clone().lerp(cool, age / life).multiplyScalar(1.6 - age / life));
    }
    return { mats, cols };
  }, [tip, normal, ground, t, on, seed, n]);
  if (on <= 0) return null;
  const flick = 0.85 + 0.15 * Math.sin(t * 1.7 + tip[0]);
  return (
    <group>
      <Inst geometry={G.box()} material={M.spark()} mats={mats} colors={cols} shadow={false} />
      <sprite position={tip} scale={[0.22 * on * flick, 0.22 * on * flick, 1]} material={M.glow("#ffffff")} />
      <sprite position={tip} scale={[0.7 * on * flick, 0.7 * on * flick, 1]} material={M.glow("#ff9a3a")} />
      <sprite position={[tip[0] + normal[0] * 0.2, tip[1], tip[2] + normal[2] * 0.2]} scale={[1.5 * on, 1.5 * on, 1]} material={M.glow("#ff7a20")} />
      {[0, 1, 2, 3].map((k) => {
        const age = ((t * 0.02 + k / 4) % 1);
        return <sprite key={k} position={[tip[0] + normal[0] * 0.4 + Math.sin(k * 2.3) * age, tip[1] + 0.4 + age * 3.5, tip[2] + normal[2] * 0.4 + Math.cos(k * 1.7) * age]} scale={[0.8 + age * 2.5, 0.8 + age * 2.5, 1]} material={M.smoke()} />;
      })}
    </group>
  );
};

// ---- the far land ---------------------------------------------------------------------------------------------------------

/** low hills inland, the coast curving away, the far shore across the gulf: long ridges in pale haze */
const FarLand: React.FC = () => {
  const ridges = useMemo(() => [
    { z: -2300, x0: -2800, x1: 2800, h: 90, y: AB.yYard, seed: "h1", col: "#a9a99a" },
    { z: -1700, x0: -2600, x1: 1200, h: 40, y: AB.yYard, seed: "h2", col: "#9c9a86" },
    { z: 2650, x0: -2800, x1: 2800, h: 14, y: 0, seed: "h3", col: "#b9b8ac" },
  ].map((r) => {
    const s = new THREE.Shape();
    s.moveTo(r.x0, 0);
    for (let x = r.x0; x <= r.x1; x += 40) s.lineTo(x, r.h * (0.45 + 0.35 * Math.sin(x * 0.0021 + R(r.seed)) + 0.2 * Math.sin(x * 0.0067 + 1)) * (r.seed === "h3" ? 1 : smooth(r.x0, r.x0 + 600, x) * smooth(r.x1, r.x1 - 600, x) * 0.8 + 0.2));
    s.lineTo(r.x1, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 300, bevelEnabled: false });
    return { g, r };
  }), []);
  const trees = useMemo(() => Array.from({ length: 260 }, (_, i) => {
    const x = -1600 + R(`tx${i}`) * 3200, z = AB.zRoad - 15 - R(`tz${i}`) * 900, s = 2 + R(`ts${i}`) * 3.5;
    return mk([x, AB.yYard + s * 0.5, z], [s * 1.3, s, s * 1.2], [0, R(`ty${i}`) * 3, 0]);
  }), []);
  const houses = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const x = -1500 + R(`hx${i}`) * 3000, z = AB.zRoad - 30 - R(`hz${i}`) * 600;
    return mk([x, AB.yYard + 2, z], [8 + R(`hw${i}`) * 14, 4 + R(`hh${i}`) * 4, 6 + R(`hd${i}`) * 10], [0, R(`hr${i}`) * 0.3, 0]);
  }), []);
  const houseCols = useMemo(() => houses.map((_, i) => new THREE.Color(["#e6dcc6", "#d8cdb4", "#cfd6d8", "#e8d2b0", "#bfc4bb"][Math.floor(R(`hc${i}`) * 5)]!)), [houses]);
  return (
    <group>
      {ridges.map(({ g, r }) => <mesh key={r.seed} geometry={g} position={[0, r.y, r.z]} material={M.paint(r.col, 1)} />)}
      <Inst geometry={G.bush()} material={M.scrub()} mats={trees} shadow={false} />
      <Inst geometry={G.bevelL()} material={M.paint("#ffffff", 0.9)} mats={houses} colors={houseCols} shadow={false} />
      {/* the road behind the plots */}
      <mesh rotation-x={-Math.PI / 2} position={[0, AB.yYard + 0.02, AB.zRoad]} material={M.asphalt()} receiveShadow><planeGeometry args={[3200, 10]} /></mesh>
    </group>
  );
};

/** a yard lorry: a painted cab with a windscreen and bumper, six wheels, a timber-sided flatbed loaded with plates */
const TRUCKS: [number, number, number, string][] = [[34, -232, 0.3, "#d9822b"], [-116, -252, -0.2, "#2f6fb0"], [158, -244, 1.6, "#c9322c"], [-58, -350, Math.PI / 2, "#e2b324"], [226, -351, -Math.PI / 2, "#2e8b57"], [-262, -240, 0.1, "#d9822b"]];
export const Truck: React.FC<{ at: V3; yaw?: number; cab: string; seed: string }> = ({ at, yaw = 0, cab, seed }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[0, 1.95, 3.2]} geometry={G.bevel()} scale={[2.4, 2.1, 1.9]} material={M.paint(cab, 0.45)} castShadow receiveShadow />
    <mesh position={[0, 2.35, 4.16]} material={M.glass()}><boxGeometry args={[2.0, 0.9, 0.04]} /></mesh>
    <mesh position={[0, 1.15, 4.2]} geometry={G.bevel()} scale={[2.5, 0.4, 0.2]} material={M.steel()} castShadow />
    <mesh position={[0, 3.1, 3.4]} geometry={G.bevel()} scale={[2.3, 0.2, 1.4]} material={M.paint("#2f6fb0", 0.5)} />
    <mesh position={[0, 1.2, -1.4]} geometry={G.box()} scale={[2.0, 0.3, 7]} material={M.paint("#2a2826", 0.6)} castShadow />
    <mesh position={[0, 1.55, -1.4]} geometry={G.box()} scale={[2.45, 0.12, 7.2]} material={M.paint("#6b4a2c", 0.9)} castShadow receiveShadow />
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 1.2, 2.0, -1.4]} geometry={G.box()} scale={[0.08, 0.8, 7.2]} material={M.paint("#7a5530", 0.9)} castShadow />)}
    <mesh position={[0, 2.0, -5.0]} geometry={G.box()} scale={[2.45, 0.8, 0.08]} material={M.paint("#7a5530", 0.9)} castShadow />
    {[3.1, -2.2, -3.6].map((z) => [-1, 1].map((sd) => (
      <mesh key={`${z}${sd}`} position={[sd * 1.05, 0.52, z]} rotation-z={Math.PI / 2} material={M.rubber()} castShadow><cylinderGeometry args={[0.52, 0.52, 0.4, 18]} /></mesh>
    )))}
    <PlateStack at={[0, 1.62, -1.6]} n={6} w={2.0} l={6.2} seed={`${seed}l`} />
  </group>
);

// ---- haze and the sun's reach -------------------------------------------------------------------------------------------

/** the gulf's haze (exponential fog, in stage units) and, with `wideShadow`, the sun's shadow stretched over the whole
 * beach. Put it inside the DayStage (it replaces the stage's fog). */
export const BeachLight: React.FC<{ density?: number; color?: string; wideShadow?: boolean }> = ({ density = 0.0026, color = "#d5d3c8", wideShadow = true }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.fog = new THREE.FogExp2(color, density);
    if (!wideShadow) return;
    const sun = scene.getObjectByName("sun") as THREE.DirectionalLight | undefined;
    if (!sun) return;
    const tgt = sun.target.position;
    const dir = sun.position.clone().sub(tgt).normalize();
    sun.position.copy(tgt).addScaledVector(dir, 160);
    sun.shadow.camera.far = 420;
    sun.shadow.camera.updateProjectionMatrix();
  });
  return null;
};

// ---- the set ---------------------------------------------------------------------------------------------------------------

/** the pulled piece's path in the hero plot: from beside the hero's bow up to the winch */
const PULL = { from: [-34, 0, -100] as V3, to: [-20, 0, -176] as V3 };
const HERO_WINCH: V3 = [-14, 0, -188];
/** the ship being cut along its side in the close-up (the cut-0.48 ship east of the hero) */
const SIDE_SHIP = SHIPS[3]!;
const SIDE_U = SIDE_SHIP.L * (1 - SIDE_SHIP.cut) - 9;
/** a cutting place on a ship's side: the point on the shell plate, the outward normal and the ground there */
function halfWidthAt(sp: ShipSpec, u: number, y: number) {
  const { bd, bb, ybot, top } = lines(sp, u);
  const Rb = Math.max(0.05, Math.min(2.4, bb * 0.9, (top - ybot) * 0.35)), yb = ybot + Rb;
  if (y >= yb) return bb + (bd - bb) * Math.pow(clamp01((y - yb) / Math.max(0.1, top - yb)), 1.6);
  return bb - Rb + Math.sqrt(Math.max(0, Rb * Rb - (yb - y) ** 2));
}
function sideSpot(sp: ShipSpec, u: number, y: number, side = 1) {
  const bd = halfWidthAt(sp, u, y);
  const p = shipPoint(sp, [side * (bd + 0.02), y, u]);
  const q = shipPoint(sp, [side * (bd + 1), y, u]);
  const n: V3 = [q[0] - p[0], 0, q[2] - p[2]];
  const l = Math.hypot(n[0], n[2]);
  return { p, n: [n[0] / l, 0, n[2] / l] as V3, ground: beachY(p[0], p[2]) };
}

/** named places on the set, metres (for cameras and beats) */
export const BEACH_SPOTS = {
  heroWinch: [HERO_WINCH[0], beachY(HERO_WINCH[0], HERO_WINCH[2]) + 1.6, HERO_WINCH[2]] as V3,
  pullFrom: [PULL.from[0], beachY(PULL.from[0], PULL.from[2]), PULL.from[2]] as V3,
  pullTo: [PULL.to[0], beachY(PULL.to[0], PULL.to[2]), PULL.to[2]] as V3,
  /** the kerf being cut in the side ship's shell, and the outward normal there */
  sideCut: sideSpot(SIDE_SHIP, SIDE_U, 2.2).p,
  sideNormal: sideSpot(SIDE_SHIP, SIDE_U, 2.2).n,
};
/** where the pulled piece is for `pull` 0..1 */
export function pullAt(pull: number): { at: V3; yaw: number } {
  const f = smooth(0, 1, pull);
  const x = lerp(PULL.from[0], PULL.to[0], f), z = lerp(PULL.from[2], PULL.to[2], f);
  return { at: [x, beachY(x, z) - 0.05, z], yaw: Math.atan2(PULL.to[0] - PULL.from[0], PULL.to[2] - PULL.from[2]) };
}

const SHIRTS = ["#3f5f8a", "#6b6f72", "#8a3b2a", "#4a6b4a", "#c9a24a", "#2f3f5f", "#9a8f80", "#5a3f6a", "#d07a2a", "#3a6a7a"];
const HELMETS = ["#f1c21b", "#f1c21b", "#ece9e0", "#2f6fc0", "#e8691f", "#f1c21b"];

export type AlangBeachProps = {
  /** frame for waves, ripples, sparks and walking */
  t: number;
  /** 0 = lowest tide (edge far out), 1 = the month's highest tide (edge far up the flat) */
  tide: number;
  /** 0..1: the gas torches burning (sparks, glow, smoke) */
  cutting?: number;
  /** 0..1: the hero plot's winch dragging a cut piece up the beach */
  pull?: number;
  /** draw a stand-in ship in the hero's plot */
  heroShip?: boolean;
  /** the coast running on with more ships, hills and the far shore */
  far?: boolean;
};

/** the whole beach set, in metres (wrap in BeachScale) */
export const AlangBeach: React.FC<AlangBeachProps> = ({ t, tide, cutting = 0, pull = 0, heroShip = false, far = true }) => {
  const level = tideLevel(tide);
  const piece = pullAt(pull);
  const winchTop: V3 = [HERO_WINCH[0], beachY(HERO_WINCH[0], HERO_WINCH[2]) - 0.4 + 1.45, HERO_WINCH[2] + 2.0];
  const toWorld = (lx: number, ly: number, lz: number): V3 => { const c = Math.cos(piece.yaw), s = Math.sin(piece.yaw); return [piece.at[0] + lx * c + lz * s, piece.at[1] + ly, piece.at[2] - lx * s + lz * c]; };
  // the block lies with its end toward the winch (its local -z); a two-leg bridle from its corners to the shackle
  const shackle = toWorld(1.2, 0.35, -5.5 - 2.2);
  const legs: [V3, V3] = [toWorld(-0.6, 0.4, -5.5), toWorld(2.4, 0.5, -5.5)];
  const ropeTaut = 0.15 + 0.2 * smooth(0, 0.1, pull);
  const side = (u: number, y: number) => sideSpot(SIDE_SHIP, u, y);
  const cut1 = side(SIDE_U, 2.2 + 0.6 * Math.sin(t * 0.01)), cut2 = side(SIDE_U - 3.6, 1.6);
  const spots = useMemo(() => {
    // cutters at other ships' faces: on the cut deck edge, and on the mud at the double bottom
    const a = SHIPS[2]!, b = SHIPS[4]!, c = SHIPS[0]!;
    const ua = a.L * (1 - a.cut) - 3.6, ub = b.L * (1 - b.cut) + 4.2, uc = c.L * (1 - c.cut) - 3.4;
    return [
      { p: shipPoint(a, [4, lines(a, ua).top + 0.2, ua + 0.6]), n: [0, -0.2, -1] as V3, feet: shipPoint(a, [4.6, lines(a, ua).top, ua - 0.8]) },
      { p: shipPoint(a, [-7, lines(a, ua).top + 0.2, ua + 0.6]), n: [0, -0.2, -1] as V3, feet: shipPoint(a, [-7.5, lines(a, ua).top, ua - 0.8]) },
      { p: shipPoint(b, [3, 1.6, ub + 0.4]), n: [0, 0, -1] as V3, feet: null as V3 | null },
      { p: shipPoint(c, [-5, lines(c, uc).top + 0.2, uc + 0.5]), n: [0, -0.2, -1] as V3, feet: shipPoint(c, [-5.4, lines(c, uc).top, uc - 0.8]) },
    ];
  }, []);
  // people on the beach: walkers, gangs at the pieces, men at the winches
  const walkers = useMemo(() => Array.from({ length: 22 }, (_, i) => {
    const p = AB.plots[i % AB.plots.length]!;
    const x = p - 30 + R(`wx${i}`) * 50, z = -185 + R(`wz${i}`) * 70;
    return { x, z, yaw: R(`wy${i}`) * TAU, pose: (R(`wp${i}`) < 0.5 ? "walk" : "stand") as Pose, shirt: SHIRTS[i % SHIRTS.length]!, helmet: HELMETS[i % HELMETS.length]! };
  }), []);
  // cut pieces and plates lying on the mud where the cut ships' bows were
  const debris = useMemo(() => {
    const out: { k: string; at: V3; yaw: number; len: number; r: number; paint: string }[] = [];
    [0, 1, 2, 4].forEach((si) => {
      const sp = SHIPS[si]!, uc = sp.L * (1 - sp.cut);
      for (let k = 0; k < 6; k++) {
        const u = uc + 9 + R(`db${si}${k}`) * Math.min(40, sp.L - uc - 8), x = (R(`dx${si}${k}`) - 0.5) * sp.B * 1.4;
        const w = shipPoint(sp, [x, 0, u]);
        const kind = ["shell", "block", "plates"][k % 3]!;
        out.push({ k: kind, at: [w[0], beachY(w[0], w[2]) - (kind === "plates" ? 0 : 0.1), w[2]], yaw: R(`dy${si}${k}`) * 3, len: 7 + R(`dl${si}${k}`) * 6, r: 4 + R(`dr${si}${k}`) * 2.5, paint: k % 2 ? sp.paint : "#7f3427" });
      }
    });
    return out;
  }, []);
  const pieces = useMemo(() => [
    { k: "shell", at: [-60, -168], yaw: 0.4, len: 11, r: 7, arc: 1.1, paint: "#2e3236" },
    { k: "block", at: [-112, -160], yaw: -0.3, len: 10, w: 5, h: 4, paint: "#5b2a25" },
    { k: "shell", at: [-150, -176], yaw: 1.2, len: 9, r: 6, arc: 1.3, paint: "#7f3427" },
    { k: "block", at: [36, -165], yaw: 0.7, len: 8, w: 4, h: 3.5, paint: "#2f3f33" },
    { k: "shell", at: [118, -150], yaw: -0.5, len: 12, r: 8, arc: 1.0, paint: "#2f3f33" },
    { k: "block", at: [205, -172], yaw: 0.2, len: 12, w: 5, h: 5, paint: "#26282b" },
    { k: "shell", at: [240, -140], yaw: 1.4, len: 10, r: 6.5, arc: 1.2, paint: "#7f3427" },
    { k: "block", at: [-245, -168], yaw: -0.8, len: 9, w: 4.5, h: 3.8, paint: "#2e3236" },
    { k: "shell", at: [300, -175], yaw: 0.1, len: 8, r: 5, arc: 1.4, paint: "#3d434a" },
    { k: "block", at: [152, -182], yaw: 1.1, len: 7, w: 3.5, h: 3, paint: "#7f3427" },
    { k: "shell", at: [10, -158], yaw: -1.2, len: 9, r: 6, arc: 1.2, paint: "#7f3427" },
    // round the hero winch
    { k: "shell", at: [-4, -183], yaw: 0.35, len: 8, r: 5.5, arc: 1.25, paint: "#7f3427" },
    { k: "shell", at: [-8, -169], yaw: -0.5, len: 7, r: 4.5, arc: 1.4, paint: "#2b3a4a" },
    { k: "block", at: [-31, -183], yaw: 1.3, len: 8, w: 4, h: 3.4, paint: "#2b3a4a" },
  ], []);
  const stacks = useMemo(() => {
    const out: { at: V3; yaw: number; n: number; w: number; l: number; seed: string }[] = [];
    AB.plots.forEach((p, i) => {
      for (let k = 0; k < 4; k++) {
        const x = p - 38 + k * 10 + R(`stx${i}${k}`) * 4, z = AB.zWall - 25 - R(`stz${i}${k}`) * 70;
        out.push({ at: [x, AB.yYard, z], yaw: (R(`sty${i}${k}`) - 0.5) * 0.4, n: 8 + Math.floor(R(`stn${i}${k}`) * 16), w: 2 + R(`stw${i}${k}`) * 1.2, l: 6 + R(`stl${i}${k}`) * 6, seed: `st${i}${k}` });
      }
      out.push({ at: [p + 34, beachY(p + 34, -186), -186], yaw: 0.2, n: 6 + Math.floor(R(`sb${i}`) * 6), w: 2.2, l: 7, seed: `sb${i}` });
    });
    out.push({ at: [-3, beachY(-3, -192), -192], yaw: 1.4, n: 16, w: 2.4, l: 7.5, seed: "hw1" }, { at: [-25, beachY(-25, -194), -194], yaw: 1.5, n: 11, w: 2.0, l: 6, seed: "hw2" });
    return out;
  }, []);
  return (
    <group>
      <MudFlat tide={tide} />
      <Puddles tide={tide} />
      <BeachSea t={t} tide={tide} />
      <YardWalls />
      {SHIPS.map((sp, i) => <BeachedShip key={sp.seed} sp={sp} glow={i === 2 || i === 0 ? cutting : 0} />)}
      {heroShip && <BeachedShip sp={{ x: HERO.x, bowZ: HERO.bowZ, yaw: 0, L: 190, B: 32, D: 16.5, cut: 0, paint: "#2b3a4a", deck: "#7c3e2e", hatch: "#2e5d8c", band: "#d7a93a", seed: "hero", cranes: true, sup: true }} />}
      {far && FAR_SHIPS.map((sp) => <BeachedShip key={sp.seed} sp={sp} />)}
      {far && <FarLand />}
      {/* yards: sheds, an office, plate stacks, scrap heaps, the crane */}
      {AB.plots.map((p, i) => (
        <group key={p}>
          <TinShed at={[p - 22, AB.yYard, AB.zWall - 64]} yaw={0.02} w={24} d={13} h={7} color={["#b9bcbf", "#a58a6a", "#8aa6c0", "#c4c2b8"][i % 4]!} />
          <TinShed at={[p + 24, AB.yYard, AB.zWall - 108]} w={14} d={9} h={5} color={["#7fa6cf", "#b9bcbf", "#c47a5a", "#a8b8a8"][(i + 1) % 4]!} />
          <ScrapHeap at={[p + 8, AB.yYard, AB.zWall - 30]} seed={`sh${p}`} r={6 + R(`shr${p}`) * 3} />
          <ScrapHeap at={[p - 34, AB.yYard, AB.zWall - 100]} seed={`sj${p}`} r={5 + R(`sjr${p}`) * 3} />
          {p !== 0 && <MobileCrane at={[p + (i % 2 ? 30 : -6), AB.yYard, AB.zWall - 38 - (i % 3) * 9]} yaw={0.4 + i * 1.7} t={t + i * 23} />}
        </group>
      ))}
      <MobileCrane at={[12, AB.yYard, AB.zWall - 40]} yaw={0.6} t={t} />
      <ScrapHeap at={[-23, beachY(-23, -186), -186]} seed="hwscrap" r={3.5} />
      {TRUCKS.map((k, i) => <Truck key={i} at={[k[0], AB.yYard, k[1]]} yaw={k[2]} cab={k[3]} seed={`tr${i}`} />)}
      {stacks.map((s) => <PlateStack key={s.seed} {...s} />)}
      {/* far yards: sheds and stacks along the coast */}
      {far && Array.from({ length: 26 }, (_, i) => {
        const x = (i < 13 ? -1 : 1) * (400 + (i % 13) * 85 + R(`fy${i}`) * 30);
        return <TinShed key={i} at={[x, AB.yYard, AB.zWall - 50 - R(`fz${i}`) * 60]} w={14} d={8} h={5} color={["#8d9094", "#7a5a40", "#5a7a9a"][i % 3]!} />;
      })}
      {/* shore winches on their blocks, one per plot, ropes lying slack down to their ships */}
      {AB.plots.map((p, i) => {
        const x = p === 0 ? HERO_WINCH[0] : p - 14, z = HERO_WINCH[2];
        const at: V3 = [x, beachY(x, z) - 0.4, z];
        return (
          <group key={p}>
            <ShoreWinch at={at} turn={p === 0 ? pull * 9 : R(`wt${i}`) * 3} />
            {p !== 0 && <Tube pts={ropePts([x, at[1] + 1.6, z + 2], [p - 6 + R(`wr${i}`) * 10, beachY(p, -130) + 0.1, -128], 0.1, 30)} r={0.05} material={M.wire()} />}
          </group>
        );
      })}
      {/* the pulled piece, its wire to the winch, the furrow it leaves */}
      <BlockPiece at={piece.at} yaw={piece.yaw} len={11} w={4.6} h={4.2} paint="#2b3a4a" />
      <Tube pts={ropePts(winchTop, shackle, ropeTaut, 40)} r={0.045} material={M.wire()} />
      {legs.map((l, i) => <mesh key={i} matrixAutoUpdate={false} matrix={between(shackle, l, 0.03)} geometry={G.cyl6()} material={M.wire()} castShadow />)}
      <mesh position={shackle} rotation-y={piece.yaw} rotation-x={Math.PI / 2} material={M.paint("#c8a23a", 0.5)} castShadow><torusGeometry args={[0.16, 0.04, 6, 14]} /></mesh>
      <mesh position={[shackle[0], shackle[1] + 0.02, shackle[2]]} rotation-z={Math.PI / 2} material={M.steel()}><cylinderGeometry args={[0.03, 0.03, 0.3, 8]} /></mesh>
      {pull > 0.01 && <Furrow from={PULL.from} to={[piece.at[0], 0, piece.at[2]]} />}
      {debris.map((d, i) => d.k === "shell"
        ? <HullPiece key={`d${i}`} at={d.at} yaw={d.yaw} len={d.len} r={d.r} arc={1.25} paint={d.paint} seed={`dp${i}`} />
        : d.k === "block" ? <BlockPiece key={`d${i}`} at={d.at} yaw={d.yaw} len={d.len} w={d.r} h={d.r * 0.8} paint={d.paint} />
        : <PlateStack key={`d${i}`} at={d.at} yaw={d.yaw} n={10} w={2.3} l={d.len} seed={`ds${i}`} />)}
      {pieces.map((pc, i) => {
        const at: V3 = [pc.at[0]!, beachY(pc.at[0]!, pc.at[1]!) - 0.1, pc.at[1]!];
        return pc.k === "shell"
          ? <HullPiece key={i} at={at} yaw={pc.yaw} len={pc.len} r={pc.r!} arc={pc.arc!} paint={pc.paint} seed={`hp${i}`} />
          : <BlockPiece key={i} at={at} yaw={pc.yaw} len={pc.len} w={pc.w!} h={pc.h!} paint={pc.paint} />;
      })}
      {/* the side-cutting gang: two cutters at the shell, a man minding the hoses, the cylinders */}
      <Worker feet={[cut1.p[0] + cut1.n[0] * 0.95, cut1.ground, cut1.p[2] + cut1.n[2] * 0.95 + 0.3]} pose="cut" tip={cut1.p} shirt="#3f5f8a" helmet="#f1c21b" />
      <Worker feet={[cut2.p[0] + cut2.n[0] * 0.95, cut2.ground, cut2.p[2] + cut2.n[2] * 0.95]} pose="cut" tip={cut2.p} shirt="#8a3b2a" helmet="#ece9e0" />
      <Worker feet={[cut1.p[0] + cut1.n[0] * 3.2, beachY(cut1.p[0] + cut1.n[0] * 3.2, cut1.p[2] + 2.4), cut1.p[2] + 2.4]} yaw={Math.atan2(-cut1.n[0], -cut1.n[2]) + 0.5} pose="stand" shirt="#6b6f72" helmet="#2f6fc0" />
      <Cylinders at={[cut1.p[0] + cut1.n[0] * 4.2, beachY(cut1.p[0] + cut1.n[0] * 4.2, cut1.p[2] - 3), cut1.p[2] - 3]} yaw={0.8} />
      <GasTrolley at={[cut1.p[0] + cut1.n[0] * 2.6, beachY(cut1.p[0] + cut1.n[0] * 2.6, cut1.p[2] + 3.2), cut1.p[2] + 3.2]} yaw={Math.atan2(cut1.n[0], cut1.n[2]) + Math.PI + 0.4} />
      <HoseReel at={[cut1.p[0] + cut1.n[0] * 1.9, beachY(cut1.p[0] + cut1.n[0] * 1.9, cut1.p[2] + 1.6), cut1.p[2] + 1.6]} yaw={Math.atan2(cut1.n[0], cut1.n[2])} />
      <Tube pts={[[cut1.p[0] + cut1.n[0] * 4.0, cut1.ground + 1.3, cut1.p[2] - 3], [cut1.p[0] + cut1.n[0] * 3, cut1.ground + 0.06, cut1.p[2] - 1.5], [cut1.p[0] + cut1.n[0] * 1.6, cut1.ground + 0.06, cut1.p[2] - 0.2], [cut1.p[0] + cut1.n[0] * 0.85, cut1.ground + 1.2, cut1.p[2] + 0.15]]} r={0.025} material={M.hoseRed()} />
      <Tube pts={[[cut1.p[0] + cut1.n[0] * 4.3, cut1.ground + 1.3, cut1.p[2] - 2.6], [cut1.p[0] + cut1.n[0] * 2.4, cut1.ground + 0.06, cut1.p[2] - 2.4], [cut2.p[0] + cut2.n[0] * 1.6, cut2.ground + 0.06, cut2.p[2] + 0.6], [cut2.p[0] + cut2.n[0] * 0.8, cut2.ground + 0.7, cut2.p[2] + 0.2]]} r={0.025} material={M.hoseGreen()} />
      <Kerf sp={SIDE_SHIP} u={SIDE_U} y0={1.0} y1={2.2 + 0.6 * Math.sin(t * 0.01)} glow={cutting} t={t} />
      <Kerf sp={SIDE_SHIP} u={SIDE_U} u1={SIDE_U - 3.6} y0={1.6} y1={1.6} glow={cutting} t={t + 9} />
      <Kerf sp={SIDE_SHIP} u={SIDE_U + 0.05} u1={SIDE_U - 6} y0={3.2} y1={3.2} glow={0} />
      <CutSparks tip={cut1.p} normal={cut1.n} ground={cut1.ground} t={t} on={cutting} seed="c1" />
      <CutSparks tip={cut2.p} normal={cut2.n} ground={cut2.ground} t={t + 11} on={cutting} seed="c2" />
      {/* cutters at the other faces */}
      {spots.map((s, i) => (
        <group key={i}>
          {s.feet ? <Worker feet={s.feet} pose="cut" tip={s.p} shirt={SHIRTS[(i + 3) % SHIRTS.length]} helmet={HELMETS[(i + 2) % HELMETS.length]} />
            : <Worker feet={[s.p[0], beachY(s.p[0], s.p[2] - 1.2), s.p[2] - 1.2]} pose="cut" tip={s.p} shirt="#c9a24a" />}
          <CutSparks tip={s.p} normal={s.n} ground={s.feet ? beachY(s.p[0], s.p[2]) : beachY(s.p[0], s.p[2])} t={t + i * 7} on={cutting} seed={`o${i}`} n={30} />
        </group>
      ))}
      {/* the winch gang and the man at the shackle */}
      <Worker feet={[HERO_WINCH[0] + 3.4, beachY(HERO_WINCH[0] + 3.4, HERO_WINCH[2] + 1), HERO_WINCH[2] + 1]} yaw={Math.PI + 0.3} pose="stand" shirt="#2f3f5f" helmet="#f1c21b" />
      <Worker feet={[HERO_WINCH[0] - 3, beachY(HERO_WINCH[0] - 3, HERO_WINCH[2] + 3), HERO_WINCH[2] + 3]} yaw={0.4} pose="stand" shirt="#d07a2a" helmet="#ece9e0" />
      <Worker feet={[shackle[0] - 1.6, beachY(shackle[0] - 1.6, shackle[2] - 2), shackle[2] - 2]} yaw={piece.yaw + Math.PI + 0.4} pose="walk" t={t} shirt="#4a6b4a" helmet="#e8691f" />
      {walkers.map((w, i) => w.z > edgeZ(w.x, level) - 2 ? null : <Worker key={i} feet={[w.x, beachY(w.x, w.z), w.z]} yaw={w.yaw} pose={w.pose} t={t} phase={i} shirt={w.shirt} helmet={w.helmet} />)}
    </group>
  );
};

/** the kerf: the slit the torch has cut up the shell plate, white-hot at its top while cutting */
const KERF_HOT = [new THREE.Color("#fff6d0"), new THREE.Color("#ffc04a"), new THREE.Color("#ff7a1e"), new THREE.Color("#d8401a"), new THREE.Color("#8a2a12"), new THREE.Color("#3a1a10")];
const kerfColor = (f: number) => { const x = clamp01(f) * (KERF_HOT.length - 1), i = Math.min(KERF_HOT.length - 2, Math.floor(x)); return KERF_HOT[i]!.clone().lerp(KERF_HOT[i + 1]!, x - i); };
/** the kerf: the slit cut through the plate. While cutting, the whole path behind the torch glows, white at the torch
 * through orange to dull red where it has cooled, with beads of slag hanging from it and drops falling */
const Kerf: React.FC<{ sp: ShipSpec; u: number; y0: number; y1: number; glow: number; u1?: number; t?: number }> = ({ sp, u, y0, y1, glow, u1 = u, t = 0 }) => {
  const A = sideSpot(sp, u, y0), Bs = sideSpot(sp, u1, y1);
  const a = A.p, b = Bs.p, n = A.n;
  const off = (p: V3, k: number): V3 => [p[0] + n[0] * k, p[1], p[2] + n[2] * k];
  const along = (f: number): V3 => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  const len = Math.max(0.1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const glowing = useMemo(() => {
    if (glow <= 0) return { mats: [] as Mat4[], cols: [] as THREE.Color[], slag: [] as Mat4[], slagC: [] as THREE.Color[] };
    const N = 16, mats: Mat4[] = [], cols: THREE.Color[] = [], slag: Mat4[] = [], slagC: THREE.Color[] = [];
    // distance behind the torch, in metres, sets the colour: 2.5 m back it has cooled
    for (let i = 0; i < N; i++) {
      const f0 = i / N, f1 = (i + 1) / N, back = (1 - (f0 + f1) / 2) * len;
      mats.push(between(off(along(f0), 0.035), off(along(f1), 0.035), 0.022));
      cols.push(kerfColor(back / 2.5).multiplyScalar(glow));
    }
    const vertical = Math.abs(b[1] - a[1]) > len * 0.5;
    for (let i = 0; i < 14; i++) {
      const f = 1 - R(`kf${u}${y0}${i}`) * Math.min(1, 2.2 / len), p = along(f), back = (1 - f) * len;
      const drop = 0.03 + R(`kd${u}${y0}${i}`) * 0.09;
      const at = vertical ? off([p[0], p[1] - R(`kv${u}${i}`) * 0.2, p[2]], 0.05 + R(`kw${u}${i}`) * 0.03) : off([p[0], p[1] - 0.03 - drop / 2, p[2]], 0.05);
      slag.push(mk(at, [0.022, drop, 0.022]));
      slagC.push(kerfColor(back / 2.5 + 0.15).multiplyScalar(glow));
    }
    // drops falling from just behind the torch
    for (let i = 0; i < 4; i++) {
      const age = ((t * 0.045 + i / 4) % 1);
      const p = along(1 - (0.04 + i * 0.03) / len);
      slag.push(mk(off([p[0], p[1] - 0.05 - age * age * 1.6, p[2]], 0.06 + age * 0.15), [0.018, 0.05, 0.018]));
      slagC.push(kerfColor(0.1 + age * 0.6).multiplyScalar(glow));
    }
    return { mats, cols, slag, slagC };
  }, [a, b, n, glow, len, t, u, y0]);
  return (
    <group>
      <mesh matrixAutoUpdate={false} matrix={between(off(a, 0.008), off(b, 0.008), 0.02)} geometry={G.cyl6()} material={M.burnt()} />
      <mesh matrixAutoUpdate={false} matrix={between(off(a, 0.012), off(b, 0.012), 0.008)} geometry={G.cyl6()} material={M.black()} />
      <Inst geometry={G.cyl6()} material={mat("kerfGlow", () => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }))} mats={glowing.mats} colors={glowing.cols} shadow={false} />
      <Inst geometry={G.sphere()} material={mat("slagGlow", () => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }))} mats={glowing.slag} colors={glowing.slagC} shadow={false} />
      {glow > 0 && <mesh matrixAutoUpdate={false} matrix={between(off(along(1 - Math.min(1, 1.4 / len)), 0.015), off(b, 0.015), 0.14)} geometry={G.cyl6()} material={mat("heat", () => new THREE.MeshBasicMaterial({ color: "#c8703a", transparent: true, opacity: 0.28, toneMapped: false, depthWrite: false }))} />}
    </group>
  );
};

/** a two-wheeled hand trolley with an oxygen and an LPG cylinder chained on, regulators and gauges at the top */
const GasTrolley: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => (
  <group position={at} rotation-y={yaw}>
    <group rotation-x={-0.12}>
      {[-0.32, 0.32].map((x) => <mesh key={x} position={[x, 0.85, -0.2]} material={M.paint("#3a5a7a", 0.5)} castShadow><boxGeometry args={[0.04, 1.7, 0.04]} /></mesh>)}
      <mesh position={[0, 0.06, 0]} material={M.paint("#3a5a7a", 0.5)} castShadow><boxGeometry args={[0.72, 0.04, 0.42]} /></mesh>
      <mesh position={[0, 1.7, -0.25]} rotation-z={Math.PI / 2} material={M.rubber()}><cylinderGeometry args={[0.025, 0.025, 0.8, 8]} /></mesh>
      {[0.55, 1.15].map((y) => <mesh key={y} position={[0, y, 0.02]} rotation-x={Math.PI / 2} material={M.steel()}><torusGeometry args={[0.34, 0.012, 4, 20, Math.PI]} /></mesh>)}
      {([[-0.15, "#1d1d1d", 1.45, 0.11], [0.17, "#b8322a", 0.95, 0.15]] as const).map(([x, c, h, r], i) => (
        <group key={i} position={[x, 0.08, 0.02]}>
          <mesh geometry={G.gasCyl()} scale={[r, h, r]} material={M.paint(c, 0.45)} castShadow />
          <mesh position={[0, h + 0.06, 0]} material={M.brass()}><cylinderGeometry args={[0.03, 0.03, 0.12, 8]} /></mesh>
          <mesh position={[0.05, h + 0.1, 0.03]} rotation-x={Math.PI / 2} material={M.whitePlain()}><cylinderGeometry args={[0.035, 0.035, 0.02, 12]} /></mesh>
        </group>
      ))}
    </group>
    {[-0.4, 0.4].map((x) => <mesh key={x} position={[x, 0.16, -0.1]} rotation-z={Math.PI / 2} material={M.rubber()} castShadow><cylinderGeometry args={[0.16, 0.16, 0.07, 16]} /></mesh>)}
    <mesh position={[0, 0.16, -0.1]} rotation-z={Math.PI / 2} material={M.steel()}><cylinderGeometry args={[0.02, 0.02, 0.86, 8]} /></mesh>
  </group>
);
/** a hose reel on its stand, red (fuel) and green (oxygen) hose wound on the drum */
const HoseReel: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => {
  const wraps = useMemo(() => Array.from({ length: 10 }, (_, i) => mk([-0.18 + i * 0.04, 0.55, 0])), []);
  const cols = useMemo(() => wraps.map((_, i) => new THREE.Color(i % 2 ? "#a8261d" : "#2f6b34")), [wraps]);
  return (
    <group position={at} rotation-y={yaw}>
      {[-0.24, 0.24].map((x) => <mesh key={x} position={[x, 0.55, 0]} rotation-z={Math.PI / 2} material={M.paint("#d0a020", 0.5)} castShadow><cylinderGeometry args={[0.38, 0.38, 0.02, 20]} /></mesh>)}
      <Inst geometry={geo("ab-reelwrap", () => new THREE.TorusGeometry(0.27, 0.022, 6, 20).rotateY(Math.PI / 2))} material={M.paint("#ffffff", 0.7)} mats={wraps} colors={cols} />
      {[-1, 1].map((sd) => [-1, 1].map((f) => <mesh key={`${sd}${f}`} matrixAutoUpdate={false} matrix={between([sd * 0.28, 0.55, 0], [sd * 0.3, 0.02, f * 0.3], 0.02)} geometry={G.cyl6()} material={M.paint("#3a3836", 0.6)} />))}
      <mesh position={[0, 0.55, 0]} rotation-z={Math.PI / 2} material={M.steel()}><cylinderGeometry args={[0.03, 0.03, 0.62, 8]} /></mesh>
    </group>
  );
};

/** the groove a dragged piece leaves in the mud */
const Furrow: React.FC<{ from: V3; to: V3 }> = ({ from, to }) => {
  const g = useMemo(() => {
    const n = 30, w = 2.4;
    const dx = to[0] - from[0], dz = to[2] - from[2], l = Math.hypot(dx, dz) || 1;
    const px = -dz / l, pz = dx / l;
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n, x = from[0] + dx * f, z = from[2] + dz * f;
      for (const s of [-1, 1]) { const xx = x + px * w * s, zz = z + pz * w * s; pos.push(xx, beachY(xx, zz) + 0.04, zz); }
    }
    for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geom.setIndex(idx); geom.computeVertexNormals();
    return geom;
  }, [from, to]);
  return <mesh geometry={g} material={mat("furrow", () => new THREE.MeshStandardMaterial({ color: "#3a2f24", roughness: 0.9, envMapIntensity: 0.3, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetUnits: -6, side: THREE.DoubleSide }))} />;
};
