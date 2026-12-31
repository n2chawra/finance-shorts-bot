// One pontoon ("peepa") of the Kumbh / Magh Mela floating bridges at Prayagraj, made for v-20261231-71, in metres,
// standing in a block of brown Ganga water whose bed is y = 0 and whose surface is y = PEEPA.waterline. The drum lies
// along x (the river flows toward -x, so +x is the upstream nose): a closed hollow steel hull 9.7 m long and 1.8 m
// across, rolled plates with welded circumferential and longitudinal seams and two riveted butt straps, the ends drawn in
// like a boat's (the top stays level, the bottom sweeps up into a rounded nose), dark paint with rust streaks, scuffed
// on top where crews walk and stained with silt below the waterline. On top: two bolted manhole lids (one a
// compartment) on raised coamings with rubber gaskets and handles, four lifting lugs on doubler plates, the girder
// saddle over the bulkhead (webs shaped to the hull, bearing plate, cheek plates with bolts, a timber packing block and
// a stub of the cross girder it carries), a pair of mooring bitts; at the upstream nose an anchor eye plate, a bow
// shackle with its pin and nut, the wire rope's thimble and ferrule, and the rope running down to a concrete sinker on
// the bed. Inside: T-section ring frames, side stringers, and the watertight bulkhead with its stiffeners.
//
// Props: `t` seconds (a slow heave); `cut` 0..1 slides a section plane from in front of the drum to its middle (z = 0),
// cutting the hull, its frames, the saddle and the girder (red section faces) and the water in front of it, so the dry
// hollow inside and the hull under the water show; `sink` 0..1 lowers it deeper (a loaded bridge); `flood` 0..1 a what-if:
// the downstream compartment (x < 0) takes water through a hole below the waterline, its level rises to the river's,
// the drum settles and tips down at that end, and the bulkhead keeps the other compartment dry; `water` false drops the
// river block. Pure function of its props: no clocks, no random, no figures or words.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { random } from "remotion";
import type { V3 } from "./stage";
import { canvasTexture } from "../textures";
import { finish, concrete } from "../materials";
import { BevelGeometry, bevelExtrude } from "../Bevel";
import { riverMaterial, Inrush } from "./nature";

const TAU = Math.PI * 2;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const rr = (k: string, i: number) => random(`peepa|${k}|${i}`);

// ---- the hull's shape ------------------------------------------------------------------------------------------------
const R = 0.9;        // radius of the parallel middle body
const WALL = 0.03;    // plate as drawn (a little thicker than the real 6-8 mm so its section reads)
const A = 3.5;        // half-length of the parallel body
const B = 4.55;       // where the taper ends and the rounded nose begins
const R1 = 0.36;      // radius at the nose
const CAP = 0.32;     // length of the rounded nose
const TIP = B + CAP;  // half-length overall (9.74 m)
const WL = 1.55;      // the river's surface above the bed
const DRAFT = 0.6;    // a third of the height under water, at rest
const BH = 0.0125;    // half-thickness of the bulkhead
const X0 = -5.7, X1 = 6.9, Z0 = -2.6, ZF = 2.6;  // the water block

/** radius of the hull at station x */
export function peepaRadius(x: number): number {
  const a = Math.abs(x);
  if (a <= A) return R;
  if (a <= B) { const u = (a - A) / (B - A); return R + (R1 - R) * (1 - Math.cos(Math.PI * u)) / 2; }
  const v = Math.min(1, (a - B) / CAP);
  return R1 * Math.sqrt(Math.max(0, 1 - v * v));
}
/** height of the section's centre: the top stays level, the bottom sweeps up toward the ends */
const yc = (x: number) => R - Math.max(peepaRadius(x), R1);
/** the hull's outer surface height at (x, z) on top */
const topY = (x: number, z: number) => { const r = peepaRadius(x); return yc(x) + Math.sqrt(Math.max(0, r * r - z * z)); };

export const PEEPA = {
  /** length (x), height (y), depth (z) of the model with its water block, standing on y = 0 */
  size: [X1 - X0, 3.5, ZF - Z0] as V3,
  centre: [(X0 + X1) / 2, 0, 0] as V3,
  length: 2 * TIP,
  radius: R,
  waterline: WL,
};

/** stations along the hull: dense in the ends, where it bends */
const STATIONS: number[] = (() => {
  const s: number[] = [];
  for (let i = 0; i <= 14; i++) s.push(B + CAP * Math.sin((i / 14) * (Math.PI / 2)));       // nose
  for (let i = 1; i < 20; i++) s.push(A + (B - A) * (i / 20));                                // taper
  for (let i = 0; i <= 28; i++) s.push((A * i) / 28);                                          // parallel body
  const half = [...new Set(s.map((x) => +x.toFixed(5)))].sort((a, b) => a - b);
  return [...half.filter((x) => x > 0).map((x) => -x).reverse(), ...half];
})();

/** a lofted shell round the hull's axis, `off` metres inside (or outside, negative) the outer skin, between angles th0..th1
 * (0 = top, then toward +z), uv: u along the length, v round it */
function shellGeo(xs: number[], off: number, th0 = 0, th1 = TAU, nth = 96): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  xs.forEach((x) => {
    const r = Math.max(0, peepaRadius(x) - off), c = yc(x);
    for (let j = 0; j <= nth; j++) {
      const th = th0 + ((th1 - th0) * j) / nth;
      pos.push(x, c + r * Math.cos(th), r * Math.sin(th));
      uv.push((x + TIP) / (2 * TIP), th / TAU);
    }
  });
  const w = nth + 1;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nth; j++) {
    const a = i * w + j, b = a + w;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** the y-intervals (from the section centre) of an annulus a..b met by the plane z = zc */
function band(a: number, b: number, zc: number): [number, number][] {
  const z = Math.abs(zc);
  if (z >= b) return [];
  const sb = Math.sqrt(b * b - z * z);
  if (z >= a) return [[0, sb], [-sb, 0]];
  const sa = Math.sqrt(a * a - z * z);
  return [[sa, sb], [-sb, -sa]];
}

// ---- the fittings, in hull coordinates -------------------------------------------------------------------------------
type Box = { x: [number, number]; y: [number, number]; z: [number, number]; m: "saddle" | "girder" | "timber" };
const SADDLE_TOP = R + 0.2;
const BOXES: Box[] = [
  { x: [-0.43, 0.43], y: [SADDLE_TOP, SADDLE_TOP + 0.025], z: [-0.64, 0.64], m: "saddle" },                 // bearing plate
  { x: [-0.21, -0.19], y: [SADDLE_TOP + 0.025, SADDLE_TOP + 0.17], z: [-0.6, 0.6], m: "saddle" },            // cheeks
  { x: [0.19, 0.21], y: [SADDLE_TOP + 0.025, SADDLE_TOP + 0.17], z: [-0.6, 0.6], m: "saddle" },
  { x: [-0.175, 0.175], y: [SADDLE_TOP + 0.025, SADDLE_TOP + 0.105], z: [-0.58, 0.58], m: "timber" },        // packing
  { x: [-0.15, 0.15], y: [SADDLE_TOP + 0.105, SADDLE_TOP + 0.125], z: [-1.2, 1.2], m: "girder" },            // girder: bottom flange
  { x: [-0.008, 0.008], y: [SADDLE_TOP + 0.125, SADDLE_TOP + 0.455], z: [-1.2, 1.2], m: "girder" },          // web
  { x: [-0.15, 0.15], y: [SADDLE_TOP + 0.455, SADDLE_TOP + 0.475], z: [-1.2, 1.2], m: "girder" },            // top flange
];
const WEBS = [-0.33, 0, 0.33];        // saddle webs (y-z plates shaped to the hull)
const WEB_T = 0.02, WEB_Z = 0.6;
const RINGS = [0.7, 1.4, 2.1, 2.8, 3.4, 3.95, 4.35].flatMap((x) => [-x, x]);
const SEAMS = [2.8, 3.5, 4.1, B].flatMap((x) => [-x, x]);           // welded circumferential seams
const STRAPS = [-1.4, 1.4, 0];                                         // riveted butt straps (and the bulkhead's)
const LONG_SEAMS: { x: [number, number]; th: number }[] = [
  { x: [0.08, 1.33], th: 1.2 }, { x: [1.47, 2.8], th: TAU - 1.05 }, { x: [2.8, 3.5], th: 1.5 },
  { x: [-1.33, -0.08], th: TAU - 1.3 }, { x: [-2.8, -1.47], th: 1.0 }, { x: [-3.5, -2.8], th: TAU - 1.55 },
];
const MANHOLES = [-3.12, 3.12].map((x) => ({ x, z: -0.37 }));
const LUGS = [-2.45, 2.45].flatMap((x) => [-0.42, 0.42].map((z) => ({ x, z })));
const HOLE = { x: -2.6, th: TAU - 2.12 };                             // the what-if hole, far side, below the waterline
const EYE_C: [number, number] = [5.0, 0.3];                           // centre of the anchor eye's hole

// ---- textures --------------------------------------------------------------------------------------------------------
/** outer paint: u along the drum, v round it from the top (0) via the near side (0.25) to the keel (0.5) */
function hullTex() {
  return canvasTexture("peepaHull", 2048, 1024, (g) => {
    const W = 2048, H = 1024;
    g.fillStyle = "#2b2d2f"; g.fillRect(0, 0, W, H);
    // plates a slightly different shade each (repainted at different times)
    const cuts = [-TIP, -B, -4.1, -3.5, -2.8, -1.4, 0, 1.4, 2.8, 3.5, 4.1, B, TIP].map((x) => ((x + TIP) / (2 * TIP)) * W);
    for (let i = 0; i < cuts.length - 1; i++) {
      const k = rr("plate", i);
      g.fillStyle = k > 0.5 ? `rgba(255,255,255,${0.02 + 0.03 * k})` : `rgba(0,0,0,${0.08 * (1 - k)})`;
      g.fillRect(cuts[i]!, 0, cuts[i + 1]! - cuts[i]!, H);
    }
    // soft cloudy paint
    for (let i = 0; i < 260; i++) {
      const x = rr("mx", i) * W, y = rr("my", i) * H, r = 20 + rr("mr", i) * 90;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      const c = rr("mc", i) > 0.5 ? "255,255,255" : "0,0,0";
      grd.addColorStop(0, `rgba(${c},0.05)`); grd.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grd; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // rust streaks running down both sides from the top seams and fittings
    for (let i = 0; i < 150; i++) {
      const x = rr("rx", i) * W, near = rr("rs", i) > 0.5, v0 = 0.02 + rr("rv", i) * 0.13, len = (0.05 + rr("rl", i) * 0.17) * H;
      const y0 = (near ? v0 : 1 - v0) * H, dir = near ? 1 : -1;
      const grd = g.createLinearGradient(0, y0, 0, y0 + dir * len);
      const a = 0.35 + 0.45 * rr("ra", i);
      grd.addColorStop(0, `rgba(128,60,24,${a})`); grd.addColorStop(0.6, `rgba(104,50,22,${a * 0.5})`); grd.addColorStop(1, "rgba(100,48,20,0)");
      g.fillStyle = grd;
      const w = 2 + rr("rw", i) * 6;
      g.fillRect(x, Math.min(y0, y0 + dir * len), w, len);
    }
    // rust blooms where paint has failed: at the waterline, on the seams, round the fittings
    for (let i = 0; i < 160; i++) {
      const band = rr("bb", i);
      const v = band < 0.4 ? 0.28 + 0.04 * rr("bv", i) : band < 0.8 ? 0.68 + 0.04 * rr("bv", i) : rr("bv", i);
      const x = rr("bx", i) * W, y = v * H, r = 3 + rr("br", i) * 16;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, "rgba(150,72,28,0.9)"); grd.addColorStop(0.6, "rgba(112,52,22,0.6)"); grd.addColorStop(1, "rgba(90,44,20,0)");
      g.fillStyle = grd; g.beginPath(); g.ellipse(x, y, r * 1.4, r, rr("bt", i) * 3, 0, TAU); g.fill();
    }
    // scuffed top where crews walk and girders were dragged: grey worn paint and bare scratches along the drum
    for (let i = 0; i < 420; i++) {
      const top = rr("sv", i) * 0.16 - 0.08, y = ((top + 1) % 1) * H, x = rr("sx", i) * W, len = 20 + rr("sl", i) * 140;
      g.strokeStyle = rr("sc", i) > 0.7 ? "rgba(150,146,138,0.5)" : "rgba(88,84,78,0.45)";
      g.lineWidth = 1 + rr("sw", i) * 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (rr("sd", i) - 0.5) * 8); g.stroke();
    }
  });
}
/** inside: grey zinc primer, condensation runs from the roof, rust blooms and a bilge stain along the keel */
function insideTex() {
  return canvasTexture("peepaInside", 1024, 512, (g) => {
    const W = 1024, H = 512;
    g.fillStyle = "#7a7064"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) {
      const x = rr("ix", i) * W, y = rr("iy", i) * H, r = 14 + rr("ir", i) * 50;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      const c = rr("ic", i) > 0.5 ? "255,255,255" : "0,0,0";
      grd.addColorStop(0, `rgba(${c},0.06)`); grd.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grd; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 120; i++) {
      const x = rr("cx", i) * W, near = rr("cs", i) > 0.5, y0 = (near ? 0.04 : 0.96) * H, len = (0.1 + rr("cl", i) * 0.3) * H, dir = near ? 1 : -1;
      const grd = g.createLinearGradient(0, y0, 0, y0 + dir * len);
      grd.addColorStop(0, "rgba(120,70,40,0.45)"); grd.addColorStop(1, "rgba(120,70,40,0)");
      g.fillStyle = grd; g.fillRect(x, Math.min(y0, y0 + dir * len), 1.5 + rr("cw", i) * 2.5, len);
    }
    const bil = g.createLinearGradient(0, 0.38 * H, 0, 0.62 * H);
    bil.addColorStop(0, "rgba(90,58,34,0)"); bil.addColorStop(0.5, "rgba(84,52,30,0.75)"); bil.addColorStop(1, "rgba(90,58,34,0)");
    g.fillStyle = bil; g.fillRect(0, 0.38 * H, W, 0.24 * H);
    for (let i = 0; i < 220; i++) {
      const x = rr("jx", i) * W, y = (0.3 + 0.4 * rr("jy", i)) * H, r = 1 + rr("jr", i) * 3.5;
      g.fillStyle = rr("jc", i) > 0.5 ? "rgba(130,66,30,0.4)" : "rgba(96,50,24,0.35)";
      g.beginPath(); g.ellipse(x, y, r * (1 + 3 * rr("je", i)), r, rr("jt", i) * 3, 0, TAU); g.fill();
    }
  });
}
/** sawn sal timber: end-grain-free side faces with long grain and a few checks */
function timberTex() {
  return canvasTexture("peepaTimber", 512, 256, (g) => {
    g.fillStyle = "#6a4a2e"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 90; i++) {
      const y = rr("ty", i) * 256;
      g.strokeStyle = rr("tc", i) > 0.5 ? "rgba(40,24,12,0.35)" : "rgba(150,110,70,0.25)";
      g.lineWidth = 1 + rr("tw", i) * 2.5;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3);
      g.stroke();
    }
    for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(20,12,6,0.6)"; g.fillRect(rr("kx", i) * 480, rr("ky", i) * 250, 30 + rr("kl", i) * 60, 2); }
  });
}
/** wire rope: strands laid on a helix */
function ropeTex() {
  const t = canvasTexture("peepaRope", 128, 64, (g) => {
    g.fillStyle = "#4d4b47"; g.fillRect(0, 0, 128, 64);
    for (let i = -4; i < 12; i++) {
      const grd = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0);
      grd.addColorStop(0, "#2c2a27"); grd.addColorStop(0.5, "#8a867e"); grd.addColorStop(1, "#2c2a27");
      g.fillStyle = grd;
      g.beginPath(); g.moveTo(i * 16, 64); g.lineTo(i * 16 + 32, 0); g.lineTo(i * 16 + 48, 0); g.lineTo(i * 16 + 16, 64); g.closePath(); g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(70, 1);
  return t;
}

// ---- geometry made once ----------------------------------------------------------------------------------------------
type Geos = ReturnType<typeof makeGeos>;
let geos: Geos | null = null;
function makeGeos() {
  const outer = shellGeo(STATIONS, 0);
  {
    // silt film below the long-term waterline (level, whatever the hull's shape), a pale tide mark, splashes above it
    const p = outer.attributes.position!, col = new Float32Array(p.count * 3), wl = DRAFT - R;
    const silt = new THREE.Color(2.3, 2.0, 1.05), tide = new THREE.Color(5.2, 4.4, 3.0), one = new THREE.Color(1, 1, 1), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const j = wl + 0.025 * Math.sin(x * 3.1 + z) + 0.012 * Math.sin(x * 11.0);
      const under = sm(j + 0.03, j - 0.05, y), mark = Math.exp(-(((y - j - 0.035) / 0.03) ** 2));
      const deep = sm(j - 0.1, -R, y);
      c.copy(one).lerp(silt, under * (0.75 + 0.25 * Math.sin(x * 1.7 + z * 2.3))).multiplyScalar(1 - 0.35 * deep).lerp(tide, mark * 0.7);
      col.set([c.r, c.g, c.b], i * 3);
    }
    outer.setAttribute("color", new THREE.BufferAttribute(col, 3));
  }
  const inner = shellGeo(STATIONS, WALL);
  // T-section ring frames: web 108 mm deep, face flat 70 mm, revolved round the drum's axis
  const rings = RINGS.map((x) => {
    const ro = peepaRadius(x) - WALL + 0.004, rw = ro - 0.108, rf = ro - 0.12;
    const p = [[ro, -0.008], [rw, -0.008], [rw, -0.035], [rf, -0.035], [rf, 0.035], [rw, 0.035], [rw, 0.008], [ro, 0.008], [ro, -0.008]]
      .map(([a, b]) => new THREE.Vector2(a, b));
    const g = new THREE.LatheGeometry(p, 72).rotateZ(-Math.PI / 2);
    g.translate(x, yc(x), 0);
    return g;
  });
  const bulkhead = new THREE.CylinderGeometry(R - WALL + 0.004, R - WALL + 0.004, 2 * BH, 64).rotateZ(Math.PI / 2);
  // weld beads: a rounded cord on every circumferential seam
  const seams = SEAMS.map((x) => new THREE.TorusGeometry(peepaRadius(x) - 0.001, 0.008, 6, 128).rotateY(Math.PI / 2).translate(x, yc(x), 0));
  // butt straps: a band of plate round the drum
  const straps = STRAPS.map((x) => new THREE.CylinderGeometry(R + 0.007, R + 0.007, 0.16, 96, 1, true).rotateZ(Math.PI / 2).translate(x, 0, 0));
  // the saddle's webs, shaped to the hull underneath
  const webShape = new THREE.Shape();
  webShape.moveTo(-WEB_Z, Math.sqrt(R * R - WEB_Z * WEB_Z) - 0.01);
  for (let i = 0; i <= 24; i++) { const z = -WEB_Z + (2 * WEB_Z * i) / 24; webShape.lineTo(z, Math.sqrt(R * R - z * z) - 0.01); }
  webShape.lineTo(WEB_Z, SADDLE_TOP); webShape.lineTo(-WEB_Z, SADDLE_TOP); webShape.closePath();
  const hole = new THREE.Path(); hole.absellipse(0, SADDLE_TOP - 0.075, 0.12, 0.05, 0, TAU, false); webShape.holes.push(hole);
  const web = bevelExtrude(webShape, WEB_T, 0.003).rotateY(Math.PI / 2);
  // the doubler under the saddle: a curved plate on the hull
  const doubler = shellGeo([-0.48, -0.24, 0, 0.24, 0.48], -0.008, TAU - 0.78, TAU + 0.78, 40);
  const doublerLug = shellGeo([-0.16, 0, 0.16], -0.006, -0.16, 0.16, 8);
  // a lifting lug: a rounded plate with its hole
  const lugShape = new THREE.Shape();
  lugShape.moveTo(-0.11, 0); lugShape.lineTo(0.11, 0); lugShape.lineTo(0.09, 0.12); lugShape.absarc(0, 0.12, 0.09, 0, Math.PI, false); lugShape.lineTo(-0.11, 0);
  const lh = new THREE.Path(); lh.absarc(0, 0.12, 0.04, 0, TAU, true); lugShape.holes.push(lh);
  const lug = bevelExtrude(lugShape, 0.03, 0.004);
  // the anchor eye at the nose: a tab welded to the stem with its hole
  const eye = new THREE.Shape();
  eye.moveTo(4.5, 0.15); eye.lineTo(4.86, 0.6); eye.lineTo(EYE_C[0] + 0.03, EYE_C[1] + 0.12);
  eye.absarc(EYE_C[0], EYE_C[1], 0.12, 1.3, -1.6, true); eye.lineTo(4.5, 0.15);
  const eh = new THREE.Path(); eh.absarc(EYE_C[0], EYE_C[1], 0.045, 0, TAU, true); eye.holes.push(eh);
  const eyeGeo = bevelExtrude(eye, 0.05, 0.006);
  // a manhole lid: a flat disc with a rounded rim and a slight crown
  const lidP: THREE.Vector2[] = [new THREE.Vector2(0, 0.03)];
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); lidP.push(new THREE.Vector2(0.33 + 0.012 * Math.sin(a), 0.024 - 0.012 + 0.012 * Math.cos(a))); }
  lidP.push(new THREE.Vector2(0.345, 0), new THREE.Vector2(0, 0));
  const lid = new THREE.LatheGeometry(lidP.map((p, i) => (i === 0 ? p : p)), 64);
  const rivet = new THREE.SphereGeometry(0.014, 8, 4, 0, TAU, 0, Math.PI / 2);
  const hex = new THREE.CylinderGeometry(0.019, 0.019, 0.016, 6);
  const washer = new THREE.CylinderGeometry(0.026, 0.026, 0.004, 16);
  return { outer, inner, rings, bulkhead, seams, straps, web, doubler, doublerLug, lug, eyeGeo, lid, rivet, hex, washer };
}

// ---- helpers ---------------------------------------------------------------------------------------------------------
/** quads in the plane z = zc (facing +z) */
class Faces {
  pos: number[] = [];
  quad(x0: number, x1: number, y0: number, y1: number, z: number) { this.quad4([x0, y0], [x1, y0], [x1, y1], [x0, y1], z); }
  quad4(a: [number, number], b: [number, number], c: [number, number], d: [number, number], z: number) {
    this.pos.push(a[0], a[1], z, b[0], b[1], z, c[0], c[1], z, a[0], a[1], z, c[0], c[1], z, d[0], d[1], z);
  }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    const n = new Float32Array(this.pos.length); for (let i = 2; i < n.length; i += 3) n[i] = 1;
    g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
    return g;
  }
}

/** the red section faces of everything the plane z = zc cuts (hull coordinates) */
function sectionGeo(zc: number): THREE.BufferGeometry {
  const f = new Faces(), z = zc + 0.002;
  // hull plate: strips between stations, top and bottom
  for (let i = 0; i < STATIONS.length - 1; i++) {
    const xa = STATIONS[i]!, xb = STATIONS[i + 1]!;
    const ba = band(Math.max(0, peepaRadius(xa) - WALL), peepaRadius(xa), zc), bb = band(Math.max(0, peepaRadius(xb) - WALL), peepaRadius(xb), zc);
    if (!ba.length && !bb.length) continue;
    const ca = yc(xa), cb = yc(xb);
    for (let k = 0; k < 2; k++) {
      const ia = ba[k] ?? [0, 0], ib = bb[k] ?? [0, 0];
      f.quad4([xa, ca + ia[0]], [xb, cb + ib[0]], [xb, cb + ib[1]], [xa, ca + ia[1]], z);
    }
  }
  // ring frames: web and face flat
  for (const x of RINGS) {
    const ro = peepaRadius(x) - WALL + 0.004, rw = ro - 0.108, rf = ro - 0.12, c = yc(x);
    for (const [a, b] of band(rw, ro, zc)) f.quad(x - 0.008, x + 0.008, c + a, c + b, z);
    for (const [a, b] of band(rf, rw, zc)) f.quad(x - 0.035, x + 0.035, c + a, c + b, z);
  }
  // the bulkhead
  for (const [a, b] of band(0, R - WALL + 0.004, zc)) f.quad(-BH, BH, a, b, z);
  // the butt straps
  for (const x of STRAPS) for (const [a, b] of band(R, R + 0.007, zc)) f.quad(x - 0.08, x + 0.08, a, b, z);
  // the saddle and the girder
  if (Math.abs(zc) < WEB_Z) for (const x of WEBS) f.quad(x - WEB_T / 2, x + WEB_T / 2, Math.sqrt(R * R - zc * zc) - 0.01, SADDLE_TOP, z);
  for (const b of BOXES) if (b.z[0] < zc && zc < b.z[1]) f.quad(b.x[0], b.x[1], b.y[0], b.y[1], z + (b.m === "timber" ? 0.001 : 0));
  return f.geo();
}

/** the water in the flooded compartment (x < 0) below the level yl(x) (hull coordinates): its body and its section */
function floodGeo(level: (x: number) => number, zc: number): { body: THREE.BufferGeometry; face: THREE.BufferGeometry } | null {
  const xs = [...STATIONS.filter((x) => x < -BH - 0.002), -BH - 0.002];
  const NA = 28, NC = 10, loop: number[][] = [];
  let any = false;
  for (const x of xs) {
    const ri = Math.max(0.001, peepaRadius(x) - WALL - 0.002), c = yc(x), yl = level(x);
    const pts: number[] = [];
    if (yl <= c - ri + 0.003) {
      for (let j = 0; j < NA + NC; j++) pts.push(x, c - ri, 0);
    } else {
      any = true;
      const k = Math.max(-1, Math.min(1, (yl - c) / ri)), t0 = Math.acos(k);
      for (let j = 0; j <= NA; j++) { const th = t0 + ((TAU - 2 * t0) * j) / NA; pts.push(x, c + ri * Math.cos(th), ri * Math.sin(th)); }
      const yT = c + ri * Math.cos(t0), zT = ri * Math.sin(t0);
      for (let j = 1; j < NC; j++) pts.push(x, yT, -zT + (2 * zT * j) / NC);
    }
    loop.push(pts);
  }
  if (!any) return null;
  const pos = loop.flat(), idx: number[] = [], w = NA + NC;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < w; j++) {
    const a = i * w + j, b = i * w + ((j + 1) % w), c2 = a + w, d = b + w;
    idx.push(a, b, c2, c2, b, d);
  }
  // the end at the bulkhead: a fan
  const last = (xs.length - 1) * w;
  for (let j = 1; j < w - 1; j++) idx.push(last, last + j, last + j + 1);
  const body = new THREE.BufferGeometry();
  body.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  body.setIndex(idx);
  body.computeVertexNormals();
  const f = new Faces(), z = zc + 0.003;
  for (let i = 0; i < xs.length - 1; i++) {
    const seg = (x: number) => {
      const ri = Math.max(0, peepaRadius(x) - WALL - 0.002), c = yc(x);
      if (Math.abs(zc) >= ri) return null;
      const s = Math.sqrt(ri * ri - zc * zc), lo = c - s, hi = Math.min(c + s, level(x));
      return hi > lo ? [lo, hi] as [number, number] : [lo, lo] as [number, number];
    };
    const a = seg(xs[i]!), b = seg(xs[i + 1]!);
    if (a && b) f.quad4([xs[i]!, a[0]], [xs[i + 1]!, b[0]], [xs[i + 1]!, b[1]], [xs[i]!, a[1]], z);
  }
  return { body, face: f.geo() };
}

/** an instanced set of one small part, matrices given */
const Many: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[] }> = ({ geo, mat, mats }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = mats.length;
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, mats.length]} castShadow receiveShadow frustumCulled={false} />;
};
const Y = new THREE.Vector3(0, 1, 0);
/** a matrix that stands a part on point p with its +y along n */
const standOn = (p: V3, n: V3, s = 1, spin = 0) => {
  const q = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(...n).normalize());
  q.multiply(new THREE.Quaternion().setFromAxisAngle(Y, spin));
  return new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(s, s, s));
};

/** the hull's pose for these props: centre height, pitch (+: the x < 0 end down) */
export function peepaPose(t: number, sink: number, flood: number): { cy: number; pitch: number } {
  const draft = DRAFT + 0.45 * cl(sink) + 0.24 * sm(0, 1, flood);
  return { cy: WL - draft + R + 0.018 * Math.sin(t * 1.3) + 0.008 * Math.sin(t * 2.9 + 1), pitch: 0.075 * sm(0, 1, flood) + 0.004 * Math.sin(t * 0.9) };
}
const toWorld = (x: number, y: number, cy: number, p: number): [number, number] => [x * Math.cos(p) - y * Math.sin(p), x * Math.sin(p) + y * Math.cos(p) + cy];
const toLocal = (X: number, Y2: number, cy: number, p: number): [number, number] => { const y = Y2 - cy; return [X * Math.cos(p) + y * Math.sin(p), -X * Math.sin(p) + y * Math.cos(p)]; };

// ---- the river block -------------------------------------------------------------------------------------------------
const RiverBlock: React.FC<{ t: number; cy: number; pitch: number; zw: number }> = ({ t, cy, pitch, zw }) => {
  const surf = useMemo(() => riverMaterial(), []);
  const side = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.72, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide }), []);
  const NX = 150, NB = 30, NF = 10;
  // where the hull meets the surface: its half-width at each x
  const half = (X: number) => {
    const [xl, yl] = toLocal(X, WL, cy, pitch);
    if (Math.abs(xl) >= TIP) return 0;
    const r = peepaRadius(xl), d = yl - yc(xl);
    return r * r > d * d ? Math.sqrt(r * r - d * d) + 0.004 : 0;
  };
  // the hull's lowest line in the plane z = zw (world x, y), for the hole in the front face
  const bottom = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i <= 240; i++) {
      const x = -TIP + (2 * TIP * i) / 240, r = peepaRadius(x);
      if (r <= Math.abs(zw)) continue;
      out.push(toWorld(x, yc(x) - Math.sqrt(r * r - zw * zw), cy, pitch));
    }
    return out.sort((a, b) => a[0] - b[0]);
  }, [cy, pitch, zw]);
  const bottomAt = (X: number) => {
    if (bottom.length < 2 || X < bottom[0]![0] || X > bottom[bottom.length - 1]![0]) return null;
    let i = 1; while (i < bottom.length - 1 && bottom[i]![0] < X) i++;
    const [xa, ya] = bottom[i - 1]!, [xb, yb] = bottom[i]!;
    return ya + ((yb - ya) * (X - xa)) / Math.max(1e-6, xb - xa);
  };
  const geo = useMemo(() => {
    const pos: number[] = [], idx: number[] = [];
    const rows = NB + 1 + NF + 1;
    for (let i = 0; i <= NX; i++) {
      const X = X0 + ((X1 - X0) * i) / NX, w = half(X), zb = Math.min(-w, zw), zf0 = Math.min(Math.max(w, -1e9), zw);
      for (let j = 0; j <= NB; j++) pos.push(X, WL, Z0 + ((zb - Z0) * j) / NB);
      for (let j = 0; j <= NF; j++) pos.push(X, WL, zf0 + ((zw - zf0) * j) / NF);
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < rows - 1; j++) {
      if (j === NB) continue;
      const a = i * rows + j, b = a + rows;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const n = new Float32Array(pos.length); for (let i = 1; i < n.length; i += 3) n[i] = 1;
    g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
    g.setIndex(idx);
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cy, pitch, zw]);
  const sides = useMemo(() => {
    const pos: number[] = [], col: number[] = [];
    const top = new THREE.Color("#6e5a36"), deep = new THREE.Color("#241d12");
    const c = (y: number) => { const k = y / WL; const m = deep.clone().lerp(top, k); col.push(m.r, m.g, m.b); };
    const quad = (a: V3, b: V3, cc: V3, d: V3) => { for (const p of [a, b, cc, a, cc, d]) { pos.push(...p); c(p[1]); } };
    // the front face, open where the hull is
    for (let i = 0; i < NX; i++) {
      const xa = X0 + ((X1 - X0) * i) / NX, xb = X0 + ((X1 - X0) * (i + 1)) / NX;
      const ta = Math.min(WL, bottomAt(xa) ?? WL), tb = Math.min(WL, bottomAt(xb) ?? WL);
      quad([xa, 0, zw], [xb, 0, zw], [xb, tb, zw], [xa, ta, zw]);
    }
    quad([X1, 0, Z0], [X0, 0, Z0], [X0, WL, Z0], [X1, WL, Z0]);
    quad([X0, 0, Z0], [X0, 0, zw], [X0, WL, zw], [X0, WL, Z0]);
    quad([X1, 0, zw], [X1, 0, Z0], [X1, WL, Z0], [X1, WL, zw]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bottom, zw]);
  useLayoutEffect(() => () => { geo.dispose(); }, [geo]);
  useLayoutEffect(() => () => { sides.dispose(); }, [sides]);
  const u = surf.userData.u as Record<string, THREE.IUniform>;
  u.uRvT!.value = t; u.uRvWave!.value = 0.05; u.uRvScale!.value = 2.6; u.uRvFoam!.value = 0.12;
  (u.uRvFlow!.value as THREE.Vector2).set(-1.4, 0);
  const nose = toWorld(TIP, yc(TIP), cy, pitch);
  (u.uRvBreak!.value as THREE.Vector3[])[0]!.set(nose[0] - 0.2, 0, 0.55);
  u.uRvN!.value = 1;
  surf.color.set("#3c3020");
  (u.uRvShallow!.value as THREE.Color).set("#6f5a39");
  (u.uRvSpray!.value as THREE.Color).set("#d4c3a4");
  return (
    <group>
      <mesh geometry={geo} material={surf} receiveShadow frustumCulled={false} />
      <mesh geometry={sides} material={side} renderOrder={2} />
      {/* the bed: silt with a low ripple, a little darker than the bank */}
      <mesh position={[(X0 + X1) / 2, 0.01, (Z0 + ZF) / 2]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[X1 - X0, ZF - Z0]} />
        <meshStandardMaterial color="#6f604a" roughness={1} />
      </mesh>
    </group>
  );
};

// ---- the pontoon -----------------------------------------------------------------------------------------------------
export type PeepaProps = { t?: number; cut?: number; sink?: number; flood?: number; water?: boolean; at?: V3 };

export const Peepa: React.FC<PeepaProps> = ({ t = 0, cut = 0, sink = 0, flood = 0, water = true, at = [0, 0, 0] }) => {
  const G = (geos ??= makeGeos());
  const hull = useRef<THREE.Group>(null);
  const s = sm(0, 0.8, cut);
  const zc = 1.3 * (1 - s);                                    // the section plane (keep z <= zc)
  const zw = zc + (ZF - zc) * (1 - sm(0, 0.3, cut));           // the water's cut face
  const { cy, pitch } = peepaPose(t, sink, flood);
  const fl = cl(flood);

  // the clip plane, in hull coordinates, carried into the world before each render
  const local = useMemo(() => new THREE.Plane(), []);
  const world = useMemo(() => new THREE.Plane(), []);
  local.set(new THREE.Vector3(0, 0, -1), zc);
  const place = (m: THREE.Matrix4) => world.copy(local).applyMatrix4(m);
  place(new THREE.Matrix4().compose(new THREE.Vector3(at[0], at[1] + cy, at[2]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), pitch), new THREE.Vector3(1, 1, 1)));
  useFrame(() => { const g = hull.current; if (!g) return; g.updateWorldMatrix(true, false); place(g.matrixWorld); }, -1);
  useLayoutEffect(() => { const g = hull.current; if (!g) return; g.updateWorldMatrix(true, false); place(g.matrixWorld); });

  const M = useMemo(() => {
    const planes = [world];
    const clip = <T extends THREE.Material>(m: T): T => { m.clippingPlanes = planes; m.clipShadows = true; return m; };
    const std = (p: THREE.MeshStandardMaterialParameters, f: Parameters<typeof finish>[1]) => clip(finish(new THREE.MeshStandardMaterial(p), f));
    const ht = hullTex();
    return {
      hull: std({ map: ht, vertexColors: true, bumpMap: ht, bumpScale: 0.6, roughness: 0.7, metalness: 0.08, envMapIntensity: 0.45 }, "paint"),
      inside: std({ map: insideTex(), roughness: 0.85, metalness: 0, envMapIntensity: 0.35, side: THREE.BackSide }, "paint"),
      frame: std({ color: "#77766f", roughness: 0.8, metalness: 0.05, envMapIntensity: 0.4 }, "paint"),
      bead: std({ color: "#34322f", roughness: 0.85, metalness: 0.1, envMapIntensity: 0.4 }, "paint"),
      strap: std({ color: "#2f3133", roughness: 0.6, metalness: 0.1, envMapIntensity: 0.5 }, "paint"),
      rivet: std({ color: "#3b3d3f", roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }, "paint"),
      saddle: std({ color: "#3a3c3e", roughness: 0.55, metalness: 0.1, envMapIntensity: 0.5 }, "paint"),
      girder: std({ color: "#4f565b", roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }, "paint"),
      timber: std({ map: timberTex(), roughness: 0.9, metalness: 0 }, "clay"),
      lug: std({ color: "#34302c", roughness: 0.7, metalness: 0.1, envMapIntensity: 0.5 }, "paint"),
      bolt: std({ color: "#8a8680", roughness: 0.42, metalness: 0.9 }, "metal"),
      rubber: std({ color: "#141415", roughness: 0.92, metalness: 0 }, "rubber"),
      rust: std({ color: "#6e3b1f", roughness: 0.95, metalness: 0.2 }, "metal"),
      hole: clip(new THREE.MeshStandardMaterial({ color: "#050505", roughness: 1 })),
      water: clip(new THREE.MeshPhysicalMaterial({ color: "#7a6140", roughness: 0.08, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.6 })),
      waterFace: new THREE.MeshStandardMaterial({ color: "#6d5534", roughness: 0.4, transparent: true, opacity: 0.8, depthWrite: false }),
      cut: new THREE.MeshStandardMaterial({ color: "#c8462e", roughness: 0.55, emissive: "#3a0c04", emissiveIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -1 }),
      galv: finish(new THREE.MeshStandardMaterial({ color: "#7d7a74", roughness: 0.45, metalness: 0.85 }), "metal"),
      rope: finish(new THREE.MeshStandardMaterial({ map: ropeTex(), roughness: 0.55, metalness: 0.6, color: "#a09a90" }), "metal"),
    };
  }, [world]);

  const section = useMemo(() => (zc < 1.21 ? sectionGeo(zc) : null), [zc]);
  useLayoutEffect(() => () => section?.dispose(), [section]);

  // the flooded compartment's water: level in the world, carried into hull coordinates
  const innerBottom = toWorld(-A, -(R - WALL), cy, pitch)[1];
  const hw = innerBottom + (WL + 0.01 - innerBottom) * sm(0, 1, fl);
  const lvl = (x: number) => (hw - cy - Math.sin(pitch) * x) / Math.cos(pitch);
  const fq = Math.round(fl * 400) / 400, cyq = Math.round(cy * 400) / 400;
  const pool = useMemo(() => (fq > 0.002 ? floodGeo(lvl, zc) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fq, cyq, Math.round(pitch * 4000), zc]);
  useLayoutEffect(() => () => { pool?.body.dispose(); pool?.face.dispose(); }, [pool]);

  // the hole and the jet through it
  const hR = R - WALL, hx = HOLE.x;
  const hp: V3 = [hx, yc(hx) + hR * Math.cos(HOLE.th), hR * Math.sin(HOLE.th)];
  const holeW = toWorld(hp[0], hp[1], cy, pitch)[1];
  const head = Math.max(0.05, WL - holeW), inside = lvl(hx);
  const jet = fl > 0.001 ? 1 - sm(hp[1] - 0.04, hp[1] + 0.12, inside) : 0;

  // small parts, instanced
  const rivets = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (const x of STRAPS) for (const dx of [-0.05, 0.05]) for (let i = 0; i < 76; i++) {
      const th = ((i + (dx > 0 ? 0.5 : 0)) / 76) * TAU, n: V3 = [0, Math.cos(th), Math.sin(th)];
      out.push(standOn([x + dx, (R + 0.007) * n[1], (R + 0.007) * n[2]], n));
    }
    return out;
  }, []);
  const bolts = useMemo(() => {
    const heads: THREE.Matrix4[] = [], washers: THREE.Matrix4[] = [];
    for (const m of MANHOLES) {
      const y = topY(m.x, m.z) + 0.2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + 0.13;
        const p: V3 = [m.x + 0.305 * Math.cos(a), y + 0.027 + 0.004, m.z + 0.305 * Math.sin(a)];
        washers.push(standOn([p[0], p[1] - 0.001, p[2]], [0, 1, 0]));
        heads.push(standOn([p[0], p[1] + 0.01, p[2]], [0, 1, 0], 1, a * 1.7));
      }
    }
    // the cheek bolts, through the cheeks into the girder's flange line
    for (const sx of [-1, 1]) for (const z of [-0.45, -0.15, 0.15, 0.45]) {
      heads.push(standOn([sx * 0.218, SADDLE_TOP + 0.12, z], [sx, 0, 0], 0.9, z * 3));
      washers.push(standOn([sx * 0.212, SADDLE_TOP + 0.12, z], [sx, 0, 0], 0.9));
    }
    // the bitts' base bolts
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.11, 0.11]) {
      heads.push(standOn([4.1 + dx, topY(4.1, -0.22 + dz) + 0.03, -0.22 + dz], [0, 1, 0], 0.8));
    }
    return { heads, washers };
  }, []);

  // the anchor rope: from the thimble on the shackle to the sinker on the bed (model coordinates)
  const sh = -0.62;                                                    // the shackle's droop
  const sd: [number, number] = [Math.cos(sh), Math.sin(sh)];
  const thimbleL: [number, number] = [EYE_C[0] + sd[0] * 0.115, EYE_C[1] + sd[1] * 0.115];
  const ferruleL: [number, number] = [EYE_C[0] + sd[0] * 0.215, EYE_C[1] + sd[1] * 0.215];
  const rope = useMemo(() => {
    const [sx, sy] = toWorld(ferruleL[0] + sd[0] * 0.05, ferruleL[1] + sd[1] * 0.05, cy, pitch);
    const e = new THREE.Vector3(6.35, 0.34, -0.55);
    const st = new THREE.Vector3(sx, sy, 0);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const k = i / 12, p = st.clone().lerp(e, k);
      p.add(new THREE.Vector3(sd[0], sd[1], 0).multiplyScalar(0.5 * k * (1 - k) * 1.2)).add(new THREE.Vector3(0, -0.35 * Math.sin(Math.PI * k), 0));
      pts.push(p);
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.017, 8, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Math.round(cy * 1000), Math.round(pitch * 10000)]);
  useLayoutEffect(() => () => rope.dispose(), [rope]);

  const B3 = (b: Box, k: number) => (
    <mesh key={k} position={[(b.x[0] + b.x[1]) / 2, (b.y[0] + b.y[1]) / 2, (b.z[0] + b.z[1]) / 2]} material={M[b.m]} castShadow receiveShadow>
      <BevelGeometry args={[b.x[1] - b.x[0], b.y[1] - b.y[0], b.z[1] - b.z[0]]} radius={0.004} />
    </mesh>
  );

  return (
    <group position={at}>
      <group ref={hull} position={[0, cy, 0]} rotation-z={pitch}>
        {/* the rolled plate hull, outside and in */}
        <mesh geometry={G.outer} material={M.hull} castShadow receiveShadow />
        <mesh geometry={G.inner} material={M.inside} receiveShadow />
        {/* seams, straps and rivets */}
        {G.seams.map((g, i) => <mesh key={i} geometry={g} material={M.bead} castShadow />)}
        {G.straps.map((g, i) => <mesh key={i} geometry={g} material={M.strap} castShadow receiveShadow />)}
        {LONG_SEAMS.map((s2, i) => {
          const r = R + 0.002, len = s2.x[1] - s2.x[0];
          return (
            <mesh key={i} position={[(s2.x[0] + s2.x[1]) / 2, r * Math.cos(s2.th), r * Math.sin(s2.th)]} rotation-z={Math.PI / 2} material={M.bead} castShadow>
              <cylinderGeometry args={[0.01, 0.01, len, 6]} />
            </mesh>
          );
        })}
        <Many geo={G.rivet} mat={M.rivet} mats={rivets} />
        {/* inside: ring frames, stringers, the bulkhead and its stiffeners */}
        {G.rings.map((g, i) => <mesh key={i} geometry={g} material={M.frame} castShadow receiveShadow />)}
        {[1.95, TAU - 1.95, 2.6, TAU - 2.6].flatMap((th, i) => [-1, 1].map((sx) => {
          const r = R - WALL - 0.05;
          return (
            <mesh key={`${i}${sx}`} position={[sx * (BH + 1.75), r * Math.cos(th), r * Math.sin(th)]} rotation-x={th} material={M.frame} castShadow receiveShadow>
              <boxGeometry args={[3.45, 0.1, 0.012]} />
            </mesh>
          );
        }))}
        <mesh geometry={G.bulkhead} material={M.frame} castShadow receiveShadow />
        {[-0.62, -0.31, 0, 0.31, 0.62].map((z) => {
          const h = 2 * Math.sqrt((R - WALL) ** 2 - z * z) - 0.06;
          return (
            <mesh key={z} position={[BH + 0.04, 0, z]} material={M.frame} castShadow receiveShadow>
              <boxGeometry args={[0.08, h, 0.012]} />
            </mesh>
          );
        })}
        {/* the girder saddle: doubler, webs, bearing plate, cheeks, timber packing, the girder stub */}
        <mesh geometry={G.doubler} material={M.saddle} castShadow receiveShadow />
        {WEBS.map((x) => <mesh key={x} geometry={G.web} position={[x, 0, 0]} material={M.saddle} castShadow receiveShadow />)}
        {BOXES.map(B3)}
        {/* manholes: coaming, flange, gasket, lid, bolts, handle */}
        {MANHOLES.map((m, i) => {
          const y = topY(m.x, m.z);
          return (
            <group key={i} position={[m.x, 0, m.z]}>
              <mesh position={[0, y + 0.06, 0]} material={M.saddle} castShadow receiveShadow><cylinderGeometry args={[0.27, 0.27, 0.28, 48]} /></mesh>
              <mesh position={[0, y + 0.19, 0]} material={M.saddle} castShadow receiveShadow><cylinderGeometry args={[0.345, 0.345, 0.02, 48]} /></mesh>
              <mesh position={[0, y + 0.2 + 0.004, 0]} material={M.rubber}><cylinderGeometry args={[0.34, 0.34, 0.008, 48]} /></mesh>
              <mesh geometry={G.lid} position={[0, y + 0.208, 0]} material={M.lug} castShadow receiveShadow />
              <group position={[0, y + 0.235, 0]} rotation-y={0.4}>
                <mesh position={[0, 0.0, 0]} rotation-x={0} material={M.bolt} castShadow><torusGeometry args={[0.075, 0.009, 8, 20, Math.PI]} /></mesh>
                {[-0.075, 0.075].map((dx) => <mesh key={dx} position={[dx, 0.004, 0]} material={M.bolt}><cylinderGeometry args={[0.018, 0.02, 0.012, 12]} /></mesh>)}
              </group>
            </group>
          );
        })}
        <Many geo={G.washer} mat={M.bolt} mats={bolts.washers} />
        <Many geo={G.hex} mat={M.bolt} mats={bolts.heads} />
        {/* lifting lugs on their doublers */}
        {LUGS.map((l, i) => {
          const y = topY(l.x, l.z), a = Math.asin(l.z / R);
          return (
            <group key={i} position={[l.x, 0, 0]}>
              <mesh geometry={G.doublerLug} rotation-x={a} material={M.saddle} castShadow receiveShadow />
              <mesh geometry={G.lug} position={[0, y - 0.01, l.z]} rotation-x={a} material={M.lug} castShadow receiveShadow />
            </group>
          );
        })}
        {/* mooring bitts on the upstream end */}
        <group position={[4.1, topY(4.1, -0.22), -0.22]}>
          <mesh position={[0, 0.012, 0]} material={M.saddle} castShadow receiveShadow><BevelGeometry args={[0.52, 0.024, 0.3]} radius={0.006} /></mesh>
          {[-0.12, 0.12].map((dx) => (
            <group key={dx} position={[dx, 0, 0]}>
              <mesh position={[0, 0.14, 0]} material={M.lug} castShadow receiveShadow><cylinderGeometry args={[0.055, 0.06, 0.24, 24]} /></mesh>
              <mesh position={[0, 0.265, 0]} material={M.lug} castShadow><cylinderGeometry args={[0.075, 0.075, 0.018, 24]} /></mesh>
            </group>
          ))}
        </group>
        {/* the anchor eye, shackle, thimble and ferrule at the upstream nose */}
        <mesh geometry={G.eyeGeo} material={M.lug} castShadow receiveShadow />
        <group position={[EYE_C[0], EYE_C[1], 0]} rotation-z={sh}>
          <group rotation-y={Math.PI / 2}>
            <mesh position={[0, 0, 0]} rotation-x={Math.PI / 2} material={M.galv} castShadow><torusGeometry args={[0.075, 0.019, 10, 24, Math.PI]} /></mesh>
          </group>
          <mesh rotation-x={Math.PI / 2} material={M.galv} castShadow><cylinderGeometry args={[0.02, 0.02, 0.22, 16]} /></mesh>
          <mesh position={[0, 0, 0.1]} rotation-x={Math.PI / 2} material={M.galv} castShadow><cylinderGeometry args={[0.034, 0.034, 0.02, 6]} /></mesh>
          <mesh position={[0, 0, -0.1]} rotation-x={Math.PI / 2} material={M.galv} castShadow><cylinderGeometry args={[0.03, 0.03, 0.022, 6]} /></mesh>
          {[-0.075, 0.075].map((z) => <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2} material={M.galv} castShadow><cylinderGeometry args={[0.03, 0.03, 0.03, 16]} /></mesh>)}
        </group>
        <mesh position={[thimbleL[0], thimbleL[1], 0]} rotation-z={sh} material={M.galv} castShadow><torusGeometry args={[0.04, 0.012, 8, 20]} /></mesh>
        <mesh position={[ferruleL[0], ferruleL[1], 0]} rotation-z={sh + Math.PI / 2} material={M.bolt} castShadow><cylinderGeometry args={[0.03, 0.026, 0.09, 16]} /></mesh>
        {/* the what-if hole below the waterline, far side */}
        {fl > 0.001 && (
          <group position={hp} rotation-x={HOLE.th}>
            <mesh position={[0, -0.012, 0]} material={M.hole}><cylinderGeometry args={[0.055, 0.055, 0.07, 16]} /></mesh>
            <mesh position={[0, -0.004, 0]} material={M.rust}><torusGeometry args={[0.065, 0.012, 6, 16]} /></mesh>
          </group>
        )}
        {jet > 0.01 && (
          <Inrush at={[hp[0], hp[1] + 0.01, hp[2] + 0.04]} dir={[0.45, 0.25, 0.85]} t={t + 2} speed={Math.sqrt(2 * 9.81 * head) * 0.75} radius={0.05}
            k={jet} floorY={inside} murk={0.85} seed={11} count={160} />
        )}
        {pool && <mesh geometry={pool.body} material={M.water} renderOrder={1} />}
        {pool && zc < R && <mesh geometry={pool.face} material={M.waterFace} renderOrder={1} />}
        {section && <mesh geometry={section} material={M.cut} />}
      </group>
      {/* the anchor rope and its sinker on the bed */}
      <mesh geometry={rope} material={M.rope} castShadow />
      <group position={[6.35, 0, -0.55]}>
        <mesh position={[0, 0.17, 0]} material={concrete("#9a9284")} castShadow receiveShadow><BevelGeometry args={[0.7, 0.34, 0.6]} radius={0.04} /></mesh>
        <mesh position={[0, 0.36, 0]} rotation-y={Math.PI / 2} material={M.rust} castShadow><torusGeometry args={[0.06, 0.016, 8, 16, Math.PI]} /></mesh>
        <mesh position={[0.1, 0.02, 0.1]} scale={[0.6, 0.08, 0.5]} receiveShadow><sphereGeometry args={[0.7, 16, 8]} /><meshStandardMaterial color="#5e5140" roughness={1} /></mesh>
      </group>
      {water && <RiverBlock t={t} cy={cy} pitch={pitch} zw={zw} />}
    </group>
  );
};

export default Peepa;
