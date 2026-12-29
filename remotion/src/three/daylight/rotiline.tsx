// An automatic chapati (roti) line of a big community kitchen (first made for v-20261229-71, the Golden Temple langar's
// roti machine), in metres, the dough moving toward +x, y up, the operator's side +z. From the left: a stainless dough
// hopper with two fluted feed rollers in its throat; two pairs of sheeting rollers (bearing blocks, gap handwheels, a
// chain drive from a blue gear motor) pressing the dough into a sheet on a white food belt; a rotary cutter drum whose
// curved round cutters stamp three lanes of rotis, the holed scrap web lifted off and carried back over the sheeter to
// the hopper; a gas-fired three-tier oven (stainless casing with heat tint, two flues, three gull-wing doors that lift on
// `cut`, refractory lining, slatted plate conveyors, burner rows with blue flames, curved flip guides where every roti
// turns over onto the tier below); a puffing zone (wire mesh belt over a row of big burners under a hood) where the rotis
// balloon on `puff`; an output conveyor dropping them into a big steel tub on a castor dolly; a control panel on a
// pedestal; the yellow LPG line along the front with ball valves, a regulator, a solenoid valve, a pressure gauge and a
// rubber hose. The rotis are placed from `t` (seconds), `speed` (m/s) and `seed`, nothing random at render time.
// Pure functions of their props; no figure or word is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const fr = (x: number) => x - Math.floor(x);

// ---- layout (metres) ------------------------------------------------------------------------------------------------

/** the line's layout: an industrial chapati line about 10 m long, 1.5 m wide, the oven 1.25 m tall on a 0.4 m base */
export const RL = {
  /** belt top of the sheeter and the oven's top tier; the middle and bottom tiers */
  tiers: [1.25, 0.95, 0.65] as [number, number, number],
  /** the three lanes of rotis across the belt */
  lanes: [-0.3, 0, 0.3] as [number, number, number],
  beltHalf: 0.52,
  frameHalf: 0.6,
  rotiR: 0.085,
  /** spacing of rotis along a lane */
  gap: 0.26,
  sheeterX: [-4.3, -1.4] as [number, number],
  hopperX: -3.85,
  feedY: 1.45,
  rollersX: [-3.25, -2.7] as [number, number],
  cutterX: -2.15,
  cutterR: 0.16,
  /** the scrap web's lift-off roller and where it drops back into the hopper */
  scrapUp: [-1.66, 1.52] as [number, number],
  scrapEnd: [-3.7, 2.17] as [number, number],
  ovenX: [-1.4, 2.2] as [number, number],
  ovenY: [0.38, 1.62] as [number, number],
  ovenHalf: 0.72,
  /** where each tier turns round inside the oven (the flips) */
  turnX: [-1.15, 1.95] as [number, number],
  puffX: [2.3, 3.25] as [number, number],
  outX: [3.3, 4.45] as [number, number],
  outY: 0.9,
  tub: [4.75, 0, 0.02] as V3,
  tubR: 0.42,
  tubH: 0.6,
  dollyH: 0.12,
  panel: [-4.75, 0, 0.5] as V3,
  /** the turntable box: length, height, depth, and its centre on the floor */
  size: [10.2, 2.4, 2.1] as V3,
  centre: [0.18, 0, 0.12] as V3,
};
const [Y0, Y1, Y2] = RL.tiers;
const FR = (Y0 - Y1) / 2;

// ---- textures ---------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, opts: { repeat?: [number, number]; srgb?: boolean } = {}): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) t.repeat.set(...opts.repeat);
  texCache.set(key, t);
  return t;
}
const R = (s: string, i: number) => random(`rl${s}:${i}`);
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

/** brushed stainless: fine streaks along u, faint smudges; `heat` adds straw and blue heat tint bands near the bottom */
function stainlessTex(heat: boolean) {
  return canvasTex(`ss${heat}`, 1024, 1024, (g) => {
    g.fillStyle = "#c4c9ce"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 1400; i++) {
      g.globalAlpha = 0.05 + R("ssb", i) * 0.12;
      g.fillStyle = R("ssc", i) > 0.5 ? "#e8ecef" : "#9aa0a6";
      g.fillRect(0, R("ssy", i) * 1024, 1024, 1 + R("ssh", i) * 2);
    }
    blobs(g, "sssm", 1024, 1024, 40, ["rgba(120,124,130,0.5)", "rgba(240,242,245,0.5)"], 60, 200, 0.25);
    if (heat) {
      const bands: [number, string][] = [[0.15, "rgba(200,160,80,0.6)"], [0.4, "rgba(196,150,80,0.85)"], [0.55, "rgba(150,96,150,0.75)"], [0.7, "rgba(70,100,175,0.85)"], [0.85, "rgba(190,150,80,0.75)"]];
      for (const [y, c] of bands) {
        for (let k = 0; k < 18; k++) {
          const x = R(`ht${y}`, k) * 1024, r = 120 + R(`hr${y}`, k) * 160;
          const gr = g.createRadialGradient(x, y * 1024, 0, x, y * 1024, r);
          gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr; g.fillRect(x - r, y * 1024 - r, 2 * r, 2 * r);
        }
      }
      blobs(g, "soot", 1024, 1024, 40, ["rgba(40,36,32,0.8)"], 20, 90, 0.35);
    }
  });
}
function doughTex() {
  return canvasTex("dough", 512, 512, (g) => {
    g.fillStyle = "#ead9b4"; g.fillRect(0, 0, 512, 512);
    blobs(g, "dgb", 512, 512, 50, ["rgba(214,190,146,0.8)", "rgba(246,236,214,0.8)"], 30, 90, 0.5);
    specks(g, "dgs", 512, 512, 2500, ["#f8f3e6", "#cdb48a", "#b89a6a"], 1, 2.4, 0.8);
    g.strokeStyle = "rgba(170,140,96,0.25)"; g.lineWidth = 1.2;
    for (let i = 0; i < 30; i++) { const x = R("dgc", i) * 512, y = R("dgd", i) * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + 8 - R("dge", i) * 16, x + 30 + R("dgf", i) * 30, y + R("dgg", i) * 10); g.stroke(); }
  });
}
/** the rolled sheet: dough heavily dusted with flour, streaked along the roll direction */
function flourTex() {
  return canvasTex("flour", 512, 512, (g) => {
    g.drawImage(doughTex().image as HTMLCanvasElement, 0, 0);
    blobs(g, "flb", 512, 512, 70, ["rgba(255,255,255,0.9)"], 20, 70, 0.45);
    specks(g, "fls", 512, 512, 6000, ["#ffffff", "#fbf7ee"], 1, 2.5, 0.85);
    g.globalAlpha = 0.18; g.fillStyle = "#ffffff";
    for (let i = 0; i < 40; i++) g.fillRect(0, R("flr", i) * 512, 512, 1 + R("flh", i) * 3);
    g.globalAlpha = 1;
  });
}
/** a nameplate: an engraved aluminium plate with a border and blank ruled lines (no words) */
function plateTex() {
  return canvasTex("nplate", 256, 128, (g) => {
    g.fillStyle = "#c9ccd0"; g.fillRect(0, 0, 256, 128);
    specks(g, "npl", 256, 128, 500, ["#b0b4b8", "#e0e2e4"], 1, 2, 0.6);
    g.strokeStyle = "#3a3e44"; g.lineWidth = 4; g.strokeRect(8, 8, 240, 112);
    g.fillStyle = "#1f3e6e"; g.fillRect(14, 14, 228, 30);
    g.fillStyle = "#4a4e54"; for (let i = 0; i < 4; i++) g.fillRect(24, 56 + i * 15, 120 + (i % 2) * 60, 4);
  });
}
/** a baked roti: golden with brown blisters, a few charred spots, flour dust, a darker rim */
function rotiTex(baked: boolean) {
  return canvasTex(`roti${baked}`, 512, 512, (g) => {
    const base = baked ? "#e6c486" : "#ecd8ae";
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    blobs(g, `rb${baked}`, 512, 512, 40, baked ? ["rgba(214,168,96,0.8)", "rgba(240,214,160,0.8)"] : ["rgba(222,196,150,0.8)"], 30, 80, 0.5);
    if (baked) {
      for (let i = 0; i < 70; i++) {
        const a = R("rsa", i) * TAU, d = Math.sqrt(R("rsd", i)) * 230;
        const x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, r = 5 + R("rsr", i) * 18;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        const dark = R("rsk", i) > 0.82;
        gr.addColorStop(0, dark ? "rgba(58,30,12,0.95)" : "rgba(140,82,34,0.85)");
        gr.addColorStop(0.55, dark ? "rgba(96,52,20,0.7)" : "rgba(170,108,50,0.55)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + R("rse", i) * 0.4), R("rso", i) * 3, 0, TAU); g.fill();
      }
    }
    specks(g, `rf${baked}`, 512, 512, 1500, ["#f6eedc", "#d9bf8c"], 1, 2.2, 0.7);
    const rim = g.createRadialGradient(256, 256, 200, 256, 256, 256);
    rim.addColorStop(0, "rgba(0,0,0,0)"); rim.addColorStop(1, baked ? "rgba(150,96,44,0.55)" : "rgba(190,160,110,0.4)");
    g.fillStyle = rim; g.fillRect(0, 0, 512, 512);
  });
}
/** the white PU food belt: faint weave, flour dust, a few grey stains */
function beltTex() {
  return canvasTex("belt", 256, 256, (g) => {
    g.fillStyle = "#4f86b4"; g.fillRect(0, 0, 256, 256);
    g.globalAlpha = 0.1; g.fillStyle = "#2d5d86";
    for (let i = 0; i < 256; i += 4) g.fillRect(0, i, 256, 1);
    for (let i = 0; i < 256; i += 6) g.fillRect(i, 0, 1, 256);
    g.globalAlpha = 1;
    blobs(g, "bst", 256, 256, 14, ["rgba(240,236,224,0.7)", "rgba(40,70,100,0.6)"], 10, 40, 0.3);
    specks(g, "bfl", 256, 256, 900, ["#ffffff", "#e8e0cc"], 1, 2.2, 0.7);
  });
}
/** the scrap web: dough with three round holes per tile (u along the web, v across 1 m) */
function webTex() {
  return canvasTex("web", 256, 1024, (g) => {
    g.drawImage(flourTex().image as HTMLCanvasElement, 0, 0, 256, 1024);
    g.globalCompositeOperation = "destination-out";
    for (const v of [0.2, 0.5, 0.8]) { g.beginPath(); g.ellipse(128, v * 1024, (RL.rotiR / RL.gap) * 256 + 2, RL.rotiR * 1024 + 3, 0, 0, TAU); g.fill(); }
    g.globalCompositeOperation = "source-over";
  });
}
function refractoryTex() {
  return canvasTex("refr", 512, 512, (g) => {
    g.fillStyle = "#d9d2c3"; g.fillRect(0, 0, 512, 512);
    blobs(g, "rfb", 512, 512, 60, ["rgba(180,170,150,0.7)", "rgba(236,232,222,0.7)", "rgba(90,80,70,0.5)"], 20, 80, 0.35);
    specks(g, "rfs", 512, 512, 3000, ["#b9b0a0", "#efeadf", "#8d8274"], 1, 2.5, 0.6);
    g.strokeStyle = "rgba(120,110,98,0.5)"; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  }, { repeat: [6, 2] });
}
/** woven wire mesh (puffing belt): wires on transparent */
function meshTex() {
  return canvasTex("wmesh", 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.strokeStyle = "#d7dadd"; g.lineWidth = 3;
    for (let i = 0; i < 128; i += 16) { g.beginPath(); g.moveTo(i + 2, 0); g.lineTo(i + 2, 128); g.stroke(); }
    g.lineWidth = 2;
    for (let j = 0; j < 128; j += 8) { g.beginPath(); g.moveTo(0, j + 1); for (let i = 0; i <= 128; i += 8) g.lineTo(i, j + 1 + ((i / 8) % 2 ? 2 : -1)); g.stroke(); }
  }, { repeat: [28, 14] });
}
/** a dial face: ticks and a red band, no figures (they come as props elsewhere) */
function dialTex(kind: "temp" | "gas") {
  return canvasTex(`dial${kind}`, 256, 256, (g) => {
    g.fillStyle = "#f4f2ea"; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
    g.strokeStyle = "#1c1c1c"; g.lineCap = "butt";
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * 0.75 + (i / 40) * Math.PI * 1.5, long = i % 5 === 0;
      g.lineWidth = long ? 4 : 2;
      g.beginPath(); g.moveTo(128 + Math.cos(a) * (long ? 88 : 98), 128 + Math.sin(a) * (long ? 88 : 98)); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke();
    }
    g.strokeStyle = kind === "temp" ? "#c8302a" : "#2f8a3c"; g.lineWidth = 8;
    g.beginPath(); g.arc(128, 128, 104, Math.PI * (kind === "temp" ? 1.8 : 1.0), Math.PI * (kind === "temp" ? 2.25 : 1.6)); g.stroke();
    g.fillStyle = "#1c1c1c"; g.fillRect(96, 168, 64, 6);
  });
}
/** the control panel's touch screen: a line diagram of the machine in blocks (no words) */
function hmiTex() {
  return canvasTex("hmi", 512, 320, (g) => {
    g.fillStyle = "#0d2238"; g.fillRect(0, 0, 512, 320);
    g.fillStyle = "#163b5e"; g.fillRect(0, 0, 512, 40);
    const blocks: [number, number, number, number, string][] = [[30, 120, 60, 80, "#7fb7e6"], [100, 160, 80, 30, "#7fb7e6"], [190, 110, 170, 100, "#e8a040"], [370, 160, 60, 30, "#e8a040"], [440, 150, 50, 50, "#9fd39a"]];
    for (const [x, y, w, h, c] of blocks) { g.fillStyle = c; g.globalAlpha = 0.85; g.fillRect(x, y, w, h); }
    g.globalAlpha = 1;
    g.fillStyle = "#1fb35a"; for (let i = 0; i < 4; i++) g.fillRect(30 + i * 120, 250, 100, 44);
    g.fillStyle = "#e0e6ee"; for (let i = 0; i < 6; i++) g.fillRect(14 + i * 22, 14, 14, 12);
  });
}
/** a yellow warning triangle with a lightning bolt (a pictogram) */
function warnTex() {
  return canvasTex("warn", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#111"; g.beginPath(); g.moveTo(128, 8); g.lineTo(250, 240); g.lineTo(6, 240); g.closePath(); g.fill();
    g.fillStyle = "#f2c21a"; g.beginPath(); g.moveTo(128, 34); g.lineTo(226, 226); g.lineTo(30, 226); g.closePath(); g.fill();
    g.fillStyle = "#111"; g.beginPath(); g.moveTo(140, 80); g.lineTo(104, 156); g.lineTo(130, 156); g.lineTo(112, 210); g.lineTo(156, 130); g.lineTo(130, 130); g.lineTo(148, 80); g.closePath(); g.fill();
  });
}
/** hazard stripes for the guard edges */
function stripeTex() {
  return canvasTex("stripe", 256, 64, (g) => {
    g.fillStyle = "#f2c21a"; g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#1a1a1a";
    for (let i = -64; i < 320; i += 48) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 24, 64); g.lineTo(i + 88, 0); g.lineTo(i + 64, 0); g.closePath(); g.fill(); }
  });
}

// ---- materials ----------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function cached<M extends THREE.Material>(k: string, make: () => M): M {
  const hit = matCache.get(k);
  if (hit) return hit as M;
  const m = make();
  matCache.set(k, m);
  return m;
}
const M = {
  ss: () => cached("ss", () => finish(new THREE.MeshPhysicalMaterial({ color: "#d9dde1", map: stainlessTex(false), metalness: 0.62, roughness: 0.42, anisotropy: 0.5, envMapIntensity: 0.45, side: THREE.DoubleSide }), "brushed")),
  ssHeat: () => cached("ssh", () => finish(new THREE.MeshPhysicalMaterial({ color: "#dfe2e5", map: stainlessTex(true), metalness: 0.6, roughness: 0.46, envMapIntensity: 0.45, anisotropy: 0.5, side: THREE.DoubleSide }), "brushed")),
  ssDark: () => cached("ssd", () => finish(new THREE.MeshStandardMaterial({ color: "#8f959b", metalness: 0.75, roughness: 0.45, envMapIntensity: 0.5 }), "metal")),
  polish: () => cached("pol", () => finish(new THREE.MeshStandardMaterial({ color: "#e6e9ec", metalness: 0.9, roughness: 0.2, envMapIntensity: 0.6 }), "chrome")),
  blue: () => cached("blue", () => finish(new THREE.MeshPhysicalMaterial({ color: "#245a92", metalness: 0.3, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 }), "paint")),
  grey: () => cached("grey", () => finish(new THREE.MeshPhysicalMaterial({ color: "#a7adb2", metalness: 0.3, roughness: 0.5, clearcoat: 0.4 }), "paint")),
  yellow: () => cached("yel", () => finish(new THREE.MeshPhysicalMaterial({ color: "#e0a91c", metalness: 0.25, roughness: 0.45, clearcoat: 0.5 }), "paint")),
  red: () => cached("red", () => finish(new THREE.MeshPhysicalMaterial({ color: "#c42a22", metalness: 0.1, roughness: 0.4, clearcoat: 0.5 }), "paint")),
  brass: () => cached("brass", () => finish(new THREE.MeshStandardMaterial({ color: "#c9a256", metalness: 1, roughness: 0.32 }), "metal")),
  iron: () => cached("iron", () => finish(new THREE.MeshStandardMaterial({ color: "#3e3a36", metalness: 0.7, roughness: 0.6 }), "metal")),
  plate: () => cached("plate", () => finish(new THREE.MeshStandardMaterial({ color: "#4b4744", metalness: 0.8, roughness: 0.45 }), "metal")),
  rubber: () => cached("rub", () => finish(new THREE.MeshStandardMaterial({ color: "#1d1e20", metalness: 0, roughness: 0.9 }), "rubber")),
  belt: () => cached("belt", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: beltTex(), metalness: 0, roughness: 0.7, side: THREE.DoubleSide }), "rubber")),
  dough: () => cached("dough", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: doughTex(), metalness: 0, roughness: 0.85, side: THREE.DoubleSide }), "clay")),
  flour: () => cached("flour", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: flourTex(), metalness: 0, roughness: 0.92, side: THREE.DoubleSide }), "clay")),
  nplate: () => cached("nplate", () => finish(new THREE.MeshStandardMaterial({ map: plateTex(), metalness: 0.5, roughness: 0.4 }), "metal")),
  weld: () => cached("weld", () => finish(new THREE.MeshStandardMaterial({ color: "#6a4e34", metalness: 0.6, roughness: 0.6 }), "metal")),
  seam: () => cached("seam", () => new THREE.MeshStandardMaterial({ color: "#2a2c30", metalness: 0.3, roughness: 0.7 })),
  drum: () => cached("drum", () => finish(new THREE.MeshStandardMaterial({ color: "#5d6268", metalness: 0.7, roughness: 0.5 }), "metal")),
  rotiRaw: () => cached("rraw", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: rotiTex(false), metalness: 0, roughness: 0.85 }), "clay")),
  roti: () => cached("rbak", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: rotiTex(true), metalness: 0, roughness: 0.78 }), "clay")),
  refr: () => cached("refr", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: refractoryTex(), metalness: 0, roughness: 0.95, side: THREE.DoubleSide }), "concrete")),
  wire: () => cached("wire", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: meshTex(), transparent: true, alphaTest: 0.4, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide })),
  glass: () => cached("glass", () => finish(new THREE.MeshPhysicalMaterial({ color: "#e8f3f7", metalness: 0, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, clearcoat: 1 }), "glass")),
  black: () => cached("blk", () => finish(new THREE.MeshStandardMaterial({ color: "#151618", metalness: 0.2, roughness: 0.5 }), "plastic")),
  green: () => cached("grn", () => finish(new THREE.MeshStandardMaterial({ color: "#1c9a46", metalness: 0, roughness: 0.35, emissive: "#0d5c26", emissiveIntensity: 0.3 }), "gloss")),
  amber: () => cached("amb", () => new THREE.MeshStandardMaterial({ color: "#ffb340", emissive: "#ff9a20", emissiveIntensity: 1.2, roughness: 0.3 })),
  flameOut: () => cached("fo", () => new THREE.MeshBasicMaterial({ color: "#3d7bff", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })),
  flameIn: () => cached("fi", () => new THREE.MeshBasicMaterial({ color: "#bfe0ff", transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })),
  flameTip: () => cached("ft", () => new THREE.MeshBasicMaterial({ color: "#ffa640", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })),
  port: () => cached("port", () => new THREE.MeshBasicMaterial({ color: "#ff8a3a", toneMapped: false })),
  hmi: () => cached("hmi", () => new THREE.MeshBasicMaterial({ map: hmiTex(), toneMapped: false })),
  warn: () => cached("warn", () => new THREE.MeshStandardMaterial({ map: warnTex(), transparent: true, alphaTest: 0.3, roughness: 0.5 })),
  stripe: () => cached("strp", () => new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.5 })),
  dial: (k: "temp" | "gas") => cached(`dial${k}`, () => new THREE.MeshStandardMaterial({ map: dialTex(k), roughness: 0.5 })),
};

// ---- geometry helpers ----------------------------------------------------------------------------------------------

function lathe(pts: [number, number][], seg = 40): THREE.LatheGeometry {
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}
/** a rounded-rectangle ring of points (x, z) */
function rrect(w: number, d: number, c: number, n = 4): [number, number][] {
  const out: [number, number][] = [];
  const corners: [number, number, number][] = [[w / 2 - c, d / 2 - c, 0], [-w / 2 + c, d / 2 - c, Math.PI / 2], [-w / 2 + c, -d / 2 + c, Math.PI], [w / 2 - c, -d / 2 + c, Math.PI * 1.5]];
  for (const [cx, cz, a0] of corners) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); out.push([cx + Math.cos(a) * c, cz + Math.sin(a) * c]); }
  return out;
}
/** an open loft between rounded rectangles at heights (a hopper or a hood) */
function loft(rings: { y: number; w: number; d: number; c: number }[]): THREE.BufferGeometry {
  const pts = rings.map((r) => rrect(r.w, r.d, r.c));
  const n = pts[0]!.length;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  rings.forEach((r, j) => pts[j]!.forEach(([x, z], i) => { pos.push(x, r.y, z); uv.push(i / n, j / (rings.length - 1)); }));
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + ((i + 1) % n), c = (j + 1) * n + i, d = (j + 1) * n + ((i + 1) % n);
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a gear (or fluted roller) of `n` teeth, axis along z, extruded `depth`, bevelled */
function gearGeo(n: number, rOut: number, rIn: number, depth: number, bore = 0): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, da = TAU / n;
    const p = (r: number, f: number) => [Math.cos(a + da * f) * r, Math.sin(a + da * f) * r] as [number, number];
    const pts = [p(rIn, 0), p(rIn, 0.15), p(rOut, 0.3), p(rOut, 0.55), p(rIn, 0.7)];
    pts.forEach(([x, y], k) => (i === 0 && k === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  }
  s.closePath();
  if (bore > 0) { const h = new THREE.Path(); h.absarc(0, 0, bore, 0, TAU, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: Math.min(0.004, depth * 0.1), bevelSize: Math.min(0.003, (rOut - rIn) * 0.2), bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -depth / 2);
  return g;
}
/** a flat strip from a to b (both at z = 0), `w` wide across z, u from a to b */
function strip(a: [number, number], b: [number, number], w: number): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a[0], a[1], -w / 2, b[0], b[1], -w / 2, a[0], a[1], w / 2, b[0], b[1], w / 2], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  g.computeVertexNormals();
  return g;
}
/** a roti: a lathe pillow of radius 1 and half-height 1 (scale y to flatten), planar UVs from the top */
function rotiGeo(): THREE.BufferGeometry {
  const pts: [number, number][] = [];
  const N = 14;
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N) * Math.PI; const c = Math.cos(a); const sn = Math.sin(a); pts.push([Math.max(0.0001, sn < 0 ? Math.pow(c, 0.25) : Math.pow(c, 0.7)), sn < 0 ? sn * 0.18 : sn]); }
  pts[0]![0] = 0; pts[N]![0] = 0;
  const g = lathe(pts, 36);
  const p = g.attributes.position!, uv = g.attributes.uv!;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 0.5 + 0.5, p.getZ(i) * 0.5 + 0.5);
  uv.needsUpdate = true;
  return g;
}
/** a curved round cutter that sits on a drum of radius `rd` (axis z): a ring of radius `r` bent onto the surface */
function cutterRingGeo(rd: number, r: number, h: number): THREE.BufferGeometry {
  const ring = (rr: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; const u = Math.cos(a) * r, w = Math.sin(a) * r; const th = u / rd; pts.push(new THREE.Vector3(Math.sin(th) * rr, Math.cos(th) * rr, w)); }
    return new THREE.CatmullRomCurve3(pts, true);
  };
  const outer = new THREE.TubeGeometry(ring(rd + h), 96, 0.0045, 8, true);
  const mid = new THREE.TubeGeometry(ring(rd + h * 0.62), 96, 0.0065, 8, true);
  const root = new THREE.TubeGeometry(ring(rd + h * 0.2), 96, 0.009, 8, true);
  const merged = mergeGeos([outer, mid, root]);
  return merged;
}
function mergeGeos(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  let off = 0;
  for (const g of gs) {
    const ng = g.index ? g : g;
    const p = ng.attributes.position!, n = ng.attributes.normal!;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
    if (ng.index) for (let i = 0; i < ng.index.count; i++) idx.push(ng.index.getX(i) + off);
    else for (let i = 0; i < p.count; i++) idx.push(i + off);
    off += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setIndex(idx);
  return out;
}
/** an end wall with slots cut through it (a stainless sheet extruded `t` thick, in its own x-y plane) */
function slottedWall(w: number, h: number, t: number, slots: { y: number; h: number; w: number }[]): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const sl of slots) { const p = new THREE.Path(); p.moveTo(-sl.w / 2, sl.y); p.lineTo(-sl.w / 2, sl.y + sl.h); p.lineTo(sl.w / 2, sl.y + sl.h); p.lineTo(sl.w / 2, sl.y); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 });
  g.translate(0, 0, -t / 2);
  return g;
}

/** every geometry of the line, built once */
let GEO: ReturnType<typeof buildGeo> | null = null;
function buildGeo() {
  return {
    roti: rotiGeo(),
    bolt: new THREE.CylinderGeometry(1, 1, 1, 6),
    washer: new THREE.CylinderGeometry(1, 1, 1, 16),
    slat: (() => { const g = new THREE.BoxGeometry(0.038, 0.006, 1.08); return g; })(),
    flameOut: lathe([[0, 0], [0.011, 0.004], [0.012, 0.02], [0.008, 0.045], [0.003, 0.065], [0, 0.072]], 10),
    flameIn: lathe([[0, 0], [0.006, 0.003], [0.006, 0.014], [0.003, 0.028], [0, 0.034]], 8),
    jet: new THREE.CylinderGeometry(0.006, 0.008, 0.012, 8),
    cutter: cutterRingGeo(RL.cutterR, RL.rotiR, 0.02),
    feed: gearGeo(18, 0.075, 0.062, 1.0, 0),
    gearA: gearGeo(26, 0.086, 0.077, 0.025, 0.02),
    gearB: gearGeo(20, 0.068, 0.059, 0.025, 0.02),
    sprocket: gearGeo(16, 0.06, 0.052, 0.012, 0.015),
    fin: new THREE.BoxGeometry(0.16, 0.004, 0.012),
    hopper: loft([{ y: 0, w: 0.22, d: 0.9, c: 0.04 }, { y: 0.12, w: 0.26, d: 0.92, c: 0.05 }, { y: 0.6, w: 0.82, d: 1.06, c: 0.07 }]),
    hopperRim: loft([{ y: 0.6, w: 0.86, d: 1.1, c: 0.08 }, { y: 0.63, w: 0.86, d: 1.1, c: 0.08 }]),
    hood: loft([{ y: 0, w: 1.12, d: 1.26, c: 0.06 }, { y: 0.08, w: 1.12, d: 1.26, c: 0.06 }, { y: 0.34, w: 0.42, d: 0.42, c: 0.08 }]),
    flue: lathe([[0.075, 0], [0.075, 0.5], [0.082, 0.5], [0.082, 0.52], [0.075, 0.52], [0.075, 0.62]], 28),
    cap: lathe([[0.001, 0.12], [0.16, 0.02], [0.165, 0.0], [0.15, 0.0], [0.001, 0.1]], 28),
    tub: lathe([[0, 0.012], [0.33, 0.012], [0.35, 0.02], [0.36, 0.05], [RL.tubR - 0.012, RL.tubH - 0.02], [RL.tubR, RL.tubH], [RL.tubR + 0.018, RL.tubH + 0.006], [RL.tubR + 0.022, RL.tubH - 0.012], [RL.tubR + 0.012, RL.tubH - 0.02], [RL.tubR - 0.006, RL.tubH - 0.004], [0.35, 0.05], [0.34, 0.025], [0, 0.025]], 64),
    foot: lathe([[0, 0], [0.045, 0], [0.048, 0.006], [0.045, 0.016], [0.02, 0.02], [0.012, 0.024], [0.012, 0.11], [0, 0.11]], 20),
    knob: lathe([[0, 0], [0.012, 0], [0.016, 0.01], [0.016, 0.022], [0.012, 0.028], [0, 0.03]], 16),
    estop: lathe([[0, 0], [0.032, 0], [0.034, 0.006], [0.03, 0.02], [0.02, 0.027], [0, 0.029]], 24),
    ball: lathe([[0, -0.03], [0.022, -0.03], [0.03, -0.015], [0.032, 0], [0.03, 0.015], [0.022, 0.03], [0, 0.03]], 16),
    regulator: lathe([[0, 0], [0.07, 0], [0.075, 0.01], [0.07, 0.03], [0.05, 0.06], [0.02, 0.075], [0, 0.078]], 28),
    gaugeBody: lathe([[0, -0.03], [0.06, -0.03], [0.065, -0.02], [0.065, 0.0], [0.06, 0.005], [0, 0.005]], 32),
    gaugeGlass: lathe([[0.058, 0], [0.04, 0.006], [0, 0.009]], 32),
    castor: new THREE.CylinderGeometry(0.04, 0.04, 0.03, 18),
    handwheel: new THREE.TorusGeometry(0.07, 0.009, 8, 32),
    pipeElbow: new THREE.TorusGeometry(0.06, 0.017, 10, 16, Math.PI / 2),
    flip: new THREE.CylinderGeometry(FR + 0.035, FR + 0.035, 1.1, 32, 1, true, 0, Math.PI),
    endWall: slottedWall(1.44, RL.ovenY[1] - RL.ovenY[0], 0.04, [{ y: Y0 - RL.ovenY[0] - 0.02, h: 0.07, w: 1.1 }, { y: Y2 - RL.ovenY[0] - 0.02, h: 0.07, w: 1.1 }]),
  };
}
const geo = () => (GEO ??= buildGeo());

// ---- small shared pieces -------------------------------------------------------------------------------------------

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const mtx = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1) => {
  _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); _p.set(...p);
  if (typeof s === "number") _s.set(s, s, s); else _s.set(...s);
  return _m.clone().compose(_p, _q, _s);
};
/** an instanced mesh from a list of matrices (colours optional) */
const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; xs: THREE.Matrix4[]; cols?: THREE.Color[]; shadow?: boolean }> = ({ g, m, xs, cols, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cap = Math.max(1, xs.length);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    xs.forEach((x, i) => { im.setMatrixAt(i, x); if (cols?.[i]) im.setColorAt(i, cols[i]!); });
    im.count = xs.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [xs, cols]);
  return <instancedMesh key={cap} ref={ref} args={[g, m, cap]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
/** a rod from a to b */
const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; seg?: number }> = ({ a, b, r, m, seg = 14 }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={va.add(vb).multiplyScalar(0.5)} quaternion={q} material={m} castShadow receiveShadow><cylinderGeometry args={[r, r, len, seg]} /></mesh>;
};
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; radius?: number }> = ({ p, s, m, r = [0, 0, 0], radius }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow><BevelGeometry args={s} radius={radius} /></mesh>
);
/** a horizontal roller along z: lathe body with chamfered ends and a shaft */
const Roller: React.FC<{ at: V3; r: number; len: number; m: THREE.Material; spin?: number }> = ({ at, r, len, m, spin = 0 }) => {
  const g = useMemo(() => lathe([[0, -len / 2], [r - 0.006, -len / 2], [r, -len / 2 + 0.006], [r, len / 2 - 0.006], [r - 0.006, len / 2], [0, len / 2]], 40), [r, len]);
  return (
    <group position={at} rotation-z={-spin}>
      <mesh geometry={g} material={m} rotation-x={Math.PI / 2} castShadow receiveShadow />
      <mesh material={M.polish()} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.018, 0.018, len + 0.36, 16]} /></mesh>
      {/* a keyway mark so the turn reads */}
      <mesh position={[0, r + 0.0005, 0]} material={M.ssDark()}><boxGeometry args={[0.012, 0.002, len * 0.98]} /></mesh>
    </group>
  );
};
/** a pillow-block bearing on a side plate, the shaft along z */
const Bearing: React.FC<{ at: V3; m?: THREE.Material }> = ({ at, m }) => (
  <group position={at}>
    <Box p={[0, -0.035, 0]} s={[0.15, 0.03, 0.05]} m={m ?? M.grey()} />
    <mesh rotation-x={Math.PI / 2} material={m ?? M.grey()} castShadow><cylinderGeometry args={[0.04, 0.042, 0.05, 24]} /></mesh>
    <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.027]} material={M.polish()}><cylinderGeometry args={[0.02, 0.02, 0.01, 16]} /></mesh>
    <mesh position={[0, 0.045, 0]} material={M.brass()}><cylinderGeometry args={[0.005, 0.006, 0.016, 8]} /></mesh>
  </group>
);
/** hex bolt heads with washers pointing along `n` */
const Bolts: React.FC<{ pts: V3[]; n: "x" | "y" | "z" | "-z"; r?: number }> = ({ pts, n, r = 0.009 }) => {
  const rot: V3 = n === "y" ? [0, 0, 0] : n === "x" ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
  const dir: V3 = n === "y" ? [0, 1, 0] : n === "x" ? [1, 0, 0] : n === "z" ? [0, 0, 1] : [0, 0, -1];
  const xs = pts.map((p) => mtx([p[0] + dir[0] * r * 0.5, p[1] + dir[1] * r * 0.5, p[2] + dir[2] * r * 0.5], rot, [r, r * 0.8, r]));
  const ws = pts.map((p) => mtx(p, rot, [r * 1.4, r * 0.2, r * 1.4]));
  return (<group><Inst g={geo().bolt} m={M.polish()} xs={xs} shadow={false} /><Inst g={geo().washer} m={M.ssDark()} xs={ws} shadow={false} /></group>);
};
/** a square stainless leg with an adjustable foot, from the floor to `top` */
const Leg: React.FC<{ x: number; z: number; top: number }> = ({ x, z, top }) => (
  <group>
    <mesh geometry={geo().foot} material={M.polish()} position={[x, 0, z]} castShadow />
    <mesh geometry={geo().foot} material={M.rubber()} position={[x, 0, z]} scale={[1.02, 0.15, 1.02]} />
    <Box p={[x, (top + 0.1) / 2 + 0.05, z]} s={[0.06, top - 0.1, 0.06]} m={M.ss()} radius={0.006} />
    <Box p={[x, 0.11, z]} s={[0.08, 0.012, 0.08]} m={M.ss()} />
    <mesh position={[x, 0.118, z]} rotation-x={Math.PI / 2} material={M.weld()}><torusGeometry args={[0.042, 0.006, 6, 4]} /></mesh>
    <mesh position={[x, top - 0.005, z]} rotation-x={Math.PI / 2} material={M.weld()}><torusGeometry args={[0.042, 0.006, 6, 4]} /></mesh>
  </group>
);

// ---- the rotis' path -----------------------------------------------------------------------------------------------

/** where a roti is `s` metres after the cutter: position on the lane's centre line, its turn about z, and its stage
 * (0 dough before the oven, 1 top tier, 2 baked, 3 falling); null once it has landed in the tub */
export function rotiPath(s: number): { x: number; y: number; rz: number; stage: 0 | 1 | 2 | 3 } | null {
  const [t0, t1] = RL.turnX;
  const segs: [number, (u: number) => { x: number; y: number; rz: number; stage: 0 | 1 | 2 | 3 }][] = [
    [RL.ovenX[0] + 0.1 - RL.cutterX, (u) => ({ x: RL.cutterX + u, y: Y0, rz: 0, stage: 0 })],
    [t1 - (RL.ovenX[0] + 0.1), (u) => ({ x: RL.ovenX[0] + 0.1 + u, y: Y0, rz: 0, stage: 1 })],
    [Math.PI * FR, (u) => { const a = u / FR; return { x: t1 + FR * 0.85 * Math.sin(a), y: Y0 - FR + FR * Math.cos(a), rz: -a, stage: a > Math.PI / 2 ? 2 : 1 }; }],
    [t1 - t0, (u) => ({ x: t1 - u, y: Y1, rz: -Math.PI, stage: 2 })],
    [Math.PI * FR, (u) => { const a = u / FR; return { x: t0 - FR * 0.85 * Math.sin(a), y: Y1 - FR + FR * Math.cos(a), rz: -Math.PI + a, stage: 2 }; }],
    [RL.outX[0] - t0, (u) => ({ x: t0 + u, y: Y2, rz: 0, stage: 2 })],
    [Math.hypot(RL.outX[1] - RL.outX[0], RL.outY - Y2), (u) => { const k = u / Math.hypot(RL.outX[1] - RL.outX[0], RL.outY - Y2); return { x: RL.outX[0] + k * (RL.outX[1] - RL.outX[0]), y: Y2 + k * (RL.outY - Y2), rz: Math.atan2(RL.outY - Y2, RL.outX[1] - RL.outX[0]), stage: 2 }; }],
    [0.16, (u) => { const k = u / 0.16; return { x: RL.outX[1] + 0.05 + k * 0.22, y: RL.outY - k * k * (RL.outY - RL.tubH - RL.dollyH + 0.02), rz: 0.2 + k * 0.9, stage: 3 }; }],
  ];
  let u = s;
  if (u < 0) return null;
  for (const [len, f] of segs) { if (u <= len) return f(u); u -= len; }
  return null;
}
/** how puffed a roti is at x (0 flat, 1 a full balloon): it swells over the puffing burners and settles a little after */
export function puffAt(x: number): number {
  const [p0, p1] = RL.puffX;
  if (x < p0 + 0.05) return 0;
  if (x < p1) return sm((x - p0 - 0.05) / 0.4);
  return 1 - 0.4 * sm((x - p1) / 0.7);
}

/** one roti standing alone (for close-ups and beats): `baked`, `puff` 0..1, `s` scale */
export const Roti: React.FC<{ at?: V3; rot?: V3; baked?: boolean; puff?: number; s?: number }> = ({ at = [0, 0, 0], rot = [0, 0, 0], baked = true, puff = 0, s = 1 }) => {
  const h = 0.0022 + puff * 0.05;
  return <mesh geometry={geo().roti} material={baked ? M.roti() : M.rotiRaw()} position={at} rotation={rot} scale={[RL.rotiR * s * (1 - 0.06 * puff), h * s, RL.rotiR * s * (1 - 0.06 * puff)]} castShadow receiveShadow />;
};

// ---- the sections ------------------------------------------------------------------------------------------------

/** the frame under a belt section: side plates, legs, cross braces */
const BeltFrame: React.FC<{ x0: number; x1: number; y: number; legsAt: number[] }> = ({ x0, x1, y, legsAt }) => {
  const L = x1 - x0, cx = (x0 + x1) / 2, h = RL.frameHalf;
  return (
    <group>
      {[h, -h].map((z) => <Box key={z} p={[cx, y - 0.06, z]} s={[L, 0.16, 0.012]} m={M.ss()} />)}
      {[h + 0.008, -h - 0.008].map((z) => <mesh key={`lip${z}`} position={[cx, y + 0.022, z]} rotation-z={Math.PI / 2} material={M.ss()}><cylinderGeometry args={[0.008, 0.008, L, 10]} /></mesh>)}
      {legsAt.flatMap((x) => [h - 0.03, -h + 0.03].map((z) => <Leg key={`${x}${z}`} x={x} z={z} top={y - 0.14} />))}
      {legsAt.map((x) => <Box key={`br${x}`} p={[x, 0.3, 0]} s={[0.04, 0.04, 2 * h - 0.06]} m={M.ss()} />)}
      {legsAt.slice(0, -1).map((x, i) => <Box key={`lb${x}`} p={[(x + legsAt[i + 1]!) / 2, 0.3, h - 0.03]} s={[legsAt[i + 1]! - x, 0.04, 0.04]} m={M.ss()} />)}
      <Bolts n="z" pts={Array.from({ length: Math.floor(L / 0.25) }, (_, i) => [x0 + 0.12 + i * 0.25, y - 0.11, h + 0.006] as V3)} />
    </group>
  );
};
/** a flat belt run on top with its end drums and return run */
const Belt: React.FC<{ x0: number; x1: number; y: number; t: number; v: number; w?: number; m?: THREE.Material }> = ({ x0, x1, y, t, v, w = 1.04, m }) => {
  const mat = m ?? M.belt();
  const L = x1 - x0;
  const spin = (t * v) / 0.04;
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, y - 0.003, 0]} rotation-x={-Math.PI / 2} material={mat} receiveShadow><planeGeometry args={[L, w]} /></mesh>
      <mesh position={[(x0 + x1) / 2, y - 0.083, 0]} rotation-x={Math.PI / 2} material={mat}><planeGeometry args={[L, w]} /></mesh>
      {[x0, x1].map((x) => (
        <group key={x}>
          <mesh position={[x, y - 0.043, 0]} rotation-x={Math.PI / 2} material={mat}><cylinderGeometry args={[0.04, 0.04, w, 24, 1, true, x === x0 ? Math.PI : 0, Math.PI]} /></mesh>
          <Roller at={[x, y - 0.043, 0]} r={0.036} len={w + 0.02} m={M.ssDark()} spin={spin} />
        </group>
      ))}
    </group>
  );
};

const Hopper: React.FC<{ t: number; v: number }> = ({ t, v }) => {
  const g = geo();
  const x = RL.hopperX, y = RL.feedY;
  const ang = (t * v) / 0.07;
  const mound = useMemo(() => {
    const s = new THREE.SphereGeometry(1, 28, 16);
    const p = s.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const n = 1 + 0.08 * Math.sin(vx * 7 + vz * 5) + 0.06 * Math.sin(vz * 11 - vy * 6) + 0.04 * Math.cos(vx * 13 + vy * 9);
      p.setXYZ(i, vx * n, vy * n, vz * n);
    }
    s.computeVertexNormals();
    return s;
  }, []);
  return (
    <group>
      <group position={[x, y, 0]}>
        <mesh geometry={g.hopper} material={M.ss()} castShadow receiveShadow />
        <mesh geometry={g.hopperRim} material={M.polish()} castShadow />
        <mesh geometry={mound} material={M.dough()} position={[0, 0.42, 0]} scale={[0.36, 0.17, 0.47]} castShadow receiveShadow />
        {/* fluted feed rollers in the throat */}
        <mesh geometry={g.feed} material={M.ssDark()} position={[-0.07, -0.02, 0]} rotation-z={ang} scale={[0.9, 0.9, 0.88]} castShadow />
        <mesh geometry={g.feed} material={M.ssDark()} position={[0.07, -0.02, 0]} rotation-z={-ang} scale={[0.9, 0.9, 0.88]} castShadow />
        {/* stiffening ribs and a level window */}
        {[-1, 1].map((k) => <Box key={k} p={[k * 0.27, 0.36, 0.5]} s={[0.025, 0.42, 0.02]} m={M.ss()} r={[0, 0, k * -0.5]} />)}
        <mesh position={[0, 0.34, 0.512]} rotation-x={-0.03} material={M.glass()}><planeGeometry args={[0.18, 0.22]} /></mesh>
        <mesh position={[0, 0.34, 0.508]} rotation-x={-0.03} material={M.black()}><planeGeometry args={[0.2, 0.24]} /></mesh>
        <Bolts n="z" pts={[[-0.1, 0.23, 0.505], [0.1, 0.23, 0.505], [-0.1, 0.45, 0.515], [0.1, 0.45, 0.515]]} r={0.006} />
      </group>
      {/* dough slab out of the throat to the first rollers */}
      <mesh position={[(x + RL.rollersX[0]) / 2, Y0 + 0.013, 0]} material={M.dough()} castShadow receiveShadow><BevelGeometry args={[RL.rollersX[0] - x, 0.026, 0.9]} radius={0.012} /></mesh>
      {/* hopper support frame */}
      {[-1, 1].map((k) => <Rod key={k} a={[x - 0.32, Y0 + 0.02, k * 0.58]} b={[x - 0.12, y + 0.1, k * 0.47]} r={0.014} m={M.ss()} />)}
      {[-1, 1].map((k) => <Rod key={`b${k}`} a={[x + 0.32, Y0 + 0.02, k * 0.58]} b={[x + 0.12, y + 0.1, k * 0.47]} r={0.014} m={M.ss()} />)}
    </group>
  );
};

/** the two pairs of sheeting rollers with bearings, handwheels and the chain drive from the gear motor */
const Sheeter: React.FC<{ t: number; v: number }> = ({ t, v }) => {
  const g = geo();
  const [xa, xb] = RL.rollersX;
  const ra = 0.075, rb = 0.068;
  const ya = Y0 + 0.008 + ra, yb = Y0 + 0.003 + rb;
  const sa = (t * v) / ra, sb = (t * v) / rb;
  const z = RL.frameHalf + 0.035;
  const motor: V3 = [-3.0, 0.62, 0.5];
  const chain = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const add = (cx: number, cy: number, r: number, a0: number, a1: number) => { for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * (i / 10); pts.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0)); } };
    add(xb, Y0 - 0.06, 0.06, -0.3, Math.PI * 0.7);
    add(xa, Y0 - 0.06, 0.06, Math.PI * 0.3, Math.PI * 1.3);
    add(motor[0], motor[1] + 0.05, 0.06, Math.PI * 1.1, Math.PI * 1.9);
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.007, 6, true);
  }, [xa, xb]);
  return (
    <group>
      {[[xa, ya, ra, sa], [xb, yb, rb, sb]].map(([x, y, r, s]) => (
        <group key={x}>
          <Roller at={[x!, y!, 0]} r={r!} len={1.12} m={M.polish()} spin={s} />
          <Roller at={[x!, Y0 - 0.045, 0]} r={0.04} len={1.1} m={M.ssDark()} spin={-(t * v) / 0.04} />
          {[z, -z].map((zz) => <Bearing key={zz} at={[x!, y!, zz]} />)}
          {/* the gap screw and its handwheel on each side */}
          {[z, -z].map((zz) => (
            <group key={`hw${zz}`} position={[x!, y! + 0.12, zz]}>
              <Rod a={[0, -0.08, 0]} b={[0, 0.06, 0]} r={0.008} m={M.polish()} />
              <mesh geometry={g.handwheel} material={M.ss()} position={[0, 0.06, 0]} rotation-x={Math.PI / 2} castShadow />
              {[0, 1, 2].map((k) => <Rod key={k} a={[0, 0.06, 0]} b={[Math.cos((k * TAU) / 3) * 0.07, 0.06, Math.sin((k * TAU) / 3) * 0.07]} r={0.004} m={M.ss()} />)}
              <mesh geometry={g.knob} material={M.black()} position={[0.07, 0.06, 0]} />
            </group>
          ))}
          <Box p={[x!, y! + 0.04, z]} s={[0.05, 0.22, 0.03]} m={M.ss()} />
          <Box p={[x!, y! + 0.04, -z]} s={[0.05, 0.22, 0.03]} m={M.ss()} />
          {/* drive gears on the operator side */}
          <mesh geometry={g.gearA} material={M.iron()} position={[x!, y!, z + 0.05]} rotation-z={-s! + 0.06} castShadow />
          <mesh geometry={g.gearB} material={M.iron()} position={[x!, Y0 - 0.06, z + 0.05]} rotation-z={s! * 1.25} castShadow />
          <Rod a={[x!, Y0 - 0.06, z - 0.1]} b={[x!, Y0 - 0.06, z + 0.1]} r={0.016} m={M.polish()} />
          <mesh geometry={g.sprocket} material={M.iron()} position={[x!, Y0 - 0.06, z + 0.08]} rotation-z={s! * 1.25} />
          {[y!, Y0 - 0.06].map((yy) => <mesh key={yy} position={[x!, yy, z + 0.068]} rotation-x={Math.PI / 2} material={M.polish()}><cylinderGeometry args={[0.024, 0.024, 0.012, 6]} /></mesh>)}
          {/* the dough bank piled in front of the nip */}
          <mesh position={[x! - r! * 0.75, Y0 + 0.018, 0]} rotation-x={Math.PI / 2} material={M.flour()} scale={[1, 1, 0.7]} castShadow><cylinderGeometry args={[0.028, 0.03, 0.94, 20]} /></mesh>
        </group>
      ))}
      {/* thinner sheet between and after the rollers */}
      <mesh position={[(xa + xb) / 2, Y0 + 0.007, 0]} material={M.flour()} receiveShadow castShadow><BevelGeometry args={[xb - xa, 0.012, 0.96]} radius={0.005} /></mesh>
      <mesh position={[(xb + RL.cutterX) / 2, Y0 + 0.0035, 0]} material={M.flour()} receiveShadow castShadow><BevelGeometry args={[RL.cutterX - xb, 0.006, 1.0]} radius={0.0025} /></mesh>
      {/* the flour duster over the sheet: a hopper box with a brush roller and a dust curtain */}
      <group position={[(xb + RL.cutterX) / 2 - 0.05, Y0 + 0.2, 0]}>
        <mesh geometry={useMemo(() => loft([{ y: 0, w: 0.07, d: 1.02, c: 0.02 }, { y: 0.12, w: 0.16, d: 1.04, c: 0.03 }]), [])} material={M.ss()} castShadow />
        <Roller at={[0, -0.01, 0]} r={0.022} len={1.0} m={M.flour()} spin={t * 3} />
        <mesh position={[0, -0.1, 0]} material={cached("dust", () => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.18, depthWrite: false }))}><boxGeometry args={[0.05, 0.17, 1.0]} /></mesh>
        {[0.53, -0.53].map((zz) => <Rod key={zz} a={[0, 0.05, zz]} b={[0, -0.2, zz * 1.1]} r={0.008} m={M.ss()} />)}
      </group>
      {/* flour dust on the frame and the floor at the sheeting end */}
      {[-3.9, -3.45, -2.95, -2.45].map((fx, i) => <mesh key={`fp${i}`} position={[fx, Y0 - 0.06 - random(`fpy${i}`) * 0.04, RL.frameHalf + 0.0075]} material={cached("fdust", () => new THREE.MeshBasicMaterial({ color: "#f6f2ea", transparent: true, opacity: 0.75, depthWrite: false }))} scale={[1.6, 0.4, 1]}><circleGeometry args={[0.025 + random(`fps${i}`) * 0.03, 16]} /></mesh>)}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-4.0 + i * 0.45, 0.003, (random(`fd${i}`) - 0.5) * 0.9]} rotation-x={-Math.PI / 2} material={cached("fdust", () => new THREE.MeshBasicMaterial({ color: "#f6f2ea", transparent: true, opacity: 0.75, depthWrite: false }))}><circleGeometry args={[0.18 + random(`fr${i}`) * 0.2, 24]} /></mesh>)}
      {/* chain and the gear motor under the table */}
      <mesh geometry={chain} position={[0, 0, z + 0.08]} material={M.iron()} />
      <group position={motor}>
        <mesh rotation-x={Math.PI / 2} position={[0, 0.05, -0.18]} material={M.blue()} castShadow><cylinderGeometry args={[0.09, 0.09, 0.3, 28]} /></mesh>
        <Inst g={g.fin} m={M.blue()} xs={Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return mtx([Math.cos(a) * 0.092, 0.05 + Math.sin(a) * 0.092, -0.18], [0, Math.PI / 2, a], [1.6, 1, 1]); })} />
        <mesh rotation-x={Math.PI / 2} position={[0, 0.05, -0.36]} material={M.black()}><cylinderGeometry args={[0.07, 0.08, 0.06, 24]} /></mesh>
        <Box p={[0, 0.05, 0.02]} s={[0.2, 0.2, 0.14]} m={M.blue()} radius={0.02} />
        <Box p={[0, 0.16, -0.12]} s={[0.1, 0.05, 0.08]} m={M.blue()} radius={0.01} />
        <Rod a={[0, 0.05, 0.08]} b={[0, 0.05, z + 0.1 - motor[2]]} r={0.016} m={M.polish()} />
        <mesh geometry={g.sprocket} material={M.iron()} position={[0, 0.05, z + 0.08 - motor[2]]} rotation-z={sa} />
        <Box p={[0, -0.07, -0.08]} s={[0.26, 0.02, 0.4]} m={M.grey()} />
        <Bolts n="y" pts={[[-0.1, -0.058, 0.08], [0.1, -0.058, 0.08], [-0.1, -0.058, -0.25], [0.1, -0.058, -0.25]]} />
      </group>
      <Rod a={[motor[0], motor[1] - 0.08, motor[2] - 0.1]} b={[motor[0], 0.32, motor[2] - 0.1]} r={0.02} m={M.ss()} />
      {/* yellow hazard edge on the roller guard bar */}
      <mesh position={[(xa + xb) / 2, ya + 0.1, RL.frameHalf + 0.06]} material={M.stripe()}><boxGeometry args={[0.7, 0.03, 0.01]} /></mesh>
      <Rod a={[xa - 0.1, ya + 0.1, RL.frameHalf + 0.05]} b={[xb + 0.1, ya + 0.1, RL.frameHalf + 0.05]} r={0.01} m={M.ss()} />
    </group>
  );
};

/** the rotary cutter drum, its anvil roller, and the scrap web lifted off and carried back to the hopper */
const Cutter: React.FC<{ t: number; v: number; scrap: boolean }> = ({ t, v, scrap }) => {
  const g = geo();
  const x = RL.cutterX, rd = RL.cutterR, y = Y0 + 0.004 + rd + 0.02;
  const ang = (t * v) / (rd + 0.02);
  const around = Math.round((TAU * (rd + 0.02)) / RL.gap);
  const rings = useMemo(() => { const xs: THREE.Matrix4[] = []; for (let i = 0; i < around; i++) for (const z of RL.lanes) xs.push(mtx([0, 0, z], [0, 0, (i / around) * TAU])); return xs; }, [around]);
  const drum = useMemo(() => lathe([[0, -0.55], [rd - 0.01, -0.55], [rd, -0.54], [rd, 0.54], [rd - 0.01, 0.55], [0, 0.55]], 48), [rd]);
  const z = RL.frameHalf + 0.035;
  // the scrap web: on the belt, up to the lift roller, back over the sheeter to the hopper
  const [ux, uy] = RL.scrapUp, [ex, ey] = RL.scrapEnd;
  const segs: [[number, number], [number, number]][] = [[[x, Y0 + 0.0045], [x + 0.32, Y0 + 0.0045]], [[x + 0.32, Y0 + 0.0045], [ux, uy + 0.04]], [[ux - 0.04, uy + 0.05], [ex, ey]]];
  const webGeos = useMemo(() => segs.map(([a, b]) => strip(a, b, 1.0)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const webMats = useMemo(() => segs.map(() => { const tx = webTex().clone(); tx.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide, emissive: "#fff4dc", emissiveMap: tx, emissiveIntensity: 0.35 }); }), []); // eslint-disable-line react-hooks/exhaustive-deps
  let d0 = 0;
  segs.forEach(([a, b], i) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const tx = (webMats[i]!.map as THREE.Texture);
    tx.repeat.set(L / RL.gap, 1);
    tx.offset.set(fr(0.5 - fr((t * v) / RL.gap) - d0 / RL.gap), 0);
    d0 += L;
  });
  const retA: [number, number] = [ux, uy], retB: [number, number] = [ex + 0.05, ey - 0.02];
  const retLen = Math.hypot(retB[0] - retA[0], retB[1] - retA[1]);
  const retAng = Math.atan2(retB[1] - retA[1], retB[0] - retA[0]);
  return (
    <group>
      <group position={[x, y, 0]} rotation-z={-ang}>
        <mesh geometry={drum} material={M.drum()} rotation-x={Math.PI / 2} castShadow receiveShadow />
        <group rotation-y={0}><Inst g={g.cutter} m={M.polish()} xs={rings} /></group>
        <mesh rotation-x={Math.PI / 2} material={M.polish()}><cylinderGeometry args={[0.022, 0.022, 1.36, 16]} /></mesh>
      </group>
      <Roller at={[x, Y0 - 0.045, 0]} r={0.04} len={1.1} m={M.ssDark()} spin={-(t * v) / 0.04} />
      {[z, -z].map((zz) => <Bearing key={zz} at={[x, y, zz]} />)}
      {[z, -z].map((zz) => <Box key={`st${zz}`} p={[x, y - 0.08, zz]} s={[0.12, 0.2, 0.03]} m={M.ss()} />)}
      <mesh geometry={g.gearA} material={M.iron()} position={[x, y, z + 0.05]} rotation-z={-ang} castShadow />
      {/* a stainless guard over the top of the drum */}
      <mesh position={[x, y, 0]} rotation-x={Math.PI / 2} material={M.ss()} castShadow><cylinderGeometry args={[rd + 0.06, rd + 0.06, 1.18, 32, 1, true, Math.PI * 0.05, Math.PI * 0.4]} /></mesh>
      {scrap && webGeos.map((wg, i) => <mesh key={i} geometry={wg} material={webMats[i]!} castShadow receiveShadow />)}
      {/* the scrap return conveyor */}
      <Roller at={[ux, uy, 0]} r={0.04} len={1.08} m={M.polish()} spin={(t * v) / 0.04} />
      <mesh geometry={useMemo(() => strip([retA[0] - 0.02, retA[1]], retB, 1.04), [])} material={M.belt()} receiveShadow /> {/* eslint-disable-line react-hooks/exhaustive-deps */}
      <group position={[(retA[0] + retB[0]) / 2, (retA[1] + retB[1]) / 2 - 0.05, 0]} rotation-z={retAng}>
        {[0.56, -0.56].map((zz) => <Box key={zz} p={[0, 0, zz]} s={[retLen, 0.1, 0.012]} m={M.ss()} />)}
        <mesh position={[0, -0.05, 0]} rotation-x={Math.PI / 2} material={M.belt()}><planeGeometry args={[retLen, 1.04]} /></mesh>
        <Bolts n="z" pts={Array.from({ length: 7 }, (_, i) => [-retLen / 2 + 0.12 + i * ((retLen - 0.24) / 6), 0, 0.567] as V3)} r={0.006} />
      </group>
      <Roller at={[retB[0], retB[1] - 0.04, 0]} r={0.04} len={1.08} m={M.polish()} spin={(t * v) / 0.04} />
      {/* the drop chute from the return belt into the hopper, and the lattice falling in */}
      <group position={[retB[0] - 0.08, retB[1] - 0.1, 0]} rotation-z={-1.1}>
        <Box p={[0, 0, 0]} s={[0.2, 0.008, 1.0]} m={M.ss()} />
        {[0.5, -0.5].map((zz) => <Box key={zz} p={[0, 0.03, zz]} s={[0.2, 0.06, 0.006]} m={M.ss()} />)}
      </group>
      {scrap && <mesh position={[retB[0] - 0.12, retB[1] - 0.16, 0]} rotation-z={-1.25} material={webMats[2]!}><planeGeometry args={[0.16, 0.9]} /></mesh>}
      {/* its stands */}
      {[[ux + 0.02, uy - 0.03], [(ux + ex) / 2, (uy + ey) / 2 - 0.08]].map(([px, py], i) => [0.57, -0.57].map((zz) => <Rod key={`${i}${zz}`} a={[px!, Y0 - 0.02, zz]} b={[px!, py!, zz]} r={0.014} m={M.ss()} />))}
    </group>
  );
};

/** the oven: casing, flues, gull-wing doors (`cut`), lining, three slatted tiers, burner rows, flip guides */
const Oven: React.FC<{ t: number; v: number; cut: number; flame: number; doors?: [number, number, number] }> = ({ t, v, cut, flame, doors }) => {
  const g = geo();
  const [x0, x1] = RL.ovenX, [yb, yt] = RL.ovenY, hz = RL.ovenHalf;
  const L = x1 - x0, cx = (x0 + x1) / 2;
  const [t0, t1] = RL.turnX;
  const fasciaY = 1.42;
  // slats on the three tiers (top runs and returns), moving with the belt
  const slats = useMemo(() => [] as THREE.Matrix4[], []);
  slats.length = 0;
  const pitch = 0.05;
  const tl = t1 - t0;
  const n = Math.floor(tl / pitch);
  RL.tiers.forEach((ty, k) => {
    const dir = k === 1 ? -1 : 1;
    const off = fr((t * v * dir) / pitch) * pitch;
    for (let i = 0; i < n; i++) {
      const xs = t0 + ((i * pitch + off) % tl);
      slats.push(mtx([xs, ty - 0.004, 0]));
      slats.push(mtx([t1 - ((i * pitch + off) % tl), ty - 0.07, 0]));
    }
  });
  // burner tubes and flame jets under each tier
  const burnerXs = Array.from({ length: 7 }, (_, i) => t0 + 0.2 + i * ((tl - 0.4) / 6));
  const jetZ = Array.from({ length: 11 }, (_, i) => -0.45 + i * 0.09);
  const fo: THREE.Matrix4[] = [], fi: THREE.Matrix4[] = [], jets: THREE.Matrix4[] = [];
  RL.tiers.forEach((ty, k) => burnerXs.forEach((bx, i) => jetZ.forEach((jz, j) => {
    const y = ty - 0.155;
    const fl = flame * (0.85 + 0.15 * Math.sin(t * 23 + i * 1.7 + j * 2.3 + k) + 0.08 * Math.sin(t * 41 + j * 0.9));
    jets.push(mtx([bx, y + 0.016, jz]));
    if (fl > 0.02) {
      fo.push(mtx([bx, y + 0.02, jz], [0, 0, 0], [fl, fl * (0.9 + 0.2 * Math.sin(t * 17 + i + j * 3)), fl]));
      fi.push(mtx([bx, y + 0.02, jz], [0, 0, 0], [fl, fl, fl]));
    }
  })));
  const ports = burnerXs.filter((_, i) => i % 2 === 0);
  const doorW = L / 3;
  const liftOf = (k: number) => sm(doors?.[k] ?? cut) * 1.95;
  return (
    <group>
      {/* base: a painted plinth on legs, with a stainless skirt */}
      {[x0 + 0.1, cx, x1 - 0.1].flatMap((x) => [hz - 0.05, -hz + 0.05].map((z) => <Leg key={`${x}${z}`} x={x} z={z} top={yb} />))}
      <Box p={[cx, yb - 0.02, 0]} s={[L + 0.04, 0.05, 2 * hz + 0.04]} m={M.ssDark()} />
      <Box p={[cx, 0.22, 0]} s={[L - 0.3, 0.04, 0.04]} m={M.ss()} />
      {/* back wall, end walls, roof */}
      <Box p={[cx, (yb + yt) / 2, -hz + 0.02]} s={[L, yt - yb, 0.04]} m={M.ssHeat()} />
      <mesh position={[cx, (yb + yt) / 2, -hz + 0.045]} material={M.refr()}><planeGeometry args={[L - 0.08, yt - yb - 0.08]} /></mesh>
      {[x0, x1].map((x) => <mesh key={x} geometry={g.endWall} material={M.ssHeat()} position={[x, yb, 0]} rotation-y={Math.PI / 2} castShadow receiveShadow />)}
      {[x0, x1].map((x) => { const sx = x === x0 ? -1 : 1; return (
        <group key={`ew${x}`}>
          {[-0.45, 0.45].map((zz) => <Box key={zz} p={[x + sx * 0.03, (yb + yt) / 2, zz]} s={[0.03, yt - yb - 0.06, 0.05]} m={M.ss()} radius={0.006} />)}
          <Box p={[x + sx * 0.03, (Y0 + Y2) / 2 + 0.03, 0]} s={[0.025, 0.03, 0.85]} m={M.ss()} />
          <Bolts n="x" pts={[-0.6, -0.3, 0, 0.3, 0.6].flatMap((zz) => [[x + sx * 0.024, yb + 0.05, zz], [x + sx * 0.024, yt - 0.05, zz]] as V3[])} />
        </group>); })}
      {[[x0, hz], [x1, hz], [x0, -hz], [x1, -hz]].map(([wx, wz]) => <Rod key={`wd${wx}${wz}`} a={[wx!, yb, wz!]} b={[wx!, yt, wz!]} r={0.013} m={M.weld()} seg={8} />)}
      <Rod a={[x0, yt, hz]} b={[x1, yt, hz]} r={0.011} m={M.weld()} seg={8} />
      {/* panel seams on the end walls, a big nameplate on the entry end */}
      {[x0, x1].map((x) => [Y1 + 0.1, Y2 + 0.1].map((sy) => <Box key={`sm${x}${sy}`} p={[x + (x === x0 ? -0.024 : 0.024), sy, 0]} s={[0.006, 0.012, 1.4]} m={M.seam()} />))}
      <mesh position={[x0 - 0.05, Y1 + 0.02, -0.2]} rotation-y={-Math.PI / 2} material={M.nplate()}><planeGeometry args={[0.34, 0.17]} /></mesh>
      <Box p={[cx, yt + 0.02, 0]} s={[L + 0.06, 0.05, 2 * hz + 0.06]} m={M.ss()} radius={0.02} />
      <mesh position={[cx, yt - 0.01, 0]} rotation-x={Math.PI / 2} material={M.refr()}><planeGeometry args={[L - 0.08, 2 * hz - 0.08]} /></mesh>
      {/* roof seams and bolts, two flues with rain caps */}
      {[1, 2].map((k) => <Box key={k} p={[x0 + (L * k) / 3, yt + 0.05, 0]} s={[0.03, 0.012, 2 * hz]} m={M.ssDark()} />)}
      <Bolts n="y" pts={Array.from({ length: 12 }, (_, i) => [x0 + 0.1 + i * ((L - 0.2) / 11), yt + 0.045, hz - 0.02] as V3)} />
      {[x0 + L * 0.28, x0 + L * 0.74].map((fx) => (
        <group key={fx} position={[fx, yt + 0.045, -0.2]}>
          <mesh geometry={g.flue} material={M.ss()} castShadow />
          <mesh geometry={g.cap} material={M.ss()} position={[0, 0.7, 0]} castShadow />
          {[0, 1, 2].map((k) => <Rod key={k} a={[Math.cos((k * TAU) / 3) * 0.075, 0.62, Math.sin((k * TAU) / 3) * 0.075]} b={[Math.cos((k * TAU) / 3) * 0.11, 0.71, Math.sin((k * TAU) / 3) * 0.11]} r={0.005} m={M.ss()} />)}
          <mesh position={[0, 0.01, 0]} rotation-x={Math.PI / 2} material={M.ssDark()}><torusGeometry args={[0.09, 0.012, 8, 28]} /></mesh>
        </group>
      ))}
      {/* the front: fascia with dial gauges, posts, lower skirt with flame viewing ports */}
      <Box p={[cx, (fasciaY + yt) / 2, hz - 0.01]} s={[L, yt - fasciaY, 0.05]} m={M.ss()} />
      <mesh position={[x0 + doorW * 1.5 + 0.34, (fasciaY + yt) / 2, hz + 0.017]} material={M.nplate()}><planeGeometry args={[0.26, 0.13]} /></mesh>
      <Bolts n="z" pts={[[-0.09, 0.04], [0.09, 0.04], [-0.09, -0.04], [0.09, -0.04]].map(([a, b]) => [x0 + doorW * 1.5 + 0.34 + a!, (fasciaY + yt) / 2 + b!, hz + 0.018] as V3)} r={0.004} />
      {[0, 1, 2].map((k) => (
        <group key={k} position={[x0 + doorW * (k + 0.5), (fasciaY + yt) / 2, hz + 0.02]}>
          <mesh geometry={g.gaugeBody} material={M.polish()} rotation-x={Math.PI / 2} scale={0.95} />
          <mesh position={[0, 0, 0.008]} material={M.dial("temp")}><circleGeometry args={[0.055, 32]} /></mesh>
          <mesh position={[0, 0, 0.012]} rotation-z={-0.4 - k * 0.15} material={M.red()}><boxGeometry args={[0.004, 0.08, 0.002]} /></mesh>
          <mesh geometry={g.gaugeGlass} material={M.glass()} rotation-x={Math.PI / 2} position={[0, 0, 0.012]} />
          <mesh position={[0.18, 0, 0.01]} material={M.amber()}><cylinderGeometry args={[0.014, 0.014, 0.012, 16]} /></mesh>
        </group>
      ))}
      {[0, 1, 2, 3].map((k) => <Box key={k} p={[x0 + doorW * k, (yb + fasciaY) / 2, hz]} s={[0.07, fasciaY - yb, 0.06]} m={M.ss()} />)}
      <Box p={[cx, yb + 0.06, hz - 0.005]} s={[L, 0.13, 0.05]} m={M.ssHeat()} />
      {ports.map((px) => RL.tiers.slice(2).map((ty) => (
        <group key={`${px}${ty}`} position={[px, yb + 0.065, hz + 0.022]}>
          <mesh rotation-x={Math.PI / 2} material={M.polish()}><torusGeometry args={[0.024, 0.006, 8, 20]} /></mesh>
          <mesh material={M.port()}><circleGeometry args={[0.02, 20]} /></mesh>
          <mesh position={[0, 0, 0.002]} material={M.glass()}><circleGeometry args={[0.022, 20]} /></mesh>
        </group>
      )))}
      <Bolts n="z" pts={Array.from({ length: 14 }, (_, i) => [x0 + 0.08 + i * ((L - 0.16) / 13), yb + 0.11, hz + 0.022] as V3)} />
      <Bolts n="z" pts={Array.from({ length: 14 }, (_, i) => [x0 + 0.08 + i * ((L - 0.16) / 13), yt - 0.03, hz + 0.017] as V3)} />
      {/* three gull-wing doors hinged on the fascia, lifting on `cut` */}
      {[0, 1, 2].map((k) => {
        const dx = x0 + doorW * (k + 0.5);
        const dh = fasciaY - (yb + 0.13);
        return (
          <group key={k} position={[dx, fasciaY, hz + 0.02]} rotation-x={-liftOf(k)}>
            <Box p={[0, -dh / 2, 0]} s={[doorW - 0.08, dh, 0.05]} m={M.ss()} radius={0.012} />
            <mesh position={[0, -dh / 2, -0.027]} rotation-y={Math.PI} material={M.refr()}><planeGeometry args={[doorW - 0.14, dh - 0.06]} /></mesh>
            <Box p={[0, -dh + 0.1, 0.045]} s={[0.5, 0.03, 0.03]} m={M.polish()} radius={0.012} />
            {[-0.23, 0.23].map((hx) => <Box key={hx} p={[hx, -dh + 0.1, 0.03]} s={[0.03, 0.03, 0.035]} m={M.ss()} />)}
            <Box p={[0, -0.03, 0.03]} s={[doorW - 0.1, 0.02, 0.02]} m={M.ssDark()} />
            <mesh position={[-doorW * 0.36, -dh * 0.45, 0.026]} material={M.warn()}><planeGeometry args={[0.11, 0.1]} /></mesh>
            {/* pressed stiffening ribs and an inspection window with the glow behind it */}
            {[-dh * 0.2, -dh * 0.72].map((ry) => <Box key={ry} p={[0, ry, 0.03]} s={[doorW - 0.2, 0.035, 0.018]} m={M.ss()} radius={0.008} />)}
            <group position={[doorW * 0.12, -dh * 0.46, 0.026]}>
              <Box p={[0, 0, 0]} s={[0.36, 0.2, 0.02]} m={M.polish()} radius={0.008} />
              <mesh position={[0, 0, 0.011]} material={M.port()}><planeGeometry args={[0.3, 0.14]} /></mesh>
              <mesh position={[0, 0, 0.013]} material={M.glass()}><planeGeometry args={[0.31, 0.15]} /></mesh>
              <Bolts n="z" pts={[[-0.16, 0.08, 0.01], [0.16, 0.08, 0.01], [-0.16, -0.08, 0.01], [0.16, -0.08, 0.01]]} r={0.006} />
            </group>
            <Box p={[0, -dh / 2, 0.026]} s={[0.006, dh - 0.04, 0.004]} m={M.seam()} />
            <Bolts n="z" pts={[[-doorW / 2 + 0.08, -0.05, 0.027], [doorW / 2 - 0.08, -0.05, 0.027], [-doorW / 2 + 0.08, -dh + 0.05, 0.027], [doorW / 2 - 0.08, -dh + 0.05, 0.027]]} r={0.006} />
          </group>
        );
      })}
      {/* gas struts on the door edges */}
      {[0, 1, 2].map((k) => {
        const a: V3 = [x0 + doorW * k + 0.08, yb + 0.5, hz + 0.05];
        const dh = (fasciaY - yb - 0.13) * 0.6;
        const lift = liftOf(k);
        const b: V3 = [a[0], fasciaY - Math.cos(lift) * dh, hz + 0.05 + Math.sin(lift) * dh];
        return <group key={k}><Rod a={a} b={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} r={0.011} m={M.black()} /><Rod a={a} b={b} r={0.005} m={M.polish()} /></group>;
      })}
      {/* inside: tier rails and end drums */}
      {RL.tiers.map((ty, k) => (
        <group key={k}>
          {[0.56, -0.56].map((z) => <Box key={z} p={[(t0 + t1) / 2, ty - 0.03, z]} s={[tl + 0.1, 0.045, 0.012]} m={M.plate()} />)}
          {[t0, t1].map((x) => <Roller key={x} at={[x, ty - 0.037, 0]} r={0.034} len={1.1} m={M.plate()} spin={((k === 1 ? -1 : 1) * t * v) / 0.034} />)}
          {/* burner tubes across, a gas manifold along the back */}
          {burnerXs.map((bx) => (
            <group key={bx}>
              <mesh position={[bx, ty - 0.155, -0.06]} rotation-x={Math.PI / 2} material={M.iron()} castShadow><cylinderGeometry args={[0.016, 0.016, 1.1, 12]} /></mesh>
              {/* the venturi mixer where the burner leaves the manifold, its air shutter, and the front cap */}
              <mesh position={[bx, ty - 0.155, -0.55]} rotation-x={Math.PI / 2} material={M.brass()}><cylinderGeometry args={[0.022, 0.018, 0.06, 12]} /></mesh>
              <mesh position={[bx, ty - 0.155, 0.495]} rotation-x={Math.PI / 2} material={M.iron()}><cylinderGeometry args={[0.019, 0.019, 0.012, 12]} /></mesh>
              {/* a U-saddle holding the burner on the front support angle */}
              <mesh position={[bx, ty - 0.155, 0.46]} rotation-y={Math.PI / 2} material={M.ssDark()}><torusGeometry args={[0.02, 0.004, 6, 12, Math.PI]} /></mesh>
            </group>
          ))}
          {/* the front support angle the burners rest on, bolted to both end walls */}
          <Box p={[(x0 + x1) / 2, ty - 0.18, 0.46]} s={[L - 0.04, 0.012, 0.05]} m={M.ssDark()} />
          <Box p={[(x0 + x1) / 2, ty - 0.158, 0.484]} s={[L - 0.04, 0.045, 0.006]} m={M.ssDark()} />
          {/* manifold brackets to the back wall */}
          {[t0 + 0.3, (t0 + t1) / 2, t1 - 0.3].map((bx) => <group key={bx}><Box p={[bx, ty - 0.155, -0.655]} s={[0.04, 0.06, 0.07]} m={M.ssDark()} /><mesh position={[bx, ty - 0.155, -0.6]} rotation-y={Math.PI / 2} material={M.polish()}><torusGeometry args={[0.025, 0.005, 6, 16]} /></mesh></group>)}
          {/* the tier's gas feed through the entry end wall into the manifold */}
          <Rod a={[x0 - 0.3 + k * 0.1, ty - 0.155, -0.6]} b={[t0, ty - 0.155, -0.6]} r={0.02} m={M.yellow()} />
          <mesh position={[(t0 + t1) / 2, ty - 0.155, -0.6]} rotation-z={Math.PI / 2} material={M.yellow()} castShadow><cylinderGeometry args={[0.024, 0.024, tl, 14]} /></mesh>
          {/* the brushed heat shield under the burners */}
          <mesh position={[(t0 + t1) / 2, ty - 0.2, 0]} rotation-x={-Math.PI / 2} material={M.plate()}><planeGeometry args={[tl, 1.1]} /></mesh>
        </group>
      ))}
      <Inst g={g.slat} m={M.plate()} xs={slats} />
      <Inst g={g.jet} m={M.brass()} xs={jets} shadow={false} />
      <Inst g={g.flameOut} m={M.flameOut()} xs={fo} shadow={false} />
      <Inst g={g.flameIn} m={M.flameIn()} xs={fi} shadow={false} />
      {/* flip guides: curved stainless half-pipes where each roti turns onto the tier below */}
      <mesh geometry={g.flip} material={M.polish()} position={[t1, Y0 - FR, 0]} rotation-x={Math.PI / 2} rotation-z={0} scale={[0.85, 1, 1]} />
      <mesh geometry={g.flip} material={M.polish()} position={[t0, Y1 - FR, 0]} rotation-x={Math.PI / 2} rotation-z={Math.PI} scale={[0.85, 1, 1]} />
      {[[t1, Y0 - FR, 0], [t0, Y1 - FR, Math.PI]].map(([fx, fy, rz]) => [-0.555].map((zz) => (
        <mesh key={`${fx}${zz}`} position={[fx!, fy!, zz]} rotation-z={rz! - Math.PI / 2} scale={[1, 0.85, 1]} material={M.ss()}><circleGeometry args={[FR + 0.045, 24, 0, Math.PI]} /></mesh>
      )))}
      {/* a warm glow inside when it is lit */}
      {flame > 0 && <pointLight position={[cx, Y1, 0.2]} color="#ffb070" intensity={2.5 * flame} distance={3.5} decay={2} />}
    </group>
  );
};

/** the puffing zone: wire mesh belt over a row of big burners, under a hood with its exhaust */
const Puffer: React.FC<{ t: number; v: number; flame: number }> = ({ t, v, flame }) => {
  const g = geo();
  const [p0, p1] = RL.puffX;
  const L = p1 - p0, cx = (p0 + p1) / 2;
  const wire = M.wire();
  (wire.map as THREE.Texture).offset.set(fr((-t * v) / (L / 28)), 0);
  const fo: THREE.Matrix4[] = [], fi: THREE.Matrix4[] = [], jets: THREE.Matrix4[] = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 11; j++) {
    const bx = p0 + 0.13 + i * ((L - 0.26) / 4), jz = -0.45 + j * 0.09;
    const fl = flame * (0.95 + 0.12 * Math.sin(t * 19 + i * 2.1 + j * 1.3));
    jets.push(mtx([bx, Y2 - 0.14, jz]));
    fo.push(mtx([bx, Y2 - 0.135, jz], [0, 0, 0], [fl * 1.4, fl * 0.9, fl * 1.4]));
    fi.push(mtx([bx, Y2 - 0.135, jz], [0, 0, 0], [fl * 1.3, fl * 1.1, fl * 1.3]));
  }
  return (
    <group>
      <BeltFrame x0={p0 - 0.05} x1={p1 + 0.05} y={Y2} legsAt={[p0 + 0.05, p1 - 0.05]} />
      <mesh position={[cx, Y2 - 0.002, 0]} rotation-x={-Math.PI / 2} material={wire}><planeGeometry args={[L, 1.04]} /></mesh>
      {[p0, p1].map((x) => <Roller key={x} at={[x, Y2 - 0.035, 0]} r={0.03} len={1.08} m={M.ssDark()} spin={(t * v) / 0.03} />)}
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[p0 + 0.13 + i * ((L - 0.26) / 4), Y2 - 0.155, -0.01]} rotation-x={Math.PI / 2} material={M.iron()}><cylinderGeometry args={[0.02, 0.02, 1.1, 12]} /></mesh>)}
      <Rod a={[p0 + 0.08, Y2 - 0.155, 0.55]} b={[p1 - 0.08, Y2 - 0.155, 0.55]} r={0.022} m={M.yellow()} />
      <Inst g={g.jet} m={M.brass()} xs={jets} shadow={false} />
      <Inst g={g.flameOut} m={M.flameOut()} xs={fo} shadow={false} />
      <Inst g={g.flameIn} m={M.flameIn()} xs={fi} shadow={false} />
      <mesh position={[cx, Y2 - 0.22, 0]} rotation-x={-Math.PI / 2} material={M.plate()}><planeGeometry args={[L, 1.1]} /></mesh>
      {/* the hood on four posts, its duct up */}
      <mesh geometry={g.hood} material={M.ss()} position={[cx, Y2 + 0.62, 0]} castShadow receiveShadow scale={[L / 1.12 + 0.05, 1, 1]} />
      {[[p0, 0.6], [p0, -0.6], [p1, 0.6], [p1, -0.6]].map(([x, z]) => <Rod key={`${x}${z}`} a={[x!, Y2 + 0.02, z!]} b={[x!, Y2 + 0.66, z!]} r={0.014} m={M.ss()} />)}
      <mesh position={[cx, Y2 + 0.96 + 0.5, 0]} material={M.ss()} castShadow><cylinderGeometry args={[0.13, 0.13, 1.0, 28, 1, true]} /></mesh>
      <mesh position={[cx, Y2 + 1.28, 0]} rotation-x={Math.PI / 2} material={M.ssDark()}><torusGeometry args={[0.135, 0.012, 8, 28]} /></mesh>
      <mesh position={[cx, Y2 + 0.98, 0]} rotation-x={Math.PI / 2} material={M.ssDark()}><torusGeometry args={[0.135, 0.012, 8, 28]} /></mesh>
      {/* heat side shields with louvres */}
      {[0.62, -0.62].map((z) => (
        <group key={z}>
          <Box p={[cx, Y2 - 0.12, z]} s={[L, 0.18, 0.012]} m={M.ssHeat()} />
          {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[p0 + 0.1 + i * ((L - 0.2) / 5), Y2 - 0.12, z + Math.sign(z) * 0.01]} s={[0.08, 0.012, 0.015]} m={M.ssDark()} r={[0.5 * Math.sign(z), 0, 0]} />)}
        </group>
      ))}
    </group>
  );
};

/** the output conveyor, rising to the tub, with side guides */
const Output: React.FC<{ t: number; v: number }> = ({ t, v }) => {
  const [o0, o1] = RL.outX;
  const L = Math.hypot(o1 - o0, RL.outY - Y2);
  const a = Math.atan2(RL.outY - Y2, o1 - o0);
  return (
    <group>
      <group position={[o0, Y2, 0]} rotation-z={a}>
        <group position={[-o0, -Y2, 0]}>
          <Belt x0={o0} x1={o0 + L} y={Y2} t={t} v={v} />
          {[0.56, -0.56].map((z) => <Box key={z} p={[o0 + L / 2, Y2 - 0.04, z]} s={[L + 0.1, 0.12, 0.012]} m={M.ss()} />)}
          {[0.53, -0.53].map((z) => <Box key={`g${z}`} p={[o0 + L / 2, Y2 + 0.04, z]} s={[L, 0.05, 0.008]} m={M.polish()} />)}
          <Bolts n="z" pts={Array.from({ length: 5 }, (_, i) => [o0 + 0.1 + i * ((L - 0.2) / 4), Y2 - 0.06, 0.567] as V3)} r={0.006} />
        </group>
      </group>
      {[[o0 + 0.1, Y2 - 0.12], [o1 - 0.12, RL.outY - 0.12]].flatMap(([x, y]) => [0.5, -0.5].map((z) => <Leg key={`${x}${z}`} x={x!} z={z} top={y!} />))}
      <Box p={[o1 - 0.12, 0.3, 0]} s={[0.04, 0.04, 0.96]} m={M.ss()} />
      {/* a drop chute lip */}
      <mesh position={[o1 + 0.03, RL.outY - 0.03, 0]} rotation-z={-0.9} material={M.ss()}><boxGeometry args={[0.16, 0.006, 1.04]} /></mesh>
    </group>
  );
};

/** the big steel tub on its castor dolly, a heap of rotis inside (`fill` 0..1) */
export const Tub: React.FC<{ at?: V3; fill?: number; seed?: number }> = ({ at = RL.tub, fill = 0.7, seed = 1 }) => {
  const g = geo();
  const heap = useMemo(() => {
    const xs: THREE.Matrix4[] = [], cs: THREE.Color[] = [];
    const n = Math.round(70 * clamp01(fill));
    for (let i = 0; i < n; i++) {
      const a = random(`tub${seed}a${i}`) * TAU, d = Math.sqrt(random(`tub${seed}d${i}`)) * 0.28;
      const layer = i / 70;
      const y = 0.05 + layer * (RL.tubH - 0.12) + (0.28 - d) * 0.18 * layer;
      xs.push(mtx([Math.cos(a) * d, y, Math.sin(a) * d], [(random(`tub${seed}x${i}`) - 0.5) * 0.5, random(`tub${seed}y${i}`) * TAU, (random(`tub${seed}z${i}`) - 0.5) * 0.5], [RL.rotiR, 0.006, RL.rotiR]));
      cs.push(new THREE.Color().setScalar(0.88 + 0.12 * random(`tub${seed}c${i}`)));
    }
    return { xs, cs };
  }, [fill, seed]);
  const castors = [0, 1, 2, 3].map((k) => { const a = Math.PI / 4 + (k * Math.PI) / 2; return mtx([Math.cos(a) * 0.32, 0.04, Math.sin(a) * 0.32], [Math.PI / 2, 0, a]); });
  return (
    <group position={at}>
      <Inst g={g.castor} m={M.rubber()} xs={castors} />
      {[0, 1, 2, 3].map((k) => { const a = Math.PI / 4 + (k * Math.PI) / 2; return <Box key={k} p={[Math.cos(a) * 0.32, 0.085, Math.sin(a) * 0.32]} s={[0.05, 0.03, 0.05]} m={M.polish()} />; })}
      <mesh position={[0, RL.dollyH - 0.015, 0]} material={M.ss()} castShadow receiveShadow><cylinderGeometry args={[0.4, 0.4, 0.025, 40]} /></mesh>
      <group position={[0, RL.dollyH, 0]}>
        <mesh geometry={g.tub} material={M.polish()} castShadow receiveShadow />
        {[0.2, 0.42].map((h) => <mesh key={h} position={[0, h, 0]} rotation-x={Math.PI / 2} material={M.ss()}><torusGeometry args={[0.36 + ((RL.tubR - 0.36) * (h - 0.05)) / (RL.tubH - 0.05) + 0.003, 0.004, 6, 64]} /></mesh>)}
        {[1, -1].map((k) => <mesh key={k} position={[0, RL.tubH - 0.08, k * (RL.tubR - 0.005)]} rotation-y={0} material={M.polish()}><torusGeometry args={[0.06, 0.009, 8, 20, Math.PI]} /></mesh>)}
        <Inst g={g.roti} m={M.roti()} xs={heap.xs} cols={heap.cs} />
      </group>
    </group>
  );
};

/** the control panel on its pedestal: screen, push buttons, selector switches, an emergency stop, a lamp */
const Panel: React.FC<{ t: number }> = ({ t }) => {
  const g = geo();
  const btn = [["#1c9a46", -0.14], ["#c42a22", -0.07], ["#e0a91c", 0], ["#1c9a46", 0.07], ["#c42a22", 0.14]] as const;
  const blink = Math.sin(t * 6) > 0 ? 1 : 0.4;
  return (
    <group position={RL.panel} rotation-y={0.35}>
      <mesh geometry={g.foot} material={M.polish()} scale={[2.2, 1, 2.2]} castShadow />
      <Box p={[0, 0.03, 0]} s={[0.36, 0.03, 0.3]} m={M.ss()} />
      <Box p={[0, 0.55, 0]} s={[0.1, 1.0, 0.1]} m={M.ss()} radius={0.008} />
      <group position={[0, 1.38, 0]}>
        <Box p={[0, 0, 0]} s={[0.6, 0.72, 0.24]} m={M.ss()} radius={0.02} />
        {/* the door: a seam, two hinges and a lock */}
        <Box p={[0, 0, 0.122]} s={[0.56, 0.68, 0.006]} m={M.ss()} />
        {[0.24, -0.24].map((y) => <mesh key={y} position={[-0.285, y, 0.125]} material={M.polish()}><cylinderGeometry args={[0.009, 0.009, 0.06, 12]} /></mesh>)}
        <mesh position={[0.25, 0.0, 0.128]} rotation-x={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.014, 0.014, 0.012, 16]} /></mesh>
        <mesh position={[0, 0.16, 0.127]} material={M.black()}><planeGeometry args={[0.42, 0.28]} /></mesh>
        <mesh position={[0, 0.16, 0.128]} material={M.hmi()}><planeGeometry args={[0.38, 0.24]} /></mesh>
        <mesh position={[0, 0.16, 0.13]} material={M.glass()}><planeGeometry args={[0.4, 0.26]} /></mesh>
        {btn.map(([c, x]) => (
          <group key={x} position={[x, -0.09, 0.125]}>
            <mesh rotation-x={Math.PI / 2} material={M.polish()}><cylinderGeometry args={[0.022, 0.022, 0.01, 20]} /></mesh>
            <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.01]} material={cached(`btn${c}`, () => finish(new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 }), "gloss"))}><cylinderGeometry args={[0.016, 0.016, 0.014, 20]} /></mesh>
          </group>
        ))}
        {[-0.12, 0.0].map((x, i) => (
          <group key={x} position={[x, -0.2, 0.125]}>
            <mesh rotation-x={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.024, 0.024, 0.012, 20]} /></mesh>
            <Box p={[0, 0, 0.014]} s={[0.012, 0.04, 0.016]} m={M.black()} r={[0, 0, i ? 0.7 : -0.7]} />
          </group>
        ))}
        <group position={[0.15, -0.22, 0.125]}>
          <mesh material={M.yellow()} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.05, 0.05, 0.006, 28]} /></mesh>
          <mesh geometry={g.estop} material={M.red()} rotation-x={Math.PI / 2} position={[0, 0, 0.004]} />
        </group>
        <mesh position={[-0.2, -0.3, 0.126]} material={M.warn()}><planeGeometry args={[0.08, 0.07]} /></mesh>
        {/* a tower lamp on top */}
        <mesh position={[0.2, 0.38, 0]} material={M.ss()}><cylinderGeometry args={[0.012, 0.012, 0.06, 12]} /></mesh>
        <mesh position={[0.2, 0.43, 0]} material={M.green()}><cylinderGeometry args={[0.025, 0.025, 0.05, 16]} /></mesh>
        <mesh position={[0.2, 0.48, 0]} material={cached(`amb${blink}`, () => new THREE.MeshStandardMaterial({ color: "#ffb340", emissive: "#ff9a20", emissiveIntensity: blink, roughness: 0.3 }))}><cylinderGeometry args={[0.025, 0.025, 0.05, 16]} /></mesh>
        <mesh position={[0.2, 0.51, 0]} material={M.ss()}><cylinderGeometry args={[0.026, 0.02, 0.012, 16]} /></mesh>
        <Bolts n="z" pts={[[-0.27, 0.33, 0.126], [0.27, 0.33, 0.126], [-0.27, -0.33, 0.126], [0.27, -0.33, 0.126]]} r={0.005} />
      </group>
      {/* gland and cable conduit to the machine */}
      <mesh position={[0, 1.0, -0.02]} material={M.black()}><cylinderGeometry args={[0.02, 0.02, 0.04, 12]} /></mesh>
    </group>
  );
};

/** the LPG line: from a floor riser along the front under the oven, a regulator, a solenoid valve, a pressure gauge,
 * ball valves with red levers into each tier and the puffing burners, and a rubber hose */
const Gas: React.FC<{ valves: number }> = ({ valves }) => {
  const g = geo();
  const z = RL.ovenHalf + 0.14, y = 0.24, r = 0.017;
  const xa = RL.ovenX[0] - 0.36, xb = RL.puffX[1] - 0.1;
  const lever = -Math.PI / 2 * (1 - clamp01(valves));
  const branches: { x: number; top: number; to: number }[] = [
    { x: RL.ovenX[0] - 0.3, top: Y0 - 0.155, to: -0.6 }, { x: RL.ovenX[0] - 0.2, top: Y1 - 0.155, to: -0.6 }, { x: RL.ovenX[0] - 0.1, top: Y2 - 0.155, to: -0.6 }, { x: RL.puffX[0] + 0.15, top: Y2 - 0.155, to: 0.55 },
  ];
  const hose = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(xb + 0.45, 0.24, z), new THREE.Vector3(xb + 0.6, 0.12, z + 0.1), new THREE.Vector3(xb + 0.75, 0.025, z + 0.3), new THREE.Vector3(xb + 1.0, 0.02, z + 0.42),
  ]), 40, 0.02, 10, false), [xb, z]);
  return (
    <group>
      <Rod a={[xa, y, z]} b={[xb + 0.45, y, z]} r={r} m={M.yellow()} />
      {/* pipe clamps to the oven plinth */}
      {Array.from({ length: 6 }, (_, i) => xa + 0.3 + i * ((xb - xa) / 6)).map((cx) => (
        <group key={cx}>
          <mesh position={[cx, y, z]} rotation-y={Math.PI / 2} material={M.polish()}><torusGeometry args={[r + 0.004, 0.004, 6, 16]} /></mesh>
          <Box p={[cx, y, z - 0.06]} s={[0.02, 0.03, 0.12]} m={M.ss()} />
        </group>
      ))}
      {branches.map((b, i) => (
        <group key={i}>
          <Rod a={[b.x, y, z]} b={[b.x, b.top, z]} r={r * 0.8} m={M.yellow()} />
          <Rod a={[b.x, b.top, z]} b={[b.x, b.top, b.to]} r={r * 0.8} m={M.yellow()} />
          <mesh position={[b.x, b.top, b.to]} material={M.yellow()}><sphereGeometry args={[r * 1.05, 12, 10]} /></mesh>
          <mesh position={[b.x, b.top, z]} material={M.yellow()}><sphereGeometry args={[r * 1.05, 12, 10]} /></mesh>
          {/* the tier's ball valve */}
          <group position={[b.x, y + 0.14, z]}>
            <mesh geometry={g.ball} material={M.brass()} />
            {[-1, 1].map((k) => <mesh key={k} position={[0, k * 0.04, 0]} material={M.brass()}><cylinderGeometry args={[0.02, 0.02, 0.018, 6]} /></mesh>)}
            <group rotation-y={lever}>
              <Box p={[0, 0, 0.06]} s={[0.012, 0.016, 0.11]} m={M.red()} />
            </group>
          </group>
        </group>
      ))}
      {/* the main: regulator, solenoid valve and pressure gauge */}
      <group position={[xb + 0.25, y, z]}>
        <mesh geometry={g.regulator} material={M.grey()} position={[0, 0.02, 0]} castShadow />
        <mesh geometry={g.regulator} material={M.grey()} position={[0, -0.02, 0]} rotation-x={Math.PI} />
        <mesh position={[0, 0.09, 0]} material={M.brass()}><cylinderGeometry args={[0.012, 0.012, 0.03, 6]} /></mesh>
      </group>
      <group position={[xb + 0.07, y, z]}>
        <Box p={[0, 0, 0]} s={[0.08, 0.06, 0.06]} m={M.brass()} radius={0.006} />
        <Box p={[0, 0.07, 0]} s={[0.06, 0.08, 0.06]} m={M.black()} radius={0.008} />
        <mesh position={[0.04, 0.09, 0]} rotation-z={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.008, 0.008, 0.03, 10]} /></mesh>
      </group>
      <group position={[xb - 0.12, y + 0.12, z]}>
        <Rod a={[0, -0.12, 0]} b={[0, -0.03, 0]} r={0.006} m={M.brass()} />
        <mesh geometry={g.gaugeBody} material={M.polish()} rotation-x={Math.PI / 2} />
        <mesh position={[0, 0, 0.008]} material={M.dial("gas")}><circleGeometry args={[0.057, 32]} /></mesh>
        <mesh position={[0, 0, 0.012]} rotation-z={0.5} material={M.black()}><boxGeometry args={[0.004, 0.08, 0.002]} /></mesh>
        <mesh geometry={g.gaugeGlass} material={M.glass()} rotation-x={Math.PI / 2} position={[0, 0, 0.012]} />
      </group>
      {/* the riser from the floor, the main isolation valve, and the rubber hose to the supply */}
      <mesh geometry={hose} material={M.rubber()} castShadow />
      <mesh position={[xb + 0.45, y, z]} material={M.brass()} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.024, 0.024, 0.04, 6]} /></mesh>
      <mesh position={[xb + 1.0, 0.02, z + 0.42]} material={M.brass()} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.024, 0.024, 0.04, 6]} /></mesh>
      <mesh position={[xa, y, z]} material={M.yellow()} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.022, 0.022, 0.03, 12]} /></mesh>
    </group>
  );
};

// ---- the whole line -----------------------------------------------------------------------------------------------

/** The automatic chapati line. `t` seconds drives every belt, roller and flame; `speed` the belt speed in m/s;
 * `cut` 0..1 lifts the oven's three front doors to show the tiers, burners and flips inside; `puff` 0..1 how far the
 * rotis balloon over the puffing burners; `flame` 0..1 the burners (0 off); `valves` 0..1 the gas valve levers (1 open);
 * `seed` jitters the rotis; `rotis` false empties the belts; `scrap` false hides the scrap web; `fill` the tub's heap. */
export const RotiLine: React.FC<{ t: number; speed?: number; cut?: number; puff?: number; flame?: number; valves?: number; seed?: number; rotis?: boolean; scrap?: boolean; fill?: number; doors?: [number, number, number] }> = ({
  t, speed = 0.22, cut = 0, puff = 1, flame = 1, valves = 1, seed = 7, rotis = true, scrap = true, fill = 0.7, doors,
}) => {
  const v = speed;
  const g = geo();
  const items = useMemo(() => {
    const raw: THREE.Matrix4[] = [], half: THREE.Matrix4[] = [], baked: THREE.Matrix4[] = [];
    const halfC: THREE.Color[] = [], bakedC: THREE.Color[] = [];
    if (!rotis) return { raw, half, baked, halfC, bakedC };
    const shift = (t * v) / RL.gap;
    const base = Math.floor(shift), off = fr(shift) * RL.gap;
    for (let k = 0; k < 60; k++) {
      const s = k * RL.gap + off;
      const pose = rotiPath(s);
      if (!pose) break;
      const id = k - base;
      RL.lanes.forEach((lz, li) => {
        const j = (n: string) => random(`roti${seed}${n}${id}:${li}`);
        const p = pose.stage === 3 ? 0.6 * puff : puff * puffAt(pose.x);
        const h = 0.0022 + p * 0.05;
        const yy = pose.y + h * 0.18 + 0.002;
        const sc = RL.rotiR * (1 - 0.06 * p);
        // roll about z for the flips, then the roti's own yaw
        const m = new THREE.Matrix4().compose(new THREE.Vector3(pose.x + (j("x") - 0.5) * 0.01, yy, lz + (j("z") - 0.5) * 0.02),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, pose.rz)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, j("r") * TAU, 0))),
          new THREE.Vector3(sc, h, sc));
        if (pose.stage === 0) raw.push(m);
        else if (pose.stage === 1) { half.push(m); halfC.push(new THREE.Color().setRGB(1, 0.96 - 0.06 * clamp01((pose.x - RL.ovenX[0]) / 3), 0.9 - 0.12 * clamp01((pose.x - RL.ovenX[0]) / 3))); }
        else { baked.push(m); bakedC.push(new THREE.Color().setRGB(1, 0.97, 0.94).multiplyScalar(0.92 + 0.08 * j("c") - 0.1 * p)); }
      });
    }
    return { raw, half, baked, halfC, bakedC };
  }, [t, v, seed, rotis, puff]);
  const [s0, s1] = RL.sheeterX;
  return (
    <group>
      {/* sheeter table and belt */}
      <BeltFrame x0={s0} x1={s1} y={Y0} legsAt={[s0 + 0.15, -3.0, -1.75]} />
      <Belt x0={s0 + 0.04} x1={s1 - 0.02} y={Y0} t={t} v={v} />
      <Hopper t={t} v={v} />
      <Sheeter t={t} v={v} />
      <Cutter t={t} v={v} scrap={scrap} />
      <Oven t={t} v={v} cut={cut} flame={flame} doors={doors} />
      <Puffer t={t} v={v} flame={flame} />
      <Output t={t} v={v} />
      <Tub fill={fill} seed={seed} />
      <Panel t={t} />
      {/* the panel's cable conduit along the floor to the sheeter frame */}
      <mesh geometry={useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-4.75, 1.0, 0.48), new THREE.Vector3(-4.73, 0.05, 0.45), new THREE.Vector3(-4.5, 0.02, 0.5), new THREE.Vector3(-4.2, 0.03, RL.frameHalf - 0.03), new THREE.Vector3(-4.15, 0.3, RL.frameHalf - 0.03)]), 40, 0.016, 8, false), [])} material={M.rubber()} castShadow />
      <Gas valves={valves} />
      <Inst g={g.roti} m={M.rotiRaw()} xs={items.raw} />
      <Inst g={g.roti} m={M.rotiRaw()} xs={items.half} cols={items.halfC} />
      <Inst g={g.roti} m={M.roti()} xs={items.baked} cols={items.bakedC} />
    </group>
  );
};

export default {};
