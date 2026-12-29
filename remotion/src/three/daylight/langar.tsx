// The Golden Temple langar (first made for v-20261229-71), in metres, y up, around rotiline.tsx's chapati line (the
// line at the origin, dough moving toward +x, its operator side +z). Three places in one world:
// - the kitchen (`KitchenSet`): grey stone tiles with grout and wet patches, white tiled dado walls with high ventilator
//   windows, a doorway in the back wall (z = LG.backZ) whose two leaves swing open (`door`) onto the dining hall, a side
//   door full of daylight, big brass and steel degs on brick bhattis with lids and steam, steel counters with stacked
//   thalis, atta sacks on a pallet, buckets, tube-light work lamps;
// - the hand-rolling station (`HandStation`) beside the line: a steel table, round wooden chaklas on little feet,
//   belans rolling to and fro, rotis growing under them, a parat of dough balls, flour dust on everything, and a
//   tawa on a ring burner with blue flames where a roti puffs; sevadars in kurtas and patkas at it (`Sevadar`);
// - the dining hall (`HallSet`, `Diners`): a cream marble floor, long jute mats in pangat rows, people sitting
//   cross-legged (instanced: lap, kurta, skin, patka, dupatta or rumal, beard; varied clothes and sizes, children)
//   with steel thalis, katoris of dal and sabzi, rotis and steel tumblers, eating (their right hands go to their
//   mouths), pillars clad in marble, tall arched windows full of daylight; sevadars walking the aisles with roti
//   baskets and buckets of dal (`Basket`, `Bucket`); a board on a pillar (`Board`) that shows a string from props.
// Plus `SeatedPerson` (one non-instanced diner that can hold a plate out), `FlyRoti`, `Steam`, `PanelCounter` (a
// screen over the line's control panel), `LangarWorld` (the stage) and `langarCam` (params.camera on the words).
// Pure functions of their props (seeded random only, no clocks); no figure or word is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DayStage, type V3 } from "./stage";
import { CamNow } from "./jamnagar";
import { Person } from "./models";
import { RL, Roti, RotiLine, Tub, rotiPath, puffAt } from "./rotiline";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { cameraPose } from "../Camera3D";
import { wordCamera, type CamAnchor, type WordCam } from "../Director";
import { BUST_R, bustSkin, faceRelief } from "../Face3D";
import { steel as steelPreset } from "../materials";

export { RL, Roti, RotiLine, Tub, rotiPath, puffAt, Person };
export type { V3, CamAnchor, WordCam };

const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** 0 → 1 eased over `len` frames from `a` */
export const k01 = (f: number, a: number, len: number) => smooth(a, a + Math.max(1, len), f);
/** 0 → 1 → 0 over `len` frames from `hit` */
export const kick = (f: number, hit: number, len = 14) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
const fr = (x: number) => x - Math.floor(x);
const R = (s: string, i: number | string) => random(`lg${s}:${i}`);

// ---- layout ---------------------------------------------------------------------------------------------------------

export const LG = {
  /** the kitchen's back wall (hall side at backZ - wallT), with the hall doorway in it */
  backZ: -4.4,
  wallT: 0.3,
  wallH: 3.7,
  door: { x0: 1.3, x1: 4.3, h: 3.0 },
  kitchen: { x0: -8.6, x1: 9.4, z1: 6.5 },
  /** the side door (daylight) in the kitchen's left wall */
  sideDoor: { z0: 2.2, z1: 4.0, h: 2.6 },
  /** the hand-rolling table beside the line: centre, top height, size */
  station: { at: [-2.3, 0, 2.35] as V3, top: 0.86, len: 3.3, w: 0.84 },
  /** the chaklas along the table (x offsets from its centre) */
  chaklas: [-1.05, 0, 1.05],
  /** the tawa stand at the table's right end */
  tawa: [-0.15, 0, 2.35] as V3,
  tawaTop: 0.86,
  /** the dining hall */
  hall: { x0: -13.5, x1: 18, z1: -40 },
  rowZ: (i: number) => -6.4 - i * 1.9,
  rows: 8,
  seatGap: 0.62,
  pillarsX: [-8.6, -2.8, 2.8, 8.6, 14.4],
  /** the aisle (behind a row) the pillars stand in: after rows 0, 2, 4, 6 */
  pillarZ: (i: number) => -6.4 - i * 1.9 - 0.95,
  pillarW: 0.52,
  /** the pillar that carries the board (x, row index of its aisle) */
  boardPillar: [2.8, 0] as [number, number],
  /** a seated diner's plate, in the diner's own frame (facing +z) */
  plate: [0, 0.012, 0.43] as V3,
};

// ---- textures -------------------------------------------------------------------------------------------------------

function blobs(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a: number) {
  for (let i = 0; i < n; i++) {
    const x = R(seed, i * 5) * w, y = R(seed, i * 5 + 1) * h, r = r0 + R(seed, i * 5 + 2) * (r1 - r0);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, cols[Math.floor(R(seed, i * 5 + 3) * cols.length)]!);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a * (0.5 + 0.5 * R(seed, i * 5 + 4));
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.globalAlpha = 1;
}
function specks(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], s0: number, s1: number, a = 1) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.3 + 0.7 * R(seed, i * 4));
    g.fillStyle = cols[Math.floor(R(seed, i * 4 + 1) * cols.length)]!;
    const s = s0 + R(seed, i * 4 + 2) * (s1 - s0);
    g.fillRect(R(seed, i * 4 + 3) * w, R(seed, i * 4 + 5) * h, s, s);
  }
  g.globalAlpha = 1;
}
const repCache = new Map<string, THREE.Texture>();
/** a cached copy of a texture repeated rx × ry */
function rep(t: THREE.Texture, key: string, rx: number, ry: number): THREE.Texture {
  const k = `${key}:${rx}:${ry}`;
  const hit = repCache.get(k);
  if (hit) return hit;
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  repCache.set(k, c);
  return c;
}

/** the kitchen floor: 4 × 4 grey-beige stone tiles (0.6 m) with dark grout, wear, wet patches */
function kitchenFloorTex() {
  return canvasTexture("lgKfloor", 1024, 1024, (g) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const v = R("kft", i * 4 + j);
      g.fillStyle = `rgb(${Math.round(150 + v * 22)},${Math.round(144 + v * 20)},${Math.round(132 + v * 18)})`;
      g.fillRect(i * 256, j * 256, 256, 256);
    }
    blobs(g, "kfb", 1024, 1024, 70, ["rgba(110,104,94,0.6)", "rgba(196,190,178,0.6)"], 30, 120, 0.35);
    specks(g, "kfs", 1024, 1024, 5000, ["#7d776c", "#c7c1b4", "#5f5a52"], 1, 3, 0.5);
    blobs(g, "kfw", 1024, 1024, 8, ["rgba(70,66,60,0.7)"], 80, 200, 0.35);
    g.fillStyle = "#4e4a44";
    for (let i = 0; i <= 4; i++) { g.fillRect(i * 256 - 3, 0, 6, 1024); g.fillRect(0, i * 256 - 3, 1024, 6); }
    specks(g, "kff", 1024, 1024, 1500, ["#f2ede2"], 1, 2.2, 0.5);
  });
}
/** white glazed wall tiles (0.3 m) with grey grout over a cream painted wall: v 0..0.42 tiles, above paint */
function kitchenWallTex() {
  return canvasTexture("lgKwall", 1024, 1024, (g) => {
    g.fillStyle = "#e9e2d2"; g.fillRect(0, 0, 1024, 1024);
    blobs(g, "kwp", 1024, 1024, 60, ["rgba(200,188,160,0.6)", "rgba(250,246,236,0.6)"], 40, 160, 0.4);
    const top = 1024 * 0.58;
    g.fillStyle = "#f1f1ee"; g.fillRect(0, top, 1024, 1024 - top);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
      g.fillStyle = `rgba(${200 + Math.round(R("kwt", i * 6 + j) * 40)},${205 + Math.round(R("kwu", i * 6 + j) * 35)},${210 + Math.round(R("kwv", i * 6 + j) * 30)},0.35)`;
      g.fillRect(i * 86 + 2, top + j * 72 + 2, 82, 68);
    }
    g.fillStyle = "#9a9a94";
    for (let i = 0; i <= 12; i++) g.fillRect(i * 86 - 1.5, top, 3, 1024 - top);
    for (let j = 0; j <= 6; j++) g.fillRect(0, top + j * 72 - 1.5, 1024, 3);
    g.fillStyle = "#8a8478"; g.fillRect(0, top - 8, 1024, 8);
    blobs(g, "kws", 1024, 1024, 14, ["rgba(140,120,90,0.5)"], 20, 80, 0.25);
  }, true);
}
/** the hall floor: cream marble slabs with grey veins and a dark border line */
function marbleTex() {
  return canvasTexture("lgMarble", 1024, 1024, (g) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const v = R("mbt", i * 2 + j);
      g.fillStyle = `rgb(${Math.round(226 + v * 14)},${Math.round(218 + v * 12)},${Math.round(200 + v * 12)})`;
      g.fillRect(i * 512, j * 512, 512, 512);
    }
    blobs(g, "mbb", 1024, 1024, 50, ["rgba(196,186,166,0.6)", "rgba(250,246,236,0.6)"], 50, 160, 0.4);
    g.lineWidth = 1.6;
    for (let k = 0; k < 26; k++) {
      g.strokeStyle = `rgba(120,116,108,${0.12 + R("mbv", k) * 0.22})`;
      let x = R("mbx", k) * 1024, y = R("mby", k) * 1024;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 10; s++) { x += (R("mbdx", k * 10 + s) - 0.3) * 70; y += (R("mbdy", k * 10 + s) - 0.5) * 70; g.lineTo(x, y); }
      g.stroke();
    }
    g.fillStyle = "#b8ae98";
    for (let i = 0; i <= 2; i++) { g.fillRect(i * 512 - 2, 0, 4, 1024); g.fillRect(0, i * 512 - 2, 1024, 4); }
  });
}
/** a long jute mat (tat patti): woven stripes along u, a maroon border band at both edges of v */
function matTex() {
  return canvasTexture("lgMat", 512, 256, (g) => {
    g.fillStyle = "#b99a68"; g.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 3) { g.fillStyle = R("mty", y) > 0.5 ? "rgba(150,118,72,0.55)" : "rgba(214,190,144,0.5)"; g.fillRect(0, y, 512, 1.5); }
    for (let x = 0; x < 512; x += 6) { g.fillStyle = "rgba(120,92,52,0.18)"; g.fillRect(x, 0, 1, 256); }
    for (const y0 of [8, 226]) { g.fillStyle = "#7a2a24"; g.fillRect(0, y0, 512, 22); g.fillStyle = "#c79a3a"; g.fillRect(0, y0 + 9, 512, 4); }
    blobs(g, "mtb", 512, 256, 20, ["rgba(90,70,40,0.5)"], 10, 40, 0.25);
  });
}
/** wood: sheesham grain for the chaklas and belans */
function woodTex() {
  return canvasTexture("lgWood", 512, 512, (g) => {
    g.fillStyle = "#9a6a3c"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = R("wdc", i) > 0.5 ? "rgba(96,58,28,0.45)" : "rgba(190,140,86,0.35)";
      g.lineWidth = 1 + R("wdw", i) * 3;
      const y = R("wdy", i) * 512;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 6 * R("wda", i));
      g.stroke();
    }
    specks(g, "wds", 512, 512, 900, ["#5c3a1c", "#c49a64"], 1, 2, 0.5);
    blobs(g, "wdf", 512, 512, 20, ["rgba(240,232,214,0.7)"], 20, 70, 0.35);
  });
}
/** basket weave (cane) */
function weaveTex() {
  return canvasTexture("lgWeave", 256, 256, (g) => {
    g.fillStyle = "#8a6232"; g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const up = (i + j) % 2 === 0;
      g.fillStyle = up ? "#d1a35e" : "#b4823e";
      g.fillRect(i * 16 + 1, j * 16 + (up ? 1 : 4), 14, up ? 14 : 8);
      g.fillStyle = "rgba(60,40,18,0.35)"; g.fillRect(i * 16, j * 16, 16, 1);
    }
  });
}
/** a baked roti, golden with brown blisters */
function rotiTex() {
  return canvasTexture("lgRoti", 256, 256, (g) => {
    g.fillStyle = "#e3c080"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      const a = R("rta", i) * TAU, d = Math.sqrt(R("rtd", i)) * 115;
      const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, r = 3 + R("rtr", i) * 9;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, R("rtk", i) > 0.8 ? "rgba(60,30,12,0.9)" : "rgba(150,90,38,0.8)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    specks(g, "rtf", 256, 256, 500, ["#f6eedc"], 1, 2, 0.6);
  });
}
function doughTex() {
  return canvasTexture("lgDough", 256, 256, (g) => {
    g.fillStyle = "#e8d6ae"; g.fillRect(0, 0, 256, 256);
    blobs(g, "dgb", 256, 256, 30, ["rgba(214,190,146,0.8)", "rgba(248,240,220,0.8)"], 16, 50, 0.5);
    specks(g, "dgs", 256, 256, 900, ["#f8f3e6", "#cdb48a"], 1, 2, 0.7);
  });
}
/** a jute sack with print stripes */
function sackTex() {
  return canvasTexture("lgSack", 256, 256, (g) => {
    g.fillStyle = "#e4dcc8"; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) { g.fillStyle = "rgba(160,150,128,0.25)"; g.fillRect(0, y, 256, 1); }
    for (let x = 0; x < 256; x += 2) { g.fillStyle = "rgba(160,150,128,0.18)"; g.fillRect(x, 0, 1, 256); }
    g.fillStyle = "#2f6e3a"; g.fillRect(0, 70, 256, 10); g.fillRect(0, 176, 256, 10);
    g.fillStyle = "#b33a2a"; g.fillRect(70, 100, 116, 56);
    blobs(g, "sks", 256, 256, 12, ["rgba(255,255,255,0.8)"], 10, 40, 0.4);
  });
}
function puffAlpha() {
  return canvasTexture("lgPuffA", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.6, "#7a7a7a"); gr.addColorStop(1, "#000000");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }, false);
}
/** soft dents and hairline scratches (a bump map for steel) */
function dentTex() {
  return canvasTexture("lgDent", 512, 512, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
    blobs(g, "dnt", 512, 512, 26, ["rgba(40,40,40,0.9)", "rgba(200,200,200,0.9)"], 12, 46, 0.35);
    g.strokeStyle = "rgba(160,160,160,0.35)"; g.lineWidth = 0.8;
    for (let i = 0; i < 160; i++) { const x = R("scx", i) * 512, y = R("scy", i) * 512, a = R("sca", i) * TAU, l = 10 + R("scl", i) * 50; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }, false);
}
/** soft round puff for steam and flour in the air */
function puffTex() {
  return canvasTexture("lgPuff", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.5, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}
/** a board's enamel face: `label` (Devanagari) over `value` (a figure from props) and an optional `sub` */
function boardTex(label: string, value: string, sub: string) {
  return canvasTexture(`lgBoard:${label}|${value}|${sub}`, 1024, 768, (g) => {
    g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 1024, 768);
    blobs(g, "bdb", 1024, 768, 20, ["rgba(200,190,170,0.5)"], 40, 160, 0.3);
    g.strokeStyle = "#1d3f8a"; g.lineWidth = 16; g.strokeRect(28, 28, 968, 712);
    g.fillStyle = "#1d3f8a"; g.fillRect(28, 28, 968, 190);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#ffffff"; g.font = "bold 112px 'Noto Sans Devanagari', Poppins, Arial, sans-serif";
    g.fillText(label, 512, 128);
    let fs = 300;
    g.font = `800 ${fs}px Poppins, 'Noto Sans Devanagari', Arial, sans-serif`;
    while (g.measureText(value).width > 900 && fs > 100) { fs -= 10; g.font = `800 ${fs}px Poppins, 'Noto Sans Devanagari', Arial, sans-serif`; }
    g.fillStyle = "#141414"; g.fillText(value, 512, sub ? 430 : 470);
    if (sub) { g.font = "bold 96px 'Noto Sans Devanagari', Poppins, Arial, sans-serif"; g.fillStyle = "#7a2a24"; g.fillText(sub, 512, 650); }
  });
}
/** the machine's counter screen: a dark HMI with a label and a big green figure */
function counterTex(label: string, value: string) {
  return canvasTexture(`lgCount:${label}|${value}`, 1024, 640, (g) => {
    g.fillStyle = "#0d1a1f"; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = "#16323a"; g.fillRect(0, 0, 1024, 150);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#cfe8ee"; g.font = "bold 96px 'Noto Sans Devanagari', Poppins, Arial, sans-serif"; g.fillText(label, 512, 78);
    let fs = 280;
    g.font = `800 ${fs}px Poppins, Arial, sans-serif`;
    while (g.measureText(value).width > 940 && fs > 90) { fs -= 10; g.font = `800 ${fs}px Poppins, Arial, sans-serif`; }
    g.fillStyle = "#5cf08a"; g.shadowColor = "#5cf08a"; g.shadowBlur = 24; g.fillText(value, 512, 400); g.shadowBlur = 0;
  });
}

// ---- materials ------------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function cached<M extends THREE.Material>(k: string, make: () => M): M {
  const hit = matCache.get(k);
  if (hit) return hit as M;
  const m = make();
  matCache.set(k, m);
  return m;
}
const std = (k: string, o: THREE.MeshStandardMaterialParameters, hint: Parameters<typeof finish>[1]) => cached(k, () => finish(new THREE.MeshStandardMaterial(o), hint));
export const LM = {
  /** polished stainless for thalis, katoris, tumblers and baltis: shiny, a few soft dents and fine scratches */
  steel: () => cached("steelDent", () => { const m = steelPreset("#e4e6e8").clone(); m.roughness = 0.2; m.bumpMap = dentTex(); m.bumpScale = 1.2; m.envMapIntensity = 0.9; return m; }),
  steelBrushed: () => std("steelB", { color: "#d2cfc8", metalness: 0.55, roughness: 0.5, envMapIntensity: 0.25 }, "brushed"),
  brass: () => std("brass", { color: "#c4964a", metalness: 0.95, roughness: 0.34 }, "metal"),
  iron: () => std("iron", { color: "#2b2826", metalness: 0.6, roughness: 0.62 }, "metal"),
  wood: () => std("wood", { color: "#ffffff", map: woodTex(), roughness: 0.7 }, "clay"),
  weave: () => std("weave", { color: "#ffffff", map: rep(weaveTex(), "wv", 6, 1), roughness: 0.85, side: THREE.DoubleSide }, "clay"),
  cloth: () => std("cloth", { color: "#f3efe6", roughness: 0.95, side: THREE.DoubleSide }, "clay"),
  roti: () => std("roti", { color: "#ffffff", map: rotiTex(), roughness: 0.8 }, "clay"),
  rotiRaw: () => std("rotiR", { color: "#f0dfba", map: doughTex(), roughness: 0.9 }, "clay"),
  dough: () => std("dough", { color: "#ffffff", map: doughTex(), roughness: 0.88 }, "clay"),
  flour: () => std("flour", { color: "#f7f3ea", roughness: 1 }, "clay"),
  flourDust: () => cached("flourD", () => new THREE.MeshStandardMaterial({ color: "#f4efe4", roughness: 1, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })),
  flourHaze: () => cached("flourH", () => new THREE.MeshStandardMaterial({ color: "#f4efe4", roughness: 1, transparent: true, opacity: 0.3, alphaMap: puffAlpha(), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })),
  dal: () => std("dal", { color: "#d8a02a", roughness: 0.35 }, "gloss"),
  sabzi: () => std("sabzi", { color: "#8e5a24", roughness: 0.6 }, "clay"),
  kheer: () => std("kheer", { color: "#efe4c6", roughness: 0.4 }, "gloss"),
  brick: () => std("brick", { color: "#9a5a3e", roughness: 0.95 }, "concrete"),
  plaster: () => std("plaster", { color: "#eee6d6", roughness: 0.92 }, "concrete"),
  marbleClad: () => std("mclad", { color: "#ffffff", map: rep(marbleTex(), "mc", 0.5, 2), roughness: 0.3 }, "ceramic"),
  marbleFloor: (rx: number, ry: number) => std(`mfloor${rx}:${ry}`, { color: "#ffffff", map: rep(marbleTex(), "mf", rx, ry), roughness: 0.32, envMapIntensity: 0.5 }, "ceramic"),
  kFloor: (rx: number, ry: number) => std(`kfloor${rx}:${ry}`, { color: "#ffffff", map: rep(kitchenFloorTex(), "kf", rx, ry), roughness: 0.6 }, "ceramic"),
  kWall: (rx: number) => std(`kwall${rx}`, { color: "#ffffff", map: rep(kitchenWallTex(), "kw", rx, 1), roughness: 0.45, side: THREE.DoubleSide }, "ceramic"),
  mat: (rx: number) => std(`mat${rx}`, { color: "#ffffff", map: rep(matTex(), "mt", rx, 1), roughness: 0.95 }, "clay"),
  sack: () => std("sack", { color: "#ffffff", map: sackTex(), roughness: 0.95 }, "clay"),
  doorWood: () => std("dwood", { color: "#6e4426", map: woodTex(), roughness: 0.6 }, "paint"),
  daylight: () => cached("daylight", () => new THREE.MeshStandardMaterial({ color: "#fffaf0", emissive: "#fff4dc", emissiveIntensity: 1.25, roughness: 1 })),
  tube: () => cached("tube", () => new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff2d8", emissiveIntensity: 1.6 })),
  flame: () => cached("flame", () => new THREE.MeshStandardMaterial({ color: "#5aa8ff", emissive: "#3f86ff", emissiveIntensity: 2.2, transparent: true, opacity: 0.82, depthWrite: false })),
  flameCore: () => cached("flameC", () => new THREE.MeshStandardMaterial({ color: "#c8e4ff", emissive: "#a8d0ff", emissiveIntensity: 2.4, transparent: true, opacity: 0.9, depthWrite: false })),
  dark: () => std("dark", { color: "#141110", roughness: 0.5 }, "clay"),
  hair: () => std("hairB", { color: "#17120f", roughness: 0.55 }, "clay"),
  /** a white material that takes per-instance colours */
  tint: (k: string, rough = 0.9) => std(`tint${k}`, { color: "#ffffff", roughness: rough }, "clay"),
  water: () => cached("lgWater", () => new THREE.MeshPhysicalMaterial({ color: "#bfe4ff", roughness: 0.05, metalness: 0, clearcoat: 1, emissive: "#2a6a9a", emissiveIntensity: 0.25 })),
  glass: () => cached("lgGlass", () => new THREE.MeshPhysicalMaterial({ color: "#dfe9ee", roughness: 0.1, transmission: 0.6, transparent: true, opacity: 0.5 })),
};

// ---- geometry helpers ---------------------------------------------------------------------------------------------

const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
/** a capsule from a to b */
function segGeo(a: V3, b: V3, r: number, sides = 9): THREE.BufferGeometry {
  const A = v3(a), B = v3(b);
  const len = Math.max(0.001, A.distanceTo(B));
  const g = new THREE.CapsuleGeometry(r, len, 3, sides);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}
/** a sphere (or a cap of one, theta from the top) at c scaled by s */
function ballGeo(c: V3, r: number, s: V3 = [1, 1, 1], theta: [number, number] = [0, Math.PI], rx = 0, seg: [number, number] = [14, 10]): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(r, seg[0], seg[1], 0, TAU, theta[0], theta[1]);
  g.applyMatrix4(new THREE.Matrix4().compose(v3(c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), v3(s)));
  return g;
}
function cylGeo(c: V3, rt: number, rb: number, h: number, rx = 0, open = false, seg = 16): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
  g.applyMatrix4(new THREE.Matrix4().compose(v3(c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(1, 1, 1)));
  return g;
}
const lathe = (pts: [number, number][], seg = 32) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
function merge(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const clean = gs.map((g) => { const n = g.index ? g : g; for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k); return n; });
  return mergeGeometries(clean, false) ?? clean[0]!;
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const mtx = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1) => {
  _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); _p.set(p[0], p[1], p[2]);
  if (typeof s === "number") _s.set(s, s, s); else _s.set(s[0], s[1], s[2]);
  return new THREE.Matrix4().compose(_p, _q, _s);
};

/** an instanced mesh from a list of matrices (colours optional) */
export const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; xs: THREE.Matrix4[]; cols?: THREE.Color[]; shadow?: boolean }> = ({ g, m, xs, cols, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cap = Math.max(1, xs.length);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    xs.forEach((x, i) => { im.setMatrixAt(i, x); if (cols?.[i]) im.setColorAt(i, cols[i]!); });
    im.count = xs.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
  }, [xs, cols]);
  return <instancedMesh key={cap} ref={ref} args={[g, m, cap]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; radius?: number; shadow?: boolean }> = ({ p, s, m, r = [0, 0, 0], radius, shadow = true }) => (
  <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow><BevelGeometry args={s} radius={radius} /></mesh>
);
const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; seg?: number }> = ({ a, b, r, m, seg = 12 }) => {
  const A = v3(a), B = v3(b);
  const len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, len, seg]} /></mesh>;
};

// ---- small things ---------------------------------------------------------------------------------------------------

let GEO: ReturnType<typeof buildGeo> | null = null;
function buildGeo() {
  // the seated diner, facing +z, origin on the floor under the hips (an adult about 0.9 m to the top of the head)
  const lap = merge([
    ballGeo([0, 0.12, -0.06], 0.2, [1, 0.55, 0.8]),
    segGeo([0.1, 0.1, -0.04], [0.27, 0.085, 0.12], 0.07), segGeo([-0.1, 0.1, -0.04], [-0.27, 0.085, 0.12], 0.07),
    segGeo([0.27, 0.075, 0.12], [-0.07, 0.065, 0.24], 0.058), segGeo([-0.27, 0.095, 0.12], [0.07, 0.09, 0.22], 0.058),
  ]);
  const kurta = merge([
    cylGeo([0, 0.43, -0.03], 0.155, 0.2, 0.46, 0.1, false, 18),
    ballGeo([0, 0.64, -0.01], 0.17, [1.05, 0.42, 0.78]),
    new THREE.TorusGeometry(0.056, 0.012, 6, 20).applyMatrix4(mtx([0, 0.675, 0.0], [Math.PI / 2 - 0.1, 0, 0])),
    cylGeo([0, 0.19, -0.02], 0.2, 0.29, 0.13, 0, true, 20),
    segGeo([0.19, 0.62, -0.02], [0.23, 0.42, 0.08], 0.052), segGeo([-0.19, 0.62, -0.02], [-0.23, 0.42, 0.08], 0.052),
  ]);
  const skin = merge([
    cylGeo([0, 0.71, 0.0], 0.048, 0.055, 0.09),
    ballGeo([0, 0.8, 0.02], 0.098, [1, 1.12, 0.96]),
    ballGeo([0, 0.79, 0.11], 0.019, [1, 1.3, 1]),
    ballGeo([0.097, 0.8, 0.01], 0.022, [0.5, 1, 1]), ballGeo([-0.097, 0.8, 0.01], 0.022, [0.5, 1, 1]),
    segGeo([-0.23, 0.42, 0.08], [-0.12, 0.24, 0.27], 0.04), ballGeo([-0.11, 0.23, 0.29], 0.042, [1, 0.7, 1.2]),
    ballGeo([0.12, 0.06, 0.25], 0.045, [1, 0.6, 1.7]), ballGeo([-0.12, 0.08, 0.23], 0.045, [1, 0.6, 1.7]),
  ]);
  const face = merge([ballGeo([0.035, 0.815, 0.1], 0.011), ballGeo([-0.035, 0.815, 0.1], 0.011),
    // the kurta's placket and two buttons, the mouth line
    cylGeo([0, 0.6, 0.128], 0.006, 0.006, 0.14, -0.15, false, 6), ballGeo([0, 0.62, 0.135], 0.007), ballGeo([0, 0.57, 0.142], 0.007),
    segGeo([-0.022, 0.762, 0.098], [0.022, 0.762, 0.098], 0.004, 6),
    segGeo([0.018, 0.846, 0.105], [0.058, 0.843, 0.094], 0.005, 6), segGeo([-0.018, 0.846, 0.105], [-0.058, 0.843, 0.094], 0.005, 6)]);
  const forearm = new THREE.CylinderGeometry(0.036, 0.04, 1, 9); // unit length along y, scaled per instance
  const hand = new THREE.SphereGeometry(0.042, 12, 8);
  // head coverings: a patka/turban (dome with a peak), a dupatta (a hood draped to the shoulders), a rumal (a tight cap)
  const turban = merge([ballGeo([0, 0.825, 0.0], 0.118, [1.04, 0.95, 1.08], [0, Math.PI * 0.55]), ballGeo([0, 0.875, 0.03], 0.085, [1, 1.05, 1.1], [0, Math.PI * 0.6]),
    new THREE.TorusGeometry(0.11, 0.018, 6, 24).applyMatrix4(mtx([0, 0.82, 0.0], [Math.PI / 2 + 0.25, 0, 0], [1, 1.08, 1]))]);
  // the dupatta: a hood over the head and down the back and sides, open round the face
  const cap = new THREE.SphereGeometry(0.114, 20, 6, 0, TAU, 0, Math.PI * 0.3);
  cap.applyMatrix4(mtx([0, 0.808, -0.012], [-0.25, 0, 0], [1.06, 1.12, 1.06]));
  const hood = new THREE.SphereGeometry(0.114, 20, 8, Math.PI / 2 + 0.85, TAU - 1.7, Math.PI * 0.22, Math.PI * 0.42);
  hood.applyMatrix4(mtx([0, 0.808, -0.005], [0, 0, 0], [1.06, 1.12, 1.06]));
  const fall = new THREE.CylinderGeometry(0.112, 0.2, 0.25, 18, 1, true, 1.0, TAU - 2.0);
  fall.applyMatrix4(mtx([0, 0.68, -0.02], [-0.06, 0, 0]));
  const fold = new THREE.TorusGeometry(0.105, 0.012, 6, 20, Math.PI * 1.1).applyMatrix4(mtx([0, 0.86, 0.0], [Math.PI / 2 - 0.5, 0, Math.PI * 0.95]));
  const dupatta = merge([cap, hood, fall, fold]);
  // hair showing under a dupatta or a rumal: a parting at the front
  const hair = merge([ballGeo([0, 0.81, 0.012], 0.101, [1.0, 1.05, 1.0], [0, Math.PI * 0.4], -0.35), ballGeo([0, 0.76, -0.1], 0.04, [1, 1.2, 0.8])]);
  const rumal = merge([ballGeo([0, 0.82, 0.005], 0.106, [1.02, 1.0, 1.02], [0, Math.PI * 0.42]), ballGeo([0, 0.8, -0.1], 0.03, [1.3, 1, 0.8])]);
  const beard = merge([ballGeo([0, 0.735, 0.06], 0.075, [1.05, 1.15, 0.75], [Math.PI * 0.3, Math.PI * 0.7]), segGeo([-0.03, 0.77, 0.105], [0.03, 0.77, 0.105], 0.012, 6)]);
  // the thali, katoris, tumbler, roti
  const plate = lathe([[0, 0], [0.13, 0], [0.145, 0.006], [0.16, 0.022], [0.163, 0.024], [0.158, 0.026], [0.142, 0.01], [0.128, 0.004], [0, 0.004]], 36);
  const katori = lathe([[0, 0], [0.026, 0], [0.034, 0.006], [0.046, 0.032], [0.049, 0.036], [0.045, 0.037], [0.042, 0.033], [0.031, 0.01], [0.022, 0.006], [0, 0.006]], 24);
  const fill = new THREE.CircleGeometry(0.039, 20).applyMatrix4(mtx([0, 0.028, 0], [-Math.PI / 2, 0, 0]));
  const tumbler = lathe([[0, 0], [0.03, 0], [0.032, 0.004], [0.038, 0.11], [0.04, 0.112], [0.036, 0.112], [0.034, 0.104], [0.028, 0.008], [0, 0.008]], 20);
  const roti = new THREE.CylinderGeometry(1, 0.96, 1, 28);
  return { lap, kurta, skin, face, forearm, hand, turban, dupatta, rumal, beard, hair, plate, katori, fill, tumbler, roti };
}
export const lgeo = () => (GEO ??= buildGeo());

// ---- people: sculpted heads, two-bone arms with hands, sitting cross-legged or standing and walking ---------------

const SHIRTS = ["#f2f0e8", "#e9e2cf", "#9cc0dc", "#7a2a3a", "#d9a43a", "#e6a1b4", "#5f8a4e", "#8f969c", "#2d3f6a", "#c95a2a", "#f5f2ea", "#b9d2c4", "#6c3f8a", "#2f7f86"];
const PANTS = ["#f1ede2", "#e3dccb", "#6f747a", "#26324f", "#1d1c1e", "#a4886a", "#eae4d6"];
const COVERS = ["#e8891c", "#2c4fa3", "#f4f1e8", "#f2a11e", "#e8c21c", "#d8507a", "#b8282a", "#6a1f2e", "#1f2c58", "#3f7a3c", "#ff7a1a", "#8a3aa0", "#13788a"];
const SKINS = ["#8a5a3e", "#a06a48", "#6e4630", "#b57e5a", "#7c5038", "#94603f", "#c08b66"];
const BEARDS = ["#16120f", "#2a2420", "#d8d4cc", "#5c5650", "#9a948c"];

export type Cover = "turban" | "patka" | "dupatta" | "rumal";
export type Look = { s: number; child: boolean; shirt: string; pants: string; cover: Cover; coverCol: string; skin: string; beard: string | null; yaw: number; eat: number; phase: number; bowl2: "kheer" | "sabzi" };

/** one diner's look, from a seed */
export function dinerLook(seed: string): Look {
  const r = (k: string) => random(`dn${seed}${k}`);
  const kind = r("k");
  const child = r("c") > 0.86;
  const cover: Cover = child ? (kind < 0.5 ? "patka" : "dupatta") : kind < 0.48 ? "turban" : kind < 0.82 ? "dupatta" : "rumal";
  return {
    s: child ? 0.72 + 0.06 * r("s") : 0.94 + 0.1 * r("s"),
    child,
    shirt: SHIRTS[Math.floor(r("sh") * SHIRTS.length)]!,
    pants: PANTS[Math.floor(r("pa") * PANTS.length)]!,
    cover, coverCol: COVERS[Math.floor(r("co") * COVERS.length)]!,
    skin: SKINS[Math.floor(r("sk") * SKINS.length)]!,
    beard: cover === "turban" && r("b") < 0.75 ? BEARDS[Math.floor(r("bc") * BEARDS.length)]! : null,
    yaw: (r("y") - 0.5) * 0.25,
    eat: 2.6 + r("e") * 2.4, phase: r("ph"),
    bowl2: r("b2") > 0.5 ? "kheer" : "sabzi",
  };
}

// the head: Face3D's sculpted bust head (its relief: brow, eye sockets, nose, lips, chin) at a person's size
const HK = 0.112 / BUST_R[1];
const sst = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function headShape(sx: number, sy: number, sz: number): V3 {
  const [rx, ry, rz] = BUST_R;
  const taper = 1 - 0.24 * sst(-0.1, -0.95, sy);
  const front = sst(0.05, 0.5, sz);
  const flat = sz > 0 ? Math.pow(sz, 0.78) : sz * 1.12;
  return [rx * sx * taper * HK, ry * sy * HK, rz * (flat + front * faceRelief(sx, sy)) * HK];
}
function mapSphere(g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => V3): THREE.BufferGeometry {
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q[0], q[1], q[2]); }
  g.computeVertexNormals();
  return g;
}
/** a surface from a function of (u, v) in 0..1 (rows along v) */
function paramGeo(nu: number, nv: number, fn: (u: number, v: number) => V3): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); pos.push(q[0], q[1], q[2]); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const lerpKeys = (keys: number[][], v: number): number[] => {
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!, b = keys[i]!;
    if (v <= b[0]!) { const t = (v - a[0]!) / (b[0]! - a[0]! || 1); return a.map((x, k) => lerp(x, b[k]!, t)); }
  }
  return keys[keys.length - 1]!;
};

let PGEO: ReturnType<typeof buildPeople> | null = null;
function buildPeople() {
  const head = merge([
    mapSphere(new THREE.SphereGeometry(1, 44, 34), headShape),
    // ears
    ballGeo([BUST_R[0] * HK * 0.97, 0.0, -0.012], 0.022, [0.45, 1, 0.8]), ballGeo([-BUST_R[0] * HK * 0.97, 0.0, -0.012], 0.022, [0.45, 1, 0.8]),
  ]);
  const eye = (side: 1 | -1) => { const p = bustSkin(side * 0.34, 0.11)!; return [p[0] * HK, p[1] * HK, (p[2] - 0.05) * HK] as V3; };
  const sclera = merge([ballGeo(eye(1), 0.07 * HK, [1, 0.62, 1]), ballGeo(eye(-1), 0.07 * HK, [1, 0.62, 1])]);
  const brow = (side: 1 | -1) => { const a = bustSkin(side * 0.16, 0.3)!, b = bustSkin(side * 0.5, 0.27)!; return segGeo([a[0] * HK, a[1] * HK, a[2] * HK + 0.002], [b[0] * HK, b[1] * HK, b[2] * HK], 0.0032, 6); };
  const iris = (side: 1 | -1) => { const c = eye(side); return ballGeo([c[0], c[1], c[2] + 0.07 * HK * 0.8], 0.04 * HK, [1, 1, 0.5]); };
  const dark = merge([iris(1), iris(-1), brow(1), brow(-1)]);
  const lipAt = (v: number) => { const p = bustSkin(0, v)!; return [p[0] * HK, p[1] * HK, p[2] * HK - 0.002] as V3; };
  const lips = merge([ballGeo(lipAt(-0.43), 0.016, [1.25, 0.42, 0.55]), ballGeo(lipAt(-0.515), 0.015, [1.15, 0.5, 0.6])]);
  // hair: a cap on the head's own surface, tipped back (the hairline at the top of the forehead)
  const hair = mapSphere(new THREE.SphereGeometry(1, 36, 16, 0, TAU, 0, 1.36), (x, y, z) => {
    const c = Math.cos(-0.36), sn = Math.sin(-0.36);
    const q = headShape(x, y * c - z * sn, y * sn + z * c);
    return [q[0] * 1.04, q[1] * 1.03 + 0.002, q[2] * 1.04];
  });
  // a tied dastar: wraps crossing in a V over the forehead, rising to the back, a smooth crown
  const W = BUST_R[0] * HK, D = BUST_R[2] * HK;
  const wraps: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const tor = new THREE.TorusGeometry(1, 0.2, 8, 36);
    tor.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(0, 0.028 + i * 0.016, -0.004 - 0.003 * i), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.42 + i * 0.03, 0, side * (0.14 - i * 0.012))), new THREE.Vector3(W * 1.12 - i * 0.003, D * 1.2 - i * 0.004, 0.1)));
    wraps.push(tor);
  }
  const turban = merge([...wraps, ballGeo([0, 0.06, -0.012], 1, [W * 1.02, 0.065, D * 1.08], [0, Math.PI / 2]), ballGeo([0, 0.105, 0.03], 0.028, [1.2, 0.7, 1])]);
  const patka = merge([
    mapSphere(new THREE.SphereGeometry(1, 30, 14, 0, TAU, 0, 1.25), (x, y, z) => { const c = Math.cos(-0.2), sn = Math.sin(-0.2); const q = headShape(x, y * c - z * sn, y * sn + z * c); return [q[0] * 1.07, q[1] * 1.06 + 0.004, q[2] * 1.07]; }),
    ballGeo([0, 0.118, 0.02], 0.036, [1, 0.85, 1]),
    new THREE.TorusGeometry(1, 0.12, 6, 30).applyMatrix4(mtx([0, 0.038, -0.004], [Math.PI / 2 - 0.35, 0, 0], [W * 1.12, D * 1.18, 0.12])),
  ]);
  const rumal = merge([
    mapSphere(new THREE.SphereGeometry(1, 30, 12, 0, TAU, 0, 1.05), (x, y, z) => { const c = Math.cos(-0.3), sn = Math.sin(-0.3); const q = headShape(x, y * c - z * sn, y * sn + z * c); return [q[0] * 1.06, q[1] * 1.05 + 0.003, q[2] * 1.06]; }),
    ballGeo([0, -0.01, -D * 1.05], 0.022, [1.3, 1, 0.8]),
    new THREE.BoxGeometry(0.035, 0.08, 0.006).applyMatrix4(mtx([0.012, -0.05, -D * 1.08], [0.2, 0, 0.15])),
    new THREE.BoxGeometry(0.035, 0.07, 0.006).applyMatrix4(mtx([-0.014, -0.045, -D * 1.07], [0.25, 0, -0.2])),
  ]);
  // a dupatta over the head and shoulders: closed over the crown, open round the face, hanging in folds down the back
  // and in two panels at the front
  // it lies on the crown, falls loose past the ears, spreads over the shoulders and hangs down the back to a soft hem
  const DK = [[0, 0.13, 0, 0], [0.08, 0.126, W * 0.6, D * 0.62], [0.2, 0.095, W * 1.16, D * 1.14], [0.34, 0.03, W * 1.3, D * 1.2], [0.46, -0.045, W * 1.36, D * 1.2], [0.56, -0.1, 0.16, 0.125], [0.68, -0.17, 0.225, 0.15], [0.82, -0.3, 0.25, 0.16], [1, -0.47, 0.255, 0.165]];
  const dupatta = paramGeo(56, 30, (u, v) => {
    const [, y, rx, rz] = lerpKeys(DK, v) as [number, number, number, number];
    const open = 1.0 * sst(0.14, 0.26, v) - 0.4 * sst(0.5, 0.66, v);
    const phi = open + u * (TAU - 2 * open);
    const back = 0.5 - 0.5 * Math.cos(phi);
    const fold = 1 + (0.025 + 0.07 * back) * Math.sin(phi * 9 + v * 4) * sst(0.3, 1, v) + 0.012 * Math.sin(phi * 21 + v * 7) * sst(0.2, 1, v);
    const hem = sst(0.85, 1, v) * (0.02 * Math.sin(phi * 5) + 0.06 * back);
    return [Math.sin(phi) * rx * fold, y - hem - 0.03 * back * sst(0.6, 1, v), Math.cos(phi) * rz * fold - 0.01 - 0.02 * back * sst(0.5, 1, v)];
  });
  // a full beard over the jaw and chin, and a moustache
  const beard = merge([
    paramGeo(20, 10, (u, v) => {
      const sy = lerp(-0.28, -0.98, v), w = Math.sqrt(Math.max(0, 1 - sy * sy)) * 0.98;
      const sx = lerp(-w, w, u);
      const sz = Math.sqrt(Math.max(0.0001, 1 - sx * sx - sy * sy));
      const q = headShape(sx, sy, sz);
      const puff = 1.06 + 0.12 * v;
      return [q[0] * puff, q[1] * (1 + 0.06 * v) - 0.012 * v * v, q[2] * puff];
    }),
    segGeo([-0.022, -0.03, D * 1.0], [0.022, -0.03, D * 1.0], 0.007, 6),
  ]);
  // the torso (kurta) from the hips to the neck, flatter front to back, with a collar
  // (soft vertical folds from the shoulders, a crease at the waist, a few diagonal pulls across the chest)
  const TK = [[0, 0, 0.165], [0.2, 0.12, 0.16], [0.38, 0.22, 0.148], [0.58, 0.34, 0.166], [0.72, 0.42, 0.178], [0.83, 0.49, 0.162], [0.9, 0.535, 0.11], [0.96, 0.56, 0.05], [1, 0.565, 0.001]];
  const torso = paramGeo(40, 30, (u, v) => {
    const [, y, r0] = lerpKeys(TK, v) as [number, number, number];
    const phi = u * TAU;
    const body = sst(0.02, 0.1, v) * (1 - sst(0.86, 0.95, v));
    const r = r0 * (1 + body * (0.025 * Math.sin(phi * 7 + y * 18) + 0.018 * Math.sin(phi * 13 - y * 31) - 0.03 * Math.exp(-(((y - 0.23) / 0.02) ** 2))));
    return [Math.sin(phi) * r, v === 0 ? 0 : y, Math.cos(phi) * r * 0.66];
  });
  const collar = new THREE.TorusGeometry(0.048, 0.011, 6, 20).applyMatrix4(mtx([0, 0.55, 0.004], [Math.PI / 2 - 0.15, 0, 0]));
  // the kurta's skirt: sitting, spread over the lap in folds; standing, to the knees
  const skirtSeat = paramGeo(40, 6, (u, v) => {
    const phi = u * TAU, r = lerp(0.165, 0.33, v) * (1 + 0.05 * Math.sin(phi * 7) * v);
    return [Math.sin(phi) * r, lerp(0.15, 0.085, v) - 0.02 * v * Math.cos(phi * 7), Math.cos(phi) * r * lerp(0.66, 0.85, v) + 0.06 * v];
  });
  const skirtStand = paramGeo(40, 8, (u, v) => {
    const phi = u * TAU, r = lerp(0.168, 0.235, v) * (1 + 0.045 * Math.sin(phi * 8) * v);
    return [Math.sin(phi) * r, -v * 0.46, Math.cos(phi) * r * lerp(0.68, 0.8, v)];
  });
  // a hand: palm, four fingers a little curled, thumb; the wrist at the origin, fingers along +y, palm toward +z
  const hand = merge([
    ballGeo([0, 0.042, 0], 0.036, [1, 1.12, 0.42]),
    // four slim fingers spread apart, each in three bones curling in a little, and a thumb in two
    ...[0, 1, 2, 3].flatMap((i) => {
      const x = -0.027 + i * 0.018, L = 0.062 - Math.abs(i - 1.4) * 0.009, sp = (i - 1.5) * 0.007;
      const a: V3 = [x, 0.074, 0.002], k1: V3 = [x + sp * 0.5, 0.074 + L * 0.45, 0.006], k2: V3 = [x + sp * 0.8, 0.074 + L * 0.78, 0.014], tip: V3 = [x + sp, 0.074 + L, 0.026];
      return [segGeo(a, k1, 0.0062, 6), segGeo(k1, k2, 0.0056, 6), segGeo(k2, tip, 0.005, 6)];
    }),
    segGeo([0.028, 0.026, 0.008], [0.048, 0.05, 0.024], 0.0078, 6), segGeo([0.048, 0.05, 0.024], [0.058, 0.074, 0.036], 0.0068, 6),
  ]);
  const seg = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
  // limbs that taper toward their far end (+y): a loose sleeve flaring at the elbow, a forearm thinning to the wrist,
  // a thigh to the knee, a shin to the ankle
  const sleeve = paramGeo(18, 14, (u, v) => {
    const phi = u * TAU, r = lerp(0.92, 1.14, v) * (1 + 0.07 * Math.sin(phi * 5 + v * 11) * sst(0.4, 1, v) - 0.06 * Math.exp(-(((v - 0.82) / 0.05) ** 2)));
    return [Math.sin(phi) * r, v - 0.5, Math.cos(phi) * r];
  });
  const forearm = new THREE.CylinderGeometry(0.72, 1, 1, 12, 1);
  const thigh = new THREE.CylinderGeometry(0.82, 1, 1, 12, 1);
  const shin = new THREE.CylinderGeometry(0.66, 1, 1, 12, 1);
  const joint = new THREE.SphereGeometry(1, 12, 10);
  const foot = ballGeo([0, 0.03, 0.05], 1, [0.045, 0.035, 0.115]);
  const sandal = new THREE.BoxGeometry(0.1, 0.018, 0.25).applyMatrix4(mtx([0, 0.009, 0.05]));
  const bite = new THREE.CylinderGeometry(1, 1, 1, 14);
  return { head, sclera, dark, lips, hair, turban, patka, rumal, dupatta, beard, torso, collar, skirtSeat, skirtStand, hand, seg, sleeve, forearm, thigh, shin, joint, foot, sandal, bite };
}
const pgeo = () => (PGEO ??= buildPeople());

/** cloth with soft folds (greyscale, tinted per instance) */
function clothTex() {
  return canvasTexture("lgCloth2", 512, 512, (g) => {
    g.fillStyle = "#f0f0f0"; g.fillRect(0, 0, 512, 512);
    // soft creases: short curved shadows in every direction, never parallel streaks (those read as brushed metal)
    for (let i = 0; i < 70; i++) {
      const x = R("cx", i) * 512, y = R("cy", i) * 512, a = R("ca", i) * TAU, l = 30 + R("cl", i) * 90;
      g.strokeStyle = `rgba(70,70,70,${0.06 + 0.1 * R("co", i)})`; g.lineWidth = 4 + R("cw", i) * 10; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    blobs(g, "cb", 512, 512, 40, ["rgba(90,90,90,0.5)", "rgba(255,255,255,0.6)"], 30, 90, 0.25);
    // the weave
    for (let y = 0; y < 512; y += 3) { g.fillStyle = "rgba(0,0,0,0.04)"; g.fillRect(0, y, 512, 1); }
    for (let x = 0; x < 512; x += 3) { g.fillStyle = "rgba(0,0,0,0.03)"; g.fillRect(x, 0, 1, 512); }
    specks(g, "cs", 512, 512, 2500, ["#ffffff", "#c8c8c8"], 1, 1.6, 0.35);
  });
}
/** hair and beard: fine strands running down, light and dark */
function strandTex() {
  return canvasTexture("lgStrand", 256, 256, (g) => {
    g.fillStyle = "#b0b0b0"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = R("stx", i) * 256, y = R("sty", i) * 256, l = 10 + R("stl", i) * 30;
      g.strokeStyle = R("stc", i) > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.45)"; g.lineWidth = 0.8 + R("stw", i);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y + l / 2, x + (R("std", i) - 0.5) * 6, y + l); g.stroke();
    }
  });
}
const PM = {
  skin: () => cached("pmSkin", () => finish(new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.52, sheen: 0.3, sheenColor: "#ffd8c0" }), "clay")),
  cloth: () => cached("pmCloth", () => finish(new THREE.MeshStandardMaterial({ color: "#f8eddc", map: clothTex(), roughness: 1, metalness: 0, envMapIntensity: 0.15, side: THREE.DoubleSide }), "clay")),
  silk: () => cached("pmSilk", () => finish(new THREE.MeshStandardMaterial({ color: "#f6f0e6", map: clothTex(), roughness: 0.8, metalness: 0, envMapIntensity: 0.3, side: THREE.DoubleSide }), "clay")),
  hair: () => cached("pmHair", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: strandTex(), roughness: 0.6 }), "clay")),
  beard: () => cached("pmBeard", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: strandTex(), bumpMap: strandTex(), bumpScale: 2, roughness: 0.75, side: THREE.DoubleSide }), "clay")),
  white: () => cached("pmWhite", () => new THREE.MeshStandardMaterial({ color: "#cfc4b6", roughness: 0.3 })),
  dark: () => cached("pmDark", () => new THREE.MeshStandardMaterial({ color: "#16110e", roughness: 0.4 })),
  sandal: () => cached("pmSandal", () => finish(new THREE.MeshStandardMaterial({ color: "#4a3324", roughness: 0.8 }), "rubber")),
};

/** how a body stands or sits: in its own frame (facing +z, origin on the floor under the hips) */
export type BodyPose = {
  seated: boolean;
  /** the upper body's forward lean (radians) */
  lean?: number;
  /** standing: knee bend 0..1 */
  crouch?: number;
  /** standing: the step phase (steps) */
  walk?: number;
  /** hand targets [right (-x), left (+x)] in the body frame; null leaves the hand at rest */
  hands?: [V3 | null, V3 | null];
  /** seated: 0 the right hand at the thali .. 1 at the mouth (eating) */
  eat?: number;
  /** the right hand holds a bite of roti */
  bite?: boolean;
  /** palms turned up (a hand under a basket's base) */
  palmUp?: [boolean, boolean];
  nod?: number; turn?: number;
};
type PartKind = "skin" | "lip" | "shirt" | "pants" | "cover" | "hair" | "beard" | "white" | "dark" | "sandal" | "roti";
type Part = { g: keyof ReturnType<typeof buildPeople>; k: PartKind; m: THREE.Matrix4 };

/** two-bone reach: elbow and hand for a limb from s toward t, bending toward `pole` */
function reach(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const dv = t.clone().sub(s);
  const d = Math.max(0.05, Math.min(dv.length(), l1 + l2 - 0.004));
  const dir = dv.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return [s.clone().add(dir.clone().multiplyScalar(a)).add(bend.multiplyScalar(h)), s.clone().add(dir.multiplyScalar(d))];
}
const UP = new THREE.Vector3(0, 1, 0);
/** a unit cylinder from a to b of radius r */
const segM = (a: THREE.Vector3, b: THREE.Vector3, r: number) => new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize()), new THREE.Vector3(r, Math.max(0.001, a.distanceTo(b)), r));
const ballM = (c: THREE.Vector3, r: number) => new THREE.Matrix4().compose(c, new THREE.Quaternion(), new THREE.Vector3(r, r, r));

/** every part of one person in `look` and `pose`, placed by `base` (the body frame in the world) */
export function bodyParts(look: Look, pose: BodyPose, base: THREE.Matrix4): Part[] {
  const out: Part[] = [];
  const put = (g: Part["g"], k: PartKind, m: THREE.Matrix4) => out.push({ g, k, m: base.clone().multiply(m) });
  const lean = pose.lean ?? (pose.seated ? 0.12 : 0.06);
  const crouch = clamp01(pose.crouch ?? 0);
  const w = pose.walk ?? 0;
  const hipY = pose.seated ? 0.14 : 0.93 - crouch * 0.22;
  const U = new THREE.Matrix4().compose(new THREE.Vector3(0, hipY, pose.seated ? -0.05 : 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, 0)), new THREE.Vector3(1, 1, 1));
  const inU = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(U);
  // torso, collar, placket
  out.push({ g: "torso", k: "shirt", m: base.clone().multiply(U) });
  out.push({ g: "collar", k: "shirt", m: base.clone().multiply(U) });
  put("seg", "dark", U.clone().multiply(segM(new THREE.Vector3(0, 0.37, 0.112), new THREE.Vector3(0, 0.52, 0.098), 0.0035)));
  // neck, head
  put("seg", "skin", U.clone().multiply(segM(new THREE.Vector3(0, 0.5, 0.0), new THREE.Vector3(0, 0.6, 0.012), 0.042)));
  const H = U.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0, 0.665, 0.02), new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.nod ?? 0, pose.turn ?? 0, 0)), new THREE.Vector3(1, 1, 1)));
  put("head", "skin", H); put("sclera", "white", H); put("dark", "dark", H); put("lips", "lip", H);
  if (look.cover !== "turban") put("hair", "hair", H);
  put(look.cover, "cover", H);
  if (look.beard) put("beard", "beard", H);
  // arms
  const sides: [number, number][] = [[-1, 0], [1, 1]];
  for (const [sd, i] of sides) {
    const S = inU(sd * 0.165, 0.455, 0);
    let T: THREE.Vector3;
    const given = pose.hands?.[i];
    if (given) T = v3(given);
    else if (pose.seated) {
      const restR = new THREE.Vector3(-0.09, 0.1, 0.3), restL = new THREE.Vector3(0.2, 0.16, 0.2);
      T = i === 0 ? restR : restL;
      // eating: the wrist rises in front of the chin, so the fingers end at the lips and the forearm stays clear of the head
      if (i === 0 && pose.eat !== undefined) T = restR.clone().lerp(inU(-0.035, 0.49, 0.27), clamp01(pose.eat));
    } else T = inU(sd * 0.22, -0.02, 0.06);
    const [E, Hd] = reach(S, T, 0.28, 0.255, new THREE.Vector3(sd * 0.5, -0.7, -0.5));
    put("joint", "shirt", ballM(S, 0.05));
    put("sleeve", "shirt", segM(S, E.clone().lerp(Hd, 0.12), 0.046));
    put("joint", "skin", ballM(E, 0.033));
    put("forearm", "skin", segM(E, Hd, 0.034));
    // the hand along the forearm, its palm turned down (or toward the face near the mouth)
    const yb = Hd.clone().sub(E).normalize();
    const eatK = i === 0 && pose.seated ? clamp01(pose.eat ?? 0) : 0;
    const want = pose.palmUp?.[i] ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, -1, 0.2).lerp(new THREE.Vector3(0.3, 0, -1), eatK);
    const zb = want.sub(yb.clone().multiplyScalar(want.dot(yb))).normalize();
    const xb = new THREE.Vector3().crossVectors(yb, zb);
    const HM = new THREE.Matrix4().makeBasis(xb, yb, zb).setPosition(Hd);
    put("hand", "skin", HM);
    if (i === 0 && pose.bite) put("bite", "roti", HM.clone().multiply(mtx([0, 0.1, 0.012], [Math.PI / 2, 0, 0.3], [0.03, 0.004, 0.026])));
  }
  // legs
  if (pose.seated) {
    put("skirtSeat", "shirt", new THREE.Matrix4().makeTranslation(0, 0, -0.05));
    const legs: [V3, V3, V3][] = [[[0.1, 0.1, -0.03], [0.29, 0.088, 0.13], [-0.08, 0.065, 0.24]], [[-0.1, 0.1, -0.03], [-0.29, 0.095, 0.13], [0.08, 0.085, 0.22]]];
    for (const [h, k, a] of legs) {
      const Hh = v3(h), K = v3(k), A = v3(a);
      put("thigh", "pants", segM(Hh, K, 0.078)); put("joint", "pants", ballM(K, 0.064)); put("shin", "pants", segM(K, A, 0.062));
      put("foot", "skin", new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(-(a[0] - k[0]), a[2] - k[2]) + Math.PI, 0.3 * Math.sign(k[0]))), new THREE.Vector3(1, 1, 1)));
    }
  } else {
    put("skirtStand", "shirt", new THREE.Matrix4().compose(new THREE.Vector3(0, hipY, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean * 0.3 + 0.03 * Math.sin(w * Math.PI), 0, 0)), new THREE.Vector3(1, 1, 1)));
    for (const sd of [-1, 1]) {
      const ph = sd * Math.sin(w * Math.PI);
      const Hh = new THREE.Vector3(sd * 0.09, hipY - 0.02, 0);
      const foot = new THREE.Vector3(sd * 0.1, 0.075 + 0.05 * Math.max(0, Math.cos(w * Math.PI) * sd), 0.2 * ph + crouch * 0.05);
      const [K, A] = reach(Hh, foot, 0.44, 0.43, new THREE.Vector3(0, 0, 1));
      put("thigh", "pants", segM(Hh, K, 0.074)); put("joint", "pants", ballM(K, 0.058)); put("shin", "pants", segM(K, A, 0.06));
      const lift = Math.max(0, A.y - 0.075);
      put("foot", "skin", new THREE.Matrix4().makeTranslation(A.x, lift + 0.012, A.z - 0.02));
      put("sandal", "sandal", new THREE.Matrix4().compose(new THREE.Vector3(A.x, lift, A.z - 0.02), new THREE.Quaternion(), new THREE.Vector3(1.05, 1.2, 1.05)));
    }
  }
  return out;
}

const KIND_MAT: Record<PartKind, () => THREE.Material> = {
  skin: () => PM.skin(), lip: () => PM.skin(), shirt: () => PM.cloth(), pants: () => PM.cloth(), cover: () => PM.silk(), hair: () => PM.hair(), beard: () => PM.beard(),
  white: () => PM.white(), dark: () => PM.dark(), sandal: () => PM.sandal(), roti: () => LM.roti(),
};
const kindColor = (look: Look, k: PartKind): string | null => ({
  skin: look.skin, lip: "#" + new THREE.Color(look.skin).multiply(new THREE.Color("#b46a62")).getHexString(), shirt: look.shirt, pants: look.pants, cover: look.coverCol, hair: "#17120f", beard: look.beard ?? "#17120f",
  white: null, dark: null, sandal: null, roti: null,
} as Record<PartKind, string | null>)[k];

/** people (instanced by part): each a look, a pose and the body frame in the world */
export const People: React.FC<{ people: { look: Look; pose: BodyPose; base: THREE.Matrix4 }[] }> = ({ people }) => {
  const g = pgeo();
  const groups = useMemo(() => {
    const map = new Map<string, { g: THREE.BufferGeometry; m: THREE.Material; xs: THREE.Matrix4[]; cols: THREE.Color[] }>();
    for (const p of people) for (const part of bodyParts(p.look, p.pose, p.base)) {
      const key = `${part.g}|${part.k}`;
      let e = map.get(key);
      if (!e) { e = { g: g[part.g], m: KIND_MAT[part.k](), xs: [], cols: [] }; map.set(key, e); }
      e.xs.push(part.m);
      const c = kindColor(p.look, part.k);
      e.cols.push(new THREE.Color(c ?? "#ffffff"));
    }
    return [...map.entries()];
  }, [people, g]);
  return <group>{groups.map(([k, e]) => <Inst key={k} g={e.g} m={e.m} xs={e.xs} cols={e.cols} />)}</group>;
};

/** a row of diners on a mat. `sit` 0..1 (1 seated; under it they rise off the mat), `plates` 0..1 (the thalis set
 * down), `food` 0..1 (dal and sabzi in the katoris), `rotis` how many rotis lie on each plate (0, 1, 2), `serveTo` an x
 * up to which each plate gets one roti more (a sevadar serving along the row), `eat` false stops the hands, `skip`
 * gaps (x ranges) with nobody in them, `face` +1 toward +z (default) or -1 toward -z */
export type Row = { z: number; x0: number; x1: number; seed?: string; sit?: number; plates?: number; food?: number; rotis?: number; serveTo?: number; eat?: boolean; skip?: [number, number][]; face?: 1 | -1 };

export function rowSeats(row: Row): number[] {
  const xs: number[] = [];
  const n = Math.floor((row.x1 - row.x0) / LG.seatGap);
  for (let i = 0; i <= n; i++) {
    const x = row.x0 + i * LG.seatGap + (random(`seat${row.seed ?? row.z}${i}`) - 0.5) * 0.08;
    if (row.skip?.some(([a, b]) => x > a && x < b)) continue;
    xs.push(x);
  }
  return xs;
}

/** many seated diners in pangat rows, their thalis and food; `t` seconds */
export const Diners: React.FC<{ rows: Row[]; t: number }> = ({ rows, t }) => {
  const g = lgeo();
  const d = useMemo(() => {
    const people: { look: Look; pose: BodyPose; base: THREE.Matrix4 }[] = [];
    const L = { plate: [] as THREE.Matrix4[], katori: [] as THREE.Matrix4[], dal: [] as THREE.Matrix4[], sabzi: [] as THREE.Matrix4[], kheer: [] as THREE.Matrix4[], tumbler: [] as THREE.Matrix4[], roti: [] as THREE.Matrix4[] };
    for (const row of rows) {
      const sit = clamp01(row.sit ?? 1), plates = clamp01(row.plates ?? 1), food = clamp01(row.food ?? 1);
      const face = row.face ?? 1;
      rowSeats(row).forEach((x, i) => {
        const look0 = dinerLook(`${row.seed ?? row.z}:${i}`);
        // the front rows' men in tied dastars
        const front = row.z >= LG.rowZ(1) - 0.01 && look0.cover === "rumal";
        const look: Look = front ? { ...look0, cover: "turban", beard: look0.beard ?? BEARDS[i % 3]! } : look0;
        const yaw = (face > 0 ? 0 : Math.PI) + look.yaw;
        const lift = (1 - sit) * 0.42 * look.s;
        if (sit > 0.02) {
          const eating = row.eat !== false && food > 0.3 && plates > 0.9;
          const c = eating ? fr(t / look.eat + look.phase) : 0.95;
          const up = eating ? (c < 0.35 ? 0 : c < 0.55 ? smooth(0.35, 0.55, c) : c < 0.7 ? 1 : 1 - smooth(0.7, 0.9, c)) : 0;
          const base = new THREE.Matrix4().compose(new THREE.Vector3(x, lift, row.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(look.s, look.s, look.s));
          people.push({ look, base, pose: { seated: true, lean: 0.1 + 0.16 * (1 - up) * (eating ? 1 : 0.3), eat: up, bite: eating && up > 0.15, nod: 0.08 * (1 - up), turn: (random(`tn${row.z}${i}`) - 0.5) * 0.3 } });
        }
        if (plates > 0.01) {
          const pz = LG.plate[2] * look.s;
          const pb = new THREE.Matrix4().compose(new THREE.Vector3(x + Math.sin(yaw) * pz, (1 - plates) * 0.25, row.z + Math.cos(yaw) * pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(1, 1, 1));
          const on = (p: V3, s: V3 | number = 1, r: V3 = [0, 0, 0]) => pb.clone().multiply(mtx(p, r, s));
          L.plate.push(on([0, 0.012, 0], 1, [0, random(`pl${x}`) * TAU, 0]));
          L.katori.push(on([-0.075, 0.016, -0.04]), on([0.075, 0.016, -0.05]));
          if (food > 0.01) {
            L.dal.push(on([-0.075, 0.016 - (1 - food) * 0.02, -0.04]));
            (look.bowl2 === "kheer" ? L.kheer : L.sabzi).push(on([0.075, 0.016 - (1 - food) * 0.02, -0.05]));
          }
          L.tumbler.push(on([0.22, 0.0, -0.12]));
          const n = Math.max(0, Math.min(3, Math.round(row.rotis ?? 1) + (row.serveTo !== undefined && x < row.serveTo ? 1 : 0)));
          for (let k = 0; k < n; k++) L.roti.push(on([0.02 + k * 0.012, 0.022 + k * 0.006, 0.045 - k * 0.01], [RL.rotiR, 0.004, RL.rotiR], [0.06 * k, random(`rt${x}${k}`) * TAU, 0.04]));
        }
      });
    }
    return { people, L };
  }, [rows, t]);
  return (
    <group>
      <People people={d.people} />
      <Inst g={g.plate} m={LM.steel()} xs={d.L.plate} />
      <Inst g={g.katori} m={LM.steel()} xs={d.L.katori} />
      <Inst g={g.fill} m={LM.dal()} xs={d.L.dal} shadow={false} />
      <Inst g={g.fill} m={LM.sabzi()} xs={d.L.sabzi} shadow={false} />
      <Inst g={g.fill} m={LM.kheer()} xs={d.L.kheer} shadow={false} />
      <Inst g={g.tumbler} m={LM.steel()} xs={d.L.tumbler} />
      <Inst g={g.roti} m={LM.roti()} xs={d.L.roti} />
    </group>
  );
};

/** one seated diner at `at` facing +z turned by `yaw`; `hold` 0..1 raises both hands holding their thali out in front
 * (a child asking for a roti); `rotis` on that thali */
export const SeatedPerson: React.FC<{ at: V3; yaw?: number; seed: string; hold?: number; rotis?: number; t?: number }> = ({ at, yaw = 0, seed, hold = 0, rotis = 0, t = 0 }) => {
  const g = lgeo();
  const look = dinerLook(seed);
  const h = clamp01(hold);
  const plateP: V3 = [0, lerp(0.012, 0.36, h), lerp(LG.plate[2], 0.33, h)];
  const people = useMemo(() => [{
    look, base: new THREE.Matrix4().compose(v3(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(look.s, look.s, look.s)),
    pose: { seated: true, lean: 0.08 + 0.05 * Math.sin(t * 1.7), nod: -0.1 * h, hands: h > 0.05 ? [[-0.15, plateP[1] + 0.004, plateP[2] - 0.02], [0.15, plateP[1] + 0.004, plateP[2] - 0.02]] as [V3, V3] : [null, null] } as BodyPose,
  }], [look, at, yaw, h, t, plateP[1], plateP[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <People people={people} />
      <group position={at} rotation-y={yaw} scale={look.s}>
        <group position={plateP} rotation-x={-0.12 * h}>
          <mesh geometry={g.plate} material={LM.steel()} castShadow receiveShadow />
          {Array.from({ length: rotis }, (_, k) => <mesh key={k} geometry={g.roti} material={LM.roti()} position={[0.01 * k, 0.012 + k * 0.006, 0.0]} rotation={[0.03, k * 1.3, 0]} scale={[RL.rotiR, 0.004, RL.rotiR]} castShadow />)}
        </group>
      </group>
    </group>
  );
};

/** a cane basket of rotis lined with a white cloth; `fill` 0..1 how many rotis are left in it */
export const Basket: React.FC<{ at?: V3; fill?: number; s?: number; rot?: V3 }> = ({ at = [0, 0, 0], fill = 0.8, s = 1, rot = [0, 0, 0] }) => {
  const g = lgeo();
  const body = useMemo(() => lathe([[0, 0], [0.15, 0], [0.17, 0.02], [0.21, 0.15], [0.215, 0.16], [0.2, 0.16], [0.155, 0.02], [0, 0.02]], 32), []);
  const rim = useMemo(() => new THREE.TorusGeometry(0.21, 0.012, 8, 40), []);
  const cloth = useMemo(() => {
    const c = lathe([[0.02, 0.03], [0.15, 0.04], [0.2, 0.15], [0.24, 0.12], [0.26, 0.07]], 40);
    const p = c.attributes.position!;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) + Math.sin(Math.atan2(z, x) * 5) * 0.012 * Math.hypot(x, z) * 4); }
    c.computeVertexNormals();
    return c;
  }, []);
  const xs = useMemo(() => {
    const n = Math.round(14 * clamp01(fill));
    return Array.from({ length: n }, (_, k) => mtx([(random(`bk${k}x`) - 0.5) * 0.04, 0.035 + k * 0.008, (random(`bk${k}z`) - 0.5) * 0.04], [(random(`bk${k}a`) - 0.5) * 0.15, random(`bk${k}y`) * TAU, (random(`bk${k}b`) - 0.5) * 0.15], [0.1, 0.004, 0.1]));
  }, [fill]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh geometry={body} material={LM.weave()} castShadow receiveShadow />
      <mesh geometry={rim} material={LM.wood()} position-y={0.16} rotation-x={Math.PI / 2} castShadow />
      <mesh geometry={cloth} material={LM.cloth()} castShadow receiveShadow />
      <Inst g={g.roti} m={LM.roti()} xs={xs} />
    </group>
  );
};

/** a steel balti of dal with a ladle; `fill` 0..1 */
export const Bucket: React.FC<{ at?: V3; fill?: number; s?: number; swing?: number; noLadle?: boolean }> = ({ at = [0, 0, 0], fill = 0.8, s = 1, swing = 0, noLadle = false }) => {
  const body = useMemo(() => lathe([[0, 0], [0.11, 0], [0.115, 0.01], [0.15, 0.26], [0.158, 0.27], [0.152, 0.272], [0.142, 0.262], [0.108, 0.012], [0, 0.012]], 32), []);
  const handle = useMemo(() => new THREE.TorusGeometry(0.15, 0.006, 6, 30, Math.PI), []);
  const ladle = useMemo(() => merge([lathe([[0, 0], [0.04, 0.01], [0.05, 0.04], [0.046, 0.042], [0.036, 0.014], [0, 0.006]], 20), cylGeo([0.05, 0.2, 0], 0.006, 0.006, 0.34)]), []);
  return (
    <group position={at} scale={s}>
      <mesh geometry={body} material={LM.steel()} castShadow receiveShadow />
      <mesh position-y={0.02 + 0.23 * clamp01(fill)} rotation-x={-Math.PI / 2} material={LM.dal()}><circleGeometry args={[0.112 + 0.035 * clamp01(fill), 28]} /></mesh>
      <mesh geometry={handle} material={LM.steelBrushed()} position-y={0.265} rotation-z={swing} castShadow />
      {!noLadle && <mesh geometry={ladle} material={LM.steel()} position={[0.03, 0.1, 0]} rotation-z={-0.35} castShadow />}
    </group>
  );
};

/** world → a body frame at `feet` turned `rot` (rotation about y) */
const toLocal = (feet: V3, rot: number, p: V3): V3 => {
  const x = p[0] - feet[0], y = p[1] - feet[1], z = p[2] - feet[2], c = Math.cos(-rot), s = Math.sin(-rot);
  return [x * c + z * s, y, -x * s + z * c];
};

/** a sevadar walking or working, facing +x at yaw 0 (turned by `yaw`), in a white or coloured kurta with a tied patka
 * or a dupatta; `carry` a cane basket of rotis held in front or a steel balti of dal at the side with a ladle in the
 * other hand; `hands` world points (overrides), `walk` the step phase in steps, `serve` 0..1 reaches the right hand to
 * `serveAt` (a world point); `f` the frame and `hit` a frame he acts on (a bow in, a dip of the knees) */
export const Sevadar: React.FC<{
  feet: V3; yaw?: number; carry?: "basket" | "bucket" | "none"; fill?: number; hands?: [V3, V3]; lean?: number; crouch?: number;
  shirt?: string; cover?: string; dupatta?: boolean; walk?: number; serve?: number; serveAt?: V3; f?: number; hit?: number;
}> = ({ feet, yaw = 0, carry = "none", fill = 0.8, hands, lean: lean0, crouch: crouch0 = 0, shirt = "#f2f0e8", cover = "#e8891c", dupatta = false, walk = 0, serve = 0, serveAt, f: fr0 = 0, hit = -99 }) => {
  const kk = kick(fr0, hit, 16);
  const crouch = clamp01(crouch0 + 0.15 * kk);
  const sv = clamp01(serve);
  const lean = (lean0 ?? (0.06 + sv * 0.4)) + 0.12 * kk;
  const rot = yaw + Math.PI / 2;
  const bob = Math.abs(Math.sin(walk * Math.PI)) * 0.018;
  const seed = `${shirt}${cover}`;
  const look: Look = {
    s: 1, child: false, shirt, pants: random(`sv${seed}p`) > 0.5 ? "#f1ede2" : "#e3dccb", cover: dupatta ? "dupatta" : "turban", coverCol: cover,
    skin: SKINS[Math.floor(random(`sv${seed}s`) * SKINS.length)]!, beard: !dupatta && random(`sv${seed}b`) < 0.7 ? BEARDS[Math.floor(random(`sv${seed}c`) * 3)]! : null,
    yaw: 0, eat: 3, phase: 0, bowl2: "sabzi",
  };
  // where the hands go, in the body frame
  const sway = Math.sin(walk * Math.PI);
  let hR: V3 | null = null, hL: V3 | null = null;
  const basketAt: V3 = [0, 0.98 - sv * 0.1, 0.34];
  // the basket: one hand flat under its base, the other gripping the rim
  if (carry === "basket") { hR = [-0.05, basketAt[1] - 0.075, basketAt[2] - 0.06]; hL = [0.205, basketAt[1] + 0.1, basketAt[2]]; }
  if (carry === "bucket") { hR = [-0.26, 0.66 + 0.01 * sway, 0.04 + 0.03 * sway]; hL = [0.2, 0.98, 0.3]; }
  if (carry === "none" && !hands) { hR = [-0.22, 0.9 - 0.02 * sway, 0.06 + 0.12 * sway]; hL = [0.22, 0.9 + 0.02 * sway, 0.06 - 0.12 * sway]; }
  if (serveAt && sv > 0) { const s = toLocal(feet, rot, serveAt); hR = hR ? mixV(hR, s, sv) : s; }
  if (hands) { hR = toLocal(feet, rot, hands[0]); hL = toLocal(feet, rot, hands[1]); }
  const base = useMemo(() => new THREE.Matrix4().compose(new THREE.Vector3(feet[0], feet[1] + bob, feet[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(1, 1, 1)), [feet[0], feet[1], feet[2], bob, rot]); // eslint-disable-line react-hooks/exhaustive-deps
  const people = useMemo(() => [{ look, base, pose: { seated: false, lean, crouch, walk, hands: [hR, hL] as [V3 | null, V3 | null], nod: 0.15 + 0.2 * sv, palmUp: [carry === "basket" && sv < 0.3 && !hands, false] as [boolean, boolean] } }], // eslint-disable-line react-hooks/exhaustive-deps
    [base, lean, crouch, walk, hR?.join(), hL?.join(), shirt, cover, dupatta, sv]);
  return (
    <group>
      <People people={people} />
      <group position={[feet[0], feet[1] + bob, feet[2]]} rotation-y={rot}>
        {carry === "basket" && <Basket at={[basketAt[0], basketAt[1] - 0.05, basketAt[2]]} fill={fill} />}
        {carry === "bucket" && (
          <>
            <Bucket at={[-0.27, 0.36 + 0.01 * sway, 0.04 + 0.03 * sway]} fill={fill} swing={sway * 0.15} noLadle />
            {/* the ladle in the other hand */}
            <group position={[0.2, 0.98, 0.3]} rotation={[0.9, 0, 0.1]}>
              <mesh material={LM.steel()} position={[0, -0.16, 0]} castShadow><cylinderGeometry args={[0.006, 0.006, 0.34, 8]} /></mesh>
              <mesh material={LM.steel()} position={[0, -0.33, 0.02]} rotation-x={-0.9} castShadow><sphereGeometry args={[0.045, 16, 10, 0, TAU, Math.PI / 2, Math.PI / 2]} /></mesh>
            </group>
          </>
        )}
      </group>
    </group>
  );
};

/** a stack of `n` baked rotis at `at` (held, or lying in a basket), a little uneven */
export const RotiStack: React.FC<{ at: V3; n?: number; seed?: string; tilt?: number; f?: number; hit?: number }> = ({ at, n = 6, seed = "rs", tilt = 0, f = 0, hit = -99 }) => {
  const g = lgeo();
  const xs = useMemo(() => Array.from({ length: n }, (_, k) => mtx([(R(`${seed}x`, k) - 0.5) * 0.012, k * 0.006, (R(`${seed}z`, k) - 0.5) * 0.012], [(R(`${seed}a`, k) - 0.5) * 0.06, R(`${seed}y`, k) * TAU, (R(`${seed}b`, k) - 0.5) * 0.06], [RL.rotiR, 0.003, RL.rotiR])), [n, seed]);
  const k = kick(f, hit, 12);
  return <group position={[at[0], at[1] + 0.04 * k, at[2]]} rotation-z={tilt} scale={[1 + 0.05 * k, 1 - 0.2 * k, 1 + 0.05 * k]}><Inst g={g.roti} m={LM.roti()} xs={xs} /></group>;
};

/** a warm burst of heat at `at` on `hit` (the oven opened, the burners flaring): light that swells and fades, shimmer
 * rising; `k` 0..1 how much stays lit after */
export const HeatGlow: React.FC<{ at: V3; f: number; hit: number; k?: number; color?: string; seed?: string }> = ({ at, f, hit, k = 0.4, color = "#ffb070", seed = "hg" }) => {
  const kk = kick(f, hit, 24), on = f >= hit ? 1 : 0;
  return (
    <group position={at}>
      <pointLight color={color} intensity={(2.5 * kk + 1.2 * k * on)} distance={3} decay={2} />
      {on > 0 && <Steam at={[0, 0, 0]} t={f / 30} k={0.25 + 0.5 * kk} n={6} spread={0.8} size={0.12} seed={seed} />}
    </group>
  );
};

/** a puff of flour thrown up at `at` on `hit` (dough hitting the hopper, the cutter biting the sheet) */
export const FlourPuff: React.FC<{ at: V3; f: number; hit: number; size?: number; seed?: string }> = ({ at, f, hit, size = 0.12, seed = "fp" }) => {
  if (f < hit || f > hit + 40) return null;
  const u = (f - hit) / 40;
  const mat = cached(`fpuff${Math.round((1 - u) * 16)}`, () => new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0.55 * (1 - Math.round(u * 16) / 16) }));
  return (
    <group position={at}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = R(`${seed}a`, i) * TAU, sp = 0.4 + R(`${seed}s`, i);
        const sz = size * (0.5 + 1.5 * u) * (0.7 + 0.6 * R(`${seed}z`, i));
        return <sprite key={i} material={mat} position={[Math.cos(a) * sp * u * 0.15, u * 0.12 * sp, Math.sin(a) * sp * u * 0.15]} scale={[sz, sz, sz]} />;
      })}
    </group>
  );
};

/** a lump of dough dropped from `from` onto `to`, landing on `hit` with a squash and a puff of flour */
export const DoughLump: React.FC<{ from: V3; to: V3; f: number; hit: number; s?: number }> = ({ from, to, f, hit, s = 1 }) => {
  if (f < hit - 12 || f > hit + 45) return null;
  const u = clamp01((f - (hit - 12)) / 12);
  const p: V3 = [lerp(from[0], to[0], u), lerp(from[1], to[1], u * u) - (f > hit ? 0.08 * smooth(hit, hit + 30, f) : 0), lerp(from[2], to[2], u)];
  const sq = 1 - 0.35 * kick(f, hit, 10);
  return (
    <group>
      <mesh position={p} scale={[0.15 * s / sq, 0.11 * s * sq, 0.14 * s / sq]} material={LM.dough()} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
      <FlourPuff at={[to[0], to[1] + 0.05, to[2]]} f={f} hit={hit} size={0.15} seed="dl" />
    </group>
  );
};

/** dal pouring from a ladle at `from` into a thali at `to`, on `hit` for `len` frames */
export const Pour: React.FC<{ from: V3; to: V3; f: number; hit: number; len?: number }> = ({ from, to, f, hit, len = 24 }) => {
  if (f < hit || f > hit + len) return null;
  const k = kick(f, hit, len);
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  const A = v3(from), B = v3(to);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return (
    <group>
      <mesh position={mid} quaternion={q} material={LM.dal()}><cylinderGeometry args={[0.006 * k + 0.002, 0.012 * k + 0.003, A.distanceTo(B), 10]} /></mesh>
      <mesh position={[to[0], to[1] + 0.004, to[2]]} rotation-x={-Math.PI / 2} material={LM.dal()}><circleGeometry args={[0.04 * smooth(hit, hit + len, f) + 0.01, 20]} /></mesh>
    </group>
  );
};

/** a roti in flight from `a` to `b` on an arc (k 0..1), spinning; lands flat */
export const FlyRoti: React.FC<{ a: V3; b: V3; k: number; h?: number; puff?: number }> = ({ a, b, k, h = 0.25, puff = 0 }) => {
  if (k <= 0) return null;
  const u = clamp01(k);
  const p: V3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
  return <Roti at={p} rot={[(1 - u) * 1.2, u * 3, (1 - u) * 0.6]} puff={puff * (1 - u * 0.3)} />;
};

/** steam wisps rising from `at` (puffs that grow, drift and fade); `k` 0..1 strength */
export const Steam: React.FC<{ at: V3; t: number; k?: number; n?: number; spread?: number; size?: number; seed?: string }> = ({ at, t, k = 1, n = 6, spread = 0.12, size = 0.12, seed = "st" }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0.4 }), []);
  if (k <= 0) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const life = 1.6 + R(`${seed}l`, i);
        const u = fr(t / life + R(`${seed}p`, i));
        const s = size * (0.6 + 1.6 * u);
        const m = cached(`steam${Math.round(k * (1 - u) * 20)}`, () => { const c = mat.clone(); c.opacity = 0.35 * k * (1 - u); return c; });
        return <sprite key={i} material={m} position={[(R(`${seed}x`, i) - 0.5) * spread + Math.sin(t * 1.3 + i) * 0.03 * u, u * 0.5, (R(`${seed}z`, i) - 0.5) * spread]} scale={[s, s, s]} />;
      })}
    </group>
  );
};

/** a framed enamel board (on a pillar or a wall) facing +z, rotated by `yaw`; `label`, `value` and `sub` are strings from
 * the beat (no figure is typed here); `hit` a frame it punches on, `k` 0..1 how far it has dropped into place */
export const Board: React.FC<{ at: V3; yaw?: number; tilt?: number; w?: number; label: string; value: string; sub?: string; f?: number; hit?: number; k?: number }> = ({ at, yaw = 0, tilt = 0, w = 0.9, label, value, sub = "", f = 0, hit = -99, k = 1 }) => {
  const h = w * 0.75;
  const tex = boardTex(label, value, sub);
  const face = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), [tex]);
  const punch = 1 + 0.06 * kick(f, hit, 10);
  const drop = (1 - smooth(0, 1, k)) * 0.5;
  return (
    <group position={[at[0], at[1] + drop, at[2]]} rotation={[-tilt, yaw, 0, "YXZ"]} scale={punch}>
      <Box p={[0, 0, 0]} s={[w + 0.08, h + 0.08, 0.04]} m={LM.doorWood()} radius={0.012} />
      <mesh position={[0, 0, 0.022]} material={face}><planeGeometry args={[w, h]} /></mesh>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => <mesh key={`${sx}${sy}`} position={[sx! * (w / 2 - 0.03), sy! * (h / 2 - 0.03), 0.026]} rotation-x={Math.PI / 2} material={LM.brass()}><cylinderGeometry args={[0.01, 0.01, 0.008, 10]} /></mesh>)}
    </group>
  );
};

/** a counter screen laid over the line's control panel (RL.panel, turned 0.35): a label and a figure from the beat */
export const PanelCounter: React.FC<{ label: string; value: string; glow?: number; f?: number; hit?: number }> = ({ label, value, glow = 1, f = 0, hit = -99 }) => {
  const tex = counterTex(label, value);
  const g2 = glow * (1 + 0.6 * kick(f, hit, 10));
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 0.9 * g2, roughness: 0.3 }), [tex, g2]);
  return (
    <group position={RL.panel} rotation-y={0.35}>
      <mesh position={[0, 1.54, 0.1315]} material={m}><planeGeometry args={[0.38, 0.24]} /></mesh>
    </group>
  );
};
/** where the panel counter's middle is, for cameras and focus */
export const COUNTER_AT: V3 = [RL.panel[0] + Math.sin(0.35) * 0.13, 1.54, RL.panel[2] + Math.cos(0.35) * 0.13];

// ---- the hand-rolling station ---------------------------------------------------------------------------------------

/** the belan's phase for chakla `i` at `t` seconds: z offset of the pin (m) and the roti's size (0.5..1) */
export function rollAt(t: number, i: number, roll: number): { dz: number; size: number; spin: number } {
  const ph = t * 1.5 + i * 1.3;
  const dz = Math.sin(ph * TAU * 0.5) * 0.07 * roll;
  const cycle = fr(t / 4.2 + i * 0.31);
  return { dz, size: roll > 0 ? 0.5 + 0.5 * smooth(0, 0.9, cycle) : 1, spin: dz / 0.022 };
}

/** the hand-rolling station: steel table, three chaklas with belans rolling (`roll` 0..1), rotis growing under them,
 * rolled ones stacked, a parat of dough balls, flour dust, the tawa on its ring burner with a roti puffing (`tawa` 0..1
 * the flame), and sevadars rolling (`people`) */
export const HandStation: React.FC<{ t: number; roll?: number; tawa?: number; people?: boolean; at?: V3; f?: number; hit?: number }> = ({ t, roll: roll0 = 1, tawa = 1, people = true, at = LG.station.at, f = 0, hit = -99 }) => {
  // on `hit` the rollers lean in and press harder: a longer stroke
  const roll = roll0 * (1 + 0.6 * kick(f, hit, 20));
  const g = lgeo();
  const S = LG.station;
  const top = S.top;
  const chakla = useMemo(() => lathe([[0, 0], [0.165, 0], [0.172, 0.008], [0.172, 0.024], [0.165, 0.03], [0, 0.03]], 40), []);
  const belan = useMemo(() => lathe([[0, -0.23], [0.011, -0.23], [0.013, -0.2], [0.013, -0.15], [0.02, -0.13], [0.022, 0], [0.02, 0.13], [0.013, 0.15], [0.013, 0.2], [0.011, 0.23], [0, 0.23]], 20), []);
  const parat = useMemo(() => lathe([[0, 0], [0.22, 0], [0.26, 0.02], [0.32, 0.08], [0.33, 0.085], [0.325, 0.09], [0.31, 0.083], [0.25, 0.026], [0.21, 0.008], [0, 0.008]], 48), []);
  const tawaGeo = useMemo(() => lathe([[0, 0.012], [0.12, 0.008], [0.24, 0], [0.3, -0.012], [0.305, -0.008], [0.24, 0.006], [0.12, 0.014], [0, 0.018]], 48), []);
  const dust = useMemo(() => {
    const xs: THREE.Matrix4[] = [];
    for (let i = 0; i < 900; i++) {
      const a = R("fd", i) * TAU, rr = 0.17 + Math.pow(R("fr", i), 1.6) * 0.3;
      const ci = Math.floor(R("fc", i) * 3);
      xs.push(mtx([LG.chaklas[ci]! + Math.cos(a) * rr, top + 0.0012, 0.04 + Math.sin(a) * rr * 0.75], [-Math.PI / 2, 0, 0], 0.0015 + R("fs", i) * 0.003));
    }
    return xs;
  }, [top]);
  const balls = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU * 1.6 + R("db", i), rr = 0.06 + 0.17 * Math.sqrt(R("dr", i));
    return mtx([Math.cos(a) * rr, 0.035 + (i > 11 ? 0.04 : 0), Math.sin(a) * rr], [0, R("dy", i) * TAU, 0], [0.042, 0.032, 0.042]);
  }), []);
  const flameXs = useMemo(() => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * TAU; return { a, m: mtx([Math.cos(a) * 0.14, 0.01, Math.sin(a) * 0.14], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35], 1) }; }), []);
  const flick = (i: number) => 0.8 + 0.25 * Math.sin(t * 17 + i * 2.3) + 0.1 * Math.sin(t * 29 + i);
  const fl = clamp01(tawa);
  const flames = useMemo(() => flameXs.map(({ m }, i) => m.clone().multiply(mtx([0, 0.02 * flick(i), 0], [0, 0, 0], [1, (0.6 + 0.4 * flick(i)) * fl, 1]))), [flameXs, t, fl]); // eslint-disable-line react-hooks/exhaustive-deps
  const cone = useMemo(() => new THREE.ConeGeometry(0.016, 0.075, 8).translate(0, 0.037, 0), []);
  const tawaPuff = fl > 0 ? smooth(0.45, 0.8, fr(t / 5 + 0.2)) : 0;
  const TW: V3 = [LG.tawa[0] - LG.station.at[0], 0, LG.tawa[2] - LG.station.at[2]];
  return (
    <group position={at}>
      {/* the table: a steel top with a turned-down edge, legs, an undershelf with a flour sack and spare parats */}
      <Box p={[0, top - 0.02, 0]} s={[S.len, 0.04, S.w]} m={LM.steelBrushed()} radius={0.012} />
      <Box p={[0, top - 0.06, S.w / 2 - 0.01]} s={[S.len, 0.06, 0.012]} m={LM.steelBrushed()} />
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * (S.len / 2 - 0.06), (top - 0.04) / 2, sz * (S.w / 2 - 0.06)]} material={LM.steelBrushed()} castShadow><cylinderGeometry args={[0.022, 0.022, top - 0.04, 12]} /></mesh>))}
      <Box p={[0, 0.18, 0]} s={[S.len - 0.1, 0.025, S.w - 0.1]} m={LM.steelBrushed()} />
      <mesh position={[-0.9, 0.38, 0.05]} geometry={useMemo(() => new THREE.CylinderGeometry(0.2, 0.23, 0.38, 20), [])} material={LM.sack()} scale={[1.25, 1, 0.8]} castShadow />
      <mesh geometry={parat} material={LM.steel()} position={[0.6, 0.193, 0]} castShadow />
      <mesh geometry={parat} material={LM.steel()} position={[0.6, 0.21, 0]} scale={0.96} />
      {/* the parat of dough balls on the table's back, a big lump of dough in it */}
      <group position={[0.52, top, -0.24]}>
        <mesh geometry={parat} material={LM.steel()} castShadow receiveShadow />
        <Inst g={useMemo(() => new THREE.SphereGeometry(1, 16, 12), [])} m={LM.dough()} xs={balls} />
        <mesh position={[-0.12, 0.05, 0.05]} scale={[0.12, 0.06, 0.1]} material={LM.dough()} castShadow><sphereGeometry args={[1, 20, 14]} /></mesh>
      </group>
      {/* a heap of flour and a steel katori of dry flour (palethan) */}
      <mesh position={[-0.52, top + 0.0, -0.22]} scale={[0.14, 0.05, 0.12]} material={LM.flour()} castShadow><sphereGeometry args={[1, 20, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
      <group position={[-1.55, top, -0.25]} scale={1.6}><mesh geometry={g.katori} material={LM.steel()} castShadow /><mesh geometry={g.fill} material={LM.flour()} /></group>
      <Inst g={useMemo(() => new THREE.CircleGeometry(1, 8), [])} m={LM.flourDust()} xs={dust} shadow={false} />
      {/* a soft haze of flour round each chakla */}
      {LG.chaklas.map((cx) => <mesh key={`h${cx}`} position={[cx, top + 0.001, 0.04]} rotation-x={-Math.PI / 2} material={LM.flourHaze()}><circleGeometry args={[0.32, 32]} /></mesh>)}
      {LG.chaklas.map((cx, i) => {
        const r = rollAt(t, i, roll);
        const y = top + 0.03;
        return (
          <group key={i} position={[cx, 0, 0.04]}>
            {/* the chakla on its three little feet */}
            {[0, 1, 2].map((k) => <mesh key={k} position={[Math.cos(k * TAU / 3) * 0.11, top + 0.006, Math.sin(k * TAU / 3) * 0.11]} material={LM.wood()}><cylinderGeometry args={[0.018, 0.02, 0.012, 10]} /></mesh>)}
            <mesh geometry={chakla} material={LM.wood()} position-y={top + 0.012} castShadow receiveShadow />
            <mesh position={[0, top + 0.0435, 0]} rotation-x={-Math.PI / 2} material={LM.flourDust()}><circleGeometry args={[0.15, 30]} /></mesh>
            {/* the roti under the pin, growing as it is rolled */}
            <mesh geometry={g.roti} material={LM.rotiRaw()} position={[0, top + 0.047, r.dz * 0.3]} scale={[RL.rotiR * r.size * 1.05, 0.003, RL.rotiR * r.size * 1.05]} castShadow />
            <mesh geometry={belan} material={LM.wood()} position={[0, top + 0.07, r.dz]} rotation={[r.spin, 0, Math.PI / 2]} castShadow />
            {/* rolled rotis stacked beside it, dusted */}
            {Array.from({ length: 3 + i }, (_, k) => <mesh key={k} geometry={g.roti} material={LM.rotiRaw()} position={[0.3, top + 0.004 + k * 0.004, -0.18 + 0.004 * k]} rotation-y={k * 1.7} scale={[RL.rotiR, 0.002, RL.rotiR]} castShadow />)}
          </group>
        );
      })}
      {/* the tawa stand: a low steel frame, a cast-iron ring burner with blue flames, the tawa with a roti puffing */}
      <group position={TW}>
        <Box p={[0, LG.tawaTop - 0.2, 0]} s={[0.62, 0.03, 0.62]} m={LM.steelBrushed()} radius={0.008} />
        {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 0.27, (LG.tawaTop - 0.2) / 2, sz * 0.27]} material={LM.steelBrushed()} castShadow><cylinderGeometry args={[0.018, 0.018, LG.tawaTop - 0.2, 10]} /></mesh>))}
        <group position-y={LG.tawaTop - 0.18}>
          <mesh rotation-x={Math.PI / 2} material={LM.iron()} castShadow><torusGeometry args={[0.14, 0.02, 10, 36]} /></mesh>
          {fl > 0 && <mesh rotation-x={Math.PI / 2} position-y={0.022} material={LM.flameCore()}><torusGeometry args={[0.14, 0.008, 6, 48]} /></mesh>}
          <mesh material={LM.iron()} castShadow><cylinderGeometry args={[0.06, 0.07, 0.04, 20]} /></mesh>
          {[0, 1, 2, 3].map((k) => <Box key={k} p={[Math.cos(k * Math.PI / 2 + 0.78) * 0.2, 0.06, Math.sin(k * Math.PI / 2 + 0.78) * 0.2]} s={[0.12, 0.03, 0.03]} r={[0, -(k * Math.PI / 2 + 0.78), 0]} m={LM.iron()} />)}
          <Rod a={[0.11, 0, 0]} b={[0.45, -0.1, 0.1]} r={0.012} m={LM.brass()} />
          {fl > 0 && <Inst g={cone} m={LM.flame()} xs={flames} shadow={false} />}
          {fl > 0 && <pointLight position={[0, 0.06, 0.2]} color="#7ab0ff" intensity={1.4 * fl} distance={1.0} decay={2} />}
        </group>
        <mesh geometry={tawaGeo} material={LM.iron()} position-y={LG.tawaTop - 0.08} castShadow receiveShadow />
        <Roti at={[0, LG.tawaTop - 0.06 + tawaPuff * 0.02, 0]} puff={tawaPuff} s={1.1} />
        <Steam at={[0, LG.tawaTop - 0.04, 0]} t={t} k={0.4 + 0.6 * tawaPuff} n={5} size={0.1} seed="tw" />
      </group>
      {people && LG.chaklas.map((cx, i) => {
        const r = rollAt(t, i, roll);
        const y = top + 0.07;
        return <Sevadar key={i} feet={[cx, 0, -0.46]} yaw={-Math.PI / 2} lean={0.36} crouch={0.08}
          hands={[[cx - 0.19, y, 0.04 + r.dz], [cx + 0.19, y, 0.04 + r.dz]]}
          shirt={["#f4f1e8", "#2c4fa3", "#e9e2cf"][i]!} cover={["#e8891c", "#f4f1e8", "#d8507a"][i]!} dupatta={i === 2} walk={0} />;
      })}
      {people && <Sevadar feet={[TW[0], 0, TW[2] - 0.55]} yaw={-Math.PI / 2} lean={0.3} shirt="#7a2a3a" cover="#2c4fa3"
        hands={[[TW[0] - 0.2, LG.tawaTop + 0.05, TW[2] - 0.15], [TW[0] + 0.12 + 0.03 * Math.sin(t * 2), LG.tawaTop + 0.02, TW[2] - 0.05]]} />}
    </group>
  );
};

// ---- the kitchen ----------------------------------------------------------------------------------------------------

/** a big deg (cauldron) on a brick bhatti, a lid half on, steam; `brass` for the brass ones */
const Deg: React.FC<{ at: V3; t: number; brass?: boolean; seed: string }> = ({ at, t, brass, seed }) => {
  const pot = useMemo(() => lathe([[0, 0], [0.3, 0], [0.42, 0.08], [0.48, 0.25], [0.46, 0.5], [0.4, 0.6], [0.42, 0.62], [0.44, 0.64], [0.41, 0.645], [0.37, 0.61], [0.43, 0.5], [0.45, 0.25], [0.39, 0.09], [0, 0.015]], 48), []);
  const lid = useMemo(() => lathe([[0, 0.07], [0.04, 0.07], [0.05, 0.04], [0.3, 0.02], [0.43, 0], [0.43, -0.01], [0, 0.01]], 40), []);
  return (
    <group position={at}>
      <Box p={[0, 0.25, 0]} s={[1.1, 0.5, 1.1]} m={LM.brick()} radius={0.02} />
      <Box p={[0, 0.51, 0]} s={[1.14, 0.03, 1.14]} m={LM.iron()} />
      <mesh position={[0, 0.2, 0.552]} material={LM.dark()}><planeGeometry args={[0.36, 0.22]} /></mesh>
      <pointLight position={[0, 0.25, 0.7]} color="#ff9a40" intensity={0.5} distance={1.2} decay={2} />
      <mesh geometry={pot} material={brass ? LM.brass() : LM.steel()} position-y={0.52} castShadow receiveShadow />
      <mesh position-y={1.06} rotation-x={-Math.PI / 2} material={LM.dal()}><circleGeometry args={[0.39, 32]} /></mesh>
      <mesh geometry={lid} material={LM.steel()} position={[0.2, 1.17, 0]} rotation-z={0.35} castShadow />
      <Steam at={[-0.1, 1.1, 0]} t={t} n={7} spread={0.4} size={0.3} seed={seed} />
    </group>
  );
};

/** stacks of steel thalis on a counter */
const ThaliStacks: React.FC<{ at: V3; n?: number; seed: string }> = ({ at, n = 5, seed }) => {
  const g = lgeo();
  const xs = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let s = 0; s < n; s++) for (let k = 0; k < 14 + Math.floor(R(seed, s) * 8); k++) out.push(mtx([s * 0.36 + (R(`${seed}j`, s * 30 + k) - 0.5) * 0.01, k * 0.009, (R(`${seed}k`, s * 30 + k) - 0.5) * 0.01], [0, R(`${seed}r`, k) * TAU, 0]));
    return out;
  }, [n, seed]);
  return <group position={at}><Inst g={g.plate} m={LM.steel()} xs={xs} /></group>;
};

/** the langar kitchen around the line: floor, walls with the hall doorway (`door` 0..1 opens its leaves), the side door
 * full of daylight, degs, counters, sacks, lamps */
export const KitchenSet: React.FC<{ t: number; door?: number; lamps?: number }> = ({ t, door = 1, lamps = 1 }) => {
  const K = LG.kitchen, D = LG.door, bz = LG.backZ, H = LG.wallH;
  const W = K.x1 - K.x0, Dz = K.z1 - bz;
  const open = smooth(0, 1, door);
  const leafW = (D.x1 - D.x0) / 2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[(K.x0 + K.x1) / 2, 0, (bz + K.z1) / 2]} material={LM.kFloor(W / 2.4, Dz / 2.4)} receiveShadow><planeGeometry args={[W, Dz]} /></mesh>
      {/* the back wall in three pieces round the doorway, the hall beyond */}
      {[[K.x0, D.x0], [D.x1, K.x1]].map(([a, b]) => (
        <mesh key={a} position={[(a! + b!) / 2, H / 2, bz - LG.wallT / 2]} material={LM.kWall((b! - a!) / 2.6)} castShadow receiveShadow><boxGeometry args={[b! - a!, H, LG.wallT]} /></mesh>
      ))}
      <mesh position={[(D.x0 + D.x1) / 2, (H + D.h) / 2, bz - LG.wallT / 2]} material={LM.plaster()} castShadow><boxGeometry args={[D.x1 - D.x0, H - D.h, LG.wallT]} /></mesh>
      {/* the doorway's marble frame and the two teak leaves swinging into the hall */}
      {[D.x0 - 0.06, D.x1 + 0.06].map((x) => <Box key={x} p={[x, D.h / 2, bz + 0.02]} s={[0.14, D.h, 0.36]} m={LM.marbleClad()} radius={0.01} />)}
      <Box p={[(D.x0 + D.x1) / 2, D.h + 0.07, bz + 0.02]} s={[D.x1 - D.x0 + 0.26, 0.14, 0.36]} m={LM.marbleClad()} radius={0.01} />
      {[0, 1].map((k) => (
        <group key={k} position={[k ? D.x1 : D.x0, 0, bz - LG.wallT]} rotation-y={(k ? 1 : -1) * open * 1.45}>
          <group position={[(k ? -1 : 1) * leafW / 2, D.h / 2 - 0.02, -0.03]}>
            <Box p={[0, 0, 0]} s={[leafW - 0.02, D.h - 0.06, 0.05]} m={LM.doorWood()} radius={0.008} />
            {[0.55, -0.15, -0.85].map((y) => <Box key={y} p={[0, y, 0.03]} s={[leafW - 0.22, 0.5, 0.015]} m={LM.doorWood()} radius={0.004} />)}
            <mesh position={[(k ? -1 : 1) * (leafW / 2 - 0.1), -0.1, 0.05]} rotation-x={Math.PI / 2} material={LM.brass()}><torusGeometry args={[0.04, 0.008, 6, 16]} /></mesh>
          </group>
        </group>
      ))}
      {/* ventilator windows high on the back wall, daylight in them */}
      {[-7, -5, -3, -1, 6, 8].map((x) => (
        <group key={x} position={[x, 3.05, bz + 0.01]}>
          <Box p={[0, 0, 0]} s={[1.2, 0.6, 0.05]} m={LM.steelBrushed()} />
          <mesh position={[0, 0, 0.03]} material={LM.daylight()}><planeGeometry args={[1.08, 0.48]} /></mesh>
          {[-0.36, 0, 0.36].map((dx) => <Box key={dx} p={[dx, 0, 0.05]} s={[0.025, 0.5, 0.02]} m={LM.iron()} shadow={false} />)}
        </group>
      ))}
      {/* the left wall with its side door full of daylight */}
      <mesh position={[K.x0 - LG.wallT / 2, H / 2, (bz + LG.sideDoor.z0) / 2]} rotation-y={Math.PI / 2} material={LM.kWall(2)} castShadow receiveShadow><boxGeometry args={[LG.sideDoor.z0 - bz, H, LG.wallT]} /></mesh>
      <mesh position={[K.x0 - LG.wallT / 2, H / 2, (LG.sideDoor.z1 + K.z1) / 2]} rotation-y={Math.PI / 2} material={LM.kWall(1)} castShadow receiveShadow><boxGeometry args={[K.z1 - LG.sideDoor.z1, H, LG.wallT]} /></mesh>
      <mesh position={[K.x0 - LG.wallT / 2, (H + LG.sideDoor.h) / 2, (LG.sideDoor.z0 + LG.sideDoor.z1) / 2]} rotation-y={Math.PI / 2} material={LM.plaster()}><boxGeometry args={[LG.sideDoor.z1 - LG.sideDoor.z0, H - LG.sideDoor.h, LG.wallT]} /></mesh>
      <mesh position={[K.x0 - 0.6, LG.sideDoor.h / 2, (LG.sideDoor.z0 + LG.sideDoor.z1) / 2]} rotation-y={Math.PI / 2} material={LM.daylight()}><planeGeometry args={[LG.sideDoor.z1 - LG.sideDoor.z0 + 0.4, LG.sideDoor.h]} /></mesh>
      <pointLight position={[K.x0 + 0.8, 1.8, (LG.sideDoor.z0 + LG.sideDoor.z1) / 2]} color="#fff2dc" intensity={4} distance={9} decay={1.6} />
      {/* the right wall */}
      <mesh position={[K.x1 + LG.wallT / 2, H / 2, (bz + K.z1) / 2]} rotation-y={Math.PI / 2} material={LM.kWall(4)} receiveShadow><boxGeometry args={[Dz, H, LG.wallT]} /></mesh>
      {/* degs of dal on their bhattis along the right wall */}
      <Deg at={[7.9, 0, -2.6]} t={t} brass seed="d1" />
      <Deg at={[7.9, 0, -1.1]} t={t + 0.7} seed="d2" />
      <Deg at={[7.9, 0, 0.4]} t={t + 1.3} brass seed="d3" />
      {/* the steel counter along the back wall, stacks of thalis, buckets */}
      <Box p={[-4.6, 0.45, bz + 0.45]} s={[6.6, 0.9, 0.7]} m={LM.steelBrushed()} radius={0.02} />
      <Box p={[-4.6, 0.92, bz + 0.45]} s={[6.7, 0.04, 0.76]} m={LM.steel()} radius={0.01} />
      {[-7.4, -5.8, -4.2, -2.6].map((x) => <Box key={x} p={[x, 0.45, bz + 0.81]} s={[0.01, 0.82, 0.01]} m={LM.iron()} shadow={false} />)}
      <ThaliStacks at={[-7.5, 0.94, bz + 0.4]} n={6} seed="ts1" />
      <ThaliStacks at={[-4.6, 0.94, bz + 0.4]} n={4} seed="ts2" />
      {[-2.4, -2.0].map((x, i) => <Bucket key={x} at={[x, 0.94, bz + 0.45]} fill={0.3 + i * 0.4} />)}
      {/* atta sacks on a wooden pallet by the side door */}
      <group position={[-7.2, 0, 0.6]}>
        <Box p={[0, 0.06, 0]} s={[1.2, 0.12, 1.0]} m={LM.wood()} radius={0.01} />
        {[[-0.28, 0.27, -0.22], [0.28, 0.27, -0.22], [-0.28, 0.27, 0.24], [0.28, 0.27, 0.24], [0, 0.55, 0]].map((p, i) => (
          <mesh key={i} position={p as V3} rotation-y={i * 0.4} scale={[0.27, 0.14, 0.2]} material={LM.sack()} castShadow receiveShadow><sphereGeometry args={[1, 20, 14]} /></mesh>
        ))}
      </group>
      {/* spare tubs of rotis by the line's end, waiting to go out */}
      <Tub at={[5.9, 0, 1.0]} fill={0.9} seed={21} />
      <Tub at={[6.1, 0, 2.1]} fill={0.6} seed={22} />
      {/* tube-light work lamps hanging over the line and the table */}
      {[-3.2, -0.2, 2.8].map((x) => (
        <group key={x} position={[x, 2.95, 0.6]}>
          <Rod a={[-0.5, 0.05, 0]} b={[-0.5, 0.8, 0]} r={0.006} m={LM.iron()} />
          <Rod a={[0.5, 0.05, 0]} b={[0.5, 0.8, 0]} r={0.006} m={LM.iron()} />
          <Box p={[0, 0, 0]} s={[1.3, 0.06, 0.16]} m={LM.steelBrushed()} />
          <mesh position={[0, -0.045, 0]} rotation-z={Math.PI / 2} material={LM.tube()}><cylinderGeometry args={[0.018, 0.018, 1.2, 10]} /></mesh>
          {lamps > 0 && <pointLight position={[0, -0.3, 0]} color="#ffe6c0" intensity={2.2 * lamps} distance={6} decay={1.7} />}
        </group>
      ))}
      {/* a drain channel with a steel grating along the floor in front of the line */}
      <Box p={[0, 0.006, 1.6]} s={[10.5, 0.012, 0.18]} m={LM.steelBrushed()} shadow={false} />
    </group>
  );
};

// ---- the dining hall ------------------------------------------------------------------------------------------------

/** a marble-clad pillar with a moulded base and capital */
export const Pillar: React.FC<{ at: V3; h?: number }> = ({ at, h = 4.6 }) => {
  const w = LG.pillarW;
  return (
    <group position={at}>
      <Box p={[0, 0.09, 0]} s={[w + 0.16, 0.18, w + 0.16]} m={LM.marbleClad()} radius={0.02} />
      <Box p={[0, 0.22, 0]} s={[w + 0.08, 0.08, w + 0.08]} m={LM.marbleClad()} radius={0.015} />
      <Box p={[0, h / 2, 0]} s={[w, h, w]} m={LM.marbleClad()} radius={0.02} />
      <Box p={[0, h - 0.25, 0]} s={[w + 0.12, 0.1, w + 0.12]} m={LM.marbleClad()} radius={0.015} />
      <Box p={[0, h - 0.1, 0]} s={[w + 0.22, 0.2, w + 0.22]} m={LM.marbleClad()} radius={0.02} />
      {/* a brass band and a tube light on the side facing the door */}
      <Box p={[0, 1.2, 0]} s={[w + 0.01, 0.04, w + 0.01]} m={LM.brass()} shadow={false} />
      <mesh position={[0, 3.2, w / 2 + 0.03]} rotation-z={Math.PI / 2} material={LM.tube()}><cylinderGeometry args={[0.016, 0.016, 0.6, 10]} /></mesh>
    </group>
  );
};

/** a wall with tall arched windows full of daylight, along x at z (facing +z) or along z at x (`alongZ`) */
export const ArchWall: React.FC<{ from: number; to: number; at: number; alongZ?: boolean; flip?: boolean; h?: number; step?: number; cut?: number }> = ({ from, to, at, alongZ, flip, h: h0 = 5, step = 3.2, cut }) => {
  const h = cut ?? h0;
  const L = Math.abs(to - from), c = (from + to) / 2;
  const arch = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.6, 0); s.lineTo(0.6, 0); s.lineTo(0.6, 2.0); s.absarc(0, 2.0, 0.6, 0, Math.PI, false); s.lineTo(-0.6, 0);
    return new THREE.ShapeGeometry(s, 16);
  }, []);
  const frame = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.72, -0.1); s.lineTo(0.72, -0.1); s.lineTo(0.72, 2.0); s.absarc(0, 2.0, 0.72, 0, Math.PI, false); s.lineTo(-0.72, -0.1);
    const hole = new THREE.Path();
    hole.moveTo(-0.6, 0); hole.lineTo(0.6, 0); hole.lineTo(0.6, 2.0); hole.absarc(0, 2.0, 0.6, 0, Math.PI, false); hole.lineTo(-0.6, 0);
    s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
  }, []);
  const n = Math.floor(L / step);
  return (
    <group position={alongZ ? [at, 0, c] : [c, 0, at]} rotation-y={alongZ ? (flip ? -Math.PI / 2 : Math.PI / 2) : 0}>
      <mesh position={[0, h / 2, -0.15]} material={LM.plaster()} receiveShadow castShadow><boxGeometry args={[L, h, 0.3]} /></mesh>
      <mesh position={[0, 0.6, 0.005]} material={LM.marbleClad()}><boxGeometry args={[L, 1.2, 0.02]} /></mesh>
      {cut === undefined && Array.from({ length: n }, (_, i) => {
        const x = -L / 2 + step / 2 + i * step + (L - n * step) / 2;
        return (
          <group key={i} position={[x, 1.6, 0.0]}>
            <mesh geometry={arch} material={LM.daylight()} position-z={0.01} />
            <mesh geometry={frame} material={LM.marbleClad()} castShadow />
            {[-0.3, 0, 0.3].map((dx) => <Box key={dx} p={[dx, 1.3, 0.05]} s={[0.03, 2.6, 0.03]} m={LM.dark()} shadow={false} />)}
            {[0.7, 1.5].map((dy) => <Box key={dy} p={[0, dy, 0.05]} s={[1.2, 0.03, 0.03]} m={LM.dark()} shadow={false} />)}
          </group>
        );
      })}
    </group>
  );
};

/** the hall's ceiling structure: marble-clad beams on the pillars both ways, ceiling fans turning between them (`t`
 * seconds) and tube lights under the beams; left open between the beams (the sun comes through as from skylights) */
export const Ceiling: React.FC<{ x0: number; x1: number; z0: number; z1: number; pillarsX: number[]; pillarRows: number[]; t: number; y?: number; slab?: [number, number] }> = ({ x0, x1, z0, z1, pillarsX, pillarRows, t, y = 4.6, slab }) => {
  // with a slab (z from slab[0] to slab[1]) only what is under it is drawn: a model's ceiling cut away over the rest
  const inSlab = (z: number) => !slab || (z <= slab[0] && z >= slab[1]);
  const zs = pillarRows.map((i) => LG.pillarZ(i)).filter(inSlab);
  const blade = useMemo(() => new THREE.BoxGeometry(0.62, 0.008, 0.11).translate(0.36, 0, 0), []);
  const fans: V3[] = [];
  for (let a = 0; a < zs.length; a++) {
    const zf = a + 1 < zs.length ? (zs[a]! + zs[a + 1]!) / 2 : zs[a]! - 1.9;
    const xs = [x0, ...pillarsX, x1];
    if (!inSlab(zf)) continue;
    for (let b = 0; b + 1 < xs.length; b++) fans.push([(xs[b]! + xs[b + 1]!) / 2, y - 0.75, zf]);
  }
  return (
    <group>
      {slab && (
        <group>
          {/* warm light inside under the roof (the tubes and the daylight from the windows) */}
          {[0.2, 0.55, 0.85].flatMap((a) => [0.25, 0.75].map((b) => (
            <pointLight key={`il${a}${b}`} position={[lerp(x0, x1, b), y - 0.6, lerp(slab[0], slab[1], a)]} color="#ffe2b8" intensity={9} distance={13} decay={1.4} />
          )))}
          <Box p={[(x0 + x1) / 2, y + 0.45, (slab[0] + slab[1]) / 2]} s={[x1 - x0 + 0.6, 0.26, slab[0] - slab[1]]} m={LM.plaster()} radius={0.02} />
          {/* a moulded cornice along the cut edge */}
          <Box p={[(x0 + x1) / 2, y + 0.3, slab[0]]} s={[x1 - x0 + 0.6, 0.1, 0.16]} m={LM.marbleClad()} radius={0.02} />
        </group>
      )}
      {zs.map((z) => <Box key={`bz${z}`} p={[(x0 + x1) / 2, y + 0.16, z]} s={[x1 - x0, 0.32, 0.34]} m={LM.plaster()} radius={0.02} />)}
      {zs.flatMap((z) => [x0 + 1.2, ...pillarsX.map((x) => x + 1.2)].filter((x) => x < x1 - 0.6).map((x) => (
        <group key={`tl${z}${x}`} position={[x, y - 0.02, z]}>
          <Box p={[0, 0, 0]} s={[1.25, 0.04, 0.1]} m={LM.steelBrushed()} shadow={false} />
          <mesh position={[0, -0.03, 0]} rotation-z={Math.PI / 2} material={LM.tube()}><cylinderGeometry args={[0.016, 0.016, 1.18, 8]} /></mesh>
        </group>
      )))}
      {fans.map((p, i) => (
        <group key={`fan${i}`} position={p}>
          <Rod a={[0, 0.06, 0]} b={[0, 0.75, 0]} r={0.012} m={LM.steelBrushed()} />
          <mesh material={LM.steelBrushed()} castShadow><cylinderGeometry args={[0.09, 0.1, 0.09, 20]} /></mesh>
          <group rotation-y={t * 9 + i}>
            {[0, 1, 2].map((k) => <mesh key={k} geometry={blade} material={LM.steelBrushed()} rotation={[0.1, (k * TAU) / 3, 0]} castShadow />)}
          </group>
        </group>
      ))}
    </group>
  );
};

/** the hall's standard rows (index 0 nearest the kitchen door), each a Row; `patch` lets a beat change one */
export function hallRows(patch?: (i: number, r: Row) => Row, x0 = LG.hall.x0 + 0.9, x1 = LG.hall.x1 - 0.9, n = LG.rows): Row[] {
  return Array.from({ length: n }, (_, i) => {
    const r: Row = { z: LG.rowZ(i), x0, x1, seed: `r${i}`, rotis: 1, food: 1 };
    return patch ? patch(i, r) : r;
  });
}

/** the dining hall: marble floor, long mats under each row, pillars, arched daylit windows on the side walls, the
 * kitchen wall with its doorway behind; the people come from `Diners` */
export const HallSet: React.FC<{ rows: Row[]; x0?: number; x1?: number; z1?: number; walls?: boolean; pillarsX?: number[]; pillarRows?: number[]; t?: number; ceiling?: boolean; cutRight?: number; slab?: [number, number] }> = ({
  rows, x0 = LG.hall.x0, x1 = LG.hall.x1, z1 = LG.hall.z1, walls = true, pillarsX = LG.pillarsX, pillarRows = [0, 2, 4, 6], t = 0, ceiling = true, cutRight, slab,
}) => {
  const z0 = LG.backZ - LG.wallT;
  const W = x1 - x0, Dz = z0 - z1;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} material={LM.marbleFloor(W / 3, Dz / 3)} receiveShadow><planeGeometry args={[W, Dz]} /></mesh>
      {rows.map((r) => (
        <mesh key={r.z} rotation-x={-Math.PI / 2} position={[(r.x0 + r.x1) / 2, 0.004, r.z + 0.08 * (r.face ?? 1)]} material={LM.mat(Math.max(1, Math.round((r.x1 - r.x0 + 0.6) / 1.6)))} receiveShadow>
          <planeGeometry args={[r.x1 - r.x0 + 0.6, 0.78]} />
        </mesh>
      ))}
      {pillarRows.flatMap((i) => pillarsX.filter((x) => x > x0 && x < x1).map((x) => <Pillar key={`${i}:${x}`} at={[x, 0, LG.pillarZ(i)]} />))}
      {ceiling && <Ceiling x0={x0} x1={x1} z0={z0} z1={z1} pillarsX={pillarsX.filter((x) => x > x0 && x < x1)} pillarRows={pillarRows} t={t} slab={slab} />}
      {walls && (
        <>
          <ArchWall from={z0} to={z1} at={x0} alongZ />
          <ArchWall from={z0} to={z1} at={x1} alongZ flip cut={cutRight} />
          <ArchWall from={x0} to={x1} at={z1} />
          {/* the kitchen wall seen from the hall: plaster with the doorway's frame */}
          {[[x0, LG.door.x0], [LG.door.x1, x1]].map(([a, b]) => <mesh key={a} position={[(a! + b!) / 2, LG.wallH / 2, LG.backZ - LG.wallT - 0.005]} material={LM.plaster()} receiveShadow><boxGeometry args={[b! - a!, LG.wallH, 0.01]} /></mesh>)}
        </>
      )}
    </group>
  );
};


// ---- the hero roti: one roti followed through the oven, browning side by side, and its section --------------------

/** where on the line's path (rotiPath's s) a hero roti rides at `t` seconds so it sits half a gap between the line's own
 * rotis in its lane, starting near `target` metres along the path at `t0` */
export function heroS(t: number, t0: number, target: number, v = 0.22): number {
  const n = Math.round((target - v * t0 - RL.gap / 2) / RL.gap);
  return v * t + RL.gap / 2 + n * RL.gap;
}
const browned = (k: number) => cached(`brown${Math.round(clamp01(k) * 24)}`, () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: rotiTex(), roughness: 0.8, transparent: true, opacity: Math.round(clamp01(k) * 24) / 24, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), "clay"));
/** a roti whose two faces brown on their own: `a` the face up at rz = 0, `b` the other (0 raw .. 1 spotted), at `at`
 * turned `rz` about z (the flips), `s` its size */
export const BrowningRoti: React.FC<{ at: V3; rz?: number; yaw?: number; a: number; b: number; s?: number; lift?: number; f?: number; hit?: number }> = ({ at, rz = 0, yaw = 0, a, b, s = 1, lift: lift0 = 0, f = 0, hit = -99 }) => {
  const g = lgeo();
  // on `hit` it sizzles: a small hop off the hot plate and a wobble
  const lift = lift0 + 0.012 * kick(f, hit, 10) + 0.004 * kick(f, hit + 10, 8);
  const r = RL.rotiR * s;
  return (
    <group position={at} rotation-z={rz}>
      <group rotation-y={yaw} position-y={lift}>
        <mesh geometry={g.roti} material={LM.rotiRaw()} scale={[r, 0.003 * s, r]} castShadow receiveShadow />
        {a > 0.01 && <mesh geometry={g.roti} material={browned(a)} position-y={0.0003} scale={[r * 1.002, 0.003 * s, r * 1.002]} />}
        {b > 0.01 && <mesh geometry={g.roti} material={browned(b)} position-y={-0.0003} rotation-x={Math.PI} scale={[r * 1.002, 0.003 * s, r * 1.002]} />}
      </group>
    </group>
  );
};

/** a roti cut in half toward the camera (+z), its back half whole: the two dough layers in section with water drops
 * between them (`water` 0..1), the drops turning to steam (`steam` 0..1) that pushes the top layer up into a dome
 * (`puff` 0..1); `s` scales it up for a close look */
export const RotiSection: React.FC<{ at: V3; puff: number; water: number; steam: number; t: number; s?: number; f?: number; hit?: number }> = ({ at, puff, water, steam, t, s: s0 = 1, f = 0, hit = -99 }) => {
  const s = s0 * (1 + 0.04 * Math.sin((f - hit) * 0.9) * kick(f, hit, 16));
  const R0 = RL.rotiR, th = 0.0016;
  const pk = Math.round(clamp01(puff) * 40) / 40;
  const H = 0.0005 + pk * 0.06;
  const gap = (x: number) => H * Math.sqrt(Math.max(0, 1 - (x / R0) ** 2)) ** 1.4;
  const geos = useMemo(() => {
    const N = 32;
    const top: [number, number][] = [], bot: [number, number][] = [];
    for (let i = 0; i <= N; i++) { const x = (i / N) * R0; top.push([x, th + gap(x) + th]); bot.push([x, th]); }
    // the back half of the top and bottom faces (lathe from +z round through -z)
    const half = (pts: [number, number][]) => new THREE.LatheGeometry([...pts].reverse().map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y)), 40, Math.PI / 2, Math.PI);
    const under = (pts: [number, number][], dy: number) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y - dy)), 40, Math.PI / 2, Math.PI);
    // the cut faces in the xy plane: the bottom layer and the top layer as strips
    const strip = (lo: (x: number) => number, hi: (x: number) => number) => {
      const sh = new THREE.Shape();
      sh.moveTo(-R0, lo(-R0));
      for (let i = -N; i <= N; i++) { const x = (i / N) * R0; sh.lineTo(x, hi(x)); }
      for (let i = N; i >= -N; i--) { const x = (i / N) * R0; sh.lineTo(x, lo(x)); }
      return new THREE.ShapeGeometry(sh);
    };
    return {
      topOut: half(top), topIn: under(top, th), botOut: under(bot, th), botIn: half(bot),
      cutBot: strip(() => 0, () => th), cutTop: strip((x) => th + gap(x), (x) => th + gap(x) + th),
    };
  }, [pk]); // eslint-disable-line react-hooks/exhaustive-deps
  const drops = Array.from({ length: 14 }, (_, i) => {
    const x = (R("wx", i) * 2 - 1) * R0 * 0.85;
    const y = th + gap(x) * (0.3 + 0.4 * R("wy", i)) + 0.0008;
    return { x, y, r: (0.0016 + R("wr", i) * 0.0014) * clamp01(water) * (1 - clamp01(steam) * 0.9) };
  });
  return (
    <group position={at} scale={s}>
      <mesh geometry={geos.topOut} material={LM.roti()} castShadow receiveShadow />
      <mesh geometry={geos.topIn} material={LM.rotiRaw()} />
      <mesh geometry={geos.botOut} material={LM.roti()} receiveShadow />
      <mesh geometry={geos.botIn} material={LM.rotiRaw()} />
      <mesh geometry={geos.cutBot} material={LM.dough()} position-z={0.0002} />
      <mesh geometry={geos.cutTop} material={LM.dough()} position-z={0.0002} />
      {drops.map((d, i) => d.r > 0.0002 && <mesh key={i} position={[d.x, d.y, 0.001]} material={LM.water()}><sphereGeometry args={[d.r, 12, 10]} /></mesh>)}
      {steam > 0 && <Steam at={[0, th, 0.003]} t={t} k={clamp01(steam) * 0.9} n={8} spread={R0 * 1.4} size={0.018 + 0.03 * clamp01(puff)} seed="sec" />}
    </group>
  );
};

// ---- the stage and the camera ---------------------------------------------------------------------------------------

/** morning sun high from the front-left (through the open roof lights), warm */
export const LANGAR_SUN: V3 = [-12, 30, 16];
const GRADE = { base: "day" as const, contrast: 0.28, warmth: 0.18, saturation: 1.05 };

/** this video's light: the camera at `pose`, warm work light and daylight, haze only far away */
export const LangarWorld: React.FC<{ f: number; pose: { pos: V3; look: V3; fov: number }; focus?: V3 | null; exposure?: number; overlay?: React.ReactNode; shadowBox?: number; children: React.ReactNode }> = ({ f, pose, focus = null, exposure, overlay, shadowBox, children }) => {
  const d = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  const box = shadowBox ?? Math.min(24, Math.max(1.6, d * 1.1));
  const near = Math.max(40, d * 2.4);
  return (
    <Freeze frame={f}>
      <DayStage sun={LANGAR_SUN} shadowBox={box} shadowAt={[pose.look[0], 0, pose.look[2]]} quality="fast" softShadows={0}
        exposure={exposure ?? 1.22} focus={focus} fog={{ near, far: near + 120 }} fogColor="#e8dfcf" grade={GRADE} overlay={overlay}>
        <CamNow pose={pose} />
        {children}
      </DayStage>
    </Freeze>
  );
};

/** params.camera on the words (Director.wordCamera: move on the word, then park) plus a slow push and a faint hand-held
 * float, so the frame is never still; `events` frames of the words, `anchors` the places it frames */
export function langarCam(f: number, events: Record<string, number>, cams: WordCam[], anchors: Record<string, CamAnchor>, fov = 40, push = 0.04, len = 150): { pos: V3; look: V3; fov: number } {
  const keys = wordCamera(events, cams, anchors, 30, fov);
  const p = cameraPose(keys, f);
  const k = push * clamp01(f / len);
  const sway = (j: number) => Math.sin(f * 0.05 + j * 1.7) * 0.012 + Math.sin(f * 0.13 + j) * 0.005;
  return {
    pos: [p.pos[0] + (p.look[0] - p.pos[0]) * k + sway(1), p.pos[1] + (p.look[1] - p.pos[1]) * k + sway(2), p.pos[2] + (p.look[2] - p.pos[2]) * k + sway(3)],
    look: p.look, fov: p.fov,
  };
}

export default {};
