// Escalator (2026-12-16, for v-20261216-21, the Wheaton Metro escalator): a long escalator seen side-on, with its step
// loop, the two wheel tracks that keep every tread level, the step chain, the drive sprocket and motor at the top, the
// combs at both landings, the balustrade and handrail, and the concrete shaft it climbs in. Layout as Otis and
// Schindler describe it: each step is a small cart with two pairs of wheels; the front (chain) wheels ride one track
// and are linked by the step chain, the back (trailer) wheels ride a second track; on the incline the second track runs
// one riser higher so the tread stays level; at the landings the tracks come together, the steps lie flat in line,
// pass under the comb, go round the sprocket and travel back underneath upside down.
//
// Coordinates: metres-ish. The escalator climbs toward +x at 30 degrees; the lower landing's top run (the front axles)
// is at y = 0, the upper one at y = H; the width runs along z (riders' side centred on z = 0). Everything is a pure
// function of its props (`run` = metres the chain has travelled): no clocks, no Math.random.
//   `escGeo(H)`        the loop: `at(s)` front-axle point and step angle at loop distance s; `steps(run)` each step's pose
//   `Escalator`        the machine (instanced steps; `lit` steps drawn glowing on their own; `tracks`, `chain`, `ghost`)
//   `EscStep`          one detailed step (tread with cleats and yellow edge, riser, side plates, 4 wheels)
//   `EscShaft`         the arched concrete tube over the incline (open on the near side), lamp rings, landing slabs
//   `Rider`            a simple standing figure for a step
// Figures never live here: labels and figures come from the beat's params. Illustrations, not to scale.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { glow, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { concrete, finish, glass, paintedMetal, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

const TAN = Math.tan(Math.PI / 6);
const P0 = 0.4; // step pitch along the incline
/** Shared sizes. D tread depth, R riser height (one step's rise), W tread width, r the sprocket radius (the return
 * run is 2r below), A / B the lower / upper landing lengths, wheel radius, the two tracks' z offsets. */
export const ESC = {
  P: P0,
  D: P0 * Math.cos(Math.PI / 6),
  R: P0 * Math.sin(Math.PI / 6),
  W: 1.0,
  r: 0.5,
  A: 2.6,
  B: 2.6,
  wheel: 0.055,
  zFront: 0.56,
  zBack: 0.68,
  bend: 1.4,
  comb: 1.25,
  rail: 0.95,
  colors: { tread: "#9aa1ab", side: "#3a3f48", front: "#38e1ff", back: "#ffb340", comb: "#f2c230", truss: "#59616d", chain: "#7d8794" },
} as const;

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

function ramp(x: number, b: number) {
  if (x <= -b / 2) return 0;
  if (x >= b / 2) return x;
  return ((x + b / 2) * (x + b / 2)) / (2 * b);
}

export type EscPose = { x: number; y: number; phi: number };
export type EscGeo = {
  H: number; x1: number; xa: number; xb: number; len: number; n: number; pitch: number;
  /** the top run's front-axle height at x */
  yTop: (x: number) => number;
  /** loop distance s (any real; wraps) → front axle point and phi (0 on the top run, PI on the return run) */
  at: (s: number) => EscPose;
  /** every step's pose for a chain travel of `run` */
  steps: (run: number) => (EscPose & { i: number; s: number })[];
  /** loop distance of the top-run point at x (for following one step) */
  sAtTop: (x: number) => number;
};

const geoCache = new Map<number, EscGeo>();
/** The loop for an escalator of rise H (front axles). */
export function escGeo(H: number): EscGeo {
  const hit = geoCache.get(H);
  if (hit) return hit;
  const x1 = H / TAN, xa = -ESC.A, xb = x1 + ESC.B, r = ESC.r, b = ESC.bend;
  const yTop = (x: number) => TAN * (ramp(x, b) - ramp(x - x1, b));
  const pts: EscPose[] = [];
  const dx = 0.02;
  for (let x = xa; x < xb; x += dx) pts.push({ x, y: yTop(x), phi: 0 });
  const nA = 40;
  for (let i = 0; i < nA; i++) {
    const a = Math.PI / 2 - (i / nA) * Math.PI;
    pts.push({ x: xb + r * Math.cos(a), y: H - r + r * Math.sin(a), phi: Math.PI / 2 - a });
  }
  for (let x = xb; x > xa; x -= dx) pts.push({ x, y: yTop(x) - 2 * r, phi: Math.PI });
  for (let i = 0; i < nA; i++) {
    const a = -Math.PI / 2 - (i / nA) * Math.PI;
    pts.push({ x: xa + r * Math.cos(a), y: -r + r * Math.sin(a), phi: Math.PI + (-Math.PI / 2 - a) });
  }
  const cum = new Float64Array(pts.length + 1);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, nx = pts[(i + 1) % pts.length]!;
    cum[i + 1] = cum[i]! + Math.hypot(nx.x - p.x, nx.y - p.y);
  }
  const len = cum[pts.length]!;
  const n = Math.round(len / P0);
  const pitch = len / n;
  const at = (s0: number): EscPose => {
    const s = ((s0 % len) + len) % len;
    let lo = 0, hi = pts.length;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid]! <= s) lo = mid; else hi = mid; }
    const p = pts[lo]!, nx = pts[(lo + 1) % pts.length]!;
    const seg = cum[lo + 1]! - cum[lo]! || 1;
    const t = (s - cum[lo]!) / seg;
    let dphi = nx.phi - p.phi;
    if (lo === pts.length - 1) dphi = 2 * Math.PI - p.phi;
    return { x: p.x + (nx.x - p.x) * t, y: p.y + (nx.y - p.y) * t, phi: p.phi + dphi * t };
  };
  const steps = (run: number) => Array.from({ length: n }, (_, i) => { const s = i * pitch + run; return { ...at(s), i, s: ((s % len) + len) % len }; });
  const topLen = cum[Math.round((xb - xa) / dx)] ?? 0;
  const sAtTop = (x: number) => {
    // the top run is sampled first, so binary search over it
    let lo = 0, hi = Math.round((xb - xa) / dx);
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid]!.x <= x) lo = mid; else hi = mid; }
    return Math.min(topLen, cum[lo]!);
  };
  const g: EscGeo = { H, x1, xa, xb, len, n, pitch, yTop, at, steps, sAtTop };
  geoCache.set(H, g);
  return g;
}

/** A point given in a step's own frame (front axle at the origin, tread toward -x and up) → world, for a pose. */
export function escLocal(p: EscPose, local: [number, number], z = 0): V3 {
  const c = Math.cos(-p.phi), s = Math.sin(-p.phi);
  return [p.x + local[0] * c - local[1] * s, p.y + local[0] * s + local[1] * c, z];
}
/** The centre of a step's tread top (where a rider stands), world. */
export const escTread = (p: EscPose, z = 0): V3 => escLocal(p, [-ESC.D / 2, ESC.R], z);

// ------------------------------------------------------------------------------------------------ materials
let cleatTex: THREE.Texture | null = null;
function cleats(): THREE.Texture {
  if (cleatTex) return cleatTex;
  const c = document.createElement("canvas");
  c.width = 256; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8c939c"; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 256; i += 8) { g.fillStyle = "#3d434b"; g.fillRect(i, 0, 3, 64); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  cleatTex = t;
  return t;
}
const mats = new Map<string, THREE.Material>();
function treadMat(): THREE.Material {
  const k = "tread";
  if (!mats.has(k)) mats.set(k, finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: cleats(), metalness: 0.85, roughness: 0.42 }), "metal"));
  return mats.get(k)!;
}

// ------------------------------------------------------------------------------------------------ one step

export type EscStepProps = {
  /** tread glow 0..1 (the step being followed) */
  lit?: number; litColor?: string;
  /** glow the front (chain) wheels / the back (trailer) wheels */
  frontLit?: number; backLit?: number;
  /** wheel spin angle */
  spin?: number;
  /** hide the wheels (a step bolted down) */
  wheels?: boolean;
  /** x-ray the side plates so the wheels' axles read */
  see?: number;
  /** frame now and the frames it is hit on (a small spring punch) */
  f?: number; hit?: number | number[];
  /** glow the side plates and riser in the lit colour too, so a lit step reads from the side, not only from above */
  litSides?: boolean;
};

const Wheel: React.FC<{ at: V3; lit: number; color: string; spin: number }> = ({ at, lit, color, spin }) => (
  <group position={at} rotation-z={spin}>
    <mesh rotation-x={Math.PI / 2} material={lit > 0.03 ? glow(color, 0.5 + 0.5 * q(lit)) : rubber("#1d1f24")} {...sh}>
      <cylinderGeometry args={[ESC.wheel, ESC.wheel, 0.05, 20]} />
    </mesh>
    <mesh rotation-x={Math.PI / 2} position={[0, 0, at[2] > 0 ? 0.027 : -0.027]} material={steel("#c9ced6")}>
      <cylinderGeometry args={[ESC.wheel * 0.45, ESC.wheel * 0.45, 0.01, 12]} />
    </mesh>
    <mesh position={[ESC.wheel * 0.6, 0, at[2] > 0 ? 0.03 : -0.03]} material={steel("#6b7380")}><boxGeometry args={[0.02, 0.012, 0.004]} /></mesh>
  </group>
);

/** One detailed step in its own frame: the front axle at the origin, the tread from x = -D to 0 at y = R, the riser at
 * x = -D from the back axle up to the tread, side plates, two front wheels (z = ±zFront) and two back wheels (±zBack). */
export const EscStep: React.FC<EscStepProps> = ({ lit = 0, litColor = "#38e1ff", frontLit = 0, backLit = 0, spin = 0, wheels = true, see = 0, f = 0, hit, litSides = false }) => {
  const { D, R, W } = ESC;
  const k = 1 + 0.06 * punch(f, hit);
  const sideLit = litSides && lit > 0.03;
  const side = sideLit ? glow(litColor, 0.3 + 0.4 * q(lit)) : see > 0.05 ? xray("#9fb3c8", 0.6 + 0.4 * (1 - q(see))) : paintedMetal(ESC.colors.side);
  return (
    <group scale={k}>
      <mesh position={[-D / 2, R - 0.02, 0]} material={treadMat()} {...sh}><BevelGeometry args={[D - 0.012, 0.04, W]} radius={0.008} /></mesh>
      {lit > 0.03 && (
        <mesh position={[-D / 2, R + 0.002, 0]} rotation-x={-Math.PI / 2} material={glow(litColor, 0.35 + 0.45 * q(lit))}><planeGeometry args={[D - 0.03, W - 0.04]} /></mesh>
      )}
      {/* the yellow demarcation edge at the front and both sides */}
      <mesh position={[-0.025, R + 0.003, 0]} material={paintedMetal("#f2c230")}><boxGeometry args={[0.04, 0.006, W]} /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[-D / 2, R + 0.003, sd * (W / 2 - 0.02)]} material={paintedMetal("#f2c230")}><boxGeometry args={[D - 0.012, 0.006, 0.04]} /></mesh>
      ))}
      {/* the riser at the back, cleated like the tread */}
      <mesh position={[-D + 0.01, R / 2 - 0.01, 0]} material={sideLit ? side : treadMat()} {...sh}><boxGeometry args={[0.02, R - 0.02, W - 0.02]} /></mesh>
      {/* side plates (the step's yoke) */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[-D / 2, R / 2 - 0.01, sd * (W / 2 - 0.01)]} material={side} {...sh}><boxGeometry args={[D, R + 0.02, 0.02]} /></mesh>
      ))}
      {wheels && (
        <>
          {/* axles */}
          <mesh rotation-x={Math.PI / 2} material={steel("#8d96a3")}><cylinderGeometry args={[0.012, 0.012, ESC.zFront * 2, 8]} /></mesh>
          <mesh position={[-D, 0, 0]} rotation-x={Math.PI / 2} material={steel("#8d96a3")}><cylinderGeometry args={[0.012, 0.012, ESC.zBack * 2, 8]} /></mesh>
          {[-1, 1].map((sd) => (
            <React.Fragment key={sd}>
              <Wheel at={[0, 0, sd * ESC.zFront]} lit={frontLit} color={ESC.colors.front} spin={spin} />
              <Wheel at={[-D, 0, sd * ESC.zBack]} lit={backLit} color={ESC.colors.back} spin={spin} />
            </React.Fragment>
          ))}
        </>
      )}
    </group>
  );
};

/** A step placed at a pose of the loop. */
export const EscStepAt: React.FC<EscStepProps & { pose: EscPose }> = ({ pose, ...s }) => (
  <group position={[pose.x, pose.y, 0]} rotation-z={-pose.phi}><EscStep {...s} /></group>
);

// ------------------------------------------------------------------------------------------------ tracks and chain

function tubeFrom(points: THREE.Vector3[], radius: number) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < points.length - 1; i++) path.add(new THREE.LineCurve3(points[i]!, points[i + 1]!));
  return new THREE.TubeGeometry(path, Math.max(8, points.length), radius, 6, false);
}

/** The two tracks on one side: the front-wheel track (under the front axles' path) and the back-wheel track (the path
 * the back wheels trace, one riser higher on the incline), as tubes. */
function trackGeos(g: EscGeo) {
  const front: THREE.Vector3[] = [], back: THREE.Vector3[] = [];
  const N = 900;
  for (let i = 0; i <= N; i++) {
    const p = g.at((i / N) * g.len);
    const fw = escLocal(p, [0, -ESC.wheel - 0.025]);
    const bw = escLocal(p, [-ESC.D, -ESC.wheel - 0.025]);
    front.push(new THREE.Vector3(fw[0], fw[1], 0));
    back.push(new THREE.Vector3(bw[0], bw[1], 0));
  }
  return { front: tubeFrom(front, 0.022), back: tubeFrom(back, 0.022) };
}
const trackCache = new Map<number, { front: THREE.BufferGeometry; back: THREE.BufferGeometry }>();

/** The balustrade's outline over the top run (from the tread line up `ESC.rail`). */
function balustradeGeo(g: EscGeo, h: number) {
  const s = new THREE.Shape();
  const x0 = g.xa + 0.4, x1 = g.xb - 0.4;
  s.moveTo(x0, g.yTop(x0) + ESC.R + 0.05);
  for (let x = x0; x <= x1; x += 0.1) s.lineTo(x, g.yTop(x) + ESC.R + 0.05);
  for (let x = x1; x >= x0; x -= 0.1) s.lineTo(x, g.yTop(x) + ESC.R + h);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}
/** A truss side: from just under the treads down below the return run. */
function trussGeo(g: EscGeo) {
  const s = new THREE.Shape();
  const x0 = g.xa - ESC.r - 0.4, x1 = g.xb + ESC.r + 1.6;
  const top = (x: number) => g.yTop(Math.min(g.xb, Math.max(g.xa, x))) - 0.04;
  const bot = (x: number) => top(x) - 2 * ESC.r - 0.55;
  s.moveTo(x0, top(x0));
  for (let x = x0; x <= x1; x += 0.1) s.lineTo(x, top(x));
  for (let x = x1; x >= x0; x -= 0.1) s.lineTo(x, bot(x));
  s.closePath();
  return new THREE.ShapeGeometry(s);
}
function handrailPts(g: EscGeo) {
  const pts: THREE.Vector3[] = [];
  const x0 = g.xa + 0.2, x1 = g.xb - 0.2, h = ESC.R + ESC.rail;
  for (let a = 0; a <= 10; a++) { const t = Math.PI / 2 + (a / 10) * Math.PI; pts.push(new THREE.Vector3(x0 + 0.18 * Math.cos(t) , g.yTop(x0) + h - 0.18 + 0.18 * Math.sin(t) + 0.18 * 0, 0)); }
  pts.reverse();
  for (let x = x0; x <= x1; x += 0.1) pts.push(new THREE.Vector3(x, g.yTop(x) + h, 0));
  for (let a = 0; a <= 10; a++) { const t = Math.PI / 2 - (a / 10) * Math.PI; pts.push(new THREE.Vector3(x1 + 0.18 * Math.cos(t), g.yTop(x1) + h - 0.18 + 0.18 * Math.sin(t), 0)); }
  return pts;
}

const Comb: React.FC<{ x: number; y: number; dir: 1 | -1; lit?: number }> = ({ x, y, dir, lit = 0 }) => {
  const n = 22;
  const m = lit > 0.03 ? glow(ESC.colors.comb, 0.5 + 0.5 * q(lit)) : paintedMetal(ESC.colors.comb);
  return (
    <group position={[x, y, 0]}>
      <mesh position={[dir * 0.09, 0.03, 0]} material={m} {...sh}><BevelGeometry args={[0.18, 0.05, ESC.W + 0.06]} radius={0.01} /></mesh>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[-dir * 0.05, 0.012, -ESC.W / 2 + ((i + 0.5) / n) * ESC.W]} rotation-z={dir * 0.25} material={m}>
          <boxGeometry args={[0.14, 0.014, 0.022]} />
        </mesh>
      ))}
    </group>
  );
};

const Sprocket: React.FC<{ at: V3; angle: number; lit?: number }> = ({ at, angle, lit = 0 }) => {
  const m = lit > 0.03 ? glow("#7fe6ff", 0.4 + 0.6 * q(lit)) : steel("#aeb5bf");
  return (
    <group position={at} rotation-z={angle}>
      <mesh rotation-x={Math.PI / 2} material={m} {...sh}><cylinderGeometry args={[ESC.r * 0.92, ESC.r * 0.92, 0.05, 32]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * ESC.r * 0.98, Math.sin(a) * ESC.r * 0.98, 0]} rotation-z={a} material={m}><boxGeometry args={[0.09, 0.06, 0.05]} /></mesh>;
      })}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return <mesh key={`h${i}`} position={[Math.cos(a) * ESC.r * 0.5, Math.sin(a) * ESC.r * 0.5, 0]} rotation-x={Math.PI / 2} material={paintedMetal("#2c3038")}><cylinderGeometry args={[0.09, 0.09, 0.06, 16]} /></mesh>;
      })}
      <mesh rotation-x={Math.PI / 2} material={steel("#6f7782")}><cylinderGeometry args={[0.07, 0.07, 0.12, 16]} /></mesh>
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the machine

export type EscalatorProps = {
  /** rise of the front axles (the escalator's height in model units) */
  H: number;
  /** metres the chain has travelled (steps move by this) */
  run: number;
  /** steps drawn on their own, glowing: [step index, glow 0..1] */
  lit?: [number, number][];
  /** the lit steps' colour, per step index (default cyan) */
  litColor?: Record<number, string>;
  /** glow the front-wheel track / the back-wheel track */
  frontTrack?: number; backTrack?: number;
  /** show the tracks at all (0 hides them behind solid trusses) */
  tracks?: number;
  /** glow the wheels on every step (with the tracks) */
  wheelLit?: number;
  /** glow the step chain */
  chain?: number;
  /** 0 solid near-side truss, 1 see-through (cutaway) */
  ghost?: number;
  /** the balustrade glass and handrail */
  rails?: boolean;
  /** glow the drive (motor and sprocket) */
  drive?: number;
  combLit?: number;
  /** skip steps (by index) whose pose is drawn elsewhere */
  hide?: number[];
  /** frame now and the frames the lit steps and the sprockets are hit on (a spring punch) */
  f?: number; hit?: number | number[];
  /** glow every step's front wheels in the front-track colour and its back wheels in the back-track colour, 0..1
   * (so "front wheels on one track, back wheels on the other" reads at a glance) */
  pairLit?: number;
  /** thickness of the step chain's links (1 = the thin default; 2-3 reads on a phone) */
  chainScale?: number;
  /** lit steps glow on their side plates and riser too (for side-on shots) */
  litSides?: boolean;
  /** tint the treads by run, 0..1: the climbing run `upColor`, the return run `downColor` (pass it from the first
   * frame, even as 0, so the instance colours exist before the first draw) */
  tint?: number; upColor?: string; downColor?: string;
};

const tmp = new THREE.Object3D();

/** The escalator: steps on their loop (instanced), tracks, chain, sprockets, motor, combs, landings, truss and rails. */
export const Escalator: React.FC<EscalatorProps> = ({ H, run, lit = [], litColor = {}, frontTrack = 0, backTrack = 0, tracks = 1, wheelLit = 0, chain = 0, ghost = 0, rails = true, drive = 0, combLit = 0, hide = [], f = 0, hit, pairLit = 0, chainScale = 1, tint, upColor = ESC.colors.front, downColor = ESC.colors.back, litSides = false }) => {
  const g = escGeo(H);
  const { D, R, W } = ESC;
  const geos = useMemo(() => {
    if (!trackCache.has(H)) trackCache.set(H, trackGeos(g));
    return {
      tracks: trackCache.get(H)!,
      glass: balustradeGeo(g, ESC.rail - 0.04),
      truss: trussGeo(g),
      rail: tubeFrom(handrailPts(g), 0.045),
      tread: new THREE.BoxGeometry(D - 0.012, 0.04, W),
      riser: new THREE.BoxGeometry(0.02, R - 0.02, W - 0.02),
      side: new THREE.BoxGeometry(D, R + 0.02, 0.02),
      wheel: new THREE.CylinderGeometry(ESC.wheel, ESC.wheel, 0.05, 14).rotateX(Math.PI / 2),
      link: new THREE.BoxGeometry(1, 0.03, 0.02),
      edge: new THREE.BoxGeometry(0.04, 0.006, W),
    };
  }, [H, g, D, R, W]);
  const poses = g.steps(run);
  const skip = new Set([...hide, ...lit.filter(([, k]) => k > 0.02).map(([i]) => i)]);
  const shown = poses.filter((p) => !skip.has(p.i));
  const refs = {
    tread: useRef<THREE.InstancedMesh>(null), riser: useRef<THREE.InstancedMesh>(null), side: useRef<THREE.InstancedMesh>(null),
    wheel: useRef<THREE.InstancedMesh>(null), wheelB: useRef<THREE.InstancedMesh>(null), link: useRef<THREE.InstancedMesh>(null), edge: useRef<THREE.InstancedMesh>(null),
  };
  const n = g.n;
  useLayoutEffect(() => {
    const set = (m: THREE.InstancedMesh | null, i: number, pose: { x: number; y: number; phi: number }, local: [number, number, number], extraRot = 0, sx = 1) => {
      if (!m) return;
      const w = escLocal(pose, [local[0], local[1]], local[2]);
      tmp.position.set(w[0], w[1], w[2]);
      tmp.rotation.set(0, 0, -pose.phi + extraRot);
      tmp.scale.set(sx, 1, 1);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    };
    const hideAll = (m: THREE.InstancedMesh | null, from: number, total: number) => {
      if (!m) return;
      tmp.position.set(0, -999, 0); tmp.scale.set(0.0001, 0.0001, 0.0001); tmp.updateMatrix();
      for (let i = from; i < total; i++) m.setMatrixAt(i, tmp.matrix);
    };
    shown.forEach((p, k) => {
      set(refs.tread.current, k, p, [-D / 2, R - 0.02, 0]);
      set(refs.edge.current, k, p, [-0.025, R + 0.003, 0]);
      set(refs.riser.current, k, p, [-D + 0.01, R / 2 - 0.01, 0]);
      set(refs.side.current, 2 * k, p, [-D / 2, R / 2 - 0.01, -(W / 2 - 0.01)]);
      set(refs.side.current, 2 * k + 1, p, [-D / 2, R / 2 - 0.01, W / 2 - 0.01]);
      [-1, 1].forEach((sd, j) => {
        set(refs.wheel.current, 2 * k + j, p, [0, 0, sd * ESC.zFront]);
        set(refs.wheelB.current, 2 * k + j, p, [-D, 0, sd * ESC.zBack]);
      });
    });
    const tm = refs.tread.current;
    if (tm && tint !== undefined) {
      const white = new THREE.Color("#ffffff"), up = new THREE.Color(upColor), down = new THREE.Color(downColor), c = new THREE.Color();
      for (let k = 0; k < n; k++) {
        const p = shown[k];
        c.copy(white);
        if (p && tint > 0.01) c.lerp(p.phi < Math.PI / 2 ? up : down, Math.min(1, tint) * 0.85);
        tm.setColorAt(k, c);
      }
      if (tm.instanceColor) tm.instanceColor.needsUpdate = true;
    }
    hideAll(refs.tread.current, shown.length, n); hideAll(refs.edge.current, shown.length, n); hideAll(refs.riser.current, shown.length, n);
    hideAll(refs.side.current, 2 * shown.length, 2 * n); hideAll(refs.wheel.current, 2 * shown.length, 2 * n); hideAll(refs.wheelB.current, 2 * shown.length, 2 * n);
    // the chain: a link from each front axle to the next one's, both sides
    const lm = refs.link.current;
    if (lm) {
      poses.forEach((p, k) => {
        const nx = poses[(k + 1) % poses.length]!;
        const len = Math.hypot(nx.x - p.x, nx.y - p.y);
        const ang = Math.atan2(nx.y - p.y, nx.x - p.x);
        [-1, 1].forEach((sd, j) => {
          tmp.position.set((p.x + nx.x) / 2, (p.y + nx.y) / 2, sd * (ESC.zFront - 0.045));
          tmp.rotation.set(0, 0, ang);
          tmp.scale.set(len, chainScale, chainScale);
          tmp.updateMatrix();
          lm.setMatrixAt(2 * k + j, tmp.matrix);
        });
      });
      lm.instanceMatrix.needsUpdate = true;
    }
    Object.values(refs).forEach((r) => { if (r.current) { r.current.instanceMatrix.needsUpdate = true; r.current.computeBoundingSphere(); } });
  });
  const wheelM = wheelLit > 0.03 ? glow("#cfe8ff", 0.35 + 0.5 * q(wheelLit)) : rubber("#1d1f24");
  const wheelF = pairLit > 0.03 ? glow(ESC.colors.front, 0.45 + 0.55 * q(pairLit)) : wheelM;
  const wheelBk = pairLit > 0.03 ? glow(ESC.colors.back, 0.45 + 0.55 * q(pairLit)) : wheelM;
  const frontM = frontTrack > 0.03 ? glow(ESC.colors.front, 0.45 + 0.55 * q(frontTrack)) : steel("#7c8591");
  const backM = backTrack > 0.03 ? glow(ESC.colors.back, 0.45 + 0.55 * q(backTrack)) : steel("#7c8591");
  const chainM = chain > 0.03 ? glow("#9fd8ff", 0.4 + 0.6 * q(chain)) : steel(ESC.colors.chain);
  const nearTruss = ghost > 0.05 ? xray("#8fb0d0", 0.35 + 0.65 * (1 - q(ghost))) : paintedMetal(ESC.colors.truss);
  const spin = run / ESC.r;
  const upperFloorX = g.x1 + ESC.comb + 0.25;
  const lowerFloorX = -ESC.comb - 0.25 + 0.0;
  return (
    <group>
      {/* steps */}
      <instancedMesh ref={refs.tread} args={[geos.tread, treadMat(), n]} {...sh} frustumCulled={false} />
      <instancedMesh ref={refs.edge} args={[geos.edge, paintedMetal("#f2c230"), n]} frustumCulled={false} />
      <instancedMesh ref={refs.riser} args={[geos.riser, treadMat(), n]} {...sh} frustumCulled={false} />
      <instancedMesh ref={refs.side} args={[geos.side, paintedMetal(ESC.colors.side), 2 * n]} frustumCulled={false} />
      <instancedMesh ref={refs.wheel} args={[geos.wheel, wheelF, 2 * n]} frustumCulled={false} />
      <instancedMesh ref={refs.wheelB} args={[geos.wheel, wheelBk, 2 * n]} frustumCulled={false} />
      <instancedMesh ref={refs.link} args={[geos.link, chainM, 2 * n]} frustumCulled={false} />
      {lit.filter(([, k]) => k > 0.02).map(([i, k]) => {
        const p = poses.find((x) => x.i === i);
        return p ? <EscStepAt key={i} pose={p} lit={k} litColor={litColor[i] ?? ESC.colors.front} spin={-spin * 0.5} f={f} hit={hit} litSides={litSides} /> : null;
      })}
      {/* the two tracks on both sides */}
      {tracks > 0.02 && [-1, 1].map((sd) => (
        <React.Fragment key={sd}>
          <mesh geometry={geos.tracks.front} position={[0, 0, sd * ESC.zFront]} material={frontM} />
          <mesh geometry={geos.tracks.back} position={[0, 0, sd * ESC.zBack]} material={backM} />
        </React.Fragment>
      ))}
      {/* the drive sprockets at the top and the return wheels at the bottom */}
      {[-1, 1].map((sd) => (
        <React.Fragment key={sd}>
          <Sprocket at={[g.xb, H - ESC.r, sd * (ESC.zFront - 0.045)]} angle={-spin} lit={drive} />
          <Sprocket at={[g.xa, -ESC.r, sd * (ESC.zFront - 0.045)]} angle={-spin} />
        </React.Fragment>
      ))}
      <mesh position={[g.xb, H - ESC.r, 0]} rotation-x={Math.PI / 2} material={steel("#7c8591")}><cylinderGeometry args={[0.06, 0.06, ESC.zFront * 2 + 0.1, 12]} /></mesh>
      <mesh position={[g.xa, -ESC.r, 0]} rotation-x={Math.PI / 2} material={steel("#7c8591")}><cylinderGeometry args={[0.06, 0.06, ESC.zFront * 2 + 0.1, 12]} /></mesh>
      {/* the motor and gearbox under the upper landing, its drive chain to the sprocket shaft */}
      <group position={[g.xb + 1.15, H - 1.1, -0.15]}>
        <mesh material={drive > 0.03 ? glow("#7fe6ff", 0.35 + 0.5 * q(drive)) : paintedMetal("#2d5d8f")} {...sh}><BevelGeometry args={[0.7, 0.45, 0.5]} radius={0.04} /></mesh>
        <mesh position={[-0.05, 0, 0.42]} rotation-x={Math.PI / 2} material={paintedMetal("#2d5d8f")} {...sh}><cylinderGeometry args={[0.2, 0.2, 0.42, 24]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[-0.05, 0, 0.26 + i * 0.05]} rotation-x={Math.PI / 2} material={paintedMetal("#244b74")}><cylinderGeometry args={[0.215, 0.215, 0.012, 24]} /></mesh>
        ))}
        <group position={[-0.05, 0, 0.66]} rotation-z={-spin * 3}>
          <mesh rotation-x={Math.PI / 2} material={steel("#c5ccd4")}><cylinderGeometry args={[0.08, 0.08, 0.04, 6]} /></mesh>
        </group>
      </group>
      <mesh position={[(g.xb + g.xb + 1.1) / 2, H - ESC.r - 0.3, ESC.zFront + 0.03]} rotation-z={Math.atan2(-0.6 + ESC.r - 0.5, 1.1)} material={chainM}><boxGeometry args={[1.25, 0.035, 0.03]} /></mesh>
      {/* landings: floor plates over the turnarounds, combs where the steps go under */}
      <mesh position={[upperFloorX + 1.3, H + R - 0.06, 0]} material={steel("#a3aab3")} {...sh}><BevelGeometry args={[2.6, 0.12, W + 0.5]} radius={0.02} /></mesh>
      <mesh position={[lowerFloorX - 1.3, R - 0.06, 0]} material={steel("#a3aab3")} {...sh}><BevelGeometry args={[2.6, 0.12, W + 0.5]} radius={0.02} /></mesh>
      <Comb x={upperFloorX} y={H + R - 0.03} dir={1} lit={combLit} />
      <Comb x={lowerFloorX} y={R - 0.03} dir={-1} lit={combLit} />
      {/* the truss sides: the far one solid, the near one see-through when ghosted */}
      <mesh geometry={geos.truss} position={[0, 0, -(ESC.zBack + 0.12)]} material={paintedMetal(ESC.colors.truss)} {...sh} />
      {ghost < 0.98 && <mesh geometry={geos.truss} position={[0, 0, ESC.zBack + 0.12]} material={nearTruss} />}
      {/* balustrades and the handrail on both sides */}
      {rails && [-1, 1].map((sd) => (
        <React.Fragment key={sd}>
          <mesh geometry={geos.glass} position={[0, 0, sd * (W / 2 + 0.1)]} material={glass("#cfe6f2", { opacity: 0.22 })} />
          <mesh geometry={geos.rail} position={[0, 0, sd * (W / 2 + 0.1)]} material={rubber("#141518")} />
        </React.Fragment>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the place

/** The arched concrete tube the incline climbs through (open on the near side, +z), lamp rings every `lamp` metres,
 * and the concrete slabs at both landings. `lights` 0..1 brightens the lamps. */
export const EscShaft: React.FC<{ H: number; lights?: number; open?: boolean; portal?: boolean }> = ({ H, lights = 1, open = true, portal = false }) => {
  const g = escGeo(H);
  const L = Math.hypot(g.x1, H) + 1.2, ang = Math.PI / 6, cx = g.x1 / 2, cy = H / 2 + 0.6;
  const R = 2.6;
  const wall = concrete("#8f8a82", [4, 1]);
  const lampM = glow("#ffe2b0", 0.4 + 0.6 * q(lights));
  const lamps = Math.floor(L / 3.2);
  return (
    <group>
      <group position={[cx, cy, 0]} rotation-z={ang}>
        {/* the vault: a half tube over the top, and the far wall; the near side is open */}
        <mesh rotation-z={Math.PI / 2} material={wall}><cylinderGeometry args={[R, R, L, 40, 1, true, Math.PI * (open ? 0.35 : 0), Math.PI * (open ? 0.95 : 2)]} /></mesh>
        {Array.from({ length: lamps }, (_, i) => {
          const x = -L / 2 + 1.6 + i * 3.2;
          return (
            <group key={i} position={[x, 0, 0]}>
              <mesh rotation-y={Math.PI / 2} material={lampM}><torusGeometry args={[R - 0.06, 0.035, 6, 40, Math.PI * 0.8]} /></mesh>
            </group>
          );
        })}
      </group>
      <mesh position={[g.xa - 3, ESC.R - 0.25, 0]} material={concrete("#77736c", [3, 2])} receiveShadow><boxGeometry args={[7, 0.3, 6]} /></mesh>
      {/* optional: the headwall round the tube's lower mouth, so a shot from the lower concourse reads as a tunnel */}
      {portal && <Portal x={cx - (L / 2) * Math.cos(ang)} y={cy - (L / 2) * Math.sin(ang)} ry={R / Math.cos(ang)} rz={R} wall={concrete("#4a4743", [3, 2])} />}
      <mesh position={[g.xb + 3, H + ESC.R - 0.25, 0]} material={concrete("#77736c", [3, 2])} receiveShadow><boxGeometry args={[7, 0.3, 6]} /></mesh>
    </group>
  );
};

/** A vertical concrete headwall facing -x at x, with an elliptical mouth (half-heights ry, half-width rz) centred on
 * (y, z = 0), cut off at the floor (y = 0). */
const Portal: React.FC<{ x: number; y: number; ry: number; rz: number; wall: THREE.Material }> = ({ x, y, ry, rz, wall }) => {
  const geo = useMemo(() => {
    const W = 8, top = 9;
    const s = new THREE.Shape();
    s.moveTo(-W, -0.05); s.lineTo(W, -0.05); s.lineTo(W, top); s.lineTo(-W, top); s.closePath();
    const hole = new THREE.Path();
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const hy = Math.max(-0.05, y + Math.sin(a) * ry * 0.98);
      const hz = Math.cos(a) * rz * 0.98;
      if (i === 0) hole.moveTo(hz, hy); else hole.lineTo(hz, hy);
    }
    s.holes.push(hole);
    return new THREE.ShapeGeometry(s, 24);
  }, [y, ry, rz]);
  // the shape lies in x-y facing +z; turn it to face -x (its x becomes world z)
  return (
    <group position={[x - 0.05, 0, 0]} rotation-y={-Math.PI / 2}>
      <mesh geometry={geo} material={wall} receiveShadow />
      <mesh position={[0, y + ry + 0.25, 0.06]} material={glow("#ffe2b0", 0.6)}><boxGeometry args={[2.4, 0.06, 0.04]} /></mesh>
    </group>
  );
};

/** A rider's face (facing +x): eyes with whites, brows, nose, mouth and ears, so the figure reads as a person on a phone. */
const RiderFace: React.FC<{ skin: THREE.Material; blink?: number }> = ({ skin, blink = 0 }) => {
  const white = paintedMetal("#f4f1ea"), dark = paintedMetal("#1b1714"), lip = paintedMetal("#a4574c");
  const lid = 1 - 0.9 * c01(blink);
  return (
    <group position={[0, 1.55, 0]}>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0.1, 0.025, sd * 0.043]} scale={[1, lid, 1]}>
          <mesh material={white}><sphereGeometry args={[0.024, 12, 10]} /></mesh>
          <mesh position={[0.017, 0, 0]} material={dark}><sphereGeometry args={[0.012, 10, 8]} /></mesh>
        </group>
      ))}
      {[-1, 1].map((sd) => <mesh key={`b${sd}`} position={[0.112, 0.062, sd * 0.045]} rotation-x={sd * 0.15} material={dark}><boxGeometry args={[0.012, 0.01, 0.04]} /></mesh>)}
      <mesh position={[0.125, -0.012, 0]} material={skin}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
      <mesh position={[0.108, -0.058, 0]} material={lip}><boxGeometry args={[0.012, 0.012, 0.05]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={`e${sd}`} position={[0, 0, sd * 0.12]} material={skin}><sphereGeometry args={[0.028, 10, 8]} /></mesh>)}
    </group>
  );
};

/** A simple standing rider (shoes on the tread at the origin, facing +x), one hand out to the handrail. */
export const Rider: React.FC<{ color?: string; lean?: number; hand?: number; detail?: boolean; hair?: string; blink?: number }> = ({ color = "#c8584a", lean = 0, hand = 1, detail = false, hair = "#2a2118", blink = 0 }) => {
  const skin = finish(new THREE.MeshStandardMaterial({ color: "#d9a383", roughness: 0.6 }), "plastic");
  const coat = paintedMetal(color);
  const pants = paintedMetal("#2b3445");
  return (
    <group rotation-z={lean}>
      {[-0.09, 0.09].map((z) => (
        <group key={z}>
          <mesh position={[0.02, 0.04, z]} material={rubber("#1a1b1f")}><boxGeometry args={[0.24, 0.08, 0.1]} /></mesh>
          <mesh position={[0, 0.43, z]} material={pants}><capsuleGeometry args={[0.065, 0.62, 4, 10]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.08, 0]} material={coat}><capsuleGeometry args={[0.17, 0.42, 4, 12]} /></mesh>
      <mesh position={[0, 1.55, 0]} material={skin}><sphereGeometry args={[0.12, 18, 14]} /></mesh>
      <mesh position={[-0.02, 1.63, 0]} material={paintedMetal(detail ? hair : "#2a2118")}><sphereGeometry args={[0.122, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} /></mesh>
      <group position={[0, 1.28, 0.2]} rotation-x={-0.5 * hand}>
        <mesh position={[0, -0.25, 0]} material={coat}><capsuleGeometry args={[0.05, 0.4, 4, 8]} /></mesh>
        {detail && <mesh position={[0.01, -0.52, 0]} material={skin}><sphereGeometry args={[0.055, 12, 10]} /></mesh>}
      </group>
      <group position={[0, 1.28, -0.2]}>
        <mesh position={[0, -0.25, 0]} material={coat}><capsuleGeometry args={[0.05, 0.4, 4, 8]} /></mesh>
        {detail && <mesh position={[0.01, -0.52, 0]} material={skin}><sphereGeometry args={[0.055, 12, 10]} /></mesh>}
      </group>
      {detail && <RiderFace skin={skin} blink={blink} />}
      {detail && (
        <>
          {/* neck, collar and a bag strap across the chest: a person, not a peg */}
          <mesh position={[0, 1.42, 0]} material={skin}><cylinderGeometry args={[0.05, 0.06, 0.08, 12]} /></mesh>
          <mesh position={[0, 1.37, 0]} rotation-x={Math.PI / 2} material={paintedMetal("#e9e4da")}><torusGeometry args={[0.085, 0.025, 8, 18]} /></mesh>
          <mesh position={[0.15, 1.1, 0]} rotation-x={0.55} material={paintedMetal("#2f2a26")}><boxGeometry args={[0.03, 0.56, 0.04]} /></mesh>
        </>
      )}
    </group>
  );
};
