// An old bulk carrier on its last voyage to the Alang ship-breaking yard (first made for v-20261226-74): a handymax
// bulker about 192 m long and 32 m wide, light (high out of the water, a wide band of red antifouling showing). Its
// hull is lofted from real lines: a raked stem with flare, a round bulbous forefoot, a parallel middle body with a
// bilge radius, a long run aft that pinches into the sternpost, a transom stern over the propeller and rudder. On deck:
// a forecastle with its bulwark, foremast, two windlasses with anchor chains to the hawse pipes, mooring bitts; five
// hatches with coamings, stays and side-rolling covers; four deck cranes with stowed jibs on rests; handrails; at the
// stern the poop deck with the white accommodation block (six tiers, windows, bridge wings with lights, radar mast,
// satcom dome), the funnel with its band, a free-fall lifeboat on its ramp, liferafts, and an accommodation ladder
// with tyre fenders hung over the side. The hull wears its age: plate strakes and butt welds, the "hungry horse" dents
// between frames, rust streaks from every scupper and the hawse pipes, fouling at the old waterline, scrapes.
//
// `cutFrom` (0..1) cuts the ship away from the bow as the breakers do: what is left ends at a cut plane whose edge
// glows (`cutGlow`) and shows the shell plating in section, the double bottom, tank top, hopper and topside tanks, the
// deck, the hatch coaming, and behind them the web frames, the inner shell and the corrugated bulkheads of the holds.
// `wake` adds a bow wave and wash at the light waterline, `trim` pitches the bow up (degrees, about the stern) as it
// rides up the beach, `prop` turns the propeller (radians), `rust` adds more rust over the paint.
//
// Units: metres. x along the ship (bow toward +x, stern at -x), y up from the keel (y = 0), z across (port +z). Build
// at about 0.25 scale on the daylight stage. Pure function of its props: seeded rng only, no clocks, no figures typed.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the lines ----------------------------------------------------------------------------------------------------

export const AS = {
  /** the transom at deck and the stem at deck (x), the bulb's nose */
  stern: -95,
  bow: 95.2,
  nose: 96.8,
  /** beam, moulded depth to the main deck, the forecastle and poop deck height above it */
  B: 32,
  D: 17,
  fc: 2.8,
  /** where the forecastle starts and the poop deck ends (x) */
  fcFrom: 80.5,
  poopTo: -62,
  /** the light waterline on this last voyage, and the top of the red antifouling (the loaded waterline) */
  wl: 7.2,
  af: 10.2,
  /** the hold's tank top height, the hatch half-width, the coaming height */
  tankTop: 1.9,
  hatchHalf: 9,
  coaming: 1.8,
  /** the hatches: centre x and length; the cranes' x (between them) */
  hatches: [[69, 17], [44, 19], [19, 19], [-6, 19], [-31, 19]] as [number, number][],
  cranes: [56.5, 31.5, 6.5, -18.5],
  /** transverse bulkheads (x): the engine room, the holds, the collision bulkhead */
  bulkheads: [-43, -18.5, 6.5, 31.5, 56.5, 79.5],
  /** the accommodation block (x0..x1, half-width), the funnel's centre x */
  house: { x0: -85, x1: -66, half: 13, tier: 2.8, tiers: 5 },
  funnelX: -85.7,
  /** propeller centre and radius, rudder */
  propX: -89.6,
  propY: 3.6,
  propR: 3.2,
  /** the hawse pipes on the hull (x, y) */
  hawse: [86.6, 15.2] as [number, number],
};
const TOP = AS.D + AS.fc;
/** the poop / forecastle deck height */
export const AS_TOP = TOP;
/** the ship's length (x, stern of the rudder to the bulb), height (keel to the radar mast top) and beam */
export const AS_SIZE: V3 = [AS.nose + 96.2, 45.5, AS.B];
/** the x of the size box's middle */
export const AS_MID_X = (AS.nose - 96.2) / 2;

const BULB = { yc: 4.4, b: 3.9, c: 3.3, a: 6 };

function stemX0(y: number): number {
  const foot = 5.2 * Math.pow(1 - clamp01(y / 3.2), 2);
  return 89.6 - foot + 5.6 * Math.pow(clamp01(y / TOP), 1.25);
}
function bulbV(y: number): number { const q = (y - BULB.yc) / BULB.b; return q * q < 1 ? Math.sqrt(1 - q * q) : 0; }
/** the forward end of the hull at height y (the raked stem, or the bulb's nose) */
export function stemX(y: number): number {
  const v = bulbV(y);
  return Math.max(stemX0(y), v > 0 ? AS.nose - BULB.a * (1 - v) : -1e9);
}
/** the aft end of the hull at height y: the sternpost low down, the transom above the counter */
export function sternX(y: number): number {
  return -88 - 7 * sstep(8, 13, y) - 0.06 * Math.max(0, y - 13);
}
function secW(y: number): number {
  const R = 2.4, h = AS.B / 2;
  return y < R ? h - R + Math.sqrt(Math.max(0, R * R - (R - y) * (R - y))) : h;
}
function bulbW(x: number, y: number): number {
  const v = bulbV(y);
  if (v <= 0) return 0;
  const d = AS.nose - x;
  if (d <= 0) return 0;
  const k = d < BULB.a ? (BULB.a - d) / BULB.a : 0;
  const s = v * v - k * k;
  return s > 0 ? BULB.c * Math.sqrt(s) : 0;
}
/** the hull's half-breadth at x, height y (outside of plating); 0 outside the hull */
export function hullW(x: number, y: number): number {
  const deckK = sstep(9, 19, y), lowK = 1 - sstep(0, 5, y);
  const d = stemX0(y) - x;
  const Le = 34 - 6 * deckK + 12 * lowK;
  const fE = d <= 0 ? 0 : Math.pow(1 - Math.pow(1 - clamp01(d / Le), 2), 0.85 - 0.3 * deckK);
  const e = x - sternX(y);
  const La = 9 + 34 * (1 - sstep(6, 14, y));
  const w0 = 0.8 * sstep(9, 14, y);
  const fA = e < -1e-6 ? 0 : w0 + (1 - w0) * Math.pow(1 - Math.pow(1 - clamp01(e / La), 2), 0.75);
  let w = Math.max(secW(y) * fE * fA, bulbW(x, y));
  // the skeg / sternpost keeps a plate thickness
  if (x < -80 && y < 11 && e >= -1e-6 && w < 0.32) w = 0.32;
  return w;
}
/** where the cut plane stands for `cutFrom` 0..1 (0: whole ship; 1: cut back to the engine-room bulkhead) */
export const cutX = (cutFrom: number) => (cutFrom <= 1e-4 ? 1000 : lerp(AS.nose + 0.5, AS.bulkheads[0]! + 0.5, clamp01(cutFrom)));
/** the deck height (top of the hull) at x */
export const deckAt = (x: number) => (x > AS.fcFrom || x < AS.poopTo ? TOP : AS.D);

// ---- materials and textures -----------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (color: string, rough = 0.6, metal = 0.2, extra: THREE.MeshStandardMaterialParameters = {}) =>
  finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  texCache.set(key, t);
  return t;
}
const R = (k: string) => random(`as-${k}`);

// the hull's canvas maps x -97..97 across, keel (bottom) to the poop deck height (top)
const HX0 = -97, HL = 194;
function streak(g: CanvasRenderingContext2D, x: number, y: number, w: number, len: number, col: string, a: number) {
  const gr = g.createLinearGradient(x, y, x, y + len);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.35, `rgba(${col},${a * 0.7})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w * 0.6, y + len); g.lineTo(x + w * 0.3, y + len); g.closePath(); g.fill();
}
function blotch(g: CanvasRenderingContext2D, x: number, y: number, r: number, inner: string, outer: string) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, inner); gr.addColorStop(0.5, outer); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}

function hullTex(): THREE.CanvasTexture {
  const W = 4096, H = 640;
  const X = (x: number) => ((x - HX0) / HL) * W;
  const Y = (y: number) => (1 - y / TOP) * H;
  const t = canvasTex("as-hull", W, H, (g) => {
    // faded navy topsides, red antifouling below the loaded waterline
    g.fillStyle = "#2b3644"; g.fillRect(0, 0, W, Y(AS.af));
    g.fillStyle = "#8a3426"; g.fillRect(0, Y(AS.af), W, H - Y(AS.af));
    // sun-faded and touched-up patches of paint
    for (let i = 0; i < 260; i++) {
      const x = R(`fp${i}`) * W, y = R(`fq${i}`) * Y(AS.af);
      g.fillStyle = R(`fk${i}`) > 0.55 ? `rgba(120,135,150,${0.05 + R(`fa${i}`) * 0.08})` : `rgba(10,14,20,${0.12 + R(`fb${i}`) * 0.16})`;
      g.fillRect(x, y, 30 + R(`fw${i}`) * 160, 10 + R(`fh${i}`) * 60);
    }
    for (let i = 0; i < 220; i++) {
      const x = R(`ap${i}`) * W, y = Y(AS.af) + R(`aq${i}`) * (H - Y(AS.af));
      g.fillStyle = R(`ak${i}`) > 0.5 ? `rgba(190,90,70,${0.08 + R(`aa${i}`) * 0.1})` : `rgba(60,20,16,${0.1 + R(`ab${i}`) * 0.14})`;
      g.fillRect(x, y, 20 + R(`aw${i}`) * 120, 6 + R(`ah${i}`) * 30);
    }
    // the hungry-horse dents between frames (every 0.8 m): soft light and dark bands on the topsides
    const fpx = (0.8 / HL) * W;
    for (let i = 0; i < W / fpx; i++) {
      const x = i * fpx;
      const gr = g.createLinearGradient(x, 0, x + fpx, 0);
      gr.addColorStop(0, "rgba(0,0,0,0.10)"); gr.addColorStop(0.5, "rgba(255,255,255,0.035)"); gr.addColorStop(1, "rgba(0,0,0,0.10)");
      g.fillStyle = gr; g.fillRect(x, Y(TOP - 0.3), fpx, Y(AS.wl) - Y(TOP - 0.3));
    }
    // fouling at the old waterline: the band the sea covered when it was loaded
    const fo = g.createLinearGradient(0, Y(AS.af + 0.3), 0, Y(AS.wl - 0.4));
    fo.addColorStop(0, "rgba(70,78,40,0)"); fo.addColorStop(0.25, "rgba(70,78,40,0.55)"); fo.addColorStop(0.8, "rgba(54,60,34,0.5)"); fo.addColorStop(1, "rgba(54,60,34,0)");
    g.fillStyle = fo; g.fillRect(0, Y(AS.af + 0.3), W, Y(AS.wl - 0.4) - Y(AS.af + 0.3));
    for (let i = 0; i < 5000; i++) {
      const x = R(`bn${i}`) * W, y = Y(AS.af) + R(`bm${i}`) * (Y(AS.wl - 1) - Y(AS.af));
      g.fillStyle = R(`bk${i}`) > 0.5 ? "rgba(210,205,180,0.35)" : "rgba(30,34,20,0.4)";
      g.fillRect(x, y, 1 + R(`bw${i}`) * 3, 1 + R(`bh${i}`) * 2);
    }
    // plate strakes and staggered butts, each a weld bead: a dark groove with a light lip
    const strakes = [2.4, 4.8, 7.4, 10.0, 12.6, 15.0, 17.0];
    const weld = (x0: number, y0: number, x1: number, y1: number) => {
      g.strokeStyle = "rgba(8,8,10,0.45)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = "rgba(255,240,225,0.12)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 1, y0 + 1.5); g.lineTo(x1 + 1, y1 + 1.5); g.stroke();
    };
    for (const s of strakes) weld(0, Y(s), W, Y(s));
    strakes.forEach((s, j) => {
      const lo = j === 0 ? 0 : strakes[j - 1]!;
      for (let x = HX0 + ((j * 4.3) % 12); x < HX0 + HL; x += 12) weld(X(x), Y(s), X(x), Y(lo));
      if (j === strakes.length - 1) for (let x = HX0 + 6; x < HX0 + HL; x += 12) weld(X(x), Y(TOP), X(x), Y(s));
    });
    // rust weeping from the deck-edge scuppers and from butts, long streaks down the topsides
    for (let i = 0; i < 70; i++) {
      const x = X(HX0 + 4 + i * 2.75 + R(`sx${i}`) * 1.5);
      const top = R(`st${i}`) > 0.5 ? Y(AS.D - 0.4) : Y(TOP - 0.5);
      streak(g, x, top, 3 + R(`sw${i}`) * 7, (2.5 + R(`sl${i}`) * 7) * (H / TOP), "150,72,32", 0.45 + R(`sa${i}`) * 0.35);
      if (R(`sb${i}`) > 0.5) streak(g, x + 8, top + 6, 2, (1 + R(`sm${i}`) * 3) * (H / TOP), "190,100,45", 0.5);
    }
    for (let i = 0; i < 160; i++) {
      const x = R(`rx${i}`) * W, y = Y(TOP) + R(`ry${i}`) * (Y(AS.wl) - Y(TOP));
      streak(g, x, y, 1.5 + R(`rw${i}`) * 3, (0.6 + R(`rl${i}`) * 2.2) * (H / TOP), "140,66,30", 0.35 + R(`ra${i}`) * 0.3);
    }
    // rust patches and chipped paint, thick near the waterline and along the boot-top
    for (let i = 0; i < 220; i++) {
      const x = R(`px${i}`) * W, y = R(`pk${i}`) > 0.4 ? Y(AS.af + (R(`py${i}`) - 0.3) * 2.2) : R(`pz${i}`) * H;
      const r = 3 + R(`pr${i}`) * 14;
      blotch(g, x, y, r, "rgba(170,86,36,0.85)", "rgba(110,50,24,0.45)");
    }
    // tug and fender scrapes along the side
    for (let i = 0; i < 40; i++) {
      const x = X(-60 + R(`tx${i}`) * 130), y = Y(9 + R(`ty${i}`) * 6);
      g.strokeStyle = `rgba(150,140,128,${0.25 + R(`ta${i}`) * 0.25})`; g.lineWidth = 1 + R(`tw${i}`) * 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + R(`tl${i}`) * 140, y + (R(`td${i}`) - 0.5) * 20); g.stroke();
      g.strokeStyle = "rgba(160,80,36,0.4)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x + 4, y + 2); g.lineTo(x + 20 + R(`tm${i}`) * 80, y + 3); g.stroke();
    }
    // heavy rust tears from the hawse pipes, down to the bulb
    const hx = X(AS.hawse[0]), hy = Y(AS.hawse[1]);
    for (let i = 0; i < 6; i++) streak(g, hx - 24 + i * 9 + R(`hw${i}`) * 4, hy + 10, 6 + R(`hv${i}`) * 6, (5 + R(`hl${i}`) * 5) * (H / TOP), "160,74,30", 0.75);
    blotch(g, hx, hy + 8, 34, "rgba(150,70,30,0.8)", "rgba(110,50,24,0.4)");
    // draft mark ladders (bars only) at bow, midship and stern, and the load-line ring amidships
    g.fillStyle = "rgba(235,232,220,0.9)";
    for (const mx of [84, 2, -84]) {
      for (let d = 1; d < 12; d += 0.5) g.fillRect(X(mx), Y(d) - 2, d % 1 === 0 ? 22 : 12, 4);
    }
    g.strokeStyle = "rgba(235,232,220,0.9)"; g.lineWidth = 4;
    g.beginPath(); g.arc(X(6), Y(12.2), 14, 0, Math.PI * 2); g.stroke();
    g.fillRect(X(6) - 22, Y(12.2) - 2, 44, 4);
    g.fillRect(X(6) - 26, Y(13.2) - 2, 52, 4);
    for (let k = 0; k < 4; k++) g.fillRect(X(7.6), Y(12.0 + k * 0.35) - 2, 26, 4);
    g.fillRect(X(7.55), Y(13.2), 4, Y(12.0) - Y(13.2));
    // the bulbous-bow warning mark and bow-thruster ring near the stem, white
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(X(89.2), Y(13.0), 18, 26, 0, Math.PI * 0.5, Math.PI * 1.5, true); g.stroke();
    g.beginPath(); g.moveTo(X(89.2), Y(13.0) - 26); g.lineTo(X(89.2) - 26, Y(13.0) - 26); g.moveTo(X(89.2), Y(13.0) + 26); g.lineTo(X(89.2) - 26, Y(13.0) + 26); g.stroke();
    g.beginPath(); g.arc(X(80), Y(13.0), 24, 0, Math.PI * 2); g.moveTo(X(80) - 34, Y(13.0)); g.lineTo(X(80) + 34, Y(13.0)); g.stroke();
    // grime toward the keel
    const lo = g.createLinearGradient(0, Y(4), 0, H);
    lo.addColorStop(0, "rgba(30,14,10,0)"); lo.addColorStop(1, "rgba(30,14,10,0.45)");
    g.fillStyle = lo; g.fillRect(0, Y(4), W, H - Y(4));
  });
  return t;
}

/** more rust over the paint (an overlay whose opacity is the `rust` prop) */
function rustTex(): THREE.CanvasTexture {
  const W = 2048, H = 320;
  return canvasTex("as-rust", W, H, (g) => {
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < 700; i++) {
      const x = R(`ox${i}`) * W, y = R(`oy${i}`) * H;
      blotch(g, x, y, 2 + R(`or${i}`) * 16, "rgba(158,74,30,0.9)", "rgba(110,52,26,0.5)");
    }
    for (let i = 0; i < 260; i++) streak(g, R(`ux${i}`) * W, R(`uy${i}`) * H * 0.6, 1 + R(`uw${i}`) * 4, 20 + R(`ul${i}`) * 90, "150,70,30", 0.6);
  });
}

function deckTex(): THREE.CanvasTexture {
  const W = 2048, H = 512; // x across W (stern 0 .. bow W), z across H
  return canvasTex("as-deck", W, H, (g) => {
    g.fillStyle = "#7a3b2c"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = R(`dk${i}`) > 0.5 ? `rgba(200,150,120,${0.05 + R(`da${i}`) * 0.08})` : `rgba(30,14,10,${0.08 + R(`db${i}`) * 0.12})`;
      g.fillRect(R(`dx${i}`) * W, R(`dy${i}`) * H, 1 + R(`dw${i}`) * 6, 1 + R(`dh${i}`) * 3);
    }
    // plate seams (10 m by 2.4 m plates)
    g.strokeStyle = "rgba(25,12,8,0.45)"; g.lineWidth = 2;
    for (let x = 0; x < W; x += (10 / HL) * W) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += (2.4 / 32) * H) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // rust, stains and worn walkways
    for (let i = 0; i < 260; i++) blotch(g, R(`rx${i}`) * W, R(`ry${i}`) * H, 4 + R(`rr${i}`) * 20, "rgba(170,84,36,0.7)", "rgba(80,34,20,0.35)");
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(20,18,16,${0.12 + R(`gk${i}`) * 0.15})`;
      g.beginPath(); g.ellipse(R(`gx${i}`) * W, R(`gy${i}`) * H, 10 + R(`gw${i}`) * 40, 5 + R(`gh${i}`) * 16, R(`ga${i}`) * 3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "rgba(160,150,120,0.16)";
    g.fillRect(0, H * 0.06, W, H * 0.05); g.fillRect(0, H * 0.89, W, H * 0.05);
  });
}

function whiteTex(): THREE.CanvasTexture {
  return canvasTex("as-white", 512, 512, (g) => {
    g.fillStyle = "#e6e2d8"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = `rgba(${R(`wk${i}`) > 0.5 ? "120,110,96" : "255,255,255"},${0.04 + R(`wa${i}`) * 0.06})`;
      g.fillRect(R(`wx${i}`) * 512, R(`wy${i}`) * 512, 20 + R(`ww${i}`) * 80, 10 + R(`wh${i}`) * 40);
    }
    for (let i = 0; i < 90; i++) streak(g, R(`vx${i}`) * 512, R(`vy${i}`) * 400, 1 + R(`vw${i}`) * 3, 30 + R(`vl${i}`) * 140, R(`vc${i}`) > 0.6 ? "150,80,40" : "90,84,74", 0.25 + R(`va${i}`) * 0.25);
    g.strokeStyle = "rgba(90,84,74,0.25)"; g.lineWidth = 2;
    for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  });
}

function corrTex(): THREE.CanvasTexture {
  return canvasTex("as-corr", 128, 64, (g) => {
    const gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, "#5f5650"); gr.addColorStop(0.25, "#a08e80"); gr.addColorStop(0.5, "#7d6e64"); gr.addColorStop(0.75, "#4a423c"); gr.addColorStop(1, "#5f5650");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 60; i++) blotch(g, R(`cx${i}`) * 128, R(`cy${i}`) * 64, 2 + R(`cr${i}`) * 6, "rgba(150,72,32,0.6)", "rgba(100,50,26,0.3)");
  }, [1 / 1.6, 1 / 4]);
}

function foamTex(): THREE.CanvasTexture {
  return canvasTex("as-foam", 512, 128, (g) => {
    g.clearRect(0, 0, 512, 128);
    for (let i = 0; i < 1600; i++) {
      const y = R(`fy${i}`) * 128, edge = 1 - y / 128;
      g.fillStyle = `rgba(255,255,255,${(0.15 + R(`fa${i}`) * 0.5) * edge})`;
      g.beginPath(); g.ellipse(R(`fx${i}`) * 512, y, 2 + R(`fw${i}`) * 10, 1 + R(`fh${i}`) * 3, 0, 0, Math.PI * 2); g.fill();
    }
  });
}

const M = {
  hull: () => mat("hull", () => { const m = std("#ffffff", 0.72, 0.25, { map: hullTex() }); return m; }),
  transom: () => mat("transom", () => std("#2b3644", 0.7, 0.25, { side: THREE.DoubleSide })),
  inner: () => mat("inner", () => std("#8c5a3e", 0.9, 0.15, { side: THREE.BackSide })),
  rust: () => mat("rust", () => new THREE.MeshStandardMaterial({ map: rustTex(), transparent: true, depthWrite: false, roughness: 0.95, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })),
  deck: () => mat("deck", () => std("#ffffff", 0.85, 0.15, { map: deckTex(), side: THREE.DoubleSide })),
  deckRed: () => mat("deckred", () => std("#7a3b2c", 0.8, 0.2)),
  bulwark: () => mat("bulwark", () => std("#2b3644", 0.7, 0.25, { side: THREE.DoubleSide })),
  hatch: () => mat("hatch", () => std("#6b7766", 0.7, 0.3)),
  hatchRib: () => mat("hatchrib", () => std("#5d6858", 0.7, 0.3)),
  white: () => mat("white", () => std("#ffffff", 0.6, 0.1, { map: whiteTex() })),
  whiteDS: () => mat("whiteds", () => std("#ddd8cc", 0.6, 0.15, { side: THREE.DoubleSide })),
  whitePlain: () => mat("whiteplain", () => std("#e2ded4", 0.6, 0.15)),
  glass: () => mat("glass", () => std("#1b2936", 0.06, 0.75)),
  frame: () => mat("frame", () => std("#c9c6bd", 0.5, 0.4)),
  crane: () => mat("crane", () => std("#c99a3c", 0.55, 0.25)),
  craneDark: () => mat("cranedark", () => std("#8b6a2a", 0.6, 0.3)),
  funnel: () => mat("funnel", () => std("#d8d1bd", 0.55, 0.15)),
  band: () => mat("band", () => std("#244a86", 0.5, 0.2)),
  black: () => mat("black", () => std("#1d1e20", 0.6, 0.4)),
  bronze: () => mat("bronze", () => std("#b38a4c", 0.32, 1)),
  anchor: () => mat("anchor", () => std("#26272a", 0.55, 0.5)),
  chain: () => mat("chain", () => std("#4b3a2f", 0.6, 0.7)),
  rubber: () => mat("rubber", () => finish(new THREE.MeshStandardMaterial({ color: "#1b1b1c", roughness: 0.92, metalness: 0 }), "rubber")),
  rope: () => mat("rope", () => std("#b9a77f", 0.9, 0)),
  orange: () => mat("orange", () => std("#e0641e", 0.45, 0.05)),
  machine: () => mat("machine", () => std("#3f5d70", 0.55, 0.4)),
  steel: () => mat("steel", () => std("#8e9296", 0.45, 0.8)),
  alu: () => mat("alu", () => std("#b7bcc0", 0.4, 0.8)),
  red: () => mat("redaf", () => std("#8a3426", 0.75, 0.15)),
  primer: () => mat("primer", () => std("#8c5a3e", 0.85, 0.2, { side: THREE.DoubleSide })),
  tanktop: () => mat("tanktop", () => std("#76685c", 0.85, 0.25, { side: THREE.DoubleSide })),
  bulkhead: () => mat("bulkhead", () => std("#ffffff", 0.8, 0.3, { map: corrTex(), side: THREE.DoubleSide })),
  section: () => mat("section", () => std("#6e4a36", 0.55, 0.6, { side: THREE.DoubleSide })),
  navRed: () => mat("navred", () => new THREE.MeshBasicMaterial({ color: "#ff3020", toneMapped: false })),
  navGreen: () => mat("navgreen", () => new THREE.MeshBasicMaterial({ color: "#30ff70", toneMapped: false })),
  navWhite: () => mat("navwhite", () => new THREE.MeshBasicMaterial({ color: "#fff6dc", toneMapped: false })),
  foam: () => mat("foam", () => new THREE.MeshBasicMaterial({ map: foamTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide })),
};
function hot(k: number): THREE.Material {
  const s = Math.round(clamp01(k) * 10) / 10;
  return mat(`hot${s}`, () => new THREE.MeshStandardMaterial({ color: "#5a3424", roughness: 0.5, metalness: 0.6, emissive: "#ff5a14", emissiveIntensity: 2.6 * s, side: THREE.DoubleSide }));
}

// ---- geometry ---------------------------------------------------------------------------------------------------------

/** girth heights at a station whose top is `top`: dense in the bilge and at the bulb */
function girthYs(top: number): number[] {
  const n = 58, ys: number[] = [];
  for (let j = 0; j <= n; j++) ys.push(top * Math.pow(j / n, 1.45));
  return ys;
}
/** the station x-positions (at deck height), dense at the ends and at the deck steps */
function stationsXm(): number[] {
  const xs = new Set<number>();
  const xa = sternX(AS.D), xb = stemX(AS.D);
  for (let i = 0; i <= 110; i++) xs.add(lerp(xa, xb, i / 110));
  for (let i = 0; i <= 24; i++) { xs.add(lerp(xa, xa + 12, i / 24)); xs.add(lerp(xb - 16, xb, Math.pow(i / 24, 0.7))); }
  for (const s of [AS.fcFrom, AS.poopTo]) for (const d of [-0.9, -0.6, -0.3, 0, 0.3]) xs.add(s + d);
  return [...xs].filter((x) => x >= xa && x <= xb).sort((a, b) => a - b);
}
const stationTop = (xm: number) => AS.D + AS.fc * sstep(AS.fcFrom - 0.6, AS.fcFrom, xm) + AS.fc * (1 - sstep(AS.poopTo, AS.poopTo + 0.6, xm));

/** the lofted shell (outside), its transom cap */
function buildHull(): { shell: THREE.BufferGeometry; transom: THREE.BufferGeometry } {
  const xms = stationsXm();
  const xa = sternX(AS.D), xb = stemX(AS.D);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = girthYs(TOP).length - 1;
  const ring = 2 * n + 1;
  const tp: number[] = [], tidx: number[] = [];
  xms.forEach((xm, i) => {
    const s = (xm - xa) / (xb - xa);
    const ys = girthYs(stationTop(xm));
    const pt = (y: number, side: number) => {
      const x = lerp(sternX(y), stemX(y), s);
      const z = hullW(x, y) * side;
      pos.push(x, y, z); uv.push((x - HX0) / HL, y / TOP);
    };
    for (let j = n; j >= 1; j--) pt(ys[j]!, 1);
    { const x = lerp(sternX(0), stemX(0), s); pos.push(x, 0, 0); uv.push((x - HX0) / HL, 0); }
    for (let j = 1; j <= n; j++) pt(ys[j]!, -1);
    if (i > 0) {
      const a0 = (i - 1) * ring, b0 = i * ring;
      for (let k = 0; k < ring - 1; k++) {
        const a = a0 + k, b = b0 + k, c = a0 + k + 1, d = b0 + k + 1;
        idx.push(a, c, b, c, d, b);
      }
    }
    if (i === 0) {
      // transom: each girth point to the centreline at its own height
      for (let j = n; j >= 0; j--) {
        const y = ys[j]!, x = lerp(sternX(y), stemX(y), s), z = hullW(x, y);
        tp.push(x, y, z, x, y, -z);
      }
      for (let k = 0; k < n; k++) { const a = k * 2, b = a + 1, c = a + 2, d = a + 3; tidx.push(a, b, c, b, d, c); }
    }
  });
  const shell = new THREE.BufferGeometry();
  shell.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  shell.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  shell.setIndex(idx);
  shell.computeVertexNormals();
  const transom = new THREE.BufferGeometry();
  transom.setAttribute("position", new THREE.Float32BufferAttribute(tp, 3));
  transom.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((tp.length / 3) * 2).fill(0), 2));
  transom.setIndex(tidx);
  transom.computeVertexNormals();
  return { shell, transom };
}

/** a deck plate at height y between x0 and x1 following the hull edge (inset), with rectangular holes */
function deckGeo(y: number, x0: number, x1: number, holes: [number, number, number, number][] = [], inset = 0.05): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const N = 60;
  const xs = Array.from({ length: N + 1 }, (_, i) => lerp(x0, x1, i / N));
  xs.forEach((x, i) => { const w = Math.max(0.01, hullW(x, y - 0.01) - inset); if (i === 0) s.moveTo(x, -w); else s.lineTo(x, -w); });
  for (let i = N; i >= 0; i--) { const x = xs[i]!; s.lineTo(x, Math.max(0.01, hullW(x, y - 0.01) - inset)); }
  s.closePath();
  for (const [ha, hb, za, zb] of holes) { const h = new THREE.Path(); h.moveTo(ha, za); h.lineTo(ha, zb); h.lineTo(hb, zb); h.lineTo(hb, za); h.closePath(); s.holes.push(h); }
  const g = new THREE.ShapeGeometry(s, 4);
  // shape (x, sy) → world (x, y, z = sy) after a +90° turn about x maps sy to z... keep it explicit:
  const p = g.attributes.position!;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getY(i);
    p.setXYZ(i, x, y, z);
    uv[i * 2] = (x - HX0) / HL; uv[i * 2 + 1] = 0.5 + z / 32;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  // ShapeGeometry faced +z; after moving y into z it faces -y: flip the winding so it faces up
  const ix = g.index!;
  for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, a); }
  g.computeVertexNormals();
  return g;
}

/** a vertical plate across the hull at x from y0 to y1 (a bulkhead, a deck front), the hull's section shape */
function sectionPlate(x: number, y0: number, y1: number, inset = 0.03): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const N = 40;
  const ys = Array.from({ length: N + 1 }, (_, i) => lerp(y0, y1, i / N));
  s.moveTo(0, y0);
  ys.forEach((y) => s.lineTo(Math.max(0, hullW(x, y) - inset), y));
  for (let i = N; i >= 0; i--) { const y = ys[i]!; s.lineTo(-Math.max(0, hullW(x, y) - inset), y); }
  s.closePath();
  const g = new THREE.ShapeGeometry(s, 2);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) { const z = p.getX(i), y = p.getY(i); p.setXYZ(i, x, y, z); }
  g.computeVertexNormals();
  return g;
}

/** a strip along a 2D (z, y) polyline in the plane x, offset inward by thickness t (the cut face's plate sections) */
function polyStrip(x: number, pts: [number, number][], t: number, out: { p: number[]; i: number[] }) {
  const base = out.p.length / 3;
  for (let k = 0; k < pts.length; k++) {
    const a = pts[Math.max(0, k - 1)]!, b = pts[Math.min(pts.length - 1, k + 1)]!;
    const dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy) || 1;
    const nz = -dy / l, ny = dz / l;
    const p = pts[k]!;
    out.p.push(x, p[1], p[0], x, p[1] + ny * t, p[0] + nz * t);
  }
  for (let k = 0; k < pts.length - 1; k++) { const a = base + k * 2; out.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
}
function stripGeo(out: { p: number[]; i: number[] }): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(out.p, 3));
  g.setIndex(out.i);
  g.computeVertexNormals();
  return g;
}

/** the hull section at x as runs of port-side points (z, y) from the top down (a run touching the keel ends at z 0) */
function sectionRuns(x: number, top: number): [number, number][][] {
  const runs: [number, number][][] = [];
  let cur: [number, number][] = [];
  const N = 90;
  for (let j = N; j >= 0; j--) {
    const y = top * Math.pow(j / N, 1.3);
    const w = hullW(x, y);
    if (w > 0.05) cur.push([w, y]);
    else if (cur.length) { runs.push(cur); cur = []; }
  }
  if (cur.length) { cur.push([0, 0]); runs.push(cur); }
  return runs;
}
const mirror = (run: [number, number][]): [number, number][] => [...run, ...[...run].reverse().slice(run[run.length - 1]![0] < 0.01 ? 1 : 0).map(([z, y]) => [-z, y] as [number, number])];

/** the interior's plates in (z, y) at x: tank top, hoppers, topside tanks, centre girder (hold region only) */
function innerPlates(x: number): [number, number][][] {
  const T = AS.tankTop, D = AS.D;
  const wT = hullW(x, T), w7 = hullW(x, 7.2), wS = hullW(x, D - 5.6), wD = hullW(x, D - 0.05);
  const zh = Math.min(wT * 0.62, wT - 1);
  const zt = Math.min(AS.hatchHalf, wD - 1.2);
  const out: [number, number][][] = [[[-zh, T], [zh, T]], [[0, 0.05], [0, T]]];
  for (const s of [1, -1]) {
    out.push([[zh * s, T], [(w7 - 0.05) * s, 7.2]]);
    out.push([[(wS - 0.05) * s, D - 5.6], [zt * s, D - 0.05]]);
  }
  return out;
}

/** web frames along the holds and the fore peak, merged into one mesh: a band inside the shell on each frame */
function buildFrames(): THREE.BufferGeometry {
  const out = { p: [] as number[], i: [] as number[] };
  const xs: number[] = [];
  for (let x = AS.bulkheads[0]! + 1.6; x < AS.bulkheads[5]!; x += 3.2) xs.push(x);
  for (let x = AS.bulkheads[5]! + 2.4; x < 94; x += 2.4) xs.push(x);
  for (const x of xs) {
    const top = x > AS.fcFrom ? TOP : AS.D;
    for (const run of sectionRuns(x, top)) {
      const full = mirror(run);
      const base = out.p.length / 3;
      for (const [z, y] of full) {
        const zi = Math.sign(z) * Math.max(0, Math.abs(z) - 0.85), yi = y < AS.tankTop ? AS.tankTop : y;
        out.p.push(x, y, z * 0.995, x, yi, zi);
      }
      for (let k = 0; k < full.length - 1; k++) { const a = base + k * 2; out.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  return stripGeo(out);
}

/** a plate lofted along x from a (z, y) polyline that depends on x */
function loftPlates(xs: number[], at: (x: number) => [number, number][][]): THREE.BufferGeometry {
  const first = at(xs[0]!);
  const pos: number[] = [], idx: number[] = [];
  let base = 0;
  first.forEach((_, pi) => {
    const n = first[pi]!.length;
    xs.forEach((x, i) => {
      const pl = at(x)[pi]!;
      for (const [z, y] of pl) pos.push(x, y, z);
      if (i > 0) for (let k = 0; k < n - 1; k++) { const a = base + (i - 1) * n + k, b = base + i * n + k; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    });
    base += xs.length * n;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** propeller blade: a skewed, rounded blade outline, thin */
function bladeGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const r0 = 0.55, r1 = AS.propR, N = 24;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const r = lerp(r0, r1, i / N), u = (r - r0) / (r1 - r0);
    const c = 0.5 + 1.75 * Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 0.62 + 0.18)), 0.8) * (1 - Math.pow(u, 6));
    const skew = 0.55 * u * u;
    pts.push([r, skew + c / 2]);
  }
  s.moveTo(r0, -0.8);
  pts.forEach(([r, c]) => s.lineTo(r, c));
  for (let i = N; i >= 0; i--) {
    const r = lerp(r0, r1, i / N), u = (r - r0) / (r1 - r0);
    const c = 0.5 + 1.75 * Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 0.62 + 0.18)), 0.8) * (1 - Math.pow(u, 6));
    s.lineTo(r, 0.55 * u * u - c / 2);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 12 });
  g.translate(0, 0, -0.04);
  g.computeVertexNormals();
  return g;
}

/** a foil section (rudder) extruded up: chord along -x from the leading edge at 0 */
function rudderGeo(chord: number, thick: number, h: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const N = 24;
  const half = (u: number) => 5 * thick * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4);
  s.moveTo(0, 0);
  for (let i = 1; i <= N; i++) { const u = i / N; s.lineTo(-u * chord, half(u) * chord); }
  for (let i = N; i >= 0; i--) { const u = i / N; s.lineTo(-u * chord, -half(u) * chord); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); // extrude along +y; shape y → -z (symmetric)
  g.computeVertexNormals();
  return g;
}

/** the funnel: a rounded-rectangle tube, raked aft */
function funnelGeo(lx: number, lz: number, h: number, rake: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const r = Math.min(lx, lz) * 0.42, a = lx / 2, b = lz / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - rake * p.getY(i));
  g.computeVertexNormals();
  return g;
}

/** an anchor (stockless): shank up (+y), crown and flukes at the bottom, lying in the xy plane (flat side +z) */
function anchorParts(): THREE.BufferGeometry[] {
  const shank = new THREE.BoxGeometry(0.42, 3.4, 0.34).translate(0, 1.7, 0);
  const crown = new THREE.CylinderGeometry(0.42, 0.42, 1.2, 12).rotateZ(Math.PI / 2).translate(0, 0.1, 0);
  const fluke = (side: number) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0.85, 0.15); s.lineTo(1.05, 1.9); s.lineTo(0.65, 2.15); s.lineTo(0.25, 0.7); s.lineTo(0, 0.5); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 });
    g.translate(0, -0.1, -0.15);
    if (side < 0) g.scale(-1, 1, 1);
    return g;
  };
  const ring = new THREE.TorusGeometry(0.32, 0.08, 8, 16).translate(0, 3.55, 0);
  return [shank, crown, fluke(1), fluke(-1), ring];
}

// ---- instancing ---------------------------------------------------------------------------------------------------

type Xf = THREE.Matrix4;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function xf(p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): Xf {
  return new THREE.Matrix4().compose(_v.set(...p).clone(), _q.setFromEuler(_e.set(r[0], r[1], r[2])).clone(), _s.set(...s).clone());
}
/** a segment between two points as a unit-cylinder (along y) transform */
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
  }, [xfs]);
  if (!xfs.length) return null;
  return <instancedMesh key={xfs.length} ref={ref} args={[geo, material, xfs.length]} castShadow={shadow} receiveShadow />;
};

const UNIT = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  bitt: new THREE.CylinderGeometry(1, 1, 1, 16),
  link: new THREE.TorusGeometry(0.32, 0.09, 6, 12).scale(1, 1.55, 1),
  tyre: new THREE.TorusGeometry(0.45, 0.2, 10, 18),
  stay: (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.9, 0); s.lineTo(0, 1.6); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }).translate(0, 0, -0.03); })(),
  raft: new THREE.CapsuleGeometry(0.38, 1.0, 4, 10).rotateZ(Math.PI / 2),
};

// ---- clipping (the cut) ---------------------------------------------------------------------------------------------

/** clones of the ship's materials clipped by the cut plane (in the ship's own frame, kept in world space) */
function useCut(xCut: number, group: React.RefObject<THREE.Group | null>) {
  const set = useMemo(() => ({ plane: new THREE.Plane(), local: new THREE.Plane(), mats: new Map<THREE.Material, THREE.Material>() }), []);
  set.local.set(new THREE.Vector3(-1, 0, 0), xCut);
  useLayoutEffect(() => {
    const g = group.current;
    if (g) g.updateWorldMatrix(true, false);
    set.plane.copy(set.local).applyMatrix4(g ? g.matrixWorld : new THREE.Matrix4());
  });
  return (m: THREE.Material): THREE.Material => {
    let c = set.mats.get(m);
    if (!c) { c = m.clone(); c.clippingPlanes = [set.plane]; c.clipShadows = true; set.mats.set(m, c); }
    return c;
  };
}

// ---- the ship -------------------------------------------------------------------------------------------------------

type Rail = V3[];

export const AlangShip: React.FC<{
  /** 0..1 how much of the ship is cut away from the bow (0 whole; 1 back to the engine room) */
  cutFrom?: number;
  /** 0..1 glow of the fresh cut edge (default: on while cut) */
  cutGlow?: number;
  /** 0..1 bow wave and wash at the light waterline */
  wake?: number;
  /** pitch in degrees, bow up, about the stern's keel */
  trim?: number;
  /** propeller angle (radians) */
  prop?: number;
  /** 0..1 extra rust over the paint */
  rust?: number;
  /** a light inside the cut-open hold (0..1) */
  holdLight?: number;
}> = ({ cutFrom = 0, cutGlow, wake = 0, trim = 0, prop = 0, rust = 0.45, holdLight }) => {
  const xCut = cutX(cutFrom);
  const cutting = xCut < 999;
  const glowK = cutGlow ?? (cutting ? 1 : 0);
  const ref = useRef<THREE.Group>(null);
  const C = useCut(xCut, ref);
  const hull = useMemo(buildHull, []);
  const frames = useMemo(buildFrames, []);
  const H = AS.house;

  const decks = useMemo(() => {
    const holes = AS.hatches.map(([cx, l]) => [cx - l / 2, cx + l / 2, -AS.hatchHalf, AS.hatchHalf] as [number, number, number, number]);
    return {
      main: deckGeo(AS.D, AS.poopTo - 0.1, AS.fcFrom + 0.05, holes),
      fc: deckGeo(TOP, AS.fcFrom, stemX(TOP) - 0.05, [], 0.05),
      fcInner: deckGeo(AS.D, AS.fcFrom, stemX(AS.D) - 0.1, [], 0.08),
      poop: deckGeo(TOP, sternX(TOP) + 0.02, AS.poopTo, [], 0.05),
      fcFront: sectionPlate(AS.fcFrom, AS.D, TOP),
      poopFront: sectionPlate(AS.poopTo, AS.D, TOP),
      bulkheads: AS.bulkheads.map((x) => sectionPlate(x, 0.05, AS.D - 0.05, 0.08)),
    };
  }, []);

  const interior = useMemo(() => {
    const xs: number[] = [];
    for (let x = AS.bulkheads[0]!; x <= AS.bulkheads[5]!; x += 1) xs.push(x);
    return loftPlates(xs, innerPlates);
  }, []);

  // the cut face: shell plating in section, the deck(s), the inner plates, the coaming, all at the cut plane
  const cutFace = useMemo(() => {
    if (!cutting) return null;
    const x = xCut - 0.02;
    const top = deckAt(xCut);
    const out = { p: [] as number[], i: [] as number[] };
    for (const run of sectionRuns(xCut, top)) polyStrip(x, mirror(run), -0.32, out);
    const wD = hullW(xCut, top - 0.05);
    if (wD > 0.3) polyStrip(x, [[wD, top - 0.02], [-wD, top - 0.02]], 0.3, out);
    if (xCut > AS.fcFrom) { const w = hullW(xCut, AS.D); if (w > 0.3) polyStrip(x, [[w, AS.D], [-w, AS.D]], 0.25, out); }
    if (xCut < AS.bulkheads[5]! && xCut > AS.bulkheads[0]!) {
      for (const pl of innerPlates(xCut)) polyStrip(x, pl, 0.22, out);
      const inHatch = AS.hatches.some(([cx, l]) => Math.abs(xCut - cx) < l / 2);
      if (inHatch) for (const s of [1, -1]) polyStrip(x, [[AS.hatchHalf * s, AS.D], [AS.hatchHalf * s, AS.D + AS.coaming]], 0.25 * s, out);
    }
    return stripGeo(out);
  }, [cutting, xCut]);

  // ---- deck gear, laid out once ----
  const gear = useMemo(() => {
    const posts: Xf[] = [], rails: Xf[] = [], bitts: Xf[] = [], bittBase: Xf[] = [], ribs: Xf[] = [], stays: Xf[] = [], cleats: Xf[] = [];
    const winGlass: Xf[] = [], winFrame: Xf[] = [], rafts: Xf[] = [], links: Xf[] = [], tyres: Xf[] = [], ropes: Xf[] = [];
    const railRuns: Rail[] = [];
    const edge = (x: number, y: number, side: number, inset = 0.35): V3 => [x, y, side * (hullW(x, y - 0.05) - inset)];
    // main deck edges, the poop deck edges and across the transom, the poop front and forecastle front
    for (const s of [1, -1]) {
      const r: Rail = [];
      for (let x = AS.poopTo + 0.4; x <= AS.fcFrom - 0.4; x += 3.5) r.push(edge(x, AS.D, s));
      railRuns.push(r);
      const p: Rail = [];
      for (let x = sternX(TOP) + 0.6; x <= AS.poopTo - 0.3; x += 2) p.push(edge(x, TOP, s));
      railRuns.push(p);
    }
    { const x = sternX(TOP) + 0.6, w = hullW(x, TOP - 0.05) - 0.35; railRuns.push(Array.from({ length: 9 }, (_, i) => [x, TOP, lerp(-w, w, i / 8)] as V3)); }
    for (const x of [AS.poopTo - 0.4, AS.fcFrom + 0.4]) {
      const w = hullW(x, TOP - 0.05) - 0.4;
      railRuns.push([[x, TOP, w], [x, TOP, 3.5]]); railRuns.push([[x, TOP, -3.5], [x, TOP, -w]]);
    }
    // bridge wings and the top of the wheelhouse
    const wy = TOP + H.tiers * H.tier;
    railRuns.push([[H.x1 - 3.4, wy + 0.25, AS.B / 2 - 0.2], [H.x1 - 0.2, wy + 0.25, AS.B / 2 - 0.2], [H.x1 - 0.2, wy + 0.25, H.half]]);
    railRuns.push([[H.x1 - 3.4, wy + 0.25, -AS.B / 2 + 0.2], [H.x1 - 0.2, wy + 0.25, -AS.B / 2 + 0.2], [H.x1 - 0.2, wy + 0.25, -H.half]]);
    // tier walkways at the front of each deck of the house
    for (let t = 1; t < H.tiers; t++) railRuns.push([[H.x1 + 0.8, TOP + t * H.tier + 0.15, -H.half], [H.x1 + 0.8, TOP + t * H.tier + 0.15, H.half]]);
    for (const run of railRuns) {
      for (let k = 0; k < run.length - 1; k++) {
        const a = run[k]!, b = run[k + 1]!;
        const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 1.6));
        for (let i = 0; i < n; i++) { const u = i / n; posts.push(xf([lerp(a[0], b[0], u), a[1] + 0.55, lerp(a[2], b[2], u)], [0, 0, 0], [0.05, 1.1, 0.05])); }
        for (const h of [0.55, 1.1]) rails.push(seg([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.045));
      }
      const e = run[run.length - 1]!; posts.push(xf([e[0], e[1] + 0.55, e[2]], [0, 0, 0], [0.05, 1.1, 0.05]));
    }
    // mooring bitts (pairs) on a base plate
    const bitt = (x: number, y: number, z: number, along = true) => {
      for (const d of [-0.55, 0.55]) bitts.push(xf(along ? [x + d, y + 0.5, z] : [x, y + 0.5, z + d], [0, 0, 0], [0.28, 1.0, 0.28]));
      bittBase.push(xf([x, y + 0.06, z], [0, 0, 0], along ? [2.0, 0.12, 0.8] : [0.8, 0.12, 2.0]));
    };
    for (const s of [1, -1]) {
      bitt(89.5, TOP, s * 5.6); bitt(83.2, TOP, s * 11.6);
      for (const x of [62, 24, -12, -48]) bitt(x, AS.D, s * 14.4);
      bitt(-92, TOP, s * 10.4); bitt(-70, TOP, s * 14.4, true);
    }
    // hatch covers: two side-rolling panels, transverse ribs, coaming stays, cleats
    for (const [cx, l] of AS.hatches) {
      for (const s of [1, -1]) {
        for (let i = 0; i < Math.floor(l / 2.1); i++) {
          const x = cx - l / 2 + 1.1 + i * 2.1;
          ribs.push(xf([x, AS.D + AS.coaming + 0.95, s * (AS.hatchHalf / 2 + 0.1)], [0, 0, 0], [0.22, 0.32, AS.hatchHalf - 0.6]));
        }
        for (let x = cx - l / 2 + 1; x < cx + l / 2; x += 2.4) {
          stays.push(xf([x, AS.D, s * (AS.hatchHalf + 0.12)], [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0], [1, AS.coaming / 1.6, 1]));
          cleats.push(xf([x + 1.2, AS.D + AS.coaming + 0.2, s * (AS.hatchHalf + 0.25)], [0, 0, 0], [0.3, 0.4, 0.3]));
        }
        for (const ex of [cx - l / 2 - 0.12, cx + l / 2 + 0.12]) for (let z = 1.5; z < AS.hatchHalf; z += 2.6)
          stays.push(xf([ex, AS.D, s * z], [0, ex < cx ? Math.PI : 0, 0], [1, AS.coaming / 1.6, 1]));
      }
    }
    // windows on the house: rows on the front and both sides of each tier, a tall band on the wheelhouse
    for (let t = 0; t < H.tiers; t++) {
      const y = TOP + t * H.tier + 1.55;
      const x1 = H.x1 - t * 0.0;
      if (t > 0) for (let z = -H.half + 1.6; z <= H.half - 1.5; z += 2.35) { winGlass.push(xf([x1 + 0.06, y, z], [0, 0, 0], [0.06, 1.05, 1.05])); winFrame.push(xf([x1 + 0.03, y, z], [0, 0, 0], [0.06, 1.25, 1.25])); }
      for (const s of [1, -1]) for (let x = H.x0 + 1.8; x <= H.x1 - 1.4; x += 2.5) {
        if (t === 0 && x > H.x1 - 5) continue;
        winGlass.push(xf([x, y, s * (H.half + 0.06)], [0, 0, 0], [0.9, 0.9, 0.06])); winFrame.push(xf([x, y, s * (H.half + 0.03)], [0, 0, 0], [1.1, 1.1, 0.06]));
      }
    }
    {
      const y = TOP + H.tiers * H.tier + 1.5;
      for (let z = -H.half + 0.9; z <= H.half - 0.8; z += 1.55) { winGlass.push(xf([H.x1 + 0.08, y, z], [0, 0, -0.18], [0.06, 1.5, 1.35])); winFrame.push(xf([H.x1 + 0.04, y, z], [0, 0, -0.18], [0.06, 1.7, 1.5])); }
      for (const s of [1, -1]) for (let x = H.x1 - 8.6; x <= H.x1 - 1.2; x += 1.6) { winGlass.push(xf([x, y, s * (H.half + 0.06)], [0, 0, 0], [1.3, 1.3, 0.06])); winFrame.push(xf([x, y, s * (H.half + 0.03)], [0, 0, 0], [1.45, 1.45, 0.06])); }
    }
    // liferafts in their white canisters on the poop deck rails
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) rafts.push(xf([-64.5 - i * 1.6, TOP + 1.3, s * (hullW(-64.5, TOP) - 0.9)], [0, Math.PI / 2, 0]));
    // anchor chains: from the hawse deck pipe aft to the windlass gypsy
    for (const s of [1, -1]) {
      const a: V3 = [86.0, TOP + 0.3, s * 4.9], b: V3 = [82.3, TOP + 1.35, s * 3.2];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(l / 0.5);
      const ang = Math.atan2(b[2] - a[2], b[0] - a[0]);
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        links.push(xf([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.25 * Math.sin(Math.PI * u) * 0, lerp(a[2], b[2], u)], [i % 2 ? Math.PI / 2 : 0, -ang, Math.PI / 2], [1, 1, 1]));
      }
      // down the chain pipe behind the windlass
      for (let i = 0; i < 3; i++) links.push(xf([81.4 - i * 0.12, TOP + 1.0 - i * 0.48, s * 3.2], [i % 2 ? 0 : Math.PI / 2, 0, 0]));
    }
    // tyre fenders hung on ropes over the side at the accommodation ladder (port), amidships
    for (let i = 0; i < 3; i++) {
      const x = -50 + i * 3.2, z = hullW(x, AS.D) + 0.55, y = AS.D - 3.2 - (i % 2) * 1.2;
      tyres.push(xf([x, y, z], [0, 0, 0]));
      ropes.push(seg([x, AS.D + 0.9, z - 0.45], [x, y + 0.6, z], 0.035));
    }
    return { posts, rails, bitts, bittBase, ribs, stays, cleats, winGlass, winFrame, rafts, links, tyres, ropes };
  }, []);

  // ---- the forecastle bulwark (a plate following the deck edge, meeting at the stem) and its top rail ----
  const bulwark = useMemo(() => {
    const pos: number[] = [], idx: number[] = [];
    const xs: number[] = [];
    const xe = stemX(TOP) - 0.02;
    for (let i = 0; i <= 40; i++) xs.push(lerp(AS.fcFrom + 0.2, xe, Math.pow(i / 40, 0.8)));
    const pts: [number, number][] = [...xs.map((x) => [x, hullW(x, TOP - 0.02) - 0.05] as [number, number]), ...[...xs].reverse().map((x) => [x, -(hullW(x, TOP - 0.02) - 0.05)] as [number, number])];
    pts.forEach(([x, z], i) => {
      const flare = 0.25 * Math.sign(z) * sstep(AS.fcFrom, xe, x);
      pos.push(x, TOP - 0.05, z, x, TOP + 1.35, z + flare);
      if (i > 0) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const top: Xf[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [xa, za] = pts[i]!, [xb, zb] = pts[i + 1]!;
      if (Math.abs(za) < 0.2 && Math.abs(zb) < 0.2) continue;
      const fa = 0.25 * Math.sign(za) * sstep(AS.fcFrom, xe, xa), fb = 0.25 * Math.sign(zb) * sstep(AS.fcFrom, xe, xb);
      top.push(seg([xa, TOP + 1.4, za + fa], [xb, TOP + 1.4, zb + fb], 0.09));
    }
    return { g, top };
  }, []);

  // ---- the anchors and hawse pipes on the hull ----
  const hawse = useMemo(() => {
    const [hx, hy] = AS.hawse;
    const at = (s: number) => {
      const z = hullW(hx, hy) * s;
      const wx = (hullW(hx + 0.2, hy) - hullW(hx - 0.2, hy)) / 0.4, wy = (hullW(hx, hy + 0.2) - hullW(hx, hy - 0.2)) / 0.4;
      const n = new THREE.Vector3(-wx, -wy, s).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      return { p: [hx, hy, z] as V3, n, q };
    };
    return [at(1), at(-1)];
  }, []);
  const anchor = useMemo(anchorParts, []);
  const blade = useMemo(bladeGeo, []);
  const rudder = useMemo(() => rudderGeo(4.8, 0.2, 10.2), []);
  const funnel = useMemo(() => funnelGeo(6.2, 8.4, 9.6, 0.12), []);
  const funnelBand = useMemo(() => funnelGeo(6.3, 8.5, 1.6, 0.12), []);
  const funnelTop = useMemo(() => funnelGeo(6.3, 8.5, 1.3, 0.12), []);

  // ---- the wake: a bow wave hugging the hull at the waterline, and wash aft ----
  const wakeGeo = useMemo(() => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const y = AS.wl + 0.05;
    const xs: number[] = [];
    for (let i = 0; i <= 50; i++) xs.push(lerp(-80, stemX(AS.wl) - 0.1, i / 50));
    let base = 0;
    for (const s of [1, -1]) {
      xs.forEach((x, i) => {
        const w = hullW(x, AS.wl);
        const k = sstep(-80, 60, x);
        const width = 1.0 + 6 * k * k;
        pos.push(x, y, s * (w + 0.02), x - 3 * k, y, s * (w + width));
        uv.push(i / 50, 1, i / 50, 0);
        if (i > 0) { const a = base + (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      });
      base += xs.length * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, []);

  const pivotX = sternX(0) + 4;
  const rot = (trim * Math.PI) / 180;
  const c = C;
  const houseTop = TOP + H.tiers * H.tier;
  const lightK = holdLight ?? (cutting ? 1 : 0);

  return (
    <group position={[pivotX, 0, 0]} rotation-z={rot}>
      <group position={[-pivotX, 0, 0]} ref={ref}>
        {/* the shell: outside paint, inside primer, a rust overlay, the transom */}
        <mesh geometry={hull.shell} material={c(M.hull())} castShadow receiveShadow />
        <mesh geometry={hull.shell} material={c(M.inner())} />
        {rust > 0.02 && <mesh geometry={hull.shell} material={c(rustOverlay(rust))} />}
        <mesh geometry={hull.transom} material={c(M.transom())} castShadow receiveShadow />

        {/* decks: main deck with hatch openings, forecastle and poop decks, their fronts, the deck under the forecastle */}
        <mesh geometry={decks.main} material={c(M.deck())} receiveShadow castShadow />
        <mesh geometry={decks.fc} material={c(M.deck())} receiveShadow castShadow />
        <mesh geometry={decks.fcInner} material={c(M.primer())} />
        <mesh geometry={decks.poop} material={c(M.deck())} receiveShadow castShadow />
        <mesh geometry={decks.fcFront} material={c(M.whiteDS())} castShadow receiveShadow />
        <mesh geometry={decks.poopFront} material={c(M.whiteDS())} castShadow receiveShadow />

        {/* inside the hull (seen only through the cut): web frames, tank top, hoppers, topside tanks, bulkheads */}
        <mesh geometry={frames} material={c(M.primer())} receiveShadow />
        <mesh geometry={interior} material={c(M.tanktop())} receiveShadow />
        {decks.bulkheads.map((g, i) => <mesh key={i} geometry={g} material={c(M.bulkhead())} receiveShadow />)}
        {cutFace && <mesh geometry={cutFace} material={hot(glowK)} />}
        {cutting && lightK > 0 && <pointLight position={[xCut - 7, AS.D - 6, 0]} intensity={30 * lightK} distance={45} decay={1.4} color="#ffd9a8" />}

        {/* forecastle: bulwark with its top rail, foremast with its light, windlasses, chains, hawse deck pipes */}
        <mesh geometry={bulwark.g} material={c(M.bulwark())} castShadow receiveShadow />
        <Inst geo={UNIT.cyl} material={c(M.bulwark())} xfs={bulwark.top} />
        <group position={[90.5, TOP, 0]}>
          <mesh position={[0, 0.4, 0]} material={c(M.whitePlain())} castShadow><BevelGeometry args={[1.4, 0.8, 1.4]} /></mesh>
          <mesh position={[0, 5, 0]} material={c(M.whitePlain())} castShadow><cylinderGeometry args={[0.16, 0.26, 9.2, 12]} /></mesh>
          <mesh position={[0, 7.6, 0]} material={c(M.whitePlain())} castShadow><BevelGeometry args={[0.25, 0.25, 3.4]} /></mesh>
          <mesh position={[0, 9.75, 0]} material={c(M.navWhite())}><sphereGeometry args={[0.22, 10, 8]} /></mesh>
          <mesh position={[0, 7.85, 1.4]} material={c(M.black())}><cylinderGeometry args={[0.14, 0.14, 0.4, 8]} /></mesh>
        </group>
        {[1, -1].map((s) => (
          <group key={s} position={[82.3, TOP, s * 3.2]}>
            <mesh position={[0, 0.45, 0]} material={c(M.machine())} castShadow receiveShadow><BevelGeometry args={[2.6, 0.9, 1.9]} /></mesh>
            <mesh position={[0, 1.25, 0]} rotation-x={Math.PI / 2} material={c(M.machine())} castShadow><cylinderGeometry args={[0.75, 0.75, 0.55, 9]} /></mesh>
            <mesh position={[0, 1.25, -s * 0.55]} rotation-x={Math.PI / 2} material={c(M.steel())} castShadow><cylinderGeometry args={[0.9, 0.9, 0.12, 24]} /></mesh>
            <mesh position={[0, 1.25, s * 1.15]} rotation-x={Math.PI / 2} material={c(M.machine())} castShadow><cylinderGeometry args={[0.55, 0.62, 0.9, 18]} /></mesh>
            <mesh position={[-1.5, 0.85, -s * 0.2]} material={c(M.machine())} castShadow><BevelGeometry args={[1.1, 1.3, 1.1]} /></mesh>
            <mesh position={[3.7, 0.25, s * 1.7]} rotation-x={Math.PI / 2} material={c(M.anchor())}><cylinderGeometry args={[0.55, 0.65, 0.5, 16]} /></mesh>
            <mesh position={[2.2, 0.35, s * 1.0]} material={c(M.machine())} castShadow><BevelGeometry args={[0.8, 0.7, 0.9]} /></mesh>
          </group>
        ))}
        <Inst geo={UNIT.link} material={c(M.chain())} xfs={gear.links} />

        {/* anchors in their hawse pipes, the pipe rims, rust under them */}
        {hawse.map((h, i) => (
          <group key={i} position={h.p} quaternion={h.q}>
            <mesh position={[0, 0, 0.02]} material={c(M.black())}><circleGeometry args={[0.72, 20]} /></mesh>
            <mesh position={[0, 0, 0.12]} material={c(M.anchor())} castShadow><torusGeometry args={[0.78, 0.16, 8, 22]} /></mesh>
            <group position={[0, -3.3, 0.45]} rotation-z={0.05}>
              {anchor.map((g, k) => <mesh key={k} geometry={g} material={c(M.anchor())} castShadow receiveShadow />)}
            </group>
          </group>
        ))}

        {/* hatch coamings (four walls each), side-rolling covers with ribs, cleats and stays */}
        {AS.hatches.map(([cx, l], i) => (
          <group key={i}>
            {[1, -1].map((s) => (
              <React.Fragment key={s}>
                <mesh position={[cx, AS.D + AS.coaming / 2, s * AS.hatchHalf]} material={c(M.deckRed())} castShadow receiveShadow><BevelGeometry args={[l, AS.coaming, 0.3]} /></mesh>
                <mesh position={[cx + s * (l / 2), AS.D + AS.coaming / 2, 0]} material={c(M.deckRed())} castShadow receiveShadow><BevelGeometry args={[0.3, AS.coaming, AS.hatchHalf * 2 + 0.3]} /></mesh>
                <mesh position={[cx, AS.D + AS.coaming + 0.42, s * (AS.hatchHalf / 2 + 0.1)]} material={c(M.hatch())} castShadow receiveShadow><BevelGeometry args={[l + 0.5, 0.85, AS.hatchHalf + 0.25]} radius={0.12} /></mesh>
                <mesh position={[cx, AS.D + AS.coaming + 0.3, s * (AS.hatchHalf + 0.55)]} material={c(M.hatchRib())} castShadow><BevelGeometry args={[l + 0.4, 0.5, 0.35]} /></mesh>
              </React.Fragment>
            ))}
            <mesh position={[cx, AS.D + AS.coaming + 0.86, 0]} material={c(M.rubber())}><boxGeometry args={[l + 0.4, 0.08, 0.3]} /></mesh>
            {[-1, 1].map((e) => [1, -1].map((s) => (
              <mesh key={`${e}${s}`} position={[cx + e * (l / 2 - 0.9), AS.D + AS.coaming + 0.3, s * (AS.hatchHalf + 0.6)]} rotation-x={Math.PI / 2} material={c(M.black())} castShadow><cylinderGeometry args={[0.35, 0.35, 0.3, 14]} /></mesh>
            )))}
          </group>
        ))}
        <Inst geo={UNIT.box} material={c(M.hatchRib())} xfs={gear.ribs} />
        <Inst geo={UNIT.stay} material={c(M.deckRed())} xfs={gear.stays} />
        <Inst geo={UNIT.box} material={c(M.black())} xfs={gear.cleats} />

        {/* deck cranes: pedestal, slewing house with cab, tapered jib stowed aft on a rest, wires and hook */}
        {AS.cranes.map((x, i) => <Crane key={i} x={x} c={c} />)}

        {/* handrails, bitts */}
        <Inst geo={UNIT.cyl6} material={c(M.whitePlain())} xfs={gear.posts} shadow={false} />
        <Inst geo={UNIT.cyl6} material={c(M.whitePlain())} xfs={gear.rails} shadow={false} />
        <Inst geo={UNIT.bitt} material={c(M.black())} xfs={gear.bitts} />
        <Inst geo={UNIT.box} material={c(M.black())} xfs={gear.bittBase} />

        {/* the accommodation block: tiers with deck-edge plates, the wheelhouse, bridge wings, windows, doors */}
        {Array.from({ length: H.tiers }, (_, t) => (
          <React.Fragment key={t}>
            <mesh position={[(H.x0 + H.x1) / 2, TOP + t * H.tier + H.tier / 2, 0]} material={c(M.white())} castShadow receiveShadow>
              <BevelGeometry args={[H.x1 - H.x0, H.tier, H.half * 2]} radius={0.12} />
            </mesh>
            <mesh position={[(H.x0 + H.x1) / 2 + 0.4, TOP + (t + 1) * H.tier, 0]} material={c(M.whitePlain())} castShadow receiveShadow>
              <BevelGeometry args={[H.x1 - H.x0 + 1.8, 0.22, H.half * 2 + 0.7]} radius={0.06} />
            </mesh>
          </React.Fragment>
        ))}
        <mesh position={[H.x1 - 5, houseTop + 1.5, 0]} material={c(M.white())} castShadow receiveShadow><BevelGeometry args={[10, 3, H.half * 2]} radius={0.12} /></mesh>
        <mesh position={[H.x1 - 5, houseTop + 3.1, 0]} material={c(M.whitePlain())} castShadow receiveShadow><BevelGeometry args={[11, 0.25, H.half * 2 + 0.6]} radius={0.06} /></mesh>
        {[1, -1].map((s) => (
          <React.Fragment key={s}>
            <mesh position={[H.x1 - 1.8, houseTop + 0.12, s * (H.half + (AS.B / 2 - H.half) / 2)]} material={c(M.whitePlain())} castShadow receiveShadow><BevelGeometry args={[3.6, 0.25, AS.B / 2 - H.half]} /></mesh>
            <mesh position={[H.x1 - 2.4, houseTop - 0.6, s * (H.half + 1.2)]} rotation-x={s * 0.6} material={c(M.whitePlain())} castShadow><BevelGeometry args={[0.3, 2.2, 0.3]} /></mesh>
            <mesh position={[H.x1 - 1.8, houseTop + 0.85, s * (AS.B / 2 - 0.5)]} material={c(M.whitePlain())} castShadow><BevelGeometry args={[1.2, 1.2, 0.9]} /></mesh>
            <mesh position={[H.x1 - 1.1, houseTop + 1.55, s * (AS.B / 2 - 0.5)]} material={c(s > 0 ? M.navRed() : M.navGreen())}><boxGeometry args={[0.3, 0.3, 0.3]} /></mesh>
            {/* doors to the wings and on the poop deck */}
            <mesh position={[H.x1 - 7.6, houseTop + 1.15, s * (H.half + 0.05)]} material={c(M.frame())}><boxGeometry args={[0.95, 2.0, 0.1]} /></mesh>
            {[0, 1, 2, 3].map((t) => <mesh key={t} position={[H.x0 + 2.6 + (t % 2) * 9, TOP + t * H.tier + 1.1, s * (H.half + 0.05)]} material={c(M.frame())}><boxGeometry args={[0.9, 1.95, 0.1]} /></mesh>)}
            {/* outside stairs between tiers on the aft corners */}
            {[0, 1, 2, 3].map((t) => (
              <mesh key={`st${t}`} position={[H.x0 - 0.7, TOP + t * H.tier + H.tier / 2, s * (H.half - 2.4 - (t % 2) * 2.6)]} rotation-x={(t % 2 ? 1 : -1) * 0.78} material={c(M.steel())} castShadow>
                <boxGeometry args={[0.9, 0.12, 3.9]} />
              </mesh>
            ))}
          </React.Fragment>
        ))}
        <Inst geo={UNIT.box} material={c(M.frame())} xfs={gear.winFrame} shadow={false} />
        <Inst geo={UNIT.box} material={c(M.glass())} xfs={gear.winGlass} shadow={false} />
        <Inst geo={UNIT.raft} material={c(M.whitePlain())} xfs={gear.rafts} />

        {/* the radar mast on the wheelhouse top: pole, yard, two scanners, satcom dome, whips, masthead light */}
        <group position={[H.x1 - 6.5, houseTop + 3.2, 0]}>
          <mesh position={[0, 3.6, 0]} material={c(M.whitePlain())} castShadow><cylinderGeometry args={[0.22, 0.32, 7.2, 12]} /></mesh>
          <mesh position={[0, 5.8, 0]} material={c(M.whitePlain())} castShadow><BevelGeometry args={[0.3, 0.3, 6.4]} /></mesh>
          <mesh position={[0.6, 4.0, 0]} material={c(M.whitePlain())} castShadow><BevelGeometry args={[1.6, 0.18, 1.6]} /></mesh>
          <mesh position={[0.6, 4.35, 0]} rotation-y={0.7} material={c(M.whitePlain())} castShadow><BevelGeometry args={[0.35, 0.35, 5.6]} /></mesh>
          <mesh position={[0, 7.35, 0]} material={c(M.whitePlain())} castShadow><BevelGeometry args={[1.2, 0.16, 1.2]} /></mesh>
          <mesh position={[0, 7.65, 0]} rotation-y={-0.35} material={c(M.black())} castShadow><BevelGeometry args={[0.3, 0.3, 3.8]} /></mesh>
          <mesh position={[0, 7.95, 0]} material={c(M.navWhite())}><sphereGeometry args={[0.18, 10, 8]} /></mesh>
          <mesh position={[-3.2, 0.9, 3.4]} material={c(M.whitePlain())} castShadow><cylinderGeometry args={[0.12, 0.12, 1.8, 8]} /></mesh>
          <mesh position={[-3.2, 2.2, 3.4]} material={c(M.whitePlain())} castShadow><sphereGeometry args={[0.75, 20, 14]} /></mesh>
          {[-2.4, -1.2, 2.4].map((z, i) => <mesh key={i} position={[-1.5 - i * 0.6, 2.6, z]} material={c(M.black())}><cylinderGeometry args={[0.04, 0.05, 5.2, 6]} /></mesh>)}
        </group>

        {/* the funnel on its casing, with the band and black top, exhaust pipes */}
        <mesh position={[AS.funnelX, TOP + 8, 0]} material={c(M.white())} castShadow receiveShadow><BevelGeometry args={[5.4, 16, 9.6]} radius={0.15} /></mesh>
        <group position={[AS.funnelX + 0.4, TOP + 16, 0]}>
          <mesh geometry={funnel} material={c(M.funnel())} castShadow receiveShadow />
          <mesh geometry={funnelBand} position={[-0.12 * 5.6, 5.6, 0]} material={c(M.band())} castShadow />
          <mesh geometry={funnelTop} position={[-0.12 * 8.4, 8.4, 0]} material={c(M.black())} castShadow />
          {[[-1.3, -1.4, 0.45], [-1.0, 1.3, 0.38], [-1.5, 0, 0.28]].map(([dx, z, r], i) => (
            <mesh key={i} position={[-0.12 * 10 + dx!, 10.3, z!]} material={c(M.black())} castShadow><cylinderGeometry args={[r!, r!, 1.6, 14]} /></mesh>
          ))}
        </group>

        {/* free-fall lifeboat on its ramp over the transom */}
        <group position={[sternX(TOP) + 2.6, TOP + 3.4, 0]} rotation-z={0.6}>
          <mesh position={[0, -0.6, 0]} material={c(M.steel())} castShadow><BevelGeometry args={[9.4, 0.3, 3.0]} /></mesh>
          {[1, -1].map((s) => <mesh key={s} position={[1.5, -2.2, s * 1.4]} rotation-z={-0.6} material={c(M.steel())} castShadow><BevelGeometry args={[0.3, 4.2, 0.3]} /></mesh>)}
          <mesh position={[0, 0.65, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 1.05]} material={c(M.orange())} castShadow><capsuleGeometry args={[1.25, 6.2, 6, 16]} /></mesh>
          <mesh position={[0.6, 1.65, 0]} material={c(M.orange())} castShadow><BevelGeometry args={[3.4, 1.0, 1.8]} radius={0.3} /></mesh>
          {[-0.4, 0.6, 1.6].map((x, i) => [1, -1].map((s) => <mesh key={`${i}${s}`} position={[x, 1.75, s * 0.91]} material={c(M.glass())}><boxGeometry args={[0.6, 0.38, 0.03]} /></mesh>))}
        </group>

        {/* accommodation ladder stowed along the port side, tyre fenders on ropes */}
        <mesh position={[-44.5, AS.D - 1.4, hullW(-44.5, AS.D - 1.4) + 0.4]} material={c(M.alu())} castShadow><BevelGeometry args={[16, 0.5, 0.7]} /></mesh>
        <Inst geo={UNIT.tyre} material={c(M.rubber())} xfs={gear.tyres} />
        <Inst geo={UNIT.cyl6} material={c(M.rope())} xfs={gear.ropes} shadow={false} />

        {/* propeller (five skewed bronze blades on a hub), shaft boss, the rudder and its stock */}
        <mesh position={[AS.propX + 1.1, AS.propY, 0]} rotation-z={Math.PI / 2} material={c(M.red())} castShadow><cylinderGeometry args={[0.75, 0.9, 1.4, 20]} /></mesh>
        <group position={[AS.propX, AS.propY, 0]} rotation-x={prop}>
          <mesh rotation-z={Math.PI / 2} material={c(M.bronze())} castShadow><cylinderGeometry args={[0.62, 0.7, 1.5, 20]} /></mesh>
          <mesh position={[-1.05, 0, 0]} rotation-z={Math.PI / 2} material={c(M.bronze())} castShadow><coneGeometry args={[0.62, 0.7, 20]} /></mesh>
          {[0, 1, 2, 3, 4].map((k) => (
            <group key={k} rotation-x={(k * 2 * Math.PI) / 5}>
              <mesh geometry={blade} rotation-z={Math.PI / 2} rotation-y={0.62} material={c(M.bronze())} castShadow />
            </group>
          ))}
        </group>
        <group position={[-91.3, 0.6, 0]}>
          <mesh geometry={rudder} material={c(M.red())} castShadow receiveShadow />
          <mesh position={[-1.6, 10.8, 0]} material={c(M.red())}><cylinderGeometry args={[0.35, 0.35, 1.6, 12]} /></mesh>
        </group>

        {/* the wake at the light waterline */}
        {wake > 0.01 && <mesh geometry={wakeGeo} material={foamMat(wake)} />}
        {wake > 0.01 && (
          <mesh position={[AS.stern - 22, AS.wl + 0.04, 0]} rotation-x={-Math.PI / 2} material={foamMat(wake * 0.9)}>
            <planeGeometry args={[44, 14 + 10 * wake]} />
          </mesh>
        )}
      </group>
    </group>
  );
};

function rustOverlay(k: number): THREE.Material {
  const s = Math.round(clamp01(k) * 10) / 10;
  return mat(`rustov${s}`, () => { const m = (M.rust() as THREE.MeshStandardMaterial).clone(); m.opacity = s; return m; });
}
function foamMat(k: number): THREE.Material {
  const s = Math.round(clamp01(k) * 10) / 10;
  return mat(`foam${s}`, () => { const m = (M.foam() as THREE.MeshBasicMaterial).clone(); m.opacity = 0.9 * s; return m; });
}

/** one deck crane on the centreline at x: pedestal with a ladder, slewing house with cab and A-frame, a tapered box jib
 * stowed aft and slightly down onto a rest on the coaming, luffing wires, the hook block secured below the jib tip */
const REST_Y = AS.D + AS.coaming + 0.85;
const Crane: React.FC<{ x: number; c: (m: THREE.Material) => THREE.Material }> = ({ x, c }) => {
  const y0 = AS.D, py = y0 + 9.2;
  const L = 16.8, el = -0.12;
  const tip: V3 = [x - 2.2 - L * Math.cos(el), py + 0.6 + L * Math.sin(el), 0];
  const wires = useMemo(() => [seg([x - 0.2, py + 5.8, 0.6], [tip[0], tip[1] + 0.3, 0.6], 0.05), seg([x - 0.2, py + 5.8, -0.6], [tip[0], tip[1] + 0.3, -0.6], 0.05), seg([tip[0], tip[1] - 0.3, 0], [tip[0], tip[1] - 5, 0], 0.035)], [x, py, tip[0], tip[1]]);
  const mid: V3 = [(x - 2.2 + tip[0]) / 2, (py + 0.6 + tip[1]) / 2, 0];
  return (
    <group>
      <mesh position={[x, y0 + 4.6, 0]} material={c(M.crane())} castShadow receiveShadow><cylinderGeometry args={[1.55, 1.75, 9.2, 24]} /></mesh>
      <mesh position={[x, y0 + 0.2, 0]} material={c(M.craneDark())} castShadow receiveShadow><cylinderGeometry args={[2.1, 2.2, 0.4, 24]} /></mesh>
      <mesh position={[x, py + 0.1, 0]} material={c(M.craneDark())} castShadow><cylinderGeometry args={[1.9, 1.9, 0.35, 24]} /></mesh>
      <mesh position={[x + 1.62, y0 + 4.6, 0]} material={c(M.steel())}><boxGeometry args={[0.1, 8.8, 0.5]} /></mesh>
      <mesh position={[x + 0.4, py + 2.2, 0]} material={c(M.crane())} castShadow receiveShadow><BevelGeometry args={[5.4, 4.0, 4.6]} radius={0.2} /></mesh>
      <mesh position={[x + 1.2, py + 2.6, 2.6]} material={c(M.crane())} castShadow><BevelGeometry args={[2.0, 2.4, 1.4]} radius={0.15} /></mesh>
      <mesh position={[x + 1.2, py + 2.9, 3.31]} material={c(M.glass())}><boxGeometry args={[1.7, 1.2, 0.04]} /></mesh>
      <mesh position={[x + 2.21, py + 2.9, 2.6]} material={c(M.glass())}><boxGeometry args={[0.04, 1.2, 1.1]} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[x - 0.2, py + 5.0, s * 1.4]} rotation-x={s * 0.25} material={c(M.crane())} castShadow><BevelGeometry args={[0.45, 2.4, 0.45]} /></mesh>)}
      <mesh position={[x - 0.2, py + 5.9, 0]} material={c(M.craneDark())} castShadow><BevelGeometry args={[0.6, 0.5, 2.4]} /></mesh>
      <group position={mid} rotation-z={Math.PI / 2 - el}>
        <mesh rotation-y={Math.PI / 4} material={c(M.crane())} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.95, L, 4, 1]} /></mesh>
      </group>
      <mesh position={[tip[0], tip[1], 0]} rotation-x={Math.PI / 2} material={c(M.craneDark())} castShadow><cylinderGeometry args={[0.5, 0.5, 0.9, 14]} /></mesh>
      <Inst geo={UNIT.cyl6} material={c(M.black())} xfs={wires} shadow={false} />
      <mesh position={[tip[0], tip[1] - 5.6, 0]} material={c(M.orange())} castShadow><BevelGeometry args={[0.8, 1.1, 0.6]} /></mesh>
      {/* the jib rest on the coaming of the hatch aft */}
      {[1, -1].map((s) => <mesh key={s} position={[tip[0] + 1.5, (REST_Y + tip[1] - 0.9) / 2, s * 0.9]} material={c(M.craneDark())} castShadow><BevelGeometry args={[0.35, tip[1] - 0.9 - REST_Y, 0.35]} /></mesh>)}
      <mesh position={[tip[0] + 1.5, tip[1] - 0.9, 0]} material={c(M.craneDark())} castShadow><BevelGeometry args={[0.5, 0.35, 2.4]} /></mesh>
    </group>
  );
};

export default {};
