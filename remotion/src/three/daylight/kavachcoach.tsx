// The Indian Railways LHB AC three-tier sleeper coach (first made for v-20261226-71, Kavach), in metres. Built from
// photos of LHB coaches (Commons Category:LHB_coaches) and the LHB coach article: a 23.54 m stainless body, 3.24 m wide,
// 4.04 m over rail, in the red livery with the pale grey window band; nine bays of large sealed windows with rounded
// corners in black rubber frames, toilet windows of frosted glass, a hinged entrance door at each end of each side with
// its window, grab rails and two hanging footsteps; flat end walls with the closed vestibule gangway (rubber bellows,
// aluminium face plate) and the centre buffer coupler (draft gear pocket, shank, knuckle head) with its two brake hoses;
// a curved roof with rain gutters, two roof-mounted AC package units (louvred sides, two condenser fans each) and vents;
// under the floor the sole bars, cross bearers, two water tanks on straps, the battery box, the inverter and brake
// panel, air reservoirs and the brake and feed pipes; two FIAT bogies (H side frames dropped in the middle, primary coil
// springs over the axle boxes on control arms, two flexicoil secondary springs a side, vertical and yaw dampers, two
// ventilated brake discs on each axle with their calipers, wheels with a real flanged profile).
// Inside, seen through the near side when `see` turns it to glass (the windows show it anyway): the vinyl floor, the
// laminate lining, a curved ceiling with the AC duct, light strips and the blue night lamps, the bay partitions with
// three berths a side on each (blue rexine cushions on aluminium pans, middle berths on chains, a ladder on each
// partition), the two side berths along the near wall with their own ladder, curtains on rails (bunched or drawn),
// reading lamps, fold tables, pillows, bedrolls, sleeping passengers under blankets on other berths, suitcases and
// bottles; the hero passenger asleep under a blanket on the near lower side berth of the middle bay (`sleeper` lifts
// him up on his elbow), his shoes and bag under the berth.
//
// Coordinates: x along the track (the coach's centre at `x`; trains run toward +x, its front coupler face at
// x + COACH_LEN / 2), y up (rail top at 0.2 as in vandebharat.tsx `Rails`), z across, +z the near side (the corridor
// side, the side that turns see-through). Couple it behind an engine whose rear coupler face is at `back` with
// `coachX(back, i)`; the coupler head is at COUPLER_Y. Pure function of its props and the frame (no clocks, no
// Math.random); no figure is typed here: the coach number board shows the `number` prop.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { BevelGeometry, bevelBoxGeometry, bevelExtrude } from "../Bevel";
import { useFontReady } from "../core";
import { finish, type Finish } from "../materials";
import { paintedIron } from "./materials";
import type { V3 } from "./stage";

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const q = (v: number, n = 10) => Math.round(clamp01(v) * n) / n;
const rr = (seed: string, i: number) => random(`${seed}:${i}`);

/** the coach's measurements (metres) */
export const KC = {
  len: 23.54,
  over: 24.0,
  width: 3.24,
  railTop: 0.2,
  gauge: 1.676,
  wheelR: 0.4575,
  bogieAt: 7.45,
  wheelBase: 2.56,
  sole: 1.22,
  floor: 1.47,
  eave: 3.72,
  roof: 4.24,
  winLo: 2.22,
  winHi: 3.02,
  winW: 1.25,
  couplerY: 1.305,
  bays: 9,
  bay: 1.95,
  doorX: 11.12,
  doorW: 0.74,
  doorHi: 3.45,
  /** the near side berths: z centre and the lower berth's top above the floor */
  sideZ: 1.18,
  lower: 0.45,
};
/** the length one coach takes in a train (over its couplers) */
export const COACH_LEN = KC.over;
export const COUPLER_Y = KC.couplerY;
/** the centre of coach i behind a vehicle whose rear coupler face is at `back` */
export const coachX = (back: number, i = 0) => back - COACH_LEN / 2 - i * COACH_LEN;
/** the centre x of bay i (0..8) in the coach's own frame */
export const bayX = (i: number) => -(KC.bays * KC.bay) / 2 + KC.bay * (i + 0.5);
/** the bay of the hero sleeper, and where his head lies (coach frame) */
export const SLEEPER_BAY = 4;
export const SLEEPER_HEAD: V3 = [bayX(SLEEPER_BAY) - 0.7, KC.floor + KC.lower + 0.17, KC.sideZ];

const L = KC.len, HW = KC.width / 2, AXLE_Y = KC.railTop + KC.wheelR;

// ---- textures ---------------------------------------------------------------------------------------------------------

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

/** the side livery, painted in the wall's own metres (the extruded wall's UVs are its shape coordinates) */
function liveryTex(): THREE.CanvasTexture {
  const W = 4096, H = 640, y0 = KC.sole, y1 = KC.eave;
  const t = canvasTex("kc-livery", W, H, (g) => {
    const px = (x: number) => (x / L + 0.5) * W;
    const py = (y: number) => (1 - (y - y0) / (y1 - y0)) * H;
    g.fillStyle = "#9c2f27"; g.fillRect(0, 0, W, H);
    // soft cloudy variation in the paint
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.04 + rr("kcl", i) * 0.05;
      g.fillStyle = rr("kcl", i + 300) > 0.5 ? "#000" : "#fff";
      g.beginPath(); g.ellipse(rr("kcl", i + 600) * W, rr("kcl", i + 900) * H, 80 + rr("kcl", i + 1200) * 260, 30 + rr("kcl", i + 1500) * 90, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    // the pale grey window band and its dark edge lines
    g.fillStyle = "#b9bcbc"; g.fillRect(0, py(3.18), W, py(2.06) - py(3.18));
    g.fillStyle = "#4a4e52";
    g.fillRect(0, py(3.2), W, py(3.18) - py(3.2));
    g.fillRect(0, py(2.06), W, py(2.04) - py(2.06));
    // a thin cream line along the lower body
    g.fillStyle = "#d9cfb8"; g.fillRect(0, py(1.74), W, py(1.71) - py(1.74));
    // panel seams: the welded side panels at every bay boundary, a horizontal seam above the band
    g.globalAlpha = 0.5; g.fillStyle = "#2a0d0a";
    for (let k = 0; k <= KC.bays; k++) { const x = px(bayX(k) - KC.bay / 2); g.fillRect(x - 1, py(2.04), 2, py(KC.sole) - py(2.04)); g.fillRect(x - 1, 0, 2, py(3.2)); }
    g.fillRect(0, py(3.5), W, 2);
    g.globalAlpha = 1;
    // rain streaks under the window corners
    for (let i = 0; i < KC.bays; i++) {
      for (const s of [-1, 1]) {
        const x = px(bayX(i) + s * (KC.winW / 2 - 0.08));
        for (let j = 0; j < 3; j++) {
          const len = 0.15 + rr("kcs", i * 9 + j + (s + 1) * 50) * 0.45;
          const grd = g.createLinearGradient(0, py(2.04), 0, py(2.04 - len));
          grd.addColorStop(0, "rgba(40,22,14,0.35)"); grd.addColorStop(1, "rgba(40,22,14,0)");
          g.fillStyle = grd; g.fillRect(x + (j - 1) * 6, py(2.04), 2 + rr("kcs", i * 7 + j) * 3, py(2.04 - len) - py(2.04));
        }
      }
    }
    // brake dust and grime toward the bottom, darker over the bogies
    let grd = g.createLinearGradient(0, py(1.75), 0, H);
    grd.addColorStop(0, "rgba(52,34,22,0)"); grd.addColorStop(1, "rgba(52,34,22,0.55)");
    g.fillStyle = grd; g.fillRect(0, py(1.75), W, H - py(1.75));
    for (const b of [-KC.bogieAt, KC.bogieAt]) {
      const rg = g.createRadialGradient(px(b), H, 10, px(b), H, 260);
      rg.addColorStop(0, "rgba(40,28,20,0.5)"); rg.addColorStop(1, "rgba(40,28,20,0)");
      g.fillStyle = rg; g.fillRect(px(b) - 300, H - 300, 600, 300);
    }
    // sooty line under the eave
    grd = g.createLinearGradient(0, 0, 0, py(3.55));
    grd.addColorStop(0, "rgba(30,30,30,0.35)"); grd.addColorStop(1, "rgba(30,30,30,0)");
    g.fillStyle = grd; g.fillRect(0, 0, W, py(3.55));
    // stencilled data panels near the ends (white bars: no legible text) and a small yellow square
    for (const e of [-1, 1]) {
      const x = px(e * (L / 2 - 0.55)) - 60;
      g.fillStyle = "rgba(240,236,226,0.85)";
      for (let j = 0; j < 5; j++) g.fillRect(x, py(1.66) + j * 9, 60 + rr("kcd", j + e * 10) * 60, 4);
      g.fillStyle = "#e7c33a"; g.fillRect(px(e * (L / 2 - 1.55)), py(1.62), 22, 22);
    }
    // a few scuffs and chips
    for (let i = 0; i < 160; i++) {
      g.globalAlpha = 0.35; g.fillStyle = rr("kcc", i) > 0.5 ? "#3a1410" : "#c06a5c";
      g.fillRect(rr("kcc", i + 200) * W, py(1.5 + rr("kcc", i + 400) * 0.5), 2 + rr("kcc", i + 600) * 4, 2);
    }
    g.globalAlpha = 1;
  });
  t.repeat.set(1 / L, 1 / (KC.eave - KC.sole));
  t.offset.set(0.5, -KC.sole / (KC.eave - KC.sole));
  return t;
}

/** relief of the stainless side (bump): grooves at the panel joints, fine fluting on the lower body, weld lines and
 * rivet rows along the sole bar, the band edges pressed in */
function liveryBump(): THREE.CanvasTexture {
  const W = 4096, H = 640, y0 = KC.sole, y1 = KC.eave;
  const t = canvasTex("kc-livery-bump", W, H, (g) => {
    const px = (x: number) => (x / L + 0.5) * W;
    const py = (y: number) => (1 - (y - y0) / (y1 - y0)) * H;
    g.fillStyle = "#808080"; g.fillRect(0, 0, W, H);
    // horizontal fluting (corrugation) on the lower body between the sole bar and the cream line
    for (let y = 1.3; y < 1.7; y += 0.045) { g.fillStyle = "#9a9a9a"; g.fillRect(0, py(y), W, 3); g.fillStyle = "#666"; g.fillRect(0, py(y) + 3, W, 2); }
    // the band edges and the seam above the band, pressed in
    g.fillStyle = "#4a4a4a";
    for (const y of [2.05, 3.19, 3.5]) g.fillRect(0, py(y) - 2, W, 4);
    // vertical grooves at every panel joint and a raised weld bead beside each
    for (let k = 0; k <= KC.bays; k++) {
      const x = px(bayX(k) - KC.bay / 2);
      g.fillStyle = "#3a3a3a"; g.fillRect(x - 3, 0, 6, H);
      g.fillStyle = "#b0b0b0"; g.fillRect(x + 4, 0, 2, H);
    }
    // rivet rows along the sole bar and under the eave
    g.fillStyle = "#c8c8c8";
    for (let x = 6; x < W; x += 22) { g.beginPath(); g.arc(x, py(1.27), 2.6, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 11, py(3.62), 2.2, 0, TAU); g.fill(); }
    // dents and ripples
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.25; g.fillStyle = rr("kcbm", i) > 0.5 ? "#000" : "#fff";
      g.beginPath(); g.ellipse(rr("kcbm", i + 100) * W, rr("kcbm", i + 200) * H, 20 + rr("kcbm", i + 300) * 60, 10 + rr("kcbm", i + 400) * 30, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }, false);
  t.repeat.set(1 / L, 1 / (KC.eave - KC.sole));
  t.offset.set(0.5, -KC.sole / (KC.eave - KC.sole));
  return t;
}

/** the laminate lining inside: warm off-white with faint panel joints */
function liningTex(): THREE.CanvasTexture {
  const t = canvasTex("kc-lining", 2048, 256, (g) => {
    g.fillStyle = "#ddd5c3"; g.fillRect(0, 0, 2048, 256);
    g.fillStyle = "rgba(90,80,60,0.25)";
    for (let k = 0; k <= KC.bays; k++) g.fillRect(((bayX(k) - KC.bay / 2) / L + 0.5) * 2048, 0, 2, 256);
    g.fillStyle = "rgba(60,50,40,0.18)"; g.fillRect(0, 220, 2048, 36);
  });
  t.repeat.set(1 / L, 1 / 2.3);
  t.offset.set(0.5, -1.4 / 2.3);
  return t;
}

/** the number board: a dark plate with the coach number in amber (from the prop) */
function boardTex(text: string, ready: boolean): THREE.CanvasTexture {
  return canvasTex(`kc-board-${text}-${ready}`, 512, 180, (g) => {
    g.fillStyle = "#14171a"; g.fillRect(0, 0, 512, 180);
    g.strokeStyle = "#6b7076"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 172);
    if (text) {
      g.fillStyle = "#ffb43a"; g.textAlign = "center"; g.textBaseline = "middle";
      let fs = 120;
      g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
      while (fs > 30 && g.measureText(text).width > 450) { fs -= 6; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; }
      g.fillText(text, 256, 96);
    }
  });
}

// ---- materials ------------------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
type MP = THREE.MeshStandardMaterialParameters;
function mk(key: string, p: MP, hint?: Finish): THREE.MeshStandardMaterial {
  const hit = matCache.get(key);
  if (hit) return hit as THREE.MeshStandardMaterial;
  const m = finish(new THREE.MeshStandardMaterial(p), hint);
  matCache.set(key, m);
  return m;
}
/** the same material on the near side: see-through as `see` rises (quantised so materials are reused) */
function near(key: string, p: () => MP, see: number, hint?: Finish, floor = 0.1): THREE.Material {
  const s = q(see);
  if (s === 0) return mk(key, p(), hint);
  const k = `${key}|see${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const base = mk(key, p(), hint);
  const m = base.clone();
  m.transparent = true;
  m.opacity = base.opacity * (1 - (1 - floor) * s);
  m.depthWrite = s < 0.4;
  matCache.set(k, m);
  return m;
}
function glowM(key: string, base: string, color: string, k: number): THREE.MeshStandardMaterial {
  const s = q(k, 8);
  return mk(`${key}|${s}`, { color: base, roughness: 0.4, metalness: 0.1, emissive: color, emissiveIntensity: 0.05 + s * 2.4 }, "none");
}

const P = {
  red: (): MP => ({ map: liveryTex(), bumpMap: liveryBump(), bumpScale: 2.2, roughness: 0.4, metalness: 0.3 }),
  lining: (): MP => ({ map: liningTex(), roughness: 0.55, metalness: 0 }),
  door: (): MP => ({ map: paintedIron("#9a2e26", "kcdoor"), roughness: 0.45, metalness: 0.25 }),
  glass: (): MP => ({ color: "#1d2a33", roughness: 0.05, metalness: 0.35, transparent: true, opacity: 0.62, depthWrite: false }),
  frosted: (): MP => ({ color: "#c9d2d6", roughness: 0.6, metalness: 0, transparent: true, opacity: 0.85 }),
  rubber: (): MP => ({ color: "#1b1c1e", roughness: 0.85, metalness: 0 }),
  alu: (): MP => ({ color: "#b9bec4", roughness: 0.32, metalness: 0.9 }),
};
type Mats = ReturnType<typeof makeMats>;
let MATS: Mats | null = null;
function makeMats() {
  return {
    red: mk("kc-red", P.red(), "paint"),
    lining: mk("kc-lining", P.lining(), "plastic"),
    door: mk("kc-door", P.door(), "paint"),
    glass: mk("kc-glass", P.glass(), "glass"),
    frosted: mk("kc-frost", P.frosted(), "glass"),
    rubber: mk("kc-rubber", P.rubber(), "rubber"),
    alu: mk("kc-alu", P.alu(), "brushed"),
    steel: mk("kc-steel", { color: "#8e9399", roughness: 0.4, metalness: 0.85 }, "metal"),
    roof: mk("kc-roof", { map: paintedIron("#80858a", "kcroof"), roughness: 0.55, metalness: 0.45 }, "paint"),
    rmpu: mk("kc-rmpu", { map: paintedIron("#a3a8ab", "kcrmpu"), roughness: 0.5, metalness: 0.4 }, "paint"),
    grille: mk("kc-grille", { color: "#2c2f33", roughness: 0.6, metalness: 0.6 }, "metal"),
    under: mk("kc-under", { map: paintedIron("#2c2e30", "kcunder"), roughness: 0.7, metalness: 0.35 }, "paint"),
    bogie: mk("kc-bogie", { map: paintedIron("#303236", "kcbogie"), roughness: 0.62, metalness: 0.4 }, "paint"),
    spring: mk("kc-spring", { color: "#3a3532", roughness: 0.55, metalness: 0.6 }, "metal"),
    wheel: mk("kc-wheel", { color: "#6f6b66", roughness: 0.45, metalness: 0.9 }, "metal"),
    disc: mk("kc-disc", { color: "#c8c4bd", roughness: 0.22, metalness: 1 }, "metal"),
    caliper: mk("kc-caliper", { map: paintedIron("#5b6066", "kccal"), roughness: 0.5, metalness: 0.5 }, "paint"),
    boxGrey: mk("kc-boxgrey", { map: paintedIron("#646a6f", "kcbox"), roughness: 0.55, metalness: 0.4 }, "paint"),
    bellow: mk("kc-bellow", { color: "#34363a", roughness: 0.75, metalness: 0 }, "rubber"),
    stripRed: mk("kc-stripred", { color: "#8f2a23", roughness: 0.4, metalness: 0.35 }, "paint"),
    damper: mk("kc-damper", { color: "#c9a227", roughness: 0.5, metalness: 0.3 }, "paint"),
    tank: mk("kc-tank", { map: paintedIron("#4d5257", "kctank"), roughness: 0.55, metalness: 0.4 }, "paint"),
    hose: mk("kc-hose", { color: "#1e1f21", roughness: 0.8, metalness: 0 }, "rubber"),
    cock: mk("kc-cock", { color: "#c22a1e", roughness: 0.45, metalness: 0.3 }, "paint"),
    floor: mk("kc-floor", { color: "#6f6c66", roughness: 0.75, metalness: 0 }, "plastic"),
    part: mk("kc-part", { color: "#d8cfbc", roughness: 0.55, metalness: 0 }, "plastic"),
    ceil: mk("kc-ceil", { color: "#e6e1d6", roughness: 0.6, metalness: 0 }, "plastic"),
    berth: mk("kc-berth", { color: "#2f4b7c", roughness: 0.5, metalness: 0 }, "plastic"),
    pan: mk("kc-pan", { color: "#9ea3a8", roughness: 0.4, metalness: 0.8 }, "brushed"),
    curtain: mk("kc-curtain", { color: "#3d5f96", roughness: 0.92, metalness: 0, side: THREE.DoubleSide }, "rubber"),
    pillow: mk("kc-pillow", { color: "#eeeae0", roughness: 0.9, metalness: 0 }, "clay"),
    cloth: mk("kc-cloth", { color: "#ffffff", roughness: 0.92, metalness: 0 }, "clay"),
    blanket: mk("kc-blanket", { color: "#7b4232", roughness: 0.95, metalness: 0 }, "clay"),
    sheet: mk("kc-sheet", { color: "#f1ede3", roughness: 0.9, metalness: 0 }, "clay"),
    skin: mk("kc-skin", { color: "#94654a", roughness: 0.6, metalness: 0 }, "clay"),
    hair: mk("kc-hair", { color: "#17120f", roughness: 0.7, metalness: 0 }, "clay"),
    shirt: mk("kc-shirt", { color: "#d8d2c2", roughness: 0.85, metalness: 0 }, "clay"),
    case: mk("kc-case", { color: "#ffffff", roughness: 0.35, metalness: 0.1 }, "plastic"),
    bag: mk("kc-bag", { color: "#4b5b3a", roughness: 0.9, metalness: 0 }, "rubber"),
    shoe: mk("kc-shoe", { color: "#3a2618", roughness: 0.5, metalness: 0 }, "plastic"),
    bottle: mk("kc-bottle", { color: "#a9d4ef", roughness: 0.1, metalness: 0, transparent: true, opacity: 0.6 }, "glass"),
    knuckle: mk("kc-knuckle", { map: paintedIron("#3a3b3c", "kcknk"), roughness: 0.5, metalness: 0.6 }, "metal"),
  };
}
const useMats = () => useMemo(() => (MATS ??= makeMats()), []);

// ---- shared geometry --------------------------------------------------------------------------------------------------

function rrPath<T extends THREE.Path>(p: T, x0: number, y0: number, x1: number, y1: number, r: number): T {
  p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r);
  p.lineTo(x1, y1 - r); p.quadraticCurveTo(x1, y1, x1 - r, y1);
  p.lineTo(x0 + r, y1); p.quadraticCurveTo(x0, y1, x0, y1 - r);
  p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0);
  return p;
}
type Hole = { x0: number; y0: number; x1: number; y1: number; r: number };
const TOILET_X = 9.8;
const HOLES: Hole[] = [
  ...Array.from({ length: KC.bays }, (_, i) => ({ x0: bayX(i) - KC.winW / 2, y0: KC.winLo, x1: bayX(i) + KC.winW / 2, y1: KC.winHi, r: 0.1 })),
  ...[-1, 1].map((e) => ({ x0: e * TOILET_X - 0.24, y0: 2.52, x1: e * TOILET_X + 0.24, y1: 3.0, r: 0.06 })),
  ...[-1, 1].map((e) => ({ x0: e * KC.doorX - KC.doorW / 2, y0: KC.floor, x1: e * KC.doorX + KC.doorW / 2, y1: KC.doorHi, r: 0.08 })),
];
function wallShape(y0: number, y1: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-L / 2, y0); s.lineTo(L / 2, y0); s.lineTo(L / 2, y1); s.lineTo(-L / 2, y1); s.closePath();
  for (const h of HOLES) s.holes.push(rrPath(new THREE.Path(), h.x0, Math.max(h.y0, y0 + 0.02), h.x1, Math.min(h.y1, y1 - 0.02), h.r));
  return s;
}
/** the roof's curve across (a superellipse: flat on top, tight at the eaves) */
function roofPts(hw: number, eave: number, h: number, n = 28): THREE.Vector2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const z = -hw * Math.cos((Math.PI * i) / n);
    const y = eave + h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / hw, 2.6)), 1 / 2.6);
    return new THREE.Vector2(z, y);
  });
}
function shellShape(hw: number, eave: number, h: number, t: number): THREE.Shape {
  const out = roofPts(hw, eave, h);
  const inn = roofPts(hw - t, eave, h - t).reverse();
  const s = new THREE.Shape(out);
  for (const p of inn) s.lineTo(p.x, p.y);
  s.closePath();
  return s;
}
function endShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-HW, KC.sole); s.lineTo(HW, KC.sole);
  for (const p of roofPts(HW, KC.eave, KC.roof - KC.eave).reverse()) s.lineTo(p.x, p.y);
  s.closePath();
  s.holes.push(rrPath(new THREE.Path(), -0.5, KC.floor, 0.5, KC.doorHi, 0.1));
  return s;
}
function ringShape(w: number, h: number, t: number, r: number): THREE.Shape {
  const s = rrPath(new THREE.Shape(), -w / 2, -h / 2, w / 2, h / 2, r);
  s.holes.push(rrPath(new THREE.Path(), -w / 2 + t, -h / 2 + t, w / 2 - t, h / 2 - t, Math.max(0.01, r - t * 0.6)));
  return s;
}
/** a coil spring along y (unit height), wire radius `wr` */
function springGeo(R: number, coils: number, wr: number): THREE.BufferGeometry {
  const n = coils * 24;
  const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * coils * TAU; return new THREE.Vector3(R * Math.cos(a), t, R * Math.sin(a)); });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, wr, 8, false);
}
/** a railway wheel: hub, web, rim and flange (axis y, flange toward -y) */
function wheelGeo(): THREE.BufferGeometry {
  const R = KC.wheelR;
  const pts: [number, number][] = [
    [0, -0.1], [0.125, -0.1], [0.14, -0.035], [0.34, -0.022], [0.37, -0.068], [R + 0.03, -0.068], [R + 0.032, -0.05],
    [R + 0.012, -0.03], [R, -0.012], [R - 0.008, 0.068], [0.375, 0.068], [0.35, 0.026], [0.14, 0.035], [0.125, 0.1], [0, 0.1],
  ];
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48);
}
/** pleated cloth: a sheet with folds along its width (x), hanging down from y = 0 */
function pleatGeo(w: number, h: number, folds: number, amp: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h, folds * 6, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, amp * Math.sin(((x + w / 2) / w) * folds * TAU));
    p.setY(i, p.getY(i) - h / 2);
  }
  g.computeVertexNormals();
  return g;
}
/** a shoe's side outline, extruded across */
function shoeGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.quadraticCurveTo(0.16, 0.0, 0.15, 0.04); s.quadraticCurveTo(0.12, 0.065, 0.04, 0.07);
  s.lineTo(-0.06, 0.1); s.lineTo(-0.12, 0.1); s.quadraticCurveTo(-0.14, 0.06, -0.13, 0);
  return bevelExtrude(s, 0.09, 0.012);
}
/** a knuckle coupler head in plan (x forward, y across), extruded in height */
function knuckleGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.12, -0.16); s.lineTo(0.06, -0.2); s.quadraticCurveTo(0.2, -0.2, 0.2, -0.06); s.lineTo(0.14, -0.04);
  s.lineTo(0.13, 0.08); s.quadraticCurveTo(0.2, 0.12, 0.17, 0.2); s.lineTo(0.06, 0.22); s.lineTo(-0.12, 0.16); s.closePath();
  return bevelExtrude(s, 0.3, 0.025);
}
/** a side frame of the FIAT bogie in elevation: ends over the axle boxes, a dropped middle for the secondary springs */
function sideFrameGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const top: [number, number][] = [[-1.65, 1.1], [-0.98, 1.1], [-0.72, 0.88], [0.72, 0.88], [0.98, 1.1], [1.65, 1.1]];
  const bot: [number, number][] = [[1.65, 0.95], [1.06, 0.95], [0.8, 0.7], [-0.8, 0.7], [-1.06, 0.95], [-1.65, 0.95]];
  s.moveTo(top[0]![0], top[0]![1]);
  for (const [x, y] of [...top.slice(1), ...bot]) s.lineTo(x, y);
  s.closePath();
  return bevelExtrude(s, 0.22, 0.02);
}
/** a blanket over a lying body, in side profile (x along the berth, y up), extruded across */
function blanketGeo(x0: number, x1: number, hump: (x: number) => number, w: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const n = 24;
  s.moveTo(x0, 0);
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); s.lineTo(x, hump(x)); }
  s.lineTo(x1, 0); s.closePath();
  return bevelExtrude(s, w, 0.05, 3, 8);
}

type Geos = ReturnType<typeof makeGeos>;
let GEOS: Geos | null = null;
function makeGeos() {
  return {
    wall: bevelExtrude(wallShape(KC.sole, KC.eave), 0.06, 0.012),
    lining: bevelExtrude(wallShape(1.4, 3.6), 0.03, 0.006),
    roof: bevelExtrude(shellShape(HW, KC.eave, KC.roof - KC.eave, 0.04), L, 0.015),
    ceil: bevelExtrude(shellShape(HW - 0.1, 3.58, 0.4, 0.02), L - 0.3, 0.005),
    end: bevelExtrude(endShape(), 0.06, 0.012),
    winRing: bevelExtrude(ringShape(KC.winW + 0.08, KC.winHi - KC.winLo + 0.08, 0.07, 0.13), 0.035, 0.01),
    toiRing: bevelExtrude(ringShape(0.54, 0.54, 0.05, 0.08), 0.03, 0.008),
    bellows: bevelExtrude(ringShape(1.38, 2.32, 0.15, 0.14), 0.04, 0.012),
    face: bevelExtrude(ringShape(1.42, 2.36, 0.1, 0.14), 0.05, 0.012),
    spring1: springGeo(0.1, 5, 0.022),
    spring2: springGeo(0.14, 5, 0.028),
    wheel: wheelGeo(),
    sideFrame: sideFrameGeo(),
    knuckle: knuckleGeo(),
    shoe: shoeGeo(),
    pleatBay: pleatGeo(1, 1.5, 6, 0.035),
    pleatSide: pleatGeo(1, 1.9, 6, 0.035),
    bottle: new THREE.LatheGeometry([[0, 0], [0.035, 0], [0.037, 0.01], [0.037, 0.17], [0.02, 0.21], [0.015, 0.23], [0, 0.23]].map(([a, b]) => new THREE.Vector2(a, b)), 20),
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 18),
    sphere: new THREE.SphereGeometry(1, 18, 12),
    torus: new THREE.TorusGeometry(1, 0.06, 6, 28),
    bayBerth: bevelBoxGeometry([0.6, 0.1, 1.88], 0.035),
    sideBerth: bevelBoxGeometry([1.8, 0.1, 0.58], 0.035),
    pillow: bevelBoxGeometry([0.42, 0.1, 0.3], 0.045),
    bedroll: bevelBoxGeometry([0.5, 0.14, 0.36], 0.05),
    lump: bevelBoxGeometry([0.5, 0.17, 1.55], 0.075),
    suitcase: bevelBoxGeometry([0.62, 0.24, 0.42], 0.03),
    louvre: new THREE.BoxGeometry(0.06, 0.02, 0.32),
  };
}
const useGeos = () => useMemo(() => (GEOS ??= makeGeos()), []);

// ---- instancing -------------------------------------------------------------------------------------------------------

type It = { p: V3; r?: V3; s?: V3; o?: THREE.EulerOrder; c?: string };
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; list: It[]; shadow?: boolean }> = ({ geo, mat, list, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    list.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(it.r?.[0] ?? 0, it.r?.[1] ?? 0, it.r?.[2] ?? 0, it.o ?? "XYZ");
      o.scale.set(...(it.s ?? [1, 1, 1]));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (it.c) m.setColorAt(i, col.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!list.length) return null;
  return <instancedMesh key={list.length} ref={ref} args={[geo, mat, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
/** a bar from a to b of radius r (a unit-cylinder instance) */
function rod(a: V3, b: V3, r: number): It {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return { p: va.add(vb).multiplyScalar(0.5).toArray() as V3, r: [e.x, e.y, e.z], s: [r, d.length(), r] };
}
const box = (p: V3, s: V3, c?: string): It => ({ p, s, c });

/** a bevelled box mesh (args w, h, d), casting and taking shadows */
const BB: React.FC<{ args: V3; position?: V3; material: THREE.Material; radius?: number; castShadow?: boolean }> = ({ args, position, material, radius, castShadow = true }) => (
  <mesh position={position} material={material} castShadow={castShadow} receiveShadow><BevelGeometry args={args} radius={radius} /></mesh>
);

// ---- the bogie ----------------------------------------------------------------------------------------------------------

/** a FIAT bogie centred at bx (coach frame); `spin` is the wheels' turn in radians */
const Bogie: React.FC<{ bx: number; spin: number }> = ({ bx, spin }) => {
  const G = useGeos();
  const M = useMats();
  const axles = [-KC.wheelBase / 2, KC.wheelBase / 2].map((d) => bx + d);
  const g = KC.gauge / 2;
  const inward = (ax: number) => -Math.sign(ax - bx);
  const wheels: It[] = axles.flatMap((ax) => [-1, 1].map((s) => ({ p: [ax, AXLE_Y, s * g] as V3, r: [(s * Math.PI) / 2, 0, spin] as V3, o: "ZYX" as const })));
  // balance holes on each wheel's outer web, turning with it
  const holes: It[] = axles.flatMap((ax) => [-1, 1].flatMap((s) => [0, 1, 2, 3].map((k) => {
    const a = spin + (k * TAU) / 4;
    return { p: [ax + 0.25 * Math.cos(a), AXLE_Y + 0.25 * Math.sin(a), s * (g + 0.03)] as V3, r: [Math.PI / 2, 0, 0] as V3, s: [0.028, 0.02, 0.028] as V3 };
  })));
  const cylZ = (p: V3, rad: number, len: number): It => ({ p, r: [Math.PI / 2, 0, 0], s: [rad, len, rad] });
  const discs: It[] = axles.flatMap((ax) => [-0.42, 0.42].flatMap((z) => [-0.04, 0.04].map((dz) => cylZ([ax, AXLE_Y, z + dz], 0.34, 0.035))));
  const discCore: It[] = axles.flatMap((ax) => [-0.42, 0.42].map((z) => cylZ([ax, AXLE_Y, z], 0.325, 0.05)));
  const discHubs: It[] = axles.flatMap((ax) => [-0.42, 0.42].map((z) => cylZ([ax, AXLE_Y, z], 0.14, 0.16)));
  const calipers: It[] = axles.flatMap((ax) => [-0.42, 0.42].map((z) => box([ax + inward(ax) * 0.33, AXLE_Y + 0.04, z], [0.17, 0.36, 0.24])));
  const brakeCyl: It[] = axles.flatMap((ax) => [-0.42, 0.42].map((z) => ({ p: [ax + inward(ax) * 0.47, AXLE_Y + 0.08, z] as V3, r: [0, 0, Math.PI / 2] as V3, s: [0.075, 0.22, 0.075] as V3 })));
  const axleRods: It[] = axles.map((ax) => cylZ([ax, AXLE_Y, 0], 0.085, 2.0));
  const boxes: It[] = axles.flatMap((ax) => [-1, 1].map((s) => cylZ([ax, AXLE_Y, s * 1.02], 0.145, 0.2)));
  const covers: It[] = axles.flatMap((ax) => [-1, 1].map((s) => cylZ([ax, AXLE_Y, s * 1.13], 0.12, 0.03)));
  const bolts: It[] = axles.flatMap((ax) => [-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, k) => {
    const a = (k * TAU) / 6 + 0.3;
    return cylZ([ax + 0.095 * Math.cos(a), AXLE_Y + 0.095 * Math.sin(a), s * 1.15], 0.014, 0.025);
  })));
  const springLo = AXLE_Y + 0.145;
  const prim: It[] = axles.flatMap((ax) => [-1, 1].map((s) => ({ p: [ax, springLo, s * 1.02] as V3, s: [1, 0.95 - springLo, 1] as V3 })));
  const sec: It[] = [-0.36, 0.36].flatMap((dx) => [-1, 1].map((s) => ({ p: [bx + dx, 0.88, s * 1.02] as V3, s: [1, 0.24, 1] as V3 })));
  const arms: It[] = axles.flatMap((ax) => [-1, 1].map((s) => box([ax + inward(ax) * 0.3, AXLE_Y - 0.03, s * 1.02], [0.5, 0.09, 0.13])));
  const vdamp: It[] = [-1, 1].flatMap((e) => [-1, 1].map((s) => rod([bx + e * 0.62, 0.78, s * 1.18], [bx + e * 0.66, 1.17, s * 1.2], 0.045)));
  const ydamp: It[] = [-1, 1].map((s) => rod([bx - 0.95, 1.0, s * 1.22], [bx - 1.7, 1.08, s * 1.3], 0.05));
  const ydampRod: It[] = [-1, 1].map((s) => rod([bx - 0.7, 0.99, s * 1.21], [bx - 1.0, 1.0, s * 1.22], 0.022));
  return (
    <group>
      <Inst geo={G.wheel} mat={M.wheel} list={wheels} />
      <Inst geo={G.cyl} mat={M.grille} list={holes} shadow={false} />
      <Inst geo={G.cyl} mat={M.steel} list={axleRods} />
      <Inst geo={G.cyl} mat={M.disc} list={discs} />
      <Inst geo={G.cyl} mat={M.grille} list={discCore} />
      <Inst geo={G.cyl} mat={M.bogie} list={discHubs} />
      <Inst geo={G.box} mat={M.caliper} list={calipers} />
      <Inst geo={G.cyl} mat={M.bogie} list={brakeCyl} />
      <Inst geo={G.cyl} mat={M.bogie} list={boxes} />
      <Inst geo={G.cyl} mat={M.steel} list={covers} />
      <Inst geo={G.cyl} mat={M.steel} list={bolts} shadow={false} />
      <Inst geo={G.spring1} mat={M.spring} list={prim} />
      <Inst geo={G.spring2} mat={M.spring} list={sec} />
      <Inst geo={G.box} mat={M.bogie} list={arms} />
      <Inst geo={G.cyl} mat={M.damper} list={vdamp} />
      <Inst geo={G.cyl} mat={M.damper} list={ydamp} />
      <Inst geo={G.cyl} mat={M.steel} list={ydampRod} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={G.sideFrame} material={M.bogie} position={[bx, 0, s * 1.02]} castShadow receiveShadow />
      ))}
      {/* transoms and the spring caps */}
      {[-0.42, 0.42].map((dx) => <BB key={dx} args={[0.24, 0.16, 2.0]} position={[bx + dx, 0.78, 0]} material={M.bogie} />)}
      {[-1, 1].map((s) => <BB key={s} args={[0.95, 0.05, 0.3]} position={[bx, 0.88 + 0.245, s * 1.02]} material={M.bogie} />)}
      {/* the body bolster the secondary springs carry, and the yaw damper brackets */}
      <BB args={[0.55, 0.1, 2.5]} position={[bx, KC.sole - 0.05, 0]} material={M.under} />
      {[-1, 1].map((s) => <BB key={s} args={[0.14, 0.22, 0.14]} position={[bx - 1.74, 1.12, s * 1.31]} material={M.under} />)}
    </group>
  );
};

// ---- the sleeping passenger -------------------------------------------------------------------------------------------

const Ball: React.FC<{ m: THREE.Material; p: V3; s: V3; rz?: number; shadow?: boolean }> = ({ m, p, s, rz = 0, shadow = true }) => {
  const G = useGeos();
  return <mesh geometry={G.sphere} material={m} position={p} scale={s} rotation-z={rz} castShadow={shadow} />;
};

/** the hero passenger on the near lower side berth, lying along x, head toward -x; `up` 0 asleep, 1 up on his elbow */
const Sleeper: React.FC<{ up: number; f: number }> = ({ up, f }) => {
  const M = useMats();
  const G = useGeos();
  const legs = useMemo(() => blanketGeo(-0.05, 0.98, (x) => {
    const hip = 0.2 * Math.exp(-((x - 0.05) ** 2) / 0.05);
    const knee = 0.15 * Math.exp(-((x - 0.45) ** 2) / 0.03);
    const feet = 0.17 * Math.exp(-((x - 0.88) ** 2) / 0.006);
    return 0.06 + Math.max(hip, knee, feet, 0.11 - 0.05 * x);
  }, 0.46), []);
  const chest = useMemo(() => blanketGeo(-0.55, 0.02, (x) => 0.06 + 0.15 * Math.exp(-((x + 0.28) ** 2) / 0.05), 0.46), []);
  const a = up * 1.05; // torso lift about the hip
  const breath = 1 + 0.045 * Math.sin((f / 30) * (TAU / 4.2)) * (1 - up);
  return (
    <group>
      <mesh geometry={G.pillow} material={M.pillow} position={[-0.72, 0.05, 0.02]} castShadow receiveShadow />
      <mesh geometry={legs} material={M.blanket} castShadow receiveShadow />
      <group position={[0.02, 0, 0]} rotation-z={-a}>
        <group scale={[1 - 0.75 * up, breath, 1]}>
          <mesh geometry={chest} material={M.blanket} castShadow receiveShadow />
          {/* the white sheet folded over at the blanket's top edge */}
          <mesh material={M.sheet} position={[-0.53, 0.14, 0]} rotation-z={0.15} castShadow><BevelGeometry args={[0.07, 0.17, 0.48]} radius={0.025} /></mesh>
        </group>
        <Ball m={M.shirt} p={[-0.58, 0.15, 0]} s={[0.1, 0.12, 0.2]} />
        <group position={[-0.72, 0.17 + 0.02 * up, 0]} rotation-z={-0.1 + up * 0.25} rotation-y={up * 0.35}>
          <Ball m={M.skin} p={[0, 0, 0]} s={[0.1, 0.105, 0.085]} />
          <Ball m={M.hair} p={[-0.018, 0.014, -0.014]} s={[0.104, 0.1, 0.082]} />
          <Ball m={M.skin} p={[0.012, -0.012, 0.086]} s={[0.016, 0.022, 0.016]} shadow={false} />
          <Ball m={M.skin} p={[0, -0.005, -0.088]} s={[0.022, 0.03, 0.012]} shadow={false} />
          {/* closed eyes as two dark lines, opening as he wakes */}
          {[-1, 1].map((s) => <Ball key={s} m={M.hair} p={[0.035 + s * 0.035, 0.022, 0.078]} s={[0.018, 0.004 + 0.01 * up, 0.006]} shadow={false} />)}
        </group>
        {/* his arm out over the blanket, hand near the face */}
        <Ball m={M.shirt} p={[-0.38, 0.21 + 0.03 * (breath - 1), 0.12]} s={[0.17, 0.045, 0.05]} rz={0.12} />
        <Ball m={M.skin} p={[-0.56, 0.2, 0.16]} s={[0.12, 0.035, 0.04]} rz={0.3} />
        <Ball m={M.skin} p={[-0.68, 0.19, 0.16]} s={[0.04, 0.025, 0.045]} />
      </group>
    </group>
  );
};

// ---- the interior ---------------------------------------------------------------------------------------------------------

const BLANKETS = ["#7b4232", "#5d6b7d", "#8a6a3a", "#6b3b4a", "#4f6a56"];
const CASES = ["#30353f", "#8a2a2a", "#2d4f6e", "#6b6f74", "#4e3a2c"];

const Interior: React.FC<{ night: number; f: number; sleeper: number }> = ({ night, f, sleeper }) => {
  const G = useGeos();
  const M = useMats();
  const F = KC.floor;
  const list = useMemo(() => {
    const tiers = [0.45, 1.2, 1.95];
    const bayB: It[] = [], pans: It[] = [], chains: It[] = [], pillows: It[] = [], rolls: It[] = [], lumps: It[] = [], heads: It[] = [];
    const sideB: It[] = [], sidePans: It[] = [], cases: It[] = [], reading: It[] = [], tables: It[] = [], bottles: It[] = [];
    const ladRails: It[] = [], rungs: It[] = [], cBay: It[] = [], cSide: It[] = [];
    for (let i = 0; i < KC.bays; i++) {
      const bx = bayX(i);
      for (const s of [-1, 1]) {
        const x = bx + s * 0.675;
        tiers.forEach((t, k) => {
          const y = F + t - 0.05;
          bayB.push({ p: [x, y, -0.56] });
          pans.push(box([x, y - 0.075, -0.56], [0.62, 0.04, 1.9]));
          reading.push(box([bx + s * 0.95, y + 0.42, -1.25], [0.05, 0.08, 0.18]));
          const seed = i * 10 + (s + 1) * 3 + k;
          const occ = rr("kco", seed);
          if (occ < 0.42) {
            // someone asleep under a blanket, head at the window end
            lumps.push({ p: [x, y + 0.13, -0.42], c: BLANKETS[Math.floor(rr("kcb", seed) * BLANKETS.length)]! });
            heads.push({ p: [x, y + 0.15, -1.28], s: [0.085, 0.09, 0.1] });
            pillows.push({ p: [x, y + 0.1, -1.3], r: [0, Math.PI / 2, 0] });
          } else if (occ < 0.75) {
            rolls.push({ p: [x, y + 0.12, -1.2], r: [0, Math.PI / 2 + (rr("kcr", seed) - 0.5) * 0.3, 0] });
            pillows.push({ p: [x, y + 0.1, -0.7], r: [0, Math.PI / 2, 0] });
          }
          if (k === 1) for (const dx of [-0.24, 0.24]) chains.push(rod([x + dx, y, 0.32], [x + dx, F + tiers[2]! - 0.1, 0.32], 0.008));
        });
        if (rr("kccase", i * 2 + s) < 0.7) {
          cases.push({ p: [x + (rr("kcx", i * 2 + s) - 0.5) * 0.08, F + 0.12, -0.7 + rr("kcz", i) * 0.3], r: [0, Math.PI / 2, 0], c: CASES[Math.floor(rr("kccc", i * 2 + s) * CASES.length)]! });
        }
      }
      // the side berths along the near wall
      for (const t of [KC.lower, 1.75]) {
        sideB.push({ p: [bx, F + t - 0.05, KC.sideZ] });
        sidePans.push(box([bx, F + t - 0.125, KC.sideZ], [1.82, 0.04, 0.6]));
      }
      if (i !== SLEEPER_BAY && rr("kcsb", i) < 0.5) {
        lumps.push({ p: [bx + 0.1, F + KC.lower + 0.08, KC.sideZ], r: [0, Math.PI / 2, 0], c: BLANKETS[Math.floor(rr("kcsc", i) * BLANKETS.length)]! });
        heads.push({ p: [bx - 0.72, F + KC.lower + 0.1, KC.sideZ], s: [0.1, 0.09, 0.085] });
      }
      // the fold table under the far window, a bottle on some
      tables.push(box([bx, F + 0.78, -1.44], [0.42, 0.03, 0.22]));
      if (rr("kcbt", i) < 0.6) bottles.push({ p: [bx + (rr("kcbx", i) - 0.5) * 0.25, F + 0.795, -1.44] });
      // the side upper berth's ladder at its end
      const lx = bx + 0.86;
      ladRails.push(rod([lx, F, 0.93], [lx, F + 1.75, 0.93], 0.016), rod([lx, F, 1.43], [lx, F + 1.75, 1.43], 0.016));
      for (let k = 1; k <= 4; k++) rungs.push(rod([lx, F + k * 0.34, 0.93], [lx, F + k * 0.34, 1.43], 0.012));
      // curtains: the bay's aisle curtains bunched or drawn, the side berth curtain bunched at its end
      const w = i === SLEEPER_BAY ? 0.25 : 0.25 + rr("kccur", i) * 0.4;
      cBay.push({ p: [bx - KC.bay / 2 + 0.05 + w / 2, F + 2.05, 0.42], s: [w, 1, 1] });
      cBay.push({ p: [bx + KC.bay / 2 - 0.17, F + 2.05, 0.42], s: [0.24, 1, 1] });
      cSide.push({ p: [bx - KC.bay / 2 + 0.2, F + 2.05, 0.9], s: [0.3, 1, 1] });
    }
    // a ladder on the aisle edge of each partition between bays
    for (let k = 1; k < KC.bays; k++) {
      const x = bayX(k) - KC.bay / 2;
      for (const d of [-0.12, 0.12]) ladRails.push(rod([x + d, F, 0.42], [x + d, F + 1.95, 0.42], 0.016));
      for (let j = 1; j <= 6; j++) rungs.push(rod([x - 0.12, F + j * 0.3, 0.42], [x + 0.12, F + j * 0.3, 0.42], 0.012));
    }
    const parts = Array.from({ length: KC.bays + 1 }, (_, k) => box([bayX(k) - KC.bay / 2, F + 1.2, -0.56], [0.04, 2.4, 1.9]));
    const strips = Array.from({ length: KC.bays }, (_, i) => box([bayX(i), 3.9, 0.62], [1.3, 0.03, 0.14]));
    const lamps = [
      ...Array.from({ length: KC.bays }, (_, i): It => ({ p: [bayX(i) + 0.82, 3.9, 0.62], s: [0.11, 0.04, 0.11] })),
      ...Array.from({ length: KC.bays }, (_, i): It => ({ p: [bayX(i), KC.winHi + 0.3, -(HW - 0.11)], r: [Math.PI / 2, 0, 0], s: [0.09, 0.04, 0.09] })),
      ...Array.from({ length: KC.bays }, (_, i): It => ({ p: [bayX(i) - 0.55, F + 2.6, 0.43], r: [Math.PI / 2, 0, 0], s: [0.06, 0.03, 0.06] })),
    ];
    const lampBases = lamps.map((l): It => ({ p: l.p, r: l.r, s: [l.s![0] * 1.35, l.s![1] * 0.6, l.s![2] * 1.35] }));
    const rails = [0.42, 0.9].map((z) => rod([bayX(0) - KC.bay / 2, F + 2.07, z], [bayX(KC.bays - 1) + KC.bay / 2, F + 2.07, z], 0.012));
    return { bayB, pans, chains, pillows, rolls, lumps, heads, sideB, sidePans, cases, reading, tables, bottles, ladRails, rungs, cBay, cSide, parts, strips, lamps, lampBases, rails };
  }, [F]);
  const day = 1 - night;
  const bx = bayX(SLEEPER_BAY);
  return (
    <group>
      <BB args={[L - 0.2, 0.05, KC.width - 0.2]} position={[0, F - 0.025, 0]} material={M.floor} castShadow={false} />
      <mesh position={[0, F + 0.002, 0.65]} material={M.alu}><boxGeometry args={[L - 6, 0.004, 0.02]} /></mesh>
      <Inst geo={G.box} mat={M.part} list={list.parts} />
      {/* the toilet blocks at the ends with their doors */}
      {[-1, 1].map((e) => (
        <group key={e}>
          <BB args={[1.5, 2.3, 1.6]} position={[e * 9.65, F + 1.15, -0.7]} material={M.part} />
          <BB args={[1.5, 2.3, 0.6]} position={[e * 9.65, F + 1.15, 1.2]} material={M.part} />
          <mesh position={[e * (9.65 - 0.76), F + 1.0, -0.4]} material={M.alu}><BevelGeometry args={[0.03, 1.95, 0.7]} /></mesh>
        </group>
      ))}
      <Inst geo={G.bayBerth} mat={M.berth} list={list.bayB} />
      <Inst geo={G.box} mat={M.pan} list={list.pans} />
      <Inst geo={G.sideBerth} mat={M.berth} list={list.sideB} />
      <Inst geo={G.box} mat={M.pan} list={list.sidePans} />
      <Inst geo={G.cyl} mat={M.steel} list={list.chains} shadow={false} />
      <Inst geo={G.cyl} mat={M.alu} list={list.ladRails} />
      <Inst geo={G.cyl} mat={M.alu} list={list.rungs} />
      <Inst geo={G.pillow} mat={M.pillow} list={list.pillows} />
      <Inst geo={G.bedroll} mat={M.sheet} list={list.rolls} />
      <Inst geo={G.lump} mat={M.cloth} list={list.lumps} />
      <Inst geo={G.sphere} mat={M.hair} list={list.heads} />
      <Inst geo={G.suitcase} mat={M.case} list={list.cases} />
      <Inst geo={G.box} mat={M.grille} list={list.tables} />
      <Inst geo={G.bottle} mat={M.bottle} list={list.bottles} shadow={false} />
      <Inst geo={G.pleatBay} mat={M.curtain} list={list.cBay} />
      <Inst geo={G.pleatSide} mat={M.curtain} list={list.cSide} />
      <Inst geo={G.cyl} mat={M.alu} list={list.rails} shadow={false} />
      <Inst geo={G.box} mat={glowM("kc-read", "#cfc6b0", "#ffd9a0", 0.35 + 0.25 * night)} list={list.reading} shadow={false} />
      {/* the ceiling: curved panels, the AC duct with its diffuser slots, light strips and the blue night lamps */}
      <mesh geometry={G.ceil} material={M.ceil} rotation-y={Math.PI / 2} />
      <BB args={[L - 5, 0.12, 0.7]} position={[0, 3.86, -0.35]} material={M.ceil} castShadow={false} />
      {[-0.55, -0.15].map((z) => <mesh key={z} position={[0, 3.795, z]} material={M.grille}><boxGeometry args={[L - 5.2, 0.005, 0.05]} /></mesh>)}
      <Inst geo={G.box} mat={glowM("kc-strip", "#f3f1ea", "#fff6e2", 0.85 * day)} list={list.strips} shadow={false} />
      <Inst geo={G.cyl} mat={M.alu} list={list.lampBases} shadow={false} />
      <Inst geo={G.cyl} mat={glowM("kc-night", "#8aa0c8", "#3a6dff", 0.1 + 0.9 * night)} list={list.lamps} shadow={false} />
      {/* the hero passenger, his shoes and bag under the berth */}
      <group position={[bx, F + KC.lower, KC.sideZ]}>
        <Sleeper up={sleeper} f={f} />
      </group>
      <Inst geo={G.shoe} mat={M.shoe} list={[{ p: [bx + 0.25, F, 0.78], r: [0, 0.4, 0] }, { p: [bx + 0.42, F, 0.72], r: [0, -0.2, 0] }]} />
      <mesh material={M.bag} position={[bx - 0.3, F + 0.14, KC.sideZ + 0.05]} castShadow><BevelGeometry args={[0.55, 0.26, 0.32]} radius={0.08} /></mesh>
      {/* inside light: warm by day, blue at night; short reach so the ground outside stays unlit */}
      {[-6, 0, 6].map((x) => (
        <pointLight key={x} position={[x, 3.5, 0.2]} distance={3.2} decay={1.4}
          intensity={lerp(2.2, 1.4, night)} color={new THREE.Color("#ffe8c8").lerp(new THREE.Color("#4d74ff"), night)} />
      ))}
    </group>
  );
};

// ---- the coach ----------------------------------------------------------------------------------------------------------

export type SleeperCoachProps = {
  /** centre of the coach along the track */
  x: number;
  /** track centre across (default 0) */
  z?: number;
  /** distance rolled (metres); turns the wheels */
  roll?: number;
  /** 0..1: the near side turns to glass, showing the berths */
  see?: number;
  /** 0..1: the white lights go off, the blue night lamps come on */
  night?: number;
  /** 0..1: the passenger on the near lower side berth, asleep (0) to up on his elbow (1) */
  sleeper?: number;
  /** the coach number on the boards beside the doors */
  number?: string;
  /** draw the inside (default true; off for far coaches in a long train) */
  inside?: boolean;
};

/** a brake or feed hose hanging from the end beam to its angle cock beside the coupler */
const Hose: React.FC<{ e: number; hz: number }> = ({ e, hz }) => {
  const M = useMats();
  const geo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(e * (L / 2 - 0.02), 1.05, hz),
      new THREE.Vector3(e * (L / 2 + 0.08), 0.86, hz * 0.95),
      new THREE.Vector3(e * (L / 2 + 0.18), 0.9, hz * 0.85),
      new THREE.Vector3(e * (L / 2 + 0.22), 1.02, hz * 0.8),
    ]);
    return new THREE.TubeGeometry(c, 20, 0.028, 8, false);
  }, [e, hz]);
  return (
    <group>
      <mesh geometry={geo} material={M.hose} castShadow />
      <mesh position={[e * (L / 2 - 0.02), 1.1, hz]} material={M.cock} castShadow><BevelGeometry args={[0.08, 0.1, 0.08]} /></mesh>
      <mesh position={[e * (L / 2 + 0.22), 1.04, hz * 0.8]} material={M.steel}><BevelGeometry args={[0.07, 0.06, 0.1]} /></mesh>
    </group>
  );
};

export const SleeperCoach: React.FC<SleeperCoachProps> = ({ x, z = 0, roll = 0, see = 0, night = 0, sleeper = 0, number = "", inside = true }) => {
  const f = useCurrentFrame();
  const G = useGeos();
  const M = useMats();
  const ready = useFontReady(700);
  const spin = -roll / KC.wheelR;
  const s = clamp01(see);
  const nearRed = near("kc-red", P.red, s, "paint", 0.06);
  const nearLining = near("kc-lining", P.lining, s, "plastic", 0);
  const nearGlass = near("kc-glass", P.glass, s, "glass", 0);
  const nearFrame = near("kc-rubber", P.rubber, s, "rubber", 0.15);
  const nearDoor = near("kc-door", P.door, s, "paint", 0.08);
  const nearFrost = near("kc-frost", P.frosted, s, "glass", 0.1);
  const nearAlu = near("kc-alu", P.alu, s, "brushed", 0.2);
  const nearStrip = near("kc-stripred", () => ({ color: "#8f2a23", roughness: 0.4, metalness: 0.35 }), s, "paint", 0.06);
  const board = useMemo(() => new THREE.MeshBasicMaterial({ map: boardTex(number, ready), toneMapped: false }), [number, ready]);
  const st = useMemo(() => {
    const winRings = (zs: number): It[] => Array.from({ length: KC.bays }, (_, i) => ({ p: [bayX(i), (KC.winLo + KC.winHi) / 2, zs] }));
    const rx = (e: number, d: number) => e * KC.doorX + d * (KC.doorW / 2 + 0.07);
    const handrails = (sd: number): It[] => [-1, 1].flatMap((e) => [-1, 1].map((d) => rod([rx(e, d), 1.62, sd * (HW + 0.06)], [rx(e, d), 3.2, sd * (HW + 0.06)], 0.016)));
    const standoffs = (sd: number): It[] => [-1, 1].flatMap((e) => [-1, 1].flatMap((d) => [1.7, 3.1].map((y) => rod([rx(e, d), y, sd * HW], [rx(e, d), y, sd * (HW + 0.07)], 0.012))));
    const crossB = Array.from({ length: 15 }, (_, i) => box([-L / 2 + 0.8 + i * ((L - 1.6) / 14), 1.14, 0], [0.12, 0.14, KC.width - 0.3]));
    const louvres = [-1, 1].flatMap((e) => [-1, 1].flatMap((sd) => Array.from({ length: 16 }, (_, k): It => ({ p: [e * 7.4 - 1.2 + k * 0.16, KC.roof + 0.15, sd * 1.06], r: [sd * 0.5, 0, 0] }))));
    const fanRings = [-1, 1].flatMap((e) => [-0.65, 0.65].map((dx): It => ({ p: [e * 7.4 + dx, KC.roof + 0.4, 0], r: [Math.PI / 2, 0, 0], s: [0.34, 0.34, 0.5] })));
    const fanBlades = [-1, 1].flatMap((e) => [-0.65, 0.65].flatMap((dx) => Array.from({ length: 5 }, (_, k): It => {
      const a = (k * TAU) / 5 + e * 0.4 + dx;
      return { p: [e * 7.4 + dx + 0.15 * Math.cos(a), KC.roof + 0.4, 0.15 * Math.sin(a)], r: [0, -a, 0.35], s: [0.26, 0.01, 0.09] };
    })));
    const fanGuard = [-1, 1].flatMap((e) => [-0.65, 0.65].flatMap((dx) => [0, 1, 2, 3].map((k): It => ({ p: [e * 7.4 + dx, KC.roof + 0.425, 0], r: [0, (k * Math.PI) / 4, 0], s: [0.68, 0.012, 0.012] }))));
    const vents = [-3.5, -1.2, 1.2, 3.5].map((vx) => box([vx, KC.roof + 0.03, 0], [0.5, 0.08, 0.36]));
    const gutters = [-1, 1].map((sd) => rod([-L / 2 + 0.1, KC.eave + 0.02, sd * (HW + 0.015)], [L / 2 - 0.1, KC.eave + 0.02, sd * (HW + 0.015)], 0.022));
    const steps = [-1, 1].flatMap((e) => [-1, 1].flatMap((sd) => [1.08, 0.76].map((y) => box([e * KC.doorX, y, sd * (HW - 0.12)], [0.7, 0.035, 0.26]))));
    const stepHangers = [-1, 1].flatMap((e) => [-1, 1].flatMap((sd) => [-1, 1].map((d) => box([e * KC.doorX + d * 0.36, 0.95, sd * (HW - 0.02)], [0.03, 0.42, 0.05]))));
    const bellows = [-1, 1].flatMap((e) => Array.from({ length: 7 }, (_, k): It => ({ p: [e * (L / 2 + 0.025 + k * 0.03), 2.46, 0], r: [0, Math.PI / 2, 0], s: [k % 2 ? 0.95 : 1.02, k % 2 ? 0.975 : 1.01, 1] })));
    const grabs = [-1, 1].flatMap((e) => [-1, 1].map((sd) => rod([e * (L / 2 + 0.06), 1.5, sd * 1.25], [e * (L / 2 + 0.06), 2.6, sd * 1.25], 0.016)));
    const straps = [-4.3, -3.0, 3.0, 4.3].map((tx): It => ({ p: [tx + 0.65, 0.85, 0], r: [0, Math.PI / 2, 0], s: [0.355, 0.355, 0.6] }));
    const pipes = [0.32, -0.32].map((pz) => rod([-L / 2 + 0.1, 1.0, pz], [L / 2 - 0.1, 1.0, pz], 0.026));
    const ribs = Array.from({ length: 7 }, (_, k) => box([1.3 + k * 0.27, 0.84, 1.43], [0.04, 0.5, 0.03]));
    // door seams and handles on the boxes (near and far faces)
    const seams: It[] = [], handles: It[] = [];
    for (const [cx, w, sd] of [[-2.4, 1.8, 1], [-1.4, 1.6, -1], [0.6, 1.2, -1], [-0.2, 0.9, 1], [-4.9, 0.9, -1]] as [number, number, number][]) {
      for (const d of [-0.17, 0.17]) seams.push(box([cx + d * w, 0.84, sd * 1.425], [0.012, 0.5, 0.01]));
      for (const d of [-0.25, 0.25]) handles.push(box([cx + d * w, 0.88, sd * 1.44], [0.03, 0.12, 0.03]));
    }
    // hangers from the sole bar
    const hangers: It[] = [-2.4, -1.4, 0.6, 2.1, -0.2, -4.9].flatMap((cx) => [-0.4, 0.4].map((d) => box([cx + d, 1.14, (cx === -1.4 || cx === 0.6 || cx === -4.9 ? -1 : 1) * 1.2], [0.06, 0.12, 0.3])));
    const drips = (sd: number): It[] => Array.from({ length: KC.bays }, (_, i) => box([bayX(i), KC.winHi + 0.09, sd * (HW + 0.012)], [KC.winW + 0.2, 0.025, 0.03]));
    const covers = (sd: number): It[] => Array.from({ length: KC.bays + 1 }, (_, k) => box([bayX(k) - KC.bay / 2, (KC.sole + 2.04) / 2, sd * (HW + 0.006)], [0.05, 2.04 - KC.sole, 0.014]));
    return { drips, covers, winRings, handrails, standoffs, crossB, louvres, fanRings, fanBlades, fanGuard, vents, gutters, steps, stepHangers, bellows, grabs, straps, pipes, ribs, seams, handles, hangers };
  }, []);
  return (
    <group position={[x, 0, z]}>
      {/* the body: far wall, near wall (see-through), linings, roof and ends */}
      <mesh geometry={G.wall} material={M.red} position={[0, 0, -(HW - 0.03)]} castShadow receiveShadow />
      <mesh geometry={G.wall} material={nearRed} position={[0, 0, HW - 0.03]} castShadow={s < 0.5} receiveShadow />
      <mesh geometry={G.lining} material={M.lining} position={[0, 0, -(HW - 0.09)]} receiveShadow />
      <mesh geometry={G.lining} material={nearLining} position={[0, 0, HW - 0.09]} receiveShadow />
      <mesh geometry={G.roof} material={M.roof} rotation-y={Math.PI / 2} castShadow receiveShadow />
      {[-1, 1].map((e) => <mesh key={e} geometry={G.end} material={M.red} position={[e * (L / 2 - 0.03), 0, 0]} rotation-y={Math.PI / 2} castShadow receiveShadow />)}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          {/* the windows: tinted glass in rubber frames; the toilet windows frosted */}
          {Array.from({ length: KC.bays }, (_, i) => (
            <mesh key={i} position={[bayX(i), (KC.winLo + KC.winHi) / 2, sd * (HW - 0.035)]} material={sd > 0 ? nearGlass : M.glass}>
              <boxGeometry args={[KC.winW - 0.02, KC.winHi - KC.winLo - 0.02, 0.012]} />
            </mesh>
          ))}
          {[-1, 1].map((e) => (
            <mesh key={e} position={[e * TOILET_X, 2.76, sd * (HW - 0.035)]} material={sd > 0 ? nearFrost : M.frosted}><boxGeometry args={[0.47, 0.47, 0.012]} /></mesh>
          ))}
          <Inst geo={G.winRing} mat={sd > 0 ? nearFrame : M.rubber} list={st.winRings(sd * (HW - 0.003))} shadow={false} />
          <Inst geo={G.toiRing} mat={sd > 0 ? nearFrame : M.rubber} list={[-1, 1].map((e): It => ({ p: [e * TOILET_X, 2.76, sd * (HW - 0.003)] }))} shadow={false} />
          {/* the doors with their windows, handles and kick strips */}
          {[-1, 1].map((e) => (
            <group key={e} position={[e * KC.doorX, 0, sd * (HW - 0.04)]}>
              <mesh material={sd > 0 ? nearDoor : M.door} position={[0, (KC.floor + KC.doorHi) / 2, 0]} castShadow><BevelGeometry args={[KC.doorW - 0.03, KC.doorHi - KC.floor - 0.02, 0.04]} /></mesh>
              <mesh material={sd > 0 ? nearFrame : M.rubber} position={[0, 2.78, sd * 0.022]}><BevelGeometry args={[0.42, 0.58, 0.012]} /></mesh>
              <mesh material={sd > 0 ? nearGlass : M.glass} position={[0, 2.78, sd * 0.03]}><BevelGeometry args={[0.36, 0.52, 0.012]} /></mesh>
              <mesh material={sd > 0 ? nearAlu : M.alu} position={[-e * 0.25, 2.25, sd * 0.035]}><BevelGeometry args={[0.04, 0.2, 0.04]} /></mesh>
              <mesh material={sd > 0 ? nearAlu : M.alu} position={[0, KC.floor + 0.12, sd * 0.024]}><BevelGeometry args={[KC.doorW - 0.08, 0.2, 0.008]} /></mesh>
            </group>
          ))}
          <Inst geo={G.box} mat={sd > 0 ? nearAlu : M.alu} list={st.drips(sd)} />
          <Inst geo={G.box} mat={sd > 0 ? nearStrip : M.stripRed} list={st.covers(sd)} />
          <Inst geo={G.cyl} mat={M.alu} list={st.handrails(sd)} />
          <Inst geo={G.cyl} mat={M.alu} list={st.standoffs(sd)} shadow={false} />
          {/* the coach number boards beside the doors */}
          {[-1, 1].map((e) => (
            <group key={e} position={[e * (L / 2 - 1.75), 3.38, sd * (HW + 0.012)]} rotation-y={sd > 0 ? 0 : Math.PI}>
              <mesh material={M.grille} position={[0, 0, -0.008]}><BevelGeometry args={[0.98, 0.38, 0.02]} /></mesh>
              <mesh material={board} position={[0, 0, 0.004]}><planeGeometry args={[0.9, 0.32]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      <Inst geo={G.box} mat={M.under} list={st.steps} />
      <Inst geo={G.box} mat={M.under} list={st.stepHangers} />
      {/* roof: rain gutters, vents and the two AC package units (louvred sides, two fans each) */}
      <Inst geo={G.cyl} mat={M.roof} list={st.gutters} />
      <Inst geo={G.box} mat={M.rmpu} list={st.vents} />
      {[-1, 1].map((e) => (
        <group key={e}>
          <BB args={[2.9, 0.42, 2.2]} radius={0.09} position={[e * 7.4, KC.roof + 0.17, 0]} material={M.rmpu} />
          <BB args={[3.05, 0.08, 2.3]} radius={0.02} position={[e * 7.4, KC.roof - 0.03, 0]} material={M.grille} />
          {[-0.65, 0.65].map((dx) => (
            <mesh key={dx} position={[e * 7.4 + dx, KC.roof + 0.385, 0]} material={M.grille}><cylinderGeometry args={[0.33, 0.33, 0.02, 28]} /></mesh>
          ))}
        </group>
      ))}
      <Inst geo={G.louvre} mat={M.grille} list={st.louvres} shadow={false} />
      <Inst geo={G.torus} mat={M.rmpu} list={st.fanRings} />
      <Inst geo={G.box} mat={M.steel} list={st.fanBlades} shadow={false} />
      <Inst geo={G.box} mat={M.grille} list={st.fanGuard} shadow={false} />
      {/* the ends: gangway bellows and face plate, grab handles, the centre buffer coupler and the brake hoses */}
      <Inst geo={G.bellows} mat={M.bellow} list={st.bellows} />
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh geometry={G.face} material={M.alu} position={[e * (L / 2 + 0.23), 2.46, 0]} rotation-y={Math.PI / 2} castShadow />
          <BB args={[0.5, 0.32, 0.6]} position={[e * (L / 2 - 0.1), 1.17, 0]} material={M.under} />
          <BB args={[0.24, 0.18, 0.2]} position={[e * (L / 2 + 0.07), KC.couplerY, 0]} material={M.knuckle} />
          <mesh geometry={G.knuckle} material={M.knuckle} position={[e * (KC.over / 2 - 0.2), KC.couplerY, 0]} rotation={[-Math.PI / 2, 0, e > 0 ? 0 : Math.PI]} castShadow />
          <BB args={[0.06, 0.2, 2.6]} position={[e * (L / 2 + 0.01), 1.18, 0]} material={M.under} />
          {[-0.4, 0.4].map((hz) => <Hose key={hz} e={e} hz={hz} />)}
          {[-1, 1].map((sd) => <BB key={sd} args={[0.05, 0.12, 0.14]} position={[e * (L / 2 + 0.03), 1.62, sd * 1.35]} material={M.under} />)}
        </group>
      ))}
      <Inst geo={G.cyl} mat={M.alu} list={st.grabs} />
      {/* the underframe: sole bars, cross bearers, water tanks on straps, battery box, inverter, brake panel, reservoirs */}
      {[-1, 1].map((sd) => <BB key={sd} args={[L - 0.1, 0.16, 0.14]} position={[0, 1.15, sd * (HW - 0.1)]} material={M.under} />)}
      <BB args={[L - 0.4, 0.06, KC.width - 0.3]} position={[0, 1.24, 0]} material={M.under} castShadow={false} />
      <Inst geo={G.box} mat={M.under} list={st.crossB} />
      {[-3.65, 3.65].map((tx) => (
        <group key={tx}>
          <mesh position={[tx, 0.85, 0]} rotation-z={Math.PI / 2} material={M.tank} castShadow receiveShadow><cylinderGeometry args={[0.34, 0.34, 1.6, 28]} /></mesh>
          {[-1, 1].map((e) => <Ball key={e} m={M.tank} p={[tx + e * 0.8, 0.85, 0]} s={[0.12, 0.34, 0.34]} />)}
        </group>
      ))}
      <Inst geo={G.torus} mat={M.under} list={st.straps} />
      {/* near side: battery box (ribbed), AC control panel, earthing box; far side: inverter, brake panel, a junction box */}
      <BB args={[2.0, 0.55, 0.5]} position={[2.1, 0.84, 1.17]} material={M.boxGrey} />
      <Inst geo={G.box} mat={M.under} list={st.ribs} />
      <BB args={[1.8, 0.58, 0.5]} position={[-2.4, 0.84, 1.17]} material={M.rmpu} />
      <BB args={[0.9, 0.45, 0.45]} position={[-0.2, 0.88, 1.2]} material={M.boxGrey} />
      <BB args={[1.6, 0.58, 0.5]} position={[-1.4, 0.84, -1.17]} material={M.rmpu} />
      <BB args={[1.2, 0.5, 0.5]} position={[0.6, 0.86, -1.17]} material={M.boxGrey} />
      <BB args={[0.9, 0.42, 0.45]} position={[-4.9, 0.9, -1.2]} material={M.boxGrey} />
      <Inst geo={G.box} mat={M.grille} list={st.seams} shadow={false} />
      <Inst geo={G.box} mat={M.alu} list={st.handles} shadow={false} />
      <Inst geo={G.box} mat={M.under} list={st.hangers} />
      {[-0.35, 0.25].map((rz) => <mesh key={rz} position={[-1.3, 0.95, rz]} rotation-z={Math.PI / 2} material={M.under} castShadow><cylinderGeometry args={[0.19, 0.19, 1.2, 20]} /></mesh>)}
      <Inst geo={G.cyl} mat={M.steel} list={st.pipes} />
      {/* the bogies */}
      {[-1, 1].map((e) => <Bogie key={e} bx={e * KC.bogieAt} spin={spin} />)}
      {inside && <Interior night={clamp01(night)} f={f} sleeper={clamp01(sleeper)} />}
    </group>
  );
};

export default {};
