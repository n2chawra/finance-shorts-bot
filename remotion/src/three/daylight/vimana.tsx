// The Brihadeeswarar temple's vimana, Thanjavur (first made for v-20261227-72), in metres, modelled from the
// Wikipedia article and Commons photographs: the granite shrine tower raised by Rajaraja Chola about 1010 CE.
// A square moulded base (upapitha and adhishthana, about 30 m a side) with its band of carved inscriptions and a
// frieze of yali heads; a two-storey wall with projecting bays, pilasters and niches holding deities; above it 13
// receding storeys (talas), each a wall with pilasters, a curved cornice (kapota) with horseshoe arches (kudus) and a
// parapet (hara) of miniature shrines along its edge (square kutas at the corners, oblong wagon-vaulted shalas in the
// middle, small ones between); the top platform with a pair of Nandi bulls at each corner, the square neck (griva),
// the octagonal dome-shaped capstone (shikhara, about 7.8 m square) and the copper-gilt kalasha finial at about
// 63.4 m. A gopuram-like porch with a barrel-vaulted roof, door guardians and steps on the east (+z) face; a granite
// paved court round it. Warm beige-grey granite laid in courses with joints, dark rain streaks under every cornice,
// black lichen patches, a damp foot.
// `built` raises it course by course (a flat fresh-cut top on the last course laid); `cap` sets the capstone alone on
// the top course (optionally sliding in from `capFrom`). Pure functions of their props: no clocks, no Math.random,
// seeded random only; no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./stage";
import { finish } from "../materials";

const TAU = Math.PI * 2;
type P2 = [number, number];
type RGB = [number, number, number];
const rnd = (s: string, i: number) => random(`vim${s}:${i}`);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the tower's numbers (metres; origin at the centre of the base on the ground, height along +y) --------------

/** one granite course */
export const VIMANA_COURSE = 0.67;
const C = VIMANA_COURSE;
/** courses from the ground to the top course (where the capstone sits) */
export const VIMANA_COURSES = 81;
/** half the base's side */
const B = 15;
/** top of the moulded base, of the two-storey wall, of the 13th storey (the platform), of the neck (top course) */
const Y_BASE = 7 * C, Y_WALL = 25 * C, H_ST = 4 * C, Y_PLAT = Y_WALL + 13 * H_ST, Y_TOP = VIMANA_COURSES * C;
/** wall half-widths: the storeys' walls step in from W0 to W12 */
const W1 = 13.9, W2 = 13.55, W0 = 12.6, W12 = 5.0, GRIVA = 3.2;
const wAt = (i: number) => W0 - (i * (W0 - W12)) / 12;
/** the capstone: its square block's half side and height, the finial's height */
const CAP_HALF = 3.9, CAP_H = 5.4, KAL_H = 63.4 - Y_TOP - CAP_H;
/** the porch on the east (+z) face */
const PO = { hx: 6.5, z0: 12.9, z1: 22.5, top: 10.4 };

/** the height of the top course: the capstone's seat */
export const VIMANA_TOP = Y_TOP;
/** the tower's width (x), height to the finial (y) and depth (z), without the porch and court */
export const VIMANA_SIZE: V3 = [2 * B, Y_TOP + CAP_H + KAL_H, 2 * B];
/** the capstone block alone: width, height, depth (origin at the centre of its bottom face) */
export const CAPSTONE_SIZE: V3 = [2 * CAP_HALF, CAP_H, 2 * CAP_HALF];
/** the footprint with the porch and its steps (metres): x from -15 to 15, z from -15 to about 26 */
export const VIMANA_FOOT = { x0: -B, x1: B, z0: -B, z1: PO.z1 + 3.6 };

/** one unit = 5 m on the stage (as Kailasa and Motera), so the whole tower fits the camera range and the sky */
export const VS = 0.2;
export const vs = (p: V3): V3 => [p[0] * VS, p[1] * VS, p[2] * VS];
export const VimanaScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={VS}>{children}</group>;

/** the height shown at `built` (metres): whole courses from the bottom; built = n / VIMANA_COURSES shows n courses */
export function vimanaCut(built: number): number {
  if (built >= 1) return Infinity;
  return Math.floor(clamp01(built) * VIMANA_COURSES + 1e-6) * C;
}

// ---- the profile: (half-width, height) from the ground to the top course, bottom to top --------------------------

/** a quarter-ellipse cornice roll (kapota): (d, y) from the wall at y0 out by `out` and back to the wall at y1 */
function kapota(d0: number, y0: number, y1: number, out: number): P2[] {
  const pts: P2[] = [[d0, y0], [d0 + out * 0.8, y0 + 0.03], [d0 + out, y0 + (y1 - y0) * 0.18]];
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
/** the moulded base, relative to its outer face (d = 0) */
const BASE_PROF = (): P2[] => [
  [0, 0], [0, 0.45], [-0.2, 0.5], [-0.2, 1.4], [-0.35, 1.45], ...kumuda(-0.35, 1.5, 2.35, 0.32), [-0.6, 2.4], [-0.75, 2.45], [-0.75, 3.05],
  [-0.35, 3.1], [-0.3, 3.35], [-0.35, 3.6], [-0.65, 3.65], [-0.65, 3.95], [-0.45, 4.0], [-0.45, 4.55], [-1.0, Y_BASE],
];
/** the storey i's profile from its ledge (y = a) up to the next ledge */
function storeyProf(i: number): P2[] {
  const a = Y_WALL + i * H_ST, w = wAt(i);
  return [[w, a], [w, a + 1.85], ...kapota(w, a + 1.85, a + 2.4, 0.5).slice(1), [w + 0.12, a + 2.45], [w + 0.12, a + H_ST]];
}
function towerProfile(): P2[] {
  const p: P2[] = BASE_PROF().map(([d, y]) => [B + d, y] as P2);
  p.push([W1, Y_BASE], [W1, 9.6], ...kapota(W1, 9.6, 10.65, 0.95).slice(1), [W1 - 0.15, 10.72], [W1 - 0.15, 11.25], [W2, 11.3], [W2, 15.6],
    ...kapota(W2, 15.6, 16.55, 0.85).slice(1), [W2 + 0.15, 16.6], [W2 + 0.15, Y_WALL]);
  for (let i = 0; i < 13; i++) p.push(...storeyProf(i));
  // the neck (griva) on the platform: a moulded foot, the plain neck, a cornice under the capstone
  p.push([GRIVA, Y_PLAT], [GRIVA, Y_PLAT + 0.22], [GRIVA - 0.2, Y_PLAT + 0.27], [GRIVA - 0.2, Y_TOP - 0.62], [GRIVA + 0.15, Y_TOP - 0.5],
    [GRIVA + 0.3, Y_TOP - 0.25], [GRIVA + 0.3, Y_TOP], [0.01, Y_TOP]);
  return p;
}
/** split long straight profile pieces so the vertex colours (weathering) have rows to vary on */
function refine(p: P2[], step = 0.67): P2[] {
  const out: P2[] = [p[0]!];
  for (let j = 1; j < p.length; j++) {
    const a = p[j - 1]!, b = p[j]!, n = Math.max(1, Math.ceil(Math.abs(b[1] - a[1]) / step));
    for (let k = 1; k <= n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
  }
  return out;
}
let _prof: P2[] | null = null;
const profile = () => (_prof ??= towerProfile());
/** the tower's half-width at a height (its outermost mass there, cornices included): where a ramp meets the face */
export function vimanaHalf(y: number): number {
  const p = profile();
  let best = 0;
  for (let j = 1; j < p.length; j++) {
    const a = p[j - 1]!, b = p[j]!;
    const lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]);
    if (y < lo - 1e-6 || y > hi + 1e-6) continue;
    const d = hi - lo < 1e-6 ? Math.max(a[0], b[0]) : lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]));
    best = Math.max(best, d);
  }
  return best;
}

/** anchor points (metres; convert with `vs` inside VimanaScale) */
export const VIMANA = {
  /** the centre of the top course: the capstone's seat */
  seat: [0, Y_TOP, 0] as V3,
  capstone: [0, Y_TOP + CAP_H * 0.5, 0] as V3,
  finial: [0, Y_TOP + CAP_H + KAL_H, 0] as V3,
  platform: Y_PLAT,
  /** a Nandi on the top platform's south-east corner */
  nandi: [4.5, Y_PLAT + 0.6, 3.6] as V3,
  /** the middle of the 7th storey's east face */
  midStorey: [0, Y_WALL + 6.5 * H_ST, wAt(6)] as V3,
  /** the east wall's central niche (behind the porch roof) and a side niche on the south face */
  niche: [8.5, 7, W1 + 0.3] as V3,
  wallTop: Y_WALL,
  base: [0, 2, B] as V3,
  door: [0, Y_BASE + 2, PO.z1 - 1.1] as V3,
  porchTop: [0, PO.top + 3, (PO.z0 + PO.z1) / 2] as V3,
  /** storeys: the ledge height of storey i (0..12) and its wall's half-width */
  storey: (i: number) => ({ y: Y_WALL + i * H_ST, half: wAt(i) }),
  top: Y_TOP,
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
function blobs(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], r0: number, r1: number, a: number, W = 512, H = 512) {
  for (let i = 0; i < n; i++) {
    const x = rnd(seed + "x", i) * W, y = rnd(seed + "y", i) * H, r = r0 + rnd(seed + "r", i) * (r1 - r0);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, cols[Math.floor(rnd(seed + "c", i) * cols.length)]!); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a; g.fillStyle = gr;
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { g.save(); g.translate(dx, dy); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  }
  g.globalAlpha = 1;
}
function grain(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], s0: number, s1: number, W = 512, H = 512) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(rnd(seed + "c", i) * cols.length)]!;
    const s = s0 + rnd(seed + "s", i) * (s1 - s0);
    g.fillRect(rnd(seed + "x", i) * W, rnd(seed + "y", i) * H, s, s);
  }
}
/** granite speckle: black mica, white and pink feldspar, grey quartz */
function speckle(g: CanvasRenderingContext2D, seed: string, W = 512, H = 512, k = 1) {
  grain(g, seed + "a", 9000 * k, ["rgba(30,26,22,0.55)", "rgba(52,46,40,0.45)"], 0.8, 2.2, W, H);
  grain(g, seed + "b", 6000 * k, ["rgba(235,226,210,0.45)", "rgba(214,182,160,0.35)", "rgba(160,150,140,0.4)"], 0.8, 2.4, W, H);
}
/** the course texture: one tile is one storey high (4 courses) and as wide; staggered vertical joints */
function courseTex() {
  return canvasTex("vim-course", 512, 512, (g) => {
    g.fillStyle = "#b0a28b"; g.fillRect(0, 0, 512, 512);
    blobs(g, "cm", 90, ["#c2b49b", "#9c8f7b", "#b9a98f", "#a39787", "#c7b8a0"], 20, 90, 0.3);
    // blocks: each course split in blocks 0.8..1.7 m long, each a little different in tone
    for (let r = 0; r < 4; r++) {
      const y0 = r * 128;
      let x = rnd("cs", r) * 160;
      let i = 0;
      const xs: number[] = [];
      while (x < 512 + 330) { xs.push(x); x += 150 + rnd("cl" + r, i++) * 175; }
      for (let b = 0; b + 1 < xs.length; b++) {
        const t = rnd("ct" + r, b);
        g.fillStyle = t > 0.6 ? "rgba(255,246,228,0.10)" : t > 0.3 ? "rgba(60,50,40,0.09)" : "rgba(150,120,90,0.08)";
        for (const dx of [-512, 0]) g.fillRect(xs[b]! + dx, y0, xs[b + 1]! - xs[b]!, 128);
        // the vertical joint: a dark line with a lit edge
        for (const dx of [-512, 0]) {
          const xx = (xs[b + 1]! + dx);
          g.fillStyle = "rgba(42,35,28,0.7)"; g.fillRect(xx - 1.5, y0, 3, 128);
          g.fillStyle = "rgba(250,240,220,0.22)"; g.fillRect(xx + 1.5, y0, 1.5, 128);
        }
      }
      // the bed joint and the worn arris below it
      g.fillStyle = "rgba(38,32,26,0.75)"; g.fillRect(0, y0, 512, 3);
      g.fillStyle = "rgba(250,240,222,0.25)"; g.fillRect(0, y0 + 3, 512, 2);
      // chips along the arris
      for (let k = 0; k < 26; k++) {
        g.fillStyle = "rgba(60,52,44,0.45)";
        g.beginPath(); g.arc(rnd("cc" + r, k) * 512, y0 + 3 + rnd("cy" + r, k) * 4, 1.5 + rnd("cr" + r, k) * 4, 0, TAU); g.fill();
      }
    }
    speckle(g, "cg");
    // short dark streaks from each bed joint and small pits
    for (let i = 0; i < 70; i++) {
      const x = rnd("sx", i) * 512, y = Math.floor(rnd("sy", i) * 4) * 128 + 4, l = 30 + rnd("sl", i) * 110;
      const gr = g.createLinearGradient(0, y, 0, y + l);
      gr.addColorStop(0, `rgba(36,30,26,${0.25 + rnd("sa", i) * 0.3})`); gr.addColorStop(1, "rgba(36,30,26,0)");
      g.fillStyle = gr; g.fillRect(x, y, 2 + rnd("sw", i) * 9, l);
    }
    grain(g, "pits", 400, ["rgba(25,20,16,0.6)"], 1.5, 3.5);
  });
}
/** the paving: granite slabs worn smooth, darker joints, a few cracked and stained */
function pavingTex() {
  return canvasTex("vim-pave", 512, 512, (g) => {
    g.fillStyle = "#9d9282"; g.fillRect(0, 0, 512, 512);
    blobs(g, "pm", 60, ["#aa9f8c", "#8b8174", "#b3a792", "#7c7368"], 30, 100, 0.3);
    for (let r = 0; r < 6; r++) {
      const y0 = r * (512 / 6);
      let x = rnd("ps", r) * 120, i = 0;
      while (x < 512) {
        const l = 110 + rnd("pl" + r, i) * 120, t = rnd("pt" + r, i);
        g.fillStyle = t > 0.7 ? "rgba(255,245,230,0.12)" : t > 0.35 ? "rgba(40,34,28,0.12)" : "rgba(120,100,80,0.1)";
        g.fillRect(x, y0, l, 512 / 6);
        g.fillStyle = "rgba(40,34,28,0.75)"; g.fillRect(x - 1.5, y0, 3, 512 / 6);
        if (t < 0.12) { g.strokeStyle = "rgba(40,34,28,0.6)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + l * 0.2, y0); g.lineTo(x + l * 0.45, y0 + 40); g.lineTo(x + l * 0.4, y0 + 512 / 6); g.stroke(); }
        x += l; i++;
      }
      g.fillStyle = "rgba(40,34,28,0.75)"; g.fillRect(0, y0, 512, 3);
    }
    speckle(g, "pg", 512, 512, 0.8);
    blobs(g, "pd", 14, ["rgba(50,42,34,1)"], 20, 60, 0.18);
  });
}
/** the fresh top of the last course laid: lighter, unweathered blocks with their joints */
function cutTex() {
  return canvasTex("vim-cut", 512, 512, (g) => {
    g.fillStyle = "#c4b7a1"; g.fillRect(0, 0, 512, 512);
    blobs(g, "fm", 50, ["#d0c3ad", "#b5a891"], 30, 90, 0.3);
    for (let r = 0; r < 4; r++) {
      let x = rnd("fs", r) * 100, i = 0;
      while (x < 512) { g.fillStyle = "rgba(60,50,40,0.6)"; g.fillRect(x, r * 128, 3, 128); x += 130 + rnd("fl" + r, i++) * 150; }
      g.fillStyle = "rgba(60,50,40,0.6)"; g.fillRect(0, r * 128, 512, 3);
    }
    speckle(g, "fg");
    // chisel dressing marks
    for (let i = 0; i < 1600; i++) {
      g.strokeStyle = rnd("fk", i) > 0.5 ? "rgba(90,78,64,0.25)" : "rgba(255,248,235,0.25)";
      const x = rnd("fx", i) * 512, y = rnd("fy", i) * 512;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 5); g.stroke();
    }
  });
}
/** the base's band of Chola inscriptions: rows of carved letters (shapes only, no numerals) */
function inscriptionTex() {
  return canvasTex("vim-ins", 1024, 128, (g) => {
    g.fillStyle = "#a99c86"; g.fillRect(0, 0, 1024, 128);
    blobs(g, "im", 40, ["#b8aa93", "#968a78"], 20, 60, 0.3, 1024, 128);
    speckle(g, "ig", 1024, 128, 0.5);
    g.lineCap = "round";
    for (let r = 0; r < 5; r++) {
      const y = 14 + r * 24;
      let x = 6 + rnd("ir", r) * 10, i = 0;
      while (x < 1016) {
        const k = rnd("ik" + r, i), w = 9 + rnd("iw" + r, i) * 7;
        g.strokeStyle = "rgba(48,40,32,0.75)"; g.lineWidth = 2;
        g.beginPath();
        if (k < 0.3) { g.arc(x + w / 2, y + 2, w / 2.4, Math.PI * 0.1, Math.PI * 1.9); g.lineTo(x + w, y + 9); }
        else if (k < 0.55) { g.moveTo(x, y - 6); g.lineTo(x, y + 8); g.quadraticCurveTo(x + w, y + 10, x + w, y - 4); }
        else if (k < 0.8) { g.moveTo(x, y + 8); g.quadraticCurveTo(x + w / 2, y - 10, x + w, y + 8); g.moveTo(x + w / 2, y - 2); g.lineTo(x + w / 2, y + 8); }
        else { g.arc(x + w / 2, y, w / 3, 0, TAU); g.moveTo(x + w, y - 7); g.lineTo(x + w, y + 9); }
        g.stroke();
        g.strokeStyle = "rgba(240,228,206,0.3)"; g.lineWidth = 1;
        g.beginPath(); g.moveTo(x + 1, y + 10); g.lineTo(x + w, y + 10); g.stroke();
        x += w + 3 + (rnd("is" + r, i) > 0.86 ? 10 : 0); i++;
      }
    }
  });
}
/** the finial's gilt copper: worn gilding over brown copper, green patina in the folds */
function giltTex() {
  return canvasTex("vim-gilt", 256, 256, (g) => {
    g.fillStyle = "#c99a4a"; g.fillRect(0, 0, 256, 256);
    blobs(g, "gm", 40, ["#9b6a34", "#d8ae5e", "#8a5a2c"], 10, 40, 0.45, 256, 256);
    blobs(g, "gp", 16, ["#5f7f62", "#4c6a52"], 6, 22, 0.5, 256, 256);
    grain(g, "gg", 2500, ["rgba(60,40,20,0.3)", "rgba(255,230,170,0.3)"], 0.8, 1.6, 256, 256);
    for (let i = 0; i < 20; i++) {
      const x = rnd("gsx", i) * 256, gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "rgba(50,40,30,0.35)"); gr.addColorStop(1, "rgba(50,40,30,0)");
      g.fillStyle = gr; g.fillRect(x, 0, 2 + rnd("gsw", i) * 4, 256);
    }
  });
}

// ---- materials ------------------------------------------------------------------------------------------------------

function baseMats() {
  const ct = courseTex();
  const body = finish(new THREE.MeshStandardMaterial({ map: ct, bumpMap: ct, bumpScale: 1.4, vertexColors: true, roughness: 0.9 }), "concrete");
  const part = finish(new THREE.MeshStandardMaterial({ map: ct, bumpMap: ct, bumpScale: 1.0, color: "#ffffff", roughness: 0.9 }), "concrete");
  const pave = pavingTex();
  return {
    body, part,
    cut: finish(new THREE.MeshStandardMaterial({ map: cutTex(), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), "concrete"),
    dark: new THREE.MeshStandardMaterial({ color: "#1d1915", roughness: 1 }),
    inscription: finish(new THREE.MeshStandardMaterial({ map: inscriptionTex(), bumpMap: inscriptionTex(), bumpScale: 2, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), "concrete"),
    pave: finish(new THREE.MeshStandardMaterial({ map: pave, bumpMap: pave, bumpScale: 1, roughness: 0.85 }), "concrete"),
    gilt: finish(new THREE.MeshStandardMaterial({ map: giltTex(), color: "#ffffff", metalness: 0.82, roughness: 0.38 }), "metal"),
  };
}
type Mats = ReturnType<typeof baseMats>;
let _base: Mats | null = null;
const base = () => (_base ??= baseMats());

/** weathering of the granite at a point: a multiplier (and a small warm/cool shift) for its colour */
function weather(x: number, y: number, z: number): RGB {
  const a = x * 0.93 + z * 1.07 + (Math.abs(x) > Math.abs(z) ? 37 : 0);
  // rain streaks: narrow dark runs that start under each cornice and fade down the storey
  const st = Math.pow(Math.max(0, Math.sin(a * 1.3 + 2.4 * Math.sin(a * 0.29))), 6) * (0.55 + 0.45 * Math.sin(a * 0.47 + 1.1));
  const tt = y > Y_WALL ? ((y - Y_WALL) / H_ST) % 1 : y > 10.7 ? (y - 10.7) / 5 : y > Y_BASE ? (y - Y_BASE) / 5 : 0.3;
  let k = 1 - 0.5 * st * (0.35 + 0.65 * tt);
  // black lichen patches, more on the upper storeys
  const p = 0.5 + 0.5 * Math.sin(a * 0.13 + y * 0.09) * Math.cos(y * 0.07 - a * 0.05 + 0.7);
  k *= 1 - (0.18 + 0.12 * clamp01(y / 50)) * smooth(0.6, 0.95, p);
  // course by course and block by block the stone differs a little
  const ci = Math.floor(y / C);
  k *= 0.93 + 0.12 * rnd("ct", ci * 13 + Math.floor(a / 3.3));
  // the damp foot
  if (y < 1.3) k *= 0.72 + 0.28 * (y / 1.3);
  const warm = 0.03 * Math.sin(a * 0.07 + y * 0.05);
  return [k * (1 + warm), k, k * (0.97 - warm)];
}

// ---- geometry helpers -----------------------------------------------------------------------------------------------

/** corners of a rectangle grown by d, clockwise seen from above (so every face turns outward) */
const rectCorners = (hx: number, hz: number) => (d: number): P2[] => [[hx + d, hz + d], [hx + d, -hz - d], [-hx - d, -hz - d], [-hx - d, hz + d]];
/** corners of a regular n-gon with apothem d */
const polyCorners = (n: number, phase = Math.PI / n) => (d: number): P2[] => {
  const R = d / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, k) => { const a = phase - (k * TAU) / n; return [R * Math.cos(a), R * Math.sin(a)] as P2; });
};

/** sweep a (d, y) profile round a polygon (mouldings, walls, cornices, domes); hard turns split the shading. Each edge
 * is cut every `seg` metres so vertex colours can carry weathering; uv in metres over `tile`; `cap` closes the top. */
function sweep(corners: (d: number) => P2[], prof: P2[], o: { seg?: number; tile?: number; color?: (x: number, y: number, z: number) => RGB; cap?: boolean; xf?: THREE.Matrix4 } = {}) {
  const { seg = 1e9, tile = H_ST, color, cap = false, xf } = o;
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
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
  const n = corners(0).length;
  const v3 = new THREE.Vector3();
  const push = (x: number, y: number, z: number, u: number, v: number) => {
    v3.set(x, y, z); if (xf) v3.applyMatrix4(xf);
    pos.push(v3.x, v3.y, v3.z); uv.push(u, v);
    if (color) col.push(...color(v3.x, v3.y, v3.z));
  };
  for (const run of runs) {
    for (let k = 0; k < n; k++) {
      let maxLen = 0;
      for (const j of run) { const cs = corners(prof[j]![0]); maxLen = Math.max(maxLen, Math.hypot(cs[(k + 1) % n]![0] - cs[k]![0], cs[(k + 1) % n]![1] - cs[k]![1])); }
      const ns = Math.max(1, Math.ceil(maxLen / seg));
      const start = pos.length / 3;
      for (const j of run) {
        const [d, y] = prof[j]!;
        const cs = corners(d);
        const p0 = cs[k]!, p1 = cs[(k + 1) % n]!;
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        for (let s = 0; s <= ns; s++) {
          const t = s / ns;
          push(lerp(p0[0], p1[0], t), y, lerp(p0[1], p1[1], t), ((t - 0.5) * len) / tile, (y - d * 0.6) / tile);
        }
      }
      const W = ns + 1;
      for (let q = 0; q + 1 < run.length; q++) for (let s = 0; s < ns; s++) {
        const A = start + q * W + s, Bv = A + 1, Cv = A + W + 1, D = A + W;
        idx.push(A, Bv, Cv, A, Cv, D);
      }
    }
  }
  if (cap) {
    const [d, y] = prof[prof.length - 1]!;
    const cs = corners(d);
    const start = pos.length / 3;
    for (const c of cs) push(c[0], y, c[1], c[0] / tile, c[1] / tile);
    for (let k = 1; k + 1 < n; k++) idx.push(start, start + k, start + k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (color) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const rectSweep = (hx: number, hz: number, prof: P2[], o?: Parameters<typeof sweep>[2]) => sweep(rectCorners(hx, hz), prof, o);
const lathe = (pts: P2[], seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
function scaleUV(g: THREE.BufferGeometry, s: number) {
  const a = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * s, a.getY(i) * s);
  a.needsUpdate = true;
  return g;
}
/** a bar along x of length len with a (z, y) cross-section, bevelled */
function bar(cross: P2[], len: number, bevel = 0.05) {
  const sh = new THREE.Shape();
  cross.forEach(([z, y], i) => (i ? sh.lineTo(-z, y) : sh.moveTo(-z, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
  g.rotateY(Math.PI / 2);
  g.translate(-len / 2, 0, 0);
  scaleUV(g, 1 / 3);
  return g;
}
const ni = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
function merge(list: THREE.BufferGeometry[]) {
  const keepColor = list.length > 0 && list.every((g) => !!g.getAttribute("color"));
  const parts = list.map((g) => {
    const x = ni(g);
    if (!x.getAttribute("uv")) x.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(x.getAttribute("position").count * 2), 2));
    if (!x.getAttribute("normal")) x.computeVertexNormals();
    for (const k of Object.keys(x.attributes)) if (!["position", "normal", "uv", ...(keepColor ? ["color"] : [])].includes(k)) x.deleteAttribute(k);
    return x;
  });
  return mergeGeometries(parts, false) ?? new THREE.BufferGeometry();
}
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(sx, sy, sz));
  return g.clone().applyMatrix4(m);
};
const M = (x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0, rx = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, "YXZ")), new THREE.Vector3(sx, sy, sz));

/** the four faces of a square of half side h round (cx, cz): outward turn (local +z to it), middle, along-vector */
function faces(h: number, cx = 0, cz = 0, hz = h) {
  return [
    { ry: 0, x: cx, z: cz + hz, half: h, ax: 1, az: 0, nx: 0, nz: 1 },
    { ry: Math.PI / 2, x: cx + h, z: cz, half: hz, ax: 0, az: -1, nx: 1, nz: 0 },
    { ry: Math.PI, x: cx, z: cz - hz, half: h, ax: -1, az: 0, nx: 0, nz: -1 },
    { ry: -Math.PI / 2, x: cx - h, z: cz, half: hz, ax: 0, az: 1, nx: -1, nz: 0 },
  ];
}

// ---- the small carved parts (built once, repeated by instancing) --------------------------------------------------

/** a square pilaster, width ~1.4, height 1: base, shaft, pot-and-foliage bulb, cushion capital, bracket (potika) */
const pillarGeo = () => rectSweep(0, 0, [
  [0.62, 0], [0.62, 0.07], [0.55, 0.09], [0.55, 0.12], [0.5, 0.13], [0.5, 0.6],
  ...kumuda(0.5, 0.62, 0.74, 0.1).slice(1), [0.42, 0.76], [0.42, 0.8], [0.56, 0.83], [0.6, 0.88], [0.56, 0.91], [0.5, 0.92], [0.74, 0.94], [0.74, 1],
], { tile: 1, cap: true });

/** a horseshoe arch window (kudu / gavaksha) with a face in it and a shovel-head finial, 1 wide, 1.2 high, facing +z */
function kuduGeo() {
  const sh = new THREE.Shape();
  sh.moveTo(-0.42, 0); sh.lineTo(-0.42, 0.45);
  sh.absarc(0, 0.55, 0.45, Math.PI + 0.22, -0.22, true);
  sh.lineTo(0.42, 0.45); sh.lineTo(0.42, 0); sh.lineTo(-0.42, 0);
  const hole = new THREE.Path();
  hole.moveTo(-0.27, 0.06); hole.lineTo(-0.27, 0.48);
  hole.absarc(0, 0.55, 0.3, Math.PI + 0.24, -0.24, true);
  hole.lineTo(0.27, 0.06); hole.lineTo(-0.27, 0.06);
  sh.holes.push(hole);
  const top = new THREE.Shape();
  top.moveTo(-0.13, 0.96); top.quadraticCurveTo(0, 1.25, 0.13, 0.96); top.lineTo(-0.13, 0.96);
  const g1 = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 1, curveSegments: 8 });
  const g2 = new THREE.ExtrudeGeometry(top, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 5 });
  const back = new THREE.CircleGeometry(0.3, 10); back.translate(0, 0.55, -0.02);
  const face = new THREE.SphereGeometry(0.13, 8, 6); face.scale(1, 1.1, 0.7); face.translate(0, 0.5, 0.03);
  return merge([g1, g2, back, face]);
}
/** a kuta: a square miniature shrine, base 1 wide, ~1.37 high: moulded base, wall with pilasters, cornice, square
 * dome with a kudu on each face, round finial */
function kutaGeo() {
  const body = rectSweep(0, 0, [
    [0.48, 0], [0.48, 0.07], [0.42, 0.09], ...kumuda(0.42, 0.1, 0.2, 0.06).slice(1), [0.36, 0.22], [0.36, 0.52],
    ...kapota(0.36, 0.52, 0.62, 0.14).slice(1), [0.3, 0.64], [0.3, 0.68],
    [0.5, 0.7], ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 1) / 8) * (Math.PI / 2); return [0.5 * Math.cos(a), 0.72 + 0.42 * Math.sin(a)] as P2; }),
  ], { tile: 1 });
  const fin = lathe([[0, 1.12], [0.09, 1.14], [0.06, 1.18], [0.11, 1.24], [0.07, 1.3], [0.02, 1.36], [0, 1.37]], 10);
  const parts = [body, fin];
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    for (const s of [-0.22, 0.22]) parts.push(at(new THREE.BoxGeometry(0.07, 0.3, 0.04), Math.sin(a) * 0.37 + Math.cos(a) * s, 0.37, Math.cos(a) * 0.37 - Math.sin(a) * s, 1, 1, 1, a));
    parts.push(at(kuduGeo(), Math.sin(a) * 0.43, 0.78, Math.cos(a) * 0.43, 0.32, 0.32, 0.4, a, -0.5));
  }
  return merge(parts);
}
/** a shala: an oblong miniature hall with a wagon-vault roof, 1 long (x), 0.5 deep, ~1.08 high, kudu gables, a row
 * of three pot finials */
function shalaGeo() {
  const body = rectSweep(0.35, 0.1, [[0.15, 0], [0.15, 0.08], [0.11, 0.1], [0.11, 0.44], ...kapota(0.11, 0.44, 0.54, 0.1).slice(1), [0.08, 0.56], [0.08, 0.58]], { tile: 1, cap: true });
  const cross: P2[] = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI - (i / 12) * Math.PI; cross.push([0.26 * Math.cos(a), 0.58 + 0.34 * Math.pow(Math.sin(a), 0.8)]); }
  const roof = bar(cross, 0.9, 0.02);
  const parts = [body, roof];
  for (const s of [-1, 1]) parts.push(at(kuduGeo(), s * 0.47, 0.56, 0, 0.44, 0.38, 0.4, (s * Math.PI) / 2));
  for (const x of [-0.3, 0, 0.3]) parts.push(at(lathe([[0, 0.9], [0.05, 0.92], [0.035, 0.98], [0.055, 1.02], [0, 1.08]], 8), x, 0, 0));
  for (const s of [-1, 1]) for (const x of [-0.36, -0.12, 0.12, 0.36]) parts.push(at(new THREE.BoxGeometry(0.06, 0.3, 0.04), x, 0.27, s * 0.22));
  // a small kudu on the long faces of the vault
  for (const s of [-1, 1]) parts.push(at(kuduGeo(), 0, 0.62, s * 0.2, 0.3, 0.26, 0.3, s > 0 ? 0 : Math.PI, -0.6));
  return merge(parts);
}
/** a niche frame: two pilasters, lintel and a kudu crown round an opening 1 wide, 1.5 high (facing +z) */
function nicheGeo() {
  const p = pillarGeo();
  const parts = [at(p, -0.58, 0, 0, 0.16, 1.5, 0.16), at(p, 0.58, 0, 0, 0.16, 1.5, 0.16)];
  parts.push(bar([[0, 1.5], [0.2, 1.5], [0.24, 1.56], [0.2, 1.64], [0, 1.64]], 1.45, 0.02));
  parts.push(at(kuduGeo(), 0, 1.62, 0.04, 0.85, 0.7, 0.8));
  // a pedestal
  parts.push(rectSweep(0.38, 0.05, [[0.08, 0], [0.08, 0.05], [0.03, 0.08], [0.03, 0.12], [0.07, 0.14], [0.07, 0.18]], { tile: 1, cap: true }));
  return merge(parts);
}
/** a standing deity in a niche, 1.3 high, facing +z: crown, four arms, a weapon, a halo */
function figureGeo() {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.CapsuleGeometry(0.16, 0.48, 4, 8); body.translate(0, 0.66, 0); body.scale(1, 1, 0.6); parts.push(body);
  const hip = new THREE.SphereGeometry(0.2, 8, 6); hip.scale(1.1, 0.8, 0.6); hip.translate(0, 0.46, 0); parts.push(hip);
  const head = new THREE.SphereGeometry(0.11, 10, 8); head.translate(0, 1.07, 0.02); parts.push(head);
  parts.push(at(lathe([[0.1, 0], [0.11, 0.05], [0.07, 0.14], [0.04, 0.22], [0, 0.26]], 8), 0, 1.13, 0));
  for (const s of [-1, 1]) {
    parts.push(at(new THREE.CylinderGeometry(0.045, 0.04, 0.46, 6), s * 0.26, 0.76, 0.04, 1, 1, 1, 0, 0.3, s * 0.45));
    parts.push(at(new THREE.CylinderGeometry(0.04, 0.035, 0.42, 6), s * 0.24, 0.98, -0.02, 1, 1, 1, 0, 0, -s * 0.7));
    parts.push(at(new THREE.CylinderGeometry(0.075, 0.055, 0.46, 6), s * 0.09, 0.22, 0));
  }
  parts.push(at(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5), 0.42, 1.12, -0.03));
  const halo = new THREE.TorusGeometry(0.22, 0.025, 4, 18); halo.translate(0, 1.08, -0.07); parts.push(halo);
  return merge(parts);
}
/** a yali head (the lion-like beast of the friezes), 1 wide, facing +z */
function yaliGeo() {
  const parts: THREE.BufferGeometry[] = [];
  const head = new THREE.SphereGeometry(0.32, 10, 8); head.scale(1, 0.9, 0.8); head.translate(0, 0.38, 0.1); parts.push(head);
  const snout = new THREE.SphereGeometry(0.18, 8, 6); snout.scale(1.1, 0.7, 1); snout.translate(0, 0.3, 0.32); parts.push(snout);
  for (const s of [-1, 1]) {
    const eye = new THREE.SphereGeometry(0.07, 6, 5); eye.translate(s * 0.13, 0.48, 0.33); parts.push(eye);
    const horn = new THREE.ConeGeometry(0.06, 0.22, 6); horn.rotateZ(-s * 0.6); horn.translate(s * 0.25, 0.68, 0.05); parts.push(horn);
  }
  parts.push(rectSweep(0.38, 0.08, [[0.1, 0], [0.1, 0.12], [0.05, 0.14], [0.05, 0.7], [0.1, 0.72], [0.1, 0.8]], { tile: 1, cap: true }));
  return merge(parts);
}
/** Nandi: the recumbent bull, about 1.25 long, facing +z, on a moulded plinth */
function nandiGeo() {
  const parts: THREE.BufferGeometry[] = [];
  parts.push(rectSweep(0.28, 0.55, [[0.08, 0], [0.08, 0.1], [0.02, 0.13], [0.02, 0.2], [0.06, 0.22], [0.06, 0.26]], { tile: 1, cap: true }));
  const body = new THREE.CapsuleGeometry(0.27, 0.55, 6, 12); body.rotateX(Math.PI / 2); body.scale(1, 0.95, 1); body.translate(0, 0.52, -0.05); parts.push(body);
  const hump = new THREE.SphereGeometry(0.2, 10, 8); hump.scale(1, 0.9, 1.1); hump.translate(0, 0.78, 0.22); parts.push(hump);
  const neck = new THREE.CylinderGeometry(0.17, 0.24, 0.32, 10); neck.rotateX(-0.9); neck.translate(0, 0.72, 0.42); parts.push(neck);
  const head = new THREE.SphereGeometry(0.16, 10, 8); head.scale(0.85, 1.1, 1.15); head.translate(0, 0.84, 0.58); parts.push(head);
  const muzzle = new THREE.SphereGeometry(0.11, 8, 6); muzzle.scale(1, 0.85, 1); muzzle.translate(0, 0.72, 0.7); parts.push(muzzle);
  for (const s of [-1, 1]) {
    const horn = new THREE.ConeGeometry(0.035, 0.16, 6); horn.rotateZ(-s * 0.5); horn.translate(s * 0.1, 1.0, 0.54); parts.push(horn);
    const ear = new THREE.SphereGeometry(0.07, 6, 5); ear.scale(1.4, 0.5, 0.8); ear.translate(s * 0.17, 0.9, 0.52); parts.push(ear);
    // folded fore legs and the haunches
    const fl = new THREE.CapsuleGeometry(0.06, 0.26, 4, 6); fl.rotateX(Math.PI / 2); fl.translate(s * 0.14, 0.32, 0.38); parts.push(fl);
    const hh = new THREE.SphereGeometry(0.2, 8, 6); hh.scale(0.6, 0.85, 1.1); hh.translate(s * 0.2, 0.46, -0.35); parts.push(hh);
  }
  const garland = new THREE.TorusGeometry(0.2, 0.03, 5, 14); garland.rotateX(-0.6); garland.translate(0, 0.64, 0.42); parts.push(garland);
  const bell = new THREE.SphereGeometry(0.045, 6, 5); bell.translate(0, 0.46, 0.55); parts.push(bell);
  const tail = new THREE.TorusGeometry(0.1, 0.025, 4, 10, Math.PI * 1.2); tail.rotateY(Math.PI / 2); tail.translate(0.2, 0.36, -0.55); parts.push(tail);
  return merge(parts);
}
function buildGeos() {
  return {
    pillar: pillarGeo(), kudu: kuduGeo(), kuta: kutaGeo(), shala: shalaGeo(), niche: nicheGeo(), figure: figureGeo(), yali: yaliGeo(), nandi: nandiGeo(),
    panel: new THREE.PlaneGeometry(1, 1),
    petal: (() => { const g = new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2); g.scale(0.5, 0.28, 1.0); g.translate(0, 0, 0.75); return g; })(),
  };
}
type Geos = ReturnType<typeof buildGeos>;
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

/** one repeated part: its matrix, the heights it spans, its weathered colour */
type Item = { m: THREE.Matrix4; y0: number; y1: number; c: THREE.Color; porch: boolean };
type Kind = "pillar" | "kudu" | "kuta" | "shala" | "niche" | "figure" | "panel" | "yali" | "nandi";
type Lists = Record<Kind, Item[]>;
const tint = (x: number, y: number, z: number, i: number, k = 1) => {
  const w = weather(x, y, z), r = 0.9 + 0.16 * rnd("it", i);
  return new THREE.Color(w[0] * r * k, w[1] * r * k, w[2] * r * k);
};

function buildLists(): Lists {
  const L: Lists = { pillar: [], kudu: [], kuta: [], shala: [], niche: [], figure: [], panel: [], yali: [], nandi: [] };
  let n = 0, inPorch = false;
  const add = (kind: Kind, m: THREE.Matrix4, y0: number, y1: number, k = 1) => {
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    L[kind].push({ m, y0, y1, c: kind === "panel" ? new THREE.Color(1, 1, 1) : tint(p.x, (y0 + y1) / 2, p.z, n++, k), porch: inPorch });
  };
  /** how far the wall's projecting bay stands out at a point along a face of the two-storey wall */
  const bayOut = (o: number) => (Math.abs(o) <= 3 ? 0.45 : Math.abs(Math.abs(o) - 8.5) <= 1.6 ? 0.25 : 0);
  /** a parapet (hara) of miniature shrines on a ledge: kutas at the corners (or Nandis on the top), a shala in the
   * middle of each face, small kutas and shalas between */
  const hara = (h: number, y: number, s: number, top = false) => {
    const kH = 1.37 * s;
    if (!top) for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]] as P2[]) add("kuta", M(sx * (h - s * 0.5), y, sz * (h - s * 0.5), s, s, s), y, y + kH);
    for (const f of faces(h - s * 0.3)) {
      const shL = Math.min(f.half * 0.32, s * 2.6);
      add("shala", M(f.x, y, f.z, shL, s * 1.05, s * 1.05, f.ry), y, y + 1.08 * s);
      const room0 = shL / 2 + s * 0.15, room1 = f.half - s * (top ? 2.5 : 1.05);
      const step = s * 1.45;
      const cnt = Math.max(0, Math.floor((room1 - room0) / step));
      for (let k = 0; k < cnt; k++) {
        const off = room0 + (k + 0.5) * ((room1 - room0) / cnt);
        for (const sg of [-1, 1]) {
          const x = f.x + f.ax * sg * off, z = f.z + f.az * sg * off;
          if (k % 2 === 0) add("kuta", M(x, y, z, s * 0.66, s * 0.74, s * 0.66, f.ry), y, y + kH * 0.74);
          else add("shala", M(x, y, z, s * 1.15, s * 0.8, s * 0.8, f.ry), y, y + 0.86 * s);
        }
      }
    }
  };
  /** kudus along a cornice (each face from -half to half), skipping where `skip` says */
  const kudus = (h: number, y: number, s: number, out: number, skip?: (f: number, o: number) => boolean, more?: (o: number) => number) => {
    faces(h).forEach((f, fi) => {
      const cnt = Math.max(1, Math.floor((f.half * 2 - s) / (s * 1.75)));
      for (let i = 0; i < cnt; i++) {
        const o = -f.half + s * 0.5 + ((i + 0.5) * (f.half * 2 - s)) / cnt;
        if (skip?.(fi, o)) continue;
        const ou = out + (more ? more(o) : 0);
        add("kudu", M(f.x + f.ax * o + f.nx * ou, y, f.z + f.az * o + f.nz * ou, s, s, s * 0.8, f.ry, -0.45), y, y + s);
      }
    });
  };
  /** pilasters along a wall face between y0 and y1, every `step`, skipping the niches' spans */
  const pilasters = (h: number, y0: number, y1: number, w: number, step: number, keepOut: (f: number, o: number) => boolean, dz = 0, more?: (o: number) => number) => {
    faces(h).forEach((f, fi) => {
      const cnt = Math.floor((f.half * 2) / step);
      for (let i = 0; i <= cnt; i++) {
        const o = -f.half + 0.3 + (i * (f.half * 2 - 0.6)) / cnt;
        if (keepOut(fi, o)) continue;
        const d = dz + (more ? more(o) : 0);
        add("pillar", M(f.x + f.ax * o + f.nx * d, y0, f.z + f.az * o + f.nz * d, w, y1 - y0, w * 0.6, f.ry), y0, y1);
      }
    });
  };

  // ---- the two-storey wall: bays (central +-3, sides at +-8.5) with niches, pilasters between
  const NICHES: [number, number][] = [[0, 0.45], [-4.6, 0], [4.6, 0], [-8.5, 0.25], [8.5, 0.25], [-12, 0], [12, 0]];
  const wallStorey = (w: number, y0: number, y1: number, nh: number) => {
    faces(w).forEach((f, fi) => {
      for (const [o, out] of NICHES) {
        if (fi === 0 && Math.abs(o) < PO.hx + 0.5 && y0 < PO.top) continue; // behind the porch
        const x = f.x + f.ax * o + f.nx * (out + 0.02), z = f.z + f.az * o + f.nz * (out + 0.02);
        const y = y0 + 0.45, sc = nh / 1.9;
        add("niche", M(x, y, z, sc * 1.2, sc, sc, f.ry), y, y + 2.46 * sc);
        add("panel", M(x - f.nx * 0.01, y + 0.78 * sc, z - f.nz * 0.01, 1.0 * sc * 1.2, 1.4 * sc, 1, f.ry), y, y + 1.6 * sc);
        add("figure", M(x + f.nx * 0.06, y + 0.2 * sc, z + f.nz * 0.06, sc * 1.15, sc * 1.05, sc * 1.15, f.ry), y, y + 1.55 * sc, 0.92);
      }
    });
    const near = (fi: number, o: number) => NICHES.some(([c]) => Math.abs(o - c) < 1.25) || (fi === 0 && Math.abs(o) < PO.hx + 0.6 && y0 < PO.top);
    pilasters(w, y0, y1, 0.32, 1.05, near, 0.08, bayOut);
  };
  wallStorey(W1, Y_BASE, 9.6, 3.0);
  wallStorey(W2, 11.3, 15.6, 2.7);
  kudus(W1, 9.75, 0.62, 0.55, (fi, o) => fi === 0 && Math.abs(o) < PO.hx + 0.5, bayOut);
  kudus(W2, 15.75, 0.58, 0.5, undefined, bayOut);
  // the yali frieze on the base's recessed band and the vyala band between the wall storeys
  faces(B - 0.75).forEach((f) => {
    const cnt = Math.floor((f.half * 2) / 1.05);
    for (let i = 0; i < cnt; i++) {
      const o = -f.half + 0.5 + (i * (f.half * 2 - 1)) / (cnt - 1);
      if (f.nz > 0 && Math.abs(o) < PO.hx) continue;
      add("yali", M(f.x + f.ax * o, 2.45, f.z + f.az * o, 0.75, 0.75, 0.6, f.ry), 2.45, 3.05);
    }
  });
  faces(W1 - 0.15).forEach((f) => {
    const cnt = Math.floor((f.half * 2) / 0.8);
    for (let i = 0; i < cnt; i++) {
      const o = -f.half + 0.4 + (i * (f.half * 2 - 0.8)) / (cnt - 1);
      add("yali", M(f.x + f.ax * o, 10.72, f.z + f.az * o, 0.55, 0.66, 0.45, f.ry), 10.72, 11.25);
    }
  });
  // the hara on top of the wall
  hara(W2 + 0.15, Y_WALL, 1.1);

  // ---- the 13 storeys
  for (let i = 0; i < 13; i++) {
    const a = Y_WALL + i * H_ST, w = wAt(i), s = lerp(0.98, 0.72, i / 12);
    const bay = Math.max(1.1, w * 0.24);
    pilasters(w, a, a + 1.85, 0.2, 1.3, (_f, o) => Math.abs(o) < bay + 0.3, 0.04);
    // the central bay's arched niche (a kudu window) on each face
    faces(w + 0.35).forEach((f) => add("kudu", M(f.x, a + 0.75, f.z, 1.1 * s, 1.0 * s, 0.7, f.ry), a + 0.75, a + 1.85));
    kudus(w, a + 1.88, 0.42 * s + 0.12, 0.33, undefined, (o) => (Math.abs(o) <= bay ? 0.35 : 0));
    hara(w + 0.12, a + H_ST, s, i === 12);
  }
  // the Nandi pairs at the corners of the top platform, each facing out along a face
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]] as P2[]) {
    add("nandi", M(sx * 4.5, Y_PLAT, sz * 3.62, 1, 1, 1, sx > 0 ? Math.PI / 2 : -Math.PI / 2), Y_PLAT, Y_PLAT + 1.05);
    add("nandi", M(sx * 3.62, Y_PLAT, sz * 4.5, 1, 1, 1, sz > 0 ? 0 : Math.PI), Y_PLAT, Y_PLAT + 1.05);
  }

  // the neck's niches with deities on its four faces and pilasters at its corners
  {
    const y0 = Y_PLAT + 0.3, y1 = Y_TOP - 0.62, sc = 0.62;
    faces(GRIVA - 0.2).forEach((f) => {
      add("niche", M(f.x + f.nx * 0.03, y0, f.z + f.nz * 0.03, sc * 1.2, sc, sc, f.ry), y0, y0 + 2.46 * sc);
      add("panel", M(f.x + f.nx * 0.02, y0 + 0.78 * sc, f.z + f.nz * 0.02, 1.2 * sc, 1.4 * sc, 1, f.ry), y0, y0 + 1.5 * sc);
      add("figure", M(f.x + f.nx * 0.08, y0 + 0.2 * sc, f.z + f.nz * 0.08, sc * 1.15, sc * 1.05, sc * 1.15, f.ry), y0, y0 + 1.5 * sc, 0.92);
      for (const o of [-2.6, -1.5, 1.5, 2.6]) add("pillar", M(f.x + f.ax * o + f.nx * 0.04, y0, f.z + f.az * o + f.nz * 0.04, 0.24, y1 - y0, 0.15, f.ry), y0, y1);
    });
  }

  // ---- the porch: pilasters, a hara on its roof, door guardians
  inPorch = true;
  const pz = (PO.z0 + PO.z1) / 2, phz = (PO.z1 - PO.z0) / 2, pw = PO.hx - 1.0;
  faces(pw, 0, pz, phz - 1.0).forEach((f, fi) => {
    if (fi === 2) return; // against the tower
    const cnt = Math.floor((f.half * 2) / 1.2);
    for (let i = 0; i <= cnt; i++) {
      const o = -f.half + 0.3 + (i * (f.half * 2 - 0.6)) / cnt;
      if (fi === 0 && Math.abs(o) < 2.2) continue; // the doorway
      if (fi !== 0 && Math.abs(o) < 1.5) continue; // the side niche
      add("pillar", M(f.x + f.ax * o + f.nx * 0.08, Y_BASE, f.z + f.az * o + f.nz * 0.08, 0.34, 9.2 - Y_BASE, 0.2, f.ry), Y_BASE, 9.2);
    }
    if (fi !== 0) {
      const x = f.x + f.nx * 0.05, z = f.z + f.nz * 0.05;
      add("niche", M(x, Y_BASE + 0.4, z, 1.6, 1.4, 1.4, f.ry), Y_BASE, 8.4);
      add("panel", M(x - f.nx * 0.01, Y_BASE + 0.4 + 1.1, z - f.nz * 0.01, 1.65, 1.95, 1, f.ry), Y_BASE, 8);
      add("figure", M(x + f.nx * 0.08, Y_BASE + 0.65, z + f.nz * 0.08, 1.5, 1.45, 1.5, f.ry), Y_BASE, 8, 0.92);
    }
  });
  for (const s of [-1, 1]) add("pillar", M(s * 1.45, Y_BASE, PO.z1 - 0.95, 0.4, 4.4, 0.3), Y_BASE, Y_BASE + 4.4); // the door jambs
  for (const s of [-1, 1]) add("figure", M(s * 2.55, Y_BASE, PO.z1 - 0.75, 2.3, 2.35, 2.3, -s * 0.25), Y_BASE, Y_BASE + 3.1, 0.9); // dvarapalas
  kudus(pw, 9.3, 0.55, 0.5, (fi) => fi === 2);
  // the hara on the porch roof (a rectangle: kutas at the front corners, shalas along)
  for (const sx of [-1, 1]) add("kuta", M(sx * (PO.hx - 0.75), PO.top, PO.z1 - 0.9, 0.95, 0.95, 0.95), PO.top, PO.top + 1.3);
  for (const sx of [-1, 1]) for (const z of [PO.z0 + 1.8, pz + 0.4]) add("shala", M(sx * (PO.hx - 0.55), PO.top, z, 1.9, 0.9, 0.9, Math.PI / 2), PO.top, PO.top + 1);
  for (const x of [-3.2, 3.2]) add("shala", M(x, PO.top, PO.z1 - 0.55, 1.7, 0.9, 0.9), PO.top, PO.top + 1);
  return L;
}
let _lists: Lists | null = null;
const lists = () => (_lists ??= buildLists());

// ---- the big masses -------------------------------------------------------------------------------------------------

/** projecting bays (rectangles in plan: centre along the face, half length, how far out, the heights) */
type Bay = { ry: number; o: number; hx: number; out: number; d: number; y0: number; y1: number; prof: P2[] };
function bays(): Bay[] {
  const list: Bay[] = [];
  const RY = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  for (const ry of RY) {
    for (const [o, hx, out] of [[0, 3, 0.45], [-8.5, 1.6, 0.25], [8.5, 1.6, 0.25]] as [number, number, number][]) {
      list.push({ ry, o, hx, out, d: W1, y0: Y_BASE, y1: 10.65, prof: [[0, Y_BASE], [0, 9.6], ...kapota(0, 9.6, 10.65, 0.95).slice(1)] });
      list.push({ ry, o, hx, out, d: W2, y0: 11.3, y1: 16.55, prof: [[0, 11.3], [0, 15.6], ...kapota(0, 15.6, 16.55, 0.85).slice(1)] });
    }
    for (let i = 0; i < 13; i++) {
      const a = Y_WALL + i * H_ST, w = wAt(i), hx = Math.max(1.1, w * 0.24);
      list.push({ ry, o: 0, hx, out: 0.35, d: w, y0: a, y1: a + 2.4, prof: [[0, a], [0, a + 1.85], ...kapota(0, a + 1.85, a + 2.4, 0.5).slice(1)] });
    }
  }
  return list;
}
/** the bay's transform: local box (hx along x, depth 1 along z, front face at z = 0.5) to its place on the face */
const bayXf = (b: Bay) => new THREE.Matrix4().makeRotationY(b.ry).multiply(new THREE.Matrix4().makeTranslation(b.o, 0, b.d + b.out - 0.5));

function buildMasses() {
  const col = (x: number, y: number, z: number) => weather(x, y, z);
  const body = sweep(rectCorners(0, 0), refine(profile()), { seg: 0.6, color: col });
  const bayGeos = bays().map((b) => sweep(rectCorners(b.hx, 0.5), refine(b.prof), { seg: 0.7, color: col, cap: true, xf: bayXf(b) }));
  // the porch: the base's mouldings, its wall, cornice and flat roof
  const pz = (PO.z0 + PO.z1) / 2, phz = (PO.z1 - PO.z0) / 2;
  const pxf = new THREE.Matrix4().makeTranslation(0, 0, pz);
  const porchProf: P2[] = [...BASE_PROF(), [-1.0, 9.2], ...kapota(-1.0, 9.2, 10.05, 0.8).slice(1), [-0.85, 10.1], [-0.85, PO.top]];
  const porch = sweep(rectCorners(PO.hx, phz), refine(porchProf), { seg: 0.6, color: col, cap: true, xf: pxf });
  // its gopuram-like roof: a stepped tier and a great wagon vault running front to back with kudu gables
  const vault: THREE.BufferGeometry[] = [];
  vault.push(sweep(rectCorners(PO.hx - 2.2, phz - 1.9), [[0, PO.top], [0, PO.top + 0.9], ...kapota(0, PO.top + 0.9, PO.top + 1.4, 0.35).slice(1), [0, PO.top + 1.5]], { color: col, cap: true, xf: pxf }));
  const cross: P2[] = [];
  for (let i = 0; i <= 18; i++) { const a = Math.PI - (i / 18) * Math.PI; cross.push([2.9 * Math.cos(a), PO.top + 1.5 + 3.0 * Math.pow(Math.sin(a), 0.75)]); }
  const vb = bar(cross, 6.2, 0.08);
  vb.rotateY(Math.PI / 2); vb.translate(0, 0, pz);
  vault.push(vb);
  // the brow of the vault's front gable: a great kudu arch
  vault.push(at(kuduGeo(), 0, PO.top + 1.3, pz + 3.15, 6.4, 3.6, 2.0));
  vault.push(at(kuduGeo(), 0, PO.top + 1.3, pz - 3.15, 6.4, 3.6, 2.0, Math.PI));
  // pot finials along the ridge
  for (let k = 0; k < 7; k++) vault.push(at(lathe([[0, 0], [0.32, 0.06], [0.22, 0.3], [0.35, 0.5], [0.22, 0.75], [0.08, 0.95], [0, 1.05]], 10), 0, PO.top + 4.4, pz - 2.6 + k * (5.2 / 6)));
  const vaultGeo = merge(vault);
  const vc = new Float32Array(vaultGeo.getAttribute("position").count * 3);
  const vp = vaultGeo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < vp.count; i++) { const w = weather(vp.getX(i), vp.getY(i), vp.getZ(i)); vc.set(w, i * 3); }
  vaultGeo.setAttribute("color", new THREE.BufferAttribute(vc, 3));
  // steps up to the porch with curled elephant-trunk balustrades
  const steps: THREE.BufferGeometry[] = [];
  const NS = 7, rise = Y_BASE / NS, run = 0.5;
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  for (let k = 0; k < NS; k++) { sh.lineTo(k * run, (k + 1) * rise); sh.lineTo((k + 1) * run, (k + 1) * rise); }
  sh.lineTo(NS * run, 0); sh.lineTo(0, 0);
  const st = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
  st.translate(0, 0, -1.8); st.rotateY(Math.PI / 2); st.translate(0, 0, PO.z1 + NS * run);
  scaleUV(st, 1 / 2);
  steps.push(st);
  for (const s of [-1, 1]) {
    const L0 = NS * run;
    const tr = new THREE.Shape();
    tr.moveTo(0, 0); tr.lineTo(0, Y_BASE + 0.9);
    tr.quadraticCurveTo(L0 * 0.55, Y_BASE + 0.6, L0 - 0.1, 0.95);
    tr.absarc(L0 - 0.1, 0.475, 0.475, Math.PI / 2, -Math.PI / 2, true);
    tr.lineTo(0, 0);
    const eye = new THREE.Path(); eye.absarc(L0 - 0.1, 0.475, 0.2, 0, TAU, false); tr.holes.push(eye);
    const g = new THREE.ExtrudeGeometry(tr, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 10 });
    g.translate(0, 0, -0.275); g.rotateY(-Math.PI / 2); g.translate(s * 2.1, 0, PO.z1);
    scaleUV(g, 1 / 2);
    steps.push(g);
  }
  return { body, bays: merge(bayGeos), porch, vault: vaultGeo, steps: merge(steps) };
}
type Masses = ReturnType<typeof buildMasses>;
let _masses: Masses | null = null;
const masses = () => (_masses ??= buildMasses());

/** the inscription band round the base (on the jagati's flat face, between the mouldings) */
let _ins: THREE.BufferGeometry | null = null;
const insGeo = () => (_ins ??= (() => {
  const parts: THREE.BufferGeometry[] = [];
  for (const f of faces(B - 0.2 + 0.012)) {
    const segs: [number, number][] = f.nz > 0 ? [[-f.half, -PO.hx - 0.2], [PO.hx + 0.2, f.half]] : [[-f.half, f.half]];
    for (const [a, b] of segs) {
      const L = b - a, g = new THREE.PlaneGeometry(L, 0.78);
      const u = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let i = 0; i < u.count; i++) u.setX(i, (u.getX(i) * L) / 9 + a / 9);
      g.rotateY(f.ry);
      g.translate(f.x + f.ax * (a + b) / 2, 0.95, f.z + f.az * (a + b) / 2);
      parts.push(g);
    }
  }
  return merge(parts);
})());

// ---- the capstone and the finial ------------------------------------------------------------------------------------

/** the capstone's profile: the square block, then (octagonal) the neck, the bulbous dome, the lotus top */
function capstoneGeos() {
  const blk = rectSweep(0, 0, [[CAP_HALF, 0], [CAP_HALF, 0.5], [CAP_HALF - 0.12, 0.6], [CAP_HALF - 0.12, 0.66], [CAP_HALF - 0.3, 0.7], [2.95, 0.7]], { tile: H_ST, cap: true, seg: 0.6 });
  // the neck, a crisp fillet, then the dome swelling out and closing in to the lotus collar
  const dome: P2[] = [[2.95, 0.7], [2.95, 0.95], [3.12, 1.0], [3.12, 1.16], [2.85, 1.2], [2.85, 1.32], [3.25, 1.42]];
  for (let i = 0; i <= 18; i++) {
    const a = -0.3 + (i / 18) * (Math.PI / 2 + 0.3 - 0.32);
    dome.push([3.6 * Math.cos(a), 2.3 + 2.55 * Math.sin(a)]);
  }
  dome.push([0.62, 4.9], [0.78, 4.95], [0.82, 5.05], [0.7, 5.15], [0.55, 5.3], [0.42, CAP_H], [0.01, CAP_H]);
  const oct = sweep(polyCorners(8), dome, { tile: H_ST, seg: 0.6 });
  const gs = geos();
  const parts: THREE.BufferGeometry[] = [blk, oct];
  // great kudu windows with a face on the four cardinal faces, ribs at the octagon's corners, lotus petals at the top
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    if (k % 2 === 0) parts.push(at(gs.kudu, Math.sin(a) * 3.6, 1.45, Math.cos(a) * 3.6, 1.9, 1.75, 1.6, a, -0.12));
    else parts.push(at(gs.kudu, Math.sin(a) * 3.66, 1.75, Math.cos(a) * 3.66, 1.0, 0.95, 1.2, a, -0.15));
  }
  for (let k = 0; k < 16; k++) {
    const a = (k * TAU) / 16;
    parts.push(at(gs.petal, Math.sin(a) * 0.15, 4.85, Math.cos(a) * 0.15, 0.55, 0.9, 0.55, a, -0.5));
  }
  return merge(parts);
}
let _cap: THREE.BufferGeometry | null = null;
const capGeo = () => (_cap ??= capstoneGeos());
let _kal: THREE.BufferGeometry | null = null;
/** the kalasha: lotus base, the pot, two bulbs and the spire, gilt copper (about 3.7 m) */
const kalGeo = () => (_kal ??= (() => {
  const h = KAL_H;
  const pts: P2[] = [
    [0.01, 0], [0.62, 0], [0.7, 0.06], [0.66, 0.14], [0.5, 0.2], [0.55, 0.26],
    [0.78, 0.42], [0.9, 0.62], [0.9, 0.8], [0.78, 1.0], [0.5, 1.14], [0.36, 1.22], [0.4, 1.3], [0.36, 1.38],
    [0.5, 1.5], [0.58, 1.66], [0.52, 1.84], [0.32, 1.95], [0.26, 2.02], [0.32, 2.08], [0.26, 2.14],
    [0.36, 2.24], [0.38, 2.36], [0.28, 2.46], [0.17, 2.58], [0.12, 2.9], [0.08, h - 0.32], [0.12, h - 0.25], [0.11, h - 0.15], [0.05, h - 0.05], [0.01, h],
  ];
  const g = lathe(pts, 28);
  const rings: THREE.BufferGeometry[] = [g];
  for (const [y, r] of [[0.42, 0.79], [1.0, 0.79], [1.5, 0.5], [2.24, 0.36]] as P2[]) { const t = new THREE.TorusGeometry(r, 0.035, 5, 28); t.rotateX(Math.PI / 2); t.translate(0, y, 0); rings.push(t); }
  return merge(rings);
})());

/** the capstone block alone (the octagonal dome-shaped shikhara stone on its square base), origin at the centre of
 * its bottom face, in metres: to draw it on a sledge, a ramp or the top */
export const Capstone: React.FC<{ material?: THREE.Material }> = ({ material }) => {
  const b = base();
  return <mesh geometry={capGeo()} material={material ?? b.part} castShadow receiveShadow />;
};

// ---- the component --------------------------------------------------------------------------------------------------

const KINDS_WHOLE: Kind[] = ["kuta", "shala", "nandi", "figure", "niche", "yali"];
const KINDS_CLIP: Kind[] = ["pillar", "kudu", "panel"];

export const Vimana: React.FC<{
  /** 0..1: the tower course by course from the ground (n / VIMANA_COURSES shows n courses; the capstone and finial
   * only at 1) */
  built?: number;
  /** 0..1: the capstone alone on the top course (shown while > 0; it slides from `capFrom` to its seat as cap goes to
   * 1). Ignored at built 1, where the whole top is drawn. */
  cap?: number;
  /** where the capstone starts (metres, relative to its seat) when `cap` is just above 0 */
  capFrom?: V3;
  /** the paved court round the tower */
  court?: boolean;
  /** the porch on the east (+z) face */
  porch?: boolean;
}> = ({ built = 1, cap = 0, capFrom = [0, 0, 0], court = true, porch = true }) => {
  const cut = vimanaCut(built);
  const b = base(), gs = geos(), ms = masses(), ls = lists();
  const group = useRef<THREE.Group>(null);
  const clip = useMemo(() => {
    const plane = new THREE.Plane();
    const mk = <T extends THREE.Material>(m: T) => { const c = m.clone() as T; c.clippingPlanes = [plane]; c.clipShadows = true; return c; };
    return { plane, body: mk(b.body), part: mk(b.part), dark: mk(b.dark) };
  }, [b]);
  useLayoutEffect(() => {
    const g = group.current;
    if (g) g.updateWorldMatrix(true, false);
    const mw = g ? g.matrixWorld : new THREE.Matrix4();
    clip.plane.set(new THREE.Vector3(0, -1, 0), Number.isFinite(cut) ? cut + 0.004 : 1e6).applyMatrix4(mw);
  });
  const shown = useMemo(() => {
    const out = {} as Record<Kind, { mats: THREE.Matrix4[]; cols: THREE.Color[] }>;
    for (const k of [...KINDS_WHOLE, ...KINDS_CLIP]) {
      const whole = KINDS_WHOLE.includes(k);
      const items = ls[k].filter((it) => (porch || !it.porch) && (whole ? it.y1 <= cut + 0.01 : it.y0 < cut));
      out[k] = { mats: items.map((it) => it.m), cols: items.map((it) => it.c) };
    }
    return out;
  }, [cut, ls, porch]);
  // the fresh top of the last course laid: the tower's section there (and its bays' and the porch's)
  const section = useMemo(() => {
    if (!Number.isFinite(cut) || cut <= 0.01) return null;
    const rects: { x: number; z: number; hx: number; hz: number; ry: number }[] = [];
    const h = vimanaHalf(cut);
    if (h > 0.05) rects.push({ x: 0, z: 0, hx: h, hz: h, ry: 0 });
    for (const bay of bays()) {
      if (cut < bay.y0 || cut > bay.y1) continue;
      let d = 0;
      for (let j = 1; j < bay.prof.length; j++) { const a = bay.prof[j - 1]!, c = bay.prof[j]!; if (cut >= a[1] && cut <= c[1]) d = Math.max(d, lerp(a[0], c[0], (cut - a[1]) / Math.max(1e-6, c[1] - a[1]))); }
      const zc = bay.d + bay.out - 0.5;
      rects.push({ x: Math.cos(bay.ry) * bay.o + Math.sin(bay.ry) * zc, z: -Math.sin(bay.ry) * bay.o + Math.cos(bay.ry) * zc, hx: bay.hx + d, hz: 0.5 + d, ry: bay.ry });
    }
    if (porch && cut < PO.top) {
      const pp: P2[] = [...BASE_PROF(), [-1.0, 9.2], ...kapota(-1.0, 9.2, 10.05, 0.8).slice(1), [-0.85, 10.1], [-0.85, PO.top]];
      let d = -2;
      for (let j = 1; j < pp.length; j++) { const a = pp[j - 1]!, c = pp[j]!; if (cut >= Math.min(a[1], c[1]) && cut <= Math.max(a[1], c[1])) d = Math.max(d, Math.abs(c[1] - a[1]) < 1e-6 ? Math.max(a[0], c[0]) : lerp(a[0], c[0], (cut - a[1]) / (c[1] - a[1]))); }
      rects.push({ x: 0, z: (PO.z0 + PO.z1) / 2, hx: PO.hx + d, hz: (PO.z1 - PO.z0) / 2 + d, ry: 0 });
    }
    return rects;
  }, [cut, porch]);
  const topDone = built >= 1;
  const capOn = !topDone && cap > 0;
  const k = clamp01(cap);
  const capPos: V3 = [capFrom[0] * (1 - k), Y_TOP + capFrom[1] * (1 - k), capFrom[2] * (1 - k)];
  return (
    <group ref={group}>
      {court && <Court />}
      <mesh geometry={ms.body} material={clip.body} castShadow receiveShadow />
      <mesh geometry={ms.bays} material={clip.body} castShadow receiveShadow />
      {cut >= 1.4 && <mesh geometry={insGeo()} material={b.inscription} receiveShadow />}
      {porch && (
        <group>
          <mesh geometry={ms.porch} material={clip.body} castShadow receiveShadow />
          <mesh geometry={ms.steps} material={clip.part} castShadow receiveShadow />
          {cut >= PO.top + 4.5 && <mesh geometry={ms.vault} material={b.body} castShadow receiveShadow />}
          {/* the doorway */}
          {cut > Y_BASE + 4 && <mesh position={[0, Y_BASE + 2.05, PO.z1 - 0.985]} material={b.dark}><planeGeometry args={[2.5, 4.1]} /></mesh>}
        </group>
      )}
      {KINDS_WHOLE.map((kd) => <Inst key={kd} geo={gs[kd]} mat={b.part} mats={shown[kd].mats} colors={shown[kd].cols} />)}
      <Inst geo={gs.pillar} mat={clip.part} mats={shown.pillar.mats} colors={shown.pillar.cols} />
      <Inst geo={gs.kudu} mat={clip.part} mats={shown.kudu.mats} colors={shown.kudu.cols} />
      <Inst geo={gs.panel} mat={clip.dark} mats={shown.panel.mats} shadow={false} />
      {section && section.map((r, i) => (
        <mesh key={i} position={[r.x, cut + 0.006, r.z]} rotation={[-Math.PI / 2, 0, r.ry]} material={b.cut} receiveShadow>
          <planeGeometry args={[2 * r.hx, 2 * r.hz]} />
        </mesh>
      ))}
      {topDone && (
        <group position={[0, Y_TOP, 0]}>
          <Capstone />
          <mesh geometry={kalGeo()} material={b.gilt} position={[0, CAP_H, 0]} castShadow receiveShadow />
        </group>
      )}
      {capOn && <group position={capPos}><Capstone /></group>}
    </group>
  );
};

/** the paved court: granite slabs to 28 m round the tower's centre, a low kerb */
let _court: THREE.BufferGeometry | null = null;
const courtGeo = () => (_court ??= (() => {
  const g = rectSweep(28, 28, [[0, -0.3], [0, 0.0], [-0.08, 0.04], [-0.3, 0.04]], { tile: 4, cap: true });
  return g;
})());
const Court: React.FC = () => <mesh geometry={courtGeo()} material={base().pave} receiveShadow />;

export default {};
