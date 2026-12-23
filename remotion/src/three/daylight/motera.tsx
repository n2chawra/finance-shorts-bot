// The Narendra Modi Stadium, Motera, Ahmedabad (first made for v-20261224-71), in metres, modelled from Walter P Moore's
// roof design page, the Wikipedia article and Commons photographs: an oval cricket field (about 150 x 132 m to the stand
// fronts) in a concrete bowl of three tiers of seats (lower, middle, upper; a glazed band of corporate boxes between the
// lower and middle tiers), vomitory entrances between the seat blocks, a back wall with its concourse floors and its own
// concrete frame columns, a podium deck all round. Over it, separate from the bowl, a spoked-wheel (bicycle-wheel) cable
// roof: an outer steel compression ring (a deep bi-chord ring truss round the whole perimeter) standing on its own V
// columns of steel pipe on the podium; 64 pairs of radial cables (upper and lower, held apart by spreader struts)
// pretensioned between that outer ring and the inner tension ring (two cable bundles with flying struts) that hangs
// 30 m out over the stands; a translucent PTFE membrane stretched between the rings over the upper cables; the inner
// edge open over the field with a row of LED floodlights under it. Stair cores, four entrance ramps, a tree-lined plaza
// and car parks outside.
// Pure functions of their props (no clocks, no Math.random); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { concreteMap } from "./materials";

const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);

/** the stadium's numbers (metres). Every ring is the field ellipse (semi-axes A along x, B along z) offset outward by
 * a distance d, so a "radial" line is the ellipse's normal at its parameter t. */
export const MOT = {
  A: 75, B: 66,
  /** inner tension ring (offset; upper and lower cable bundle heights) */
  inner: 23, innerTop: 46.4, innerBot: 40.6,
  /** outer compression ring truss (offset; top and bottom chord heights) */
  outer: 53, outerTop: 50.4, outerBot: 42.2,
  /** radial cable pairs; sag of each cable at mid-span */
  N: 64, sag: 0.7,
  /** V columns: base on the podium (offset), the podium height */
  colD: 59, podium: 8,
  /** podium deck outer edge, plaza outer edge */
  podiumOut: 72, plazaOut: 96,
};
/** the set is drawn at a fifth of its size (one unit = 5 m) so the whole bowl fits the stage's camera range and sky;
 * every piece is built in metres inside `<MoteraScale>`, and `ms(p)` turns a point in metres into stage units */
export const MS = 0.2;
export const ms = (p: V3): V3 => [p[0] * MS, p[1] * MS, p[2] * MS];
export const MoteraScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={MS}>{children}</group>;

// ---- the offset-ellipse frame ----------------------------------------------------------------------------------------

const nrm = (t: number): [number, number] => {
  const x = MOT.B * Math.cos(t), z = MOT.A * Math.sin(t), l = Math.hypot(x, z);
  return [x / l, z / l];
};
/** a point of the bowl: ellipse parameter t, offset d outward from the field edge, height y (metres) */
export const motAt = (t: number, d: number, y: number): V3 => {
  const [nx, nz] = nrm(t);
  return [MOT.A * Math.cos(t) + nx * d, y, MOT.B * Math.sin(t) + nz * d];
};
const spanF = (d: number) => Math.min(1, Math.max(0, (d - MOT.inner) / (MOT.outer - MOT.inner)));
/** the upper and lower radial cables' heights at offset d (straight chord minus / plus a parabolic sag) */
export const cableTop = (d: number) => { const f = spanF(d); return MOT.innerTop + f * (MOT.outerTop - MOT.innerTop) - 4 * MOT.sag * f * (1 - f); };
export const cableBot = (d: number) => { const f = spanF(d); return MOT.innerBot + f * (MOT.outerBot - MOT.innerBot) - 4 * MOT.sag * f * (1 - f); };
/** polar angle of a bowl point */
const polar = (t: number, d: number) => { const p = motAt(t, d, 0); return Math.atan2(p[2], p[0]); };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** the ellipse parameter whose offset-d point lies at polar angle a */
export function tAtAngle(a: number, d: number) {
  let t = a;
  for (let i = 0; i < 12; i++) t += wrap(a - polar(t, d));
  return t;
}

/** arc-length table of the ring at offset d: parameter at arc length s */
function arcTable(d: number, n = 4096) {
  const s = new Float64Array(n + 1);
  let prev = motAt(0, d, 0);
  for (let i = 1; i <= n; i++) {
    const p = motAt((i / n) * TAU, d, 0);
    s[i] = s[i - 1]! + Math.hypot(p[0] - prev[0], p[2] - prev[2]);
    prev = p;
  }
  const L = s[n]!;
  const tAt = (x: number) => {
    const v = ((x % L) + L) % L;
    let lo = 0, hi = n;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m]! <= v) lo = m; else hi = m; }
    const f = (v - s[lo]!) / Math.max(1e-9, s[hi]! - s[lo]!);
    return ((lo + f) / n) * TAU;
  };
  return { L, tAt };
}
/** speed of the ring at offset d (metres of arc per unit of t) */
const speed = (t: number, d: number) => { const a = motAt(t - 1e-4, d, 0), b = motAt(t + 1e-4, d, 0); return Math.hypot(b[0] - a[0], b[2] - a[2]) / 2e-4; };

/** the radial cable pairs' parameters: equal arc spacing on the outer ring */
export const CABLE_T: number[] = (() => {
  const { L, tAt } = arcTable(MOT.outer);
  return Array.from({ length: MOT.N }, (_, i) => tAt(((i + 0.5) / MOT.N) * L));
})();
/** the next cable's parameter (continuous across t = 2 pi) */
const nextT = (i: number) => CABLE_T[(i + 1) % MOT.N]! + (i + 1 >= MOT.N ? TAU : 0);
/** the V columns' parameters: one V per two cable nodes, its foot midway between them */
export const COL_T: number[] = Array.from({ length: MOT.N / 2 }, (_, j) => (CABLE_T[2 * j]! + CABLE_T[2 * j + 1]!) / 2);

// ---- textures ---------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const rnd = (s: string, i: number) => random(`mot${s}:${i}`);

/** outfield: Bermuda grass in broad mowing stripes (one tile = 20 m: two stripes), fine blade speckle */
const grassTex = () => canvasTex("grass", 512, 512, (g) => {
  g.fillStyle = "#4f8f35"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#62a443"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rnd("gc", i) > 0.5 ? "rgba(255,255,230,0.10)" : "rgba(10,40,5,0.14)";
    g.fillRect(rnd("gx", i) * 512, rnd("gy", i) * 512, 1 + rnd("gs", i) * 2, 2 + rnd("gl", i) * 3);
  }
  for (let i = 0; i < 18; i++) {
    const x = rnd("px", i) * 512, y = rnd("py", i) * 512, r = 40 + rnd("pr", i) * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd("pc", i) > 0.5 ? "rgba(120,110,50,0.12)" : "rgba(20,60,10,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
});
/** the square: eleven rolled clay pitches side by side (u across them), the middle one marked with white creases */
const squareTex = () => canvasTex("square", 1024, 512, (g) => {
  g.fillStyle = "#b99b62"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 11; i++) {
    const x = 12 + i * 91;
    g.fillStyle = i === 5 ? "#d4b981" : i % 2 ? "#c2a46c" : "#ad8f58"; g.fillRect(x, 20, 82, 472);
    g.fillStyle = "rgba(90,110,50,0.25)"; g.fillRect(x, 20, 82, 40); g.fillRect(x, 452, 82, 40);
  }
  for (let i = 0; i < 5000; i++) { g.fillStyle = rnd("sq", i) > 0.5 ? "rgba(255,240,210,0.12)" : "rgba(60,40,20,0.15)"; g.fillRect(rnd("sqx", i) * 1024, rnd("sqy", i) * 512, 2, 2); }
  g.strokeStyle = "#f6f4ee"; g.lineWidth = 3;
  const x0 = 12 + 5 * 91;
  for (const y of [70, 442]) { g.beginPath(); g.moveTo(x0 - 6, y); g.lineTo(x0 + 88, y); g.stroke(); }
  for (const y of [40, 472]) { g.beginPath(); g.moveTo(x0 + 10, y); g.lineTo(x0 + 72, y); g.stroke(); }
  for (const x of [x0 + 18, x0 + 64]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 70); g.moveTo(x, 442); g.lineTo(x, 472); g.stroke(); }
  g.fillStyle = "#f2efe6";
  for (const y of [38, 466]) for (const dx of [36, 41, 46]) g.fillRect(x0 + dx, y, 2, 8);
});
/** PTFE fibreglass: off-white, panel seams (u across the bay), a faint weave, grime streaks toward the inner edge (v) */
const membraneTex = () => canvasTex("membrane", 512, 512, (g) => {
  g.fillStyle = "#f4f2ec"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) { g.fillStyle = rnd("mw", i) > 0.5 ? "rgba(255,255,255,0.25)" : "rgba(120,110,95,0.07)"; g.fillRect(rnd("mx", i) * 512, rnd("my", i) * 512, 3, 1); }
  // one tile per bay: the cable line under the clamp strip at the bay edge, three panel seams between
  g.fillStyle = "rgba(150,140,125,0.45)";
  for (let x = 128; x < 512; x += 128) g.fillRect(x, 0, 3, 512);
  g.fillStyle = "rgba(120,118,112,0.85)"; g.fillRect(0, 0, 7, 512); g.fillRect(505, 0, 7, 512);
  g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(7, 0, 3, 512);
  g.fillStyle = "rgba(150,140,125,0.25)";
  for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 2);
  for (let i = 0; i < 40; i++) {
    const x = rnd("ms", i) * 512, l = 60 + rnd("ml", i) * 200;
    const gr = g.createLinearGradient(0, 512 - l, 0, 512);
    gr.addColorStop(0, "rgba(110,100,85,0)"); gr.addColorStop(1, "rgba(110,100,85,0.18)");
    g.fillStyle = gr; g.fillRect(x, 512 - l, 4 + rnd("mz", i) * 10, l);
  }
});
/** box glazing: tinted glass in 1.6 m bays with aluminium mullions, a transom, blinds and lit interiors here and there */
const glassTex = () => canvasTex("glass", 512, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#5f7f95"); gr.addColorStop(1, "#2d4352");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4; i++) {
    const x = i * 128;
    if (rnd("gw", i) > 0.5) { g.fillStyle = "rgba(255,230,180,0.25)"; g.fillRect(x + 6, 120, 116, 130); }
    g.fillStyle = "rgba(230,230,225,0.35)"; for (let k = 0; k < 9; k++) g.fillRect(x + 6, 10 + k * 9, 116, 4);
  }
  g.fillStyle = "#c9ccce";
  for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 6, 256);
  g.fillRect(0, 0, 512, 6); g.fillRect(0, 102, 512, 5); g.fillRect(0, 250, 512, 6);
});
/** the back wall: fair-faced concrete in a 12 m bay, concourse slab edges with open dark bays between columns (v: top to bottom) */
const facadeTex = () => canvasTex("facade", 512, 1024, (g) => {
  g.fillStyle = "#c8c3b8"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = rnd("fc", i) > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(40,35,30,0.10)"; g.fillRect(rnd("fx", i) * 512, rnd("fy", i) * 1024, 2 + rnd("fs", i) * 4, 2); }
  for (const [y0, y1] of [[60, 230], [360, 560], [680, 900]] as [number, number][]) {
    g.fillStyle = "#3a3936"; g.fillRect(40, y0, 432, y1 - y0);
    g.fillStyle = "rgba(255,240,210,0.18)"; g.fillRect(40, y1 - 40, 432, 40);
    g.fillStyle = "#b7b2a7"; for (let x = 40; x < 472; x += 108) g.fillRect(x + 100, y0, 10, y1 - y0);
    g.fillStyle = "#8d9196"; g.fillRect(40, y1 - 46, 432, 4); g.fillRect(40, y1 - 24, 432, 3);
  }
  g.fillStyle = "#e0dcd2"; for (const y of [40, 340, 660, 920]) g.fillRect(0, y, 512, 18);
  for (let i = 0; i < 70; i++) {
    const x = rnd("fd", i) * 512, y = [58, 358, 678, 938][i % 4]!;
    const l = 40 + rnd("fl", i) * 160, gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, "rgba(70,60,50,0.32)"); gr.addColorStop(1, "rgba(70,60,50,0)"); g.fillStyle = gr; g.fillRect(x, y, 3 + rnd("fw", i) * 5, l);
  }
  // precast panel joints, a dirt band where the podium splashes the wall, a drain pipe at the bay edge
  g.fillStyle = "rgba(60,55,48,0.4)"; g.fillRect(255, 0, 2, 1024);
  const base = g.createLinearGradient(0, 940, 0, 1024); base.addColorStop(0, "rgba(90,78,60,0)"); base.addColorStop(1, "rgba(90,78,60,0.45)");
  g.fillStyle = base; g.fillRect(0, 940, 512, 84);
  g.fillStyle = "#7d8186"; g.fillRect(22, 0, 9, 1024); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(24, 0, 2, 1024);
  for (let y = 60; y < 1024; y += 150) { g.fillStyle = "#5f6368"; g.fillRect(18, y, 17, 6); }
});
/** a stair core's face: precast panels in a 2 x 4 grid with joints, a column of dark slot windows, rain streaks, a dirty foot */
const coreTex = () => canvasTex("core", 256, 1024, (g) => {
  g.fillStyle = "#cdc8bd"; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 2500; i++) { g.fillStyle = rnd("cc", i) > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(40,35,30,0.10)"; g.fillRect(rnd("cx", i) * 256, rnd("cy", i) * 1024, 2 + rnd("cs", i) * 3, 2); }
  for (let k = 0; k < 4; k++) { const v = 196 + Math.floor(rnd("cp", k) * 18); g.fillStyle = `rgba(${v},${v - 4},${v - 12},0.5)`; g.fillRect(0, k * 256, 128, 256); }
  g.fillStyle = "rgba(70,64,56,0.55)"; g.fillRect(127, 0, 3, 1024); for (let y = 0; y < 1024; y += 256) g.fillRect(0, y, 256, 3);
  for (let k = 0; k < 6; k++) { const y = 70 + k * 160; g.fillStyle = "#2c2e30"; g.fillRect(104, y, 48, 110); g.fillStyle = "rgba(140,170,190,0.35)"; g.fillRect(108, y + 4, 40, 50); g.fillStyle = "#9a9892"; g.fillRect(100, y + 110, 56, 6); }
  for (let i = 0; i < 40; i++) {
    const x = rnd("cw", i) * 256, y = rnd("cv", i) * 900, l = 60 + rnd("cl", i) * 220, gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, "rgba(80,70,58,0.3)"); gr.addColorStop(1, "rgba(80,70,58,0)"); g.fillStyle = gr; g.fillRect(x, y, 2 + rnd("cz", i) * 4, l);
  }
  const foot = g.createLinearGradient(0, 930, 0, 1024); foot.addColorStop(0, "rgba(90,78,60,0)"); foot.addColorStop(1, "rgba(90,78,60,0.5)"); g.fillStyle = foot; g.fillRect(0, 930, 256, 94);
});
/** paving: large grey and buff slabs in a 2 m grid (one tile = 8 m) */
const paveTex = () => canvasTex("pave", 512, 512, (g) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = 178 + Math.floor(rnd("pv", i * 4 + j) * 26);
    g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(i * 128, j * 128, 128, 128);
  }
  for (let i = 0; i < 5000; i++) { g.fillStyle = rnd("pc", i) > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(40,35,30,0.12)"; g.fillRect(rnd("pX", i) * 512, rnd("pY", i) * 512, 2, 2); }
  g.fillStyle = "rgba(70,65,58,0.5)";
  for (let x = 0; x < 512; x += 128) { g.fillRect(x, 0, 3, 512); g.fillRect(0, x, 512, 3); }
  // wear: water stains, chewing-gum spots, a cracked slab, a drain channel and a painted yellow walkway edge
  for (let i = 0; i < 14; i++) {
    const x = rnd("ws", i) * 512, y = rnd("wt", i) * 512, r = 30 + rnd("wr", i) * 70, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(80,70,55,0.22)"); gr.addColorStop(1, "rgba(80,70,55,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 160; i++) { g.fillStyle = "rgba(50,45,40,0.35)"; g.beginPath(); g.arc(rnd("gm", i) * 512, rnd("gn", i) * 512, 1.5 + rnd("go", i) * 2, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(50,45,40,0.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(140, 300); g.lineTo(170, 330); g.lineTo(165, 370); g.lineTo(200, 382); g.stroke();
  g.fillStyle = "#55585b"; g.fillRect(0, 446, 512, 12); g.fillStyle = "#2b2c2e"; for (let x = 0; x < 512; x += 8) g.fillRect(x, 448, 4, 8);
  g.fillStyle = "rgba(230,180,30,0.75)"; g.fillRect(0, 470, 512, 6);
});
/** car park asphalt with white bay lines (one tile = 10 m: rows 5 m deep, bays 2.5 m) */
const asphaltTex = () => canvasTex("asphalt", 512, 512, (g) => {
  g.fillStyle = "#4b4c4e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8000; i++) { g.fillStyle = rnd("ac", i) > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)"; g.fillRect(rnd("ax", i) * 512, rnd("ay", i) * 512, 2, 2); }
  g.fillStyle = "rgba(240,240,235,0.85)";
  for (let x = 0; x < 512; x += 128) { g.fillRect(x, 20, 4, 200); g.fillRect(x, 292, 4, 200); }
  g.fillRect(0, 250, 512, 4);
  // wear: oil drips in every bay, tyre polish down the aisle, a faded direction arrow, patched tarmac
  for (let x = 0; x < 512; x += 128) for (const y of [110, 400]) {
    const cx = x + 64 + (rnd("oi", x + y) - 0.5) * 30, gr = g.createRadialGradient(cx, y, 0, cx, y, 28);
    gr.addColorStop(0, "rgba(15,15,15,0.45)"); gr.addColorStop(1, "rgba(15,15,15,0)"); g.fillStyle = gr; g.fillRect(cx - 30, y - 30, 60, 60);
  }
  g.fillStyle = "rgba(25,25,25,0.25)"; g.fillRect(0, 232, 512, 10); g.fillRect(0, 262, 512, 10);
  g.fillStyle = "rgba(235,235,230,0.55)"; g.beginPath(); g.moveTo(300, 244); g.lineTo(360, 244); g.lineTo(360, 236); g.lineTo(380, 252); g.lineTo(360, 268); g.lineTo(360, 260); g.lineTo(300, 260); g.closePath(); g.fill();
  g.fillStyle = "rgba(70,72,75,0.7)"; g.fillRect(40, 330, 90, 50); g.strokeStyle = "rgba(20,20,20,0.5)"; g.strokeRect(40, 330, 90, 50);
});
/** the LED advertising band round the field (u along it) */
const adTex = () => canvasTex("ads", 1024, 64, (g) => {
  const cols = ["#0f3d91", "#e3262b", "#f6b400", "#1a1a1a", "#0a7d4f", "#ffffff"];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = cols[i % cols.length]!; g.fillRect(i * 128, 0, 128, 64);
    g.fillStyle = i % cols.length === 5 ? "#0f3d91" : "#ffffff"; g.fillRect(i * 128 + 20, 24, 30 + rnd("ad", i) * 60, 16);
  }
});

// ---- materials --------------------------------------------------------------------------------------------------------

function rep(t: THREE.Texture, u: number, v: number) { const c = t.clone(); c.repeat.set(u, v); c.needsUpdate = true; return c; }
function baseMats() {
  return {
    concrete: finish(new THREE.MeshStandardMaterial({ map: concreteMap([1 / 10, 1 / 10], "#cfcac0"), roughness: 0.92, side: THREE.DoubleSide }), "concrete"),
    tread: finish(new THREE.MeshStandardMaterial({ map: concreteMap([1 / 6, 1 / 6], "#a9a69f"), roughness: 0.9, side: THREE.DoubleSide }), "concrete"),
    facade: finish(new THREE.MeshStandardMaterial({ map: facadeTex(), roughness: 0.9, side: THREE.DoubleSide }), "concrete"),
    deck: finish(new THREE.MeshStandardMaterial({ map: paveTex(), roughness: 0.9, side: THREE.DoubleSide }), "concrete"),
    core: finish(new THREE.MeshStandardMaterial({ map: coreTex(), roughness: 0.9 }), "concrete"),
    glass: new THREE.MeshStandardMaterial({ map: glassTex(), roughness: 0.08, metalness: 0.55, side: THREE.DoubleSide }),
    seat: finish(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45 }), "plastic"),
    /** the outer compression ring truss: white painted steel pipe */
    outer: finish(new THREE.MeshStandardMaterial({ color: "#eceeee", roughness: 0.42, metalness: 0.25 }), "paint"),
    /** the V columns: white painted steel pipe */
    column: finish(new THREE.MeshStandardMaterial({ color: "#f2f2ef", roughness: 0.4, metalness: 0.2 }), "paint"),
    /** the radial cables: bright galvanised spiral strand */
    cable: finish(new THREE.MeshStandardMaterial({ color: "#c3c8cc", roughness: 0.3, metalness: 0.95 }), "metal"),
    /** the inner tension ring: bundled cables and their cast steel clamps */
    inner: finish(new THREE.MeshStandardMaterial({ color: "#a7adb2", roughness: 0.32, metalness: 0.95 }), "metal"),
    /** cast nodes, clamps, bearings */
    galv: finish(new THREE.MeshStandardMaterial({ color: "#8f969b", roughness: 0.4, metalness: 0.9 }), "metal"),
    rail: finish(new THREE.MeshStandardMaterial({ color: "#8b9096", roughness: 0.35, metalness: 0.9 }), "metal"),
    membrane: finish(new THREE.MeshStandardMaterial({ map: membraneTex(), color: "#ffffff", roughness: 0.72, emissive: "#8f897c", emissiveIntensity: 0.45, transparent: true, opacity: 0.94, side: THREE.DoubleSide }), "plastic"),
    led: new THREE.MeshStandardMaterial({ color: "#fdfbf2", emissive: "#fff6dc", emissiveIntensity: 0.8, roughness: 0.3 }),
    ledBody: finish(new THREE.MeshStandardMaterial({ color: "#3c3f44", roughness: 0.5, metalness: 0.6 }), "metal"),
    dark: new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.9 }),
    ads: new THREE.MeshStandardMaterial({ map: adTex(), emissive: "#ffffff", emissiveMap: adTex(), emissiveIntensity: 0.35, roughness: 0.5 }),
    screen: finish(new THREE.MeshStandardMaterial({ color: "#f5f5f2", roughness: 0.8 }), "plastic"),
    screenBlack: finish(new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: 0.85 }), "plastic"),
  };
}
type Mats = ReturnType<typeof baseMats>;
let _base: Mats | null = null;
const base = () => (_base ??= baseMats());
let _section: THREE.MeshStandardMaterial | null = null;
const sectionMat = () => (_section ??= finish(new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], "#a8a094"), roughness: 0.95, side: THREE.DoubleSide }), "concrete"));
/** materials that never cut: the ground, the field, the plaza, the cars and trees */
let _ground: ReturnType<typeof groundMats> | null = null;
function groundMats() {
  return {
    grass: finish(new THREE.MeshStandardMaterial({ map: rep(grassTex(), 1 / 20, 1 / 20), roughness: 0.95 }), "clay"),
    apron: finish(new THREE.MeshStandardMaterial({ map: rep(grassTex(), 1 / 6, 1 / 6), color: "#a7b59a", roughness: 0.95 }), "clay"),
    square: finish(new THREE.MeshStandardMaterial({ map: squareTex(), roughness: 0.95 }), "clay"),
    rope: finish(new THREE.MeshStandardMaterial({ color: "#1d3f94", roughness: 0.6 }), "rubber"),
    plaza: finish(new THREE.MeshStandardMaterial({ map: rep(paveTex(), 1 / 8, 1 / 8), roughness: 0.9 }), "concrete"),
    asphalt: finish(new THREE.MeshStandardMaterial({ map: rep(asphaltTex(), 1 / 10, 1 / 10), roughness: 0.92 }), "concrete"),
    bark: finish(new THREE.MeshStandardMaterial({ color: "#5e4a36", roughness: 0.9 }), "clay"),
    leaf: finish(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, flatShading: true }), "clay"),
    car: finish(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, metalness: 0.5 }), "gloss"),
    carGlass: new THREE.MeshStandardMaterial({ color: "#1f2a33", roughness: 0.1, metalness: 0.6 }),
  };
}
const ground = () => (_ground ??= groundMats());

// ---- geometry helpers -------------------------------------------------------------------------------------------------

type P2 = [number, number];
/** sweep a (d, y) profile round the offset ellipse from t0 to t1. Each profile segment is its own strip (hard edges
 * between them, smooth round the ring). u: metres along the ring / u; v: metres along the profile / v (or 0..1). */
function sweep(profile: P2[], opts: { t0?: number; t1?: number; seg?: number; u?: number; v?: number; vNorm?: boolean } = {}) {
  const { t0 = 0, t1 = TAU, seg = 720, u = 10, v = 10, vNorm = false } = opts;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let total = 0;
  for (let j = 0; j + 1 < profile.length; j++) total += Math.hypot(profile[j + 1]![0] - profile[j]![0], profile[j + 1]![1] - profile[j]![1]);
  let along = 0;
  for (let j = 0; j + 1 < profile.length; j++) {
    const a = profile[j]!, b = profile[j + 1]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const v0 = vNorm ? along / total : along / v, v1 = vNorm ? (along + len) / total : (along + len) / v;
    along += len;
    const start = pos.length / 3;
    let sa = 0, sb = 0;
    let pa = motAt(t0, a[0], a[1]), pb = motAt(t0, b[0], b[1]);
    for (let i = 0; i <= seg; i++) {
      const t = t0 + ((t1 - t0) * i) / seg;
      const qa = motAt(t, a[0], a[1]), qb = motAt(t, b[0], b[1]);
      sa += Math.hypot(qa[0] - pa[0], qa[2] - pa[2]); sb += Math.hypot(qb[0] - pb[0], qb[2] - pb[2]);
      pa = qa; pb = qb;
      pos.push(...qa, ...qb);
      uv.push(sa / u, v0, sb / u, v1);
    }
    for (let i = 0; i < seg; i++) {
      const k = start + i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a tube round the ring at (d, y) */
function ringTube(d: number, y: number, r: number, seg = 720, sides = 8) {
  const prof: P2[] = [];
  for (let i = 0; i <= sides; i++) { const a = (i / sides) * TAU; prof.push([d + r * Math.cos(a), y + r * Math.sin(a)]); }
  return sweep(prof, { seg, u: 4, v: 1 });
}

type Rod = { a: V3; b: V3; r: number };
function rodMatrix(r: Rod) {
  const a = new THREE.Vector3(...r.a), b = new THREE.Vector3(...r.b);
  const dir = b.clone().sub(a), len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.multiplyScalar(1 / Math.max(1e-9, len)));
  return new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(r.r, len, r.r));
}
/** a matrix in the ring's frame at t: x along the ring, y up, z outward; a tilt about x, a shift along the ring, a scale */
function frameMatrix(t: number, d: number, y: number, scale: V3 = [1, 1, 1], tilt = 0, along = 0) {
  const [nx, nz] = nrm(t);
  const p = motAt(t, d, y);
  const tx = nz, tz = -nx;
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(tx, 0, tz), UP, new THREE.Vector3(nx, 0, nz));
  m.setPosition(p[0] + tx * along, p[1], p[2] + tz * along);
  return m.multiply(new THREE.Matrix4().makeRotationX(tilt)).multiply(new THREE.Matrix4().makeScale(...scale));
}
/** a point shifted along the ring (metres) from (t, d, y) */
function alongAt(t: number, d: number, y: number, s: number): V3 {
  const [nx, nz] = nrm(t), p = motAt(t, d, y);
  return [p[0] + nz * s, p[1], p[2] - nx * s];
}
/** a cable as straight pieces following its sag */
function cableRods(t: number, h: (d: number) => number, r: number, pieces = 6): Rod[] {
  const out: Rod[] = [];
  for (let k = 0; k < pieces; k++) {
    const d0 = MOT.inner + ((MOT.outer - MOT.inner) * k) / pieces, d1 = MOT.inner + ((MOT.outer - MOT.inner) * (k + 1)) / pieces;
    out.push({ a: motAt(t, d0, h(d0)), b: motAt(t, d1, h(d1)), r });
  }
  return out;
}

const CYL = new THREE.CylinderGeometry(1, 1, 1, 12, 1, false);
const CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPHERE = new THREE.SphereGeometry(1, 14, 10);
const ICO = new THREE.IcosahedronGeometry(1, 1);

const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean; receive?: boolean }> = ({
  geo, mat, mats, colors, shadow = true, receive = true,
}) => {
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
  return <instancedMesh key={mats.length} ref={ref} args={[geo, mat, mats.length]} castShadow={shadow} receiveShadow={receive} frustumCulled={false} />;
};
const Rods: React.FC<{ list: Rod[]; mat: THREE.Material; geo?: THREE.BufferGeometry; shadow?: boolean }> = ({ list, mat, geo = CYL, shadow = true }) => {
  const mats = useMemo(() => list.map(rodMatrix), [list]);
  return <Inst geo={geo} mat={mat} mats={mats} shadow={shadow} />;
};

// ---- the bowl's cross-section -----------------------------------------------------------------------------------------

/** three tiers of rows: front offset of the first row, row depth, riser, rows, first tread height */
export const TIERS = [
  { name: "lower", d0: 2.4, depth: 0.8, rise: 0.42, rows: 19, y0: 1.6 },
  { name: "middle", d0: 18.6, depth: 0.8, rise: 0.5, rows: 15, y0: 15.6 },
  { name: "upper", d0: 32.9, depth: 0.8, rise: 0.56, rows: 20, y0: 23.8 },
] as const;
const tierEnd = (k: number) => { const T = TIERS[k]!; return { d: T.d0 + T.rows * T.depth, y: T.y0 + (T.rows - 1) * T.rise }; };
export const BACK_WALL = 49.6;
const UPPER_TOP = tierEnd(2).y + 1.15;

/** the stepped rake of one tier (treads and risers) */
function tierSteps(k: number): P2[] {
  const T = TIERS[k]!, out: P2[] = [];
  for (let r = 0; r < T.rows; r++) {
    const d = T.d0 + r * T.depth, y = T.y0 + r * T.rise;
    out.push([d, y], [d + T.depth, y]);
    if (r + 1 < T.rows) out.push([d + T.depth, y + T.rise]);
  }
  return out;
}
/** the lower tier's outline: the field wall, its rows, the box floor */
const PROFILE: P2[] = (() => {
  const p: P2[] = [[1.8, 0], [1.8, 2.4], [2.1, 2.4], [2.1, 1.6]];
  p.push(...tierSteps(0).slice(1));
  p.push([18.3, tierEnd(0).y], [18.3, 9.6]);
  return p;
})();
/** the middle and upper tiers: the box fascia and parapet, the rows, the cross-aisle, the upper rows, the back parapet */
const PROFILE_MID: P2[] = (() => {
  const e1 = tierEnd(1), e2 = tierEnd(2);
  const p: P2[] = [[18.6, 15.0], [17.9, 15.0], [17.9, 16.5], [18.2, 16.5], [18.2, 15.6], [18.6, 15.6]];
  p.push(...tierSteps(1).slice(1));
  p.push([32.6, e1.y], [32.6, 24.9], [32.9, 24.9], [32.9, 23.8]);
  p.push(...tierSteps(2).slice(1));
  p.push([e2.d, UPPER_TOP], [BACK_WALL, UPPER_TOP]);
  return p;
})();
/** the section where the bowl is cut open, as a real building section: the lower tier on its earth fill, the middle
 * and upper tiers as raked slabs on their columns, the concourse floors, the back wall, the podium deck on its columns */
const SECTION: P2[][] = (() => {
  const e1 = tierEnd(1), e2 = tierEnd(2);
  const clean = (p: P2[]) => p.filter((q, i) => i === 0 || Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) > 1e-6);
  const rect = (d0: number, d1: number, y0: number, y1: number): P2[] => [[d0, y0], [d1, y0], [d1, y1], [d0, y1]];
  const lower = clean([...PROFILE.slice(0, -1), [18.3, 0]]);
  const mid = clean([[18.6, 15.0], [17.9, 15.0], [17.9, 16.5], [18.2, 16.5], [18.2, 15.6], ...tierSteps(1), [32.6, e1.y], [32.6, e1.y - 0.8], [18.6, 14.3]]);
  const up = clean([[32.6, e1.y], [32.6, 24.9], [32.9, 24.9], ...tierSteps(2), [e2.d, UPPER_TOP], [BACK_WALL, UPPER_TOP], [BACK_WALL, UPPER_TOP - 2.2], [32.6, e1.y - 0.8]]);
  const cols: P2[][] = [];
  for (const d of [24, 30]) cols.push(rect(d - 0.4, d + 0.4, 9.2, 14.3 + ((d - 18.6) / 14) * (e1.y - 0.8 - 14.3)));
  for (const d of [37, 43]) {
    cols.push(rect(d - 0.4, d + 0.4, 15.1, 21.6));
    cols.push(rect(d - 0.4, d + 0.4, 22.1, e1.y - 0.8 + ((d - 32.6) / (BACK_WALL - 32.6)) * (UPPER_TOP - 2.2 - (e1.y - 0.8))));
  }
  for (const d of [26, 34, 42]) cols.push(rect(d - 0.4, d + 0.4, 0, 8.7));
  for (const d of [56, 63, 69]) cols.push(rect(d - 0.4, d + 0.4, 0, 7.4));
  return [
    lower, mid, up,
    rect(18.3, BACK_WALL, 8.7, 9.2), rect(20.2, BACK_WALL - 0.6, 14.6, 15.1), rect(33.0, BACK_WALL - 0.6, 21.6, 22.1),
    rect(BACK_WALL - 0.6, BACK_WALL, MOT.podium, UPPER_TOP), rect(BACK_WALL, MOT.podiumOut, 7.4, MOT.podium),
    [[MOT.podiumOut, 0], [MOT.podiumOut + 0.3, 0], [MOT.podiumOut + 0.3, MOT.podium + 1.1], [MOT.podiumOut, MOT.podium + 1.1]],
    ...cols,
  ];
})();

// ---- seats -----------------------------------------------------------------------------------------------------------

/** one plastic bucket seat: the pan and the back as one L, 0.44 m wide (local z outward, the sitter faces -z) */
const SEAT_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.22, 0.38); s.lineTo(0.16, 0.36); s.lineTo(0.2, 0.42); s.lineTo(0.26, 0.86); s.lineTo(0.19, 0.88); s.lineTo(0.13, 0.48); s.lineTo(-0.2, 0.46); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.44, bevelEnabled: false, curveSegments: 2 });
  g.translate(0, 0, -0.22);
  g.rotateY(-Math.PI / 2);
  return g;
})();
const SEAT_STALK = new THREE.BoxGeometry(0.06, 0.38, 0.08).translate(0, 0.19, 0.1);

/** blue lower and upper tiers in alternating blocks, orange middle tier */
const SEAT_COL = { blue: new THREE.Color("#1f5cb8"), blue2: new THREE.Color("#184c9e"), orange: new THREE.Color("#ee7a1c"), orange2: new THREE.Color("#dc6a1a") };

/** aisles: radial lines at fixed parameters per tier; vomitories on every other aisle of the lower and middle tiers */
function aisles(k: number) {
  const n = [48, 56, 64][k]!;
  const { L, tAt } = arcTable(TIERS[k]!.d0 + 8);
  return Array.from({ length: n }, (_, i) => tAt((i / n) * L));
}
const VOM = { rowFrom: 5, rows: 5, half: 1.6 };

type SeatSet = { mats: THREE.Matrix4[]; colors: THREE.Color[] };
function buildSeats(pitch = 0.55): SeatSet {
  const mats: THREE.Matrix4[] = [], colors: THREE.Color[] = [];
  TIERS.forEach((T, k) => {
    const as = aisles(k);
    for (let r = 0; r < T.rows; r++) {
      const d = T.d0 + r * T.depth + 0.4, y = T.y0 + r * T.rise;
      const { L, tAt } = arcTable(d, 2048);
      const n = Math.floor(L / pitch);
      for (let i = 0; i < n; i++) {
        const t = tAt((i + 0.5) * (L / n));
        const sp = speed(t, d);
        let near = Infinity, nearIdx = 0;
        as.forEach((a, j) => { const dd = Math.abs(wrap(t - a)) * sp; if (dd < near) { near = dd; nearIdx = j; } });
        if (near < 0.75) continue;
        if (k < 2 && nearIdx % 2 === 0 && r >= VOM.rowFrom - 1 && r < VOM.rowFrom - 1 + VOM.rows && near < VOM.half + 0.35) continue;
        // the block is the stretch between two aisles
        let blk = 0; for (let j = 0; j < as.length; j++) if (wrap(t - as[j]!) >= 0) blk = j;
        const odd = blk % 2 === 1;
        const c = (k === 1 ? (odd ? SEAT_COL.orange2 : SEAT_COL.orange) : odd ? SEAT_COL.blue2 : SEAT_COL.blue).clone();
        c.offsetHSL(0, 0, (random(`seat${k}-${r}-${i}`) - 0.5) * 0.05);
        mats.push(frameMatrix(t, d, y));
        colors.push(c);
      }
    }
  });
  return { mats, colors };
}
let _seats: SeatSet | null = null;
const seats = () => (_seats ??= buildSeats());

// ---- clipping (the cut sector) ----------------------------------------------------------------------------------------

/** materials of one stadium: clones that can be clipped to a sector and tinted for a highlight */
function useStadiumMats(cut: number, cutAt: number, group: React.RefObject<THREE.Group | null>) {
  const set = useMemo(() => {
    const planes = [new THREE.Plane(), new THREE.Plane()];
    const m = Object.fromEntries(Object.entries(base()).map(([k, v]) => [k, v.clone()])) as Mats;
    return { m, planes };
  }, []);
  const local = useMemo(() => {
    const a1 = cutAt - cut / 2, a2 = cutAt + cut / 2;
    return [new THREE.Plane(new THREE.Vector3(Math.sin(a1), 0, -Math.cos(a1)), 0), new THREE.Plane(new THREE.Vector3(-Math.sin(a2), 0, Math.cos(a2)), 0)];
  }, [cut, cutAt]);
  useLayoutEffect(() => {
    const g = group.current;
    if (g) g.updateWorldMatrix(true, false);
    const mw = g ? g.matrixWorld : new THREE.Matrix4();
    set.planes.forEach((p, i) => p.copy(local[i]!).applyMatrix4(mw));
  });
  const on = cut > 1e-4;
  for (const mat of Object.values(set.m)) {
    const mm = mat as THREE.MeshStandardMaterial;
    const want = on ? set.planes : null;
    if ((mm.clippingPlanes?.length ?? 0) !== (want?.length ?? 0)) { mm.clippingPlanes = want; mm.clipIntersection = true; mm.clipShadows = true; mm.needsUpdate = true; }
  }
  return set.m;
}

// ---- field and grounds ------------------------------------------------------------------------------------------------

/** the four entrance ramps' parameters (at the diagonals) */
const RAMPS = [0, 1, 2, 3].map((k) => Math.PI / 4 + k * (Math.PI / 2));

/** the playing field: the outfield in mowing stripes, the square, the boundary rope, the apron, two sight screens */
export const MoteraField: React.FC = () => {
  const gm = ground(), b = base();
  const field = useMemo(() => {
    const s = new THREE.Shape(); s.absellipse(0, 0, MOT.A + 0.05, MOT.B + 0.05, 0, TAU, false, 0);
    const g = new THREE.ShapeGeometry(s, 128); g.rotateX(-Math.PI / 2); return g;
  }, []);
  const apron = useMemo(() => sweep([[0, 0.03], [1.9, 0.03]], { u: 6, v: 6 }), []);
  const rope = useMemo(() => ringTube(-5, 0.22, 0.22, 600, 8), []);
  const screens = useMemo(() => {
    const panel: THREE.Matrix4[] = [], black: THREE.Matrix4[] = [], legs: Rod[] = [];
    for (const t of [0, Math.PI]) {
      panel.push(frameMatrix(t, -1.2, 4.6, [24, 7.6, 0.4]));
      black.push(frameMatrix(t, -0.9, 4.6, [24.4, 8.0, 0.2]));
      for (let k = -3; k <= 3; k++) legs.push({ a: alongAt(t, 1.5, 0, k * 3.8), b: alongAt(t, -0.6, 8.2, k * 3.8), r: 0.12 });
    }
    return { panel, black, legs };
  }, []);
  return (
    <group>
      <mesh geometry={field} material={gm.grass} receiveShadow />
      <mesh geometry={apron} material={gm.apron} receiveShadow />
      <mesh position={[0, 0.06, 0]} rotation-x={-Math.PI / 2} rotation-z={Math.PI / 2} material={gm.square} receiveShadow>
        <planeGeometry args={[34, 26]} />
      </mesh>
      <mesh geometry={rope} material={gm.rope} castShadow receiveShadow />
      <Inst geo={BOX} mat={b.screen} mats={screens.panel} />
      <Inst geo={BOX} mat={b.screenBlack} mats={screens.black} />
      <Rods list={screens.legs} mat={b.rail} />
    </group>
  );
};

/** the plaza, the trees, the car parks and their cars round the stadium (never cut) */
export const MoteraGrounds: React.FC<{ cars?: boolean }> = ({ cars = true }) => {
  const gm = ground();
  const plaza = useMemo(() => sweep([[MOT.podiumOut + 0.3, 0.04], [MOT.plazaOut, 0.04]], { u: 8, v: 8 }), []);
  const lots = useMemo(() => [0, 1, 2, 3].map((k) => sweep([[MOT.plazaOut + 2, 0.05], [MOT.plazaOut + 32, 0.05]], { t0: k * (TAU / 4) - 0.42, t1: k * (TAU / 4) + 0.42, seg: 120, u: 10, v: 10 })), []);
  const trees = useMemo(() => {
    const trunk: THREE.Matrix4[] = [], crown: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    const { L, tAt } = arcTable(86);
    const n = Math.floor(L / 11);
    for (let i = 0; i < n; i++) {
      const t = tAt(i * (L / n));
      if (RAMPS.some((r) => Math.abs(wrap(t - r)) < 0.09)) continue;
      const h = 5 + random(`tr${i}`) * 2.5, s = 2.6 + random(`ts${i}`) * 1.2;
      trunk.push(frameMatrix(t, 86, h / 2, [0.28, h, 0.28]));
      crown.push(frameMatrix(t, 86, h + s * 0.6, [s, s * 0.85, s]));
      cols.push(new THREE.Color().setHSL(0.27 + random(`tc${i}`) * 0.05, 0.42, 0.26 + random(`tl${i}`) * 0.08));
    }
    return { trunk, crown, cols };
  }, []);
  const parked = useMemo(() => {
    const body: THREE.Matrix4[] = [], cab: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    if (!cars) return { body, cab, cols };
    const palette = ["#e8e8e6", "#b9bcc0", "#2b2d31", "#8a1f1f", "#1f3b6e", "#d8d3c4", "#5d6166"];
    for (let k = 0; k < 4; k++) for (let row = 0; row < 6; row++) {
      const d = MOT.plazaOut + 4.5 + row * 5;
      const { L, tAt } = arcTable(d, 2048);
      const s0 = ((k * (TAU / 4) - 0.4) / TAU) * L, s1 = ((k * (TAU / 4) + 0.4) / TAU) * L;
      for (let s = s0, i = 0; s < s1; s += 2.5, i++) {
        if (random(`car${k}-${row}-${i}`) > 0.72) continue;
        const t = tAt(s);
        body.push(frameMatrix(t, d, 0.55, [1.75, 0.8, 4.2]));
        cab.push(frameMatrix(t, d + 0.25, 1.2, [1.55, 0.6, 2.2]));
        cols.push(new THREE.Color(palette[Math.floor(random(`cc${k}-${row}-${i}`) * palette.length)]!));
      }
    }
    return { body, cab, cols };
  }, [cars]);
  return (
    <group>
      <mesh geometry={plaza} material={gm.plaza} receiveShadow />
      {lots.map((g, i) => <mesh key={i} geometry={g} material={gm.asphalt} receiveShadow />)}
      <Inst geo={CYL} mat={gm.bark} mats={trees.trunk} />
      <Inst geo={ICO} mat={gm.leaf} mats={trees.crown} colors={trees.cols} />
      <Inst geo={BOX} mat={gm.car} mats={parked.body} colors={parked.cols} />
      <Inst geo={BOX} mat={gm.carGlass} mats={parked.cab} />
    </group>
  );
};

// ---- the stadium ------------------------------------------------------------------------------------------------------

/** The whole stadium: bowl, cable roof, V columns, podium, ramps, field and grounds.
 * `cut`: the angle (radians, at most pi) of a sector cut away to show the section, centred on the polar angle `cutAt`
 * (0 = +x, pi/2 = +z, the front views' side); the bowl's cut faces get a section cap.
 * `membrane`: the PTFE membrane's opacity 0..1 (0 shows the cables bare).
 * `cables`, `innerRing`, `outerRing`, `columns`, `seats`: highlight 0..1 of that part (tinted orange, glowing).
 * `spokes`: how many of the radial cable pairs stand, 0..1, going round from `cutAt` (the roof being strung).
 * `lights`: the LED floodlights' glow 0..1. `grounds`, `field`: draw the plaza and car parks, the field. `showSeats`: every seat. */
export const MoteraStadium: React.FC<{
  cut?: number; cutAt?: number; membrane?: number; spokes?: number;
  cables?: number; innerRing?: number; outerRing?: number; columns?: number; seats?: number;
  lights?: number; grounds?: boolean; field?: boolean; showSeats?: boolean;
}> = ({ cut = 0, cutAt = Math.PI / 2, membrane = 0.6, spokes = 1, cables = 0, innerRing = 0, outerRing = 0, columns = 0, seats: seatHl = 0, lights = 0.8, grounds = true, field = true, showSeats = true }) => {
  const group = useRef<THREE.Group>(null);
  const c = Math.min(Math.PI, Math.max(0, cut));
  const m = useStadiumMats(c, cutAt, group);

  // highlights and opacity, per render
  const HL = new THREE.Color("#ff7a1a");
  const tint = (mat: THREE.MeshStandardMaterial, k: number, col: string) => {
    mat.color.set(col).lerp(HL, 0.85 * k);
    mat.emissive.set(k > 0 ? "#ff5a00" : "#000000"); mat.emissiveIntensity = 0.45 * k;
  };
  tint(m.cable, cables, "#c3c8cc");
  tint(m.inner, innerRing, "#a7adb2");
  tint(m.outer, outerRing, "#eceeee");
  tint(m.column, columns, "#f2f2ef");
  tint(m.seat, seatHl, "#ffffff");
  m.membrane.opacity = membrane;
  m.membrane.visible = membrane > 0.01;
  m.membrane.depthWrite = membrane > 0.9;
  m.membrane.emissiveIntensity = 0.25 + 0.25 * membrane;
  m.led.emissiveIntensity = 0.15 + 1.6 * lights;

  const geo = useMemo(() => ({
    lower: sweep(PROFILE, { u: 6, v: 6 }),
    mid: sweep(PROFILE_MID, { u: 6, v: 6 }),
    glass: sweep([[18.55, 15.0], [18.55, 9.2]], { u: 6.4, v: 5.8, vNorm: true }),
    boxFloor: sweep([[17.6, tierEnd(0).y + 0.01], [18.55, tierEnd(0).y + 0.01]], { u: 6, v: 6 }),
    facade: sweep([[BACK_WALL, UPPER_TOP], [BACK_WALL, MOT.podium]], { u: 12, v: 1, vNorm: true }),
    deck: sweep([[BACK_WALL, MOT.podium], [MOT.podiumOut, MOT.podium]], { u: 8, v: 8 }),
    podiumWall: sweep([[MOT.podiumOut, MOT.podium], [MOT.podiumOut, MOT.podium + 1.1], [MOT.podiumOut + 0.3, MOT.podium + 1.1], [MOT.podiumOut + 0.3, 0]], { u: 10, v: 10 }),
    ads: sweep([[1.75, 0.15], [1.75, 1.05]], { u: 24, v: 1, vNorm: true }),
    /** the tiers' undersides and the concourse floors inside the bowl (seen where it is cut open) */
    soffit: sweep([[18.6, 14.3], [32.6, tierEnd(1).y - 0.8], [BACK_WALL - 0.6, UPPER_TOP - 2.2]], { u: 6, v: 6 }),
    floors: [sweep([[18.3, 9.2], [BACK_WALL - 0.6, 9.2]], { u: 6, v: 6 }), sweep([[20.2, 15.1], [BACK_WALL - 0.6, 15.1]], { u: 6, v: 6 }), sweep([[33.0, 22.1], [BACK_WALL - 0.6, 22.1]], { u: 6, v: 6 })],
    rails: [
      ringTube(2.0, 3.2, 0.05, 720, 6), ringTube(18.05, 17.4, 0.05, 720, 6), ringTube(32.75, 25.8, 0.05, 720, 6),
      ringTube(49.2, UPPER_TOP + 1.0, 0.05, 720, 6), ringTube(MOT.podiumOut + 0.15, MOT.podium + 2.1, 0.06, 720, 6),
    ],
  }), []);

  /** the bowl's own concrete frame: columns at the back of the upper tier, every 12 m (not roof supports) */
  const frame = useMemo(() => {
    const { L, tAt } = arcTable(BACK_WALL + 0.7);
    const n = Math.floor(L / 12), out: THREE.Matrix4[] = [];
    for (let i = 0; i < n; i++) out.push(frameMatrix(tAt((i + 0.5) * (L / n)), BACK_WALL + 0.7, (MOT.podium + UPPER_TOP + 1.2) / 2, [1.2, UPPER_TOP + 1.2 - MOT.podium, 1.4]));
    // precast rakers under the middle and upper tiers (the stepped units sit on them) and the columns under them
    const e1y = tierEnd(1).y - 0.8, uTop = UPPER_TOP - 2.2;
    const midY = (d: number) => 14.3 + ((d - 18.6) / 14) * (e1y - 14.3);
    const upY = (d: number) => e1y + ((d - 32.6) / (BACK_WALL - 32.6)) * (uTop - e1y);
    const rak = (t: number, d0: number, y0: number, d1: number, y1: number) => {
      const ang = Math.atan2(y1 - y0, d1 - d0), len = Math.hypot(d1 - d0, y1 - y0);
      out.push(frameMatrix(t, (d0 + d1) / 2, (y0 + y1) / 2 - 0.75, [0.6, 1.4, len], -ang));
    };
    const col = (t: number, d: number, y0: number, y1: number) => out.push(frameMatrix(t, d, (y0 + y1) / 2, [0.8, y1 - y0, 0.8]));
    const r = arcTable(30);
    const nr = Math.floor(r.L / 9);
    for (let i = 0; i < nr; i++) {
      const t = r.tAt((i + 0.5) * (r.L / nr));
      rak(t, 18.6, 14.3, 32.6, e1y); rak(t, 32.6, e1y, BACK_WALL - 0.6, uTop);
      for (const d of [24, 30]) col(t, d, 9.2, midY(d) - 1.4);
      for (const d of [37, 43]) { col(t, d, 15.1, 21.6); col(t, d, 22.1, upY(d) - 1.4); }
      for (const d of [26, 34, 42]) col(t, d, 0, 8.7);
      for (const d of [56, 63, 69]) col(t, d + 0.0, 0, 7.4);
    }
    return out;
  }, []);

  /** which cable pairs stand (strung round from cutAt) */
  const keep = (t: number) => spokes >= 1 || ((((polar(t, MOT.outer) - cutAt) % TAU) + TAU) % TAU) / TAU < spokes;

  /** radial cables: upper and lower of each pair, spreader struts between them, and the cast clamps at both rings */
  const radial = useMemo(() => {
    const cab: Rod[] = [], strut: Rod[] = [], clamp: THREE.Matrix4[] = [], strip: Rod[] = [];
    CABLE_T.forEach((t) => {
      if (!keep(t)) return;
      cab.push(...cableRods(t, cableTop, 0.16), ...cableRods(t, cableBot, 0.16));
      for (const f of [1 / 3, 2 / 3]) { const d = MOT.inner + (MOT.outer - MOT.inner) * f; strut.push({ a: motAt(t, d, cableBot(d)), b: motAt(t, d, cableTop(d)), r: 0.09 }); }
      for (const [d, y] of [[MOT.inner, MOT.innerTop], [MOT.inner, MOT.innerBot]] as P2[]) clamp.push(frameMatrix(t, d + 0.5, y, [2.4, 1.5, 2.6]));
      strip.push(...cableRods(t, (d) => cableTop(d) + 0.45, 0.32, 10));
      for (const [d, y] of [[MOT.outer, MOT.outerTop], [MOT.outer, MOT.outerBot]] as P2[]) clamp.push(frameMatrix(t, d - 0.9, y, [1.2, 1.1, 1.4]));
    });
    return { cab, strut, clamp, strip };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spokes, cutAt]);

  /** the inner tension ring: two cable bundles round the inner edge, flying struts between them at each cable pair,
   * diagonal bracing in each bay; the edge gutter; LED floodlights hung under it, tilted to the field */
  const innerR = useMemo(() => {
    const bundles = [-0.6, 0, 0.6].flatMap((o) => [ringTube(MOT.inner + o, MOT.innerTop, 0.42, 720, 10), ringTube(MOT.inner + o, MOT.innerBot, 0.42, 720, 10)]);
    /** band clamps round each bundle between the cable nodes */
    const bands: THREE.Matrix4[] = [];
    CABLE_T.forEach((t, i) => { for (const f of [0.25, 0.5, 0.75]) { const tt = t + (nextT(i) - t) * f; for (const y of [MOT.innerTop, MOT.innerBot]) bands.push(frameMatrix(tt, MOT.inner, y, [0.5, 1.3, 2.3])); } });
    const flying: Rod[] = [], brace: Rod[] = [];
    CABLE_T.forEach((t, i) => {
      flying.push({ a: motAt(t, MOT.inner, MOT.innerBot), b: motAt(t, MOT.inner, MOT.innerTop), r: 0.5 });
      const tm = (t + nextT(i)) / 2;
      brace.push({ a: motAt(t, MOT.inner, MOT.innerBot), b: motAt(tm, MOT.inner, MOT.innerTop), r: 0.08 }, { a: motAt(tm, MOT.inner, MOT.innerTop), b: motAt(nextT(i), MOT.inner, MOT.innerBot), r: 0.08 });
    });
    const gutter = sweep([[MOT.inner - 0.9, MOT.innerTop + 0.2], [MOT.inner - 0.9, MOT.innerTop + 1.1], [MOT.inner + 0.4, MOT.innerTop + 1.1]], { u: 4, v: 4 });
    const body: THREE.Matrix4[] = [], face: THREE.Matrix4[] = [], hang: Rod[] = [];
    const d = MOT.inner + 0.2, y = MOT.innerBot - 1.3;
    const { L, tAt } = arcTable(d);
    const n = Math.floor(L / 3.2);
    for (let i = 0; i < n; i++) {
      const t = tAt(i * (L / n));
      body.push(frameMatrix(t, d, y, [1.0, 0.7, 0.55], -0.75));
      face.push(frameMatrix(t, d - 0.24, y - 0.24, [0.86, 0.56, 0.06], -0.75));
      hang.push({ a: motAt(t, d, y + 0.3), b: motAt(t, d, MOT.innerBot), r: 0.06 });
    }
    return { bundles, bands, flying, brace, gutter, body, face, hang };
  }, []);

  /** the outer compression ring: a bi-chord ring truss (top and bottom chords of big pipe) with posts at each cable
   * node and diagonals in every bay, a walkway grating along its bottom chord */
  const outerR = useMemo(() => {
    const chords = [ringTube(MOT.outer, MOT.outerTop, 0.75, 720, 14), ringTube(MOT.outer, MOT.outerBot, 0.85, 720, 14)];
    const posts: Rod[] = [], diag: Rod[] = [];
    CABLE_T.forEach((t, i) => {
      posts.push({ a: motAt(t, MOT.outer, MOT.outerBot), b: motAt(t, MOT.outer, MOT.outerTop), r: 0.45 });
      const tm = (t + nextT(i)) / 2;
      diag.push({ a: motAt(t, MOT.outer, MOT.outerBot), b: motAt(tm, MOT.outer, MOT.outerTop), r: 0.32 }, { a: motAt(tm, MOT.outer, MOT.outerTop), b: motAt(nextT(i), MOT.outer, MOT.outerBot), r: 0.32 });
    });
    const walk = sweep([[MOT.outer - 1.4, MOT.outerBot + 0.9], [MOT.outer - 0.2, MOT.outerBot + 0.9]], { u: 3, v: 3 });
    const fascia = sweep([[MOT.outer + 0.9, MOT.outerTop + 0.9], [MOT.outer + 0.9, MOT.outerTop - 1.3]], { u: 6, v: 6 });
    return { chords, posts, diag, walk, fascia };
  }, []);

  /** the V columns: from one plinth on the podium two raked steel pipes rise to neighbouring nodes of the ring's
   * bottom chord, with a cast base node and a pinned bearing under the ring */
  const vcols = useMemo(() => {
    const arm: Rod[] = [], foot: THREE.Matrix4[] = [], plinth: THREE.Matrix4[] = [], bearing: THREE.Matrix4[] = [], pin: THREE.Matrix4[] = [];
    COL_T.forEach((tc, j) => {
      const f = motAt(tc, MOT.colD, MOT.podium + 1.6);
      foot.push(new THREE.Matrix4().compose(new THREE.Vector3(...f), new THREE.Quaternion(), new THREE.Vector3(1.5, 1.2, 1.5)));
      plinth.push(frameMatrix(tc, MOT.colD, MOT.podium + 0.7, [6.0, 1.4, 5.0]), frameMatrix(tc, MOT.colD, MOT.podium + 1.45, [4.2, 0.15, 3.2]));
      bearing.push(frameMatrix(tc, MOT.colD, MOT.podium + 2.0, [2.6, 1.0, 0.18], 0, 0), frameMatrix(tc, MOT.colD - 0.6, MOT.podium + 2.0, [2.6, 1.0, 0.12]), frameMatrix(tc, MOT.colD + 0.6, MOT.podium + 2.0, [2.6, 1.0, 0.12]));
      for (const i of [2 * j, 2 * j + 1]) {
        const top = motAt(CABLE_T[i]!, MOT.outer + 0.4, MOT.outerBot - 1.6);
        arm.push({ a: f, b: top, r: 0.85 });
        // pin bearing under the ring: a top plate, two clevis plates either side and the pin through them
        bearing.push(frameMatrix(CABLE_T[i]!, MOT.outer + 0.4, MOT.outerBot - 0.75, [2.4, 0.3, 2.2]));
        for (const s of [-0.75, 0.75]) bearing.push(frameMatrix(CABLE_T[i]!, MOT.outer + 0.4, MOT.outerBot - 1.35, [0.16, 1.2, 1.9], 0, s));
        pin.push(frameMatrix(CABLE_T[i]!, MOT.outer + 0.4, MOT.outerBot - 1.5, [1.9, 0.3, 0.3], 0, 0).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)));
      }
    });
    return { arm, foot, plinth, bearing, pin };
  }, []);

  /** the membrane: panels between neighbouring upper cables, from the inner gutter to the outer ring, arched up by
   * their tension between the cables */
  const memGeo = useMemo(() => {
    const per = 10, around = MOT.N * per, rad = 16;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= around; j++) {
      const i = Math.floor(j / per), f = (j % per) / per;
      const ta = i >= MOT.N ? CABLE_T[0]! + TAU : CABLE_T[i]!, tb = i >= MOT.N ? nextT(0) + TAU : nextT(i);
      const t = ta + (tb - ta) * f;
      for (let k = 0; k <= rad; k++) {
        const d = MOT.inner - 0.6 + ((MOT.outer + 0.6 - (MOT.inner - 0.6)) * k) / rad;
        const y = cableTop(d) + 0.35 + 0.55 * Math.sin(Math.PI * f) * Math.sin(Math.PI * spanF(d));
        pos.push(...motAt(t, d, y));
        uv.push(j / per, 1 - k / rad);
      }
    }
    for (let j = 0; j < around; j++) for (let k = 0; k < rad; k++) {
      const a = j * (rad + 1) + k, b = a + rad + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, []);

  /** vomitories: the tunnel mouth, its floor, two side walls and their rails, on every other aisle of the lower two
   * tiers; a handrail up the middle of every other aisle */
  const voms = useMemo(() => {
    const mouth: THREE.Matrix4[] = [], wall: THREE.Matrix4[] = [], floor: THREE.Matrix4[] = [], rails: Rod[] = [];
    [0, 1].forEach((k) => {
      const T = TIERS[k]!;
      const r0 = VOM.rowFrom - 1, r1 = r0 + VOM.rows;
      const dA = T.d0 + r0 * T.depth, dB = T.d0 + r1 * T.depth, yA = T.y0 + r0 * T.rise, yB = T.y0 + r1 * T.rise;
      const ang = Math.atan2(yB - yA, dB - dA), len = Math.hypot(dB - dA, yB - yA);
      aisles(k).forEach((t, j) => {
        if (j % 2) return;
        mouth.push(frameMatrix(t, dB - 0.05, (yA + yB) / 2 - 0.2, [VOM.half * 2, yB - yA + 0.2, 0.3]));
        floor.push(frameMatrix(t, (dA + dB) / 2, yA - 0.05, [VOM.half * 2, 0.12, dB - dA]));
        for (const s of [-1, 1]) {
          wall.push(frameMatrix(t, (dA + dB) / 2, (yA + yB) / 2 + 0.25, [0.3, 1.2, len], -ang, s * (VOM.half + 0.15)));
          rails.push({ a: alongAt(t, dA, yA + 1.1, s * (VOM.half + 0.15)), b: alongAt(t, dB, yB + 1.1, s * (VOM.half + 0.15)), r: 0.05 });
        }
      });
    });
    TIERS.forEach((T, k) => aisles(k).forEach((t, j) => {
      if (k < 2 && j % 2 === 0) return;
      rails.push({ a: motAt(t, T.d0 + 0.2, T.y0 + 1.0), b: motAt(t, T.d0 + T.rows * T.depth, T.y0 + (T.rows - 1) * T.rise + 1.0), r: 0.04 });
    }));
    return { mouth, wall, floor, rails };
  }, []);

  /** stair cores against the back wall (concrete towers with slot windows) and four entrance ramps up to the podium */
  const outside = useMemo(() => {
    const ts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const j = (k * 4 + 2) % COL_T.length; return (COL_T[j]! + COL_T[j + 1]!) / 2; });
    const coreMats = ts.map((t) => frameMatrix(t, BACK_WALL + 4.2, (MOT.podium + 34) / 2, [7.5, 34 - MOT.podium, 6.4]));
    const capMats = ts.map((t) => frameMatrix(t, BACK_WALL + 4.2, 34.3, [8.0, 0.6, 7.0]));
    const slotMats: THREE.Matrix4[] = [];
    ts.forEach((t) => { for (let lv = 0; lv < 5; lv++) for (const s of [-2.2, 0, 2.2]) slotMats.push(frameMatrix(t, BACK_WALL + 7.45, 11 + lv * 4.6, [0.9, 3.0, 0.1], 0, s)); });
    const slab: THREE.Matrix4[] = [], parapet: THREE.Matrix4[] = [], piers: Rod[] = [];
    const d0 = MOT.podiumOut, d1 = MOT.podiumOut + 42, h = MOT.podium;
    RAMPS.forEach((t) => {
      const ang = Math.atan2(h, d1 - d0), len = Math.hypot(d1 - d0, h);
      slab.push(frameMatrix(t, (d0 + d1) / 2, h / 2 - 0.4, [12, 0.8, len], ang));
      for (const s of [-1, 1]) parapet.push(frameMatrix(t, (d0 + d1) / 2, h / 2 + 0.5, [0.3, 1.1, len], ang, s * 5.85));
      for (let k = 1; k < 5; k++) {
        const d = d0 + ((d1 - d0) * k) / 5, y = h * (1 - k / 5) - 0.8;
        for (const s of [-4, 4]) piers.push({ a: alongAt(t, d, 0, s), b: alongAt(t, d, y, s), r: 0.45 });
      }
    });
    return { coreMats, capMats, slotMats, slab, parapet, piers };
  }, []);

  /** section caps where the bowl is cut open */
  const caps = useMemo(() => {
    if (c <= 1e-4) return null;
    const out: THREE.BufferGeometry[] = [];
    for (const [a, sgn] of [[cutAt - c / 2, 1], [cutAt + c / 2, -1]] as [number, number][]) {
      const n = sgn > 0 ? [Math.sin(a), -Math.cos(a)] : [-Math.sin(a), Math.cos(a)];
      for (const poly of SECTION) {
        const pts2 = poly.map(([d, y]) => { const p = motAt(tAtAngle(a, d), d, y); return new THREE.Vector2(Math.hypot(p[0], p[2]), y); });
        const tris = THREE.ShapeUtils.triangulateShape(pts2, []);
        const pos: number[] = [];
        pts2.forEach((q) => pos.push(q.x * Math.cos(a) + n[0]! * 0.06, q.y, q.x * Math.sin(a) + n[1]! * 0.06));
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(pts2.flatMap((q) => [q.x / 8, q.y / 8]), 2));
        g.setIndex(tris.flat()); g.computeVertexNormals();
        out.push(g);
      }
    }
    return out;
  }, [c, cutAt]);

  const seatSet = showSeats ? seats() : null;
  const roofAll = spokes >= 1;
  return (
    <group ref={group}>
      {field && <MoteraField />}
      {grounds && <MoteraGrounds />}
      {/* the bowl */}
      <mesh geometry={geo.lower} material={m.tread} castShadow receiveShadow />
      <mesh geometry={geo.mid} material={m.tread} castShadow receiveShadow />
      <mesh geometry={geo.glass} material={m.glass} receiveShadow />
      <mesh geometry={geo.boxFloor} material={m.concrete} receiveShadow />
      <mesh geometry={geo.facade} material={m.facade} castShadow receiveShadow />
      <Inst geo={BOX} mat={m.concrete} mats={frame} />
      <mesh geometry={geo.soffit} material={m.concrete} receiveShadow />
      {geo.floors.map((g, i) => <mesh key={`f${i}`} geometry={g} material={m.deck} receiveShadow />)}
      <mesh geometry={geo.deck} material={m.deck} receiveShadow />
      <mesh geometry={geo.podiumWall} material={m.concrete} castShadow receiveShadow />
      <mesh geometry={geo.ads} material={m.ads} />
      {geo.rails.map((g, i) => <mesh key={i} geometry={g} material={m.rail} />)}
      {seatSet && <Inst geo={SEAT_GEO} mat={m.seat} mats={seatSet.mats} colors={seatSet.colors} />}
      {seatSet && <Inst geo={SEAT_STALK} mat={m.rail} mats={seatSet.mats} shadow={false} />}
      <Inst geo={BOX} mat={m.dark} mats={voms.mouth} shadow={false} />
      <Inst geo={BOX} mat={m.concrete} mats={voms.wall} />
      <Inst geo={BOX} mat={m.concrete} mats={voms.floor} />
      <Rods list={voms.rails} mat={m.rail} geo={CYL6} shadow={false} />
      {/* outside */}
      <Inst geo={BOX} mat={m.core} mats={outside.coreMats} />
      <Inst geo={BOX} mat={m.concrete} mats={outside.capMats} />
      <Inst geo={BOX} mat={m.glass} mats={outside.slotMats} shadow={false} />
      <Inst geo={BOX} mat={m.concrete} mats={outside.slab} />
      <Inst geo={BOX} mat={m.concrete} mats={outside.parapet} />
      <Rods list={outside.piers} mat={m.concrete} />
      {/* V columns and the outer compression ring */}
      <Rods list={vcols.arm} mat={m.column} />
      <Inst geo={SPHERE} mat={m.column} mats={vcols.foot} />
      <Inst geo={BOX} mat={m.concrete} mats={vcols.plinth} />
      <Inst geo={BOX} mat={m.galv} mats={vcols.bearing} />
      <Inst geo={CYL} mat={m.galv} mats={vcols.pin} />
      {outerR.chords.map((g, i) => <mesh key={`o${i}`} geometry={g} material={m.outer} castShadow receiveShadow />)}
      <Rods list={outerR.posts} mat={m.outer} />
      <Rods list={outerR.diag} mat={m.outer} />
      <mesh geometry={outerR.walk} material={m.galv} receiveShadow />
      <mesh geometry={outerR.fascia} material={m.outer} castShadow receiveShadow />
      {/* radial cables */}
      <Rods list={radial.cab} mat={m.cable} geo={CYL6} />
      <Rods list={radial.strut} mat={m.cable} geo={CYL6} />
      <Inst geo={BOX} mat={m.galv} mats={radial.clamp} />
      {membrane > 0.01 && <Rods list={radial.strip} mat={m.cable} geo={CYL6} />}
      {/* the inner tension ring, membrane and lights (once every spoke is strung) */}
      {roofAll && <>
        {innerR.bundles.map((g, i) => <mesh key={`i${i}`} geometry={g} material={m.inner} castShadow />)}
        <Rods list={innerR.flying} mat={m.inner} />
        <Inst geo={BOX} mat={m.galv} mats={innerR.bands} />
        <Rods list={innerR.brace} mat={m.inner} geo={CYL6} />
        <mesh geometry={innerR.gutter} material={m.outer} castShadow />
        <mesh geometry={memGeo} material={m.membrane} castShadow receiveShadow />
        <Inst geo={BOX} mat={m.ledBody} mats={innerR.body} shadow={false} />
        <Inst geo={BOX} mat={m.led} mats={innerR.face} shadow={false} />
        <Rods list={innerR.hang} mat={m.ledBody} geo={CYL6} shadow={false} />
      </>}
      {caps && caps.map((g, i) => <mesh key={`c${i}`} geometry={g} material={sectionMat()} receiveShadow />)}
    </group>
  );
};

export default {};
