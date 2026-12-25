// Bhim Shila, the boulder that lodged behind the Kedarnath temple in the flood of June 2013, and the flood's tumbling
// boulders (first made for v-20261226-72), in metres. From the temple's Wikipedia page, Commons photos of the rock
// behind the temple and travel descriptions (about 6 m wide and 3.5 m tall above the ground, a broad, slightly
// pyramidal grey gneiss block with a flat face turned to the temple's back wall and rounded, worn edges). Today the
// face carries sindoor rubbed on by pilgrims and ash tripundra marks, marigold garlands hang on it and lie at its foot,
// a brass plate with a ghee lamp, a lota and incense stands on a low stone in front, and a steel railing on a stone
// kerb keeps the crowd back; the rock sits in a bed of mud and gravel in the stone paving behind the temple.
//
// Coordinates: x across the face (the rock's width), y up (the paving's top at y = 0), z out of the flat face (the
// temple stands toward +z, the flood came from -z, so impact scars sit on the back and top). One unit = one metre.
// Exports: `SHILA` (sizes and points), `rockGeometry` (any seeded rock), `BhimShila`, `Boulder`, `BOULDER_SET` +
// `Boulders`, `ImpactBurst` (chips and dust on a hit frame), `Marigold` geometry helper.
// Pure functions of their props and the frame (no clocks, no Math.random; seeded noise only); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { bevelBoxGeometry } from "../Bevel";
import { steel, copper } from "../materials";

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = (s: string, i: number | string) => random(`bs${s}:${i}`);

// ---- seeded value noise -------------------------------------------------------------------------------------------

function seedInt(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h | 0;
}
function hash3(x: number, y: number, z: number, s: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(s, 1103515245);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
function vnoise(x: number, y: number, z: number, s: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz, s);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), u), x10 = lerp(c(0, 1, 0), c(1, 1, 0), u);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), u), x11 = lerp(c(0, 1, 1), c(1, 1, 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w) * 2 - 1;
}
function fbm(x: number, y: number, z: number, s: number, oct = 4): number {
  let a = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { a += amp * vnoise(x * f, y * f, z * f, s + i * 97); f *= 2.03; amp *= 0.5; }
  return a;
}

// ---- textures -----------------------------------------------------------------------------------------------------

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
function dots(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, alpha: number, stretch = 1) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.35 + rnd(seed, i * 7) * 0.65);
    g.fillStyle = cols[Math.floor(rnd(seed, i * 7 + 1) * cols.length)]!;
    const r = r0 + rnd(seed, i * 7 + 2) * (r1 - r0);
    g.beginPath();
    g.ellipse(rnd(seed, i * 7 + 3) * w, rnd(seed, i * 7 + 4) * h, r * stretch, r * (0.5 + rnd(seed, i * 7 + 5) * 0.6), 0.25 + (rnd(seed, i * 7 + 6) - 0.5) * 0.5, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Himalayan gneiss/granite: grey ground, black mica flecks, white feldspar, faint wavy foliation bands, hairline cracks.
 * Tiles every `TILE` metres of rock surface. */
export function graniteMap(tone = "#9c9a93", seed = "g") {
  return canvasTex(`gran${tone}${seed}`, 1024, 1024, (g) => {
    g.fillStyle = tone; g.fillRect(0, 0, 1024, 1024);
    // foliation: soft wavy bands
    for (let b = 0; b < 14; b++) {
      const y0 = rnd(seed + "fb", b) * 1024, amp = 10 + rnd(seed + "fa", b) * 30, th = 8 + rnd(seed + "ft", b) * 40;
      g.globalAlpha = 0.1 + rnd(seed + "fo", b) * 0.12;
      g.fillStyle = rnd(seed + "fc", b) > 0.5 ? "#5f5d58" : "#c9c6bd";
      g.beginPath();
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y0 + Math.sin(x * 0.006 + b) * amp);
      for (let x = 1024; x >= 0; x -= 16) g.lineTo(x, y0 + th + Math.sin(x * 0.006 + b) * amp);
      g.fill();
    }
    g.globalAlpha = 1;
    dots(g, seed + "m", 1024, 1024, 220, ["#86847c", "#b1aea5", "#77756e"], 30, 110, 0.18);
    dots(g, seed + "w", 1024, 1024, 2600, ["#e2dfd6", "#d0ccc2", "#c4b8aa"], 1.5, 5, 0.6, 1.6);
    dots(g, seed + "b", 1024, 1024, 5200, ["#2c2a27", "#3d3a35", "#4a4741"], 0.7, 2.6, 0.75, 1.8);
    dots(g, seed + "p", 1024, 1024, 500, ["#a98f80", "#b49b8b"], 1.5, 4, 0.45);
    // hairline cracks
    g.strokeStyle = "rgba(30,28,25,0.55)";
    for (let k = 0; k < 9; k++) {
      g.lineWidth = 0.8 + rnd(seed + "cw", k) * 1.6;
      g.beginPath();
      let x = rnd(seed + "cx", k) * 1024, y = rnd(seed + "cy", k) * 1024, a = rnd(seed + "ca", k) * TAU;
      g.moveTo(x, y);
      const n = 8 + Math.floor(rnd(seed + "cn", k) * 14);
      for (let i = 0; i < n; i++) { a += (rnd(seed + "cd", k * 50 + i) - 0.5) * 1.1; x += Math.cos(a) * 18; y += Math.sin(a) * 18; g.lineTo(x, y); }
      g.stroke();
    }
  });
}
function graniteRough(seed = "g") {
  return canvasTex(`granR${seed}`, 512, 512, (g) => {
    g.fillStyle = "#d6d6d6"; g.fillRect(0, 0, 512, 512);
    dots(g, seed + "r", 512, 512, 2500, ["#ffffff", "#a8a8a8", "#8a8a8a"], 0.6, 2.4, 0.7);
  }, false);
}

/** Pilgrims' marks for the flat face, drawn over the face's own 0..1 uv: sindoor rubbed on by hands (orange-red,
 * patchy where the grain shows through), handprints, drips, turmeric, three ash tripundra lines with a red bindu. */
function sindoorMap() {
  return canvasTex("sindoor4", 2048, 1024, (g) => {
    g.clearRect(0, 0, 2048, 1024);
    /** a crisp jagged patch: a wobbly polygon filled solid */
    const patch = (cx: number, cy: number, rx: number, ry: number, col: string, a: number, seed: string) => {
      g.globalAlpha = a; g.fillStyle = col;
      g.beginPath();
      const n = 34;
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * TAU;
        const w = 0.72 + 0.28 * rnd(seed, i % n) + 0.12 * Math.sin(t * 5 + rnd(seed, 99) * 6);
        g.lineTo(cx + Math.cos(t) * rx * w, cy + Math.sin(t) * ry * w);
      }
      g.closePath(); g.fill();
    };
    /** a smear: a thick wobbly stroke, as a thumb or palm drags the paste */
    const smear = (x: number, y: number, len: number, ang: number, wdt: number, col: string, a: number, seed: string) => {
      g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath(); g.moveTo(x, y);
      for (let i = 1; i <= 6; i++) {
        const u = i / 6;
        g.lineTo(x + Math.cos(ang) * len * u + (rnd(seed, i) - 0.5) * wdt * 0.6, y + Math.sin(ang) * len * u + (rnd(seed, i + 9) - 0.5) * wdt * 0.6);
      }
      g.stroke();
    };
    // v = 0 is the face's bottom: canvas y grows downward, so hand height (about 1-1.8 m) sits around y 450-700
    patch(1010, 600, 330, 170, "#c9361c", 0.9, "pa");
    patch(760, 520, 150, 110, "#b3261a", 0.92, "pb");
    patch(1290, 640, 170, 120, "#de5a1e", 0.9, "pc");
    patch(1120, 470, 120, 70, "#e89a1a", 0.85, "pd"); // turmeric
    patch(620, 690, 90, 60, "#c9361c", 0.85, "pe");
    patch(1450, 520, 80, 60, "#b3261a", 0.85, "pf");
    for (let k = 0; k < 26; k++) {
      smear(560 + rnd("smx", k) * 960, 420 + rnd("smy", k) * 330, 60 + rnd("sml", k) * 170, (rnd("sma", k) - 0.5) * 1.6 + (k % 2 ? Math.PI : 0), 14 + rnd("smw", k) * 30, ["#c9361c", "#b3261a", "#de5a1e", "#e07a1c"][k % 4]!, 0.85, `sm${k}`);
    }
    // handprints pressed on (darker red, crisp): a palm, four fingers spread above it, a thumb to the side
    for (let k = 0; k < 5; k++) {
      const x = 620 + rnd("hp", k) * 820, y = 470 + rnd("hq", k) * 240, sc = 0.75 + rnd("hs", k) * 0.35, an = (rnd("ha", k) - 0.5) * 0.8;
      g.save(); g.translate(x, y); g.rotate(an); g.scale(sc * (rnd("hm", k) > 0.5 ? 1 : -1), sc);
      g.globalAlpha = 0.62 + rnd("hz", k) * 0.2; g.fillStyle = k % 3 ? "#9a1d12" : "#ad2611";
      g.beginPath(); g.ellipse(0, 6, 30, 34, 0, 0, TAU); g.fill();
      const fingers: [number, number, number][] = [[-21, 40, -0.16], [-7, 48, -0.05], [8, 46, 0.05], [22, 36, 0.17]];
      for (const [fx, len, fa] of fingers) {
        g.save(); g.translate(fx, -22); g.rotate(fa);
        g.beginPath(); g.ellipse(0, -len / 2, 6.5, len / 2, 0, 0, TAU); g.fill();
        g.restore();
      }
      g.save(); g.translate(30, 4); g.rotate(0.9); g.beginPath(); g.ellipse(0, -16, 7, 18, 0, 0, TAU); g.fill(); g.restore();
      g.restore();
    }
    // drips running down from the patches
    for (let k = 0; k < 7; k++) {
      const x = 760 + rnd("dx", k) * 560, y = 600 + rnd("dy", k) * 120, len = 25 + rnd("dl", k) * 70, w = 3 + rnd("dw", k) * 4;
      g.globalAlpha = 0.6; g.strokeStyle = "#a82818"; g.lineCap = "round"; g.lineWidth = w;
      g.beginPath(); g.moveTo(x, y);
      for (let j = 1; j <= 5; j++) g.lineTo(x + (rnd("dj", k * 9 + j) - 0.5) * 6, y + (len * j) / 5);
      g.stroke();
    }
    // tripundra: three ash lines with a red bindu
    for (const [cx, cy, sz] of [[1030, 330, 1], [560, 420, 0.7], [1500, 400, 0.75]] as const) {
      g.globalAlpha = 0.9; g.strokeStyle = "#ece6da"; g.lineCap = "round";
      for (let l = 0; l < 3; l++) {
        g.lineWidth = 15 * sz;
        g.beginPath();
        g.moveTo(cx - 150 * sz, cy + (l - 1) * 30 * sz);
        g.quadraticCurveTo(cx, cy + (l - 1) * 30 * sz + 10 * sz, cx + 150 * sz, cy + (l - 1) * 30 * sz);
        g.stroke();
      }
      g.globalAlpha = 0.95; g.fillStyle = "#c41a12";
      g.beginPath(); g.ellipse(cx, cy + 2, 18 * sz, 20 * sz, 0, 0, TAU); g.fill();
    }
    // the stone's grain shows through the paste: fine pinholes only, so the edges stay crisp
    g.globalCompositeOperation = "destination-out";
    dots(g, "holes", 2048, 1024, 14000, ["#000"], 0.5, 1.6, 0.55, 1.4);
    dots(g, "holes2", 2048, 1024, 2200, ["#000"], 1.5, 4.5, 0.35, 1.6);
    // the grain's foliation bands thin the paste in streaks
    for (let b = 0; b < 40; b++) {
      g.globalAlpha = 0.12 + rnd("gb", b) * 0.18; g.fillStyle = "#000";
      const y0 = rnd("gy", b) * 1024;
      g.fillRect(0, y0, 2048, 2 + rnd("gh", b) * 6);
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  });
}

// ---- rock geometry ------------------------------------------------------------------------------------------------

export type RockSpec = {
  /** width (x), height (y), depth (z) in metres, centred on the origin */
  size: V3;
  seed: string;
  /** edge radius, metres (worn rounded edges); default 22% of the smallest side */
  round?: number;
  /** 0..1: how flat the +z face stays (Bhim Shila's face toward the temple) */
  flat?: number;
  /** lump amplitude, metres; default 7% of the smallest side */
  lump?: number;
  /** narrower at the top (0..0.5) */
  taper?: number;
  /** lean of the top toward -z (metres over the height) */
  lean?: number;
  /** impact scars (chipped facets) and the side they favour: [nx, ny, nz] */
  scars?: number;
  scarSide?: V3;
  /** fissures across the rock */
  cracks?: number;
  /** segments per metre (clamped to 10..96 per side) */
  res?: number;
  /** flat facet planes that cut the shape (angular, broken faces), and how deep they bite (0..1) */
  facets?: number;
  bite?: number;
  /** one big fresh break across a top corner on the scar side (0..1 its depth) */
  broken?: number;
  /** the top juts out past the base on the scar side (metres) */
  overhang?: number;
  /** the top rises toward +x by this much (metres): an uneven ridge, not a level loaf */
  tilt?: number;
  /** raised lumps on the top: [x, z, radius, height] in metres */
  bumps?: [number, number, number, number][];
  /** a broken ledge: the top drops by `drop` metres beyond x = `at` (toward +x), with a rough step */
  ledge?: { at: number; drop: number };
  /** lichen amount 0..1 */
  lichen?: number;
  /** mud coat at the bottom, metres high */
  mud?: number;
};

/** uv tile size on the rock (metres per granite texture repeat) */
const TILE = 1.6;

/** A seeded rock from a cube: rounded-box projection, taper and lean, layered lumps, chipped facets, fissures; per-vertex
 * colours carry lichen, rain streaks, fresh scars, dark fissures and mud. Groups (as BoxGeometry): +x, -x, +y, -y, +z,
 * -z; `uv` is in metres / TILE, `uv1` keeps each face's own 0..1 (the face decal). */
export function rockGeometry(spec: RockSpec): THREE.BufferGeometry {
  const [W, H, D] = spec.size;
  const mn = Math.min(W, H, D);
  const R = Math.min(spec.round ?? mn * 0.22, mn / 2 - 1e-3);
  const flat = spec.flat ?? 0;
  const lump = spec.lump ?? mn * 0.07;
  const taper = spec.taper ?? 0.12;
  const lean = spec.lean ?? 0;
  const res = spec.res ?? 10;
  const seg = (m: number) => Math.max(10, Math.min(96, Math.round(m * res)));
  const s = seedInt(spec.seed);
  const box = new THREE.BoxGeometry(1, 1, 1, seg(W), seg(H), seg(D));
  const pos = box.attributes.position as THREE.BufferAttribute;
  const n = pos.count;
  const uv0 = (box.attributes.uv as THREE.BufferAttribute).clone();
  box.setAttribute("uv1", uv0);

  const inner: V3 = [W / 2 - R, H / 2 - R, D / 2 - R];
  const base = (px: number, py: number, pz: number) => {
    const m: V3 = [px * W, py * H, pz * D];
    const c: V3 = [Math.max(-inner[0], Math.min(inner[0], m[0])), Math.max(-inner[1], Math.min(inner[1], m[1])), Math.max(-inner[2], Math.min(inner[2], m[2]))];
    let d: V3 = [m[0] - c[0], m[1] - c[1], m[2] - c[2]];
    const l = Math.hypot(...d) || 1;
    d = [d[0] / l, d[1] / l, d[2] / l];
    return { p: [c[0] + d[0] * R, c[1] + d[1] * R, c[2] + d[2] * R] as V3, n: d };
  };

  // scars: centres on the base shape, favouring one side
  const side = spec.scarSide ?? [0, 0.4, -1];
  const scars: { c: V3; n: V3; r: number; dep: number }[] = [];
  for (let i = 0; i < (spec.scars ?? 3); i++) {
    let best: { p: V3; n: V3 } | null = null, bestS = -9;
    for (let t = 0; t < 6; t++) {
      const q: V3 = [rnd(spec.seed + "sx", i * 9 + t) - 0.5, rnd(spec.seed + "sy", i * 9 + t) * 0.85 - 0.35, rnd(spec.seed + "sz", i * 9 + t) - 0.5];
      const ax = Math.floor(rnd(spec.seed + "sa", i * 9 + t) * 3);
      q[ax] = q[ax]! >= 0 ? 0.5 : -0.5;
      const b = base(...q);
      const sc = b.n[0] * side[0] + b.n[1] * side[1] + b.n[2] * side[2] + rnd(spec.seed + "sr", i * 9 + t) * 0.6;
      if (sc > bestS) { bestS = sc; best = b; }
    }
    scars.push({ c: best!.p, n: best!.n, r: mn * (0.14 + rnd(spec.seed + "rr", i) * 0.16), dep: mn * (0.035 + rnd(spec.seed + "rd", i) * 0.035) });
  }
  // facet planes: normal, offset (points beyond are pushed onto the plane), and whether it is the fresh break
  const facets: { n: V3; o: number; fresh: boolean }[] = [];
  const support = (v: V3) => Math.abs(v[0]) * W / 2 + Math.abs(v[1]) * H / 2 + Math.abs(v[2]) * D / 2;
  const nf = spec.facets ?? 0, bite = spec.bite ?? 0.25;
  for (let i = 0; i < nf; i++) {
    let v: V3 = [rnd(spec.seed + "fx", i) - 0.5, rnd(spec.seed + "fy", i) * 1.1 - 0.15, rnd(spec.seed + "fz", i) - 0.5];
    if (flat > 0.5 && v[2] > 0.25) v[2] = -v[2] * 0.5; // keep the flat face whole
    const l = Math.hypot(...v) || 1;
    v = [v[0] / l, v[1] / l, v[2] / l];
    facets.push({ n: v, o: support(v) * (1 - bite * (0.35 + rnd(spec.seed + "fo", i) * 0.65)), fresh: false });
  }
  if ((spec.broken ?? 0) > 0) {
    const sd = spec.scarSide ?? [0, 0.4, -1];
    let v: V3 = [0.55 + sd[0], 0.75, sd[2] * 0.8];
    const l = Math.hypot(...v);
    v = [v[0] / l, v[1] / l, v[2] / l];
    facets.push({ n: v, o: support(v) * (1 - 0.32 * spec.broken!), fresh: true });
  }
  const overhang = spec.overhang ?? 0;
  const cracks: { n: V3; o: number; w: number }[] = [];
  for (let i = 0; i < (spec.cracks ?? 2); i++) {
    const a = rnd(spec.seed + "ca", i) * TAU, tilt = (rnd(spec.seed + "ct", i) - 0.5) * 0.7;
    const nn: V3 = [Math.cos(a), tilt, Math.sin(a)];
    const l = Math.hypot(...nn);
    cracks.push({ n: [nn[0] / l, nn[1] / l, nn[2] / l], o: (rnd(spec.seed + "co", i) - 0.5) * mn * 0.6, w: mn * (0.005 + rnd(spec.seed + "cw", i) * 0.004) });
  }

  const scarW = new Float32Array(n), crackW = new Float32Array(n), baseN = new Float32Array(n * 3);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const b = base(pos.getX(i), pos.getY(i), pos.getZ(i));
    let [x, y, z] = b.p;
    const nn = b.n;
    baseN[i * 3] = nn[0]; baseN[i * 3 + 1] = nn[1]; baseN[i * 3 + 2] = nn[2];
    // taper and lean with height
    const hy = clamp01((y + H / 2) / H);
    const tp = 1 - taper * hy;
    x *= tp; z *= tp;
    z -= lean * hy;
    if (spec.tilt) y += spec.tilt * hy * (x / W + 0.15 * Math.sin(x * 1.3 + z * 0.9)) + spec.tilt * 0.35 * hy * fbm(x * 0.45, 0, z * 0.45, s + 131, 2);
    const topW = smooth(0.45, 0.95, hy);
    for (const [bx, bz, br, bh] of spec.bumps ?? []) y += bh * topW * Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / (br * br));
    let ledgeW = 0;
    if (spec.ledge) {
      const e = spec.ledge.at + 0.18 * vnoise(z * 2.2, y, 0, s + 151);
      ledgeW = smooth(e - 0.12, e + 0.12, x);
      y -= spec.ledge.drop * smooth(0.5, 0.92, hy) * ledgeW;
    }
    // the top juts out over the base on the scar side (an overhang)
    if (overhang) { const sd = spec.scarSide ?? [0, 0.4, -1]; const k = smooth(0.45, 0.85, hy) * smooth(-0.1, 0.6, (x * sd[0] + z * sd[2]) / Math.max(W, D)); x += sd[0] * overhang * k; z += sd[2] * overhang * k; }
    // facet cuts: flat faces with sharp edges
    let freshW = 0;
    for (const fc of facets) {
      const dp = x * fc.n[0] + y * fc.n[1] + z * fc.n[2] - fc.o;
      if (dp > 0) {
        x -= fc.n[0] * dp; y -= fc.n[1] * dp; z -= fc.n[2] * dp;
        if (fc.fresh) freshW = 1;
      }
    }
    // lumps: big slow swellings, medium bosses, fine roughness; the flat face keeps only the fine part
    const front = flat * smooth(0.35, 0.85, nn[2]);
    const big = fbm(x * 0.28, y * 0.28, z * 0.28, s, 3) * lump * 1.6;
    const mid = fbm(x * 0.9, y * 0.9, z * 0.9, s + 11, 3) * lump * 1.1;
    const fine = fbm(x * 3.2, y * 3.2, z * 3.2, s + 23, 2) * lump * 0.3;
    // conchoidal ripples on a fresh break
    const conch = freshW * Math.sin((x * 3.1 + y * 2.3 - z * 2.7) * 1.0 + vnoise(x * 2, y * 2, z * 2, s + 7) * 2) * lump * 0.18;
    const upw = smooth(0.2, 0.8, nn[1]);
    let d = (big * (1 + upw * 0.8) + mid) * (1 - front * 0.85) + fine + conch;
    // chipped facets: steep rim, flat floor
    let sw = Math.max(freshW * 0.75, ledgeW * (1 - ledgeW) * 4 * topW * 0.7);
    for (const sc of scars) {
      const dd = Math.hypot(b.p[0] - sc.c[0], b.p[1] - sc.c[1], b.p[2] - sc.c[2]) / sc.r;
      if (dd < 1) { const t = Math.min(1, (1 - dd) * 3.2); d -= sc.dep * t * (0.85 + 0.3 * vnoise(x * 6, y * 6, z * 6, s + 5)); sw = Math.max(sw, t); }
    }
    // fissures
    let cw = 0;
    for (const c of cracks) {
      const dist = Math.abs(x * c.n[0] + y * c.n[1] + z * c.n[2] - c.o - fbm(x * 1.3, y * 1.3, z * 1.3, s + 41, 2) * mn * 0.12 - vnoise(x * 9, y * 9, z * 9, s + 43) * c.w * 1.5);
      if (dist < c.w * 2.5) { const t = 1 - dist / (c.w * 2.5); d -= c.w * 1.6 * t * t; cw = Math.max(cw, t * t); }
    }
    x += nn[0] * d; y += nn[1] * d; z += nn[2] * d;
    // a flat-ish bed underneath
    y = Math.max(y, -H / 2 - lump * 0.3);
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
    scarW[i] = sw; crackW[i] = cw;
  }
  box.setAttribute("position", new THREE.BufferAttribute(out, 3));

  // smooth normals across the six faces' seams (positions are shared, vertices are not)
  const idx = box.index!;
  const key = (i: number) => `${Math.round(out[i * 3]! * 2000)},${Math.round(out[i * 3 + 1]! * 2000)},${Math.round(out[i * 3 + 2]! * 2000)}`;
  const acc = new Map<string, [number, number, number]>();
  const keys: string[] = new Array(n);
  for (let i = 0; i < n; i++) { keys[i] = key(i); if (!acc.has(keys[i]!)) acc.set(keys[i]!, [0, 0, 0]); }
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let t = 0; t < idx.count; t += 3) {
    const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2);
    va.fromArray(out, a * 3); vb.fromArray(out, b * 3); vc.fromArray(out, c * 3);
    e1.subVectors(vb, va); e2.subVectors(vc, va); e1.cross(e2);
    for (const v of [a, b, c]) { const s3 = acc.get(keys[v]!)!; s3[0] += e1.x; s3[1] += e1.y; s3[2] += e1.z; }
  }
  const nrm = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = acc.get(keys[i]!)!;
    const l = Math.hypot(...v);
    if (l > 1e-9 && Number.isFinite(l)) { nrm[i * 3] = v[0] / l; nrm[i * 3 + 1] = v[1] / l; nrm[i * 3 + 2] = v[2] / l; }
    else { nrm[i * 3] = baseN[i * 3]!; nrm[i * 3 + 1] = baseN[i * 3 + 1]!; nrm[i * 3 + 2] = baseN[i * 3 + 2]!; }
  }
  box.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));

  // uv in metres, by face group
  const uv = box.attributes.uv as THREE.BufferAttribute;
  box.groups.forEach((g, gi) => {
    for (let t = g.start; t < g.start + g.count; t++) {
      const v = idx.getX(t);
      const X = out[v * 3]!, Y = out[v * 3 + 1]!, Z = out[v * 3 + 2]!;
      const [u, w] = gi < 2 ? [Z, Y] : gi < 4 ? [X, Z] : [X, Y];
      uv.setXY(v, u / TILE + gi * 0.37, w / TILE + gi * 0.21);
    }
  });

  // colours: lichen on what faces up and away from the face, rain streaks, scars, fissures, mud
  const col = new Float32Array(n * 3);
  const lich = spec.lichen ?? 0.6;
  const mudH = spec.mud ?? 0;
  const cLich1 = new THREE.Color("#a9ad86"), cLich2 = new THREE.Color("#c9a24a"), cMud = new THREE.Color("#5b4632"), cScar = new THREE.Color("#ece4d4"), cCrack = new THREE.Color("#1c1a18");
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const X = out[i * 3]!, Y = out[i * 3 + 1]!, Z = out[i * 3 + 2]!;
    const ny = nrm[i * 3 + 1]!, nz = nrm[i * 3 + 2]!;
    c.setRGB(1, 1, 1);
    const tone = 0.84 + 0.26 * fbm(X * 0.6, Y * 0.6, Z * 0.6, s + 61, 2);
    c.multiplyScalar(tone);
    // rain streaks: dark vertical bands below the top edge
    const streak = smooth(0.15, 0.55, fbm(X * 2.6, Y * 0.18, Z * 2.6, s + 71, 2)) * smooth(-0.2, 0.6, (Y + H / 2) / H) * (1 - Math.max(0, ny));
    c.multiplyScalar(1 - 0.45 * streak);
    // lichen
    const lm = smooth(0.05, 0.4, fbm(X * 1.1, Y * 1.1, Z * 1.1, s + 83, 3) + 0.25 * ny - 0.2 * nz) * lich * (1 - scarW[i]!);
    if (lm > 0) c.lerp(vnoise(X * 4, Y * 4, Z * 4, s + 91) > 0.35 ? cLich2 : cLich1, lm * 0.9);
    // fresh chip scars, fissures
    c.lerp(cScar, Math.min(1, scarW[i]! * 0.95));
    c.lerp(cCrack, Math.min(1, crackW[i]! * 1.2));
    // mud at the bottom
    if (mudH > 0) { const mm = 1 - smooth(-H / 2 + mudH * 0.6, -H / 2 + mudH * (1.2 + 0.5 * vnoise(X * 2, 0, Z * 2, s + 99)), Y); c.lerp(cMud, mm * 0.85); }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  box.setAttribute("color", new THREE.BufferAttribute(col, 3));
  box.computeBoundingBox();
  box.computeBoundingSphere();
  return box;
}

function rockMaterial(tone: string, seed: string, vertexColors = true) {
  const map = graniteMap(tone, seed);
  const m = new THREE.MeshPhysicalMaterial({
    map, vertexColors, roughness: 0.88, metalness: 0, roughnessMap: graniteRough(seed),
    bumpMap: map, bumpScale: 2.2, clearcoat: 0, clearcoatRoughness: 0.25,
  });
  return m;
}
/** wet: darker, glossier stone (0..1); mutates the material this component owns */
function wetten(m: THREE.MeshPhysicalMaterial, wet: number, dry = 0.88) {
  const w = clamp01(wet);
  m.color.setScalar(lerp(1, 0.5, w));
  m.roughness = lerp(dry, 0.32, w);
  m.clearcoat = 0.55 * w;
}

// ---- Bhim Shila ---------------------------------------------------------------------------------------------------

const W = 6.4, H = 3.1, D = 3.2, SINK = 0.45;
export const SHILA = {
  /** width (x), height above the paving (y), depth (z) */
  size: [W, H, D] as V3,
  /** how deep the rock is bedded below the paving */
  sink: SINK,
  /** the flat face's plane (z) and the rock's centre */
  frontZ: D / 2,
  centre: [0, (H - SINK) / 2, 0] as V3,
  /** where flood boulders strike by default: the back face, upper middle */
  hitAt: [0.6, 2.3, -D / 2 + 0.05] as V3,
  /** the steel railing's line in front of the face */
  railZ: D / 2 + 1.7,
  /** the offering stone in front of the face */
  offerAt: [0.15, 0, D / 2 + 0.45] as V3,
};

const MARIGOLD_COLS = ["#f28a0c", "#f59a12", "#f7b500", "#e8700a", "#ffc21a", "#d9600a"].map((c) => new THREE.Color(c));

/** a ruffled marigold head (unit radius) */
export function marigoldGeometry(seed = "mg"): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const si = seedInt(seed);
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    const r = 1 + 0.22 * vnoise(v.x * 5, v.y * 5, v.z * 5, si) + 0.08 * Math.sin(Math.atan2(v.z, v.x) * 9);
    v.multiplyScalar(r);
    v.y *= 0.82;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

type Inst = { p: V3; s: number; r: V3; c?: THREE.Color };
/** an instanced mesh from a list (scale 0 hides) */
const Instances: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; items: Inst[]; k?: number; shadow?: boolean }> = ({ geo, mat, items, k = 1, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    items.forEach((it, i) => {
      e.set(...it.r); q.setFromEuler(e);
      const s = it.s * k;
      p.set(...it.p); sc.set(s, s, s);
      m.compose(p, q, sc);
      im.setMatrixAt(i, m);
      if (it.c) im.setColorAt(i, it.c);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [items, k]);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

/** a lathe from a profile of [radius, y] */
function lathe(pts: [number, number][], seg = 40) {
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}

const OfferingSet: React.FC<{ f: number; today: number }> = ({ f, today }) => {
  const g = useMemo(() => ({
    stone: bevelBoxGeometry([1.0, 0.32, 0.55], 0.05),
    thali: lathe([[0, 0], [0.15, 0.003], [0.17, 0.012], [0.185, 0.03], [0.19, 0.034], [0.178, 0.03], [0.16, 0.014], [0, 0.01]], 56),
    diya: lathe([[0, 0], [0.03, 0.004], [0.045, 0.018], [0.05, 0.03], [0.046, 0.032], [0.038, 0.02], [0, 0.016]], 32),
    ghee: new THREE.CircleGeometry(0.036, 24),
    flame: lathe([[0, 0], [0.008, 0.008], [0.011, 0.02], [0.008, 0.035], [0.003, 0.05], [0, 0.058]], 16),
    lota: lathe([[0, 0], [0.04, 0.002], [0.07, 0.03], [0.08, 0.07], [0.07, 0.11], [0.04, 0.135], [0.035, 0.15], [0.05, 0.165], [0.052, 0.17], [0.034, 0.168], [0, 0.16]], 40),
    bowl: lathe([[0, 0], [0.035, 0.003], [0.05, 0.02], [0.055, 0.03], [0.05, 0.032], [0, 0.022]], 28),
    kumkum: new THREE.ConeGeometry(0.04, 0.035, 20),
    stand: lathe([[0, 0], [0.03, 0], [0.032, 0.008], [0.012, 0.014], [0.01, 0.04], [0.016, 0.044], [0, 0.046]], 20),
    stick: new THREE.CylinderGeometry(0.002, 0.002, 0.24, 6),
    tip: new THREE.SphereGeometry(0.0035, 8, 6),
    coin: new THREE.CylinderGeometry(0.012, 0.012, 0.0025, 18),
    wick: new THREE.CylinderGeometry(0.003, 0.004, 0.018, 8),
    smoke: new THREE.SphereGeometry(1, 12, 8),
    flower: marigoldGeometry("of"),
  }), []);
  const m = useMemo(() => ({
    stone: rockMaterial("#8e8b84", "ofs", false),
    brass: copper("#c9a23a"),
    clay: new THREE.MeshStandardMaterial({ color: "#a4532e", roughness: 0.9 }),
    ghee: new THREE.MeshStandardMaterial({ color: "#f0d27a", roughness: 0.2 }),
    flame: new THREE.MeshBasicMaterial({ color: "#ffd37a", transparent: true, opacity: 0.95 }),
    kumkum: new THREE.MeshStandardMaterial({ color: "#c0151a", roughness: 0.95 }),
    stick: new THREE.MeshStandardMaterial({ color: "#5a2f1d", roughness: 0.8 }),
    tip: new THREE.MeshBasicMaterial({ color: "#ff5a1f" }),
    silver: steel("#c6c9cc"),
    wick: new THREE.MeshStandardMaterial({ color: "#2b2219", roughness: 1 }),
    smoke: new THREE.MeshStandardMaterial({ color: "#d8d6d2", transparent: true, opacity: 0.05, depthWrite: false, roughness: 1 }),
    flower: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75, flatShading: true }),
  }), []);
  const petals = useMemo<Inst[]>(() => Array.from({ length: 16 }, (_, i) => {
    const a = rnd("op", i) * TAU, r = 0.05 + rnd("or", i) * 0.1;
    return { p: [-0.1 + Math.cos(a) * r, 0.33 + 0.03, Math.sin(a) * r * 0.8], s: 0.026 + rnd("os", i) * 0.008, r: [rnd("ox", i) * 3, rnd("oy", i) * 6, 0], c: MARIGOLD_COLS[i % MARIGOLD_COLS.length]! };
  }), []);
  const k = smooth(0, 0.6, today);
  if (k <= 0.001) return null;
  const flick = 1 + 0.12 * Math.sin(f * 0.9) + 0.07 * Math.sin(f * 2.3 + 1);
  const lit = smooth(0.5, 0.9, today);
  return (
    <group position={SHILA.offerAt} scale={k}>
      <mesh geometry={g.stone} material={m.stone} position={[0, 0.16, 0]} castShadow receiveShadow />
      {/* brass thali with flowers, coins and the diya */}
      <group position={[-0.1, 0.32, 0]}>
        <mesh geometry={g.thali} material={m.brass} castShadow receiveShadow />
        {[[0.08, 0.04], [0.1, -0.06], [0.05, -0.1]].map(([x, z], i) => (
          <mesh key={i} geometry={g.coin} material={i === 1 ? m.silver : m.brass} position={[x!, 0.014, z!]} rotation={[0.05 * i, 0, 0.08]} castShadow />
        ))}
        <group position={[-0.02, 0.012, 0.02]}>
          <mesh geometry={g.diya} material={m.clay} castShadow receiveShadow />
          <mesh geometry={g.ghee} material={m.ghee} rotation-x={-Math.PI / 2} position={[0, 0.026, 0]} />
          <mesh geometry={g.wick} material={m.wick} position={[0.028, 0.034, 0]} rotation-z={-0.5} />
          {lit > 0 && <mesh geometry={g.flame} material={m.flame} position={[0.033, 0.04, 0]} scale={[lit, lit * flick, lit]} />}
          {lit > 0 && <pointLight position={[0.033, 0.25, 0.05]} color="#ffb35a" intensity={0.12 * lit * flick} distance={1.2} decay={2} />}
        </group>
      </group>
      <Instances geo={g.flower} mat={m.flower} items={petals} />
      {/* brass lota and kumkum bowl */}
      <mesh geometry={g.lota} material={m.brass} position={[0.3, 0.32, -0.08]} castShadow receiveShadow />
      <group position={[0.28, 0.32, 0.14]}>
        <mesh geometry={g.bowl} material={m.brass} castShadow />
        <mesh geometry={g.kumkum} material={m.kumkum} position={[0, 0.035, 0]} />
      </group>
      {/* incense: a stand, three sticks, glowing tips and a curl of smoke */}
      <group position={[-0.38, 0.32, -0.05]}>
        <mesh geometry={g.stand} material={m.brass} castShadow />
        {[-0.2, 0, 0.22].map((a, i) => (
          <group key={i} position={[0, 0.04, 0]} rotation={[a * 0.5, 0, a]}>
            <mesh geometry={g.stick} material={m.stick} position={[0, 0.12, 0]} />
            <mesh geometry={g.tip} material={m.tip} position={[0, 0.24, 0]} />
          </group>
        ))}
        {Array.from({ length: 6 }, (_, i) => {
          const t = ((f * 0.012 + i / 6) % 1);
          return <mesh key={i} geometry={g.smoke} material={m.smoke} position={[Math.sin(t * 7 + i) * 0.03, 0.3 + t * 0.5, Math.cos(t * 5) * 0.02]} scale={[0.006 + t * 0.02, 0.02 + t * 0.04, 0.006 + t * 0.02]} />;
        })}
      </group>
    </group>
  );
};

/** the steel railing on its stone kerb in front of the face, with sacred threads, cloth and two brass bells; rises out
 * of the paving with `k` */
const Railing: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  const z = SHILA.railZ, half = 3.9, ret = 1.4, ht = 0.95;
  const geo = useMemo(() => ({
    post: new THREE.CylinderGeometry(0.026, 0.026, ht, 18),
    cap: new THREE.SphereGeometry(0.036, 16, 10),
    flange: lathe([[0, 0], [0.07, 0], [0.07, 0.012], [0.04, 0.02], [0.03, 0.035], [0, 0.035]], 24),
    bolt: new THREE.CylinderGeometry(0.008, 0.008, 0.012, 6),
    kerb: bevelBoxGeometry([1, 0.22, 0.34], 0.03),
    rail: new THREE.CylinderGeometry(0.021, 0.021, 1, 14),
    thread: new THREE.TorusGeometry(0.03, 0.005, 6, 16),
    cloth: new THREE.PlaneGeometry(0.16, 0.42, 2, 6),
    bell: lathe([[0, 0.16], [0.03, 0.155], [0.045, 0.13], [0.052, 0.08], [0.065, 0.03], [0.08, 0.005], [0.082, 0], [0.072, 0.002], [0.055, 0.03], [0.042, 0.08], [0.036, 0.125], [0, 0.14]], 32),
    clapper: new THREE.SphereGeometry(0.016, 10, 8),
    chain: new THREE.TorusGeometry(0.008, 0.002, 4, 10),
  }), []);
  const mats = useMemo(() => ({
    steel: steel("#b8bcc0"),
    kerb: rockMaterial("#8a877f", "kerb", false),
    red: new THREE.MeshStandardMaterial({ color: "#b3141b", roughness: 0.8 }),
    yellow: new THREE.MeshStandardMaterial({ color: "#e0a21a", roughness: 0.8 }),
    cloth: new THREE.MeshStandardMaterial({ color: "#c2161c", roughness: 0.85, side: THREE.DoubleSide }),
    gold: new THREE.MeshStandardMaterial({ color: "#d7a93a", roughness: 0.5, metalness: 0.7, side: THREE.DoubleSide }),
    brass: copper("#bf9535"),
  }), []);
  // post positions along the front line and the two returns back toward the rock
  const posts = useMemo(() => {
    const out: V3[] = [];
    const nF = 8;
    for (let i = 0; i <= nF; i++) out.push([-half + (2 * half * i) / nF, 0, z]);
    for (const sx of [-1, 1]) for (let j = 1; j <= 2; j++) out.push([sx * half, 0, z - (ret * j) / 2]);
    return out;
  }, []);
  const threads = useMemo<Inst[]>(() => Array.from({ length: 22 }, (_, i) => {
    const x = -half + 0.2 + rnd("th", i) * (2 * half - 0.4), y = rnd("ty", i) > 0.5 ? ht : ht * 0.5;
    return { p: [x, y, z], s: 1, r: [0, Math.PI / 2, 0] };
  }), []);
  const kerbs = useMemo<Inst[]>(() => {
    const o: Inst[] = [];
    for (let i = 0; i < 8; i++) o.push({ p: [-half + (i + 0.5) * (half / 4), 0.11 - 0.2, z], s: 1, r: [0, 0, 0], c: new THREE.Color().setScalar(0.85 + rnd("kb", i) * 0.25) });
    for (const sx of [-1, 1]) for (let j = 0; j < 2; j++) o.push({ p: [sx * half, 0.11 - 0.2, z - 0.5 - j * 0.5], s: 1, r: [0, Math.PI / 2, 0], c: new THREE.Color().setScalar(0.85 + rnd("kr", j + sx) * 0.25) });
    return o;
  }, []);
  if (k <= 0.001) return null;
  const y0 = (smooth(0, 1, k) - 1) * (ht + 0.2);
  const railX = (y: number) => (
    <mesh geometry={geo.rail} material={mats.steel} position={[0, y, z]} rotation-z={Math.PI / 2} scale={[1, 2 * half, 1]} castShadow />
  );
  const sway = (i: number) => Math.sin(f * 0.07 + i * 1.7) * 0.08;
  return (
    <group>
      {/* kerb: dressed stone blocks, the posts sit on them */}
      <group position={[0, 0.2 * smooth(0, 0.4, k), 0]}>
        <Instances geo={geo.kerb} mat={mats.kerb} items={kerbs} />
      </group>
      <group position={[0, y0 + 0.22, 0]}>
        {posts.map((p, i) => (
          <group key={i} position={p}>
            <mesh geometry={geo.post} material={mats.steel} position={[0, ht / 2, 0]} castShadow />
            <mesh geometry={geo.cap} material={mats.steel} position={[0, ht + 0.01, 0]} castShadow />
            <mesh geometry={geo.flange} material={mats.steel} castShadow receiveShadow />
            {[0, 1, 2, 3].map((b) => <mesh key={b} geometry={geo.bolt} material={mats.steel} position={[Math.cos(b * Math.PI / 2 + 0.78) * 0.05, 0.014, Math.sin(b * Math.PI / 2 + 0.78) * 0.05]} />)}
          </group>
        ))}
        {railX(ht)}
        {railX(ht * 0.5)}
        {[-1, 1].map((sx) => [ht, ht * 0.5].map((y) => (
          <mesh key={`${sx}${y}`} geometry={geo.rail} material={mats.steel} position={[sx * half, y, z - ret / 2]} rotation-x={Math.PI / 2} scale={[1, ret, 1]} castShadow />
        )))}
        <Instances geo={geo.thread} mat={mats.red} items={threads.filter((_, i) => i % 3)} shadow={false} />
        <Instances geo={geo.thread} mat={mats.yellow} items={threads.filter((_, i) => i % 3 === 0)} shadow={false} />
        {/* red chunri strips with gold borders tied to the top rail */}
        {[-2.6, -0.9, 1.4, 3.0].map((x, i) => (
          <group key={i} position={[x, ht - 0.02, z + 0.03]} rotation={[sway(i), 0, sway(i + 3) * 0.4]}>
            <mesh geometry={geo.cloth} material={mats.cloth} position={[0, -0.21, 0]} castShadow />
            <mesh geometry={geo.cloth} material={mats.gold} position={[0, -0.41, 0.001]} scale={[1, 0.06, 1]} />
          </group>
        ))}
        {/* two brass bells hung from the top rail on chains */}
        {[-1.8, 2.2].map((x, i) => {
          const sw = Math.sin(f * 0.11 + i * 2) * 0.12;
          return (
            <group key={i} position={[x, ht, z + 0.04]} rotation-x={sw}>
              {[0, 1, 2, 3].map((c) => <mesh key={c} geometry={geo.chain} material={mats.brass} position={[0, -0.02 - c * 0.018, 0]} rotation-y={c % 2 ? Math.PI / 2 : 0} />)}
              <mesh geometry={geo.bell} material={mats.brass} position={[0, -0.25, 0]} castShadow />
              <mesh geometry={geo.clapper} material={mats.brass} position={[0, -0.23, 0]} />
            </group>
          );
        })}
      </group>
    </group>
  );
};

/** the stone paving round the rock (dressed grey slabs in running courses, a gap where the rock is bedded) */
const Paving: React.FC<{ wet: number; extent?: [number, number, number, number] }> = ({ wet, extent = [-7.5, 7.5, -5, 6] }) => {
  const geo = useMemo(() => bevelBoxGeometry([1, 1, 1], 0.03), []);
  const mat = useMemo(() => rockMaterial("#9c988f", "pave", false), []);
  wetten(mat, wet * 0.8, 0.82);
  const [x0, x1, z0, z1] = extent;
  const slabs = useMemo(() => {
    const o: { p: V3; sc: V3; tilt: number; c: THREE.Color }[] = [];
    let row = 0;
    for (let z = z0; z < z1; row++) {
      const dz = 0.62 + rnd("pz", row) * 0.3;
      let x = x0 - rnd("po", row) * 0.8, col = 0;
      while (x < x1) {
        const k = row * 60 + col;
        const dx = 0.8 + rnd("px", k) * 0.7;
        const cx = x + dx / 2, cz = z + dz / 2;
        if (!(Math.abs(cx) < W / 2 - 0.3 && Math.abs(cz) < D / 2 - 0.25)) {
          o.push({ p: [cx, -0.07 + (rnd("ph", k) - 0.5) * 0.008, cz], sc: [dx, 0.14, dz], tilt: (rnd("pr", k) - 0.5) * 0.006, c: new THREE.Color().setScalar(0.58 + rnd("pc", k) * 0.22) });
        }
        x += dx + 0.012; col++;
      }
      z += dz + 0.012;
    }
    return o;
  }, [x0, x1, z0, z1]);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    slabs.forEach((sl, i) => {
      q.setFromEuler(new THREE.Euler(sl.tilt, 0, sl.tilt * 0.7));
      p.set(...sl.p); sc.set(...sl.sc);
      m.compose(p, q, sc); im.setMatrixAt(i, m); im.setColorAt(i, sl.c);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [slabs]);
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, mat, slabs.length]} receiveShadow castShadow frustumCulled={false} />
      {/* the joints: a dark bed under the slabs */}
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, -0.03, (z0 + z1) / 2]} receiveShadow>
        <planeGeometry args={[x1 - x0, z1 - z0]} />
        <meshStandardMaterial color="#3e3a34" roughness={1} />
      </mesh>
    </group>
  );
};

/** distance outside a rounded rectangle footprint (the rock's base) */
function footDist(x: number, z: number, hw: number, hd: number, r: number) {
  const qx = Math.abs(x) - (hw - r), qz = Math.abs(z) - (hd - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

/** mud and gravel bedded round the rock's foot */
const MudBed: React.FC<{ wet: number }> = ({ wet }) => {
  const hw = W / 2 + 0.05, hd = D / 2 + 0.05;
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(W + 2.4, D + 2.4, 120, 70);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const d = footDist(x, z, hw, hd, 0.9) - 0.15 * fbm(x * 1.4, 0, z * 1.4, 7, 2);
      const h = d < 0 ? 0.1 : 0.1 * (1 - smooth(0, 0.75, d)) - 0.05 * smooth(0.6, 0.9, d);
      p.setY(i, h + 0.025 * fbm(x * 5, 0, z * 5, 9, 2));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#5d4934", roughness: 0.95, map: graniteMap("#6b5640", "mud"), clearcoatRoughness: 0.2 }), []);
  wetten(mat, wet, 0.95);
  const gravelGeo = useMemo(() => chipGeometry("gravel"), []);
  const gravelMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.85, map: graniteMap("#a29e96", "chip") }), []);
  wetten(gravelMat, wet);
  const gravel = useMemo<Inst[]>(() => {
    const cols = ["#8a8780", "#6f6b64", "#a29e95", "#7d7266", "#5d5a55"].map((c) => new THREE.Color(c));
    const o: Inst[] = [];
    for (let i = 0; o.length < 320 && i < 2000; i++) {
      const x = (rnd("gx", i) - 0.5) * (W + 2), z = (rnd("gz", i) - 0.5) * (D + 2);
      const d = footDist(x, z, hw, hd, 0.9);
      if (d < -0.05 || d > 0.7 * rnd("gd", i) + 0.05) continue;
      const s = 0.02 + Math.pow(rnd("gs", i), 3) * 0.11;
      o.push({ p: [x, 0.06 + s * 0.4 - Math.max(0, d) * 0.06, z], s, r: [rnd("ga", i) * 6, rnd("gb", i) * 6, rnd("gc", i) * 6], c: cols[i % cols.length]! });
    }
    return o;
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} receiveShadow />
      <Instances geo={gravelGeo} mat={gravelMat} items={gravel} />
    </group>
  );
};

/** points along a garland hung on the face: x from a to b, sagging `sag` metres, pressed onto the face (raycast) */
function garlandPath(geo: THREE.BufferGeometry, mesh: THREE.Mesh, a: [number, number], b: [number, number], sag: number, step = 0.062, lift = 0.05): V3[] {
  const ray = new THREE.Raycaster();
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + sag * 1.6;
  const n = Math.max(4, Math.round(len / step));
  // sample the face's z on a coarse set, then interpolate
  const ys = (t: number) => lerp(a[1], b[1], t) - 4 * sag * t * (1 - t);
  const xs = (t: number) => lerp(a[0], b[0], t);
  const coarse = 24, zs: number[] = [];
  for (let i = 0; i <= coarse; i++) {
    const t = i / coarse;
    ray.set(new THREE.Vector3(xs(t), ys(t), D * 2), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(mesh, false)[0];
    zs.push(hit ? hit.point.z : D / 2);
  }
  void geo;
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, ct = t * coarse, i0 = Math.min(coarse - 1, Math.floor(ct));
    const z = lerp(zs[i0]!, zs[i0 + 1]!, ct - i0);
    out.push([xs(t), ys(t), z + lift]);
  }
  return out;
}

export type ShilaProps = {
  f: number;
  /** flood night: dark, glossy stone, wet mud */
  wet?: number;
  /** today: sindoor and ash marks, marigolds, the lamp and offerings, the railing (0..1 fades/raises them in) */
  today?: number;
  /** frame(s) of an impact: chips and dust burst from `hitAt` */
  hit?: number | number[];
  hitAt?: V3;
  /** direction the chips fly (out of the struck face) */
  hitDir?: V3;
  /** draw the stone paving round it (off when a valley set provides the ground) */
  ground?: boolean;
  /** the mud and gravel bed at the foot */
  bed?: boolean;
};

/** Bhim Shila in place behind the temple (its face toward +z), standing on y = 0. */
export const BhimShila: React.FC<ShilaProps> = ({ f, wet = 0, today = 0, hit, hitAt = SHILA.hitAt, hitDir = [0.15, 0.55, -1], ground = true, bed = true }) => {
  const geo = useMemo(() => rockGeometry({
    size: [W, H + SINK, D], seed: "bhimshila", round: 0.3, flat: 0.8, lump: 0.18, taper: 0.24, lean: 0.15,
    facets: 16, bite: 0.34, broken: 0.9, overhang: 0.45, tilt: -0.55,
    bumps: [[-1.7, -0.2, 1.1, 0.55], [0.2, -0.6, 0.8, 0.3], [-0.6, 0.4, 0.6, -0.25]], ledge: { at: 1.5, drop: 0.5 },
    scars: 10, scarSide: [0.3, 0.5, -1], cracks: 1, res: 16, lichen: 0.8, mud: SINK + 0.35,
  }), []);
  const mat = useMemo(() => rockMaterial("#7d7b75", "shila"), []);
  wetten(mat, wet);
  const deco = useMemo(() => {
    const hidden = new THREE.MeshBasicMaterial({ visible: false });
    const paint = new THREE.MeshStandardMaterial({ map: sindoorMap(), transparent: true, roughness: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    paint.map!.channel = 1;
    paint.bumpMap = graniteMap("#7d7b75", "shila"); paint.bumpScale = 2.2;
    return { hidden, paint, arr: [hidden, hidden, hidden, hidden, paint, hidden] };
  }, []);
  deco.paint.opacity = smooth(0, 0.7, today) * (1 - 0.3 * wet);
  const rockRef = useRef<THREE.Mesh>(null);
  // a mesh for raycasting the face (same geometry, built once, never drawn)
  const probe = useMemo(() => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
    m.position.set(0, (H + SINK) / 2 - SINK, 0);
    m.updateMatrixWorld(true);
    return m;
  }, [geo]);
  const flowerGeo = useMemo(() => marigoldGeometry("gar"), []);
  const flowerMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.72, flatShading: true }), []);
  const leafGeo = useMemo(() => { const g = new THREE.SphereGeometry(1, 8, 4); g.scale(0.35, 0.08, 1); return g; }, []);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3f6b26", roughness: 0.7 }), []);
  const garland = useMemo(() => {
    const strands: { a: [number, number]; b: [number, number]; sag: number }[] = [
      { a: [-2.2, 2.6], b: [1.3, 2.35], sag: 0.7 },
      { a: [-1.4, 2.2], b: [1.2, 2.25], sag: 0.45 },
      { a: [-2.5, 1.7], b: [-0.6, 1.75], sag: 0.35 },
      { a: [0.7, 1.6], b: [2.2, 1.7], sag: 0.28 },
    ];
    const flowers: Inst[] = [], leaves: Inst[] = [];
    strands.forEach((st, si) => {
      const pts = garlandPath(geo, probe, st.a, st.b, st.sag);
      pts.forEach((p, i) => {
        const big = si < 2 ? 0.038 : 0.032;
        flowers.push({ p, s: big * (0.85 + rnd("gs" + si, i) * 0.3), r: [Math.PI / 2 + (rnd("gr" + si, i) - 0.5) * 0.6, rnd("gq" + si, i) * 6, 0], c: MARIGOLD_COLS[Math.floor(rnd("gc" + si, i) * (si % 2 ? 3 : MARIGOLD_COLS.length))]! });
        if (i % 9 === 4) leaves.push({ p: [p[0], p[1] - 0.03, p[2] + 0.02], s: 0.06, r: [0.4, rnd("lr", i) * 2, 1.2], c: undefined });
      });
      // hanging tassel ends
      for (const end of [pts[0]!, pts[pts.length - 1]!]) for (let j = 1; j < 6; j++) flowers.push({ p: [end[0], end[1] - j * 0.06, end[2] + 0.01], s: 0.03, r: [Math.PI / 2, j, 0], c: MARIGOLD_COLS[(j + si) % MARIGOLD_COLS.length]! });
    });
    // garlands and loose heads heaped at the foot of the face
    for (let i = 0; i < 220; i++) {
      const x = (rnd("fx", i) - 0.5) * (W - 1.0), z = D / 2 + 0.12 + Math.pow(rnd("fz", i), 1.6) * 0.55;
      if (Math.abs(x - SHILA.offerAt[0]) < 0.55 && z > D / 2 + 0.2) continue;
      flowers.push({ p: [x, 0.12 + rnd("fy", i) * 0.05, z], s: 0.03 + rnd("fs", i) * 0.012, r: [rnd("fa", i) * 6, rnd("fb", i) * 6, 0], c: MARIGOLD_COLS[i % MARIGOLD_COLS.length]! });
    }
    return { flowers, leaves };
  }, [geo, probe]);
  const fk = smooth(0.1, 0.8, today);
  const hits = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  return (
    <group>
      <group position={[0, (H + SINK) / 2 - SINK, 0]}>
        <mesh ref={rockRef} geometry={geo} material={mat} castShadow receiveShadow />
        {today > 0.001 && <mesh geometry={geo} material={deco.arr} />}
      </group>
      {bed && <MudBed wet={wet} />}
      {ground && <Paving wet={wet} />}
      {fk > 0.001 && (
        <>
          <Instances geo={flowerGeo} mat={flowerMat} items={garland.flowers} k={fk} />
          <Instances geo={leafGeo} mat={leafMat} items={garland.leaves} k={fk} />
        </>
      )}
      <OfferingSet f={f} today={today} />
      <Railing k={smooth(0.3, 1, today)} f={f} />
      {hits.length > 0 && <ImpactBurst f={f} hits={hits} at={hitAt} dir={hitDir} n={30} size={0.055} speed={4.5} seed="shila" dust />}
    </group>
  );
};

// ---- flood boulders -----------------------------------------------------------------------------------------------

export type BoulderProps = {
  seed: string;
  /** diameter (metres) or width, height, depth */
  size?: number | V3;
  wet?: number;
  /** stone colour */
  tone?: string;
  /** a band of mud on its lower part, metres */
  mud?: number;
} & Omit<React.ComponentProps<"group">, "children">;

/** One flood boulder: seeded shape (rounded river stone to sharp broken block), granite or gneiss, chips and fissures;
 * its centre at the origin of its group (rest it on the ground at y = height / 2). */
export const Boulder: React.FC<BoulderProps> = ({ seed, size = 1.2, wet = 0, tone, mud = 0, ...group }) => {
  const sz: V3 = typeof size === "number"
    ? [size * (0.85 + rnd(seed + "bw", 0) * 0.35), size * (0.6 + rnd(seed + "bh", 0) * 0.35), size * (0.75 + rnd(seed + "bd", 0) * 0.3)]
    : size;
  const geo = useMemo(() => {
    const mn = Math.min(...sz);
    const sharp = rnd(seed + "sh", 0);
    return rockGeometry({
      size: sz, seed, round: mn * lerp(0.03, 0.12, 1 - sharp), lump: mn * lerp(0.03, 0.06, sharp), taper: rnd(seed + "tp", 0) * 0.25,
      facets: 9 + Math.floor(sharp * 8), bite: lerp(0.3, 0.48, sharp), broken: 0.6 + sharp * 0.4,
      lean: (rnd(seed + "ln", 0) - 0.5) * mn * 0.3, scars: 2 + Math.floor(sharp * 3), scarSide: [rnd(seed + "x", 0) - 0.5, 0.3, rnd(seed + "z", 0) - 0.5],
      cracks: sharp > 0.5 ? 2 : 1, res: Math.max(12, 30 / mn), lichen: 0.25, mud,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, sz[0], sz[1], sz[2], mud]);
  const tones = ["#7b7871", "#6e695f", "#86817a", "#605e5a", "#7a7064"];
  const mat = useMemo(() => rockMaterial(tone ?? tones[Math.floor(rnd(seed + "tn", 0) * tones.length)]!, `b${Math.floor(rnd(seed + "tx", 0) * 3)}`), [seed, tone]);
  wetten(mat, wet);
  return (
    <group {...group}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
    </group>
  );
};

/** a set of flood boulders of different shapes and sizes (seed, size, where it rests, its turn) */
export const BOULDER_SET: { seed: string; size: number; at: V3; rot: V3 }[] = [
  { seed: "kb1", size: 1.9, at: [-1.9, 0, -3.4], rot: [0.1, 0.4, 0] },
  { seed: "kb2", size: 1.2, at: [1.5, 0, -2.8], rot: [0, 1.3, 0.2] },
  { seed: "kb3", size: 0.8, at: [3.1, 0, -3.7], rot: [0.3, 2.2, 0] },
  { seed: "kb4", size: 1.45, at: [0.2, 0, -4.5], rot: [0, 0.2, 0.15] },
  { seed: "kb5", size: 0.55, at: [-3.7, 0, -2.5], rot: [0.5, 1, 0.2] },
  { seed: "kb6", size: 0.7, at: [2.3, 0, -4.9], rot: [0.2, 0.7, 0.4] },
  { seed: "kb7", size: 0.4, at: [-0.9, 0, -2.4], rot: [0.7, 0.3, 0.1] },
  { seed: "kb8", size: 1.05, at: [-3.4, 0, -4.4], rot: [0.2, 2.6, 0.1] },
  { seed: "kb9", size: 0.6, at: [0.6, 0, -2.25], rot: [0.9, 0.5, 0.3] },
  { seed: "kb10", size: 0.35, at: [2.6, 0, -2.4], rot: [0.4, 1.9, 0.6] },
  { seed: "kb11", size: 0.85, at: [4.1, 0, -2.7], rot: [0.1, 0.9, 0.2] },
  { seed: "kb12", size: 0.3, at: [-2.6, 0, -2.3], rot: [1.1, 0.2, 0.5] },
];
/** the set resting on the ground (y = 0); `wet`, `mud` and an offset */
export const Boulders: React.FC<{ wet?: number; mud?: number; at?: V3 }> = ({ wet = 0, mud = 0.25, at = [0, 0, 0] }) => (
  <group position={at}>
    {BOULDER_SET.map((b) => {
      const hgt = b.size * (0.6 + rnd(b.seed + "bh", 0) * 0.35);
      return <Boulder key={b.seed} seed={b.seed} size={b.size} wet={wet} mud={mud * b.size} position={[b.at[0], b.at[1] + hgt / 2 - 0.06 * b.size, b.at[2]]} rotation={b.rot} />;
    })}
  </group>
);

// ---- impact: chips and dust ---------------------------------------------------------------------------------------

const UP = new THREE.Vector3(0, 1, 0);

/** a rough stone chip / pebble (unit size): a sphere cut by a few flat breaks and dented by noise, smooth-shaded */
export function chipGeometry(seed = "chip"): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 3);
  const p = g.attributes.position as THREE.BufferAttribute;
  const si = seedInt(seed);
  const cuts: V3[] = Array.from({ length: 8 }, (_, i) => {
    const v: V3 = [rnd(seed + "x", i) - 0.5, rnd(seed + "y", i) - 0.5, rnd(seed + "z", i) - 0.5];
    const l = Math.hypot(...v) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  });
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(1 + 0.22 * vnoise(v.x * 2.2, v.y * 2.2, v.z * 2.2, si) + 0.07 * vnoise(v.x * 7, v.y * 7, v.z * 7, si + 3));
    cuts.forEach((c, k) => {
      const o = 0.4 + rnd(seed + "o", k) * 0.3;
      const d = v.x * c[0] + v.y * c[1] + v.z * c[2] - o;
      if (d > 0) v.set(v.x - c[0] * d, v.y - c[1] * d, v.z - c[2] * d);
    });
    p.setXYZ(i, v.x, v.y * 0.8, v.z);
  }
  g.computeVertexNormals();
  return g;
}
const CHIP_COLS = ["#c9c3b6", "#d8d2c4", "#b4aea2", "#bfb7a8", "#a39d92"].map((c) => new THREE.Color(c));

/** Stone chips thrown out of a struck face on each hit frame (gravity arcs to the floor, one small bounce, then at
 * rest) and a dust cloud that swells and thins. `freeze` holds a moment (chips hang, slowed by `slow`). */
export const ImpactBurst: React.FC<{ f: number; hits: number[]; at: V3; dir?: V3; n?: number; spread?: number; speed?: number; floor?: number; size?: number; seed?: string; dust?: boolean; dustColor?: string; freeze?: number; slow?: number }> = ({
  f, hits, at, dir = [0, 0.5, 1], n = 18, spread = 0.9, speed = 3.5, floor = 0, size = 0.07, seed = "ib", dust = true, dustColor = "#9b9082", freeze, slow = 0.04,
}) => {
  const geo = useMemo(() => chipGeometry("burst"), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, map: graniteMap("#a29e96", "chip"), bumpMap: graniteMap("#a29e96", "chip"), bumpScale: 1.5 }), []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const total = Math.max(1, hits.length * n);
  const fe = freeze !== undefined && f > freeze ? freeze + (f - freeze) * slow : f;
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const Dv = new THREE.Vector3(...dir).normalize();
    const side = new THREE.Vector3().crossVectors(Dv, Math.abs(Dv.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP).normalize();
    const up2 = new THREE.Vector3().crossVectors(side, Dv).normalize();
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    let i = 0;
    hits.forEach((h, j) => {
      for (let c = 0; c < n; c++, i++) {
        const key = `${seed}${j}-${c}`;
        const tt = (fe - h - rnd("d" + key, 0) * 1.5) / 30;
        const sz = size * (0.35 + Math.pow(rnd("s" + key, 0), 2) * 1.4);
        im.setColorAt(i, CHIP_COLS[Math.floor(rnd("c" + key, 0) * CHIP_COLS.length)]!);
        if (tt < 0 || tt > 8) { m.makeScale(0, 0, 0); im.setMatrixAt(i, m); continue; }
        const a = rnd("a" + key, 0) * TAU, r = Math.sqrt(rnd("r" + key, 0)) * spread;
        const v = Dv.clone().add(side.clone().multiplyScalar(Math.cos(a) * r)).add(up2.clone().multiplyScalar(Math.sin(a) * r)).normalize().multiplyScalar(speed * (0.5 + rnd("v" + key, 0) * 0.9));
        const y0 = at[1] - floor;
        const tl = (v.y + Math.sqrt(Math.max(0, v.y * v.y + 2 * 9.8 * y0))) / 9.8;
        let x: number, y: number, z: number, spin = tt;
        if (tt < tl) {
          x = at[0] + v.x * tt; z = at[2] + v.z * tt; y = at[1] + v.y * tt - 4.9 * tt * tt;
        } else {
          const vb = 0.9, tb = Math.min(tt - tl, (2 * vb) / 9.8), roll = Math.min(tt - tl, 0.4);
          x = at[0] + v.x * (tl + roll * 0.3); z = at[2] + v.z * (tl + roll * 0.3);
          y = floor + sz * 0.5 + Math.max(0, vb * tb - 4.9 * tb * tb) * sz * 4;
          spin = tl + roll * 0.4;
        }
        e.set(spin * (5 + rnd("x" + key, 0) * 9), spin * 7, spin * 4 + c); q.setFromEuler(e);
        p.set(x, y, z); s.set(sz, sz * (0.45 + rnd("h" + key, 0) * 0.4), sz * (0.7 + rnd("w" + key, 0) * 0.5));
        m.compose(p, q, s); im.setMatrixAt(i, m);
      }
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  const puffGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const puffMats = useMemo(() => Array.from({ length: 14 }, () => new THREE.MeshStandardMaterial({ color: dustColor, roughness: 1, transparent: true, opacity: 0, depthWrite: false })), [dustColor]);
  const Dn = new THREE.Vector3(...dir).normalize();
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, mat, total]} castShadow frustumCulled={false} />
      {dust && hits.map((h, j) => puffMats.map((pm, k) => {
        const t = (fe - h - k * 0.4) / 30;
        if (t < 0 || t > 3) return null;
        const key = `${seed}${j}p${k}`;
        const a = rnd("pa" + key, 0) * TAU, rr = 0.25 + rnd("pr" + key, 0) * 0.5;
        const grow = 1 - Math.exp(-t * 2.2);
        pm.opacity = 0.22 * Math.exp(-t * 1.3) * smooth(0, 0.05, t);
        const px = at[0] + Dn.x * grow * 1.2 + Math.cos(a) * rr * grow;
        const py = at[1] + Dn.y * grow * 0.8 + Math.sin(a) * rr * grow * 0.6 + t * 0.25;
        const pz = at[2] + Dn.z * grow * 1.2;
        return <mesh key={key} geometry={puffGeo} material={pm} position={[px, py, pz]} scale={0.08 + grow * (0.25 + rnd("ps" + key, 0) * 0.35)} />;
      }))}
    </group>
  );
};

export default {};
