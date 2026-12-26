// The Mixshield: a slurry tunnel boring machine of the Mumbai-Ahmedabad bullet train's undersea tunnel under Thane creek
// (first made for v-20261226-73). Built in metres from the maker's Mixshield page and section drawings, Wikimedia Commons
// photos of large slurry shields and the Wikipedia TBM article (looked at, never copied): a 13.6 m spoked cutterhead,
// a shield about 12 m long, then the back-up gantries trailing behind on rails.
//
// Front to back: the cutterhead (rim with a chamfered gauge, six main and six outer spokes, a ring beam, open slots,
// back-loaded disc cutters in their saddles, gauge cutters on the rim, scrapers along both edges of every slot, bucket
// lips at the rim, a centre cone with twin centre discs, muddy hard-faced wear plates) on a rotating drum with legs; the
// excavation chamber (the stone crusher at its floor in front of the suction intake and its grille, the feed line's
// nozzle at the top); the submerged wall, open at the bottom; the air-cushion chamber (compressed air above, slurry
// below, its level gauge on the bulkhead); the pressure bulkhead with its stiffeners, the man-lock (two compartments,
// dished end, door with hinges and wheel, windows, gauges) and the air supply valve; the main drive (bearing housing,
// ring of electric motors with gearboxes, fins and terminal boxes); the front, middle and tail shield skins with weld
// seams, lifting lugs and grout ports; the thrust cylinders in pairs with chrome rods and shoes pressing on the last
// ring; the erector (rotor with ring gear, telescopic arm, gripper plate, its own cylinders) holding a segment; the
// tail skin's three rows of wire brush seals and grease lines; the concrete rings of seven segments (key at the crown)
// with bolt pockets, grout holes and the black gasket in its groove; the slurry feed (blue) and discharge (orange)
// lines with flanges, bolts and knife-gate valves, through the erector's open centre and back along the gantries; the
// back-up gantries (bogies on rails, H-columns, decks of grating, outriggers, handrails, stairs, lamps, a control
// cabin, a segment crane with a hoisted segment, a transformer with fins and bushings, cabinets, a cable drum, grout
// tanks, a hydraulic power pack, a segment car on the centre track, the fabric ventilation duct).
//
// Axes: the machine cuts toward +x; the cutterhead's face is at x = 0; the tunnel axis is at y = MIXSHIELD.axis (the
// shield stands on y = 0); +z is the side a cut-away opens toward the viewer. Every piece is a pure function of its props
// (`t` in seconds drives ripples and soil chunks); no figure is typed into a picture.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { bevelBoxGeometry } from "../Bevel";
import { concreteMap, paintedIron } from "./materials";
import type { V3 } from "./stage";

const TAU = Math.PI * 2;
const PI = Math.PI;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
type P = [number, number]; // (radius, axial x) in metres

/** the machine's numbers, metres */
export const MIXSHIELD = {
  /** cutterhead diameter and radius; the tunnel axis height when the shield stands on the ground */
  D: 13.6, R: 6.8, axis: 6.8,
  /** cutterhead depth (its back at x = -headDepth) */
  headDepth: 1.45,
  /** shield sections (x from, x to) and their outer radii */
  front: [-1.2, -5.0] as P, middle: [-5.05, -9.0] as P, tail: [-9.05, -13.4] as P,
  rFront: 6.78, rMiddle: 6.77, rTail: 6.75, skin: 0.09,
  /** chambers: submerged wall x, pressure bulkhead x, the submerged wall's open bottom (relative to the axis) */
  wallX: -3.0, bulkX: -4.6, wallOpen: -5.0,
  /** the lining: outer and inner radius, ring width, 7 segments with the key at the crown */
  ringRo: 6.5, ringRi: 6.0, ringW: 2.0, keyAngle: 0.42,
  /** the rod tips (shoe faces) with the cylinders closed; the erector's plane */
  shoeX: -9.5, erectorX: -10.5,
  /** back-up: the first gantry's front, each gantry's length and the gap between them, the track bed's top */
  gantryX: -15.0, gantryLen: 12, gantryGap: 0.6, bed: 1.6,
};
const MS = MIXSHIELD;
const A = MS.axis;
/** the back end of the machine (x) for `gantries` gantries */
export const mixshieldBack = (gantries = 3) => MS.gantryX - gantries * (MS.gantryLen + MS.gantryGap) + MS.gantryGap;
/** the whole machine's length (x), height (y) and width (z), for a turntable or a set */
export const MIXSHIELD_SIZE = (gantries = 3): V3 => [0.6 - mixshieldBack(gantries), MS.D, MS.D];

// ---- materials ---------------------------------------------------------------------------------------------------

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
const rnd = (s: string, i: number) => random(`${s}:${i}`);
function blobs(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a: number, yBias?: (u: number) => number) {
  for (let i = 0; i < n; i++) {
    const u = rnd(seed, i * 7), v0 = rnd(seed, i * 7 + 1);
    const v = yBias ? yBias(v0) : v0;
    g.globalAlpha = a * (0.4 + 0.6 * rnd(seed, i * 7 + 2));
    g.fillStyle = cols[Math.floor(rnd(seed, i * 7 + 3) * cols.length)]!;
    const rr = r0 + rnd(seed, i * 7 + 4) * (r1 - r0);
    g.beginPath();
    g.ellipse(u * w, v * h, rr, rr * (0.5 + rnd(seed, i * 7 + 5) * 0.7), rnd(seed, i * 7 + 6) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** the shield's skin: u along the shield (front at 0), v around (0.25 the bottom, 0.75 the crown) */
function shieldTex() {
  return canvasTex("ms-shield", 2048, 1024, (g) => {
    const W = 2048, H = 1024;
    g.fillStyle = "#e6e2d7"; g.fillRect(0, 0, W, H);
    // plates: each a slightly different white
    const us = [0, 0.15, 0.31, 0.47, 0.64, 0.8, 1];
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < 8; j++) {
      const k = rnd("pl", i * 8 + j);
      g.fillStyle = `rgba(${k > 0.5 ? "255,255,250" : "150,145,130"},${0.05 + 0.06 * rnd("pa", i * 8 + j)})`;
      g.fillRect(us[i]! * W, (j / 8) * H, (us[i + 1]! - us[i]!) * W, H / 8);
    }
    blobs(g, "sh-cloud", W, H, 90, ["rgba(0,0,0,0.5)", "rgba(255,255,255,0.6)"], 60, 220, 0.05);
    // the yellow band at the front and hazard chevrons at the tail end
    g.fillStyle = "#e2a91b"; g.fillRect(0, 0, 0.055 * W, H);
    g.fillStyle = "#1e1e1e";
    for (let y = -H; y < H * 2; y += 64) { g.beginPath(); g.moveTo(0.965 * W, y); g.lineTo(W, y + 40); g.lineTo(W, y + 72); g.lineTo(0.965 * W, y + 32); g.fill(); }
    g.fillStyle = "#e2a91b";
    for (let y = -H; y < H * 2; y += 64) { g.beginPath(); g.moveTo(0.965 * W, y + 32); g.lineTo(W, y + 72); g.lineTo(W, y + 104); g.lineTo(0.965 * W, y + 64); g.fill(); }
    // weld seams: around (vertical lines) and along (horizontal lines)
    for (const u of us.slice(1, -1)) { g.fillStyle = "#9d988b"; g.fillRect(u * W - 3, 0, 6, H); g.fillStyle = "#f4f1ea"; g.fillRect(u * W - 1, 0, 2, H); }
    for (let j = 1; j < 8; j++) { g.fillStyle = "#9d988b"; g.fillRect(0, (j / 8) * H - 3, W, 6); g.fillStyle = "#f4f1ea"; g.fillRect(0, (j / 8) * H - 1, W, 2); }
    // soil and slurry grime on the lower half, heaviest at the invert, scratched along the drive
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, "rgba(96,78,55,0.18)"); grd.addColorStop(0.12, "rgba(96,78,55,0.45)"); grd.addColorStop(0.25, "rgba(84,66,46,0.78)");
    grd.addColorStop(0.38, "rgba(96,78,55,0.45)"); grd.addColorStop(0.5, "rgba(96,78,55,0.08)"); grd.addColorStop(0.75, "rgba(96,78,55,0)");
    grd.addColorStop(0.92, "rgba(96,78,55,0.08)"); grd.addColorStop(1, "rgba(96,78,55,0.18)");
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    blobs(g, "sh-mud", W, H, 260, ["#5c4a34", "#7a6448", "#4a3b2a"], 6, 40, 0.35, (v) => 0.25 + (v - 0.5) * 0.4);
    for (let i = 0; i < 420; i++) {
      const y = (0.25 + (rnd("scr", i) - 0.5) * 0.46) * H, x = rnd("scx", i) * W, l = 80 + rnd("scl", i) * 500;
      g.globalAlpha = 0.25 + 0.3 * rnd("sca", i);
      g.fillStyle = rnd("scc", i) > 0.4 ? "#c9c0ae" : "#3e3326";
      g.fillRect(x, y, l, 1 + rnd("scw", i) * 2);
    }
    g.globalAlpha = 1;
    // rust runs from the grout ports, lifting marks at the crown
    for (let i = 0; i < 18; i++) {
      const x = (0.9 + rnd("rr", i) * 0.05) * W, y = rnd("ry", i) * H;
      const gr = g.createLinearGradient(0, y, 0, y + 90);
      gr.addColorStop(0, "rgba(120,64,30,0.5)"); gr.addColorStop(1, "rgba(120,64,30,0)");
      g.fillStyle = gr; g.fillRect(x, y, 4, 90);
    }
    g.fillStyle = "#222";
    for (const u of [0.2, 0.55]) {
      const x = u * W, y = 0.75 * H;
      g.beginPath(); g.arc(x, y, 18, 0, TAU); g.lineWidth = 6; g.strokeStyle = "#222"; g.stroke();
      g.beginPath(); g.moveTo(x - 14, y - 34); g.lineTo(x + 14, y - 34); g.lineTo(x, y - 60); g.fill();
    }
  });
}

/** the cutterhead's paint: Herrenknecht-like yellow, chipped, smeared with face mud */
function headTex() {
  return canvasTex("ms-head", 1024, 1024, (g) => {
    g.fillStyle = "#e1aa1f"; g.fillRect(0, 0, 1024, 1024);
    blobs(g, "hd-c", 1024, 1024, 70, ["rgba(0,0,0,0.5)", "rgba(255,255,255,0.5)"], 60, 200, 0.07);
    blobs(g, "hd-m", 1024, 1024, 45, ["#6a6255", "#575047"], 12, 50, 0.22);
    blobs(g, "hd-s", 1024, 1024, 1800, ["rgba(60,55,50,0.8)", "rgba(255,240,200,0.6)"], 0.8, 2, 0.3);
    // worn edges: bare steel where the paint has been ground off
    g.globalAlpha = 0.7; g.fillStyle = "#9a9a94";
    for (let i = 0; i < 40; i++) g.fillRect(rnd("we", i) * 1024, rnd("wy", i) * 1024, 20 + rnd("ww", i) * 60, 2 + rnd("wh", i) * 3);
    g.globalAlpha = 1;
    for (let i = 0; i < 60; i++) { g.globalAlpha = 0.4; g.fillStyle = "#4a4640"; g.fillRect(rnd("hx", i) * 1024, rnd("hy", i) * 1024, 2 + rnd("hw", i) * 18, 2 + rnd("hh", i) * 6); }
    g.globalAlpha = 1;
  });
}
/** hard-facing: crossed weld beads on worn grey steel, for the wear plates and the rim's gauge */
function hardTex() {
  return canvasTex("ms-hard", 512, 512, (g) => {
    g.fillStyle = "#77736b"; g.fillRect(0, 0, 512, 512);
    g.lineWidth = 9;
    for (let i = -8; i < 16; i++) {
      g.strokeStyle = "#4f4c47"; g.beginPath(); g.moveTo(i * 48, 0); g.lineTo(i * 48 + 512, 512); g.stroke();
      g.strokeStyle = "#57534d"; g.beginPath(); g.moveTo(i * 48 + 512, 0); g.lineTo(i * 48, 512); g.stroke();
    }
    blobs(g, "hf", 512, 512, 1800, ["#9a958b", "#3d3a36", "#6a5a44"], 1, 3, 0.5);
  });
}
function gratingTex() {
  return canvasTex("ms-grate", 512, 512, (g) => {
    g.fillStyle = "#2e3033"; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#8d9196";
    for (let i = 0; i < 512; i += 16) g.fillRect(i, 0, 5, 512);
    for (let j = 0; j < 512; j += 64) g.fillRect(0, j, 512, 4);
    blobs(g, "gr", 512, 512, 60, ["#6d5a40"], 8, 30, 0.3);
  });
}
function cabinetTex() {
  return canvasTex("ms-cab", 256, 512, (g) => {
    g.fillStyle = "#c9ccc8"; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#6f736f"; g.fillRect(126, 10, 4, 492); g.fillRect(6, 6, 244, 3); g.fillRect(6, 503, 244, 3);
    for (let i = 0; i < 6; i++) { g.fillStyle = "#4b4e4b"; g.fillRect(40, 380 + i * 14, 60, 6); g.fillRect(156, 380 + i * 14, 60, 6); }
    g.fillStyle = "#e5b51c"; g.beginPath(); g.moveTo(60, 70); g.lineTo(100, 70); g.lineTo(80, 36); g.fill();
    g.fillStyle = "#222"; g.fillRect(78, 48, 4, 14);
    g.fillStyle = "#2a2a2a"; g.fillRect(110, 230, 8, 50); g.fillRect(138, 230, 8, 50);
  });
}
function scaleTex() {
  return canvasTex("ms-scale", 128, 1024, (g) => {
    g.fillStyle = "#f2f0e8"; g.fillRect(0, 0, 128, 1024);
    g.fillStyle = "#1b1b1b";
    for (let i = 0; i <= 40; i++) g.fillRect(0, i * 25.6, i % 5 ? 50 : 100, i % 5 ? 4 : 7);
    g.fillStyle = "#c0392b"; g.fillRect(0, 500, 128, 24);
  });
}
function ductTex() {
  return canvasTex("ms-duct", 512, 256, (g) => {
    g.fillStyle = "#e8a52a"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 512; i += 32) { g.fillStyle = "rgba(90,50,10,0.25)"; g.fillRect(i, 0, 6, 256); }
    blobs(g, "du", 512, 256, 80, ["rgba(80,60,40,0.6)"], 6, 30, 0.2);
  });
}

const matCache = new Map<string, THREE.Material>();
function mat<M extends THREE.Material>(key: string, make: () => M): M {
  let m = matCache.get(key) as M | undefined;
  if (!m) { m = make(); matCache.set(key, m); }
  return m;
}
const std = (key: string, o: THREE.MeshStandardMaterialParameters) => mat(key, () => new THREE.MeshStandardMaterial(o));
function useMats() {
  return useMemo(() => {
    const iron = (paint: string, seed: string, rep: [number, number] = [1, 1]) => {
      const t = paintedIron(paint, seed).clone(); t.repeat.set(...rep); t.needsUpdate = true; return t;
    };
    return {
      shield: std("ms-shield", { map: shieldTex(), roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide }),
      shieldIn: std("ms-shieldIn", { map: iron("#cfcabd", "ms-in", [3, 3]), roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }),
      head: std("ms-head", { map: headTex(), roughness: 0.6, metalness: 0.25 }),
      hard: std("ms-hard", { map: hardTex(), roughness: 0.45, metalness: 0.75 }),
      yellow: std("ms-yellow", { map: iron("#e3ad1f", "ms-yl", [2, 2]), roughness: 0.5, metalness: 0.3 }),
      white: std("ms-white", { map: iron("#e2dfd6", "ms-wh", [2, 2]), roughness: 0.55, metalness: 0.25, side: THREE.DoubleSide }),
      grey: std("ms-grey", { map: iron("#6b7178", "ms-gy", [2, 2]), roughness: 0.5, metalness: 0.5 }),
      blue: std("ms-blue", { map: iron("#3c6a95", "ms-bl", [2, 2]), roughness: 0.45, metalness: 0.35 }),
      gantry: std("ms-gantry", { map: iron("#3f6688", "ms-ga", [4, 4]), roughness: 0.5, metalness: 0.35 }),
      steel: std("ms-steel", { color: "#8c9298", roughness: 0.32, metalness: 0.85 }),
      dark: std("ms-dark", { color: "#3a3d42", roughness: 0.38, metalness: 0.85 }),
      cutter: std("ms-cutter", { color: "#b4b6b8", roughness: 0.22, metalness: 1 }),
      worn: std("ms-worn", { color: "#a3a39e", roughness: 0.3, metalness: 0.95 }),
      carbide: std("ms-carbide", { color: "#26282b", roughness: 0.25, metalness: 0.7 }),
      brush: std("ms-brush", { color: "#b8b0a0", roughness: 0.75, metalness: 0.6 }),
      bead: std("ms-bead", { color: "#a8a395", roughness: 0.5, metalness: 0.5 }),
      orange: std("ms-orange", { color: "#e2661f", roughness: 0.45, metalness: 0.3 }),
      chrome: std("ms-chrome", { color: "#dfe3e6", roughness: 0.1, metalness: 1 }),
      rubber: std("ms-rubber", { color: "#1c1c1e", roughness: 0.9 }),
      pad: std("ms-pad", { color: "#7a2a20", roughness: 0.8 }),
      sec: std("ms-sec", { color: "#b8402c", roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide }),
      concrete: std("ms-conc", { map: concreteMap([1, 1], "#bdb7aa"), roughness: 0.85, side: THREE.DoubleSide }),
      concHeld: std("ms-concHeld", { map: concreteMap([1, 1], "#77726a"), roughness: 0.9, side: THREE.DoubleSide }),
      concSec: std("ms-concSec", { color: "#d3ccbc", roughness: 0.9, side: THREE.DoubleSide }),
      bed: std("ms-bed", { map: concreteMap([6, 1], "#9e998e"), roughness: 0.95, side: THREE.DoubleSide }),
      pocket: std("ms-pocket", { color: "#55524c", roughness: 0.9 }),
      slurry: std("ms-slurry", { color: "#7b5a36", roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide }),
      slurryCut: std("ms-slurryCut", { color: "#5e3f20", roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.7, side: THREE.DoubleSide }),
      slurryTop: std("ms-slurryTop", { color: "#8c765c", roughness: 0.12, metalness: 0.1, side: THREE.DoubleSide }),
      air: std("ms-air", { color: "#a9d8f5", emissive: "#5aa6d6", emissiveIntensity: 0.35, roughness: 0.2, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide }),
      soil: std("ms-soil", { color: "#5d4c38", roughness: 0.95, flatShading: true }),
      feed: std("ms-feed", { map: iron("#2f6ea8", "ms-fd", [8, 1]), roughness: 0.45, metalness: 0.3 }),
      discharge: std("ms-dis", { map: iron("#c9581f", "ms-ds", [8, 1]), roughness: 0.45, metalness: 0.3 }),
      red: std("ms-red", { color: "#b3261e", roughness: 0.45, metalness: 0.3 }),
      glass: std("ms-glass", { color: "#8fb6c9", roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55 }),
      lamp: std("ms-lamp", { color: "#fff6dc", emissive: "#fff1c8", emissiveIntensity: 2.2, roughness: 0.4 }),
      grating: std("ms-grating", { map: gratingTex(), roughness: 0.6, metalness: 0.6, side: THREE.DoubleSide }),
      cabinet: std("ms-cabinet", { map: cabinetTex(), roughness: 0.5, metalness: 0.3 }),
      cabinGrey: std("ms-cabinGrey", { map: iron("#ecebe5", "ms-cb"), roughness: 0.5, metalness: 0.2 }),
      green: std("ms-green", { map: iron("#5d6b59", "ms-gr"), roughness: 0.5, metalness: 0.35 }),
      porcelain: std("ms-porc", { color: "#7a3b22", roughness: 0.25 }),
      copper: std("ms-cable", { color: "#1f1f22", roughness: 0.55 }),
      duct: std("ms-duct", { map: ductTex(), roughness: 0.85, side: THREE.DoubleSide }),
      scale: std("ms-scale", { map: scaleTex(), roughness: 0.6 }),
      gauge: std("ms-gauge", { color: "#f4f2ea", roughness: 0.3 }),
    };
  }, []);
}
type Mats = ReturnType<typeof useMats>;

// ---- geometry helpers ----------------------------------------------------------------------------------------------

/** cut every corner of a closed profile by `b` so lathe normals read as a bevel */
function chamfer(pts: P[], b: number): P[] {
  const out: P[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!, a = pts[(i - 1 + n) % n]!, c = pts[(i + 1) % n]!;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lc = Math.hypot(c[0] - p[0], c[1] - p[1]);
    if (la < 1e-7 || lc < 1e-7) { out.push(p); continue; }
    const ba = Math.min(b, la / 3), bc = Math.min(b, lc / 3);
    out.push([p[0] + ((a[0] - p[0]) / la) * ba, p[1] + ((a[1] - p[1]) / la) * ba]);
    out.push([p[0] + ((c[0] - p[0]) / lc) * bc, p[1] + ((c[1] - p[1]) / lc) * bc]);
  }
  return out;
}
/** the visible pieces of the arc [a, a + len] with the band (-gap, gap) around phi = 0 (+z) cut away, and
 * optionally kept inside a window [w0, w1] */
function arcs(a: number, len: number, gap: number, win?: [number, number]): [number, number][] {
  const norm = (x: number) => ((x % TAU) + TAU) % TAU;
  const a0 = norm(a);
  const pieces: [number, number][] = a0 + len > TAU ? [[a0, TAU], [0, a0 + len - TAU]] : [[a0, a0 + len]];
  const out: [number, number][] = [];
  for (const [p, q] of pieces) {
    let s = Math.max(p, gap), e = Math.min(q, TAU - gap);
    if (win) { s = Math.max(s, win[0]); e = Math.min(e, win[1]); }
    if (e - s > 1e-3) out.push([s, e - s]);
  }
  return out;
}
/** is an item at lathe angle phi outside the cut-away band? */
const shown = (phi: number, gap: number) => { const x = ((phi % TAU) + TAU) % TAU; return x > gap && x < TAU - gap; };
/** a point at radius r, lathe angle phi around the x axis (phi 0 = +z, pi/2 = down, 3pi/2 = up), at x */
const polar = (x: number, r: number, phi: number, y0 = A): V3 => [x, y0 - r * Math.sin(phi), r * Math.cos(phi)];

type UVF = (axial: number, phi: number, r: number) => [number, number];
const latheCache = new Map<string, THREE.BufferGeometry>();
/** a lathe of the closed profile `prof` (r, y) from phi0 over dphi, its UVs set by `uv` */
function latheGeo(prof: P[], segs: number, phi0 = 0, dphi = TAU, bev = 0.01, uv?: UVF, uvKey = ""): THREE.BufferGeometry {
  const key = `${prof.map((p) => p.map((v) => v.toFixed(4)).join(",")).join(";")}|${segs}|${phi0.toFixed(3)}|${dphi.toFixed(3)}|${bev}|${uvKey}`;
  const hit = latheCache.get(key);
  if (hit) return hit;
  const pts = bev > 0 ? chamfer(prof, bev) : prof;
  const closed = [...pts, pts[0]!].map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
  const g = new THREE.LatheGeometry(closed, segs, phi0, dphi);
  if (uv) {
    const pos = g.attributes.position!;
    const arr = new Float32Array(pos.count * 2);
    const np = closed.length;
    for (let i = 0; i < pos.count; i++) {
      const seg = Math.floor(i / np);
      const phi = phi0 + (seg / segs) * dphi;
      const [u, v] = uv(pos.getY(i), phi, Math.hypot(pos.getX(i), pos.getZ(i)));
      arr[i * 2] = u; arr[i * 2 + 1] = v;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(arr, 2));
  }
  latheCache.set(key, g);
  return g;
}
const capCache = new Map<string, THREE.ShapeGeometry>();
function capGeo(prof: P[], bev: number): THREE.ShapeGeometry {
  const key = `${prof.map((p) => p.join(",")).join(";")}|${bev}`;
  let g = capCache.get(key);
  if (!g) {
    const pts = bev > 0 ? chamfer(prof, bev) : prof;
    g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([r, y]) => new THREE.Vector2(r, y))));
    capCache.set(key, g);
  }
  return g;
}

/** a turned part about the x axis: `prof` (r, x) revolved over `pieces` (default the whole turn), each piece's ends
 * capped in `sec`. `gap` cuts the band around +z away (the cut-away), unless pieces are given. */
const LatheX: React.FC<{ prof: P[]; mat: THREE.Material; sec?: THREE.Material; gap?: number; pieces?: [number, number][]; segs?: number; bev?: number; uv?: UVF; uvKey?: string; shadow?: boolean }> = ({
  prof, mat: m, sec, gap = 0, pieces, segs = 72, bev = 0.012, uv, uvKey, shadow = true,
}) => {
  const g = Math.round(gap * 40) / 40;
  const list: [number, number][] = pieces ?? (g > 0.001 ? [[g, TAU - 2 * g]] : [[0, TAU]]);
  return (
    <group rotation-z={-PI / 2}>
      {list.map(([p0, dp], i) => {
        const n = Math.max(3, Math.round((segs * dp) / TAU));
        const full = dp > TAU - 1e-3;
        return (
          <group key={i}>
            <mesh geometry={latheGeo(prof, n, p0, dp, bev, uv, uvKey)} material={m} castShadow={shadow} receiveShadow />
            {!full && [p0, p0 + dp].map((phi, k) => (
              <mesh key={k} geometry={capGeo(prof, bev)} rotation-y={phi - PI / 2} material={sec ?? m} receiveShadow />
            ))}
          </group>
        );
      })}
    </group>
  );
};

type M4 = THREE.Matrix4;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const m4 = (p: V3, q: THREE.Quaternion = new THREE.Quaternion(), s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(V(...p), q, V(...s));
const qE = (x: number, y: number, z: number, order: THREE.EulerOrder = "XYZ") => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, order));
const qTo = (d: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
/** lathe-built parts (their axis on y) laid along -x: R_z(pi/2) */
const Q_BACK = qE(0, 0, PI / 2);
/** instanced copies (one draw call) */
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; geo: THREE.BufferGeometry; shadow?: boolean }> = ({ mats: ms, material, geo, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = ms.length; m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh key={ms.length} ref={ref} args={[geo, material, ms.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const geoCache = new Map<string, THREE.BufferGeometry>();
const cachedGeo = (key: string, make: () => THREE.BufferGeometry) => { let g = geoCache.get(key); if (!g) { g = make(); geoCache.set(key, g); } return g; };
/** a unit bevelled box (scaled per copy) */
const UNIT_BOX = () => cachedGeo("unitbox", () => bevelBoxGeometry([1, 1, 1], 0.08, 2));
const UNIT_PLATE = () => cachedGeo("unitplate", () => new THREE.BoxGeometry(1, 1, 1));
const UNIT_CYL = () => cachedGeo("unitcyl", () => new THREE.CylinderGeometry(1, 1, 1, 14));

/** box specs: centre, size, rotation (XYZ euler) */
type B = { p: V3; s: V3; r?: V3 };
const Boxes: React.FC<{ list: B[]; material: THREE.Material; plate?: boolean; shadow?: boolean }> = ({ list, material, plate = false, shadow = true }) => {
  const ms = useMemo(() => list.map((b) => m4(b.p, b.r ? qE(...b.r) : undefined, b.s)), [list]);
  return <Inst mats={ms} material={material} geo={plate ? UNIT_PLATE() : UNIT_BOX()} shadow={shadow} />;
};
/** a beam between two points (square section w) */
function beam(a: V3, b: V3, w: number, h = w): { m: M4 } {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = d.length();
  const q = qTo(d);
  return { m: m4([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q, [w, L, h]) };
}
/** cylinders between point pairs (radius r) */
const Rods: React.FC<{ list: { a: V3; b: V3; r: number }[]; material: THREE.Material; shadow?: boolean }> = ({ list, material, shadow = true }) => {
  const ms = useMemo(() => list.map(({ a, b, r }) => beam(a, b, r * 1, r).m.multiply(new THREE.Matrix4())), [list]);
  // beam() scales x by w and z by h: a unit cylinder of radius 1 becomes radius r
  return <Inst mats={ms} material={material} geo={UNIT_CYL()} shadow={shadow} />;
};

/** a disc in the y-z plane (radius R about the axis), optionally only its far half (z <= 0), with its bottom cut
 * flat at `lo` (relative to the axis), its top clamped at `hi`, and a round hole */
function discShape(R: number, o: { half?: boolean; lo?: number; hi?: number; hole?: number } = {}): THREE.Shape {
  const lo = o.lo ?? -R - 1, hi = o.hi ?? R + 1;
  const cl = (y: number) => Math.min(hi, Math.max(lo, y));
  const s = new THREE.Shape();
  const n = 96;
  if (!o.half) {
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * TAU;
      const p = [R * Math.cos(t), cl(R * Math.sin(t))] as P;
      if (i === 0) s.moveTo(p[0], p[1]); else s.lineTo(p[0], p[1]);
    }
    if (o.hole) { const h = new THREE.Path(); h.absarc(0, 0, o.hole, 0, TAU, true); s.holes.push(h); }
    return s;
  }
  // far half: the arc through z < 0 from the crown to the invert, then back up the cut line (around the hole)
  for (let i = 0; i <= n / 2; i++) {
    const t = PI / 2 + (i / (n / 2)) * PI;
    const p = [R * Math.cos(t), cl(R * Math.sin(t))] as P;
    if (i === 0) s.moveTo(p[0], p[1]); else s.lineTo(p[0], p[1]);
  }
  if (o.hole && o.hole < R) {
    s.lineTo(0, cl(-o.hole));
    for (let i = 0; i <= n / 2; i++) { const t = 1.5 * PI - (i / (n / 2)) * PI; s.lineTo(o.hole * Math.cos(t), cl(o.hole * Math.sin(t))); }
  }
  s.lineTo(0, cl(R));
  return s;
}
const extrudeCache = new Map<string, THREE.ExtrudeGeometry>();
/** a plate in the y-z plane from x0 back to x0 - depth (shape coords: (z, y relative to the axis)) */
function plateGeo(key: string, shape: () => THREE.Shape, depth: number, bevel = 0.015): THREE.ExtrudeGeometry {
  const k = `${key}|${depth}|${bevel}`;
  let g = extrudeCache.get(k);
  if (!g) {
    g = new THREE.ExtrudeGeometry(shape(), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 48, steps: 1 });
    g.rotateY(-PI / 2);
    if (extrudeCache.size > 400) extrudeCache.clear();
    extrudeCache.set(k, g);
  }
  return g;
}

/** a path of straight runs with rounded corners through `pts` */
function pipePath(pts: V3[], rc: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const v = pts.map((p) => V(...p));
  let cur = v[0]!.clone();
  for (let i = 1; i < v.length; i++) {
    const c = v[i]!;
    if (i === v.length - 1) { path.add(new THREE.LineCurve3(cur, c)); break; }
    const dIn = c.clone().sub(v[i - 1]!).normalize(), dOut = v[i + 1]!.clone().sub(c).normalize();
    const r = Math.min(rc, c.distanceTo(v[i - 1]!) / 2.2, c.distanceTo(v[i + 1]!) / 2.2);
    const a = c.clone().addScaledVector(dIn, -r), b = c.clone().addScaledVector(dOut, r);
    path.add(new THREE.LineCurve3(cur, a));
    path.add(new THREE.QuadraticBezierCurve3(a, c, b));
    cur = b;
  }
  return path;
}

// ---- the cutterhead -----------------------------------------------------------------------------------------------

const ARMS = 12;
const armAngle = (i: number) => (i / ARMS) * TAU;
const armFrom = (i: number) => (i % 2 === 0 ? 1.45 : 3.6);
const RIM_IN = 6.2;
/** the disc cutters: [radius, arm index, side offset] for each cutting track */
const DISCS: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  let k = 0;
  for (let r = 1.75; r < 6.05; r += 0.088, k++) {
    let arm = (k * 5) % ARMS;
    if (r < 3.75 && arm % 2 === 1) arm = (arm + 1) % ARMS;
    out.push([r, arm, (k % 2 ? 1 : -1) * 0.2]);
  }
  return out;
})();
const DISC_R = 0.216;
const discGeo = () => cachedGeo("disc", () => latheGeo([[0.05, -0.055], [0.165, -0.055], [0.2, -0.014], [DISC_R, -0.004], [DISC_R, 0.004], [0.2, 0.014], [0.165, 0.055], [0.05, 0.055]], 40, 0, TAU, 0.004));
const hubGeo = () => cachedGeo("dischub", () => latheGeo([[0.02, -0.1], [0.075, -0.1], [0.075, 0.1], [0.02, 0.1]], 16, 0, TAU, 0.006));

const Cutterhead: React.FC<{ spin: number; gap: number; m: Mats }> = ({ spin, gap, m }) => {
  const H = MS.headDepth;
  const parts = useMemo(() => {
    const discs: M4[] = [], hubs: M4[] = [], cheeks: M4[] = [], wells: M4[] = [], teeth: M4[] = [], tips: M4[] = [], lips: M4[] = [], bolts: M4[] = [];
    const place = (r: number, th: number, side: number, x: number, tilt = 0) => {
      // disc axle along the radial direction; the disc's plane holds the tangent and x
      const radial = V(0, Math.cos(th), Math.sin(th)), tan = V(0, -Math.sin(th), Math.cos(th));
      const c = V(x, 0, 0).addScaledVector(radial, r).addScaledVector(tan, side);
      const q = qE(th, 0, 0).multiply(qE(0, 0, tilt));
      discs.push(new THREE.Matrix4().compose(c, q, V(1, 1, 1)));
      hubs.push(new THREE.Matrix4().compose(c, q, V(1, 1, 1)));
      for (const s of [-1, 1]) {
        const cc = c.clone().addScaledVector(radial, s * 0.13).add(V(-0.04, 0, 0));
        cheeks.push(new THREE.Matrix4().compose(cc, qE(th, 0, 0), V(0.34, 0.08, 0.5)));
        bolts.push(new THREE.Matrix4().compose(cc.clone().add(V(0.15, 0, 0)).addScaledVector(tan, 0.12), qE(0, 0, PI / 2), V(0.035, 0.03, 0.035)));
        bolts.push(new THREE.Matrix4().compose(cc.clone().add(V(0.15, 0, 0)).addScaledVector(tan, -0.12), qE(0, 0, PI / 2), V(0.035, 0.03, 0.035)));
      }
      wells.push(new THREE.Matrix4().compose(c.clone().add(V(-0.1, 0, 0)), qE(th, 0, 0), V(0.12, 0.34, 0.54)));
    };
    for (const [r, arm, side] of DISCS) place(r, armAngle(arm), side, 0.1);
    // centre: twin discs on four directions
    for (let i = 0; i < 4; i++) for (const r of [1.08, 1.34]) for (const s of [-0.13, 0.13]) place(r, (i / 4) * TAU + PI / 4, s, 0.14);
    // gauge cutters on the rim's chamfer, tilted out
    for (let i = 0; i < ARMS; i++) for (const d of [-0.07, 0.07]) {
      const th = armAngle(i) + d;
      const c = V(-0.2, 0, 0).addScaledVector(V(0, Math.cos(th), Math.sin(th)), 6.5);
      const q = qE(th, 0, 0).multiply(qE(0, 0, -0.75));
      discs.push(new THREE.Matrix4().compose(c, q, V(1, 1, 1)));
      hubs.push(new THREE.Matrix4().compose(c, q, V(1, 1, 1)));
      wells.push(new THREE.Matrix4().compose(c.clone().add(V(-0.08, 0, 0)), q, V(0.06, 0.32, 0.5)));
    }
    // scrapers along both edges of every slot (each arm's two sides), with carbide tips
    for (let i = 0; i < ARMS; i++) {
      const th = armAngle(i);
      const radial = V(0, Math.cos(th), Math.sin(th)), tan = V(0, -Math.sin(th), Math.cos(th));
      for (let r = armFrom(i) + 0.35; r < RIM_IN - 0.1; r += 0.42) for (const s of [-1, 1]) {
        const c = V(-0.12, 0, 0).addScaledVector(radial, r).addScaledVector(tan, s * 0.56);
        const q = qE(th, 0, 0);
        teeth.push(new THREE.Matrix4().compose(c, q, V(0.3, 0.36, 0.2)));
        tips.push(new THREE.Matrix4().compose(c.clone().add(V(0.15, 0, 0)).addScaledVector(tan, s * 0.07), q, V(0.1, 0.34, 0.09)));
      }
      // bucket lips in the rim between arms
      const tb = th + TAU / ARMS / 2;
      const rb = V(0, Math.cos(tb), Math.sin(tb)), tnb = V(0, -Math.sin(tb), Math.cos(tb));
      lips.push(new THREE.Matrix4().compose(V(-0.05, 0, 0).addScaledVector(rb, 6.3), qE(tb, 0, 0), V(0.35, 0.22, 1.5)));
      for (const s of [-0.5, 0, 0.5]) {
        teeth.push(new THREE.Matrix4().compose(V(0.05, 0, 0).addScaledVector(rb, 6.2).addScaledVector(tnb, s), qE(tb, 0, 0), V(0.25, 0.3, 0.18)));
        tips.push(new THREE.Matrix4().compose(V(0.18, 0, 0).addScaledVector(rb, 6.2).addScaledVector(tnb, s), qE(tb, 0, 0), V(0.06, 0.28, 0.12)));
      }
    }
    return { discs, hubs, cheeks, wells, teeth, tips, lips, bolts };
  }, []);
  const rimProf: P[] = [[RIM_IN, -H], [MS.R, -H], [MS.R, -0.5], [6.6, -0.1], [6.35, 0.04], [RIM_IN, 0.04]];
  const ringProf: P[] = [[3.45, -1.25], [3.78, -1.25], [3.78, -0.1], [3.45, -0.1]];
  const hubProf: P[] = [[0, 0.1], [1.62, 0.02], [1.62, -H], [0, -H]];
  const coneProf: P[] = [[0, 1.0], [0.16, 0.97], [0.55, 0.62], [0.98, 0.1], [0.98, 0.0], [0, 0.0]];
  return (
    <group>
    {/* the drum turns with the head but is round: drawn still, so the cut-away can open it */}
    <group position={[0, A, 0]}>
      <LatheX prof={[[2.72, -4.5], [2.95, -4.5], [2.95, -H], [2.72, -H]]} mat={m.grey} sec={m.sec} gap={gap} segs={72} bev={0.02} />
    </group>
    <group position={[0, A, 0]} rotation-x={spin}>
      <LatheX prof={rimProf} mat={m.head} segs={120} bev={0.03} />
      {/* the hard-faced gauge band on the rim's chamfer */}
      <LatheX prof={[[6.36, 0.045], [6.6, -0.09], [6.81, -0.5], [6.81, -0.62], [6.79, -0.5], [6.58, -0.1], [6.36, 0.03]]} mat={m.hard} segs={120} bev={0} shadow={false} />
      <LatheX prof={ringProf} mat={m.head} segs={96} bev={0.03} />
      <LatheX prof={hubProf} mat={m.head} segs={64} bev={0.03} />
      <LatheX prof={coneProf} mat={m.hard} segs={48} bev={0.02} />
      <LatheX prof={[[0.96, 0.14], [1.04, 0.14], [1.04, -0.02], [0.96, -0.02]]} mat={m.worn} segs={48} bev={0.01} />
      {Array.from({ length: 8 }, (_, i) => {
        const th = (i / 8) * TAU;
        const r = i % 2 ? 0.42 : 0.72, x = 1.0 - (r / 0.98) * 0.9 + 0.1;
        return <mesh key={i} position={[x, Math.cos(th) * r, Math.sin(th) * r]} rotation-x={th} rotation-z={0.6} material={m.carbide} geometry={cachedGeo("cbit", () => bevelBoxGeometry([0.22, 0.12, 0.1], 0.02))} />;
      })}
      {Array.from({ length: ARMS }, (_, i) => {
        const r0 = armFrom(i), r1 = RIM_IN + 0.05, L = r1 - r0;
        return (
          <group key={i} rotation-x={armAngle(i)}>
            {/* the spoke: a box girder, its front wear plate hard-faced, a side plate on each edge */}
            <mesh position={[-H / 2 - 0.02, r0 + L / 2, 0]} material={m.head} castShadow receiveShadow geometry={cachedGeo(`arm${i % 2}`, () => bevelBoxGeometry([H - 0.1, L, 0.9], 0.05))} />
            <mesh position={[-0.02, r0 + L / 2, 0]} material={m.hard} castShadow geometry={cachedGeo(`wear${i % 2}`, () => bevelBoxGeometry([0.06, L - 0.3, 0.5], 0.02))} />
            {[-1, 1].map((s) => <mesh key={s} position={[-0.55, r0 + L / 2, s * 0.47]} material={m.head} geometry={cachedGeo(`side${i % 2}`, () => bevelBoxGeometry([1.0, L - 0.2, 0.05], 0.015))} />)}
            {[-1, 1].map((s) => <mesh key={`e${s}`} position={[-0.06, r0 + L / 2, s * 0.43]} material={m.worn} geometry={cachedGeo(`edge${i % 2}`, () => bevelBoxGeometry([0.1, L - 0.15, 0.08], 0.02))} />)}
          </group>
        );
      })}
      <Inst mats={parts.discs} material={m.cutter} geo={discGeo()} />
      <Inst mats={parts.hubs} material={m.dark} geo={hubGeo()} />
      <Inst mats={parts.cheeks} material={m.worn} geo={UNIT_BOX()} />
      <Inst mats={parts.wells} material={m.rubber} geo={UNIT_PLATE()} shadow={false} />
      <Inst mats={parts.teeth} material={m.worn} geo={UNIT_BOX()} />
      <Inst mats={parts.tips} material={m.carbide} geo={UNIT_BOX()} />
      <Inst mats={parts.lips} material={m.dark} geo={UNIT_BOX()} />
      <Inst mats={parts.bolts} material={m.steel} geo={UNIT_CYL()} shadow={false} />
      {/* the rotating drum's legs into the cutterhead's back */}
      {Array.from({ length: 6 }, (_, i) => {
        const th = (i / 6) * TAU + PI / 12;
        const a: V3 = [-H + 0.05, Math.cos(th) * 4.4, Math.sin(th) * 4.4], b: V3 = [-2.3, Math.cos(th) * 2.9, Math.sin(th) * 2.9];
        const bm = beam(a, b, 0.45, 0.6).m;
        return <mesh key={i} matrixAutoUpdate={false} matrix={bm} material={m.head} geometry={UNIT_BOX()} castShadow />;
      })}
      {/* mixing paddles on the drum */}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} rotation-x={(i / 6) * TAU}>
          <mesh position={[-2.65, 3.25, 0]} material={m.hard} geometry={cachedGeo("paddle", () => bevelBoxGeometry([0.5, 0.6, 0.12], 0.02))} />
        </group>
      ))}
    </group>
    </group>
  );
};

// ---- the shield, walls and chambers --------------------------------------------------------------------------------

const shieldUV: UVF = (axial, phi) => [(-axial + MS.front[0]) / (MS.front[0] - MS.tail[1]), phi / TAU];

const Shield: React.FC<{ gap: number; m: Mats }> = ({ gap, m }) => {
  const sk = MS.skin;
  const sec = (x0: number, x1: number, r: number): P[] => [[r - sk, x1], [r, x1], [r, x0], [r - sk, x0]];
  const studs = useMemo(() => {
    const ports: M4[] = [], lugs: M4[] = [], seams: M4[] = [];
    for (let i = 0; i < 14; i++) { const phi = (i / 14) * TAU + 0.1; if (shown(phi, gap)) ports.push(m4(polar(-12.9, MS.rTail + 0.02, phi), qTo(V(0, -Math.sin(phi), Math.cos(phi))), [0.09, 0.07, 0.09])); }
    for (let i = 0; i < 10; i++) { const phi = (i / 10) * TAU; if (shown(phi, gap)) ports.push(m4(polar(-3.4, MS.rFront + 0.02, phi), qTo(V(0, -Math.sin(phi), Math.cos(phi))), [0.075, 0.06, 0.075])); }
    // longitudinal weld beads (plate joints around)
    for (let j = 0; j < 16; j++) {
      const phi = (j / 16) * TAU + (j % 2 ? 0.04 : 0);
      if (!shown(phi, gap + 0.02)) continue;
      for (const [x0, x1, r] of [[MS.front[0], MS.front[1], MS.rFront], [MS.middle[0], MS.middle[1], MS.rMiddle], [MS.tail[0], MS.tail[1], MS.rTail]] as [number, number, number][]) {
        const c = polar((x0 + x1) / 2, r + 0.004, phi);
        seams.push(m4(c, qE(0, 0, PI / 2), [0.028, Math.abs(x1 - x0) - 0.05, 0.028]));
      }
    }
    return { ports, lugs, seams };
  }, [gap]);
  const ring = (x: number, r: number, w = 0.03): P[] => [[r - 0.01, x - w], [r + 0.012, x - w], [r + 0.012, x + w], [r - 0.01, x + w]];
  return (
    <group position={[0, A, 0]}>
      <LatheX prof={sec(MS.front[0], MS.front[1], MS.rFront)} mat={m.shield} sec={m.sec} gap={gap} segs={128} bev={0.02} uv={shieldUV} uvKey="sh" />
      <LatheX prof={sec(MS.middle[0], MS.middle[1], MS.rMiddle)} mat={m.shield} sec={m.sec} gap={gap} segs={128} bev={0.02} uv={shieldUV} uvKey="sh" />
      <LatheX prof={sec(MS.tail[0], MS.tail[1], MS.rTail)} mat={m.shield} sec={m.sec} gap={gap} segs={128} bev={0.02} uv={shieldUV} uvKey="sh" />
      {/* the joints between the sections and round weld beads */}
      <LatheX prof={ring(-5.025, MS.rFront - 0.02, 0.03)} mat={m.dark} gap={gap} segs={128} bev={0} />
      <LatheX prof={ring(-9.025, MS.rMiddle - 0.02, 0.03)} mat={m.rubber} gap={gap} segs={128} bev={0} />
      {[-1.25, -3.05, -4.9, -7.0, -8.9, -11.2, -13.3].map((x) => <LatheX key={x} prof={ring(x, x > -5 ? MS.rFront : x > -9 ? MS.rMiddle : MS.rTail, 0.026)} mat={m.bead} gap={gap} segs={128} bev={0} shadow={false} />)}
      <group position={[0, -A, 0]}>
        <Inst mats={studs.ports} material={m.dark} geo={UNIT_CYL()} />
        <Inst mats={studs.seams} material={m.bead} geo={UNIT_CYL()} shadow={false} />
      </group>
      {/* the shield's stiffening ring that carries the thrust cylinders */}
      <LatheX prof={[[5.86, -6.95], [MS.rMiddle - sk, -6.95], [MS.rMiddle - sk, -6.55], [5.86, -6.55]]} mat={m.white} sec={m.sec} gap={gap} segs={96} bev={0.02} />
      <LatheX prof={[[5.9, -5.0], [MS.rFront - sk, -5.0], [MS.rFront - sk, -4.75], [5.9, -4.75]]} mat={m.white} sec={m.sec} gap={gap} segs={96} bev={0.02} />
    </group>
  );
};

/** the submerged wall, the pressure bulkhead, the slurry in both chambers, the man-lock and the stone crusher */
const Chambers: React.FC<{ gap: number; half: boolean; slurry: number; crush: number; t: number; m: Mats }> = ({ gap, half, slurry, crush, t, m }) => {
  const Ri = MS.rFront - MS.skin;
  const h = half ? 1 : 0;
  const wall = plateGeo(`wall${h}`, () => discShape(Ri, { half, lo: MS.wallOpen, hole: 3.0 }), 0.12);
  const bulk = plateGeo(`bulk${h}`, () => discShape(Ri, { half }), 0.16);
  // slurry: the excavation chamber fills first, the air cushion's level rises to the axis at full pressure
  const s = clamp01(slurry);
  const fe = clamp01(s * 1.25), le = -Ri + 2 * Ri * fe;
  const la = -Ri + Ri * 1.08 * s + 0.12 * Math.sin(t * 1.3) * s;
  const exLen = -MS.headDepth - MS.wallX - 0.02;
  const cuLen = MS.wallX - 0.12 - MS.bulkX - 0.02;
  const q = (v: number) => Math.round(v * 50) / 50;
  const exGeo = s > 0.01 ? plateGeo(`sx${h}${q(le)}`, () => discShape(Ri - 0.01, { half, hi: q(le) }), exLen, 0) : null;
  const cuGeo = s > 0.01 ? plateGeo(`sc${h}${q(la)}`, () => discShape(Ri - 0.01, { half, hi: q(la) }), cuLen, 0) : null;
  const airGeo = s > 0.01 ? plateGeo(`sa${h}${q(la)}`, () => discShape(Ri - 0.02, { half, lo: q(la) }), cuLen - 0.02, 0) : null;
  // a rippled level surface in the air cushion
  const ripple = useMemo(() => new THREE.PlaneGeometry(cuLen, 2 * Ri, 12, 40), [cuLen, Ri]);
  useMemo(() => {
    const p = ripple.attributes.position!;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.03 * Math.sin(p.getX(i) * 6 + t * 4) * Math.cos(p.getY(i) * 1.7 - t * 2));
    p.needsUpdate = true; ripple.computeVertexNormals();
  }, [ripple, t]);
  const chord = Math.sqrt(Math.max(0, Ri * Ri - la * la));
  // stiffening ribs on both walls' back faces
  const ribs = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 16; i++) {
      const phi = (i / 16) * TAU + 0.2;
      if (!shown(phi, half ? PI / 2 : 0)) continue;
      for (const [x, r0] of [[MS.bulkX - 0.16 - 0.2, 3.9], [MS.wallX - 0.12 - 0.15, 3.1]] as [number, number][]) {
        const rr = (r0 + Ri) / 2;
        if (x > MS.bulkX && -Math.sin(phi) * Ri < MS.wallOpen + 0.2) continue;
        out.push(m4(polar(x, rr, phi), qE(phi - PI / 2, 0, 0), [0.35, Ri - r0, 0.07]));
      }
    }
    return out;
  }, [half, Ri]);
  // soil chunks swirling in the excavation chamber, drawn down toward the suction
  const chunks = useMemo(() => {
    const out: M4[] = [];
    if (s < 0.05) return out;
    for (let i = 0; i < 46; i++) {
      const u = ((t * (0.08 + 0.05 * rnd("ck", i)) + rnd("cu", i)) % 1);
      const th = rnd("ct", i) * TAU + t * 0.6;
      const r = (1.2 + rnd("cr", i) * 4.6) * (1 - u * 0.6);
      const y = Math.sin(th) * r - u * 3.2;
      if (y > le - 0.2 || y < -Ri + 0.3) continue;
      const z = half ? -0.25 - rnd("cz", i) * 1.8 : Math.cos(th) * r;
      const sz = 0.08 + rnd("cs", i) * 0.14;
      out.push(m4([-MS.headDepth - 0.3 - rnd("cx", i) * 1.1, A + y, z], qE(i, u * 5, i * 0.7), [sz, sz * 0.8, sz]));
    }
    return out;
  }, [s, t, half, le, Ri]);
  return (
    <group>
      <mesh geometry={wall} position={[MS.wallX, A, 0]} material={[m.white, m.sec]} castShadow receiveShadow />
      <mesh geometry={bulk} position={[MS.bulkX, A, 0]} material={[m.white, m.sec]} castShadow receiveShadow />
      {/* work lamps inside the chambers (they light the cut-away) */}
      {half && <pointLight position={[-2.6, A - 3.2, 1.8]} intensity={1.6} distance={3} decay={0.0001} color="#ffe9c8" />}
      {half && <pointLight position={[-10.5, A + 0.5, 2.0]} intensity={0.5} distance={2.6} decay={0.0001} color="#fff1d8" />}
      <Inst mats={ribs} material={m.white} geo={UNIT_BOX()} />
      {/* seals of the rotating drum in the submerged wall and the bulkhead's flange */}
      <LatheX prof={[[2.96, MS.wallX - 0.18], [3.12, MS.wallX - 0.18], [3.12, MS.wallX + 0.06], [2.96, MS.wallX + 0.06]]} mat={m.rubber} gap={half ? PI / 2 : 0} segs={64} bev={0.01} />
      <group position={[0, A, 0]}>
        <LatheX prof={[[2.6, MS.bulkX], [3.0, MS.bulkX], [3.0, MS.bulkX + 0.12], [2.6, MS.bulkX + 0.12]]} mat={m.grey} gap={half ? PI / 2 : 0} segs={64} />
      </group>
      {/* slurry and compressed air */}
      {exGeo && <mesh geometry={exGeo} position={[-MS.headDepth - 0.02, A, 0]} material={half ? m.slurryCut : m.slurry} />}
      {cuGeo && <mesh geometry={cuGeo} position={[MS.wallX - 0.13, A, 0]} material={m.slurry} />}
      {airGeo && half && <mesh geometry={airGeo} position={[MS.wallX - 0.14, A, 0]} material={m.air} />}
      {s > 0.01 && half && (
        <mesh geometry={ripple} position={[(MS.wallX - 0.13 + MS.bulkX + 0.02) / 2, A + la + 0.01, -chord / 2]} rotation-x={-PI / 2} scale={[1, chord / (2 * Ri), 1]} material={m.slurryTop} />
      )}
      <Inst mats={chunks} material={m.soil} geo={cachedGeo("chunk", () => new THREE.IcosahedronGeometry(1, 0))} shadow={false} />
      {/* the level gauge on the bulkhead's face, in the air cushion */}
      <mesh position={[MS.bulkX + 0.03, A - 0.5, -1.4]} rotation-y={PI / 2} material={m.scale}><planeGeometry args={[0.35, 5.4]} /></mesh>
      <mesh position={[MS.bulkX + 0.06, A + la, -1.4]} material={m.red} geometry={cachedGeo("lvl", () => bevelBoxGeometry([0.06, 0.08, 0.5], 0.01))} />
      <ManLock m={m} />
      <Crusher crush={crush} m={m} />
      {/* the air supply into the cushion: a pipe through the bulkhead's crown with its control valve behind */}
      <Pipe pts={[[-7.2, A + 5.6, -1.2], [MS.bulkX - 0.4, A + 5.6, -1.2], [MS.wallX - 0.5, A + 5.6, -1.2]]} r={0.09} mat={m.grey} flanges={[0.55]} />
      <group position={[-5.6, A + 5.6, -1.2]}>
        <mesh material={m.red} geometry={cachedGeo("airv", () => bevelBoxGeometry([0.4, 0.3, 0.3], 0.04))} />
        <mesh position={[0, 0.35, 0]} material={m.grey}><cylinderGeometry args={[0.18, 0.18, 0.3, 20]} /></mesh>
      </group>
    </group>
  );
};

/** the man-lock: two compartments through the bulkhead, a dished end with its door, windows and gauges */
const ManLock: React.FC<{ m: Mats }> = ({ m }) => {
  const r = 0.85;
  const dish: P[] = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * (PI / 2); return [r * Math.cos(a), -7.4 - 0.32 * Math.sin(a)] as P; });
  const prof: P[] = [[0, MS.bulkX - 0.16], [r + 0.08, MS.bulkX - 0.16], [r + 0.08, MS.bulkX - 0.3], [r, MS.bulkX - 0.3], [r, -6.05], [r + 0.07, -6.05], [r + 0.07, -6.25], [r, -6.25], [r, -7.4], ...dish.slice(1)];
  return (
    <group position={[0, A + 3.9, -2.0]}>
      <LatheX prof={prof} mat={m.grey} segs={48} bev={0.02} />
      {/* the door on the dished end: a round leaf on two hinges, its locking wheel */}
      <group position={[-7.75, 0, 0]}>
        <mesh rotation-z={PI / 2} material={m.orange}><cylinderGeometry args={[0.55, 0.55, 0.1, 40]} /></mesh>
        <mesh position={[0.0, 0, 0]} rotation-z={PI / 2} material={m.dark}><torusGeometry args={[0.55, 0.035, 8, 40]} /></mesh>
        <mesh position={[0.03, 0, 0.48]} material={m.dark} geometry={cachedGeo("hinge", () => bevelBoxGeometry([0.12, 0.7, 0.2], 0.02))} />
        <mesh position={[-0.05, 0, 0]} rotation-y={PI / 2} material={m.red}><torusGeometry args={[0.2, 0.025, 8, 28]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[-0.05, 0, 0]} rotation-x={(i / 3) * PI} material={m.red}><boxGeometry args={[0.02, 0.4, 0.03]} /></mesh>)}
        {[-0.25, 0.25].map((y) => <mesh key={y} position={[0.02, y, 0.6]} material={m.dark}><cylinderGeometry args={[0.05, 0.05, 0.2, 12]} /></mesh>)}
        <mesh position={[-0.045, 0.27, 0]} rotation-z={PI / 2} material={m.glass}><cylinderGeometry args={[0.07, 0.07, 0.02, 20]} /></mesh>
      </group>
      {/* windows into each compartment and pressure gauges */}
      {[-5.3, -6.8].map((x) => (
        <group key={x}>
          <mesh position={[x, 0, r + 0.01]} rotation-x={PI / 2} material={m.dark}><cylinderGeometry args={[0.16, 0.16, 0.05, 24]} /></mesh>
          <mesh position={[x, 0, r + 0.04]} rotation-x={PI / 2} material={m.glass}><cylinderGeometry args={[0.11, 0.11, 0.02, 24]} /></mesh>
          <mesh position={[x + 0.4, 0.45, r - 0.1]} rotation-x={PI / 2} material={m.gauge}><cylinderGeometry args={[0.09, 0.09, 0.05, 20]} /></mesh>
          <mesh position={[x + 0.4, 0.45, r - 0.065]} rotation-z={0.6} material={m.red}><boxGeometry args={[0.012, 0.08, 0.01]} /></mesh>
        </group>
      ))}
      {/* its air inlet and the hose to the compressor line */}
      <mesh position={[-6.6, r + 0.12, 0]} material={m.red}><cylinderGeometry args={[0.06, 0.06, 0.3, 12]} /></mesh>
      <mesh position={[-5.2, r + 0.28, 0]} rotation-z={PI / 2} material={m.steel}><cylinderGeometry args={[0.035, 0.035, 2.8, 10]} /></mesh>
    </group>
  );
};

/** the jaw crusher at the excavation chamber's floor, in front of the suction intake and its grille */
const Crusher: React.FC<{ crush: number; m: Mats }> = ({ crush, m }) => {
  const y0 = A - 6.0;
  const c = clamp01(crush);
  const jaw = (s: number, ang: number) => (
    <group position={[-2.0, y0 + 0.15, s * 1.05]} rotation-x={s * ang}>
      <mesh position={[0, 0.65, 0]} material={m.yellow} castShadow geometry={cachedGeo("jaw", () => bevelBoxGeometry([0.7, 1.35, 0.22], 0.04))} />
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.15 + i * 0.22, -s * 0.13]} material={m.hard} geometry={cachedGeo("jawtooth", () => bevelBoxGeometry([0.66, 0.09, 0.08], 0.02))} />)}
    </group>
  );
  return (
    <group>
      {/* base frame on the shield's invert */}
      <mesh position={[-2.0, y0 - 0.36, 0]} material={m.dark} geometry={cachedGeo("crbase", () => bevelBoxGeometry([0.9, 0.62, 2.6], 0.04))} />
      {jaw(-1, -0.12)}
      {jaw(1, 0.12 + 0.22 * c)}
      {/* the cylinders that swing the moving jaws */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-2.0, y0 + 0.9, s * 1.6]} rotation-x={PI / 2} material={m.yellow}><cylinderGeometry args={[0.11, 0.11, 0.6, 16]} /></mesh>
          <mesh position={[-2.0, y0 + 0.9, s * (1.25 - 0.1 * c)]} rotation-x={PI / 2} material={m.chrome}><cylinderGeometry args={[0.05, 0.05, 0.4, 12]} /></mesh>
        </group>
      ))}
      {/* the grille of bars in front of the suction intake */}
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-2.45, y0 + 0.6, -0.7 + i * 0.2]} material={m.steel}><cylinderGeometry args={[0.03, 0.03, 1.1, 8]} /></mesh>)}
      <mesh position={[-2.45, y0 + 1.15, 0]} material={m.steel} geometry={cachedGeo("grtop", () => bevelBoxGeometry([0.1, 0.08, 1.6], 0.02))} />
    </group>
  );
};

// ---- pipes ---------------------------------------------------------------------------------------------------------

const flangeGeo = () => cachedGeo("flange", () => latheGeo([[0.95, -0.06], [1.32, -0.06], [1.32, 0.06], [0.95, 0.06]], 32, 0, TAU, 0.015));
/** a pipe along a path with flanges (with bolts) at the given fractions of its length or `every` metres, and valves
 * at distances in metres from the pipe's end (negative: from its start) */
const Pipe: React.FC<{ pts: V3[]; r: number; mat: THREE.Material; flanges?: number[]; at?: number[]; every?: number; valves?: number[]; m?: Mats }> = ({ pts, r, mat: pm, flanges = [], at = [], every = 0, valves = [], m }) => {
  const key = pts.map((p) => p.join(",")).join(";");
  const { tube, fl, bolts, path, len } = useMemo(() => {
    const path = pipePath(pts, r * 2.2);
    const len = path.getLength();
    const tube = new THREE.TubeGeometry(path, Math.max(16, Math.round(len * 3)), r, 20, false);
    const us = [...flanges];
    if (every > 0) for (let d = every; d < len - 0.5; d += every) us.push(d / len);
    for (const d of at) us.push(clamp01(1 - d / len));
    // a flange on each side of every valve
    for (const d of valves) { const u0 = d >= 0 ? 1 - d / len : -d / len; us.push(clamp01(u0 - 0.24 / len), clamp01(u0 + 0.24 / len)); }
    const fl: M4[] = [], bolts: M4[] = [];
    for (const u of us) {
      const p = path.getPointAt(u), tg = path.getTangentAt(u);
      const q = qTo(tg);
      fl.push(new THREE.Matrix4().compose(p, q, V(r, 1, r)));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        const off = V(Math.cos(a) * r * 1.18, 0, Math.sin(a) * r * 1.18).applyQuaternion(q);
        bolts.push(new THREE.Matrix4().compose(p.clone().add(off), q, V(0.018, 0.16, 0.018)));
      }
    }
    return { tube, fl, bolts, path, len };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, r, every, at.join(","), valves.join(",")]);
  useLayoutEffect(() => () => tube.dispose(), [tube]);
  return (
    <group>
      <mesh geometry={tube} material={pm} castShadow receiveShadow />
      {m && <Inst mats={fl} material={m.dark} geo={flangeGeo()} />}
      {m && <Inst mats={bolts} material={m.steel} geo={UNIT_CYL()} shadow={false} />}
      {m && valves.map((d) => {
        const u = clamp01(d >= 0 ? 1 - d / len : -d / len);
        const p = path.getPointAt(u), tg = path.getTangentAt(u);
        const yaw = Math.atan2(-tg.z, tg.x);
        return (
          <group key={d} position={p} rotation-y={yaw}>
            {/* a knife-gate valve: a flat body, its bonnet and the hydraulic actuator above */}
            <mesh material={m.dark} castShadow geometry={cachedGeo(`vb${r}`, () => bevelBoxGeometry([0.32, r * 3.4, r * 3.0], 0.03))} />
            <mesh position={[0, r * 2.4, 0]} material={m.grey} geometry={cachedGeo(`vbn${r}`, () => bevelBoxGeometry([0.22, r * 1.6, r * 2.2], 0.02))} />
            <mesh position={[0, r * 3.9, 0]} material={m.red}><cylinderGeometry args={[r * 0.55, r * 0.55, r * 2.2, 20]} /></mesh>
            <mesh position={[0, r * 5.4, 0]} rotation-x={PI / 2} material={m.yellow}><torusGeometry args={[r * 0.9, r * 0.08, 8, 24]} /></mesh>
            <mesh position={[0, r * 5.1, 0]} material={m.chrome}><cylinderGeometry args={[r * 0.15, r * 0.15, r * 0.6, 10]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---- drive, thrust, erector, tail ---------------------------------------------------------------------------------

const MOTORS = 14;
const motorGeo = () => cachedGeo("motor", () => {
  const p: P[] = [[0, 0], [0.4, 0], [0.4, 0.42], [0.31, 0.46]];
  for (let i = 0; i < 9; i++) { const y = 0.5 + i * 0.11; p.push([0.33, y], [0.36, y + 0.02], [0.36, y + 0.07], [0.33, y + 0.09]); }
  p.push([0.33, 1.52], [0.24, 1.6], [0.1, 1.62], [0, 1.62]);
  return latheGeo(p, 28, 0, TAU, 0.006);
});

const Drive: React.FC<{ gap: number; m: Mats }> = ({ gap, m }) => {
  const parts = useMemo(() => {
    const motors: M4[] = [], boxes: M4[] = [];
    for (let i = 0; i < MOTORS; i++) {
      const phi = (i / MOTORS) * TAU + 0.11;
      if (!shown(phi, gap)) continue;
      motors.push(m4(polar(-5.55, 3.15, phi), Q_BACK));
      boxes.push(m4(polar(-6.4, 3.62, phi), qE(phi - PI / 2, 0, 0), [0.4, 0.2, 0.32]));
    }
    return { motors, boxes };
  }, [gap]);
  return (
    <group>
      <group position={[0, A, 0]}>
        {/* the main bearing housing and the ring gear cover */}
        <LatheX prof={[[2.6, MS.bulkX - 0.16], [3.8, MS.bulkX - 0.16], [3.8, -5.2], [3.6, -5.55], [2.6, -5.55]]} mat={m.grey} sec={m.sec} gap={gap} segs={96} bev={0.03} />
        <LatheX prof={[[2.4, -5.55], [2.75, -5.55], [2.75, -5.9], [2.4, -5.9]]} mat={m.dark} sec={m.sec} gap={gap} segs={72} bev={0.02} />
        {/* the motors' mounting flange: a yellow ring plate the gearboxes bolt to */}
        <LatheX prof={[[2.62, -5.55], [3.7, -5.55], [3.7, -5.7], [2.62, -5.7]]} mat={m.yellow} sec={m.sec} gap={gap} segs={96} bev={0.02} />
      </group>
      <Inst mats={parts.motors} material={m.blue} geo={motorGeo()} />
      <Inst mats={parts.boxes} material={m.grey} geo={UNIT_BOX()} />
    </group>
  );
};

const PAIRS = 15;
const barrelGeo = () => cachedGeo("barrel", () => latheGeo([[0, 0], [0.21, 0], [0.21, 0.14], [0.17, 0.16], [0.17, 2.3], [0.2, 2.32], [0.2, 2.4], [0, 2.4]], 20, 0, TAU, 0.008));
/** the thrust cylinders: pairs around the tail, rods out to x = tip, each pair's shoe on the ring */
const Thrust: React.FC<{ gap: number; tip: number; m: Mats }> = ({ gap, tip, m }) => {
  const parts = useMemo(() => {
    const barrels: M4[] = [], rods: M4[] = [], shoes: M4[] = [], pads: M4[] = [], hoses: M4[] = [];
    const x0 = -6.75, rr = 6.25;
    const rodFrom = x0 - 2.25, rodLen = rodFrom - (tip + 0.15);
    for (let k = 0; k < PAIRS; k++) {
      const c = (k / PAIRS) * TAU + PI / PAIRS;
      if (!shown(c, gap + 0.08)) continue;
      for (const d of [-0.034, 0.034]) {
        const phi = c + d;
        barrels.push(m4(polar(x0, rr, phi), Q_BACK));
        rods.push(m4(polar(rodFrom - rodLen / 2, rr, phi), qE(0, 0, PI / 2), [0.085, rodLen, 0.085]));
        hoses.push(m4(polar(x0 - 1.1, rr - 0.24, phi), qE(0, 0, PI / 2), [0.03, 2.0, 0.03]));
      }
      shoes.push(m4(polar(tip + 0.1, rr, c), qE(c - PI / 2, 0, 0), [0.2, 0.45, 0.8]));
      pads.push(m4(polar(tip + 0.01, rr, c), qE(c - PI / 2, 0, 0), [0.04, 0.4, 0.72]));
    }
    return { barrels, rods, shoes, pads, hoses };
  }, [gap, tip]);
  return (
    <group>
      <Inst mats={parts.barrels} material={m.yellow} geo={barrelGeo()} />
      <Inst mats={parts.rods} material={m.chrome} geo={UNIT_CYL()} />
      <Inst mats={parts.shoes} material={m.dark} geo={UNIT_BOX()} />
      <Inst mats={parts.pads} material={m.pad} geo={UNIT_BOX()} />
      <Inst mats={parts.hoses} material={m.rubber} geo={UNIT_CYL()} shadow={false} />
    </group>
  );
};

/** the tail's brush seals (three rows of wire brushes) and grease lines */
const TailSeals: React.FC<{ gap: number; m: Mats }> = ({ gap, m }) => {
  const ms = useMemo(() => {
    const brushes: M4[] = [], lines: M4[] = [];
    const n = 110;
    for (const x of [-12.45, -12.8, -13.15]) for (let i = 0; i < n; i++) {
      const phi = (i / n) * TAU + (x === -12.85 ? PI / n : 0);
      if (!shown(phi, gap + 0.02)) continue;
      brushes.push(m4(polar(x, MS.rTail - MS.skin - 0.09, phi), qE(phi - PI / 2, 0, 0), [0.24, 0.2, (TAU * 6.6) / n - 0.05]));
    }
    for (let i = 0; i < 10; i++) {
      const phi = (i / 10) * TAU + 0.15;
      if (!shown(phi, gap + 0.02)) continue;
      lines.push(m4(polar(-11.0, MS.rTail - MS.skin - 0.04, phi), qE(0, 0, PI / 2), [0.035, 3.6, 0.035]));
    }
    return { brushes, lines };
  }, [gap]);
  return (
    <group>
      <Inst mats={ms.brushes} material={m.brush} geo={UNIT_BOX()} />
      <Inst mats={ms.lines} material={m.steel} geo={UNIT_CYL()} shadow={false} />
    </group>
  );
};

// ---- the lining ----------------------------------------------------------------------------------------------------

const REG = (TAU - MS.keyAngle) / 6;
/** the seven segments of a ring as [start phi, length]: the key at the crown (phi 3pi/2), the rest around */
const SEGS: [number, number][] = (() => {
  const k0 = 1.5 * PI - MS.keyAngle / 2;
  const out: [number, number][] = [];
  // build order: the invert first, then alternating up both sides, the key last
  const starts = Array.from({ length: 6 }, (_, i) => k0 + MS.keyAngle + i * REG);
  for (const o of [2, 3, 1, 4, 0, 5]) out.push([starts[o]!, REG]);
  out.push([k0, MS.keyAngle]);
  return out;
})();
const SEG_PROF: P[] = (() => {
  const ri = MS.ringRi, ro = MS.ringRo, W = MS.ringW;
  // the gasket groove near the outer edge of both faces
  return [[ri, 0], [ro - 0.13, 0], [ro - 0.13, 0.025], [ro - 0.07, 0.025], [ro - 0.07, 0], [ro, 0], [ro, W], [ro - 0.07, W], [ro - 0.07, W - 0.025], [ro - 0.13, W - 0.025], [ro - 0.13, W], [ri, W]];
})();
const SEAM = 0.006;
const segUV: UVF = (axial, phi) => [phi * 1.6, axial / 2];

/** one ring at x (its back face), `n` segments placed (of 7), its pattern turned by `rot`; `win` keeps only an arc */
const Ring: React.FC<{ x: number; n?: number; rot?: number; gap: number; win?: [number, number]; m: Mats; gasket?: boolean }> = ({ x, n = 7, rot = 0, gap, win, m, gasket = false }) => {
  const pieces: [number, number][] = [];
  SEGS.slice(0, n).forEach(([a, l]) => pieces.push(...arcs(a + rot + SEAM, l - 2 * SEAM, gap, win)));
  const g = MS.ringRo - 0.13;
  return (
    <group position={[x, A, 0]}>
      <LatheX prof={SEG_PROF} pieces={pieces} mat={m.concrete} sec={m.concSec} segs={96} bev={0.02} uv={segUV} uvKey="seg" />
      {gasket && <LatheX prof={[[g + 0.005, MS.ringW + 0.0], [g + 0.055, MS.ringW + 0.0], [g + 0.055, MS.ringW - 0.022], [g + 0.005, MS.ringW - 0.022]]} pieces={pieces} mat={m.rubber} segs={96} bev={0} shadow={false} />}
    </group>
  );
};
/** bolt pockets, grout holes on the rings' inner faces */
const Pockets: React.FC<{ rings: { x: number; rot: number; n: number; win?: [number, number] }[]; gap: number; m: Mats }> = ({ rings, gap, m }) => {
  const ms = useMemo(() => {
    const pk: M4[] = [], holes: M4[] = [];
    const ri = MS.ringRi - 0.005;
    const inWin = (phi: number, win?: [number, number]) => { if (!win) return true; const x = ((phi % TAU) + TAU) % TAU; return x > win[0] + 0.05 && x < win[1] - 0.05; };
    for (const rg of rings) SEGS.slice(0, rg.n).forEach(([a, l]) => {
      for (const [phi, ax] of [[a + rg.rot + 0.12, 0.55], [a + rg.rot + 0.12, 1.45], [a + rg.rot + l - 0.12, 0.55], [a + rg.rot + l - 0.12, 1.45], [a + rg.rot + l / 2 - 0.25, 0.2], [a + rg.rot + l / 2 + 0.25, 0.2]] as P[]) {
        if (!shown(phi, gap + 0.03) || !inWin(phi, rg.win)) continue;
        pk.push(m4(polar(rg.x + ax, ri, phi), qE(phi - PI / 2, 0, 0), [0.28, 0.03, 0.2]));
      }
      const mid = a + rg.rot + l / 2;
      if (shown(mid, gap + 0.03) && inWin(mid, rg.win)) holes.push(m4(polar(rg.x + 1.0, ri, mid), qTo(V(0, -Math.sin(mid), Math.cos(mid))), [0.07, 0.03, 0.07]));
    });
    return { pk, holes };
  }, [rings, gap]);
  return (
    <group>
      <Inst mats={ms.pk} material={m.pocket} geo={UNIT_BOX()} shadow={false} />
      <Inst mats={ms.holes} material={m.dark} geo={UNIT_CYL()} shadow={false} />
    </group>
  );
};

// ---- the erector ---------------------------------------------------------------------------------------------------

const Erector: React.FC<{ ang: number; reach: number; holding: number; gap: number; m: Mats }> = ({ ang, reach, holding, gap, m }) => {
  const x = MS.erectorX;
  const rp = 4.92 + (MS.ringRi - 0.06 - 4.92) * clamp01(reach); // the gripper plate's middle radius
  const teeth = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 72; i++) { const phi = (i / 72) * TAU; out.push(m4(polar(0.31, 2.48, phi, 0), qE(phi - PI / 2, 0, 0), [0.2, 0.08, 0.1])); }
    return out;
  }, []);
  const segHeld: [number, number][] = [[PI / 2 - REG / 2 + SEAM, REG - 2 * SEAM]];
  return (
    <group>
      {/* the support girders from the drive housing and the carriage */}
      {[-1.15, 1.15].map((z) => <mesh key={z} position={[-8.1, A - 3.1, z]} material={m.grey} castShadow geometry={cachedGeo("egird", () => bevelBoxGeometry([4.0, 0.55, 0.4], 0.04))} />)}
      <mesh position={[-9.9, A - 2.7, 0]} material={m.white} castShadow geometry={cachedGeo("ecarr", () => bevelBoxGeometry([0.5, 0.9, 2.9], 0.05))} />
      {[-0.9, 0.9].map((z) => <group key={z} position={[-9.75, A - 2.15, z]}><mesh rotation-z={PI / 2} material={m.blue}><cylinderGeometry args={[0.22, 0.22, 0.55, 20]} /></mesh></group>)}
      <group position={[0, A, 0]}>
        <LatheX prof={[[1.75, -10.0], [2.45, -10.0], [2.45, -10.38], [1.75, -10.38]]} mat={m.grey} segs={96} />
      </group>
      <group position={[x, A, 0]} rotation-x={ang - PI / 2}>
        <Inst mats={teeth} material={m.dark} geo={UNIT_BOX()} shadow={false} />
        {/* the arm points down before the turn: two telescopic beams, their cylinders, the gripper */}
        {[-0.42, 0.42].map((z) => (
          <group key={z} position={[-0.2, 0, z]}>
            <mesh position={[0, -3.25, 0]} material={m.red} castShadow geometry={cachedGeo("esl", () => bevelBoxGeometry([0.42, 2.0, 0.34], 0.04))} />
            <mesh position={[0, -(3.8 + rp - 0.2) / 2, 0]} scale={[1, Math.max(0.2, rp - 4.0), 1]} material={m.steel} geometry={cachedGeo("einner", () => bevelBoxGeometry([0.3, 1, 0.24], 0.03))} />
            <mesh position={[0.28, -3.1, 0]} material={m.yellow}><cylinderGeometry args={[0.09, 0.09, 1.6, 14]} /></mesh>
            <mesh position={[0.28, -(3.9 + rp - 0.25) / 2, 0]} scale={[1, Math.max(0.1, rp - 4.15), 1]} material={m.chrome}><cylinderGeometry args={[0.045, 0.045, 1, 10]} /></mesh>
          </group>
        ))}
        <mesh position={[-0.2, -2.3, 0]} material={m.red} geometry={cachedGeo("ehead", () => bevelBoxGeometry([0.6, 0.5, 1.4], 0.05))} />
        <group position={[-0.2, -(rp - 0.1), 0]}>
          <mesh material={m.dark} geometry={cachedGeo("egrip", () => bevelBoxGeometry([0.7, 0.2, 1.3], 0.04))} />
          {[-0.4, 0.4].map((z) => <mesh key={z} position={[0, -0.13, z]} material={m.rubber}><cylinderGeometry args={[0.18, 0.18, 0.06, 20]} /></mesh>)}
          {[-0.5, 0.5].map((z) => <mesh key={z} position={[0.0, 0.25, z]} rotation-z={0.5} material={m.yellow}><cylinderGeometry args={[0.06, 0.06, 0.5, 12]} /></mesh>)}
        </group>
        {holding > 0.01 && (
          <group position={[-MS.ringW / 2, 0, 0]}>
            <LatheX prof={SEG_PROF.map(([r, y]) => [r - (MS.ringRi - rp - 0.06), y] as P)} pieces={segHeld} mat={m.concHeld} sec={m.concSec} segs={64} bev={0.02} uv={segUV} uvKey="seg" />
            {/* its black gasket in the groove of both faces and of both ends' edges */}
            {[[MS.ringW - 0.022, MS.ringW + 0.004], [-0.004, 0.022]].map(([a, b], i) => {
              const sh = MS.ringRi - rp - 0.06, g = MS.ringRo - 0.13 - sh;
              return <LatheX key={i} prof={[[g + 0.005, a!], [g + 0.06, a!], [g + 0.06, b!], [g + 0.005, b!]]} pieces={segHeld} mat={m.rubber} segs={64} bev={0} shadow={false} />;
            })}
            {(() => {
              const sh = MS.ringRi - rp - 0.06, g = MS.ringRo - 0.1 - sh;
              return [PI / 2 - REG / 2 + SEAM - 0.004, PI / 2 + REG / 2 - SEAM - 0.01].map((p0, i) => (
                <LatheX key={`e${i}`} prof={[[g, 0.02], [g + 0.05, 0.02], [g + 0.05, MS.ringW - 0.02], [g, MS.ringW - 0.02]]} pieces={[[p0, 0.014]]} mat={m.rubber} segs={4} bev={0} shadow={false} />
              ));
            })()}
          </group>
        )}
      </group>
    </group>
  );
};

// ---- the back-up gantries -------------------------------------------------------------------------------------------

const BED = MS.bed;
const RAIL_Z = 2.25;
const wheelGeo = () => cachedGeo("wheel", () => latheGeo([[0.05, -0.07], [0.3, -0.07], [0.3, 0.035], [0.35, 0.045], [0.35, 0.07], [0.05, 0.07]], 28, 0, TAU, 0.008));

function gantryParts(k: number) {
  const L = MS.gantryLen;
  const xf = MS.gantryX - k * (L + MS.gantryGap), xb = xf - L, xc = (xf + xb) / 2;
  const paint: B[] = [], yellow: B[] = [], dark: B[] = [], grate: B[] = [], lamps: B[] = [];
  const posts: { a: V3; b: V3; r: number }[] = [], rails: { a: V3; b: V3; r: number }[] = [];
  const cols = [xf - 0.3, xc, xb + 0.3];
  const yDeck = 4.15, yUp = 7.95, yTop = 9.75;
  for (const x of cols) for (const z of [-2.45, 2.45]) {
    // H-columns: two flanges and a web
    for (const s of [-1, 1]) paint.push({ p: [x, 6.05, z + s * 0.16], s: [0.36, 7.3, 0.04] });
    paint.push({ p: [x, 6.05, z], s: [0.04, 7.3, 0.32] });
    dark.push({ p: [x, 2.45, z], s: [0.6, 0.1, 0.6] });
  }
  for (const z of [-2.45, 2.45]) for (const y of [2.55, yDeck, yUp, yTop]) paint.push({ p: [xc, y, z], s: [L, 0.32, 0.26] });
  for (const x of cols) for (const y of [yDeck, yUp, yTop]) paint.push({ p: [x, y, 0], s: [0.26, 0.32, 4.9] });
  // diagonal bracing in the side frames' upper bays, alternating
  for (let i = 0; i < 2; i++) for (const z of [-2.45, 2.45]) {
    const x0 = cols[i]!, x1 = cols[i + 1]!;
    const [ya, yb] = i % 2 ? [yDeck, yUp] : [yUp, yDeck];
    const dx = x1 - x0, dy = yb - ya, l = Math.hypot(dx, dy);
    paint.push({ p: [(x0 + x1) / 2, (ya + yb) / 2, z], s: [l, 0.16, 0.14], r: [0, 0, Math.atan2(dy, dx)] });
  }
  // outriggers and their struts at both decks
  for (const x of [...cols, (cols[0]! + xc) / 2, (xc + cols[2]!) / 2]) for (const s of [-1, 1]) {
    for (const [y, w] of [[yDeck, 1.45], [yUp, 1.2]] as P[]) {
      paint.push({ p: [x, y, s * (2.45 + w / 2)], s: [0.18, 0.24, w] });
      const a: V3 = [x, y - 1.0, s * 2.5], b: V3 = [x, y - 0.1, s * (2.45 + w - 0.15)];
      const dz = b[2] - a[2], dy = b[1] - a[1];
      paint.push({ p: [x, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], s: [0.12, 0.12, Math.hypot(dz, dy)], r: [Math.atan2(-dy, dz), 0, 0] });
    }
  }
  // decks of grating
  grate.push({ p: [xc, yDeck + 0.19, 0], s: [L, 0.04, 7.8] });
  grate.push({ p: [xc, yUp + 0.19, 0], s: [L, 0.04, 7.3] });
  grate.push({ p: [xc, yTop + 0.18, 0], s: [L, 0.04, 4.9] });
  // handrails: posts, top and knee rails, toe boards on the outer edges
  for (const [y, zr] of [[yDeck + 0.21, 3.85], [yUp + 0.21, 3.6], [yTop + 0.2, 2.4]] as P[]) for (const s of [-1, 1]) {
    for (let x = xb + 0.2; x <= xf - 0.2 + 1e-6; x += 1.5) posts.push({ a: [x, y, s * zr], b: [x, y + 1.1, s * zr], r: 0.028 });
    posts.push({ a: [xb + 0.1, y + 1.1, s * zr], b: [xf - 0.1, y + 1.1, s * zr], r: 0.032 });
    posts.push({ a: [xb + 0.1, y + 0.55, s * zr], b: [xf - 0.1, y + 0.55, s * zr], r: 0.024 });
    yellow.push({ p: [xc, y + 0.08, s * zr], s: [L - 0.2, 0.15, 0.02] });
  }
  // lamps under the decks
  for (let x = xb + 1.5; x < xf - 1; x += 3) for (const z of [-1.8, 1.8]) for (const y of [yDeck - 0.22, yUp - 0.22]) {
    dark.push({ p: [x, y, z], s: [0.9, 0.12, 0.26] });
    lamps.push({ p: [x, y - 0.065, z], s: [0.8, 0.02, 0.18] });
  }
  // bogies: frames on two wheels each, at both ends and both rails
  const wheels: M4[] = [];
  for (const x of [xf - 1.0, xb + 1.0]) for (const z of [-RAIL_Z, RAIL_Z]) {
    dark.push({ p: [x, 2.22, z], s: [1.7, 0.34, 0.36] });
    yellow.push({ p: [x + 0.95, 2.1, z], s: [0.18, 0.25, 0.42] });
    for (const d of [-0.5, 0.5]) wheels.push(m4([x + d, BED + 0.15 + 0.3, z], qE(PI / 2, 0, 0)));
  }
  // pipe rack brackets (feed and discharge ride on the +z side)
  for (const x of cols) for (const y of [2.38, 3.13]) paint.push({ p: [x, y, 3.05], s: [0.18, 0.14, 1.2] });
  // the duct saddles on the top beams
  for (const x of cols) dark.push({ p: [x, yTop + 0.35, 0], s: [0.2, 0.36, 1.1] });
  return { xf, xb, xc, paint, yellow, dark, grate, lamps, posts, rails, wheels };
}

const Gantry: React.FC<{ k: number; m: Mats }> = ({ k, m }) => {
  const g = useMemo(() => gantryParts(k), [k]);
  const yDeck = 4.36, yUp = 8.16;
  const { xf, xb, xc } = g;
  return (
    <group>
      <Boxes list={g.paint} material={m.gantry} />
      <Boxes list={g.yellow} material={m.yellow} />
      <Boxes list={g.dark} material={m.dark} />
      <Boxes list={g.grate} material={m.grating} plate />
      <Boxes list={g.lamps} material={m.lamp} plate shadow={false} />
      <Rods list={g.posts} material={m.yellow} />
      <Inst mats={g.wheels} material={m.steel} geo={wheelGeo()} />
      {k === 0 && (
        <group>
          {/* the control cabin: panels, windows in frames, a door, the air conditioner on its roof */}
          <mesh position={[xc + 1.2, yDeck + 1.25, 2.35]} material={m.cabinGrey} castShadow geometry={cachedGeo("cabin", () => bevelBoxGeometry([3.8, 2.5, 2.2], 0.08))} />
          <mesh position={[xc + 1.2, yDeck + 2.56, 2.35]} material={m.dark} geometry={cachedGeo("cabroof", () => bevelBoxGeometry([4.0, 0.12, 2.4], 0.03))} />
          {[-0.95, 0.45, 1.85].map((d) => (
            <group key={d} position={[xc + 0.25 + d, yDeck + 1.55, 3.46]}>
              <mesh material={m.dark} geometry={cachedGeo("winf", () => bevelBoxGeometry([1.15, 0.95, 0.05], 0.015))} />
              <mesh position={[0, 0, 0.03]} material={m.glass}><planeGeometry args={[1.02, 0.82]} /></mesh>
            </group>
          ))}
          <mesh position={[xc + 3.11, yDeck + 1.05, 2.35]} material={m.blue} geometry={cachedGeo("cabdoor", () => bevelBoxGeometry([0.05, 2.0, 0.85], 0.015))} />
          <mesh position={[xc + 3.15, yDeck + 1.05, 2.05]} material={m.steel}><boxGeometry args={[0.04, 0.05, 0.16]} /></mesh>
          <mesh position={[xc + 0.2, yDeck + 2.85, 2.35]} material={m.cabinGrey} geometry={cachedGeo("acu", () => bevelBoxGeometry([1.0, 0.5, 0.8], 0.04))} />
          <mesh position={[xc + 0.2, yDeck + 3.11, 2.35]} rotation-x={-PI / 2} material={m.dark}><circleGeometry args={[0.3, 24]} /></mesh>
          {/* the segment crane: an I-beam under the deck, its trolley and a segment on chains */}
          {[3.78, 3.32].map((y) => <mesh key={y} position={[xc + 3, y, 0]} material={m.yellow} geometry={cachedGeo("crfl", () => bevelBoxGeometry([L_CRANE, 0.05, 0.36], 0.01))} />)}
          <mesh position={[xc + 3, 3.55, 0]} material={m.yellow} geometry={cachedGeo("crweb", () => bevelBoxGeometry([L_CRANE, 0.45, 0.03], 0.005))} />
          <group position={[xf - 3.0, 0, 0]}>
            <mesh position={[0, 3.02, 0]} material={m.red} castShadow geometry={cachedGeo("trol", () => bevelBoxGeometry([1.4, 0.5, 0.7], 0.05))} />
            {[-0.5, 0.5].map((d) => <mesh key={d} position={[d, 2.62, 0]} material={m.dark}><cylinderGeometry args={[0.025, 0.025, 0.36, 6]} /></mesh>)}
            <mesh position={[0, 2.44, 0]} material={m.yellow} geometry={cachedGeo("lbeam", () => bevelBoxGeometry([1.8, 0.16, 0.2], 0.02))} />
            <HungSegment m={m} />
          </group>
          {/* stairs between the decks */}
          <Stairs x0={xb + 4.2} m={m} />
          {/* the hydraulic power pack on the upper deck */}
          <mesh position={[xc - 2.5, yUp + 0.55, -1.6]} material={m.green} castShadow geometry={cachedGeo("hpu", () => bevelBoxGeometry([2.4, 1.1, 1.4], 0.06))} />
          {[-0.7, 0.4].map((d) => <mesh key={d} position={[xc - 2.5 + d, yUp + 1.35, -1.6]} rotation-z={PI / 2} material={m.blue} geometry={motorGeo()} scale={0.8} />)}
        </group>
      )}
      {k === 1 && (
        <group>
          {/* the transformer: tank, radiator fins, bushings, the conservator */}
          <mesh position={[xc + 2.5, yDeck + 0.95, 2.3]} material={m.green} castShadow geometry={cachedGeo("trf", () => bevelBoxGeometry([2.0, 1.9, 1.3], 0.06))} />
          {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[xc + 1.7 + i * 0.2, yDeck + 0.95, 3.05]} material={m.green}><boxGeometry args={[0.03, 1.5, 0.22]} /></mesh>)}
          {[-0.6, 0, 0.6].map((d) => (
            <group key={d} position={[xc + 2.5 + d, yDeck + 1.9, 2.1]}>
              {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, 0.07 + i * 0.09, 0]} material={m.porcelain}><cylinderGeometry args={[0.1, 0.1, 0.05, 16]} /></mesh>)}
              <mesh position={[0, 0.25, 0]} material={m.porcelain}><cylinderGeometry args={[0.05, 0.06, 0.5, 12]} /></mesh>
            </group>
          ))}
          <mesh position={[xc + 2.5, yDeck + 2.2, 2.75]} rotation-z={PI / 2} material={m.green}><cylinderGeometry args={[0.22, 0.22, 1.6, 20]} /></mesh>
          {/* the switch cabinets on the upper deck */}
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[xc - 3 + i * 1.0, yUp + 1.0, -2.75]} material={m.cabinet} castShadow geometry={cachedGeo("cab", () => bevelBoxGeometry([0.96, 2.0, 0.6], 0.02))} />)}
          {/* the cable drum */}
          <group position={[xc + 2.2, yUp + 1.2, 1.6]} rotation-x={PI / 2}>
            <mesh material={m.copper}><cylinderGeometry args={[0.85, 0.85, 1.2, 36]} /></mesh>
            {[-0.65, 0.65].map((y) => <mesh key={y} position={[0, y, 0]} material={m.yellow}><cylinderGeometry args={[1.1, 1.1, 0.08, 40]} /></mesh>)}
          </group>
          {[-0.5, 0.5].map((d) => <mesh key={d} position={[xc + 2.2 + d * 1.6, yUp + 0.4, 1.6]} material={m.gantry} geometry={cachedGeo("drumleg", () => bevelBoxGeometry([0.15, 0.8, 1.5], 0.02))} />)}
          {/* a segment car on the centre track with two segments */}
          <SegmentCar x={xc} m={m} />
        </group>
      )}
      {k >= 2 && (
        <group>
          {/* grout tanks with their agitator motors, a water tank on the upper deck */}
          {[-1.6, 0].map((d) => (
            <group key={d} position={[xc + 2 + d, yDeck, 2.6]}>
              <group rotation-z={PI / 2}><LatheX prof={[[0, 0.2], [0.65, 0.2], [0.7, 0.35], [0.7, 1.7], [0.6, 1.85], [0, 1.85]]} mat={m.cabinGrey} segs={36} bev={0.02} /></group>
              <mesh position={[0, 2.05, 0]} material={m.blue}><cylinderGeometry args={[0.18, 0.18, 0.4, 18]} /></mesh>
              {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.5, 0.1, Math.sin(i * 2.1) * 0.5]} material={m.gantry}><cylinderGeometry args={[0.05, 0.05, 0.25, 8]} /></mesh>)}
            </group>
          ))}
          <mesh position={[xc - 1.5, yUp + 0.75, -2.2]} material={m.blue} castShadow geometry={cachedGeo("wtank", () => bevelBoxGeometry([3.0, 1.5, 1.7], 0.08))} />
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[xc - 2.75 + i * 0.5, yUp + 0.75, -1.33]} material={m.dark}><boxGeometry args={[0.04, 1.4, 0.04]} /></mesh>)}
          {/* the ventilation fan at the duct's end */}
          <mesh position={[xb + 0.9, 10.9, 0]} rotation-z={PI / 2} material={m.grey}><cylinderGeometry args={[0.72, 0.72, 1.4, 32]} /></mesh>
        </group>
      )}
    </group>
  );
};
const L_CRANE = 9;

/** a segment hanging under the crane: concave side up, its bottom at y = 2.45 */
const HungSegment: React.FC<{ m: Mats }> = ({ m }) => (
  <group position={[-MS.ringW / 2, 1.82 + MS.ringRo, 0]}>
    <LatheX prof={SEG_PROF} pieces={[[PI / 2 - REG / 2, REG]]} mat={m.concrete} sec={m.concSec} segs={48} bev={0.02} uv={segUV} uvKey="seg" />
  </group>
);

const SegmentCar: React.FC<{ x: number; m: Mats }> = ({ x, m }) => (
  <group position={[x - 1.0, 0, 0]}>
    <mesh position={[1.0, BED + 0.55, 0]} material={m.yellow} castShadow geometry={cachedGeo("car", () => bevelBoxGeometry([3.6, 0.3, 1.6], 0.04))} />
    {[-0.4, 2.4].map((d) => [-0.45, 0.45].map((z) => <mesh key={`${d}${z}`} position={[d, BED + 0.38, z]} rotation-x={PI / 2} material={m.steel}><cylinderGeometry args={[0.2, 0.2, 0.08, 18]} /></mesh>))}
    {[0, 1].map((i) => (
      <group key={i} position={[0, BED + 0.72 + i * 0.55 + MS.ringRo, 0]}>
        <LatheX prof={SEG_PROF} pieces={[[PI / 2 - (REG * 0.9) / 2, REG * 0.9]]} mat={m.concrete} sec={m.concSec} segs={40} bev={0.02} uv={segUV} uvKey="seg" />
      </group>
    ))}
    {[0.3, 1.7].map((d) => <mesh key={d} position={[d, BED + 0.75, 0]} material={m.dark}><boxGeometry args={[0.15, 0.1, 1.5]} /></mesh>)}
  </group>
);

const Stairs: React.FC<{ x0: number; m: Mats }> = ({ x0, m }) => {
  const steps = 13, y0 = 4.36, y1 = 8.16, z = -3.25;
  const run = 3.2;
  const treads = useMemo(() => Array.from({ length: steps }, (_, i): B => ({ p: [x0 - (i + 0.5) * (run / steps), y0 + (i + 1) * ((y1 - y0) / (steps + 1)), z], s: [0.26, 0.04, 0.9] })), [x0]);
  const ang = Math.atan2(y1 - y0, run);
  const l = Math.hypot(y1 - y0, run);
  return (
    <group>
      <Boxes list={treads} material={m.grating} plate />
      {[-0.47, 0.47].map((d) => <mesh key={d} position={[x0 - run / 2, (y0 + y1) / 2, z + d]} rotation-z={-ang} material={m.gantry} geometry={cachedGeo("str", () => bevelBoxGeometry([l, 0.2, 0.05], 0.01))} />)}
      {[-0.47, 0.47].map((d) => <mesh key={`h${d}`} position={[x0 - run / 2, (y0 + y1) / 2 + 1.0, z + d]} rotation-z={-ang} material={m.yellow}><boxGeometry args={[l, 0.05, 0.05]} /></mesh>)}
    </group>
  );
};

// ---- the whole machine ------------------------------------------------------------------------------------------

export type MixshieldProps = {
  /** the cutterhead's angle (radians) */
  spin?: number;
  /** 0 whole .. 1 cut open along its length toward +z (shield, walls, drive, rings: the chambers show) */
  cut?: number;
  /** 0 empty .. 1 the excavation chamber full and the air cushion's level at the axis (pressure on the face) */
  slurry?: number;
  /** 0 .. 1 the thrust cylinders' extension over one ring width (the machine moving forward off the last ring) */
  push?: number;
  /** the erector arm's angle (lathe angle about the axis: pi/2 down, 0 toward +z, 3pi/2 up), its reach 0..1, and
   * whether it holds a segment */
  erector?: number; reach?: number; holding?: number;
  /** rings built behind the shield (a fraction places the next ring's segments, from the invert up, key last) */
  ringsBuilt?: number;
  /** 0 .. 1 the crusher's moving jaw closing */
  crush?: number;
  /** how many back-up gantries trail behind (0-3) */
  gantries?: number;
  /** the lower arc of the lining under the gantries when the rings there are not drawn */
  trough?: boolean;
  /** seconds: slurry ripple and soil chunks */
  t?: number;
};

export const Mixshield: React.FC<MixshieldProps> = ({
  spin = 0, cut = 0, slurry = 0, push = 0, erector = PI / 2, reach = 1, holding = 1, ringsBuilt = 3, crush = 0, gantries = 3, trough = true, t = 0,
}) => {
  const m = useMats();
  const c = clamp01(cut);
  const gap = Math.round(((c * PI) / 2) * 40) / 40;
  const half = c > 0.02;
  const p = clamp01(push);
  const W = MS.ringW;
  const full = Math.max(0, Math.floor(ringsBuilt + 1e-6));
  const frac = ringsBuilt - full;
  const back = mixshieldBack(gantries);
  // rings: full ring i's back face; the partial ring sits ahead of the newest
  const front0 = MS.shoeX - p * W;
  const partialFront = Math.min(MS.shoeX, front0 + W);
  const tip = frac > 0.01 ? partialFront : front0;
  const rot = (id: number) => (((id % 2) + 2) % 2) * (REG / 2);
  const rings = useMemo(() => {
    const out: { x: number; rot: number; n: number; win?: [number, number]; gasket: boolean }[] = [];
    // ring ids count from the oldest drawn (0), so a ring keeps its pattern as more are built
    for (let i = 0; i < full; i++) out.push({ x: front0 - (i + 1) * W, rot: rot(full - 1 - i), n: 7, gasket: i === 0 && frac <= 0.01 });
    if (frac > 0.01) out.push({ x: partialFront - W, rot: rot(full), n: Math.min(7, Math.floor(frac * 7 + 1e-6)), gasket: true });
    if (trough && gantries > 0) {
      for (let i = full; ; i++) {
        const x = front0 - (i + 1) * W;
        if (x < back - 0.5) break;
        out.push({ x, rot: rot(full - 1 - i), n: 7, win: [PI / 2 - 1.05, PI / 2 + 1.05], gasket: false });
      }
    }
    return out;
  }, [full, frac, front0, partialFront, trough, gantries, back, W]);
  const hb = half ? 1 : 0;
  const bedFrom = MS.tail[1] - 0.2;
  const bedLen = bedFrom - back;
  const bedGeo = gantries > 0 && bedLen > 0.5 ? plateGeo(`bed${hb}${bedLen.toFixed(2)}`, () => discShape(MS.ringRi - 0.02, { half, hi: BED - A }), bedLen, 0) : null;
  const sleepers = useMemo(() => Array.from({ length: Math.max(0, Math.floor(bedLen / 0.9)) }, (_, i): B => ({ p: [bedFrom - 0.45 - i * 0.9, BED + 0.0, 0], s: [0.22, 0.06, 5.2] })), [bedFrom, bedLen]);
  const xEnd = back + 0.4;
  const feed: V3[] = [[xEnd, 2.72, 3.25], [-14.8, 2.72, 3.25], [-12.4, A + 0.65, 0], [-7.8, A + 0.65, 0], [-7.8, A + 4.2, -0.2], [-2.45, A + 4.2, -0.2]];
  const dis: V3[] = [[xEnd, 3.47, 3.25], [-14.8, 3.47, 3.25], [-12.4, A - 0.65, 0], [-7.8, A - 0.65, 0], [-7.8, A - 5.95, 0], [-2.75, A - 5.95, 0]];
  return (
    <group>
      <Cutterhead spin={spin} gap={gap} m={m} />
      <Shield gap={gap} m={m} />
      <Chambers gap={gap} half={half} slurry={slurry} crush={crush} t={t} m={m} />
      <Drive gap={gap} m={m} />
      <Thrust gap={gap} tip={tip} m={m} />
      <TailSeals gap={gap} m={m} />
      <Erector ang={erector} reach={reach} holding={holding} gap={gap} m={m} />
      {rings.map((r, i) => <Ring key={i} x={r.x} n={r.n} rot={r.rot} gap={gap} win={r.win} m={m} gasket={r.gasket} />)}
      <Pockets rings={rings} gap={gap} m={m} />
      {/* the slurry lines: feed (blue) into the chamber's crown, discharge (orange) from the suction at the invert */}
      <Pipe pts={feed} r={0.25} mat={m.feed} m={m} every={3.2} at={[0.15, 1.95, 2.35, 3.75, 4.25]} valves={[5.0, -9.0]} />
      <Pipe pts={dis} r={0.28} mat={m.discharge} m={m} every={3.2} at={[0.15, 1.65, 2.05]} valves={[3.6, -6.0]} />
      <mesh position={[-2.42, A + 4.2, -0.2]} rotation-z={PI / 2} material={m.dark}><cylinderGeometry args={[0.36, 0.25, 0.14, 24]} /></mesh>
      <mesh position={[-2.62, A - 5.95, 0]} rotation-z={-PI / 2} material={m.discharge}><cylinderGeometry args={[0.48, 0.3, 0.3, 24, 1, true]} /></mesh>
      {gantries > 0 && (
        <group>
          {bedGeo && <mesh geometry={bedGeo} position={[bedFrom, A, 0]} material={m.bed} receiveShadow />}
          {/* the gantry rails and the centre track on sleepers */}
          {[-RAIL_Z, RAIL_Z, -0.45, 0.45].map((z) => <mesh key={z} position={[(bedFrom + back) / 2, BED + 0.075, z]} material={m.steel} geometry={cachedGeo(`rail${bedLen.toFixed(1)}`, () => bevelBoxGeometry([bedLen, 0.15, 0.08], 0.01))} />)}
          <Boxes list={sleepers} material={m.dark} plate />
          {Array.from({ length: Math.min(3, gantries) }, (_, k) => <Gantry key={k} k={k} m={m} />)}
          {/* the fabric ventilation duct along the gantries' tops, its hoops */}
          <Duct x0={MS.gantryX - 0.5} x1={back + 1.6} m={m} />
        </group>
      )}
    </group>
  );
};

const Duct: React.FC<{ x0: number; x1: number; m: Mats }> = ({ x0, x1, m }) => {
  const hoops = useMemo(() => { const out: M4[] = []; for (let x = x1; x < x0; x += 1.2) out.push(m4([x, 10.9, 0], Q_BACK)); return out; }, [x0, x1]);
  return (
    <group>
      <group position={[0, 10.9, 0]}>
        <LatheX prof={[[0.54, x1], [0.56, x1], [0.56, x0], [0.54, x0]]} mat={m.duct} segs={32} bev={0} />
      </group>
      <Inst mats={hoops} material={m.dark} geo={cachedGeo("hoop", () => latheGeo([[0.56, 0], [0.6, 0], [0.6, 0.05], [0.56, 0.05]], 32, 0, TAU, 0))} shadow={false} />
    </group>
  );
};

export default {};
