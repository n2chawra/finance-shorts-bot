// Galaxy (2026-12-29, for v-20261229-21): Lockheed's C-5 Galaxy in metres, nose toward +x, ground y = 0, right wing +z,
// from the USAF C-5M fact sheet and Lockheed's drawings: a 75.3 m fuselage of superellipse sections with the flight deck
// hump and its windscreen at the front top, a high wing 67.9 m across swept about 25 degrees with a little anhedral,
// four turbofans in pods on pylons, a T-tail (swept fin, stabiliser on its tip), the upswept aft body over the rear doors.
// The cargo bay inside (floor, walls, ceiling, roller rails, lamps) runs from the front opening at GAL.front to the rear
// floor end at GAL.rearX. The nose (visor, radome and all) hinges at the top of the front opening and swings up over the
// flight deck (`visor`); a front ramp folds down from the floor lip (`ramp`); the aft clamshell doors swing out and the
// rear ramp lowers (`aft`, `aftRamp`). Landing gear: a four-wheel nose gear and four main legs in two pods, each on a
// six-wheel bogie (two wheels on the front axle, four on the rear): 28 wheels. `kneel` 0..1 shortens every leg so the
// fuselage sinks by GAL.rise + GAL.drop while the tyres stay on the ground. `see` x-rays the skin, `gearSee` the main gear pods,
// `cut` [x0, x1] leaves the near (+z) side of the body and bay wall out over that run, `ghost` draws the whole jet as a
// blueprint x-ray, `sealed` gives a generic rear-loading jet (no nose seam, a shut front wall). Geometry only, no figures.
// Illustration, not to scale in its moving parts. Not in index.ts: import the file.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import type { ThreeElements } from "@react-three/fiber";
import { clamp01, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { glass, paintedMetal, rubber, steel } from "./materials";

type Group = ThreeElements["group"];
const DEG = Math.PI / 180;
const q = (x: number, n = 20) => Math.round(clamp01(x) * n) / n;

/** The jet's layout (metres). */
export const GAL = {
  nose: 38.0,
  tail: -37.3,
  /** the front opening (where the visor meets the body) and the visor hinge at its top */
  front: 30.0,
  hinge: [30.0, 8.8] as [number, number],
  /** the cargo floor: its top when standing, and the rear end of the flat floor */
  floorY: 3.0,
  rearX: -8.0,
  bayW: 5.8,
  bayH: 4.1,
  /** the upper deck's floor */
  deckY: 7.3,
  /** how far the whole body sinks when knelt */
  drop: 1.55,
  /** standing, the body rides this much above its drawn height (QA 2026-12-29: the kneel travel was too small to see) */
  rise: 0.45,
  frontRamp: 4.0,
  rearRamp: 6.0,
  wingY: 9.95,
  semi: 33.9,
  wheelR: 0.62,
  noseWheelR: 0.5,
  /** main gear: bogie centres (x, z) and the nose gear's x */
  mains: [[3.4, 4.05], [-3.0, 4.05], [3.4, -4.05], [-3.0, -4.05]] as [number, number][],
  noseGearX: 24.5,
  /** engine pods: spanwise z of each */
  engines: [10.6, 19.4, -10.6, -19.4],
  finTop: 19.7,
};

type St = [number, number, number, number]; // x, width, height, centre y
/** The fixed body's stations (the hump of the flight deck behind the front opening, the aft upsweep over the doors). */
const BODY: St[] = [
  [30.0, 7.0, 6.85, 5.37], [29.4, 7.0, 7.35, 5.62], [28.6, 7.0, 7.9, 5.9], [26, 7.0, 7.95, 5.92], [10, 7.0, 7.95, 5.92],
  [-8, 7.0, 7.85, 5.97], [-12, 6.9, 7.2, 6.3], [-16, 6.5, 6.3, 6.7], [-20, 5.9, 5.4, 7.1], [-24, 5.2, 4.6, 7.45],
  [-28, 4.4, 3.8, 7.75], [-32, 3.2, 2.9, 8.05], [-35.5, 1.6, 1.5, 8.3], [-37.3, 0.3, 0.3, 8.35],
];
/** The visor's stations, front opening to the radome tip (its rear one matches the body's front one). */
const VISOR: St[] = [
  [30.0, 7.0, 6.85, 5.37], [31.5, 6.9, 6.7, 5.33], [33.0, 6.5, 6.25, 5.3], [34.6, 5.7, 5.4, 5.25], [36.0, 4.4, 4.2, 5.2],
  [37.2, 2.5, 2.4, 5.15], [37.8, 1.0, 1.0, 5.1], [38.0, 0.2, 0.2, 5.1],
];
const P = 2.8;

function secAt(st: St[], x: number): St {
  const s = [...st].sort((a, b) => b[0] - a[0]);
  if (x >= s[0]![0]) return s[0]!;
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1]!, b = s[i]!;
    if (x >= b[0]) {
      const t = (a[0] - x) / (a[0] - b[0]);
      return [x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
    }
  }
  return s[s.length - 1]!;
}
/** A point on the body skin at x and section angle a (0 = +z, pi/2 = top), standing (add the kneel drop yourself). */
export function galSkin(x: number, a: number, grow = 1): V3 {
  const [, w, h, y] = secAt(x > GAL.front ? VISOR : BODY, x);
  const c = Math.cos(a), s = Math.sin(a);
  return [x, y + Math.sign(s) * Math.pow(Math.abs(s), 2 / P) * (h / 2) * grow, Math.sign(c) * Math.pow(Math.abs(c), 2 / P) * (w / 2) * grow];
}

/** A lofted shell along x through stations, keeping the section arc a0..a1 (radians, 0 = +z); x0..x1 trims the run. */
function loft(st: St[], x0: number, x1: number, a0 = 0, a1 = Math.PI * 2, grow = 1, n = 44, z = 0): THREE.BufferGeometry {
  const xs = st.map((s) => s[0]).filter((x) => x > x0 + 1e-3 && x < x1 - 1e-3);
  const all = [x1, ...xs.sort((a, b) => b - a), x0];
  const fine: number[] = [];
  for (let i = 0; i < all.length - 1; i++) {
    const a = all[i]!, b = all[i + 1]!, k = Math.max(1, Math.ceil((a - b) / 2.5));
    for (let j = 0; j < k; j++) fine.push(a + ((b - a) * j) / k);
  }
  fine.push(x0);
  const closed = a1 - a0 >= Math.PI * 2 - 1e-6;
  const ring = closed ? n : n + 1;
  const pos: number[] = [], idx: number[] = [];
  fine.forEach((x) => {
    const [, w, h, y] = secAt(st, x);
    for (let j = 0; j < ring; j++) {
      const a = a0 + ((a1 - a0) * j) / n, c = Math.cos(a), s = Math.sin(a);
      pos.push(x, y + Math.sign(s) * Math.pow(Math.abs(s), 2 / P) * (h / 2) * grow, z + Math.sign(c) * Math.pow(Math.abs(c), 2 / P) * (w / 2) * grow);
    }
  });
  for (let i = 0; i < fine.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const j1 = closed ? (j + 1) % n : j + 1;
      const A = i * ring + j, B = i * ring + j1, C = (i + 1) * ring + j, D = (i + 1) * ring + j1;
      idx.push(A, C, B, B, C, D);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** NACA-like section outline, x 0..1 nose to tail. */
function foil(t: number, n = 14): [number, number][] {
  const yt = (x: number) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  const pts: [number, number][] = [];
  for (let i = n; i >= 0; i--) { const x = (1 - Math.cos((i / n) * Math.PI)) / 2; pts.push([x, 0.012 + yt(x)]); }
  for (let i = 1; i < n; i++) { const x = (1 - Math.cos((i / n) * Math.PI)) / 2; pts.push([x, 0.004 - yt(x) * 0.7]); }
  return pts;
}
/** A tapered, swept lifting surface along +z (sign flips it): `le(z)`, `chord(z)`, `y(z)` give the section. */
function surface(zs: number[], le: (z: number) => number, chord: (z: number) => number, y: (z: number) => number, t: number, sign = 1): THREE.BufferGeometry {
  const sec = foil(t);
  const m = sec.length;
  const pos: number[] = [], idx: number[] = [];
  zs.forEach((z) => sec.forEach(([u, v]) => pos.push(le(z) - u * chord(z), y(z) + v * chord(z), sign * z)));
  for (let i = 0; i < zs.length - 1; i++) {
    for (let j = 0; j < m; j++) {
      const j1 = (j + 1) % m, A = i * m + j, B = i * m + j1, C = (i + 1) * m + j, D = (i + 1) * m + j1;
      if (sign > 0) idx.push(A, C, B, B, C, D); else idx.push(A, B, C, B, D, C);
    }
  }
  // tip cap
  const last = (zs.length - 1) * m, ctr = pos.length / 3, zt = zs[zs.length - 1]!;
  pos.push(le(zt) - chord(zt) / 2, y(zt), sign * zt);
  for (let j = 0; j < m; j++) { const j1 = (j + 1) % m; if (sign > 0) idx.push(last + j, last + j1, ctr); else idx.push(last + j1, last + j, ctr); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const wingLE = (z: number) => 9.4 - Math.tan(27 * DEG) * (z - 3.2);
const wingChord = (z: number) => 12.4 - (8.4 * (z - 3.2)) / (GAL.semi - 3.2);
const wingYat = (z: number) => GAL.wingY - Math.tan(5 * DEG) * (z - 3.2);
/** The wing's leading edge, chord and height at span |z| (for pods and labels). */
export const galWing = { le: wingLE, chord: wingChord, y: wingYat };

function lathe(profile: [number, number][], seg = 32): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(profile.map(([x, r]) => new THREE.Vector2(r, x)), seg);
  g.rotateZ(-Math.PI / 2);
  return g;
}
const NACELLE: [number, number][] = [[0.0, 1.08], [0.15, 1.3], [0.6, 1.4], [2.4, 1.36], [4.2, 1.12], [5.2, 0.86], [5.9, 0.62], [6.6, 0.4], [6.7, 0.0]];

/** A named point on the jet (world, at a kneel 0..1 and a visor 0..1). */
export function galaxyPoint(name: string, kneel = 0, visor = 0): V3 {
  const d = galOffset(kneel);
  switch (name) {
    case "nose": {
      const a = visorAngle(visor), hx = GAL.hinge[0], hy = GAL.hinge[1];
      const dx = GAL.nose - hx, dy = 5.1 - hy;
      return [hx + dx * Math.cos(a) - dy * Math.sin(a), hy + d + dx * Math.sin(a) + dy * Math.cos(a), 0];
    }
    case "hinge": return [GAL.hinge[0], GAL.hinge[1] + d, 0];
    case "frontDoor": return [GAL.front, GAL.floorY + d + GAL.bayH / 2, 0];
    case "floorFront": return [GAL.front, GAL.floorY + d, 0];
    case "floorRear": return [GAL.rearX, GAL.floorY + d, 0];
    case "bay": return [8, GAL.floorY + d + GAL.bayH / 2, 0];
    case "cockpit": return [28.6, 8.6 + d, 0];
    case "deck": return [24, GAL.deckY + 1.2 + d, 0];
    case "gear": return [0.2, 1.6 + d * 0.5, 4.05];
    case "pod": return [0.2, 2.4 + d, 4.6];
    case "noseGear": return [GAL.noseGearX, 1.2 + d * 0.5, 0];
    case "wing": return [wingLE(16) - wingChord(16) / 2, wingYat(16) + d, 16];
    case "tail": return [-24, 4.5 + d, 0];
    case "fin": return [-33, 15 + d, 0];
    case "rearRamp": return [GAL.rearX - GAL.rearRamp, 0, 0];
    case "frontRamp": return [GAL.front + GAL.frontRamp, 0, 0];
    case "centre": default: return [0, 6 + d, 0];
  }
}
/** The visor's lift angle (radians) for 0..1. */
export const visorAngle = (k: number) => 72 * DEG * clamp01(k);
/** The ramps' angle down from level (radians) to reach the ground from the floor at a kneel. */
export const rampDown = (len: number, kneel: number) => Math.asin(Math.min(0.99, (GAL.floorY + galOffset(kneel)) / len));
/** The body's height offset for a kneel 0..1: +GAL.rise standing, -GAL.drop knelt (the travel is their sum). */
export function galOffset(kneel: number): number {
  const k = clamp01(kneel);
  return GAL.rise * (1 - k) - GAL.drop * k;
}

export type GalaxyProps = Group & {
  kneel?: number;
  visor?: number;
  ramp?: number;
  aft?: number;
  aftRamp?: number;
  see?: number;
  gearSee?: number;
  gearLit?: number;
  cut?: [number, number] | null;
  bayLit?: number;
  deckLit?: number;
  seam?: number;
  aftSeam?: number;
  belly?: number;
  /** both ramps glow amber */
  rampLit?: number;
  ghost?: number;
  sealed?: boolean;
  /** red on the shut front wall (a sealed jet) */
  wall?: number;
  /** a cyan line on the apron under the main tyres */
  tyreLine?: number;
  chocks?: boolean;
  /** the bay's light share running from the nose back (0..1) */
  bayRun?: number;
  /** daylight through the open tail */
  daylight?: number;
  /** pilots on the flight deck (pass the figures; they ride in the body frame) */
  crew?: React.ReactNode;
  /** things that ride in the body's frame (move down with the kneel) */
  inside?: React.ReactNode;
  color?: string;
  f?: number;
  hit?: number | number[];
};

const GREY = "#8f979e";

/** One main bogie at the origin (axle line along z), wheels on the ground at y = 0: two wheels on the front axle, four on
 * the rear one (USAF: 28 wheels, four six-wheel main bogies and a four-wheel nose gear). */
const Bogie: React.FC<{ tyre: THREE.Material; hub: THREE.Material; beam: THREE.Material }> = ({ tyre, hub, beam }) => {
  const R = GAL.wheelR;
  const set: [number, number][] = [[0.95, -0.48], [0.95, 0.48], [-0.95, -1.2], [-0.95, -0.48], [-0.95, 0.48], [-0.95, 1.2]];
  return (
    <group>
      <mesh position={[0, R, 0]} material={beam} castShadow><BevelGeometry args={[2.6, 0.32, 0.4]} /></mesh>
      {[0.95, -0.95].map((x) => (
        <mesh key={x} position={[x, R, 0]} rotation-x={Math.PI / 2} material={beam}><cylinderGeometry args={[0.12, 0.12, x > 0 ? 1.3 : 2.75, 12]} /></mesh>
      ))}
      {set.map(([x, z], i) => (
        <group key={i} position={[x, R, z]}>
          <mesh rotation-x={Math.PI / 2} material={tyre} castShadow><cylinderGeometry args={[R, R, 0.42, 28]} /></mesh>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, Math.sign(z) * 0.215]} material={hub}><cylinderGeometry args={[R * 0.55, R * 0.55, 0.02, 20]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** One main leg from `top` (the pod mount, world) down to the bogie at `bottom`: the outer cylinder rides with the body,
 * the piston slides up into it as the jet kneels. */
const Leg: React.FC<{ top: number; bottom: number; m: THREE.Material; piston: THREE.Material }> = ({ top, bottom, m, piston }) => (
  <group>
    <mesh position={[0, top - 0.6, 0]} material={m} castShadow><cylinderGeometry args={[0.27, 0.27, 1.2, 16]} /></mesh>
    <mesh position={[0, (top - 1.1 + bottom) / 2, 0]} material={piston}><cylinderGeometry args={[0.17, 0.17, Math.max(0.05, top - 1.1 - bottom), 14]} /></mesh>
    <mesh position={[0.34, top - 1.25, 0]} rotation-z={0.35} material={m}><boxGeometry args={[0.12, 0.6, 0.12]} /></mesh>
  </group>
);

export const Galaxy: React.FC<GalaxyProps> = ({
  kneel = 0, visor = 0, ramp = 0, aft = 0, aftRamp = 0, see = 0, gearSee = 0, gearLit = 0, cut = null, bayLit = 0, deckLit = 0,
  seam = 0, aftSeam = 0, belly = 0, rampLit = 0, ghost = 0, sealed = false, wall = 0, tyreLine = 0, chocks = false, bayRun = 1, daylight = 0,
  crew, inside, color = GREY, f, hit, ...g
}) => {
  const own = useCurrentFrame();
  const fr = f ?? own;
  const hits = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  const punch = hits.reduce((s, h) => s + Math.max(0, 1 - Math.abs(fr - h - 3) / 6), 0);
  const drop = -galOffset(kneel);
  const cx0 = cut ? Math.round(cut[0]) : 0, cx1 = cut ? Math.round(cut[1]) : 0;

  const geo = useMemo(() => {
    const A0 = 0, A1 = Math.PI * 2;
    const aftA0 = Math.PI * 1.5 - 1.15, aftA1 = Math.PI * 1.5 + 1.15; // the door arc under the aft body
    const front = cut ? [loft(BODY, Math.min(cx1, GAL.front), GAL.front, A0, A1), loft(BODY, Math.max(cx0, -8), Math.min(cx1, GAL.front), 1.0, A1 - 1.0), loft(BODY, -8, Math.max(cx0, -8), A0, A1)]
      : [loft(BODY, -8, GAL.front, A0, A1)];
    return {
      main: front,
      aftTop: loft(BODY, -24, -8, aftA1 - Math.PI * 2, aftA0),
      aftL: loft(BODY, -24, -8, aftA0, Math.PI * 1.5),
      aftR: loft(BODY, -24, -8, Math.PI * 1.5, aftA1),
      cone: loft(BODY, GAL.tail, -24, A0, A1),
      visor: loft(VISOR, GAL.front, GAL.nose, A0, A1),
      seamFront: loft(VISOR, GAL.front, GAL.front + 0.12, A0, A1, 1.012),
      seamAft: loft(BODY, -8.15, -8, Math.PI * 1.5 - 1.15, Math.PI * 1.5 + 1.15, 1.012),
      skinSee: loft(BODY, GAL.tail, GAL.front, A0, A1, 1.004),
      visorSee: loft(VISOR, GAL.front, GAL.nose, A0, A1, 1.004),
      wingR: surface([3.2, 8, 14, 20, 26, GAL.semi], wingLE, wingChord, wingYat, 0.13, 1),
      wingL: surface([3.2, 8, 14, 20, 26, GAL.semi], wingLE, wingChord, wingYat, 0.13, -1),
      stabR: surface([0.4, 4, 10.5], (z) => -31.4 - Math.tan(30 * DEG) * z, (z) => 5.6 - 0.3 * z, () => GAL.finTop, 0.1, 1),
      stabL: surface([0.4, 4, 10.5], (z) => -31.4 - Math.tan(30 * DEG) * z, (z) => 5.6 - 0.3 * z, () => GAL.finTop, 0.1, -1),
      nacelle: lathe(NACELLE),
      pod: loft([[7.4, 0.4, 0.5, 0], [6.4, 2.4, 2.1, 0], [4.8, 2.9, 2.6, 0], [-4.4, 2.9, 2.6, 0], [-6.8, 2.2, 1.9, 0], [-7.8, 0.4, 0.4, 0]], -7.8, 7.4, -Math.PI / 2 + 0.75, Math.PI * 1.5 - 0.75, 1, 28),
      fin: (() => {
        const s = new THREE.Shape();
        s.moveTo(-24.5, 0); s.lineTo(-36.2, 0); s.lineTo(-38.4, GAL.finTop - 8.6); s.lineTo(-36.6, GAL.finTop - 8.6 + 0.3);
        s.lineTo(-31.6, GAL.finTop - 8.6 + 0.3); s.lineTo(-27.0, 1.2); s.closePath();
        const e = new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 });
        e.translate(0, 8.6, -0.4);
        return e;
      })(),
      bulk: (() => {
        // the front face of the body round the bay opening (the flight deck's front under the windscreen)
        const s = new THREE.Shape();
        for (let j = 0; j <= 48; j++) {
          const a = (j / 48) * Math.PI * 2, p = galSkin(GAL.front - 0.01, a, 0.995);
          if (j === 0) s.moveTo(p[2], p[1]); else s.lineTo(p[2], p[1]);
        }
        const hole = new THREE.Path();
        const w = GAL.bayW / 2, y0 = GAL.floorY, y1 = GAL.floorY + GAL.bayH;
        hole.moveTo(-w, y0); hole.lineTo(w, y0); hole.lineTo(w, y1); hole.lineTo(-w, y1); hole.closePath();
        if (!sealed) s.holes.push(hole);
        const e = new THREE.ShapeGeometry(s, 4);
        e.rotateY(Math.PI / 2);
        return e;
      })(),
    };
  }, [cx0, cx1, cut === null, sealed]);

  const op = q(1 - see, 10);
  const isGhost = ghost > 0.5;
  const skinM = useMemo(() => {
    if (isGhost) return xray("#7fd6ff", 0.9);
    const m = paintedMetal(color);
    if (op >= 0.999) return m;
    const c = m.clone() as THREE.MeshStandardMaterial;
    c.transparent = true; c.opacity = op * 0.9; c.depthWrite = op > 0.6;
    return c;
  }, [op, isGhost, color]);
  const darkM = mat("clay", "#4a5056", { sheen: 0 });
  const bayM = mat("clay", "#5d6670", { sheen: 0, side: THREE.DoubleSide });
  const floorM = steel("#6c737a");
  const railM = steel("#b4bac0");
  const tyre = rubber("#1d1e21");
  const hub = steel("#a7adb3");
  const legM = steel("#b9bec4");
  const pistonM = mat("brushed", "#d9dde2");
  const engM = paintedMetal("#8a9298");
  const fanM = mat("brushed", "#3b4046");
  const glassM = glass("#1c2a38", { opacity: 0.9 });
  const lamp = q(bayLit, 10);
  const rampM = q(rampLit, 10) > 0 ? glow("#ffb23e", 0.35 + 0.6 * q(rampLit, 10)) : floorM;
  const lampM = glow("#fff1d6", 0.3 + 0.7 * lamp);
  const xr = q(see, 10) > 0 ? xray("#9fdcff", 0.35 + 0.65 * q(see, 10)) : null;
  const podSkin = q(gearSee, 10);
  const podM = podSkin > 0 ? xray("#ffd08a", 0.4 + 0.6 * podSkin) : skinM;
  const gl = q(gearLit, 10);
  const legLit = gl > 0 ? glow("#ffb23e", 0.4 + 0.5 * gl) : legM;

  const va = visorAngle(visor);
  const hx = GAL.hinge[0], hy = GAL.hinge[1];
  const rAng = ramp <= 0 ? Math.PI / 2 : Math.PI / 2 - (Math.PI / 2 + rampDown(GAL.frontRamp, kneel)) * clamp01(ramp);
  const aAng = (25 * DEG) + (-(25 * DEG) - rampDown(GAL.rearRamp, kneel)) * clamp01(aftRamp); // angle above level toward -x
  const petal = 62 * DEG * clamp01(aft);
  const hingeL = galSkin(-15, Math.PI * 1.5 - 1.15), hingeR = galSkin(-15, Math.PI * 1.5 + 1.15);
  const legTop = 3.6; // the pod mount (standing world height)
  const bodyOn = ghost <= 0.5;

  const bayRunK = clamp01(bayRun);
  const nLamps = 11;
  const ext = 1 + 0.012 * punch;
  // seen through the skin (x-ray or ghost), the bay's ceiling, near wall and the decks stay out of the way
  const open = see >= 0.4 || isGhost;
  const nearWall: [number, number][] = open ? [] : cut === null ? [[GAL.rearX, GAL.front]]
    : ([[GAL.rearX, Math.max(GAL.rearX, cut[0])], [Math.min(GAL.front, cut[1]), GAL.front]] as [number, number][]).filter(([a, b]) => b - a > 0.2);

  return (
    <group {...g}>
      {/* tyres and bogies stay on the ground; only the legs shorten */}
      {GAL.mains.map(([x, z], i) => (
        <group key={`m${i}`} position={[x, 0, z]}>
          <Bogie tyre={tyre} hub={hub} beam={legLit} />
          <Leg top={legTop - drop} bottom={GAL.wheelR} m={legLit} piston={gl > 0 ? glow("#ffd07a", 0.5 + 0.4 * gl) : pistonM} />
          {chocks && [1.62, -1.62].map((cxx) => (
            <mesh key={cxx} position={[cxx, 0.2, 0]} rotation-x={Math.PI / 2} material={mat("clay", "#e2b22e", { sheen: 0 })} castShadow>
              <cylinderGeometry args={[0.22, 0.22, 3.6, 3]} />
            </mesh>
          ))}
          {tyreLine > 0.02 && (
            <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2} material={glow("#5fe3ff", q(tyreLine, 10))} userData={{ noClip: true }}>
              <planeGeometry args={[3.4, 0.12]} />
            </mesh>
          )}
        </group>
      ))}
      {/* nose gear: four wheels side by side */}
      <group position={[GAL.noseGearX, 0, 0]}>
        {[-1.35, -0.45, 0.45, 1.35].map((z) => (
          <mesh key={z} position={[0, GAL.noseWheelR, z]} rotation-x={Math.PI / 2} material={tyre} castShadow><cylinderGeometry args={[GAL.noseWheelR, GAL.noseWheelR, 0.36, 24]} /></mesh>
        ))}
        <mesh position={[0, GAL.noseWheelR, 0]} rotation-x={Math.PI / 2} material={legM}><cylinderGeometry args={[0.11, 0.11, 3.0, 10]} /></mesh>
        <mesh position={[0, (GAL.noseWheelR + 2.3 - drop) / 2, 0]} material={legLit}>
          <cylinderGeometry args={[0.2, 0.2, Math.max(0.2, 2.3 - drop - GAL.noseWheelR), 14]} />
        </mesh>
      </group>

      {/* everything above the gear sinks with the kneel */}
      <group position={[0, -drop, 0]} scale={[1, ext, ext]}>
        {bodyOn && geo.main.map((gg, i) => <mesh key={i} geometry={gg} material={skinM} castShadow receiveShadow />)}
        {bodyOn && <mesh geometry={geo.aftTop} material={skinM} castShadow />}
        {bodyOn && <mesh geometry={geo.cone} material={skinM} castShadow />}
        {ghost > 0.5 && <mesh geometry={geo.skinSee} material={skinM} />}
        {xr && bodyOn && <mesh geometry={geo.skinSee} material={xr} userData={{ noClip: true }} />}
        {/* the aft clamshell doors, hinged along their upper edges, swinging out */}
        {bodyOn && (
          <>
            <group position={[0, hingeL[1], hingeL[2]]} rotation-x={petal}><group position={[0, -hingeL[1], -hingeL[2]]}><mesh geometry={geo.aftL} material={skinM} castShadow /></group></group>
            <group position={[0, hingeR[1], hingeR[2]]} rotation-x={-petal}><group position={[0, -hingeR[1], -hingeR[2]]}><mesh geometry={geo.aftR} material={skinM} castShadow /></group></group>
          </>
        )}
        {/* the flight deck's front and its windscreen on the hump */}
        {bodyOn && <mesh geometry={geo.bulk} position={[GAL.front - 0.02, 0, 0]} material={darkM} />}
        {bodyOn && [-1.5, -0.5, 0.5, 1.5].map((z) => (
          <mesh key={z} position={[29.15, 9.1, z * 1.02]} rotation={[0, 0, 0.78]} material={glassM}><BevelGeometry args={[0.07, 0.95, 0.9]} /></mesh>
        ))}
        {/* upper deck windows along the sides (the troop compartment behind the wing) */}
        {bodyOn && [-5, -6.6, -8.2, -9.8, -11.4].map((x) => ([1, -1] as const).map((sd) => (
          <mesh key={`${x}${sd}`} position={[x, 8.55, sd * 3.43]} rotation-y={sd > 0 ? 0 : Math.PI} material={glassM}><circleGeometry args={[0.2, 14]} /></mesh>
        )))}
        {/* the visor (nose and radome), hinged at the top of the front opening */}
        <group position={[hx, hy, 0]} rotation-z={va}>
          <group position={[-hx, -hy, 0]}>
            {bodyOn && <mesh geometry={geo.visor} material={skinM} castShadow />}
            {ghost > 0.5 && <mesh geometry={geo.visorSee} material={skinM} />}
            {xr && bodyOn && <mesh geometry={geo.visorSee} material={xr} />}
            {/* the two lifting arms inside */}
            {bodyOn && [1.6, -1.6].map((z) => (
              <mesh key={z} position={[31.6, 7.6, z]} rotation-z={-0.75} material={steel("#7d848b")}><BevelGeometry args={[0.3, 3.0, 0.3]} /></mesh>
            ))}
            {!sealed && seam > 0.02 && <mesh geometry={geo.seamFront} material={glow("#ffe4a8", q(seam, 10))} userData={{ noClip: true }} />}
          </group>
        </group>
        {sealed && wall > 0.02 && (
          <mesh position={[GAL.front - 1.0, GAL.floorY + GAL.bayH / 2, 0]} rotation-y={Math.PI / 2} material={glow("#ff4a4a", 0.25 + 0.6 * q(wall, 10))} userData={{ noClip: true }}>
            <planeGeometry args={[GAL.bayW, GAL.bayH]} />
          </mesh>
        )}
        {aftSeam > 0.02 && <mesh geometry={geo.seamAft} material={glow("#ffe4a8", q(aftSeam, 10))} userData={{ noClip: true }} />}
        {belly > 0.02 && (
          <mesh position={[GAL.front - ((GAL.front - GAL.rearX) * q(belly)) / 2, 1.92, 0]} scale={[q(belly), 1, 1]} rotation-x={-Math.PI / 2} material={glow("#ffe4a8", 0.9)} userData={{ noClip: true }}>
            <planeGeometry args={[GAL.front - GAL.rearX, 0.18]} />
          </mesh>
        )}

        {/* the cargo bay */}
        <group>
          <mesh position={[(GAL.front + GAL.rearX) / 2, GAL.floorY - 0.06, 0]} material={floorM} receiveShadow><BevelGeometry args={[GAL.front - GAL.rearX, 0.12, GAL.bayW]} /></mesh>
          {[-1.8, -0.6, 0.6, 1.8].map((z) => (
            <mesh key={z} position={[(GAL.front + GAL.rearX) / 2, GAL.floorY + 0.03, z]} material={railM}><boxGeometry args={[GAL.front - GAL.rearX - 0.4, 0.06, 0.12]} /></mesh>
          ))}
          <mesh position={[(GAL.front + GAL.rearX) / 2, GAL.floorY + GAL.bayH / 2, -GAL.bayW / 2]} material={bayM}><planeGeometry args={[GAL.front - GAL.rearX, GAL.bayH]} /></mesh>
          {nearWall.map(([a, b]) => (
            <mesh key={a} position={[(a + b) / 2, GAL.floorY + GAL.bayH / 2, GAL.bayW / 2]} rotation-y={Math.PI} material={bayM}><planeGeometry args={[b - a, GAL.bayH]} /></mesh>
          ))}
          {!open && <mesh position={[(GAL.front + GAL.rearX) / 2, GAL.floorY + GAL.bayH, 0]} rotation-x={Math.PI / 2} material={bayM}><planeGeometry args={[GAL.front - GAL.rearX, GAL.bayW]} /></mesh>}
          {/* ribs on the far wall */}
          {Array.from({ length: 22 }, (_, i) => GAL.rearX + 1 + i * 2).map((x) => (
            <mesh key={x} position={[x, GAL.floorY + GAL.bayH / 2, -GAL.bayW / 2 + 0.08]} material={darkM}><boxGeometry args={[0.14, GAL.bayH, 0.14]} /></mesh>
          ))}
          {Array.from({ length: nLamps }, (_, i) => {
            const u = i / (nLamps - 1), x = GAL.front - 2 - u * (GAL.front - GAL.rearX - 4);
            const on = lamp > 0 && u <= bayRunK + 1e-3;
            return (
              <mesh key={i} position={[x, GAL.floorY + GAL.bayH - 0.05, 0]} rotation-x={Math.PI / 2} material={on ? lampM : darkM}>
                <planeGeometry args={[2.2, 0.35]} />
              </mesh>
            );
          })}
          {lamp > 0.05 && <pointLight position={[8, GAL.floorY + 3, 0]} intensity={60 * lamp} distance={30} color="#ffe9c8" />}
          {lamp > 0.05 && <pointLight position={[-6, GAL.floorY + 3, 0]} intensity={50 * lamp} distance={26} color="#ffe9c8" />}
          {/* the upper deck: its floor over the front of the bay, the flight deck lit by deckLit */}
          {!open && <mesh position={[18, GAL.deckY, 0]} material={mat("clay", "#6f767d", { sheen: 0 })}><BevelGeometry args={[23, 0.22, 6.2]} /></mesh>}
          {!open && <mesh position={[-6, GAL.deckY + 0.4, 0]} material={mat("clay", "#6f767d", { sheen: 0 })}><BevelGeometry args={[16, 0.22, 6.0]} /></mesh>}
          {deckLit > 0.02 && (
            <>
              <mesh position={[27.2, GAL.deckY + 0.13, 0]} rotation-x={-Math.PI / 2} material={glow("#7fe3ff", 0.25 + 0.5 * q(deckLit, 10))} userData={{ noClip: true }}><planeGeometry args={[3.0, 5.6]} /></mesh>
              <pointLight position={[27, GAL.deckY + 1.6, 1]} intensity={25 * q(deckLit, 10)} distance={9} color="#bfefff" />
            </>
          )}
          {/* the flight deck's seats and panel */}
          {[1, -1].map((sd) => (
            <group key={sd} position={[27.8, GAL.deckY + 0.11, sd * 0.95]}>
              <mesh position={[0, 0.3, 0]} material={mat("clay", "#2d3239", { sheen: 0 })}><BevelGeometry args={[0.6, 0.5, 0.6]} /></mesh>
              <mesh position={[-0.3, 0.85, 0]} material={mat("clay", "#2d3239", { sheen: 0 })}><BevelGeometry args={[0.15, 1.1, 0.6]} /></mesh>
            </group>
          ))}
          <mesh position={[29.0, GAL.deckY + 1.1, 0]} rotation-z={0.25} material={mat("glossy")}><BevelGeometry args={[0.5, 0.9, 3.6]} /></mesh>
          {crew}
        </group>

        {/* daylight through the open tail */}
        {daylight > 0.02 && (
          <mesh position={[GAL.rearX - 3, GAL.floorY + GAL.bayH / 2, 0]} rotation-y={Math.PI / 2} material={glow("#fff6e0", q(daylight, 10))} userData={{ noClip: true }}>
            <planeGeometry args={[GAL.bayW, GAL.bayH]} />
          </mesh>
        )}

        {/* the ramps */}
        <group position={[GAL.front + 0.1, GAL.floorY, 0]} rotation-z={rAng - Math.PI / 2}>
          <mesh position={[0.06, GAL.frontRamp / 2, 0]} material={rampM} castShadow><BevelGeometry args={[0.16, GAL.frontRamp, GAL.bayW - 0.6]} /></mesh>
        </group>
        <group position={[GAL.rearX, GAL.floorY, 0]} rotation-z={-aAng}>
          <mesh position={[-GAL.rearRamp / 2, -0.08, 0]} material={rampM} castShadow><BevelGeometry args={[GAL.rearRamp, 0.16, GAL.bayW - 0.4]} /></mesh>
        </group>

        {/* main gear pods (fairings) on the lower sides */}
        {([1, -1] as const).map((sd) => (
          <mesh key={sd} geometry={geo.pod} position={[0.2, 2.95, sd * 4.05]} material={podM} castShadow />
        ))}
        {/* wing, pods, pylons */}
        {bodyOn && <mesh geometry={geo.wingR} material={skinM} castShadow />}
        {bodyOn && <mesh geometry={geo.wingL} material={skinM} castShadow />}
        {ghost > 0.5 && <><mesh geometry={geo.wingR} material={skinM} /><mesh geometry={geo.wingL} material={skinM} /></>}
        <mesh position={[0, 9.5, 0]} material={skinM}><BevelGeometry args={[13.5, 0.9, 6.0]} /></mesh>
        {GAL.engines.map((z) => {
          const az = Math.abs(z), le = wingLE(az), y = wingYat(az);
          const nx = le + 3.2;
          return (
            <group key={z}>
              <mesh position={[le - 2.4, y - 0.9, z]} rotation-z={0.12} material={engM} castShadow><BevelGeometry args={[5.2, 1.4, 0.5]} /></mesh>
              <group position={[nx, y - 2.05, z]} rotation-y={Math.PI}>
                <mesh geometry={geo.nacelle} material={ghost > 0.5 ? skinM : engM} castShadow />
                <mesh position={[0.2, 0, 0]} rotation-z={Math.PI / 2} material={fanM}><cylinderGeometry args={[1.12, 1.12, 0.1, 28]} /></mesh>
                <mesh position={[0.05, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy")}><coneGeometry args={[0.32, 0.6, 18]} /></mesh>
              </group>
            </group>
          );
        })}
        {/* the T-tail */}
        <mesh geometry={geo.fin} material={skinM} castShadow />
        <mesh geometry={geo.stabR} material={skinM} castShadow />
        <mesh geometry={geo.stabL} material={skinM} castShadow />
        {inside}
      </group>
    </group>
  );
};

/** The front ramp's toe and the rear ramp's end on the ground (world x) at a kneel. */
export function rampToes(kneel: number): { front: number; rear: number } {
  return {
    front: GAL.front + Math.cos(rampDown(GAL.frontRamp, kneel)) * GAL.frontRamp,
    rear: GAL.rearX - Math.cos(rampDown(GAL.rearRamp, kneel)) * GAL.rearRamp,
  };
}

// ---- the air base ----------------------------------------------------------------------------------------------

/** A desert air-base apron: concrete slabs with joints, a yellow taxi line along x at z = `line`, sand beyond, a row of
 * far hangars and low ridges. Ground at y = 0. */
export const Apron: React.FC<Group & { line?: number; hangars?: boolean }> = ({ line = 14, hangars = true, ...g }) => {
  const sandM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cfa877", roughness: 0.97 }), []);
  const slab = mat("clay", "#b6b0a5", { sheen: 0, roughness: 0.92 });
  const joint = mat("clay", "#86817a", { sheen: 0 });
  const yellow = mat("clay", "#e8c23c", { sheen: 0 });
  const hangarM = paintedMetal("#9aa0a4");
  const roofM = paintedMetal("#6f777e");
  return (
    <group {...g}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.03, 0]} material={sandM} receiveShadow><planeGeometry args={[900, 900]} /></mesh>
      <mesh position={[0, -0.01, 0]} material={slab} receiveShadow><boxGeometry args={[220, 0.02, 120]} /></mesh>
      {Array.from({ length: 23 }, (_, i) => -110 + i * 10).map((x) => (
        <mesh key={`x${x}`} position={[x, 0.002, 0]} material={joint}><boxGeometry args={[0.08, 0.004, 120]} /></mesh>
      ))}
      {Array.from({ length: 13 }, (_, i) => -60 + i * 10).map((z) => (
        <mesh key={`z${z}`} position={[0, 0.002, z]} material={joint}><boxGeometry args={[220, 0.004, 0.08]} /></mesh>
      ))}
      <mesh position={[0, 0.004, line]} material={yellow}><boxGeometry args={[220, 0.004, 0.3]} /></mesh>
      {hangars && [-90, -40, 10, 60].map((x, i) => (
        <group key={x} position={[x, 0, -110 - (i % 2) * 12]}>
          <mesh position={[0, 9, 0]} material={hangarM} castShadow><BevelGeometry args={[36, 18, 26]} /></mesh>
          <mesh position={[0, 18.6, 0]} rotation-x={Math.PI / 2} material={roofM}><cylinderGeometry args={[13.5, 13.5, 36, 20, 1, false, 0, Math.PI]} /></mesh>
          <mesh position={[0, 7, 13.05]} material={mat("clay", "#3a3f45", { sheen: 0 })}><planeGeometry args={[30, 14]} /></mesh>
        </group>
      ))}
      {[-260, -150, -40, 80, 200].map((x, i) => (
        <mesh key={`r${x}`} position={[x, 4 + (i % 2) * 3, -330]} scale={[70, 12 + (i % 3) * 5, 30]} material={mat("clay", "#b58a62", { sheen: 0 })}>
          <sphereGeometry args={[1, 18, 10]} />
        </mesh>
      ))}
    </group>
  );
};

export default Galaxy;
