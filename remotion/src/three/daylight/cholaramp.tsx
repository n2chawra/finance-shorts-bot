// The ramp and the haul (first made for v-20261227-72): how the granite of the Brihadisvara temple at Thanjavur is
// said to have been raised, a long ramp of packed earth that grows in height with the tower, the blocks dragged up it
// on wooden sledges over rollers by teams of men and elephants.
//
// `Ramp`: a packed-earth ramp with sloped, tamped sides (layer lines, rain rills), log edging held by stakes along both
//   top edges, cross tread timbers half sunk in the top, timber cribbing holding its upper end, spilt earth along its
//   foot, footprints of men and elephants. `rise` 0..1 grows it in height (with the tower), `gone` 0..1 digs it away
//   from its upper end (the cut is a slope of loose earth).
// `HaulBlock`: a rough granite block (split-wedge holes along one edge, chisel marks) roped onto a wooden sledge with
//   upturned runners, cross beams, coir lashings and trenails, on five rollers that turn and travel at half the
//   sledge's speed (taken from the back and set in front again); `levers` adds two lever poles at the back on a
//   fulcrum log, `chock` adds the wedges behind the rear roller. `pos` metres moved up the slope, `slip` metres slid
//   back.
// `Rope`: a thick coir rope between two points (twisted strands), sagging less as `tension` goes to 1.
// `Elephant`: an Asian tusker (domed head, small ears with pink mottling, trunk that curls, tusks, tail with tuft,
//   legs with knees and toenails) in a pulling harness (rope collar with a bell, girth band, saddle cloth, side traces
//   to a wooden spreader bar behind it) with a mahout on its neck; `walk` phase (strides), `pull` lean 0..1.
// `Hauler`: a team of men in white dhotis and turbans leaning on one rope; `walk` phase.
// `BasketCarrier`, `Scaffold`, `Dust`, `GraniteBlock` for the rest of the site.
//
// Units: metres. The ramp runs along +x rising to +y, its origin at its foot on the centre line (z across). Pure
// function of its props: seeded rng only, no clocks, no figures drawn.
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeVertices, RoundedBoxGeometry } from "three-stdlib";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry, bevelExtrude } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const frac = (x: number) => x - Math.floor(x);
const R = (k: string) => random(`cr-${k}`);
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

// ---- textures and materials -------------------------------------------------------------------------------------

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
function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], rMin: number, rMax: number, alpha: number) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + R(`${seed}a${i}`) * 0.6);
    g.fillStyle = cols[Math.floor(R(`${seed}c${i}`) * cols.length)]!;
    const rad = rMin + R(`${seed}r${i}`) * (rMax - rMin);
    g.beginPath();
    g.ellipse(R(`${seed}x${i}`) * w, R(`${seed}y${i}`) * h, rad, rad * (0.5 + R(`${seed}e${i}`) * 0.7), R(`${seed}o${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** packed red-brown earth of the Kaveri delta, trodden smooth in places, with grit and pebbles (1 m = 128 px, 4 m tile) */
const earthTopTex = () => canvasTex("earthTop", 512, 512, (g) => {
  g.fillStyle = "#9a6a48"; g.fillRect(0, 0, 512, 512);
  speckle(g, "et1", 512, 512, 160, ["#8a5c3d", "#ab7b55", "#7c5236", "#b8885e"], 20, 70, 0.35);
  speckle(g, "et2", 512, 512, 5000, ["#6c4730", "#c39466", "#5a3b28", "#d2a477"], 0.7, 2.4, 0.6);
  speckle(g, "et3", 512, 512, 260, ["#8f877c", "#a69d90", "#6b645b"], 1.5, 4, 0.9);
  // trodden, polished streaks along the ramp (u is along x)
  for (let i = 0; i < 40; i++) {
    g.globalAlpha = 0.12; g.strokeStyle = R(`ets${i}`) > 0.5 ? "#c7976b" : "#7a5034"; g.lineWidth = 2 + R(`etw${i}`) * 8;
    const y = R(`ety${i}`) * 512;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (R(`etb${i}`) - 0.5) * 30, 340, y + (R(`etc${i}`) - 0.5) * 30, 512, y); g.stroke();
  }
  g.globalAlpha = 1;
});
/** the tamped side: horizontal layer lines of each basket course, vertical rain rills, a darker damp foot (v = height) */
const earthSideTex = () => canvasTex("earthSide", 512, 512, (g) => {
  g.fillStyle = "#93633f"; g.fillRect(0, 0, 512, 512);
  speckle(g, "es1", 512, 512, 140, ["#84583a", "#a7774f", "#76502f"], 20, 60, 0.35);
  speckle(g, "es2", 512, 512, 4000, ["#664229", "#bf8f62", "#5a3b28"], 0.7, 2.2, 0.55);
  for (let k = 0; k < 14; k++) { // layer lines every ~0.3 m
    const y = k * 36.6 + (R(`esl${k}`) - 0.5) * 6;
    g.globalAlpha = 0.35; g.fillStyle = "#6b4529"; g.fillRect(0, y, 512, 2 + R(`esh${k}`) * 2);
    g.globalAlpha = 0.18; g.fillStyle = "#c69a6c"; g.fillRect(0, y + 3, 512, 2);
  }
  for (let i = 0; i < 50; i++) { // rills
    const x = R(`esr${i}`) * 512, y0 = R(`esy${i}`) * 512;
    g.globalAlpha = 0.25; g.strokeStyle = "#5e3c24"; g.lineWidth = 1 + R(`esw${i}`) * 2.5;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (R(`esq${i}`) - 0.5) * 14, y0 + 40 + R(`esd${i}`) * 120); g.stroke();
  }
  g.globalAlpha = 1;
});
/** hewn timber: long grain, a few knots and checks (u along the grain) */
const woodTex = (tone: string, key: string) => canvasTex(`wood-${key}`, 512, 128, (g) => {
  g.fillStyle = tone; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 90; i++) {
    g.globalAlpha = 0.25 + R(`wg${key}${i}`) * 0.25; g.strokeStyle = R(`wc${key}${i}`) > 0.5 ? "#3d2a1a" : "#a3825c"; g.lineWidth = 0.6 + R(`ww${key}${i}`) * 1.6;
    const y = R(`wy${key}${i}`) * 128;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 2.5);
    g.stroke();
  }
  for (let k = 0; k < 5; k++) {
    const x = R(`wkx${key}${k}`) * 512, y = R(`wky${key}${k}`) * 128;
    g.globalAlpha = 0.7; g.fillStyle = "#3a2616"; g.beginPath(); g.ellipse(x, y, 7, 4, 0, 0, TAU); g.fill();
    g.globalAlpha = 0.4; g.strokeStyle = "#3a2616"; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 14, 8, 0, 0, TAU); g.stroke();
  }
  for (let k = 0; k < 8; k++) { // drying checks
    g.globalAlpha = 0.6; g.strokeStyle = "#20150d"; g.lineWidth = 1.2;
    const x = R(`wcx${key}${k}`) * 512, y = R(`wcy${key}${k}`) * 128;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + R(`wcl${key}${k}`) * 60, y + (R(`wcd${key}${k}`) - 0.5) * 4); g.stroke();
  }
  g.globalAlpha = 1;
});
/** rough bark of the edging logs and scaffold poles (u along the log) */
const barkTex = () => canvasTex("crbark", 512, 128, (g) => {
  g.fillStyle = "#5d4a38"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 140; i++) {
    g.globalAlpha = 0.55; g.fillStyle = R(`bk${i}`) > 0.5 ? "#3a2c21" : "#806852";
    g.fillRect(R(`bx${i}`) * 512, R(`by${i}`) * 128, 20 + R(`bl${i}`) * 80, 1 + R(`bw${i}`) * 4);
  }
  speckle(g, "bs", 512, 128, 300, ["#9a8a70", "#4a3a2c"], 1, 3, 0.5);
  g.globalAlpha = 1;
});
/** the end grain of a sawn log: rings and radial checks */
const endGrainTex = () => canvasTex("crend", 128, 128, (g) => {
  g.fillStyle = "#b08a5e"; g.fillRect(0, 0, 128, 128);
  for (let r = 4; r < 64; r += 3 + R(`er${r}`) * 2) { g.strokeStyle = "#7d5a38"; g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.arc(64, 64, r, 0, TAU); g.stroke(); }
  g.globalAlpha = 0.8; g.strokeStyle = "#3a2616"; g.lineWidth = 1.5;
  for (let k = 0; k < 4; k++) { const a = R(`ea${k}`) * TAU; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = "#4a3422"; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 61, 0, TAU); g.stroke();
});
/** grey-pink Thanjavur granite: feldspar, quartz and black biotite grains, chisel strokes */
const graniteTex = (warm = false) => canvasTex(warm ? "crgraniteW" : "crgranite", 1024, 1024, (g) => {
  g.fillStyle = warm ? "#b0a28c" : "#9b918a"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "gr0", 1024, 1024, 200, warm ? ["#bcab90", "#a39478", "#c6b89f"] : ["#a69a90", "#8a817b", "#b0a49a"], 30, 110, 0.35);
  speckle(g, "gr1", 1024, 1024, 9000, ["#c7b2a6", "#d9cfc6", "#b89c8c"], 1, 3.5, 0.7);
  speckle(g, "gr2", 1024, 1024, 7000, ["#2b2826", "#3c3633", "#1a1817"], 0.8, 2.8, 0.85);
  speckle(g, "gr3", 1024, 1024, 900, ["#e9e4de"], 1, 2.5, 0.6);
  for (let i = 0; i < 700; i++) { // pitching-tool strokes in rough bands
    const bx = Math.floor(R(`gcx${i}`) * 8) * 128, by = Math.floor(R(`gcy${i}`) * 8) * 128;
    const x = bx + R(`gx${i}`) * 128, y = by + R(`gy${i}`) * 128, a = (Math.floor(R(`gcx${i}`) * 8) % 2 ? 0.5 : -0.6) + (R(`ga${i}`) - 0.5) * 0.3;
    g.globalAlpha = 0.35; g.strokeStyle = R(`gs${i}`) > 0.4 ? "#5a524d" : "#d3c8be"; g.lineWidth = 1.2 + R(`gw${i}`) * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke();
  }
  g.globalAlpha = 1;
});
/** twisted coir: three strands of golden-brown fibre (u along the rope, v around) */
const coirTex = () => canvasTex("crcoir", 64, 64, (g) => {
  g.fillStyle = "#9c7646"; g.fillRect(0, 0, 64, 64);
  for (let k = -2; k < 5; k++) {
    g.fillStyle = "#b48d58"; g.beginPath(); g.moveTo(k * 21.3, 0); g.lineTo(k * 21.3 + 14, 0); g.lineTo(k * 21.3 + 14 + 32, 64); g.lineTo(k * 21.3 + 32, 64); g.closePath(); g.fill();
    g.fillStyle = "#5e4425"; g.beginPath(); g.moveTo(k * 21.3 + 16, 0); g.lineTo(k * 21.3 + 19, 0); g.lineTo(k * 21.3 + 51, 64); g.lineTo(k * 21.3 + 48, 64); g.closePath(); g.fill();
  }
  speckle(g, "co", 64, 64, 200, ["#d1ad78", "#4f3820"], 0.3, 0.9, 0.7);
});
/** Asian elephant skin: grey-brown with a net of wrinkles and red dust from the site */
/** a net of crackled cells (the elephant's skin): jittered points joined to their neighbours by wobbly lines */
function crackle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, cell: number, col: string, width: number, alpha: number) {
  const nx = Math.ceil(w / cell) + 1, ny = Math.ceil(h / cell) + 1;
  const pt = (i: number, j: number): [number, number] => [(i + 0.2 + R(`${seed}x${i % (nx - 1)}:${j % (ny - 1)}`) * 0.6) * cell, (j + 0.2 + R(`${seed}y${i % (nx - 1)}:${j % (ny - 1)}`) * 0.6) * cell];
  g.strokeStyle = col; g.lineCap = "round";
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const a = pt(i, j);
    for (const [di, dj] of [[1, 0], [0, 1], [1, 1]] as [number, number][]) {
      if (di && dj && R(`${seed}d${i}:${j}`) > 0.45) continue;
      const b = pt(i + di, j + dj);
      g.globalAlpha = alpha * (0.5 + R(`${seed}a${i}:${j}:${di}`) * 0.5); g.lineWidth = width * (0.5 + R(`${seed}w${i}:${j}:${dj}`));
      const mx = (a[0] + b[0]) / 2 + (R(`${seed}m${i}:${j}:${di}`) - 0.5) * cell * 0.35, my = (a[1] + b[1]) / 2 + (R(`${seed}n${i}:${j}:${dj}`) - 0.5) * cell * 0.35;
      g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0], b[1]); g.stroke();
    }
  }
  g.globalAlpha = 1;
}
type SkinKind = "body" | "pink" | "leg" | "trunk";
/** Asian elephant skin: a varied grey-brown with blotches, a crackled net darker in the creases; `body` dusty along
 * its back band (v about 0.5), `leg` dusty above and muddy toward its foot (v 0 at the bottom), `pink` mottled with
 * depigmented pink, `trunk` pink-mottled near its root (u under about 0.3) */
const skinTex = (kind: SkinKind | boolean) => {
  const k: SkinKind = kind === true ? "pink" : kind === false ? "body" : kind;
  return canvasTex(`crskin-${k}`, 1024, 1024, (g) => {
    g.fillStyle = "#6a625c"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, `sk0${k}`, 1024, 1024, 220, ["#5c5550", "#787069", "#6f625a", "#837a72"], 30, 140, 0.45);
    if (k === "body") { const gr = g.createLinearGradient(0, 300, 0, 724); gr.addColorStop(0, "rgba(160,140,120,0)"); gr.addColorStop(0.5, "rgba(170,148,122,0.45)"); gr.addColorStop(1, "rgba(160,140,120,0)"); g.fillStyle = gr; g.fillRect(0, 300, 1024, 424); }
    if (k === "leg") {
      const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "rgba(168,146,120,0.35)"); gr.addColorStop(0.6, "rgba(150,120,95,0.2)"); gr.addColorStop(0.82, "rgba(110,72,45,0.55)"); gr.addColorStop(1, "rgba(92,58,36,0.8)");
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
      speckle(g, "mud", 1024, 200, 160, ["#6a4630", "#7d5538", "#5a3b26"], 6, 30, 0.6);
      g.save(); g.translate(0, 824); speckle(g, "mud2", 1024, 200, 220, ["#6a4630", "#7d5538", "#5a3b26"], 6, 26, 0.7); g.restore();
    }
    if (k === "pink") speckle(g, "skp", 1024, 1024, 700, ["#b8968a", "#c9a698", "#a8877c"], 3, 14, 0.55);
    if (k === "trunk") { g.save(); g.beginPath(); g.rect(0, 0, 300, 1024); g.clip(); speckle(g, "skt", 300, 1024, 500, ["#b8968a", "#c9a698", "#a8877c"], 3, 12, 0.6); g.restore(); }
    crackle(g, `ck${k}`, 1024, 1024, 46, "#2f2a27", 2.2, 0.55);
    crackle(g, `cf${k}`, 1024, 1024, 17, "#3d3733", 1.0, 0.35);
    speckle(g, `skd${k}`, 1024, 1024, 90, ["#9a7a5e", "#a8886a"], 20, 70, 0.18);
    g.globalAlpha = 1;
  });
};
/** the crackle as a bump map: creases sink */
const skinBump = () => canvasTex("crskinBump", 1024, 1024, (g) => {
  g.fillStyle = "#c8c8c8"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "bb", 1024, 1024, 300, ["#d8d8d8", "#b8b8b8"], 20, 80, 0.5);
  crackle(g, "ckbody", 1024, 1024, 46, "#202020", 3.0, 0.9);
  crackle(g, "cfbody", 1024, 1024, 17, "#555555", 1.4, 0.7);
}, false);
/** the saddle cloth: red with a yellow border and a dark band */
const clothTex = () => canvasTex("crcloth", 256, 256, (g) => {
  g.fillStyle = "#9e2a22"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#d8a634"; g.fillRect(0, 0, 256, 26); g.fillRect(0, 230, 256, 26); g.fillRect(0, 0, 22, 256); g.fillRect(234, 0, 22, 256);
  g.fillStyle = "#1f3a5a"; g.fillRect(0, 30, 256, 8); g.fillRect(0, 218, 256, 8);
  for (let i = 0; i < 12; i++) { g.fillStyle = "#d8a634"; g.beginPath(); g.arc(30 + i * 18, 128, 4, 0, TAU); g.fill(); }
  speckle(g, "cl", 256, 256, 600, ["#7a1d17", "#b8453a"], 0.5, 1.5, 0.5);
});
/** woven palm-leaf basket */
const basketTex = () => canvasTex("crbasket", 128, 128, (g) => {
  g.fillStyle = "#b89356"; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) for (let x = 0; x < 128; x += 8) {
    g.fillStyle = ((x + y) / 8) % 2 ? "#8f6c38" : "#cfa868"; g.fillRect(x + 1, y + 1, 6, 6);
  }
});

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (p: THREE.MeshStandardMaterialParameters, hint?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(p), hint);

const M = {
  earthTop: () => mat("earthTop", () => std({ map: earthTopTex(), color: "#ffffff", roughness: 0.97, metalness: 0 }, "clay")),
  earthSide: () => mat("earthSide", () => std({ map: earthSideTex(), color: "#ffffff", roughness: 0.98, metalness: 0 }, "clay")),
  earthLoose: () => mat("earthLoose", () => std({ map: earthTopTex(), color: "#c9a88c", roughness: 1, metalness: 0 }, "clay")),
  rut: () => mat("rut", () => new THREE.MeshStandardMaterial({ color: "#5a3824", roughness: 0.9, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
  print: () => mat("print", () => new THREE.MeshStandardMaterial({ color: "#6a4630", roughness: 1, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
  brush: () => mat("brush", () => std({ color: "#5a4a30", roughness: 0.95, metalness: 0 })),
  bark: () => mat("bark", () => std({ map: barkTex(), color: "#ffffff", roughness: 0.92, metalness: 0 })),
  endGrain: () => mat("endGrain", () => std({ map: endGrainTex(), color: "#ffffff", roughness: 0.85, metalness: 0 })),
  timber: () => mat("timber", () => std({ map: woodTex("#8a6542", "t"), color: "#ffffff", roughness: 0.8, metalness: 0 })),
  timberDark: () => mat("timberDark", () => std({ map: woodTex("#6b4a2e", "d"), color: "#ffffff", roughness: 0.75, metalness: 0 })),
  rollerWood: () => mat("rollerWood", () => std({ map: woodTex("#8f6b45", "r"), color: "#ffffff", roughness: 0.55, metalness: 0 })),
  granite: () => mat("granite", () => std({ map: graniteTex(), color: "#a39a94", roughness: 0.82, metalness: 0 }, "concrete")),
  graniteWarm: () => mat("graniteWarm", () => std({ map: graniteTex(true), color: "#e0d6c8", roughness: 0.85, metalness: 0 }, "concrete")),
  nicheShade: () => mat("nicheShade", () => new THREE.MeshStandardMaterial({ color: "#3d3226", roughness: 1 })),
  graniteRough: () => mat("graniteRough", () => std({ map: graniteTex(true), color: "#d2c6b4", roughness: 0.88, metalness: 0 }, "concrete")),
  graniteDark: () => mat("graniteDark", () => new THREE.MeshStandardMaterial({ color: "#2c2826", roughness: 0.95 })),
  coir: () => mat("coir", () => std({ map: coirTex(), color: "#ffffff", roughness: 0.95, metalness: 0 })),
  skin: () => mat("skin", () => std({ map: skinTex("body"), bumpMap: skinBump(), bumpScale: 2.2, color: "#ffffff", roughness: 0.92, metalness: 0 }, "clay")),
  skinPink: () => mat("skinPink", () => std({ map: skinTex("pink"), bumpMap: skinBump(), bumpScale: 2.0, color: "#ffffff", roughness: 0.9, metalness: 0 }, "clay")),
  skinLeg: () => mat("skinLeg", () => std({ map: skinTex("leg"), bumpMap: skinBump(), bumpScale: 2.4, color: "#ffffff", roughness: 0.95, metalness: 0 }, "clay")),
  skinTrunk: () => mat("skinTrunk", () => std({ map: skinTex("trunk"), bumpMap: skinBump(), bumpScale: 2.2, color: "#ffffff", roughness: 0.9, metalness: 0 }, "clay")),
  skinFold: () => mat("skinFold", () => std({ map: skinTex("leg"), color: "#b8b0a8", roughness: 0.95, metalness: 0 })),
  ivory: () => mat("ivory", () => std({ color: "#e7dcc2", roughness: 0.35, metalness: 0 }, "ceramic")),
  nail: () => mat("nail", () => std({ color: "#d2c6ae", roughness: 0.5, metalness: 0 })),
  eye: () => mat("eye", () => new THREE.MeshStandardMaterial({ color: "#1a120c", roughness: 0.15 })),
  hair: () => mat("hair", () => new THREE.MeshStandardMaterial({ color: "#1d1915", roughness: 0.8 })),
  cloth: () => mat("cloth", () => std({ map: clothTex(), color: "#ffffff", roughness: 0.9, metalness: 0, side: THREE.DoubleSide })),
  brass: () => mat("brass", () => std({ color: "#b88a3a", roughness: 0.32, metalness: 1 })),
  white: () => mat("white", () => std({ color: "#ece6d6", roughness: 0.9, metalness: 0 })),
  dhoti: () => mat("dhoti", () => std({ color: "#e9e2cf", roughness: 0.92, metalness: 0, side: THREE.DoubleSide })),
  turban: (c: string) => mat(`turban${c}`, () => std({ color: c, roughness: 0.9, metalness: 0 })),
  basket: () => mat("basket", () => std({ map: basketTex(), color: "#ffffff", roughness: 0.9, metalness: 0, side: THREE.DoubleSide })),
  skinMan: () => mat("skinMan", () => new THREE.MeshStandardMaterial({ color: "#7a4c33", roughness: 0.6 })),
};

// ---- geometry helpers -------------------------------------------------------------------------------------------

/** a tube swept along a smooth curve through `pts`, radius `rad(t)` (t 0..1 along it); u runs in metres / uLen */
function tubeGeo(pts: THREE.Vector3[], rad: (t: number) => number, segs = 32, radial = 12, uLen = 1, closed = false): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts, closed, "centripetal");
  const frames = curve.computeFrenetFrames(segs, closed);
  const L = curve.getLength();
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, c = curve.getPointAt(Math.min(1, t)), r = rad(t);
    const N = frames.normals[i]!, B = frames.binormals[i]!;
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * TAU, cs = Math.cos(a), sn = Math.sin(a);
      pos.push(c.x + r * (cs * N.x + sn * B.x), c.y + r * (cs * N.y + sn * B.y), c.z + r * (cs * N.z + sn * B.z));
      uv.push((t * L) / uLen, j / radial);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** a geometry made from props, disposed when they change */
function useGeo(make: () => THREE.BufferGeometry, deps: unknown[]): THREE.BufferGeometry {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(make, deps);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}

type Xf = THREE.Matrix4;
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function xf(p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1], order: THREE.EulerOrder = "XYZ"): Xf {
  return new THREE.Matrix4().compose(v3(p), _q.setFromEuler(_e.set(r[0], r[1], r[2], order)).clone(), v3(s));
}
/** a segment between two points as a unit cylinder (along y) transform */
function seg(a: V3, b: V3, r: number): Xf {
  const va = v3(a), vb = v3(b);
  const d = vb.clone().sub(va), l = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), q, new THREE.Vector3(r, l, r));
}
const Inst: React.FC<{ geo: THREE.BufferGeometry; material: THREE.Material; xfs: Xf[]; shadow?: boolean }> = ({ geo, material, xfs, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    xfs.forEach((t, i) => m.setMatrixAt(i, t));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!xfs.length) return null;
  return <instancedMesh key={xfs.length} ref={ref} args={[geo, material, xfs.length]} castShadow={shadow} receiveShadow />;
};

const UNIT = {
  rbox: new RoundedBoxGeometry(1, 1, 1, 2, 0.035),
  plane: new THREE.PlaneGeometry(1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12, 1),
  log: (() => { // a log with a slight taper and wobbly bark surface
    const g = new THREE.CylinderGeometry(0.92, 1, 1, 14, 6, false);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + 0.06 * Math.sin(y * 9 + Math.atan2(z, x) * 3) + 0.04 * Math.sin(Math.atan2(z, x) * 7);
      if (Math.abs(Math.abs(y) - 0.5) > 1e-3) p.setXYZ(i, x * k, y, z * k);
    }
    g.computeVertexNormals();
    return g;
  })(),
  disc: new THREE.CircleGeometry(1, 16),
  ring: new THREE.TorusGeometry(1, 0.28, 6, 14),
  fold: new THREE.TorusGeometry(1, 0.022, 4, 24, Math.PI * 1.25),
  clump: new THREE.DodecahedronGeometry(1, 0),
  plank: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(1, 14, 10),
};

// ---- the ramp ---------------------------------------------------------------------------------------------------

export type RampShape = { length: number; height: number; width: number; rise?: number; gone?: number; side?: number };
/** the half-sunk tread timbers stand this far above the earth: where rollers and feet touch */
export const TREAD_TOP = 0.05;
/** the ramp's top surface height at x (the earth, under the treads) */
export function rampY(x: number, s: RampShape): number {
  const { length: L, height: H, rise = 1, gone = 0 } = s;
  const base = H * rise * clamp01(x / L);
  if (x > L) return 0;
  if (gone <= 1e-4) return base;
  return Math.max(0, Math.min(base, (L * (1 - gone) - x) * 0.75));
}
/** the ramp's slope angle (radians) */
export const rampSlope = (s: RampShape) => Math.atan2(s.height * (s.rise ?? 1), s.length);

/** the side's outward offset at depth `dd` below the top edge: steep tamped faces of each basket course with a
 * narrow bench at its foot, slumped and lumpy */
const LAYER = 0.9;
const BENCH = 0.5;
function sideOff(dd: number, sl: number): number {
  const k = Math.floor(dd / LAYER + 1e-6), f = dd - k * LAYER;
  return k * (LAYER / (sl * 1.7) + BENCH) + f / (sl * 1.7);
}
/** the side's profile in relief: for each course a riser (top, middle, foot) then the flat bench out from its foot;
 * depths past the section's own height collapse onto its toe so every section has the same vertex count */
function sideProfile(h: number, sl: number, nL: number): [number, number][] {
  const out: [number, number][] = [[0, 0]];
  const rise = LAYER / (sl * 1.7);
  for (let k = 0; k < nL; k++) {
    const d0 = k * LAYER, o0 = k * (rise + BENCH);
    out.push([d0 + LAYER * 0.5, o0 + rise * 0.5], [d0 + LAYER - 0.03, o0 + rise], [d0 + LAYER, o0 + rise + BENCH]);
  }
  out.push([1e9, 0]);
  return out.map(([dd, off], i) => (dd < h - 0.02 ? [dd, off] : [h, sideOff(h, sl) + (i === out.length - 1 ? 0.35 : 0.0)]));
}
const lump = (x: number, y: number, zs: number) =>
  0.1 * Math.sin(x * 0.63 + y * 2.3 + zs * 1.7) + 0.06 * Math.sin(x * 1.9 - y * 4.1 + zs) + 0.04 * Math.sin(x * 5.3 + y * 7.7);

function rampGeo(s: RampShape) {
  const { length: L, width: W } = s;
  const sl = s.side ?? 1.5;
  const nL = Math.ceil(s.height / LAYER) + 1;
  const N = Math.max(90, Math.ceil(L * 2.5)), K = 14, Ms = 3 * nL + 2;
  const pos: number[] = [], uv: number[] = [];
  const top: number[] = [], side: number[] = [];
  let prof: [number, number][] = [];
  const sidePt = (x: number, h: number, k: number, zs: number): [number, number, number, number] => {
    const [dd, off] = prof[k]!, y = h - dd;
    const m = Math.min(1, h);
    // riser faces bulge and slump a little; benches stay flat and true
    const onRiser = k % 3 === 1 ? 1 : 0.35;
    const z = zs * (W / 2 + off + lump(x, y, zs) * m * Math.min(1, dd * 3) * onRiser + (R(`rs${zs}${x.toFixed(2)}:${k}`) - 0.5) * 0.025 * m);
    return [z, y + (k % 3 === 0 && k > 0 && dd < h ? -0.03 * m : 0), y, 1];
  };
  for (let i = 0; i <= N; i++) {
    const x = (L * i) / N, h = rampY(x, s);
    prof = sideProfile(h, sl, nL);
    const row: [number, number, number, number][] = []; // z, y, v, isSide
    for (let k = Ms - 1; k >= 0; k--) row.push(sidePt(x, h, k, -1));
    for (let k = 1; k < K - 1; k++) {
      const zf = -1 + (2 * k) / (K - 1), z = (zf * W) / 2;
      const m = Math.min(1, h);
      // a crowned top, worn into two shallow ruts where the rollers run and a trodden lane between
      const rut = -0.035 * Math.exp(-(((Math.abs(z) - 0.72) / 0.25) ** 2)) * m;
      const n = (R(`rt${i}:${k}`) - 0.5) * 0.03 * m + 0.02 * Math.sin(x * 2.1 + z * 3) * m;
      row.push([z, h + 0.07 * m * (1 - zf * zf) + rut + n, 0, 0]);
    }
    for (let k = 0; k < Ms; k++) row.push(sidePt(x, h, k, 1));
    for (const [z, y, v, isS] of row) {
      pos.push(x, y, z);
      uv.push(x / 4, isS ? v / 4 + (z < 0 ? 0 : 0.37) : z / 4 + 0.5);
    }
  }
  const per = Ms + (K - 2) + Ms;
  for (let i = 0; i < N; i++) for (let j = 0; j < per - 1; j++) {
    const a = i * per + j, b = a + per;
    const list = j < Ms - 1 || j >= per - Ms ? side : top;
    list.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...side, ...top]);
  g.addGroup(0, side.length, 0);
  g.addGroup(side.length, top.length, 1);
  g.computeVertexNormals();
  return { g, lastRow: pos.slice(N * per * 3) };
}

export const Ramp: React.FC<RampShape & { /** footprints and spilt earth */ wear?: boolean }> = ({ length, height, width, rise = 1, gone = 0, side = 1.5, wear = true }) => {
  const s: RampShape = { length, height, width, rise, gone, side };
  const key = [length, height, width, rise.toFixed(4), gone.toFixed(4), side].join(",");
  const built = useMemo(() => rampGeo(s), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => built.g.dispose(), [built]);
  const mats = useMemo(() => [M.earthSide(), M.earthTop()], []);
  const a = rampSlope(s);
  const H = height * rise;
  const xEnd = gone > 1e-4 ? length * (1 - gone) - H * (1 - gone) / 0.75 : length; // where the full section stops
  const parts = useMemo(() => {
    const edging: Xf[] = [], stakes: Xf[] = [], treads: Xf[] = [], ends: Xf[] = [], crib: Xf[] = [], cribEnds: Xf[] = [];
    const prints: Xf[] = [], eprints: Xf[] = [], clumps: Xf[] = [], bench: Xf[] = [], brush: Xf[] = [], ruts: Xf[] = [];
    const ok = (x: number) => x < xEnd - 0.4 && rampY(x, s) > 0.12;
    // log edging along both top edges, 3.2 m logs end to end, half sunk; stakes outside them
    for (const zs of [-1, 1]) {
      for (let x = 0.3; x < length; x += 3.25) {
        const x1 = Math.min(x + 3.1, length);
        if (!ok(x1)) continue;
        const z = zs * (width / 2 - 0.14) + (R(`lz${x}${zs}`) - 0.5) * 0.05;
        const r = 0.12 + R(`lr${x}${zs}`) * 0.03;
        edging.push(seg([x, rampY(x, s) + 0.06, z], [x1, rampY(x1, s) + 0.06, z], r));
        ends.push(xf([x - 0.001, rampY(x, s) + 0.06, z], [0, -Math.PI / 2, 0], [r, r, 1]), xf([x1 + 0.001, rampY(x1, s) + 0.06, z], [0, Math.PI / 2, 0], [r, r, 1]));
      }
      for (let x = 1.0; x < length; x += 1.6) {
        if (!ok(x)) continue;
        const z = zs * (width / 2 + 0.06), y = rampY(x, s);
        stakes.push(xf([x, y + 0.1, z], [(R(`sk${x}`) - 0.5) * 0.15, 0, zs * 0.12], [0.045, 0.55, 0.045]));
      }
    }
    // retaining logs on each course's bench and brushwood laid in the faces, along both sides
    for (const zs of [-1, 1]) for (let k = 1; k * LAYER < H; k++) {
      for (let x = 0.5; x < length; x += 3.4) {
        const x1 = Math.min(x + 3.2, length);
        if (!ok(x1) || rampY(x, s) < k * LAYER + 0.3) continue;
        const dd = k * LAYER - 0.02;
        const z0 = zs * (width / 2 + sideOff(dd, side) + 0.12), r = 0.1 + R(`bl${k}${x}`) * 0.03;
        bench.push(seg([x, rampY(x, s) - dd + 0.05, z0 + lump(x, rampY(x, s) - dd, zs) * 0.35 * zs], [x1, rampY(x1, s) - dd + 0.05, z0 + lump(x1, rampY(x1, s) - dd, zs) * 0.35 * zs], r));
        for (let b = 0; b < 3; b++) {
          const ddb = k * LAYER - 0.45 - b * 0.04;
          const zb = zs * (width / 2 + sideOff(ddb, side) + 0.02);
          brush.push(seg([x + b * 0.3, rampY(x, s) - ddb, zb + lump(x, rampY(x, s) - ddb, zs) * 0.9 * zs], [x1 - b * 0.2, rampY(x1, s) - ddb, zb + lump(x1, rampY(x1, s) - ddb, zs) * 0.9 * zs], 0.022));
        }
      }
    }
    // drag and roller ruts darkened down the middle
    for (let x = 0.5; x < length - 1; x += 2.5) {
      if (!ok(x + 2.5)) continue;
      for (const [z, w] of [[-0.72, 0.38], [0.72, 0.38], [0, 0.14]] as [number, number][]) {
        ruts.push(xf([x + 1.25, rampY(x + 1.25, s) + 0.07 * (1 - (2 * z / width) ** 2) - (z ? 0.03 : 0) + 0.012, z], [-Math.PI / 2, 0, 0], [2.5, w, 1]));
      }
    }
    // tread timbers across the top every 0.85 m
    for (let x = 0.9; x < length; x += 0.85) {
      if (!ok(x)) continue;
      const y = rampY(x, s) + TREAD_TOP - 0.09, w = width - 0.62, j = (R(`tj${x}`) - 0.5) * 0.12;
      treads.push(xf([x + j, y, 0], [Math.PI / 2, 0, (R(`ty${x}`) - 0.5) * 0.04], [0.09, w, 0.09]));
      ends.push(xf([x + j, y, w / 2 + 0.002], [0, 0, 0], [0.09, 0.09, 1]), xf([x + j, y, -w / 2 - 0.002], [0, Math.PI, 0], [0.09, 0.09, 1]));
    }
    // timber cribbing holding the ramp's upper end (only while it is whole there)
    if (gone <= 1e-4 && H > 0.3) {
      for (let y = 0.12, k = 0; y < H; y += 0.25, k++) {
        const half = width / 2 + sideOff(H - y, side) + 0.2;
        crib.push(seg([length + 0.12, y, -half], [length + 0.12, y, half], 0.125));
        cribEnds.push(xf([length + 0.12, y, half + 0.001], [0, 0, 0], [0.125, 0.125, 1]), xf([length + 0.12, y, -half - 0.001], [0, Math.PI, 0], [0.125, 0.125, 1]));
        if (k % 4 === 0) for (const zs of [-1, 1]) crib.push(seg([length + 0.32, 0, zs * (half - 0.4)], [length + 0.32, Math.min(H + 0.35, y + 1.2), zs * (half - 0.4)], 0.08));
      }
    }
    if (wear) {
      // men's feet up the middle lanes, elephants' big round pads in theirs
      for (let i = 0; i < Math.ceil(length * 14); i++) {
        const x = 0.6 + R(`fp${i}`) * (length - 1.2);
        if (!ok(x)) continue;
        const z = (R(`fz${i}`) - 0.5) * 1.6;
        const y = rampY(x, s) + 0.008 + 0.06 * (1 - (2 * z / width) ** 2);
        prints.push(xf([x, y, z], [-Math.PI / 2, 0, (R(`fr${i}`) - 0.5) * 0.4], [0.045, 0.1, 1]));
      }
      for (let i = 0; i < Math.ceil(length * 3.5); i++) {
        const x = 0.8 + R(`ep${i}`) * (length - 1.6);
        if (!ok(x)) continue;
        const z = (R(`ez${i}`) > 0.5 ? 1 : -1) * (1.45 + R(`ew${i}`) * 0.6);
        const y = rampY(x, s) + 0.012 + 0.06 * (1 - (2 * z / width) ** 2);
        eprints.push(xf([x, y, z], [-Math.PI / 2, 0, R(`eo${i}`) * 3], [0.16, 0.2, 1]));
      }
      // spilt earth along the foot of both sides
      for (let i = 0; i < Math.ceil(length * 5); i++) {
        const x = R(`cx${i}`) * Math.min(length, xEnd + 2);
        const h = rampY(x, s), zs = R(`cs${i}`) > 0.5 ? 1 : -1;
        const z = zs * (width / 2 + sideOff(h, side) + 0.35 + R(`cz${i}`) * 0.6), r = 0.06 + R(`cr${i}`) * 0.16;
        clumps.push(xf([x, r * 0.3, z], [R(`c1${i}`) * 3, R(`c2${i}`) * 3, 0], [r * 1.3, r * 0.6, r]));
      }
    }
    // lay the prints flat on the slope: rotate about z by the slope after laying them down
    const tilt = (m: Xf) => {
      const p = new THREE.Vector3().setFromMatrixPosition(m);
      const rot = new THREE.Matrix4().makeRotationZ(a);
      const base = m.clone().setPosition(0, 0, 0);
      return rot.multiply(base).setPosition(p);
    };
    return { edging, stakes, treads, ends, crib, cribEnds, prints: prints.map(tilt), eprints: eprints.map(tilt), clumps, bench, brush, ruts: ruts.map(tilt) };
  }, [key, wear]); // eslint-disable-line react-hooks/exhaustive-deps

  // the dug end: loose earth heaps and a spoil slope when it is being taken away
  const spoil = useMemo(() => {
    const out: Xf[] = [];
    if (gone <= 1e-4) return out;
    const x0 = length * (1 - gone);
    for (let i = 0; i < 40; i++) {
      const x = x0 - R(`sp${i}`) * 3, z = (R(`sz${i}`) - 0.5) * (width + 2), r = 0.15 + R(`sr${i}`) * 0.35;
      out.push(xf([x, Math.max(0, rampY(x, s)) * 0.5 + r * 0.2, z], [0, R(`sy${i}`) * 3, 0], [r * 1.4, r * 0.5, r]));
    }
    return out;
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // the upper end's face (a cap over the last section)
  const cap = useGeo(() => {
    const g = new THREE.BufferGeometry();
    if (gone > 1e-4 || H < 0.05) return g;
    const p = built.lastRow, n = p.length / 3, idx: number[] = [], pos = [...p, length, 0, 0];
    for (let i = 0; i < n - 1; i++) idx.push(n, i + 1, i);
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const uv: number[] = [];
    for (let i = 0; i <= n; i++) uv.push(pos[i * 3 + 2]! / 4, pos[i * 3 + 1]! / 4);
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [key]);

  return (
    <group>
      <mesh geometry={built.g} material={mats} castShadow receiveShadow />
      <mesh geometry={cap} material={M.earthSide()} receiveShadow />
      <Inst geo={UNIT.log} material={M.bark()} xfs={parts.edging} />
      <Inst geo={UNIT.log} material={M.bark()} xfs={parts.treads} />
      <Inst geo={UNIT.disc} material={M.endGrain()} xfs={parts.ends} shadow={false} />
      <Inst geo={UNIT.cyl} material={M.timberDark()} xfs={parts.stakes} />
      <Inst geo={UNIT.log} material={M.bark()} xfs={parts.crib} />
      <Inst geo={UNIT.log} material={M.bark()} xfs={parts.bench} />
      <Inst geo={UNIT.cyl} material={M.brush()} xfs={parts.brush} />
      <Inst geo={UNIT.disc} material={M.endGrain()} xfs={parts.cribEnds} shadow={false} />
      <Inst geo={UNIT.disc} material={M.print()} xfs={parts.prints} shadow={false} />
      <Inst geo={UNIT.disc} material={M.print()} xfs={parts.eprints} shadow={false} />
      <Inst geo={UNIT.plane} material={M.rut()} xfs={parts.ruts} shadow={false} />
      <Inst geo={UNIT.clump} material={M.earthLoose()} xfs={[...parts.clumps, ...spoil]} />
    </group>
  );
};

// ---- the granite block --------------------------------------------------------------------------------------------

const graniteCache = new Map<string, THREE.BufferGeometry>();
/** a rough-dressed block: rounded, bulging faces with pitch-tool dents, centred on its middle */
function graniteGeo(size: V3, seed: string): THREE.BufferGeometry {
  const k = `${size.join("x")}|${seed}`;
  const hit = graniteCache.get(k);
  if (hit) return hit;
  const [w, h, d] = size;
  let g: THREE.BufferGeometry = new THREE.BoxGeometry(w, h, d, Math.ceil(w * 10), Math.ceil(h * 10), Math.ceil(d * 10));
  g.deleteAttribute("normal"); g.deleteAttribute("uv");
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position!;
  const rad = Math.min(w, h, d) * 0.1;
  const inner = new THREE.Vector3(w / 2 - rad, h / 2 - rad, d / 2 - rad);
  const v = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3();
  const noise = (x: number, y: number, z: number) =>
    Math.sin(x * 3.1 + y * 1.7 + z * 2.3 + R(`${seed}n1`) * 9) * 0.5 + Math.sin(x * 7.3 - y * 5.1 + z * 6.2 + R(`${seed}n2`) * 9) * 0.25 + Math.sin(x * 17 + y * 13 - z * 15) * 0.1;
  const uv: number[] = [];
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    q.set(THREE.MathUtils.clamp(v.x, -inner.x, inner.x), THREE.MathUtils.clamp(v.y, -inner.y, inner.y), THREE.MathUtils.clamp(v.z, -inner.z, inner.z));
    n.copy(v).sub(q);
    const nl = n.length() || 1;
    n.divideScalar(nl);
    // faces bulge a little toward their middles, rough everywhere, a chipped corner or two
    const bulge = 0.03 * (1 - Math.abs(v.x / (w / 2)) ** 2) * (1 - Math.abs(v.y / (h / 2)) ** 2) * (1 - Math.abs(v.z / (d / 2)) ** 2);
    const chip = Math.max(0, 0.12 - v.clone().sub(new THREE.Vector3(w / 2, h / 2, d / 2 * (R(`${seed}c`) > 0.5 ? 1 : -1))).length()) * 0.9;
    const off = rad + 0.022 * noise(v.x, v.y, v.z) + bulge * 2 - chip;
    v.copy(q).addScaledVector(n, off);
    p.setXYZ(i, v.x, v.y, v.z);
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    if (ay >= ax && ay >= az) uv.push(v.x / 2.2, v.z / 2.2);
    else if (ax >= az) uv.push(v.z / 2.2 + 0.3, v.y / 2.2);
    else uv.push(v.x / 2.2 + 0.6, v.y / 2.2);
  }
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  graniteCache.set(k, g);
  return g;
}

/** a rough granite block standing on y = 0, centred on x and z; a row of split-wedge holes along its top front edge */
export const GraniteBlock: React.FC<{ size?: V3; seed?: string; holes?: boolean; /** the warm tan-gold Thanjavur stone (default) or a cold grey */ warm?: boolean } & { position?: V3; rotation?: V3 }> = ({ size = [2.6, 1.5, 1.7], seed = "b", holes = true, warm = true, position, rotation }) => {
  const geo = graniteGeo(size, seed);
  const hx = useMemo(() => {
    const out: Xf[] = [];
    if (!holes) return out;
    for (let x = -size[0] / 2 + 0.25; x < size[0] / 2 - 0.2; x += 0.22) out.push(xf([x, size[1] - 0.03, size[2] / 2 - 0.05], [0, 0, 0], [0.07, 0.06, 0.05]));
    return out;
  }, [size, holes]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={warm ? M.graniteRough() : M.granite()} position={[0, size[1] / 2, 0]} castShadow receiveShadow />
      <Inst geo={UNIT.plank} material={M.graniteDark()} xfs={hx} shadow={false} />
    </group>
  );
};

/** a section of the tower's wall in warm tan-gold granite, built in courses of dressed blocks with staggered joints,
 * pilasters on its face and a projecting moulding course; the top course is being laid (`laid` 0..1 of its blocks
 * set). Origin at the middle of the front face's foot; the face looks toward -x (down the ramp), the wall runs back
 * along +x by `depth` and across z by `width`. */
export const TowerWall: React.FC<{ width?: number; depth?: number; courses?: number; courseH?: number; laid?: number; seed?: string }> = ({
  width = 16, depth = 7, courses = 7, courseH = 0.7, laid = 0.55, seed = "tw",
}) => {
  const parts = useMemo(() => {
    const blocks: Xf[] = [], core: Xf[] = [];
    const set = (k: number) => k * 0.035; // the batter: each course steps back
    const row = (k: number, from: number, to: number, put: (a: number, b: number, j: number) => void) => {
      let a = from + (k % 2 ? 0.6 : 0) * (R(`${seed}o${k}`) * 0.5 + 0.5);
      if (a > from) put(from, a, -1);
      for (let j = 0; a < to - 0.05; j++) {
        const b = Math.min(to, a + 1.2 + R(`${seed}l${k}:${j}:${from}`) * 1.0);
        put(a, b, j);
        a = b;
      }
    };
    for (let k = 0; k < courses; k++) {
      const y0 = k * courseH, last = k === courses - 1, sb = set(k), proud = k === 2 ? 0.12 : 0;
      const keep = (j: number, side: string) => !last || R(`${seed}k${side}${j}`) < laid;
      const h = courseH - 0.018;
      // front row
      row(k, -width / 2, width / 2, (a, b, j) => keep(j, "f") && blocks.push(xf([sb + 0.45 - proud / 2, y0 + h / 2, (a + b) / 2], [0, (R(`${seed}r${k}${j}`) - 0.5) * 0.01, 0], [0.9 + proud, h, b - a - 0.018])));
      // back row and sides
      row(k + 1, -width / 2, width / 2, (a, b, j) => keep(j, "b") && blocks.push(xf([depth - sb - 0.45, y0 + h / 2, (a + b) / 2], [0, 0, 0], [0.9, h, b - a - 0.018])));
      for (const zs of [-1, 1]) row(k, sb + 0.9, depth - sb - 0.9, (a, b, j) => keep(j, `s${zs}`) && blocks.push(xf([(a + b) / 2, y0 + h / 2, zs * (width / 2 - sb - 0.45)], [0, 0, 0], [b - a - 0.018, h, 0.9])));
      if (!last) core.push(xf([depth / 2, y0 + h / 2, 0], [0, 0, 0], [depth - 2 * sb - 1.7, h, width - 2 * sb - 1.7]));
      else core.push(xf([depth / 2, y0 + 0.05, 0], [0, 0, 0], [depth - 2 * sb - 1.7, 0.1, width - 2 * sb - 1.7]));
      // pilasters on the face, every 2.6 m, through every course below the top
      if (!last) for (let z = -width / 2 + 1.5; z < width / 2 - 1; z += 2.6) blocks.push(xf([sb - 0.08, y0 + h / 2, z], [0, 0, 0], [0.18, h, 0.56]));
    }
    // niches between the pilasters on the wall above the base courses: a dark recess two courses high with a
    // projecting lintel and sill, and a carved figure's mass in the shadow
    const niches: Xf[] = [], frames: Xf[] = [];
    if (courses >= 5) for (let z = -width / 2 + 2.8; z < width / 2 - 1.4; z += 2.6) {
      const y0 = 2 * courseH, h = 2 * courseH, sb = set(2);
      niches.push(xf([sb - 0.012, y0 + h / 2, z], [0, 0, 0], [0.03, h - 0.12, 1.05]));
      frames.push(xf([sb - 0.06, y0 + h + 0.05, z], [0, 0, 0], [0.16, 0.12, 1.3]), xf([sb - 0.05, y0 - 0.03, z], [0, 0, 0], [0.13, 0.09, 1.2]),
        xf([sb - 0.07, y0 + h * 0.45, z], [0, 0, 0], [0.1, h * 0.75, 0.32]));
    }
    return { blocks, core, niches, frames };
  }, [width, depth, courses, courseH, laid, seed]);
  return (
    <group>
      <Inst geo={UNIT.rbox} material={M.graniteWarm()} xfs={parts.blocks} />
      <Inst geo={UNIT.plank} material={M.graniteWarm()} xfs={parts.core} />
      <Inst geo={UNIT.plank} material={M.nicheShade()} xfs={parts.niches} shadow={false} />
      <Inst geo={UNIT.rbox} material={M.graniteWarm()} xfs={parts.frames} />
    </group>
  );
};

/** the unfinished top course of a square tower, drawn on top of the laid courses: origin at the tower's centre on the
 * top of the last course laid. `half`: the wall's outer half-width there; `height`: from the ground up to here (for
 * the scaffold poles); `poleOut`: how far out from the centre the scaffold stands (clear of any base mouldings).
 * Stones set only part way round the edge (`laid` 0..1), a gap on the ramp's side (-x) where blocks come in, rough
 * blocks waiting on timber skids on the deck, the hollow core open in the middle, timber scaffold poles and plank
 * decks lashed up the faces, shear legs with a pulley and a rope lifting a block. Warm tan-gold granite. */
export const CourseWork: React.FC<{ half?: number; height?: number; poleOut?: number; laid?: number; core?: number; courseH?: number; seed?: string; lift?: number }> = ({
  half = 13.75, height = 10, poleOut, laid = 0.55, core = 4.5, courseH = 0.67, seed = "cw", lift = 0.5,
}) => {
  const out = poleOut ?? half + 1.2;
  const parts = useMemo(() => {
    const set: Xf[] = [], inner: Xf[] = [], skids: Xf[] = [], poles: Xf[] = [], ledgers: Xf[] = [], planks: Xf[] = [], lash: Xf[] = [], well: Xf[] = [];
    const h = courseH - 0.02;
    // the outer ring: four edges of dressed blocks, some set, a gap on the ramp's side
    const edges: { a: V3; dir: V3; len: number; key: string; ramp: boolean }[] = [
      { a: [-half + 0.5, 0, -half], dir: [0, 0, 1], len: 2 * half, key: "w", ramp: true },
      { a: [half - 0.5, 0, -half], dir: [0, 0, 1], len: 2 * half, key: "e", ramp: false },
      { a: [-half + 1, 0, -half + 0.5], dir: [1, 0, 0], len: 2 * half - 2, key: "n", ramp: false },
      { a: [-half + 1, 0, half - 0.5], dir: [1, 0, 0], len: 2 * half - 2, key: "s", ramp: false },
    ];
    for (const e of edges) {
      let t = 0;
      for (let j = 0; t < e.len - 0.3; j++) {
        const l = Math.min(e.len - t, 1.3 + R(`${seed}${e.key}l${j}`) * 1.1);
        const mid = t + l / 2;
        const p: V3 = [e.a[0] + e.dir[0] * mid, h / 2, e.a[2] + e.dir[2] * mid];
        const gap = e.ramp && Math.abs(p[2]) < 3.2;
        // laid from one corner round: the far part of each edge still open, a few holes anywhere
        const along = mid / e.len, keep = !gap && (along < laid * 1.25 || R(`${seed}${e.key}k${j}`) < laid * 0.5) && R(`${seed}${e.key}h${j}`) > 0.12;
        if (keep) set.push(xf(p, [0, (R(`${seed}${e.key}r${j}`) - 0.5) * 0.02, 0], e.dir[0] ? [l - 0.03, h, 1.0] : [1.0, h, l - 0.03]));
        // a backing row behind, more of it missing
        if (keep && R(`${seed}${e.key}b${j}`) < laid) {
          const q: V3 = [p[0] - (e.dir[2] ? Math.sign(p[0]) * 1.05 : 0), h / 2, p[2] - (e.dir[0] ? Math.sign(p[2]) * 1.05 : 0)];
          inner.push(xf(q, [0, 0, 0], e.dir[0] ? [l - 0.05, h, 1.0] : [1.0, h, l - 0.05]));
        }
        t += l;
      }
    }
    // the hollow core: a dark shaft framed by a rim of blocks
    well.push(xf([0, 0.012, 0], [-Math.PI / 2, 0, 0], [2 * core - 0.4, 2 * core - 0.4, 1]));
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2, c = Math.cos(a), sn = Math.sin(a);
      inner.push(xf([c * core, 0.2, sn * core], [0, -a, 0], [0.7, 0.4, 2 * core + 0.7]));
    }
    // timber skids for the waiting blocks
    for (const [x, z] of [[-7.5, -6.5], [-8, 6], [5, -8.5], [7.5, 5.5]] as [number, number][]) for (const dz of [-0.55, 0.55]) skids.push(seg([x - 1.4, 0.08, z + dz], [x + 1.4, 0.08, z + dz], 0.08));
    // scaffold up the faces: poles from the ground, ledgers every 1.6 m, plank decks, lashings
    const faces: { n: V3; t: V3 }[] = [{ n: [1, 0, 0], t: [0, 0, 1] }, { n: [0, 0, 1], t: [1, 0, 0] }, { n: [0, 0, -1], t: [1, 0, 0] }, { n: [-1, 0, 0], t: [0, 0, 1] }];
    for (const [fi, f] of faces.entries()) {
      for (let u = -half + 1; u <= half - 1; u += 2.8) {
        if (fi === 3 && Math.abs(u) < 9) continue; // the ramp's face stays open
        for (const dOut of [0, 1.3]) {
          const base: V3 = [f.n[0] * (out + dOut) + f.t[0] * u, -height, f.n[2] * (out + dOut) + f.t[2] * u];
          const top: V3 = [base[0] + (R(`${seed}p${fi}${u}${dOut}`) - 0.5) * 0.2, 2.2 + R(`${seed}q${fi}${u}`) * 0.8, base[2] + (R(`${seed}s${fi}${u}`) - 0.5) * 0.2];
          poles.push(seg(base, top, 0.07));
        }
      }
      const along = (fi === 3 ? [[-half, -9], [9, half]] : [[-half, half]]) as [number, number][];
      for (const [u0, u1] of along) for (let y = -height + 1.6; y < 2; y += 1.6) {
        for (const dOut of [0, 1.3]) {
          const p0: V3 = [f.n[0] * (out + dOut) + f.t[0] * u0, y, f.n[2] * (out + dOut) + f.t[2] * u0];
          const p1: V3 = [f.n[0] * (out + dOut) + f.t[0] * u1, y + 0.05, f.n[2] * (out + dOut) + f.t[2] * u1];
          ledgers.push(seg(p0, p1, 0.05));
        }
        if (y > -0.9 || Math.abs(y + height / 2) < 0.8) { // a working deck just under the top, one half way
          for (let u = u0; u < u1 - 0.2; u += 2.4) {
            const c = Math.min(u + 1.2, u1 - 0.1);
            planks.push(xf([f.n[0] * (out + 0.65) + f.t[0] * c, y + 0.1, f.n[2] * (out + 0.65) + f.t[2] * c], [0, f.t[0] ? 0 : Math.PI / 2, 0], [2.35, 0.06, 1.45]));
          }
        }
        for (let u = u0; u <= u1; u += 2.8) lash.push(xf([f.n[0] * out + f.t[0] * u, y, f.n[2] * out + f.t[2] * u], [Math.PI / 2, 0, 0.7], [0.1, 0.1, 0.1]));
      }
    }
    return { set, inner, skids, poles, ledgers, planks, lash, well };
  }, [half, height, out, laid, core, courseH, seed]);
  // the shear legs over the south-west corner, a block hanging under the pulley
  const apex: V3 = [-half + 3.2, 6.2, -half + 3.2];
  const feetS: V3[] = [[-half + 0.8, 0.67, -half + 5], [-half + 5, 0.67, -half + 0.8], [-half + 5.6, 0.67, -half + 5.6]];
  const hang: V3 = [apex[0], 0.7 + lift * 3.2, apex[2]];
  return (
    <group>
      <Inst geo={UNIT.rbox} material={M.graniteWarm()} xfs={[...parts.set, ...parts.inner]} />
      <Inst geo={UNIT.plane} material={M.nicheShade()} xfs={parts.well} shadow={false} />
      <Inst geo={UNIT.log} material={M.bark()} xfs={[...parts.skids, ...parts.poles, ...parts.ledgers]} />
      <Inst geo={UNIT.plank} material={M.timber()} xfs={parts.planks} />
      <Inst geo={UNIT.ring} material={M.coir()} xfs={parts.lash} />
      {/* rough blocks waiting on their skids */}
      <GraniteBlock size={[2.4, 1.3, 1.5]} seed={`${seed}1`} position={[-7.5, 0.16, -6.5]} rotation={[0, 0.06, 0]} />
      <GraniteBlock size={[2.2, 1.2, 1.4]} seed={`${seed}2`} position={[-8, 0.16, 6]} rotation={[0, -0.05, 0]} holes={false} />
      <GraniteBlock size={[2.6, 1.4, 1.6]} seed={`${seed}3`} position={[5, 0.16, -8.5]} />
      <GraniteBlock size={[2.0, 1.1, 1.3]} seed={`${seed}4`} position={[7.5, 0.16, 5.5]} rotation={[0, 0.3, 0]} holes={false} />
      {/* shear legs, pulley, the lifting rope and its block */}
      <Inst geo={UNIT.log} material={M.bark()} xfs={feetS.map((f) => seg(f, apex, 0.11))} />
      <mesh position={apex} material={M.coir()} castShadow><sphereGeometry args={[0.22, 12, 10]} /></mesh>
      <mesh position={[apex[0], apex[1] - 0.35, apex[2]]} rotation-y={Math.PI / 4} material={M.timberDark()} castShadow><cylinderGeometry args={[0.2, 0.2, 0.12, 16]} /></mesh>
      <Rope a={[apex[0], apex[1] - 0.35, apex[2]]} b={[hang[0], hang[1] + 0.9, hang[2]]} sag={0} tension={1} r={0.035} />
      <Rope a={[apex[0] + 0.2, apex[1] - 0.35, apex[2]]} b={[-half + 9, 0.7, -half + 9]} sag={0.2} tension={0.9} r={0.035} />
      <GraniteBlock size={[1.8, 0.9, 1.2]} seed={`${seed}h`} position={hang} holes={false} />
      <Rope a={[hang[0] - 0.7, hang[1] + 0.9, hang[2]]} b={[hang[0] + 0.7, hang[1] + 0.9, hang[2]]} through={[[hang[0] - 0.8, hang[1] + 0.2, hang[2]], [hang[0] - 0.75, hang[1] + 0.92, hang[2]], [hang[0], hang[1] + 1.3, hang[2]], [hang[0] + 0.75, hang[1] + 0.92, hang[2]], [hang[0] + 0.8, hang[1] + 0.2, hang[2]]]} r={0.035} />
    </group>
  );
};

/** a loose roller log from `a` to `b` (one being carried up to the front), radius `r` */
export const Roller: React.FC<{ a: V3; b: V3; r?: number }> = ({ a, b, r = SLEDGE.rr }) => {
  const m = seg(a, b, r);
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  m.decompose(p, q, sc);
  return (
    <group position={p} quaternion={q}>
      <mesh scale={[r, sc.y, r]} geometry={UNIT.log} material={M.rollerWood()} castShadow receiveShadow />
      {[-1, 1].map((k) => <mesh key={k} position={[0, (k * sc.y) / 2 + k * 0.001, 0]} rotation-x={-k * Math.PI / 2} material={M.endGrain()}><circleGeometry args={[r, 16]} /></mesh>)}
    </group>
  );
};

// ---- the sledge and rollers ---------------------------------------------------------------------------------------

export const SLEDGE = {
  /** roller radius and spacing, how many */
  rr: 0.16, rollerGap: 0.9, rollers: 5, rollerLen: 2.1,
  /** runner length (x, back to the upturned tip), centre lines (z), height */
  back: -2.3, tip: 2.45, runnerZ: 0.72, runnerH: 0.28,
  block: [2.6, 1.5, 1.7] as V3,
};
const RUN_Y = TREAD_TOP + 2 * SLEDGE.rr; // runner bottoms
const DECK_Y = RUN_Y + SLEDGE.runnerH + 0.18; // top of the cross beams
/** where the haul ropes tie on the front bar, relative to the HaulBlock's origin (for `pos`, `slip`, `slope`) */
export function sledgeTie(pos: number, slip: number, slope: number, z = 0): V3 {
  const d = pos - slip, lx = d + SLEDGE.tip - 0.12, ly = RUN_Y + 0.42;
  return [lx * Math.cos(slope) - ly * Math.sin(slope), lx * Math.sin(slope) + ly * Math.cos(slope), z];
}
/** the lever grips behind the sledge (z = ±0.85), relative to the HaulBlock's origin */
export function leverGrip(pos: number, slip: number, slope: number, side: 1 | -1): V3 {
  const d = pos - slip, lx = d + SLEDGE.back - 2.3, ly = 1.15;
  return [lx * Math.cos(slope) - ly * Math.sin(slope), lx * Math.sin(slope) + ly * Math.cos(slope), side * 0.9];
}

const runnerShape = (() => {
  const s = new THREE.Shape();
  const { back, tip, runnerH: h } = SLEDGE;
  s.moveTo(back, 0);
  s.lineTo(tip - 0.7, 0);
  s.quadraticCurveTo(tip - 0.15, 0.02, tip, 0.42);
  s.quadraticCurveTo(tip + 0.02, 0.56, tip - 0.14, 0.56);
  s.quadraticCurveTo(tip - 0.3, 0.5, tip - 0.55, h);
  s.lineTo(back + 0.1, h);
  s.quadraticCurveTo(back - 0.04, h, back - 0.04, h - 0.1);
  s.lineTo(back, 0);
  return s;
})();

export const HaulBlock: React.FC<{ pos?: number; slip?: number; slope?: number; levers?: boolean; chock?: number; seed?: string }> = ({
  pos = 0, slip = 0, slope = 0, levers = true, chock = 1, seed = "b",
}) => {
  const d = pos - slip;
  const runnerGeo = useMemo(() => bevelExtrude(runnerShape, 0.26, 0.025), []);
  const { rr, rollerGap: gap, rollers: n, rollerLen } = SLEDGE;
  // rollers travel at half the sledge's speed over the ground: in the sledge's frame they slide back by d/2 and are
  // carried round to the front again
  const span = gap * n;
  const rollers = Array.from({ length: n }, (_, i) => {
    const rel = ((((i * gap - d / 2) % span) + span) % span) - span / 2 + gap / 2 - 0.05;
    return { x: d + rel, ang: -d / (2 * rr) - i * 0.7 };
  });
  const beams = [-1.95, -1.25, -0.55, 0.15, 0.85, 1.55];
  const lash = useMemo(() => {
    const out: Xf[] = [];
    for (const x of beams) for (const z of [-SLEDGE.runnerZ, SLEDGE.runnerZ]) {
      for (const k of [-0.07, 0, 0.07]) out.push(xf([x + k, RUN_Y + SLEDGE.runnerH + 0.04, z], [0, 0, Math.PI / 2], [0.17, 0.17, 0.17]));
    }
    return out;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const pegs = useMemo(() => {
    const out: Xf[] = [];
    for (const x of beams) for (const z of [-1, 1]) out.push(xf([x, RUN_Y + 0.13, z * (SLEDGE.runnerZ + 0.132)], [Math.PI / 2, 0, 0], [0.025, 0.01, 0.025]));
    return out;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [, bh, bd] = SLEDGE.block;
  // ropes lashing the block down: over the top, down the sides to the runners
  const binds = useGeo(() => {
    const geos: THREE.BufferGeometry[] = [];
    for (const x of [-0.75, 0.75]) {
      const pts = [[x, RUN_Y + 0.2, -SLEDGE.runnerZ - 0.15], [x, DECK_Y + 0.3, -bd / 2 - 0.05], [x, DECK_Y + bh + 0.04, -bd / 2 + 0.1], [x, DECK_Y + bh + 0.06, 0], [x, DECK_Y + bh + 0.04, bd / 2 - 0.1], [x, DECK_Y + 0.3, bd / 2 + 0.05], [x, RUN_Y + 0.2, SLEDGE.runnerZ + 0.15]].map((p) => v3(p as V3));
      geos.push(tubeGeo(pts, () => 0.035, 40, 8, 0.1));
    }
    const merged = mergeGeos(geos);
    geos.forEach((g) => g.dispose());
    return merged;
  }, [bd, bh]);
  // the levers and their fulcrum log
  const lev = useMemo(() => {
    const poles: Xf[] = [];
    for (const z of [-0.9, 0.9]) poles.push(seg([SLEDGE.back + 0.25, RUN_Y + 0.05, z * 0.85], [SLEDGE.back - 2.45, 1.2, z], 0.07));
    return poles;
  }, []);
  const chocks = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.45, 0); s.lineTo(0.45, 0.06); s.lineTo(0.02, 0.2); s.lineTo(0, 0.2); s.closePath();
    return bevelExtrude(s, 0.3, 0.015);
  }, []);
  const rearRoller = Math.min(...rollers.map((r) => r.x));
  return (
    <group rotation-z={slope}>
      {rollers.map((r, i) => (
        <group key={i} position={[r.x, TREAD_TOP + rr, 0]} rotation-z={r.ang}>
          <mesh rotation-x={Math.PI / 2} material={M.rollerWood()} castShadow receiveShadow><cylinderGeometry args={[rr, rr, rollerLen, 20]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[0, 0, (s * rollerLen) / 2 + s * 0.001]} rotation-y={s > 0 ? 0 : Math.PI} material={M.endGrain()}><circleGeometry args={[rr, 20]} /></mesh>)}
          {[-0.72, 0.72].map((z) => <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2} material={M.timberDark()}><cylinderGeometry args={[rr + 0.004, rr + 0.004, 0.3, 20]} /></mesh>)}
        </group>
      ))}
      <group position={[d, 0, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={runnerGeo} material={M.timber()} position={[0, RUN_Y, s * SLEDGE.runnerZ]} castShadow receiveShadow />
        ))}
        {beams.map((x) => (
          <mesh key={x} position={[x, RUN_Y + SLEDGE.runnerH + 0.09, 0]} material={M.timberDark()} castShadow receiveShadow>
            <BevelGeometry args={[0.22, 0.18, 2.0]} radius={0.03} />
          </mesh>
        ))}
        {/* the front tie bar between the runner tips, its rope wraps */}
        <mesh position={[SLEDGE.tip - 0.12, RUN_Y + 0.42, 0]} rotation-x={Math.PI / 2} material={M.timberDark()} castShadow><cylinderGeometry args={[0.07, 0.07, 1.72, 14]} /></mesh>
        {[-0.6, 0, 0.6].map((z) => <mesh key={z} position={[SLEDGE.tip - 0.12, RUN_Y + 0.42, z]} rotation-y={Math.PI / 2} material={M.coir()} castShadow><torusGeometry args={[0.085, 0.03, 8, 16]} /></mesh>)}
        <Inst geo={UNIT.ring} material={M.coir()} xfs={lash} />
        <Inst geo={UNIT.cyl} material={M.hair()} xfs={pegs} shadow={false} />
        <GraniteBlock size={SLEDGE.block} seed={seed} position={[-0.15, DECK_Y, 0]} />
        <mesh geometry={binds} material={M.coir()} castShadow />
        {levers && (
          <>
            <Inst geo={UNIT.log} material={M.bark()} xfs={lev} />
            <mesh position={[SLEDGE.back - 0.75, TREAD_TOP + 0.12, 0]} rotation-x={Math.PI / 2} material={M.bark()} castShadow receiveShadow><cylinderGeometry args={[0.13, 0.14, 2.2, 14]} /></mesh>
          </>
        )}
      </group>
      {chock > 0.01 && [-0.7, 0.7].map((z) => (
        <mesh key={z} geometry={chocks} material={M.timber()} position={[rearRoller - rr - 0.47, TREAD_TOP - 0.01, z]} scale={[1, chock, 1]} castShadow receiveShadow />
      ))}
    </group>
  );
};

function mergeGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], nor: number[] = [], idx: number[] = [];
  let off = 0;
  for (const g of geos) {
    const p = g.attributes.position!, u = g.attributes.uv!, n = g.attributes.normal!;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(u.getX(i), u.getY(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
    const ix = g.index!;
    for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + off);
    off += p.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// ---- rope -------------------------------------------------------------------------------------------------------

/** points along a sagging rope from a to b (sag in metres at tension 0; taut at 1) */
export function ropePoints(a: V3, b: V3, sag = 0.5, tension = 0.5, n = 10): V3[] {
  const s = sag * (1 - 0.92 * clamp01(tension));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 4 * s * t * (1 - t), lerp(a[2], b[2], t)] as V3;
  });
}

/** a thick coir rope from `a` to `b`, or through `through` points when given */
export const Rope: React.FC<{ a: V3; b: V3; sag?: number; tension?: number; r?: number; through?: V3[] }> = ({ a, b, sag = 0.5, tension = 0.5, r = 0.045, through }) => {
  const pts = through ?? ropePoints(a, b, sag, tension);
  const key = pts.map((p) => p.map((x) => x.toFixed(3)).join(",")).join(";") + r;
  const geo = useGeo(() => tubeGeo(pts.map(v3), () => r, Math.max(16, pts.length * 6), 8, r * 3.2), [key]);
  return <mesh geometry={geo} material={M.coir()} castShadow receiveShadow />;
};

// ---- the elephant -------------------------------------------------------------------------------------------------

/** an Asian elephant's stride (metres a cycle): move it this far per unit of `walk` so its feet don't slide */
export const ELEPHANT_STRIDE = 1.3;
/** its length (tail root to trunk front), shoulder height, width */
export const ELEPHANT_SIZE: V3 = [4.4, 2.85, 1.6];

function spline1(keys: [number, number][], x: number): number {
  if (x <= keys[0]![0]) return keys[0]![1];
  const last = keys[keys.length - 1]!;
  if (x >= last[0]) return last[1];
  let i = 0;
  while (keys[i + 1]![0] < x) i++;
  const p0 = keys[Math.max(0, i - 1)]!, p1 = keys[i]!, p2 = keys[i + 1]!, p3 = keys[Math.min(keys.length - 1, i + 2)]!;
  const t = (x - p1[0]) / (p2[0] - p1[0]);
  const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0] || 1) * (p2[0] - p1[0]);
  const m2 = (p3[1] - p1[1]) / (p3[0] - p1[0] || 1) * (p2[0] - p1[0]);
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
}

const EL = {
  x0: -1.8, x1: 1.55,
  top: [[-1.8, 2.05], [-1.6, 2.32], [-1.2, 2.58], [-0.5, 2.76], [0.2, 2.74], [0.8, 2.66], [1.3, 2.52], [1.55, 2.4]] as [number, number][],
  bot: [[-1.8, 2.0], [-1.6, 1.62], [-1.2, 1.44], [-0.5, 1.24], [0.2, 1.2], [0.8, 1.32], [1.3, 1.5], [1.55, 1.75]] as [number, number][],
  half: [[-1.8, 0.5], [-1.5, 0.62], [-1.0, 0.68], [-0.4, 0.76], [0.3, 0.74], [0.8, 0.64], [1.3, 0.55], [1.55, 0.5]] as [number, number][],
  hips: [[-1.12, 1.85, 0.44], [0.88, 1.85, 0.42]] as V3[],
};

const elephantBody = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const N = 48, RAD = 28;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, x = lerp(EL.x0, EL.x1, s);
      const env = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * s - 1), 5)));
      const top = spline1(EL.top, x), bot = spline1(EL.bot, x);
      const yc = (top + bot) / 2, ry = ((top - bot) / 2) * env, rz = spline1(EL.half, x) * env;
      for (let j = 0; j <= RAD; j++) {
        const a = (j / RAD) * TAU, c = Math.cos(a), sn = Math.sin(a);
        // a squarer section low on the flanks (superellipse), a ridge of spine on top
        const e = 2.4, cx = Math.sign(c) * Math.pow(Math.abs(c), 2 / e), sy = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / e);
        const spine = sn > 0.95 ? 0.025 * env : 0;
        pos.push(x, yc + ry * sy + spine, rz * cx);
        uv.push(s * 3, j / RAD * 2);
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) {
      const a = i * (RAD + 1) + j, b = a + RAD + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
})();

const earGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    // an Indian elephant's ear: a rounded triangle, broad at the top where it joins the head, a lobe below (x back)
    // a D: the straight front edge is the hinge behind the eye, the round back edge hangs free (x back, y down)
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(0.25, 0.08, 0.6, 0.06, 0.72, -0.12);
    sh.bezierCurveTo(0.84, -0.4, 0.66, -0.78, 0.34, -0.96);
    sh.bezierCurveTo(0.2, -1.02, 0.08, -0.98, 0.03, -0.9);
    sh.lineTo(0, -0.1);
    sh.closePath();
    g = bevelExtrude(sh, 0.045, 0.012, 2, 32);
    // cup it gently toward the head (-z), the top edge rolled outward and forward
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const fold = y > -0.14 ? (y + 0.14) / 0.2 : 0;
      p.setXYZ(i, x - fold * 0.05, y - fold * fold * 0.06, p.getZ(i) - 0.12 * x * x + fold * fold * 0.07);
    }
    g.computeVertexNormals();
    return g;
  };
})();

/** the head and trunk as ONE lofted surface along a spine in the elephant's middle plane: from the neck (inside the
 * body) up over the crown, down the forehead into the trunk's root and on down the trunk, which curls up and in by
 * `curl` and swings by `sw` (z). Sections are ellipses in a fixed frame (N in the xy-plane, Z across), so nothing
 * twists; low twin domes on the crown with a dip between, sunk temples, a lower lip under the root, ringed wrinkles
 * thick at the trunk's root, a rounded tip with its finger. Also returns where the eyes, ear hinges and tip are. */
function headTrunk(curl: number, pull: number, sw: number) {
  const pts: THREE.Vector3[] = [[0.68, 2.12], [1.0, 2.3], [1.4, 2.47], [1.78, 2.6], [2.03, 2.42], [2.1, 2.1]].map(([x, y]) => new THREE.Vector3(x, y, 0));
  let p = pts[pts.length - 1]!.clone(), th = -Math.PI / 2 + 0.22 - 0.15 * pull;
  const LT = 1.85, NT = 16;
  for (let i = 1; i <= NT; i++) {
    const s = i / NT;
    th -= curl * 0.42 * Math.pow(s, 1.6) + 0.012 * Math.sin(s * 6);
    p = p.clone().add(new THREE.Vector3(Math.cos(th), Math.sin(th), 0).multiplyScalar(LT / NT));
    pts.push(new THREE.Vector3(p.x, p.y, sw * s * s));
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const L = curve.getLength();
  const root = 1.81; // arc length to the trunk's root (about)
  const ry = (d: number) => d < root ? spline1([[0, 0.42], [0.33, 0.44], [0.75, 0.46], [1.13, 0.46], [1.43, 0.4], [root, 0.3]], d) : lerp(0.3, 0.06, Math.pow((d - root) / (L - root), 0.7));
  const rz = (d: number) => d < root ? spline1([[0, 0.42], [0.33, 0.42], [0.75, 0.41], [1.13, 0.39], [1.43, 0.35], [root, 0.28]], d) : lerp(0.29, 0.06, Math.pow((d - root) / (L - root), 0.7));
  const NS = 150, NA = 40;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const Z = new THREE.Vector3(0, 0, 1);
  const frameAt = (u: number) => {
    const c = curve.getPointAt(u), T = curve.getTangentAt(u).normalize();
    const N = new THREE.Vector3(-T.y, T.x, 0).normalize();
    return { c, N };
  };
  const surf = (d: number, a: number, c: THREE.Vector3, N: THREE.Vector3) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    let r = 1;
    // twin low domes on the crown, a dip between them
    r += (0.12 * Math.exp(-(((d - 1.15) / 0.16) ** 2)) * Math.exp(-(((Math.abs(sa) - 0.42) / 0.16) ** 2)) * Math.max(0, ca)) / 0.5;
    // sunk temples behind the eyes, a slight sag at the cheeks, the lower lip behind the trunk's root
    r -= 0.07 * Math.exp(-(((d - 1.25) / 0.14) ** 2)) * Math.exp(-(((Math.abs(sa) - 0.9) / 0.2) ** 2));
    r += 0.06 * Math.exp(-(((d - 1.58) / 0.14) ** 2)) * Math.exp(-(((Math.abs(sa) - 0.85) / 0.25) ** 2)) * Math.max(0, -ca + 0.3);
    r += 0.22 * Math.exp(-(((d - 1.75) / 0.09) ** 2)) * Math.max(0, -ca - 0.3);
    // ringed wrinkles down the trunk, deep near its root and fading toward the tip; the rounded tip
    if (d > root - 0.1) {
      const t = clamp01((d - root) / (L - root));
      r *= 1 + (0.09 - 0.07 * t) * Math.pow(Math.max(0, Math.sin(d * 52 + Math.sin(d * 7) * 2)), 4) * (ca < -0.2 ? 0.4 : 1);
      if (d > L - 0.07) r *= Math.sqrt(Math.max(0.02, 1 - ((d - (L - 0.07)) / 0.07) ** 2));
    }
    const yr = ry(d) * r, zr = rz(d) * r;
    return new THREE.Vector3(c.x + N.x * yr * ca, c.y + N.y * yr * ca, c.z + zr * sa);
  };
  for (let i = 0; i <= NS; i++) {
    const u = i / NS, d = u * L, { c, N } = frameAt(u);
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * TAU;
      const v = surf(d, a, c, N);
      pos.push(v.x, v.y, v.z);
      uv.push((d / L) * 1.0, (j / NA) * 2);
    }
  }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const at = (d: number, a: number, out = 0) => {
    const { c, N } = frameAt(clamp01(d / L));
    const v = surf(d, a, c, N), dir = v.clone().sub(c).normalize();
    return v.addScaledVector(dir, out);
  };
  return {
    g,
    eyes: [-1, 1].map((s) => at(1.45, s * 1.45, -0.012)) as THREE.Vector3[],
    ears: [-1, 1].map((s) => at(1.19, s * 1.5, 0.004)) as THREE.Vector3[],
    tip: at(L - 0.02, 0, 0),
    tusk: [-1, 1].map((s) => at(1.73, Math.PI + s * 0.9, -0.05)) as THREE.Vector3[],
  };
}

/** a leg as one smooth tube down a bent spine (thigh, knee, shin, wrist or hock, foot), flaring into a round pad */
function legGeo(hip: THREE.Vector3, knee: THREE.Vector3, wrist: THREE.Vector3, foot: THREE.Vector3, front: boolean): THREE.BufferGeometry {
  const ground = foot.clone().add(new THREE.Vector3(0, -0.15, 0));
  const pts = [new THREE.Vector3(hip.x, hip.y + 0.42, hip.z * 0.55), hip, hip.clone().lerp(knee, 0.55), knee, knee.clone().lerp(wrist, 0.5), wrist, foot, ground];
  const k = front ? 0.94 : 1;
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const L = curve.getLength(), NS = 70, NA = 28;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  // the leg bends in its own xy-plane, so a frame from the tangent and z never twists
  for (let i = 0; i <= NS; i++) {
    const t = i / NS, c = curve.getPointAt(t), T = curve.getTangentAt(t).normalize();
    const N = new THREE.Vector3(-T.y, T.x, 0).normalize();
    // the radius, with soft folds of skin bunched at the knee and the wrist or hock
    const base = k * spline1([[0, 0.18], [0.09, 0.32], [0.2, 0.33], [0.42, 0.26], [0.55, 0.235], [0.7, 0.205], [0.82, 0.2], [0.92, 0.215], [0.97, 0.25], [1, 0.265]], t);
    const bunch = Math.exp(-(((t - 0.5) / 0.06) ** 2)) + Math.exp(-(((t - 0.8) / 0.05) ** 2)) * 0.8;
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * TAU, ca = Math.cos(a), sa = Math.sin(a);
      const fold = 0.025 * bunch * Math.pow(Math.max(0, Math.sin(t * L * 38 + Math.sin(a * 2 + t * 9) * 1.6)), 3) * (0.6 + 0.4 * Math.sin(a * 3 + t * 20));
      const r = base * (1 + fold) * (1 + 0.04 * ca * (front ? -1 : 1) * Math.sin(Math.PI * t));
      pos.push(c.x + N.x * r * ca, c.y + N.y * r * ca, c.z + r * sa);
      uv.push((j / NA) * 1.5, 1 - t);
    }
  }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** the joints of the elephant's body after its lean, in its own frame */
function elephantPose(walk: number, pull: number, slope: number) {
  const bob = 0.035 * Math.sin(walk * TAU * 2);
  const ang = slope * 0.85 - 0.07 * pull;
  const m = new THREE.Matrix4()
    .makeTranslation(0.12 * pull, bob - 0.06 * pull, 0)
    .multiply(new THREE.Matrix4().makeTranslation(0, 1.9, 0))
    .multiply(new THREE.Matrix4().makeRotationZ(ang))
    .multiply(new THREE.Matrix4().makeTranslation(0, -1.9, 0));
  return { m, ang, dx: 0.12 * pull, dy: bob - 0.06 * pull };
}
/** where the haul rope ties on the spreader bar behind the elephant, in its own frame */
export function elephantHitch(walk = 0, pull = 0.5, slope = 0): V3 {
  const p = new THREE.Vector3(-2.45, 1.08, 0).applyMatrix4(elephantPose(walk, pull, slope).m);
  return [p.x, p.y, p.z];
}

function ik2(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): THREE.Vector3 {
  const dv = t.clone().sub(s);
  const d = Math.min(dv.length(), l1 + l2 - 0.002);
  const dir = dv.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return s.clone().add(dir.clone().multiplyScalar(a)).add(bend.multiplyScalar(h));
}

/** a column of skin between two points (an elephant's upper or lower leg) */
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; r2: number; m?: THREE.Material }> = ({ a, b, r, r2, m }) => {
  const d = a.clone().sub(b), len = Math.max(0.01, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={m ?? M.skin()} castShadow receiveShadow>
      <cylinderGeometry args={[r, r2, len, 24, 4]} />
    </mesh>
  );
};
/** rings of folded skin around the lower leg, from the knee down to the foot */
function legFolds(knee: THREE.Vector3, foot: THREE.Vector3, r0: number, r1: number, n: number, seed = ""): Xf[] {
  const d = foot.clone().sub(knee), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize());
  const out: Xf[] = [];
  for (let k = 0; k < n; k++) {
    // bunched at the joints (both ends), fading between: shallow, uneven, partial folds
    const u = R(`lf${seed}${k}u`), end = k % 2 === 0;
    const t = end ? 0.04 + u * u * 0.22 : 0.96 - u * u * 0.22;
    const p = knee.clone().addScaledVector(d, t), r = lerp(r0, r1, t) - 0.004;
    const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler((R(`lf${seed}${k}a`) - 0.5) * 0.5, (R(`lf${seed}${k}b`) - 0.5) * 0.4, R(`lf${seed}${k}c`) * TAU));
    const th = 0.5 + R(`lf${seed}${k}d`) * 1.1;
    out.push(new THREE.Matrix4().compose(p, q.clone().multiply(tilt), new THREE.Vector3(r * (1 + (R(`lf${seed}${k}e`) - 0.5) * 0.06), r, r * th)));
  }
  return out;
}

/** the elephant faces +x, standing on y = 0 around its origin (under the middle of its body) */
export const Elephant: React.FC<{
  /** stride phase: one unit is one full stride (move it ELEPHANT_STRIDE per unit) */
  walk?: number;
  /** 0..1 how hard it leans into the harness */
  pull?: number;
  /** 0..1 how far the trunk curls up and in */
  curl?: number;
  /** the ground's slope under it (radians, rising toward +x) */
  slope?: number;
  mahout?: boolean;
  tusks?: boolean;
  seed?: string;
}> = ({ walk = 0, pull = 0.5, curl = 0.3, slope = 0, mahout = true, tusks = true }) => {
  const pose = elephantPose(walk, pull, slope);
  const tan = Math.tan(slope);
  // legs: lateral-sequence walk; feet planted in stance, lifted and swung forward in swing
  const legs = EL.hips.flatMap(([hx, hy, hz], fi) => [-1, 1].map((side) => {
    const phase = fi === 0 ? (side < 0 ? 0 : 0.5) : side < 0 ? 0.25 : 0.75;
    const u = frac(walk + phase);
    const S = ELEPHANT_STRIDE;
    let fx: number, fy: number;
    if (u < 0.72) { fx = S / 2 - S * (u / 0.72); fy = 0; }
    else { const v = (u - 0.72) / 0.28, e = v * v * (3 - 2 * v); fx = -S / 2 + S * e; fy = 0.24 * Math.sin(Math.PI * v); }
    if (fi === 0) fx -= 0.22 * pull; else fx += 0.05 * pull;
    const fxW = hx + fx;
    const foot = new THREE.Vector3(fxW, 0.16 + fy + fxW * tan, side * (hz + 0.02));
    const hip = new THREE.Vector3(hx, hy, side * hz).applyMatrix4(pose.m);
    // three bones: front legs shoulder -> elbow (points back) -> wrist (points forward) -> foot; hind legs hip ->
    // knee (forward) -> hock (back) -> foot. The lifted foot trails, folding the wrist or hock.
    const fold = fy / 0.24;
    const wrist = foot.clone().add(fi === 0 ? new THREE.Vector3(0.05 + 0.22 * fold, 0.5 - 0.1 * fold, 0) : new THREE.Vector3(-0.12 - 0.1 * fold, 0.55, 0));
    const l1 = fi === 0 ? 0.78 : 0.72, l2 = fi === 0 ? 0.66 : 0.62;
    const knee = ik2(hip, wrist, l1, l2, new THREE.Vector3(fi === 0 ? -1 : 1, 0, 0));
    return { hip, knee, wrist, foot, fi, side, lift: fy };
  }));
  const nails = legs.flatMap((l) => [-0.7, -0.35, 0, 0.35, 0.7].map((k) => xf([l.foot.x + 0.25 * Math.cos(k), l.foot.y - 0.1, l.foot.z + 0.25 * Math.sin(k)], [0, -k, 0], [0.035, 0.045, 0.06])));
  // trunk: hangs from the face and curls up and in by `curl`, swinging a little with the walk
  const sw = 0.12 * Math.sin(walk * TAU + 0.6);
  const trunkKey = `${curl.toFixed(3)},${sw.toFixed(3)},${pull.toFixed(3)}`;
  const ht = useMemo(() => headTrunk(curl, pull, sw), [trunkKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => ht.g.dispose(), [ht]);
  const legKey = legs.map((l) => [l.hip, l.knee, l.wrist, l.foot].map((v) => `${v.x.toFixed(3)},${v.y.toFixed(3)}`).join(";")).join("|");
  const legGeos = useGeo(() => mergeGeos(legs.map((l) => legGeo(l.hip, l.knee, l.wrist, l.foot, l.fi === 0))), [legKey]);
  const tuskGeos = useGeo(() => mergeGeos(ht.tusk.map((b, i) => { const s = i ? 1 : -1; return tubeGeo(
    [[b.x - 0.05, b.y + 0.04, b.z * 0.9], [b.x + 0.18, b.y - 0.12, s * 0.24], [b.x + 0.45, b.y - 0.16, s * 0.28], [b.x + 0.68, b.y - 0.05, s * 0.3]].map((p) => v3(p as V3)),
    (t) => lerp(0.07, 0.015, Math.pow(t, 1.3)), 24, 12, 1); })), [ht]);
  const tailSw = 0.18 * Math.sin(walk * TAU * 1 + 1.3);
  const tail = useGeo(() => tubeGeo([[-1.76, 2.25, 0], [-1.86, 1.9, tailSw * 0.3], [-1.88, 1.45, tailSw * 0.7], [-1.86, 1.1, tailSw]].map((p) => v3(p as V3)), (t) => lerp(0.07, 0.025, t), 20, 10, 1), [tailSw.toFixed(3)]);
  const tuft = useMemo(() => Array.from({ length: 9 }, (_, i) => seg([-1.86, 1.12, tailSw], [-1.86 + (R(`tf${i}`) - 0.5) * 0.12, 0.88, tailSw + (R(`tg${i}`) - 0.5) * 0.12], 0.008)), [tailSw]);
  // harness: side traces from the collar along the flanks to the spreader bar
  const traces = useGeo(() => mergeGeos([-1, 1].map((s) => tubeGeo(
    [[0.92, 1.72, s * 0.66], [0.6, 1.55, s * 0.8], [0.1, 1.45, s * 0.84], [-1.0, 1.38, s * 0.78], [-1.9, 1.2, s * 0.68], [-2.45, 1.08, s * 0.7]].map((p) => v3(p as V3)),
    () => 0.045, 50, 8, 0.14))), []);
  const earFlap = 0.12 * Math.sin(walk * TAU * 2 + 0.4) + 0.05 * pull;
  return (
    <group>
      {/* legs in the elephant's frame (they reach the ground under the lean): one smooth tube each, a sole under it */}
      <mesh geometry={legGeos} material={M.skinLeg()} castShadow receiveShadow />
      {legs.map((l, i) => (
        <group key={i}>
          <mesh position={[l.foot.x, l.foot.y - 0.148, l.foot.z]} rotation-x={-Math.PI / 2} material={M.hair()}><circleGeometry args={[0.265, 24]} /></mesh>
        </group>
      ))}
      <Inst geo={UNIT.sphere} material={M.nail()} xfs={nails} />
      {/* everything above the legs leans with the body */}
      <group position={[pose.dx, pose.dy + 1.9, 0]} rotation-z={pose.ang}>
        <group position={[0, -1.9, 0]}>
          <mesh geometry={elephantBody()} material={M.skin()} castShadow receiveShadow />
          {/* head and trunk: one continuous surface from the neck over the crown down to the trunk's tip */}
          <mesh geometry={ht.g} material={M.skinTrunk()} castShadow receiveShadow />
          {[-1, 1].map((s, k) => {
            const e = ht.eyes[k]!, ear = ht.ears[k]!;
            return (
              <group key={s}>
                {/* a small, deep-set eye, its lids and the wrinkles round it */}
                <group position={e} rotation-y={s > 0 ? 0.25 : Math.PI - 0.25}>
                  <mesh material={M.eye()}><sphereGeometry args={[0.024, 12, 10]} /></mesh>
                  <mesh position={[0.008, 0.004, 0.012]} material={M.ivory()} scale={[0.5, 0.4, 0.3]}><sphereGeometry args={[0.012, 8, 6]} /></mesh>
                  <mesh position={[0, 0.012, 0.006]} rotation-z={0.1} material={M.skin()}><torusGeometry args={[0.03, 0.012, 6, 16, Math.PI]} /></mesh>
                  <mesh position={[0, -0.008, 0.006]} rotation-z={Math.PI} material={M.skin()}><torusGeometry args={[0.028, 0.008, 6, 16, Math.PI]} /></mesh>
                  {[[0.05, 0.4], [0.068, Math.PI + 0.5], [0.085, 0.9]].map(([r, rot], q) => <mesh key={q} position={[0, 0, 0.004]} rotation-z={rot} material={M.skinFold()}><torusGeometry args={[r, 0.003, 4, 14, Math.PI * (0.45 + 0.1 * q)]} /></mesh>)}
                </group>
                {/* ears: thin D-shaped flaps hinged behind the eye, lying close against the head, the top edge rolled forward */}
                <group position={[ear.x, ear.y + 0.17, ear.z]} rotation-y={Math.PI + s * (0.02 + earFlap * 0.3)} rotation-z={0.12}>
                  <mesh geometry={earGeo()} material={M.skinPink()} scale={[0.5, 0.56, -s]} castShadow receiveShadow />
                </group>
              </group>
            );
          })}
          {tusks && <mesh geometry={tuskGeos} material={M.ivory()} castShadow />}
          <mesh geometry={tail} material={M.skin()} castShadow />
          <Inst geo={UNIT.cyl} material={M.hair()} xfs={tuft} />
          {/* harness: a rope collar with a brass bell, a girth band, the saddle cloth and pad, traces to the bar */}
          {/* the padded breast band across the chest, where the traces start */}
          <group position={[0.92, 1.72, 0]} rotation-x={Math.PI / 2}>
            <mesh rotation-z={-Math.PI / 2} scale={[0.95, 1.02, 1.6]} material={M.coir()} castShadow><torusGeometry args={[0.64, 0.085, 12, 30, Math.PI]} /></mesh>
          </group>
          <group position={[1.38, 1.4, 0]}>
            <mesh position={[0, 0.06, 0]} material={M.coir()}><cylinderGeometry args={[0.015, 0.015, 0.14, 6]} /></mesh>
            <mesh position={[0, -0.06, 0]} material={M.brass()} castShadow>
              <latheGeometry args={[[[0.01, 0.06], [0.05, 0.05], [0.07, 0.0], [0.09, -0.09], [0.1, -0.11], [0.0, -0.11]].map(([x, y]) => new THREE.Vector2(x, y)), 20]} />
            </mesh>
          </group>
          <group position={[0.15, 1.97, 0]} rotation-y={Math.PI / 2}>
            <mesh scale={[0.98, 1.02, 1]} material={M.coir()} castShadow><torusGeometry args={[0.8, 0.05, 10, 40]} /></mesh>
          </group>
          <mesh position={[0.05, 1.96, 0]} rotation-z={Math.PI / 2} scale={[0.83, 1, 0.83]} material={M.cloth()} castShadow receiveShadow>
            <cylinderGeometry args={[0.92, 0.92, 1.25, 40, 1, true, Math.PI / 2 - 1.25, 2.5]} />
          </mesh>
          <mesh position={[0.05, 2.0, 0]} rotation-z={Math.PI / 2} scale={[0.8, 1, 0.8]} material={M.coir()} castShadow>
            <cylinderGeometry args={[0.98, 0.98, 0.9, 32, 1, false, Math.PI / 2 - 0.55, 1.1]} />
          </mesh>
          <mesh geometry={traces} material={M.coir()} castShadow />
          <mesh position={[-2.45, 1.08, 0]} rotation-x={Math.PI / 2} material={M.timberDark()} castShadow><cylinderGeometry args={[0.07, 0.07, 1.6, 14]} /></mesh>
          {[-0.7, 0, 0.7].map((z) => <mesh key={z} position={[-2.45, 1.08, z]} rotation-y={Math.PI / 2} material={M.coir()}><torusGeometry args={[0.095, 0.035, 8, 14]} /></mesh>)}
          <mesh position={[-2.5, 1.08, 0]} scale={[1.2, 1, 1]} material={M.coir()} castShadow><sphereGeometry args={[0.11, 12, 10]} /></mesh>
          {mahout && <Mahout />}
        </group>
      </group>
    </group>
  );
};

/** the mahout astride the elephant's neck, his legs down behind the ears, the ankus held up clear of the head */
const Mahout: React.FC = () => {
  const seat: V3 = [1.2, 2.84, 0];
  const hand: V3 = [1.5, 3.2, 0.2], tip: V3 = [1.82, 3.62, 0.24];
  return (
    <group>
      <Labourer feet={[seat[0], seat[1] - 0.93, 0]} hands={[[1.48, 3.08, -0.22], hand]} lean={0.1} turban="#c8462c" legs={[[1.38, 2.2, -0.62], [1.38, 2.2, 0.62]]} skin="#6a4029" />
      <Bone a={v3(hand).add(new THREE.Vector3(-0.08, -0.07, 0))} b={v3(tip)} r={0.014} m={M.timberDark()} />
      <mesh position={tip} rotation-z={-0.6} material={M.brass()}><torusGeometry args={[0.045, 0.008, 6, 10, Math.PI]} /></mesh>
    </group>
  );
};

// ---- the men ------------------------------------------------------------------------------------------------------

const TURBANS = ["#f2ede0", "#d9832b", "#b8362b", "#efe6cf", "#c9a43a", "#f4f0e6"];

/** where Person's head sits (in its own frame) for a lean and crouch */
function headOf(lean: number, crouch: number): THREE.Vector3 {
  const hipY = 0.93 - crouch * 0.12;
  const up = new THREE.Vector3(Math.sin(lean), Math.cos(lean), 0);
  return new THREE.Vector3(0, hipY, 0).add(up.multiplyScalar(0.56)).add(new THREE.Vector3(Math.sin(lean * 0.6), Math.cos(lean * 0.6), 0).multiplyScalar(0.16));
}

const SKINS = ["#7a4c33", "#6a4029", "#86563a"];
const manSkin = (c: string) => mat(`manskin${c}`, () => std({ color: c, roughness: 0.55, metalness: 0 }));

/** a capsule between two points */
const Bone: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material; r2?: number }> = ({ a, b, r, m, r2 }) => {
  const d = b.clone().sub(a), len = Math.max(0.005, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  if (r2 !== undefined) {
    return <mesh position={mid} quaternion={q} material={m} castShadow receiveShadow><cylinderGeometry args={[r2, r, len, 14]} /></mesh>;
  }
  return <mesh position={mid} quaternion={q} material={m} castShadow receiveShadow><capsuleGeometry args={[r, len, 5, 12]} /></mesh>;
};

/** a labourer of the site: bare-chested, a white dhoti tied up at the thighs, a turban; a jointed body (shaped
 * chest, arms with hands that close on two world points, separate legs that step with `walk`), a face with eyes,
 * brows, nose, ears and moustache. Faces +x from `feet`, turned by `yaw`; `lean` bends him forward from the hips. */
export const Labourer: React.FC<{ feet: V3; yaw?: number; hands: [V3, V3]; lean?: number; crouch?: number; turban?: string; basket?: number; walk?: number; skin?: string;
  /** seated astride something: world points for the two ankles (the knees bend outward) */ legs?: [V3, V3] }> = ({
  feet, yaw = 0, hands, lean = 0.1, crouch = 0, turban = TURBANS[0]!, basket, walk = 0, skin, legs: seatLegs,
}) => {
  const sk = manSkin(skin ?? SKINS[Math.floor(Math.abs(feet[0] * 7.3 + feet[2] * 3.1)) % SKINS.length]!);
  const dark = M.hair(), cloth = M.dhoti();
  const inv = new THREE.Matrix4().makeRotationY(-yaw);
  const toLocal = (w: V3) => v3(w).sub(v3(feet)).applyMatrix4(inv);
  const hipY = 0.93 - crouch * 0.12;
  const hip = new THREE.Vector3(-0.06 * lean, hipY, 0);
  const up = new THREE.Vector3(Math.sin(lean), Math.cos(lean), 0);
  const at = (k: number) => hip.clone().addScaledVector(up, k);
  const chest = at(0.4), neck = at(0.56);
  const head = headOf(lean, crouch).add(new THREE.Vector3(-0.06 * lean, 0, 0));
  const fwd = new THREE.Vector3(Math.cos(lean), -Math.sin(lean), 0);
  // legs: one forward, one back, swapping with the walk; the lifted foot clears the ground
  const ph = walk * TAU;
  const legs = [-1, 1].map((s) => {
    const sw = Math.sin(ph + (s > 0 ? Math.PI : 0));
    const lift = Math.max(0, Math.cos(ph + (s > 0 ? Math.PI : 0))) * 0.07 * Math.min(1, Math.abs(walk) > 0 ? 1 : 0);
    const seated = seatLegs?.[s > 0 ? 1 : 0];
    const h = hip.clone().add(new THREE.Vector3(0, -0.03, s * (seated ? 0.16 : 0.1)));
    const ankle = seated ? toLocal(seated) : new THREE.Vector3(0.2 * sw - 0.12 * lean, 0.08 + lift, s * 0.13);
    const knee = ik2(h, ankle, 0.45, 0.42, seated ? new THREE.Vector3(0.6, 0.2, s * 1) : new THREE.Vector3(1, 0.1, s * 0.15));
    return { h, knee, ankle };
  });
  const sh = [-1, 1].map((s) => chest.clone().addScaledVector(up, 0.08).add(new THREE.Vector3(0, 0, s * 0.19)));
  const arms = sh.map((s, i) => {
    const t = toLocal(hands[i]!);
    const el = ik2(s, t, 0.29, 0.28, new THREE.Vector3(-0.4, -1, (i ? 1 : -1) * 0.6));
    const d = s.clone().sub(el).normalize();
    const reach = Math.min(t.clone().sub(s).length(), 0.565);
    const hand = s.clone().add(t.clone().sub(s).normalize().multiplyScalar(reach));
    return { s, el, hand, d };
  });
  return (
    <group position={feet} rotation-y={yaw}>
      {legs.map((l, i) => (
        <group key={i}>
          <Bone a={l.h} b={l.knee} r={0.075} r2={0.06} m={sk} />
          <Bone a={l.knee} b={l.ankle} r={0.06} r2={0.042} m={sk} />
          <mesh position={l.knee} material={sk}><sphereGeometry args={[0.062, 12, 10]} /></mesh>
          {/* calf */}
          <mesh position={l.knee.clone().lerp(l.ankle, 0.3).add(new THREE.Vector3(-0.025, 0, 0))} scale={[0.065, 0.13, 0.06]} material={sk} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>
          {/* bare foot with toes */}
          <group position={[l.ankle.x + 0.05, l.ankle.y - 0.055, l.ankle.z]}>
            <mesh material={sk} castShadow receiveShadow><BevelGeometry args={[0.23, 0.055, 0.09]} radius={0.025} /></mesh>
            {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0.12 - k * 0.006, -0.01, (k - 2) * 0.018]} material={sk}><sphereGeometry args={[0.012 + (k === 0 ? 0.004 : 0), 8, 6]} /></mesh>)}
          </group>
          {/* the dhoti over the thigh */}
          <Bone a={l.h} b={l.h.clone().lerp(l.knee, 0.62)} r={0.09} r2={0.082} m={cloth} />
        </group>
      ))}
      {/* the dhoti at the hips: a wrap, its knot and the pleated front fall */}
      <group position={hip} rotation-z={-lean * 0.9}>
        <mesh material={cloth} castShadow receiveShadow><cylinderGeometry args={[0.16, 0.2, 0.26, 22, 1, false]} /></mesh>
        <mesh position={[0, 0.12, 0]} rotation-x={Math.PI / 2} material={cloth}><torusGeometry args={[0.16, 0.025, 8, 22]} /></mesh>
        <mesh position={[0.17, -0.12, 0]} rotation-z={0.12} material={cloth} castShadow><boxGeometry args={[0.03, 0.3, 0.13]} /></mesh>
        <mesh position={[0.16, 0.12, 0.05]} material={cloth}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
      </group>
      {/* the torso: belly, ribcage, shoulders, collarbones */}
      <Bone a={at(0.08)} b={at(0.28)} r={0.13} m={sk} />
      <mesh position={chest} rotation-z={-lean} scale={[0.13, 0.19, 0.2]} material={sk} castShadow receiveShadow><sphereGeometry args={[1, 22, 16]} /></mesh>
      <mesh position={chest.clone().addScaledVector(fwd, 0.08).addScaledVector(up, 0.02)} rotation-z={-lean} scale={[0.07, 0.08, 0.17]} material={sk}><sphereGeometry args={[1, 16, 10]} /></mesh>
      {sh.map((p, i) => <mesh key={i} position={p} material={sk} castShadow><sphereGeometry args={[0.065, 12, 10]} /></mesh>)}
      <Bone a={sh[0]!} b={sh[1]!} r={0.045} m={sk} />
      <Bone a={chest} b={neck} r={0.05} m={sk} />
      {/* arms: upper arm, forearm, a closed hand with thumb */}
      {arms.map((a, i) => (
        <group key={i}>
          <Bone a={a.s} b={a.el} r={0.05} r2={0.042} m={sk} />
          <Bone a={a.el} b={a.hand} r={0.04} r2={0.032} m={sk} />
          <mesh position={a.hand} scale={[0.048, 0.05, 0.04]} material={sk} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>
          <Bone a={a.hand} b={a.hand.clone().add(new THREE.Vector3(0.03, 0.03, (i ? -1 : 1) * 0.02))} r={0.014} m={sk} />
        </group>
      ))}
      {/* head and face */}
      <group position={head} rotation-z={-lean * 0.35}>
        <mesh scale={[0.1, 0.115, 0.09]} material={sk} castShadow><sphereGeometry args={[1, 24, 18]} /></mesh>
        <mesh position={[0.035, -0.06, 0]} scale={[0.07, 0.055, 0.075]} material={sk} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
        <mesh position={[0.1, -0.005, 0]} rotation-z={-Math.PI / 2} material={sk}><coneGeometry args={[0.02, 0.05, 10]} /></mesh>
        <mesh position={[0.098, -0.032, 0]} scale={[0.012, 0.012, 0.028]} material={sk}><sphereGeometry args={[1, 8, 6]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0.084, 0.022, s * 0.035]} material={M.white()}><sphereGeometry args={[0.014, 10, 8]} /></mesh>
            <mesh position={[0.096, 0.022, s * 0.035]} material={M.eye()}><sphereGeometry args={[0.0075, 8, 6]} /></mesh>
            <mesh position={[0.09, 0.045, s * 0.036]} rotation-x={Math.PI / 2} material={dark}><capsuleGeometry args={[0.006, 0.03, 3, 6]} /></mesh>
            <mesh position={[0.0, 0.0, s * 0.092]} scale={[0.025, 0.035, 0.012]} material={sk}><sphereGeometry args={[1, 10, 8]} /></mesh>
          </group>
        ))}
        <mesh position={[0.098, -0.05, 0]} rotation-x={Math.PI / 2} material={dark}><capsuleGeometry args={[0.011, 0.055, 4, 8]} /></mesh>
        <mesh position={[0.1, -0.075, 0]} rotation-x={Math.PI / 2} material={M.eye()}><capsuleGeometry args={[0.005, 0.03, 3, 6]} /></mesh>
        <mesh position={[-0.02, 0.02, 0]} scale={[0.1, 0.11, 0.093]} material={dark}><sphereGeometry args={[1, 18, 12, Math.PI * 0.6, Math.PI * 1.8, 0, Math.PI * 0.55]} /></mesh>
        {/* turban: wound cloth, a crown and a hanging end */}
        <mesh position={[-0.005, 0.07, 0]} rotation-x={Math.PI / 2} rotation-y={0.15} material={M.turban(turban)} castShadow><torusGeometry args={[0.085, 0.045, 10, 22]} /></mesh>
        <mesh position={[-0.005, 0.1, 0]} rotation-x={Math.PI / 2} rotation-y={-0.2} material={M.turban(turban)} castShadow><torusGeometry args={[0.07, 0.035, 10, 20]} /></mesh>
        <mesh position={[-0.01, 0.115, 0]} scale={[1, 0.55, 1]} material={M.turban(turban)} castShadow><sphereGeometry args={[0.085, 16, 10]} /></mesh>
        <mesh position={[-0.1, 0.0, 0.04]} rotation-z={0.25} material={M.turban(turban)}><boxGeometry args={[0.015, 0.16, 0.07]} /></mesh>
      </group>
      {basket !== undefined && (
        <group position={[head.x, head.y + 0.16, 0]}>
          <mesh rotation-x={Math.PI / 2} material={M.dhoti()}><torusGeometry args={[0.07, 0.025, 6, 14]} /></mesh>
          <mesh position={[0, 0.02, 0]} material={M.basket()} castShadow receiveShadow>
            <latheGeometry args={[[[0, 0], [0.14, 0], [0.24, 0.06], [0.3, 0.17], [0.31, 0.19]].map(([x, y]) => new THREE.Vector2(x, y)), 24]} />
          </mesh>
          <mesh position={[0, 0.21, 0]} rotation-x={Math.PI / 2} material={M.basket()}><torusGeometry args={[0.305, 0.015, 6, 24]} /></mesh>
          {basket > 0.01 && <mesh position={[0, 0.17, 0]} scale={[0.29, 0.14 * basket, 0.29]} material={M.earthTop()} castShadow><sphereGeometry args={[1, 18, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>}
        </group>
      )}
    </group>
  );
};

/** a man's stride (metres a cycle) for `walk` */
export const MAN_STRIDE = 0.7;

/** a team of `n` men in a line from `from` to `to` (points on the ground), leaning on one rope held at hand
 * height; `tie` is where the rope's other end is made fast (the sledge's front bar). */
export const Hauler: React.FC<{ from: V3; to: V3; n?: number; walk?: number; pull?: number; tie?: V3; seed?: string }> = ({
  from, to, n = 8, walk = 0, pull = 0.8, tie, seed = "h",
}) => {
  const a = v3(from), b = v3(to);
  const dir = b.clone().sub(a);
  const flat = new THREE.Vector3(dir.x, 0, dir.z).normalize();
  const yaw = Math.atan2(-flat.z, flat.x);
  const side = new THREE.Vector3(-flat.z, 0, flat.x);
  const men = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const g = a.clone().lerp(b, t);
    const ph = walk + R(`${seed}p${i}`) * 0.3 + i * 0.5;
    const s = i % 2 ? 1 : -1;
    const feet = g.clone().addScaledVector(side, s * 0.24).add(new THREE.Vector3(0, 0.015 * Math.abs(Math.sin(ph * Math.PI * 2)), 0));
    const lean = 0.3 + 0.18 * pull + 0.05 * Math.sin(ph * TAU);
    const grip = (k: number) => g.clone().addScaledVector(flat, k).add(new THREE.Vector3(0, 1.02 - 0.08 * pull + (dir.y / dir.length()) * k, 0));
    const h1 = grip(0.12 + 0.12 * pull), h0 = grip(-0.22);
    return { feet, lean, hands: (s > 0 ? [h0, h1] : [h1, h0]) as [THREE.Vector3, THREE.Vector3], crouch: 0.15 + 0.12 * pull + 0.06 * Math.sin(ph * TAU), turban: TURBANS[Math.floor(R(`${seed}t${i}`) * TURBANS.length)]!, g, ph };
  });
  const ropePts: V3[] = [];
  const first = men[0]!.g.clone().addScaledVector(flat, -0.4).add(new THREE.Vector3(0, 1.0 - 0.08 * pull, 0));
  if (tie) {
    for (const p of ropePoints(tie, [first.x, first.y, first.z], 0.35, pull, 6).slice(0, -1)) ropePts.push(p);
  }
  for (const m of men) { const g = m.g.clone().add(new THREE.Vector3(0, 1.02 - 0.08 * pull, 0)); ropePts.push([g.x, g.y - 0.02, g.z]); }
  const end = b.clone().addScaledVector(flat, 0.5);
  ropePts.push([end.x, end.y + 0.55, end.z], [end.x + flat.x * 0.5, end.y + 0.06, end.z + flat.z * 0.5], [end.x + flat.x * 1.4, end.y + 0.06, end.z + flat.z * 1.4 + 0.2]);
  return (
    <group>
      {men.map((m, i) => (
        <Labourer key={i} feet={[m.feet.x, m.feet.y, m.feet.z]} yaw={yaw} hands={[[m.hands[0].x, m.hands[0].y, m.hands[0].z], [m.hands[1].x, m.hands[1].y, m.hands[1].z]]} lean={m.lean} crouch={m.crouch} turban={m.turban} walk={m.ph} />
      ))}
      <Rope a={ropePts[0]!} b={ropePts[ropePts.length - 1]!} through={ropePts} r={0.04} />
    </group>
  );
};

/** a man carrying a basket of earth on his head, steadying it with both hands; `full` 0..1, `walk` phase */
export const BasketCarrier: React.FC<{ feet: V3; yaw?: number; walk?: number; full?: number; turban?: string }> = ({ feet, yaw = 0, walk = 0, full = 1, turban = TURBANS[1]! }) => {
  const bob = 0.02 * Math.abs(Math.sin(walk * Math.PI * 2));
  const f: V3 = [feet[0], feet[1] + bob, feet[2]];
  const head = headOf(0.05, 0);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const hand = (z: number): V3 => {
    const lx = head.x + 0.02, ly = head.y + 0.28, lz = z;
    return [f[0] + lx * c + lz * s, f[1] + ly, f[2] - lx * s + lz * c];
  };
  return <Labourer feet={f} yaw={yaw} hands={[hand(-0.28), hand(0.28)]} lean={0.05} turban={turban} basket={full} walk={walk} />;
};

// ---- the scaffold -------------------------------------------------------------------------------------------------

/** a timber scaffold of lashed poles, origin at the middle of its base: `w` along x, `d` along z, `h` tall, a
 * plank deck at `deck` height */
export const Scaffold: React.FC<{ w?: number; d?: number; h?: number; deck?: number; seed?: string }> = ({ w = 4.5, d = 8, h = 9, deck = 6, seed = "s" }) => {
  const parts = useMemo(() => {
    const poles: Xf[] = [], ledgers: Xf[] = [], lash: Xf[] = [], planks: Xf[] = [], braces: Xf[] = [];
    const xs = [-w / 2, 0, w / 2], zs = Array.from({ length: 5 }, (_, i) => -d / 2 + (i * d) / 4);
    const top = (x: number, z: number) => h - 0.4 + R(`${seed}h${x}${z}`) * 0.8;
    const lean = (x: number, z: number): V3 => [(R(`${seed}lx${x}${z}`) - 0.5) * 0.12, 0, (R(`${seed}lz${x}${z}`) - 0.5) * 0.12];
    for (const x of xs) for (const z of zs) {
      const l = lean(x, z);
      poles.push(seg([x, 0, z], [x + l[0], top(x, z), z + l[2]], 0.075));
    }
    for (let y = 1.5; y < h - 0.3; y += 1.5) {
      for (const x of xs) ledgers.push(seg([x, y, -d / 2 - 0.3], [x, y + 0.04, d / 2 + 0.3], 0.055));
      for (const z of zs) ledgers.push(seg([-w / 2 - 0.3, y + 0.12, z], [w / 2 + 0.3, y + 0.1, z], 0.05));
      for (const x of xs) for (const z of zs) lash.push(xf([x, y + 0.06, z], [Math.PI / 2, 0, 0.7], [0.1, 0.1, 0.1]), xf([x, y + 0.1, z], [0, 0.7, Math.PI / 2], [0.1, 0.1, 0.1]));
    }
    // diagonal braces on the outer faces
    for (let i = 0; i < 4; i++) for (const x of [-w / 2 - 0.08, w / 2 + 0.08]) {
      const z0 = zs[i]!, z1 = zs[i + 1]!;
      braces.push(seg([x, 0.2, i % 2 ? z1 : z0], [x, Math.min(h - 0.5, 4.6), i % 2 ? z0 : z1], 0.045));
    }
    for (const z of [-d / 2 - 0.08, d / 2 + 0.08]) braces.push(seg([-w / 2, 0.2, z], [w / 2, 4.4, z], 0.045), seg([w / 2, 3, z], [-w / 2, h - 0.6, z], 0.045));
    // the deck: rough planks across, slightly uneven
    for (let z = -d / 2 + 0.15; z < d / 2; z += 0.31) {
      planks.push(xf([0, deck + 0.04 + (R(`${seed}pk${z}`) - 0.5) * 0.02, z + (R(`${seed}pz${z}`) - 0.5) * 0.03], [0, (R(`${seed}py${z}`) - 0.5) * 0.03, 0], [w + 0.5, 0.06, 0.28]));
    }
    return { poles, ledgers, lash, planks, braces };
  }, [w, d, h, deck, seed]);
  // a ladder up the side
  const ladder = useMemo(() => {
    const out: Xf[] = [];
    const x0 = w / 2 + 0.6, z = d / 2 - 1.0;
    out.push(seg([x0, 0, z - 0.25], [x0 - 0.5, deck + 1, z - 0.25], 0.04), seg([x0, 0, z + 0.25], [x0 - 0.5, deck + 1, z + 0.25], 0.04));
    for (let k = 0.35; k < deck + 0.8; k += 0.35) { const t = k / (deck + 1); out.push(seg([x0 - 0.5 * t, k, z - 0.27], [x0 - 0.5 * t, k, z + 0.27], 0.025)); }
    return out;
  }, [w, d, deck]);
  return (
    <group>
      <Inst geo={UNIT.log} material={M.bark()} xfs={[...parts.poles, ...parts.ledgers, ...parts.braces]} />
      <Inst geo={UNIT.ring} material={M.coir()} xfs={parts.lash} />
      <Inst geo={UNIT.plank} material={M.timber()} xfs={parts.planks} />
      <Inst geo={UNIT.cyl} material={M.timberDark()} xfs={ladder} />
    </group>
  );
};

// ---- dust ---------------------------------------------------------------------------------------------------------

/** soft puffs of red dust kicked up around `at`; `t` in seconds drives them, `amount` 0..1 */
export const Dust: React.FC<{ at: V3; t: number; amount?: number; spread?: number; seed?: string }> = ({ at, t, amount = 1, spread = 1.2, seed = "d" }) => {
  const n = 12;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const ph = frac(t * 0.55 + R(`${seed}${i}`));
        const r = 0.12 + ph * 0.5;
        const m = mat(`dust${seed}${i}`, () => new THREE.MeshStandardMaterial({ color: "#b88e66", roughness: 1, transparent: true, opacity: 0.3, depthWrite: false })) as THREE.MeshStandardMaterial;
        m.opacity = 0.45 * amount * (1 - ph) * Math.min(1, ph * 6);
        return (
          <mesh key={i} material={m} position={[(R(`${seed}x${i}`) - 0.5) * spread - ph * 0.5, 0.06 + ph * 0.35, (R(`${seed}z${i}`) - 0.5) * spread]} scale={[r * 1.4, r * 0.6, r]}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};
