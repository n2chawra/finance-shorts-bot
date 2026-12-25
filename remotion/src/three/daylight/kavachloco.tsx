// The WAP-7 electric passenger locomotive of Indian Railways with its Kavach equipment (first made for v-20261226-71,
// how Kavach stops two trains on one line): a two-cab Co-Co engine about 20.6 m over the buffers, 3.15 m wide, in red
// with a white band and a grey roof. The body is one lofted shell (a rounded roof section carried along the length,
// pulled back at each end into the sloped cab nose with rounded corners), with a painted canvas livery (panel seams,
// rain streaks under the grilles, grime low down, chips; the running number comes in as a prop). Cab fronts: two
// framed windscreens with wipers, the twin headlight in the roof dome, marker lights, grab rails, a sloped pilot with
// hazard stripes, side buffers, the centre buffer coupler and brake hoses. Sides: louvred grilles, cab doors with
// windows, handrails and hanging steps. Roof: two single-arm pantographs on post insulators, the roof bar, the main
// circuit breaker, horns, hatches, and the Kavach UHF radio antenna on the front cab roof. Underneath: sole bars, the
// finned transformer tank, air reservoirs with straps, the Kavach RFID reader antenna ahead of the leading bogie, and
// two three-axle bogies (side frames, axle boxes, coil springs, traction motors, gear cases, sandboxes, life guards
// and a tread brake block at every wheel that clamps on `brake`, with sparks). Units: metres; x along the track (the
// No. 1 cab faces +x), y up (rail top at y = 0.2, as in vandebharat.tsx), z across. Pure function of its props and the
// frame; no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { paintedIron } from "./materials";
import type { V3 } from "./stage";
import { brushedAluminium, ceramic, chrome, copper, finish, rubber, steel } from "../materials";
import { BevelGeometry, bevelExtrude } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** proportions of the WAP-7 (length over buffers about 20.6 m, width 3.15 m, wheels 1,092 mm on 1,676 mm gauge) */
export const KL = {
  railTop: 0.2,
  gauge: 1.676,
  wheelR: 0.546,
  /** the body's end face (cab nose at the bottom), the buffer heads, the coupler's front */
  XE: 9.9,
  buffer: 10.28,
  coupler: 10.42,
  width: 3.15,
  /** body side bottom, the eave (gutter) and the roof's centre line */
  lo: 1.5,
  eave: 3.8,
  top: 4.15,
  soleLo: 1.36,
  bogieX: 5.15,
  axles: [-1.9, 0, 1.9] as const,
  /** the contact wire a raised pantograph presses on */
  wire: 5.5,
};
export const AXLE_Y = KL.railTop + KL.wheelR;
/** the colour Kavach's antennas glow in */
export const KAVACH_GLOW = "#3fd2ff";
/** the RFID reader antenna under the No. 1 end (the centre of its face, looking down at the tags), in the engine's frame */
export const READER_AT: V3 = [8.55, 0.5, 0];
/** the same reader under the No. 2 end */
export const READER_AT_REAR: V3 = [-8.55, 0.5, 0];
/** the Kavach UHF radio antenna's radome on the No. 1 cab roof, in the engine's frame */
export const ROOF_ANTENNA_AT: V3 = [7.85, 4.62, 0.55];
/** a point in the engine's frame placed in the world for an engine at x (and z) with `heading` (0 = No. 1 end to +x) */
export function wap7Point(p: V3, x: number, heading = 0, z = 0): V3 {
  const c = Math.cos(heading), s = Math.sin(heading);
  return [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c];
}

// ---- the body's form -------------------------------------------------------------------------------------------

const W = KL.width, HW = W / 2;
const ROOF_P = 2.6;
const RC = 0.28; // corner radius of the nose in plan
/** how far back of the end face the nose is at height y and across-position z (sloped windscreen, roof dome, round corners) */
export function noseOff(y: number, z: number): number {
  let o = 0;
  if (y > 2.6) o += Math.min(y - 2.6, 0.12) * (0.1 / 0.12);
  if (y > 2.72) o += (Math.min(y, 3.7) - 2.72) * 0.42;
  if (y > 3.7) { const d = y - 3.7; o += d * 0.9 + d * d * 2.2; }
  const dz = Math.abs(z) - (HW - RC);
  if (dz > 0) o += RC - Math.sqrt(Math.max(0, RC * RC - dz * dz));
  return o;
}
/** the headlight's lens centre on the No. 1 nose, in the engine's frame */
export const HEADLIGHT_AT: V3 = [KL.XE - noseOff(4.0, 0) + 0.13, 4.0, 0];
/** the roof's height at across-position z */
export function roofY(z: number): number {
  const t = Math.min(1, Math.abs(z) / HW);
  return KL.eave + (KL.top - KL.eave) * Math.pow(Math.max(0, 1 - Math.pow(t, ROOF_P)), 1 / ROOF_P);
}
/** the half width of the body at height y (straight sides, then the rounded roof) */
function halfW(y: number): number {
  if (y <= KL.eave) return HW;
  const t = clamp01((y - KL.eave) / (KL.top - KL.eave));
  return HW * Math.pow(Math.max(0, 1 - Math.pow(t, ROOF_P)), 1 / ROOF_P);
}
const WALL_Y = [KL.lo, 1.78, 2.14, 2.6, 2.72, 3.2, 3.7, KL.eave];
const ROOF_N = 24;
/** the cross-section outline, left wall bottom → over the roof → right wall bottom */
const OUTLINE: { z: number; y: number }[] = (() => {
  const pts: { z: number; y: number }[] = WALL_Y.map((y) => ({ z: -HW, y }));
  for (let i = 1; i < ROOF_N; i++) {
    const th = Math.PI - (i / ROOF_N) * Math.PI;
    const c = Math.cos(th), s = Math.sin(th);
    pts.push({ z: HW * Math.sign(c) * Math.pow(Math.abs(c), 2 / ROOF_P), y: KL.eave + (KL.top - KL.eave) * Math.pow(Math.abs(s), 2 / ROOF_P) });
  }
  for (let i = WALL_Y.length - 1; i >= 0; i--) pts.push({ z: HW, y: WALL_Y[i]! });
  return pts;
})();
const ARC: number[] = (() => {
  const a = [0];
  for (let i = 1; i < OUTLINE.length; i++) a.push(a[i - 1]! + Math.hypot(OUTLINE[i]!.z - OUTLINE[i - 1]!.z, OUTLINE[i]!.y - OUTLINE[i - 1]!.y));
  return a;
})();
const PERIM = ARC[ARC.length - 1]!;
const WALL_LEN = KL.eave - KL.lo;
/** texture v of a height y on the left (z < 0) or right wall */
const vOf = (y: number, right: boolean) => (right ? 1 - (y - KL.lo) / PERIM : (y - KL.lo) / PERIM);

let shellCache: THREE.BufferGeometry | null = null;
/** the body shell: the section lofted along x, each end pulled back onto the nose surface */
function shellGeo(): THREE.BufferGeometry {
  if (shellCache) return shellCache;
  const xs: number[] = [];
  const mid = KL.XE - 1.6;
  for (let x = -KL.XE; x < -mid; x += 0.04) xs.push(x);
  for (let x = -mid; x < mid; x += 0.5) xs.push(x);
  for (let x = mid; x < KL.XE; x += 0.04) xs.push(x);
  xs.push(KL.XE);
  const n = OUTLINE.length;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  xs.forEach((x) => {
    OUTLINE.forEach((p, j) => {
      const lim = KL.XE - noseOff(p.y, p.z);
      const xx = Math.sign(x) * Math.min(Math.abs(x), lim);
      pos.push(xx, p.y, p.z);
      uv.push((xx + KL.XE) / (2 * KL.XE), ARC[j]! / PERIM);
    });
  });
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j, b = (i + 1) * n + j, c = (i + 1) * n + j + 1, d = i * n + j + 1;
    idx.push(a, d, b, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  shellCache = g;
  return g;
}

let faceCache: THREE.BufferGeometry | null = null;
/** the No. 1 nose: rows up the face (then up the roof dome), columns across, each point on the nose surface */
function faceGeo(): THREE.BufferGeometry {
  if (faceCache) return faceCache;
  const rows: { y: number; hw: number }[] = WALL_Y.map((y) => ({ y, hw: HW }));
  for (let i = 1; i <= ROOF_N / 2; i++) {
    const th = Math.PI - (i / ROOF_N) * Math.PI;
    const y = KL.eave + (KL.top - KL.eave) * Math.pow(Math.abs(Math.sin(th)), 2 / ROOF_P);
    rows.push({ y, hw: halfW(y) });
  }
  const M = 30;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  rows.forEach((r) => {
    for (let j = 0; j <= M; j++) {
      const u = Math.sin((Math.PI / 2) * (-1 + (2 * j) / M));
      const z = u * r.hw;
      pos.push(KL.XE - noseOff(r.y, z), r.y, z);
      uv.push(z / W + 0.5, (r.y - KL.lo) / (KL.top - KL.lo));
    }
  });
  for (let k = 0; k < rows.length - 1; k++) for (let j = 0; j < M; j++) {
    const a = k * (M + 1) + j, b = a + 1, d = a + M + 1, c = d + 1;
    idx.push(a, b, d, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  faceCache = g;
  return g;
}

// ---- livery ----------------------------------------------------------------------------------------------------

const RED = "#b3221a";
const WHITE = "#eeeae0";
const ROOFGREY = "#6f7274";
const GRILLE_X = [-5.6, -2.8, 0, 2.8, 5.6];
const GRILLE = { w: 1.55, y0: 2.5, y1: 3.48 };
const DOOR = { x0: KL.XE - 2.5, x1: KL.XE - 1.78, y0: 1.56, y1: 3.48 };
const CABWIN = { x0: KL.XE - 1.62, x1: KL.XE - 0.95, y0: 2.78, y1: 3.42 };

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
function dots(g: CanvasRenderingContext2D, seed: string, x0: number, y0: number, w: number, h: number, n: number, cols: string[], r0: number, r1: number, alpha: number) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + random(`${seed}a${i}`) * 0.6);
    g.fillStyle = cols[Math.floor(random(`${seed}c${i}`) * cols.length)]!;
    const r = r0 + random(`${seed}r${i}`) * (r1 - r0);
    g.beginPath();
    g.ellipse(x0 + random(`${seed}x${i}`) * w, y0 + random(`${seed}y${i}`) * h, r, r * (0.5 + random(`${seed}e${i}`) * 0.7), random(`${seed}o${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
/** the side and roof livery: u along x, v around the section (left wall, roof, right wall) */
function sideTex(number: string): THREE.CanvasTexture {
  const CW = 4096, CH = 1024;
  return canvasTex(`wap7side|${number}`, CW, CH, (g) => {
    const col = (x: number) => ((x + KL.XE) / (2 * KL.XE)) * CW;
    const row = (y: number, right: boolean) => vOf(y, right) * CH;
    const band = (y0: number, y1: number, fill: string | CanvasGradient, right: boolean) => {
      const a = row(y0, right), b = row(y1, right);
      g.fillStyle = fill; g.fillRect(0, Math.min(a, b), CW, Math.abs(b - a));
    };
    g.fillStyle = RED; g.fillRect(0, 0, CW, CH);
    dots(g, "lv1", 0, 0, CW, CH, 90, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.5)"], 60, 220, 0.05);
    dots(g, "lv2", 0, 0, CW, CH, 14000, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.5)"], 0.6, 1.5, 0.12);
    // the roof: weathered grey with hatch seams and soot near the pantographs
    const r0 = (WALL_LEN / PERIM) * CH, r1 = (1 - WALL_LEN / PERIM) * CH;
    g.fillStyle = ROOFGREY; g.fillRect(0, r0, CW, r1 - r0);
    dots(g, "rf", 0, r0, CW, r1 - r0, 4000, ["#5a5c5e", "#85888a", "#4a4440"], 1, 5, 0.4);
    [-5.6, 5.6].forEach((x) => {
      const grd = g.createRadialGradient(col(x), CH / 2, 10, col(x), CH / 2, 260);
      grd.addColorStop(0, "rgba(30,26,22,0.55)"); grd.addColorStop(1, "rgba(30,26,22,0)");
      g.fillStyle = grd; g.fillRect(col(x) - 270, r0, 540, r1 - r0);
    });
    [-7.45, -4.25, -1.4, 1.4, 4.25, 7.45].forEach((x) => {
      g.fillStyle = "rgba(20,20,20,0.55)"; g.fillRect(col(x) - 2, r0, 4, r1 - r0);
      g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(col(x) + 3, r0, 2, r1 - r0);
    });
    g.fillStyle = "rgba(20,20,20,0.5)"; g.fillRect(0, r0 - 2, CW, 5); g.fillRect(0, r1 - 3, CW, 5); // gutters
    [false, true].forEach((right) => {
      band(1.78, 2.14, WHITE, right);
      band(2.25, 2.3, WHITE, right);
      // grime: dark low down, fading upward
      const a = row(KL.lo, right), b = row(1.95, right);
      const grd = g.createLinearGradient(0, a, 0, b);
      grd.addColorStop(0, "rgba(38,28,20,0.7)"); grd.addColorStop(1, "rgba(38,28,20,0)");
      band(KL.lo, 1.95, grd, right);
      // panel seams with a lit edge
      [-7.45, -6.95, -4.2, -1.4, 1.4, 4.2, 6.95, 7.45].forEach((x) => {
        const y0 = row(KL.lo, right), y1 = row(KL.eave, right);
        g.fillStyle = "rgba(25,10,8,0.5)"; g.fillRect(col(x) - 2, Math.min(y0, y1), 3, Math.abs(y1 - y0));
        g.fillStyle = "rgba(255,230,220,0.18)"; g.fillRect(col(x) + 2, Math.min(y0, y1), 2, Math.abs(y1 - y0));
      });
      // rain streaks under each grille
      GRILLE_X.forEach((x, gi) => {
        for (let i = 0; i < 9; i++) {
          const sx = col(x - GRILLE.w / 2 + random(`st${gi}${i}${right}`) * GRILLE.w);
          const ya = row(GRILLE.y0, right), yb = row(GRILLE.y0 - 0.3 - random(`sl${gi}${i}${right}`) * 0.6, right);
          const grd2 = g.createLinearGradient(0, ya, 0, yb);
          grd2.addColorStop(0, "rgba(45,30,20,0.45)"); grd2.addColorStop(1, "rgba(45,30,20,0)");
          g.fillStyle = grd2; g.fillRect(sx, Math.min(ya, yb), 2 + random(`sw${gi}${i}`) * 3, Math.abs(yb - ya));
        }
      });
      // chips and scratches
      dots(g, `ch${right}`, 0, Math.min(row(KL.lo, right), row(2.3, right)), CW, Math.abs(row(2.3, right) - row(KL.lo, right)), 260, ["#3d2a22", "#6b6560", "#2a2420"], 1, 3.5, 0.7);
      // the high-voltage warning sign near each door: a yellow triangle with a black bolt
      [KL.XE - 2.8, -(KL.XE - 2.8)].forEach((x) => {
        const cx = col(x), cy = row(2.5, right), s = 26;
        const dir = right ? 1 : -1;
        g.fillStyle = "#f2c230"; g.strokeStyle = "#111"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(cx, cy - dir * s); g.lineTo(cx + s, cy + dir * s * 0.75); g.lineTo(cx - s, cy + dir * s * 0.75); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#111";
        g.beginPath(); g.moveTo(cx + 3, cy - dir * s * 0.55); g.lineTo(cx - 7, cy + dir * 4); g.lineTo(cx + 1, cy + dir * 4); g.lineTo(cx - 4, cy + dir * s * 0.6); g.lineTo(cx + 8, cy - dir * 2); g.lineTo(cx, cy - dir * 2); g.closePath(); g.fill();
      });
      // the running number under each cab window (a prop)
      if (number) {
        [KL.XE - 1.28, -(KL.XE - 1.28)].forEach((x) => {
          g.save();
          g.translate(col(x), row(2.45, right));
          if (!right) g.rotate(Math.PI);
          g.fillStyle = WHITE; g.font = "bold 46px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
          g.scale(0.62, 1);
          g.fillText(number, 0, 0);
          g.restore();
        });
      }
    });
  });
}
/** the nose: u across (z), v up; red, the white band carried round, a black window surround, grime low down */
function faceTex(): THREE.CanvasTexture {
  const S = 1024;
  return canvasTex("wap7face", S, S, (g) => {
    const row = (y: number) => ((y - KL.lo) / (KL.top - KL.lo)) * S;
    const col = (z: number) => (z / W + 0.5) * S;
    g.fillStyle = RED; g.fillRect(0, 0, S, S);
    dots(g, "fc", 0, 0, S, S, 5000, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.5)"], 0.6, 1.5, 0.12);
    g.fillStyle = WHITE; g.fillRect(0, row(1.78), S, row(2.14) - row(1.78)); g.fillRect(0, row(2.25), S, row(2.3) - row(2.25));
    // the black window surround and the white line under it
    g.fillStyle = "#17191b"; g.fillRect(col(-1.42), row(2.7), col(1.42) - col(-1.42), row(3.74) - row(2.7));
    g.fillStyle = WHITE; g.fillRect(col(-1.42), row(2.63), col(1.42) - col(-1.42), row(2.67) - row(2.63));
    g.fillStyle = ROOFGREY; g.fillRect(0, row(4.02), S, S - row(4.02));
    const grd = g.createLinearGradient(0, 0, 0, row(2.0));
    grd.addColorStop(0, "rgba(38,28,20,0.75)"); grd.addColorStop(1, "rgba(38,28,20,0)");
    g.fillStyle = grd; g.fillRect(0, 0, S, row(2.0));
    dots(g, "fch", 0, 0, S, row(2.6), 160, ["#3d2a22", "#6b6560"], 1, 3, 0.7);
    // insect splats and soot over the windscreens' top edge
    dots(g, "fbug", col(-1.4), row(3.72), col(1.4) - col(-1.4), row(4.05) - row(3.72), 120, ["#2a2420", "#4b3b2c"], 0.8, 2.2, 0.6);
  });
}
/** yellow and black hazard stripes for the pilot's sloped face */
function hazardTex(): THREE.CanvasTexture {
  return canvasTex("wap7haz", 1024, 256, (g) => {
    g.fillStyle = "#e9b923"; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = "#151515";
    for (let i = -4; i < 20; i++) { g.beginPath(); g.moveTo(i * 80, 256); g.lineTo(i * 80 + 40, 256); g.lineTo(i * 80 + 140, 0); g.lineTo(i * 80 + 100, 0); g.closePath(); g.fill(); }
    dots(g, "hz", 0, 0, 1024, 256, 900, ["#4a3a2a", "#2a2018", "#8a7a5a"], 1, 4, 0.6);
    const grd = g.createLinearGradient(0, 256, 0, 0);
    grd.addColorStop(0, "rgba(50,36,24,0.7)"); grd.addColorStop(1, "rgba(50,36,24,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
  });
}
/** a number plate (a prop) for the nose */
function plateTex(number: string): THREE.CanvasTexture {
  return canvasTex(`wap7plate|${number}`, 512, 128, (g) => {
    g.fillStyle = "#121314"; g.fillRect(0, 0, 512, 128);
    g.strokeStyle = WHITE; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
    if (number) { g.fillStyle = WHITE; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(number, 256, 68); }
  });
}

// ---- materials -------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
/** a cached material; `see` (quantised) makes it see-through */
function mat(key: string, make: () => THREE.Material, see = 0): THREE.Material {
  const s = q(see);
  const k = `${key}|${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = make() as THREE.MeshStandardMaterial;
  if (s > 0) {
    m.transparent = true;
    m.opacity = Math.min(m.opacity, 1 - 0.86 * s);
    m.depthWrite = s < 0.5;
  }
  matCache.set(k, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1, hint?: Parameters<typeof finish>[1]) => () =>
  finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), hint);
const ironM = (paint: string, seed: string, rough = 0.6, metal = 0.35) => () =>
  finish(new THREE.MeshStandardMaterial({ map: paintedIron(paint, seed), roughness: rough, metalness: metal }), "paint");
function glowMat(key: string, base: string, color: string, k: number, rough = 0.4, metal = 0.2): THREE.Material {
  const s = q(k, 8);
  return mat(`glow${key}${s}`, () => new THREE.MeshStandardMaterial({ color: base, roughness: rough, metalness: metal, emissive: color, emissiveIntensity: s * 2.4 }));
}
const basic = (color: string, opacity = 1, additive = false) =>
  mat(`basic${color}${q(opacity, 20)}${additive}`, () => {
    const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; }
    if (additive) m.blending = THREE.AdditiveBlending;
    return m;
  });
function glassMat(see: number): THREE.Material {
  return mat("wglass", () => finish(new THREE.MeshPhysicalMaterial({ color: "#1a252e", roughness: 0.04, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.88 }), "glass"), see);
}

// ---- shared geometry -------------------------------------------------------------------------------------------

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const BOLT = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private turns: number) { super(); }
  override getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * this.turns * TAU;
    return target.set(Math.cos(a) * 0.5, t - 0.5, Math.sin(a) * 0.5);
  }
}
/** a unit coil spring (diameter 1, height 1, axis y); scale it */
const SPRING = new THREE.TubeGeometry(new Helix(5.5), 140, 0.075, 6, false);

function lathe(pts: [number, number][], seg = 32, axis: "x" | "y" | "z" = "y"): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(pts.map(([r, a]) => new THREE.Vector2(r, a)), seg);
  if (axis === "z") g.rotateX(Math.PI / 2);
  if (axis === "x") g.rotateZ(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}
/** a wheel (axis z, flange toward -z): hub, dished web, rim, tread, flange */
const WHEEL = lathe([[0.1, -0.1], [0.17, -0.1], [0.2, -0.06], [0.42, -0.035], [0.47, -0.075], [0.552, -0.075], [0.585, -0.062], [0.588, -0.048], [0.555, -0.034], [0.546, 0], [0.538, 0.066], [0.47, 0.066], [0.42, 0.03], [0.2, 0.05], [0.17, 0.1], [0.1, 0.1]], 48, "z");
/** a post insulator with sheds (axis y, foot at 0, unit height) */
const INSULATOR = lathe((() => {
  const p: [number, number][] = [[0, 0], [0.09, 0], [0.09, 0.06], [0.05, 0.08]];
  for (let i = 0; i < 6; i++) { const y = 0.12 + i * 0.13; p.push([0.05, y], [0.13, y + 0.02], [0.13, y + 0.04], [0.05, y + 0.08]); }
  p.push([0.05, 0.92], [0.08, 0.94], [0.08, 1], [0, 1]);
  return p;
})(), 20);
/** an air reservoir with dished ends (axis x, unit length, radius 1) */
const RESERVOIR = lathe([[0, -0.5], [0.45, -0.49], [0.8, -0.46], [0.97, -0.42], [1, -0.38], [1, 0.38], [0.97, 0.42], [0.8, 0.46], [0.45, 0.49], [0, 0.5]], 28, "x");
/** a buffer: casing, collar, plunger, head (axis x, mounted at 0) */
const BUFFER = lathe([[0, 0], [0.16, 0], [0.16, 0.03], [0.12, 0.04], [0.11, 0.2], [0.13, 0.21], [0.13, 0.23], [0.08, 0.24], [0.08, 0.32], [0.2, 0.33], [0.22, 0.35], [0.22, 0.37], [0.18, 0.385], [0, 0.39]], 28, "x");
/** a pneumatic horn: a flared trumpet (axis x, mouth at +x) */
const HORN = lathe([[0, -0.2], [0.035, -0.2], [0.035, -0.05], [0.045, 0.05], [0.07, 0.14], [0.11, 0.2], [0.1, 0.205], [0.06, 0.15], [0, 0.12]], 20, "x");
/** a traction motor with ribs (axis z, unit length, radius 1) */
const MOTOR = lathe((() => {
  const p: [number, number][] = [[0, -0.5], [0.85, -0.5], [0.95, -0.45]];
  for (let i = 0; i < 8; i++) { const a = -0.4 + i * 0.1; p.push([0.95, a], [1.05, a + 0.02], [1.05, a + 0.05], [0.95, a + 0.07]); }
  p.push([0.95, 0.45], [0.85, 0.5], [0, 0.5]);
  return p;
})(), 28, "z");
/** the Kavach radome: a rounded white cap on a mast (axis y, foot at 0) */
const RADOME = lathe([[0, 0], [0.025, 0], [0.025, 0.26], [0.07, 0.28], [0.085, 0.32], [0.085, 0.42], [0.07, 0.47], [0.04, 0.5], [0, 0.51]], 24);
/** the headlight cup: a short drum with a lip (axis x, mouth at +x) */
const LAMPCUP = lathe([[0, -0.08], [0.12, -0.08], [0.13, -0.05], [0.13, 0.04], [0.145, 0.05], [0.145, 0.07], [0.11, 0.075], [0, 0.07]], 28, "x");
/** a brake block: an arc shoe round the wheel (axis z), centred on +x */
const BLOCK = (() => {
  const R = KL.wheelR + 0.004;
  const g = new THREE.LatheGeometry([[R, -0.06], [R + 0.07, -0.06], [R + 0.07, 0.06], [R, 0.06], [R, -0.06]].map(([a, b]) => new THREE.Vector2(a, b)), 10, Math.PI / 2 - 0.38, 0.76);
  g.rotateX(Math.PI / 2); g.computeVertexNormals();
  return g;
})();

type Tf = { p: V3; r?: V3; s?: V3 };
const m4 = (t: Tf) => new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(t.r ?? [0, 0, 0]))), new THREE.Vector3(...(t.s ?? [1, 1, 1])));
/** many copies of one geometry in one draw */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; list: Tf[]; shadow?: boolean }> = ({ geo, mat: material, list, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    list.forEach((t, i) => im.setMatrixAt(i, m4(t)));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
  });
  if (!list.length) return null;
  return <instancedMesh ref={ref} args={[geo, material, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
/** a tube between two points (a rod, a rail, a pipe) */
function rod(a: V3, b: V3, r: number): Tf {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const e = new THREE.Euler().setFromQuaternion(qn);
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [e.x, e.y, e.z], s: [r * 2, len, r * 2] };
}

// ---- the bogie -------------------------------------------------------------------------------------------------

const FRAME_Z = 1.1;
const WHEEL_Z = 0.88;
const sideFrameGeo = (() => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[-2.85, 0.98], [-2.6, 0.93], [-2.25, 0.93], [-2.15, 0.89], [-1.65, 0.89], [-1.55, 0.93], [-0.35, 0.93], [-0.25, 0.89], [0.25, 0.89], [0.35, 0.93], [1.55, 0.93], [1.65, 0.89], [2.15, 0.89], [2.25, 0.93], [2.6, 0.93], [2.85, 0.98], [2.85, 1.06], [2.65, 1.14], [-2.65, 1.14], [-2.85, 1.06]];
  P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  // lightening holes in the web
  [-1.0, 1.0].forEach((x) => { const h = new THREE.Path(); h.absellipse(x, 1.04, 0.22, 0.05, 0, TAU, true); s.holes.push(h); });
  return bevelExtrude(s, 0.2, 0.015, 2);
})();

const Bogie: React.FC<{ bx: number; rot: number; brake: number; lead: number; dirty: THREE.Material }> = ({ bx, rot, brake, lead, dirty }) => {
  const frame = mat("bframe", ironM("#2a2b2d", "bogie", 0.7, 0.4));
  const wheelM = mat("wheel", std("#4b4c4e", 0.5, 0.75, "metal"));
  const tread = mat("tread", () => steel("#c4c7ca"));
  const boxM = mat("axlebox", ironM("#33302c", "abox", 0.7, 0.4));
  const springM = mat("spring", std("#5f666e", 0.45, 0.7, "metal"));
  const motorM = mat("motor", ironM("#3a3c3f", "motor", 0.65, 0.45));
  const blockM = mat("block", () => rubber("#1d1b19"));
  const yellow = mat("sandbox", ironM("#c99a1f", "sand", 0.6, 0.2));
  const gap = 0.07 * (1 - clamp01(brake));
  const springs: Tf[] = [], bolts: Tf[] = [], hangers: Tf[] = [];
  KL.axles.forEach((dx) => {
    [-1, 1].forEach((s) => {
      [-0.3, 0.3].forEach((o) => springs.push({ p: [bx + dx + o, 0.825, s * FRAME_Z], s: [0.2, 0.2, 0.2] }));
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        bolts.push({ p: [bx + dx + Math.cos(a) * 0.1, AXLE_Y + Math.sin(a) * 0.1, s * (FRAME_Z + 0.12)], r: [Math.PI / 2, 0, 0], s: [0.025, 0.03, 0.025] });
      }
      hangers.push(rod([bx + dx + KL.wheelR + 0.1 + gap, AXLE_Y + 0.05, s * WHEEL_Z], [bx + dx + KL.wheelR + 0.16, 0.95, s * (WHEEL_Z + 0.1)], 0.022));
    });
  });
  [-0.95, 0.95].forEach((dx) => [-1, 1].forEach((s) => springs.push({ p: [bx + dx, 1.25, s * FRAME_Z], s: [0.3, 0.22, 0.3] })));
  return (
    <group>
      {/* side frames, transoms and end beams */}
      {[-1, 1].map((s) => <mesh key={s} geometry={sideFrameGeo} position={[bx, 0, s * FRAME_Z]} material={frame} castShadow receiveShadow />)}
      {[-0.95, 0.95].map((dx) => <mesh key={dx} position={[bx + dx, 1.05, 0]} material={frame} castShadow><BevelGeometry args={[0.32, 0.16, 2.0]} /></mesh>)}
      {[-1, 1].map((e) => <mesh key={e} position={[bx + e * 2.75, 1.02, 0]} material={frame} castShadow><BevelGeometry args={[0.16, 0.18, 2.4]} /></mesh>)}
      {/* the life guard ahead of the leading wheels */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[bx + lead * 2.92, 0.6, s * WHEEL_Z]} material={frame} castShadow><BevelGeometry args={[0.05, 0.62, 0.22]} /></mesh>
      ))}
      {KL.axles.map((dx) => (
        <group key={dx}>
          {/* axle and wheels, turning */}
          <mesh position={[bx + dx, AXLE_Y, 0]} rotation-x={Math.PI / 2} material={tread} castShadow><cylinderGeometry args={[0.09, 0.09, 2.08, 16]} /></mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[bx + dx, AXLE_Y, s * WHEEL_Z]} scale={[1, 1, s]} rotation-z={rot}>
              <mesh geometry={WHEEL} material={wheelM} castShadow receiveShadow />
              <mesh position={[0.546, 0, 0]} rotation-z={Math.PI / 2} material={tread}><cylinderGeometry args={[0.01, 0.01, 0.13, 6]} /></mesh>
              <mesh position={[0.3, 0, 0.055]} material={mat("wmark", std("#e8e3d4", 0.6))}><BevelGeometry args={[0.24, 0.04, 0.01]} /></mesh>
            </group>
          ))}
          {/* axle boxes with their bolted covers */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[bx + dx, AXLE_Y + 0.02, s * FRAME_Z]} material={boxM} castShadow><BevelGeometry args={[0.36, 0.32, 0.22]} /></mesh>
              <mesh position={[bx + dx, 0.71, s * FRAME_Z]} material={boxM} castShadow><BevelGeometry args={[0.86, 0.06, 0.24]} /></mesh>
              <mesh position={[bx + dx, AXLE_Y, s * (FRAME_Z + 0.115)]} rotation-x={Math.PI / 2} material={mat("abcover", std("#585b5e", 0.45, 0.7, "metal"))} castShadow><cylinderGeometry args={[0.13, 0.14, 0.05, 24]} /></mesh>
              {/* the vertical damper */}
              <mesh position={[bx + dx - 0.2, 0.9, s * (FRAME_Z + 0.16)]} material={mat("damper", std("#1f1f20", 0.4, 0.6))} castShadow><cylinderGeometry args={[0.045, 0.045, 0.38, 12]} /></mesh>
            </group>
          ))}
          {/* the traction motor, nose-hung beside the axle, and its gear case */}
          <mesh geometry={MOTOR} position={[bx + dx - 0.6, 0.74, 0]} scale={[0.28, 0.28, 1.25]} material={motorM} castShadow />
          <mesh position={[bx + dx - 0.3, 0.72, 0.66]} material={mat("gcase", ironM("#2e2f31", "gcase", 0.6, 0.4))} castShadow><BevelGeometry args={[0.95, 0.5, 0.14]} radius={0.06} /></mesh>
          {/* tread brake blocks: clamp on the wheel as `brake` rises; the brake cylinder above */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh geometry={BLOCK} position={[bx + dx + gap, AXLE_Y, s * WHEEL_Z]} material={blockM} castShadow />
              <mesh position={[bx + dx + KL.wheelR + 0.1 + gap, AXLE_Y, s * WHEEL_Z]} material={mat("bhead", std("#3b3d40", 0.55, 0.5))} castShadow><BevelGeometry args={[0.06, 0.26, 0.16]} /></mesh>
              <mesh position={[bx + dx + KL.wheelR + 0.22, 0.97, s * (WHEEL_Z + 0.08)]} rotation-z={Math.PI / 2} material={mat("bcyl", std("#45484c", 0.5, 0.6, "metal"))} castShadow><cylinderGeometry args={[0.08, 0.08, 0.22, 16]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      <Inst geo={SPRING} mat={springM} list={springs} />
      <Inst geo={BOLT} mat={mat("bolt", () => steel("#8a8d90"))} list={bolts} shadow={false} />
      <Inst geo={UNIT_CYL} mat={mat("hanger", std("#2d2f31", 0.6, 0.5))} list={hangers} />
      {/* sandboxes at the outer end and their pipes down to the rail */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[bx - lead * 2.5, 1.02, s * 1.3]} material={yellow} castShadow><BevelGeometry args={[0.36, 0.3, 0.18]} /></mesh>
          <mesh position={[bx - lead * 2.5, 0.62, s * 1.0]} rotation-x={s * 0.6} material={dirty}><cylinderGeometry args={[0.022, 0.022, 0.62, 8]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** sparks from the tread brakes: short glowing streaks flung down and back from each block */
const BrakeSparks: React.FC<{ k: number; t: number; heading?: number }> = ({ k, t }) => {
  const list: Tf[] = [];
  if (k > 0.04) {
    let w = 0;
    [-KL.bogieX, KL.bogieX].forEach((bx) => KL.axles.forEach((dx) => [-1, 1].forEach((s) => {
      w++;
      for (let i = 0; i < 7; i++) {
        const seed = `spk${w}-${i}`;
        const age = (t * 0.11 + random(seed)) % 1;
        if (random(`${seed}on${Math.floor(t * 0.11 + random(seed))}`) > k) continue;
        const v = 1.6 + random(`${seed}v`) * 2.2;
        const p0: V3 = [bx + dx + KL.wheelR + 0.02, AXLE_Y - 0.12, s * (WHEEL_Z + 0.05)];
        const vx = 0.4 + random(`${seed}x`) * 1.2, vy = -(0.6 + random(`${seed}y`)), vz = s * (0.3 + random(`${seed}z`) * 0.9);
        const tt = age * 0.35;
        const p: V3 = [p0[0] + vx * v * tt, Math.max(0.21, p0[1] + vy * v * tt - 4.9 * tt * tt), p0[2] + vz * v * tt];
        const dir = new THREE.Vector3(vx, vy - 9.8 * tt, vz).normalize();
        const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
        const sz = 0.018 * (1 - age * 0.7);
        list.push({ p, r: [e.x, e.y, e.z], s: [sz, 0.08 + 0.1 * (1 - age), sz] });
      }
    })));
  }
  return <Inst geo={UNIT_BOX} mat={basic("#ffc35a")} list={list} shadow={false} />;
};

// ---- the pantograph --------------------------------------------------------------------------------------------

/** a single-arm pantograph on four post insulators; `up` 0 folded .. 1 on the wire */
const Pantograph: React.FC<{ x: number; up: number; face: number }> = ({ x, up, face }) => {
  const roof = KL.top - 0.02;
  const frameY = roof + 0.34;
  const fold = frameY + 0.22, full = KL.wire;
  const top = fold + (full - fold) * clamp01(up);
  const base: [number, number] = [x + face * 0.45, frameY + 0.12];
  const tip: [number, number] = [x + face * 0.55, top - 0.12];
  const la = 1.8, lb = 1.8;
  const dx = tip[0] - base[0], dy = tip[1] - base[1];
  const d = Math.min(la + lb - 0.01, Math.max(0.2, Math.hypot(dx, dy)));
  const a = Math.atan2(dy, dx);
  const ang = a + face * Math.acos(clamp01((la * la + d * d - lb * lb) / (2 * la * d)));
  const knee: V3 = [base[0] + Math.cos(ang) * la, base[1] + Math.sin(ang) * la, 0];
  const armM = mat("panto", () => brushedAluminium("#b9bec4"));
  const arms: Tf[] = [];
  [-0.32, 0.32].forEach((z) => arms.push(rod([base[0], base[1], z], [knee[0], knee[1], z * 0.25], 0.045)));
  arms.push(rod([knee[0], knee[1], 0], [tip[0], tip[1], 0], 0.035));
  arms.push(rod([base[0] + face * 0.2, base[1], 0.1], [tip[0] - face * 0.15, tip[1] - 0.3, 0.05], 0.012)); // the guide rod
  [-0.45, 0.45].forEach((z) => arms.push(rod([tip[0], tip[1], 0], [tip[0], tip[1] + 0.08, z], 0.022)));
  const ins: Tf[] = [[-0.55, -0.5], [-0.55, 0.5], [0.55, -0.5], [0.55, 0.5]].map(([ox, oz]) => ({ p: [x + ox!, roof, oz!], s: [0.85, 0.34, 0.85] }));
  return (
    <group>
      <Inst geo={INSULATOR} mat={mat("insul", () => ceramic("#7b3a22"))} list={ins} />
      <mesh position={[x, frameY, 0]} material={mat("pframe", ironM("#3b3e42", "pfr", 0.55, 0.5))} castShadow><BevelGeometry args={[1.35, 0.08, 1.2]} /></mesh>
      <mesh position={[base[0], base[1] - 0.04, 0]} rotation-x={Math.PI / 2} material={mat("pshaft", () => steel())} castShadow><cylinderGeometry args={[0.05, 0.05, 0.9, 12]} /></mesh>
      <Inst geo={UNIT_CYL} mat={armM} list={arms} />
      {/* the collector head: two carbon strips between horns */}
      {[-0.11, 0.11].map((o) => (
        <group key={o}>
          <mesh position={[tip[0] + o, tip[1] + 0.1, 0]} material={mat("pstrip", std("#262626", 0.7, 0.3))} castShadow><BevelGeometry args={[0.07, 0.05, 1.3]} /></mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[tip[0] + o, tip[1] + 0.04, s * 0.78]} rotation-x={s * 0.6} material={armM}><cylinderGeometry args={[0.018, 0.018, 0.42, 8]} /></mesh>
          ))}
        </group>
      ))}
      {/* the damper and the air cylinder that lifts it */}
      <mesh position={[x + face * 0.3, frameY + 0.1, 0.35]} rotation-z={Math.PI / 2} material={mat("pcyl", std("#4c5156", 0.45, 0.6))} castShadow><cylinderGeometry args={[0.06, 0.06, 0.5, 14]} /></mesh>
    </group>
  );
};

// ---- the locomotive --------------------------------------------------------------------------------------------

export type Wap7Props = {
  /** the engine's centre along the track, and across it */
  x?: number;
  z?: number;
  /** 0: the No. 1 cab faces +x; Math.PI: it faces -x */
  heading?: number;
  /** metres rolled (turns the wheels) */
  roll?: number;
  /** 0 released .. 1 the blocks clamped on the wheels */
  brake?: number;
  /** spark amount at the blocks (default: from `brake`; pass 0 when standing) */
  sparks?: number;
  headlight?: number;
  /** the headlight's beam in the air (fog, dusk), 0..1 */
  beam?: number;
  /** the Kavach roof antenna glowing */
  glowRoof?: number;
  /** the RFID reader under the No. 1 end glowing, with a beam down to the track */
  glowReader?: number;
  /** the body shell, doors and grilles see-through (the machine room shows) */
  see?: number;
  /** the pantographs: No. 1 end and No. 2 end, 0 folded .. 1 on the wire */
  panto?: [number, number];
  /** the running number painted on the sides and the nose plate (a prop; empty leaves them blank) */
  number?: string;
  /** frame for the sparks (default the composition's) */
  t?: number;
};

/** the cab end at x = +XE (No. 1); rendered again turned round for No. 2 */
const CabEnd: React.FC<{ see: number; headlight: number; beam: number; number: string; front: boolean; glowReader: number; glowRoof: number }> = ({ see, headlight, beam, number, front, glowReader, glowRoof }) => {
  const XE = KL.XE;
  const face = mat("wface", () => finish(new THREE.MeshStandardMaterial({ map: faceTex(), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"), see);
  const gasket = mat("gasket", () => rubber("#17181a"), see);
  const glass = glassMat(see);
  const rail = mat("hrail", () => steel("#c9ccce"));
  const dark = mat("headstock", ironM("#2a2a2c", "hs", 0.65, 0.4));
  const redM = mat("pilotred", ironM(RED, "pilot", 0.5, 0.25));
  const slope = Math.atan(0.42);
  const ws = { h: 0.9, w: 1.16, z: 0.68, y: 3.21 };
  const wsX = XE - noseOff(ws.y, 0) + 0.012;
  const paneGeo = useMemo(() => {
    const s = new THREE.Shape();
    const w = ws.w / 2, h = ws.h / 2, r = 0.08;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    const frame = new THREE.Shape();
    const W2 = w + 0.05, H2 = h + 0.05;
    frame.moveTo(-W2, -H2); frame.lineTo(W2, -H2); frame.lineTo(W2, H2); frame.lineTo(-W2, H2); frame.closePath();
    frame.holes.push(new THREE.Path(s.getPoints(12)));
    return { pane: new THREE.ShapeGeometry(s, 12), frame: bevelExtrude(frame, 0.05, 0.012, 2) };
  }, []);
  const hlY = HEADLIGHT_AT[1];
  const hlX = XE - noseOff(hlY, 0);
  const pilotGeo = useMemo(() => {
    const s = new THREE.Shape();
    const P: [number, number][] = [[-0.7, KL.soleLo], [0.02, KL.soleLo], [0.02, 1.05], [0.3, 0.34], [-0.2, 0.34], [-0.7, 0.9]];
    P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return bevelExtrude(s, 2.9, 0.03, 2);
  }, []);
  const hazLen = Math.hypot(0.28, 0.71), hazAng = Math.atan2(0.28, 0.71);
  const knuckle = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.14); s.lineTo(0.12, -0.14); s.quadraticCurveTo(0.24, -0.12, 0.24, 0); s.quadraticCurveTo(0.24, 0.14, 0.1, 0.16); s.lineTo(0.06, 0.06); s.lineTo(0.13, 0.03); s.lineTo(0.13, -0.05); s.lineTo(0, -0.06); s.closePath();
    return bevelExtrude(s, 0.26, 0.02, 2);
  }, []);
  const rails: Tf[] = [
    rod([XE + 0.07, 2.62, -0.95], [XE + 0.07, 2.62, 0.95], 0.018),
    ...[-0.95, 0.95].map((z) => rod([XE + 0.01, 2.62, z], [XE + 0.07, 2.62, z], 0.015)),
    ...[-1, 1].map((s) => rod([XE + 0.06, 1.62, s * 1.22], [XE + 0.06, 2.45, s * 1.22], 0.018)),
  ];
  const hoses = useMemo(() => [-0.45, -0.3, 0.3, 0.45].map((z) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(XE + 0.03, 1.18, z), new THREE.Vector3(XE + 0.2, 1.05, z * 1.05), new THREE.Vector3(XE + 0.27, 0.84, z * 1.1), new THREE.Vector3(XE + 0.22, 0.66, z * 1.12),
  ]), 16, 0.03, 8)), []);
  const hl = clamp01(headlight);
  return (
    <group>
      <mesh geometry={faceGeo()} material={face} castShadow receiveShadow />
      {/* the windscreens: framed glass with wipers */}
      {[-1, 1].map((s) => (
        <group key={s} position={[wsX, ws.y, s * ws.z]} rotation-z={slope}>
          <group rotation-y={Math.PI / 2}>
            <mesh geometry={paneGeo.pane} position={[0, 0, 0.006]} material={glass} />
            <mesh geometry={paneGeo.frame} material={gasket} castShadow />
            <group position={[s * 0.25, -ws.h / 2 + 0.04, 0.035]} rotation-z={s * 0.5}>
              <mesh position={[0, 0.34, 0]} material={mat("wiper", std("#111214", 0.5, 0.4))}><BevelGeometry args={[0.025, 0.7, 0.02]} /></mesh>
              <mesh position={[0.02, 0.36, 0.01]} material={gasket}><BevelGeometry args={[0.012, 0.62, 0.02]} /></mesh>
              <mesh rotation-x={Math.PI / 2} material={mat("wpivot", () => chrome())}><cylinderGeometry args={[0.03, 0.03, 0.04, 12]} /></mesh>
            </group>
          </group>
        </group>
      ))}
      {/* the twin headlight in the roof dome */}
      <group position={[hlX, hlY, 0]}>
        <mesh position={[-0.12, 0, 0]} material={mat("hlbox", ironM("#1c1d1f", "hl", 0.5, 0.4))} castShadow><BevelGeometry args={[0.16, 0.34, 0.66]} radius={0.05} /></mesh>
        {[-0.16, 0.16].map((z) => (
          <group key={z} position={[0.05, 0, z]}>
            <mesh geometry={LAMPCUP} material={mat("hlcup", () => chrome("#d8dadd"))} />
            <mesh position={[0.072, 0, 0]} rotation-z={Math.PI / 2} material={hl > 0.05 ? basic("#fff4d6") : mat("hlens", std("#c9cdd0", 0.08, 0.2))}><cylinderGeometry args={[0.11, 0.11, 0.01, 24]} /></mesh>
          </group>
        ))}
        {beam > 0.02 && front && (
          <mesh position={[4.1, -0.25, 0]} rotation-z={Math.PI / 2 - 0.06} material={basic("#fff1cc", 0.1 * beam, true)}><coneGeometry args={[1.3, 8, 28, 1, true]} /></mesh>
        )}
      </group>
      {/* marker lights (white over red) and the flasher at the lower corners */}
      {[-1, 1].map((s) => (
        <group key={s} position={[XE + 0.015, 2.36, s * 1.1]}>
          <mesh rotation-z={Math.PI / 2} material={mat("mkring", () => chrome("#c7c9cc"))}><cylinderGeometry args={[0.09, 0.09, 0.04, 20]} /></mesh>
          <mesh position={[0.022, 0, 0]} rotation-z={Math.PI / 2} material={hl > 0.05 && front ? basic("#fff3da") : mat("mkw", std("#e8e6df", 0.1, 0.1))}><cylinderGeometry args={[0.07, 0.07, 0.01, 20]} /></mesh>
          <mesh position={[0.015, -0.2, -s * 0.05]} rotation-z={Math.PI / 2} material={!front && hl > 0.05 ? basic("#ff3b2a") : mat("mkr", std("#7a1410", 0.15, 0.1))}><cylinderGeometry args={[0.055, 0.055, 0.03, 18]} /></mesh>
        </group>
      ))}
      <mesh position={[XE + 0.015, 2.47, 0]} material={mat("flasher", std("#d48a1c", 0.2, 0.1))}><BevelGeometry args={[0.03, 0.12, 0.2]} /></mesh>
      {/* the number plate on the nose (a prop) */}
      <mesh position={[XE + 0.012, 1.62, 0]} rotation-y={Math.PI / 2} material={mat(`plate${number}`, () => new THREE.MeshStandardMaterial({ map: plateTex(number), roughness: 0.5 }))}><planeGeometry args={[0.8, 0.2]} /></mesh>
      <Inst geo={UNIT_CYL} mat={rail} list={rails} />
      {/* the headstock, the pilot with hazard stripes, its footsteps */}
      <mesh position={[XE + 0.03, 1.28, 0]} material={redM} castShadow><BevelGeometry args={[0.08, 0.44, 2.95]} /></mesh>
      <mesh geometry={pilotGeo} position={[XE, 0, 0]} material={dark} castShadow receiveShadow />
      <mesh position={[XE + 0.02 + 0.14 + 0.012, (1.05 + 0.34) / 2, 0]} rotation-z={hazAng} material={mat("haz", () => finish(new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: 0.6, metalness: 0.2 }), "paint"))}>
        <boxGeometry args={[0.01, hazLen, 2.82]} />
      </mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[XE + 0.05, 0.98, s * 1.25]} material={mat("fstep", () => steel("#9a9da0"))} castShadow><BevelGeometry args={[0.24, 0.03, 0.32]} /></mesh>)}
      {/* side buffers */}
      {[-0.98, 0.98].map((z) => <mesh key={z} geometry={BUFFER} position={[XE - 0.08, 1.3, z]} material={mat("buffer", () => steel("#8c9094"))} castShadow />)}
      {/* the centre buffer coupler: shank, knuckle head, uncoupling lever */}
      <mesh position={[XE + 0.2, 1.2, 0]} material={mat("cbc", ironM("#2c2c2e", "cbc", 0.6, 0.5))} castShadow><BevelGeometry args={[0.5, 0.16, 0.2]} /></mesh>
      <mesh geometry={knuckle} position={[XE + 0.18, 1.2, 0]} rotation-x={Math.PI / 2} material={mat("cbc", ironM("#2c2c2e", "cbc", 0.6, 0.5))} castShadow />
      <mesh position={[XE + 0.22, 1.36, 0.7]} rotation-x={Math.PI / 2} material={mat("ulever", std("#c62f1f", 0.5, 0.4))}><cylinderGeometry args={[0.015, 0.015, 1.2, 8]} /></mesh>
      {/* brake pipe and feed pipe hoses with their angle cocks */}
      {hoses.map((h, i) => <mesh key={i} geometry={h} material={mat("hose", () => rubber("#1a1a1a"))} castShadow />)}
      {[-0.45, -0.3, 0.3, 0.45].map((z, i) => <mesh key={z} position={[XE + 0.22, 0.66, z * 1.12]} material={mat(i % 3 ? "cockB" : "cockA", std(i % 3 ? "#c9c9c4" : "#c62f1f", 0.5, 0.4))}><cylinderGeometry args={[0.04, 0.04, 0.09, 10]} /></mesh>)}
      {/* the Kavach RFID reader under the underframe, looking down at the tags */}
      <group position={[READER_AT[0], READER_AT[1], READER_AT[2]]}>
        <mesh position={[0, 0.06, 0]} material={glowReader > 0.05 && front ? glowMat("reader", "#69717a", KAVACH_GLOW, glowReader * 0.35, 0.5, 0.3) : mat("reader", std("#69717a", 0.5, 0.3, "plastic"))} castShadow><BevelGeometry args={[0.62, 0.1, 0.5]} radius={0.02} /></mesh>
        <mesh position={[0, 0.005, 0]} material={glowReader > 0.05 && front ? glowMat("rface", "#20262b", KAVACH_GLOW, glowReader) : mat("rface", std("#20262b", 0.6, 0.1, "plastic"))}><boxGeometry args={[0.52, 0.01, 0.4]} /></mesh>
        <mesh position={[0.2, 0.115, 0.18]} material={mat("rlabel", std("#e6b42a", 0.5, 0.1))}><boxGeometry args={[0.14, 0.005, 0.06]} /></mesh>
        {[-0.24, 0.24].map((x) => <mesh key={x} position={[x, 0.5, 0]} material={mat("rbrk", ironM("#2a2b2d", "rbrk", 0.6, 0.5))} castShadow><BevelGeometry args={[0.06, 0.82, 0.36]} /></mesh>)}
        <mesh position={[-0.15, 0.4, 0.22]} material={mat("rcable", () => rubber("#141414"))}><cylinderGeometry args={[0.018, 0.018, 0.7, 8]} /></mesh>
        {glowReader > 0.05 && front && (
          <mesh position={[0, -(READER_AT[1] - KL.railTop) / 2, 0]} material={basic(KAVACH_GLOW, 0.16 * glowReader, true)}>
            <cylinderGeometry args={[0.24, 0.5, READER_AT[1] - KL.railTop, 24, 1, true]} />
          </mesh>
        )}
      </group>
      {/* on the cab roof: the horns and (No. 1 end) the Kavach UHF antenna and its GPS puck */}
      {[-0.42, -0.62].map((z, i) => <mesh key={z} geometry={HORN} position={[XE - 1.55 + i * 0.12, KL.top + 0.08, z]} material={mat("horn", () => chrome("#b9bdc1"))} castShadow />)}
      <mesh position={[XE - 1.6, KL.top + 0.02, -0.52]} material={mat("hornbase", std("#3a3c3f", 0.5, 0.4))}><BevelGeometry args={[0.4, 0.06, 0.32]} /></mesh>
      {front && (
        <group position={[ROOF_ANTENNA_AT[0], KL.top - 0.01, ROOF_ANTENNA_AT[2]]}>
          <mesh position={[0, 0.03, 0]} material={mat("abase", () => steel("#8e9295"))} castShadow><BevelGeometry args={[0.36, 0.06, 0.3]} /></mesh>
          <mesh geometry={RADOME} position={[0, 0.06, 0]} material={glowRoof > 0.05 ? glowMat("radome", "#ecebe5", KAVACH_GLOW, glowRoof * 0.6, 0.35, 0) : mat("radome", std("#ecebe5", 0.35, 0, "plastic"))} castShadow />
          <mesh position={[0.34, 0.04, -0.12]} material={mat("gps", std("#e9e8e2", 0.4, 0, "plastic"))}><cylinderGeometry args={[0.07, 0.08, 0.05, 20]} /></mesh>
          <mesh position={[-0.25, 0.03, 0.15]} rotation-z={Math.PI / 2} material={mat("acable", () => rubber("#151515"))}><cylinderGeometry args={[0.015, 0.015, 0.4, 8]} /></mesh>
          {glowRoof > 0.05 && (
            <mesh position={[0, ROOF_ANTENNA_AT[1] - KL.top, 0]} material={basic(KAVACH_GLOW, 0.22 * glowRoof, true)}><sphereGeometry args={[0.3 + 0.25 * glowRoof, 20, 14]} /></mesh>
          )}
        </group>
      )}
    </group>
  );
};

/** one side's doors, cab windows, handrails, steps and grilles (s = -1 left, +1 right) */
const SideKit: React.FC<{ s: number; see: number }> = ({ s, see }) => {
  const zs = s * (HW + 0.004);
  const door = mat("door", ironM("#a91f18", "door", 0.5, 0.25), see);
  const gasket = mat("gasket", () => rubber("#17181a"), see);
  const glass = glassMat(see);
  const grilleFrame = mat("gframe", ironM("#8e1a14", "gfr", 0.55, 0.3), see);
  const slatM = mat("slat", std("#6b6668", 0.55, 0.5, "metal"), see);
  const rail = mat("hrail", () => steel("#c9ccce"));
  const slats: Tf[] = [], railsL: Tf[] = [], treads: Tf[] = [], bolts: Tf[] = [];
  GRILLE_X.forEach((x) => {
    for (let i = 0; i < 15; i++) slats.push({ p: [x, GRILLE.y0 + 0.06 + i * 0.062, zs + s * 0.026], r: [s * 0.7, 0, 0], s: [GRILLE.w - 0.08, 0.016, 0.06] });
    [-0.25, 0.25].forEach((o) => slats.push({ p: [x + o * GRILLE.w, (GRILLE.y0 + GRILLE.y1) / 2, zs + s * 0.03], s: [0.035, GRILLE.y1 - GRILLE.y0 - 0.02, 0.02] }));
    [GRILLE.y0 - 0.02, GRILLE.y1 + 0.02].forEach((y) => { for (let i = 0; i < 6; i++) bolts.push({ p: [x - GRILLE.w / 2 + 0.08 + (i * (GRILLE.w - 0.16)) / 5, y, zs + s * 0.03], r: [Math.PI / 2, 0, 0], s: [0.022, 0.02, 0.022] }); });
  });
  [1, -1].forEach((e) => {
    const x0 = e > 0 ? DOOR.x0 : -DOOR.x1, x1 = e > 0 ? DOOR.x1 : -DOOR.x0;
    [x0 - 0.08, x1 + 0.08].forEach((x) => {
      railsL.push(rod([x, 1.62, zs + s * 0.08], [x, 3.25, zs + s * 0.08], 0.017));
      [1.62, 3.25].forEach((y) => railsL.push(rod([x, y, zs], [x, y, zs + s * 0.08], 0.013)));
    });
    const xm = (x0 + x1) / 2;
    [0.45, 0.78, 1.1].forEach((y) => treads.push({ p: [xm, y, s * (HW - 0.12)], s: [0.6, 0.035, 0.24] }));
  });
  return (
    <group>
      {/* grilles: a raised frame with louvre slats */}
      {GRILLE_X.map((x) => (
        <group key={x}>
          <mesh position={[x, (GRILLE.y0 + GRILLE.y1) / 2, zs]} material={grilleFrame} castShadow>
            <BevelGeometry args={[GRILLE.w + 0.08, GRILLE.y1 - GRILLE.y0 + 0.08, 0.035]} />
          </mesh>
          <mesh position={[x, (GRILLE.y0 + GRILLE.y1) / 2, zs + s * 0.019]} material={mat("gback", std("#2a2829", 0.9, 0.1), see)}><boxGeometry args={[GRILLE.w - 0.04, GRILLE.y1 - GRILLE.y0 - 0.02, 0.004]} /></mesh>
        </group>
      ))}
      <Inst geo={UNIT_BOX} mat={slatM} list={slats} />
      <Inst geo={BOLT} mat={mat("bolt", () => steel("#8a8d90"))} list={bolts} shadow={false} />
      {/* the cab doors (a window, a handle) and the cab side windows, at both ends */}
      {[1, -1].map((e) => {
        const dx = e * (DOOR.x0 + DOOR.x1) / 2, wx = e * (CABWIN.x0 + CABWIN.x1) / 2;
        return (
          <group key={e}>
            <mesh position={[dx, (DOOR.y0 + DOOR.y1) / 2, zs + s * 0.012]} material={gasket}><boxGeometry args={[DOOR.x1 - DOOR.x0 + 0.04, DOOR.y1 - DOOR.y0 + 0.04, 0.012]} /></mesh>
            <mesh position={[dx, (DOOR.y0 + DOOR.y1) / 2, zs + s * 0.022]} material={door} castShadow><BevelGeometry args={[DOOR.x1 - DOOR.x0, DOOR.y1 - DOOR.y0, 0.02]} /></mesh>
            <mesh position={[dx, 3.08, zs + s * 0.034]} material={gasket}><boxGeometry args={[0.46, 0.5, 0.008]} /></mesh>
            <mesh position={[dx, 3.08, zs + s * 0.04]} material={glass}><boxGeometry args={[0.4, 0.44, 0.006]} /></mesh>
            <mesh position={[dx + e * 0.24, 2.3, zs + s * 0.05]} material={mat("handle", () => chrome("#b5b8bb"))}><BevelGeometry args={[0.04, 0.16, 0.04]} /></mesh>
            <mesh position={[wx, (CABWIN.y0 + CABWIN.y1) / 2, zs + s * 0.012]} material={gasket}><BevelGeometry args={[CABWIN.x1 - CABWIN.x0 + 0.06, CABWIN.y1 - CABWIN.y0 + 0.06, 0.02]} /></mesh>
            <mesh position={[wx, (CABWIN.y0 + CABWIN.y1) / 2, zs + s * 0.024]} material={glass}><boxGeometry args={[CABWIN.x1 - CABWIN.x0, CABWIN.y1 - CABWIN.y0, 0.006]} /></mesh>
            <mesh position={[wx, (CABWIN.y0 + CABWIN.y1) / 2, zs + s * 0.03]} material={gasket}><boxGeometry args={[0.025, CABWIN.y1 - CABWIN.y0, 0.01]} /></mesh>
            {/* the rain strip over the door */}
            <mesh position={[dx, DOOR.y1 + 0.07, zs + s * 0.03]} material={grilleFrame}><BevelGeometry args={[DOOR.x1 - DOOR.x0 + 0.5, 0.03, 0.05]} /></mesh>
          </group>
        );
      })}
      <Inst geo={UNIT_CYL} mat={rail} list={railsL} />
      {/* the hanging steps below each door */}
      <Inst geo={UNIT_BOX} mat={mat("tread", () => steel("#8f9295"))} list={treads} />
      {[1, -1].map((e) => [DOOR.x0 - 0.04, DOOR.x1 + 0.04].map((x) => (
        <mesh key={`${e}${x}`} position={[e * x, 0.78, s * (HW - 0.12)]} material={mat("stringer", ironM("#2b2b2d", "str", 0.6, 0.4))} castShadow><BevelGeometry args={[0.04, 0.85, 0.24]} /></mesh>
      )))}
    </group>
  );
};

/** the roof between the cabs: hatches, the roof bar on insulators, the main circuit breaker, the pantographs */
const RoofKit: React.FC<{ panto: [number, number] }> = ({ panto }) => {
  const busY = KL.top + 0.42;
  const ins: Tf[] = [-3.6, -1.2, 1.2, 3.6].map((x) => ({ p: [x, KL.top - 0.02, 0], s: [0.7, 0.42, 0.7] }));
  const bars: Tf[] = [rod([-5.2, busY, 0], [5.2, busY, 0], 0.03), ...[-5.2, 5.2].map((x) => rod([x, busY, 0], [x + Math.sign(x) * 0.15, KL.top + 0.36, 0], 0.025))];
  const strips: Tf[] = [];
  [-7.45, -4.25, -1.4, 1.4, 4.25, 7.45].forEach((x) => [-0.9, -0.3, 0.3, 0.9].forEach((zc) => strips.push({ p: [x, roofY(zc) + 0.005, zc], r: [-Math.atan((roofY(zc + 0.01) - roofY(zc - 0.01)) / 0.02), 0, 0], s: [0.06, 0.03, 0.62] })));
  [-1, 1].forEach((s) => strips.push({ p: [0, roofY(1.15) + 0.01, s * 1.15], s: [14.9, 0.03, 0.05] }));
  return (
    <group>
      <Inst geo={UNIT_BOX} mat={mat("hatchstrip", ironM("#5d6062", "hst", 0.6, 0.4))} list={strips} />
      <Inst geo={INSULATOR} mat={mat("insul", () => ceramic("#7b3a22"))} list={ins} />
      <Inst geo={UNIT_CYL} mat={mat("bus", () => copper("#c47a42"))} list={bars} />
      {/* the main (vacuum) circuit breaker: an insulator column with its chamber and operating box */}
      <group position={[0.6, KL.top - 0.02, 0.6]}>
        <mesh position={[0, 0.1, 0]} material={mat("vcbbox", ironM("#4a4d50", "vcb", 0.55, 0.4))} castShadow><BevelGeometry args={[0.5, 0.2, 0.4]} /></mesh>
        <mesh geometry={INSULATOR} position={[0, 0.2, 0]} scale={[0.9, 0.45, 0.9]} material={mat("insul", () => ceramic("#7b3a22"))} castShadow />
        <mesh position={[0, 0.72, 0]} rotation-z={Math.PI / 2} material={mat("vcbch", () => steel("#a6aaae"))} castShadow><cylinderGeometry args={[0.09, 0.09, 0.42, 18]} /></mesh>
      </group>
      {/* the earthing switch and a roof walkway beside it */}
      <mesh position={[-0.8, KL.top + 0.05, -0.75]} material={mat("eswitch", std("#e2c13a", 0.5, 0.3))} castShadow><BevelGeometry args={[0.5, 0.1, 0.16]} /></mesh>
      <Pantograph x={5.6} up={panto[0]} face={1} />
      <Pantograph x={-5.6} up={panto[1]} face={-1} />
    </group>
  );
};

/** the underframe between the bogies: sole bars, the finned transformer tank, the air reservoirs, pipes */
const Underframe: React.FC<{ dirty: THREE.Material }> = ({ dirty }) => {
  const fins: Tf[] = [];
  for (let i = 0; i < 26; i++) [-1, 1].forEach((s) => fins.push({ p: [-1.75 + i * 0.14, 0.92, s * 0.98], s: [0.02, 0.62, 0.1] }));
  const straps: Tf[] = [];
  [-1, 1].forEach((s) => [-1.2, 0, 1.2].forEach((x) => straps.push({ p: [x, 1.04, s * 1.28], r: [0, 0, Math.PI / 2], s: [0.42, 0.04, 0.42] })));
  return (
    <group>
      <mesh position={[0, KL.soleLo + 0.07, 0]} material={mat("uframe", ironM("#262628", "uf", 0.7, 0.4))} castShadow receiveShadow><BevelGeometry args={[2 * KL.XE - 0.1, 0.14, W - 0.06]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, KL.soleLo + 0.065, s * (HW - 0.05)]} material={mat("solebar", ironM("#2e2e30", "sb", 0.6, 0.4))} castShadow><BevelGeometry args={[2 * KL.XE, 0.2, 0.1]} radius={0.02} /></mesh>
      ))}
      <mesh position={[0, 0.94, 0]} material={mat("tank", ironM("#2f3134", "tank", 0.6, 0.45))} castShadow receiveShadow><BevelGeometry args={[3.7, 0.8, 1.9]} radius={0.05} /></mesh>
      <Inst geo={UNIT_BOX} mat={mat("fin", std("#3a3c3f", 0.55, 0.5))} list={fins} />
      {[-1, 1].map((s) => <mesh key={s} geometry={RESERVOIR} position={[0, 1.04, s * 1.28]} scale={[3.2, 0.2, 0.2]} material={mat("reservoir", ironM("#3a3b3e", "res", 0.55, 0.4))} castShadow />)}
      <Inst geo={UNIT_CYL} mat={mat("strap", std("#1f1f21", 0.6, 0.4))} list={straps} />
      {/* the brake pipe and a cable conduit along the sole bar, a battery box */}
      {[-1, 1].map((s) => <mesh key={s} position={[0, 1.3, s * 1.42]} rotation-z={Math.PI / 2} material={dirty}><cylinderGeometry args={[0.03, 0.03, 2 * KL.XE - 1.4, 10]} /></mesh>)}
      <mesh position={[0, 1.3, -1.0]} rotation-z={Math.PI / 2} material={mat("conduit", std("#5a5a52", 0.7, 0.3))}><cylinderGeometry args={[0.045, 0.045, 14, 10]} /></mesh>
      <mesh position={[-2.08, 1.08, -1.2]} material={mat("battery", ironM("#33373a", "bat", 0.6, 0.35))} castShadow><BevelGeometry args={[0.36, 0.42, 0.55]} /></mesh>
    </group>
  );
};

/** the machine room and cabs inside, seen when the body turns see-through */
const Inside: React.FC = () => {
  const grey = mat("cab-in", std("#8d9396", 0.55, 0.3, "paint"));
  const blue = mat("conv", std("#5c6f82", 0.5, 0.3, "paint"));
  return (
    <group>
      <mesh position={[0, KL.lo + 0.03, 0]} material={mat("floor", std("#5b5c5a", 0.8, 0.2))} receiveShadow><BevelGeometry args={[2 * KL.XE - 0.6, 0.06, W - 0.1]} /></mesh>
      {[-3.4, 3.4].map((x) => <mesh key={x} position={[x, KL.lo + 1.0, -0.55]} material={blue} castShadow><BevelGeometry args={[2.6, 1.95, 1.0]} radius={0.04} /></mesh>)}
      {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, KL.lo + 0.7, 0.6]} rotation-x={0} material={grey} castShadow><cylinderGeometry args={[0.45, 0.45, 1.4, 24]} /></mesh>)}
      <mesh position={[0, KL.lo + 0.5, -0.5]} material={mat("comp", std("#3e5b44", 0.55, 0.35, "paint"))} castShadow><BevelGeometry args={[1.2, 0.9, 0.9]} /></mesh>
      {[1, -1].map((e) => (
        <group key={e}>
          <mesh position={[e * (KL.XE - 1.05), KL.lo + 0.65, 0]} material={grey} castShadow><BevelGeometry args={[0.7, 1.0, 2.6]} /></mesh>
          {[-0.7, 0.7].map((z) => <mesh key={z} position={[e * (KL.XE - 1.9), KL.lo + 0.5, z]} material={mat("seat", std("#2c3440", 0.85, 0.05))} castShadow><BevelGeometry args={[0.5, 0.9, 0.5]} /></mesh>)}
          <mesh position={[e * (KL.XE - 2.65), KL.lo + 1.1, 0]} material={grey} castShadow><BevelGeometry args={[0.06, 2.1, W - 0.2]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * The WAP-7 at x (heading 0: No. 1 cab to +x). `roll` turns the wheels, `brake` clamps the blocks (with sparks),
 * `headlight` lights the twin lamp (`beam` its beam in the air), `glowRoof` / `glowReader` light Kavach's antennas, `see` turns
 * the body see-through, `panto` raises the pantographs, `number` is painted on.
 */
export const Wap7: React.FC<Wap7Props> = ({
  x = 0, z = 0, heading = 0, roll = 0, brake = 0, sparks, headlight = 1, beam = 0, glowRoof = 0, glowReader = 0, see = 0, panto = [0, 1], number = "", t,
}) => {
  const frame = useCurrentFrame();
  const tt = t ?? frame;
  const shell = mat(`wshell|${number}`, () => finish(new THREE.MeshStandardMaterial({ map: sideTex(number), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), "paint"), see);
  const dirty = mat("dirtypipe", std("#3b342c", 0.8, 0.3));
  const rot = -roll / KL.wheelR;
  const sp = sparks ?? Math.max(0, brake - 0.3) / 0.7;
  return (
    <group position={[x, 0, z]} rotation-y={heading}>
      <mesh geometry={shellGeo()} material={shell} castShadow receiveShadow />
      <CabEnd see={see} headlight={headlight} beam={beam} number={number} front glowReader={glowReader} glowRoof={glowRoof} />
      <group rotation-y={Math.PI}>
        <CabEnd see={see} headlight={headlight} beam={0} number={number} front={false} glowReader={0} glowRoof={0} />
      </group>
      <SideKit s={1} see={see} />
      <SideKit s={-1} see={see} />
      <RoofKit panto={panto} />
      <Underframe dirty={dirty} />
      {see > 0.02 && <Inside />}
      {[KL.bogieX, -KL.bogieX].map((bx) => <Bogie key={bx} bx={bx} rot={rot} brake={brake} lead={Math.sign(bx)} dirty={dirty} />)}
      <BrakeSparks k={clamp01(sp)} t={tt} />
    </group>
  );
};

export default {};
