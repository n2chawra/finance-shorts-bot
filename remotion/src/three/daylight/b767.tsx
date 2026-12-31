// The Boeing 767-200 in Air Canada's 1983 paint, C-GAUN, the "Gimli Glider" (2026-12-31, for v-20261231-102, Why Planes Do
// That). Real proportions in metres, nose toward +x, y up, right wing toward +z, the tyres' bottom on y = 0 with the gear
// down: a lofted semi-widebody fuselage (oval section, drooped nose, upswept tail cone with the APU exhaust), six cockpit
// panes, the window rows inside a red cheatline, doors outlined (L1, overwing exits, aft doors, cargo doors), black titles
// and the registration letters, grey belly; a lofted swept wing with slight dihedral and no winglets (spoiler, flap and
// aileron lines, flap track fairings, flaps that run out on `flaps`, outboard ailerons that move on `aileron`), two big
// turbofans on long pylons (bare lip, fan with its blades turned by `spin`, core cowl, exhaust plug), the tall red fin
// with the white maple leaf in a white ring and a rudder that swings on `rudder`, tailplanes with dihedral, the belly
// fairing, the tricycle gear (`gear`, `noseGear` 0 folds the nose leg so the nose rests on the ground), the ram air
// turbine that swings down out of its hatch on `rat` and spins on `ratSpin`, `lit` glows the ailerons and rudder orange,
// and `see`: the skin turns to pale glass so the cabin floor, the seat rows, the RAT bay and the cockpit show (two pilots
// at their control wheels, `wheel`, and rudder pedals, `pedal`).
// Pure functions of their props; no figure is typed here; seeded `random` only.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry, bevelBoxGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const cl1 = (x: number) => Math.min(1, Math.max(-1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const deg = Math.PI / 180;

// ---- dimensions (metres) ---------------------------------------------------------------------------------------

const LEN = 48.5, NOSE = 24.25, TAILX = -24.25;
const YC = 4.7, RY = 2.7, RZ = 2.515;     // fuselage centre height and half height / half width (5.03 m wide)
const NL = 6.0, TC = -8.5;                // nose length; where the tail cone starts
const FLOOR_Y = YC - 0.7;
const MAIN_X = -0.5, MAIN_Z = 4.65, TYRE = 0.58, TRUNNION = 3.1;
const NOSE_GX = 19.2, NOSE_TYRE = 0.45, NOSE_PIVOT = 2.45;
const WING_Y = 2.75, DIH = Math.tan(6 * deg), LE0 = 5.0, LE_T = Math.tan(34 * deg), KINK_Z = 8.5, TIP_Z = 23.8, ROOT_Z = 1.2;
const AIL: [number, number] = [18.2, 23.3], AIL_HINGE = 0.77;
const RUD: [number, number] = [7.1, 15.6], RUD_HINGE = 0.7;
const ENG_X = 5.6, ENG_Y = 2.2, ENG_Z = 7.6;
const FIN = [{ y: 6.2, le: -11.6, c: 11.6, t: 0.11 }, { y: 7.6, le: -14.6, c: 8.7, t: 0.105 }, { y: 15.8, le: -21.85, c: 3.1, t: 0.09 }];
const RAT_PIVOT: V3 = [-4.4, 2.22, 2.16];
const RAT_LEN = 1.25, RAT_SWING = 1.75;
/** the cockpit: seat x, the pilots' z (captain on the left, -z), the wheel and pedals */
const SEAT_X = 19.95, PILOT_Z = 0.56, WHEEL: V3 = [20.62, FLOOR_Y + 0.95, 0], PEDAL_X = 21.05;

/** the fuselage section at x: centre height, half height, half width */
function section(x: number): { yc: number; ry: number; rz: number } {
  const d = NOSE - x;
  if (d < NL) {
    const t = Math.max(0.003, d / NL);
    const k = Math.pow(1 - Math.pow(1 - t, 2.3), 0.5);
    return { yc: YC - 0.8 * Math.pow(1 - t, 2), ry: RY * k, rz: RZ * k };
  }
  if (x > TC) return { yc: YC, ry: RY, rz: RZ };
  const t = c01((TC - x) / (TC - TAILX));
  const bot = YC - RY + (RY + 1.15) * Math.pow(t, 1.5);
  const top = YC + RY - (RY - 1.55) * Math.pow(t, 2.2);
  return { yc: (top + bot) / 2, ry: (top - bot) / 2, rz: RZ - (RZ - 0.32) * Math.pow(t, 1.6) };
}

const wingLE = (z: number) => LE0 - z * LE_T;
const TE_K = -7.0 - 0.04 * KINK_Z, TE_TIP = wingLE(TIP_Z) - 2.3;
const wingTE = (z: number) => (z <= KINK_Z ? -7.0 - 0.04 * z : lerp(TE_K, TE_TIP, (z - KINK_Z) / (TIP_Z - KINK_Z)));
const wingC = (z: number) => wingLE(z) - wingTE(z);
const wingYAt = (z: number) => WING_Y + z * DIH;
const wingT = (z: number) => (z <= KINK_Z ? lerp(0.145, 0.11, z / KINK_Z) : lerp(0.11, 0.09, (z - KINK_Z) / (TIP_Z - KINK_Z)));
const camber = (xc: number, c: number) => 0.015 * c * 4 * xc * (1 - xc);
const naca = (xc: number) => 5 * (0.2969 * Math.sqrt(Math.max(0, xc)) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc ** 3 - 0.1036 * xc ** 4);
const inAil = (z: number) => z >= AIL[0] && z <= AIL[1];
const inRud = (y: number) => y >= RUD[0] && y <= RUD[1];

function finAt(y: number): { le: number; c: number; t: number } {
  const a = y <= FIN[1]!.y ? FIN[0]! : FIN[1]!;
  const b = y <= FIN[1]!.y ? FIN[1]! : FIN[2]!;
  const k = c01((y - a.y) / (b.y - a.y));
  return { le: lerp(a.le, b.le, k), c: lerp(a.c, b.c, k), t: lerp(a.t, b.t, k) };
}

/** where the nose first touches the ground when the jet pitches about the main tyres (radians) */
const NOSE_DROP = (() => {
  let best = 1;
  for (let x = MAIN_X + 8; x < NOSE - 0.1; x += 0.1) {
    const s = section(x);
    best = Math.min(best, Math.atan2(s.yc - s.ry, x - MAIN_X));
  }
  return best;
})();

const ratDir = (k: number): [number, number] => [-Math.cos(k * RAT_SWING), -Math.sin(k * RAT_SWING)];
const RAT_HUB: V3 = (() => { const [dx, dy] = ratDir(1); return [RAT_PIVOT[0] + dx * RAT_LEN + 0.26, RAT_PIVOT[1] + dy * RAT_LEN, RAT_PIVOT[2] + 0.08]; })();
const COCKPIT: V3 = (() => { const x = 21.9, s = section(x); return [x, s.yc + s.ry * Math.sin(48 * deg), 0]; })();
const AILERON_AT: V3 = (() => { const z = (AIL[0] + AIL[1]) / 2; return [wingLE(z) - 0.88 * wingC(z), wingYAt(z) + camber(0.88, wingC(z)), -z]; })();
const RUDDER_AT: V3 = (() => { const y = 11.3, f = finAt(y); return [f.le - 0.85 * f.c, y, 0]; })();

export const B767 = {
  len: LEN, span: 2 * TIP_Z, height: FIN[2]!.y, noseX: NOSE, tailX: TAILX, wingY: WING_Y,
  /** the RAT hub in the jet frame when it is down */
  ratAt: RAT_HUB,
  /** the centre of the cockpit windows (between the two windshields) */
  cockpit: COCKPIT,
  /** the captain's (left seat, -z) control wheel centre and right rudder pedal */
  wheelAt: [WHEEL[0], WHEEL[1], -PILOT_Z] as V3,
  pedalAt: [PEDAL_X, FLOOR_Y + 0.14, -PILOT_Z + 0.15] as V3,
  /** the left (-z) aileron's centre and the rudder's centre */
  aileronAt: AILERON_AT,
  rudderAt: RUDDER_AT,
  /** fuselage centre height, cabin floor, main gear x, an engine's centre (the other at -z) */
  bodyY: YC, floorY: FLOOR_Y, mainX: MAIN_X, engine: [ENG_X - 3.5, ENG_Y, ENG_Z] as V3,
  /** how far the jet pitches nose-down when the nose gear folds (radians) */
  noseDrop: NOSE_DROP,
} as const;

// ---- materials and textures ------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.1, emissive?: string): THREE.Material {
  const k = `767${key}|${color}|${rough}|${metal}|${emissive ?? ""}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: THREE.DoubleSide }));
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = 2.2; }
  matCache.set(k, m);
  return m;
}
/** a control surface: its paint, glowing orange as `lit` rises */
function litMat(key: string, color: string, lit: number, map?: THREE.Texture): THREE.Material {
  const l = q(lit, 10);
  const k = `767lit${key}|${color}|${l}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color("#ff7a1a"), l * 0.7), roughness: 0.42, metalness: 0.2,
    side: THREE.DoubleSide, map: map ?? null });
  m.emissive = new THREE.Color("#ff7a1a");
  m.emissiveIntensity = l * 1.4;
  matCache.set(k, m);
  return m;
}
/** a painted skin with its own texture; `see` turns it to pale glass that still shows the paint faintly */
function skin(key: string, map: THREE.Texture, see: number, rough = 0.38, metal = 0.12): THREE.Material {
  const s = q(see, 10);
  const k = `767skin${key}|${s}|${rough}|${metal}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({
    map, roughness: rough, metalness: metal, side: THREE.DoubleSide,
    color: new THREE.Color("#ffffff").lerp(new THREE.Color("#cfe6f2"), s),
    transparent: s > 0, opacity: 1 - 0.75 * s, depthWrite: s === 0,
  });
  matCache.set(k, m);
  return m;
}
function glassy(color: string, see: number, rough = 0.45, metal = 0.3): THREE.Material {
  const s = q(see, 10);
  const k = `767gl${color}|${s}|${rough}|${metal}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color("#cfe6f2"), s), roughness: rough, metalness: metal,
    side: THREE.DoubleSide, transparent: s > 0, opacity: 1 - 0.75 * s, depthWrite: s === 0 });
  matCache.set(k, m);
  return m;
}

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
type RGB = [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const hash = (x: number, y: number) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
/** a texture painted pixel by pixel from (s, a) in 0..1 (s across the u axis, a up the v axis) */
function pixelTex(key: string, w: number, h: number, paint: (s: number, a: number, px: number, py: number) => RGB): THREE.CanvasTexture {
  return canvasTex(key, w, h, (g) => {
    const img = g.createImageData(w, h);
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const c = paint((px + 0.5) / w, 1 - (py + 0.5) / h, px, py);
        const i = (py * w + px) * 4;
        img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  });
}
const mix = (a: RGB, b: RGB, k: number): RGB => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const shade = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];

const AC_RED = "#c8102e";
const FW = 4096, FH = 1024;
const fpx = (x: number) => ((NOSE - x) / LEN) * FW;
/** the canvas row of a point at angle th around the fuselage (th 0 = +z side, +90 deg = top) */
const fpyTh = (th: number) => (1 - (th + Math.PI / 2) / TAU) * FH;
/** the canvas row of height h above the centre line on side +1 (+z) or -1 (-z) */
const fpy = (h: number, side: number) => { const a = Math.asin(Math.max(-1, Math.min(1, h / RY))); return fpyTh(side > 0 ? a : Math.PI - a); };

function fuselageTex(): THREE.CanvasTexture {
  return canvasTex("767-fus", FW, FH, (g) => {
    g.fillStyle = "#f3f4f1"; g.fillRect(0, 0, FW, FH);
    const band = (x1: number, x2: number, h1: number, h2: number, side: number, col: string) => {
      const a = fpy(h1, side), b = fpy(h2, side);
      g.fillStyle = col; g.fillRect(fpx(x1), Math.min(a, b), fpx(x2) - fpx(x1), Math.abs(b - a));
    };
    // grey lower fuselage, with a thin dark line where the paint meets it
    for (const s of [1, -1]) {
      band(NOSE + 1, TAILX - 1, -0.62, -RY * 1.01, s, "#b3b7bb");
      band(NOSE + 1, TAILX - 1, -0.6, -0.64, s, "#8d9196");
    }
    // grime and exhaust soot on the belly behind the wing and on the tail cone
    for (let i = 0; i < 26; i++) {
      const x = -4 - random(`767gx${i}`) * 14, s = random(`767gs${i}`) < 0.5 ? 1 : -1, h = -1.0 - random(`767gh${i}`) * 1.5;
      const cx = fpx(x), cy = fpy(h, s), r = 30 + random(`767gr${i}`) * 70;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      gr.addColorStop(0, "rgba(80,76,70,0.16)"); gr.addColorStop(1, "rgba(80,76,70,0)");
      g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    }
    const soot = g.createLinearGradient(fpx(-21), 0, fpx(TAILX), 0);
    soot.addColorStop(0, "rgba(60,58,55,0)"); soot.addColorStop(1, "rgba(60,58,55,0.55)");
    g.fillStyle = soot; g.fillRect(fpx(-21), 0, fpx(TAILX) - fpx(-21), FH);
    // the red cheatline through the windows, and a thin red pinline below it
    for (const s of [1, -1]) {
      band(NOSE - 0.6, -19.0, 0.12, 1.06, s, AC_RED);
      band(NOSE - 0.6, -19.0, -0.04, -0.14, s, AC_RED);
      const yA = fpy(0.12, s), yB = fpy(1.06, s);
      g.fillStyle = AC_RED; g.beginPath(); g.moveTo(fpx(-19.0), yA); g.lineTo(fpx(-19.0), yB); g.lineTo(fpx(-20.6), yB); g.closePath(); g.fill();
    }
    // panel joints round the fuselage and a lap joint along it
    g.fillStyle = "rgba(40,40,40,0.08)";
    for (let x = 22; x > -23; x -= 2.54) g.fillRect(fpx(x), 0, 2, FH);
    for (const s of [1, -1]) band(NOSE - 2, TAILX + 1, -1.62, -1.65, s, "rgba(40,40,40,0.12)");
    // passenger windows (both sides), skipping the doors and the overwing exits
    const skip = (x: number) => (x > 17.9 && x < 19.9) || (x > -0.35 && x < 1.15) || (x < -12.9 && x > -14.9);
    for (const s of [1, -1]) {
      for (let x = 16.6; x > -12.9; x -= 0.508) {
        if (skip(x)) continue;
        const y1 = fpy(0.82, s), y2 = fpy(0.43, s), top = Math.min(y1, y2), hgt = Math.abs(y2 - y1), w = (0.25 / LEN) * FW;
        g.fillStyle = "#1b232c"; g.beginPath(); g.roundRect(fpx(x) - w / 2, top, w, hgt, 7); g.fill();
        g.fillStyle = "rgba(120,150,175,0.35)"; g.fillRect(fpx(x) - w / 2 + 3, s > 0 ? top + 3 : top + hgt * 0.55, w - 6, hgt * 0.4);
      }
    }
    // doors outlined
    const door = (x1: number, x2: number, h1: number, h2: number, side: number, handle = true) => {
      const a = fpy(h1, side), b = fpy(h2, side);
      g.strokeStyle = "rgba(55,58,62,0.9)"; g.lineWidth = 3;
      g.beginPath(); g.roundRect(fpx(x1), Math.min(a, b), fpx(x2) - fpx(x1), Math.abs(b - a), 10); g.stroke();
      if (handle) { const hy = fpy((h1 + h2) / 2, side); g.fillStyle = "rgba(55,58,62,0.9)"; g.fillRect(fpx(x2) - 18, hy - 4, 10, 8); }
    };
    for (const s of [1, -1]) {
      door(19.55, 18.48, -0.95, 0.93, s);
      door(0.8, 0.22, 0.2, 1.02, s, false);
      door(-13.35, -14.42, -0.95, 0.93, s);
      for (const x of [19.0, -13.9]) { const y1 = fpy(0.78, s), y2 = fpy(0.45, s); g.fillStyle = "#1b232c"; g.beginPath(); g.roundRect(fpx(x) - 9, Math.min(y1, y2), 18, Math.abs(y2 - y1), 7); g.fill(); }
      const y1 = fpy(0.82, s), y2 = fpy(0.43, s); g.fillStyle = "#1b232c"; g.beginPath(); g.roundRect(fpx(0.5) - 10, Math.min(y1, y2), 20, Math.abs(y2 - y1), 7); g.fill();
    }
    // cargo doors on the right (+z) side
    door(12.9, 11.2, -2.45, -1.1, 1); door(-7.6, -9.4, -2.45, -1.1, 1); door(-11.4, -12.3, -2.3, -1.3, 1);
    // titles above the windows and the registration letters near the tail (words, no numbers)
    const words = (text: string, x: number, h1: number, h2: number, len: number, side: number) => {
      const a = fpy(h1, side), b = fpy(h2, side), hgt = Math.abs(b - a);
      g.save();
      g.translate(fpx(x), (a + b) / 2);
      g.scale(side > 0 ? -1 : 1, side > 0 ? 1 : -1);
      let size = hgt * 1.25;
      g.font = `bold ${size}px Helvetica, Arial, sans-serif`;
      const max = (len / LEN) * FW;
      while (g.measureText(text).width > max && size > 10) { size -= 2; g.font = `bold ${size}px Helvetica, Arial, sans-serif`; }
      g.fillStyle = "#151515"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(text, 0, hgt * 0.04);
      g.restore();
    };
    for (const s of [1, -1]) {
      words("AIR CANADA", 9.6, 1.32, 2.12, 11.5, s);
      words("C-GAUN", -16.9, 1.22, 1.72, 3.6, s);
    }
    // the six cockpit panes: windshield, side window, aft side window on each side (corners as x, angle in degrees)
    const panes: [number, number][][] = [
      [[22.45, 30], [22.4, 86], [21.45, 72], [21.4, 25]],
      [[21.3, 24.5], [21.35, 64], [20.5, 56], [20.45, 23]],
      [[20.35, 23], [20.4, 52], [19.8, 48], [19.8, 23]],
    ];
    for (const s of [1, -1]) {
      for (const p of panes) {
        g.beginPath();
        p.forEach(([x, th], i) => { const a = (s > 0 ? th : 180 - th) * deg; const X = fpx(x), Y = fpyTh(a); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); });
        g.closePath();
        const ys = p.map(([, th]) => fpyTh((s > 0 ? th : 180 - th) * deg));
        const gr = g.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
        gr.addColorStop(0, s > 0 ? "#3d5266" : "#121a22"); gr.addColorStop(1, s > 0 ? "#121a22" : "#3d5266");
        g.fillStyle = gr; g.fill();
        g.strokeStyle = "#2a2d31"; g.lineWidth = 5; g.stroke();
      }
    }
    // the radome seam
    g.fillStyle = "rgba(60,60,60,0.35)"; g.fillRect(fpx(22.75), 0, 2, FH);
  });
}

const RED = hex(AC_RED), WHITE = hex("#f4f4f2"), WGREY = hex("#aeb3b8"), WMETAL = hex("#c9cdd1"), LGREY = hex("#b4b8bc"), LINE = hex("#55595e");

function wingTex(): THREE.CanvasTexture {
  return pixelTex("767-wing", 1024, 512, (s, a, px, py) => {
    const z = ROOT_Z + s * (TIP_Z - ROOT_Z);
    const xc = ((1 + Math.cos(TAU * a)) / 2) * (inAil(z) ? AIL_HINGE : 1), upper = a < 0.5;
    const c = wingC(z);
    let col: RGB = xc < 0.1 ? WMETAL : upper ? WGREY : LGREY;
    col = shade(col, 0.97 + 0.05 * hash(px * 0.3, py * 0.05));
    const lw = 0.035;
    const onZ = (zb: number) => Math.abs(z - zb) < lw;
    const onX = (xb: number) => Math.abs(xc - xb) * c < lw;
    const inZ = (a1: number, a2: number) => z >= a1 && z <= a2;
    let line = false;
    if (upper) {
      // spoilers: two inboard, four outboard
      if ((inZ(3.2, 8.2) || inZ(9.4, 17.6)) && (onX(0.6) || onX(0.76))) line = true;
      if (xc > 0.6 && xc < 0.76 && [3.2, 5.7, 8.2, 9.4, 11.45, 13.5, 15.55, 17.6].some(onZ)) line = true;
      // flaps and the inboard (high-speed) aileron
      if (inZ(2.0, 8.4) && onX(0.78)) line = true;
      if (inZ(9.3, 18.0) && onX(0.78)) line = true;
      if (inZ(8.4, 9.3) && onX(0.74)) line = true;
      if (xc > 0.74 && [2.0, 8.4, 9.3, 18.0].some(onZ)) line = true;
      if (onX(0.15) || onX(0.58)) col = mix(col, LINE, 0.25);
      if (inZ(2.2, 6.0) && xc > 0.22 && xc < 0.5 && (onZ(2.2) || onZ(6.0) || onX(0.22) || onX(0.5))) col = mix(col, LINE, 0.4);
    } else {
      if ((inZ(2.0, 8.4) || inZ(9.3, 18.0)) && onX(0.8)) line = true;
      if (onX(0.2) && z < 20) col = mix(col, LINE, 0.25);
    }
    if (line) col = mix(col, LINE, 0.85);
    col = shade(col, 1 - 0.06 * hash(Math.floor(z * 3), 1.7) * c01(xc * 1.5));
    return col;
  });
}

function stabTex(): THREE.CanvasTexture {
  return pixelTex("767-stab", 512, 256, (s, a, px, py) => {
    const z = 0.8 + s * 8.5;
    const xc = (1 + Math.cos(TAU * a)) / 2;
    const c = lerp(5.6, 1.9, s);
    let col: RGB = xc < 0.08 ? WMETAL : WGREY;
    col = shade(col, 0.97 + 0.05 * hash(px * 0.3, py * 0.07));
    if (Math.abs(xc - 0.72) * c < 0.035 && z > 1.6) col = mix(col, LINE, 0.85);
    if (xc > 0.72 && Math.abs(z - 1.6) < 0.035) col = mix(col, LINE, 0.85);
    return col;
  });
}

// the Canadian maple leaf, right half (x right, y up); mirrored for the left
const LEAF_R: [number, number][] = [[0, 1.0], [0.16, 0.7], [0.3, 0.78], [0.22, 0.3], [0.42, 0.5], [0.47, 0.4], [0.68, 0.45], [0.6, 0.22], [0.7, 0.18], [0.4, -0.06], [0.46, -0.18], [0.05, -0.12], [0.06, -0.5]];
const LEAF: [number, number][] = [...LEAF_R, ...LEAF_R.slice().reverse().map(([x, y]) => [-x, y] as [number, number])];
function inLeaf(x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = LEAF.length - 1; i < LEAF.length; j = i++) {
    const [xi, yi] = LEAF[i]!, [xj, yj] = LEAF[j]!;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const LOGO_Y = 11.0;
function finTex(): THREE.CanvasTexture {
  const f = finAt(LOGO_Y);
  const cx = f.le - 0.38 * f.c, R0 = 1.6;
  return pixelTex("767-fin", 512, 512, (s, a, px, py) => {
    const y = FIN[0]!.y + s * (FIN[2]!.y - FIN[0]!.y);
    const xc = ((1 + Math.cos(TAU * a)) / 2) * (inRud(y) ? RUD_HINGE : 1);
    const fa = finAt(y);
    const x = fa.le - xc * fa.c;
    let col: RGB = shade(RED, 0.97 + 0.05 * hash(px * 0.2, py * 0.2));
    const dx = x - cx, dy = y - LOGO_Y, r = Math.hypot(dx, dy);
    if (Math.abs(r - R0) < 0.14) col = WHITE;
    if (r < R0 - 0.2 && inLeaf(dx / 1.6, dy / 1.6 + 0.25)) col = WHITE;
    if (y > 15.55) col = mix(col, hex("#9a0c22"), 0.5);
    return col;
  });
}

// ---- geometry --------------------------------------------------------------------------------------------------

function fuselageGeometry(): THREE.BufferGeometry {
  const xs: number[] = [];
  for (let i = 0; i <= 44; i++) xs.push(NOSE - NL * Math.pow(i / 44, 1.7));
  for (let i = 1; i <= 18; i++) xs.push(NOSE - NL + (TC - (NOSE - NL)) * (i / 18));
  for (let i = 1; i <= 44; i++) xs.push(TC + (TAILX - TC) * (i / 44));
  const K = 80;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  xs.forEach((x) => {
    const s = section(x);
    for (let k = 0; k <= K; k++) {
      const th = -Math.PI / 2 + (TAU * k) / K;
      pos.push(x, s.yc + s.ry * Math.sin(th), s.rz * Math.cos(th));
      uv.push((NOSE - x) / LEN, k / K);
    }
  });
  for (let i = 0; i < xs.length - 1; i++) {
    for (let k = 0; k < K; k++) {
      const a = i * (K + 1) + k, b = (i + 1) * (K + 1) + k, c = a + 1, d = b + 1;
      idx.push(a, c, b, c, d, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

type Station = { x: number; y: number; z: number; c: number; t: number; s: number; cut?: number };
/** an airfoil lofted through stations (leading-edge point, chord, thickness ratio, texture span s, `cut` where the
 * section stops short of its trailing edge for a control surface); `vertical` puts the thickness along z (a fin);
 * uv = (s, a) with a going round the section from the upper trailing edge */
function airfoilLoft(st: Station[], vertical = false, N = 36, cambered = true): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const p of st) {
    for (let j = 0; j <= N; j++) {
      const a = j / N, xc = ((1 + Math.cos(TAU * a)) / 2) * (p.cut ?? 1), side = a < 0.5 ? 1 : -1;
      const yt = 0.5 * p.t * p.c * naca(xc) * side;
      const x = p.x - xc * p.c;
      if (vertical) pos.push(x, p.y, p.z + yt);
      else pos.push(x, p.y + (cambered ? camber(xc, p.c) : 0) + yt, p.z);
      uv.push(p.s, a);
    }
  }
  for (let i = 0; i < st.length - 1; i++) {
    for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j, b = (i + 1) * (N + 1) + j, c = a + 1, d = b + 1;
      if (vertical) idx.push(a, c, b, c, d, b);
      else idx.push(a, b, c, c, b, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function wingStation(z: number, cut?: number): Station {
  return { x: wingLE(z), y: wingYAt(z), z, c: wingC(z), t: wingT(z), s: (z - ROOT_Z) / (TIP_Z - ROOT_Z), cut };
}
function wingStations(): Station[] {
  const st: Station[] = [ROOT_Z, 2.6, 4.5, 6.5, KINK_Z, 11, 14, 17, AIL[0] - 0.02].map((z) => wingStation(z));
  // the aileron bay: the wing stops at the hinge line there, with a side wall at each end
  for (const z of [AIL[0], 20.0, 22.0, AIL[1]]) st.push(wingStation(z, AIL_HINGE));
  st.push(wingStation(AIL[1] + 0.02), wingStation(TIP_Z));
  const tip = st[st.length - 1]!;
  // a rounded tip: two short stations that close the section (the 767-200 has no winglet)
  st.push({ ...tip, z: TIP_Z + 0.1, x: tip.x - 0.05 * tip.c, c: tip.c * 0.93, t: tip.t * 0.5 });
  st.push({ ...tip, z: TIP_Z + 0.14, x: tip.x - 0.12 * tip.c, c: tip.c * 0.8, t: tip.t * 0.08 });
  return st;
}
function stabStations(): Station[] {
  const st: Station[] = [];
  for (let i = 0; i <= 6; i++) {
    const k = i / 6, z = 0.8 + 8.5 * k;
    st.push({ x: -17.6 - (z - 0.8) * Math.tan(31 * deg), y: 5.25 + (z - 0.8) * Math.tan(7 * deg), z, c: lerp(5.6, 1.9, k), t: lerp(0.1, 0.08, k), s: k });
  }
  const tip = st[st.length - 1]!;
  st.push({ ...tip, z: tip.z + 0.07, x: tip.x - 0.06 * tip.c, c: tip.c * 0.9, t: tip.t * 0.4 });
  st.push({ ...tip, z: tip.z + 0.1, x: tip.x - 0.12 * tip.c, c: tip.c * 0.78, t: tip.t * 0.06 });
  return st;
}
function finStation(y: number, cut?: number): Station {
  const f = finAt(y);
  return { x: f.le, y, z: 0, c: f.c, t: f.t, s: (y - FIN[0]!.y) / (FIN[2]!.y - FIN[0]!.y), cut };
}
function finStations(): Station[] {
  const st: Station[] = [FIN[0]!.y, RUD[0] - 0.02].map((y) => finStation(y));
  for (const y of [RUD[0], FIN[1]!.y, 9.5, 11.5, 13.5, RUD[1]]) st.push(finStation(y, RUD_HINGE));
  st.push(finStation(RUD[1] + 0.02), finStation(FIN[2]!.y));
  const tip = st[st.length - 1]!;
  st.push({ ...tip, y: tip.y + 0.07, x: tip.x - 0.05 * tip.c, c: tip.c * 0.92, t: tip.t * 0.45 });
  st.push({ ...tip, y: tip.y + 0.1, x: tip.x - 0.1 * tip.c, c: tip.c * 0.82, t: tip.t * 0.06 });
  return st;
}

/** a hinged surface: its geometry and the two ends of its hinge line */
type Hinged = { geo: THREE.BufferGeometry; a: THREE.Vector3; b: THREE.Vector3 };
/** a flap panel inside the wing's trailing edge between z1 and z2 (hidden there at flaps 0) */
function flapGeometry(z1: number, z2: number): Hinged {
  const st = [z1, z2].map((z, i) => ({ x: wingLE(z) - 0.73 * wingC(z), y: wingYAt(z) + camber(0.8, wingC(z)), z, c: 0.27 * wingC(z), t: 0.07, s: i }));
  return { geo: airfoilLoft(st, false, 16, false), a: new THREE.Vector3(st[0]!.x, st[0]!.y, z1), b: new THREE.Vector3(st[1]!.x, st[1]!.y, z2) };
}
/** the outboard aileron, filling the wing behind its hinge line; its thickness matches the wing's at the hinge */
function aileronGeometry(): Hinged {
  const k = naca(AIL_HINGE) / (0.5 * naca(0.3));
  const zs = [AIL[0] + 0.03, 20.0, 22.0, AIL[1] - 0.03];
  const st = zs.map((z, i) => {
    const c = wingC(z), lead = 0.015 * c;
    return { x: wingLE(z) - (AIL_HINGE - 0.015) * c, y: wingYAt(z) + camber(AIL_HINGE, c), z, c: (1 - AIL_HINGE) * c + lead, t: wingT(z) * k * (c / ((1 - AIL_HINGE) * c + lead)) * 0.98, s: i / 3 };
  });
  return { geo: airfoilLoft(st, false, 20, false), a: new THREE.Vector3(st[0]!.x - 0.03, st[0]!.y, st[0]!.z), b: new THREE.Vector3(st[3]!.x - 0.03, st[3]!.y, st[3]!.z) };
}
function rudderGeometry(): Hinged {
  const k = naca(RUD_HINGE) / (0.5 * naca(0.3));
  const ys = [RUD[0] + 0.03, FIN[1]!.y, 11.5, RUD[1] - 0.03];
  const st = ys.map((y, i) => {
    const f = finAt(y), lead = 0.015 * f.c, c = (1 - RUD_HINGE) * f.c + lead;
    return { x: f.le - (RUD_HINGE - 0.015) * f.c, y, z: 0, c, t: f.t * k * (f.c / c) * 0.98, s: i / 3 };
  });
  return { geo: airfoilLoft(st, true, 20, false), a: new THREE.Vector3(st[0]!.x - 0.03, st[0]!.y, 0), b: new THREE.Vector3(st[3]!.x - 0.03, st[3]!.y, 0) };
}
/** a hinged surface turned `angle` radians about its hinge line (a → b) and moved by `shift` */
const Hinge: React.FC<{ h: Hinged; angle: number; m: THREE.Material; shift?: V3 }> = ({ h, angle, m, shift = [0, 0, 0] }) => {
  const qt = new THREE.Quaternion().setFromAxisAngle(h.b.clone().sub(h.a).normalize(), angle);
  return (
    <group position={[h.a.x + shift[0], h.a.y + shift[1], h.a.z + shift[2]]} quaternion={qt}>
      <mesh geometry={h.geo} position={[-h.a.x, -h.a.y, -h.a.z]} material={m} {...sh} />
    </group>
  );
};

function lathe(pts: [number, number][], seg = 48): THREE.BufferGeometry {
  return new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg).rotateZ(-Math.PI / 2);
}

// ---- small parts -----------------------------------------------------------------------------------------------

const UP = new THREE.Vector3(0, 1, 0);
const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; capsule?: boolean }> = ({ a, b, r, m, capsule = false }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const qt = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={qt} material={m} {...sh}>
      {capsule ? <capsuleGeometry args={[r, Math.max(0.01, len - 2 * r), 6, 12]} /> : <cylinderGeometry args={[r, r, len, 14]} />}
    </mesh>
  );
};

const Wheel: React.FC<{ at: V3; r: number; w: number }> = ({ at, r, w }) => (
  <group position={at}>
    <mesh rotation-x={Math.PI / 2} material={mat("tyre", "#1d1e21", 0.9, 0)} {...sh}><cylinderGeometry args={[r, r, w, 32]} /></mesh>
    <mesh material={mat("tyre", "#1d1e21", 0.9, 0)} {...sh}><torusGeometry args={[r - w * 0.18, w * 0.5, 10, 32]} /></mesh>
    <mesh rotation-x={Math.PI / 2} material={mat("hub", "#a7adb3", 0.35, 0.85)}><cylinderGeometry args={[r * 0.55, r * 0.55, w + 0.02, 24]} /></mesh>
    <mesh rotation-x={Math.PI / 2} material={mat("hubc", "#5e646b", 0.4, 0.8)}><cylinderGeometry args={[r * 0.2, r * 0.2, w + 0.06, 14]} /></mesh>
  </group>
);

/** one main gear leg with its four-wheel bogie, folding inward about the trunnion (`down` 0..1); side +1 = +z */
const MainGear: React.FC<{ side: 1 | -1; down: number }> = ({ side, down }) => {
  const chrome = mat("chrome", "#d9dde2", 0.15, 1);
  const leg = mat("leg", "#c1c5ca", 0.35, 0.8);
  const dark = mat("gdark", "#4d5258", 0.5, 0.6);
  const H = TRUNNION - TYRE;
  return (
    <group position={[MAIN_X, TRUNNION, side * MAIN_Z]} rotation-x={side * (1 - down) * (Math.PI / 2)}>
      <mesh position={[0, -0.75, 0]} material={leg} {...sh}><cylinderGeometry args={[0.18, 0.17, 1.5, 18]} /></mesh>
      <mesh position={[0, -H + 0.75, 0]} material={chrome} {...sh}><cylinderGeometry args={[0.13, 0.13, 1.1, 16]} /></mesh>
      <mesh position={[0, -H + 0.05, 0]} rotation-z={Math.PI / 2} material={dark} {...sh}><BevelGeometry args={[0.28, 2.0, 0.26]} /></mesh>
      {[0.72, -0.72].map((dx) => (
        <group key={dx}>
          <mesh position={[dx, -H, 0]} rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[0.08, 0.08, 1.3, 10]} /></mesh>
          {[0.46, -0.46].map((dz) => <Wheel key={dz} at={[dx, -H, dz]} r={TYRE} w={0.42} />)}
        </group>
      ))}
      {/* torque links on the front of the leg, the side brace to the wing spar, the drag brace, the leg door outboard */}
      <mesh position={[0.17, -H + 0.95, 0]} rotation-z={0.5} material={dark}><BevelGeometry args={[0.06, 0.5, 0.12]} /></mesh>
      <mesh position={[0.17, -H + 1.3, 0]} rotation-z={-0.5} material={dark}><BevelGeometry args={[0.06, 0.5, 0.12]} /></mesh>
      <Rod a={[0, -1.1, 0]} b={[0.1, -0.05, -side * 1.7]} r={0.07} m={leg} />
      <Rod a={[0, -0.9, 0]} b={[-0.9, -0.05, -side * 0.2]} r={0.06} m={leg} />
      <mesh position={[0, -1.0, side * 0.3]} material={mat("gdoor", "#b3b7bb", 0.45, 0.3)} {...sh}><BevelGeometry args={[1.5, 1.8, 0.05]} /></mesh>
    </group>
  );
};

/** the nose gear: twin wheels on a leg; `phi` its angle (0 down, + forward into the bay, − folded back) */
const NoseGear: React.FC<{ phi: number; doors: number }> = ({ phi, doors }) => {
  const chrome = mat("chrome", "#d9dde2", 0.15, 1);
  const leg = mat("leg", "#c1c5ca", 0.35, 0.8);
  const dark = mat("gdark", "#4d5258", 0.5, 0.6);
  const H = NOSE_PIVOT - NOSE_TYRE;
  const s = section(NOSE_GX);
  const hinge = s.yc - s.ry * 0.96;
  return (
    <group>
      <group position={[NOSE_GX, NOSE_PIVOT, 0]} rotation-z={phi}>
        <mesh position={[0, -0.6, 0]} material={leg} {...sh}><cylinderGeometry args={[0.13, 0.12, 1.2, 16]} /></mesh>
        <mesh position={[0, -H + 0.45, 0]} material={chrome} {...sh}><cylinderGeometry args={[0.09, 0.09, 0.8, 14]} /></mesh>
        <mesh position={[0, -1.05, 0]} material={dark}><cylinderGeometry args={[0.17, 0.17, 0.16, 16]} /></mesh>
        <mesh position={[0, -H, 0]} rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[0.06, 0.06, 0.7, 10]} /></mesh>
        {[0.3, -0.3].map((dz) => <Wheel key={dz} at={[0, -H, dz]} r={NOSE_TYRE} w={0.28} />)}
        <Rod a={[0, -0.75, 0]} b={[1.3, 0.05, 0]} r={0.05} m={leg} />
        <mesh position={[0.14, -1.25, 0]} material={mat("taxi", "#fff6d8", 0.2, 0, "#fff2c8")}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
      </group>
      {doors > 0.02 && [1, -1].map((z) => (
        <group key={z} position={[NOSE_GX + 0.2, hinge, z * 0.42]} rotation-x={z * (1 - doors) * (Math.PI / 2) * 0.97}>
          <mesh position={[0, -0.42, 0]} material={mat("gdoor", "#b3b7bb", 0.45, 0.3)} {...sh}><BevelGeometry args={[2.3, 0.84, 0.05]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** a big turbofan (CF6/JT9D class) in its nacelle, the lip at x = 0 facing +x; `spin` turns the fan (radians) */
const Engine: React.FC<{ spin: number }> = ({ spin }) => {
  const geos = useMemo(() => ({
    inner: lathe([[1.1, -1.0], [1.15, -0.5], [1.2, -0.1], [1.22, 0]]),
    lip: lathe([[1.22, 0], [1.27, 0.07], [1.34, 0.09], [1.41, 0.04], [1.44, -0.12], [1.45, -0.35]]),
    cowl: lathe([[1.45, -0.35], [1.47, -1.2], [1.46, -2.4], [1.39, -3.4], [1.27, -4.2], [1.17, -4.5]]),
    duct: lathe([[1.17, -4.5], [1.12, -4.3], [1.08, -3.9]]),
    core: lathe([[1.03, -4.0], [1.02, -4.8], [0.94, -5.5], [0.82, -6.2], [0.76, -6.35]]),
    plug: lathe([[0.62, -6.1], [0.52, -6.7], [0.32, -7.2], [0.06, -7.55], [0.0, -7.58]]),
    seam: new THREE.TorusGeometry(1.468, 0.012, 6, 64).rotateY(Math.PI / 2),
  }), []);
  const cowl = mat("cowl", "#aeb2b7", 0.38, 0.35);
  const blades = 34;
  return (
    <group>
      <mesh geometry={geos.inner} material={mat("intake", "#8a8f95", 0.45, 0.6)} />
      <mesh geometry={geos.lip} material={mat("lip", "#dfe2e5", 0.18, 0.95)} {...sh} />
      <mesh geometry={geos.cowl} material={cowl} {...sh} />
      <mesh geometry={geos.duct} material={mat("duct", "#2a2c30", 0.6, 0.4)} />
      <mesh geometry={geos.core} material={mat("core", "#7b8086", 0.42, 0.7)} {...sh} />
      <mesh geometry={geos.plug} material={mat("plug", "#5a5d61", 0.5, 0.7)} {...sh} />
      <mesh position={[-6.33, 0, 0]} rotation-y={Math.PI / 2} material={mat("nozin", "#1c1d20", 0.7, 0.3)}><circleGeometry args={[0.76, 32]} /></mesh>
      {[-1.9, -3.1].map((x) => <mesh key={x} geometry={geos.seam} position={[x, 0, 0]} material={mat("seam", "#73787e", 0.5, 0.5)} />)}
      {/* the fan: disk, blades and the spinner, turned by `spin` */}
      <mesh position={[-1.02, 0, 0]} rotation-y={Math.PI / 2} material={mat("fandisk", "#24262a", 0.7, 0.4)}><circleGeometry args={[1.12, 40]} /></mesh>
      <group position={[-0.9, 0, 0]} rotation-x={spin}>
        {Array.from({ length: blades }, (_, i) => (
          <group key={i} rotation-x={(i / blades) * TAU}>
            <mesh position={[0, 0.72, 0]} rotation-y={0.55} material={mat("blade", "#9aa1a8", 0.28, 0.9)}><boxGeometry args={[0.03, 0.78, 0.26]} /></mesh>
          </group>
        ))}
        <mesh position={[0.36, 0, 0]} rotation-z={-Math.PI / 2} material={mat("spinner", "#2b2d31", 0.35, 0.6)} {...sh}><coneGeometry args={[0.36, 0.72, 28]} /></mesh>
        <mesh rotation-z={-Math.PI / 2} material={mat("spinner", "#2b2d31", 0.35, 0.6)}><cylinderGeometry args={[0.36, 0.36, 0.05, 28]} /></mesh>
      </group>
    </group>
  );
};

/** the pylon from the top of the nacelle back into the wing */
function pylonGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const y0 = ENG_Y;
  s.moveTo(ENG_X - 0.9, y0 + 1.28);
  s.quadraticCurveTo(ENG_X - 2.4, y0 + 1.95, ENG_X - 4.2, y0 + 1.82);
  s.lineTo(-0.6, wingYAt(ENG_Z) + 0.1);
  s.lineTo(-1.2, wingYAt(ENG_Z) - 0.38);
  s.lineTo(-5.6, wingYAt(ENG_Z) - 0.42);
  s.quadraticCurveTo(-5.4, y0 + 0.75, -2.4, y0 + 0.82);
  s.lineTo(ENG_X - 4.4, y0 + 1.1);
  s.lineTo(ENG_X - 0.9, y0 + 1.28);
  return new THREE.ExtrudeGeometry(s, { depth: 0.44, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -0.22);
}

/** the ram air turbine: hatch, strut and two-blade propeller (`k` 0 stowed..1 down, `spin` radians) */
const Rat: React.FC<{ k: number; spin: number; see: number }> = ({ k, spin, see }) => {
  const rho = k * RAT_SWING;
  const strut = mat("ratstrut", "#c4c8cc", 0.35, 0.75);
  const yellow = mat("ratyel", "#e2b22a", 0.45, 0.1);
  const show = k > 0.01 || see > 0.02;
  return (
    <group>
      {show && (
        <mesh position={[RAT_PIVOT[0] - 0.75, RAT_PIVOT[1] + 0.42, RAT_PIVOT[2] - 0.75]} material={mat("ratbay", "#3a3e44", 0.7, 0.3)}>
          <BevelGeometry args={[1.5, 0.45, 0.6]} radius={0.05} />
        </mesh>
      )}
      {/* the hatch, hinged along its outboard edge, swings out as the turbine drops */}
      <group position={[RAT_PIVOT[0] - 0.75, RAT_PIVOT[1] + 0.15, RAT_PIVOT[2] + 0.08]} rotation-x={0.64 - Math.min(1, k * 3) * 1.6}>
        <mesh position={[0, -0.32, 0]} material={mat("rathatch", "#b4b8bc", 0.4, 0.3)} {...sh}><BevelGeometry args={[1.6, 0.62, 0.04]} /></mesh>
      </group>
      {show && (
        <group position={RAT_PIVOT} rotation-z={rho}>
          <mesh position={[-RAT_LEN / 2, 0, 0]} rotation-z={Math.PI / 2} material={strut} {...sh}><cylinderGeometry args={[0.055, 0.075, RAT_LEN, 12]} /></mesh>
          <mesh position={[-0.1, 0, 0]} rotation-x={Math.PI / 2} material={strut}><cylinderGeometry args={[0.09, 0.09, 0.3, 12]} /></mesh>
          <group position={[-RAT_LEN, 0, 0]} rotation-z={-rho}>
            {/* the gearbox pod, the hub and two blades facing the airflow */}
            <mesh rotation-z={Math.PI / 2} material={strut} {...sh}><cylinderGeometry args={[0.1, 0.12, 0.38, 16]} /></mesh>
            <group position={[0.26, 0, 0.08]} rotation-x={spin}>
              <mesh position={[0.06, 0, 0]} rotation-z={-Math.PI / 2} material={mat("rathub", "#3c4046", 0.4, 0.6)} {...sh}><coneGeometry args={[0.11, 0.24, 16]} /></mesh>
              {[1, -1].map((s) => (
                <group key={s} rotation-x={s > 0 ? 0 : Math.PI}>
                  <mesh position={[0, 0.3, 0]} rotation-y={0.35} material={mat("ratblade", "#33363b", 0.5, 0.3)} {...sh}><BevelGeometry args={[0.04, 0.5, 0.13]} radius={0.015} /></mesh>
                  <mesh position={[0, 0.52, 0]} rotation-y={0.35} material={yellow}><boxGeometry args={[0.045, 0.07, 0.135]} /></mesh>
                </group>
              ))}
            </group>
          </group>
        </group>
      )}
    </group>
  );
};

/** a seated pilot (plain clay figure: white short-sleeved shirt, dark trousers), facing +x at z, hands on the wheel
 * (turned `wheel` radians), feet on the pedals (`pedal` -1..1, +1 the right one pushed) */
const Pilot: React.FC<{ z: number; wheel: number; pedal: number; skinTone: string; hair: string }> = ({ z, wheel, pedal, skinTone, hair }) => {
  const shirt = mat("shirt", "#eeeeea", 0.8, 0);
  const trousers = mat("trousers", "#23262d", 0.8, 0);
  const sk = mat(`skin${skinTone}`, skinTone, 0.7, 0);
  const hairM = mat(`hair${hair}`, hair, 0.85, 0);
  const hipY = FLOOR_Y + 0.52, shY = hipY + 0.58;
  const [wx, wy] = [WHEEL[0], WHEEL[1]];
  const grip = (side: number): V3 => [wx - 0.04, wy + side * 0.16 * Math.sin(wheel * 0.9), z + side * 0.16 * Math.cos(wheel * 0.9)];
  const feet = (side: number): V3 => [PEDAL_X - 0.06 + side * pedal * 0.05, FLOOR_Y + 0.17, z + side * 0.15];
  return (
    <group>
      {/* torso, head, hair, collar */}
      <mesh position={[SEAT_X + 0.02, hipY + 0.3, z]} rotation-z={-0.08} material={shirt} {...sh}><capsuleGeometry args={[0.17, 0.32, 6, 14]} /></mesh>
      <mesh position={[SEAT_X + 0.07, shY + 0.12, z]} material={sk}><cylinderGeometry args={[0.05, 0.055, 0.1, 10]} /></mesh>
      <mesh position={[SEAT_X + 0.08, shY + 0.27, z]} scale={[1.05, 1.15, 0.95]} material={sk} {...sh}><sphereGeometry args={[0.1, 18, 14]} /></mesh>
      <mesh position={[SEAT_X + 0.05, shY + 0.32, z]} scale={[1.1, 0.8, 1.0]} material={hairM}><sphereGeometry args={[0.1, 16, 10, 0, TAU, 0, Math.PI / 1.8]} /></mesh>
      {/* arms: short white sleeves, bare forearms to the wheel */}
      {[1, -1].map((s) => {
        const sh0: V3 = [SEAT_X + 0.04, shY - 0.02, z + s * 0.2];
        const el: V3 = [SEAT_X + 0.28, shY - 0.24, z + s * 0.23];
        const hand = grip(s);
        return (
          <group key={s}>
            <Rod a={sh0} b={el} r={0.055} m={shirt} capsule />
            <Rod a={el} b={hand} r={0.04} m={sk} capsule />
            <mesh position={hand} material={sk}><sphereGeometry args={[0.045, 10, 8]} /></mesh>
          </group>
        );
      })}
      {/* legs: thighs forward, shins down to the pedals */}
      {[1, -1].map((s) => {
        const hip: V3 = [SEAT_X + 0.05, hipY, z + s * 0.1];
        const knee: V3 = [SEAT_X + 0.5, hipY + 0.05, z + s * 0.13];
        const foot = feet(s);
        return (
          <group key={`l${s}`}>
            <Rod a={hip} b={knee} r={0.075} m={trousers} capsule />
            <Rod a={knee} b={[foot[0] - 0.05, foot[1] + 0.06, foot[2]]} r={0.06} m={trousers} capsule />
            <mesh position={[foot[0], foot[1] + 0.03, foot[2]]} material={mat("shoe", "#111214", 0.5, 0)}><BevelGeometry args={[0.24, 0.08, 0.1]} radius={0.03} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the flight deck: two seats, two pilots, two control columns with their wheels, rudder pedals, the panel and glareshield */
const FlightDeck: React.FC<{ wheel: number; pedal: number }> = ({ wheel, pedal }) => {
  const seat = mat("pseat", "#3a3d42", 0.75, 0.1);
  const column = mat("column", "#2e3034", 0.5, 0.4);
  const wheelM = mat("wheel", "#1b1c1f", 0.45, 0.2);
  const pedalM = mat("pedal", "#6a6f75", 0.4, 0.7);
  const w = cl1(wheel), p = cl1(pedal);
  const fy = FLOOR_Y;
  return (
    <group>
      <mesh position={[20.4, fy + 0.03, 0]} material={mat("dfloor", "#55585c", 0.85, 0.1)}><BevelGeometry args={[3.2, 0.06, 2.6]} /></mesh>
      {/* the main panel and the glareshield under the windshields, the centre pedestal */}
      <mesh position={[21.15, fy + 1.15, 0]} rotation-z={0.25} material={mat("panel", "#2b2e33", 0.6, 0.2)}><BevelGeometry args={[0.12, 0.62, 2.1]} /></mesh>
      <mesh position={[21.05, fy + 1.5, 0]} material={mat("glare", "#1a1b1e", 0.7, 0.1)}><BevelGeometry args={[0.4, 0.08, 2.1]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[21.07, fy + 1.0 + (i % 2) * 0.24, -0.85 + Math.floor(i / 2) * 0.42]} rotation-z={0.25} rotation-y={Math.PI / 2} material={mat("dial", "#c8d6c0", 0.4, 0, "#8fa88a")}><circleGeometry args={[0.055, 18]} /></mesh>)}
      <mesh position={[20.55, fy + 0.45, 0]} material={mat("pedestal", "#2b2e33", 0.6, 0.2)}><BevelGeometry args={[0.9, 0.8, 0.36]} /></mesh>
      {[1, -1].map((s) => {
        const z = s * PILOT_Z;
        return (
          <group key={s}>
            {/* the seat: pan, back, head rest, arm rests */}
            <mesh position={[SEAT_X, fy + 0.45, z]} material={seat} {...sh}><BevelGeometry args={[0.5, 0.12, 0.5]} radius={0.04} /></mesh>
            <mesh position={[SEAT_X - 0.25, fy + 0.85, z]} rotation-z={-0.12} material={seat} {...sh}><BevelGeometry args={[0.12, 0.75, 0.5]} radius={0.04} /></mesh>
            <mesh position={[SEAT_X - 0.3, fy + 1.32, z]} material={seat}><BevelGeometry args={[0.1, 0.2, 0.3]} radius={0.04} /></mesh>
            <mesh position={[SEAT_X, fy + 0.22, z]} material={column}><cylinderGeometry args={[0.07, 0.12, 0.4, 12]} /></mesh>
            {/* the control column and its wheel (a ring with two horns, turned by `wheel`) */}
            <Rod a={[WHEEL[0] + 0.12, fy + 0.02, z]} b={[WHEEL[0] + 0.03, WHEEL[1] - 0.06, z]} r={0.04} m={column} />
            <group position={[WHEEL[0], WHEEL[1], z]} rotation-x={-w * 0.9}>
              <group rotation-y={Math.PI / 2}><mesh rotation-z={Math.PI * 0.75} material={wheelM}><torusGeometry args={[0.15, 0.018, 8, 28, Math.PI * 1.5]} /></mesh></group>
              <mesh material={wheelM}><BevelGeometry args={[0.05, 0.05, 0.3]} /></mesh>
              <mesh material={column}><BevelGeometry args={[0.06, 0.1, 0.1]} /></mesh>
            </group>
            {/* rudder pedals: right one forward and down on `pedal` +1 */}
            {[1, -1].map((side) => (
              <mesh key={side} position={[PEDAL_X + side * p * 0.05, fy + 0.14 - side * p * 0.02, z + side * 0.15]} rotation-z={0.6 + side * p * 0.15} material={pedalM}>
                <BevelGeometry args={[0.05, 0.22, 0.12]} radius={0.01} />
              </mesh>
            ))}
            <Pilot z={z} wheel={w} pedal={p} skinTone={s < 0 ? "#d9b08c" : "#c69472"} hair={s < 0 ? "#8e8a84" : "#3a2a1e"} />
          </group>
        );
      })}
    </group>
  );
};

/** the cabin floor and seat rows (two cabins: 2-2-2 up front, 2-3-2 behind), shown through the glass skin */
const Cabin: React.FC = () => {
  const meshes = useMemo(() => {
    const spots: [number, number][] = [];
    for (let r = 0; r < 4; r++) for (const z of [-1.75, -1.2, -0.3, 0.3, 1.2, 1.75]) spots.push([16.0 - r * 0.97, z]);
    for (let r = 0; r < 30; r++) {
      const x = 11.8 - r * 0.81;
      if (x < 1.1 && x > -0.4) continue;
      if (x < -12.6) break;
      for (const z of [-1.95, -1.49, -0.46, 0, 0.46, 1.49, 1.95]) spots.push([x, z]);
    }
    const make = (geo: THREE.BufferGeometry, color: string, off: V3, tilt = 0) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }), spots.length);
      const o = new THREE.Object3D();
      spots.forEach(([x, z], i) => { o.position.set(x + off[0], FLOOR_Y + off[1], z + off[2]); o.rotation.set(0, 0, tilt); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.instanceMatrix.needsUpdate = true;
      return m;
    };
    return [
      make(bevelBoxGeometry([0.46, 0.12, 0.44], 0.04), "#2f4f86", [0, 0.44, 0]),
      make(bevelBoxGeometry([0.1, 0.7, 0.44], 0.04), "#2a4677", [-0.24, 0.82, 0], 0.18),
      make(bevelBoxGeometry([0.3, 0.38, 0.4], 0.02), "#3b3f45", [0.02, 0.19, 0]),
    ];
  }, []);
  return (
    <group>
      <mesh position={[1.6, FLOOR_Y, 0]} material={mat("floor", "#8c8f8a", 0.85, 0.05)} receiveShadow><BevelGeometry args={[31.5, 0.12, 4.7]} /></mesh>
      {meshes.map((m, i) => <primitive key={i} object={m} />)}
      {/* the cockpit bulkhead */}
      <mesh position={[18.3, FLOOR_Y + 1.0, 0]} material={mat("bulk", "#9a9d9f", 0.8, 0.05)}><BevelGeometry args={[0.08, 2.0, 3.6]} /></mesh>
    </group>
  );
};

// ---- the jet ---------------------------------------------------------------------------------------------------

/** Boeing 767-200 C-GAUN in Air Canada's 1983 paint. `gear` 0 up..1 down, `noseGear` 0 folds the nose leg so the nose
 * rests on the ground (default 1), `rat` 0..1 swings the ram air turbine down, `ratSpin` turns it (radians), `flaps`
 * 0..1, `spin` turns the fans (radians), `aileron` -1..1 (+1: left aileron up, right down, a roll to the left),
 * `rudder` -1..1 (+1: trailing edge toward +z, the nose yaws to +z), `lit` glows the ailerons and rudder orange,
 * `see` 0..1 turns the skin to pale glass (cabin, cockpit, RAT bay), `wheel` -1..1 (+1 turned left) and `pedal` -1..1
 * (+1 the right pedal pushed) move the pilots' controls; `cabin` false leaves the seat rows and flight deck out of a glass
 * jet (a pale ghost). Children are placed in the jet's frame (they pitch with it). */
export const Boeing767: React.FC<{
  f: number; gear?: number; noseGear?: number; rat?: number; ratSpin?: number; flaps?: number; spin?: number; see?: number;
  aileron?: number; rudder?: number; lit?: number; wheel?: number; pedal?: number; cabin?: boolean; children?: React.ReactNode;
}> = ({ f, gear = 1, noseGear, rat = 0, ratSpin = 0, flaps = 0, spin = 0, see = 0, aileron = 0, rudder = 0, lit = 0, wheel = 0, pedal = 0, cabin = true, children }) => {
  const geo = useMemo(() => ({
    fus: fuselageGeometry(),
    wing: airfoilLoft(wingStations(), false, 40),
    stab: airfoilLoft(stabStations(), false, 28, false),
    fin: airfoilLoft(finStations(), true, 36),
    pylon: pylonGeometry(),
    flaps: [flapGeometry(2.3, 8.3), flapGeometry(9.3, 18.0)],
    aileron: aileronGeometry(),
    rudder: rudderGeometry(),
    canoe: lathe([[0.0, 1.0], [0.12, 0.95], [0.24, 0.75], [0.3, 0.4], [0.31, 0.0], [0.27, -0.45], [0.15, -0.85], [0.0, -1.0]], 20),
    fairing: lathe(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [2.85 * Math.pow(Math.sin(Math.PI * t), 0.55), 10.2 * (1 - t) - 11.0 * t] as [number, number]; }), 48),
  }), []);
  const tex = useMemo(() => ({ fus: fuselageTex(), wing: wingTex(), stab: stabTex(), fin: finTex() }), []);
  const g = c01(gear);
  const ng = c01(noseGear ?? 1);
  const pitch = g * (1 - ng) * NOSE_DROP;
  const nosePhi = (1 - g) * (Math.PI / 2) - g * (1 - ng) * (Math.PI / 2);
  const fusMat = skin("fus", tex.fus, see);
  const wingMat = skin("wing", tex.wing, 0, 0.42, 0.25);
  const stabMat = skin("stab", tex.stab, 0, 0.42, 0.25);
  const finMat = skin("fin", tex.fin, see * 0.4, 0.4, 0.1);
  const fairMat = glassy("#b6babe", see, 0.42, 0.3);
  const ailMat = litMat("ail", "#aab0b5", lit);
  const rudMat = litMat("rud", AC_RED, lit);
  const fl = c01(flaps);
  const tail = section(TAILX + 0.02);
  const beacon = 0.02 * Math.sin(f * 0.07);
  return (
    <group position={[MAIN_X, 0, 0]} rotation-z={-pitch}>
      <group position={[-MAIN_X, 0, 0]}>
        <mesh geometry={geo.fus} material={fusMat} castShadow={see < 0.5} receiveShadow />
        {/* the tail cone's end and the APU exhaust */}
        <mesh position={[TAILX, tail.yc, 0]} rotation-y={-Math.PI / 2} scale={[tail.rz, tail.ry, 1]} material={mat("apu", "#2b2a29", 0.7, 0.4)}><circleGeometry args={[1, 24]} /></mesh>
        <mesh position={[TAILX - 0.12, tail.yc, 0]} rotation-z={Math.PI / 2} material={mat("apuex", "#3a3836", 0.5, 0.7)}><cylinderGeometry args={[0.15, 0.17, 0.3, 18, 1, true]} /></mesh>
        {/* the belly fairing over the wing box */}
        <mesh geometry={geo.fairing} position={[0, 3.06, 0]} scale={[1, 0.45, 1]} material={fairMat} castShadow={see < 0.5} receiveShadow />
        {/* wings: flap track fairings, flaps, ailerons, pylons and engines */}
        {[1, -1].map((s) => (
          <group key={s} scale={[1, 1, s]}>
            <mesh geometry={geo.wing} material={wingMat} {...sh} />
            {[5.0, 11.2, 14.4, 17.4].map((z) => (
              <mesh key={z} geometry={geo.canoe} position={[wingTE(z) + 0.4, wingYAt(z) - 0.035 * wingC(z) - 0.18, z]} scale={[1.9, 1.15, 1]} material={mat("canoe", "#adb1b6", 0.4, 0.3)} {...sh} />
            ))}
            {fl > 0.01 && geo.flaps.map((p, i) => {
              const c = wingC(p.a.z) * 0.27;
              return <Hinge key={i} h={p} angle={fl * 38 * deg} shift={[-0.55 * c * fl, -0.12 * fl, 0]} m={mat("flap", "#aab0b5", 0.45, 0.3)} />;
            })}
            <Hinge h={geo.aileron} angle={s * cl1(aileron) * 20 * deg} m={ailMat} />
            <mesh geometry={geo.pylon} position={[0, 0, ENG_Z]} material={mat("pylon", "#b0b4b9", 0.4, 0.3)} {...sh} />
            <group position={[ENG_X, ENG_Y, ENG_Z]}><Engine spin={spin} /></group>
          </group>
        ))}
        {/* navigation lights: green on the right (+z) tip, red on the left, white on the tail */}
        <mesh position={[wingLE(TIP_Z) - 0.6, wingYAt(TIP_Z), TIP_Z + 0.12]} material={mat("navg", "#3dff7a", 0.3, 0, "#2dff6a")}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
        <mesh position={[wingLE(TIP_Z) - 0.6, wingYAt(TIP_Z), -TIP_Z - 0.12]} material={mat("navr", "#ff3b3b", 0.3, 0, "#ff2020")}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
        <mesh position={[TAILX - 0.05, tail.yc + 0.3, 0]} material={mat("navw", "#ffffff", 0.3, 0, "#ffffff")}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
        {/* tail: tailplanes with dihedral, the fin with the maple leaf, the rudder */}
        {[1, -1].map((s) => <group key={s} scale={[1, 1, s]}><mesh geometry={geo.stab} material={stabMat} {...sh} /></group>)}
        <mesh geometry={geo.fin} material={finMat} {...sh} />
        <Hinge h={geo.rudder} angle={cl1(rudder) * 25 * deg} m={rudMat} />
        {/* beacons, antennas, pitot probes */}
        <mesh position={[1.5, YC + RY + 0.04, 0]} scale={[1, 0.6, 1]} material={mat("beacon", "#ff2a1a", 0.3, 0, "#ff2a1a")}><sphereGeometry args={[0.13 + beacon, 12, 8]} /></mesh>
        <mesh position={[-3.0, 3.06 - 2.85 * 0.45 - 0.02, 0]} scale={[1, 0.6, 1]} material={mat("beacon", "#ff2a1a", 0.3, 0, "#ff2a1a")}><sphereGeometry args={[0.13, 12, 8]} /></mesh>
        {[12, 4.5, -6.5].map((x) => <mesh key={x} position={[x, YC + RY + 0.22, 0]} rotation-z={0.35} material={mat("ant", "#e9eaea", 0.4, 0.2)}><BevelGeometry args={[0.55, 0.42, 0.06]} radius={0.02} /></mesh>)}
        <mesh position={[15.5, YC - RY - 0.18, 0]} rotation-z={-0.35} material={mat("ant", "#e9eaea", 0.4, 0.2)}><BevelGeometry args={[0.45, 0.36, 0.06]} radius={0.02} /></mesh>
        {[1, -1].map((s) => { const x = 21.3, se = section(x); return <mesh key={s} position={[x, se.yc - 0.35, s * (se.rz * 0.99 + 0.08)]} rotation-z={Math.PI / 2} material={mat("pitot", "#cfd3d7", 0.25, 0.9)}><cylinderGeometry args={[0.02, 0.025, 0.3, 8]} /></mesh>; })}
        {/* gear */}
        {g > 0.01 && <><MainGear side={1} down={g} /><MainGear side={-1} down={g} /><NoseGear phi={nosePhi} doors={g} /></>}
        <Rat k={c01(rat)} spin={ratSpin} see={see} />
        {see > 0.02 && cabin && <><Cabin /><FlightDeck wheel={wheel} pedal={pedal} /></>}
        {children}
      </group>
    </group>
  );
};

export default {};
