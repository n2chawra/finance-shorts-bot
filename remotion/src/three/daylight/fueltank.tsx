// A car's petrol tank cut open (first made for v-20261228-71, "does a car explode when its petrol tank is shot?"),
// in metres, standing on y = 0: a blow-moulded black HDPE saddle tank 0.60 wide (x, across the car), 0.22 high and 0.40
// long (z, along the car, the front is +z), its tunnel arched under the middle for the exhaust and prop shaft, the
// pinch-off seam flange round its waist, moulded markings on top and a printed warning label at the back. On it: the
// filler spigot with its rubber hose, two worm-drive clamps, the steel filler pipe with its bracket and capped filler
// head; the rollover vent valve on its welded boss and the evaporative line clipped along the filler pipe; the fuel
// pump / sender module through a top flange held by a steel lock ring, its electrical connector and corrugated
// harness, the feed and return nylon lines with quick connectors; two steel mounting straps with bolts, nuts and
// washers; rubber anti-squeak pads; an embossed aluminium heat shield in the tunnel on three stand-offs. Inside: two
// holed baffles, the module's reservoir bucket with the pump can, guide rods with springs, strainer sock and the
// sender with its float arm riding on the petrol.
//
// Props (all 0..1 unless said): `cut` slides a section plane from in front of the tank to its middle (z = 0) so the
// front half is cut away, with a layered section face (black skins, red core); `level` the petrol's height inside
// (amber, translucent, a moving surface); `vapour` the rich petrol vapour above it (a hazy volume with soft swirls);
// `air` a few light-blue air specks in it (how little air there is); `hole` a bullet hole through the right wall below
// the liquid line: it punches through (stress-whitened ring, petals bent in), then petrol spurts out on a jet whose
// speed comes from the head of liquid above the hole (v = sqrt(2 g dh)), breaks into drops, runs down the wall and
// spreads into a puddle. `t` is seconds (the caller's frame / fps). Pure function of its props.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";

type P2 = [number, number];
type Corner = { p: P2; r: number };

const LIFT = 0.004;          // the tank stands on its straps, 4 mm off the ground
const WALL = 0.009;          // HDPE wall
const ZH = 0.2;              // half length (z)
const BEVEL = 0.014;
const G = 9.81;

/** the tank's front profile (x across, y up), counter-clockwise, with the tunnel notch under the middle */
const BASE: Corner[] = [
  { p: [-0.3, 0], r: 0.035 },
  { p: [-0.074, 0], r: 0.018 },
  { p: [-0.05, 0.095], r: 0.03 },
  { p: [0.05, 0.095], r: 0.03 },
  { p: [0.074, 0], r: 0.018 },
  { p: [0.3, 0], r: 0.035 },
  { p: [0.3, 0.15], r: 0.04 },
  { p: [0.24, 0.22], r: 0.03 },
  { p: [-0.3, 0.22], r: 0.035 },
];

/** where things are, in the tank's own coordinates (before `at`, `rot`, `s`) */
export const TANK = {
  /** length (x), height (y), depth (z) of the whole model with its filler pipe */
  size: [0.84, 0.47, 0.52] as V3,
  /** the middle of that box on the ground */
  centre: [0.08, 0, -0.01] as V3,
  /** the bullet hole on the right wall */
  hole: [0.3, 0.062 + LIFT, -0.07] as V3,
  /** the pump module's flange on top */
  module: [-0.14, 0.236 + LIFT, -0.06] as V3,
  /** the filler cap */
  cap: [0.452, 0.455, -0.125] as V3,
};

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const len = (a: P2) => Math.hypot(a[0], a[1]);
const nrm = (a: P2): P2 => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const cross = (a: P2, b: P2) => a[0] * b[1] - a[1] * b[0];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => { const k = clamp01((v - a) / (b - a)); return k * k * (3 - 2 * k); };

/** the corners moved `t` inwards (each edge shifted along its inner normal), radii grown or shrunk to match */
function inset(poly: Corner[], t: number): Corner[] {
  const n = poly.length;
  const dir = poly.map((c, i) => nrm(sub(poly[(i + 1) % n]!.p, c.p)));
  return poly.map((c, i) => {
    const ip = (i - 1 + n) % n;
    const d0 = dir[ip]!, d1 = dir[i]!;
    const p0: P2 = [poly[ip]!.p[0] - d0[1] * t, poly[ip]!.p[1] + d0[0] * t];
    const p1: P2 = [c.p[0] - d1[1] * t, c.p[1] + d1[0] * t];
    const den = cross(d0, d1);
    const s = Math.abs(den) < 1e-9 ? 0 : cross(sub(p1, p0), d1) / den;
    const convex = den > 0;
    return { p: [p0[0] + d0[0] * s, p0[1] + d0[1] * s], r: Math.max(0.002, convex ? c.r - t : c.r + t) };
  });
}

/** the rounded corner at v between a and b */
function arc(a: P2, v: P2, b: P2, r0: number, seg: number, out: P2[]) {
  {
    const u1 = nrm(sub(a, v)), u2 = nrm(sub(b, v));
    const th = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    let r = r0;
    if (r <= 0 || th < 1e-4 || th > Math.PI - 1e-4) { out.push(v); return; }
    let d = r / Math.tan(th / 2);
    const dm = 0.45 * Math.min(len(sub(a, v)), len(sub(b, v)));
    if (d > dm) { d = dm; r = d * Math.tan(th / 2); }
    const t1: P2 = [v[0] + u1[0] * d, v[1] + u1[1] * d], t2: P2 = [v[0] + u2[0] * d, v[1] + u2[1] * d];
    const bis = nrm([u1[0] + u2[0], u1[1] + u2[1]]), cd = r / Math.sin(th / 2);
    const c: P2 = [v[0] + bis[0] * cd, v[1] + bis[1] * cd];
    const a1 = Math.atan2(t1[1] - c[1], t1[0] - c[0]);
    let sw = Math.atan2(t2[1] - c[1], t2[0] - c[0]) - a1;
    while (sw > Math.PI) sw -= 2 * Math.PI;
    while (sw < -Math.PI) sw += 2 * Math.PI;
    for (let k = 0; k <= seg; k++) { const an = a1 + (sw * k) / seg; out.push([c[0] + r * Math.cos(an), c[1] + r * Math.sin(an)]); }
  }
}
/** a closed polygon with every corner rounded by its radius */
function fillet(poly: Corner[], seg = 10): P2[] {
  const n = poly.length, out: P2[] = [];
  for (let i = 0; i < n; i++) arc(poly[(i - 1 + n) % n]!.p, poly[i]!.p, poly[(i + 1) % n]!.p, poly[i]!.r, seg, out);
  return out;
}
/** an open polyline with its inner corners rounded (the ends stay) */
function filletOpen(path: Corner[], seg = 8): P2[] {
  const out: P2[] = [path[0]!.p];
  for (let i = 1; i < path.length - 1; i++) arc(path[i - 1]!.p, path[i]!.p, path[i + 1]!.p, path[i]!.r, seg, out);
  out.push(path[path.length - 1]!.p);
  return out;
}

const profile = (t: number) => fillet(inset(BASE, t));
const shapeOf = (pts: P2[]) => new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));

/** Sutherland-Hodgman against one half plane: keep where k(p) >= 0 (k linear) */
function clipPoly(pts: P2[], k: (p: P2) => number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!;
    const ka = k(a), kb = k(b);
    if (ka >= 0) out.push(a);
    if ((ka >= 0) !== (kb >= 0)) { const s = ka / (ka - kb); out.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]); }
  }
  return out;
}

/** the y of the polygon's edges crossing the vertical line x (sorted) */
function crossY(pts: P2[], x: number): number[] {
  const ys: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!;
    if ((a[0] - x) * (b[0] - x) < 0) ys.push(a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
  }
  return ys.sort((p, q) => p - q);
}
/** the x intervals inside the polygon along the horizontal line y */
function spansAt(pts: P2[], y: number): P2[] {
  const xs: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!;
    if ((a[1] - y) * (b[1] - y) < 0) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
  }
  xs.sort((p, q) => p - q);
  const out: P2[] = [];
  for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i]!, xs[i + 1]!]);
  return out;
}

/** a tube along points with a radius per point (parallel-transport frames) */
function tubeAlong(pts: THREE.Vector3[], rad: (u: number, i: number) => number, seg = 12, caps = false): THREE.BufferGeometry {
  const n = pts.length, pos: number[] = [], idx: number[] = [];
  const tan = pts.map((p, i) => pts[Math.min(n - 1, i + 1)]!.clone().sub(pts[Math.max(0, i - 1)]!).normalize());
  let nor = new THREE.Vector3(0, 1, 0);
  if (Math.abs(nor.dot(tan[0]!)) > 0.9) nor = new THREE.Vector3(1, 0, 0);
  nor = nor.sub(tan[0]!.clone().multiplyScalar(nor.dot(tan[0]!))).normalize();
  for (let i = 0; i < n; i++) {
    const tt = tan[i]!;
    nor = nor.sub(tt.clone().multiplyScalar(nor.dot(tt))).normalize();
    const bi = new THREE.Vector3().crossVectors(tt, nor);
    const r = rad(i / (n - 1), i);
    for (let k = 0; k <= seg; k++) {
      const a = (k / seg) * Math.PI * 2;
      const o = nor.clone().multiplyScalar(Math.cos(a) * r).add(bi.clone().multiplyScalar(Math.sin(a) * r));
      pos.push(pts[i]!.x + o.x, pts[i]!.y + o.y, pts[i]!.z + o.z);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) {
    const a = i * (seg + 1) + k, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  if (caps) {
    for (const [i, flip] of [[0, true], [n - 1, false]] as const) {
      const c = pos.length / 3;
      pos.push(pts[i]!.x, pts[i]!.y, pts[i]!.z);
      for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k; if (flip) idx.push(c, a + 1, a); else idx.push(c, a, a + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const curvePts = (p: V3[], n = 48) => new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, "centripetal").getPoints(n);

/** a flat strip (width along x) following an open polyline in the y-z plane, `th` thick */
function strap(path: Corner[], width: number, th: number): THREE.BufferGeometry {
  const pts = filletOpen(path, 8);
  const pos: number[] = [], idx: number[] = [];
  const n = pts.length;
  const ring = (i: number): V3[] => {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(n - 1, i + 1)]!;
    const d = nrm(sub(b, a)), nn: P2 = [-d[1], d[0]];
    const p = pts[i]!; // p = (z, y)
    const o = (s: number): P2 => [p[0] + nn[0] * s, p[1] + nn[1] * s];
    const [i0, i1] = [o(-th / 2), o(th / 2)];
    return [[-width / 2, i0[1], i0[0]], [width / 2, i0[1], i0[0]], [width / 2, i1[1], i1[0]], [-width / 2, i1[1], i1[0]]];
  };
  for (let i = 0; i < n; i++) for (const v of ring(i)) pos.push(...v);
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c = a + 4, d = b + 4;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** colour the shell's vertices: black HDPE, road dust on the lower faces and edges, a little sheen loss on top */
function dusty(g: THREE.BufferGeometry, base: string, dust: string, seed: number): THREE.BufferGeometry {
  const p = g.attributes.position!, n = g.attributes.normal;
  const cb = new THREE.Color(base), cd = new THREE.Color(dust), c = new THREE.Color();
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ny = n ? n.getY(i) : 0;
    const nz = Math.sin(x * 37 + seed) * Math.sin(z * 29 - seed * 0.7) * 0.5 + Math.sin(x * 113 + z * 91 + y * 70) * 0.25;
    let k = (1 - smooth(0.0, 0.13, y)) * 0.55 + Math.max(0, -ny) * 0.35 + nz * 0.12;
    k += Math.max(0, ny) * 0.12;
    c.copy(cb).lerp(cd, Math.max(0, Math.min(0.75, k)));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, w, h);
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** the moulded markings on the top: material code, recycling arrows, date wheel, capacity, a part number */
function mouldTex() {
  return canvasTex(768, 512, (g) => {
    g.strokeStyle = g.fillStyle = "#5b5b58";
    g.lineWidth = 7;
    g.font = "bold 64px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    // recycling triangle with >PE-HD<
    g.beginPath(); g.moveTo(150, 40); g.lineTo(250, 210); g.lineTo(50, 210); g.closePath(); g.stroke();
    g.font = "bold 46px Poppins, Arial, sans-serif";
    g.fillText(">PE-HD<", 150, 262);
    // date wheel
    g.beginPath(); g.arc(560, 140, 100, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(560, 140, 30, 0, Math.PI * 2); g.stroke();
    g.font = "bold 26px Poppins, Arial, sans-serif";
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(560 + Math.cos(a) * 62, 140 + Math.sin(a) * 62); g.lineTo(560 + Math.cos(a) * 86, 140 + Math.sin(a) * 86); g.stroke(); }
    g.beginPath(); g.moveTo(560, 140); g.lineTo(560 + 22, 140 - 22); g.stroke();
    // capacity and fuel
    g.font = "bold 74px Poppins, Arial, sans-serif"; g.fillText("PETROL", 384, 360);
    g.font = "bold 40px Poppins, Arial, sans-serif"; g.fillText("FUEL TANK ASSY", 384, 440);
    g.lineWidth = 5; g.strokeRect(70, 312, 628, 160);
  });
}
/** the printed warning label at the back */
function labelTex() {
  return canvasTex(640, 360, (g) => {
    g.fillStyle = "#eceae2"; g.fillRect(0, 0, 640, 360);
    g.fillStyle = "#e8b81c"; g.fillRect(0, 0, 640, 96);
    g.fillStyle = "#1c1c1c"; g.font = "bold 62px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("WARNING", 380, 50);
    // flame pictogram in a triangle
    g.lineWidth = 8; g.strokeStyle = "#1c1c1c";
    g.beginPath(); g.moveTo(70, 18); g.lineTo(122, 84); g.lineTo(18, 84); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(70, 36); g.quadraticCurveTo(92, 60, 82, 78); g.lineTo(58, 78); g.quadraticCurveTo(50, 58, 70, 36); g.fill();
    g.font = "bold 44px Poppins, Arial, sans-serif";
    g.fillText("PETROL ONLY", 320, 150);
    g.font = "34px Poppins, Arial, sans-serif";
    g.fillText("NO NAKED FLAME OR SPARKS", 320, 210);
    g.fillText("DO NOT PUNCTURE · KEEP CAP SHUT", 320, 262);
    g.font = "26px Poppins, Arial, sans-serif"; g.fillText("HDPE MULTILAYER", 320, 318);
    g.lineWidth = 6; g.strokeRect(4, 4, 632, 352);
  });
}
/** the stress-whitened ring round a bullet hole in HDPE: pale near the hole, fading out, with a few radial streaks */
function stressTex() {
  return canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 18, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.6)"); gr.addColorStop(0.45, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) { const a = random(`st${i}`) * 6.28, r = 30 + random(`sr${i}`) * 28; g.beginPath(); g.moveTo(64 + Math.cos(a) * 20, 64 + Math.sin(a) * 20); g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); g.stroke(); }
  });
}
/** a matte, uneven moulded surface: soft blotches and fine grain (bump) */
function grainTex() {
  const t = canvasTex(256, 256, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 260; i++) {
      const x = random(`gx${i}`) * 256, y = random(`gy${i}`) * 256, r = 4 + random(`gr${i}`) * 26, v = random(`gv${i}`) > 0.5 ? 255 : 0;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.12)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 2600; i++) { const v = random(`gn${i}`) > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},0.18)`; g.fillRect(random(`gnx${i}`) * 256, random(`gny${i}`) * 256, 1.5, 1.5); }
  });
  t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7);
  return t;
}
/** the sender's thick-film card: a fan of resistor contacts on an arc round the wiper pivot */
function cardTex() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = "#ece6d6"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#2c2a26"; g.lineWidth = 3;
    for (let i = 0; i <= 30; i++) { const a = Math.PI * 0.72 + (i / 30) * Math.PI * 0.56; g.beginPath(); g.moveTo(232 + Math.cos(a) * 120, 128 + Math.sin(a) * 120); g.lineTo(232 + Math.cos(a) * 190, 128 + Math.sin(a) * 190); g.stroke(); }
    g.strokeStyle = "#5a3d22"; g.lineWidth = 16; g.beginPath(); g.arc(232, 128, 200, Math.PI * 0.72, Math.PI * 1.28); g.stroke();
    g.fillStyle = "#b8b2a2"; g.fillRect(18, 18, 30, 30); g.fillRect(18, 208, 30, 30);
  });
}
/** the strainer sock's woven mesh */
function meshTex() {
  const t = canvasTex(128, 128, (g) => {
    g.fillStyle = "#d9d5c6"; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "rgba(90,86,72,0.55)"; g.lineWidth = 1;
    for (let i = 0; i < 128; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3);
  return t;
}
/** wet road round the puddle: a soft irregular dark blot with darker grit */
function wetTex() {
  return canvasTex(256, 256, (g) => {
    for (let i = 0; i < 40; i++) {
      const a = random(`wt${i}`) * 6.28, d = random(`wd${i}`) * 70, x = 128 + Math.cos(a) * d * 1.2, y = 128 + Math.sin(a) * d, r = 30 + random(`wr${i}`) * 50;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(40,36,30,0.28)"); gr.addColorStop(1, "rgba(40,36,30,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }
    for (let i = 0; i < 900; i++) { const x = random(`wgx${i}`) * 256, y = random(`wgy${i}`) * 256, d = Math.hypot((x - 128) / 1.2, y - 128); if (d < 100) { g.fillStyle = `rgba(20,18,14,${0.25 * (1 - d / 100)})`; g.fillRect(x, y, 2, 2); } }
  });
}
/** a soft wisp for the vapour: overlapping blobs inside a round fall-off */
function wispTex(seed: number) {
  return canvasTex(128, 128, (g) => {
    for (let i = 0; i < 26; i++) {
      const a = random(`w${seed}a${i}`) * Math.PI * 2, d = random(`w${seed}d${i}`) * 34;
      const x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d * 0.7, r = 14 + random(`w${seed}r${i}`) * 26;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
  });
}

/** the jet's path from the hole: v from the head of petrol above it, to the ground */
export function tankJet(level: number): { v: number; pts: THREE.Vector3[]; land: number } {
  const inner = profile(WALL);
  const yb = Math.min(...inner.map((p) => p[1])), yt = Math.max(...inner.map((p) => p[1]));
  const h = yb + clamp01(level) * (yt - yb);
  const yh = TANK.hole[1] - LIFT;
  const dh = h - yh;
  if (dh <= 0.004) return { v: 0, pts: [], land: 0 };
  const v = Math.sqrt(2 * G * dh);
  const ground = -LIFT;
  const tEnd = Math.sqrt((2 * (yh - ground)) / G);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) { const s = (i / 40) * tEnd; pts.push(new THREE.Vector3(TANK.hole[0] + 0.002 + v * s * 0.97, yh - 0.5 * G * s * s, TANK.hole[2])); }
  return { v, pts, land: TANK.hole[0] + v * tEnd * 0.97 };
}

export const FuelTank: React.FC<{
  at?: V3; rot?: number; s?: number;
  cut?: number; level?: number; vapour?: number; air?: number; hole?: number; t?: number;
}> = ({ at = [0, 0, 0], rot = 0, s = 1, cut = 0, level = 0.6, vapour = 0, air = 0, hole = 0, t = 0 }) => {
  const ref = useRef<THREE.Group>(null);
  // ---- the cut and the clip planes (tank coordinates, moved into the world every frame)
  const zc = THREE.MathUtils.lerp(0.26, 0, smooth(0, 1, cut));
  const local = useMemo(() => Array.from({ length: 6 }, () => new THREE.Plane()), []);
  const world = useMemo(() => local.map(() => new THREE.Plane()), [local]);
  const inner = useMemo(() => profile(WALL), []);
  const yIn0 = useMemo(() => Math.min(...inner.map((p) => p[1])), [inner]);
  const yIn1 = useMemo(() => Math.max(...inner.map((p) => p[1])), [inner]);
  const xIn0 = useMemo(() => Math.min(...inner.map((p) => p[0])), [inner]);
  const xIn1 = useMemo(() => Math.max(...inner.map((p) => p[0])), [inner]);
  const zb = -ZH + WALL, zf = Math.min(zc - 0.0005, ZH - WALL);
  const h = yIn0 + clamp01(level) * (yIn1 - yIn0);
  // 0: the cut (keep z <= zc); the vapour also stays inside: 1 above the liquid, 2 under the roof, 3/4 the end walls, 5 the back wall
  local[0]!.set(new THREE.Vector3(0, 0, -1), zc + 0.0004).translate(new THREE.Vector3(0, LIFT, 0));
  local[1]!.set(new THREE.Vector3(0, 1, 0), -(h + LIFT));
  local[2]!.set(new THREE.Vector3(0, -1, 0), yIn1 + LIFT - 0.004);
  local[3]!.set(new THREE.Vector3(1, 0, 0), -(xIn0 + 0.004));
  local[4]!.set(new THREE.Vector3(-1, 0, 0), xIn1 - 0.004);
  local[5]!.set(new THREE.Vector3(0, 0, 1), -(zb + 0.003));
  const place = (m: THREE.Matrix4) => { for (let i = 0; i < local.length; i++) world[i]!.copy(local[i]!).applyMatrix4(m); };
  // from the props (a parent at the origin), then from the real world matrix before each render
  place(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(s, s, s)));
  useFrame(() => { const g = ref.current; if (!g) return; g.updateWorldMatrix(true, false); place(g.matrixWorld); }, -1);
  useLayoutEffect(() => { const g = ref.current; if (!g) return; g.updateWorldMatrix(true, false); place(g.matrixWorld); });

  // ---- materials (own copies: they carry this tank's clip planes)
  const m = useMemo(() => {
    const cut1 = [world[0]!];
    const vap = world.slice(0, 6);
    const clip = <M extends THREE.Material>(x: M, planes = cut1): M => { x.clippingPlanes = planes; x.clipShadows = true; return x; };
    const std = (p: THREE.MeshStandardMaterialParameters, f: Parameters<typeof finish>[1]) => clip(finish(new THREE.MeshStandardMaterial(p), f));
    // outside the tank (straps, heat shield, exhaust): never cut, they show how it hangs
    const nc = (p: THREE.MeshStandardMaterialParameters, f: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(p), f);
    return {
      shell: std({ color: "#ffffff", vertexColors: true, roughness: 0.84, metalness: 0, bumpMap: grainTex(), bumpScale: 0.6 }, "plastic"),
      rib: std({ color: "#232325", roughness: 0.8, metalness: 0 }, "plastic"),
      groove: clip(new THREE.MeshStandardMaterial({ color: "#080809", roughness: 0.9 })),
      lip: clip(new THREE.MeshStandardMaterial({ color: "#4d4c49", roughness: 0.8, side: THREE.DoubleSide })),
      shellIn: clip(new THREE.MeshStandardMaterial({ color: "#6a6863", roughness: 0.7, side: THREE.BackSide })),
      baffle: std({ color: "#5a5955", roughness: 0.65, side: THREE.DoubleSide }, "plastic"),
      cutCore: new THREE.MeshStandardMaterial({ color: "#c94a32", roughness: 0.55, side: THREE.DoubleSide }),
      cutSkin: new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.6, side: THREE.DoubleSide }),
      cutBarrier: new THREE.MeshStandardMaterial({ color: "#e2bd4a", roughness: 0.5, side: THREE.DoubleSide }),
      blackPl: std({ color: "#232325", roughness: 0.5 }, "plastic"),
      greyPl: std({ color: "#4b4d50", roughness: 0.48 }, "plastic"),
      whitePl: std({ color: "#d9d6cc", roughness: 0.45 }, "plastic"),
      greenPl: std({ color: "#3d7a4a", roughness: 0.45 }, "plastic"),
      nylonB: std({ color: "#1e1f21", roughness: 0.32 }, "gloss"),
      nylonW: std({ color: "#c9c6bb", roughness: 0.36 }, "gloss"),
      rubber: std({ color: "#18181a", roughness: 0.9 }, "rubber"),
      steel: std({ color: "#8f9396", roughness: 0.38, metalness: 0.9 }, "metal"),
      zinc: std({ color: "#b5b39f", roughness: 0.42, metalness: 0.85 }, "metal"),
      strapNC: nc({ color: "#33353a", roughness: 0.48, metalness: 0.5, side: THREE.DoubleSide }, "paint"),
      bracketNC: nc({ color: "#4a4d52", roughness: 0.45, metalness: 0.6 }, "paint"),
      zincNC: nc({ color: "#b8b6a2", roughness: 0.4, metalness: 0.85 }, "metal"),
      rubberNC: nc({ color: "#141416", roughness: 0.92 }, "rubber"),
      aluNC: nc({ color: "#c9cbca", roughness: 0.46, metalness: 0.9, side: THREE.DoubleSide }, "brushed"),
      exhaust: nc({ color: "#5a4b3e", roughness: 0.8, metalness: 0.5 }, "metal"),
      bucketIn: std({ color: "#2a2a2c", roughness: 0.6, side: THREE.DoubleSide }, "plastic"),
      floatMat: std({ color: "#3a2c22", roughness: 0.72 }, "plastic"),
      bronze: std({ color: "#c9964e", roughness: 0.28, metalness: 0.95 }, "metal"),
      cardT: clip(new THREE.MeshStandardMaterial({ map: cardTex(), roughness: 0.5 })),
      strapPaint: std({ color: "#2a2b2d", roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }, "paint"),
      pipePaint: std({ color: "#3a3c3e", roughness: 0.45, metalness: 0.5 }, "paint"),
      alu: std({ color: "#c7c9c8", roughness: 0.36, metalness: 0.95, side: THREE.DoubleSide }, "brushed"),
      copper: std({ color: "#c27a3e", roughness: 0.35, metalness: 0.9 }, "metal"),
      card: std({ color: "#e8e1d0", roughness: 0.5 }, "ceramic"),
      sock: clip(new THREE.MeshStandardMaterial({ map: meshTex(), color: "#ffffff", roughness: 0.95, side: THREE.DoubleSide })),
      hole: new THREE.MeshStandardMaterial({ color: "#0d0905", roughness: 0.4 }),
      stress: clip(new THREE.MeshStandardMaterial({ color: "#a8a6a0", map: stressTex(), roughness: 0.75, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
      liquid: clip(new THREE.MeshPhysicalMaterial({ color: "#e8951c", roughness: 0.06, transparent: true, opacity: 0.58, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.6, emissive: "#6a3600", emissiveIntensity: 0.25 })),
      surface: clip(new THREE.MeshPhysicalMaterial({ color: "#f6ad3a", roughness: 0.015, transparent: true, opacity: 0.82, specularIntensity: 1, sheen: 0.6, sheenColor: "#fff0c0", depthWrite: false, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.02, emissive: "#7a4200", emissiveIntensity: 0.2 })),
      jet: new THREE.MeshPhysicalMaterial({ color: "#f4ac3a", roughness: 0.03, transparent: true, opacity: 0.78, depthWrite: false, clearcoat: 1, emissive: "#7a4200", emissiveIntensity: 0.25 }),
      puddle: new THREE.MeshPhysicalMaterial({ color: "#c98a2a", roughness: 0.04, transparent: true, opacity: 0.62, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02, polygonOffset: true, polygonOffsetFactor: -3 }),
      meniscus: clip(new THREE.MeshPhysicalMaterial({ color: "#ffd47a", roughness: 0.02, transparent: true, opacity: 0.9, depthWrite: false, clearcoat: 1, emissive: "#a35a00", emissiveIntensity: 0.35 })),
      wet: new THREE.MeshStandardMaterial({ map: wetTex(), color: "#ffffff", roughness: 0.25, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
      haze: clip(new THREE.MeshStandardMaterial({ color: "#dfe2ad", roughness: 1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, emissive: "#7d8040", emissiveIntensity: 0.25 }), vap),
      hazeLow: clip(new THREE.MeshStandardMaterial({ color: "#cfd690", roughness: 1, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, emissive: "#70752e", emissiveIntensity: 0.3 }), vap),
      air: clip(new THREE.MeshStandardMaterial({ color: "#a9dcff", roughness: 0.4, emissive: "#3a8fd0", emissiveIntensity: 0.35 }), vap),
      wisp: [0, 1, 2].map((k) => wispTex(k)),
      mould: mouldTex(),
      label: labelTex(),
      vap,
    };
  }, [world]);

  // ---- the shell, its inner wall, the section face
  const geo = useMemo(() => {
    const outerS = shapeOf(profile(BEVEL));
    const outer = new THREE.ExtrudeGeometry(outerS, { depth: 2 * (ZH - BEVEL), bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 5, curveSegments: 12 });
    outer.translate(0, 0, -(ZH - BEVEL));
    outer.computeVertexNormals();
    dusty(outer, "#1b1b1d", "#7a7060", 1.3);
    const bi = 0.008;
    const inn = new THREE.ExtrudeGeometry(shapeOf(profile(WALL + bi)), { depth: 2 * (ZH - WALL - bi), bevelEnabled: true, bevelThickness: bi, bevelSize: bi, bevelSegments: 3, curveSegments: 12 });
    inn.translate(0, 0, -(ZH - WALL - bi));
    const ring = (a: number, b: number) => { const sh = shapeOf(profile(a)); sh.holes.push(new THREE.Path(profile(b).map((p) => new THREE.Vector2(p[0], p[1])).reverse())); return new THREE.ShapeGeometry(sh, 12); };
    // the pinch-off flange round the waist: a rounded-rectangle ring in x-z
    const rr = (hx: number, hz: number, r: number) => { const p = new THREE.Shape(); p.moveTo(-hx + r, -hz); p.lineTo(hx - r, -hz); p.quadraticCurveTo(hx, -hz, hx, -hz + r); p.lineTo(hx, hz - r); p.quadraticCurveTo(hx, hz, hx - r, hz); p.lineTo(-hx + r, hz); p.quadraticCurveTo(-hx, hz, -hx, hz - r); p.lineTo(-hx, -hz + r); p.quadraticCurveTo(-hx, -hz, -hx + r, -hz); return p; };
    const fl = rr(0.313, ZH + 0.013, 0.03);
    const flh = rr(0.299, ZH - 0.001, 0.02);
    fl.holes.push(new THREE.Path(flh.getPoints(16).reverse()));
    const flange = new THREE.ExtrudeGeometry(fl, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1, curveSegments: 10 });
    flange.rotateX(-Math.PI / 2);
    // the straps (y-z path), one at each side of the tunnel
    const sp = strap([{ p: [-0.262, 0.238], r: 0 }, { p: [-0.21, 0.238], r: 0.008 }, { p: [-0.205, -0.0025], r: 0.022 }, { p: [0.205, -0.0025], r: 0.022 }, { p: [0.21, 0.238], r: 0.008 }, { p: [0.262, 0.238], r: 0 }], 0.03, 0.003);
    // the heat shield: a strip following the tunnel 11 mm away, embossed with dimples, along z
    const tun = filletOpen([{ p: [-0.092, 0.004], r: 0 }, { p: [-0.066, 0.004], r: 0.012 }, { p: [-0.043, 0.083], r: 0.026 }, { p: [0.043, 0.083], r: 0.026 }, { p: [0.066, 0.004], r: 0.012 }, { p: [0.092, 0.004], r: 0 }], 8);
    const nz = 46, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nz; j++) {
      const z = -0.17 + (j / nz) * 0.34;
      for (let i = 0; i < tun.length; i++) {
        const a = tun[Math.max(0, i - 1)]!, b = tun[Math.min(tun.length - 1, i + 1)]!;
        const d = nrm(sub(b, a)), nn: P2 = [d[1], -d[0]];
        const edge = Math.min(1, j / 3, (nz - j) / 3);
        const bump = 0.0032 * edge * Math.sin(z * 115) * Math.min(1, i / 4, (tun.length - 1 - i) / 4);
        pos.push(tun[i]![0] + nn[0] * bump, tun[i]![1] + nn[1] * bump, z);
      }
    }
    const nw = tun.length;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nw - 1; i++) { const a = j * nw + i, b = a + 1, c = a + nw, d = c + 1; idx.push(a, c, b, b, c, d); }
    const shield = new THREE.BufferGeometry();
    shield.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    shield.setIndex(idx);
    shield.computeVertexNormals();
    // baffles: plates in y-z at two stations, with flow holes and notches at the floor
    const baffle = (x: number) => {
      const ys = crossY(inner, x), y0 = ys[0]! + 0.001, y1 = ys[ys.length - 1]!;
      const top = y0 + (y1 - y0) * 0.8, z0 = -(ZH - WALL) + 0.001, z1 = ZH - WALL - 0.001;
      const sh = new THREE.Shape();
      // shape x = -z (it is turned a quarter round y)
      sh.moveTo(-z1, y0); sh.lineTo(-0.11, y0); sh.absarc(-0.08, y0, 0.03, Math.PI, 0, true); sh.lineTo(0.08 - 0.03, y0);
      sh.absarc(0.08 + 0.0, y0, 0.03, Math.PI, 0, true); sh.lineTo(-z0, y0); sh.lineTo(-z0, top - 0.02); sh.quadraticCurveTo(-z0, top, -z0 - 0.02, top);
      sh.lineTo(-z1 + 0.02, top); sh.quadraticCurveTo(-z1, top, -z1, top - 0.02); sh.lineTo(-z1, y0);
      for (const [hz, hy, hr] of [[-0.12, 0.62, 0.022], [0, 0.55, 0.028], [0.12, 0.62, 0.022]] as const) {
        const hole = new THREE.Path(); hole.absarc(hz, y0 + (top - y0) * hy, hr, 0, Math.PI * 2, true); sh.holes.push(hole);
      }
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1, curveSegments: 14 });
      g.translate(0, 0, -0.002);
      g.rotateY(Math.PI / 2);
      g.translate(x, 0, 0);
      return { g, x, y0, top, z0, z1 };
    };
    // the flange's mounting lugs: rounded tabs with a hole
    const lug = new THREE.Shape(); lug.moveTo(0, -0.012); lug.lineTo(0.012, -0.012); lug.absarc(0.012, 0, 0.012, -Math.PI / 2, Math.PI / 2, false); lug.lineTo(0, 0.012); lug.lineTo(0, -0.012);
    const lh = new THREE.Path(); lh.absarc(0.012, 0, 0.0042, 0, Math.PI * 2, true); lug.holes.push(lh);
    const lugG = new THREE.ExtrudeGeometry(lug, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 16 });
    lugG.rotateX(-Math.PI / 2);
    // raised stiffening ribs on top and the ends, round-topped
    const rib = (a: V3, b: V3, r = 0.0042) => tubeAlong([new THREE.Vector3(...a), new THREE.Vector3(...b)], () => r, 12, true);
    const ribs = [
      rib([-0.045, 0.2196, -0.188], [-0.045, 0.2196, 0.188]), rib([-0.25, 0.2196, -0.188], [-0.25, 0.2196, 0.188]),
      rib([-0.3005, 0.06, -0.182], [-0.3005, 0.06, 0.182]), rib([-0.3005, 0.18, -0.182], [-0.3005, 0.18, 0.182]),
      rib([0.3005, 0.032, 0.12], [0.3005, 0.108, 0.12]), rib([0.3005, 0.032, -0.15], [0.3005, 0.108, -0.15]),
      rib([0.3005, 0.032, 0.04], [0.3005, 0.108, 0.04]),
    ];
    return {
      lugG, ribs,
      outer, inn, flange, sp, shield,
      baffles: [baffle(-0.235), baffle(0.155)],
      cap: [ring(0, 0.0014), ring(0.0014, 0.0058), ring(0.0058, 0.0068), ring(0.0068, WALL)],
    };
  }, [inner]);

  // ---- the petrol: body below the moving surface (split at the tunnel hump when it is that low)
  const liquid = useMemo(() => {
    if (level <= 0.005 || zf <= zb) return null;
    const below = clipPoly(inner, (p) => h - 0.003 - p[1]);
    const tunnelTop = Math.min(...crossY(inner, 0));
    const parts = h - 0.003 < tunnelTop ? [clipPoly(below, (p) => -p[0]), clipPoly(below, (p) => p[0])] : [below];
    const bodies = parts.filter((p) => p.length >= 3).map((p) => {
      const g = new THREE.ExtrudeGeometry(shapeOf(p), { depth: zf - zb, bevelEnabled: false, curveSegments: 4 });
      g.translate(0, 0, zb);
      return g;
    });
    const spans = spansAt(inner, h);
    return { bodies, spans };
  }, [inner, h, zf, zb, level]);
  const surfaces = useMemo(() => {
    if (!liquid) return [];
    return liquid.spans.map(([x0, x1]) => {
      const nx = 36, nzs = 24, pos: number[] = [], idx: number[] = [];
      for (let j = 0; j <= nzs; j++) for (let i = 0; i <= nx; i++) {
        const x = x0 + 0.001 + ((x1 - x0 - 0.002) * i) / nx, z = zb + ((zf - zb) * j) / nzs;
        const w = 0.0022 * Math.sin(x * 38 + t * 2.3) + 0.0016 * Math.sin(z * 52 - t * 1.9 + x * 11) + 0.0009 * Math.sin((x + z) * 95 + t * 3.4);
        const edge = Math.min(1, (i / nx) * 8, ((nx - i) / nx) * 8, (j / nzs) * 8);
        pos.push(x, h + w * edge - 0.0015 * (1 - edge), z);
      }
      for (let j = 0; j < nzs; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    });
  }, [liquid, h, zb, zf, t]);
  // the meniscus: a bright rim where the surface climbs the walls
  const meniscus = useMemo(() => {
    if (!liquid) return [];
    return liquid.spans.map(([x0, x1]) => {
      const pts: THREE.Vector3[] = [];
      const y = h + 0.0012, a = x0 + 0.0022, b = x1 - 0.0022, zz = zb + 0.0022;
      for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector3(a, y, zf - ((zf - zz) * i) / 10));
      for (let i = 1; i <= 30; i++) pts.push(new THREE.Vector3(a + ((b - a) * i) / 30, y + 0.0006 * Math.sin(i + t * 2), zz));
      for (let i = 1; i <= 10; i++) pts.push(new THREE.Vector3(b, y, zz + ((zf - zz) * i) / 10));
      return tubeAlong(pts, () => 0.0017, 8);
    });
  }, [liquid, h, zb, zf, t]);
  // ---- the vapour: a hazy body above the liquid, swirling wisps, and the few air specks
  const hazeGeo = useMemo(() => {
    if (vapour <= 0.01 || zf <= zb) return null;
    const above = clipPoly(inner, (p) => p[1] - h);
    if (above.length < 3) return null;
    const g = new THREE.ExtrudeGeometry(shapeOf(above), { depth: zf - zb - 0.002, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, zb + 0.001);
    // and a denser band lying on the liquid (the vapour is heavier than air)
    const band = clipPoly(above, (p) => h + 0.045 - p[1]);
    const low = band.length >= 3 ? new THREE.ExtrudeGeometry(shapeOf(band), { depth: zf - zb - 0.004, bevelEnabled: false, curveSegments: 4 }) : null;
    low?.translate(0, 0, zb + 0.002);
    return { g, low };
  }, [inner, h, zf, zb, vapour]);
  const inVapour = (u: number, v: number, w: number, swirl: P2): V3 | null => {
    const x = xIn0 + 0.03 + (xIn1 - xIn0 - 0.06) * u + swirl[0];
    const ys = crossY(inner, x);
    if (ys.length < 2) return null;
    const lo = Math.max(h, ys.length > 2 ? ys[1]! : ys[0]!) + 0.012, hi = ys[ys.length - 1]! - 0.012;
    if (hi <= lo) return null;
    const z = zb + 0.02 + (Math.max(0.03, zf - zb - 0.03)) * w;
    return [x, lo + (hi - lo) * v + swirl[1], z];
  };
  const wisps = useMemo(() => Array.from({ length: 80 }, (_, i) => ({
    u: random(`fv-u${i}`), v: Math.pow(random(`fv-v${i}`), 0.8), w: random(`fv-w${i}`), s: 0.06 + random(`fv-s${i}`) * 0.07,
    ph: random(`fv-p${i}`) * 6.28, sp: 0.4 + random(`fv-sp${i}`) * 0.5, tex: i % 3, rot: random(`fv-r${i}`) * 6.28,
  })), []);
  const wispMats = useMemo(() => wisps.map((w) => {
    const sm = new THREE.SpriteMaterial({ map: m.wisp[w.tex]!, color: "#e9ecbf", transparent: true, depthWrite: false, opacity: 0.5 });
    sm.clippingPlanes = m.vap;
    return sm;
  }), [wisps, m]);
  const specks = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    u: 0.06 + 0.88 * random(`fa-u${i}`), v: 0.2 + 0.6 * random(`fa-v${i}`), w: 0.15 + 0.7 * random(`fa-w${i}`), ph: random(`fa-p${i}`) * 6.28,
  })), []);

  m.haze.opacity = 0.3 * clamp01(vapour); m.hazeLow.opacity = 0.26 * clamp01(vapour);
  // ---- the hole and the jet
  const ragged = useMemo(() => { const sh = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, r = 0.0052 * (1 + 0.22 * (random(`fh${i % 24}`) - 0.5)); if (i === 0) sh.moveTo(r * Math.cos(a), r * Math.sin(a)); else sh.lineTo(r * Math.cos(a), r * Math.sin(a)); } return new THREE.ShapeGeometry(sh); }, []);
  const punch = smooth(0, 0.2, hole);
  const jet = useMemo(() => tankJet(level), [level]);
  const jetOn = jet.v > 0 ? smooth(0.15, 0.55, hole) : 0;
  const jetGeo = useMemo(() => {
    if (jetOn <= 0.01) return null;
    const n = Math.max(3, Math.round(jet.pts.length * jetOn));
    const pts = jet.pts.slice(0, n).map((p, i) => {
      const u = i / (jet.pts.length - 1);
      return p.clone().add(new THREE.Vector3(0, 0.0012 * Math.sin(u * 22 - t * 18) * u, 0.001 * Math.sin(u * 17 + t * 13) * u));
    });
    return tubeAlong(pts, (u) => 0.0032 * (1 - 0.4 * u) * (1 + 0.28 * Math.sin(u * 46 - t * 30) * smooth(0.2, 0.6, u)) * (0.6 + 0.4 * jetOn), 10, true);
  }, [jet, jetOn, t]);
  const drops = useMemo(() => {
    if (jetOn < 0.6) return [];
    const out: { p: V3; r: number }[] = [];
    const P = jet.pts;
    for (let i = 0; i < 12; i++) {
      // drops pinch off the end third of the jet and fly on along it; a few splash up where it lands
      const life = ((t * 2.2 + random(`fd${i}`)) % 1);
      const k = Math.min(P.length - 1, Math.floor((0.62 + 0.38 * life) * (P.length - 1)));
      const q = P[k]!;
      out.push({ p: [q.x + (random(`fdx${i}`) - 0.5) * 0.008, q.y + 0.004 + (random(`fdy${i}`) - 0.5) * 0.006, q.z + (random(`fdz${i}`) - 0.5) * 0.01], r: 0.0016 + random(`fdr${i}`) * 0.0018 });
    }
    for (let i = 0; i < 7; i++) {
      const life = ((t * 3 + random(`fs${i}`)) % 1), a = random(`fsa${i}`) * 6.28;
      const sp = 0.03 + random(`fsv${i}`) * 0.03;
      out.push({ p: [jet.land + Math.cos(a) * sp * life, -LIFT + 0.002 + Math.sin(life * Math.PI) * 0.018, TANK.hole[2] + Math.sin(a) * sp * life], r: 0.0012 + 0.0012 * (1 - life) });
    }
    return out;
  }, [jet, jetOn, t]);
  const puddle = useMemo(() => {
    const k = smooth(0.35, 1, hole) * (jet.v > 0 ? 1 : 0.25);
    if (k <= 0.01) return null;
    const cx = (TANK.hole[0] + Math.max(TANK.hole[0] + 0.03, jet.land)) / 2 + 0.01;
    const lx = jet.v > 0 ? jet.land - cx : 1;
    const Rr = (a: number) => (0.02 + 0.065 * k) * (1 + 0.16 * Math.sin(a * 3 + 1.2) + 0.08 * Math.sin(a * 7 + 0.4) + 0.04 * Math.sin(a * 13 + 2));
    const NR = 22, NS = 96, pos: number[] = [], idx: number[] = [];
    pos.push(0, 0, 0);
    for (let j = 1; j <= NR; j++) for (let i = 0; i < NS; i++) {
      const a = (i / NS) * Math.PI * 2, f = j / NR, R0 = Rr(a) * f;
      const x = Math.cos(a) * R0 * 1.25, y = Math.sin(a) * R0;
      const d = Math.hypot(x - lx, y);
      const wave = 0.0011 * Math.sin(d * 300 - t * 16) * Math.exp(-d / 0.035) + 0.0003 * Math.sin(x * 180 + t * 3) * Math.sin(y * 150);
      pos.push(x, y, wave * (1 - Math.pow(f, 6)) + 0.0006 * (1 - f * f));
    }
    for (let i = 0; i < NS; i++) idx.push(0, 1 + i, 1 + ((i + 1) % NS));
    for (let j = 1; j < NR; j++) for (let i = 0; i < NS; i++) {
      const a = 1 + (j - 1) * NS + i, b2 = 1 + (j - 1) * NS + ((i + 1) % NS), c = a + NS, d = b2 + NS;
      idx.push(a, c, b2, b2, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const rim: THREE.Vector3[] = [];
    for (let i = 0; i <= NS; i++) { const a = (i / NS) * Math.PI * 2, R0 = Rr(a); rim.push(new THREE.Vector3(Math.cos(a) * R0 * 1.25, Math.sin(a) * R0, 0.0003)); }
    return { g, rim: tubeAlong(rim, () => 0.0011, 6), k, cx, size: (0.02 + 0.065 * k) * 3.6 };
  }, [hole, jet.v, jet.land, t]);
  const rivulet = useMemo(() => {
    if (jetOn <= 0.05) return null;
    const [hx, hy, hz] = TANK.hole;
    const y = hy - LIFT;
    const pts: THREE.Vector3[] = [];
    const run = jetOn;
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const yy = y - 0.006 - u * (y - 0.004) * run;
      const bend = yy < 0.035 ? 0.035 - Math.sqrt(Math.max(0, 0.035 * 0.035 - (0.035 - yy) * (0.035 - yy))) : 0;
      pts.push(new THREE.Vector3(hx + 0.0012 - bend, yy, hz + 0.004 * Math.sin(u * 5)));
    }
    return tubeAlong(pts, (u) => 0.0016 * (1 + 0.3 * Math.sin(u * 9 - t * 6)), 8);
  }, [jetOn, t]);

  // ---- the pump module and its float
  const MX = -0.14, MZ = -0.06;
  const pivot: P2 = [MX - 0.012, 0.1];
  const pz = MZ + 0.05;
  const L = 0.16;
  const fy = Math.max(pivot[1] - 0.08, Math.min(pivot[1] + 0.1, h - 0.004));
  const ang = Math.asin(Math.max(-0.95, Math.min(0.95, (fy - pivot[1]) / L)));
  const floatAt: P2 = [pivot[0] + Math.cos(ang) * L, pivot[1] + Math.sin(ang) * L];
  // the float wire: out of the pivot, along the arm, then a short crank into the float
  const floatArm = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(pivot[0] + Math.cos(ang) * L * u, pivot[1] + Math.sin(ang) * L * u, pz + 0.002)); }
    pts.push(new THREE.Vector3(floatAt[0] + 0.002, floatAt[1], pz + 0.008), new THREE.Vector3(floatAt[0] + 0.004, floatAt[1], pz + 0.016));
    return tubeAlong(pts, () => 0.0013, 8);
  }, [ang]); // eslint-disable-line react-hooks/exhaustive-deps
  const pumpHose = useMemo(() => tubeAlong(curvePts([[MX + 0.004, 0.158, MZ + 0.004], [MX + 0.004, 0.18, MZ + 0.004], [MX - 0.008, 0.205, MZ + 0.01], [MX - 0.012, 0.228, MZ + 0.014]], 30), (_u, i) => 0.0052 * (i % 2 ? 0.86 : 1), 12), []);
  const pumpWires = useMemo(() => tubeAlong(curvePts([[MX + 0.004, 0.168, MZ + 0.01], [MX + 0.018, 0.19, MZ + 0.0], [MX + 0.014, 0.215, MZ - 0.03], [MX + 0.012, 0.228, MZ - 0.034]], 24), () => 0.0016, 6), []);

  const lines = useMemo(() => {
    const top = 0.22;
    const feed = curvePts([[MX - 0.026, 0.262, MZ + 0.014], [MX - 0.06, 0.262, MZ + 0.016], [MX - 0.09, top + 0.006, MZ + 0.02], [-0.25, top + 0.006, MZ + 0.024], [-0.306, top - 0.01, MZ + 0.026], [-0.31, 0.16, MZ + 0.026], [-0.34, 0.13, MZ + 0.028], [-0.37, 0.125, MZ + 0.03]]);
    const ret = curvePts([[MX - 0.026, 0.262, MZ - 0.014], [MX - 0.06, 0.262, MZ - 0.016], [MX - 0.09, top + 0.006, MZ - 0.012], [-0.25, top + 0.006, MZ - 0.006], [-0.306, top - 0.01, MZ - 0.004], [-0.31, 0.16, MZ - 0.004], [-0.34, 0.135, MZ - 0.002], [-0.37, 0.13, MZ]]);
    const harness = curvePts([[MX + 0.006, 0.258, MZ - 0.05], [MX + 0.006, 0.262, MZ - 0.09], [MX - 0.03, top + 0.012, MZ - 0.11], [-0.27, top + 0.012, MZ - 0.105], [-0.312, 0.2, MZ - 0.1], [-0.32, 0.17, MZ - 0.1], [-0.36, 0.16, MZ - 0.1]]);
    // filler: spigot out of the sloped shoulder, hose, steel pipe up to the filler head
    const n: V3 = [0.76, 0.65, 0];
    const s0: V3 = [0.268, 0.188, -0.125];
    const s1: V3 = [s0[0] + n[0] * 0.04, s0[1] + n[1] * 0.04, s0[2]];
    const s2: V3 = [s1[0] + 0.072, s1[1] + 0.07, s0[2]];
    const pipe = curvePts([[s2[0] - 0.014, s2[1] - 0.0136, s0[2]], s2, [s2[0] + 0.045, s2[1] + 0.06, s0[2]], [0.44, 0.39, s0[2]], [0.452, 0.43, s0[2]]], 40);
    const hose = curvePts([[s1[0] - n[0] * 0.012, s1[1] - n[1] * 0.012, s0[2]], s1, [s1[0] + 0.04, s1[1] + 0.037, s0[2]], s2], 24);
    const evap = curvePts([[0.026, 0.248, -0.15], [0.07, 0.232, -0.168], [0.2, 0.229, -0.172], [0.26, 0.205, -0.17], [0.31, 0.23, -0.165], [0.36, 0.29, -0.16], [0.41, 0.35, -0.156], [0.44, 0.405, -0.152]], 60);
    return {
      feed: tubeAlong(feed, () => 0.0042, 10), ret: tubeAlong(ret, () => 0.0036, 10),
      harness: tubeAlong(harness, (_u, i) => 0.0058 * (i % 2 ? 0.86 : 1), 10),
      pipe: tubeAlong(pipe, () => 0.021, 20), pipeEnd: pipe[pipe.length - 1]!,
      hose: tubeAlong(hose, () => 0.029, 20), spigot: tubeAlong(curvePts([[s0[0] - n[0] * 0.02, s0[1] - n[1] * 0.02, s0[2]], s1], 6), () => 0.024, 20),
      evap: tubeAlong(evap, () => 0.0042, 10), evapPts: evap,
      clamps: [{ p: [s1[0] + n[0] * 0.001, s1[1] - 0.002, s0[2]] as V3, a: Math.atan2(n[1], n[0]) }, { p: [s2[0] - 0.012, s2[1] - 0.008, s0[2]] as V3, a: Math.atan2(0.07, 0.072) }],
    };
  }, []);

  const [hx, hy, hz] = TANK.hole;
  const vis = (v: number) => v > 0.01;
  return (
    <group ref={ref} position={at} rotation-y={rot} scale={s}>
      <group position={[0, LIFT, 0]}>
        {/* shell, inner wall, section face */}
        <mesh geometry={geo.outer} material={m.shell} castShadow receiveShadow />
        <mesh geometry={geo.inn} material={m.shellIn} receiveShadow />
        {zc < ZH - 0.012 && (
          <group position={[0, 0, zc]}>
            <mesh geometry={geo.cap[0]} material={m.cutSkin} />
            <mesh geometry={geo.cap[1]} material={m.cutCore} />
            <mesh geometry={geo.cap[2]} material={m.cutBarrier} />
            <mesh geometry={geo.cap[3]} material={m.cutSkin} />
          </group>
        )}
        <mesh geometry={geo.flange} position={[0, 0.1185, 0]} material={m.shell} castShadow />
        {geo.baffles.map((b, i) => <Baffle key={i} b={b} mat={m.baffle} />)}
        {geo.ribs.map((g, i) => <mesh key={i} geometry={g} material={m.rib} castShadow receiveShadow />)}
        {([[-0.313, -0.13, Math.PI], [-0.313, -0.03, Math.PI], [0.313, -0.13, 0], [0.313, 0.05, 0]] as V3[]).map(([x, z, r], i) => (
          <mesh key={i} geometry={geo.lugG} position={[x, 0.1185, z]} rotation-y={r} material={m.shell} castShadow />
        ))}
        {/* moulded grooves on top */}
        {[-0.19, 0.012].map((z) => <mesh key={z} position={[-0.0, 0.2203, z]} material={m.groove}><boxGeometry args={[0.42, 0.0008, 0.0035]} /></mesh>)}
        {/* moulded markings on top, printed label at the back */}
        <mesh position={[0.12, 0.2207, -0.092]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.15, 0.1]} />
          <meshStandardMaterial map={m.mould} transparent roughness={0.7} depthWrite={false} polygonOffset polygonOffsetFactor={-2} clippingPlanes={[world[0]!]} />
        </mesh>
        <mesh position={[-0.05, 0.168, -ZH - 0.0006]} rotation-y={Math.PI}>
          <planeGeometry args={[0.11, 0.062]} />
          <meshStandardMaterial map={m.label} roughness={0.45} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
        {/* rubber anti-squeak pads on top */}
        {([[0.19, -0.178], [0.12, -0.02], [-0.15, -0.172]] as P2[]).map(([x, z], i) => (
          <mesh key={i} position={[x, 0.2235, z]} material={m.rubber}><boxGeometry args={[0.07, 0.006, 0.026]} /></mesh>
        ))}

        {/* straps with their bolts */}
        {[-0.255, 0.235].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh geometry={geo.sp} material={m.strapNC} castShadow />
            {[-1, 1].map((sd) => (
              <group key={sd}>
                {/* rubber strip between strap and tank, and the floor bracket the strap end bolts into */}
                <mesh position={[0, 0.115, sd * 0.2027]} rotation-x={sd * -0.03} material={m.rubberNC}><boxGeometry args={[0.034, 0.19, 0.0045]} /></mesh>
                <mesh position={[0, 0.002, sd * 0.17]} material={m.rubberNC}><boxGeometry args={[0.034, 0.004, 0.05]} /></mesh>
                <mesh position={[0, 0.262, sd * 0.25]} material={m.bracketNC} castShadow><boxGeometry args={[0.05, 0.004, 0.056]} /></mesh>
                <mesh position={[0, 0.248, sd * 0.277]} material={m.bracketNC}><boxGeometry args={[0.05, 0.032, 0.004]} /></mesh>
                <mesh position={[0, 0.2675, sd * 0.247]} material={m.zincNC}><cylinderGeometry args={[0.0085, 0.0085, 0.006, 6]} /></mesh>
                <mesh position={[0, 0.2645, sd * 0.247]} material={m.zincNC}><cylinderGeometry args={[0.0115, 0.0115, 0.0012, 20]} /></mesh>
              </group>
            ))}
            {[-1, 1].map((sd) => (
              <group key={sd} position={[0, 0.238, sd * 0.247]}>
                <mesh position={[0, -0.0045, 0]} material={m.zincNC}><cylinderGeometry args={[0.0095, 0.0095, 0.006, 6]} /></mesh>
                <mesh position={[0, -0.0018, 0]} material={m.zincNC}><cylinderGeometry args={[0.012, 0.012, 0.0014, 20]} /></mesh>
                <mesh position={[0, 0.011, 0]} material={m.zincNC}><cylinderGeometry args={[0.0042, 0.0042, 0.022, 12]} /></mesh>
                {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 0.005 + k * 0.0035, 0]} rotation-x={Math.PI / 2} material={m.zincNC}><torusGeometry args={[0.0043, 0.0006, 4, 12]} /></mesh>)}
              </group>
            ))}
          </group>
        ))}
        {/* heat shield in the tunnel, on three stand-offs */}
        <mesh geometry={geo.shield} material={m.aluNC} castShadow receiveShadow />
        {/* the exhaust pipe the shield faces, with its rubber hanger */}
        <mesh position={[0, 0.04, 0]} rotation-x={Math.PI / 2} material={m.exhaust} castShadow><cylinderGeometry args={[0.02, 0.02, 0.5, 28]} /></mesh>
        {[-0.25, 0.25].map((z) => <mesh key={z} position={[0, 0.04, z]} rotation-x={Math.PI / 2} material={m.exhaust}><cylinderGeometry args={[0.0235, 0.0235, 0.008, 28]} /></mesh>)}
        {[-0.12, 0, 0.12].map((z) => (
          <group key={z} position={[0, 0.083, z]}>
            <mesh position={[0, 0.006, 0]} material={m.zincNC}><cylinderGeometry args={[0.005, 0.005, 0.012, 12]} /></mesh>
            <mesh position={[0, -0.002, 0]} material={m.zincNC}><cylinderGeometry args={[0.0075, 0.0075, 0.004, 6]} /></mesh>
          </group>
        ))}

        {/* filler: moulded spigot, rubber hose, two worm-drive clamps, steel pipe, bracket, filler head and cap */}
        <mesh geometry={lines.spigot} material={m.shell} castShadow />
        <mesh geometry={lines.hose} material={m.rubber} castShadow />
        {lines.clamps.map((c, i) => (
          <group key={i} position={c.p} rotation-z={c.a - Math.PI / 2}>
            <mesh rotation-x={Math.PI / 2} scale={[1, 1, 2.6]} material={m.steel}><torusGeometry args={[0.0305, 0.0016, 6, 40]} /></mesh>
            <mesh position={[0, 0, 0.034]} material={m.steel}><boxGeometry args={[0.014, 0.008, 0.007]} /></mesh>
            <mesh position={[0.009, 0, 0.034]} rotation-z={Math.PI / 2} material={m.zinc}><cylinderGeometry args={[0.0032, 0.0032, 0.008, 6]} /></mesh>
          </group>
        ))}
        <mesh geometry={lines.pipe} material={m.pipePaint} castShadow />
        <group position={[lines.pipeEnd.x, lines.pipeEnd.y, lines.pipeEnd.z]}>
          <mesh position={[0, 0.006, 0]} material={m.zinc}><cylinderGeometry args={[0.03, 0.022, 0.022, 32]} /></mesh>
          <mesh position={[0, 0.022, 0]} material={m.blackPl} castShadow><cylinderGeometry args={[0.032, 0.032, 0.014, 32]} /></mesh>
          {Array.from({ length: 18 }, (_, i) => (
            <mesh key={i} position={[Math.cos((i / 18) * 6.28) * 0.032, 0.022, Math.sin((i / 18) * 6.28) * 0.032]} rotation-y={-(i / 18) * 6.28} material={m.blackPl}><boxGeometry args={[0.003, 0.013, 0.004]} /></mesh>
          ))}
          <mesh position={[0, 0.03, 0]} material={m.blackPl}><cylinderGeometry args={[0.026, 0.03, 0.004, 32]} /></mesh>
          <mesh position={[0.024, -0.012, 0.03]} rotation-x={0.4} material={m.blackPl}><boxGeometry args={[0.006, 0.04, 0.0025]} /></mesh>
        </group>
        <group position={[0.405, 0.33, -0.125]} rotation-z={-0.55}>
          <mesh material={m.strapPaint}><boxGeometry args={[0.004, 0.06, 0.05]} /></mesh>
          <mesh position={[0.003, 0.018, 0]} rotation-z={Math.PI / 2} material={m.zinc}><cylinderGeometry args={[0.007, 0.007, 0.004, 6]} /></mesh>
        </group>
        {/* rollover vent valve on its welded boss, the evaporative line to the filler pipe with two clips */}
        <group position={[0.0, 0.22, -0.15]}>
          <mesh position={[0, 0.003, 0]} material={m.shell}><cylinderGeometry args={[0.028, 0.031, 0.006, 32]} /></mesh>
          <mesh position={[0, 0.006, 0]} rotation-x={Math.PI / 2} material={m.shell}><torusGeometry args={[0.028, 0.0018, 6, 32]} /></mesh>
          <mesh position={[0, 0.016, 0]} material={m.greyPl} castShadow><cylinderGeometry args={[0.019, 0.021, 0.02, 28]} /></mesh>
          <mesh position={[0, 0.026, 0]} material={m.greyPl}><sphereGeometry args={[0.019, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0.02, 0.028, 0]} rotation-z={Math.PI / 2} material={m.greyPl}><cylinderGeometry args={[0.0045, 0.0045, 0.02, 12]} /></mesh>
          {[0, 1, 2].map((k) => <mesh key={k} position={[0.016 + k * 0.006, 0.028, 0]} rotation-z={Math.PI / 2} material={m.greyPl}><coneGeometry args={[0.0058, 0.005, 12]} /></mesh>)}
        </group>
        <mesh geometry={lines.evap} material={m.nylonB} castShadow />
        {[38, 50].map((k) => {
          const p = lines.evapPts[k]!;
          return <mesh key={k} position={[p.x - 0.004, p.y + 0.004, (p.z - 0.125) / 2]} rotation-z={-0.75} material={m.blackPl}><boxGeometry args={[0.012, 0.01, 0.034]} /></mesh>;
        })}

        {/* pump / sender module: neck ring, flange, lock ring, connector, harness, fittings, lines */}
        <group position={[MX, 0.22, MZ]}>
          <mesh position={[0, 0.006, 0]} material={m.shell}><cylinderGeometry args={[0.079, 0.081, 0.012, 48]} /></mesh>
          <mesh position={[0, 0.0145, 0]} material={m.blackPl} castShadow><cylinderGeometry args={[0.064, 0.064, 0.009, 48]} /></mesh>
          <LockRing mat={m.zinc} />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <mesh key={k} position={[0, 0.0195, 0]} rotation-y={(k / 6) * 6.28}><boxGeometry args={[0.1, 0.002, 0.003]} /><meshStandardMaterial color="#2c2c2f" roughness={0.5} clippingPlanes={[world[0]!]} /></mesh>
          ))}
          {/* feed and return nipples with their quick connectors */}
          {[1, -1].map((sd) => (
            <group key={sd} position={[-0.012, 0.019, sd * 0.014]}>
              <mesh position={[0, 0.012, 0]} material={m.blackPl}><cylinderGeometry args={[0.0055, 0.0065, 0.024, 14]} /></mesh>
              <mesh position={[-0.009, 0.023, 0]} rotation-z={Math.PI / 2} material={sd > 0 ? m.whitePl : m.greenPl}><cylinderGeometry args={[0.0082, 0.0082, 0.022, 16]} /></mesh>
              <mesh position={[-0.006, 0.023, 0]} rotation-z={Math.PI / 2} material={m.blackPl}><torusGeometry args={[0.0084, 0.0012, 6, 16]} /></mesh>
            </group>
          ))}
          {/* electrical connector and its latch */}
          <group position={[0.012, 0.03, -0.034]}>
            <mesh material={m.greyPl} castShadow><boxGeometry args={[0.03, 0.02, 0.018]} /></mesh>
            <mesh position={[0, 0.011, 0]} material={m.blackPl}><boxGeometry args={[0.012, 0.004, 0.012]} /></mesh>
            <mesh position={[-0.006, 0.0, -0.012]} material={m.blackPl}><boxGeometry args={[0.022, 0.016, 0.008]} /></mesh>
          </group>
        </group>
        <mesh geometry={lines.feed} material={m.nylonB} castShadow />
        <mesh geometry={lines.ret} material={m.nylonW} castShadow />
        <mesh geometry={lines.harness} material={m.blackPl} castShadow />
        {[[-0.37, 0.125, MZ + 0.03], [-0.37, 0.13, MZ]].map((p, i) => (
          <mesh key={i} position={p as V3} rotation-z={Math.PI / 2} material={i ? m.greenPl : m.whitePl}><cylinderGeometry args={[0.0085, 0.0085, 0.024, 16]} /></mesh>
        ))}
        {/* inside: reservoir bucket, pump can, guide rods with springs, outlet hose, strainer sock, sender, float arm */}
        <group position={[MX, 0, MZ]}>
          {/* the bucket, opened toward the viewer so the pump shows */}
          <mesh position={[0, 0.0955, 0]} material={m.greyPl} castShadow receiveShadow><cylinderGeometry args={[0.044, 0.042, 0.163, 40, 1, true, 2.0, Math.PI * 2 - 1.6]} /></mesh>
          <mesh position={[0, 0.0955, 0]} material={m.bucketIn}><cylinderGeometry args={[0.0415, 0.0395, 0.163, 40, 1, true, 2.0, Math.PI * 2 - 1.6]} /></mesh>
          {[2.0, 2.0 + Math.PI * 2 - 1.6].map((a) => <mesh key={a} position={[Math.sin(a) * 0.0425, 0.0955, Math.cos(a) * 0.0425]} rotation-y={a} material={m.cutCore}><boxGeometry args={[0.0028, 0.163, 0.0012]} /></mesh>)}
          <mesh position={[0, 0.0175, 0]} material={m.greyPl}><cylinderGeometry args={[0.042, 0.042, 0.006, 40]} /></mesh>
          <mesh position={[0, 0.177, 0]} rotation-x={Math.PI / 2} material={m.greyPl}><torusGeometry args={[0.043, 0.0025, 6, 40]} /></mesh>
          {/* the pump: inlet cover, motor can with its seams, end cap with terminals, outlet hose and wires */}
          <mesh position={[0.004, 0.034, 0.004]} material={m.blackPl}><cylinderGeometry args={[0.019, 0.019, 0.016, 28]} /></mesh>
          <mesh position={[0.004, 0.095, 0.004]} material={m.steel} castShadow><cylinderGeometry args={[0.0165, 0.0165, 0.106, 28]} /></mesh>
          {[0.06, 0.12].map((y) => <mesh key={y} position={[0.004, y, 0.004]} rotation-x={Math.PI / 2} material={m.zinc}><torusGeometry args={[0.0167, 0.0011, 5, 28]} /></mesh>)}
          <mesh position={[0.004, 0.153, 0.004]} material={m.blackPl}><cylinderGeometry args={[0.012, 0.0168, 0.012, 24]} /></mesh>
          <mesh position={[-0.002, 0.163, 0.01]} material={m.copper}><cylinderGeometry args={[0.0013, 0.0013, 0.01, 6]} /></mesh>
          <mesh position={[0.01, 0.163, 0.01]} material={m.copper}><cylinderGeometry args={[0.0013, 0.0013, 0.01, 6]} /></mesh>
          {[-1, 1].map((sd) => (
            <group key={sd} position={[sd * 0.03, 0, -0.02 * sd]}>
              <mesh position={[0, 0.2, 0]} material={m.steel}><cylinderGeometry args={[0.0025, 0.0025, 0.05, 8]} /></mesh>
              <Spring at={[0, 0.19, 0]} h={0.03} r={0.0052} mat={m.steel} />
            </group>
          ))}
          {/* strainer sock: a woven pillow under the bucket, pushed out to one side, with its stitched seam */}
          <mesh position={[0.03, 0.009, 0.01]} scale={[1.55, 0.2, 1.05]} material={m.sock}><sphereGeometry args={[0.04, 32, 14]} /></mesh>
          <mesh position={[0.03, 0.009, 0.01]} rotation-x={Math.PI / 2} scale={[1.55, 1.05, 1]} material={m.whitePl}><torusGeometry args={[0.04, 0.0014, 5, 48]} /></mesh>
          {/* the sender plate on the bucket front: thick-film card */}
          <mesh position={[-0.026, 0.1, 0.0425]} material={m.blackPl}><boxGeometry args={[0.044, 0.05, 0.006]} /></mesh>
          <mesh position={[-0.026, 0.1, 0.0458]} material={m.cardT}><planeGeometry args={[0.034, 0.04]} /></mesh>
        </group>
        <mesh geometry={pumpHose} material={m.rubber} />
        <mesh geometry={pumpWires} material={m.nylonB} />
        <group position={[pivot[0], pivot[1], pz]}>
          <mesh rotation-x={Math.PI / 2} material={m.steel}><cylinderGeometry args={[0.0045, 0.0045, 0.006, 16]} /></mesh>
          <mesh rotation-z={ang + Math.PI / 2} position={[-Math.cos(ang) * 0.011, -Math.sin(ang) * 0.011, -0.0035]} material={m.bronze}><boxGeometry args={[0.003, 0.022, 0.0008]} /></mesh>
        </group>
        <mesh geometry={floatArm} material={m.steel} />
        {/* the float: a closed-cell block on the wire's end, moulded seam round it */}
        <group position={[floatAt[0] + 0.012, floatAt[1], pz + 0.016]}>
          <mesh rotation-z={Math.PI / 2} scale={[0.75, 1, 1]} material={m.floatMat} castShadow><capsuleGeometry args={[0.012, 0.024, 6, 16]} /></mesh>
          <mesh rotation-y={Math.PI / 2} scale={[0.75, 1, 1]} material={m.floatMat}><torusGeometry args={[0.0122, 0.0011, 5, 24]} /></mesh>
        </group>

        {/* the petrol */}
        {liquid?.bodies.map((g, i) => <mesh key={i} geometry={g} material={m.liquid} renderOrder={2} />)}
        {surfaces.map((g, i) => <mesh key={i} geometry={g} material={m.surface} renderOrder={3} />)}
        {/* the vapour */}
        {hazeGeo && vis(vapour) && <mesh geometry={hazeGeo.g} material={m.haze} renderOrder={4} />}
        {hazeGeo?.low && vis(vapour) && <mesh geometry={hazeGeo.low} material={m.hazeLow} renderOrder={4} />}
        {meniscus.map((g, i) => <mesh key={i} geometry={g} material={m.meniscus} renderOrder={3} />)}
        {vis(vapour) && wisps.map((w, i) => {
          const p = inVapour(w.u, w.v, w.w, [0.018 * Math.sin(t * w.sp + w.ph), 0.008 * Math.sin(t * w.sp * 1.3 + w.ph * 2)]);
          if (!p) return null;
          const mat = wispMats[i]!;
          mat.opacity = 0.75 * clamp01(vapour);
          mat.rotation = w.rot + t * 0.25 * (i % 2 ? 1 : -1);
          return <sprite key={i} position={p} scale={[w.s, w.s * 0.7, 1]} material={mat} renderOrder={5} />;
        })}
        {vis(air) && specks.slice(0, Math.ceil(clamp01(air) * specks.length)).map((sp, i) => {
          const p = inVapour(sp.u, sp.v, sp.w, [0.01 * Math.sin(t * 0.7 + sp.ph), 0.006 * Math.sin(t * 1.1 + sp.ph)]);
          if (!p) return null;
          return (
            <group key={i} position={p}>
              <mesh material={m.air} renderOrder={7}><sphereGeometry args={[0.0021, 10, 8]} /></mesh>
            </group>
          );
        })}

        {/* the bullet hole: stress-whitened ring, dark hole, petals bent in */}
        {vis(punch) && (
          <group position={[hx + 0.0004, hy - LIFT, hz]} rotation-y={Math.PI / 2}>
            <mesh material={m.stress} scale={punch}><circleGeometry args={[0.012, 28]} /></mesh>
            <mesh position={[0, 0, 0.0003]} material={m.hole} scale={punch} geometry={ragged}></mesh>
            <mesh position={[0, 0, -WALL / 2]} rotation-x={Math.PI / 2} scale={punch} material={m.hole}><cylinderGeometry args={[0.0049, 0.0049, WALL + 0.002, 16, 1, true]} /></mesh>
            {Array.from({ length: 7 }, (_, k) => {
              const a = (k / 7) * Math.PI * 2 + random(`fl${k}`) * 0.7, r = 0.0058 + random(`fr${k}`) * 0.002;
              return (
                <mesh key={k} position={[Math.cos(a) * r * punch, Math.sin(a) * r * punch, 0.0006]} rotation-z={a + Math.PI / 2} scale={[1, 1, 0.35]} material={m.lip}>
                  <coneGeometry args={[(0.0012 + random(`fw${k}`) * 0.0014) * punch, (0.0025 + random(`fs${k}`) * 0.003) * punch, 3]} />
                </mesh>
              );
            })}
          </group>
        )}
        {vis(punch) && (
          <group position={[hx - WALL - 0.0004, hy - LIFT, hz]} rotation-y={-Math.PI / 2}>
            <mesh material={m.hole} scale={punch}><circleGeometry args={[0.0062, 20]} /></mesh>
            {[0, 1, 2, 3, 4].map((k) => (
              <mesh key={k} position={[Math.cos(k * 1.26) * 0.006 * punch, Math.sin(k * 1.26) * 0.006 * punch, 0.003]} rotation-z={k * 1.26 - Math.PI / 2} rotation-x={-0.9} material={m.shellIn}>
                <coneGeometry args={[0.003 * punch, 0.008 * punch, 3]} />
              </mesh>
            ))}
          </group>
        )}
        {jetGeo && <mesh geometry={jetGeo} material={m.jet} renderOrder={3} />}
        {rivulet && <mesh geometry={rivulet} material={m.jet} renderOrder={3} />}
        {drops.map((d, i) => <mesh key={i} position={d.p} material={m.jet} renderOrder={3}><sphereGeometry args={[d.r, 10, 8]} /></mesh>)}
        {puddle && (
          <group position={[puddle.cx, -LIFT + 0.0007, hz]} rotation-x={-Math.PI / 2}>
            <mesh material={m.wet} position={[-0.01, 0, -0.0002]}><planeGeometry args={[puddle.size * 1.3, puddle.size]} /></mesh>
            <mesh geometry={puddle.g} material={m.puddle} />
            <mesh geometry={puddle.rim} material={m.meniscus} />
          </group>
        )}
      </group>
    </group>
  );
};

/** a baffle with its flow holes rimmed, its top edge rolled and weld beads where it joins the wall and floor */
const Baffle: React.FC<{ b: { g: THREE.BufferGeometry; x: number; y0: number; top: number; z0: number; z1: number }; mat: THREE.Material }> = ({ b, mat }) => {
  const holes: [number, number, number][] = [[0.12, 0.62, 0.022], [0, 0.55, 0.028], [-0.12, 0.62, 0.022]];
  const floor: [number, number][] = [[b.z0, -0.11], [-0.05, 0.05], [0.11, b.z1]];
  return (
    <group>
      <mesh geometry={b.g} material={mat} castShadow receiveShadow />
      {holes.map(([z, hy, r], i) => (
        <mesh key={i} position={[b.x, b.y0 + (b.top - b.y0) * hy, z]} rotation-y={Math.PI / 2} material={mat}><torusGeometry args={[r + 0.0012, 0.0022, 8, 36]} /></mesh>
      ))}
      <mesh position={[b.x, b.top - 0.001, (b.z0 + b.z1) / 2]} rotation-x={Math.PI / 2} material={mat}><cylinderGeometry args={[0.003, 0.003, b.z1 - b.z0 - 0.04, 10]} /></mesh>
      <mesh position={[b.x, (b.y0 + b.top) / 2, b.z0 + 0.0025]} material={mat}><cylinderGeometry args={[0.0032, 0.0032, b.top - b.y0, 8]} /></mesh>
      {floor.map(([za, zb2], i) => (
        <mesh key={i} position={[b.x, b.y0 + 0.002, (za + zb2) / 2]} rotation-x={Math.PI / 2} material={mat}><cylinderGeometry args={[0.003, 0.003, Math.abs(zb2 - za), 8]} /></mesh>
      ))}
    </group>
  );
};

/** the steel lock ring over the module flange: a flat ring with eight cam lugs and tool notches */
const LockRing: React.FC<{ mat: THREE.Material }> = ({ mat }) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape();
    const N = 12, R0 = 0.076, R1 = 0.085;
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      const k = ((a / (Math.PI * 2)) * N) % 1;
      const r = k < 0.3 ? R1 : k > 0.6 && k < 0.72 ? R0 - 0.005 : R0;
      if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.061, 0, Math.PI * 2, true); sh.holes.push(hole);
    const e = new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 48 });
    e.rotateX(-Math.PI / 2);
    return e;
  }, []);
  return <mesh geometry={g} position={[0, 0.012, 0]} material={mat} castShadow />;
};

/** a coil spring standing on `at`, `h` tall */
const Spring: React.FC<{ at: V3; h: number; r: number; mat: THREE.Material }> = ({ at, h, r, mat }) => {
  const g = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const turns = 7;
    for (let i = 0; i <= turns * 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, (i / (turns * 16)) * h - h / 2, Math.sin(a) * r)); }
    return tubeAlong(pts, () => 0.0008, 6);
  }, [h, r]);
  return <mesh geometry={g} position={at} material={mat} />;
};

export default {};
