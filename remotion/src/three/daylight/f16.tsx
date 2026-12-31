// A Thunderbirds F-16C Fighting Falcon (first made for v-20261231-101), in metres: nose toward +x, y up, the wheels'
// bottom on y = 0 with the gear down. Lofted superellipse fuselage with the long pointed radome and pitot, a one-piece
// gold-tinted bubble canopy set high (hinged at the back: `canopy` 0..1 lifts it, past 1 it flies off up and back and
// tumbles), the chin intake under the cockpit (rounded lip, inner duct, splitter), the leading-edge root extensions
// blending into a cropped-delta wing (~40 degrees) with flaperon and leading-edge flap lines, wingtip launch rails, a
// tall single fin with its rudder line and the drag-chute housing at its base, all-moving stabilators with anhedral, two
// ventral fins, the dorsal spine and refuelling door, the speed brakes beside a petalled nozzle that glows on `burner`,
// tricycle gear that folds on `gear` (0 up..1 down) with doors, panel lines, and the Thunderbirds livery: white on top,
// blue below, red-white-blue bands sweeping from the nose along the LERX and the wing leading edges, a striped fin.
// `see` 0..1 fades the skin to pale glass so the cockpit and an EjectSeat (ejection.tsx) drawn as a child show.
// Pure function of its props; no figure or number is typed into a picture here.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { Glow } from "./ejection";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** where things are on the jet (metres, the jet's frame, gear down) */
export const F16 = {
  /** overall length (pitot tip to the tail) and span (wingtips, the launch rails stand a little beyond) */
  len: 15.06, span: 9.45, height: 4.88,
  /** the ejection seat's origin (EjectSeat at [cockpit, hip, 0]: pan at hip, rails just behind) */
  cockpit: 2.6, hip: 1.5,
  /** the canopy's centre line (its glass rises to canopyTop) and its back hinge */
  canopyY: 2.3, canopyTop: 3.15, hingeX: 0.8,
  /** the radome tip, the pitot tip, the rear-most point, the nozzle exit, the intake lip */
  noseX: 7.0, pitotX: 7.53, tailX: -7.53, nozzleX: -7.5, intakeX: 3.45,
  /** the wing's mid plane and the fuselage centre line */
  wingY: 1.78, bodyY: 1.82,
};

// ---- materials --------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.1, hint?: "paint" | "gloss" | "metal" | "rubber" | "chrome" | "plastic"): THREE.Material {
  const k = `f16${key}|${color}|${rough}|${metal}|${hint ?? ""}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), hint);
  matCache.set(k, m);
  return m;
}
/** a skin surface (paint, maybe a painted map) that fades to pale glass on `see` */
function skin(key: string, color: string, map: THREE.Texture | null, see: number, rough = 0.26): THREE.Material {
  const s = q(see, 20);
  const k = `f16skin${key}|${color}|${s}|${rough}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: s > 0.6 ? "#e8f2f8" : color, map: s > 0.6 ? null : map, roughness: rough, metalness: 0.05 });
  if (s > 0) { m.transparent = true; m.opacity = 1 - 0.75 * s; m.depthWrite = false; m.side = THREE.DoubleSide; }
  else finish(m, "gloss");
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `f16b${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1 || additive, opacity: o, depthWrite: o >= 1 && !additive,
    side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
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

const WHITE = "#f4f5f2";
const RED = "#c8102e";
const BLUE = "#0b2d6b";
const LINE = "rgba(70,78,90,0.55)";

// ---- geometry ---------------------------------------------------------------------------------------------

/** a station: x, width, height, centre y, superellipse power (2 round, higher squarer), rake (x shift per metre up) */
type St = readonly [number, number, number, number, number, number?];

/** a lofted skin through stations ordered nose to tail; u = (x - u0)/(u1 - u0), v = the angle round (0 bottom, 0.25 the
 * +z side, 0.5 top, 0.75 the -z side) unless a partial arc a0..a1 is asked */
function loft(st: readonly St[], n: number, u0: number, u1: number, a0 = -Math.PI / 2, a1 = Math.PI * 1.5): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const cols = n + 1;
  for (const [x, w, h, y, p, rake = 0] of st) {
    for (let j = 0; j <= n; j++) {
      const a = a0 + ((a1 - a0) * j) / n;
      const c = Math.cos(a), s = Math.sin(a);
      const cz = Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2);
      const cy = Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * (h / 2);
      pos.push(x + rake * cy, y + cy, cz);
      uv.push((x - u0) / (u1 - u0), (a + Math.PI / 2) / TAU);
    }
  }
  for (let i = 0; i < st.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * cols + j, b = i * cols + j + 1, c = (i + 1) * cols + j, d = (i + 1) * cols + j + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** a closed superellipse ring of points in the y-z plane at x (with rake), for lips and frames */
function ring(x: number, w: number, h: number, y: number, p: number, rake = 0, n = 48): THREE.Vector3[] {
  return Array.from({ length: n }, (_, j) => {
    const a = (j / n) * TAU;
    const c = Math.cos(a), s = Math.sin(a);
    const cz = Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2);
    const cy = Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * (h / 2);
    return new THREE.Vector3(x + rake * cy, y + cy, cz);
  });
}

// the fuselage, nose (radome tip) to the nozzle's root
const BODY: St[] = [
  [7.0, 0.03, 0.03, 1.86, 2], [6.8, 0.22, 0.22, 1.86, 2], [6.4, 0.46, 0.46, 1.86, 2], [5.9, 0.68, 0.68, 1.86, 2],
  [5.3, 0.86, 0.88, 1.86, 2.1], [4.7, 0.98, 1.04, 1.85, 2.2], [4.0, 1.08, 1.16, 1.83, 2.3], [3.2, 1.16, 1.22, 1.82, 2.4],
  [2.2, 1.24, 1.24, 1.82, 2.5], [1.0, 1.38, 1.2, 1.81, 2.7], [-0.5, 1.46, 1.14, 1.8, 2.9], [-2.5, 1.46, 1.1, 1.8, 2.9],
  [-4.0, 1.38, 1.1, 1.8, 2.7], [-5.2, 1.26, 1.12, 1.8, 2.4], [-6.2, 1.14, 1.08, 1.8, 2.2], [-6.95, 1.04, 1.0, 1.8, 2.0],
];
const U0 = -7.0, U1 = 7.0;
// the chin intake's outer duct, from the raked mouth back into the belly
const INTAKE: St[] = [
  [3.45, 1.02, 0.74, 0.98, 3.2, -0.25], [3.0, 1.08, 0.8, 1.0, 3.0], [2.0, 1.14, 0.84, 1.03, 2.8], [0.8, 1.22, 0.82, 1.08, 2.8],
  [-0.6, 1.3, 0.64, 1.2, 2.8], [-2.0, 1.2, 0.36, 1.33, 2.6], [-3.0, 1.0, 0.1, 1.42, 2.4],
];
// the duct seen inside the mouth
const DUCT: St[] = [[3.47, 0.9, 0.62, 0.98, 3.2, -0.25], [3.0, 0.86, 0.58, 1.0, 3.0], [2.3, 0.8, 0.5, 1.04, 2.8]];
// the dorsal spine behind the canopy, down to the fin
const SPINE: St[] = [
  [1.05, 0.6, 0.96, 2.26, 2.2], [0.6, 0.74, 0.98, 2.22, 2.2], [-0.6, 0.72, 0.84, 2.2, 2.3], [-2.2, 0.62, 0.66, 2.24, 2.3],
  [-4.0, 0.56, 0.48, 2.3, 2.3], [-5.6, 0.5, 0.36, 2.34, 2.3], [-6.6, 0.4, 0.26, 2.38, 2.2], [-6.9, 0.1, 0.06, 2.4, 2],
];
// the canopy bubble (centre at canopyY, rising 0.85 to canopyTop); an arc a little past half so its sill sits in the skin
const CANOPY: St[] = [
  [4.75, 0.12, 0.06, 2.3, 2.2], [4.5, 0.5, 0.5, 2.3, 2.2], [4.0, 0.78, 1.06, 2.3, 2.2], [3.3, 0.92, 1.5, 2.3, 2.2],
  [2.6, 0.97, 1.7, 2.3, 2.2], [2.0, 0.96, 1.7, 2.3, 2.2], [1.5, 0.88, 1.5, 2.3, 2.2], [1.1, 0.72, 1.12, 2.3, 2.2],
  [0.85, 0.42, 0.56, 2.3, 2.2], [0.78, 0.12, 0.12, 2.3, 2.2],
];
const CAN_A0 = -0.32, CAN_A1 = Math.PI + 0.32;

// the wing and LERX planform (shape x = jet x, shape y = jet z), both halves in one piece through the body
const LERX_PTS: [number, number][] = [[4.3, 0.5], [3.6, 0.62], [2.8, 0.74], [2.0, 0.86], [1.2, 0.98], [0.5, 1.1]];
const TIP_LE: [number, number] = [-2.4, 4.52];
const TIP_TE: [number, number] = [-3.45, 4.52];
const ROOT_TE: [number, number] = [-3.85, 0.76];
const STRAKE_END: [number, number] = [-6.25, 0.7];
const WING_D = 0.05, WING_B = 0.03;
// a stabilator in its own frame (shape x = jet x, shape y = outward from its root)
const STAB_PTS: [number, number][] = [[-5.55, 0], [-6.95, 2.05], [-7.45, 2.05], [-7.35, 0]];
const STAB_ROOT = 0.72;
// the fin in the jet's x and height above its root
const FIN_ROOT_Y = 2.42;
const FIN_PTS: [number, number][] = [[-3.6, 0], [-6.25, 2.46], [-7.15, 2.46], [-7.0, 0]];

/** the planform's leading edge (LERX then wing) on one side (s = +1 / -1) */
const leadingEdge = (s: number): [number, number][] => [...LERX_PTS, TIP_LE].map(([x, z]) => [x, z * s]);

// ---- the livery -------------------------------------------------------------------------------------------

/** the fuselage skin in (x, angle round) space: white over blue, the nose bands, the dark cockpit, panel lines */
function bodyTex(): THREE.CanvasTexture {
  return canvasTex("f16-body", 2048, 512, (g) => {
    const W = 2048, H = 512;
    const px = (x: number) => ((x - U0) / (U1 - U0)) * W;
    const py = (v: number) => (1 - v) * H;
    g.fillStyle = WHITE; g.fillRect(0, 0, W, H);
    // the blue underside below the wing line
    g.fillStyle = BLUE; g.fillRect(0, py(0.205), W, H); g.fillRect(0, 0, W, py(0.795));
    // the nose bands: red over white over blue, from near the tip, sweeping back and down onto the LERX
    const c = (x: number) => x > 4.2 ? lerp(0.29, 0.335, (x - 4.2) / 2.7) : lerp(0.255, 0.29, clamp01((x - 2.9) / 1.3));
    const band = (lo: number, hi: number, color: string, side: number) => {
      g.fillStyle = color; g.beginPath();
      const xs: number[] = [];
      for (let x = 6.9; x >= 2.7; x -= 0.05) xs.push(x);
      xs.forEach((x, i) => { const v = c(x) + hi; const vv = side > 0 ? v : 1 - v; if (i === 0) g.moveTo(px(x), py(vv)); else g.lineTo(px(x), py(vv)); });
      [...xs].reverse().forEach((x) => { const v = c(x) + lo; const vv = side > 0 ? v : 1 - v; g.lineTo(px(x), py(vv)); });
      g.closePath(); g.fill();
    };
    for (const s of [1, -1]) { band(0.026, 0.078, RED, s); band(-0.066, -0.014, BLUE, s); }
    // a red tip on the radome
    g.fillStyle = RED; g.fillRect(px(6.92), 0, W - px(6.92), H);
    // the cockpit tub seen through the canopy
    g.fillStyle = "#16191c"; g.beginPath(); g.ellipse(px(2.75), py(0.5), (px(4.65) - px(0.85)) / 2, H * 0.125, 0, 0, TAU); g.fill();
    // panel lines: the radome joint, bulkheads, access doors
    g.strokeStyle = LINE; g.lineWidth = 2;
    for (const x of [5.05, -1.2, -4.2, -6.0]) { g.beginPath(); g.moveTo(px(x), 0); g.lineTo(px(x), H); g.stroke(); }
    for (const [x, v, w, h] of [[0.2, 0.33, 0.9, 0.05], [-2.8, 0.34, 1.1, 0.06], [-5.0, 0.36, 0.7, 0.05], [4.4, 0.4, 0.4, 0.04], [-0.4, 0.42, 0.5, 0.04]] as const) {
      for (const vv of [v, 1 - v]) g.strokeRect(px(x), py(vv + h / 2), px(x + w) - px(x), (h * H));
    }
    // the formation-light strips (pale strips along the sides)
    g.fillStyle = "#cfe6b0";
    for (const vv of [0.3, 0.7]) { g.fillRect(px(-3.6), py(vv) - 3, px(-2.6) - px(-3.6), 6); g.fillRect(px(5.6), py(vv + (vv > 0.5 ? -0.07 : 0.07)) - 3, px(6.2) - px(5.6), 6); }
  });
}

/** the intake duct: white sides, blue belly */
function intakeTex(): THREE.CanvasTexture {
  return canvasTex("f16-intake", 64, 512, (g) => {
    g.fillStyle = WHITE; g.fillRect(0, 0, 64, 512);
    g.fillStyle = BLUE; g.fillRect(0, (1 - 0.23) * 512, 64, 512); g.fillRect(0, 0, 64, (1 - 0.77) * 512);
  });
}

/** the wing's top in planform space (x -8..8, z -5..5): white, the edge bands, flaperon and flap lines */
function wingTex(): THREE.CanvasTexture {
  const t = canvasTex("f16-wing", 2048, 1280, (g) => {
    const W = 2048, H = 1280;
    const px = (x: number) => ((x + 8) / 16) * W;
    const py = (z: number) => (1 - (z + 5) / 10) * H;
    const sc = W / 16;
    g.fillStyle = WHITE; g.fillRect(0, 0, W, H);
    // the planform as a clip so the bands stroke inward from the leading edge only
    const outline = [...LERX_PTS, TIP_LE, TIP_TE, ROOT_TE, STRAKE_END];
    g.save();
    g.beginPath();
    outline.forEach(([x, z], i) => { if (i === 0) g.moveTo(px(x), py(z)); else g.lineTo(px(x), py(z)); });
    [...outline].reverse().forEach(([x, z]) => g.lineTo(px(x), py(-z)));
    g.closePath(); g.clip();
    const edge = (s: number, width: number, color: string) => {
      g.strokeStyle = color; g.lineWidth = width * 2 * sc; g.lineJoin = "round"; g.lineCap = "butt";
      g.beginPath(); leadingEdge(s).forEach(([x, z], i) => { if (i === 0) g.moveTo(px(x), py(z)); else g.lineTo(px(x), py(z)); }); g.stroke();
    };
    for (const s of [1, -1]) { edge(s, 0.86, RED); edge(s, 0.6, WHITE); edge(s, 0.44, BLUE); }
    g.restore();
    // flaperons, leading-edge flaps, panels
    g.strokeStyle = LINE; g.lineWidth = 2.5;
    for (const s of [1, -1]) {
      const at = (x: number, z: number): [number, number] => [px(x), py(z * s)];
      const teAt = (z: number) => lerp(ROOT_TE[0], TIP_TE[0], (z - ROOT_TE[1]) / (TIP_TE[1] - ROOT_TE[1]));
      const leAt = (z: number) => lerp(0.5, TIP_LE[0], (z - 1.1) / (TIP_LE[1] - 1.1));
      // flaperon: from the root to two thirds of the span, its hinge line 0.6 m ahead of the trailing edge
      g.beginPath(); g.moveTo(...at(teAt(0.95) + 0.62, 0.95)); g.lineTo(...at(teAt(3.2) + 0.5, 3.2)); g.lineTo(...at(teAt(3.2), 3.2)); g.stroke();
      g.beginPath(); g.moveTo(...at(teAt(0.95) + 0.62, 0.95)); g.lineTo(...at(teAt(0.95), 0.95)); g.stroke();
      // leading-edge flap: a line 0.42 m behind the edge, root to tip
      g.beginPath(); g.moveTo(...at(leAt(1.2) - 0.42, 1.2)); g.lineTo(...at(TIP_LE[0] - 0.36, 4.45)); g.stroke();
      // a few access panels
      for (const [x, z, w, d] of [[-1.6, 1.6, 0.6, 0.4], [-2.3, 2.4, 0.5, 0.35], [-4.8, 0.55, 0.8, 0.12]] as const) g.strokeRect(px(x), py(z * s) - (s > 0 ? d * sc : 0), w * sc, d * sc);
    }
  });
  t.repeat.set(1 / 16, 1 / 10);
  t.offset.set(0.5, 0.5);
  return t;
}

/** the fin's side (x -8..0, height 0..2.6): white, red-white-blue bands behind the leading edge, a red cap, the rudder */
function finTex(): THREE.CanvasTexture {
  const t = canvasTex("f16-fin", 1024, 512, (g) => {
    const W = 1024, H = 512;
    const px = (x: number) => ((x + 8) / 8) * W;
    const py = (y: number) => (1 - y / 2.6) * H;
    g.fillStyle = WHITE; g.fillRect(0, 0, W, H);
    const [a, b] = [FIN_PTS[0]!, FIN_PTS[1]!];
    const bandAt = (off: number, wid: number, color: string) => {
      g.fillStyle = color; g.beginPath();
      g.moveTo(px(a[0] - off), py(a[1] + 0.25)); g.lineTo(px(b[0] - off), py(b[1] - 0.2));
      g.lineTo(px(b[0] - off - wid), py(b[1] - 0.2)); g.lineTo(px(a[0] - off - wid), py(a[1] + 0.25)); g.closePath(); g.fill();
    };
    bandAt(0.35, 0.34, RED); bandAt(0.86, 0.34, BLUE);
    g.fillStyle = RED; g.fillRect(0, 0, W, py(2.3));
    // rudder hinge line and its lower edge
    g.strokeStyle = LINE; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(px(-6.55), py(0.28)); g.lineTo(px(-6.75), py(2.15)); g.stroke();
    g.beginPath(); g.moveTo(px(-6.55), py(0.28)); g.lineTo(px(-7.05), py(0.28)); g.stroke();
  });
  t.repeat.set(1 / 8, 1 / 2.6);
  t.offset.set(1, 0);
  return t;
}

/** a stabilator's top (x -8..-5, outward 0..2.5): white with a blue and a red band behind the leading edge */
function stabTex(): THREE.CanvasTexture {
  const t = canvasTex("f16-stab", 512, 512, (g) => {
    const W = 512, H = 512;
    const px = (x: number) => ((x + 8) / 3) * W;
    const py = (y: number) => (1 - y / 2.5) * H;
    g.fillStyle = WHITE; g.fillRect(0, 0, W, H);
    const [a, b] = [STAB_PTS[0]!, STAB_PTS[1]!];
    const bandAt = (off: number, wid: number, color: string) => {
      g.fillStyle = color; g.beginPath();
      g.moveTo(px(a[0] - off), py(a[1])); g.lineTo(px(b[0] - off), py(b[1])); g.lineTo(px(b[0] - off - wid), py(b[1])); g.lineTo(px(a[0] - off - wid), py(a[1])); g.closePath(); g.fill();
    };
    bandAt(0.05, 0.22, BLUE); bandAt(0.34, 0.16, RED);
    g.strokeStyle = LINE; g.lineWidth = 2; g.beginPath(); g.moveTo(px(-6.4), py(0.05)); g.lineTo(px(-6.6), py(0.2)); g.stroke();
  });
  t.repeat.set(1 / 3, 1 / 2.5);
  t.offset.set(8 / 3, 0);
  return t;
}

// ---- small parts --------------------------------------------------------------------------------------------

/** a rod (cylinder) from a to b */
const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; r2?: number }> = ({ a, b, r, m, r2 }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const len = Math.max(0.001, va.distanceTo(vb));
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={mid.toArray() as V3} quaternion={quat} castShadow material={m}><cylinderGeometry args={[r2 ?? r, r, len, 12]} /></mesh>;
};

/** a wheel on an axle along z: rubber tyre, grey hub */
const Wheel: React.FC<{ r: number; w: number }> = ({ r, w }) => (
  <group>
    <mesh scale={[1, 1, w / (0.56 * r)]} castShadow material={mat("tyre", "#1d1e20", 0.9, 0, "rubber")}><torusGeometry args={[r * 0.72, r * 0.28, 14, 36]} /></mesh>
    <mesh rotation-x={Math.PI / 2} castShadow material={mat("hub", "#b9bec4", 0.35, 0.7, "metal")}><cylinderGeometry args={[r * 0.5, r * 0.5, w * 0.82, 24]} /></mesh>
    <mesh rotation-x={Math.PI / 2} material={mat("hubc", "#6d7278", 0.4, 0.7, "metal")}><cylinderGeometry args={[r * 0.18, r * 0.18, w * 0.9, 12]} /></mesh>
  </group>
);

// ---- the jet ------------------------------------------------------------------------------------------------

/** the Thunderbirds F-16C. `canopy` 0 closed, 0..1 lifts it on its back hinge, past 1 it flies off up and back and
 * tumbles; `see` 0..1 fades the skin to pale glass; `burner` lights the nozzle; `gear` 0 up..1 down; `children` are
 * drawn in the jet's frame (e.g. an EjectSeat at [F16.cockpit, F16.hip, 0]) */
export const F16Jet: React.FC<{ f: number; canopy?: number; see?: number; burner?: number; gear?: number; children?: React.ReactNode }> = ({
  f, canopy = 0, see = 0, burner = 0, gear = 1, children,
}) => {
  const geo = useMemo(() => {
    const wingShape = new THREE.Shape();
    const out = [...LERX_PTS, TIP_LE, TIP_TE, ROOT_TE, STRAKE_END];
    out.forEach(([x, z], i) => { if (i === 0) wingShape.moveTo(x, z); else wingShape.lineTo(x, z); });
    [...out].reverse().forEach(([x, z]) => wingShape.lineTo(x, -z));
    wingShape.closePath();
    const stab = new THREE.Shape();
    STAB_PTS.forEach(([x, y], i) => { if (i === 0) stab.moveTo(x, y); else stab.lineTo(x, y); });
    stab.closePath();
    const fin = new THREE.Shape();
    FIN_PTS.forEach(([x, y], i) => { if (i === 0) fin.moveTo(x, y); else fin.lineTo(x, y); });
    fin.closePath();
    const vent = new THREE.Shape();
    vent.moveTo(-4.55, 0); vent.lineTo(-5.45, -0.56); vent.lineTo(-5.85, -0.56); vent.lineTo(-5.85, 0); vent.closePath();
    const thin = (s: THREE.Shape, d: number, b: number) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 });
    // the nozzle's outer ring and the drag-chute housing (lathes about x)
    const lathe = (pts: [number, number][], segs = 32) => new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), segs).rotateZ(Math.PI / 2);
    const lipCurve = new THREE.CatmullRomCurve3(ring(3.47, 1.0, 0.72, 0.98, 3.2, -0.25), true);
    const sillPts = (s: number) => CANOPY.map(([x, w, h, y, p]) => {
      const a = s > 0 ? CAN_A0 : CAN_A1;
      const c = Math.cos(a), sn = Math.sin(a);
      return new THREE.Vector3(x, y + Math.sign(sn) * Math.pow(Math.abs(sn), 2 / p) * (h / 2), Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2));
    });
    return {
      body: loft(BODY, 64, U0, U1),
      intake: loft(INTAKE, 48, -3, 3.45),
      duct: loft(DUCT, 40, 2.3, 3.5),
      spine: loft(SPINE, 40, U0, U1),
      canopy: loft(CANOPY, 48, 0.78, 4.75, CAN_A0, CAN_A1),
      wing: thin(wingShape, WING_D, WING_B).rotateX(Math.PI / 2),
      wingUnder: new THREE.ShapeGeometry(wingShape).rotateX(Math.PI / 2),
      stab: thin(stab, 0.04, 0.025).rotateX(Math.PI / 2),
      stabUnder: new THREE.ShapeGeometry(stab).rotateX(Math.PI / 2),
      fin: thin(fin, 0.08, 0.035).translate(0, 0, -0.04),
      vent: thin(vent, 0.03, 0.015).translate(0, 0, -0.015),
      nozzle: lathe([[0.52, 6.92], [0.53, 7.0], [0.5, 7.2], [0.46, 7.32]]),
      nozzleIn: lathe([[0.44, 7.0], [0.42, 7.3], [0.4, 7.45]]),
      chute: lathe([[0.001, 7.53], [0.09, 7.5], [0.16, 7.4], [0.18, 7.2], [0.17, 6.9], [0.1, 6.55], [0.001, 6.4]], 20),
      lip: new THREE.TubeGeometry(lipCurve, 96, 0.04, 8, true),
      sill: [1, -1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sillPts(s)), 48, 0.025, 6, false)),
      rail: new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-0.07, -0.08); s.lineTo(0.07, -0.08); s.lineTo(0.07, 0.06); s.lineTo(-0.07, 0.06); s.closePath(); return s; })(), { depth: 2.4, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.06, bevelSegments: 2 }).rotateY(-Math.PI / 2),
    };
  }, []);

  const s = q(see, 20);
  const body = skin("body", "#ffffff", bodyTex(), s);
  const spine = body;
  const intake = skin("intake", "#ffffff", intakeTex(), s);
  const wing = skin("wing", "#ffffff", wingTex(), s);
  const under = skin("under", BLUE, null, s, 0.3);
  const fin = skin("fin", "#ffffff", finTex(), s);
  const stab = skin("stab", "#ffffff", stabTex(), s);
  const white = skin("white", WHITE, null, s);
  const nozzleM = mat("noz", "#4d4a47", 0.42, 0.85, "metal");
  const petalM = mat("petal", "#6b6660", 0.38, 0.85, "metal");
  const darkM = mat("dark", "#2b2f34", 0.6, 0.3);
  const strutM = mat("strut", "#d9dcdf", 0.35, 0.6, "metal");
  const chromeM = mat("oleo", "#e9edf0", 0.12, 1, "chrome");
  const ductM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9dad6", roughness: 0.7, side: THREE.DoubleSide }), []);
  const nozzleInM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c1b1a", roughness: 0.7, metalness: 0.5, side: THREE.DoubleSide }), []);
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#d8a94a", roughness: 0.05, metalness: 0.55, transparent: true, opacity: 0.62,
    clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide, depthWrite: false }), []);

  const g = clamp01(gear);
  const up = clamp01(canopy);
  const away = Math.max(0, canopy - 1);
  const flick = 0.85 + 0.15 * Math.sin(f * 1.9) * Math.sin(f * 0.7 + 1);
  const b = clamp01(burner);
  const wingTop = F16.wingY + WING_D / 2;

  return (
    <group>
      {/* fuselage, spine, chin intake */}
      <mesh geometry={geo.body} castShadow={s < 0.5} receiveShadow material={body} />
      <mesh geometry={geo.spine} castShadow={s < 0.5} receiveShadow material={spine} />
      <mesh geometry={geo.intake} castShadow={s < 0.5} receiveShadow material={intake} />
      {/* the intake mouth: rounded lip, the duct going in, the dark fan face far inside, the splitter over it */}
      <mesh geometry={geo.lip} castShadow material={white} />
      <mesh geometry={geo.duct} material={ductM} />
      <mesh position={[2.32, 1.04, 0]} rotation-y={Math.PI / 2} material={basic("#15171a")}><circleGeometry args={[0.42, 32]} /></mesh>
      <mesh position={[3.55, 1.39, 0]} castShadow material={white}><boxGeometry args={[0.3, 0.025, 0.96]} /></mesh>
      <mesh position={[3.3, 1.355, 0]} material={darkM}><boxGeometry args={[0.5, 0.05, 0.7]} /></mesh>
      {/* pitot boom on the radome tip, angle-of-attack probes beside the nose */}
      <Rod a={[6.96, 1.86, 0]} b={[7.53, 1.86, 0]} r={0.022} r2={0.012} m={strutM} />
      {[1, -1].map((z) => <Rod key={z} a={[5.6, 1.95, z * 0.31]} b={[5.75, 1.97, z * 0.4]} r={0.012} m={darkM} />)}
      {/* wing + LERX (top painted, underside blue) and the wingtip launch rails */}
      <mesh geometry={geo.wing} position={[0, wingTop, 0]} castShadow={s < 0.5} receiveShadow material={wing} />
      <mesh geometry={geo.wingUnder} position={[0, wingTop - WING_D - WING_B - 0.004, 0]} material={under} />
      {[1, -1].map((z) => (
        <group key={`r${z}`} position={[-1.45, F16.wingY, z * 4.6]}>
          <mesh geometry={geo.rail} castShadow material={white} />
          <mesh position={[0.03, 0, 0]} rotation-z={-Math.PI / 2} material={white}><coneGeometry args={[0.07, 0.22, 12]} /></mesh>
          <mesh position={[-1.25, -0.085, 0]} material={darkM}><boxGeometry args={[2.3, 0.02, 0.06]} /></mesh>
        </group>
      ))}
      {/* the fin with the drag-chute housing at its base, two ventral fins */}
      <mesh geometry={geo.fin} position={[0, FIN_ROOT_Y, 0]} castShadow={s < 0.5} material={fin} />
      <mesh geometry={geo.chute} position={[0, 2.58, 0]} castShadow material={white} />
      {[1, -1].map((z) => <mesh key={`v${z}`} geometry={geo.vent} position={[0, 1.3, z * 0.5]} rotation-x={z * -0.3} castShadow material={under} />)}
      {/* stabilators with anhedral */}
      {[1, -1].map((z) => (
        <group key={`s${z}`} position={[0, F16.wingY - 0.04, z * STAB_ROOT]} rotation-x={z * 0.17} scale={[1, 1, z]}>
          <mesh geometry={geo.stab} position={[0, 0.032, 0]} castShadow={s < 0.5} material={stab} />
          <mesh geometry={geo.stabUnder} position={[0, -0.04, 0]} material={under} />
        </group>
      ))}
      {/* the nozzle: outer ring, petals (turkey feathers) converging aft, the dark inside with flame-holder rings */}
      <group position={[0, F16.bodyY - 0.02, 0]}>
        <mesh geometry={geo.nozzle} material={nozzleM} />
        <mesh geometry={geo.nozzleIn} material={nozzleInM} />
      </group>
      {Array.from({ length: 18 }, (_, i) => (
        <group key={`p${i}`} position={[0, F16.bodyY - 0.02, 0]} rotation-x={(i / 18) * TAU}>
          <mesh position={[-7.38, 0.43, 0]} rotation-z={0.14} castShadow material={petalM}><boxGeometry args={[0.36, 0.018, 0.155]} /></mesh>
        </group>
      ))}
      <group position={[0, F16.bodyY - 0.02, 0]}>
        {[7.12, 7.24].map((x) => <mesh key={x} position={[-x, 0, 0]} rotation-y={Math.PI / 2} material={mat("fh", "#3a3633", 0.5, 0.7)}><torusGeometry args={[0.28, 0.02, 6, 32]} /></mesh>)}
        <mesh position={[-7.0, 0, 0]} rotation-y={-Math.PI / 2}>
          <circleGeometry args={[0.42, 32]} />
          <meshStandardMaterial color="#1a1716" emissive="#ff7a2a" emissiveIntensity={b * 3 * flick} roughness={0.8} />
        </mesh>
        {b > 0.02 && (
          <group>
            <mesh position={[-7.5 - 1.4 * b * flick, 0, 0]} rotation-z={Math.PI / 2}>
              <coneGeometry args={[0.36, 2.8 * b * flick, 24, 1, true]} />
              <meshBasicMaterial color="#ffb060" transparent opacity={0.45 * b} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
            </mesh>
            {[0.5, 1.1, 1.7].map((d, i) => <Glow key={i} at={[-7.5 - d * b, 0, 0]} s={(0.9 - i * 0.18) * b * flick} color={i ? "#ffd6a0" : "#ff9b40"} o={0.85} />)}
            <Glow at={[-7.6, 0, 0]} s={2.4 * b * flick} color="#ff8a3a" o={0.7} />
            <pointLight position={[-8, 0, 0]} intensity={30 * b} distance={10} color="#ff9a50" />
          </group>
        )}
      </group>
      {/* speed brakes: clamshell panels either side of the nozzle root, between the stabilators */}
      {[1, -1].map((z) => (
        <group key={`sb${z}`} position={[-6.66, F16.bodyY - 0.02, z * 0.6]}>
          {[1, -1].map((yy) => <mesh key={yy} position={[0, yy * 0.11, 0]} castShadow material={white}><boxGeometry args={[0.72, 0.21, 0.12]} /></mesh>)}
          <mesh position={[0, 0, 0.062 * z]} material={darkM}><boxGeometry args={[0.74, 0.014, 0.01]} /></mesh>
        </group>
      ))}
      {/* dorsal details: the refuelling door, antennas */}
      <mesh position={[-0.2, 2.64, 0]} material={darkM}><boxGeometry args={[0.5, 0.012, 0.26]} /></mesh>
      <mesh position={[-3.2, 2.56, 0]} rotation-z={0.4} castShadow material={darkM}><boxGeometry args={[0.2, 0.18, 0.025]} /></mesh>
      <mesh position={[1.6, 0.66, 0]} rotation-z={-0.4} castShadow material={darkM}><boxGeometry args={[0.18, 0.16, 0.02]} /></mesh>

      {/* the cockpit: glare shield, head-up display, the canopy rails */}
      <mesh position={[3.55, 2.47, 0]} castShadow material={darkM}><boxGeometry args={[0.42, 0.1, 0.62]} /></mesh>
      <mesh position={[3.44, 2.64, 0]} rotation={[0, Math.PI / 2, 0]} material={basic("#a9f0c0", 0.25)}><planeGeometry args={[0.22, 0.2]} /></mesh>
      {children}

      {/* the canopy, hinged at the back: lifts, then flies off up and back, tumbling */}
      <group position={[F16.hingeX - away * 4.2, F16.canopyY + 0.1 + away * (5.2 - 1.6 * away), 0]} rotation-z={up * 0.55 + away * 2.4} rotation-x={away * 0.6}>
        <group position={[-F16.hingeX, -F16.canopyY - 0.1, 0]}>
          <mesh geometry={geo.canopy} material={glass} />
          {geo.sill.map((t, i) => <mesh key={i} geometry={t} material={darkM} />)}
        </group>
      </group>

      {/* tricycle gear: the nose leg behind the intake folds aft, the mains fold forward into the belly; doors open */}
      <group position={[2.2, 0.66 + (1 - g) * 0.32, 0]} rotation-z={-(1 - g) * Math.PI / 2}>
        <Rod a={[0, 0, 0]} b={[0, -0.24, 0]} r={0.06} m={strutM} />
        <Rod a={[0, -0.24, 0]} b={[0, -0.43, 0]} r={0.045} m={chromeM} />
        <mesh position={[0.05, -0.33, 0]} rotation-z={0.6} material={darkM}><boxGeometry args={[0.12, 0.03, 0.05]} /></mesh>
        <mesh position={[0.08, -0.08, 0]} material={mat("llight", "#fffbe8", 0.1, 0.3)}><sphereGeometry args={[0.04, 12, 8]} /></mesh>
        <group position={[0, -0.43, 0]}><Wheel r={0.23} w={0.17} /></group>
      </group>
      {[1, -1].map((z) => (
        <group key={`nd${z}`} position={[2.15, 0.62, z * 0.18]} rotation-x={z * g * 1.35}>
          <mesh position={[0, -0.002, z * 0.12]} material={under}><boxGeometry args={[0.7, 0.018, 0.24]} /></mesh>
        </group>
      ))}
      {[1, -1].map((z) => (
        <group key={`m${z}`}>
          <group position={[-1.0, 1.1 + (1 - g) * 0.12, z * lerp(0, 0.72, g)]} rotation-z={(1 - g) * Math.PI / 2}>
            <Rod a={[0, 0, 0]} b={[0, -0.42, z * 0.24]} r={0.075} m={strutM} />
            <Rod a={[0, -0.42, z * 0.24]} b={[0, -0.74, z * 0.42]} r={0.055} m={chromeM} />
            <Rod a={[0.0, -0.05, -z * 0.15]} b={[0, -0.5, z * 0.3]} r={0.03} m={strutM} />
            <group position={[0, -0.74, z * 0.5]}><Wheel r={0.36} w={0.24} /></group>
          </group>
          {/* the main door hinged at the belly's side */}
          <group position={[-0.95, 0.98, z * 0.62]} rotation-x={z * g * 1.45}>
            <mesh position={[0, 0, -z * 0.25]} material={under}><boxGeometry args={[1.0, 0.02, 0.5]} /></mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

export default {};
