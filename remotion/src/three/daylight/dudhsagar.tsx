// Dudhsagar Falls and the Braganza Ghat crossing (first made for v-20261229-72), in metres, modelled from the Wikipedia
// article and the Commons photographs of the falls in the monsoon: the Mandovi pours off the edge of the Western Ghats
// plateau (lip about 310 m above the lower pool) and falls in tiers down a dark, streaked rock amphitheatre, splitting
// into several white streams over two ledges into a pool behind the railway; the Londa-Vasco line crosses in front of the
// lower part on a curved masonry viaduct of eight semicircular arches (parapets, string course, voussoir rings, pilasters
// downstream and cutwaters upstream), the track on a ballasted ledge cut into the hillside with a battered retaining
// wall, a viewing ledge with a railing on the west side, and a tunnel mouth in a rock cutting to the east; below the
// bridge the stream cascades on down a stepped slope into the lower pool and out along the valley. Moist forest covers
// every slope that is not rock or water. Spray and mist hang where the water lands.
//
// Frame: the track is an arc of radius 300 m around (x 0, z 340) in plan, crossing the stream at s = 0 (x 0, z 40);
// s runs east (+x, uphill toward Castle Rock) and the line climbs 1 in 37. The cliff faces +z (toward the viewer), its
// lip at about z -70. Build in metres inside `DudhsagarScale` (1 unit = 40 m, so the whole set fits the stage), and use
// `ds(p)` for a camera point.
//
//   <DudhsagarScale><DudhsagarSet t={f / fps} mist={1} /></DudhsagarScale>
//   const { p, rot } = trackAt(s)        a train's group at s along the track: position p, rotation rot (its length on +x)
//
// Pure functions of their props: water and mist move with `t` (seconds from the caller's frame); scatter is seeded.
// No figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { random } from "remotion";
import type { V3 } from "./stage";
import { earthMaterial, riverMaterial, rockMaterial } from "./nature";
import { Person } from "./models";

const TAU = Math.PI * 2;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smin = (a: number, b: number, k: number) => { const h = cl(0.5 + (0.5 * (b - a)) / k); return mix(b, a, h) - k * h * (1 - h); };
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const rnd = (seed: string, i: number) => random(`dd:${seed}:${i}`);

// ---- the set's numbers ---------------------------------------------------------------------------------------------

/** metres. The track: radius `R` round (0, `cz`), rail top `rail` at s = 0, climbing `grade`; it runs from `s0` (the
 * set's west edge) into the tunnel whose portal is at `portal`. The viaduct: `arches` arches of `span` with piers of
 * `pier`, its spandrels from -`half` to +`half`, abutments out to `abut`, `width` across, `cover` of masonry over each
 * crown, footings down at `found`. The viewing ledge spans `ledge`. The terrain spans `th` radians either side and
 * radius `r0` to `r1`. */
export const DD = {
  R: 300, cz: 340, rail: 105, grade: 1 / 37, gauge: 1.676,
  s0: -186, portal: 100, tunnel: 24,
  arches: 8, span: 11, pier: 3, half: 54.5, abut: 62, width: 6.2, cover: 1.4, found: 84,
  ledge: [-98, -74] as [number, number],
  lip: 310, th: 0.62, r0: 130, r1: 480,
};
export const DS = 0.025;
export const ds = (p: V3): V3 => [p[0] * DS, p[1] * DS, p[2] * DS];
export const DudhsagarScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={DS}>{children}</group>;
/** the set's bounds for a turntable (stage units) */
export const DD_SIZE: V3 = ds([560, 325, 380]);
export const DD_AT: V3 = ds([0, 0, 47]);

/** rail top height at s */
export const railY = (s: number) => DD.rail + s * DD.grade;
/** a point beside the track: s along its centre line, n across (+ toward the falls), y above the rail top */
export function trackPoint(s: number, n = 0, y = 0): V3 {
  const th = s / DD.R, rr = DD.R + n;
  return [rr * Math.sin(th), railY(s) + y, DD.cz - rr * Math.cos(th)];
}
export type TrackPose = { p: V3; dir: V3; out: V3; yaw: number; pitch: number; rot: V3 };
/** the track at s: the rail-top point, the direction of travel uphill, the side toward the falls, and the rotation
 * (Euler XYZ) that puts a model built along +x on it, nose uphill */
export function trackAt(s: number, n = 0): TrackPose {
  const th = s / DD.R, pitch = Math.atan(DD.grade), c = Math.cos(pitch);
  return {
    p: trackPoint(s, n), dir: [Math.cos(th) * c, Math.sin(pitch), Math.sin(th) * c], out: [Math.sin(th), 0, -Math.cos(th)],
    yaw: -th, pitch, rot: [0, -th, pitch],
  };
}
/** a point in the track's frame (s, n, absolute height y) */
const place = (s: number, n: number, y: number): V3 => { const th = s / DD.R, rr = DD.R + n; return [rr * Math.sin(th), y, DD.cz - rr * Math.cos(th)]; };

// ---- noise -----------------------------------------------------------------------------------------------------------

const fract = (v: number) => v - Math.floor(v);
const hash = (i: number, j: number) => fract(Math.sin(i * 127.1 + j * 311.7) * 43758.5453);
function vnoise(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1;
}
const fbm = (x: number, z: number) => vnoise(x, z) * 0.55 + vnoise(x * 2.1 + 3.1, z * 2.1 - 1.7) * 0.28 + vnoise(x * 4.3 - 5.2, z * 4.3 + 2.4) * 0.17;

// ---- the ground --------------------------------------------------------------------------------------------------------

/** the falls' own profile along the stream (radius from the track's centre, height): the valley and its stream, the
 * lower pool, the stepped lower cascade, the bed under the bridge, the pool behind it, then three rock faces with two
 * ledges up to the lip and the plateau river */
const CP: [number, number][] = [
  [130, 0.4], [150, 1.2], [163, 3.6], [170, -3], [185, -4], [198, -3], [205, 4], [212, 10], [222, 22], [230, 29], [236, 40],
  [250, 51], [256, 56], [262, 69], [268, 73], [276, 81], [285, 90.5], [318, 90.5], [330, 91.5], [338, 87], [354, 86],
  [362, 92], [364, 121], [366, 147], [368, 150], [375, 153], [382, 152], [384, 190], [386, 225], [388, 228], [395, 231],
  [402, 231], [404, 270], [407, 306], [410, 310], [425, 311], [445, 313], [480, 318],
];
function lin(tab: [number, number][], x: number): number {
  if (x <= tab[0]![0]) return tab[0]![1];
  for (let i = 1; i < tab.length; i++) {
    const [x1, y1] = tab[i]!;
    if (x <= x1) { const [x0, y0] = tab[i - 1]!; return mix(y0, y1, (x - x0) / (x1 - x0)); }
  }
  return tab[tab.length - 1]![1];
}
const centre = (r: number) => lin(CP, r);
/** how much the falls' profile is a rock face at r (0 ledge, 1 face), smoothed over a few metres */
function faceness(r: number) {
  let s = 0;
  for (let k = -3; k <= 3; k++) s += Math.abs(centre(r + k + 0.5) - centre(r + k - 0.5));
  return sm(2.5, 7, s / 7);
}
/** the front edge of the track's ledge across the line (the viewing ledge widens it) */
const ledgeMask = (s: number) => sm(DD.ledge[0] - 3, DD.ledge[0], s) * (1 - sm(DD.ledge[1], DD.ledge[1] + 3, s));
export const ledgeFront = (s: number) => -5 - 6 * ledgeMask(s);
/** where the retaining wall holds the ledge */
const wallMask = (s: number) => sm(56, 59, Math.abs(s)) * (1 - sm(DD.portal - 9, DD.portal - 6, s));
/** 0..1 the hill over the tunnel: a step at the portal over the line, a ramp for the cutting's sides */
function tunnelQ(s: number, n: number) {
  const k = sm(5, 10, Math.abs(n));
  return mix(s > DD.portal ? 1 : 0, sm(DD.portal - 18, DD.portal, s), k);
}
/** the hillside away from the falls: valley floor, the slope down from the ledge, the ledge, the cut and the slope up */
function sideGround(th: number, r: number) {
  const s = DD.R * th, n = r - DD.R, base = railY(s) - 1;
  const q = tunnelQ(s, n), lift = 13 * q;
  const rf = DD.R + ledgeFront(s), rb = DD.R + 4;
  const drop = 4 * wallMask(s) * (1 - q);
  let y: number;
  if (r < rf) y = base + lift - drop - (rf - r) * 0.8;
  else if (r <= rb) y = base + lift;
  else { const d = r - rb; y = base + lift + 2.4 * Math.min(d, 10) + 1.7 * Math.max(d - 10, 0); }
  y = smax(y, 0, 4);
  return smin(y, 316 + 7 * fbm(r / 60, th * 6), 14);
}
type Field = { y: number; a: number; face: number; bench: number; q: number };
/** the ground at polar (th, r): height, how much it is hillside rather than the falls (a), rock face, track ledge */
function field(th: number, r: number): Field {
  const lat = Math.abs(DD.R * th), latr = Math.abs(r * th);
  const g = Math.exp(-(((r - 300) / 14) ** 4));
  const a = sm(mix(40, 49, g), mix(135, 58, g), lat);
  let yc = centre(r);
  yc -= 2.5 * (1 - sm(9, 17, latr)) * (1 - sm(330, 336, r));     // the stream's channel
  yc -= 3 * (1 - sm(14, 26, latr)) * sm(408, 414, r);                              // the river on the plateau
  yc += 12 * sm(18, 50, lat) * (1 - sm(205, 222, r));                               // the lower pool's bowl
  yc += 6 * vnoise(DD.R * th / 26 + 4, r / 14) * sm(362, 368, r) * (1 - sm(408, 414, r));      // uneven ledges
  let y = mix(yc, sideGround(th, r), a);
  const s = DD.R * th, n = r - DD.R;

  const q = tunnelQ(s, n);
  const bench = (1 - sm(6.5, 9.5, n < 0 ? -n + (ledgeFront(s) + 5) : n)) * sm(48, 58, lat) * (1 - q);
  const amp = mix(0.5, 3, a) * (1 - bench) * (1 - 0.8 * Math.exp(-((n / 12) ** 2)) * (1 - a * (1 - sm(56, 64, lat))));
  y += amp * fbm(r / 28 + 11, th * 9);
  return { y, a, face: faceness(r) * (1 - a), bench, q };
}
/** the ground surface point at polar (th, r), rock faces carved into ribs and buttresses */
function surface(th: number, r: number): V3 {
  const f = field(th, r);
  const w = DD.R * th;
  const cliff = sm(356, 366, r) * (1 - f.a) * (1 - sm(408, 416, r));
  // buttresses and recesses running the full height, ribs and joints on the faces
  const rr = r + cliff * (9 * Math.sin(w / 50 + 0.7) + 7 * fbm(w / 24 + 2, 1.7) + 2.2 * Math.abs(Math.sin(w / 7 + 2 * fbm(w / 30, f.y / 50))))
    + f.face * (3.2 * fbm(w / 9, f.y / 14) + 1.4 * fbm(w / 3 + 9, f.y / 4));
  return [rr * Math.sin(th), f.y, DD.cz - rr * Math.cos(th)];
}
/** the ground height at a world point (metres), rock faces aside */
export function groundAt(x: number, z: number): number {
  const th = Math.atan2(x, DD.cz - z), r = Math.hypot(x, DD.cz - z);
  return field(th, r).y;
}
function surfNormal(th: number, r: number): V3 {
  const e = 0.0015, d = 0.6;
  const a = surface(th + e, r), b = surface(th - e, r), c = surface(th, r + d), e2 = surface(th, r - d);
  const u = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]), v = new THREE.Vector3(c[0] - e2[0], c[1] - e2[1], c[2] - e2[2]);
  const nrm = u.cross(v).normalize();
  return [nrm.x, nrm.y, nrm.z];
}

// ---- the water's streams ---------------------------------------------------------------------------------------------

/** each white stream: its line across (m from the stream's axis) and its half-width at radius r (largest r first) */
type Stream = { w: number; keys: [number, number][] };
const STREAMS: Stream[] = [
  { w: -6, keys: [[480, 15], [440, 22], [416, 30], [411, 0]] },                                                   // the river
  // the main curtain: broad off the lip, wider on every tier below
  { w: -8, keys: [[413, 0], [410.5, 24], [403, 26], [396, 30], [389, 30], [384, 33], [372, 38], [367, 40], [362, 42], [357, 0]] },
  { w: -36, keys: [[413, 0], [410.5, 8], [403, 10], [396, 12], [389, 11], [384, 12], [372, 14], [367, 14], [362, 14], [358, 0]] },
  { w: 17, keys: [[413, 0], [410.5, 9], [403, 10], [396, 12], [389, 12], [384, 13], [372, 15], [367, 15], [362, 15], [357, 0]] },
  { w: 38, keys: [[400, 0], [394, 5], [388, 7], [384, 8], [372, 10], [367, 11], [362, 10], [358, 0]] },
  { w: -54, keys: [[388, 0], [384, 5], [372, 7], [367, 8], [362, 7], [358, 0]] },
  // below the bridge: three streams in one spreading sheet
  { w: 0, keys: [[290, 0], [286, 17], [270, 19], [250, 21], [230, 23], [212, 24], [204, 24], [200, 0]] },
  { w: -14, keys: [[290, 0], [286, 6], [270, 7], [250, 8], [230, 8], [212, 9], [204, 8], [200, 0]] },
  { w: 14, keys: [[290, 0], [286, 5], [270, 6], [250, 7], [230, 7], [212, 8], [204, 7], [200, 0]] },
];
const streamC = (st: Stream, r: number) => st.w + 2.5 * Math.sin(r / 19 + st.w);
const streamHW = (st: Stream, r: number) => {
  const k0 = 1;
  const k = st.keys, hi = k[0]![0], lo = k[k.length - 1]![0];
  if (r > hi || r < lo) return 0;
  return k0 * lin([...k].reverse(), r);
};
/** 0..1 wet rock at (th, r): beside a stream, round the pools, in the bed under the bridge */
function wetness(th: number, r: number, a: number): number {
  const lat = DD.R * th;
  let w = 0;
  for (const st of STREAMS) {
    const hw = streamHW(st, r);
    if (hw <= 0) continue;
    w = Math.max(w, 1 - sm(1.5, 10, Math.abs(lat - streamC(st, r)) - hw));
  }
  if (r > 160 && r < 366) w = Math.max(w, 1 - sm(0.15, 0.4, a));
  if (r > 405) w = Math.max(w, 1 - sm(24, 34, Math.abs(lat + 6)));
  return w;
}

/** the radii the ground and the water are sampled at: close where the rock is steep */
const R_SAMPLES = (() => {
  const out: number[] = [];
  const seg = (a: number, b: number, step: number) => { for (let r = a; r < b - 1e-6; r += step) out.push(r); };
  seg(DD.r0, 250, 3); seg(250, 286, 1.5); seg(286, 314, 1); seg(314, 360, 1.5); seg(360, 412, 0.5); seg(412, DD.r1, 3);
  out.push(DD.r1);
  return out;
})();
const TH_SAMPLES = (() => {
  const out: number[] = [];
  const n = 250;
  for (let i = 0; i <= n; i++) out.push(-DD.th + (2 * DD.th * i) / n);
  const tp = DD.portal / DD.R;
  out.push(tp - 0.0004, tp + 0.0004);
  return out.sort((x, y) => x - y);
})();

// ---- textures ----------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
/** coursed squared rubble: grey-brown basalt blocks in courses of 0.4-0.5 m, pale lime mortar, weathering (6 m a tile) */
const masonryTex = (seed: string, base: [number, number, number], bump = false) => canvasTex(`mas${seed}${bump}`, 1024, 1024, (g) => {
  const px = 1024 / 6;
  g.fillStyle = bump ? "#303030" : "#8f897e"; g.fillRect(0, 0, 1024, 1024);
  let y = 0, row = 0;
  while (y < 1024) {
    const hgt = Math.round((0.38 + rnd(seed + "h", row) * 0.14) * px);
    let x = -rnd(seed + "o", row) * px;
    let k = 0;
    while (x < 1024) {
      const len = (0.55 + rnd(seed + "l", row * 50 + k) * 0.8) * px;
      const v = rnd(seed + "v", row * 50 + k), wv = rnd(seed + "w", row * 50 + k);
      const j = 3;
      if (bump) {
        const l = 150 + Math.floor(v * 70);
        g.fillStyle = `rgb(${l},${l},${l})`;
      } else {
        const m = 0.78 + v * 0.36;
        g.fillStyle = `rgb(${Math.round(base[0] * m + (wv - 0.5) * 14)},${Math.round(base[1] * m)},${Math.round(base[2] * m - (wv - 0.5) * 10)})`;
      }
      const yy = Math.min(hgt, 1024 - y);
      g.beginPath();
      if (typeof g.roundRect === "function") g.roundRect(x + j, y + j, len - 2 * j, yy - 2 * j, 6); else g.rect(x + j, y + j, len - 2 * j, yy - 2 * j);
      g.fill();
      // pitted faces and lichen on each block
      for (let d = 0; d < 26; d++) {
        const dx = x + j + rnd(seed + "dx", row * 2000 + k * 40 + d) * (len - 2 * j), dy = y + j + rnd(seed + "dy", row * 2000 + k * 40 + d) * (yy - 2 * j);
        const c = rnd(seed + "dc", row * 2000 + k * 40 + d);
        g.globalAlpha = bump ? 0.5 : 0.22;
        g.fillStyle = bump ? (c > 0.5 ? "#9a9a9a" : "#d0d0d0") : c > 0.7 ? "#cfd2bf" : c > 0.35 ? "#4b453e" : "#a7a090";
        g.fillRect(dx, dy, 2 + c * 7, 2 + c * 4);
      }
      g.globalAlpha = 1;
      x += len; k++;
    }
    y += hgt; row++;
  }
  if (!bump) {
    // dark rain streaks running down from the courses
    for (let i = 0; i < 70; i++) {
      const x = rnd(seed + "sx", i) * 1024, y0 = rnd(seed + "sy", i) * 1024, len = 80 + rnd(seed + "sl", i) * 360;
      const grd = g.createLinearGradient(0, y0, 0, y0 + len);
      grd.addColorStop(0, "rgba(38,36,32,0.32)"); grd.addColorStop(1, "rgba(38,36,32,0)");
      g.fillStyle = grd; g.fillRect(x, y0, 4 + rnd(seed + "sw", i) * 16, len);
    }
  }
}, !bump);
/** dressed stone: fine tooling, speckle (voussoirs, coping, quoins) */
const dressedTex = (seed: string, base: string) => canvasTex(`drs${seed}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const c = rnd(seed, i);
    g.globalAlpha = 0.18;
    g.fillStyle = c > 0.5 ? "#ffffff" : "#2a2722";
    g.fillRect(rnd(seed + "x", i) * 512, rnd(seed + "y", i) * 512, 1 + c * 2.5, 1 + c * 2);
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 18; i++) {
    const x = rnd(seed + "gx", i) * 512, y = rnd(seed + "gy", i) * 512, r = 40 + rnd(seed + "gr", i) * 120;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, rnd(seed + "gc", i) > 0.5 ? "rgba(60,72,40,0.25)" : "rgba(30,28,25,0.22)"); grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
});
/** track ballast: packed broken granite, 40-60 mm (1.5 m a tile) */
const ballastTex = () => canvasTex("ballast", 512, 512, (g) => {
  g.fillStyle = "#4e4b46"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = rnd("bx", i) * 512, y = rnd("by", i) * 512, r = 4 + rnd("br", i) * 9;
    const v = 95 + Math.floor(rnd("bv", i) * 90);
    g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
    g.beginPath();
    g.moveTo(x + r, y);
    for (let k = 1; k < 6; k++) { const a = (k / 6) * TAU + rnd("ba", i * 7 + k) * 0.6, rr = r * (0.6 + rnd("bq", i * 7 + k) * 0.5); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
    g.closePath(); g.fill();
  }
  // rust from the rails and oil drips
  for (let i = 0; i < 30; i++) {
    const x = rnd("ox", i) * 512, y = rnd("oy", i) * 512, r = 20 + rnd("or", i) * 50;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, rnd("oc", i) > 0.5 ? "rgba(110,60,30,0.3)" : "rgba(20,18,15,0.3)"); grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
});
/** falling water: white streaks of many widths, lighter and denser in the middle, soft broken edges (RGBA, tiles in v) */
const fallTex = (seed: string, density: number) => canvasTex(`fall3${seed}`, 256, 1024, (g) => {
  // white water: a thin milky body with crisp falling streaks of many widths (tiles both ways), grey runnels between
  g.clearRect(0, 0, 256, 1024);
  g.fillStyle = "rgba(236,241,241,0.42)"; g.fillRect(0, 0, 256, 1024);
  const streak = (i: number, col: string, al: number, wMax: number) => {
    const x = rnd(seed + "x", i) * 256, w = 0.8 + rnd(seed + "w", i) ** 2.5 * wMax;
    const y0 = rnd(seed + "y", i) * 1024, len = 90 + rnd(seed + "l", i) * 640;
    for (const ox of [0, -256, 256]) for (const oy of [0, -1024, 1024]) {
      const grd = g.createLinearGradient(0, y0 + oy, 0, y0 + oy + len);
      grd.addColorStop(0, `rgba(${col},0)`); grd.addColorStop(0.15, `rgba(${col},${al})`); grd.addColorStop(0.85, `rgba(${col},${al})`); grd.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grd; g.fillRect(x + ox - w / 2, y0 + oy, w, len);
    }
  };
  for (let i = 0; i < 160 * density; i++) streak(5000 + i, "150,164,170", 0.35 + rnd(seed + "ga", i) * 0.3, 6);       // shaded runnels
  for (let i = 0; i < 900 * density; i++) streak(i, rnd(seed + "c", i) > 0.25 ? "252,253,253" : "212,220,223", 0.3 + rnd(seed + "a", i) * 0.55, 7);
});
/** the streams' ragged edges and inner gaps (white = water), read on uv1 so the streaks above can tile across */
const edgeTex = (seed: string) => canvasTex(`edge${seed}`, 256, 1024, (g) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 256, 1024);
  const wav = (y: number, k: number) => 0.5 * Math.sin((y / 1024) * TAU * (2 + k) + k * 1.7) + 0.3 * Math.sin((y / 1024) * TAU * (5 + 2 * k) + k) + 0.2 * Math.sin((y / 1024) * TAU * 11 + 3 * k);
  for (let y = 0; y < 1024; y += 2) {
    const l = 0.12 + 0.09 * wav(y, 1), r = 0.88 + 0.09 * wav(y, 2);
    const grd = g.createLinearGradient(0, 0, 256, 0);
    grd.addColorStop(0, "#000"); grd.addColorStop(cl(l - 0.07), "#000"); grd.addColorStop(cl(l + 0.05), "#e8e8e8");
    grd.addColorStop(0.5, "#fff"); grd.addColorStop(cl(r - 0.05), "#e8e8e8"); grd.addColorStop(cl(r + 0.07), "#000"); grd.addColorStop(1, "#000");
    g.fillStyle = grd; g.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 22; i++) {
    const x = 50 + rnd(seed + "gx", i) * 156, y0 = rnd(seed + "gy", i) * 1024, len = 140 + rnd(seed + "gl", i) * 380, w = 2 + rnd(seed + "gw", i) * 7;
    for (const off of [0, -1024]) {
      const grd = g.createLinearGradient(0, y0 + off, 0, y0 + off + len);
      grd.addColorStop(0, "rgba(0,0,0,0)"); grd.addColorStop(0.5, "rgba(0,0,0,0.7)"); grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd; g.fillRect(x, y0 + off, w, len);
    }
  }
}, false);
/** churning foam: a dense white burst with broken edges */
const foamTex = () => canvasTex("foam", 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 40; i++) {
    const a = rnd("fa", i) * TAU, d = Math.sqrt(rnd("fd", i)) * 38, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = 6 + rnd("fr", i) * 16;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, "rgba(255,255,255,0.55)"); grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  }
});
/** a soft, ragged puff of spray */
const puffTex = () => canvasTex("puff2", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  // many faint overlapping blobs: a cloud with thin and thick parts, never a ball
  for (let i = 0; i < 90; i++) {
    const a = rnd("pa", i) * TAU, d = Math.sqrt(rnd("pd", i)) * 80, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.8, r = 14 + rnd("pr", i) * 46;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    const al = 0.05 + rnd("pq", i) * 0.12;
    grd.addColorStop(0, `rgba(255,255,255,${al})`); grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  }
  g.globalCompositeOperation = "destination-in";
  const grd = g.createRadialGradient(128, 128, 20, 128, 128, 127);
  grd.addColorStop(0, "rgba(0,0,0,1)"); grd.addColorStop(0.6, "rgba(0,0,0,0.6)"); grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = "source-over";
});
/** locomotive soot over a tunnel mouth */
const sootTex = () => canvasTex("soot", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const grd = g.createRadialGradient(128, 150, 20, 128, 140, 128);
  grd.addColorStop(0, "rgba(16,14,12,0.85)"); grd.addColorStop(0.6, "rgba(20,18,15,0.4)"); grd.addColorStop(1, "rgba(20,18,15,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
});

// ---- a profile swept along the track ---------------------------------------------------------------------------------

type Loop = [number, number][];
type SweepOpts = { caps?: boolean; flat?: boolean; tile?: number; colour?: (p: V3, s: number, n: number, y: number) => [number, number, number] };
/** a closed profile (n, absolute y; counter-clockwise looking back along the line) swept along the track's curve through
 * the stations `ss`. Each edge is its own strip (crisp corners); uv in metres / `tile`: (s, y) on steep faces, (s, n) on
 * flat ones. */
function sweep(ss: number[], loop: (s: number) => Loop, o: SweepOpts = {}): THREE.BufferGeometry {
  const { caps = true, flat = false, tile = 1, colour } = o;
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  const loops = ss.map(loop);
  const K = loops[0]!.length;
  const put = (s: number, n: number, y: number, u: number, v: number) => {
    const p = place(s, n, y);
    pos.push(p[0], p[1], p[2]); uv.push(u / tile, v / tile);
    if (colour) col.push(...colour(p, s, n, y));
    return pos.length / 3 - 1;
  };
  for (let k = 0; k < K; k++) {
    const base = pos.length / 3;
    ss.forEach((s, i) => {
      const L = loops[i]!, a = L[k]!, b = L[(k + 1) % K]!;
      const steep = Math.abs(b[1] - a[1]) >= Math.abs(b[0] - a[0]);
      put(s, a[0], a[1], s, steep ? a[1] : a[0]);
      put(s, b[0], b[1], s, steep ? b[1] : b[0]);
    });
    for (let i = 0; i < ss.length - 1; i++) {
      const a = base + i * 2, b = a + 1, c = a + 3, d = a + 2;
      idx.push(a, b, d, b, c, d);
    }
  }
  if (caps) {
    for (const [i, sign] of [[0, -1], [ss.length - 1, 1]] as const) {
      const L = loops[i]!, s = ss[i]!;
      const base = pos.length / 3;
      L.forEach((p) => put(s, p[0], p[1], p[0], p[1]));
      const tris = THREE.ShapeUtils.triangulateShape(L.map((p) => new THREE.Vector2(p[0], p[1])), []);
      for (const tr of tris) {
        const t = [tr[0]!, tr[1]!, tr[2]!] as const;
        const [a, b, c] = [L[t[0]]!, L[t[1]]!, L[t[2]]!];
        const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
        if (area * sign > 0) idx.push(base + t[0], base + t[1], base + t[2]); else idx.push(base + t[0], base + t[2], base + t[1]);
      }
    }
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (colour) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  if (flat) g = g.toNonIndexed();
  g.computeVertexNormals();
  return g;
}
/** stations from a to b every `step` */
const stations = (a: number, b: number, step: number) => { const n = Math.max(1, Math.ceil((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
/** a rectangle (n0..n1, y0..y1) with its upright sides cut into `sub` pieces */
function rect(n0: number, n1: number, y0: number, y1: number, sub = 1): Loop {
  const out: Loop = [[n0, y0], [n1, y0]];
  for (let i = 1; i < sub; i++) out.push([n1, mix(y0, y1, i / sub)]);
  out.push([n1, y1], [n0, y1]);
  for (let i = sub - 1; i >= 1; i--) out.push([n0, mix(y0, y1, i / sub)]);
  return out;
}
/** bend a geometry built along +x (= s) with y up and z across (= -n) onto the track's curve */
function bend(g: THREE.BufferGeometry, s0 = 0, y0 = 0): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  const p = ng.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const q = place(s0 + p.getX(i), -p.getZ(i), y0 + p.getY(i));
    p.setXYZ(i, q[0], q[1], q[2]);
  }
  ng.computeVertexNormals();
  return ng;
}

// ---- materials ---------------------------------------------------------------------------------------------------------

function useMats() {
  return useMemo(() => {
    const masonry = new THREE.MeshStandardMaterial({ map: masonryTex("via", [128, 121, 110]), bumpMap: masonryTex("via", [0, 0, 0], true), bumpScale: 1.2, roughness: 0.9, vertexColors: true });
    const wall = new THREE.MeshStandardMaterial({ map: masonryTex("wall", [116, 104, 90]), bumpMap: masonryTex("wall", [0, 0, 0], true), bumpScale: 1.2, roughness: 0.92, vertexColors: true });
    const portal = new THREE.MeshStandardMaterial({ map: masonryTex("prt", [124, 118, 108]), bumpMap: masonryTex("prt", [0, 0, 0], true), bumpScale: 1.2, roughness: 0.9 });
    for (const m of [masonry, wall, portal]) { m.map!.repeat.set(1, 1); m.bumpMap!.repeat.set(1, 1); }
    const dressed = new THREE.MeshStandardMaterial({ map: dressedTex("vs", "#a39d91"), roughness: 0.8 });
    const coping = new THREE.MeshStandardMaterial({ map: dressedTex("cp", "#b2ada3"), roughness: 0.75 });
    const ballast = new THREE.MeshStandardMaterial({ map: ballastTex(), bumpMap: ballastTex(), bumpScale: 2, roughness: 0.95 });
    const sleeper = new THREE.MeshStandardMaterial({ color: "#8e8a82", roughness: 0.85, map: dressedTex("sl", "#9a968d") });
    const railSide = new THREE.MeshStandardMaterial({ color: "#5e3f2c", metalness: 0.55, roughness: 0.75 });
    const railHead = new THREE.MeshStandardMaterial({ color: "#c9ccd0", metalness: 1, roughness: 0.22 });
    const clip = new THREE.MeshStandardMaterial({ color: "#2b2b2a", metalness: 0.5, roughness: 0.6 });
    const railing = new THREE.MeshStandardMaterial({ color: "#d9c34f", metalness: 0.3, roughness: 0.5 });
    const railingDark = new THREE.MeshStandardMaterial({ color: "#232220", metalness: 0.3, roughness: 0.6 });
    const tunnel = new THREE.MeshStandardMaterial({ color: "#2c2925", roughness: 1, side: THREE.DoubleSide });
    const black = new THREE.MeshBasicMaterial({ color: "#060505" });
    const soot = new THREE.MeshBasicMaterial({ map: sootTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const bench = new THREE.MeshStandardMaterial({ color: "#7d7a73", roughness: 0.85, map: dressedTex("bn", "#8a867d") });
    return { masonry, wall, portal, dressed, coping, ballast, sleeper, railSide, railHead, clip, railing, railingDark, tunnel, black, soot, bench };
  }, []);
}

/** an instanced mesh with fixed matrices (and colours) */
const Instances: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, mats, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    m.count = mats.length;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [mats, colors]);
  return <instancedMesh ref={ref} args={[geo, mat, Math.max(1, mats.length)]} castShadow={shadow} receiveShadow />;
};
/** a matrix for a thing at (s, n, y) on the line, turned with it */
function onLine(s: number, n: number, y: number, scale: V3 = [1, 1, 1], spin = 0): THREE.Matrix4 {
  const p = place(s, n, y);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2 - s / DD.R + spin, 0));
  return new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(...scale));
}

// ---- the terrain ---------------------------------------------------------------------------------------------------------

type Cls = 0 | 1 | 2 | 3;     // dry rock, wet rock, forest floor, the track's ledge
function classify(th: number, r: number, f: Field): { cls: Cls; wet: number } {
  const wet = wetness(th, r, f.a);
  const lat = Math.abs(DD.R * th);
  if (f.bench > 0.5 && lat > 52) return { cls: 3, wet };
  if (wet > 0.5) return { cls: 1, wet };
  const plateau = r > 414 && lat > 30;
  if (f.a > 0.5 || plateau || (f.q > 0.5)) return { cls: 2, wet };
  return { cls: 0, wet };
}

/** the rock amphitheatre, the falls' ledges, the hillsides, the track's ledge and the valley, with the diorama's cut
 * sides */
export const FallsTerrain: React.FC = () => {
  const g0 = useMemo(() => {
    const T = TH_SAMPLES, Rs = R_SAMPLES, nt = T.length, nr = Rs.length;
    const pos = new Float32Array(nt * nr * 3);
    const cls = new Uint8Array(nt * nr);
    const wetA = new Float32Array(nt * nr), aA = new Float32Array(nt * nr), faceA = new Float32Array(nt * nr);
    for (let i = 0; i < nt; i++) for (let j = 0; j < nr; j++) {
      const th = T[i]!, r = Rs[j]!, k = i * nr + j;
      const f = field(th, r), p = surface(th, r), c = classify(th, r, f);
      pos.set(p, k * 3); cls[k] = c.cls; wetA[k] = c.wet; aA[k] = f.a; faceA[k] = f.face;
    }
    const groups: number[][] = [[], [], [], []];
    const tp = DD.portal / DD.R;
    for (let i = 0; i < nt - 1; i++) for (let j = 0; j < nr - 1; j++) {
      const t0 = T[i]!, t1 = T[i + 1]!, r0 = Rs[j]!, r1 = Rs[j + 1]!;
      // the tunnel's mouth: no ground across the opening at the portal
      if (t0 < tp && t1 > tp && Math.abs(r0 - DD.R) < 5.2 && Math.abs(r1 - DD.R) < 5.2) continue;
      const a = i * nr + j, b = a + nr, c = b + 1, d = a + 1;
      const votes = [0, 0, 0, 0];
      for (const v of [a, b, c, d]) votes[cls[v]!]!++;
      let g = 0;
      for (let q = 1; q < 4; q++) if (votes[q]! > votes[g]!) g = q;
      groups[g]!.push(a, b, d, b, c, d);   // facing up and out of the rock
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setIndex(groups.flat());
    geo.computeVertexNormals();
    // colours: moss on the ledges, dark streaks where water seeps, varied forest floor
    const nrm = geo.attributes.normal as THREE.BufferAttribute;
    const col = new Float32Array(nt * nr * 3);
    for (let i = 0; i < nt; i++) for (let j = 0; j < nr; j++) {
      const k = i * nr + j, th = T[i]!, y = pos[k * 3 + 1]!, w = DD.R * th;
      const up = nrm.getY(k);
      const n1 = fbm(w / 14, y / 40), n2 = fbm(w / 4 + 7, y / 70);
      let c: V3 = [1 + 0.1 * n1, 1 + 0.1 * n1, 1 + 0.1 * n1];
      const cl0 = cls[k]!;
      if (cl0 === 0 || cl0 === 1) {
        const streak = sm(0.05, 0.45, n2) * Math.max(faceA[k]!, 0.5 * (1 - aA[k]!));
        const m = (1 - 0.6 * streak) * (0.82 + 0.36 * sm(-0.4, 0.4, fbm(w / 40 + 5, y / 25)));
        c = [c[0] * m, c[1] * m, c[2] * m];
        const moss = sm(0.35, 0.75, up) * (0.5 + 0.5 * sm(-0.3, 0.3, n1));
        const mk = moss * (cl0 === 1 ? 0.35 : 0.75);
        c = [mix(c[0], 0.55, mk), mix(c[1], 1.05, mk), mix(c[2], 0.42, mk)];
        if (wetA[k]! > 0.2 && up > 0.3) c = [c[0] * 0.8, c[1] * 0.84, c[2] * 0.8];   // algae round the water
      } else if (cl0 === 2) {
        const v = 0.85 + 0.3 * sm(-0.5, 0.5, fbm(w / 9 + 3, (pos[k * 3 + 2]!) / 9));
        c = [v * 0.95, v, v * 0.9];
      } else {
        c = [0.95 + 0.1 * n1, 0.95 + 0.1 * n1, 0.95 + 0.1 * n1];
      }
      col.set(c, k * 3);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    // the diorama's cut sides down to the turntable
    const sp: number[] = [], si: number[] = [];
    const edge = (pts: V3[]) => {
      const b0 = sp.length / 3;
      pts.forEach((p) => sp.push(p[0], p[1], p[2], p[0], -4, p[2]));
      for (let k = 0; k < pts.length - 1; k++) { const a = b0 + k * 2; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    };
    const at = (i: number, j: number): V3 => { const k = (i * nr + j) * 3; return [pos[k]!, pos[k + 1]!, pos[k + 2]!]; };
    edge(T.map((_, i) => at(i, 0)));
    edge(T.map((_, i) => at(i, nr - 1)));
    edge(Rs.map((_, j) => at(0, j)));
    edge(Rs.map((_, j) => at(nt - 1, j)));
    const skirt = new THREE.BufferGeometry();
    skirt.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    skirt.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from({ length: sp.length / 3 }, (_, i) => [(sp[i * 3]! + sp[i * 3 + 2]!) / 40, sp[i * 3 + 1]! / 40]).flat(), 2));
    skirt.setIndex(si);
    skirt.computeVertexNormals();
    // one mesh per surface, sharing the points
    const parts = groups.map((gr) => {
      const g2 = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "color"]) g2.setAttribute(name, geo.attributes[name]!);
      g2.setIndex(gr);
      g2.computeBoundingSphere();
      return g2;
    });
    return { parts, skirt };
  }, []);
  const { parts, skirt } = g0;
  useLayoutEffect(() => () => { parts.forEach((x) => x.dispose()); skirt.dispose(); }, [parts, skirt]);
  const mats = useMemo(() => [
    rockMaterial({ tint: "#55534f", scale: 11 * DS, cracks: 0.75, dust: 0.12, bump: 1.2, vertexColors: true, seed: 3 }),
    rockMaterial({ tint: "#4a4844", scale: 8 * DS, wet: 0.85, cracks: 0.6, dust: 0, bump: 1.1, vertexColors: true, seed: 5 }),
    rockMaterial({ tint: "#44542f", scale: 7 * DS, cracks: 0.12, dust: 0, bump: 0.7, vertexColors: true, seed: 7 }),
    rockMaterial({ tint: "#8b5d40", scale: 2.5 * DS, cracks: 0.3, dust: 0.35, bump: 0.6, vertexColors: true, seed: 9 }),
  ], []);
  const skirtMat = useMemo(() => earthMaterial({
    layers: [{ name: "laterite", color: "#8a4f33", depth: 8 * DS }, { name: "murum", color: "#9a6b49", depth: 22 * DS }, { name: "weathered basalt", color: "#7a6c5e", depth: 70 * DS }, { name: "basalt", color: "#57524c", depth: 330 * DS }],
    top: 318 * DS, depth: 330 * DS, stones: 0.6, stone: 2 * DS, side: THREE.DoubleSide,
  }), []);
  return (
    <group>
      {parts.map((pg, i) => <mesh key={i} geometry={pg} material={mats[i]!} castShadow receiveShadow />)}
      {/* the cut sides, under the far hills */}
      <mesh geometry={skirt} material={skirtMat} receiveShadow />
    </group>
  );
};

// ---- the water --------------------------------------------------------------------------------------------------------

/** the white streams as ribbons on the rock: `lift` metres off it, `widen` times their width */
function ribbons(lift: number, widen: number, seed: string): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], uv1: number[] = [], idx: number[] = [];
  const COLS = 7;
  STREAMS.forEach((st, si) => {
    const hi = st.keys[0]![0], lo = st.keys[st.keys.length - 1]![0];
    const rows = R_SAMPLES.filter((r) => r <= hi && r >= lo).reverse();
    if (rows.length < 2) return;
    const base = pos.length / 3;
    let v = 0;
    let prev: V3 | null = null;
    const jig = rnd(seed, si) * 13;
    rows.forEach((r) => {
      const hw = Math.max(0.05, streamHW(st, r) * widen), c = streamC(st, r);
      const face = faceness(r);
      const off = lift + 1.6 * face;
      const mid = surface(c / DD.R, r);
      if (prev) v += Math.hypot(mid[0] - prev[0], mid[1] - prev[1], mid[2] - prev[2]);
      prev = mid;
      for (let k = 0; k <= COLS; k++) {
        const u = k / COLS, lat = c + (u - 0.5) * 2 * hw, th = lat / DD.R;
        const p = surface(th, r), n = surfNormal(th, r);
        const o = off + 0.35 * hw * Math.sin(Math.PI * u) * (0.3 + 0.7 * face);
        pos.push(p[0] + n[0] * o, p[1] + n[1] * o, p[2] + n[2] * o);
        uv.push((u - 0.5) * (2 * hw) / 9 + 0.5 + jig * 0.05, v / 34 + jig);   // streaks: one tile every 9 m across
        uv1.push(u, v / 34 + jig);                                             // edges: once across the stream
      }
    });
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < COLS; k++) {
      const a = base + i * (COLS + 1) + k, b = a + 1, c = a + COLS + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("uv1", new THREE.Float32BufferAttribute(uv1, 2));
  g.setIndex(idx);
  // lit as a curtain facing out of the cliff everywhere, so a ledge never shows as a band of other light
  const pa = g.attributes.position as THREE.BufferAttribute, nrm: number[] = [];
  for (let i = 0; i < pa.count; i++) {
    const th = Math.atan2(pa.getX(i), DD.cz - pa.getZ(i));
    const v = new THREE.Vector3(-Math.sin(th), 0.45, Math.cos(th)).normalize();
    nrm.push(v.x, v.y, v.z);
  }
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  return g;
}
/** a flat pool outline in plan from polar points (r, lateral m) */
function poolGeometry(pts: [number, number][]): THREE.BufferGeometry {
  const sh = new THREE.Shape(pts.map(([r, lat]) => { const th = lat / DD.R; return new THREE.Vector2(r * Math.sin(th), -(DD.cz - r * Math.cos(th))); }));
  return new THREE.ShapeGeometry(sh, 12).rotateX(-Math.PI / 2);
}
const arcPts = (r0: number, r1: number, lat: number, n = 24): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) out.push([r0, -lat + (2 * lat * i) / n]);
  for (let i = n; i >= 0; i--) out.push([r1, -lat + (2 * lat * i) / n]);
  return out;
};
/** a sloping water strip that follows the stream's bed, `lift` above it */
function streamStrip(r0: number, r1: number, hw: number, lift: number): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  const rows = stations(r0, r1, 1.5), COLS = 6;
  rows.forEach((r) => { for (let k = 0; k <= COLS; k++) { const lat = (k / COLS - 0.5) * 2 * hw, th = lat / DD.R; const p = place(th * DD.R, r - DD.R, 0); pos.push(p[0], centre(r) - 2.5 + lift, p[2]); } });
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < COLS; k++) { const a = i * (COLS + 1) + k, b = a + 1, c = a + COLS + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const polar = (r: number, lat: number): V3 => place(lat, r - DD.R, 0);

/** the falls in full monsoon flow: the plateau river, the streams down the three faces and the lower cascade, the pool
 * behind the bridge, the stream under it, the lower pool and the stream out along the valley. `t` seconds; `flow` 0..1
 * thins the streams (1 = full monsoon). */
export const FallsWater: React.FC<{ t: number; flow?: number }> = ({ t, flow = 1 }) => {
  const geo = useMemo(() => ({
    body: ribbons(0.45, 1, "b"), veil: ribbons(1.6, 1.22, "v"),
    mid: poolGeometry(arcPts(327, 364, 58)), under: streamStrip(286, 332, 15, 1.4), low: poolGeometry(arcPts(163.5, 206, 42)),
    out: streamStrip(DD.r0, 164, 8.5, 1.6),
  }), []);
  const mats = useMemo(() => {
    const t1 = fallTex("a", 1), t2 = fallTex("b", 0.6).clone();
    const e1 = edgeTex("a"), e2 = edgeTex("b").clone();
    e1.channel = 1; e2.channel = 1; e2.needsUpdate = true;
    const body = new THREE.MeshStandardMaterial({ map: t1, alphaMap: e1, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.5, color: "#ffffff", emissive: "#a9b4b8", emissiveIntensity: 0.32, envMapIntensity: 0.9 });
    const veil = new THREE.MeshStandardMaterial({ map: t2, alphaMap: e2, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.6, color: "#f3f6f6", emissive: "#a9b4b8", emissiveIntensity: 0.3, opacity: 0.75 });
    t2.needsUpdate = true;
    const pool = riverMaterial();
    return { body, veil, pool, t1, t2, e1, e2 };
  }, []);
  // the water falls: the streaks run down at about 14 m/s on the body and 9 m/s on the veil (one tile is 34 m)
  mats.t1.offset.set(0, -((t * 14) / 34) % 1); mats.e1.offset.set(0, -((t * 14) / 34) % 1);
  mats.t2.offset.set(0, -((t * 9) / 34) % 1); mats.e2.offset.set(0, -((t * 9) / 34) % 1);
  mats.body.opacity = mix(0.5, 0.95, cl(flow));
  mats.veil.opacity = 0.42 * cl(flow);
  const u = mats.pool.userData.u as Record<string, THREE.IUniform>;
  u.uRvT!.value = t; u.uRvWave!.value = 0.18 * DS; u.uRvScale!.value = 5 * DS; u.uRvFoam!.value = 0.62;
  (u.uRvFlow!.value as THREE.Vector2).set(0, 1.6 * DS);
  const spots: [number, number, number][] = [[362, -31, 10], [362, -8, 14], [362, 14, 10], [362, 35, 8], [204, 1, 14], [204, -13, 9]];
  spots.forEach(([r, lat, rad], i) => { const p = polar(r, lat); (u.uRvBreak!.value as THREE.Vector3[])[i]!.set(p[0] * DS, p[2] * DS, rad * DS); });
  u.uRvN!.value = spots.length;
  mats.pool.color.set("#3a625a");
  (u.uRvShallow!.value as THREE.Color).set("#7fa79c");
  (u.uRvSpray!.value as THREE.Color).set("#f1f5f3");
  return (
    <group>
      <mesh geometry={geo.body} material={mats.body} renderOrder={3} />
      <mesh geometry={geo.veil} material={mats.veil} renderOrder={4} />
      <mesh geometry={geo.mid} material={mats.pool} position={[0, 90.8, 0]} receiveShadow />
      <mesh geometry={geo.under} material={mats.pool} receiveShadow />
      <mesh geometry={geo.low} material={mats.pool} position={[0, 3, 0]} receiveShadow />
      <mesh geometry={geo.out} material={mats.pool} receiveShadow />
    </group>
  );
};

// ---- spray and mist ---------------------------------------------------------------------------------------------------

function mistMaterial(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: "#f4f7f7", emissive: "#b8c0c2", emissiveIntensity: 0.45, map: puffTex(), transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vMsA;")
      .replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normalize(vec3(position.xy * 0.9, 0.8));")
      .replace("#include <project_vertex>", `
        vMsA = instanceMatrix[1][1];
        vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
        mvPosition.xy += position.xy * instanceMatrix[0][0] * length(modelMatrix[0].xyz);
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vMsA;")
      .replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.a *= vMsA; if (diffuseColor.a < 0.004) discard;");
  };
  m.customProgramCacheKey = () => "dudhsagar|mist";
  return m;
}
/** where the water lands: radius, height, half-spread across, how high the spray climbs, puff size, how many */
const MIST_ZONES: { r: number; y: number; lat: number; c: number; rise: number; drift: number; size: [number, number]; n: number; a: number }[] = [
  { r: 390, y: 232, lat: 40, c: -8, rise: 50, drift: 26, size: [34, 64], n: 14, a: 0.05 },
  { r: 370, y: 154, lat: 50, c: -6, rise: 60, drift: 30, size: [40, 76], n: 18, a: 0.06 },
  // the veil off the pool behind the bridge, rising and rolling thin over the viaduct
  { r: 342, y: 92, lat: 62, c: -4, rise: 95, drift: 62, size: [46, 96], n: 30, a: 0.065 },
  { r: 236, y: 46, lat: 26, c: 0, rise: 30, drift: 18, size: [24, 44], n: 10, a: 0.05 },
  { r: 194, y: 4, lat: 42, c: 0, rise: 60, drift: 34, size: [36, 72], n: 20, a: 0.065 },
];
/** where the water hits a ledge or a pool: (radius, height) of the landing; the foam bursts there across the streams */
const FOAM_LINES: [number, number][] = [[401, 231], [381, 152], [361, 91], [202, 3.5]];
/** spray and mist drifting up and toward the viewer where each tier lands; `mist` 0..1 */
export const FallsMist: React.FC<{ t: number; mist?: number }> = ({ t, mist = 1 }) => {
  const mat = useMemo(mistMaterial, []);
  const geo = useMemo(() => new THREE.PlaneGeometry(2, 2), []);
  const max = MIST_ZONES.reduce((a, z) => a + z.n, 0);
  const mats: THREE.Matrix4[] = [], foam: THREE.Matrix4[] = [];
  FOAM_LINES.forEach(([fr, fy], li) => {
    const live = STREAMS.filter((st) => streamHW(st, fr + 1.5) > 0.5);
    for (let i = 0; i < 70; i++) {
      const k = li * 1000 + i, st = live[Math.floor(rnd("fs", k) * live.length)];
      if (!st) continue;
      const hw = streamHW(st, fr + 1.5);
      const period = 1.6 + rnd("fp", k) * 1.6, age = fract(t / period + rnd("ff", k));
      const lat = streamC(st, fr) + (rnd("fl", k) * 2 - 1) * hw * 0.95;
      const p = polar(fr - 2 - rnd("fr", k) * 4 - 4 * age, lat);
      const rad = (2.5 + rnd("fz", k) * 4.5) * (0.6 + 0.8 * age);
      const alpha = cl(mist + 0.4) * (0.5 + 0.35 * rnd("fa", k)) * Math.sin(Math.PI * age) ** 0.6;
      foam.push(new THREE.Matrix4().set(rad, 0, 0, p[0], 0, alpha, 0, fy + 1 + 7 * age * (0.5 + rnd("fh", k)), 0, 0, 1, p[2], 0, 0, 0, 1));
    }
  });
  MIST_ZONES.forEach((z, zi) => {
    for (let i = 0; i < z.n; i++) {
      const k = zi * 100 + i;
      const period = 7 + rnd("mp", k) * 6, age = fract(t / period + rnd("mf", k));
      const lat = z.c + (rnd("ml", k) * 2 - 1) * z.lat + (rnd("md", k) - 0.5) * 16 * age;
      const r = z.r - 6 - rnd("mr", k) * 10 - z.drift * age;
      const p = polar(r, lat);
      const rad = mix(z.size[0], z.size[1], rnd("ms", k)) * (0.7 + 0.7 * age);
      const alpha = cl(mist) * z.a * (0.6 + 0.8 * rnd("ma", k)) * Math.sin(Math.PI * age) ** 0.7;
      if (alpha < 0.005) continue;
      mats.push(new THREE.Matrix4().set(rad, 0, 0, p[0], 0, alpha, 0, z.y + z.rise * age + rad * 0.2, 0, 0, 1, p[2], 0, 0, 0, 1));
    }
  });
  const ref = useRef<THREE.InstancedMesh>(null), fref = useRef<THREE.InstancedMesh>(null);
  const fmat = useMemo(() => { const m = mistMaterial(); m.emissiveIntensity = 0.6; m.map = foamTex(); return m; }, []);
  useLayoutEffect(() => {
    for (const [m, list] of [[ref.current, mats], [fref.current, foam]] as const) {
      if (!m) continue;
      m.count = list.length;
      list.forEach((x, i) => m.setMatrixAt(i, x));
      m.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <group>
      <instancedMesh ref={fref} args={[geo, fmat, FOAM_LINES.length * 70]} frustumCulled={false} renderOrder={5} />
      <instancedMesh ref={ref} args={[geo, mat, max]} frustumCulled={false} renderOrder={6} />
    </group>
  );
};

// ---- the viaduct ----------------------------------------------------------------------------------------------------------

const W2 = DD.width / 2;
/** formation (deck) level at s */
const deckY = (s: number) => railY(s) - 0.95;
export const archCentre = (k: number) => -DD.half + DD.span / 2 + k * (DD.span + DD.pier);
export const springY = (k: number) => deckY(archCentre(k)) - DD.cover - DD.span / 2;
/** the underside of the bridge at s: the arch's intrados, or the footings under a pier */
function soffit(s: number): number {
  const rA = DD.span / 2;
  for (let k = 0; k < DD.arches; k++) {
    const c = archCentre(k), d = s - c;
    if (Math.abs(d) < rA) return springY(k) + Math.sqrt(rA * rA - d * d);
  }
  return DD.found;
}
const VIA_SS = (() => {
  const out = stations(-DD.abut, DD.abut, 0.5);
  const rA = DD.span / 2;
  for (let k = 0; k < DD.arches; k++) {
    const c = archCentre(k);
    for (let i = 1; i < 40; i++) out.push(c - rA * Math.cos((i / 40) * Math.PI));
    out.push(c - rA - 0.0005, c - rA + 0.0005, c + rA - 0.0005, c + rA + 0.0005);
  }
  return [...new Set(out.map((x) => Math.round(x * 1e5) / 1e5))].sort((a, b) => a - b);
})();
const DRAINS = Array.from({ length: 2 * DD.arches - 1 }, (_, i) => -DD.half + 5.5 + i * 7);
/** weathering on the masonry: damp and moss low down, dark streaks under the drains, a cleaner top */
function viaColour(_p: V3, s: number, _n: number, y: number): [number, number, number] {
  const low = 1 - sm(DD.found + 4, DD.found + 13, y);
  let streak = 0;
  for (const d of DRAINS) streak = Math.max(streak, (1 - sm(0.15, 0.6, Math.abs(s - d))) * sm(deckY(s) - 0.4, deckY(s) - 2, y) * (1 - sm(deckY(s) - 2, deckY(s) - 10, y) * 0.6));
  const v = 1 + 0.08 * vnoise(s / 3, y / 3);
  const k = v * (1 - 0.4 * streak) * (1 - 0.25 * low);
  return [k * mix(1, 0.8, low), k * mix(1, 0.95, low), k * mix(1, 0.72, low)];
}
/** a voussoir ring of one arch on one face (wedges with a keystone), in the arch's own frame (x along, y up, z across) */
function voussoirs(z0: number, z1: number): THREE.BufferGeometry {
  const rA = DD.span / 2, N = 19, gap = 0.012;
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < N; i++) {
    const a0 = Math.PI - (i / N) * Math.PI - gap, a1 = Math.PI - ((i + 1) / N) * Math.PI + gap;
    const key = i === (N - 1) / 2;
    const ro = rA + (key ? 1.05 : i % 2 ? 0.62 : 0.78);
    const sh = new THREE.Shape();
    sh.moveTo(Math.cos(a0) * rA, Math.sin(a0) * rA);
    sh.lineTo(Math.cos(a0) * ro, Math.sin(a0) * ro);
    sh.lineTo(Math.cos(a1) * ro, Math.sin(a1) * ro);
    sh.lineTo(Math.cos(a1) * rA, Math.sin(a1) * rA);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
    g.translate(0, 0, z0);
    parts.push(g.toNonIndexed());
  }
  return mergeGeometries(parts)!;
}

/** the masonry viaduct: eight semicircular arches on piers, spandrel walls, the string course, parapets with coping and
 * end posts, voussoir rings, pilasters and impost bands downstream, cutwaters upstream */
export const BraganzaViaduct: React.FC = () => {
  const m = useMats();
  const g = useMemo(() => {
    const body = sweep(VIA_SS, (s) => rect(-W2, W2, soffit(s), deckY(s), 8), { flat: true, tile: 6, colour: viaColour });
    const string = sweep(stations(-DD.abut - 0.4, DD.abut + 0.4, 1), (s) => rect(-W2 - 0.24, W2 + 0.24, deckY(s) - 0.45, deckY(s) - 0.08), { tile: 2 });
    const parapets = mergeGeometries([
      sweep(stations(-DD.abut, DD.abut, 1), (s) => rect(-W2, -W2 + 0.45, deckY(s) - 0.1, deckY(s) + 1.0, 2), { tile: 6, colour: viaColour }),
      sweep(stations(-DD.abut, DD.abut, 1), (s) => rect(W2 - 0.45, W2, deckY(s) - 0.1, deckY(s) + 1.0, 2), { tile: 6, colour: viaColour }),
    ])!;
    const coping = mergeGeometries([
      sweep(stations(-DD.abut, DD.abut, 1), (s) => rect(-W2 - 0.07, -W2 + 0.52, deckY(s) + 1.0, deckY(s) + 1.17), { tile: 2 }),
      sweep(stations(-DD.abut, DD.abut, 1), (s) => rect(W2 - 0.52, W2 + 0.07, deckY(s) + 1.0, deckY(s) + 1.17), { tile: 2 }),
      // end posts
      ...[-1, 1].flatMap((e) => [-1, 1].map((side) => {
        const s0 = e > 0 ? DD.abut - 1.6 : -DD.abut, s1 = s0 + 1.6;
        const n0 = side < 0 ? -W2 - 0.15 : W2 - 0.65, n1 = n0 + 0.8;
        return sweep(stations(s0, s1, 0.4), (s) => rect(n0, n1, deckY(s) - 0.2, deckY(s) + 1.55), { tile: 2 });
      })),
    ])!;
    const piers: THREE.BufferGeometry[] = [], cut: THREE.BufferGeometry[] = [];
    for (let k = 0; k <= DD.arches; k++) {
      // pier k stands between arch k-1 and arch k (k = 0 and k = arches are the abutments' faces)
      const left = k === 0 ? -DD.half - 2.2 : archCentre(k - 1) + DD.span / 2, right = k === DD.arches ? DD.half + 2.2 : archCentre(k) - DD.span / 2;
      const sy = springY(Math.min(k, DD.arches - 1));
      const pc = (left + right) / 2, hw = (right - left) / 2;
      piers.push(sweep(stations(pc - hw * 0.7, pc + hw * 0.7, 0.5), () => rect(-W2 - 0.45, -W2 + 0.02, DD.found, sy - 0.05, 4), { tile: 2 }));
      piers.push(sweep(stations(left - 0.35, right + 0.35, 0.5), () => rect(-W2 - 0.62, -W2 + 0.02, sy - 0.05, sy + 0.42), { tile: 2 }));
      if (k > 0 && k < DD.arches) {
        // a pointed cutwater facing the water, capped by a sloping stone hood
        cut.push(sweep(stations(left, right, 0.25), (s) => {
          const out = 1.7 * Math.max(0.015, 1 - Math.abs(s - pc) / hw);
          return rect(W2 - 0.02, W2 + out, DD.found, sy - 1.2, 4);
        }, { tile: 6, colour: viaColour }));
        cut.push(sweep(stations(left, right, 0.25), (s) => {
          const out = 1.75 * Math.max(0.015, 1 - Math.abs(s - pc) / hw);
          return [[W2 - 0.02, sy - 1.2], [W2 + out + 0.06, sy - 1.2], [W2 - 0.02, sy + 0.2]];
        }, { tile: 2 }));
      }
    }
    const vous: THREE.BufferGeometry[] = [];
    for (let k = 0; k < DD.arches; k++) {
      const c = archCentre(k), sy = springY(k);
      for (const [z0, z1] of [[W2 - 0.16, W2 + 0.12], [-W2 - 0.12, -W2 + 0.16]] as const) vous.push(bend(voussoirs(z0, z1), c, sy));
    }
    return {
      body, string, parapets, coping,
      piers: mergeGeometries(piers.map((x) => x.index ? x.toNonIndexed() : x))!,
      cut: mergeGeometries(cut.map((x) => x.index ? x.toNonIndexed() : x).map((x) => { if (!x.attributes.color) x.setAttribute("color", new THREE.Float32BufferAttribute(new Array(x.attributes.position!.count * 3).fill(0.92), 3)); return x; }))!,
      vous: mergeGeometries(vous)!,
    };
  }, []);
  useLayoutEffect(() => () => Object.values(g).forEach((x) => x.dispose()), [g]);
  return (
    <group>
      <mesh geometry={g.body} material={m.masonry} castShadow receiveShadow />
      <mesh geometry={g.parapets} material={m.masonry} castShadow receiveShadow />
      <mesh geometry={g.string} material={m.coping} castShadow receiveShadow />
      <mesh geometry={g.coping} material={m.coping} castShadow receiveShadow />
      <mesh geometry={g.piers} material={m.dressed} castShadow receiveShadow />
      <mesh geometry={g.cut} material={m.masonry} castShadow receiveShadow />
      <mesh geometry={g.vous} material={m.dressed} castShadow receiveShadow />
    </group>
  );
};

// ---- the track ------------------------------------------------------------------------------------------------------------

/** a flat-bottom rail's section about its centre n, top at 0 */
const RAIL: Loop = [[-0.068, -0.16], [0.068, -0.16], [0.068, -0.148], [0.01, -0.136], [0.01, -0.05], [0.036, -0.042], [0.036, -0.012], [-0.036, -0.012], [-0.036, -0.042], [-0.01, -0.05], [-0.01, -0.136], [-0.068, -0.148]];
const TRACK_END = DD.portal + DD.tunnel - 1;
/** the broad-gauge line on its ledge and over the bridge: ballast, concrete sleepers with their clips, two rails (rusty
 * sides, bright worn heads) and the guard rails inside them on the bridge */
export const GhatTrack: React.FC = () => {
  const m = useMats();
  const g = useMemo(() => {
    const ss = stations(DD.s0, TRACK_END, 1);
    const ballast = sweep(ss, (s) => { const y = railY(s); return [[-2.35, y - 1.18], [2.35, y - 1.18], [1.72, y - 0.27], [-1.72, y - 0.27]]; }, { tile: 1.5 });
    const rn = DD.gauge / 2 + 0.036;
    const side = mergeGeometries([rn, -rn].map((c) => sweep(ss, (s) => RAIL.map(([n, y]) => [c + n, railY(s) + y] as [number, number]))).concat(
      [0.62, -0.62].map((c) => sweep(stations(-DD.abut - 4, DD.abut + 4, 1), (s) => RAIL.map(([n, y]) => [c + n * 0.8, railY(s) - 0.03 + y * 0.8] as [number, number])))))!;
    const head = mergeGeometries([rn, -rn].map((c) => sweep(ss, (s) => rect(c - 0.034, c + 0.034, railY(s) - 0.014, railY(s) + 0.002), { caps: false })))!;
    const sleeper = new THREE.BoxGeometry(2.75, 0.21, 0.25);
    const clipG = new THREE.BoxGeometry(0.16, 0.06, 0.12);
    const sl: THREE.Matrix4[] = [], cl0: THREE.Matrix4[] = [];
    for (let s = DD.s0 + 0.3; s < TRACK_END; s += 0.6) {
      sl.push(onLine(s, 0, railY(s) - 0.265));
      for (const n of [rn - 0.11, rn + 0.11, -rn - 0.11, -rn + 0.11]) cl0.push(onLine(s, n, railY(s) - 0.14));
    }
    // onLine turns local x across the line and local z along it
    return { ballast, side, head, sleeper, clipG, sl, cl0 };
  }, []);
  return (
    <group>
      <mesh geometry={g.ballast} material={m.ballast} receiveShadow castShadow />
      <mesh geometry={g.side} material={m.railSide} castShadow receiveShadow />
      <mesh geometry={g.head} material={m.railHead} receiveShadow />
      <Instances geo={g.sleeper} mat={m.sleeper} mats={g.sl} />
      <Instances geo={g.clipG} mat={m.clip} mats={g.cl0} shadow={false} />
    </group>
  );
};

/** the battered rubble retaining wall that holds the ledge on the valley side, with its coping */
export const LedgeWalls: React.FC = () => {
  const m = useMats();
  const g = useMemo(() => {
    const runs: [number, number][] = [[DD.s0, -57.5], [57.5, DD.portal - 6]];
    const parts = runs.flatMap(([a, b]) => {
      const ss = stations(a, b, 1);
      return [
        sweep(ss, (s) => { const nf = ledgeFront(s), y = railY(s); return [[nf - 1.55, y - 9], [nf + 0.2, y - 9], [nf + 0.2, y - 0.8], [nf - 0.75, y - 0.8]]; }, { tile: 6, colour: (_p, s, _n, y) => viaColour(_p, s * 0.7 + 3, 0, y - railY(s) + DD.found + 9) }),
      ];
    });
    const cop = runs.map(([a, b]) => sweep(stations(a, b, 1), (s) => { const nf = ledgeFront(s), y = railY(s); return rect(nf - 0.9, nf + 0.25, y - 0.82, y - 0.62); }, { tile: 2 }));
    return { wall: mergeGeometries(parts)!, cop: mergeGeometries(cop)! };
  }, []);
  return (
    <group>
      <mesh geometry={g.wall} material={m.wall} castShadow receiveShadow />
      <mesh geometry={g.cop} material={m.coping} castShadow receiveShadow />
    </group>
  );
};

/** the viewing ledge west of the bridge: stone paving, a painted railing on posts, and stone benches */
export const ViewingLedge: React.FC = () => {
  const m = useMats();
  const g = useMemo(() => {
    const [a, b] = DD.ledge;
    const ss = stations(a - 1, b + 1, 0.5);
    const pave = sweep(ss, (s) => { const y = railY(s); return rect(ledgeFront(s) + 0.2, -2.6, y - 1.08, y - 0.93); }, { tile: 2 });
    const yR = (s: number) => railY(s) - 0.93;
    const nR = (s: number) => ledgeFront(s) + 0.45;
    const pipe = (h: number) => sweep(stations(a + 0.5, b - 0.5, 1), (s) => rect(nR(s) - 0.03, nR(s) + 0.03, yR(s) + h - 0.03, yR(s) + h + 0.03));
    const rails = mergeGeometries([pipe(1.08), pipe(0.58)])!;
    const post = new THREE.CylinderGeometry(0.04, 0.045, 1.12, 8).translate(0, 0.56, 0);
    const posts: THREE.Matrix4[] = [];
    for (let s = a + 0.5; s <= b - 0.5 + 1e-6; s += 1.8) posts.push(onLine(s, nR(s), yR(s)));
    const seat = new THREE.BoxGeometry(2.2, 0.12, 0.55);
    const leg = new THREE.BoxGeometry(0.18, 0.42, 0.5);
    const seats: THREE.Matrix4[] = [], legs: THREE.Matrix4[] = [];
    for (const s of [a + 5, a + 12, a + 19]) {
      const n = (ledgeFront(s) + -2.6) / 2 - 0.6;
      seats.push(onLine(s, n, yR(s) + 0.46, [1, 1, 1], Math.PI / 2));
      for (const d of [-0.9, 0.9]) legs.push(onLine(s + d, n, yR(s) + 0.21, [1, 1, 1], Math.PI / 2));
    }
    return { pave, rails, post, posts, seat, leg, seats, legs };
  }, []);
  return (
    <group>
      <mesh geometry={g.pave} material={m.coping} receiveShadow castShadow />
      <mesh geometry={g.rails} material={m.railing} castShadow />
      <Instances geo={g.post} mat={m.railing} mats={g.posts} />
      <Instances geo={g.seat} mat={m.bench} mats={g.seats} />
      <Instances geo={g.leg} mat={m.bench} mats={g.legs} />
      {VISITORS.map((v, i) => {
        const feet = trackPoint(v.s, v.n, -0.93), yaw = v.yaw;
        const w = (x: number, y: number, z: number): V3 => [feet[0] + x * Math.cos(yaw) + z * Math.sin(yaw), feet[1] + y, feet[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
        const hands: [V3, V3] = v.point ? [w(0.05, 0.78, -0.28), w(0.55, 1.55, 0.25)] : [w(0.08, 0.76, -0.27), w(0.08, 0.76, 0.27)];
        return <Person key={i} feet={feet} yaw={yaw} hands={hands} lean={0.05} shirt={v.shirt} />;
      })}
    </group>
  );
};
/** tourists on the viewing ledge looking at the falls, one pointing */
const VISITORS: { s: number; n: number; yaw: number; shirt: string; point?: boolean }[] = [
  { s: -93, n: -7.5, yaw: 0.9, shirt: "#c0392b" }, { s: -91.6, n: -8.2, yaw: 0.75, shirt: "#f1c40f", point: true },
  { s: -86, n: -6.8, yaw: 0.85, shirt: "#2e86c1" }, { s: -82, n: -8.6, yaw: 1.0, shirt: "#f4f1ea" }, { s: -80.8, n: -7.4, yaw: 0.7, shirt: "#1e8449" },
];

// ---- the tunnel ------------------------------------------------------------------------------------------------------------

/** a horseshoe opening: half-width w, upright to h, a round top */
function horseshoe(w: number, h: number, y0: number, hole = false): THREE.Path {
  const p = hole ? new THREE.Path() : new THREE.Shape();
  p.moveTo(-w, y0); p.lineTo(w, y0); p.lineTo(w, h);
  p.absarc(0, h, w, 0, Math.PI, false);
  p.lineTo(-w, y0);
  return p;
}
/** the tunnel mouth in its rock cutting east of the bridge: a masonry portal with pilasters, a voussoir ring, a
 * parapet and coping, soot over the opening, angled wing walls, and the dark lined bore going in */
export const TunnelPortal: React.FC = () => {
  const m = useMats();
  const s = DD.portal - 0.4;
  const p = trackPoint(s);
  const g = useMemo(() => {
    const face = new THREE.Shape();
    face.moveTo(-9.5, -9); face.lineTo(9.5, -9); face.lineTo(9.5, 12.6); face.lineTo(-9.5, 12.6); face.closePath();
    face.holes.push(horseshoe(2.95, 4.6, -1.2, true));
    const faceG = new THREE.ExtrudeGeometry(face, { depth: 1.6, bevelEnabled: false, curveSegments: 24 });
    const pil = mergeGeometries([-1, 1].map((e) => new THREE.BoxGeometry(1.6, 21.6, 0.5).translate(e * 6.6, 1.8, -0.2).toNonIndexed()))!;
    const para = mergeGeometries([new THREE.BoxGeometry(19.4, 0.9, 1.9).translate(0, 13.05, 0.8).toNonIndexed(), new THREE.BoxGeometry(19.8, 0.22, 2.1).translate(0, 13.6, 0.8).toNonIndexed(), new THREE.BoxGeometry(19.6, 0.35, 0.4).translate(0, 9.4, -0.15).toNonIndexed()])!;
    const ring: THREE.BufferGeometry[] = [];
    const N = 13, rA = 2.95;
    for (let i = 0; i < N; i++) {
      const a0 = Math.PI - (i / N) * Math.PI - 0.01, a1 = Math.PI - ((i + 1) / N) * Math.PI + 0.01, ro = rA + (i === 6 ? 0.95 : 0.7);
      const sh = new THREE.Shape();
      sh.moveTo(Math.cos(a0) * rA, 4.6 + Math.sin(a0) * rA); sh.lineTo(Math.cos(a0) * ro, 4.6 + Math.sin(a0) * ro);
      sh.lineTo(Math.cos(a1) * ro, 4.6 + Math.sin(a1) * ro); sh.lineTo(Math.cos(a1) * rA, 4.6 + Math.sin(a1) * rA); sh.closePath();
      ring.push(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }).translate(0, 0, -0.22).toNonIndexed());
    }
    // quoins up the opening's sides
    for (const e of [-1, 1]) for (let k = 0; k < 6; k++) ring.push(new THREE.BoxGeometry(k % 2 ? 0.55 : 0.85, 0.9, 0.3).translate(e * (rA + (k % 2 ? 0.27 : 0.42)), -0.9 + k * 0.95 + 0.45, -0.07).toNonIndexed());
    const tube = new THREE.Shape();
    tube.moveTo(-3.7, -1.4); tube.lineTo(3.7, -1.4); tube.lineTo(3.7, 4.6); tube.absarc(0, 4.6, 3.7, 0, Math.PI, false); tube.lineTo(-3.7, -1.4);
    tube.holes.push(horseshoe(2.95, 4.6, -1.2, true));
    const tubeG = new THREE.ExtrudeGeometry(tube, { depth: DD.tunnel, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, 1.6);
    const wing = (e: number) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, -6); sh.lineTo(-9, -6); sh.lineTo(-9, 2.5); sh.lineTo(0, 12); sh.closePath();
      const w = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false }).rotateY(-Math.PI / 2);
      return w.rotateY(e * 0.32).translate(e * 9.4, 0, 0.3).toNonIndexed();
    };
    const wings = mergeGeometries([wing(-1), wing(1)])!;
    for (const x of [faceG, wings]) { const uv = x.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6); }
    return { faceG, pil, para, ring: mergeGeometries(ring)!, tubeG, wings };
  }, []);
  return (
    <group position={p} rotation={[0, Math.PI / 2 - s / DD.R, 0]}>
      <mesh geometry={g.faceG} material={m.portal} castShadow receiveShadow />
      <mesh geometry={g.pil} material={m.dressed} castShadow receiveShadow />
      <mesh geometry={g.para} material={m.coping} castShadow receiveShadow />
      <mesh geometry={g.ring} material={m.dressed} castShadow receiveShadow />
      <mesh geometry={g.wings} material={m.portal} castShadow receiveShadow />
      <mesh geometry={g.tubeG} material={m.tunnel} />
      <mesh position={[0, 3, DD.tunnel + 1.4]} material={m.black}><planeGeometry args={[8, 10]} /></mesh>
      <mesh position={[0, 6.6, -0.27]} rotation={[0, Math.PI, 0]} material={m.soot}><planeGeometry args={[9, 7]} /></mesh>
    </group>
  );
};

// ---- the forest and the boulders --------------------------------------------------------------------------------------

const paint = (g: THREE.BufferGeometry, c: V3) => { const n = g.attributes.position!.count; g.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => c[i % 3]!), 3)); return g; };
/** a lumpy crown piece: an icosahedron with a jittered skin, `r` across (x, y, z radii), at `at`, smooth round normals */
function lump(at: V3, r: V3, seed: number, detail = 1, shade = 1): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, detail).toNonIndexed();
  const p = g.attributes.position as THREE.BufferAttribute, nr = g.attributes.normal as THREE.BufferAttribute;
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k), y = p.getY(k), z = p.getZ(k);
    const j = 1 + (detail === 0 ? 0.45 : 0.24) * (hash(Math.round(x * 50) + seed * 7, Math.round(y * 50) + Math.round(z * 31)) - 0.5);
    p.setXYZ(k, at[0] + x * j * r[0], at[1] + y * j * r[1], at[2] + z * j * r[2]);
    const v = new THREE.Vector3(x / r[0], (y + 0.25) / r[1], z / r[2]).normalize();
    nr.setXYZ(k, v.x, v.y, v.z);
  }
  // a little darker underneath: the crown shades itself
  const c: number[] = [];
  for (let k = 0; k < p.count; k++) { const yy = (p.getY(k) - at[1]) / r[1]; const v = shade * (0.5 + 0.5 * sm(-1, 0.9, yy)); c.push(v, v * 1.02, v * 0.96); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  return g;
}
const trunk = (h: number, r0: number, lean: V3 = [0, 0, 0]) => {
  const g = new THREE.CylinderGeometry(r0 * 0.65, r0, h, 6, 3, true).translate(0, h / 2, 0).toNonIndexed();
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let k = 0; k < p.count; k++) { const t = p.getY(k) / h; p.setXYZ(k, p.getX(k) + lean[0] * t * t, p.getY(k), p.getZ(k) + lean[2] * t * t); }
  g.computeVertexNormals();
  return paint(g, [0.42, 0.34, 0.27]);
};
type TreeKind = "round" | "cluster" | "emergent" | "column" | "palm" | "bamboo";
/** one unit tall, about one wide: the shapes of the Ghats' moist forest */
function treeGeometry(kind: TreeKind, seed: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const R = (k: number) => rnd(`tg${kind}${seed}`, k);
  if (kind === "round") {
    // a crown of many lobes at different heights round a trunk that shows below them
    parts.push(trunk(0.55, 0.035, [(R(50) - 0.5) * 0.1, 0, (R(51) - 0.5) * 0.1]));
    const n = 8 + (seed % 3);
    for (let i = 0; i < n; i++) {
      const a = R(i) * TAU, d = i < 2 ? R(i + 60) * 0.08 : 0.14 + R(i + 9) * 0.22, rr = 0.13 + R(i + 18) * 0.12;
      parts.push(lump([Math.cos(a) * d, 0.52 + R(i + 27) * 0.34, Math.sin(a) * d], [rr * (0.9 + 0.4 * R(i + 70)), rr * (0.7 + 0.3 * R(i + 71)), rr * (0.9 + 0.4 * R(i + 72))], seed * 10 + i, 0, 0.8 + 0.35 * R(i + 36)));
    }
  } else if (kind === "cluster") {
    // a broad spreading crown of separate clumps on forked limbs, sky between them
    parts.push(trunk(0.42, 0.03, [0.14, 0, 0.05]), trunk(0.4, 0.025, [-0.12, 0, -0.07]), trunk(0.36, 0.02, [0.02, 0, 0.15]));
    for (let i = 0; i < 10; i++) {
      const a = R(i) * TAU, d = 0.1 + R(i + 9) * 0.38, rr = 0.1 + R(i + 18) * 0.1;
      parts.push(lump([Math.cos(a) * d, 0.42 + R(i + 27) * 0.32, Math.sin(a) * d], [rr * 1.3, rr * 0.75, rr * 1.3], seed * 10 + i, 0, 0.78 + 0.35 * R(i + 36)));
    }
  } else if (kind === "emergent") {
    // a tall straight bole, buttressed, with a flat umbrella crown standing over the canopy
    parts.push(trunk(0.8, 0.03));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + R(i), d = i === 0 ? 0 : 0.2 + R(i + 9) * 0.08;
      parts.push(lump([Math.cos(a) * d, 0.84 + R(i + 18) * 0.08, Math.sin(a) * d], [0.18 + R(i + 27) * 0.06, 0.13, 0.18 + R(i + 27) * 0.06], seed * 10 + i, 1, 0.85 + 0.25 * R(i + 36)));
    }
  } else if (kind === "column") {
    parts.push(trunk(0.3, 0.025));
    for (let i = 0; i < 4; i++) parts.push(lump([(R(i) - 0.5) * 0.08, 0.3 + i * 0.17, (R(i + 9) - 0.5) * 0.08], [0.2 - i * 0.03, 0.16, 0.2 - i * 0.03], seed * 10 + i, 1, 0.8 + 0.08 * i));
  } else if (kind === "palm") {
    // a curved ringed trunk and a head of drooping pinnate fronds
    const lean: V3 = [0.16, 0, 0.04];
    parts.push(trunk(0.82, 0.018, lean));
    const top: V3 = [lean[0] * 0.95, 0.82, lean[2] * 0.95];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU + R(i) * 0.4, L = 0.32 + R(i + 9) * 0.08, up = 0.1 + R(i + 18) * 0.12;
      const g = new THREE.PlaneGeometry(1, 1, 8, 2).toNonIndexed();
      const pa = g.attributes.position as THREE.BufferAttribute;
      const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
      for (let k = 0; k < pa.count; k++) {
        const u = pa.getX(k) + 0.5, v = pa.getY(k) * 2;          // u along the frond, v across
        const w = 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - 0.3 * u);
        const droop = up * u - 0.45 * u * u;
        const q = new THREE.Vector3(top[0], top[1] + droop * L * 2, top[2]).addScaledVector(dir, u * L).addScaledVector(side, v * w).add(new THREE.Vector3(0, -Math.abs(v) * w * 0.4, 0));
        pa.setXYZ(k, q.x, q.y, q.z);
      }
      g.computeVertexNormals();
      parts.push(paint(g, [0.78 + 0.2 * R(i + 27), 0.9, 0.62]));
    }
  } else {
    // bamboo: a clump of thin arching culms with feathery leaf sprays toward their tips
    for (let i = 0; i < 16; i++) {
      const a = R(i) * TAU, d = R(i + 9) * 0.08, h = 0.75 + R(i + 18) * 0.25, bend = 0.25 + R(i + 27) * 0.25;
      const g = trunk(h, 0.006, [Math.cos(a) * bend, 0, Math.sin(a) * bend]);
      g.translate(Math.cos(a) * d, 0, Math.sin(a) * d);
      parts.push(paint(g, [0.62, 0.66, 0.36]));
      for (let j = 0; j < 3; j++) {
        const t = 0.55 + j * 0.18;
        parts.push(lump([Math.cos(a) * (d + bend * t * t), h * t, Math.sin(a) * (d + bend * t * t)], [0.07, 0.05, 0.07], seed * 100 + i * 3 + j, 0, 0.95 + 0.2 * R(i * 3 + j + 40)));
      }
    }
  }
  return mergeGeometries(parts)!;
}
const LEAF = ["#3c6a28", "#4a7a2f", "#335d24", "#5a8a37", "#2c5020", "#678f3d", "#466f2b", "#3f6326", "#7a9a3c", "#2f4f2a", "#557a2a", "#6f8f48"];
const KINDS: { kind: TreeKind; seed: number; h: [number, number]; w: [number, number] }[] = [
  { kind: "round", seed: 1, h: [12, 24], w: [0.6, 0.85] }, { kind: "round", seed: 2, h: [12, 24], w: [0.6, 0.85] },
  { kind: "cluster", seed: 3, h: [11, 20], w: [0.9, 1.25] }, { kind: "emergent", seed: 4, h: [28, 40], w: [0.75, 0.95] },
  { kind: "column", seed: 5, h: [14, 24], w: [0.45, 0.6] }, { kind: "palm", seed: 6, h: [14, 22], w: [0.9, 1.1] },
  { kind: "bamboo", seed: 7, h: [12, 18], w: [0.55, 0.75] },
];
/** which kind stands at a place: palms low down, bamboo near water and on the lower slopes, a few emergents */
function pickKind(y: number, wet: number, u: number): number {
  if (y < 130 && u < 0.07) return 5;
  if (y < 220 && u > 0.93 - 0.25 * sm(0, 0.25, wet)) return 6;
  if (u > 0.07 && u < 0.105) return 3;
  if (u > 0.14 && u < 0.24) return 4;
  if (u > 0.24 && u < 0.48) return 2;
  return u < 0.7 ? 0 : 1;
}
/** may a tree stand at (th, r)? */
function treeHere(th: number, r: number): boolean {
  const f = field(th, r);
  const s = DD.R * th, n = r - DD.R, lat = Math.abs(s);
  const c = classify(th, r, f);
  if (c.cls !== 2 && !(c.cls === 0 && f.face < 0.2)) return false;
  if (c.wet > 0.25) return false;
  if (f.q < 0.5 && n > ledgeFront(s) - 2 && n < 7) return false;          // the line and its ledge
  if (lat < 66 && n > -12 && n < 10) return false;                         // the bridge
  if (s > DD.portal - 22 && s < DD.portal + 2 && Math.abs(n) < 13) return false;   // the portal and its cutting
  if (s > DD.portal - 48 && s < DD.portal && n > -34 && n < -5) return false;       // the view of the portal from the valley side
  if (s > DD.ledge[0] - 40 && s < DD.ledge[1] + 6 && n > -70 && n < -5) return false;  // the view of the viewing ledge from the valley
  const e = 1.2;
  const dy = Math.max(Math.abs(field(th + e / r, r).y - field(th - e / r, r).y), Math.abs(field(th, r + e).y - field(th, r - e).y)) / (2 * e);
  return dy < 2.6;
}
const treeMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 });
/** the forest on every slope that is not rock or water: a few thousand trees of six kinds (round and clustered
 * broadleaf crowns, emergents over the canopy, columnar trees, palms, bamboo), each its own size, lean and green */
export const GhatForest: React.FC<{ density?: number }> = ({ density = 1 }) => {
  const g = useMemo(() => {
    const geos = KINDS.map((k) => treeGeometry(k.kind, k.seed));
    const mats: THREE.Matrix4[][] = KINDS.map(() => []), cols: THREE.Color[][] = KINDS.map(() => []);
    const N = Math.round(16000 * density);
    for (let i = 0; i < N; i++) {
      const th = (rnd("tx", i) * 2 - 1) * (DD.th - 0.01), r = DD.r0 + 4 + rnd("tr", i) * (DD.r1 - DD.r0 - 8);
      if (rnd("ta", i) > r / DD.r1) continue;
      if (!treeHere(th, r)) continue;
      const f = field(th, r), y = f.y;
      const k = pickKind(y, wetness(th, r, f.a), rnd("tk", i)), K = KINDS[k]!;
      const h = mix(K.h[0], K.h[1], rnd("th", i)), w = h * mix(K.w[0], K.w[1], rnd("tw", i));
      const p = new THREE.Vector3(r * Math.sin(th), y - 1.2, DD.cz - r * Math.cos(th));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd("lx", i) - 0.5) * 0.14, rnd("ry", i) * TAU, (rnd("lz", i) - 0.5) * 0.14));
      mats[k]!.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(w, h, w)));
      const leaf = k === 6 ? "#8aa848" : k === 5 ? "#6c9a3a" : LEAF[Math.floor(rnd("tc", i) * LEAF.length)]!;
      cols[k]!.push(new THREE.Color(leaf).multiplyScalar(0.82 + rnd("tb", i) * 0.36));
    }
    return { geos, mats, cols };
  }, [density]);
  const mat = useMemo(treeMat, []);
  const two = useMemo(() => { const m = treeMat(); m.side = THREE.DoubleSide; return m; }, []);
  return (
    <group>
      {g.geos.map((geo, i) => <Instances key={i} geo={geo} mat={KINDS[i]!.kind === "palm" ? two : mat} mats={g.mats[i]!} colors={g.cols[i]!} />)}
    </group>
  );
};

// ---- the hills round the set, out to the horizon ------------------------------------------------------------------------

/** is (x, z) on the detailed set (polar region), with a margin in metres? */
function onSet(x: number, z: number, m = 0): boolean {
  const th = Math.atan2(x, DD.cz - z), r = Math.hypot(x, DD.cz - z);
  return Math.abs(th) < DD.th - m / Math.max(r, 1) && r > DD.r0 + m && r < DD.r1 - m;
}
/** the Ghats round the falls, out to 10 km: the plateau behind the escarpment, forested ridges either side and the
 * valley running away in front */
function landscape(x: number, z: number): number {
  const plateau = 318 + 30 * fbm(x / 420 + 3, z / 420) + 12 * fbm(x / 90, z / 90);
  const valley = Math.abs(x - 120 * Math.sin(z / 700));
  const front = 18 + 240 * sm(90, 1100, valley) + 110 * (fbm(x / 380 + 2, z / 380) + 0.25) + 22 * fbm(x / 70, z / 70);
  return Math.max(4, mix(front, plateau, sm(-40, -200, z)));
}
/** height of the hills at (x, z): the set's own edge where they meet it, blending into the landscape */
function farHeight(x: number, z: number): number {
  const th = Math.atan2(x, DD.cz - z), r = Math.hypot(x, DD.cz - z);
  if (onSet(x, z)) return field(th, r).y;
  const tc = Math.max(-DD.th, Math.min(DD.th, th)), rc = Math.max(DD.r0, Math.min(DD.r1, r));
  const ex = rc * Math.sin(tc), ez = DD.cz - rc * Math.cos(tc);
  const d = Math.hypot(x - ex, z - ez);
  return mix(field(tc, rc).y, landscape(x, z), sm(0, 380, d));
}
/** the hills all round the set, under a canopy, with trees near it; the set's ground hides the part they share */
export const FarHills: React.FC = () => {
  const g = useMemo(() => {
    const N = 240, cx = 0, cz = 120;
    const map = (u: number) => Math.sign(u) * (1100 * Math.abs(u) + 8900 * Math.abs(u) ** 4);
    const pos = new Float32Array((N + 1) * (N + 1) * 3), col = new Float32Array((N + 1) * (N + 1) * 3);
    const inside = new Uint8Array((N + 1) * (N + 1));
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const x = cx + map(-1 + (2 * i) / N), z = cz + map(-1 + (2 * j) / N), k = i * (N + 1) + j;
      pos.set([x, farHeight(x, z) - 1.5, z], k * 3);
      inside[k] = onSet(x, z, 3) ? 1 : 0;
      const v = 0.8 + 0.35 * sm(-0.5, 0.5, fbm(x / 60 + 7, z / 60));
      col.set([v * 0.95, v, v * 0.88], k * 3);
    }
    const idx: number[] = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j, b = a + N + 1, c = b + 1, d = a + 1;
      if (inside[a] && inside[b] && inside[c] && inside[d]) continue;
      idx.push(a, d, b, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // keep it facing up whatever the grid's handedness
    const nr = geo.attributes.normal as THREE.BufferAttribute;
    if (nr.getY(0) < 0) { const ix = geo.index!.array as Uint32Array | Uint16Array; for (let t = 0; t < ix.length; t += 3) { const q = ix[t + 1]!; ix[t + 1] = ix[t + 2]!; ix[t + 2] = q; } geo.computeVertexNormals(); }
    // trees thinning out with distance
    const tg = mergeGeometries([lump([0, 0.62, 0], [0.3, 0.26, 0.3], 111, 0), lump([0.2, 0.5, 0.1], [0.22, 0.2, 0.22], 114, 0), lump([-0.18, 0.55, -0.12], [0.2, 0.2, 0.22], 115, 0), paint(new THREE.CylinderGeometry(0.03, 0.04, 0.45, 5, 1, true).translate(0, 0.22, 0).toNonIndexed(), [0.4, 0.33, 0.26])])!;
    const tc = mergeGeometries([lump([0.1, 0.55, 0], [0.28, 0.22, 0.26], 112, 0), lump([-0.18, 0.64, 0.08], [0.24, 0.22, 0.24], 113, 0), lump([0.02, 0.48, -0.22], [0.2, 0.18, 0.2], 116, 0)])!;
    const m0: THREE.Matrix4[] = [], m1: THREE.Matrix4[] = [], c0: THREE.Color[] = [], c1: THREE.Color[] = [];
    for (let i = 0; i < 26000; i++) {
      const x = (rnd("fx", i) * 2 - 1) * 1100, z = 100 + (rnd("fz", i) * 2 - 1) * 1100;
      if (onSet(x, z, -8)) continue;
      const dist = Math.hypot(x, z - 100);
      if (rnd("fa", i) > 1 - 0.85 * sm(300, 1100, dist)) continue;
      const y = farHeight(x, z);
      const h = 14 + rnd("fh", i) * 14, w = h * (0.7 + rnd("fw", i) * 0.4);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd("fr", i) * TAU, 0));
      const mm = new THREE.Matrix4().compose(new THREE.Vector3(x, y - 2, z), q, new THREE.Vector3(w, h, w));
      const cc = new THREE.Color(LEAF[Math.floor(rnd("fc", i) * LEAF.length)]!).multiplyScalar(0.8 + rnd("fb", i) * 0.35);
      if (i % 2) { m0.push(mm); c0.push(cc); } else { m1.push(mm); c1.push(cc); }
    }
    return { geo, tg, tc, m0, m1, c0, c1 };
  }, []);
  const ground = useMemo(() => rockMaterial({ tint: "#31502a", scale: 14 * DS, cracks: 0.35, dust: 0, bump: 2.2, vertexColors: true, seed: 21 }), []);
  const mat = useMemo(treeMat, []);
  return (
    <group>
      <mesh geometry={g.geo} material={ground} receiveShadow />
      <Instances geo={g.tg} mat={mat} mats={g.m0} colors={g.c0} shadow={false} />
      <Instances geo={g.tc} mat={mat} mats={g.m1} colors={g.c1} shadow={false} />
    </group>
  );
};

/** wet boulders in the bed under the bridge, round the pools and down the cascade's sides */
export const FallsBoulders: React.FC = () => {
  const g = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1).toNonIndexed();
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), j = 1 + 0.3 * (hash(Math.round(x * 40), Math.round(y * 40) + Math.round(z * 17)) - 0.5);
      p.setXYZ(k, x * j, y * j * 0.7, z * j);
    }
    geo.computeVertexNormals();
    const zones: { r: [number, number]; lat: [number, number]; n: number; size: [number, number] }[] = [
      { r: [288, 326], lat: [17, 46], n: 34, size: [1.2, 3.5] },
      { r: [326, 336], lat: [20, 56], n: 16, size: [1.5, 4] },
      { r: [210, 282], lat: [17, 40], n: 26, size: [1.5, 4.5] },
      { r: [160, 212], lat: [34, 48], n: 20, size: [1.5, 5] },
      { r: [134, 162], lat: [9, 22], n: 18, size: [0.8, 2.6] },
    ];
    const mats: THREE.Matrix4[] = [];
    zones.forEach((zn, zi) => {
      for (let i = 0; i < zn.n; i++) {
        const k = zi * 100 + i;
        const r = mix(zn.r[0], zn.r[1], rnd("br", k)), lat = mix(zn.lat[0], zn.lat[1], rnd("bl", k)) * (rnd("bs", k) > 0.5 ? 1 : -1), th = lat / DD.R;
        const sz = mix(zn.size[0], zn.size[1], rnd("bz", k) ** 2);
        const y = field(th, r).y;
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd("bx", k), rnd("by", k) * TAU, rnd("bq", k)));
        mats.push(new THREE.Matrix4().compose(new THREE.Vector3(r * Math.sin(th), y - sz * 0.15, DD.cz - r * Math.cos(th)), q, new THREE.Vector3(sz * (0.8 + rnd("b1", k) * 0.5), sz, sz * (0.8 + rnd("b2", k) * 0.5))));
      }
    });
    return { geo, mats };
  }, []);
  const mat = useMemo(() => rockMaterial({ tint: "#5d5850", scale: 1.6 * DS, wet: 0.7, cracks: 0.5, dust: 0, space: "object", seed: 11 }), []);
  return <Instances geo={g.geo} mat={mat} mats={g.mats} />;
};

// ---- the whole set -------------------------------------------------------------------------------------------------------

export type DudhsagarProps = {
  /** seconds: the water falls and the mist drifts with it */
  t: number;
  /** 0..1 spray and mist where the water lands */
  mist?: number;
  /** 0..1 how full the falls runs (1 = monsoon) */
  flow?: number;
  /** 0..1 forest density (fewer trees renders faster) */
  forest?: number;
  /** the hills round the set out to the horizon (default on) */
  far?: boolean;
};
/** Dudhsagar Falls with the Braganza Ghat line across its lower part (wrap it in `DudhsagarScale`) */
export const DudhsagarSet: React.FC<DudhsagarProps> = ({ t, mist = 1, flow = 1, forest = 1, far = true }) => (
  <group>
    <FallsTerrain />
    {far && <FarHills />}
    <FallsBoulders />
    <FallsWater t={t} flow={flow} />
    <BraganzaViaduct />
    <GhatTrack />
    <LedgeWalls />
    <ViewingLedge />
    <TunnelPortal />
    {forest > 0 && <GhatForest density={forest} />}
    {mist > 0 && <FallsMist t={t} mist={mist} />}
  </group>
);

export default {};
