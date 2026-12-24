// The Kailasa temple, Ellora Cave 16 (first made for v-20261225-71), in metres, modelled from the Wikipedia article,
// UNESCO's page and Commons photographs: a temple that was removed from the hill, not built. A basalt hill sloping
// down to the west; three trenches (north, south, east) cut straight down into it free a giant block, which is then
// carved from the top down: the shrine tower first, the court floor last. The finished court is about 82 x 46 m: from
// the west, a rock screen wall with the two-storey gateway (gopura), a stone bridge to the two-storey Nandi mandapa,
// a second bridge to the main temple; two dhvajastambha pillars (about 17 m) and two life-size elephants in the court;
// the main temple on its 7.5 m plinth whose frieze of elephants and lions seems to carry it, the pillared mandapa
// with porches and roof lions, the antarala with its sukanasa, the shrine (vimana) whose pyramidal Dravida tower of
// three stepped tiers, each with its parapet of miniature shrines (kutas, shalas, panjaras), ends 32.6 m above the
// court in an octagonal stupi and finial; five subsidiary shrines on the terrace; pillared cloister galleries cut into
// the three cliff walls (two storeys on the north). Dark basalt, lighter fresh-cut faces, chisel marks, rain streaks,
// lichen at the base, traces of white plaster, a dry grassy hilltop.
// Pure functions of their props (no clocks, no Math.random; seeded random only); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./stage";
import { finish } from "../materials";

const TAU = Math.PI * 2;
type P2 = [number, number];
const rnd = (s: string, i: number) => random(`kls${s}:${i}`);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the site's numbers (metres; court floor y = 0, the temple's axis along x, the gateway at -x = west) ----------

const CX0 = -41, CX1 = 41, CZ = 23; // the court
const SX0 = -47; // the screen wall's west face
const TW = 5; // trench width
const BX1 = CX1 - TW, BZ = CZ - TW; // the block between the trenches
const GD = 4.2; // gallery depth
/** the plinth (lower storey) of the main temple */
const PL = { x0: -17, x1: 30, z: 15, h: 7.5 };
const VIM = { x: 16, h: 7.6 };
const NANDI = { x: -28, h: 4.4 };
/** the river goddesses' shrine (middle z, half depth) against the north cliff, behind the shrine */
const RG = { x: 34, z: 20.6, hz: 2.2 };
const LMAX = 43;

/** one unit = 5 m on the stage (as Motera), so the whole hill fits the camera range and sky */
export const KS = 0.2;
export const ks = (p: V3): V3 => [p[0] * KS, p[1] * KS, p[2] * KS];
export const KailasaScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={KS}>{children}</group>;

/** the plateau's edge: beyond it the hill falls away in ledges (x0 is the screen wall's face) */
const RIM = { x0: SX0, x1: 52, z: 34 };
/** the hill top before any cut (metres): it slopes down from the back (east) to the front, a little higher along the
 * temple's axis than at the trench lines, uneven */
function plateau(x: number, z: number): number {
  const xc = Math.max(x, SX0);
  const zz = Math.min(1, (z / CZ) ** 2);
  return 22 + 0.205 * (Math.min(xc, 22) - SX0) + 0.06 * Math.max(0, xc - 22) - 4 * zz
    + 0.6 * (1.1 * Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13 + 0.4) + 0.5 * Math.sin(x * 0.27 + z * 0.19 + 2.1))
    + 0.22 * Math.sin(x * 1.7 + z * 0.9) * Math.sin(z * 1.3 - x * 0.4);
}
/** metres outside the plateau's (ragged) edge */
function edgeDist(x: number, z: number): number {
  const n = 2.2 * Math.sin(x * 0.13 + z * 0.07) + 1.4 * Math.sin(z * 0.21 - x * 0.05 + 1) + 0.8 * Math.sin((x + z) * 0.37);
  const dx = Math.max(RIM.x0 - x, x - RIM.x1, 0), dz = Math.max(Math.abs(z) - RIM.z, 0);
  return Math.hypot(dx, dz) - n;
}
/** the ground's height (metres): the plateau, its scarp of horizontal basalt ledges (about 4 m each, a steep riser
 * and a narrow tread), the plain at y = 0, and the forecourt cut down to the court floor in front of the screen wall */
export function kailasaHill(x: number, z: number): number {
  if (x < SX0 && Math.abs(z) < CZ) return 0;
  const top = plateau(x, z);
  const d = edgeDist(x, z);
  if (d <= 0) return top;
  const sc = top - 1.4 * d;
  if (sc <= 0) return 0;
  const LY = 4.2, k = sc / LY, i = Math.floor(k), fr = k - i;
  return Math.min(top, (i + smooth(0.62, 0.92, fr)) * LY);
}
const H = kailasaHill;

/** the height down to which the block is still rough at carve stage c (tower first: at 0.3 everything above the
 * shrine's wall cornice is finished; at 1 the court floor) */
export function carveLevel(c: number): number {
  const k = clamp01(c);
  return k <= 0.3 ? lerp(LMAX, 16.4, k / 0.3) : lerp(16.4, 0, (k - 0.3) / 0.7);
}

/** anchor points (metres; convert with `ks` inside a scaled set) */
export const KAILASA = {
  towerTop: [VIM.x, 32.6, 0] as V3,
  stupi: [VIM.x, 29, 0] as V3,
  tower: [VIM.x, 21, 0] as V3,
  shrine: [VIM.x, 11, 0] as V3,
  mandapa: [-4, 11, 0] as V3,
  mandapaRoof: [-4, 15.2, 0] as V3,
  bridge: [-20.3, 7.5, 0] as V3,
  bridgeGate: [-36.7, 7.5, 0] as V3,
  nandi: [NANDI.x, 10, 0] as V3,
  gopura: [-44, 8, 0] as V3,
  elephant: [-33, 2, 11.5] as V3,
  frieze: [6, 3, PL.z + 0.6] as V3,
  pillar: [-24.5, 9, 12] as V3,
  /** trench corners at the hill top and at the court floor: NW, NE, SE, SW */
  trenchTop: [[CX0, H(CX0, CZ), CZ], [CX1, H(CX1, CZ), CZ], [CX1, H(CX1, -CZ), -CZ], [CX0, H(CX0, -CZ), -CZ]] as V3[],
  trenchFloor: [[CX0, 0, CZ], [CX1, 0, CZ], [CX1, 0, -CZ], [CX0, 0, -CZ]] as V3[],
  court: { x0: CX0, x1: CX1, z: CZ, trench: TW },
  /** the whole set's size (metres) for framing: length, height, depth */
  size: [104, 36, 72] as V3,
  scale: KS,
};

// ---- textures -------------------------------------------------------------------------------------------------------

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
function blobs(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], r0: number, r1: number, a: number, W = 512, Hh = 512) {
  for (let i = 0; i < n; i++) {
    const x = rnd(seed + "x", i) * W, y = rnd(seed + "y", i) * Hh, r = r0 + rnd(seed + "r", i) * (r1 - r0);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const c = cols[Math.floor(rnd(seed + "c", i) * cols.length)]!;
    gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a; g.fillStyle = gr;
    for (const dx of [-W, 0, W]) for (const dy of [-Hh, 0, Hh]) { g.save(); g.translate(dx, dy); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  }
  g.globalAlpha = 1;
}
function grain(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], s0: number, s1: number, W = 512, Hh = 512) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(rnd(seed + "c", i) * cols.length)]!;
    const s = s0 + rnd(seed + "s", i) * (s1 - s0);
    g.fillRect(rnd(seed + "x", i) * W, rnd(seed + "y", i) * Hh, s, s);
  }
}
function chisel(g: CanvasRenderingContext2D, seed: string, a: number, W = 512, Hh = 512, sc = 1) {
  // rows of short gouges, the stroke direction changing panel by panel as the carvers moved along
  for (let y = 0; y < Hh; y += 8 * sc) {
    for (let x = 0; x < W; x += 6 * sc) {
      const k = Math.floor(x / 96) + Math.floor(y / 72) * 7;
      const dir = rnd(seed + "d", k) > 0.5 ? 1 : -1;
      const i = y * 97 + x;
      const jx = (rnd(seed + "j", i) - 0.5) * 4, jy = (rnd(seed + "k", i) - 0.5) * 3;
      g.strokeStyle = rnd(seed + "t", i) > 0.45 ? `rgba(25,20,16,${0.3 * a})` : `rgba(255,248,235,${0.2 * a})`;
      g.lineWidth = (1 + rnd(seed + "w", i) * 1.2) * sc;
      g.beginPath(); g.moveTo(x + jx, y + jy); g.lineTo(x + jx + 3.5 * dir * sc, y + jy + 6.5 * sc); g.stroke();
    }
  }
}
function streaks(g: CanvasRenderingContext2D, seed: string, n: number, a: number, fromTop = false, W = 512, Hh = 512) {
  for (let i = 0; i < n; i++) {
    const x = rnd(seed + "x", i) * W, y = fromTop ? rnd(seed + "y", i) * 40 : rnd(seed + "y", i) * Hh;
    const l = 60 + rnd(seed + "l", i) * (fromTop ? Hh : 260);
    const gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, `rgba(18,15,13,${a * (0.5 + rnd(seed + "a", i) * 0.5)})`); gr.addColorStop(1, "rgba(18,15,13,0)");
    g.fillStyle = gr;
    const w = 3 + rnd(seed + "w", i) * 14;
    g.fillRect(x, y, w, l);
    if (x + w > W) g.fillRect(x - W, y, w, l);
  }
}

type RockKind = "carved" | "plaster" | "cliff" | "cut" | "floor" | "plinth";
function rockTex(kind: RockKind) {
  return canvasTex(`rock-${kind}`, 512, 512, (g) => {
    const base = { carved: "#5f574f", plaster: "#615951", cliff: "#57504a", cut: "#867c71", floor: "#776d61", plinth: "#5b534b" }[kind];
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    blobs(g, kind + "m", 110, ["#463f39", "#71675c", "#524a43", "#7d7366", "#5d5148"], 18, 90, 0.22);
    if (kind === "cliff" || kind === "cut") {
      // lava-flow layering of the Deccan basalt
      for (let i = 0; i < 9; i++) {
        const y = rnd(kind + "ly", i) * 512, h = 6 + rnd(kind + "lh", i) * 30;
        g.fillStyle = rnd(kind + "lc", i) > 0.5 ? "rgba(30,24,20,0.13)" : "rgba(170,150,125,0.10)";
        g.fillRect(0, y, 512, h);
      }
      chisel(g, kind + "ch", kind === "cut" ? 1.25 : 1.1, 512, 512, kind === "cliff" ? 1.7 : 1);
    }
    if (kind === "floor") { chisel(g, "flch", 0.35); blobs(g, "fld", 40, ["#9a8b74", "#6a5e50"], 30, 110, 0.25); }
    grain(g, kind + "g", 9000, ["rgba(0,0,0,0.22)", "rgba(255,248,236,0.16)", "rgba(40,32,26,0.3)"], 0.7, 1.8);
    // vesicles: small gas holes in the basalt
    grain(g, kind + "v", 260, ["rgba(15,12,10,0.55)"], 1.5, 3.2);
    if (kind === "cliff") streaks(g, kind + "st", 30, 0.45, true);
    else if (kind !== "cut" && kind !== "floor") streaks(g, kind + "st", 40, 0.34, false);
    if (kind === "plaster") {
      // traces of the white lime plaster that once covered the temple
      blobs(g, "pl", 9, ["rgba(200,192,176,1)", "rgba(184,176,160,1)"], 26, 70, 0.32);
      grain(g, "plg", 1500, ["rgba(90,80,70,0.25)"], 0.8, 1.8);
    }
    if (kind === "carved" || kind === "plinth") blobs(g, kind + "li", 30, ["rgba(140,140,90,0.9)", "rgba(110,118,72,0.9)"], 4, 16, 0.25);
    if (kind === "plinth") {
      // vNorm: the bottom of the texture is the plinth's foot: wet dark band, lichen and algae
      const gr = g.createLinearGradient(0, 330, 0, 512);
      gr.addColorStop(0, "rgba(25,22,18,0)"); gr.addColorStop(1, "rgba(25,22,18,0.55)");
      g.fillStyle = gr; g.fillRect(0, 330, 512, 182);
      for (let i = 0; i < 500; i++) {
        g.globalAlpha = 0.35 + rnd("lca", i) * 0.4;
        g.fillStyle = rnd("lcc", i) > 0.6 ? "#9ea36a" : rnd("lcc", i) > 0.3 ? "#6f7a45" : "#c9c08e";
        g.beginPath(); g.arc(rnd("lcx", i) * 512, 400 + rnd("lcy", i) * 112, 1 + rnd("lcr", i) * 4, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
  });
}
function grassTex() {
  return canvasTex("kls-grass", 512, 512, (g) => {
    g.fillStyle = "#9c8756"; g.fillRect(0, 0, 512, 512);
    blobs(g, "gb", 70, ["#7f8448", "#b39d64", "#8a7450", "#6e7a40", "#a8955e"], 30, 110, 0.35);
    for (let i = 0; i < 14000; i++) {
      const x = rnd("gx", i) * 512, y = rnd("gy", i) * 512, l = 3 + rnd("gl", i) * 7;
      const c = rnd("gc", i);
      g.strokeStyle = c > 0.75 ? "rgba(214,196,140,0.55)" : c > 0.5 ? "rgba(110,118,62,0.5)" : c > 0.25 ? "rgba(90,70,45,0.4)" : "rgba(170,150,95,0.5)";
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd("gd", i) - 0.5) * 3, y - l); g.stroke();
    }
    grain(g, "gs", 220, ["#7c766e", "#9a948a", "#5c5650"], 2, 5); // stones
  });
}
function jaliTex() {
  return canvasTex("kls-jali", 256, 256, (g) => {
    g.fillStyle = "#5e564d"; g.fillRect(0, 0, 256, 256);
    grain(g, "jg", 1500, ["rgba(0,0,0,0.2)", "rgba(255,255,255,0.1)"], 1, 2, 256, 256);
    g.fillStyle = "#4a433c"; g.fillRect(14, 14, 228, 228);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      const cx = 32 + i * 38, cy = 32 + j * 38;
      g.fillStyle = "#0d0b0a";
      g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 14, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 14, cy); g.closePath(); g.fill();
      g.fillStyle = "rgba(200,185,160,0.35)"; g.fillRect(cx - 2, cy - 17, 4, 3);
    }
  });
}

// ---- materials ------------------------------------------------------------------------------------------------------

function rockMat(kind: RockKind, color = "#ffffff", rough = 0.93) {
  const map = rockTex(kind);
  return finish(new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: kind === "cut" || kind === "cliff" ? 2.2 : 1.2, color, roughness: rough }), "concrete");
}
function baseMats() {
  return {
    carved: rockMat("carved"),
    plaster: rockMat("plaster"),
    plinth: rockMat("plinth"),
    cliff: rockMat("cliff"),
    wall: (() => { const m = rockMat("cliff"); m.vertexColors = true; return m; })(),
    hill: (() => { const m = rockMat("cliff"); m.vertexColors = true; return m; })(),
    cut: rockMat("cut"),
    floor: rockMat("floor"),
    dark: new THREE.MeshStandardMaterial({ color: "#16130f", roughness: 1 }),
    jali: finish(new THREE.MeshStandardMaterial({ map: jaliTex(), roughness: 0.95 }), "concrete"),
    grass: finish(new THREE.MeshStandardMaterial({ map: grassTex(), vertexColors: true, roughness: 0.97 }), "clay"),
    tuft: finish(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, flatShading: true }), "clay"),
    boulder: finish(new THREE.MeshStandardMaterial({ map: rockTex("cliff"), color: "#ffffff", roughness: 0.95, flatShading: true }), "concrete"),
  };
}
type Mats = ReturnType<typeof baseMats>;
let _base: Mats | null = null;
const base = () => (_base ??= baseMats());

// ---- geometry helpers -----------------------------------------------------------------------------------------------

/** corners of a rectangle grown by d, clockwise seen from above (so every face turns outward) */
const rectCorners = (hx: number, hz: number) => (d: number): P2[] => [[hx + d, hz + d], [hx + d, -hz - d], [-hx - d, -hz - d], [-hx - d, hz + d]];
/** corners of a regular n-gon with apothem d */
const polyCorners = (n: number, phase = Math.PI / 8) => (d: number): P2[] => {
  const R = d / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, k) => { const a = phase - (k * TAU) / n; return [R * Math.cos(a), R * Math.sin(a)] as P2; });
};

/** sweep a (d, y) profile (d: outward offset, bottom to top) round a polygon: mouldings, walls, cornices, domes with
 * real curved profiles and hard corners. Hard turns in the profile (> 35 degrees) split the shading. */
function sweep(corners: (d: number) => P2[], prof: P2[], opts: { u?: number; v?: number; vNorm?: boolean; cap?: boolean } = {}) {
  const { u = 6, v = 6, vNorm = false, cap = false } = opts;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  // runs of smooth profile
  const runs: number[][] = [[0]];
  for (let j = 1; j < prof.length; j++) {
    runs[runs.length - 1]!.push(j);
    if (j < prof.length - 1) {
      const a = prof[j - 1]!, b = prof[j]!, c = prof[j + 1]!;
      const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
      let da = Math.abs(a2 - a1); if (da > Math.PI) da = TAU - da;
      if (da > 0.61) runs.push([j]);
    }
  }
  let total = 0;
  const along: number[] = [0];
  for (let j = 1; j < prof.length; j++) { total += Math.hypot(prof[j]![0] - prof[j - 1]![0], prof[j]![1] - prof[j - 1]![1]); along.push(total); }
  const n = corners(0).length;
  for (const run of runs) {
    for (let k = 0; k < n; k++) {
      const start = pos.length / 3;
      for (const j of run) {
        const [d, y] = prof[j]!;
        const cs = corners(d);
        const p0 = cs[k]!, p1 = cs[(k + 1) % n]!;
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const vv = vNorm ? along[j]! / Math.max(1e-6, total) : along[j]! / v;
        pos.push(p0[0], y, p0[1], p1[0], y, p1[1]);
        uv.push(-len / 2 / u, vv, len / 2 / u, vv);
      }
      for (let q = 0; q + 1 < run.length; q++) {
        const a = start + q * 2;
        idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
      }
    }
  }
  if (cap) {
    const [d, y] = prof[prof.length - 1]!;
    const cs = corners(d);
    const start = pos.length / 3;
    for (const c of cs) { pos.push(c[0], y, c[1]); uv.push(c[0] / u, c[1] / u); }
    for (let k = 1; k + 1 < n; k++) idx.push(start, start + k, start + k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const rectSweep = (hx: number, hz: number, prof: P2[], opts?: Parameters<typeof sweep>[2]) => sweep(rectCorners(hx, hz), prof, opts);

/** a round lathe (finials, lotus) */
const lathe = (pts: P2[], seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

/** a bar along x of length len with a (z, y) cross-section, bevelled */
function bar(cross: P2[], len: number, bevel = 0.05) {
  const sh = new THREE.Shape();
  cross.forEach(([z, y], i) => (i ? sh.lineTo(-z, y) : sh.moveTo(-z, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
  g.rotateY(Math.PI / 2);
  g.translate(-len / 2, 0, 0);
  scaleUV(g, 1 / 6);
  return g;
}
function scaleUV(g: THREE.BufferGeometry, s: number) {
  const a = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * s, a.getY(i) * s);
  a.needsUpdate = true;
  return g;
}
/** a quarter-ellipse cornice roll (kapota): (d, y) from the wall at y0 out by `out` and back to the wall at y1 */
function kapota(d0: number, y0: number, y1: number, out: number): P2[] {
  const pts: P2[] = [[d0, y0], [d0 + out * 0.8, y0 + 0.04], [d0 + out, y0 + (y1 - y0) * 0.18]];
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    pts.push([d0 + out * Math.cos(a), y0 + (y1 - y0) * (0.18 + 0.82 * Math.sin(a))]);
  }
  return pts;
}
/** a half-round moulding (kumuda) */
function kumuda(d0: number, y0: number, y1: number, out: number): P2[] {
  const pts: P2[] = [];
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI; pts.push([d0 + out * Math.cos(a), (y0 + y1) / 2 + ((y1 - y0) / 2) * Math.sin(a)]); }
  return pts;
}
const ni = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
function merge(list: THREE.BufferGeometry[]) {
  const keepColor = list.length > 0 && list.every((g) => !!g.getAttribute("color"));
  const parts = list.map((g) => {
    const x = ni(g);
    if (!x.getAttribute("uv")) x.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((x.getAttribute("position").count) * 2), 2));
    if (!x.getAttribute("normal")) x.computeVertexNormals();
    for (const k of Object.keys(x.attributes)) if (!["position", "normal", "uv", ...(keepColor ? ["color"] : [])].includes(k)) x.deleteAttribute(k);
    return x;
  });
  const m = mergeGeometries(parts, false);
  return m ?? new THREE.BufferGeometry();
}
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  return g.clone().applyMatrix4(m);
};

/** a heightfield on grid lines xs, zs; cells whose middle fails `keep` are left out */
function heightGrid(xs: number[], zs: number[], f: (x: number, z: number) => number, keep: (x: number, z: number) => boolean, us = 10, color?: (x: number, z: number, y: number) => [number, number, number], uvf?: (x: number, y: number, z: number) => P2) {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  const nx = xs.length, nz = zs.length;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = xs[i]!, z = zs[j]!, y = f(x, z);
    pos.push(x, y, z); if (uvf) uv.push(...uvf(x, y, z)); else uv.push(x / us, -z / us);
    if (color) col.push(...color(x, z, y));
  }
  for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) {
    if (!keep((xs[i]! + xs[i + 1]!) / 2, (zs[j]! + zs[j + 1]!) / 2)) continue;
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (color) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a vertical strip along a polyline (its face turns to dir x up) from bottom(x, z) up to top(x, z) */
function wallStrip(pts: P2[], top: (x: number, z: number) => number, bottom: (x: number, z: number) => number, us = 10) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i]!;
    if (i) s += Math.hypot(x - pts[i - 1]![0], z - pts[i - 1]![1]);
    const t = top(x, z), b = Math.min(t, bottom(x, z));
    pos.push(x, b, z, x, t, z);
    uv.push(s / us, b / us, s / us, t / us);
  }
  for (let i = 0; i + 1 < pts.length; i++) { const a = i * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** the colour of a cut basalt face at a height: lava-flow layers about 4 m thick with darker partings, a wet foot */
function layerTint(x: number, y: number): [number, number, number] {
  const fr = ((y + 0.6 * Math.sin(x * 0.05)) / 4.2) % 1;
  let k = 0.84 + 0.1 * Math.sin(y * 1.9 + 1) + 0.06 * Math.sin(y * 5.3 + x * 0.02);
  if (fr < 0.09) k *= 0.62; else if (fr > 0.75) k *= 1.08;
  if (y < 1.6) k *= 0.72 + 0.17 * y;
  k *= 0.92 + 0.08 * Math.sin(x * 0.7 + y * 0.1);
  return [k * 1.02, k, k * 0.97];
}
/** a wall strip cut in rows so its colour can follow the rock layers */
function wallRows(pts: P2[], top: (x: number, z: number) => number, bottom: (x: number, z: number) => number, us = 6, rowH = 0.7) {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  const rows = 64;
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i]!;
    if (i) s += Math.hypot(x - pts[i - 1]![0], z - pts[i - 1]![1]);
    const t = top(x, z), b = Math.min(t, bottom(x, z));
    const n = Math.min(rows, Math.max(1, Math.ceil((t - b) / rowH)));
    for (let r = 0; r <= rows; r++) {
      const y = lerp(b, t, Math.min(r, n) / n);
      pos.push(x, y, z);
      uv.push(s / us, y / us);
      const al = x + z, below = t - y;
      const seep = Math.pow(Math.max(0, Math.sin(al * 0.83 + 2.6 * Math.sin(al * 0.21))), 10) * (0.55 + 0.45 * Math.sin(al * 0.37)) * Math.exp(-below / 14);
      const c = layerTint(al, y), k = 1 - 0.5 * seep;
      col.push(c[0] * k, c[1] * k, c[2] * k * 1.02);
    }
  }
  const W = rows + 1;
  for (let i = 0; i + 1 < pts.length; i++) for (let r = 0; r < rows; r++) {
    const a = i * W + r, b2 = (i + 1) * W + r;
    idx.push(a, b2, b2 + 1, a, b2 + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const line = (a: P2, b: P2, step = 1.5): P2[] => {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  return Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)] as P2);
};
function gridLines(a: number, b: number, step: number, must: number[]) {
  const s = new Set<number>();
  for (let v = a; v < b + 1e-6; v += step) s.add(Math.round(v * 1000) / 1000);
  for (const m of must) if (m >= a && m <= b) s.add(m);
  return [...s].sort((p, q) => p - q);
}

// ---- the small carved parts (built once, repeated by instancing) --------------------------------------------------

/** a square pillar / pilaster, width 1, height 1: base, shaft, pot-and-foliage bulb, cushion capital, bracket */
const pillarGeo = () => rectSweep(0, 0, [
  [0.62, 0], [0.62, 0.07], [0.55, 0.09], [0.55, 0.12], [0.5, 0.13], [0.5, 0.52],
  ...kumuda(0.5, 0.54, 0.7, 0.12).slice(1), [0.42, 0.72], [0.42, 0.76], [0.56, 0.8], [0.6, 0.86], [0.56, 0.9], [0.5, 0.91], [0.72, 0.93], [0.72, 1],
], { u: 1, v: 1, cap: true });

/** a horseshoe arch window (kudu / gavaksha), 1 wide, 1.1 high, facing +z */
function kuduGeo() {
  const sh = new THREE.Shape();
  sh.moveTo(-0.42, 0); sh.lineTo(-0.42, 0.45);
  sh.absarc(0, 0.55, 0.45, Math.PI + 0.22, -0.22, true);
  sh.lineTo(0.42, 0.45); sh.lineTo(0.42, 0); sh.lineTo(-0.42, 0);
  // the shovel-head finial on top
  const top = new THREE.Shape();
  top.moveTo(-0.12, 0.96); top.quadraticCurveTo(0, 1.25, 0.12, 0.96); top.lineTo(-0.12, 0.96);
  const hole = new THREE.Path();
  hole.moveTo(-0.27, 0.06); hole.lineTo(-0.27, 0.48);
  hole.absarc(0, 0.55, 0.3, Math.PI + 0.24, -0.24, true);
  hole.lineTo(0.27, 0.06); hole.lineTo(-0.27, 0.06);
  sh.holes.push(hole);
  const g1 = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2, curveSegments: 10 });
  const g2 = new THREE.ExtrudeGeometry(top, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 6 });
  // a small face in the arch
  const face = new THREE.SphereGeometry(0.13, 8, 6); face.translate(0, 0.5, 0.02);
  return merge([g1, g2, face]);
}

/** a kuta: a square miniature shrine, base 1 wide, 1.35 high: moulded base, wall with pilaster lines, cornice, a
 * square dome and a round finial */
function kutaGeo() {
  const body = rectSweep(0, 0, [
    [0.48, 0], [0.48, 0.07], [0.42, 0.09], ...kumuda(0.42, 0.1, 0.2, 0.06).slice(1), [0.36, 0.22], [0.36, 0.52],
    ...kapota(0.36, 0.52, 0.62, 0.14).slice(1), [0.3, 0.64], [0.3, 0.68],
    // the square dome
    [0.5, 0.7], ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 1) / 8) * (Math.PI / 2); return [0.5 * Math.cos(a), 0.72 + 0.42 * Math.sin(a)] as P2; }),
  ], { u: 1, v: 1 });
  const fin = lathe([[0, 1.12], [0.09, 1.14], [0.06, 1.18], [0.11, 1.24], [0.07, 1.3], [0.02, 1.36], [0, 1.37]], 10);
  // a pilaster strip on each face and a kudu on the dome's face
  const parts = [body, fin];
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    for (const s of [-0.22, 0.22]) {
      const p = at(new THREE.BoxGeometry(0.07, 0.3, 0.04), 0, 0, 0);
      parts.push(at(p, Math.sin(a) * 0.37 + Math.cos(a) * s, 0.37, Math.cos(a) * 0.37 - Math.sin(a) * s, 1, 1, 1, a));
    }
    parts.push(at(kuduGeo(), Math.sin(a) * 0.43, 0.78, Math.cos(a) * 0.43, 0.32, 0.32, 0.4, a, -0.5));
  }
  return merge(parts);
}

/** a shala: an oblong miniature hall with a wagon-vault roof, 1 long (x), 0.5 deep, ~1.05 high, kudu gables */
function shalaGeo() {
  const body = rectSweep(0.35, 0.1, [[0.15, 0], [0.15, 0.08], [0.11, 0.1], [0.11, 0.44], ...kapota(0.11, 0.44, 0.54, 0.1).slice(1), [0.08, 0.56], [0.08, 0.58]], { u: 1, v: 1, cap: true });
  const cross: P2[] = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI - (i / 12) * Math.PI; cross.push([0.26 * Math.cos(a), 0.58 + 0.34 * Math.pow(Math.sin(a), 0.8)]); }
  const roof = bar(cross, 0.9, 0.02);
  scaleUV(roof, 6);
  const parts = [body, roof];
  for (const s of [-1, 1]) parts.push(at(kuduGeo(), s * 0.47, 0.56, 0, 0.44, 0.38, 0.4, (s * Math.PI) / 2));
  for (const x of [-0.3, 0, 0.3]) parts.push(at(lathe([[0, 0.9], [0.05, 0.92], [0.035, 0.98], [0.055, 1.02], [0, 1.08]], 8), x, 0, 0));
  // pilaster strips along the long faces
  for (const s of [-1, 1]) for (const x of [-0.36, -0.12, 0.12, 0.36]) parts.push(at(new THREE.BoxGeometry(0.06, 0.3, 0.04), x, 0.27, s * 0.22));
  return merge(parts);
}

/** a niche frame: two pilasters, lintel and a kudu crown round an opening 1 wide, 1.5 high (facing +z) */
function nicheGeo() {
  const p = pillarGeo();
  const parts = [at(p, -0.58, 0, 0, 0.16, 1.5, 0.16), at(p, 0.58, 0, 0, 0.16, 1.5, 0.16)];
  parts.push(bar([[0, 1.5], [0.18, 1.5], [0.22, 1.56], [0.18, 1.64], [0, 1.64]], 1.45, 0.02));
  parts.push(at(kuduGeo(), 0, 1.62, 0.04, 0.85, 0.7, 0.8));
  return merge(parts);
}
/** a standing deity figure in a niche, 1.3 high, facing +z */
function figureGeo() {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.CapsuleGeometry(0.17, 0.5, 4, 8); body.translate(0, 0.62, 0); body.scale(1, 1, 0.6); parts.push(body);
  const hip = new THREE.SphereGeometry(0.2, 8, 6); hip.scale(1.1, 0.8, 0.6); hip.translate(0, 0.42, 0); parts.push(hip);
  const head = new THREE.SphereGeometry(0.12, 10, 8); head.translate(0, 1.07, 0.02); parts.push(head);
  const crown = new THREE.ConeGeometry(0.1, 0.2, 8); crown.translate(0, 1.25, 0); parts.push(crown);
  for (const s of [-1, 1]) {
    const arm = new THREE.CylinderGeometry(0.05, 0.045, 0.5, 6); arm.rotateZ(s * 0.5); arm.translate(s * 0.28, 0.75, 0.03); parts.push(arm);
    const leg = new THREE.CylinderGeometry(0.075, 0.06, 0.42, 6); leg.translate(s * 0.09, 0.2, 0); parts.push(leg);
  }
  const halo = new THREE.TorusGeometry(0.2, 0.025, 4, 16); halo.translate(0, 1.07, -0.06); parts.push(halo);
  return merge(parts);
}

/** a tube lofted along a path in the yz plane (x is always across it): `ring(t, a)` gives the section's offset
 * (across, up) at arc fraction t and angle a; both ends capped */
function loft(pts: V3[], ring: (t: number, a: number) => P2, seg = 40, around = 20) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const S = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, P = curve.getPointAt(t), T = curve.getTangentAt(t);
    const U = new THREE.Vector3().crossVectors(T, S).normalize();
    const Sx = new THREE.Vector3().crossVectors(U, T).normalize();
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * TAU, [ox, oy] = ring(t, a);
      pos.push(P.x + Sx.x * ox + U.x * oy, P.y + Sx.y * ox + U.y * oy, P.z + Sx.z * ox + U.z * oy);
      uv.push(j / around, t * 4);
    }
  }
  const W = around + 1;
  for (let i = 0; i < seg; i++) for (let j = 0; j < around; j++) {
    const a = i * W + j, b = a + W;
    idx.push(a, a + 1, b + 1, a, b + 1, b);
  }
  // caps
  for (const [i, flip] of [[0, true], [seg, false]] as [number, boolean][]) {
    const c = pos.length / 3, P = curve.getPointAt(i / seg);
    pos.push(P.x, P.y, P.z); uv.push(0.5, 0.5);
    for (let j = 0; j < around; j++) { const a = i * W + j; if (flip) idx.push(c, a + 1, a); else idx.push(c, a, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a piecewise-linear table, smoothed */
const table = (pts: P2[]) => (t: number) => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [t0, v0] = pts[i]!, [t1, v1] = pts[i + 1]!;
    if (t <= t1) { const k = clamp01((t - t0) / (t1 - t0)); return lerp(v0, v1, k * k * (3 - 2 * k)); }
  }
  return pts[pts.length - 1]![1];
};
/** mirror a geometry across x = 0 keeping its faces outward */
function mirrorX(g: THREE.BufferGeometry) {
  const m = ni(g.clone());
  m.scale(-1, 1, 1);
  const p = m.getAttribute("position") as THREE.BufferAttribute, u = m.getAttribute("uv") as THREE.BufferAttribute | undefined;
  for (let i = 0; i < p.count; i += 3) {
    const x = p.getX(i + 1), y = p.getY(i + 1), z = p.getZ(i + 1);
    p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, x, y, z);
    if (u) { const a = u.getX(i + 1), b = u.getY(i + 1); u.setXY(i + 1, u.getX(i + 2), u.getY(i + 2)); u.setXY(i + 2, a, b); }
  }
  m.computeVertexNormals();
  return m;
}

/** an Indian elephant facing +z, about 1 high at the back, standing on y = 0: a lofted body with a sagging belly and
 * a ridge along the spine; a domed head with two bosses and a brow that runs down into a trunk tapering from a wide
 * base to a thin curled tip, with shallow wrinkles; small eyes with lids, a lower lip under the trunk; tusks from
 * sockets either side of the trunk; thin fan ears lying back against the head with a folded upper edge; columnar
 * legs with a knee bulge and three toenail ridges; a tail with a tuft. `broken`: the trunk snapped off at the lip, as
 * on the south court elephant today. `harness`: the court elephants' carved chest band, neck chain and bell */
function elephantGeo(broken = false, harness = false) {
  const parts: THREE.BufferGeometry[] = [];
  // body: rump (t 0) to shoulder (t 1)
  const bw = table([[0, 0.05], [0.12, 0.3], [0.3, 0.39], [0.6, 0.41], [0.82, 0.38], [1, 0.2]]);
  const bt = table([[0, 0.05], [0.12, 0.27], [0.3, 0.34], [0.6, 0.37], [0.82, 0.35], [1, 0.2]]);
  const bb = table([[0, 0.05], [0.12, 0.25], [0.3, 0.33], [0.55, 0.38], [0.82, 0.32], [1, 0.18]]);
  parts.push(loft([[0, 0.66, -0.68], [0, 0.68, -0.3], [0, 0.68, 0.1], [0, 0.72, 0.38], [0, 0.76, 0.52]], (t, a) => {
    const c = Math.cos(a), sn = Math.sin(a);
    const x = bw(t) * Math.sign(c) * Math.pow(Math.abs(c), 0.85);
    const y = sn >= 0 ? bt(t) * sn + 0.035 * Math.pow(sn, 14) * Math.min(1, t * 4) : bb(t) * sn;
    return [x, y];
  }, 36, 24));
  // head and trunk along one path: neck, skull, forehead, the trunk's base at the lip, down to the curled tip
  const path: V3[] = [[0, 0.8, 0.3], [0, 0.88, 0.5], [0, 0.86, 0.66], [0, 0.72, 0.8], [0, 0.56, 0.87], [0, 0.4, 0.9], [0, 0.22, 0.95], [0, 0.12, 1.0], [0, 0.06, 1.07], [0, 0.1, 1.13]];
  const hr = table([[0, 0.26], [0.12, 0.29], [0.24, 0.25], [0.36, 0.14], [0.45, 0.115], [0.7, 0.08], [0.86, 0.065], [1, 0.04]]);
  const usePath = broken ? path.slice(0, 5).concat([[0, 0.5, 0.88]]) : path;
  const tEnd = broken ? 0.42 : 1;
  parts.push(loft(usePath, (t0, a) => {
    const t = t0 * tEnd, r = hr(t) * (t > 0.36 ? 1 + 0.02 * Math.sin(t * 190) : 1);
    return [r * (t < 0.3 ? 1.0 : 0.95) * Math.cos(a), r * (t < 0.3 ? 1.08 : 1) * Math.sin(a)];
  }, broken ? 24 : 60, 18));
  if (broken) { const stump = new THREE.DodecahedronGeometry(0.1, 0); stump.scale(1, 0.6, 1); stump.translate(0, 0.5, 0.88); parts.push(stump); }
  for (const sx of [-1, 1]) {
    const dome = new THREE.SphereGeometry(0.15, 14, 10); dome.scale(1, 0.85, 0.95); dome.translate(sx * 0.1, 1.04, 0.6); parts.push(dome);
    // brow over each eye, the eye and its lid
    const brow = new THREE.SphereGeometry(1, 10, 6); brow.scale(0.05, 0.03, 0.09); brow.translate(sx * 0.215, 0.93, 0.68); parts.push(brow);
    const eye = new THREE.SphereGeometry(0.026, 8, 6); eye.translate(sx * 0.232, 0.885, 0.7); parts.push(eye);
    const lid = new THREE.TorusGeometry(0.03, 0.009, 4, 10); lid.rotateY(sx * 1.2); lid.translate(sx * 0.23, 0.885, 0.7); parts.push(lid);
    // tusk socket and tusk
    const sock = new THREE.SphereGeometry(0.06, 10, 8); sock.scale(0.9, 0.8, 1.1); sock.translate(sx * 0.11, 0.62, 0.84); parts.push(sock);
    const tr = table([[0, 0.04], [1, 0.012]]);
    parts.push(at(loft([[0, 0.62, 0.86], [0, 0.52, 0.97], [0, 0.53, 1.07], [0, 0.6, 1.13]], (t, a) => [tr(t) * Math.cos(a), tr(t) * Math.sin(a)], 14, 8), sx * 0.12, 0, 0));
    // the ear: a thin fan lying back against the side of the head, its upper edge folded over
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.16); sh.bezierCurveTo(-0.14, 0.24, -0.3, 0.2, -0.34, 0.06); sh.bezierCurveTo(-0.38, -0.08, -0.32, -0.26, -0.18, -0.32);
    sh.bezierCurveTo(-0.1, -0.35, -0.04, -0.26, -0.02, -0.14); sh.lineTo(0, 0.16);
    const ear = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 12 });
    ear.rotateY(-Math.PI / 2);
    const ep = ear.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < ep.count; i++) {
      const z = ep.getZ(i), y = ep.getY(i);
      const back = -z; // 0 at the attachment, 0.38 at the rim
      let dx = 0.12 * back * back + 0.03 * back;
      if (y > 0.1 && back > 0.06) dx += 0.05 * smooth(0.1, 0.2, y); // the folded upper edge
      ep.setX(i, ep.getX(i) - dx);
    }
    ear.computeVertexNormals();
    const left = at(ear, -0.255, 0.86, 0.52, 1.1, 1.1, 1.1, -0.12);
    parts.push(sx < 0 ? left : mirrorX(left));
    // legs: columnar with a knee bulge, a broad foot and three toenail ridges
    for (const zz of [-0.42, 0.3]) {
      const leg = lathe([[0, 0], [0.168, 0], [0.172, 0.03], [0.16, 0.07], [0.135, 0.15], [0.127, 0.24], [0.142, 0.3], [0.146, 0.34], [0.132, 0.4], [0.14, 0.5], [0.15, 0.56], [0.14, 0.6], [0, 0.61]], 14);
      leg.translate(sx * 0.2, 0, zz); parts.push(leg);
      for (const a of [-0.55, 0, 0.55]) {
        const nail = new THREE.SphereGeometry(0.04, 8, 6); nail.scale(1, 0.75, 0.5);
        nail.translate(sx * 0.2 + Math.sin(a) * 0.162, 0.035, zz + Math.cos(a) * 0.162); parts.push(nail);
      }
    }
  }
  // the lower lip under the trunk
  const lip = new THREE.SphereGeometry(1, 10, 6); lip.scale(0.07, 0.035, 0.07); lip.translate(0, 0.6, 0.78); parts.push(lip);
  // tail with a tuft
  const tl = table([[0, 0.028], [1, 0.012]]);
  parts.push(loft([[0, 0.9, -0.6], [0, 0.72, -0.7], [0, 0.5, -0.72], [0, 0.36, -0.7]], (t, a) => [tl(t) * Math.cos(a), tl(t) * Math.sin(a)], 12, 8));
  const tuft = new THREE.SphereGeometry(0.035, 8, 6); tuft.scale(1, 1.8, 1); tuft.translate(0, 0.33, -0.7); parts.push(tuft);
  if (harness) {
    // a carved chest band round the body, a chain of beads round the neck and a bell under it
    const band: THREE.Vector3[] = [];
    for (let j = 0; j < 24; j++) {
      const a = (j / 24) * TAU, c = Math.cos(a), sn = Math.sin(a);
      band.push(new THREE.Vector3(bw(0.68) * 1.02 * Math.sign(c) * Math.pow(Math.abs(c), 0.85), 0.68 + (sn >= 0 ? bt(0.68) * 1.02 : bb(0.68) * 1.02) * sn, 0.07));
    }
    parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(band, true), 48, 0.03, 6, true));
    for (let j = 0; j < 22; j++) {
      const a = (j / 22) * TAU;
      const bead = new THREE.SphereGeometry(0.025, 6, 4); bead.translate(0.25 * Math.cos(a), 0.78 + 0.27 * Math.sin(a), 0.4); parts.push(bead);
    }
    parts.push(lathe([[0, 0.38], [0.06, 0.4], [0.075, 0.46], [0.05, 0.5], [0.02, 0.52], [0, 0.53]], 12).translate(0, 0.05, 0.4));
  }
  return merge(parts);
}
/** a lion (vyala) facing +z, about 1 high, standing on y = 0 */
function lionGeo() {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.SphereGeometry(1, 12, 10); body.scale(0.26, 0.28, 0.5); body.translate(0, 0.55, -0.05); parts.push(body);
  const mane = new THREE.SphereGeometry(0.32, 12, 10); mane.scale(1, 1.05, 0.8); mane.translate(0, 0.82, 0.34); parts.push(mane);
  const face = new THREE.SphereGeometry(0.18, 10, 8); face.scale(1, 0.9, 1); face.translate(0, 0.8, 0.56); parts.push(face);
  const jaw = new THREE.SphereGeometry(0.1, 8, 6); jaw.translate(0, 0.66, 0.62); parts.push(jaw);
  for (const s of [-1, 1]) {
    const leg = new THREE.CylinderGeometry(0.08, 0.1, 0.45, 8); leg.translate(s * 0.15, 0.22, 0.3); parts.push(leg);
    const back = new THREE.SphereGeometry(1, 8, 6); back.scale(0.12, 0.22, 0.18); back.translate(s * 0.16, 0.25, -0.35); parts.push(back);
    const paw = new THREE.SphereGeometry(0.1, 8, 6); paw.scale(1, 0.6, 1.3); paw.translate(s * 0.15, 0.04, 0.36); parts.push(paw);
    const ear = new THREE.ConeGeometry(0.06, 0.12, 5); ear.translate(s * 0.15, 1.08, 0.4); parts.push(ear);
  }
  return merge(parts);
}

type Geos = ReturnType<typeof buildGeos>;
function buildGeos() {
  return {
    pillar: pillarGeo(), kudu: kuduGeo(), kuta: kutaGeo(), shala: shalaGeo(), niche: nicheGeo(), figure: figureGeo(),
    elephant: elephantGeo(), elephantCourt: elephantGeo(false, true), elephantBroken: elephantGeo(true, true), lion: lionGeo(),
    petal: (() => { const g = new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2); g.scale(0.55, 0.25, 1.0); g.translate(0, 0, 0.75); return g; })(),
    roofPanel: rectSweep(0.38, 0.38, [[0.12, 0], [0.12, 0.06], [0.06, 0.1], [0.06, 0.16], [0, 0.2]], { u: 1, v: 1, cap: true }), panel: new THREE.PlaneGeometry(1, 1),
    tuft: (() => { const g = new THREE.ConeGeometry(0.3, 0.55, 5, 1); g.translate(0, 0.27, 0); return g; })(),
    shrub: (() => merge([new THREE.IcosahedronGeometry(1, 1), at(new THREE.IcosahedronGeometry(0.75, 1), 0.7, 0.2, 0.3), at(new THREE.IcosahedronGeometry(0.6, 1), -0.6, 0.1, -0.4)]))(),
    boulder: new THREE.DodecahedronGeometry(1, 0),
  };
}
let _geos: Geos | null = null;
const geos = () => (_geos ??= buildGeos());

// ---- instancing -----------------------------------------------------------------------------------------------------

const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, mats, colors, shadow = true }) => {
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
  return <instancedMesh key={mats.length} ref={ref} args={[geo, mat, mats.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const M = (x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));

/** the four faces of a rectangle: outward angle (local +z turned to it), middle, half length, along-vector */
function faces(cx: number, cz: number, hx: number, hz: number) {
  return [
    { ry: 0, x: cx, z: cz + hz, half: hx, ax: 1, az: 0, side: "s+z" },
    { ry: Math.PI / 2, x: cx + hx, z: cz, half: hz, ax: 0, az: -1, side: "s+x" },
    { ry: Math.PI, x: cx, z: cz - hz, half: hx, ax: -1, az: 0, side: "s-z" },
    { ry: -Math.PI / 2, x: cx - hx, z: cz, half: hz, ax: 0, az: 1, side: "s-x" },
  ];
}

/** every repeated part of the finished temple, as lists of matrices */
type Lists = Record<"pillar" | "pillarPl" | "kudu" | "kuta" | "shala" | "niche" | "panel" | "figure" | "jali" | "elephant" | "elephantCourt" | "elephantBroken" | "lion" | "roofPanel" | "petal", THREE.Matrix4[]>;
function buildLists(): Lists {
  const L: Lists = { pillar: [], pillarPl: [], kudu: [], kuta: [], shala: [], niche: [], panel: [], figure: [], jali: [], elephant: [], elephantCourt: [], elephantBroken: [], lion: [], roofPanel: [], petal: [] };
  /** a parapet (hara) of miniature shrines on a tier's top: kutas at the corners, a shala in the middle of each side,
   * panjaras between */
  const hara = (cx: number, cz: number, hx: number, hz: number, y: number, s: number) => {
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]] as P2[]) L.kuta.push(M(cx + sx * (hx - s * 0.5), y, cz + sz * (hz - s * 0.5), s, s, s));
    for (const f of faces(cx, cz, hx - s * 0.32, hz - s * 0.32)) {
      const shL = Math.min(f.half * 0.75, s * 2.3);
      L.shala.push(M(f.x, y, f.z, shL, s * 0.95, s * 0.95, f.ry));
      const room = f.half - s - shL / 2;
      if (room > s * 0.9) for (const k of [-1, 1]) {
        const off = shL / 2 + room / 2;
        L.kuta.push(M(f.x + f.ax * k * off, y, f.z + f.az * k * off, s * 0.7, s * 0.78, s * 0.7, f.ry));
      }
    }
  };
  /** kudus along a cornice */
  const kudus = (cx: number, cz: number, hx: number, hz: number, y: number, s: number, skip?: (side: string) => boolean) => {
    for (const f of faces(cx, cz, hx, hz)) {
      if (skip?.(f.side)) continue;
      const n = Math.max(1, Math.floor((f.half * 2) / (s * 1.9)));
      for (let i = 0; i < n; i++) {
        const o = -f.half + ((i + 0.5) * f.half * 2) / n;
        L.kudu.push(M(f.x + f.ax * o, y, f.z + f.az * o, s, s, s, f.ry));
      }
    }
  };
  /** pilasters along a wall, niches (with figures) at the given along-positions, jali windows elsewhere */
  const wall = (f: ReturnType<typeof faces>[number], y0: number, h: number, w: number, step: number, niches: number[], nicheS: number, jalis: number[] = [], skip: [number, number][] = []) => {
    const n = Math.max(1, Math.round((f.half * 2) / step));
    for (let i = 0; i <= n; i++) {
      const o = -f.half + (i * f.half * 2) / n;
      if (skip.some(([a, b]) => o > a && o < b)) continue;
      if (niches.some((c) => Math.abs(o - c) < nicheS * 0.75) || jalis.some((c) => Math.abs(o - c) < nicheS * 0.55)) continue;
      L.pillarPl.push(M(f.x + f.ax * o + Math.sin(f.ry) * w * 0.14, y0, f.z + f.az * o + Math.cos(f.ry) * w * 0.14, w, h, w * 0.55, f.ry));
    }
    for (const c of niches) {
      const px = f.x + f.ax * c, pz = f.z + f.az * c;
      const nx = Math.sin(f.ry), nz = Math.cos(f.ry);
      const yb = y0 + h * 0.12;
      L.niche.push(M(px + nx * 0.02, yb, pz + nz * 0.02, nicheS, nicheS, nicheS, f.ry));
      L.panel.push(M(px + nx * 0.03, yb + nicheS * 0.75, pz + nz * 0.03, nicheS, nicheS * 1.5, 1, f.ry));
      L.figure.push(M(px + nx * 0.12 * nicheS, yb + 0.02, pz + nz * 0.12 * nicheS, nicheS * 1.05, nicheS * 1.05, nicheS * 1.05, f.ry));
    }
    for (const c of jalis) {
      const px = f.x + f.ax * c, pz = f.z + f.az * c;
      const nx = Math.sin(f.ry), nz = Math.cos(f.ry);
      L.jali.push(M(px + nx * 0.03, y0 + h * 0.5, pz + nz * 0.03, nicheS * 1.1, nicheS * 1.3, 1, f.ry));
    }
  };

  // -- the main temple: plinth frieze of elephants and lions carrying it
  const pcx = (PL.x0 + PL.x1) / 2, phx = (PL.x1 - PL.x0) / 2;
  for (const f of faces(pcx, 0, phx, PL.z)) {
    const n = Math.round((f.half * 2) / 3.3);
    for (let i = 0; i < n; i++) {
      const o = -f.half + ((i + 0.5) * f.half * 2) / n;
      if (f.side === "s-x" && Math.abs(o) < 4.5) continue; // the bridge and porch
      if ((f.side === "s+z" || f.side === "s-z") && Math.abs(f.x + f.ax * o - -4) < 3.2) continue; // the side porches' stairs
      const nx = Math.sin(f.ry), nz = Math.cos(f.ry);
      const px = f.x + f.ax * o + nx * 0.05, pz = f.z + f.az * o + nz * 0.05;
      if (i % 2 === 1) L.lion.push(M(px - nx * 1.0, 1.1, pz - nz * 1.0, 3.0, 3.0, 3.0, f.ry));
      else L.elephant.push(M(px - nx * 1.75, 1.1, pz - nz * 1.75, 3.3, 3.3, 3.0, f.ry));
    }
  }
  // the plinth's upper band: kudus under its cornice
  kudus(pcx, 0, phx + 0.35, PL.z + 0.35, 6.45, 0.75);

  // -- the mandapa (x -13..5, z +-9) on the terrace: pilasters, jali windows, niches; the roof parapet
  const mcx = -4, mh = 9;
  for (const f of faces(mcx, 0, mh, mh)) {
    if (f.side === "s+x") continue; // the antarala
    if (f.side === "s-x") { wall(f, 8, 6.2, 0.55, 2.2, [-5.5, 5.5], 1.7, [], [[-3.5, 3.5]]); continue; }
    wall(f, 8, 6.2, 0.55, 2.2, [-7.3, 7.3], 1.7, [-5.0, 5.0], [[-3, 3]]);
  }
  kudus(mcx, 0, mh, mh, 14.2, 0.6, (s) => s === "s+x");
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]] as P2[]) L.kuta.push(M(mcx + sx * 8.4, 15.2, sz * 8.4, 1.3, 1.3, 1.3));
  for (const f of faces(mcx, 0, 8.4, 8.4)) for (const o of [-4.2, 0, 4.2]) {
    if (f.side === "s+x") continue;
    if (o === 0) L.shala.push(M(f.x, 15.2, f.z, 2.6, 1.2, 1.2, f.ry));
    else L.kuta.push(M(f.x + f.ax * o, 15.2, f.z + f.az * o, 0.9, 1.0, 0.9, f.ry));
  }
  // the roof's four lions round the central lotus
  for (const [dx, dz, ry] of [[3.2, 0, Math.PI / 2], [-3.2, 0, -Math.PI / 2], [0, 3.2, 0], [0, -3.2, Math.PI]] as [number, number, number][]) L.lion.push(M(mcx + dx, 15.7, dz, 2.6, 2.6, 2.6, ry));
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; L.petal.push(new THREE.Matrix4().compose(new THREE.Vector3(mcx + 1.5 * Math.cos(a), 15.75, 1.5 * Math.sin(a)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a + Math.PI / 2, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, 0))), new THREE.Vector3(1, 1, 1))); }
  for (const f of faces(mcx, 0, 8.4, 8.4)) for (const o of [-6.3, -2.1, 2.1, 6.3]) { if (f.side === "s+x") continue; L.kuta.push(M(f.x + f.ax * o, 15.2, f.z + f.az * o, 0.75, 0.8, 0.75, f.ry)); }
  // the roof's coffer panels over the 16 bays of the hall
  for (const dx of [-6.8, -3.4, 3.4, 6.8]) for (const z of [-6.8, -3.4, 3.4, 6.8]) if (Math.abs(dx) > 4.9 || Math.abs(z) > 4.9) L.roofPanel.push(M(mcx + dx, 15.2, z, 2.2, 1, 2.2));
  // porches: pillars (west porch at x -17..-13, side porches at x -6.3..-1.3, z +-9..12.6)
  for (const z of [-2.9, 2.9]) for (const x of [-16.4, -14.4]) L.pillar.push(M(x, 7.5, z, 0.75, 5.9, 0.75));
  for (const s of [-1, 1]) for (const x of [-6.0, -2.0]) for (const z of [10.2, 12.2]) L.pillar.push(M(x, 7.5, s * z, 0.7, 5.9, 0.7));
  // inside the mandapa: its 16 pillars (seen through the porches)
  for (const x of [-10.5, -6.5, -1.5, 2.5]) for (const z of [-6, -2, 2, 6]) L.pillar.push(M(x, 7.5, z, 0.9, 6.8, 0.9));

  // -- the shrine (vimana): walls with niches and pilasters, then three tiers with their haras, kudus on each cornice
  const vx = VIM.x;
  for (const f of faces(vx, 0, VIM.h, VIM.h)) {
    if (f.side === "s-x") continue;
    wall(f, 8.1, 7.2, 0.6, 1.9, [-5, 0, 5], 1.9, [-2.5, 2.5]);
  }
  kudus(vx, 0, VIM.h + 0.05, VIM.h + 0.05, 15.4, 0.75, (s) => s === "s-x");
  // four receding storeys: the shrine's walls, then three talas, each with its parapet of kutas, shalas and panjaras
  hara(vx, 0, 7.9, 7.9, 16.4, 2.0);
  for (const f of faces(vx, 0, 5.5, 5.5)) wall(f, 16.5, 2.8, 0.42, 1.5, [0], 1.3, [-2.6, 2.6]);
  kudus(vx, 0, 5.6, 5.6, 19.35, 0.55);
  hara(vx, 0, 5.65, 5.65, 20.0, 1.55);
  for (const f of faces(vx, 0, 4.3, 4.3)) wall(f, 20.1, 2.5, 0.36, 1.25, [0], 1.05, [-2.1, 2.1]);
  kudus(vx, 0, 4.4, 4.4, 22.65, 0.48);
  hara(vx, 0, 4.4, 4.4, 23.3, 1.25);
  for (const f of faces(vx, 0, 3.2, 3.2)) wall(f, 23.4, 2.0, 0.3, 1.0, [0], 0.85);
  kudus(vx, 0, 3.28, 3.28, 25.5, 0.4);
  hara(vx, 0, 3.3, 3.3, 26.0, 0.95);
  // the four great nasikas (kudus) on the stupi
  for (const f of faces(vx, 0, 2.25, 2.25)) L.kudu.push(M(f.x, 27.55, f.z, 1.35, 1.45, 1.0, f.ry));
  // the sukanasa: a big shala on the antarala roof whose gable faces the mandapa
  L.shala.push(M(6.3, 14.4, 0, 4.2, 4.6, 7.0, 0));

  // -- the five subsidiary shrines on the terrace
  for (const [x, z] of [[9.5, 12.2], [9.5, -12.2], [26.6, 11.8], [26.6, -11.8], [27.4, 0]] as P2[]) {
    L.kuta.push(M(x, 7.5, z, 4.0, 4.6, 4.0));
    for (const f of faces(x, z, 1.46, 1.46)) wall(f, 7.95, 1.9, 0.22, 0.95, [0], 0.85);
  }
  // the river goddesses' shrine against the north cliff: Ganga, Yamuna and Saraswati in three niches
  for (const o of [-2.8, 0, 2.8]) {
    const f = { ry: Math.PI, x: RG.x - o, z: RG.z - RG.hz - 0.05, half: 0, ax: -1, az: 0, side: "rg" };
    L.niche.push(M(f.x, 1.9, f.z, 1.8, 1.8, 1.8, Math.PI));
    L.panel.push(M(f.x, 1.9 + 1.8 * 0.75, f.z - 0.01, 1.8, 2.7, 1, Math.PI));
    L.figure.push(M(f.x, 1.95, f.z - 0.25, 1.9, 1.9, 1.9, Math.PI));
  }
  for (const k of [-1, 1]) L.pillar.push(M(RG.x + k * 4.6, 1.5, RG.z - RG.hz - 0.4, 0.6, 5.1, 0.6));
  for (const dx of [-3.6, -1.2, 1.2, 3.6]) L.kuta.push(M(RG.x + dx, 7.9, RG.z - RG.hz + 0.6, 1.1, 1.15, 1.1, Math.PI));
  // the terrace parapet's small kutas
  for (const f of faces(pcx, 0, phx - 0.4, PL.z - 0.4)) {
    const n = Math.round((f.half * 2) / 4.2);
    for (let i = 0; i <= n; i++) {
      const o = -f.half + (i * f.half * 2) / n;
      if (f.side === "s-x" && Math.abs(o) < 4) continue;
      if ((f.side === "s+z" || f.side === "s-z") && (Math.abs(f.x + f.ax * o - -4) < 3.4 || Math.abs(f.x + f.ax * o - 9.5) < 2.6 || Math.abs(f.x + f.ax * o - 26.6) < 2.6)) continue;
      if (f.side === "s+x" && Math.abs(o) < 2.6) continue;
      L.kuta.push(M(f.x + f.ax * o, 8.5, f.z + f.az * o, 0.8, 0.85, 0.8, f.ry));
    }
  }

  // -- the Nandi mandapa: niches and pilasters below, jali windows above, its hara
  const nx0 = NANDI.x, nh = NANDI.h;
  for (const f of faces(nx0, 0, nh, nh)) {
    const end = f.side === "s+x" || f.side === "s-x";
    wall(f, 1.3, 4.6, 0.5, 1.8, end ? [] : [-2.1, 2.1], 1.5, [], end ? [[-2.2, 2.2]] : []);
  }
  for (const f of faces(nx0, 0, nh - 0.4, nh - 0.4)) {
    const end = f.side === "s+x" || f.side === "s-x";
    wall(f, 7.6, 4.8, 0.45, 1.6, end ? [] : [0], 1.3, end ? [] : [-2.3, 2.3], end ? [[-1.6, 1.6]] : []);
  }
  kudus(nx0, 0, nh - 0.35, nh - 0.35, 12.5, 0.55);
  hara(nx0, 0, nh - 0.2, nh - 0.2, 13.5, 1.35);

  // -- gopura and screen wall: niches with guardians and pilasters on both faces; hara on the gopura
  for (const xFace of [-41, -47]) {
    const ry = xFace === -41 ? Math.PI / 2 : -Math.PI / 2;
    const ax = 0, az = xFace === -41 ? -1 : 1;
    const f = { ry, x: xFace + (xFace === -41 ? 0.6 : -0.6), z: 0, half: 6, ax, az, side: "g" };
    wall(f, 0.7, 6.0, 0.6, 2.0, [-3.8, 3.8], 1.9, [], [[-2.4, 2.4]]);
    const fu = { ...f, x: xFace + (xFace === -41 ? 0.0 : 0.0) };
    wall({ ...fu, half: 5.4 }, 8.2, 4.0, 0.45, 1.8, [-2.6, 2.6], 1.4, [0]);
    for (const zs of [-1, 1]) {
      const fw = { ry, x: xFace, z: zs * 14.5, half: 8.5, ax, az, side: "w" };
      wall(fw, 0.8, 10.6, 0.55, 2.4, [-4.2, 0, 4.2], 2.9);
    }
  }
  hara(-44, 0, 3.0, 5.4, 13.0, 1.6);
  for (const zs of [-1, 1]) for (let k = 0; k < 6; k++) L.kuta.push(M(-44, 13.0, zs * (8.0 + k * 2.75), 1.1, 1.15, 1.1, Math.PI / 2));

  // -- the court: two life-size elephants
  // (pose as the video's beats use it: on a 0.9 m pedestal, 3.6 m, turned to face the temple; the south one's trunk broken)
  L.elephantCourt.push(M(-33, 0.9, 11.5, 3.6, 3.6, 3.6, Math.PI / 2 + 0.12));
  L.elephantBroken.push(M(-33, 0.9, -11.5, 3.6, 3.6, 3.6, Math.PI / 2 - 0.12));

  // -- the cloisters: pillars and sculpture panels cut into the cliffs
  for (const g of galleries()) {
    const c = Math.cos(g.ry), s = Math.sin(g.ry);
    const toW = (lx: number, ly: number, lz: number): V3 => [g.x + lx * c + lz * s, ly, g.z - lx * s + lz * c];
    const n = Math.floor(g.len / 3.4);
    for (let i = 0; i < n; i++) {
      const lx = -g.len / 2 + (i + 0.5) * (g.len / n);
      for (const [y0, h] of g.storeys) { const p = toW(lx, y0, -0.75); L.pillar.push(M(p[0], p[1], p[2], 0.75, h, 0.75, g.ry)); }
      if (i % 2 === 0) {
        for (const [y0] of g.storeys) {
          const p = toW(lx + g.len / n / 2, y0 + 0.3, -GD + 0.05);
          L.niche.push(M(p[0], p[1], p[2], 2.4, 2.3, 1.2, g.ry));
          const q = toW(lx + g.len / n / 2, y0 + 0.3 + 2.3 * 0.75, -GD + 0.06);
          L.panel.push(M(q[0], q[1], q[2], 2.4, 3.45, 1, g.ry));
          const r = toW(lx + g.len / n / 2, y0 + 0.32, -GD + 0.3);
          L.figure.push(M(r[0], r[1], r[2], 2.3, 2.3, 2.3, g.ry));
        }
      }
    }
  }
  return L;
}

/** the three cloister galleries: middle of their cliff face, outward angle (local +z = toward the court), length, storeys */
function galleries() {
  return [
    { x: 0, z: CZ, ry: Math.PI, len: CX1 - CX0, top: 12.8, storeys: [[0.8, 5.3], [6.9, 5.1]] as [number, number][] },
    { x: 0, z: -CZ, ry: 0, len: CX1 - CX0, top: 6.4, storeys: [[0.8, 5.6]] as [number, number][] },
    { x: CX1, z: 0, ry: -Math.PI / 2, len: 2 * CZ, top: 6.4, storeys: [[0.8, 5.6]] as [number, number][] },
  ];
}
let _lists: Lists | null = null;
const lists = () => (_lists ??= buildLists());

// ---- the big carved masses (built once) -----------------------------------------------------------------------------

function buildMasses() {
  const carved: THREE.BufferGeometry[] = [], plaster: THREE.BufferGeometry[] = [], plinth: THREE.BufferGeometry[] = [], dark: THREE.BufferGeometry[] = [];
  const pcx = (PL.x0 + PL.x1) / 2, phx = (PL.x1 - PL.x0) / 2;
  // the plinth: base steps, the recessed frieze band, pattika, kumuda, kapota; flat terrace on top
  plinth.push(at(rectSweep(phx - 0.6, PL.z - 0.6, [
    [1.4, 0], [1.4, 0.45], [1.1, 0.5], [1.1, 0.9], [0.7, 0.95], [0.7, 1.1], [0.0, 1.12], [0.0, 5.0], [0.35, 5.02], [0.35, 5.45],
    ...kumuda(0.3, 5.5, 6.3, 0.45), [0.25, 6.34], [0.25, 6.55], ...kapota(0.25, 6.55, 7.4, 0.85).slice(1), [0.2, 7.5], [0.0, 7.5],
  ], { vNorm: true, cap: true }), pcx, 0, 0));
  // a low parapet wall round the terrace
  carved.push(at(rectSweep(phx - 0.9, PL.z - 0.9, [[0, 0], [0, 0.9], [0.12, 0.95], [0.12, 1.05], [-0.35, 1.05], [-0.35, 0]], { u: 4, v: 4 }), pcx, 7.5, 0));
  // the mandapa: moulded base, walls, cornice, roof slab with a parapet ring
  carved.push(at(rectSweep(8.6, 8.6, [[0.6, 0], [0.6, 0.35], [0.4, 0.4], ...kumuda(0.4, 0.4, 0.75, 0.15).slice(1), [0.4, 0.8], [0.4, 6.6], ...kapota(0.4, 6.6, 7.3, 0.8).slice(1), [0.5, 7.32], [0.5, 7.7]], { cap: true }), -4, 7.5, 0));
  // the roof's parapet wall and its stepped middle
  carved.push(at(rectSweep(8.7, 8.7, [[0, 0], [0, 0.8], [0.1, 0.85], [0.1, 0.95], [-0.4, 0.95], [-0.4, 0]], { u: 4, v: 4 }), -4, 15.2, 0));
  carved.push(at(rectSweep(4.6, 4.6, [[0.4, 0], [0.4, 0.25], [0.2, 0.3], [0.2, 0.45], [0, 0.5]], { cap: true }), -4, 15.2, 0));
  // the lotus on the roof
  carved.push(at(lathe(Array.from({ length: 14 }, (_, i) => { const t = i / 13; return [1.1 * Math.sin(t * Math.PI * 0.8) * (1 + 0.08 * Math.cos(t * 40)), 0.7 * t] as P2; }), 24), -4, 15.7, 0));
  // the porches: floor steps, roofs with cornices
  carved.push(at(rectSweep(1.7, 3.3, [[0.3, 0], [0.3, 0.5], [0, 0.55], [0, 1.0], ...kapota(0, 1.0, 1.6, 0.6).slice(1), [0, 1.8]], { cap: true }), -15.2, 13.4, 0));
  for (const s of [-1, 1]) {
    carved.push(at(rectSweep(2.2, 1.6, [[0.3, 0], [0.3, 0.5], [0, 0.55], [0, 1.0], ...kapota(0, 1.0, 1.6, 0.6).slice(1), [0, 1.8]], { cap: true }), -4, 13.4, s * 11.2));
    // the porch stairs down to the court
    for (let k = 0; k < 10; k++) carved.push(at(rectSweep(1.5, 0.3, [[0, 0], [0, 0.75]], { cap: true }), -4, 0, s * (PL.z + 0.4 + (9 - k) * 0.6), 1, k + 1, 1));
    dark.push(at(new THREE.PlaneGeometry(2.6, 4.6), -4, 10.2, s * 9.03, 1, 1, 1, s > 0 ? 0 : Math.PI));
  }
  dark.push(at(new THREE.PlaneGeometry(4.2, 5.2), -13.03, 10.4, 0, 1, 1, 1, -Math.PI / 2));
  // the antarala
  carved.push(at(rectSweep(1.4, 4.6, [[0.4, 0], [0.4, 0.6], [0, 0.65], [0, 6.6], ...kapota(0, 6.6, 7.2, 0.6).slice(1), [0, 7.3]], { cap: true }), 6.6, 7.5, 0));
  // the vimana: walls, then three stepped tiers, the octagonal neck and stupi
  const vx = VIM.x;
  carved.push(at(rectSweep(VIM.h - 0.6, VIM.h - 0.6, [[1.0, 0], [1.0, 0.3], [0.75, 0.35], ...kumuda(0.75, 0.35, 0.8, 0.2).slice(1), [0.6, 0.85], [0.6, 7.2], ...kapota(0.6, 7.2, 8.1, 0.85).slice(1), [0.4, 8.15], [0.4, 8.9]], { cap: true }), vx, 7.5, 0));
  const tala = (h: number, y: number, wallH: number, kap: number) => plaster.push(at(rectSweep(h - 0.6, h - 0.6, [[0.9, 0], [0.6, 0.05], [0.6, wallH], ...kapota(0.6, wallH, wallH + kap, 0.55).slice(1), [0.3, wallH + kap + 0.05], [0.3, wallH + kap + 0.1]], { cap: true }), vx, y, 0));
  tala(5.5, 16.4, 2.9, 0.6);
  tala(4.3, 20.0, 2.6, 0.55);
  tala(3.2, 23.3, 2.1, 0.5);
  const oct = polyCorners(8);
  plaster.push(at(sweep(oct, [[2.2, 0], [2.2, 0.25], [2.0, 0.3], [1.85, 0.35], [1.85, 1.2], [2.05, 1.25], [2.05, 1.4], [2.5, 1.45],
    ...Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) / 12) * (Math.PI / 2); return [2.5 * Math.cos(a) + 0.1 * Math.sin(a * 2), 1.45 + 3.0 * Math.sin(a)] as P2; })], { u: 3, v: 3 }), vx, 26.0, 0));
  plaster.push(at(lathe([[0, 30.4], [0.7, 30.42], [0.6, 30.65], [0.75, 31.0], [0.6, 31.4], [0.28, 31.6], [0.4, 31.8], [0.16, 32.2], [0.04, 32.6], [0, 32.6]], 16), vx, 0, 0));
  // the Nandi mandapa: solid moulded lower storey, upper storey walls, cornice, roof
  carved.push(at(rectSweep(NANDI.h - 0.8, NANDI.h - 0.8, [[1.2, 0], [1.2, 0.4], [0.9, 0.45], ...kumuda(0.9, 0.5, 1.2, 0.3).slice(1), [0.8, 1.25], [0.8, 5.9], [1.0, 5.95], [1.0, 6.3], ...kapota(0.9, 6.3, 7.3, 0.6).slice(1), [0.6, 7.35], [0.6, 7.5]], { vNorm: false, cap: true }), NANDI.x, 0, 0));
  plaster.push(at(rectSweep(NANDI.h - 0.8, NANDI.h - 0.8, [[0.4, 0], [0.4, 4.9], ...kapota(0.4, 4.9, 5.7, 0.7).slice(1), [0.6, 5.75], [0.6, 6.0]], { cap: true }), NANDI.x, 7.5, 0));
  for (const s of [-1, 1]) dark.push(at(new THREE.PlaneGeometry(2.4, 3.8), NANDI.x + s * (NANDI.h - 0.38), 9.6, 0, 1, 1, 1, s * Math.PI / 2));
  // the two bridges: solid rock with a passage arch, a parapet each side
  const bridge = (x0: number, x1: number) => {
    const len = x1 - x0, w = 3.6;
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(len, 0); sh.lineTo(len, 7.5); sh.lineTo(0, 7.5); sh.lineTo(0, 0);
    const r = (len - 2.6) / 2, spring = Math.max(1.6, 4.6 - r);
    const hole = new THREE.Path();
    hole.moveTo(1.3, 0); hole.lineTo(1.3, spring); hole.absarc(len / 2, spring, r, Math.PI, 0, true); hole.lineTo(len - 1.3, 0); hole.lineTo(1.3, 0);
    sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 16 });
    g.translate(x0, 0, -w / 2);
    scaleUV(g, 1 / 6);
    carved.push(g);
    const cross: P2[] = [[-0.25, 0], [0.25, 0], [0.25, 0.85], [0.32, 0.9], [0.2, 1.05], [-0.2, 1.05], [-0.32, 0.9], [-0.25, 0.85]];
    for (const s of [-1, 1]) carved.push(at(bar(cross, len - 0.4, 0.03), (x0 + x1) / 2, 7.5, s * (w / 2 - 0.25)));
    // a moulded band under the deck
    for (const s of [-1, 1]) carved.push(at(bar([...kapota(0, 6.6, 7.4, 0.35), [0, 7.4]], len - 0.2, 0.02), (x0 + x1) / 2, 0, s * (w / 2 + 0.05), 1, 1, 1, s > 0 ? 0 : Math.PI));
  };
  bridge(-41, NANDI.x - NANDI.h);
  bridge(NANDI.x + NANDI.h, PL.x0);
  // the dhvajastambhas: a square moulded pedestal, an octagonal-to-round shaft with carved bands, a lotus capital
  for (const s of [-1, 1]) {
    const x = -24.5, z = s * 12;
    carved.push(at(rectSweep(0, 0, [[1.4, 0], [1.4, 0.4], [1.2, 0.45], ...kumuda(1.2, 0.5, 1.1, 0.2).slice(1), [1.1, 1.15], [1.1, 2.0], [1.3, 2.05], [1.3, 2.3], [0.9, 2.35]], { u: 2, v: 2, cap: true }), x, 0, z));
    const shaft: P2[] = [[0.8, 0]];
    for (let k = 0; k < 6; k++) {
      const y0 = 0.3 + k * 2.2;
      shaft.push([0.78 - k * 0.04, y0], [0.92 - k * 0.04, y0 + 0.12], [0.92 - k * 0.04, y0 + 0.4], [0.78 - k * 0.04, y0 + 0.52]);
    }
    shaft.push([0.55, 13.4], [0.95, 13.6], [1.05, 13.9], [0.8, 14.1], [1.1, 14.3], [1.2, 14.6], [0.9, 14.75], [0.6, 14.8]);
    carved.push(at(sweep(polyCorners(8), shaft, { u: 2, v: 2 }), x, 2.3, z));
    plaster.push(at(rectSweep(0, 0, [[0.6, 0], [0.75, 0.1], [0.75, 0.5], [0.5, 0.55], [0.5, 0.9]], { u: 1, v: 1, cap: true }), x, 17.1, z));
  }
  // the river goddesses' shrine: plinth, cell, cornice, roof
  carved.push(at(rectSweep(4.6, RG.hz - 0.4, [[0.8, 0], [0.8, 0.5], [0.5, 0.55], ...kumuda(0.5, 0.6, 1.3, 0.2).slice(1), [0.4, 1.35], [0.4, 6.6], ...kapota(0.4, 6.6, 7.5, 0.7).slice(1), [0.3, 7.55], [0.3, 7.9]], { cap: true }), RG.x, 0, RG.z));
  // the court elephants' pedestals
  for (const s of [-1, 1]) carved.push(at(rectSweep(1.1, 2.4, [[0.5, 0], [0.5, 0.3], [0.38, 0.34], ...kumuda(0.38, 0.36, 0.66, 0.1).slice(1), [0.32, 0.7], [0.32, 0.8], [0.42, 0.84], [0.42, 0.9]], { cap: true }), -33, 0, s * 11.5, 1, 1, 1, Math.PI / 2 + s * 0.12));
  // the gopura: a two-storey gateway with its passage; the screen wall on both sides
  {
    const sh = new THREE.Shape();
    sh.moveTo(-6.6, 0); sh.lineTo(6.6, 0); sh.lineTo(6.6, 7.8); sh.lineTo(-6.6, 7.8); sh.lineTo(-6.6, 0);
    const hole = new THREE.Path();
    hole.moveTo(-1.7, 0); hole.lineTo(-1.7, 5.0); hole.lineTo(-1.2, 5.4); hole.lineTo(1.2, 5.4); hole.lineTo(1.7, 5.0); hole.lineTo(1.7, 0); hole.lineTo(-1.7, 0);
    sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 7.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2, curveSegments: 4 });
    g.rotateY(Math.PI / 2); g.translate(-47.6, 0, 0);
    scaleUV(g, 1 / 6);
    carved.push(g);
    carved.push(at(rectSweep(3.4, 6.4, [[0.4, 0], [0.4, 0.4], ...kapota(0.3, 0.4, 1.0, 0.55).slice(1), [0.2, 1.05], [0.2, 1.2]], { cap: false }), -44, 6.8, 0));
    plaster.push(at(rectSweep(2.6, 5.0, [[0.4, 0], [0.4, 4.0], ...kapota(0.4, 4.0, 4.8, 0.7).slice(1), [0.4, 4.85], [0.4, 5.0]], { cap: true }), -44, 8.0, 0));
    for (const s of [-1, 1]) carved.push(at(rectSweep(2.8, 8.3, [[0.5, 0], [0.5, 0.5], [0.2, 0.55], ...kumuda(0.2, 0.6, 1.0, 0.15).slice(1), [0.2, 11.3], ...kapota(0.2, 11.3, 12.3, 0.6).slice(1), [0.1, 12.35], [0.1, 13.0]], { cap: true }), -44, 0, s * 14.7));
  }
  return { carved: merge(carved), plaster: merge(plaster), plinth: merge(plinth), dark: merge(dark) };
}
let _masses: ReturnType<typeof buildMasses> | null = null;
const masses = () => (_masses ??= buildMasses());

/** a cloister gallery in its own frame: along x, open toward +z, the cliff face at z = 0, recessed to z = -GD */
function galleryGeo(len: number, top: number, two: boolean) {
  const parts: THREE.BufferGeometry[] = [];
  const quad = (w: number, h: number) => {
    const g = new THREE.PlaneGeometry(w, h);
    const a = g.getAttribute("uv") as THREE.BufferAttribute, p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) a.setXY(i, p.getX(i) / 8, p.getY(i) / 8);
    return g;
  };
  parts.push(at(quad(len, top), 0, top / 2, -GD));
  parts.push(at(quad(len, GD), 0, top, -GD / 2, 1, 1, 1, 0, Math.PI / 2));
  for (const s of [-1, 1]) parts.push(at(quad(GD, top), (s * len) / 2, top / 2, -GD / 2, 1, 1, 1, (-s * Math.PI) / 2));
  parts.push(bar([[-GD, 0], [0.25, 0], [0.25, 0.8], [-GD, 0.8]], len, 0.04));
  if (two) parts.push(bar([[-GD, 6.1], [0.3, 6.1], [0.45, 6.4], [0.3, 6.9], [-GD, 6.9]], len, 0.04));
  // the eave over the opening
  parts.push(bar([[0, top - 0.5], ...kapota(0, top - 0.5, top + 0.4, 0.9).slice(1).map(([d, y]) => [d, y] as P2), [0, top + 0.4]], len, 0.03));
  return merge(parts);
}

// ---- the components -------------------------------------------------------------------------------------------------

/** materials of one temple: clones whose finished parts are clipped above the carve level and rough infill below it */
function useKailasaMats(level: number, group: React.RefObject<THREE.Group | null>) {
  const set = useMemo(() => {
    const above = new THREE.Plane(), below = new THREE.Plane();
    const b = base();
    const fin = { carved: b.carved.clone(), plaster: b.plaster.clone(), plinth: b.plinth.clone(), dark: b.dark.clone(), jali: b.jali.clone(), cliff: b.cliff.clone(), floor: b.floor.clone() };
    for (const m of Object.values(fin)) { m.clippingPlanes = [above]; m.clipShadows = true; }
    const rough = { cliff: b.wall.clone(), grass: b.hill.clone(), cut: b.cut.clone() };
    for (const m of Object.values(rough)) { m.clippingPlanes = [below]; m.clipShadows = true; }
    rough.cut.polygonOffset = true; rough.cut.polygonOffsetFactor = -1; rough.cut.polygonOffsetUnits = -2;
    return { fin, rough, above, below };
  }, []);
  useLayoutEffect(() => {
    const g = group.current;
    if (g) g.updateWorldMatrix(true, false);
    const mw = g ? g.matrixWorld : new THREE.Matrix4();
    set.above.set(new THREE.Vector3(0, 1, 0), -level + 0.001).applyMatrix4(mw);
    set.below.set(new THREE.Vector3(0, -1, 0), level + 0.02).applyMatrix4(mw);
  });
  return set;
}

/** the hill round the pit: dry grass with vertex-tinted patches, rocky where it is steep; grass tufts, shrubs, boulders */
let _floor: THREE.BufferGeometry | null = null;
/** the court floor: worn slabs and chisel marks, uv in metres */
const floorGeo = () => (_floor ??= (() => { const g = new THREE.PlaneGeometry(CX1 + GD - SX0, 2 * (CZ + GD)); const p = g.getAttribute("position") as THREE.BufferAttribute; const u = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 7, p.getY(i) / 7); return g; })());
const inPit = (x: number, z: number, m: number) => x > SX0 - m && x < CX1 + m && Math.abs(z) < CZ + m;
/** the plateau's dry-grass patches */
const patch = (x: number, z: number) => 0.5 + 0.5 * Math.sin(x * 0.19 + z * 0.13) * Math.cos(z * 0.21 - x * 0.09) + 0.2 * Math.sin(x * 0.7 + z * 0.5);

/** the hill round the pit: bare basalt, its scarp in horizontal lava-flow ledges with boulders on the treads and a
 * talus at the foot, the plateau top bare rock with thin patches of dry grass; a broken lip of blocks at the rim */
const Hill: React.FC = () => {
  const b = base(), gs = geos();
  const geo = useMemo(() => {
    const xs = gridLines(-72, 84, 0.8, [SX0, CX0, CX1]);
    const zs = gridLines(-68, 68, 0.8, [-CZ, CZ, -CZ + 0.05, CZ - 0.05]);
    return heightGrid(xs, zs, H, (x, z) => !(x > SX0 && x < CX1 && Math.abs(z) < CZ), 9, (x, z, y) => {
      const sl = Math.hypot(H(x + 0.4, z) - H(x - 0.4, z), H(x, z + 0.4) - H(x, z - 0.4)) / 0.8;
      const d = edgeDist(x, z);
      const rock = layerTint(x + z, y);
      if (sl > 1.1) return [rock[0] * 0.95, rock[1] * 0.93, rock[2] * 0.92];
      if (d <= 0 && !(x < SX0 && Math.abs(z) < CZ)) {
        const g = smooth(0.42, 0.7, patch(x, z));
        return [lerp(1.12, 1.5, g), lerp(1.06, 1.32, g), lerp(1.0, 0.82, g)];
      }
      if (y < 0.05) return [1.3, 1.18, 1.0];
      return [1.18, 1.08, 0.96];
    }, (x, y, z) => [(x + z) / 9, (y * 1.6 - z * 0.5 + x * 0.3) / 9]);
  }, []);
  const deco = useMemo(() => {
    const tufts: THREE.Matrix4[] = [], tc: THREE.Color[] = [], shrubs: THREE.Matrix4[] = [], sc: THREE.Color[] = [], rocks: THREE.Matrix4[] = [], rc: THREE.Color[] = [];
    for (let i = 0; i < 1800; i++) {
      const x = -60 + rnd("tx", i) * 125, z = -46 + rnd("tz", i) * 92;
      if (inPit(x, z, 0.6) || edgeDist(x, z) > -0.5 || patch(x, z) < 0.5) continue;
      const y = H(x, z);
      const sz = 0.5 + rnd("ts", i) * 0.8;
      tufts.push(M(x, y - 0.05, z, sz, sz * (0.6 + rnd("th", i) * 0.7), sz, rnd("tr", i) * TAU));
      const k = rnd("tk", i);
      tc.push(new THREE.Color(k > 0.55 ? "#b9a466" : k > 0.25 ? "#9a8f55" : "#77793f"));
    }
    for (let i = 0; i < 90; i++) {
      const x = -55 + rnd("sx", i) * 110, z = -40 + rnd("sz", i) * 80;
      if (inPit(x, z, 2) || edgeDist(x, z) > -1 || patch(x, z) < 0.55) continue;
      const y = H(x, z), sz = 0.7 + rnd("ss", i) * 1.0;
      shrubs.push(M(x, y + sz * 0.35, z, sz, sz * 0.7, sz, rnd("sr", i) * TAU));
      sc.push(new THREE.Color(rnd("sc", i) > 0.5 ? "#59603a" : "#6e6a3e"));
    }
    const rock = (x: number, y: number, z: number, sz: number, flat: number, i: number, c: string) => {
      rocks.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + sz * 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd("b1", i) * 0.6, rnd("b2", i) * 3, rnd("b3", i) * 0.6)), new THREE.Vector3(sz * 1.4, sz * flat, sz)));
      rc.push(new THREE.Color(c));
    };
    // fallen blocks on the ledges and a talus at the foot of the scarp
    for (let i = 0; i < 900 && rocks.length < 260; i++) {
      const x = -70 + rnd("bx", i) * 152, z = -66 + rnd("bz", i) * 132;
      if (inPit(x, z, 1) || (x < SX0 && Math.abs(z) < CZ - 1)) continue;
      const d = edgeDist(x, z);
      if (d <= 0.5) continue;
      const y = H(x, z);
      const sl = Math.hypot(H(x + 0.4, z) - H(x - 0.4, z), H(x, z + 0.4) - H(x, z - 0.4)) / 0.8;
      if (sl > 0.6) continue;
      if (y < 0.05 && rnd("bf", i) > 0.35) continue;
      rock(x, y, z, 0.35 + rnd("bs", i) * (y < 0.05 ? 1.6 : 1.1), 0.6, i, rnd("bk", i) > 0.5 ? "#c9c0b4" : "#dcd2c4");
    }
    // the broken lip of the cut round the pit
    for (let i = 0; i < 220; i++) {
      const side = Math.floor(rnd("ld", i) * 3), o = rnd("lo", i), off = (i < 140 ? 0.15 : 0.6) + rnd("lf", i) * (i < 140 ? 0.9 : 2.4);
      let x: number, z: number;
      if (side === 0) { x = lerp(SX0, CX1, o); z = CZ + off; } else if (side === 1) { x = lerp(SX0, CX1, o); z = -CZ - off; } else { x = CX1 + off; z = lerp(-CZ, CZ, o); }
      rock(x, H(x, z) - 0.25, z, 0.5 + rnd("ls", i) * (i < 140 ? 1.1 : 0.9), 0.5, 1000 + i, i < 140 ? "#a59c90" : "#b8afa3");
    }
    return { tufts, tc, shrubs, sc, rocks, rc };
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={b.hill} receiveShadow castShadow />
      <Inst geo={gs.tuft} mat={b.tuft} mats={deco.tufts} colors={deco.tc} shadow={false} />
      <Inst geo={gs.shrub} mat={b.tuft} mats={deco.shrubs} colors={deco.sc} />
      <Inst geo={gs.boulder} mat={b.boulder} mats={deco.rocks} colors={deco.rc} />
    </group>
  );
};

export const Kailasa: React.FC<{
  /** 0..1: the three trenches sinking from the hill top to the pit floor round a still-rough block */
  trench?: number;
  /** 0..1: the rough block turning into the finished temple from the top down (0.3: the tower finished) */
  carve?: number;
  /** leave out the hill round the pit (a close set) */
  hill?: boolean;
}> = ({ trench = 1, carve = 1, hill = true }) => {
  const t = clamp01(trench), level = carveLevel(carve);
  const group = useRef<THREE.Group>(null);
  const { fin, rough } = useKailasaMats(level, group);
  const b = base(), gs = geos(), ls = lists(), ms = masses();
  const yT = (x: number, z: number) => H(x, z) * (1 - t);

  // the gallery recesses (finished; clipped like the temple)
  const gal = useMemo(() => galleries().map((g) => ({ g, geo: galleryGeo(g.len, g.top, g.storeys.length > 1) })), []);

  // the pit's cliff walls down to the trench floor; below each gallery's top a plain rock infill until it is carved
  const walls = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [], infill: THREE.BufferGeometry[] = [];
    const gN = 12.8, gS = 6.4, gE = 6.4;
    parts.push(wallRows(line([CX1, CZ], [CX0, CZ], 0.5), H, (x, z) => Math.max(yT(x, z), gN)));
    infill.push(wallRows(line([CX1, CZ], [CX0, CZ], 1), (x, z) => Math.min(gN, H(x, z)), yT));
    parts.push(wallRows(line([CX0, CZ], [SX0, CZ], 1), H, yT));
    parts.push(wallRows(line([SX0, -CZ], [CX0, -CZ], 1), H, yT));
    parts.push(wallRows(line([CX0, -CZ], [CX1, -CZ], 0.5), H, (x, z) => Math.max(yT(x, z), gS)));
    infill.push(wallRows(line([CX0, -CZ], [CX1, -CZ], 1), (x, z) => Math.min(gS, H(x, z)), yT));
    parts.push(wallRows(line([CX1, -CZ], [CX1, CZ], 0.5), H, (x, z) => Math.max(yT(x, z), gE)));
    infill.push(wallRows(line([CX1, -CZ], [CX1, CZ], 1), (x, z) => Math.min(gE, H(x, z)), yT));
    return { walls: merge(parts), infill: merge(infill) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  // the trench floors and the forecourt cut (until the trenches reach the court floor)
  const floors = useMemo(() => {
    if (t >= 0.999) return null;
    const xs = gridLines(CX0, CX1, 1, [BX1, CX1]);
    const zs = gridLines(-CZ, CZ, 1, [-BZ, BZ]);
    return heightGrid(xs, zs, yT, (x, z) => x > BX1 || Math.abs(z) > BZ, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  // the rough block: its top (the hill's own surface until the carvers reach it, then a fresh-cut flat), its sides
  const block = useMemo(() => {
    if (level <= 0.01) return null;
    const xs = gridLines(SX0, BX1, 1, [CX0]);
    const zs = gridLines(-CZ, CZ, 1, [-BZ, BZ]);
    const inBlock = (x: number, z: number) => x < CX0 || Math.abs(z) < BZ;
    const cellMax = (x: number, z: number) => Math.max(H(x - 0.5, z - 0.5), H(x + 0.5, z - 0.5), H(x - 0.5, z + 0.5), H(x + 0.5, z + 0.5));
    const cellMin = (x: number, z: number) => Math.min(H(x - 0.5, z - 0.5), H(x + 0.5, z - 0.5), H(x - 0.5, z + 0.5), H(x + 0.5, z + 0.5));
    const top = (x: number, z: number) => Math.min(H(x, z), level);
    const grassTop = heightGrid(xs, zs, H, (x, z) => inBlock(x, z) && cellMin(x, z) < level, 9, (x, z) => { const g = smooth(0.42, 0.7, patch(x, z)); return [lerp(1.12, 1.5, g), lerp(1.06, 1.32, g), lerp(1.0, 0.82, g)]; }, (x, y, z) => [(x + z) / 9, (y * 1.6 - z * 0.5 + x * 0.3) / 9]);
    const cutTop = heightGrid(xs, zs, top, (x, z) => inBlock(x, z) && cellMax(x, z) > level, 8);
    const sides = merge([
      wallStrip(line([CX0, BZ], [BX1, BZ], 1), top, () => 0, 8),
      wallStrip(line([BX1, -BZ], [CX0, -BZ], 1), top, () => 0, 8),
      wallStrip(line([BX1, BZ], [BX1, -BZ], 1), top, () => 0, 8),
      wallStrip(line([CX0, CZ], [CX0, BZ], 1), top, () => 0, 8),
      wallStrip(line([CX0, -BZ], [CX0, -CZ], 1), top, () => 0, 8),
      wallStrip(line([SX0, -CZ], [SX0, CZ], 1), top, () => 0, 8),
    ]);
    return { grassTop, cutTop, sides };
  }, [level]);

  return (
    <group ref={group}>
      {hill && <Hill />}
      <mesh geometry={walls.walls} material={b.wall} castShadow receiveShadow />
      <mesh geometry={walls.infill} material={rough.cliff} castShadow receiveShadow />
      {floors && <mesh geometry={floors} material={b.cut} receiveShadow />}
      {/* the court floor */}
      <mesh rotation-x={-Math.PI / 2} position={[(SX0 + CX1 + GD) / 2, 0, 0]} receiveShadow material={b.floor}>
        <primitive object={floorGeo()} attach="geometry" />
      </mesh>
      {block && (
        <group>
          <mesh geometry={block.grassTop} material={rough.grass} receiveShadow castShadow />
          <mesh geometry={block.cutTop} material={rough.cut} receiveShadow castShadow />
          <mesh geometry={block.sides} material={b.cut} receiveShadow castShadow />
        </group>
      )}
      {/* the finished temple, uncovered from the top down */}
      {gal.map(({ g, geo }, i) => <mesh key={i} geometry={geo} material={fin.cliff} position={[g.x, 0, g.z]} rotation-y={g.ry} castShadow receiveShadow />)}
      <mesh geometry={ms.plinth} material={fin.plinth} castShadow receiveShadow />
      <mesh geometry={ms.carved} material={fin.carved} castShadow receiveShadow />
      <mesh geometry={ms.plaster} material={fin.plaster} castShadow receiveShadow />
      <mesh geometry={ms.dark} material={fin.dark} />
      <Inst geo={gs.pillar} mat={fin.carved} mats={ls.pillar} />
      <Inst geo={gs.pillar} mat={fin.carved} mats={ls.pillarPl} />
      <Inst geo={gs.kudu} mat={fin.carved} mats={ls.kudu} />
      <Inst geo={gs.kuta} mat={fin.plaster} mats={ls.kuta} />
      <Inst geo={gs.shala} mat={fin.plaster} mats={ls.shala} />
      <Inst geo={gs.niche} mat={fin.carved} mats={ls.niche} />
      <Inst geo={gs.panel} mat={fin.dark} mats={ls.panel} shadow={false} />
      <Inst geo={gs.figure} mat={fin.carved} mats={ls.figure} />
      <Inst geo={gs.panel} mat={fin.jali} mats={ls.jali} shadow={false} />
      <Inst geo={gs.elephant} mat={fin.carved} mats={ls.elephant} />
      <Inst geo={gs.elephantCourt} mat={fin.carved} mats={ls.elephantCourt} />
      <Inst geo={gs.elephantBroken} mat={fin.carved} mats={ls.elephantBroken} />
      <Inst geo={gs.roofPanel} mat={fin.floor} mats={ls.roofPanel} />
      <Inst geo={gs.petal} mat={fin.plaster} mats={ls.petal} />
      <Inst geo={gs.lion} mat={fin.carved} mats={ls.lion} />
    </group>
  );
};

export default {};
