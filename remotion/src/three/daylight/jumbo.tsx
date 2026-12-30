// A hard-rock tunnel face in drill and blast (NATM), first made for v-20261230-71, in metres: a three-boom drilling
// jumbo at the face of a horseshoe tunnel about 10 m wide, and behind it the fresh tunnel held by its support.
// Modelled from Wikimedia Commons photographs of drilling jumbos and tunnel construction and the New Austrian tunnelling
// method article (looked at, never copied; sizes are typical of a three-boom electro-hydraulic jumbo, not one maker's).
//
// The jumbo (nose to +x): an articulated wheeled carrier (front frame with the boom bracket and two front jacks, a
// steering joint, rear frame with the electric cabinet, the hydraulic power pack under a louvred hood, the cable reel and
// the water-hose reel, rear jacks), four big tyres with lugs on yellow rims, the operator's canopy (posts, falling-object
// roof with its guard bars, windscreen, seat, console with joysticks and a screen, steps and handrail), work lights and
// a beacon; three booms (two side, one top), each a box arm with its lift and swing cylinders, a rotation unit and a feed
// holder, carrying a feed beam with a drifter (rock drill) sliding on it, the hex drill rod through two centralisers to
// the button bit, a rubber-tipped stinger pressed on the face, and the hose bundle looping to the drifter. A shotcrete
// arm (turret, lift cylinder, two-part telescopic boom, concrete hose, nozzle head) stands on the rear frame.
//
// The tunnel: the rock face (irregular, a blast's worth of overbreak) with its drill pattern (cut holes, stoping holes,
// lifters, the contour; undrilled ones are paint marks), the rock walls with the saw-tooth step of every round, rock
// bolts with domed plates and nuts, steel mesh, and the sprayed-concrete lining whose front edge `spray` moves toward the
// face; a ventilation duct, wall lamps and their cable, the wet muck floor with puddles and a few blasted stones; water
// mist at the drilling holes and a hanging haze at the face; the concrete jet from the nozzle.
//
// Axes: the face is at x = 0, the tunnel runs back to -x; floor y = 0; tunnel centreline z = 0. With `cut` (default) the
// tunnel and its rock are drawn for z <= 0 only, as a block of mountain cut along the centreline (its cut faces are rock),
// so the jumbo is seen inside; the face itself is drawn whole and only from the jumbo's side. Every piece is a pure
// function of its props (`t` in seconds); no figure is typed into a picture.
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { paintedIron, dirtMap } from "./materials";
import { rockMaterial } from "./nature";
import { bevelBoxGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const smooth = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- numbers --------------------------------------------------------------------------------------------------------

/** the tunnel's back end (x), the rock block's front (x), its top (y) and its far side (z) */
const X0 = -22, X1 = 1.5, YT = 10, ZB = -6.5;
/** horseshoe: crown arc radius and centre height, side-wall radius (centred across the tunnel) */
const RA = 5, YC = 3.5, RS = 9, ZS = 4;
const A0 = Math.asin(YC / RS);
/** half-profile segments: side wall, arch */
const KW = 12, KA = 36, K = KW + KA;
/** the round length (each blast's step in the walls), the shotcrete front's furthest reach, the mesh's front */
const ROUND = 3.8, SHOT_MAX = -6.0, MESH_TO = -3.6;

export const DJ = {
  /** whole model (cut view): length (x), height (y), depth (z); its footprint centre */
  size: [X1 - X0, YT, 4.35 - ZB] as V3,
  centre: [(X0 + X1) / 2, 0, (4.35 + ZB) / 2] as V3,
  /** tunnel width at the springline, crown height, floor width */
  width: 2 * RA, crown: YC + RA, floor: 2 * (RS * Math.cos(A0) - ZS),
  /** the face plane, the back of the drawn tunnel */
  face: 0, back: X0,
  /** the carrier: front, articulation, rear (x); wheel axles (x); tyre radius */
  carrier: { front: -7.0, art: -12.9, rear: -19.8, axles: [-9.1, -16.6] as [number, number], tyreR: 0.78 },
};

// ---- the horseshoe profile ------------------------------------------------------------------------------------------

type ZY = [number, number];
type PP = { p: ZY; n: ZY; s: number };
/** 2K+1 points from the left floor (z < 0) over the crown (index K) to the right floor, with inward normals and arc length */
const PROF: PP[] = (() => {
  const left: { p: ZY; n: ZY }[] = [];
  for (let i = 0; i < KW; i++) {
    const a = A0 * (1 - i / KW);
    left.push({ p: [ZS - RS * Math.cos(a), YC - RS * Math.sin(a)], n: [Math.cos(a), Math.sin(a)] });
  }
  for (let i = 0; i <= KA; i++) {
    const f = -Math.PI / 2 + (Math.PI / 2) * (i / KA);
    left.push({ p: [RA * Math.sin(f), YC + RA * Math.cos(f)], n: [-Math.sin(f), -Math.cos(f)] });
  }
  const all = [...left, ...left.slice(0, K).reverse().map((q) => ({ p: [-q.p[0], q.p[1]] as ZY, n: [-q.n[0], q.n[1]] as ZY }))];
  let s = 0;
  return all.map((q, i) => { if (i) s += Math.hypot(q.p[0] - all[i - 1]!.p[0], q.p[1] - all[i - 1]!.p[1]); return { ...q, s }; });
})();

const PH = Array.from({ length: 12 }, (_, i) => random(`dj-ph${i}`) * TAU);
const n2 = (a: number, b: number, o = 0) =>
  (Math.sin(a * 1.0 + b * 0.37 + PH[o % 12]!) + Math.sin(a * 0.43 - b * 1.13 + PH[(o + 3) % 12]!) * 0.7 + Math.sin(a * 2.1 + b * 1.7 + PH[(o + 7) % 12]!) * 0.4) / 2.1;
/** overbreak: how far the blasted rock stands outside the design line (m): a step every round, broad lumps, fine relief */
const ob = (k: number, x: number) => {
  const s = PROF[k]!.s;
  return 0.06 + 0.12 * frac((-x + 0.6) / ROUND) + 0.07 * (0.5 + 0.5 * n2(s * 0.9, x * 0.6, 1)) + 0.035 * (0.5 + 0.5 * n2(s * 3.3 + 5, x * 2.4, 5));
};
/** a point `d` inward of the design line at profile index k (negative d = into the rock); world [x, y, z] */
const at = (k: number, x: number, d: number): V3 => { const q = PROF[k]!; return [x, q.p[1] + q.n[1] * d, q.p[0] + q.n[0] * d]; };
const rockAt = (k: number, x: number): V3 => at(k, x, -ob(k, x));
/** the shotcrete's front edge (x) at index k for `spray` */
const shotFront = (k: number, spray: number) => X0 + spray * (SHOT_MAX - X0) + 0.45 * n2(PROF[k]!.s * 1.3, 2.0, 9);
const shotD = (k: number, x: number) => 0.12 - 0.3 * ob(k, x) + 0.015 * n2(PROF[k]!.s * 4, x * 3, 4);
const meshD = (k: number, x: number) => -ob(k, x) + 0.06;

/** the face's boundary loop: the blasted profile at x = 0, then the floor back across */
const FACE_LOOP: ZY[] = (() => {
  const out: ZY[] = PROF.map((_, k) => { const p = rockAt(k, 0); return [p[2], p[1]] as ZY; });
  const zl = out[0]![0], zr = out[out.length - 1]![0];
  for (let i = 1; i < 16; i++) out.push([zr + (zl - zr) * (i / 16), 0]);
  return out;
})();
const FACE_C: ZY = [0, 3.4];
const distToLoop = (z: number, y: number) => {
  let d = 1e9;
  for (let i = 0; i < FACE_LOOP.length; i++) {
    const a = FACE_LOOP[i]!, b = FACE_LOOP[(i + 1) % FACE_LOOP.length]!;
    const ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey || 1;
    const u = clamp01(((z - a[0]) * ex + (y - a[1]) * ey) / l2);
    d = Math.min(d, Math.hypot(z - a[0] - ex * u, y - a[1] - ey * u));
  }
  return d;
};
/** the face's x at (z, y): hollows and humps of a blasted face, flat where it meets the walls */
export const faceX = (z: number, y: number) =>
  (0.11 * Math.sin(1.3 * z + 0.7 * y + PH[2]!) + 0.07 * Math.sin(2.9 * z - 1.9 * y + PH[4]!) + 0.045 * Math.sin(5.3 * y + 3.1 * z + PH[6]!) + 0.06) * smooth(0, 0.9, distToLoop(z, y));

// ---- the drill pattern ----------------------------------------------------------------------------------------------

type Hole = { z: number; y: number; r: number; kind: "cut" | "relief" | "stope" | "lift" | "contour" };
const inside = (z: number, y: number, inset: number) => {
  if (y < inset) return false;
  if (y >= YC) return Math.hypot(z, y - YC) <= RA - inset;
  const half = Math.sqrt(Math.max(0, RS * RS - (y - YC) ** 2)) - ZS;
  return Math.abs(z) <= half - inset;
};
const CUT: ZY = [0.55, 2.45];
/** every hole of the round, in the order they are drilled */
export const DJ_HOLES: Hole[] = (() => {
  const h: Hole[] = [];
  for (const [dz, dy] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) h.push({ z: CUT[0] + dz!, y: CUT[1] + dy!, r: 0.052, kind: "relief" });
  for (const [s, rot] of [[0.24, 0], [0.48, Math.PI / 4], [0.85, 0]] as const) for (let i = 0; i < 4; i++) {
    const a = rot + (i * Math.PI) / 2 + Math.PI / 4;
    h.push({ z: CUT[0] + Math.cos(a) * s, y: CUT[1] + Math.sin(a) * s, r: 0.024, kind: "cut" });
  }
  const st: Hole[] = [];
  for (let y = 1.1; y < 8.0; y += 1.1) for (let z = -4.6; z <= 4.6; z += 1.15) {
    const zz = z + (Math.round(y / 1.1) % 2 ? 0.57 : 0) + 0.06 * n2(z * 3, y * 3, 2);
    if (inside(zz, y, 0.95) && Math.hypot(zz - CUT[0], y - CUT[1]) > 1.4) st.push({ z: zz, y, r: 0.024, kind: "stope" });
  }
  st.sort((a, b) => a.y - b.y || a.z - b.z);
  const lift: Hole[] = [];
  for (let z = -3.9; z <= 3.95; z += 0.78) lift.push({ z, y: 0.32, r: 0.026, kind: "lift" });
  const total = PROF[PROF.length - 1]!.s;
  for (let s = 0.9; s < total - 0.9; s += 0.42) {
    let k = 0; while (k < PROF.length - 2 && PROF[k + 1]!.s < s) k++;
    const q = PROF[k]!, u = (s - q.s) / ((PROF[k + 1]!.s - q.s) || 1), q2 = PROF[k + 1]!;
    const z = q.p[0] + (q2.p[0] - q.p[0]) * u + q.n[0] * 0.28, y = q.p[1] + (q2.p[1] - q.p[1]) * u + q.n[1] * 0.28;
    if (y > 0.7) h.push({ z, y, r: 0.026, kind: "contour" });
  }
  h.push(...lift, ...st);
  return h;
})();
const nearestHole = (z: number, y: number) => {
  let best = 0, d = 1e9;
  DJ_HOLES.forEach((h, i) => { if (h.kind === "relief") return; const e = Math.hypot(h.z - z, h.y - y); if (e < d) { d = e; best = i; } });
  return best;
};
/** the three booms: their root on the carrier's bracket and the hole each is drilling */
const BOOMS = [
  { root: [-7.35, 1.55, -0.72] as V3, hole: nearestHole(-2.7, 2.9), off: 0.0 },
  { root: [-7.35, 1.55, 0.72] as V3, hole: nearestHole(2.6, 2.1), off: 0.37 },
  { root: [-7.55, 2.85, 0.0] as V3, hole: nearestHole(0.9, 5.7), off: 0.71 },
];

// ---- textures and materials -----------------------------------------------------------------------------------------

const _tex = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], srgb = true) {
  const k = `${key}|${repeat.join("x")}`;
  const hit = _tex.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  _tex.set(k, t);
  return t;
}
/** welded mesh: 4 x 4 squares of wire per tile (a tile is 0.6 m), a doubled wire at the sheet laps; transparent between */
const meshTex = () => canvasTex("djmesh", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  for (let i = 0; i <= 4; i++) {
    const p = i * 128;
    for (const dir of [0, 1]) {
      g.strokeStyle = random(`mw${i}${dir}`) > 0.85 ? "#a8927c" : "#d2d5d6"; g.lineWidth = 11;
      g.beginPath(); if (dir) { g.moveTo(0, p); g.lineTo(512, p); } else { g.moveTo(p, 0); g.lineTo(p, 512); } g.stroke();
    }
  }
  g.strokeStyle = "#c6c9ca"; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 20); g.lineTo(512, 20); g.stroke();
  for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(150,140,125,0.9)"; const x = Math.round(random(`mx${i}`) * 4) * 128, y = random(`my${i}`) * 512; g.fillRect(x - 4, y, 8, 4 + random(`ml${i}`) * 30); }
}, [1, 1]);
/** hazard stripes for the bracket's edge and the bumpers */
const hazardTex = () => canvasTex("djhz", 512, 64, (g) => {
  g.fillStyle = "#f0bf14"; g.fillRect(0, 0, 512, 64); g.fillStyle = "#1c1c1c";
  for (let x = -64; x < 576; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, 64); g.fill(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = "rgba(80,70,60,0.4)"; g.fillRect(random(`dh${i}`) * 512, random(`dy${i}`) * 64, 3, 2); }
});
/** louvres of the power-pack hood */
const louvreTex = () => canvasTex("djlv", 256, 256, (g) => {
  g.fillStyle = "#2a2b2c"; g.fillRect(0, 0, 256, 256);
  for (let y = 8; y < 256; y += 22) { const gr = g.createLinearGradient(0, y, 0, y + 14); gr.addColorStop(0, "#d9a417"); gr.addColorStop(1, "#7d5c0c"); g.fillStyle = gr; g.fillRect(10, y, 236, 14); }
});
/** the console screen: a dark display with the drill plan drawn as dots (no words or figures) */
const screenTex = () => canvasTex("djscr", 256, 160, (g) => {
  g.fillStyle = "#06131b"; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#47c3e6"; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 150); g.lineTo(40, 80); g.arc(128, 80, 88, Math.PI, 0); g.lineTo(216, 150); g.stroke();
  for (let i = 0; i < 60; i++) { const a = random(`sc${i}`) * Math.PI, r = random(`sr${i}`) * 80; g.fillStyle = i % 3 ? "#7ef08a" : "#f0d34a"; g.beginPath(); g.arc(128 + Math.cos(a) * r, 140 - Math.sin(a) * r * 0.9, 3, 0, TAU); g.fill(); }
});
/** a fabric vent duct: yellow with a darker seam band and grime */
const ductTex = () => canvasTex("djduct", 512, 256, (g) => {
  g.fillStyle = "#e2b928"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#b88d18"; g.fillRect(0, 118, 512, 18);
  for (let i = 0; i < 70; i++) { const x = random(`du${i}`) * 512, y = random(`dv${i}`) * 256, r = 20 + random(`dr${i}`) * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(70,60,40,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}, [4, 1]);

/** tunnel mud splashed up the lower body (transparent decal) */
const splatTex = () => canvasTex("djsplat", 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  const gr = g.createLinearGradient(0, 256, 0, 120); gr.addColorStop(0, "rgba(95,82,68,0.75)"); gr.addColorStop(1, "rgba(95,82,68,0)"); g.fillStyle = gr; g.fillRect(0, 120, 1024, 136);
  for (let i = 0; i < 360; i++) { const x = random(`sp${i}`) * 1024, y = 256 - Math.pow(random(`sq${i}`), 2.2) * 256, r = 3 + random(`sr${i}`) * 20; g.fillStyle = `rgba(${90 + Math.floor(random(`sc${i}`) * 30)},80,66,${0.35 + random(`so${i}`) * 0.5})`; g.beginPath(); g.ellipse(x, y, r, r * 0.6, random(`sa${i}`) * 3, 0, TAU); g.fill(); }
});
function paint(color: string, seed: string, rough = 0.5) {
  return finish(new THREE.MeshStandardMaterial({ map: paintedIron(color, seed), roughness: rough, metalness: 0.25 }), "paint");
}
let _m: ReturnType<typeof mats> | null = null;
function mats() {
  return {
    yellow: paint("#e6ac17", "djy", 0.45),
    yellowDark: paint("#b98710", "djyd", 0.5),
    grey: paint("#3d4043", "djg", 0.55),
    cabinet: paint("#8e9397", "djc", 0.5),
    chassis: finish(new THREE.MeshStandardMaterial({ color: "#222325", roughness: 0.65, metalness: 0.4 }), "metal"),
    feed: finish(new THREE.MeshStandardMaterial({ color: "#a3a8ad", roughness: 0.42, metalness: 0.85 }), "brushed"),
    drifter: paint("#2b2d30", "djdr", 0.45),
    drifterRed: paint("#b3271d", "djrd", 0.4),
    rod: finish(new THREE.MeshStandardMaterial({ color: "#4a4744", roughness: 0.4, metalness: 0.9 }), "metal"),
    bit: finish(new THREE.MeshStandardMaterial({ color: "#8b8f93", roughness: 0.3, metalness: 1 }), "metal"),
    carbide: finish(new THREE.MeshStandardMaterial({ color: "#d8dadc", roughness: 0.2, metalness: 1 }), "metal"),
    chrome: finish(new THREE.MeshStandardMaterial({ color: "#dfe2e5", roughness: 0.12, metalness: 1 }), "chrome"),
    steel: finish(new THREE.MeshStandardMaterial({ color: "#8c9196", roughness: 0.35, metalness: 0.9 }), "metal"),
    plate: finish(new THREE.MeshStandardMaterial({ color: "#c6c9cb", roughness: 0.35, metalness: 0.75, emissive: "#3a3b3c" }), "metal"),
    tyre: finish(new THREE.MeshStandardMaterial({ color: "#1f1f21", roughness: 0.9 }), "rubber"),
    hose: finish(new THREE.MeshStandardMaterial({ color: "#191919", roughness: 0.7 }), "rubber"),
    cable: finish(new THREE.MeshStandardMaterial({ color: "#c95a17", roughness: 0.6 }), "rubber"),
    water: finish(new THREE.MeshStandardMaterial({ color: "#2b5a9c", roughness: 0.55 }), "rubber"),
    rubber: finish(new THREE.MeshStandardMaterial({ color: "#262626", roughness: 0.95 }), "rubber"),
    glass: new THREE.MeshPhysicalMaterial({ color: "#a9c2cf", roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false }),
    seat: new THREE.MeshStandardMaterial({ color: "#2e2e30", roughness: 0.85 }),
    knob: finish(new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.35 }), "plastic"),
    redKnob: finish(new THREE.MeshStandardMaterial({ color: "#c42a1e", roughness: 0.4 }), "plastic"),
    screen: new THREE.MeshStandardMaterial({ map: screenTex(), emissive: "#ffffff", emissiveMap: screenTex(), emissiveIntensity: 0.8, roughness: 0.2 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#fff8e6", emissive: "#fff1cc", emissiveIntensity: 1.6, roughness: 0.1 }),
    amber: new THREE.MeshStandardMaterial({ color: "#f39a12", emissive: "#a85a00", emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.9 }),
    redLens: new THREE.MeshStandardMaterial({ color: "#c0221a", emissive: "#5a0805", emissiveIntensity: 0.7, roughness: 0.2 }),
    hazard: new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }),
    louvre: new THREE.MeshStandardMaterial({ map: louvreTex(), roughness: 0.55, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }),
    splat: new THREE.MeshStandardMaterial({ map: splatTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 }),
    seam: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.8 }),
    rock: rockMaterial({ tint: "#6f675d", scale: 3.5, cracks: 0.7, dust: 0.35, bump: 1.3, seed: 3, side: THREE.DoubleSide }),
    rockCut: rockMaterial({ tint: "#857e74", scale: 5, cracks: 0.6, dust: 0.5, bump: 1, seed: 7, side: THREE.DoubleSide }),
    face: rockMaterial({ tint: "#857d72", scale: 2.2, cracks: 0.8, dust: 0.1, bump: 1.6, wet: 0.12, seed: 11 }),
    shot: rockMaterial({ tint: "#8f918f", scale: 0.9, cracks: 0.05, dust: 0.2, bump: 1.8, seed: 5, side: THREE.DoubleSide }),
    stone: rockMaterial({ tint: "#6f6a63", scale: 0.4, cracks: 0.5, dust: 0.3, seed: 13, space: "object" }),
    wire: new THREE.MeshStandardMaterial({ map: meshTex(), alphaTest: 0.35, roughness: 0.5, metalness: 0.35, emissive: "#55585a", side: THREE.DoubleSide }),
    floor: new THREE.MeshStandardMaterial({ map: dirtMap([5, 2]), color: "#6f6a64", roughness: 0.85 }),
    puddle: new THREE.MeshStandardMaterial({ color: "#33302c", roughness: 0.45, metalness: 0.0, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }),
    holeDark: new THREE.MeshBasicMaterial({ color: "#0b0a09", polygonOffset: true, polygonOffsetFactor: -4 }),
    flour: new THREE.MeshStandardMaterial({ color: "#3a3631", roughness: 1, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
    mark: new THREE.MeshStandardMaterial({ color: "#f05a1a", roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 }),
    duct: new THREE.MeshStandardMaterial({ map: ductTex(), roughness: 0.85, side: THREE.DoubleSide }),
    mist: new THREE.MeshStandardMaterial({ color: "#e9ecee", roughness: 1, transparent: true, opacity: 0.1, depthWrite: false }),
    haze: new THREE.MeshStandardMaterial({ color: "#d6d4cf", roughness: 1, transparent: true, opacity: 0.03, depthWrite: false }),
    slurry: new THREE.MeshStandardMaterial({ color: "#a29d94", roughness: 0.9 }),
    jet: new THREE.MeshStandardMaterial({ color: "#a8a49b", roughness: 1, transparent: true, opacity: 0.3, depthWrite: false }),
  };
}
const useM = () => useMemo(() => (_m ??= mats()), []);

/** a soft round puff for dust and mist (alpha falls off to nothing at the edge) */
const softTex = () => canvasTex("djsoft", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(0.7, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
type Puff = { p: V3; s: number; o: number };
/** soft camera-facing puffs, each with its own fading opacity; no depth writes, so they never hide what is behind */
const Puffs: React.FC<{ puffs: Puff[]; color: string }> = ({ puffs, color }) => (
  <group>
    {puffs.filter((q) => q.o > 0.003).map((q, i) => (
      <sprite key={i} position={q.p} scale={[q.s, q.s, q.s]} renderOrder={5}>
        <spriteMaterial map={softTex()} color={color} transparent opacity={q.o} depthWrite={false} fog />
      </sprite>
    ))}
  </group>
);

// ---- small helpers --------------------------------------------------------------------------------------------------

type M4 = THREE.Matrix4;
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean }> = ({ mats: ms, material, children, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = ms.length; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, ms.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};
const v3 = (a: V3) => new THREE.Vector3(...a);
const m4 = (p: V3, q: THREE.Quaternion = new THREE.Quaternion(), s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(v3(p), q, v3(s));
const qE = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const UP = new THREE.Vector3(0, 1, 0);
const XAX = new THREE.Vector3(1, 0, 0);
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** a round bar from a to b */
const Bar: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number; spin?: number }> = ({ a, b, r, material, seg = 12, spin = 0 }) => {
  const va = v3(a), vb = v3(b), d = vb.clone().sub(va), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(UP, spin));
  return <mesh position={va.add(vb).multiplyScalar(0.5)} quaternion={q} material={material} castShadow><cylinderGeometry args={[r, r, len, seg]} /></mesh>;
};
/** a hydraulic cylinder from its base a to its rod eye b */
const Ram: React.FC<{ a: V3; b: V3; r: number; barrel: number; paintM: THREE.Material; rodM: THREE.Material }> = ({ a, b, r, barrel, paintM, rodM }) => {
  const va = v3(a), vb = v3(b), dir = vb.clone().sub(va), L = dir.length(); dir.normalize();
  const bl = Math.min(barrel, L - 0.05);
  const e = va.clone().addScaledVector(dir, bl).toArray() as V3;
  const g = va.clone().addScaledVector(dir, bl - 0.07).toArray() as V3;
  return (
    <group>
      <Bar a={a} b={e} r={r} material={paintM} seg={16} />
      <Bar a={g} b={e} r={r * 1.14} material={paintM} seg={16} />
      <Bar a={e} b={b} r={r * 0.55} material={rodM} seg={12} />
      <mesh position={a} material={paintM}><sphereGeometry args={[r * 1.1, 12, 8]} /></mesh>
      <mesh position={b} material={paintM}><sphereGeometry args={[r * 0.8, 12, 8]} /></mesh>
    </group>
  );
};
/** a flexible hose along a smooth curve through `pts` */
const Hose: React.FC<{ pts: V3[]; r: number; material: THREE.Material; seg?: number }> = ({ pts, r, material, seg = 40 }) => {
  const key = pts.map((p) => p.map((v) => v.toFixed(3)).join(",")).join(";");
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal"), seg, r, 8, false), [key, r, seg]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={material} castShadow />;
};
const _bb = new Map<string, THREE.BufferGeometry>();
const bbGeo = (s: V3, r?: number) => { const k = `${s.map((v) => v.toFixed(3)).join(",")}|${r ?? ""}`; let g = _bb.get(k); if (!g) { g = bevelBoxGeometry(s, r); _bb.set(k, g); } return g; };
const BBox: React.FC<{ s: V3; p: V3; m: THREE.Material; r?: number; rot?: V3; q?: THREE.Quaternion; shadow?: boolean }> = ({ s, p, m, r, rot, q, shadow = true }) => (
  <mesh geometry={bbGeo(s, r)} position={p} rotation={q ? undefined : (rot ?? [0, 0, 0])} quaternion={q} material={m} castShadow={shadow} receiveShadow />
);
/** a bevelled box beam from a to b (its length along a-b), `w` wide and `h` tall, kept upright */
const Beam: React.FC<{ a: V3; b: V3; w: number; h: number; m: THREE.Material; r?: number }> = ({ a, b, w, h, m, r }) => {
  const d = v3(b).sub(v3(a)); const L = d.length(); d.normalize();
  const side = new THREE.Vector3().crossVectors(d, UP); if (side.lengthSq() < 1e-6) side.set(0, 0, 1); side.normalize();
  const up = new THREE.Vector3().crossVectors(side, d).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, up, side));
  return <BBox s={[L, h, w]} p={lerp3(a, b, 0.5)} m={m} r={r} q={q} />;
};
const _geo: Record<string, THREE.BufferGeometry> = {};
const geo = (k: string, make: () => THREE.BufferGeometry) => (_geo[k] ??= make());
const lathe = (pts: [number, number][], seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

/** turn a geometry's triangles so its normals point along `want` at vertex `vi` */
function orient(g: THREE.BufferGeometry, vi: number, want: THREE.Vector3) {
  g.computeVertexNormals();
  const n = new THREE.Vector3().fromBufferAttribute(g.getAttribute("normal") as THREE.BufferAttribute, vi);
  if (n.dot(want) < 0) {
    const idx = g.getIndex()!; const a = idx.array as Uint32Array;
    for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]!; a[i + 1] = a[i + 2]!; a[i + 2] = t; }
    idx.needsUpdate = true; g.computeVertexNormals();
  }
  return g;
}
/** a grid surface from rows of points (cols x rows), optional uv */
function gridGeo(pts: V3[][], uv?: [number, number][][]) {
  const C = pts.length, R = pts[0]!.length;
  const pos = new Float32Array(C * R * 3), uvs = new Float32Array(C * R * 2), idx: number[] = [];
  pts.forEach((col, c) => col.forEach((p, r) => { pos.set(p, (c * R + r) * 3); if (uv) uvs.set(uv[c]![r]!, (c * R + r) * 2); }));
  for (let c = 0; c < C - 1; c++) for (let r = 0; r < R - 1; r++) { const a = c * R + r, b = a + R; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  return g;
}
const inward = (k: number) => new THREE.Vector3(0, PROF[k]!.n[1], PROF[k]!.n[0]);

// ---- the tunnel -----------------------------------------------------------------------------------------------------

const kRange = (cut: boolean) => Array.from({ length: (cut ? K : 2 * K) + 1 }, (_, k) => k);

/** the blasted rock walls, the cut block of mountain around them (cut view), the floor, the vent duct and lamps */
const TunnelRock: React.FC<{ cut: boolean }> = ({ cut }) => {
  const M = useM();
  const walls = useMemo(() => {
    const ks = kRange(cut), xs = Array.from({ length: 95 }, (_, i) => X0 + (0 - X0) * (i / 94));
    return orient(gridGeo(ks.map((k) => xs.map((x) => rockAt(k, x)))), 40 * 95 + 50, inward(40));
  }, [cut]);
  const block = useMemo(() => {
    if (!cut) return null;
    // the z = 0 cut: rock above the crown along the tunnel, and the whole height ahead of the face
    const s = new THREE.Shape();
    s.moveTo(X1, 0); s.lineTo(X1, YT); s.lineTo(X0, YT);
    for (let i = 0; i <= 40; i++) { const x = X0 + (0 - X0) * (i / 40); s.lineTo(x, rockAt(K, x)[1]); }
    const yc = rockAt(K, 0)[1];
    for (let i = 1; i <= 12; i++) { const y = yc * (1 - i / 12); s.lineTo(faceX(0, y), y); }
    const cutG = new THREE.ShapeGeometry(s);
    // the back cap at X0 (facing -x): rock around the half horseshoe
    const b = new THREE.Shape();
    b.moveTo(0, YT); b.lineTo(ZB, YT); b.lineTo(ZB, 0);
    for (let k = 0; k <= K; k++) { const p = rockAt(k, X0); b.lineTo(p[2], p[1]); }
    const backG = new THREE.ShapeGeometry(b); backG.rotateY(-Math.PI / 2); backG.translate(X0, 0, 0);
    return { cutG, backG };
  }, [cut]);
  const stones = useMemo(() => Array.from({ length: 46 }, (_, i) => {
    const z = -4 + random(`st${i}`) * 8, x = -0.2 - Math.pow(random(`sx${i}`), 1.6) * 3.2, s = 0.06 + Math.pow(random(`ss${i}`), 2) * 0.26;
    return m4([x, s * 0.35, z], qE(random(`sa${i}`) * 3, random(`sb${i}`) * 3, random(`sc${i}`) * 3), [s, s * 0.7, s * 1.1]);
  }), []);
  const puddles = useMemo(() => [[-3.4, 1.6, 1.4, 0.6], [-7.2, -2.6, 1.8, 0.7], [-12.5, 2.4, 2.2, 0.8], [-17.8, -1.4, 1.5, 0.5], [-20.4, 0.9, 1.2, 0.6]]
    .map(([x, z, a, c], i) => m4([x!, 0.032, z!], qE(-Math.PI / 2, 0, random(`pd${i}`) * 3), [a! * 0.6, c! * 0.6, 1])), []);
  // vent duct: a fabric tube with wire rings, hung under the left crown, open toward the face
  const DUCT = { z: -3.05, y: 6.25, r: 0.6, from: X0, to: -13.2 };
  const ductG = useMemo(() => {
    const L = DUCT.to - DUCT.from, pts: [number, number][] = [];
    for (let i = 0; i <= 90; i++) { const u = i / 90; pts.push([DUCT.r * (1 - 0.025 * Math.pow(Math.sin(u * L * Math.PI / 0.75), 2)), u * L]); }
    const g = lathe(pts, 28); g.rotateZ(-Math.PI / 2); return g;
  }, []);
  const hangers = useMemo(() => { const out: M4[] = []; for (let x = DUCT.from + 0.7; x < DUCT.to; x += 1.5) out.push(m4([x, DUCT.y + DUCT.r + 0.35, DUCT.z])); return out; }, []);
  const lamps = useMemo(() => { const out: V3[] = []; for (let x = X0 + 2; x < -3; x += 6) out.push(add3(rockAt(10, x), [0, 0, 0.06])); return out; }, []);
  return (
    <group>
      <mesh geometry={walls} material={M.rock} receiveShadow castShadow />
      {block && <>
        <mesh geometry={block.cutG} material={M.rockCut} receiveShadow />
        <mesh geometry={block.backG} material={M.rockCut} receiveShadow />
        <mesh position={[(X0 + X1) / 2, YT, ZB / 2]} rotation-x={-Math.PI / 2} material={M.rockCut} receiveShadow><planeGeometry args={[X1 - X0, -ZB, 1, 1]} /></mesh>
        <mesh position={[X1, YT / 2, ZB / 2]} rotation-y={Math.PI / 2} material={M.rockCut} receiveShadow><planeGeometry args={[-ZB, YT, 1, 1]} /></mesh>
        <mesh position={[(X0 + X1) / 2, YT / 2, ZB]} material={M.rockCut}><planeGeometry args={[X1 - X0, YT, 1, 1]} /></mesh>
      </>}
      {/* the muck floor, its puddles and the stones the last blast left */}
      <mesh position={[(X0 + 0.3) / 2, -0.1, 0]} material={M.floor} receiveShadow><boxGeometry args={[-X0 + 0.3, 0.26, DJ.floor + 0.2]} /></mesh>
      <Inst mats={puddles} material={M.puddle} shadow={false}><circleGeometry args={[1, 24]} /></Inst>
      <Inst mats={stones} material={M.stone}><dodecahedronGeometry args={[1, 0]} /></Inst>
      {/* vent duct, its rings and hangers on a messenger wire */}
      <mesh geometry={ductG} position={[DUCT.from, DUCT.y, DUCT.z]} material={M.duct} castShadow receiveShadow />
      <mesh position={[DUCT.to, DUCT.y, DUCT.z]} rotation-y={Math.PI / 2} material={M.steel}><torusGeometry args={[DUCT.r, 0.025, 6, 32]} /></mesh>
      <Inst mats={hangers} material={M.steel} shadow={false}><cylinderGeometry args={[0.008, 0.008, 0.7, 4]} /></Inst>
      <Bar a={[DUCT.from, DUCT.y + DUCT.r + 0.7, DUCT.z]} b={[DUCT.to + 0.3, DUCT.y + DUCT.r + 0.7, DUCT.z]} r={0.012} material={M.steel} seg={5} />
      {/* wall lamps and their cable */}
      {lamps.map((p, i) => (
        <group key={i} position={p}>
          <BBox s={[0.5, 0.14, 0.12]} p={[0, 0, 0.06]} m={M.grey} r={0.03} />
          <mesh position={[0, -0.04, 0.125]} material={M.lamp}><boxGeometry args={[0.42, 0.05, 0.01]} /></mesh>
        </group>
      ))}
      <Hose pts={lamps.map((p) => add3(p, [0, 0.16, 0.02]))} r={0.018} material={M.hose} seg={60} />
    </group>
  );
};

/** rock bolts, steel mesh and the sprayed concrete (its front at `spray`) */
const Support: React.FC<{ cut: boolean; spray: number }> = ({ cut, spray }) => {
  const M = useM();
  const ks = kRange(cut);
  const wire = useMemo(() => {
    const xs = Array.from({ length: 95 }, (_, i) => X0 + (0 - X0) * (i / 94)).filter((x) => x <= MESH_TO);
    return orient(gridGeo(ks.map((k) => xs.map((x) => at(k, x, meshD(k, x)))), ks.map((k) => xs.map((x) => [PROF[k]!.s / 0.6, x / 0.6] as [number, number]))), 30 * xs.length + 5, inward(30));
  }, [cut]);
  const sp = Math.round(clamp01(spray) * 200) / 200;
  const shot = useMemo(() => {
    if (sp <= 0) return null;
    const I = 40;
    const cols = ks.map((k) => {
      const xe = shotFront(k, sp), col: V3[] = [];
      for (let i = 0; i < I; i++) { const x = X0 + (xe - X0) * (i / (I - 1)); col.push(at(k, x, shotD(k, x))); }
      col.push(at(k, xe + 0.05, shotD(k, xe) - 0.03), at(k, xe + 0.09, -ob(k, xe + 0.09) + 0.004));
      return col;
    });
    const g = orient(gridGeo(cols), 20 * (I + 2) + 10, inward(20));
    // the end at X0: the sprayed layer's thickness between the rock and its face
    const end = orient(gridGeo(ks.map((k) => [rockAt(k, X0 + 0.001), at(k, X0 + 0.001, shotD(k, X0))])), 20 * 2, new THREE.Vector3(-1, 0, 0));
    return { g, end };
  }, [sp, cut]);
  useEffect(() => () => { shot?.g.dispose(); shot?.end.dispose(); }, [shot]);
  const bolts = useMemo(() => {
    const plates: M4[] = [], nuts: M4[] = [], tails: M4[] = [];
    for (let j = 0, xb = -2.6; xb > X0 + 0.5; j++, xb -= 1.4) {
      for (let k = 2 + (j % 2) * 3; k <= ks[ks.length - 1]! - 1; k += 6) {
        if (PROF[k]!.p[1] < 1.1) continue;
        const x = xb + 0.08 * n2(k, j, 3);
        const d = sp > 0 && x < shotFront(k, sp) - 0.1 ? shotD(k, x) + 0.004 : x < MESH_TO ? meshD(k, x) + 0.012 : -ob(k, x) + 0.01;
        const p = at(k, x, d), n = inward(k);
        const q = new THREE.Quaternion().setFromUnitVectors(UP, n).multiply(new THREE.Quaternion().setFromAxisAngle(UP, random(`bq${j}${k}`) * 1.5));
        plates.push(new THREE.Matrix4().compose(v3(p), q, new THREE.Vector3(1, 1, 1)));
        nuts.push(new THREE.Matrix4().compose(v3(p).addScaledVector(n, 0.085), q, new THREE.Vector3(1, 1, 1)));
        tails.push(new THREE.Matrix4().compose(v3(p).addScaledVector(n, 0.14), q, new THREE.Vector3(1, 1, 1)));
      }
    }
    return { plates, nuts, tails };
  }, [sp, cut]);
  const plateG = geo("plate", () => lathe([[0.0, 0.06], [0.05, 0.057], [0.09, 0.045], [0.13, 0.024], [0.172, 0.008], [0.177, 0.0], [0.0, 0.0]], 4).rotateY(Math.PI / 4));
  return (
    <group>
      <mesh geometry={wire} material={M.wire} castShadow />
      {shot && <>
        <mesh geometry={shot.g} material={M.shot} castShadow receiveShadow />
        <mesh geometry={shot.end} material={M.shot} />
      </>}
      <Inst mats={bolts.plates} material={M.plate}><primitive object={plateG} attach="geometry" /></Inst>
      <Inst mats={bolts.nuts} material={M.steel} shadow={false}><cylinderGeometry args={[0.055, 0.055, 0.055, 6]} /></Inst>
      <Inst mats={bolts.tails} material={M.plate} shadow={false}><cylinderGeometry args={[0.02, 0.02, 0.1, 8]} /></Inst>
    </group>
  );
};

/** the rock face, its drill pattern (`drill` 0..1 of the round drilled), the mist at the face */
const Face: React.FC<{ drill: number; t: number; busy: number[] }> = ({ drill, t, busy }) => {
  const M = useM();
  const face = useMemo(() => {
    const J = 18;
    const cols = FACE_LOOP.map(([z, y]) => Array.from({ length: J + 1 }, (_, j) => {
      const u = j / J, zz = FACE_C[0] + (z - FACE_C[0]) * u, yy = FACE_C[1] + (y - FACE_C[1]) * u;
      return [faceX(zz, yy), yy, zz] as V3;
    }));
    cols.push(cols[0]!);
    return orient(gridGeo(cols), 5, new THREE.Vector3(-1, 0, 0));
  }, []);
  const n = Math.floor(clamp01(drill) * DJ_HOLES.length + 1e-6);
  const holes = useMemo(() => {
    const dark: M4[] = [], ring: M4[] = [], streak: M4[] = [], marks: M4[] = [];
    const q = qE(0, -Math.PI / 2, 0);
    DJ_HOLES.forEach((h, i) => {
      const x = faceX(h.z, h.y);
      const done = h.kind === "relief" || i < n || busy.includes(i);
      if (done) {
        dark.push(m4([x - 0.004, h.y, h.z], q, [h.r * 1.7, h.r * 1.7, 1]));
        if (h.kind !== "relief") {
          ring.push(m4([x - 0.003, h.y, h.z], q, [h.r * 3.2, h.r * 3.0, 1]));
          const l = 0.03 + random(`hs${i}`) * 0.08;
          streak.push(m4([x - 0.003, h.y - l / 2 - h.r, h.z + 0.01 * (random(`hz${i}`) - 0.5)], q, [h.r * 1.1, l, 1]));
        }
      } else marks.push(m4([x - 0.003, h.y, h.z], q, [0.055, 0.055, 1]));
    });
    return { dark, ring, streak, marks };
  }, [n, busy.join(",")]);
  // hanging haze in the last metres before the face
  const haze = Array.from({ length: 0 }, (_, i) => {
    const x = -0.5 - random(`hx${i}`) * 3.0, y = 0.8 + random(`hy${i}`) * 6.0, z = -4 + random(`hzz${i}`) * 4.6;
    const s = 0.5 + random(`hs${i}`) * 0.7, w = 0.3 * Math.sin(t * 0.25 + i);
    return { p: [x + w * 0.4, y + w, z + w * 0.6] as V3, s: s * 4.0, o: 0.05 + 0.02 * Math.sin(t * 0.4 + i * 1.7) };
  }).filter((q) => inside(q.p[2], q.p[1], 0.6));
  return (
    <group>
      <mesh geometry={face} material={M.face} receiveShadow />
      <Inst mats={holes.streak} material={M.flour} shadow={false}><planeGeometry args={[1, 1]} /></Inst>
      <Inst mats={holes.ring} material={M.flour} shadow={false}><circleGeometry args={[1, 16]} /></Inst>
      <Inst mats={holes.dark} material={M.holeDark} shadow={false}><circleGeometry args={[1, 16]} /></Inst>
      <Inst mats={holes.marks} material={M.mark} shadow={false}><circleGeometry args={[1, 10]} /></Inst>
      <Puffs puffs={haze} color="#cfccc5" />
    </group>
  );
};

// ---- the jumbo ------------------------------------------------------------------------------------------------------

const TR = DJ.carrier.tyreR;
const tyreGeo = () => geo("djtyre", () => lathe([[0.44, -0.29], [0.58, -0.3], [0.7, -0.28], [TR - 0.01, -0.22], [TR, -0.13], [TR, 0.13], [TR - 0.01, 0.22], [0.7, 0.28], [0.58, 0.3], [0.44, 0.29], [0.44, -0.29]], 40));
const rimGeo = () => geo("djrim", () => lathe([[0.001, 0.22], [0.14, 0.22], [0.18, 0.19], [0.32, 0.14], [0.43, 0.12], [0.45, 0.27], [0.47, 0.28], [0.47, -0.28], [0.43, -0.27], [0.42, 0.07], [0.2, 0.11], [0.001, 0.13]], 32));

/** a big loader tyre (chevron lugs) on a yellow rim; axle along z, `side` ±1 outward */
const Wheel: React.FC<{ at: V3; side: 1 | -1 }> = ({ at: p, side }) => {
  const M = useM();
  const lugs = useMemo(() => {
    const out: M4[] = [];
    for (let j = 0; j < 26; j++) {
      const a = (j / 26) * TAU;
      for (const k of [-1, 1]) out.push(m4([Math.cos(a) * (TR + 0.015), k * 0.11, Math.sin(a) * (TR + 0.015)], qE(0, -a + k * 0.35, 0), [0.07, 0.2, 0.13]));
    }
    return out;
  }, []);
  const nuts = useMemo(() => Array.from({ length: 12 }, (_, j) => m4([Math.cos((j / 12) * TAU) * 0.17, 0, Math.sin((j / 12) * TAU) * 0.17])), []);
  return (
    <group position={p} rotation-x={side * Math.PI / 2}>
      <mesh geometry={tyreGeo()} material={M.tyre} castShadow receiveShadow />
      <Inst mats={lugs} material={M.tyre}><boxGeometry args={[1, 1, 1]} /></Inst>
      <mesh geometry={rimGeo()} material={M.yellow} castShadow />
      <group position={[0, 0.2, 0]}>
        <mesh material={M.steel}><cylinderGeometry args={[0.2, 0.22, 0.05, 24]} /></mesh>
        <Inst mats={nuts} material={M.chrome} shadow={false}><cylinderGeometry args={[0.022, 0.022, 0.08, 6]} /></Inst>
        <mesh position={[0, 0.04, 0]} material={M.grey}><cylinderGeometry args={[0.08, 0.1, 0.07, 16]} /></mesh>
      </group>
    </group>
  );
};

/** a fender over a wheel: a quarter-and-a-bit ring extruded across */
const fenderGeo = () => geo("djfender", () => {
  const s = new THREE.Shape();
  s.absarc(0, 0, TR + 0.16, 0.15, Math.PI - 0.15, false); s.absarc(0, 0, TR + 0.1, Math.PI - 0.15, 0.15, true);
  return new THREE.ExtrudeGeometry(s, { depth: 0.68, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -0.31);
});

/** a work light: a housing with fins and a glowing lens, facing +x unless turned */
const WorkLight: React.FC<{ p: V3; rot?: V3 }> = ({ p, rot = [0, 0, 0] }) => {
  const M = useM();
  return (
    <group position={p} rotation={rot}>
      <BBox s={[0.12, 0.2, 0.26]} p={[0, 0, 0]} m={M.grey} r={0.025} />
      <mesh position={[0.062, 0, 0]} rotation-y={Math.PI / 2} material={M.lamp}><planeGeometry args={[0.22, 0.16]} /></mesh>
      {[-0.08, -0.03, 0.02, 0.07].map((z) => <mesh key={z} position={[-0.07, 0, z]} material={M.grey}><boxGeometry args={[0.03, 0.17, 0.012]} /></mesh>)}
      <mesh position={[-0.02, -0.14, 0]} material={M.grey}><boxGeometry args={[0.05, 0.08, 0.05]} /></mesh>
    </group>
  );
};

/** the carrier: frames, wheels, bracket, jacks, canopy, power pack, reels, lights */
const Carrier: React.FC = () => {
  const M = useM();
  const C = DJ.carrier;
  const guard = useMemo(() => Array.from({ length: 9 }, (_, i) => m4([-12.3 + i * 0.27, 3.6, 0])), []);
  const cableWraps = useMemo(() => Array.from({ length: 14 }, (_, i) => m4([0, 0, -0.72 + i * 0.111], qE(0, 0, i * 0.4))), []);
  return (
    <group>
      {/* front frame: main box beam, side skirts, the boom bracket with its hazard edge */}
      <BBox s={[C.front - C.art, 0.72, 1.5]} p={[(C.front + C.art) / 2, 1.18, 0]} m={M.yellow} r={0.06} />
      <BBox s={[C.front - C.art - 0.4, 0.22, 2.7]} p={[(C.front + C.art) / 2 - 0.2, 1.62, 0]} m={M.yellowDark} r={0.04} />
      <BBox s={[0.75, 1.65, 2.5]} p={[-7.42, 1.85, 0]} m={M.yellow} r={0.08} />
      <mesh position={[-7.04, 1.2, 0]} rotation-y={Math.PI / 2} material={M.hazard}><planeGeometry args={[2.3, 0.22]} /></mesh>
      <BBox s={[0.9, 0.55, 1.0]} p={[-7.6, 2.75, 0]} m={M.yellowDark} r={0.06} />
      {/* front jacks down on their pads */}
      {[-1.32, 1.32].map((z) => (
        <group key={z}>
          <BBox s={[0.5, 0.75, 0.42]} p={[-7.65, 1.5, z * 1.08]} m={M.yellow} r={0.05} />
          <mesh position={[-7.65, 1.5, z * 1.08 + Math.sign(z) * 0.215]} material={M.hazard}><planeGeometry args={[0.44, 0.18]} /></mesh>
          <Ram a={[-7.65, 1.3, z * 1.08]} b={[-7.65, 0.16, z * 1.08]} r={0.12} barrel={0.45} paintM={M.yellowDark} rodM={M.chrome} />
          <mesh position={[-7.65, 0.06, z * 1.08]} material={M.grey}><cylinderGeometry args={[0.3, 0.34, 0.1, 20]} /></mesh>
        </group>
      ))}
      {/* mud on the lower body */}
      {[-1, 1].map((sd) => [[(C.front + C.art) / 2, 5.6, 0.756], [(C.art + C.rear) / 2, 6.6, 0.806]].map(([x, l, hz]) => (
        <group key={`mud${sd}${x}`}>
          <mesh position={[x!, 1.15, sd * hz!]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[l!, 0.72]} /></mesh>
          <mesh position={[x!, 1.62, sd * 1.356]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[l! - 0.4, 0.22]} /></mesh>
        </group>
      )))}
      {[-1, 1].map((sd) => <mesh key={`cm${sd}`} position={[-14.2, 2.0, sd * 1.18]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[2.0, 0.5]} /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={`hm${sd}`} position={[-16.4, 2.0, sd * 1.205]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[2.3, 0.5]} /></mesh>)}
      <mesh position={[-7.03, 1.35, 0]} rotation-y={Math.PI / 2} material={M.splat}><planeGeometry args={[2.5, 0.9]} /></mesh>
      <mesh position={[C.rear - 0.07, 1.0, 0]} rotation-y={-Math.PI / 2} material={M.splat}><planeGeometry args={[2.7, 0.5]} /></mesh>
      {/* wheels, fenders */}
      {C.axles.map((x) => [-1, 1].map((sd) => (
        <group key={`${x}${sd}`}>
          <Wheel at={[x, TR, sd * 1.3]} side={sd as 1 | -1} />
          <mesh geometry={fenderGeo()} position={[x, TR, sd * 1.3]} material={M.yellow} castShadow />
        </group>
      )))}
      {C.axles.map((x) => <BBox key={`ax${x}`} s={[0.36, 0.3, 2.2]} p={[x, TR, 0]} m={M.chassis} r={0.05} />)}
      {/* articulation joint and steering cylinders */}
      <mesh position={[C.art, 1.2, 0]} material={M.chassis}><cylinderGeometry args={[0.24, 0.24, 1.3, 20]} /></mesh>
      {[0.62, 1.78].map((y) => <BBox key={y} s={[0.9, 0.12, 0.9]} p={[C.art + 0.25, y, 0]} m={M.yellowDark} r={0.03} />)}
      {[0.86, 1.54].map((y) => <BBox key={`l${y}`} s={[0.9, 0.12, 0.8]} p={[C.art - 0.25, y, 0]} m={M.yellow} r={0.03} />)}
      {[0.6, 1.8].map((y) => <mesh key={`c${y}`} position={[C.art, y + 0.08, 0]} material={M.steel}><cylinderGeometry args={[0.15, 0.15, 0.06, 6]} /></mesh>)}
      {[-0.55, 0.55].map((z) => <Ram key={z} a={[C.art + 0.75, 1.0, z]} b={[C.art - 0.7, 1.0, z * 1.1]} r={0.06} barrel={0.75} paintM={M.yellowDark} rodM={M.chrome} />)}
      {/* operator canopy: deck, posts, roof with guard bars, glass, seat, console, steps, handrail */}
      <BBox s={[2.5, 0.12, 2.3]} p={[-11.15, 1.79, 0]} m={M.grey} r={0.03} />
      {([[-10.0, -1.05], [-10.0, 1.05], [-12.3, -1.05], [-12.3, 1.05]] as [number, number][]).map(([x, z]) => <BBox key={`${x}${z}`} s={[0.15, 1.72, 0.15]} p={[x, 2.71, z]} m={M.yellow} r={0.03} />)}
      <BBox s={[2.65, 0.12, 2.45]} p={[-11.15, 3.5, 0]} m={M.yellow} r={0.04} />
      <Inst mats={guard} material={M.grey}><boxGeometry args={[0.05, 0.05, 2.3]} /></Inst>
      <mesh position={[-9.98, 2.75, 0]} rotation-y={Math.PI / 2} material={M.glass}><planeGeometry args={[2.0, 1.5]} /></mesh>
      <mesh position={[-11.15, 2.75, -1.06]} material={M.glass}><planeGeometry args={[2.2, 1.5]} /></mesh>
      <BBox s={[0.55, 0.12, 0.55]} p={[-11.5, 2.32, 0.2]} m={M.seat} r={0.04} />
      <BBox s={[0.14, 0.65, 0.55]} p={[-11.8, 2.68, 0.2]} m={M.seat} r={0.05} rot={[0, 0, 0.12]} />
      <mesh position={[-11.5, 2.07, 0.2]} material={M.grey}><cylinderGeometry args={[0.06, 0.08, 0.4, 12]} /></mesh>
      {[-0.22, 0.62].map((z) => (
        <group key={z}>
          <BBox s={[0.5, 0.5, 0.18]} p={[-11.25, 2.12, z]} m={M.grey} r={0.03} />
          <Bar a={[-11.15, 2.38, z]} b={[-11.1, 2.6, z]} r={0.012} material={M.chrome} seg={8} />
          <mesh position={[-11.1, 2.63, z]} material={M.knob}><sphereGeometry args={[0.035, 12, 8]} /></mesh>
          <mesh position={[-11.32, 2.4, z]} material={M.redKnob}><cylinderGeometry args={[0.02, 0.02, 0.03, 10]} /></mesh>
        </group>
      ))}
      <BBox s={[0.06, 0.3, 0.42]} p={[-10.4, 2.6, 0.2]} m={M.grey} r={0.015} rot={[0, 0, 0.25]} />
      <mesh position={[-10.43, 2.6, 0.2]} rotation={[0, -Math.PI / 2, -0.25]} material={M.screen}><planeGeometry args={[0.36, 0.24]} /></mesh>
      {[0.55, 1.0, 1.42].map((y, i) => <BBox key={y} s={[0.5, 0.05, 0.28]} p={[-11.6 + i * 0.05, y, 1.42]} m={M.grey} r={0.01} />)}
      <Hose pts={[[-11.9, 1.85, 1.2], [-11.9, 2.6, 1.15], [-11.6, 3.0, 1.12], [-11.0, 3.05, 1.12]]} r={0.022} material={M.yellow} />
      <WorkLight p={[-9.95, 3.68, -0.75]} /><WorkLight p={[-9.95, 3.68, 0.75]} /><WorkLight p={[-9.95, 3.68, 0]} />
      <WorkLight p={[-12.4, 3.68, 0.9]} rot={[0, Math.PI, 0]} />
      <WorkLight p={[-7.0, 2.9, -1.05]} /><WorkLight p={[-7.0, 2.9, 1.05]} />
      <mesh position={[-12.0, 3.65, -0.9]} material={M.amber}><cylinderGeometry args={[0.07, 0.08, 0.17, 16]} /></mesh>
      {/* rear frame: main beam, electric cabinet, power-pack hood with louvres, exhaust, reels, bumper, jacks, lamps */}
      <BBox s={[C.art - C.rear - 0.3, 0.78, 1.6]} p={[(C.art + C.rear) / 2 - 0.15, 1.2, 0]} m={M.yellow} r={0.06} />
      <BBox s={[C.art - C.rear - 0.6, 0.2, 2.6]} p={[(C.art + C.rear) / 2 - 0.2, 1.68, 0]} m={M.yellowDark} r={0.04} />
      <BBox s={[2.0, 1.15, 2.35]} p={[-14.2, 2.36, 0]} m={M.cabinet} r={0.05} />
      {[-14.7, -14.2, -13.7].map((x) => <mesh key={x} position={[x, 2.36, 1.178]} material={M.seam}><boxGeometry args={[0.012, 1.0, 0.004]} /></mesh>)}
      {[-14.45, -13.95, -14.95].map((x) => <mesh key={`h${x}`} position={[x, 2.4, 1.19]} material={M.chrome}><boxGeometry args={[0.03, 0.14, 0.02]} /></mesh>)}
      <BBox s={[2.3, 1.0, 2.4]} p={[-16.4, 2.28, 0]} m={M.yellow} r={0.07} />
      <mesh position={[-16.4, 2.25, 1.205]} material={M.louvre}><planeGeometry args={[1.6, 0.7]} /></mesh>
      <mesh position={[-17.556, 2.25, 0]} rotation-y={-Math.PI / 2} material={M.louvre}><planeGeometry args={[1.8, 0.7]} /></mesh>
      <Bar a={[-15.5, 2.7, -1.0]} b={[-15.5, 3.55, -1.0]} r={0.07} material={M.steel} seg={14} />
      <BBox s={[0.35, 0.5, 0.35]} p={[-15.5, 3.2, -1.0]} m={M.grey} r={0.04} />
      {/* cable reel (power) at the rear, water-hose reel on the hood */}
      <group position={[-18.75, 2.05, 0]}>
        <mesh rotation-x={Math.PI / 2} material={M.grey}><cylinderGeometry args={[0.4, 0.4, 1.5, 24]} /></mesh>
        <mesh rotation-x={Math.PI / 2} material={M.cable}><cylinderGeometry args={[0.74, 0.74, 1.46, 40]} /></mesh>
        <Inst mats={cableWraps} material={M.cable}><torusGeometry args={[0.745, 0.05, 6, 40]} /></Inst>
        {[-0.78, 0.78].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh rotation-x={Math.PI / 2} material={M.yellow} castShadow><cylinderGeometry args={[0.92, 0.92, 0.05, 40]} /></mesh>
            {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.cos((i / 6) * TAU) * 0.6, Math.sin((i / 6) * TAU) * 0.6, z > 0 ? 0.03 : -0.03]} material={M.seam}><circleGeometry args={[0.12, 14]} /></mesh>)}
            <mesh position={[0, 0, z > 0 ? 0.05 : -0.05]} rotation-x={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.13, 0.13, 0.08, 16]} /></mesh>
          </group>
        ))}
        {[-0.92, 0.92].map((z) => <BBox key={z} s={[0.3, 0.9, 0.1]} p={[0, -0.55, z]} m={M.yellowDark} r={0.02} />)}
      </group>
      <group position={[-16.95, 3.25, 0.25]}>
        <mesh rotation-x={Math.PI / 2} material={M.water}><cylinderGeometry args={[0.4, 0.4, 0.95, 32]} /></mesh>
        {[-0.5, 0.5].map((z) => <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2} material={M.grey} castShadow><cylinderGeometry args={[0.55, 0.55, 0.04, 32]} /></mesh>)}
        {[-0.55, 0.55].map((z) => <BBox key={`s${z}`} s={[0.2, 0.6, 0.06]} p={[0, -0.3, z]} m={M.grey} r={0.02} />)}
      </group>
      <BBox s={[0.2, 0.35, 2.7]} p={[C.rear + 0.05, 0.95, 0]} m={M.yellow} r={0.04} />
      <mesh position={[C.rear - 0.052, 0.95, 0]} rotation-y={-Math.PI / 2} material={M.hazard}><planeGeometry args={[2.6, 0.3]} /></mesh>
      {[-1.1, 1.1].map((z) => <mesh key={z} position={[C.rear - 0.06, 1.3, z]} rotation-y={-Math.PI / 2} material={M.redLens}><circleGeometry args={[0.07, 16]} /></mesh>)}
      {[-1.25, 1.25].map((z) => (
        <group key={`rj${z}`}>
          <BBox s={[0.45, 0.5, 0.4]} p={[-19.3, 1.2, z * 1.1]} m={M.yellow} r={0.05} />
          <Ram a={[-19.3, 1.1, z * 1.1]} b={[-19.3, 0.16, z * 1.1]} r={0.11} barrel={0.4} paintM={M.yellowDark} rodM={M.chrome} />
          <mesh position={[-19.3, 0.06, z * 1.1]} material={M.grey}><cylinderGeometry args={[0.28, 0.32, 0.1, 20]} /></mesh>
        </group>
      ))}
      <WorkLight p={[C.rear - 0.05, 2.0, 1.15]} rot={[0, Math.PI, 0]} />
      {/* the power cable from the reel back along the floor to the last junction, the water hose beside it */}
      <Hose pts={[[-18.75, 1.32, 0.3], [-19.5, 0.6, 0.45], [-20.2, 0.1, 0.7], [-21.0, 0.06, 1.1], [X0 + 0.02, 0.06, 1.3]]} r={0.045} material={M.cable} />
      <Hose pts={[[-16.95, 2.85, 0.75], [-17.8, 2.0, 1.25], [-18.6, 0.6, 1.5], [-20.0, 0.06, 1.75], [X0 + 0.02, 0.05, 1.9]]} r={0.03} material={M.water} />
    </group>
  );
};

/** where the rod axis of boom `b` is, and the face x there */
const boomTarget = (b: number) => { const h = DJ_HOLES[BOOMS[b]!.hole]!; return { z: h.z, y: h.y, fx: faceX(h.z, h.y) }; };
/** 0..1 of the drifter's stroke for boom `b` at time t: feeding in, pulling back, a short pause */
const strokeAt = (b: number, t: number) => {
  const ph = frac(t / 7 + BOOMS[b]!.off);
  return { p: ph < 0.78 ? ph / 0.78 : ph < 0.95 ? 1 - (ph - 0.78) / 0.17 : 0, drilling: ph < 0.78 };
};

const FEED = 6.0, ROD = 4.6, STROKE = 4.2;
/** one boom: arm and cylinders from its root, the rotation unit, the feed with its drifter, rod, bit, stinger, hoses */
const Boom: React.FC<{ b: number; t: number }> = ({ b, t }) => {
  const M = useM();
  const { root } = BOOMS[b]!;
  const tg = boomTarget(b);
  const xF = tg.fx - 0.03;
  const axis = (x: number, dy = 0): V3 => [x, tg.y + dy, tg.z];
  const head: V3 = axis(xF - 3.9, -0.58);
  const { p, drilling } = strokeAt(b, t);
  const tip = xF - 0.35 + p * STROKE;
  const dFront = tip - ROD;
  const spin = t * 14;
  const dir = v3(head).sub(v3(root)).normalize();
  const along = (u: number, off: V3 = [0, 0, 0]): V3 => add3(lerp3(root, head, u), off);
  const sideZ = Math.sign(root[2]) || 1;
  const visEnd = Math.min(tip, tg.fx);
  return (
    <group>
      {/* the boom: root knuckle, main arm, telescopic inner, lift and swing cylinders */}
      <mesh position={add3(root, [-0.15, 0, 0])} rotation-z={Math.PI / 2} material={M.grey}><cylinderGeometry args={[0.34, 0.34, 0.22, 24]} /></mesh>
      <mesh position={root} material={M.yellowDark}><cylinderGeometry args={[0.22, 0.22, 0.62, 18]} /></mesh>
      {[-0.3, 0.3].map((dy) => <mesh key={dy} position={add3(root, [0, dy, 0])} material={M.steel}><cylinderGeometry args={[0.25, 0.25, 0.05, 6]} /></mesh>)}
      <Beam a={root} b={along(0.62)} w={0.32} h={0.36} m={M.yellow} r={0.04} />
      <Beam a={along(0.58)} b={head} w={0.25} h={0.28} m={M.yellowDark} r={0.03} />
      <BBox s={[0.12, 0.38, 0.36]} p={along(0.6)} m={M.yellow} r={0.02} q={new THREE.Quaternion().setFromUnitVectors(XAX, dir)} />
      <Ram a={add3(root, [0.25, -0.5, 0])} b={along(0.5, [0, -0.2, 0])} r={0.075} barrel={1.2} paintM={M.yellowDark} rodM={M.chrome} />
      <Ram a={add3(root, [0.2, 0.05, -sideZ * 0.35])} b={along(0.35, [0, 0.05, -sideZ * 0.18])} r={0.055} barrel={0.6} paintM={M.yellowDark} rodM={M.chrome} />
      {/* rotation unit and feed holder */}
      <mesh position={head} rotation-z={Math.PI / 2} material={M.grey}><cylinderGeometry args={[0.17, 0.17, 0.5, 20]} /></mesh>
      <BBox s={[0.55, 0.22, 0.3]} p={axis(xF - 3.9, -0.38)} m={M.yellow} r={0.03} />
      <Ram a={axis(xF - 3.7, -0.46)} b={axis(xF - 5.2, -0.3)} r={0.045} barrel={0.5} paintM={M.yellowDark} rodM={M.chrome} />
      {/* the feed beam: aluminium profile, rails, front and middle centralisers, stinger, rear hose guide */}
      <BBox s={[FEED, 0.16, 0.2]} p={axis(xF - FEED / 2, -0.22)} m={M.feed} r={0.025} />
      {[-0.11, 0.11].map((dz) => <mesh key={dz} position={[xF - FEED / 2, tg.y - 0.135, tg.z + dz]} material={M.steel}><boxGeometry args={[FEED - 0.1, 0.025, 0.025]} /></mesh>)}
      <BBox s={[0.24, 0.4, 0.38]} p={axis(xF - 0.25, -0.08)} m={M.yellow} r={0.04} />
      <mesh position={axis(xF - 0.25, 0)} rotation-y={Math.PI / 2} material={M.rubber}><torusGeometry args={[0.05, 0.02, 8, 16]} /></mesh>
      <BBox s={[0.14, 0.26, 0.26]} p={axis(Math.max(xF - 2.6, dFront + 0.15), -0.07)} m={M.yellow} r={0.03} />
      <mesh position={axis(xF - 0.03, -0.18)} rotation-z={Math.PI / 2} material={M.rubber}><cylinderGeometry args={[0.07, 0.09, 0.06, 16]} /></mesh>
      <Bar a={axis(xF - 0.06, -0.18)} b={axis(xF - 0.5, -0.18)} r={0.04} material={M.chrome} seg={12} />
      <BBox s={[0.3, 0.3, 0.25]} p={axis(xF - FEED + 0.1, -0.05)} m={M.feed} r={0.03} />
      {/* the drifter: slide cradle, body, red covers, accumulator, shank */}
      <group position={axis(dFront - 0.45)}>
        <BBox s={[1.05, 0.07, 0.3]} p={[0, -0.14, 0]} m={M.steel} r={0.01} />
        <BBox s={[0.95, 0.3, 0.28]} p={[0, 0.02, 0]} m={M.drifterRed} r={0.05} />
        <BBox s={[0.62, 0.24, 0.05]} p={[-0.08, 0.03, 0.16]} m={M.drifterRed} r={0.015} />
        <BBox s={[0.62, 0.24, 0.05]} p={[-0.08, 0.03, -0.16]} m={M.drifterRed} r={0.015} />
        <BBox s={[0.3, 0.06, 0.24]} p={[0.3, 0.2, 0]} m={M.drifterRed} r={0.015} />
        <mesh position={[-0.1, 0.23, 0]} rotation-z={Math.PI / 2} material={M.drifter}><cylinderGeometry args={[0.08, 0.08, 0.46, 16]} /></mesh>
        <mesh position={[-0.52, 0.03, 0]} rotation-z={Math.PI / 2} material={M.drifterRed}><cylinderGeometry args={[0.1, 0.12, 0.12, 16]} /></mesh>
        {[-0.3, -0.18].map((x) => <mesh key={x} position={[x, 0.15, 0.05]} material={M.steel}><cylinderGeometry args={[0.025, 0.025, 0.08, 8]} /></mesh>)}
      </group>
      <Bar a={axis(dFront - 0.02)} b={axis(dFront + 0.2)} r={0.045} material={M.steel} seg={6} spin={spin} />
      {/* the hex drill rod (spinning), its coupling sleeve, and the button bit while it is out of the hole */}
      {visEnd > dFront + 0.21 && <Bar a={axis(dFront + 0.2)} b={axis(visEnd)} r={0.022} material={M.rod} seg={6} spin={spin} />}
      <Bar a={axis(dFront + 0.2)} b={axis(dFront + 0.34)} r={0.034} material={M.bit} seg={10} spin={spin} />
      {tip < tg.fx - 0.01 && (
        <group position={axis(tip - 0.06)} rotation-z={-Math.PI / 2}>
          <mesh material={M.bit}><cylinderGeometry args={[0.024, 0.026, 0.09, 14]} /></mesh>
          <mesh position={[0, 0.06, 0]} material={M.bit}><cylinderGeometry args={[0.024, 0.032, 0.04, 14]} /></mesh>
          {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={i ? [Math.cos(i + spin) * 0.019, 0.082, Math.sin(i + spin) * 0.019] : [0, 0.082, 0]} material={M.carbide}><sphereGeometry args={[0.007, 6, 5]} /></mesh>)}
        </group>
      )}
      {/* hoses: bundle along the arm, the loop over the feed to the drifter */}
      <Hose pts={[add3(root, [-0.3, 0.3, 0]), along(0.3, [0, 0.28, 0]), along(0.7, [0, 0.25, 0]), add3(head, [0.1, 0.2, 0])]} r={0.035} material={M.hose} />
      <Hose pts={[add3(head, [0.1, 0.2, 0.05]), axis(xF - 3.6, 0.35), axis((xF - 3.6 + dFront - 0.6) / 2, 0.75), axis(dFront - 0.6, 0.25)]} r={0.03} material={M.hose} />
      <Hose pts={[add3(head, [0.1, 0.2, -0.05]), axis(xF - 3.8, 0.4), axis((xF - 3.8 + dFront - 0.75) / 2, 0.68), axis(dFront - 0.75, 0.22)]} r={0.022} material={M.water} />
      {drilling && <FlushMist at={[tg.fx - 0.02, tg.y, tg.z]} t={t} seed={b} />}
    </group>
  );
};

/** water and rock flour blowing back out of a hole while it is drilled */
const FlushMist: React.FC<{ at: V3; t: number; seed: number }> = ({ at: p, t, seed }) => {
  const M = useM();
  const ms = Array.from({ length: 6 }, (_, i) => {
    const age = frac(t / 1.4 + i / 6 + seed * 0.21);
    const a = random(`fm${seed}${i}`) * TAU, sp = 0.3 + random(`fs${seed}${i}`) * 0.5;
    return { p: [p[0] - 0.05 - age * 0.9, p[1] + Math.sin(a) * sp * age - age * age * 0.25, p[2] + Math.cos(a) * sp * age] as V3, s: 0.4 + age * 1.4, o: 0.07 * Math.sin(Math.PI * Math.min(1, age * 1.2)) * (1 - age) };
  });
  return <Puffs puffs={ms} color="#eef0f1" />;
};

/** the shotcrete arm on the rear frame, aimed at the sprayed layer's front edge, and its jet */
const ShotcreteArm: React.FC<{ spray: number; t: number }> = ({ spray, t }) => {
  const M = useM();
  const KS = 30;
  const live = spray > 0.005 && spray < 0.995;
  const xe = shotFront(KS, Math.max(spray, 0.3));
  const wob = live ? 0.28 : 0;
  const hit = at(KS, xe + 0.25 + wob * Math.cos(t * 2.4), shotD(KS, xe) + wob * 0.6 * Math.sin(t * 2.4));
  const n = inward(KS);
  const nozzle: V3 = spray > 0.005 ? [hit[0] - 0.6, hit[1] + n.y * 1.7, hit[2] + n.z * 1.7] : [-11.0, 4.3, -0.8];
  const base: V3 = [-15.7, 3.15, -0.62];
  const elbow: V3 = [(base[0] + nozzle[0]) / 2 - 0.4, Math.max(base[1], nozzle[1]) + 0.9, (base[2] + nozzle[2]) / 2 + 0.2];
  const toHit = v3(hit).sub(v3(nozzle)).normalize();
  const back: V3 = v3(nozzle).addScaledVector(toHit, -0.45).toArray() as V3;
  const qn = new THREE.Quaternion().setFromUnitVectors(UP, toHit);
  const L = v3(hit).distanceTo(v3(nozzle));
  const drops = live ? Array.from({ length: 40 }, (_, i) => {
    const u = frac(t * 2.2 + i / 40), a = random(`jd${i}`) * TAU, rr = u * 0.28 * random(`jr${i}`);
    const c = v3(nozzle).addScaledVector(toHit, u * L);
    const side = new THREE.Vector3().crossVectors(toHit, UP).normalize(), up = new THREE.Vector3().crossVectors(side, toHit);
    c.addScaledVector(side, Math.cos(a) * rr).addScaledVector(up, Math.sin(a) * rr);
    const s = 0.02 + random(`js${i}`) * 0.025;
    return m4(c.toArray() as V3, new THREE.Quaternion(), [s, s, s]);
  }) : [];
  const rebound = live ? Array.from({ length: 10 }, (_, i) => {
    const age = frac(t / 1.6 + i / 10), a = random(`rb${i}`) * TAU;
    return { p: add3(hit, [-age * 0.5 + Math.cos(a) * age * 0.4, -age * 0.5, Math.sin(a) * age * 0.4 + n.z * 0.2]), s: 0.4 + age * 1.4, o: 0.12 * (1 - age) };
  }) : [];
  return (
    <group>
      {/* turret on the hood, the lower boom with its lift cylinder, the telescopic upper boom */}
      <mesh position={[base[0], 2.95, base[2]]} material={M.grey}><cylinderGeometry args={[0.32, 0.36, 0.28, 24]} /></mesh>
      <BBox s={[0.5, 0.35, 0.45]} p={base} m={M.yellowDark} r={0.05} />
      <Beam a={base} b={elbow} w={0.26} h={0.3} m={M.yellow} r={0.03} />
      <Ram a={add3(base, [0.35, -0.15, 0])} b={lerp3(base, elbow, 0.55)} r={0.07} barrel={1.0} paintM={M.yellowDark} rodM={M.chrome} />
      <mesh position={elbow} rotation-x={Math.PI / 2} material={M.grey}><cylinderGeometry args={[0.16, 0.16, 0.36, 16]} /></mesh>
      <Beam a={elbow} b={lerp3(elbow, back, 0.6)} w={0.22} h={0.24} m={M.yellow} r={0.03} />
      <Beam a={lerp3(elbow, back, 0.55)} b={back} w={0.16} h={0.17} m={M.feed} r={0.02} />
      {/* the nozzle head: wrist, bent pipe, rubber nozzle */}
      <mesh position={back} material={M.grey}><sphereGeometry args={[0.13, 14, 10]} /></mesh>
      <group position={lerp3(back, nozzle, 0.5)} quaternion={qn}>
        <mesh material={M.steel}><cylinderGeometry args={[0.055, 0.065, 0.45, 14]} /></mesh>
        <mesh position={[0, 0.25, 0]} material={M.rubber}><cylinderGeometry args={[0.045, 0.06, 0.12, 14]} /></mesh>
        <mesh position={[0, -0.12, 0]} rotation-x={Math.PI / 2} material={M.steel}><torusGeometry args={[0.075, 0.018, 6, 16]} /></mesh>
      </group>
      {/* concrete hose from the deck up the boom to the nozzle; accelerator line */}
      <Hose pts={[[-17.2, 2.85, -1.0], add3(base, [-0.3, 0.3, -0.25]), add3(elbow, [0, 0.25, -0.2]), add3(back, [-0.15, 0.18, 0.0])]} r={0.055} material={M.hose} />
      <Hose pts={[add3(base, [0.0, 0.25, 0.25]), add3(elbow, [0.05, 0.22, 0.2]), add3(back, [-0.1, 0.12, 0.1])]} r={0.015} material={M.water} />
      {live && <>
        <group position={lerp3(nozzle, hit, 0.5)} quaternion={qn}><mesh material={M.jet}><cylinderGeometry args={[0.32, 0.06, L, 18, 1, true]} /></mesh></group>
        <Inst mats={drops} material={M.slurry} shadow={false}><icosahedronGeometry args={[1, 0]} /></Inst>
        <Puffs puffs={rebound} color="#b5b1a8" />
      </>}
    </group>
  );
};

export type DrillJumboProps = {
  /** seconds: booms feed the drills in and out, rods spin, mist and the concrete jet move */
  t: number;
  /** 0..1 of the round's holes drilled (the rest are paint marks) */
  drill?: number;
  /** 0..1 how far the sprayed concrete has come toward the face (0 none, 1 up to the last bolts); the jet runs between */
  spray?: number;
  /** draw the tunnel cut along its centreline (z <= 0 only), so the jumbo is seen inside */
  cut?: boolean;
  /** draw the tunnel (rock, support, face); false for the jumbo alone */
  tunnel?: boolean;
};

/** the drilling jumbo at the face of a NATM tunnel, with the fresh tunnel's support behind it (see the file head) */
export const DrillJumbo: React.FC<DrillJumboProps> = ({ t, drill = 0.6, spray = 0.8, cut = true, tunnel = true }) => {
  const busy = BOOMS.map((b) => b.hole);
  return (
    <group>
      {tunnel && <>
        <TunnelRock cut={cut} />
        <Support cut={cut} spray={spray} />
        <Face drill={drill} t={t} busy={busy} />
      </>}
      <Carrier />
      {BOOMS.map((_, b) => <Boom key={b} b={b} t={t} />)}
      <ShotcreteArm spray={spray} t={t} />
    </group>
  );
};

export default {};
