// The cable crane of the Chenab Rail Bridge (first made for v-20261225-72), in metres. Built from VCE's project page
// and construction photos: one crane system of two guyed steel lattice pylons, one on each rim, 915 m apart (about
// 127 m tall at the Kauri end and 105 m at the Bakkal end), each standing on a pin bearing on a concrete footing and
// held back by back-stays and side guys to concrete ground anchors; two parallel track (carrying) ropes over saddles on
// each pylon head, sagging as a catenary and pulled down where the loaded trolley stands; a hauling rope loop (from the
// winch, up the Kauri pylon, over its head sheave to the trolley, on to a horizontal return wheel on the far head, back
// over the span and down to the winch again); the trolley (two bogies of grooved sheaves on each track rope, cross
// girders, hoist sheave blocks); the hoist ropes down to a spreader beam; slings to a steel arch segment in red-orange
// primer; a winch house with two rope drums, motors and gearboxes at the Kauri pylon; ladders with cages, rest
// platforms and the head walkway. Pylon steel painted yellow (grey head), galvanised rope, rust and dirt at the bases.
//
// Coordinates: x along the span (the Kauri pylon at -span/2, the Bakkal pylon at +span/2), y up (each pylon base at
// `baseY`, the rim; the gorge floor is about 359 m below the deck), z across. One unit = one metre: wrap it in the
// scene's scale group (e.g. the bridge's) to place it over the gorge.
// Pure functions of their props (no clocks, no Math.random); no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { random } from "remotion";
import { concreteMap, dirtMap, galvanised, paintedIron } from "./materials";

const UPV = new THREE.Vector3(0, 1, 0);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the numbers ------------------------------------------------------------------------------------------------------

export type CraneProps = {
  /** pylon to pylon (m) */
  span?: number;
  /** pylon heights (m): Kauri (-x), Bakkal (+x); one number for both */
  pylonH?: number | [number, number];
  /** ground height under each pylon (the rims) */
  baseY?: [number, number];
  /** trolley position along the span, 0 at the Kauri head, 1 at the Bakkal head */
  trolley?: number;
  /** hoist length: trolley sheaves to the spreader (m) */
  drop?: number;
  /** a segment hangs (0..1 also pulls the ropes down by its weight) */
  load?: number | boolean;
  /** swing of the hanging load along the span (radians) */
  sway?: number;
  /** unloaded sag of the track ropes, a fraction of the span */
  sag?: number;
  /** which pylon has the winch house: -1 Kauri, 1 Bakkal */
  winchAt?: -1 | 1;
  /** rope thickness multiplier for far shots (1 = true diameter) */
  rope?: number;
  /** draw the far guys and anchors (off for tight shots) */
  stays?: boolean;
};

const DEF = { span: 915, pylonH: [127, 105] as [number, number], baseY: [0, 0] as [number, number], trolley: 0.5, drop: 60, load: 1, sway: 0, sag: 0.055, winchAt: -1 as -1 | 1, rope: 1 };

/** heights in a pylon (relative to its base): pin bearing top, crossbeam centre, saddle top (track rope), sheave top */
const P = { y0: 4.5, beam: 0.7, saddleTop: 2.6, sheaveTop: 1.85, beamHalf: 7.4, hs: 3.3, rw: 3.6, foot: 1.0, wide: 4.0, top: 2.4 };

export const CRANE = {
  span: DEF.span,
  pylonH: DEF.pylonH,
  /** the track ropes' z; the hauling rope runs at z 0 and returns at `returnZ` */
  ropeZ: 1.6,
  returnZ: 4.5,
  sag: DEF.sag,
  /** rope radii (m) */
  r: { track: 0.04, haul: 0.019, hoist: 0.015, stay: 0.032 },
  /** pylon bases [Kauri, Bakkal] */
  bases(p: CraneProps = {}): [V3, V3] {
    const L = resolve(p);
    return [[-L.span / 2, L.baseY[0], 0], [L.span / 2, L.baseY[1], 0]];
  },
  /** where the track ropes cross each pylon's saddle (z 0, between the two ropes) */
  heads(p: CraneProps = {}): [V3, V3] {
    const L = resolve(p);
    return [[-L.span / 2, L.baseY[0] + L.H[0] + P.saddleTop, 0], [L.span / 2, L.baseY[1] + L.H[1] + P.saddleTop, 0]];
  },
  /** the trolley's point on the ropes at t (0..1) and the rope's slope there */
  trolleyAt(t: number, p: CraneProps = {}) {
    const L = resolve({ ...p, trolley: t });
    return { pos: [L.tx, L.ty, 0] as V3, slope: L.slope };
  },
  /** the spreader's top (the hook point), swing included */
  hookAt(p: CraneProps = {}): V3 {
    const L = resolve(p);
    return [L.px + Math.sin(L.sway) * L.drop, L.py - Math.cos(L.sway) * L.drop, 0];
  },
  /** the hanging segment's centre */
  segmentAt(p: CraneProps = {}): V3 {
    const L = resolve(p);
    const d = L.drop + SEG_BELOW;
    return [L.px + Math.sin(L.sway) * d, L.py - Math.cos(L.sway) * d, 0];
  },
};

/** trolley rope line to the hoist pivot; spreader top to the segment's centre */
const TROLLEY_DROP = 2.36;
const SEG_BELOW = 10.2;

/** half the hanging length a: a(cosh(S/2a) - 1) = sag */
function catA(S: number, d: number) {
  let lo = S / 40, hi = S * 1e4;
  for (let i = 0; i < 80; i++) {
    const a = (lo + hi) / 2;
    if (a * (Math.cosh(S / (2 * a)) - 1) > d) lo = a; else hi = a;
  }
  return (lo + hi) / 2;
}
/** a catenary through (x1, y1) and (x2, y2) with the given sag (as a fraction of the span): y(x) */
export function catenary(x1: number, y1: number, x2: number, y2: number, sag: number) {
  const S = Math.abs(x2 - x1);
  if (S < 1e-6 || sag <= 0) return (x: number) => lerp(y1, y2, S < 1e-6 ? 0 : (x - x1) / (x2 - x1));
  const a = catA(S, sag * S);
  const lo0 = Math.min(x1, x2), hi0 = Math.max(x1, x2);
  let lo = lo0 - 30 * a - S, hi = hi0 + 30 * a + S;
  const xa = x1 < x2 ? x1 : x2, xb = x1 < x2 ? x2 : x1, ya = x1 < x2 ? y1 : y2, yb = x1 < x2 ? y2 : y1;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    const g = a * (Math.cosh((xb - m) / a) - Math.cosh((xa - m) / a)) - (yb - ya);
    if (g > 0) lo = m; else hi = m;
  }
  const m = (lo + hi) / 2;
  const c0 = Math.cosh((xa - m) / a);
  return (x: number) => ya + a * (Math.cosh((x - m) / a) - c0);
}

function resolve(p: CraneProps) {
  const span = p.span ?? DEF.span;
  const H: [number, number] = typeof p.pylonH === "number" ? [p.pylonH, p.pylonH] : (p.pylonH ?? DEF.pylonH);
  const baseY = p.baseY ?? DEF.baseY;
  const t = clamp01(p.trolley ?? DEF.trolley);
  const load = typeof p.load === "boolean" ? (p.load ? 1 : 0) : clamp01(p.load ?? DEF.load);
  const sag = p.sag ?? DEF.sag;
  const x1 = -span / 2, x2 = span / 2;
  const y1 = baseY[0] + H[0] + P.saddleTop, y2 = baseY[1] + H[1] + P.saddleTop;
  const cat = catenary(x1, y1, x2, y2, sag);
  const tx = lerp(x1 + 6, x2 - 6, t);
  // the trolley's own weight and the load pull the rope into a kink under the trolley (a taut string under a point load)
  const tk = (tx - x1) / span;
  const kink = span * (0.004 + 0.011 * load) * 4 * tk * (1 - tk);
  const track = (x: number) => {
    const u = (x - x1) / span;
    const tri = u <= 0 || u >= 1 ? 0 : u < tk ? u / tk : (1 - u) / (1 - tk);
    return cat(x) - kink * tri;
  };
  const ty = track(tx);
  const e = 1.5;
  const slope = (track(tx + e) - track(tx - e)) / (2 * e);
  const tl = Math.atan(slope);
  const px = tx + TROLLEY_DROP * Math.sin(tl), py = ty - TROLLEY_DROP * Math.cos(tl);
  return { px, py, span, H, baseY, t, load, sag, x1, x2, y1, y2, track, tx, ty, slope, kink, drop: Math.max(3, p.drop ?? DEF.drop), sway: p.sway ?? DEF.sway, winchAt: p.winchAt ?? DEF.winchAt, rope: p.rope ?? DEF.rope };
}

// ---- geometry and materials (once) ------------------------------------------------------------------------------------

/** an L angle section (unit, along +y), for the lattice bracing */
const ANGLE = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.36); s.lineTo(-0.36, -0.36); s.lineTo(-0.36, 0.5); s.lineTo(-0.5, 0.5); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
  return g;
})();
/** an I (H) section (unit, along +y) */
const IBEAM = (() => {
  const s = new THREE.Shape();
  const f = 0.14, w = 0.12;
  s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.5 + f); s.lineTo(w / 2, -0.5 + f); s.lineTo(w / 2, 0.5 - f); s.lineTo(0.5, 0.5 - f);
  s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); s.lineTo(-0.5, 0.5 - f); s.lineTo(-w / 2, 0.5 - f); s.lineTo(-w / 2, -0.5 + f); s.lineTo(-0.5, -0.5 + f); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
  return g;
})();
const TUBE = new THREE.CylinderGeometry(0.5, 0.5, 1, 12, 1);
const ROD = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1);
const BOLT = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1);

/** a grooved rope sheave: lathe profile round the z axis (radius 1 at the rim) */
function sheaveGeo(r: number, w: number, inner = 0.18) {
  const pts = [
    [inner * r, -w * 0.5], [0.82 * r, -w * 0.5], [0.86 * r, -w * 0.42], [r, -w * 0.42], [r, -w * 0.2], [r - w * 0.18, -w * 0.06],
    [r - w * 0.2, 0], [r - w * 0.18, w * 0.06], [r, w * 0.2], [r, w * 0.42], [0.86 * r, w * 0.42], [0.82 * r, w * 0.5], [inner * r, w * 0.5], [inner * r, -w * 0.5],
  ].map(([a, b]) => new THREE.Vector2(a!, b!));
  const g = new THREE.LatheGeometry(pts, 40);
  g.rotateX(Math.PI / 2); g.computeVertexNormals();
  return g;
}
const SPOKES = [0, 1, 2, 3, 4, 5];
/** a big spoked sheave (axis z): a grooved rim, six spokes, a hub with its axle boss */
const Sheave: React.FC<{ r: number; w: number; mat: THREE.Material; hub: THREE.Material; spin?: number }> = ({ r, w, mat, hub, spin = 0.3 }) => {
  const rim = useMemo(() => sheaveGeo(r, w, 0.72), [r, w]);
  return (
    <group rotation-z={spin}>
      <mesh geometry={rim} material={mat} castShadow receiveShadow />
      {SPOKES.map((i) => (
        <mesh key={i} rotation-z={(i * Math.PI) / 3} position={[Math.cos((i * Math.PI) / 3) * r * 0.46, Math.sin((i * Math.PI) / 3) * r * 0.46, 0]} material={mat} castShadow>
          <boxGeometry args={[r * 0.56, r * 0.1, w * 0.35]} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} material={mat} castShadow><cylinderGeometry args={[r * 0.2, r * 0.2, w * 0.9, 20]} /></mesh>
      <mesh rotation-x={Math.PI / 2} material={hub}><cylinderGeometry args={[r * 0.08, r * 0.08, w * 1.6, 12]} /></mesh>
    </group>
  );
};

/** a rope saddle: a grooved cast shoe, an arc of a lathe round the z axis, its top at y 0 */
function saddleGeo(R: number, w: number) {
  const pts = [
    [R - 0.55, -w / 2], [R, -w / 2], [R, -w * 0.18], [R - 0.07, -w * 0.08], [R - 0.09, 0], [R - 0.07, w * 0.08], [R, w * 0.18], [R, w / 2], [R - 0.55, w / 2], [R - 0.55, -w / 2],
  ].map(([a, b]) => new THREE.Vector2(a!, b!));
  const g = new THREE.LatheGeometry(pts, 20, Math.PI - 0.42, 0.84);
  g.rotateX(Math.PI / 2); g.translate(0, -R, 0); g.computeVertexNormals();
  return g;
}
/** a drum with flanges (axis z) */
function drumGeo(r: number, R: number, len: number) {
  const h = len / 2;
  const pts = [[0, -h - 0.12], [R, -h - 0.12], [R + 0.04, -h - 0.06], [R, -h], [r + 0.05, -h + 0.02], [r, -h + 0.1], [r, h - 0.1], [r + 0.05, h - 0.02], [R, h], [R + 0.04, h + 0.06], [R, h + 0.12], [0, h + 0.12]]
    .map(([a, b]) => new THREE.Vector2(a!, b!));
  const g = new THREE.LatheGeometry(pts, 48);
  g.rotateX(Math.PI / 2); g.computeVertexNormals();
  return g;
}
/** a motor with cooling fins (axis x) */
function motorGeo(r: number, len: number) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, -len / 2), new THREE.Vector2(r * 0.9, -len / 2), new THREE.Vector2(r, -len / 2 + 0.06)];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const y0 = -len / 2 + 0.12 + ((len - 0.3) * i) / n;
    pts.push(new THREE.Vector2(r, y0), new THREE.Vector2(r * 1.12, y0 + 0.02), new THREE.Vector2(r * 1.12, y0 + 0.05), new THREE.Vector2(r, y0 + 0.07));
  }
  pts.push(new THREE.Vector2(r, len / 2 - 0.06), new THREE.Vector2(r * 0.9, len / 2), new THREE.Vector2(r * 0.3, len / 2 + 0.08), new THREE.Vector2(0, len / 2 + 0.08));
  const g = new THREE.LatheGeometry(pts, 32);
  g.rotateZ(-Math.PI / 2); g.computeVertexNormals();
  return g;
}
/** a hollow box chord (along x): an outer square with rounded corners and a square hole, bevelled */
function boxChordGeo(len: number, a: number, wall: number) {
  const s = new THREE.Shape();
  const h = a / 2, rr = 0.06;
  s.moveTo(-h + rr, -h); s.lineTo(h - rr, -h); s.quadraticCurveTo(h, -h, h, -h + rr); s.lineTo(h, h - rr); s.quadraticCurveTo(h, h, h - rr, h);
  s.lineTo(-h + rr, h); s.quadraticCurveTo(-h, h, -h, h - rr); s.lineTo(-h, -h + rr); s.quadraticCurveTo(-h, -h, -h + rr, -h);
  const hole = new THREE.Path();
  const q = h - wall;
  hole.moveTo(-q, -q); hole.lineTo(-q, q); hole.lineTo(q, q); hole.lineTo(q, -q); hole.closePath();
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: len - 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(len - 0.04) / 2); g.rotateY(Math.PI / 2); g.computeVertexNormals();
  return g;
}
/** a plate with a round hole (a lifting lug), in the xy plane */
function lugGeo(w: number, h: number, hole: number, t: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  const p = new THREE.Path(); p.absarc(0, h - w / 2, hole, 0, Math.PI * 2, true); s.holes.push(p);
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 16 });
  g.translate(0, 0, -t / 2); g.computeVertexNormals();
  return g;
}
/** a bogie side plate with lightening holes (xy plane, centred) */
function sidePlateGeo(len: number, h: number, t: number) {
  const s = new THREE.Shape();
  const r = h * 0.45;
  s.moveTo(-len / 2 + r, -h / 2); s.lineTo(len / 2 - r, -h / 2); s.quadraticCurveTo(len / 2, -h / 2, len / 2, -h / 2 + r); s.lineTo(len / 2, h / 2 - r * 0.4);
  s.quadraticCurveTo(len / 2, h / 2, len / 2 - r * 0.4, h / 2); s.lineTo(-len / 2 + r * 0.4, h / 2); s.quadraticCurveTo(-len / 2, h / 2, -len / 2, h / 2 - r * 0.4);
  s.lineTo(-len / 2, -h / 2 + r); s.quadraticCurveTo(-len / 2, -h / 2, -len / 2 + r, -h / 2);
  for (const x of [-len * 0.18, len * 0.18]) { const p = new THREE.Path(); p.absellipse(x, -h * 0.08, h * 0.16, h * 0.2, 0, Math.PI * 2, true, 0); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 10 });
  g.translate(0, 0, -t / 2); g.computeVertexNormals();
  return g;
}
/** a corrugated sheet: width along x, height along y, ribs running up */
function corrugatedGeo(w: number, h: number, pitch = 0.2, amp = 0.035) {
  const s = new THREE.Shape();
  const n = Math.round(w / pitch) * 6;
  const top: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const x = -w / 2 + (w * i) / n; top.push([x, amp * Math.sin((x / pitch) * Math.PI * 2)]); }
  s.moveTo(top[0]![0], top[0]![1]);
  for (const [x, z] of top) s.lineTo(x, z);
  for (let i = top.length - 1; i >= 0; i--) s.lineTo(top[i]![0], top[i]![1] - 0.012);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2); g.computeVertexNormals();
  return g;
}

let TEX: Record<string, THREE.CanvasTexture> | null = null;
/** small code-drawn textures: grating, rope lay, hazard stripes, corrugated grime */
function textures() {
  if (TEX) return TEX;
  const mk = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], srgb = true) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t;
  };
  TEX = {
    grate: mk(64, 64, (g) => { g.fillStyle = "#2a2b2c"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#7c8083"; for (let i = 0; i < 64; i += 8) { g.fillRect(i, 0, 3, 64); g.fillRect(0, i, 64, 2); } }, [6, 6]),
    lay: mk(32, 128, (g) => { g.fillStyle = "#9da2a5"; g.fillRect(0, 0, 32, 128); for (let i = -8; i < 24; i++) { g.strokeStyle = i % 2 ? "#6f7477" : "#c4c8ca"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 8); g.lineTo(32, i * 8 + 18); g.stroke(); } }, [3, 1]),
    hazard: mk(128, 32, (g) => { g.fillStyle = "#e1b21c"; g.fillRect(0, 0, 128, 32); g.fillStyle = "#1d1c1a"; for (let i = -2; i < 9; i++) { g.beginPath(); g.moveTo(i * 16, 32); g.lineTo(i * 16 + 8, 32); g.lineTo(i * 16 + 24, 0); g.lineTo(i * 16 + 16, 0); g.fill(); } }, [1, 1]),
    shed: mk(256, 256, (g) => {
      g.fillStyle = "#c9cccb"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 40; i++) { const x = (i * 97) % 256; const grd = g.createLinearGradient(0, 120, 0, 256); grd.addColorStop(0, "rgba(120,80,40,0)"); grd.addColorStop(1, "rgba(120,80,40,0.35)"); g.fillStyle = grd; g.fillRect(x, 120, 3 + (i % 4), 136); }
      const d = g.createLinearGradient(0, 200, 0, 256); d.addColorStop(0, "rgba(110,90,60,0)"); d.addColorStop(1, "rgba(110,90,60,0.6)"); g.fillStyle = d; g.fillRect(0, 200, 256, 56);
    }),
  };
  return TEX;
}

type Mats = ReturnType<typeof makeMats>;
function makeMats() {
  const T = textures();
  const std = (p: THREE.MeshStandardMaterialParameters, hint?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(p), hint);
  return {
    yellow: std({ map: paintedIron("#d7a41e", "ccY"), color: "#ffffff", roughness: 0.55, metalness: 0.25 }, "paint"),
    yellowLow: std({ map: paintedIron("#a8801f", "ccYl"), color: "#e7ddcb", roughness: 0.75, metalness: 0.2 }, "paint"),
    grey: std({ map: paintedIron("#7f888d", "ccG"), color: "#ffffff", roughness: 0.5, metalness: 0.35 }, "paint"),
    dark: std({ color: "#2f3133", roughness: 0.5, metalness: 0.6 }),
    steel: std({ map: galvanised(), color: "#d8dcdf", roughness: 0.38, metalness: 0.85 }),
    rope: std({ map: T.lay!, color: "#c3c8cb", roughness: 0.42, metalness: 0.8 }),
    ropeOld: std({ map: T.lay!, color: "#6a6862", roughness: 0.55, metalness: 0.6 }),
    primer: std({ map: paintedIron("#b4502a", "ccP"), color: "#ffffff", roughness: 0.62, metalness: 0.2 }, "paint"),
    primerDark: std({ map: paintedIron("#8e3e22", "ccPd"), color: "#ffffff", roughness: 0.66, metalness: 0.2 }, "paint"),
    bolt: std({ color: "#3d3a36", roughness: 0.5, metalness: 0.7 }),
    concrete: std({ map: concreteMap([2, 2], "#b3ada2"), color: "#ffffff", roughness: 0.92, metalness: 0 }, "concrete"),
    concreteDirty: std({ map: concreteMap([1, 1], "#9c9284"), color: "#d6cbbb", roughness: 0.95, metalness: 0 }, "concrete"),
    dirt: new THREE.MeshStandardMaterial({ map: dirtMap([3, 3]), color: "#a39d8e", roughness: 1, transparent: true, opacity: 0.6, depthWrite: false }),
    grate: std({ map: T.grate!, color: "#ffffff", roughness: 0.6, metalness: 0.5 }),
    hazard: std({ map: T.hazard!, color: "#ffffff", roughness: 0.5, metalness: 0.2 }, "paint"),
    clad: std({ map: T.shed!, color: "#d5dad9", roughness: 0.45, metalness: 0.55 }),
    roof: std({ map: T.shed!, color: "#9fa7a6", roughness: 0.5, metalness: 0.5 }),
    blue: std({ map: paintedIron("#2f5d8a", "ccB"), color: "#ffffff", roughness: 0.45, metalness: 0.3 }, "paint"),
    green: std({ map: paintedIron("#4d6b4f", "ccM"), color: "#ffffff", roughness: 0.5, metalness: 0.3 }, "paint"),
    glass: new THREE.MeshStandardMaterial({ color: "#385060", roughness: 0.08, metalness: 0.4 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#ff2a1a", emissive: "#ff2a1a", emissiveIntensity: 2.2 }),
    rubber: std({ color: "#1d1d1d", roughness: 0.85, metalness: 0 }, "rubber"),
  };
}
let MATS: Mats | null = null;
const useMats = () => useMemo(() => (MATS ??= makeMats()), []);

// ---- instanced bars ---------------------------------------------------------------------------------------------------

type Bar = { a: V3; b: V3; w: number; d?: number; roll?: number };
function barMatrix(m: Bar): THREE.Matrix4 {
  const a = new THREE.Vector3(...m.a), b = new THREE.Vector3(...m.b);
  const dir = b.clone().sub(a);
  const len = Math.max(0.001, dir.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UPV, dir.normalize());
  if (m.roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(UPV, m.roll));
  return new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(m.w, len, m.d ?? m.w));
}
const Bars: React.FC<{ list: Bar[]; geo: THREE.BufferGeometry; mat: THREE.Material; shadow?: boolean }> = ({ list, geo, mat, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(() => list.map(barMatrix), [list]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!list.length) return null;
  return <instancedMesh ref={ref} args={[geo, mat, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

/** a rope through points (a tube) */
const Rope: React.FC<{ pts: V3[]; r: number; mat: THREE.Material; seg?: number }> = ({ pts, r, mat, seg }) => {
  const key = pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)},${p[2].toFixed(2)}`).join(";") + `|${r.toFixed(4)}`;
  const geo = useMemo(() => {
    const curve = pts.length === 2 ? new THREE.LineCurve3(new THREE.Vector3(...pts[0]!), new THREE.Vector3(...pts[1]!)) : new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, seg ?? Math.max(1, Math.min(240, pts.length * 2)), r, 8, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={mat} castShadow />;
};
/** points of a sagging rope between a and b (catenary in the vertical plane through them) */
function sagPts(a: V3, b: V3, sag: number, n = 24, f?: (x: number) => number): V3[] {
  // a parabolic sag under the straight chord (the rope's own weight, measured along the chord): steep stays too
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const h = Math.hypot(b[0] - a[0], b[2] - a[2]) / Math.max(1e-6, L);
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const x = lerp(a[0], b[0], u);
    return [x, f ? f(x) : lerp(a[1], b[1], u) - 4 * sag * L * h * u * (1 - u), lerp(a[2], b[2], u)] as V3;
  });
}

// ---- the pylon --------------------------------------------------------------------------------------------------------

/** the mast's half-width at height y (a guyed spindle): a narrow pinned foot widening to the full 8 m section by about
 * a quarter of the height, straight through the middle, tapering again toward the head */
function hwOf(H: number) {
  const a = P.y0 + 0.28 * (H - P.y0), b = H - 0.24 * (H - P.y0);
  return { a, b, hw: (y: number) => (y <= P.y0 ? P.foot : y < a ? lerp(P.foot, P.wide, (y - P.y0) / (a - P.y0)) : y < b ? P.wide : lerp(P.wide, P.top, (y - b) / (H - b))) };
}

function mastParts(H: number) {
  const { a, b, hw } = hwOf(H);
  const corner = (y: number, sx: number, sz: number): V3 => [sx * hw(y), y, sz * hw(y)];
  const lv: number[] = [P.y0];
  for (const [y0, y1] of [[P.y0, a], [a, b], [b, H]] as [number, number][]) {
    const n = Math.max(1, Math.round((y1 - y0) / 4.6));
    for (let i = 1; i <= n; i++) lv.push(y0 + ((y1 - y0) * i) / n);
  }
  const legs: Bar[] = [], legsLow: Bar[] = [], br: Bar[] = [], brLow: Bar[] = [], splice: Bar[] = [], plates: Bar[] = [];
  const S = [-1, 1];
  for (let i = 0; i < lv.length - 1; i++) {
    const y0 = lv[i]!, y1 = lv[i + 1]!;
    const low = y1 < 16;
    for (const sx of S) for (const sz of S) (low ? legsLow : legs).push({ a: corner(y0, sx, sz), b: corner(y1, sx, sz), w: 0.62 });
    for (const s of S) {
      const faces: [V3, V3, V3, V3][] = [
        [corner(y0, s, -1), corner(y1, s, 1), corner(y0, s, 1), corner(y1, s, -1)],
        [corner(y0, -1, s), corner(y1, 1, s), corner(y0, 1, s), corner(y1, -1, s)],
      ];
      for (const [p, q, c, d] of faces) (low ? brLow : br).push({ a: p, b: q, w: 0.3, roll: 0.8 }, { a: c, b: d, w: 0.3, roll: 0.8 }, { a: d, b: q, w: 0.36, roll: 0.8 });
    }
    // plan bracing every third panel
    if (i % 3 === 2) (low ? brLow : br).push({ a: corner(y1, -1, -1), b: corner(y1, 1, 1), w: 0.26 }, { a: corner(y1, -1, 1), b: corner(y1, 1, -1), w: 0.26 });
    // section splices every third panel: a flanged collar on each leg, gusset plates where the girt meets the leg
    if (i % 3 === 0 && i > 0) for (const sx of S) for (const sz of S) {
      const c = corner(y0, sx, sz);
      splice.push({ a: [c[0], c[1] - 0.18, c[2]], b: [c[0], c[1] + 0.18, c[2]], w: 1.05 });
      plates.push({ a: [c[0] - sx * 0.55, c[1] - 0.5, c[2]], b: [c[0] - sx * 0.55, c[1] + 0.5, c[2]], w: 0.9, d: 0.05 });
      plates.push({ a: [c[0], c[1] - 0.5, c[2] - sz * 0.55], b: [c[0], c[1] + 0.5, c[2] - sz * 0.55], w: 0.05, d: 0.9 });
    }
  }
  // the node the head's knee braces land on: the level nearest 7 m under the head
  const knee = lv.reduce((best, y) => (Math.abs(y - (H - 7)) < Math.abs(best - (H - 7)) ? y : best), lv[0]!);
  // ladder on the -z face, following the taper, with stand-offs, a cage of hoops above the first platform
  const off = 0.75;
  const lz = (y: number) => -hw(y) - off;
  const stiles: Bar[] = [], rungs: Bar[] = [], cage: Bar[] = [];
  const ly = [2.0, ...lv.filter((y) => y > 2.5)];
  for (let i = 0; i < ly.length - 1; i++) for (const x of [-0.24, 0.24]) stiles.push({ a: [x, ly[i]!, lz(ly[i]!)], b: [x, ly[i + 1]!, lz(ly[i + 1]!)], w: 0.07 });
  for (let i = 1; i < lv.length; i += 2) stiles.push({ a: [0, lv[i]!, lz(lv[i]!)], b: [0, lv[i]!, -hw(lv[i]!)], w: 0.08 });
  for (let y = 2.3; y < H; y += 0.3) rungs.push({ a: [-0.24, y, lz(y)], b: [0.24, y, lz(y)], w: 0.03 });
  for (let y = 5; y < H - 0.5; y += 1.5) {
    const pts: V3[] = Array.from({ length: 7 }, (_, k) => { const t = Math.PI * (k / 6); return [Math.cos(t) * 0.42, y, lz(y) - Math.sin(t) * 0.42] as V3; });
    for (let k = 0; k < 6; k++) cage.push({ a: pts[k]!, b: pts[k + 1]!, w: 0.035 });
  }
  // rest platforms every 20 m and under the head: grating outside the legs, brackets, handrails with toe rails
  const plat: { y: number; o: number }[] = [];
  for (let y = 20; y < H - 10; y += 20) plat.push({ y, o: hw(y) });
  plat.push({ y: H - 3.2, o: hw(H - 3.2) });
  const posts: Bar[] = [], rails: Bar[] = [], brackets: Bar[] = [];
  for (const { y, o } of plat) {
    const e = o + 1.5;
    const ring: V3[] = [[-e, y, -e], [e, y, -e], [e, y, e], [-e, y, e]];
    for (let k = 0; k < 4; k++) {
      const p = ring[k]!, q = ring[(k + 1) % 4]!;
      for (const hy of [0.12, 0.55, 1.1]) rails.push({ a: [p[0], y + hy, p[2]], b: [q[0], y + hy, q[2]], w: hy < 0.2 ? 0.08 : 0.05 });
      for (let j = 0; j < 5; j++) { const u = j / 5; const c: V3 = [lerp(p[0], q[0], u), y, lerp(p[2], q[2], u)]; posts.push({ a: c, b: [c[0], y + 1.1, c[2]], w: 0.055 }); }
    }
    for (const sx of S) for (const sz of S) {
      brackets.push({ a: [sx * o, y - 0.1, sz * o], b: [sx * e, y - 0.1, sz * e], w: 0.2 });
      brackets.push({ a: [sx * o, y - 1.4, sz * o], b: [sx * (e - 0.2), y - 0.12, sz * (e - 0.2)], w: 0.14 });
    }
  }
  return { hw, lv, knee, legs, legsLow, br, brLow, splice, plates, stiles, rungs, cage, plat, posts, rails, brackets };
}

/** one pylon: footing, base frame and pin bearing, the lattice mast with its splices, ladder and platforms, the head
 * with crossbeam, saddles and sheaves. `inward` is +1 when the span lies to +x. The winch end turns the hauling rope
 * down the mast to foot sheaves; the far end returns it on a horizontal wheel. */
const Pylon: React.FC<{ H: number; inward: 1 | -1; winch: boolean; m: Mats }> = ({ H, inward, winch, m }) => {
  const parts = useMemo(() => mastParts(H), [H]);
  const sad = useMemo(() => saddleGeo(3, 0.62), []);
  const hw = parts.hw;
  const by = H + P.beam;
  const top = hw(H);
  const fixed = useMemo(() => {
    const bolts: Bar[] = [];
    // anchor bolts with nuts round the grillage, bolts on the crossbeam's splice
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const k of [-0.3, 0.3]) for (const j of [-0.3, 0.3]) bolts.push({ a: [sx * 3.6 + k, 2.2, sz * 3.6 + j], b: [sx * 3.6 + k, 2.42, sz * 3.6 + j], w: 0.12 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const k of [-0.25, 0.25]) bolts.push({ a: [sx * 1.2 + k, P.y0 - 0.75, sz * 1.2], b: [sx * 1.2 + k, P.y0 - 0.62, sz * 1.2], w: 0.1 });
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) for (const yy of [-0.35, 0.35]) bolts.push({ a: [0.71, by + yy, s * (2.2 + k * 0.32)], b: [0.77, by + yy, s * (2.2 + k * 0.32)], w: 0.08 }, { a: [-0.71, by + yy, s * (2.2 + k * 0.32)], b: [-0.77, by + yy, s * (2.2 + k * 0.32)], w: 0.08 });
    // base frame: a grillage of heavy beams on the pad, raking struts up to the pin bearing's sole plate
    const grill: Bar[] = [];
    for (const s of [-1, 1]) {
      grill.push({ a: [-3.9, 2.45, s * 3.6], b: [3.9, 2.45, s * 3.6], w: 0.7, d: 0.5, roll: Math.PI / 2 }, { a: [s * 3.6, 2.45, -3.9], b: [s * 3.6, 2.45, 3.9], w: 0.7, d: 0.5 });
      grill.push({ a: [-3.6, 2.45, s * 1.2], b: [3.6, 2.45, s * 1.2], w: 0.55, d: 0.45, roll: Math.PI / 2 });
    }
    const rake: Bar[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rake.push({ a: [sx * 3.5, 2.7, sz * 3.5], b: [sx * 1.4, 3.85, sz * 1.4], w: 0.45 });
    // knee braces from the crossbeam ends down to a leg node; an outrigger tie at the head
    const knees: Bar[] = [];
    const ky = parts.knee, kw = hw(ky);
    for (const s of [-1, 1]) for (const sx of [-1, 1]) {
      knees.push({ a: [sx * kw, ky, s * kw], b: [sx * 0.5, by - 0.7, s * (P.beamHalf - 0.5)], w: 0.42 });
      knees.push({ a: [sx * top, H, s * top], b: [sx * 0.5, by - 0.7, s * (P.beamHalf - 0.5)], w: 0.3 });
    }
    // the head walkway's handrail
    const x = -inward * 2.3;
    const hr: Bar[] = [];
    for (let z = -P.beamHalf; z <= P.beamHalf + 0.01; z += 1.85) hr.push({ a: [x, by + 0.7, z], b: [x, by + 1.8, z], w: 0.055 });
    hr.push({ a: [x, by + 1.8, -P.beamHalf], b: [x, by + 1.8, P.beamHalf], w: 0.055 }, { a: [x, by + 1.25, -P.beamHalf], b: [x, by + 1.25, P.beamHalf], w: 0.05 });
    return { bolts, grill, rake, knees, hr };
  }, [H, inward, by, top, hw, parts.knee]);
  return (
    <group>
      {/* footing: a big chamfered pad and a pedestal, stained by run-off and dirt */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]} material={m.dirt} receiveShadow><circleGeometry args={[15, 40]} /></mesh>
      <RoundedBox args={[16, 2.4, 16]} radius={0.25} smoothness={2} position={[0, 0.85, 0]} material={m.concreteDirty} castShadow receiveShadow />
      <RoundedBox args={[5.2, 1.4, 5.2]} radius={0.12} smoothness={2} position={[0, 2.6, 0]} material={m.concrete} castShadow receiveShadow />
      <Bars geo={IBEAM} mat={m.yellowLow} list={fixed.grill} />
      <Bars geo={IBEAM} mat={m.yellowLow} list={fixed.rake} />
      <Bars geo={BOLT} mat={m.bolt} list={fixed.bolts} />
      {/* pin bearing: sole plate, two lugs, the pin with its end caps, the mast's foot plate and its stiffeners */}
      <RoundedBox args={[3.4, 0.3, 3.4]} radius={0.05} smoothness={2} position={[0, 3.45, 0]} material={m.grey} castShadow />
      {[-0.75, 0.75].map((z) => <mesh key={z} geometry={LUG_BIG} position={[0, 3.6, z]} material={m.grey} castShadow />)}
      <mesh position={[0, 4.05, 0]} rotation-x={Math.PI / 2} material={m.steel} castShadow><cylinderGeometry args={[0.3, 0.3, 2.0, 20]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 4.05, s * 1.02]} rotation-x={Math.PI / 2} material={m.dark}><cylinderGeometry args={[0.42, 0.42, 0.08, 6]} /></mesh>)}
      <RoundedBox args={[2.6, 0.22, 2.6]} radius={0.05} smoothness={2} position={[0, P.y0, 0]} material={m.yellowLow} castShadow />
      {/* the mast */}
      <Bars geo={TUBE} mat={m.yellow} list={parts.legs} />
      <Bars geo={TUBE} mat={m.yellowLow} list={parts.legsLow} />
      <Bars geo={ANGLE} mat={m.yellow} list={parts.br} />
      <Bars geo={ANGLE} mat={m.yellowLow} list={parts.brLow} />
      <Bars geo={TUBE} mat={m.grey} list={parts.splice} />
      <Bars geo={BOLT} mat={m.yellow} list={parts.plates} />
      <Bars geo={ROD} mat={m.grey} list={parts.stiles} />
      <Bars geo={ROD} mat={m.grey} list={parts.rungs} shadow={false} />
      <Bars geo={ROD} mat={m.grey} list={parts.cage} shadow={false} />
      <Bars geo={ROD} mat={m.yellow} list={parts.posts} shadow={false} />
      <Bars geo={ROD} mat={m.yellow} list={parts.rails} shadow={false} />
      <Bars geo={ANGLE} mat={m.grey} list={parts.brackets} />
      {parts.plat.map(({ y, o }) => (
        <group key={y} position={[0, y - 0.05, 0]}>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[0, 0, s * (o + 0.8)]} material={m.grate} castShadow receiveShadow><boxGeometry args={[2 * (o + 1.5), 0.08, 1.4]} /></mesh>
              <mesh position={[s * (o + 0.8), 0, 0]} material={m.grate} castShadow receiveShadow><boxGeometry args={[1.4, 0.08, 2 * o + 0.2]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* the head: cap, crossbeam with its splice, knee braces, walkway, handrail */}
      <RoundedBox args={[2 * top + 0.9, 0.5, 2 * top + 0.9]} radius={0.06} smoothness={2} position={[0, H, 0]} material={m.grey} castShadow />
      <RoundedBox args={[1.4, 1.4, 2 * P.beamHalf]} radius={0.1} smoothness={3} position={[0, by, 0]} material={m.grey} castShadow receiveShadow />
      {[-1, 1].map((s) => <RoundedBox key={s} args={[1.5, 1.2, 1.4]} radius={0.04} smoothness={2} position={[0, by, s * 2.7]} material={m.grey} castShadow />)}
      <Bars geo={IBEAM} mat={m.grey} list={fixed.knees} />
      <mesh position={[-inward * 1.55, by + 0.66, 0]} material={m.grate} castShadow receiveShadow><boxGeometry args={[1.6, 0.07, 2 * P.beamHalf]} /></mesh>
      <Bars geo={ROD} mat={m.yellow} list={fixed.hr} shadow={false} />
      {/* saddles for the two track ropes, on cast pedestals with hold-down bolts */}
      {[-CRANE.ropeZ, CRANE.ropeZ].map((z) => (
        <group key={z} position={[0, H + P.saddleTop, z]}>
          <mesh geometry={sad} material={m.steel} castShadow receiveShadow />
          <RoundedBox args={[2.6, 0.5, 0.9]} radius={0.06} smoothness={2} position={[0, -0.95, 0]} material={m.grey} castShadow />
          {[-1.1, -0.5, 0.5, 1.1].map((x) => <mesh key={x} position={[x, -0.68, 0.36]} material={m.bolt}><cylinderGeometry args={[0.06, 0.06, 0.1, 6]} /></mesh>)}
        </group>
      ))}
      {/* back-stay lugs at the crossbeam ends; aviation lamps */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={LUG_BIG} position={[-inward * 0.55, by - 0.7, s * (P.beamHalf - 0.3)]} rotation-x={Math.PI} rotation-y={Math.PI / 2} material={m.grey} castShadow />
          <mesh position={[0, by + 1.0, s * (P.beamHalf - 0.2)]} material={m.lamp}><sphereGeometry args={[0.22, 12, 8]} /></mesh>
          <mesh position={[0, by + 0.8, s * (P.beamHalf - 0.2)]} material={m.dark}><cylinderGeometry args={[0.12, 0.12, 0.3, 10]} /></mesh>
        </group>
      ))}
      {winch ? (
        <>
          {/* the hauling rope's head sheaves (z 0 and the return strand) on brackets cantilevered toward the span */}
          {[0, CRANE.returnZ].map((z) => (
            <group key={z} position={[inward * P.hs, H + P.sheaveTop - 1.1, z]}>
              <Sheave r={1.1} w={0.34} mat={m.steel} hub={m.dark} />
              {[-0.36, 0.36].map((dz) => <mesh key={dz} geometry={ARM} position={[0, 0, dz]} rotation-y={inward > 0 ? Math.PI : 0} material={m.grey} castShadow />)}
            </group>
          ))}
          {/* foot sheaves on stands: they turn the two strands toward the winch house (-z) */}
          {[0, CRANE.returnZ].map((z, i) => {
            const fy = i === 0 ? 6.3 : 4.0;
            return (
              <group key={`f${z}`} position={[inward * (P.hs + 1.1), fy, z - 0.8]}>
                <group rotation-y={Math.PI / 2}><Sheave r={0.8} w={0.3} mat={m.steel} hub={m.dark} /></group>
                {[-0.3, 0.3].map((dx) => <Bars key={dx} geo={IBEAM} mat={m.yellowLow} list={[{ a: [dx, 0, 0], b: [dx, 2.1 - fy, -0.9], w: 0.3, d: 0.25 }, { a: [dx, 0, 0], b: [dx, 2.1 - fy, 0.9], w: 0.3, d: 0.25 }]} />)}
                <RoundedBox args={[1.2, 0.3, 2.4]} radius={0.04} smoothness={2} position={[0, 2.2 - fy, 0]} material={m.grey} castShadow />
              </group>
            );
          })}
        </>
      ) : (
        <group position={[inward * P.rw, H + P.sheaveTop - 0.1, CRANE.returnZ / 2]}>
          {/* the horizontal return wheel that sends the hauling rope back over the span */}
          <group rotation-x={Math.PI / 2}><Sheave r={2.25} w={0.36} mat={m.steel} hub={m.dark} /></group>
          <mesh material={m.dark}><cylinderGeometry args={[0.3, 0.3, 0.9, 16]} /></mesh>
          <RoundedBox args={[4.0, 0.35, 1.2]} radius={0.06} smoothness={2} position={[-inward * 1.5, -0.36, 0]} material={m.grey} castShadow />
          {[-1, 1].map((s) => <RoundedBox key={s} args={[0.6, 0.35, 2.6]} radius={0.04} smoothness={2} position={[-inward * 2.9, -0.36, s * 1.0]} material={m.grey} castShadow />)}
        </group>
      )}
    </group>
  );
};
/** a big lug plate (pin bearing, back-stay ends) */
const LUG_BIG = lugGeo(1.3, 1.0, 0.32, 0.16);
/** a sheave bracket arm: a tapered plate from the crossbeam out to the sheave axle (local +x points at the crossbeam) */
const ARM = (() => {
  const s = new THREE.Shape();
  s.moveTo(0.35, -0.3); s.lineTo(P.hs - 0.4, -0.75); s.lineTo(P.hs - 0.4, 0.7); s.lineTo(0.35, 0.3); s.absarc(0, 0, 0.35, Math.PI / 2 - 0.0, -Math.PI / 2, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 10 });
  g.translate(0, 0, -0.035); g.computeVertexNormals();
  return g;
})();

// ---- ground anchors and the winch house ------------------------------------------------------------------------------

/** a concrete deadman block, half sunk, with a steel anchor frame: two lug plates, a pin, an open spelter socket and a
 * turnbuckle, the rope coming in at `anchorTop(at, to)` */
const Anchor: React.FC<{ at: V3; to: V3; m: Mats }> = ({ at, to, m }) => {
  const a = Math.atan2(to[2] - at[2], to[0] - at[0]);
  const ang = anchorAng(at, to);
  return (
    <group position={at} rotation-y={-a}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]} material={m.dirt} receiveShadow><circleGeometry args={[7, 24]} /></mesh>
      <RoundedBox args={[7, 3.6, 5]} radius={0.25} smoothness={2} position={[0, 0.9, 0]} material={m.concreteDirty} castShadow receiveShadow />
      <RoundedBox args={[2.0, 0.25, 1.6]} radius={0.04} smoothness={2} position={[2.0, 2.82, 0]} material={m.grey} castShadow />
      <group position={[2.6, 3.0, 0]} rotation-z={ang}>
        {[-0.22, 0.22].map((z) => <mesh key={z} geometry={LUG_BIG} position={[0, -0.25, z]} scale={0.6} material={m.grey} castShadow />)}
        <mesh rotation-x={Math.PI / 2} position={[0, 0.25, 0]} material={m.steel}><cylinderGeometry args={[0.1, 0.1, 0.7, 12]} /></mesh>
        {/* turnbuckle body and the socket */}
        <mesh position={[0.9, 0.25, 0]} rotation-z={-Math.PI / 2} material={m.dark} castShadow><cylinderGeometry args={[0.16, 0.16, 0.9, 6]} /></mesh>
        <mesh position={[0.45, 0.25, 0]} rotation-z={-Math.PI / 2} material={m.steel}><cylinderGeometry args={[0.07, 0.07, 0.5, 8]} /></mesh>
        <mesh position={[1.75, 0.25, 0]} rotation-z={-Math.PI / 2} material={m.steel} castShadow><cylinderGeometry args={[0.07, 0.2, 0.8, 14]} /></mesh>
      </group>
    </group>
  );
};
/** where a rope ending at an anchor block at `at` (coming from `to`) enters its socket */
const anchorAng = (at: V3, to: V3) => Math.atan2(to[1] - at[1] - 3.25, Math.hypot(to[0] - at[0], to[2] - at[2]) - 2.6);
export const anchorTop = (at: V3, to: V3): V3 => {
  const d = Math.hypot(to[0] - at[0], to[2] - at[2]);
  const ux = (to[0] - at[0]) / d, uz = (to[2] - at[2]) / d;
  const g = anchorAng(at, to), k = 2.15;
  return [at[0] + ux * (2.6 + k * Math.cos(g)), at[1] + 3.25 + k * Math.sin(g), at[2] + uz * (2.6 + k * Math.cos(g))];
};

/** the winch house: a portal-frame shed of corrugated sheet on a slab, its long side open toward +z; two rope drums
 * (axes along x) with their gearboxes and finned motors on a skid, a control cabin at one end. */
export const WINCH = { w: 20, d: 12, h: 9, drums: [[-4.5, 2.6, 1.6], [4.5, 2.6, 1.6]] as V3[], drumR: 1.25 };
const WinchHouse: React.FC<{ m: Mats }> = ({ m }) => {
  const { w, d, h } = WINCH;
  const wall = useMemo(() => corrugatedGeo(w, h - 0.4), [w, h]);
  const end = useMemo(() => corrugatedGeo(d, h - 0.4), [d, h]);
  const strip = useMemo(() => corrugatedGeo(w, 1.4), [w]);
  const roof = useMemo(() => corrugatedGeo(w + 0.8, d / 2 / Math.cos(0.18) + 0.5), [w, d]);
  const gable = useMemo(() => {
    const s = new THREE.Shape(); const hd = d / 2;
    s.moveTo(-hd, 0); s.lineTo(hd, 0); s.lineTo(0, Math.tan(0.18) * hd); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); g.computeVertexNormals(); return g;
  }, [d]);
  const drum = useMemo(() => { const g = drumGeo(WINCH.drumR - 0.1, 1.9, 3.0); g.rotateY(Math.PI / 2); return g; }, []);
  const motor = useMemo(() => motorGeo(0.5, 1.8), []);
  const frames: Bar[] = useMemo(() => {
    const o: Bar[] = [];
    const rh = Math.tan(0.18) * d / 2;
    for (let i = 0; i <= 5; i++) {
      const x = -w / 2 + (w * i) / 5;
      o.push({ a: [x, 0.5, -d / 2], b: [x, h, -d / 2], w: 0.45, d: 0.35 }, { a: [x, 0.5, d / 2], b: [x, h, d / 2], w: 0.45, d: 0.35 });
      o.push({ a: [x, h, -d / 2], b: [x, h + rh, 0], w: 0.45, d: 0.3, roll: Math.PI / 2 }, { a: [x, h, d / 2], b: [x, h + rh, 0], w: 0.45, d: 0.3, roll: Math.PI / 2 });
    }
    o.push({ a: [-w / 2, h - 0.2, d / 2], b: [w / 2, h - 0.2, d / 2], w: 0.5, d: 0.35 }, { a: [-w / 2, h - 0.2, -d / 2], b: [w / 2, h - 0.2, -d / 2], w: 0.5, d: 0.35 });
    // an overhead crane runway inside
    o.push({ a: [-w / 2, h - 1.2, -d / 2 + 0.6], b: [w / 2, h - 1.2, -d / 2 + 0.6], w: 0.45, d: 0.3 }, { a: [-w / 2, h - 1.2, d / 2 - 0.6], b: [w / 2, h - 1.2, d / 2 - 0.6], w: 0.45, d: 0.3 });
    o.push({ a: [2, h - 1.0, -d / 2 + 0.6], b: [2, h - 1.0, d / 2 - 0.6], w: 0.5, d: 0.4, roll: Math.PI / 2 });
    // skid under the drums and machinery
    o.push({ a: [-8, 0.75, -1.2], b: [8, 0.75, -1.2], w: 0.55, d: 0.45, roll: Math.PI / 2 }, { a: [-8, 0.75, 3.2], b: [8, 0.75, 3.2], w: 0.55, d: 0.45, roll: Math.PI / 2 });
    return o;
  }, [w, d, h]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 2]} material={m.dirt} receiveShadow><planeGeometry args={[w + 10, d + 14]} /></mesh>
      <RoundedBox args={[w + 1.4, 0.5, d + 1.4]} radius={0.1} smoothness={2} position={[0, 0.25, 0]} material={m.concrete} receiveShadow castShadow />
      <Bars geo={IBEAM} mat={m.grey} list={frames} />
      <mesh geometry={wall} position={[0, 0.5, -d / 2 - 0.08]} material={m.clad} castShadow receiveShadow />
      {[-1, 1].map((s) => <mesh key={s} geometry={end} position={[s * (w / 2 + 0.08), 0.5, 0]} rotation-y={Math.PI / 2} material={m.clad} castShadow receiveShadow />)}
      {[-1, 1].map((s) => <mesh key={`g${s}`} geometry={gable} position={[s * (w / 2 + 0.06), h, 0]} rotation-y={Math.PI / 2} material={m.clad} castShadow />)}
      <mesh geometry={strip} position={[0, h - 1.4, d / 2 + 0.08]} material={m.clad} castShadow />
      {[-1, 1].map((s) => <mesh key={s} geometry={roof} position={[0, h + 0.1 + Math.tan(0.18) * d / 2, 0]} rotation-x={s * (Math.PI / 2 + 0.18)} material={m.roof} castShadow receiveShadow />)}
      {/* ridge cap, gutters, a roof vent */}
      <mesh position={[0, h + 0.2 + Math.tan(0.18) * d / 2, 0]} rotation-z={Math.PI / 2} material={m.grey}><cylinderGeometry args={[0.18, 0.18, w + 0.8, 8, 1, false, 0, Math.PI]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, h - 0.05, s * (d / 2 + 0.35)]} rotation-z={Math.PI / 2} material={m.grey}><cylinderGeometry args={[0.14, 0.14, w + 0.8, 8]} /></mesh>)}
      <mesh position={[-5, h + 1.2, -2]} material={m.grey} castShadow><cylinderGeometry args={[0.45, 0.6, 0.9, 16]} /></mesh>
      {/* roller shutter rolled up under the eave */}
      <mesh position={[0, h - 1.9, d / 2 + 0.35]} rotation-z={Math.PI / 2} material={m.grey} castShadow><cylinderGeometry args={[0.4, 0.4, w - 1, 20]} /></mesh>
      {/* two drums with rope wound on, their bearing pedestals, gearboxes and motors */}
      {WINCH.drums.map((p, i) => (
        <group key={i} position={p}>
          <mesh geometry={drum} material={m.blue} castShadow receiveShadow />
          <RopeWraps r={WINCH.drumR} len={2.9} m={m} />
          {[-1, 1].map((s) => <RoundedBox key={s} args={[0.6, 2.4, 1.0]} radius={0.06} smoothness={2} position={[s * 1.85, -1.1, 0]} material={m.blue} castShadow />)}
          <RoundedBox args={[1.6, 1.6, 1.4]} radius={0.14} smoothness={3} position={[(i ? 1 : -1) * 2.9, -1.0, -0.6]} material={m.green} castShadow />
          <mesh position={[(i ? 1 : -1) * 2.25, -0.9, 0]} rotation-z={Math.PI / 2} material={m.dark}><cylinderGeometry args={[0.3, 0.3, 0.5, 18]} /></mesh>
          <mesh geometry={motor} position={[(i ? 1 : -1) * 2.9, -1.0, -2.8]} rotation-y={Math.PI / 2} material={m.green} castShadow />
          <mesh position={[(i ? 1 : -1) * 2.9, -1.0, -1.6]} rotation-x={Math.PI / 2} material={m.dark}><cylinderGeometry args={[0.24, 0.24, 0.4, 16]} /></mesh>
          {/* the brake drum and its calliper on the drum's other end */}
          <mesh position={[(i ? -1 : 1) * 2.35, 0, 0]} rotation-z={Math.PI / 2} material={m.steel}><cylinderGeometry args={[0.9, 0.9, 0.3, 28]} /></mesh>
          <RoundedBox args={[0.4, 0.6, 0.5]} radius={0.05} smoothness={2} position={[(i ? -1 : 1) * 2.35, -0.9, 0.6]} material={m.hazard} castShadow />
        </group>
      ))}
      {/* control cabin with windows on the +x end, outside */}
      <RoundedBox args={[3.2, 3.0, 3.6]} radius={0.12} smoothness={2} position={[w / 2 + 1.9, 2.0, 2.4]} material={m.clad} castShadow receiveShadow />
      <mesh position={[w / 2 + 1.9, 2.5, 4.21]} material={m.glass}><planeGeometry args={[2.2, 1.0]} /></mesh>
      <mesh position={[w / 2 + 3.51, 2.5, 2.4]} rotation-y={Math.PI / 2} material={m.glass}><planeGeometry args={[2.4, 1.0]} /></mesh>
      <RoundedBox args={[3.6, 0.2, 4.0]} radius={0.04} smoothness={2} position={[w / 2 + 1.9, 3.6, 2.4]} material={m.grey} castShadow />
      <mesh position={[0, 0.52, d / 2 + 0.3]} material={m.hazard}><boxGeometry args={[w - 1, 0.04, 0.35]} /></mesh>
      {/* oil drums and a cable reel by the door */}
      {[0, 1, 2].map((k) => <mesh key={k} position={[-w / 2 - 1.2, 0.95, -2 + k * 1.0]} material={k === 1 ? m.blue : m.green} castShadow><cylinderGeometry args={[0.45, 0.45, 1.0, 18]} /></mesh>)}
    </group>
  );
};
/** rope wound on a drum: rings of rope in layers (axis x) */
const RopeWraps: React.FC<{ r: number; len: number; m: Mats }> = ({ r, len, m }) => {
  const list = useMemo(() => {
    const o: THREE.Matrix4[] = [];
    const rr = 0.06, n = Math.floor(len / (2 * rr));
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < n - (layer % 2); i++) {
      const x = -len / 2 + rr + i * 2 * rr + (layer % 2) * rr;
      o.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, 0), new THREE.Quaternion().setFromAxisAngle(UPV.clone().set(0, 0, 1), Math.PI / 2), new THREE.Vector3(1, 1, 1).multiplyScalar(r - 0.08 + layer * 0.1)));
    }
    return o;
  }, [r, len]);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const im = ref.current; if (!im) return; list.forEach((x, i) => im.setMatrixAt(i, x)); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); });
  return <instancedMesh ref={ref} args={[WRAP, m.ropeOld, list.length]} castShadow frustumCulled={false} />;
};
/** one wrap of rope: a ring of radius 1 (scaled), its tube 0.06 m at r = 1.2 */
const WRAP = (() => { const g = new THREE.TorusGeometry(1, 0.05, 6, 40); g.rotateX(Math.PI / 2); return g; })();

// ---- the trolley, hoist, spreader -------------------------------------------------------------------------------------

export type Bogie = { dy: number; a: number };
/** the trolley (carriage): on each track rope two rocking bogies, each a pair of grooved spoked sheaves sitting on top
 * of the rope between two link plates, hung on yokes that pass either side of the rope down to an equaliser pin under
 * it; main beams under each rope, cross girders between the ropes, the hauling rope clamped in wedge sockets at both
 * ends, hoist sheave blocks below. Origin on the rope line between the two ropes; x along the span. `bogies` lets each
 * bogie (x -2.3 and +2.3) follow the rope under it (its height and tilt in the trolley's frame). */
export const Trolley: React.FC<{ m?: Mats; bogies?: [Bogie, Bogie] }> = ({ m: mm, bogies }) => {
  const own = useMats();
  const m = mm ?? own;
  const link = useMemo(() => sidePlateGeo(2.0, 0.36, 0.05), []);
  const yoke = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.45, 0.62); s.lineTo(0.45, 0.62); s.lineTo(0.3, -0.55); s.absarc(0, -0.55, 0.3, 0, -Math.PI, true); s.lineTo(-0.45, 0.62);
    const h = new THREE.Path(); h.absarc(0, -0.55, 0.12, 0, Math.PI * 2, true); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 12 });
    g.translate(0, 0, -0.03); g.computeVertexNormals(); return g;
  }, []);
  const rz = CRANE.ropeZ;
  const WR = 0.45, WY = WR + CRANE.r.track;
  const bolts = useMemo(() => {
    const o: Bar[] = [];
    for (const k of [-0.6, 0.6]) for (const s of [-1, 1]) o.push({ a: [k, WY, s * 0.16], b: [k, WY, s * 0.27], w: 0.16 });
    for (const k of [-0.85, -0.3, 0.3, 0.85]) for (const s of [-1, 1]) o.push({ a: [k, WY - 0.12, s * 0.16], b: [k, WY - 0.12, s * 0.21], w: 0.06 });
    return o;
  }, [WY]);
  const bg = bogies ?? [{ dy: 0, a: 0 }, { dy: 0, a: 0 }];
  return (
    <group>
      {[-rz, rz].map((z) => [-2.3, 2.3].map((bx, bi) => (
        <group key={`${z}${bx}`} position={[bx, bg[bi]!.dy, z]} rotation-z={bg[bi]!.a}>
          {[-0.6, 0.6].map((x) => (
            <group key={x} position={[x, WY, 0]}>
              <Sheave r={WR} w={0.2} mat={m.steel} hub={m.dark} spin={x} />
              <mesh rotation-x={Math.PI / 2} material={m.dark}><cylinderGeometry args={[0.06, 0.06, 0.62, 10]} /></mesh>
            </group>
          ))}
          {[-0.14, 0.14].map((dz) => <mesh key={dz} geometry={link} position={[0, WY, dz]} material={m.yellow} castShadow receiveShadow />)}
          {/* the yokes either side of the rope, down to the equaliser pin under it */}
          {[-0.3, 0.3].map((dz) => <mesh key={dz} geometry={yoke} position={[0, WY - 0.62 + 0.0, dz]} material={m.yellow} castShadow />)}
          <mesh position={[0, WY - 1.17, 0]} rotation-x={Math.PI / 2} material={m.steel}><cylinderGeometry args={[0.11, 0.11, 0.8, 14]} /></mesh>
          <Bars geo={BOLT} mat={m.bolt} list={bolts} shadow={false} />
        </group>
      )))}
      {/* main beams under each rope (hung from the equaliser pins), cross girders between the ropes */}
      {[-rz, rz].map((z) => (
        <group key={z}>
          <RoundedBox args={[6.6, 0.5, 0.5]} radius={0.06} smoothness={2} position={[0, WY - 1.55, z]} material={m.yellow} castShadow />
          {[-2.3, 2.3].map((bx) => <RoundedBox key={bx} args={[0.7, 0.5, 0.42]} radius={0.04} smoothness={2} position={[bx, WY - 1.3, z]} material={m.grey} castShadow />)}
        </group>
      ))}
      {[-3.0, 0, 3.0].map((x) => <RoundedBox key={x} args={[0.6, 0.6, 2 * rz + 0.7]} radius={0.06} smoothness={2} position={[x, WY - 1.95, 0]} material={m.yellow} castShadow />)}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 3.31, WY - 1.95, 0]} rotation-y={Math.PI / 2} material={m.hazard}><planeGeometry args={[2 * rz + 0.6, 0.6]} /></mesh>)}
      {/* hauling rope wedge sockets on end brackets */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.7, WY - 1.95, 0]}>
          {[-0.2, 0.2].map((dz) => <RoundedBox key={dz} args={[0.9, 0.55, 0.06]} radius={0.02} smoothness={2} position={[0, 0, dz]} material={m.grey} castShadow />)}
          <mesh rotation-x={Math.PI / 2} position={[s * 0.15, 0, 0]} material={m.steel}><cylinderGeometry args={[0.07, 0.07, 0.55, 10]} /></mesh>
          <mesh rotation-z={Math.PI / 2} position={[s * 0.55, 0, 0]} material={m.dark} castShadow><cylinderGeometry args={[s > 0 ? 0.08 : 0.17, s > 0 ? 0.17 : 0.08, 0.6, 12]} /></mesh>
        </group>
      ))}
      {/* hoist sheave blocks */}
      {[-3, 3].map((x) => (
        <group key={x} position={[x, WY - 2.85, 0]}>
          {[-0.3, 0.3].map((dz) => <group key={dz} position={[0, 0, dz]}><Sheave r={0.5} w={0.18} mat={m.steel} hub={m.dark} spin={dz} /></group>)}
          {[-0.5, 0, 0.5].map((dz) => <mesh key={dz} geometry={HOOKPLATE} position={[0, 0, dz]} material={m.grey} castShadow />)}
          <mesh rotation-x={Math.PI / 2} material={m.dark}><cylinderGeometry args={[0.09, 0.09, 1.2, 10]} /></mesh>
        </group>
      ))}
      <mesh position={[0, WY - 1.55, 0]} material={m.lamp}><sphereGeometry args={[0.12, 10, 8]} /></mesh>
    </group>
  );
};
/** a sheave block's side plate: a round-ended plate above the axle (xy plane) */
const HOOKPLATE = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.62, 0.95); s.lineTo(0.62, 0.95); s.lineTo(0.62, 0.05); s.quadraticCurveTo(0.62, -0.18, 0.4, -0.18); s.lineTo(-0.4, -0.18); s.quadraticCurveTo(-0.62, -0.18, -0.62, 0.05); s.lineTo(-0.62, 0.95);
  const h = new THREE.Path(); h.absarc(0, 0.62, 0.15, 0, Math.PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 14 });
  g.translate(0, 0, -0.025); g.computeVertexNormals(); return g;
})();
/** the hoist's lower hook block: two sheaves between side plates, a crosshead, a forged hook (a tube along a J) */
const HookBlock: React.FC<{ m: Mats }> = ({ m }) => {
  const hook = useMemo(() => {
    const pts: THREE.Vector3[] = [new THREE.Vector3(0, -0.55, 0), new THREE.Vector3(0, -0.8, 0), new THREE.Vector3(-0.22, -1.02, 0)];
    for (let i = 0; i <= 12; i++) { const a = Math.PI * 0.92 + (i / 12) * Math.PI * 1.33; pts.push(new THREE.Vector3(0.32 * Math.cos(a), -1.25 + 0.32 * Math.sin(a), 0)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.085, 10, false);
  }, []);
  return (
    <group>
      {[-0.3, 0.3].map((dz) => <group key={dz} position={[0, 0.45, dz]}><Sheave r={0.45} w={0.18} mat={m.steel} hub={m.dark} spin={dz * 2} /></group>)}
      {[-0.5, 0, 0.5].map((dz) => <mesh key={dz} geometry={HOOKPLATE} position={[0, 0.45, dz]} rotation-z={Math.PI} scale={[0.85, 0.85, 1]} material={m.yellow} castShadow />)}
      <RoundedBox args={[1.2, 0.3, 1.2]} radius={0.05} smoothness={2} position={[0, -0.45, 0]} material={m.yellow} castShadow />
      <mesh position={[0, -0.45, 0.61]} material={m.hazard}><planeGeometry args={[1.1, 0.26]} /></mesh>
      <mesh geometry={hook} material={m.dark} castShadow />
      <mesh position={[0, -0.7, 0]} material={m.steel}><cylinderGeometry args={[0.16, 0.16, 0.25, 6]} /></mesh>
    </group>
  );
};
/** a bow shackle: the bow (part of a torus) and its pin; the pin along z, the bow hanging down (-y) */
const Shackle: React.FC<{ m: Mats; s?: number }> = ({ m, s = 1 }) => (
  <group scale={s}>
    <mesh rotation-z={-1.15 * Math.PI} material={m.hazard} castShadow><torusGeometry args={[0.2, 0.045, 8, 20, Math.PI * 1.3]} /></mesh>
    <mesh rotation-z={Math.PI / 2} position={[0, 0.09, 0]} material={m.steel}><cylinderGeometry args={[0.05, 0.05, 0.5, 10]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.25, 0.09, 0]} rotation-z={Math.PI / 2} material={m.dark}><cylinderGeometry args={[0.07, 0.07, 0.06, 6]} /></mesh>)}
  </group>
);
/** a wire sling between two points with a thimble eye and a pressed ferrule at each end */
const Sling: React.FC<{ a: V3; b: V3; r: number; m: Mats }> = ({ a, b, r, m }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = d.length(); d.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(UPV, d);
  const at = (k: number): V3 => [a[0] + d.x * k, a[1] + d.y * k, a[2] + d.z * k];
  const eye = 0.2;
  return (
    <group>
      <Rope pts={[at(eye * 2 + 0.25), at(L - eye * 2 - 0.25)]} r={r} mat={m.ropeOld} />
      {[eye, L - eye].map((k, i) => (
        <group key={i} position={at(k)} quaternion={q}>
          <mesh rotation-y={Math.PI / 2} material={m.steel} castShadow><torusGeometry args={[eye, 0.035, 8, 20]} /></mesh>
          <mesh position={[0, i ? -eye - 0.18 : eye + 0.18, 0]} material={m.steel}><cylinderGeometry args={[r * 2.2, r * 2.2, 0.28, 10]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** the spreader (lifting beam): a plate girder (web, flanges, stiffeners both sides, end plates) with two padeyes and
 * shackles on top for the hooks and two at each end below for the slings. Origin at its top centre. */
const Spreader: React.FC<{ m: Mats }> = ({ m }) => {
  const stiff = useMemo(() => {
    const o: Bar[] = [];
    for (let x = -5.5; x <= 5.51; x += 0.85) for (const s of [-1, 1]) o.push({ a: [x, -0.95, s * 0.17], b: [x, -0.05, s * 0.17], w: 0.03, d: 0.3 });
    return o;
  }, []);
  return (
    <group>
      <mesh position={[0, -0.5, 0]} material={m.yellow} castShadow receiveShadow><boxGeometry args={[12, 0.9, 0.05]} /></mesh>
      {[-0.025, -0.975].map((y) => <RoundedBox key={y} args={[12.2, 0.05, 0.7]} radius={0.015} smoothness={1} position={[0, y, 0]} material={m.yellow} castShadow receiveShadow />)}
      <Bars geo={BOLT} mat={m.yellow} list={stiff} />
      {[-1, 1].map((s) => <RoundedBox key={s} args={[0.05, 1.0, 0.7]} radius={0.01} smoothness={1} position={[s * 6.1, -0.5, 0]} material={m.hazard} castShadow />)}
      {[-3, 3].map((x) => (
        <group key={x}>
          <mesh geometry={LUG_BIG} position={[x, 0, 0]} scale={[0.4, 0.45, 0.4]} material={m.yellow} castShadow />
          <group position={[x, 0.3, 0]} rotation-z={Math.PI}><Shackle m={m} s={1.1} /></group>
        </group>
      ))}
      {[-5.4, 5.4].map((x) => [-0.2, 0.2].map((z) => (
        <group key={`${x}${z}`} position={[x, -1.0, z]}>
          <mesh geometry={LUG_BIG} rotation-z={Math.PI} scale={[0.38, 0.45, 0.4]} material={m.yellow} castShadow />
          <group position={[0, -0.3, 0]}><Shackle m={m} /></group>
        </group>
      )))}
    </group>
  );
};

// ---- the arch segment -------------------------------------------------------------------------------------------------

export const SEGMENT = { len: 8, h: 4.4, w: 3.6, chord: 1.2 };
/** one steel piece of the arch rib in red-orange primer: four hollow box chords (two up, two down) with splice plates
 * and bolt grids at both ends, I-section posts and diagonals in each face, cross bracing top and bottom, gusset plates,
 * lifting lugs on the top chords. Centred on the origin, chords along x. */
export const ArchSegment: React.FC<{ len?: number; h?: number; w?: number }> = ({ len = SEGMENT.len, h = SEGMENT.h, w = SEGMENT.w }) => {
  const m = useMats();
  const a = SEGMENT.chord;
  const chord = useMemo(() => boxChordGeo(len, a, 0.04), [len, a]);
  const lug = useMemo(() => lugGeo(0.55, 0.75, 0.14, 0.07), []);
  const { bars, bolts, plates } = useMemo(() => {
    const ys = [-h / 2, h / 2], zs = [-w / 2, w / 2];
    const bars: Bar[] = [];
    const ex = len / 2 - 0.9;
    for (const z of zs) {
      for (const x of [-ex, ex]) bars.push({ a: [x, -h / 2 + a / 2, z], b: [x, h / 2 - a / 2, z], w: 0.5, d: 0.42 });
      bars.push({ a: [-ex, -h / 2 + a / 2, z], b: [0, h / 2 - a / 2, z], w: 0.42, d: 0.36 }, { a: [ex, -h / 2 + a / 2, z], b: [0, h / 2 - a / 2, z], w: 0.42, d: 0.36 });
    }
    for (const y of ys) {
      for (const x of [-ex, ex]) bars.push({ a: [x, y, -w / 2 + a / 2], b: [x, y, w / 2 - a / 2], w: 0.36, d: 0.3, roll: Math.PI / 2 });
      bars.push({ a: [-ex, y, -w / 2 + a / 2], b: [ex, y, w / 2 - a / 2], w: 0.26, d: 0.22 }, { a: [-ex, y, w / 2 - a / 2], b: [ex, y, -w / 2 + a / 2], w: 0.26, d: 0.22 });
    }
    // splice plates on four faces of each chord end, with a bolt grid
    const plates: { p: V3; s: V3 }[] = [];
    const bolts: Bar[] = [];
    const pl = 1.2, t = 0.04;
    for (const y of ys) for (const z of zs) for (const sx of [-1, 1]) {
      const x = sx * (len / 2 - pl / 2 - 0.02);
      plates.push({ p: [x, y + a / 2 + t / 2, z], s: [pl, t, a - 0.12] }, { p: [x, y - a / 2 - t / 2, z], s: [pl, t, a - 0.12] });
      plates.push({ p: [x, y, z + a / 2 + t / 2], s: [pl, a - 0.12, t] }, { p: [x, y, z - a / 2 - t / 2], s: [pl, a - 0.12, t] });
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
        const bx = x - pl / 2 + 0.12 + (i * (pl - 0.24)) / 5, o = -0.39 + (j * 0.78) / 3;
        const top = y + a / 2 + t, bot = y - a / 2 - t, fr = z + a / 2 + t, bk = z - a / 2 - t;
        bolts.push({ a: [bx, top, z + o], b: [bx, top + 0.05, z + o], w: 0.07 }, { a: [bx, bot, z + o], b: [bx, bot - 0.05, z + o], w: 0.07 });
        bolts.push({ a: [bx, y + o, fr], b: [bx, y + o, fr + 0.05], w: 0.07 }, { a: [bx, y + o, bk], b: [bx, y + o, bk - 0.05], w: 0.07 });
      }
    }
    // gussets where the posts and diagonals meet the chords
    for (const z of zs) for (const y of ys) for (const x of [-ex, 0, ex]) plates.push({ p: [x, y - Math.sign(y) * (a / 2 + 0.35), z], s: [x === 0 ? 1.8 : 1.3, 0.75, 0.035] });
    return { bars, bolts, plates };
  }, [len, h, w, a]);
  return (
    <group>
      {[-h / 2, h / 2].map((y) => [-w / 2, w / 2].map((z) => <mesh key={`${y}${z}`} geometry={chord} position={[0, y, z]} material={m.primer} castShadow receiveShadow />))}
      <Bars geo={IBEAM} mat={m.primer} list={bars} />
      {plates.map((p, i) => <RoundedBox key={i} args={p.s} radius={0.012} smoothness={1} position={p.p} material={m.primerDark} castShadow />)}
      <Bars geo={BOLT} mat={m.bolt} list={bolts} shadow={false} />
      {[-3, 3].map((x) => [-w / 2, w / 2].map((z) => <mesh key={`${x}${z}`} geometry={lug} position={[x, h / 2 + a / 2 + 0.04, z]} material={m.primerDark} castShadow />))}
      {/* a stencilled erection mark: a white band on one chord */}
      <mesh position={[0, h / 2, w / 2 + a / 2 + 0.006]} material={useMemo(() => new THREE.MeshStandardMaterial({ color: "#e8e4da", roughness: 0.7 }), [])}><planeGeometry args={[1.1, 0.28]} /></mesh>
    </group>
  );
};


// ---- a rocky rim ledge (for a turntable or a set without the gorge) ----------------------------------------------------------------

const lhash = (i: number, j: number) => random(`ccl:${i}:${j}`);
function vnoise(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = lhash(i, j), b = lhash(i + 1, j), c = lhash(i, j + 1), d = lhash(i + 1, j + 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
const fbm = (x: number, z: number) => vnoise(x, z) * 0.55 + vnoise(x * 2.1 + 5, z * 2.1 - 3) * 0.3 + vnoise(x * 4.7 - 2, z * 4.7 + 7) * 0.15;
const sm = (v: number) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };

/** height of the ledge under the pylon at x0 (the gorge toward `inward`) */
function ledgeH(x: number, z: number, x0: number, inward: number, seed: number, FLOOR: number, yardOn: boolean) {
  const d = (x - x0) * inward;
  const n1 = fbm(x / 18 + seed, z / 18), n2 = fbm(x / 7 - seed, z / 7 + 3);
  let h = 0.5 * n1 + 0.25 * n2;
  // flat where the footing, the winch house and its yard stand
  const pad = Math.max(sm((Math.abs(d) - 9) / 4), 0) * 0 + Math.min(1, Math.max(sm((Math.abs(x - x0) - 9) / 3), sm((Math.abs(z) - 9) / 3)));
  h *= pad;
  const yard = Math.min(1, Math.max(sm((Math.abs(x - x0 - inward * 4.4) - 12) / 3), sm((Math.abs(z + 24) - 9) / 3)));
  if (yardOn) h *= yard;
  // the cliff into the gorge: a rough edge, a steep face with ledges, scree at its foot
  const edge = 17 + 5 * fbm(z / 25 + seed, seed);
  const e = sm((d - edge) / 20);
  const face = FLOOR + 7 * fbm(x / 12, z / 12 + seed) + 10 * sm((d - edge - 30) / -30) * (1 - e);
  h = h * (1 - e) + e * face + 5 * Math.sin((d - edge) / 3.5) * e * (1 - e) * 2;
  // the ledge's own back and sides fall away too, so it reads as a rim patch
  // the ledge's back and sides slope away as rough spurs, so it reads as a patch of the rim
  const side = Math.max(sm((Math.abs(z) - 70 - 6 * fbm(x / 30, seed)) / 30), sm((-d - 118 - 6 * fbm(z / 30, seed)) / 30));
  return h * (1 - side) + (FLOOR - 1 + 3 * n1 * (1 - side)) * side;
}

/** a patch of rocky rim under a pylon standing at (x0, 0, 0): a flat bench for its footing, guys and winch yard, a
 * rough cliff falling toward `inward` to `floor`, boulders on the edge and scree at the foot */
export const RimLedge: React.FC<{ x0: number; inward: 1 | -1; seed?: number; floor?: number; yard?: boolean }> = ({ x0, inward, seed = 3, floor = -62, yard = true }) => {
  const geo = useMemo(() => {
    const st = 2.5;
    const xs: number[] = [], zs: number[] = [];
    for (let d = -160; d <= 52; d += st) xs.push(x0 + inward * d);
    for (let z = -105; z <= 105; z += st) zs.push(z);
    const nx = xs.length, nz = zs.length;
    const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), col = new Float32Array(nx * nz * 3);
    const idx: number[] = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = xs[i]!, z = zs[j]!, y = ledgeH(x, z, x0, inward, seed, floor, yard), k = j * nx + i;
      pos.set([x, y, z], k * 3);
      uv.set([(z + 0.5 * x) / 9, (y - 0.5 * x + 0.3 * z) / 9], k * 2);
    }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1;
      if (inward > 0) idx.push(a, c, b, b, c, e); else idx.push(a, b, c, b, e, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const nrm = g.attributes.normal!;
    const top = new THREE.Color("#b8a888"), rock = new THREE.Color("#8d8274"), dark = new THREE.Color("#6a6358"), scrub = new THREE.Color("#7b8452"), band = new THREE.Color("#a3927a");
    const cc = new THREE.Color();
    for (let k = 0; k < nx * nz; k++) {
      const y = pos[k * 3 + 1]!, ny = nrm.getY(k), x = pos[k * 3]!, z = pos[k * 3 + 2]!;
      const flat = sm((ny - 0.75) / 0.2);
      cc.copy(rock).lerp(dark, sm(vnoise(x / 9, z / 9) * 0.5 + 0.3)).lerp(band, Math.abs(Math.sin(y / 4.2)) * 0.35 * (1 - flat));
      cc.lerp(top, flat);
      cc.lerp(scrub, flat * sm(fbm(x / 14 + 9, z / 14) * 1.4 - 0.1) * 0.7);
      col.set([cc.r, cc.g, cc.b], k * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [x0, inward, seed, floor, yard]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([3, 3], "#c9c2b6"), vertexColors: true, roughness: 0.96, metalness: 0 }), []);
  // boulders along the cliff edge and in the scree at its foot
  const rocks = useMemo(() => {
    const o: THREE.Matrix4[] = [];
    for (let i = 0; i < 70; i++) {
      const r = (q: number) => random(`ccr${seed}:${i}:${q}`);
      const z = -70 + 140 * r(1);
      const foot = r(2) > 0.45;
      const d = foot ? 40 + 14 * r(3) : 10 + 9 * r(3);
      const x = x0 + inward * d;
      const y = ledgeH(x, z, x0, inward, seed, floor, yard);
      const s = foot ? 1 + 3.2 * r(4) : 0.6 + 1.6 * r(4);
      o.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + s * 0.2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(5) * 3, r(6) * 3, r(7) * 3)), new THREE.Vector3(s, s * (0.55 + 0.4 * r(8)), s * (0.8 + 0.4 * r(9)))));
    }
    return o;
  }, [x0, inward, seed, floor, yard]);
  const rockGeo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], "#8a8072"), color: "#d8d0c4", roughness: 0.95, flatShading: true }), []);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <instancedMesh args={[rockGeo, rockMat, rocks.length]} castShadow receiveShadow frustumCulled={false}
        ref={(im) => { if (!im) return; rocks.forEach((x, i) => im.setMatrixAt(i, x)); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); }} />
    </group>
  );
};

// ---- the whole crane --------------------------------------------------------------------------------------------------

/** the cable crane, in metres (see the file head). */
export const CableCrane: React.FC<CraneProps> = (p) => {
  const m = useMats();
  const L = resolve(p);
  const stays = p.stays ?? true;
  const k = L.rope;
  const R = CRANE.r;
  const sides = [
    { x: L.x1, by: L.baseY[0], H: L.H[0], inward: 1 as const },
    { x: L.x2, by: L.baseY[1], H: L.H[1], inward: -1 as const },
  ];
  const winchSide = L.winchAt === -1 ? 0 : 1;
  const near = sides[winchSide]!, far = sides[1 - winchSide]!;
  const fx = near.x + near.inward * (P.hs + 1.1);
  const winchAt: V3 = [fx, near.by, -24];
  const rz = CRANE.ropeZ;
  const trackPts = (z: number): V3[] => Array.from({ length: 241 }, (_, i) => { const x = lerp(L.x1, L.x2, i / 240); return [x, L.track(x), z]; });
  const tilt = Math.atan(L.slope), c = Math.cos(tilt), sn = Math.sin(tilt);
  const toWorld = (lx: number, ly: number): [number, number] => [L.tx + lx * c - ly * sn, L.ty + lx * sn + ly * c];
  // each bogie follows the rope under it (the rope kinks at the trolley)
  const bogies = [-2.3, 2.3].map((bx) => {
    const xw = L.tx + bx * c;
    const dy = (L.track(xw) - (L.ty + bx * sn)) * c;
    const sl = (L.track(xw + 0.6) - L.track(xw - 0.6)) / 1.2;
    return { dy, a: Math.atan(sl) - tilt };
  }) as [Bogie, Bogie];
  const sock = (side: number): V3 => { const [x, y] = toWorld(side * 4.55, 0.49 - 1.95); return [x, y, 0]; };
  const sockRear = sock(-near.inward), sockFront = sock(near.inward);
  const nearSheave: V3 = [near.x + near.inward * P.hs, near.by + near.H + P.sheaveTop, 0];
  const farWheel = (z: number): V3 => [far.x + far.inward * P.rw, far.by + far.H + P.sheaveTop - 0.1, z];
  const nearRet: V3 = [nearSheave[0], nearSheave[1], CRANE.returnZ];
  // the hoist hangs plumb from the trolley's hoist sheaves (swinging by `sway`); the falls start on the tilted trolley
  const [px, py] = [L.px, L.py];
  const cs = Math.cos(L.sway), ss = Math.sin(L.sway);
  const fall = (lx: number): [number, number] => {
    const rx = lx * c, ry = lx * sn;
    return [rx * cs + ry * ss, -rx * ss + ry * cs];
  };
  const d = L.drop;
  const slings = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => {
    const a: V3 = [sx * 5.4, -d - 1.52, sz * 0.2];
    const hole: V3 = [sx * 3, -d - SEG_BELOW + 3.315, sz * SEGMENT.w / 2];
    const v = new THREE.Vector3(hole[0] - a[0], hole[1] - a[1], hole[2] - a[2]).normalize();
    return { a, b: [hole[0] + v.x * 0.2, hole[1] + v.y * 0.2, hole[2] + v.z * 0.2] as V3 };
  }));
  return (
    <group>
      {sides.map((s, i) => (
        <group key={i} position={[s.x, s.by, 0]}>
          <Pylon H={s.H} inward={s.inward} winch={i === winchSide} m={m} />
        </group>
      ))}
      {/* the two track ropes over the span */}
      {[-rz, rz].map((z) => <Rope key={z} pts={trackPts(z)} r={R.track * k} mat={m.rope} seg={480} />)}
      {/* behind each head: the track ropes to their anchors, back-stays from the crossbeam ends, side guys from a mid
          node; every one ends in a socket on a concrete anchor block */}
      {sides.map((s, i) => {
        const o = -s.inward;
        const top = s.by + s.H;
        const { hw } = hwOf(s.H);
        const gy = s.H * 0.58;
        const list: { a: V3; at: V3; r: number }[] = [];
        for (const z of [-rz, rz]) list.push({ a: [s.x + o * 1.0, top + P.saddleTop - 0.25, z], at: [s.x + o * 0.78 * s.H, s.by, z * 2.6], r: R.track });
        if (stays) {
          for (const z of [-1, 1]) list.push({ a: [s.x + o * 0.55, top + P.beam - 1.25, z * (P.beamHalf - 0.3)], at: [s.x + o * 0.62 * s.H, s.by, z * 0.3 * s.H], r: R.stay });
          for (const z of [-1, 1]) list.push({ a: [s.x + o * hw(gy), s.by + gy, z * hw(gy)], at: [s.x + o * 0.1 * s.H, s.by, z * 0.42 * s.H], r: R.stay });
          for (const z of [-1, 1]) list.push({ a: [s.x - o * hw(gy), s.by + gy, z * hw(gy)], at: [s.x - o * 0.02 * s.H, s.by, z * 0.42 * s.H + z * 9], r: R.stay });
        }
        return (
          <group key={`st${i}`}>
            {list.map((q, j) => {
              const at: V3 = [q.at[0], q.at[1], q.at[2]];
              const end = anchorTop(at, q.a);
              return (
                <group key={j}>
                  <Rope pts={sagPts(q.a, end, 0.006, 24)} r={q.r * k} mat={m.rope} />
                  <Anchor at={at} to={q.a} m={m} />
                </group>
              );
            })}
          </group>
        );
      })}
      {/* the hauling rope loop */}
      <Rope pts={sagPts(nearSheave, sockRear, 0.02, 80)} r={R.haul * k} mat={m.rope} />
      <Rope pts={sagPts(sockFront, farWheel(0), 0.02, 80)} r={R.haul * k} mat={m.rope} />
      <Rope pts={sagPts(farWheel(CRANE.returnZ), nearRet, 0.06, 160)} r={R.haul * k} mat={m.rope} />
      {/* down the winch pylon to the foot sheaves, then along the ground into the winch house to the drums */}
      {[0, CRANE.returnZ].map((z, i) => {
        const fy = i === 0 ? 6.3 : 4.0;
        const drum = WINCH.drums[i]!;
        const dt: V3 = [winchAt[0] + drum[0], winchAt[1] + drum[1] + WINCH.drumR + 0.2, winchAt[2] + drum[2]];
        return (
          <group key={`d${z}`}>
            <Rope pts={[[fx, near.by + near.H + P.sheaveTop - 1.1, z], [fx, near.by + fy, z]]} r={R.haul * k} mat={m.rope} />
            <Rope pts={[[fx, near.by + fy - 0.8, z - 0.8], dt]} r={R.haul * k} mat={m.rope} />
          </group>
        );
      })}
      <group position={winchAt}>
        <WinchHouse m={m} />
      </group>
      {/* the trolley on the ropes, and what hangs from it */}
      <group position={[L.tx, L.ty, 0]} rotation-z={tilt}>
        <Trolley m={m} bogies={bogies} />
      </group>
      <group position={[px, py, 0]} rotation-z={L.sway}>
        {[-3, 3].flatMap((X) => [-0.3, 0.3].flatMap((z) => [-1, 1].map((sg) => {
          const [x0, y0] = fall(X + sg * 0.5);
          return <Rope key={`${X}${z}${sg}`} pts={[[x0, y0, z], [X + sg * 0.45, -d + 2.45, z]]} r={R.hoist * k} mat={m.rope} />;
        })))}
        {[-3, 3].map((X) => <group key={X} position={[X, -d + 2.0, 0]}><HookBlock m={m} /></group>)}
        <group position={[0, -d, 0]}>
          <Spreader m={m} />
        </group>
        {L.load > 0 && (
          <>
            {slings.map((q, i) => <Sling key={i} a={q.a} b={q.b} r={0.022 * Math.max(1, k * 0.7)} m={m} />)}
            <group position={[0, -d - SEG_BELOW, 0]}>
              <ArchSegment />
            </group>
          </>
        )}
      </group>
    </group>
  );
};

export default {};
