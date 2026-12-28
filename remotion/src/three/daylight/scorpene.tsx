// INS Kalvari (S21), the Indian Navy's Kalvari class: the French Scorpene design built at Mazagon Dock (first made for
// v-20261228-72). A SINGLE-HULL boat, 67.5 m long, 6.2 m beam, 1,775 t submerged: one thick round steel pressure hull
// for most of the length (the crew lives inside it, dry), closed by a dished bulkhead at each end; beyond each
// bulkhead a light outer hull (the bow and the tapered stern) holds the main ballast tanks, two in the bow and two in
// the stern, with vents on top of each and flood openings underneath. Over the hull a flat-topped deck casing runs
// from the stern to the bow with its non-slip walkway, vent grilles, rows of limber holes, retractable cleats, two
// capstans and two hatches. The tall slim sail stands about a third back from the bow with its bridge windows and the
// masts in a raised fairing on its flat top (attack and search periscopes, ESM radome, radar, snort mast with its head
// valve; `masts` raises them), a thin tapered sail plane with a root fairing on each side (the Scorpene dives on sail
// planes; optional retractable bow planes, `bowPlanes`, are off by default), a cruciform stern with four fins and their hinged control surfaces, a seven-blade skewed propeller on its
// hub cone. All of it wears very dark anechoic rubber tiles with seams and a few worn or replaced tiles, red-brown anti-fouling
// on the lower hull under a black boot-top line (black tiles above it), a dried salt line, white draft-mark ladders with numerals at bow and stern, small
// red markings, flank sonar arrays along the sides; the hull number area is
// left plain.
//
// Props (each a pure function of the frame; `t` is seconds, default the frame / fps):
//   `cut` 0..1   the near half (+z) of the hull, casing and sail sliced away along the length, opening from the sail
//                outward to both ends: the pressure hull wall in red section, its ring frames, the crew decks lit
//                inside (bunks forward, the control room with consoles and periscopes under the sail, the mess,
//                batteries below the deck, the diesels and the motor aft), the end bulkheads, and the four end tanks.
//   `ballast` 0..1   the sea-water level in the four end tanks (0 full of air, 1 full of water), blue-green.
//   `vents` 0..1     the vent valves on top of each tank open, with spray plumes while air still escapes.
//   `blow` 0..1      the high-pressure air bottles (in the casing next to each tank pair) blow: air beads run down
//                    their pipes into the tank tops and burst there; water is pushed out of the flood openings
//                    underneath as streams of bubbles.
//   `trim` -1..1     water moved between the small fore and aft trim tanks inside the pressure hull (+1 all forward).
//   `masts` 0..1 raises the masts; `planes` (radians) tilts the sail planes and stern control surfaces; `bowPlanes`
//   0..1 extends optional bow planes (default 0, none); `prop` turns the propeller (radians); `light` the crew-space lights (default on when
//   cut).
//
// Units: metres. x along the boat (bow toward +x, the bow tip at +33.75, the propeller cone at -33.75), y up from the
// keel (y = 0; the hull's axis at y = 3.1), z across (port +z, the side the cut opens toward). `SC_WL` is the surfaced
// waterline (5.8 m draft), `keelY(dive)` the keel height that puts a sea whose surface is y = 0 at the right place,
// `SC_SCALE` the scale the turntable uses (about 20 m on the stage). No figures typed, no random, no clocks.
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { bevelBoxGeometry, bevelExtrude } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fract = (x: number) => x - Math.floor(x);
const Rn = (k: string) => random(`sc-${k}`);

// ---- the lines ----------------------------------------------------------------------------------------------------

const R = 3.1;
const C = 3.1;
export const SC = {
  L: 67.5,
  beam: 6.2,
  R,
  /** height of the hull's axis above the keel */
  axis: C,
  bow: 33.75,
  stern: -33.75,
  /** the bow's rounded nose starts here; the parallel middle body ends aft here; the hull ends at the hub */
  noseFrom: 25.5,
  parFrom: -11.5,
  tail: -32.55,
  hubR: 0.44,
  /** the pressure hull: its cylinder runs phAft..phFwd, wall thickness tp; dished end bulkheads bulge `dish` out */
  phFwd: 21.5,
  phAft: -14,
  tp: 0.2,
  dish: 1.25,
  /** the light outer hull over the end tanks */
  tl: 0.07,
  /** the four main ballast tanks: fore (dish .. foreSplit, foreSplit .. foreEnd), aft (aftEnd .. aftSplit, aftSplit .. dish) */
  foreSplit: 27,
  foreEnd: 31.7,
  aftSplit: -20.5,
  aftEnd: -27.2,
  /** surfaced waterline (draft) */
  wl: 5.8,
  sail: { le: 15, chord: 8.5, thick: 1.7, base: 6.45, top: 11.2 },
  casing: { x0: -24, x1: 29.6, w: 1.3, h: 0.62 },
  /** the crew deck's height */
  deck: C - 1.0,
  /** the cut opens from `mid` to lo .. hi */
  window: { lo: -27.6, hi: 32.1, mid: 4 },
};
/** length (x), height (keel to the raised masts) and width over the bow planes */
export const SC_SIZE: V3 = [SC.L, 13.2, 9.0];
export const SC_MID_X = 0;
export const SC_WL = SC.wl;
export const SC_SCALE = 0.3;
/** the keel's height (model metres) that puts a sea surface at y = 0: dive 0 surfaced on its waterline, 1 just under
 * with the sail covered; `deep` metres more below that */
export const keelY = (dive: number, deep = 0) => -lerp(SC.wl, SC.sail.top + 2, clamp01(dive)) - deep;
/** a model point to stage coordinates at `scale`, the keel at `keel` (model metres) */
export const scAt = (p: V3, scale = SC_SCALE, keel = 0): V3 => [p[0] * scale, (p[1] + keel) * scale, p[2] * scale];

/** the outer hull's radius at x */
export function hullR(x: number): number {
  if (x >= SC.noseFrom) {
    const u = (x - SC.noseFrom) / (SC.bow - SC.noseFrom);
    return u >= 1 ? 0 : R * Math.pow(1 - Math.pow(u, 2.3), 1 / 2.3);
  }
  if (x >= SC.parFrom) return R;
  if (x <= SC.tail) return SC.hubR;
  const u = (SC.parFrom - x) / (SC.parFrom - SC.tail);
  return SC.hubR + (R - SC.hubR) * Math.pow(1 - u * u, 0.85);
}
/** the hull wall's thickness at x: the thick pressure hull in the middle, the light hull over the end tanks */
export const wallT = (x: number) => (x >= SC.phAft - 0.02 && x <= SC.phFwd + 0.02 ? SC.tp : SC.tl);
const innerR = (x: number) => Math.max(0, hullR(x) - wallT(x));
const RIN = R - SC.tp;
/** the radius of an end bulkhead's dish at x (it bulges out of the pressure hull into the tanks), 0 off it */
export function dishR(x: number, off = 0): number {
  const d = x >= SC.phFwd ? x - SC.phFwd - off : x <= SC.phAft ? SC.phAft - x - off : -1;
  if (d < 0 || d > SC.dish) return d < 0 && x > SC.phAft && x < SC.phFwd ? RIN : 0;
  return RIN * Math.sqrt(Math.max(0, 1 - d / SC.dish));
}
/** the tanks' x ranges */
export const TANKS: [number, number][] = [[SC.aftEnd, SC.aftSplit], [SC.aftSplit, SC.phAft], [SC.phFwd, SC.foreSplit], [SC.foreSplit, SC.foreEnd]];
/** the water level in the tanks (y) for `ballast` */
export const waterY = (ballast: number) => lerp(C - R + 0.06, C + R - 0.05, clamp01(ballast));

const TILE = 4.8; // the tile texture covers 4.8 m x 4.8 m (8 x 8 tiles of 0.6 m)

// ---- textures -------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.Texture>();
function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  return c;
}
function tex(key: string, make: () => HTMLCanvasElement, opts: { srgb?: boolean; repeat?: boolean } = {}): THREE.Texture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const t = new THREE.CanvasTexture(make());
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (opts.repeat !== false) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  texCache.set(key, t);
  return t;
}
/** a tangent-space normal map from a height canvas (white high) */
function normalFrom(h: HTMLCanvasElement, strength: number): HTMLCanvasElement {
  const W = h.width, H = h.height;
  const src = h.getContext("2d")!.getImageData(0, 0, W, H).data;
  return canvas(W, H, (g) => {
    const out = g.createImageData(W, H);
    const at = (x: number, y: number) => src[(((y + H) % H) * W + ((x + W) % W)) * 4]! / 255;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * W + x) * 4;
      out.data[i] = ((-dx / l) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      out.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
    g.putImageData(out, 0, 0);
  });
}
function speckle(g: CanvasRenderingContext2D, W: number, H: number, n: number, key: string, light: string, dark: string, size = 3) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = Rn(`${key}k${i}`) > 0.5 ? light : dark;
    g.fillRect(Rn(`${key}x${i}`) * W, Rn(`${key}y${i}`) * H, 1 + Rn(`${key}w${i}`) * size, 1 + Rn(`${key}h${i}`) * size);
  }
}

/** the anechoic tiles: 8 x 8 tiles of 0.6 m, very dark grey-black, each a slightly different shade, seams between */
function tileMaps(): { map: THREE.Texture; normal: THREE.Texture } {
  const N = 1024, P = N / 8;
  const map = tex("sc-tile", () => canvas(N, N, (g) => {
    g.fillStyle = "#08090a"; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const k = Rn(`t${i}-${j}`);
      const replaced = Rn(`tr${i}-${j}`) > 0.965;
      const v = replaced ? 35 + k * 4 : 27 + k * 4;
      g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      g.fillRect(i * P + 2, j * P + 2, P - 4, P - 4);
      // a soft sheen across each tile and its moulded rim
      const gr = g.createLinearGradient(i * P, j * P, i * P + P, j * P + P);
      gr.addColorStop(0, "rgba(255,255,255,0.035)"); gr.addColorStop(1, "rgba(0,0,0,0.06)");
      g.fillStyle = gr; g.fillRect(i * P + 2, j * P + 2, P - 4, P - 4);
      g.strokeStyle = "rgba(120,125,130,0.10)"; g.lineWidth = 1; g.strokeRect(i * P + 3.5, j * P + 3.5, P - 7, P - 7);
    }
    speckle(g, N, N, 5000, "ts", "rgba(120,126,132,0.10)", "rgba(0,0,0,0.25)", 2);
    // scuffs and dried salt flecks
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(150,150,145,${0.06 + Rn(`sa${i}`) * 0.1})`; g.lineWidth = 1 + Rn(`sw${i}`) * 1.5;
      const x = Rn(`sx${i}`) * N, y = Rn(`sy${i}`) * N;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + Rn(`sl${i}`) * 60, y + (Rn(`sd${i}`) - 0.5) * 14); g.stroke();
    }
  }));
  const normal = tex("sc-tile-n", () => normalFrom(canvas(N, N, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const gr = g.createRadialGradient(i * P + P / 2, j * P + P / 2, P * 0.2, i * P + P / 2, j * P + P / 2, P * 0.75);
      gr.addColorStop(0, "#e8e8e8"); gr.addColorStop(1, "#b8b8b8");
      g.fillStyle = gr; g.fillRect(i * P + 3, j * P + 3, P - 6, P - 6);
    }
    speckle(g, N, N, 3000, "tn", "rgba(255,255,255,0.15)", "rgba(0,0,0,0.15)", 2);
  }), 3.2), { srgb: false });
  return { map, normal };
}

/** the hull's decals over its whole length (u = x, v = angle round the axis): draft marks, salt line, grime, bow
 * sonar window, tube shutters' seams; transparent elsewhere */
const OW = 4096, OH = 1024;
/** where the red anti-fouling ends (about 38% of the hull height); the black boot-top line sits on it */
const PAINT_Y = 2.35;
const OX = (x: number) => ((x - SC.stern) / SC.L) * OW;
const OV = (th: number) => (1 - (th + Math.PI) / (2 * Math.PI)) * OH;
const thAt = (x: number, y: number, side: number) => side * Math.acos(Math.max(-1, Math.min(1, (y - C) / Math.max(0.05, hullR(x)))));
function overlayTex(): THREE.Texture {
  return tex("sc-overlay", () => canvas(OW, OH, (g) => {
    g.clearRect(0, 0, OW, OH);
    for (const side of [1, -1]) {
      // the dried salt line at the surfaced waterline, with drips
      for (let x = SC.stern + 2; x < SC.bow - 1; x += 0.08) {
        const v = OV(thAt(x, SC.wl + 0.12, side));
        const a = 0.12 + 0.1 * Rn(`sl${side}${Math.round(x * 10)}`);
        g.fillStyle = `rgba(200,205,205,${a})`; g.fillRect(OX(x), v - 2, 6, 4);
        if (Rn(`sd${side}${Math.round(x * 10)}`) > 0.93) {
          const len = 6 + Rn(`sq${side}${Math.round(x * 10)}`) * 30;
          const gr = g.createLinearGradient(0, v, 0, v + side * len);
          gr.addColorStop(0, "rgba(190,196,196,0.22)"); gr.addColorStop(1, "rgba(190,196,196,0)");
          g.fillStyle = gr; g.fillRect(OX(x), Math.min(v, v + side * len), 2, len);
        }
      }
      // red-brown anti-fouling below the boot-top, and the black boot-top band at the surfaced waterline
      for (let x = SC.stern + 0.2; x < SC.bow - 0.05; x += 0.1) {
        const vb = OV(thAt(x, PAINT_Y, side)), vw = OV(thAt(x, PAINT_Y + 0.22, side));
        const vk = OV(side * Math.PI);
        g.fillStyle = "rgba(62,27,22,0.8)";
        g.fillRect(OX(x), Math.min(vb, vk), OX(x + 0.1) - OX(x) + 1, Math.abs(vk - vb));
        g.fillStyle = "rgba(4,4,5,0.9)";
        g.fillRect(OX(x), Math.min(vb, vw), OX(x + 0.1) - OX(x) + 1, Math.abs(vw - vb));
      }
      // mottling and touched-up patches in the anti-fouling
      for (let i = 0; i < 500; i++) {
        const x = SC.stern + 1 + Rn(`af${side}${i}`) * (SC.L - 2);
        const v = OV(thAt(x, 0.2 + Rn(`ag${side}${i}`) * (PAINT_Y - 0.3), side));
        g.fillStyle = Rn(`ak${side}${i}`) > 0.5 ? `rgba(110,52,40,${0.10 + Rn(`aa${side}${i}`) * 0.15})` : `rgba(40,18,14,${0.12 + Rn(`ab${side}${i}`) * 0.15})`;
        g.fillRect(OX(x), v - 4, 8 + Rn(`aw${side}${i}`) * 50, 4 + Rn(`ah${side}${i}`) * 10);
      }
      // worn and replaced tiles above the waterline: lighter squares where the rubber is new or scuffed to grey
      for (let i = 0; i < 26; i++) {
        const x = Math.round((-26 + Rn(`mx${side}${i}`) * 52) / 0.6) * 0.6;
        const y = SC.wl + 0.05 + Rn(`my${side}${i}`) * 0.3;
        const v = OV(thAt(x, y, side));
        g.fillStyle = Rn(`mk${side}${i}`) > 0.6 ? "rgba(88,92,94,0.55)" : "rgba(52,55,58,0.6)";
        g.fillRect(OX(x), v - 15, OX(x + 0.6) - OX(x) - 2, 30);
      }
      // white draft-mark ladders at the bow and the stern only: a bar every 0.2 m, a numeral at each whole metre
      const SEG: [number, number, number, number][] = [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 1, 2], [0, 2, 1, 2], [0, 1, 0, 2], [0, 0, 0, 1], [0, 1, 1, 1]];
      const MASK: Record<number, number[]> = { 2: [0, 1, 6, 4, 3], 3: [0, 1, 6, 2, 3], 4: [5, 6, 1, 2], 5: [0, 5, 6, 2, 3] };
      for (const mx of [29.2, -24.8]) {
        for (let y = 2.0; y <= 5.21; y += 0.2) {
          const v = OV(thAt(mx, y, side));
          const whole = Math.abs(y - Math.round(y)) < 0.01;
          g.fillStyle = "rgba(236,236,230,0.95)";
          g.fillRect(OX(mx), v - 3, ((whole ? 0.3 : 0.15) / SC.L) * OW, 6);
          if (whole) {
            const n = Math.round(y);
            const gx = OX(mx + 0.38), gw = (0.09 / SC.L) * OW;
            const gy = (yy: number) => OV(thAt(mx, y + 0.1 - yy * 0.1, side));
            g.strokeStyle = "rgba(236,236,230,0.95)"; g.lineWidth = 3;
            for (const k of MASK[n] ?? []) {
              const [x0, y0, x1, y1] = SEG[k]!;
              g.beginPath(); g.moveTo(gx + x0 * gw, gy(y0)); g.lineTo(gx + x1 * gw, gy(y1)); g.stroke();
            }
          }
        }
      }
      // small red markings: propeller-danger plates at the stern above the waterline, tug-push marks amidships
      g.fillStyle = "rgba(180,36,28,0.9)";
      for (const mx of [-27.4, -26.2]) { const v = OV(thAt(mx, SC.wl + 0.12, side)); g.fillRect(OX(mx), v - 10, (0.5 / SC.L) * OW, 20); }
      for (const mx of [-6, 17]) {
        const v = OV(thAt(mx, SC.wl + 0.1, side));
        g.strokeStyle = "rgba(180,36,28,0.9)"; g.lineWidth = 4; g.strokeRect(OX(mx), v - 12, (0.7 / SC.L) * OW, 24);
      }
      // faint green-brown growth toward the keel, and grime under the limber holes
      for (let i = 0; i < 400; i++) {
        const x = SC.stern + 3 + Rn(`gx${side}${i}`) * (SC.L - 6);
        const v = OV(thAt(x, 0.3 + Rn(`gy${side}${i}`) * 1.6, side));
        g.fillStyle = `rgba(70,74,48,${0.05 + Rn(`ga${side}${i}`) * 0.08})`;
        g.fillRect(OX(x), v - 5, 10 + Rn(`gw${side}${i}`) * 40, 6 + Rn(`gh${side}${i}`) * 8);
      }
      // the torpedo-tube shutters on the bow: closed, only their seams show
      for (const [dy, dx] of [[0.75, 0], [-0.2, 0.25], [-1.1, 0.5]] as [number, number][]) {
        const x0 = 30.6 - dx, x1 = 32.0 - dx;
        g.strokeStyle = "rgba(0,0,0,0.75)"; g.lineWidth = 3;
        g.beginPath();
        const yc = C + dy;
        for (let k = 0; k <= 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          const x = (x0 + x1) / 2 + Math.cos(a) * (x1 - x0) / 2, y = yc + Math.sin(a) * 0.36;
          const px = OX(x), py = OV(thAt(x, y, side));
          if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.stroke();
        g.strokeStyle = "rgba(140,140,140,0.18)"; g.lineWidth = 1; g.stroke();
      }
      // scuffs where tugs and fenders touched
      for (let i = 0; i < 40; i++) {
        const x = -18 + Rn(`fx${side}${i}`) * 40, v = OV(thAt(x, 4.4 + Rn(`fy${side}${i}`) * 1.2, side));
        g.strokeStyle = `rgba(160,160,150,${0.08 + Rn(`fa${side}${i}`) * 0.12})`; g.lineWidth = 1 + Rn(`fw${side}${i}`) * 2;
        g.beginPath(); g.moveTo(OX(x), v); g.lineTo(OX(x) + 20 + Rn(`fl${side}${i}`) * 90, v + (Rn(`fd${side}${i}`) - 0.5) * 12); g.stroke();
      }
    }
    // the bow sonar window under the nose: a lighter, smoother panel with a bolted rim
    const x0 = OX(30.0), x1 = OX(33.3), v0 = OV(Math.PI * 0.62), v1 = OV(Math.PI * 0.98);
    g.fillStyle = "rgba(70,74,78,0.35)"; g.fillRect(x0, v0, x1 - x0, v1 - v0);
    const v2 = OV(-Math.PI * 0.62), v3 = OV(-Math.PI * 0.98);
    g.fillRect(x0, v3, x1 - x0, v2 - v3);
    g.strokeStyle = "rgba(120,124,128,0.4)"; g.lineWidth = 2; g.strokeRect(x0, v0, x1 - x0, v1 - v0); g.strokeRect(x0, v3, x1 - x0, v2 - v3);
  }), { repeat: false });
}

function walkTex(): THREE.Texture {
  return tex("sc-walk", () => canvas(512, 512, (g) => {
    g.fillStyle = "#2c2f32"; g.fillRect(0, 0, 512, 512);
    for (let y = 4; y < 512; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < 512; x += 8) {
      g.fillStyle = "rgba(90,94,98,0.55)"; g.fillRect(x, y, 3, 3);
    }
    speckle(g, 512, 512, 1600, "wk", "rgba(160,160,150,0.12)", "rgba(0,0,0,0.25)", 4);
    for (let i = 0; i < 30; i++) {
      g.fillStyle = `rgba(150,150,140,${0.05 + Rn(`wa${i}`) * 0.06})`;
      g.beginPath(); g.ellipse(Rn(`wx${i}`) * 512, Rn(`wy${i}`) * 512, 10 + Rn(`ww${i}`) * 40, 6 + Rn(`wh${i}`) * 16, 0, 0, Math.PI * 2); g.fill();
    }
  }));
}
/** inside the pressure hull: off-white paint with panel joints and cable clips */
function insideTex(): THREE.Texture {
  return tex("sc-inside", () => canvas(512, 512, (g) => {
    g.fillStyle = "#d9d5c8"; g.fillRect(0, 0, 512, 512);
    speckle(g, 512, 512, 1400, "in", "rgba(255,255,255,0.18)", "rgba(80,70,60,0.10)", 5);
    g.strokeStyle = "rgba(90,84,74,0.35)"; g.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    for (let y = 0; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  }));
}
/** inside the light hull, in the tanks: grey-green primer with rust spots and runs */
function tankTex(): THREE.Texture {
  return tex("sc-tank", () => canvas(512, 512, (g) => {
    g.fillStyle = "#6f7a72"; g.fillRect(0, 0, 512, 512);
    speckle(g, 512, 512, 2200, "tk", "rgba(200,210,200,0.10)", "rgba(20,26,22,0.18)", 6);
    for (let i = 0; i < 60; i++) {
      const x = Rn(`rx${i}`) * 512, y = Rn(`ry${i}`) * 512, r = 3 + Rn(`rr${i}`) * 10;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(150,80,40,0.7)"); gr.addColorStop(1, "rgba(150,80,40,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      g.fillStyle = "rgba(140,74,38,0.35)"; g.fillRect(x - 1, y, 2, 10 + Rn(`rl${i}`) * 40);
    }
    g.strokeStyle = "rgba(30,36,32,0.4)"; g.lineWidth = 3;
    for (let x = 0; x < 512; x += 85) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  }));
}
function deckTex(): THREE.Texture {
  return tex("sc-deck", () => canvas(512, 256, (g) => {
    g.fillStyle = "#5e6b62"; g.fillRect(0, 0, 512, 256);
    speckle(g, 512, 256, 1500, "dk", "rgba(220,230,220,0.08)", "rgba(10,14,12,0.16)", 4);
    g.strokeStyle = "rgba(20,24,22,0.55)"; g.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    g.fillStyle = "rgba(220,190,60,0.7)"; g.fillRect(0, 120, 512, 6);
  }));
}
function screenTex(): THREE.Texture {
  return tex("sc-screen", () => canvas(256, 128, (g) => {
    g.fillStyle = "#061016"; g.fillRect(0, 0, 256, 128);
    for (let k = 0; k < 4; k++) {
      const x0 = (k % 2) * 128 + 6, y0 = Math.floor(k / 2) * 64 + 6;
      g.strokeStyle = "rgba(70,220,150,0.9)"; g.lineWidth = 2;
      g.strokeRect(x0, y0, 116, 52);
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const x = x0 + 4 + i * 2.7, y = y0 + 30 + Math.sin(i * 0.5 + k) * 10 * Rn(`sc${k}`) + (Rn(`sn${k}${i}`) - 0.5) * 6;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = k === 1 ? "rgba(255,180,60,0.9)" : "rgba(90,200,255,0.8)";
      for (let i = 0; i < 5; i++) g.fillRect(x0 + 6 + i * 18, y0 + 6, 12, 5);
    }
  }), { repeat: false });
}

// ---- materials ----------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (color: string, rough = 0.6, metal = 0.2, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

const M = {
  tile: () => mat("tile", () => { const t = tileMaps(); return finish(std("#ffffff", 0.84, 0, { map: t.map, normalMap: t.normal, normalScale: new THREE.Vector2(0.9, 0.9) }), "rubber"); }),
  tileIn: () => mat("tileIn", () => finish(std("#2a2d2f", 0.85, 0.1, { side: THREE.BackSide }), "paint")),
  overlay: () => mat("overlay", () => new THREE.MeshStandardMaterial({ map: overlayTex(), transparent: true, roughness: 0.8, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })),
  walk: () => mat("walk", () => finish(std("#ffffff", 0.95, 0, { map: walkTex() }), "rubber")),
  inside: () => mat("inside", () => finish(std("#ffffff", 0.7, 0.05, { map: insideTex(), side: THREE.BackSide }), "paint")),
  tank: () => mat("tank", () => finish(std("#ffffff", 0.8, 0.15, { map: tankTex(), side: THREE.BackSide }), "paint")),
  section: () => mat("section", () => std("#b23a28", 0.5, 0.3, { side: THREE.DoubleSide, emissive: "#3a0c06", emissiveIntensity: 0.6 })),
  steel: () => mat("steel", () => finish(std("#9aa0a6", 0.4, 0.8), "metal")),
  dark: () => mat("dark", () => std("#050607", 0.9, 0, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })),
  dish: () => mat("dish", () => finish(std("#8a9096", 0.45, 0.7, { side: THREE.DoubleSide }), "metal")),
  deck: () => mat("deck", () => finish(std("#ffffff", 0.75, 0.1, { map: deckTex() }), "paint")),
  grey: () => mat("grey", () => finish(std("#8f9aa6", 0.55, 0.3), "paint")),
  console: () => mat("console", () => finish(std("#6f7c88", 0.5, 0.35), "paint")),
  screen: () => mat("screen", () => std("#ffffff", 0.3, 0, { map: screenTex(), emissiveMap: screenTex(), emissive: "#ffffff", emissiveIntensity: 1.5 })),
  mattress: () => mat("mattress", () => finish(std("#3e5f86", 0.9, 0), "rubber")),
  curtain: () => mat("curtain", () => finish(std("#7a8a5a", 0.95, 0, { side: THREE.DoubleSide }), "rubber")),
  lamp: () => mat("lamp", () => std("#fff3da", 0.4, 0, { emissive: "#ffe9c4", emissiveIntensity: 2.4 })),
  battery: () => mat("battery", () => finish(std("#32404e", 0.55, 0.2), "plastic")),
  batteryTop: () => mat("batteryTop", () => finish(std("#c9a43a", 0.5, 0.3), "plastic")),
  engine: () => mat("engine", () => finish(std("#4f6e5c", 0.5, 0.4), "paint")),
  bottle: () => mat("bottle", () => finish(std("#d8d6cc", 0.45, 0.3), "paint")),
  bottleBand: () => mat("bottleBand", () => finish(std("#1d2329", 0.5, 0.3), "paint")),
  pipe: () => mat("pipe", () => finish(std("#b47b52", 0.35, 0.9), "metal")),
  bronze: () => mat("bronze", () => finish(std("#5e4628", 0.38, 1), "metal")),
  glass: () => mat("glass", () => new THREE.MeshPhysicalMaterial({ color: "#0d1418", roughness: 0.05, metalness: 0.2, clearcoat: 1, reflectivity: 0.8 })),
  water: () => mat("water", () => new THREE.MeshPhysicalMaterial({ color: "#16645e", roughness: 0.1, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })),
  waterFace: () => mat("waterFace", () => new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.15, metalness: 0, side: THREE.DoubleSide, emissive: "#021614", emissiveIntensity: 0.12 })),
  waterTop: () => mat("waterTop", () => new THREE.MeshPhysicalMaterial({ color: "#8fe0d2", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, emissive: "#1a5a52", emissiveIntensity: 0.4 })),
  air: () => mat("air", () => std("#e6fbff", 0.2, 0, { emissive: "#bff3ff", emissiveIntensity: 1.6 })),
  bubble: () => mat("bubble", () => new THREE.MeshPhysicalMaterial({ color: "#f2fbff", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.75, clearcoat: 1, emissive: "#9fd8e8", emissiveIntensity: 0.25 })),
  spray: () => mat("spray", () => new THREE.MeshStandardMaterial({ color: "#f4f8fa", roughness: 0.4, transparent: true, opacity: 0.85, emissive: "#b8c8d0", emissiveIntensity: 0.3 })),
  mist: () => mat("mist", () => new THREE.MeshStandardMaterial({ color: "#f0f5f8", roughness: 0.9, transparent: true, opacity: 0.1, depthWrite: false })),
};

// ---- geometry builders ----------------------------------------------------------------------------------------------

type Ang = (x: number) => [number, number];
/** a surface of revolution round the hull's axis: stations xs, radius rad(x), angle range ang(x) (0 = top, +pi/2 = +z) */
function revolve(xs: number[], rad: (x: number) => number, o: { seg?: number; ang?: Ang; uv?: "tile" | "overlay" } = {}): THREE.BufferGeometry {
  const seg = o.seg ?? 72;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const x of xs) {
    const r = rad(x);
    const [a0, a1] = o.ang ? o.ang(x) : [-Math.PI, Math.PI];
    for (let j = 0; j <= seg; j++) {
      const th = a0 + ((a1 - a0) * j) / seg;
      pos.push(x, C + r * Math.cos(th), r * Math.sin(th));
      if (o.uv === "overlay") uv.push((x - SC.stern) / SC.L, (th + Math.PI) / (2 * Math.PI));
      else uv.push(x / TILE, (th * R) / TILE);
    }
  }
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** stations from a to b, denser toward the ends (cosine spacing) */
function cosXs(a: number, b: number, n: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * (0.5 - 0.5 * Math.cos((Math.PI * i) / n)));
}
function stepXs(a: number, b: number, step: number): number[] {
  const n = Math.max(1, Math.ceil((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}
const HULL_XS = [...stepXs(SC.tail, SC.parFrom, 0.45), ...stepXs(SC.parFrom, SC.noseFrom, 1.2).slice(1), ...cosXs(SC.noseFrom, SC.bow, 40).map((x, i, a) => (i < a.length / 2 ? x : x)).slice(1)].filter((x, i, a) => i === 0 || x > a[i - 1]! + 1e-4);

/** a ribbon of quads between pairs of points (both sides drawn), with optional colours */
class Rib {
  pos: number[] = []; col: number[] = []; idx: number[] = [];
  strip(pairs: [V3, V3][], color?: (p: V3) => [number, number, number]) {
    const base = this.pos.length / 3;
    for (const [a, b] of pairs) {
      this.pos.push(...a, ...b);
      if (color) this.col.push(...color(a), ...color(b));
    }
    for (let i = 0; i < pairs.length - 1; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      this.idx.push(a, b, c, b, d, c);
    }
  }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    if (this.col.length) g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    return g;
  }
}

/** a loft along x of a cross-section ring given as (z, y) points from -z over the top to +z */
function loftX(xs: number[], ring: (x: number) => [number, number][], dz = 0): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let n = 0;
  for (const x of xs) {
    const pts = ring(x);
    n = pts.length;
    let s = 0;
    pts.forEach(([z, y], k) => {
      if (k > 0) s += Math.hypot(z - pts[k - 1]![0], y - pts[k - 1]![1]);
      pos.push(x, y, z + dz);
      uv.push(x / TILE, s / TILE);
    });
  }
  for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < n - 1; k++) {
    const a = i * n + k, b = a + 1, c = a + n, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// the deck casing
function casingDims(x: number) {
  const c = SC.casing;
  const k = sstep(c.x0, c.x0 + 6, x) * (1 - sstep(c.x1 - 4.5, c.x1, x));
  const w = c.w * (0.42 + 0.58 * k), H = c.h * k, r = hullR(x);
  const yb = C + Math.sqrt(Math.max(0, r * r - w * w)) - 0.12;
  return { k, w, H, yb, yt: C + r + H };
}
/** the casing's top (y) at x, or the hull top where there is no casing */
export const topAt = (x: number) => (x > SC.casing.x0 && x < SC.casing.x1 ? casingDims(x).yt : C + hullR(x));
function casingRing(x: number): [number, number][] {
  const { w, yb, yt, H } = casingDims(x);
  const e = Math.min(0.16, 0.25 * H + 0.03);
  return [[-w, yb], [-w, yt - e * 1.4], [-w + e * 0.3, yt - e * 0.35], [-w + e * 1.2, yt], [w - e * 1.2, yt], [w - e * 0.3, yt - e * 0.35], [w, yt - e * 1.4], [w, yb]];
}

// the sail: a foil section lofted up (bluff, bulbous leading edge that grows fuller toward the top, a long thin
// trailing edge, a fillet into the casing at its foot and the trailing edge drawn out aft low down), its top rounded;
// the mast fairing on top is a smaller foil of the same kind
type Foil = { le: number; chord: number; thick: number; base: number; top: number; rb: number; flare: number; tail: number; full: number };
const SAIL_F: Foil = { le: SC.sail.le, chord: SC.sail.chord, thick: SC.sail.thick, base: SC.sail.base, top: SC.sail.top, rb: 0.24, flare: 0.42, tail: 1.1, full: 0.16 };
const FAIR_F: Foil = { le: 12.95, chord: 5.4, thick: 0.98, base: SC.sail.top - 0.3, top: SC.sail.top + 0.5, rb: 0.16, flare: 0, tail: 0, full: 0 };
function halfT(s: number, T = SC.sail.thick / SC.sail.chord): number {
  const u = Math.pow(s, 0.8); // the thickest point moves forward: a bluff, rounded front
  return 5 * T * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4) + 0.004;
}
const SAIL_N = 36;
const sailS = Array.from({ length: SAIL_N + 1 }, (_, i) => 0.5 - 0.5 * Math.cos((Math.PI * i) / SAIL_N));
function sailFrame(y: number, f: Foil = SAIL_F) {
  const q = clamp01((y - f.base) / (f.top - f.base));
  const foot = 1 - sstep(f.base, f.base + 1.7, y);
  const chord = f.chord * (1 - 0.05 * q) + f.tail * foot;
  const le = f.le - 0.2 * q;
  const thick = f.thick * (1 + f.full * q) * (1 + f.flare * (1 - sstep(f.base, f.base + 0.9, y)));
  return { chord, le, T: thick / chord };
}
/** a point on the sail's skin at height y, chord fraction s, side +-1, pushed out by `off` and in by `inset` */
function sailPt(y: number, s: number, side: number, inset = 0, off = 0, f: Foil = SAIL_F): V3 {
  const { chord, le, T } = sailFrame(y, f);
  const mid = le - chord / 2;
  const x0 = le - s * chord;
  const x = mid + (x0 - mid) * (1 - inset / (chord / 2));
  return [x, y, side * (Math.max(0.01, halfT(s, T) * chord - inset) + off)];
}
function sailGeo(off = 0, f: Foil = SAIL_F): THREE.BufferGeometry {
  const rb = f.rb, top = f.top;
  const levels: [number, number][] = [];
  for (const y of stepXs(f.base, top - rb, 0.3)) levels.push([y, 0]);
  for (let k = 1; k <= 6; k++) { const a = (k / 6) * (Math.PI / 2); levels.push([top - rb + rb * Math.sin(a), rb * (1 - Math.cos(a))]); }
  const ring = (y: number, inset: number): V3[] => [
    ...[...sailS].reverse().map((s) => sailPt(y, s, 1, inset, off, f)),
    ...sailS.slice(1).map((s) => sailPt(y, s, -1, inset, off, f)),
  ];
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let n = 0;
  for (const [y, inset] of levels) {
    const pts = ring(y, inset);
    n = pts.length;
    let s = 0;
    pts.forEach((p, k) => { if (k > 0) s += Math.hypot(p[0] - pts[k - 1]![0], p[2] - pts[k - 1]![2]); pos.push(...p); uv.push(s / TILE, y / TILE); });
  }
  for (let i = 0; i < levels.length - 1; i++) for (let k = 0; k < n - 1; k++) {
    const a = i * n + k, b = a + 1, c = a + n, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  // the flat top: a fan from the middle of the last ring
  const last = (levels.length - 1) * n;
  const [ly] = levels[levels.length - 1]!;
  const { chord, le } = sailFrame(ly, f);
  const ci = pos.length / 3;
  pos.push(le - chord / 2, ly, 0); uv.push(0, 0);
  for (let k = 0; k < n - 1; k++) idx.push(ci, last + k + 1, last + k);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** a band of the sail's skin round the leading edge (windows and their frame) */
function sailBand(y0: number, y1: number, sMax: number, off: number): THREE.BufferGeometry {
  const ss = Array.from({ length: 13 }, (_, i) => sMax * (i / 12) ** 1.6);
  const ring = (y: number): V3[] => [...[...ss].reverse().map((s) => sailPt(y, s, 1, 0, off)), ...ss.slice(1).map((s) => sailPt(y, s, -1, 0, off))];
  const rib = new Rib();
  const a = ring(y0), b = ring(y1);
  rib.strip(a.map((p, i) => [p, b[i]!] as [V3, V3]));
  return rib.geo();
}

/** a fin of the cruciform stern (fixed part + hinged flap), in the x / radial plane */
function finShapes(): { fin: THREE.Shape; flap: THREE.Shape } {
  const fin = new THREE.Shape();
  fin.moveTo(-28.2, 0); fin.lineTo(-29.55, 3.1); fin.quadraticCurveTo(-29.75, 3.32, -30.05, 3.32); fin.lineTo(-30.82, 3.32); fin.lineTo(-30.82, 0); fin.closePath();
  const flap = new THREE.Shape();
  flap.moveTo(-0.08, 0); flap.lineTo(-0.08, 3.28); flap.lineTo(-0.75, 3.28); flap.quadraticCurveTo(-0.95, 3.25, -1.0, 3.0); flap.lineTo(-1.35, 0); flap.closePath();
  return { fin, flap };
}
/** a sail (fairwater) plane: a thin tapered foil, root chord 2 m, span 2.8 m (a third of the sail's length), swept leading edge */
function sailPlaneShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(1.0, 0); s.lineTo(0.42, 2.66); s.quadraticCurveTo(0.3, 2.84, 0.08, 2.84); s.lineTo(-0.5, 2.84); s.quadraticCurveTo(-0.66, 2.8, -0.7, 2.62); s.lineTo(-1.0, 0); s.closePath();
  return s;
}
function bowPlaneShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(1.0, 0); s.lineTo(0.7, 1.55); s.quadraticCurveTo(0.55, 1.75, 0.2, 1.75); s.lineTo(-0.55, 1.75); s.quadraticCurveTo(-0.85, 1.7, -0.9, 1.45); s.lineTo(-1.0, 0); s.closePath();
  return s;
}
/** a propeller blade: radial along y, chord along x, skewed back toward its tip */
function bladeShape(): THREE.Shape {
  const rh = 0.36, Rp = 1.9, n = 18;
  const le: [number, number][] = [], te: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, rr = rh + s * (Rp - rh);
    const ch = (0.55 + 0.62 * Math.sin(Math.PI * Math.min(1, s * 0.85 + 0.12))) * Math.pow(1 - Math.pow(s, 5), 0.5) + 0.05;
    const sk = -0.85 * s * s;
    le.push([sk + ch * 0.45, rr]); te.push([sk - ch * 0.55, rr]);
  }
  const sh = new THREE.Shape();
  sh.moveTo(te[0]![0], te[0]![1]);
  for (const p of le) sh.lineTo(p[0], p[1]);
  for (const p of [...te].reverse()) sh.lineTo(p[0], p[1]);
  return sh;
}

// ---- instancing and small helpers -----------------------------------------------------------------------------------

type Xf = THREE.Matrix4;
function xf(p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): Xf {
  return new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])), new THREE.Vector3(...s));
}
/** a flat patch lying on a surface: local x along `along`, local z the surface normal */
function onSurf(p: V3, n: V3, along: V3, s: V3): Xf {
  const nz = new THREE.Vector3(...n).normalize();
  const tx = new THREE.Vector3(...along); tx.sub(nz.clone().multiplyScalar(tx.dot(nz))).normalize();
  const ty = nz.clone().cross(tx);
  const m = new THREE.Matrix4().makeBasis(tx, ty, nz);
  m.scale(new THREE.Vector3(...s));
  m.setPosition(...p);
  return m;
}
function seg(a: V3, b: V3, r: number): Xf {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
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
function useGeo(make: () => THREE.BufferGeometry, deps: unknown[]): THREE.BufferGeometry {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(make, deps);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}
const slotShape = (() => { const s = new THREE.Shape(); s.absarc(-0.5, 0, 0.5, Math.PI / 2, Math.PI * 1.5, false); s.absarc(0.5, 0, 0.5, -Math.PI / 2, Math.PI / 2, false); return s; })();
const UNIT = {
  box: new THREE.BoxGeometry(1, 1, 1),
  bevel: bevelBoxGeometry([1, 1, 1], 0.12),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cyl24: new THREE.CylinderGeometry(1, 1, 1, 24),
  sphere: new THREE.SphereGeometry(1, 10, 8),
  slot: new THREE.ShapeGeometry(slotShape, 6),
  ring: new THREE.TorusGeometry(1, 0.025, 4, 64),
  plane: new THREE.PlaneGeometry(1, 1),
  bottle: new THREE.CapsuleGeometry(1, 1, 6, 16),
};

// ---- the cut (clipping) -----------------------------------------------------------------------------------------------

/** removes z > 0 between lo and hi (in the boat's own frame), for every material passed through it */
function useCut(lo: number, hi: number, group: React.RefObject<THREE.Group | null>) {
  const set = useMemo(() => ({
    local: [new THREE.Plane(), new THREE.Plane(), new THREE.Plane()],
    world: [new THREE.Plane(), new THREE.Plane(), new THREE.Plane()],
    mats: new Map<THREE.Material, THREE.Material>(),
  }), []);
  set.local[0]!.set(new THREE.Vector3(0, 0, -1), 0);
  set.local[1]!.set(new THREE.Vector3(1, 0, 0), -hi);
  set.local[2]!.set(new THREE.Vector3(-1, 0, 0), lo);
  const sync = () => {
    const g = group.current;
    if (g) g.updateWorldMatrix(true, false);
    set.local.forEach((p, i) => set.world[i]!.copy(p).applyMatrix4(g ? g.matrixWorld : new THREE.Matrix4()));
  };
  sync();
  useLayoutEffect(sync);
  return (m: THREE.Material): THREE.Material => {
    let c = set.mats.get(m);
    if (!c) { c = m.clone(); c.clippingPlanes = set.world; c.clipIntersection = true; c.clipShadows = true; set.mats.set(m, c); }
    return c;
  };
}

// ---- the parts that live inside ------------------------------------------------------------------------------------

/** the HP air bottles (in the casing next to each tank pair) and their pipes down into the four tank tops */
const BANKS = [{ x0: 16.6, x1: 20.4 }, { x0: -13.4, x1: -9.6 }];
const BOTTLE_Z = [-0.32, -0.74];
const bottleY = (x: number, z: number) => C + Math.sqrt(R * R - z * z) + 0.24 + 0 * x;
function airPaths(): THREE.CatmullRomCurve3[] {
  const out: THREE.CatmullRomCurve3[] = [];
  const tankTop = (x: number) => C + innerR(x) - 0.28;
  // fore: from the bank's forward end, along under the casing, down through the hull into MBT 2 and MBT 1
  for (const [tx, z] of [[24.2, -0.5], [29.0, -0.7]] as [number, number][]) {
    const y0 = bottleY(0, -0.53);
    out.push(new THREE.CatmullRomCurve3([
      new THREE.Vector3(20.6, y0, -0.53), new THREE.Vector3(21.6, y0 + 0.02, z), new THREE.Vector3(tx - 1.2, C + hullR(tx - 1.2) + 0.1, z),
      new THREE.Vector3(tx - 0.4, tankTop(tx) + 0.25, z), new THREE.Vector3(tx, tankTop(tx), z),
    ]));
  }
  for (const [tx, z] of [[-17.4, -0.5], [-23.4, -0.62]] as [number, number][]) {
    const y0 = bottleY(0, -0.53);
    out.push(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-13.6, y0, -0.53), new THREE.Vector3(-14.6, y0 - 0.02, z), new THREE.Vector3(tx + 1.4, C + hullR(tx + 1.4) + 0.08, z),
      new THREE.Vector3(tx + 0.4, tankTop(tx) + 0.25, z), new THREE.Vector3(tx, tankTop(tx), z),
    ]));
  }
  return out;
}
/** the vents on top of the four tanks */
const VENTS: number[] = [29.2, 24.4, -17.6, -23.6];
const VENT_Z = -0.38;

/** the water in the tanks below level h: the section face at z = 0, the free surface, and a skin on the tank walls */
function waterGeos(h: number): { face: THREE.BufferGeometry; top: THREE.BufferGeometry; skin: THREE.BufferGeometry; line: THREE.BufferGeometry } {
  const face = new Rib(), top = new Rib(), line = new Rib();
  const skins: THREE.BufferGeometry[] = [];
  const col = (p: V3): [number, number, number] => { const k = Math.pow(clamp01((h - p[1]) / Math.max(0.8, Math.min(3, h - 0.1))), 0.6); return [lerp(0.03, 0.002, k), lerp(0.17, 0.012, k), lerp(0.16, 0.022, k)]; };
  for (const [a, b] of [[SC.aftEnd, SC.phAft], [SC.phFwd, SC.foreEnd]] as [number, number][]) {
    const xs = stepXs(a + 0.01, b - 0.01, 0.15);
    const lower: [V3, V3][] = [], upper: [V3, V3][] = [], sideA: [V3, V3][] = [], sideB: [V3, V3][] = [];
    for (const x of xs) {
      const ro = innerR(x) - 0.005, rp = dishR(x);
      const bl = C - ro, bh = Math.min(h, C - rp);
      lower.push([[x, bl, -0.004], [x, Math.max(bl, bh), -0.004]]);
      const ul = C + rp, uh = Math.min(h, C + ro);
      upper.push([[x, ul, -0.004], [x, Math.max(ul, uh), -0.004]]);
      const dy = h - C;
      const zo = Math.abs(dy) < ro ? Math.sqrt(ro * ro - dy * dy) : 0;
      const zi = Math.abs(dy) < rp ? Math.sqrt(rp * rp - dy * dy) : 0;
      sideA.push([[x, h, -zi], [x, h, -Math.max(zi, zo)]]);
      sideB.push([[x, h, zi], [x, h, Math.max(zi, zo)]]);
    }
    face.strip(lower, col); face.strip(upper, col);
    // the surface line where the water meets the cut, with a slight ripple
    const lineA: [V3, V3][] = [];
    for (const x of xs) {
      const ro = innerR(x) - 0.005, rp = dishR(x);
      if (h <= C - ro || h >= C + ro || (h > C - rp && h < C + rp)) { lineA.push([[x, h, -0.002], [x, h, -0.002]]); continue; }
      const w = 0.018 * Math.sin(x * 4.1) + 0.012 * Math.sin(x * 9.3);
      lineA.push([[x, h - 0.13 + w, -0.002], [x, h + 0.02 + w, -0.002]]);
    }
    line.strip(lineA);
    top.strip(sideA); top.strip(sideB);
    skins.push(revolve(xs, (x) => innerR(x) - 0.012, {
      seg: 40,
      ang: (x) => { const rho = Math.max(0.05, innerR(x)); const m = Math.acos(Math.max(-1, Math.min(1, (h - C) / rho))); return [m, 2 * Math.PI - m]; },
    }));
  }
  // one skin geometry from the two
  const skin = new THREE.BufferGeometry();
  const pos: number[] = [], idx: number[] = [];
  let base = 0;
  for (const s of skins) {
    const p = s.getAttribute("position").array as ArrayLike<number>;
    for (let i = 0; i < p.length; i++) pos.push(p[i]!);
    const ix = s.getIndex()!.array as ArrayLike<number>;
    for (let i = 0; i < ix.length; i++) idx.push(ix[i]! + base);
    base += p.length / 3;
    s.dispose();
  }
  skin.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  skin.setIndex(idx);
  skin.computeVertexNormals();
  return { face: face.geo(), top: top.geo(), skin, line: line.geo() };
}

/** the red section where the cut meets the walls: the hull's top and bottom at z = 0, the casing top, the dished end
 * bulkheads, and the half rings where the cut ends (lo, hi) */
function sectionGeo(lo: number, hi: number): THREE.BufferGeometry {
  const rib = new Rib();
  if (hi - lo < 0.01) return rib.geo();
  const xs = [lo, ...HULL_XS.filter((x) => x > lo && x < hi), SC.phAft - 0.03, SC.phAft + 0.03, SC.phFwd - 0.03, SC.phFwd + 0.03, hi]
    .filter((x) => x >= lo && x <= hi).sort((a, b) => a - b);
  const z = 0.004;
  rib.strip(xs.map((x) => [[x, C + innerR(x), z], [x, C + hullR(x), z]] as [V3, V3]));
  rib.strip(xs.map((x) => [[x, C - hullR(x), z], [x, C - innerR(x), z]] as [V3, V3]));
  // the casing's top plating
  const cx = xs.filter((x) => x > SC.casing.x0 && x < SC.casing.x1 && casingDims(x).k > 0.02);
  if (cx.length > 1) rib.strip(cx.map((x) => { const yt = casingDims(x).yt; return [[x, yt - 0.06, z], [x, yt + 0.005, z]] as [V3, V3]; }));
  // the dished end bulkheads in section
  for (const sgn of [1, -1]) {
    const x0 = sgn > 0 ? SC.phFwd : SC.phAft;
    const pts: [V3, V3][] = [];
    for (let i = 0; i <= 24; i++) {
      const rr = -RIN + (2 * RIN * i) / 24;
      const d = SC.dish * (1 - (rr / RIN) ** 2);
      const x = x0 + sgn * d;
      if (x < lo || x > hi) continue;
      pts.push([[x - sgn * 0.14, C + rr, z], [x, C + rr, z]]);
    }
    if (pts.length > 1) rib.strip(pts);
  }
  // the half rings at the ends of the cut
  for (const x of [lo, hi]) {
    const ro = hullR(x), ri = innerR(x);
    if (ro < 0.1) continue;
    const arc: [V3, V3][] = [];
    for (let j = 0; j <= 32; j++) { const th = (Math.PI * j) / 32; arc.push([[x, C + ri * Math.cos(th), ri * Math.sin(th)], [x, C + ro * Math.cos(th), ro * Math.sin(th)]]); }
    rib.strip(arc);
  }
  return rib.geo();
}

// ---- the boat ---------------------------------------------------------------------------------------------------------

export type ScorpeneProps = {
  /** 0..1 the near half sliced away along the length (from the sail outward) */
  cut?: number;
  /** 0..1 sea water in the four end tanks (0 air, 1 full) */
  ballast?: number;
  /** 0..1 vent valves open, with spray while air escapes */
  vents?: number;
  /** 0..1 compressed air blowing the tanks: beads in the pipes, bubbles out of the flood openings */
  blow?: number;
  /** -1..1 trim water forward (+) or aft (-) */
  trim?: number;
  /** 0..1 the masts raised */
  masts?: number;
  /** radians, bow planes and stern control surfaces */
  planes?: number;
  /** 0..1 the bow planes out of their recesses */
  bowPlanes?: number;
  /** propeller angle (radians) */
  prop?: number;
  /** seconds, for the moving water, air and spray (default frame / fps) */
  t?: number;
  /** 0..1 the crew-space lights (default: on while cut) */
  light?: number;
};

export const Scorpene: React.FC<ScorpeneProps> = ({ cut = 0, ballast = 0, vents = 0, blow = 0, trim = 0, masts = 0.35, planes = 0, bowPlanes = 0, prop = 0, t, light }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = t ?? frame / fps;
  const k = sstep(0, 1, clamp01(cut));
  const W = SC.window;
  const lo = k > 1e-4 ? lerp(W.mid, W.lo, k) : W.mid;
  const hi = k > 1e-4 ? lerp(W.mid, W.hi, k) : W.mid;
  const lit = light ?? (k > 0.01 ? 1 : 0);
  const ref = useRef<THREE.Group>(null);
  const cl = useCut(lo, hi, ref);

  // static shapes
  const hullOut = useGeo(() => revolve(HULL_XS, hullR, { seg: 96 }), []);
  const hullIn = useGeo(() => revolve(HULL_XS, (x) => innerR(x) + 0.002, { seg: 72 }), []);
  const hullDecal = useGeo(() => revolve(HULL_XS, (x) => hullR(x) + 0.004, { seg: 96, uv: "overlay" }), []);
  const flank = useGeo(() => {
    const xs = stepXs(-7, 16, 0.5);
    const g1 = revolve(xs, (x) => R + 0.07 * sstep(-7, -6.2, x) * (1 - sstep(15.2, 16, x)), { seg: 8, ang: () => [Math.PI * 0.44, Math.PI * 0.56] });
    return g1;
  }, []);
  const flankB = useGeo(() => revolve(stepXs(-7, 16, 0.5), (x) => R + 0.07 * sstep(-7, -6.2, x) * (1 - sstep(15.2, 16, x)), { seg: 8, ang: () => [-Math.PI * 0.56, -Math.PI * 0.44] }), []);
  const casingXs = useMemo(() => stepXs(SC.casing.x0, SC.casing.x1, 0.3), []);
  const casing = useGeo(() => loftX(casingXs, casingRing), [casingXs]);
  const walk = useGeo(() => {
    const ring = (x: number): [number, number][] => { const { yt } = casingDims(x); return [[-0.62, yt + 0.008], [0.62, yt + 0.008]]; };
    const a = loftX(stepXs(-17, 6.3, 0.5), ring), b = loftX(stepXs(15.3, 26.5, 0.5), ring);
    const pos = [...(a.getAttribute("position").array as Float32Array), ...(b.getAttribute("position").array as Float32Array)];
    const uv = [...(a.getAttribute("uv").array as Float32Array), ...(b.getAttribute("uv").array as Float32Array)].map((v, i) => (i % 2 ? v * 4 : v * 2));
    const na = a.getAttribute("position").count;
    const idx = [...Array.from(a.getIndex()!.array as ArrayLike<number>), ...Array.from(b.getIndex()!.array as ArrayLike<number>, (v) => v + na)];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    a.dispose(); b.dispose();
    return g;
  }, []);
  const sail = useGeo(() => sailGeo(), []);
  const sailFrameBand = useGeo(() => sailBand(SC.sail.top - 0.82, SC.sail.top - 0.36, 0.22, 0.006), []);
  const sailGlass = useGeo(() => sailBand(SC.sail.top - 0.76, SC.sail.top - 0.42, 0.2, 0.014), []);
  const pressIn = useGeo(() => revolve(stepXs(SC.phAft, SC.phFwd, 1), () => RIN - 0.002, { seg: 72 }), []);
  const pressRingXs = useMemo(() => stepXs(SC.phAft + 0.5, SC.phFwd - 0.4, 0.8), []);
  const dishFwd = useGeo(() => revolve(cosXs(SC.phFwd, SC.phFwd + SC.dish, 18), (x) => dishR(x), { seg: 64 }), []);
  const dishAft = useGeo(() => revolve(cosXs(SC.phAft - SC.dish, SC.phAft, 18), (x) => dishR(x), { seg: 64 }), []);
  const hub = useGeo(() => {
    const pts = [[0.001, 0], [0.5, 0], [0.52, 0.3], [0.5, 0.62], [0.42, 0.85], [0.28, 1.05], [0.13, 1.2], [0.001, 1.27]].map(([r, y]) => new THREE.Vector2(r!, y!));
    return new THREE.LatheGeometry(pts, 32);
  }, []);
  const blade = useGeo(() => bevelExtrude(bladeShape(), 0.07, 0.028, 2, 32), []);
  const fair = useGeo(() => sailGeo(0, FAIR_F), []);
  const mastTaper = useGeo(() => new THREE.CylinderGeometry(0.045, 0.08, 1.2, 14).translate(0, 0.6, 0), []);
  const sailPlaneGeo = useGeo(() => bevelExtrude(sailPlaneShape(), 0.16, 0.06, 3), []);
  const fins = useMemo(finShapes, []);
  const finGeo = useGeo(() => bevelExtrude(fins.fin, 0.3, 0.1, 3), [fins]);
  const flapGeo = useGeo(() => bevelExtrude(fins.flap, 0.22, 0.07, 3), [fins]);
  const bowPlaneGeo = useGeo(() => bevelExtrude(bowPlaneShape(), 0.15, 0.05, 3), []);
  const capstan = useGeo(() => new THREE.LatheGeometry([[0.001, 0], [0.3, 0], [0.3, 0.05], [0.2, 0.08], [0.17, 0.2], [0.2, 0.3], [0.24, 0.33], [0.001, 0.34]].map(([r, y]) => new THREE.Vector2(r!, y!)), 24), []);
  const curves = useMemo(airPaths, []);
  const pipes = useMemo(() => curves.map((c) => new THREE.TubeGeometry(c, 48, 0.055, 8, false)), [curves]);
  useEffect(() => () => pipes.forEach((p) => p.dispose()), [pipes]);
  const bulkhead = useGeo(() => {
    const s = new THREE.Shape(); s.absarc(0, 0, RIN - 0.01, 0, Math.PI * 2, false);
    const hole = new THREE.Path(); hole.absellipse(0, SC.deck - C + 0.75, 0.36, 0.62, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return bevelExtrude(s, 0.08, 0.02, 2, 48);
  }, []);
  const tankBulk = useGeo(() => { const s = new THREE.Shape(); s.absarc(0, 0, 1, 0, Math.PI * 2, false); return new THREE.ShapeGeometry(s, 48); }, []);

  // per-frame shapes
  const h = waterY(ballast);
  const hq = Math.round(h * 200) / 200;
  const water = useMemo(() => waterGeos(hq), [hq]);
  useEffect(() => () => { water.face.dispose(); water.top.dispose(); water.skin.dispose(); water.line.dispose(); }, [water]);
  const section = useGeo(() => sectionGeo(lo, hi), [Math.round(lo * 100), Math.round(hi * 100)]);

  // instanced parts
  const inst = useMemo(() => {
    const floodRim: Xf[] = [];
    const limber: Xf[] = [], grilles: Xf[] = [], flood: Xf[] = [], cleatBar: Xf[] = [], cleatPost: Xf[] = [], sailHoles: Xf[] = [];
    for (let x = -18; x < 26.5; x += 0.62) {
      if (x > SC.sail.le - SC.sail.chord - 0.4 && x < SC.sail.le + 0.3) continue;
      const d = casingDims(x);
      if (d.k < 0.9) continue;
      const yh = C + Math.sqrt(R * R - d.w * d.w);
      for (const s of [1, -1]) limber.push(onSurf([x, (yh + d.yt) / 2 + 0.04, s * (d.w + 0.004)], [0, 0, s], [1, 0, 0], [0.2, 0.12, 1]));
    }
    for (let g0 = -15; g0 < 26; g0 += 2.6) {
      if (g0 > 5.5 && g0 < 15.5) continue;
      for (let i = 0; i < 5; i++) for (const zz of [0.85, -0.85]) {
        const x = g0 + i * 0.16;
        grilles.push(onSurf([x, casingDims(x).yt + 0.006, zz], [0, 1, 0], [0, 0, 1], [0.11, 0.05, 1]));
      }
    }
    for (const [a, b] of [[SC.aftEnd + 0.6, SC.phAft - 1.6], [SC.phFwd + 1.6, SC.foreEnd - 0.6]] as [number, number][]) {
      for (let x = a; x < b; x += 0.85) for (const ph of [0.36, 0.5, 0.64]) for (const s of [1, -1]) {
        const r = hullR(x) + 0.004, th = s * (Math.PI - ph * Math.PI * 0.5);
        const p: V3 = [x, C + r * Math.cos(th), r * Math.sin(th)];
        flood.push(onSurf(p, [0, Math.cos(th), Math.sin(th)], [1, 0, 0], [0.62, 0.2, 1]));
        const q: V3 = [x, C + (r - 0.002) * Math.cos(th), (r - 0.002) * Math.sin(th)];
        floodRim.push(onSurf(q, [0, Math.cos(th), Math.sin(th)], [1, 0, 0], [0.72, 0.28, 1]));
      }
    }
    for (const x of [27.6, 22.6, 17.2, 3.6, -4.2, -12.4, -18.8]) for (const s of [1, -1]) {
      const yt = casingDims(x).yt, z = s * 1.0;
      cleatBar.push(xf([x, yt + 0.11, z], [0, 0, 0], [0.42, 0.06, 0.1]));
      cleatPost.push(xf([x - 0.14, yt + 0.05, z], [0, 0, 0], [0.06, 0.1, 0.08]), xf([x + 0.14, yt + 0.05, z], [0, 0, 0], [0.06, 0.1, 0.08]));
    }
    for (let x = 7.2; x < 14.2; x += 0.45) for (const s of [1, -1]) {
      const sf = (SC.sail.le - x) / SC.sail.chord;
      const p = sailPt(SC.sail.base + 0.72, sf, s, 0, 0.004);
      const p2 = sailPt(SC.sail.base + 0.72, Math.min(1, sf + 0.01), s, 0, 0.004);
      const tx: V3 = [p2[0] - p[0], 0, p2[2] - p[2]];
      let n: V3 = [tx[2], 0, -tx[0]];
      if (n[2] * s < 0) n = [-n[0], 0, -n[2]];
      sailHoles.push(onSurf(p, n, [1, 0, 0], [0.16, 0.07, 1]));
    }
    // inside the pressure hull
    const frames: Xf[] = pressRingXs.map((x) => xf([x, C, 0], [0, Math.PI / 2, 0], [RIN - 0.04, RIN - 0.04, 2.6]));
    const lamps: Xf[] = [], cables: Xf[] = [], cells: Xf[] = [], cellTops: Xf[] = [];
    for (let x = SC.phAft + 1.2; x < SC.phFwd - 0.8; x += 1.6) lamps.push(xf([x, C + 2.15, -0.55], [0, 0, 0], [0.9, 0.06, 0.16]), xf([x, C + 2.15, 0.25], [0, 0, 0], [0.9, 0.06, 0.16]));
    for (const [zz, yy, rr] of [[-1.05, C + 2.55, 0.06], [-1.25, C + 2.45, 0.045], [-1.42, C + 2.35, 0.07], [-1.6, C + 2.2, 0.04]] as [number, number, number][])
      cables.push(seg([SC.phAft + 0.3, yy, zz], [SC.phFwd - 0.3, yy, zz], rr));
    for (let x = -1.6; x < 12.2; x += 0.44) for (const zz of [-1.5, -1.08, -0.66, -0.24, 0.18]) {
      cells.push(xf([x, SC.deck - 0.5, zz], [0, 0, 0], [0.36, 0.78, 0.36]));
      cellTops.push(xf([x, SC.deck - 0.09, zz], [0, 0, 0], [0.3, 0.04, 0.3]));
    }
    // the control room: consoles on the far side, chairs before them
    const consoles: Xf[] = [], screens: Xf[] = [], chairs: Xf[] = [], posts: Xf[] = [];
    for (let i = 0; i < 6; i++) {
      const x = 3.0 + i * 1.32;
      consoles.push(xf([x, SC.deck + 0.72, -2.05], [0, 0, 0], [1.15, 1.44, 0.62]));
      screens.push(xf([x, SC.deck + 1.12, -1.73], [-0.35, 0, 0], [0.92, 0.5, 1]));
      chairs.push(xf([x, SC.deck + 0.5, -1.15], [0, 0, 0], [0.48, 0.1, 0.48]), xf([x, SC.deck + 0.82, -0.92], [0.15, 0, 0], [0.48, 0.55, 0.08]));
      posts.push(seg([x, SC.deck, -1.15], [x, SC.deck + 0.48, -1.15], 0.04));
    }
    // bunks forward: three tiers of three
    const bunks: Xf[] = [], mats: Xf[] = [], curtains: Xf[] = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const x = 14.4 + i * 2.1, y = SC.deck + 0.4 + j * 0.78;
      bunks.push(xf([x, y, -1.98], [0, 0, 0], [1.98, 0.06, 0.82]));
      mats.push(xf([x, y + 0.08, -1.98], [0, 0, 0], [1.86, 0.11, 0.72]));
      const open = 0.25 + 0.55 * Rn(`cu${i}${j}`);
      curtains.push(xf([x - 0.93 + open * 0.93, y + 0.42, -1.56], [0, 0, 0], [1.86 * open, 0.6, 1]));
      posts.push(seg([x - 1.0, y - 0.4, -1.58], [x - 1.0, y + 0.72, -1.58], 0.03), seg([x + 1.0, y - 0.4, -1.58], [x + 1.0, y + 0.72, -1.58], 0.03));
    }
    // the diesels aft: cylinder heads in a row
    const heads: Xf[] = [];
    for (const zz of [-1.05]) for (let i = 0; i < 8; i++) heads.push(xf([-10.6 + i * 0.68, SC.deck + 1.5, zz], [0, 0, 0], [0.5, 0.26, 0.62]));
    for (const zz of [-1.05]) for (let i = 0; i < 8; i++) heads.push(xf([-10.6 + i * 0.68, SC.deck + 1.5, zz + 1.25], [0, 0, 0], [0.5, 0.26, 0.62]));
    // the bottles in the casing
    const bottles: Xf[] = [], bands: Xf[] = [], valves: Xf[] = [];
    for (const b of BANKS) for (const zz of BOTTLE_Z) {
      const y = bottleY(0, zz), L = b.x1 - b.x0;
      bottles.push(xf([(b.x0 + b.x1) / 2, y, zz], [0, 0, Math.PI / 2], [0.17, L - 0.34, 0.17]));
      bands.push(xf([b.x0 + 0.5, y, zz], [0, 0, Math.PI / 2], [0.175, 0.12, 0.175]), xf([b.x1 - 0.5, y, zz], [0, 0, Math.PI / 2], [0.175, 0.12, 0.175]));
      const vx = b.x0 > 0 ? b.x1 + 0.08 : b.x0 - 0.08;
      valves.push(xf([vx, y, zz], [0, 0, Math.PI / 2], [0.07, 0.22, 0.07]));
    }
    // ring stiffeners inside the light hull (the tanks)
    const tankRings: Xf[] = [];
    for (const [a, b] of [[SC.aftEnd + 0.5, SC.phAft - 0.6], [SC.phFwd + 0.6, SC.foreEnd - 0.4]] as [number, number][])
      for (let x = a; x < b; x += 1.1) { const r = innerR(x) - 0.03; tankRings.push(xf([x, C, 0], [0, Math.PI / 2, 0], [r, r, 1.6])); }
    return { floodRim, limber, grilles, flood, cleatBar, cleatPost, sailHoles, frames, lamps, cables, cells, cellTops, consoles, screens, chairs, posts, bunks, mats, curtains, heads, bottles, bands, valves, tankRings };
  }, [pressRingXs]);

  // the moving things
  const spray = useMemo(() => {
    const out: Xf[] = [];
    const vI = vents * (1 - 0.9 * sstep(0.85, 1, ballast));
    if (vI < 0.01) return out;
    VENTS.forEach((vx, v) => {
      const y0 = topAt(vx) + 0.25;
      for (let i = 0; i < 60; i++) {
        const p = fract(time * 0.9 + Rn(`sp${v}-${i}`));
        const a = Rn(`sa${v}-${i}`) * Math.PI * 2, spread = 0.15 + 0.5 * p * Rn(`ss${v}-${i}`);
        const up = (3.6 * p - 1.4 * p * p) * vI;
        const s = (0.03 + 0.05 * Rn(`sz${v}-${i}`)) * vI * (1 - p * 0.8);
        out.push(xf([vx + Math.cos(a) * spread - 0.5 * p, y0 + up, VENT_Z + Math.sin(a) * spread], [0, 0, 0], [s, s * 1.6, s]));
      }
    });
    return out;
  }, [vents, ballast, time]);
  const mist = useMemo(() => {
    const out: Xf[] = [];
    const vI = vents * (1 - 0.9 * sstep(0.85, 1, ballast));
    if (vI < 0.01) return out;
    VENTS.forEach((vx, v) => {
      const y0 = topAt(vx) + 0.3;
      for (let i = 0; i < 9; i++) {
        const p = fract(time * 0.6 + i / 9 + Rn(`mp${v}`));
        const s = (0.18 + 0.55 * p) * vI;
        out.push(xf([vx - 0.7 * p + 0.15 * Math.sin(i * 2.1), y0 + 2.6 * p * vI, VENT_Z + 0.2 * Math.cos(i * 1.7)], [0, 0, 0], [s, s * 0.8, s]));
      }
    });
    return out;
  }, [vents, ballast, time]);
  const bubbles = useMemo(() => {
    const out: Xf[] = [];
    if (blow < 0.01) return out;
    for (let i = 0; i < 140; i++) {
      const fore = i % 2 === 0;
      const x = fore ? lerp(SC.phFwd + 1.8, SC.foreEnd - 0.8, Rn(`bx${i}`)) : lerp(SC.aftEnd + 0.8, SC.phAft - 1.8, Rn(`bx${i}`));
      const s = Rn(`bs${i}`) > 0.5 ? 1 : -1;
      const ph = Math.PI - (0.2 + 0.16 * Rn(`bp${i}`)) * Math.PI * 0.5;
      const r = hullR(x);
      const p = fract(time * 0.5 + Rn(`bt${i}`));
      const push = 0.7 * (1 - Math.exp(-p * 7));
      const y = C + r * Math.cos(ph) - push + 7.5 * p * p;
      const z = s * (r * Math.sin(ph) + 0.4 + 2.6 * p) + 0.25 * Math.sin(time * 3 + i);
      const sz = (0.1 + 0.3 * p * Rn(`bz${i}`)) * blow * (1 - sstep(0.8, 1, p));
      out.push(xf([x + 0.3 * Math.sin(i + time * 2), y, z], [0, 0, 0], [sz, sz * 0.8, sz]));
    }
    return out;
  }, [blow, time]);
  const beads = useMemo(() => {
    const out: Xf[] = [];
    if (blow < 0.01) return out;
    curves.forEach((c, ci) => {
      for (let i = 0; i < 14; i++) {
        const u = fract(i / 14 + time * 0.8 + ci * 0.13);
        const p = c.getPointAt(u);
        const s = 0.075 * blow;
        out.push(xf([p.x, p.y, p.z], [0, 0, 0], [s, s, s]));
      }
      // the burst at the pipe's mouth inside the tank
      const end = c.getPointAt(1);
      for (let i = 0; i < 16; i++) {
        const q = fract(time * 1.4 + Rn(`ab${ci}${i}`));
        const a = Rn(`aa${ci}${i}`) * Math.PI * 2, b = (Rn(`ac${ci}${i}`) - 0.5) * 1.6;
        const d = 0.15 + 0.9 * q;
        const s = (0.05 + 0.08 * Rn(`ad${ci}${i}`)) * blow * (1 - q * 0.7);
        out.push(xf([end.x + Math.cos(a) * d, end.y - Math.abs(Math.sin(b)) * d * 0.6, end.z + Math.sin(a) * d * 0.5 - 0.2], [0, 0, 0], [s, s, s]));
      }
    });
    return out;
  }, [blow, time, curves]);
  const trimFlow = useMemo(() => {
    const out: Xf[] = [];
    const tr = Math.max(-1, Math.min(1, trim));
    if (Math.abs(tr) < 0.02 || k < 0.01) return out;
    for (let i = 0; i < 24; i++) {
      const u = fract(i / 24 + time * 0.5 * Math.sign(tr));
      const x = lerp(-11.2, 18.6, u), s = 0.05 * Math.min(1, Math.abs(tr) * 2);
      out.push(xf([x, 0.62, -0.62], [0, 0, 0], [s, s, s]));
    }
    return out;
  }, [trim, time, k]);

  const ventOpen = clamp01(vents) * 1.15;
  const trimF = 0.5 + 0.42 * Math.max(-1, Math.min(1, trim)), trimA = 0.5 - 0.42 * Math.max(-1, Math.min(1, trim));
  const sailTop = SC.sail.top;
  const vI = vents * (1 - 0.9 * sstep(0.85, 1, ballast));
  const showInside = k > 0.005;
  const MASTS: { x: number; r: number; h: number; head: "attack" | "search" | "esm" | "radar" | "snort" }[] = [
    { x: 12.35, r: 0.08, h: 3.2, head: "attack" }, { x: 11.5, r: 0.13, h: 2.9, head: "search" }, { x: 10.45, r: 0.12, h: 2.3, head: "esm" },
    { x: 9.5, r: 0.11, h: 1.9, head: "radar" }, { x: 8.55, r: 0.19, h: 2.5, head: "snort" },
  ];
  const fairTop = FAIR_F.top;

  return (
    <group ref={ref}>
      {/* the hull: tiles outside, the thick pressure hull wall and the light hull's tank paint inside, decals */}
      <mesh geometry={hullOut} material={cl(M.tile())} castShadow receiveShadow />
      <mesh geometry={hullIn} material={cl(M.tank())} />
      <mesh geometry={hullDecal} material={cl(M.overlay())} />
      <mesh geometry={flank} material={cl(M.tile())} castShadow receiveShadow />
      <mesh geometry={flankB} material={cl(M.tile())} castShadow receiveShadow />
      {showInside && <mesh geometry={section} material={M.section()} />}

      {/* the deck casing with its walkway, limber holes, vent grilles, cleats, capstans and hatches */}
      <mesh geometry={casing} material={cl(M.tile())} castShadow receiveShadow />
      <mesh geometry={casing} material={cl(M.tileIn())} />
      <mesh geometry={walk} material={cl(M.walk())} receiveShadow />
      <Inst geo={UNIT.slot} material={cl(M.dark())} xfs={inst.limber} shadow={false} />
      <Inst geo={UNIT.slot} material={cl(M.dark())} xfs={inst.grilles} shadow={false} />
      <Inst geo={UNIT.slot} material={cl(mat("floodRim", () => finish(std("#5b5f62", 0.5, 0.6, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), "metal")))} xfs={inst.floodRim} shadow={false} />
      <Inst geo={UNIT.slot} material={cl(M.dark())} xfs={inst.flood} shadow={false} />
      <Inst geo={UNIT.bevel} material={cl(M.steel())} xfs={inst.cleatBar} />
      <Inst geo={UNIT.box} material={cl(M.steel())} xfs={inst.cleatPost} />
      {[28.2, -16.4].map((x) => (
        <mesh key={x} geometry={capstan} material={cl(M.steel())} position={[x, casingDims(x).yt - 0.02, 0]} castShadow />
      ))}
      {[18.6, -8.6].map((x) => {
        const yt = casingDims(x).yt;
        return (
          <group key={x} position={[x, yt, 0]}>
            <mesh material={cl(M.tile())} castShadow scale={[0.5, 0.07, 0.5]} position={[0, 0.035, 0]} geometry={UNIT.cyl24} />
            <mesh material={cl(M.steel())} geometry={UNIT.ring} scale={[0.52, 0.52, 1.5]} rotation-x={Math.PI / 2} position={[0, 0.04, 0]} />
            <mesh material={cl(M.steel())} geometry={UNIT.bevel} scale={[0.22, 0.12, 0.5]} position={[-0.56, 0.06, 0]} castShadow />
            <mesh material={cl(M.steel())} geometry={UNIT.ring} scale={[0.16, 0.16, 3]} rotation-x={Math.PI / 2} position={[0.1, 0.1, 0]} />
            <mesh material={cl(mat("redMark", () => std("#b3261e", 0.6, 0)))} geometry={UNIT.ring} scale={[0.72, 0.72, 0.6]} rotation-x={Math.PI / 2} position={[0, 0.012, 0]} />
          </group>
        );
      })}

      {/* the sail, its bridge windows, limber holes, and the masts on top */}
      <mesh geometry={sail} material={cl(M.tile())} castShadow receiveShadow />
      <mesh geometry={sail} material={cl(M.tileIn())} />
      <mesh geometry={sailFrameBand} material={cl(mat("sailFrame", () => finish(std("#3d4247", 0.5, 0.4, { side: THREE.DoubleSide }), "paint")))} />
      <mesh geometry={sailGlass} material={cl(mat("sailGlass", () => new THREE.MeshPhysicalMaterial({ color: "#020304", roughness: 0.25, metalness: 0, clearcoat: 0.6, envMapIntensity: 0.12, side: THREE.DoubleSide })))} />
      <Inst geo={UNIT.slot} material={cl(M.dark())} xfs={inst.sailHoles} shadow={false} />
      <mesh material={cl(M.dark())} geometry={UNIT.bevel} scale={[0.95, 0.05, 0.62]} position={[13.85, sailTop + 0.003, 0]} />
      {[1, -1].map((s) => (
        <mesh key={s} material={s > 0 ? mat("navR", () => std("#c02a2a", 0.2, 0, { emissive: "#701010", emissiveIntensity: 0.8 })) : mat("navG", () => std("#2a9a3a", 0.2, 0, { emissive: "#0f5a1a", emissiveIntensity: 0.8 }))}
          geometry={UNIT.sphere} scale={0.07} position={sailPt(sailTop - 1.3, 0.12, s, 0, 0.03)} />
      ))}
      <mesh geometry={fair} material={cl(M.tile())} castShadow receiveShadow />
      <mesh geometry={fair} material={cl(M.tileIn())} />
      {MASTS.map((m) => {
        const topY = fairTop - 0.15 + m.h * clamp01(masts);
        const base = 7.2;
        const paint = mat("mastPaint", () => finish(std("#2c3034", 0.55, 0.35), "paint"));
        return (
          <group key={m.x} position={[m.x, 0, 0]}>
            {/* the hull opening in the fairing top with its rubber seal */}
            <mesh material={M.dark()} geometry={UNIT.cyl24} scale={[m.r * 1.9, 0.03, m.r * 1.9]} position={[0, fairTop + 0.005, 0]} />
            {m.head === "attack" && <>
              {/* attack periscope: a slim tube that tapers to a small head with one window */}
              <mesh material={cl(M.steel())} geometry={UNIT.cyl} scale={[m.r, topY - base, m.r]} position={[0, (topY + base) / 2, 0]} castShadow />
              <mesh material={M.steel()} geometry={mastTaper} scale={[1, 0.55, 1]} position={[0, topY, 0]} castShadow />
              <mesh material={M.steel()} geometry={UNIT.cyl} scale={[0.04, 0.22, 0.04]} position={[0, topY + 0.66, 0]} castShadow />
              <mesh material={M.glass()} geometry={UNIT.box} scale={[0.04, 0.06, 0.03]} position={[0.03, topY + 0.7, 0]} />
            </>}
            {m.head === "search" && <>
              {/* search periscope: a thicker tube, a wide head with a sloped window and a sensor cap */}
              <mesh material={cl(M.steel())} geometry={UNIT.cyl} scale={[m.r, topY - base, m.r]} position={[0, (topY + base) / 2, 0]} castShadow />
              <mesh material={M.steel()} geometry={UNIT.ring} scale={[m.r + 0.02, m.r + 0.02, 2]} rotation-x={Math.PI / 2} position={[0, topY - 0.3, 0]} />
              <mesh material={M.steel()} geometry={UNIT.bevel} scale={[0.36, 0.42, 0.3]} position={[0.02, topY + 0.21, 0]} castShadow />
              <mesh material={M.glass()} geometry={UNIT.box} scale={[0.02, 0.2, 0.22]} rotation-z={-0.25} position={[0.2, topY + 0.24, 0]} />
              <mesh material={M.grey()} geometry={UNIT.cyl24} scale={[0.1, 0.18, 0.1]} position={[0, topY + 0.51, 0]} castShadow />
            </>}
            {m.head === "esm" && <>
              {/* ESM mast: a painted tube under a white radome */}
              <mesh material={cl(paint)} geometry={UNIT.cyl} scale={[m.r, topY - base, m.r]} position={[0, (topY + base) / 2, 0]} castShadow />
              <mesh material={mat("radome", () => finish(std("#d9dbd6", 0.6, 0), "plastic"))} geometry={UNIT.cyl24} scale={[0.28, 0.3, 0.28]} position={[0, topY + 0.15, 0]} castShadow />
              <mesh material={mat("radome", () => finish(std("#d9dbd6", 0.6, 0), "plastic"))} geometry={UNIT.sphere} scale={[0.28, 0.2, 0.28]} position={[0, topY + 0.3, 0]} castShadow />
              <mesh material={M.dark()} geometry={UNIT.ring} scale={[0.285, 0.285, 2]} rotation-x={Math.PI / 2} position={[0, topY + 0.08, 0]} />
            </>}
            {m.head === "radar" && <>
              {/* radar mast: a flat slotted antenna on a short arm */}
              <mesh material={cl(paint)} geometry={UNIT.cyl} scale={[m.r, topY - base, m.r]} position={[0, (topY + base) / 2, 0]} castShadow />
              <mesh material={M.grey()} geometry={UNIT.bevel} scale={[0.95, 0.16, 0.22]} position={[0, topY + 0.12, 0]} castShadow />
              {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} material={M.dark()} geometry={UNIT.box} scale={[0.08, 0.06, 0.005]} position={[-0.35 + i * 0.14, topY + 0.12, 0.112]} />)}
            </>}
            {m.head === "snort" && <>
              {/* snort mast: an oval induction trunk with its head valve (a float cage on top) and intake grille */}
              <mesh material={cl(paint)} geometry={UNIT.cyl} scale={[m.r * 1.5, topY - base, m.r]} position={[0, (topY + base) / 2, 0]} castShadow />
              <mesh material={cl(paint)} geometry={UNIT.bevel} scale={[0.62, 0.46, 0.38]} position={[0, topY + 0.22, 0]} castShadow />
              {[0, 1, 2, 3].map((i) => <mesh key={i} material={M.dark()} geometry={UNIT.box} scale={[0.5, 0.045, 0.005]} position={[0, topY + 0.08 + i * 0.09, 0.193]} />)}
              <mesh material={M.steel()} geometry={UNIT.cyl24} scale={[0.17, 0.2, 0.17]} position={[0, topY + 0.55, 0]} castShadow />
              <mesh material={M.steel()} geometry={UNIT.sphere} scale={[0.17, 0.08, 0.17]} position={[0, topY + 0.66, 0]} />
              {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} material={M.steel()} geometry={UNIT.cyl} scale={[0.012, 0.22, 0.012]} position={[0.2 * Math.cos(i * 1.047), topY + 0.55, 0.2 * Math.sin(i * 1.047)]} />)}
            </>}
          </group>
        );
      })}

      {/* bow planes, low on the bow, out of their recesses by bowPlanes */}
      {bowPlanes > 0.01 && [1, -1].map((s) => (
        <group key={s} position={[26.4, C - 0.95, 0]} rotation-x={s * Math.PI / 2}>
          <group position={[0, 2.62 - (1 - clamp01(bowPlanes)) * 1.55, 0]}>
            <mesh geometry={bowPlaneGeo} material={M.tile()} rotation-y={s * planes} castShadow receiveShadow />
          </group>
          <mesh geometry={UNIT.sphere} material={M.tile()} scale={[1.1, 0.3, 0.16]} position={[0, 2.85, 0]} />
        </group>
      ))}
      {/* the sail planes: thin tapered foils on each side of the sail's forward part, with root fairings */}
      {[1, -1].map((s) => {
        const yP = SC.sail.top - 1.55, xP = 12.9;
        const root = Math.abs(sailPt(yP, (SC.sail.le - 0.2 - xP) / SC.sail.chord, 1)[2]);
        return (
          <group key={`sp${s}`}>
            <group position={[xP, yP, 0]} rotation-x={s * Math.PI / 2}>
              <group position={[0, root - 0.08, 0]} rotation-y={s * planes}>
                <mesh geometry={sailPlaneGeo} material={M.tile()} castShadow receiveShadow />
              </group>
            </group>
            <mesh geometry={UNIT.sphere} material={M.tile()} scale={[1.25, 0.22, 0.18]} position={[xP - 0.05, yP, s * (root + 0.02)]} castShadow />
          </group>
        );
      })}
      {/* the cruciform stern: four fins with hinged control surfaces */}
      {[0, 1, 2, 3].map((q) => (
        <group key={q} position={[0, C, 0]} rotation-x={(q * Math.PI) / 2}>
          <group scale={[1, q === 0 ? 1.32 : q === 2 ? 0.94 : 1.06, 1]}>
            <mesh geometry={finGeo} material={M.tile()} castShadow receiveShadow />
            <group position={[-30.9, 0, 0]} rotation-y={(q % 2 ? -1 : 1) * planes}>
              <mesh geometry={flapGeo} material={M.tile()} castShadow receiveShadow />
            </group>
            {/* the hinge line: a dark gap with three hinge knuckles */}
            <mesh geometry={UNIT.box} material={M.dark()} scale={[0.05, 2.5, 0.33]} position={[-30.86, 2.05, 0]} />
            {[1.4, 2.2, 3.0].map((r) => <mesh key={r} geometry={UNIT.cyl} material={M.steel()} scale={[0.05, 0.16, 0.05]} position={[-30.86, r, 0.16]} />)}
          </group>
        </group>
      ))}
      {/* the propeller: hub cone and seven skewed blades */}
      <group position={[SC.tail + 0.02, C, 0]} rotation-x={prop}>
        <mesh geometry={hub} material={M.bronze()} rotation-z={Math.PI / 2} castShadow />
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation-x={(i * 2 * Math.PI) / 7}>
            <group position={[-0.45, 0, 0]} rotation-y={-(Math.PI / 2 - 0.5)}>
              <mesh geometry={blade} material={M.bronze()} castShadow />
            </group>
          </group>
        ))}
      </group>

      {/* the vents on top of the four tanks: trunk, grille, a flap that opens; spray while air escapes */}
      {VENTS.map((vx) => {
        const yt = topAt(vx);
        const y0 = C + innerR(vx) - 0.15, L = yt - y0;
        return (
          <group key={vx} position={[vx, yt, VENT_Z]}>
            {/* the vent pipe from the tank top up to its valve, flanged, with the valve body at the tank */}
            <mesh material={cl(M.steel())} geometry={UNIT.cyl} scale={[0.17, L, 0.17]} position={[0, -L / 2, 0]} />
            {[0.1, 0.45].map((f) => <mesh key={f} material={cl(M.steel())} geometry={UNIT.cyl24} scale={[0.25, 0.05, 0.25]} position={[0, -L * f, 0]} />)}
            <mesh material={cl(M.engine())} geometry={UNIT.bevel} scale={[0.5, 0.36, 0.44]} position={[0, -L + 0.1, 0]} />
            {/* the raised grating over the valve, and the flap that opens */}
            <mesh material={M.tile()} geometry={UNIT.bevel} scale={[1.0, 0.16, 0.66]} position={[0, 0.06, 0]} castShadow receiveShadow />
            {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} material={M.dark()} geometry={UNIT.box} scale={[0.07, 0.01, 0.5]} position={[-0.3 + i * 0.12, 0.145, 0]} />)}
            <group position={[0.42, 0.15, 0]} rotation-z={ventOpen}>
              <mesh material={M.tile()} geometry={UNIT.bevel} scale={[0.4, 0.05, 0.42]} position={[-0.2, 0.025, 0]} castShadow />
            </group>
            <mesh material={M.steel()} geometry={UNIT.cyl} scale={[0.03, 0.46, 0.03]} rotation-x={Math.PI / 2} position={[0.42, 0.16, 0]} />
            <mesh material={mat("redMark", () => std("#b3261e", 0.6, 0))} geometry={UNIT.box} scale={[1.08, 0.012, 0.04]} position={[0, 0.0, 0.35]} />
          </group>
        );
      })}
      <Inst geo={UNIT.sphere} material={M.spray()} xfs={spray} shadow={false} />
      <Inst geo={UNIT.sphere} material={M.mist()} xfs={mist} shadow={false} />
      <Inst geo={UNIT.sphere} material={M.bubble()} xfs={bubbles} shadow={false} />

      {/* the HP air bottles in the casing, their pipes into the tank tops, and the air when they blow */}
      <Inst geo={UNIT.bottle} material={cl(M.bottle())} xfs={inst.bottles} />
      <Inst geo={UNIT.cyl24} material={cl(M.bottleBand())} xfs={inst.bands} />
      <Inst geo={UNIT.cyl} material={cl(M.steel())} xfs={inst.valves} />
      {pipes.map((p, i) => <mesh key={i} geometry={p} material={cl(M.pipe())} castShadow />)}
      <Inst geo={UNIT.sphere} material={cl(M.air())} xfs={beads} shadow={false} />

      {/* the end tanks: the dished bulkheads, the divider and end plates, ring stiffeners, and the water */}
      <mesh geometry={dishFwd} material={cl(M.dish())} castShadow receiveShadow />
      <mesh geometry={dishAft} material={cl(M.dish())} castShadow receiveShadow />
      {[SC.foreSplit, SC.foreEnd, SC.aftSplit, SC.aftEnd].map((x) => (
        <mesh key={x} geometry={tankBulk} material={cl(M.dish())} position={[x, C, 0]} rotation-y={Math.PI / 2} scale={innerR(x) - 0.01} />
      ))}
      <Inst geo={UNIT.ring} material={cl(M.dish())} xfs={inst.tankRings} />
      {h > C - R + 0.1 && <>
        <mesh geometry={water.face} material={cl(M.waterFace())} renderOrder={3} />
        <mesh geometry={water.line} material={mat("waterLine", () => std("#f2fffb", 0.2, 0, { emissive: "#c8fff4", emissiveIntensity: 1.2, side: THREE.DoubleSide }))} renderOrder={5} />
        <mesh geometry={water.top} material={cl(M.waterTop())} renderOrder={4} />
      </>}

      {/* inside the pressure hull, dry: ring frames, decks, compartments (drawn only when cut) */}
      {showInside && <>
        <Inst geo={UNIT.ring} material={cl(M.grey())} xfs={inst.frames} />
        <mesh geometry={pressIn} material={cl(M.inside())} />
        <mesh material={cl(M.deck())} geometry={UNIT.box} scale={[SC.phFwd - SC.phAft - 0.3, 0.07, 2 * Math.sqrt(RIN * RIN - (SC.deck - C) ** 2) - 0.05]} position={[(SC.phFwd + SC.phAft) / 2, SC.deck - 0.035, 0]} receiveShadow />
        {[13.2, 2.1, -3.2].map((x) => <mesh key={x} geometry={bulkhead} material={cl(M.grey())} position={[x, C, 0]} rotation-y={Math.PI / 2} />)}
        <Inst geo={UNIT.box} material={cl(M.lamp())} xfs={inst.lamps} shadow={false} />
        <Inst geo={UNIT.cyl} material={cl(M.grey())} xfs={inst.cables} />
        <Inst geo={UNIT.bevel} material={cl(M.battery())} xfs={inst.cells} />
        <Inst geo={UNIT.box} material={cl(M.batteryTop())} xfs={inst.cellTops} />
        <Inst geo={UNIT.bevel} material={cl(M.console())} xfs={inst.consoles} />
        <Inst geo={UNIT.plane} material={cl(M.screen())} xfs={inst.screens} shadow={false} />
        <Inst geo={UNIT.bevel} material={cl(M.mattress())} xfs={inst.chairs} />
        <Inst geo={UNIT.cyl} material={cl(M.steel())} xfs={inst.posts} />
        <Inst geo={UNIT.box} material={cl(M.steel())} xfs={inst.bunks} />
        <Inst geo={UNIT.bevel} material={cl(M.mattress())} xfs={inst.mats} />
        <Inst geo={UNIT.plane} material={cl(M.curtain())} xfs={inst.curtains} shadow={false} />
        {/* the periscope tubes up through the sail, the conning ladder, the chart table */}
        {[13.5, 12.45].map((x, i) => (
          <group key={x}>
            <mesh material={cl(M.steel())} geometry={UNIT.cyl} scale={[i ? 0.17 : 0.12, sailTop - SC.deck - 1.0, i ? 0.17 : 0.12]} position={[x, (sailTop + SC.deck + 1.0) / 2, 0]} castShadow />
            <mesh material={cl(M.grey())} geometry={UNIT.bevel} scale={[0.36, 0.42, 0.34]} position={[x, SC.deck + 1.45, 0]} />
            <mesh material={cl(M.steel())} geometry={UNIT.cyl} scale={[0.03, 0.9, 0.03]} rotation-z={Math.PI / 2} position={[x, SC.deck + 1.35, 0]} />
          </group>
        ))}
        {[-0.28, 0.28].map((dx) => <mesh key={dx} material={cl(M.steel())} geometry={UNIT.cyl} scale={[0.03, C + R - SC.deck + 1.2, 0.03]} position={[10.6 + dx, (C + R + SC.deck + 1.2) / 2, -0.9]} />)}
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} material={cl(M.steel())} geometry={UNIT.cyl} scale={[0.02, 0.56, 0.02]} rotation-z={Math.PI / 2} position={[10.6, SC.deck + 0.3 + i * 0.36, -0.9]} />)}
        <mesh material={cl(M.steel())} geometry={UNIT.cyl24} scale={[0.5, 1.3, 0.5]} position={[10.6, C + R + 0.2, -0.9]} />
        <mesh material={cl(M.console())} geometry={UNIT.bevel} scale={[1.5, 0.9, 0.9]} position={[6.0, SC.deck + 0.45, 0.1]} />
        {/* the mess */}
        <mesh material={cl(M.console())} geometry={UNIT.bevel} scale={[2.4, 0.06, 0.9]} position={[-0.5, SC.deck + 0.75, -1.0]} />
        <mesh material={cl(M.mattress())} geometry={UNIT.bevel} scale={[2.4, 0.45, 0.42]} position={[-0.5, SC.deck + 0.22, -1.85]} />
        <mesh material={cl(M.mattress())} geometry={UNIT.bevel} scale={[2.4, 0.45, 0.42]} position={[-0.5, SC.deck + 0.22, -0.2]} />
        {/* the diesel generators and the main motor aft, the shaft through the aft tanks to the propeller */}
        {[-1.05, 0.2].map((zz) => <mesh key={zz} material={cl(M.engine())} geometry={UNIT.bevel} scale={[5.8, 1.25, 0.95]} position={[-8.2, SC.deck + 0.65, zz]} castShadow />)}
        <Inst geo={UNIT.bevel} material={cl(M.grey())} xfs={inst.heads} />
        <mesh material={cl(M.engine())} geometry={UNIT.cyl24} scale={[0.92, 2.3, 0.92]} rotation-z={Math.PI / 2} position={[-12.4, C + 0.05, 0]} castShadow />
        {/* the trim tanks under the deck, fore and aft, with their water and the line between them */}
        {[[19.6, trimF], [-12.2, trimA]].map(([x, lv]) => (
          <group key={x} position={[x!, 0, -0.45]}>
            <mesh material={cl(mat("trimBox", () => finish(std("#8b9298", 0.5, 0.5, { side: THREE.DoubleSide }), "metal")))} geometry={UNIT.bevel} scale={[1.9, 1.15, 1.7]} position={[0, 1.4, 0]} />
            <mesh material={cl(mat("trimWater", () => new THREE.MeshStandardMaterial({ color: "#1f7f78", roughness: 0.15, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })))} geometry={UNIT.box} scale={[1.82, 1.08 * lv!, 1.62]} position={[0, 0.865 + 0.54 * lv!, 0]} renderOrder={3} />
            {/* the lid with its bolted manhole, the pipe down to the trim line and its valve */}
            <mesh material={cl(M.grey())} geometry={UNIT.box} scale={[2.0, 0.04, 1.8]} position={[0, 1.995, 0]} />
            <mesh material={cl(M.steel())} geometry={UNIT.cyl24} scale={[0.3, 0.05, 0.3]} position={[0.3, 2.03, -0.2]} />
            <mesh material={cl(M.steel())} geometry={UNIT.ring} scale={[0.26, 0.26, 2]} rotation-x={Math.PI / 2} position={[0.3, 2.06, -0.2]} />
            <mesh material={cl(M.pipe())} geometry={UNIT.cyl} scale={[0.06, 0.25, 0.06]} position={[x! > 0 ? -0.75 : 0.75, 0.7, -0.17]} />
            <mesh material={cl(M.engine())} geometry={UNIT.bevel} scale={[0.26, 0.22, 0.22]} position={[x! > 0 ? -1.25 : 1.25, 0.62, -0.17]} />
            <mesh material={cl(mat("valveRed", () => finish(std("#b3261e", 0.5, 0.3), "paint")))} geometry={UNIT.ring} scale={[0.16, 0.16, 2.5]} rotation-x={Math.PI / 2} position={[x! > 0 ? -1.25 : 1.25, 0.83, -0.17]} />
          </group>
        ))}
        <mesh material={cl(M.pipe())} geometry={UNIT.cyl} scale={[0.06, 29.8, 0.06]} rotation-z={Math.PI / 2} position={[3.7, 0.62, -0.62]} />
        {/* the trim pump on the line */}
        <mesh material={cl(M.engine())} geometry={UNIT.cyl24} scale={[0.32, 0.7, 0.32]} rotation-z={Math.PI / 2} position={[13.6, 0.75, -0.62]} />
        <mesh material={cl(M.grey())} geometry={UNIT.bevel} scale={[0.5, 0.42, 0.46]} position={[14.2, 0.78, -0.62]} />
        <Inst geo={UNIT.sphere} material={cl(M.air())} xfs={trimFlow} shadow={false} />
        {lit > 0.01 && [17.2, 7.4, -1.2, -8.6].map((x) => <pointLight key={x} position={[x, C + 1.5, -0.4]} intensity={2.2 * lit} distance={9} decay={1.4} color="#ffe6c6" />)}
      </>}
      {/* the shaft (inside the aft tanks) */}
      <mesh material={cl(M.steel())} geometry={UNIT.cyl} scale={[0.14, SC.phAft - SC.tail, 0.14]} rotation-z={Math.PI / 2} position={[(SC.phAft + SC.tail) / 2, C, 0]} />
    </group>
  );
};

export default {};
