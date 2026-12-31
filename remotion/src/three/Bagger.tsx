// Bagger (2026-12-31, for v-20261231-21): a bucket-wheel excavator after Bagger 288 in metres, its open-pit mine, and
// the small things that stand beside it (a hydraulic excavator, workers, the operator's cab inside, a snowy driveway).
//
// Layout from Popular Science (24 Apr 2017: 18 buckets, a 71 ft / 21.6 m wheel, 13,000 tons on crawlers, belts over
// 11 mph) and the bucket-wheel excavator layout (Wikipedia "Bucket-wheel excavator", RWE Hambach): a wheel of buckets on
// the side of the tip of a long cutting boom; each bucket fills as it passes the bottom-front of its turn, where the
// wheel meets the face, and tips its load near the top of its turn into a chute onto the boom's conveyor belt; the belt
// carries the spoil back up the boom and through the machine to a discharge boom that drops it onto the mine's bench
// conveyor; the whole upper body slews on a turntable, swinging the boom sideways across a curved face; a counterweight
// boom balances the cutting boom from the other side; stays from a tall tower hold both; the machine stands on three
// crawler groups (twelve tracks).
//
// Frame (metres, y up): the turntable's centre at the origin, ground at y = 0, the cutting boom toward +x at slew 0, the
// wheel on the boom's +z side (seen whole from +z), turning so its front buckets rise (counter-clockwise seen from +z).
// The face is a ring round the turntable at about BAG.faceR. Wrap the whole place in `<group scale={0.1}>` for the
// stages' light rig (world units of 10 m). Geometry only: no figures drawn here.
//
//   `Bagger`        the machine. Props: `slew` (rad, the upper body about y; + turns the boom toward -z), `wheel` (rad,
//                   the wheel's turn; + lifts the front buckets), `travel` (metres the boom belt has moved; heaps of soil
//                   ride it), `front` (metres along the boom belt the soil has reached; default all), `dTravel` (the
//                   discharge belt), `roll` (metres the crawlers have moved; plates and sprockets turn), `casing` 0..1
//                   (the hood over the boom belt: 1 painted steel, 0 x-ray glass), `stream` 0..1 (the soil falling from
//                   the top bucket into the chute), `fillAt?` (bucket fill by wheel angle; default `bucketFill`), `lit?`
//                   (bucket index glowing amber), `glowBuckets?` (0..1 every bucket's rim lit), `teeth?` 0..1 (teeth
//                   flash), `wheelLit`, `beltLit`, `tracksLit`, `cabLit`, `dig?` (0..1 dust at the face), `t` (frames, idle
//                   life), `board?` (the name painted on the boom's side; default "BAGGER").
//   `BucketWheel`   the wheel alone in its own frame (hub at the origin, plane x-y, axle z): 18 buckets with five teeth,
//                   two rims, eighteen spokes, the hub and its flanges; `angle`, `fillAt`, `lit`, `glowBuckets`, `teeth`.
//   `Belt`          a conveyor along a path: rubber belt, troughing rollers, frame, cleats and heaps of soil moving
//                   with `travel` (up to `front`); `lit` glows it.
//   `MineFace`      the terraced face, a ring segment round the origin (`a0`..`a1` rad, from +x toward +z), soil in
//                   strata with a dark lignite seam; `bite` { a0, a1, depth } cuts a fresh curved slice into the lowest
//                   face (darker, wetter). `PitFloor` the bench the machine stands on, with crawler ruts, and the far
//                   terraced slopes behind (the pit's rim).
//   `SoilStream`    chunks of soil falling from `from` to `to` (ballistic, looping), `k` how thick.
//   `SoilBurst`     chunks kicked up at `at` `t` frames ago, settling.
//   `Excavator`     an ordinary 20-tonne hydraulic excavator (yellow), nose +x: `swing`, `boom`, `stick`, `bucket`
//                   (rad), `load` 0..1 soil in its bucket, `roll`.
//   `Worker3D`      a person, about 1.75 m, facing +z: `coat`, `vest`, `hat` ("hard" | "beanie" | "none"), `walk`
//                   phase, `stride`, `hands` targets in the torso frame, `lean` (rad forward), `sit`.
//   `CabRoom`       the operator's cab inside (own frame, floor at y = 0, windows toward +x): two seats with operators
//                   at joysticks, a console with screens, a door on +z (`door` 0..1), the crew board beside it
//                   (`BAG.cabBoard`), windows over the pit (`view` adds the pit beyond).
//   `SnowYard`      a snowy driveway at dusk in front of a house: siding, garage door, windows, a porch light (`porch`
//                   0..1), snow banks, the cleared strip `cleared` (metres), falling snow on `t`.
//   `SnowShovel`    a snow shovel between two hand points (`grip`, `end`), `load` 0..1 snow on its blade.
//
// `baggerPoint(name, {slew, wheel})` gives world points (metres) for camera anchors and labels: hub, wheelTop,
// wheelFront, wheelBottom, tip (where a bucket tips), chute, beltStart, boomMid, boomBase, body, tower, cab, board,
// counterweight, tracks, plates, discharge, ground. `bucketAngle(i, wheel)`, `bucketFill(theta)`, `bucketPos(i, wheel)`.
// Illustrations, not to scale where marked.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { Bust3D } from "./Face3D";
import { ik } from "./Factory";
import { concrete, glass, paintedMetal, rubber, screen, steel } from "./materials";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const smooth = (a: number, b: number, x: number) => { const t = c01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
const wrap = (a: number) => { let x = a % TAU; if (x > Math.PI) x -= TAU; if (x <= -Math.PI) x += TAU; return x; };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const addv = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mulv = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const Y = new THREE.Vector3(0, 1, 0);

/** Deterministic hash noise. */
function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function vnoise(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** 1 on a word's frame, falling to 0 over `w` frames after it (the part reacting to its word). */
export function hitAt(f: number, hit: number[] | undefined, w = 10): number {
  let k = 0;
  for (const h of hit ?? []) if (f >= h - 1) k = Math.max(k, 1 - (f - h + 1) / w);
  return c01(k);
}
const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.1 + 5, y * 2.1) + 0.15 * vnoise(x * 4.3, y * 4.3 + 9);

// ---- layout --------------------------------------------------------------------------------------------------------

export const BAG = {
  /** the wheel: radius to the teeth, the buckets' ring, the hub (in the upper body's frame at slew 0) */
  wheelR: 10.8,
  bucketR: 9.4,
  buckets: 18,
  hub: [76, 11.5, 4.6] as V3,
  /** the cutting boom's centre line: from its pivot on the body to its tip */
  boomBase: [13, 21, 0] as V3,
  boomTip: [73.5, 12.5, 0] as V3,
  boomHalf: 2.5,
  /** the belt on the boom (its top) */
  beltLift: 2.9,
  /** the counterweight boom and its weight */
  cwBase: [-12, 20, 0] as V3,
  cwTip: [-58, 30, 0] as V3,
  /** the tower head */
  tower: [-1, 62, 0] as V3,
  /** the operator's cab, hung under the boom on the wheel's side */
  cab: [57, 9.4, 4.6] as V3,
  /** the discharge boom (the lower part, not slewing): from the centre chute to its end over the bench conveyor */
  dBase: [-4, 10.5, -6] as V3,
  dTip: [-22, 13.5, -38] as V3,
  /** the bench conveyor */
  groundZ: -41,
  /** the face's lowest ring (radius from the turntable) */
  faceR: 86,
  /** the crawler groups' centres and the track geometry */
  groups: [[17, 0, 0], [-11, 0, 15], [-11, 0, -15]] as V3[],
  trackHalf: 5.2,
  trackR: 1.6,
  trackW: 3.6,
  /** the cab's crew board, in CabRoom's own frame */
  cabBoard: [-1.0, 1.7, 1.62] as V3,
};

/** The world angle of bucket i (0 = at the front, +x; + up the front). */
export const bucketAngle = (i: number, wheel: number) => wheel + (i * TAU) / BAG.buckets;
/** How full a bucket is at wheel angle `theta`: it bites and fills across the bottom-front (-75° .. -5°), rides full up
 * the front and over the top, and tips its soil out between 98° and 140°. */
export function bucketFill(theta: number): number {
  const a = (wrap(theta) * 180) / Math.PI;
  if (a < -75) return 0;
  if (a < -5) return smooth(-75, -5, a);
  if (a < 98) return 1;
  if (a < 140) return 1 - smooth(98, 140, a);
  return 0;
}

const rotY = (p: V3, s: number): V3 => [p[0] * Math.cos(s) + p[2] * Math.sin(s), p[1], -p[0] * Math.sin(s) + p[2] * Math.cos(s)];

/** A bucket's centre (world metres) at slew `slew`. */
export function bucketPos(i: number, wheel: number, slew = 0): V3 {
  const a = bucketAngle(i, wheel);
  return rotY([BAG.hub[0] + BAG.bucketR * Math.cos(a), BAG.hub[1] + BAG.bucketR * Math.sin(a), BAG.hub[2]], slew);
}

/** Points on the machine, world metres. */
export function baggerPoint(name: string, o: { slew?: number; wheel?: number } = {}): V3 {
  const s = o.slew ?? 0;
  const H = BAG.hub;
  const top = (u: number): V3 => {
    const p = addv(BAG.boomBase, mulv(sub(BAG.boomTip, BAG.boomBase), u));
    return [p[0], p[1] + BAG.beltLift, p[2]];
  };
  const up: Record<string, V3> = {
    hub: H,
    wheelTop: [H[0], H[1] + BAG.wheelR, H[2]],
    wheelFront: [H[0] + BAG.wheelR, H[1], H[2]],
    wheelBottom: [H[0] + 3, H[1] - BAG.wheelR + 1, H[2]],
    tip: [H[0] + BAG.bucketR * Math.cos(2.0), H[1] + BAG.bucketR * Math.sin(2.0), H[2]],
    chute: [H[0] - 3.2, H[1] + 5.2, 2.2],
    beltStart: top(0.98),
    boomMid: top(0.55),
    boomBase: top(0.05),
    body: [0, 16, 0],
    tower: BAG.tower,
    cab: BAG.cab,
    board: [36, 18.5, BAG.boomHalf + 0.3],
    counterweight: [BAG.cwTip[0] - 2, BAG.cwTip[1] - 4, 0],
  };
  if (up[name]) return rotY(up[name]!, s);
  const low: Record<string, V3> = {
    tracks: [BAG.groups[0]![0], 2, BAG.groups[0]![2] + 6],
    plates: [BAG.groups[0]![0] + 5, 0.8, BAG.groups[0]![2] + 4],
    discharge: BAG.dTip,
    ground: [-22, 3, BAG.groundZ],
  };
  return low[name] ?? [0, 0, 0];
}

// ---- small helpers -------------------------------------------------------------------------------------------------

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material; cast?: boolean }> = ({ args, radius, material, position, rotation, cast = true }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

/** A matrix placing a unit cylinder (radius 1, height 1, axis y) from p to q with radius r. */
function rodMatrix(p: V3, q: V3, r: number): THREE.Matrix4 {
  const d = sub(q, p);
  const l = Math.max(0.001, len(d));
  const quat = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(d[0] / l, d[1] / l, d[2] / l));
  return new THREE.Matrix4().compose(new THREE.Vector3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), quat, new THREE.Vector3(r, l, r));
}
const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 10);
const unitCyl16 = new THREE.CylinderGeometry(1, 1, 1, 20);
const unitBox = new THREE.BoxGeometry(1, 1, 1);

/** Instances of one geometry at matrices (one draw call); the matrices may change every frame. */
const Inst: React.FC<{ geo: THREE.BufferGeometry; material: THREE.Material; at: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, material, at, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    at.forEach((mx, i) => m.setMatrixAt(i, mx));
    m.instanceMatrix.needsUpdate = true;
  });
  if (!at.length) return null;
  return <instancedMesh key={at.length} ref={ref} args={[geo, material, at.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

/** A solid rod between two points. */
export const Rod: React.FC<{ p: V3; q: V3; r: number; material: THREE.Material }> = ({ p, q, r, material }) => {
  const m = rodMatrix(p, q, r);
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), sc = new THREE.Vector3();
  m.decompose(pos, quat, sc);
  return <mesh geometry={unitCyl16} position={pos} quaternion={quat} scale={sc} material={material} castShadow receiveShadow />;
};

/** A lumpy clod: never a ball (seeded vertex push). */
function lumpGeo(seed: number, detail = 1): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 0.75 + 0.5 * hash(x * 3.1 + seed, y * 2.7 + z * 1.3);
    p.setXYZ(i, x * k, y * k * 0.8, z * k);
  }
  g.computeVertexNormals();
  return g;
}
const LUMP = lumpGeo(3.3);
const LUMP2 = lumpGeo(7.9, 0);

/** Lattice rods for a truss box along +x from 0 to L, half-size h (y) and w (z), panel `p`. */
function trussRods(L: number, h: number, w: number, p: number, r: number, rc: number): THREE.Matrix4[] {
  const out: THREE.Matrix4[] = [];
  const n = Math.max(1, Math.round(L / p));
  const dx = L / n;
  const c: [number, number][] = [[h, w], [h, -w], [-h, w], [-h, -w]];
  for (const [y, z] of c) out.push(rodMatrix([0, y, z], [L, y, z], rc));
  for (let i = 0; i <= n; i++) {
    const x = i * dx;
    out.push(rodMatrix([x, -h, w], [x, h, w], r), rodMatrix([x, -h, -w], [x, h, -w], r));
    out.push(rodMatrix([x, h, -w], [x, h, w], r), rodMatrix([x, -h, -w], [x, -h, w], r));
    if (i < n) {
      const x1 = x + dx, s = i % 2 ? 1 : -1;
      out.push(rodMatrix([x, -s * h, w], [x1, s * h, w], r), rodMatrix([x, -s * h, -w], [x1, s * h, -w], r));
      out.push(rodMatrix([x, -h, -s * w], [x1, -h, s * w], r));
    }
  }
  return out;
}

// ---- paint ---------------------------------------------------------------------------------------------------------

export const BAGC = {
  white: "#e7e4dc",
  grey: "#a8acb0",
  dark: "#4e535a",
  red: "#cf4a2a",
  soil: "#6e4c30",
  soilDark: "#3e2a1b",
  sand: "#c49a68",
  lignite: "#2a2018",
  yellow: "#e7ae1c",
};

// ---- the bucket wheel ----------------------------------------------------------------------------------------------

/** One bucket in its own frame (x outward from the hub, y the way it moves, z the axle), plates and teeth. */
const BUCKET_PLATES: [V3, V3, V3?][] = [
  // [size, position, rotation]
  [[1.9, 0.14, 3.5], [-0.35, -1.25, 0]], // trailing back
  [[0.14, 2.0, 3.5], [-1.25, -0.25, 0]], // inner bottom
  [[2.7, 0.14, 3.5], [0.55, -0.05, 0], [0, 0, 1.05]], // outer sloping wall up to the lip
  [[2.5, 2.5, 0.14], [-0.05, -0.05, 1.75]], // side
  [[2.5, 2.5, 0.14], [-0.05, -0.05, -1.75]], // side
];
const LIP: V3 = [1.1, 1.15, 0];

export type BucketWheelProps = Group & {
  angle?: number;
  fillAt?: (theta: number) => number;
  /** the bucket index lit amber (or -1) and its strength */
  lit?: number;
  litK?: number;
  /** a second lit bucket (the one biting) */
  lit2?: number;
  glowBuckets?: number;
  /** buckets 0..litCount-1 lit (a count round the ring) */
  litCount?: number;
  teeth?: number;
  wheelLit?: number;
};

export const BucketWheel: React.FC<BucketWheelProps> = ({ angle = 0, fillAt = bucketFill, lit = -1, litK = 1, lit2 = -1, glowBuckets = 0, litCount = 0, teeth = 0, wheelLit = 0, ...g }) => {
  const N = BAG.buckets;
  const red = paintedMetal(BAGC.red);
  const steelM = steel("#6e7279");
  const dark = paintedMetal(BAGC.dark);
  const toothM = teeth > 0.05 ? mat("brushed", "#d8d2c4", { emissive: "#ffd08a", emissiveIntensity: qz(teeth) * 1.4 }) : steel("#c4c0b6");
  const soil = mat("clay", BAGC.soil, { roughness: 1 });
  const rimGeo = useMemo(() => {
    const pts = [[7.7, -0.18], [9.1, -0.18], [9.1, 0.18], [7.7, 0.18], [7.7, -0.18]].map(([x, y]) => new THREE.Vector2(x!, y!));
    const lg = new THREE.LatheGeometry(pts, 96);
    lg.rotateX(Math.PI / 2);
    return lg;
  }, []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(9.15, 0.32, 10, 120), []);
  // the buckets' plates and teeth sit still in the wheel's frame (the whole group turns)
  const fixed = useMemo(() => {
    const plates: THREE.Matrix4[][] = BUCKET_PLATES.map(() => []);
    const lips: THREE.Matrix4[] = [];
    const teethM: THREE.Matrix4[] = [];
    const links: THREE.Matrix4[] = [];
    const spokes: THREE.Matrix4[] = [];
    for (let i = 0; i < N; i++) {
      const a = (i * TAU) / N;
      const base = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(BAG.bucketR, 0, 0));
      BUCKET_PLATES.forEach(([s, p, r], j) => {
        const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))), new THREE.Vector3(...s));
        plates[j]!.push(base.clone().multiply(m));
      });
      lips.push(base.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...LIP), new THREE.Quaternion(), new THREE.Vector3(0.36, 0.36, 3.7))));
      for (let k = 0; k < 5; k++) {
        const z = -1.5 + k * 0.75;
        const q = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(0.55, 0.83, 0).normalize());
        teethM.push(base.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(LIP[0] + 0.2, LIP[1] + 0.3, z), q, new THREE.Vector3(1, 1, 1))));
      }
      // the bucket's mounting lugs onto the rims
      for (const z of [-1.95, 1.95]) links.push(base.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(-1.2, -0.6, z), new THREE.Quaternion(), new THREE.Vector3(1.0, 1.6, 0.35))));
      // spokes, two per bucket position on each side, from the hub to the rim
      for (const z of [-1.9, 1.9]) {
        const p: V3 = [2.0 * Math.cos(a + 0.1), 2.0 * Math.sin(a + 0.1), z * 1.35];
        const q: V3 = [7.8 * Math.cos(a), 7.8 * Math.sin(a), z];
        spokes.push(rodMatrix(p, q, 0.28));
      }
    }
    return { plates, lips, teethM, links, spokes };
  }, [N]);
  const toothGeo = useMemo(() => new THREE.ConeGeometry(0.17, 0.75, 8), []);
  // the soil heaped in each bucket, scaled by how full it is at its angle now
  const heaps: THREE.Matrix4[] = [];
  for (let i = 0; i < N; i++) {
    const k = fillAt(bucketAngle(i, angle));
    if (k < 0.04) continue;
    const a = (i * TAU) / N;
    const m = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(BAG.bucketR, 0, 0));
    m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(-0.2, 0.15 + 0.35 * k, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, i, 0.3)), new THREE.Vector3(1.0 * k, 1.05 * k, 1.55 * k)));
    heaps.push(m);
    // a full bucket reads full: a heap mounded over the lip end to end, with clods on top
    if (k > 0.3) {
      const b = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(BAG.bucketR, 0, 0));
      heaps.push(b.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0.05, 0.2 + 0.5 * k, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 0.4 * i, 0.15)), new THREE.Vector3(1.25 * k, 0.95 * k, 1.75 * k))));
      for (const z of [-1.1, 0, 1.1]) heaps.push(b.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0.3 + 0.15 * Math.sin(i + z), 0.95 * k + 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(i + z, z, 0.5)), new THREE.Vector3(0.55 * k, 0.45 * k, 0.55 * k))));
    }
  }
  const litMark = (idx: number, k: number) => {
    if (idx < 0 || k <= 0.02) return null;
    const a = (idx * TAU) / N;
    return (
      <group rotation-z={a} key={`lit${idx}`}>
        <mesh position={[BAG.bucketR - 0.05, -0.05, 0]} material={xray(TECH.amber, 0.6 + 1.6 * qz(k))} userData={{ noClip: true }}>
          <boxGeometry args={[2.9, 2.9, 3.9]} />
        </mesh>
        <mesh position={[BAG.bucketR + LIP[0], LIP[1], 0]} material={glow(TECH.amber, qz(k))}>
          <boxGeometry args={[0.22, 0.22, 3.9]} />
        </mesh>
      </group>
    );
  };
  return (
    <group {...g}>
      <group rotation-z={angle}>
        {/* rims, rings, spokes and the hub */}
        {[-1.95, 1.95].map((z) => <mesh key={z} geometry={rimGeo} position={[0, 0, z]} material={red} castShadow receiveShadow />)}
        {[-2.15, 2.15].map((z) => <mesh key={`r${z}`} geometry={ringGeo} position={[0, 0, z]} material={wheelLit > 0.05 ? glow(TECH.amber, qz(wheelLit)) : red} castShadow />)}
        <Inst geo={unitCyl} material={red} at={fixed.spokes} />
        <mesh rotation-x={Math.PI / 2} material={dark} castShadow><cylinderGeometry args={[2.0, 2.0, 5.4, 40]} /></mesh>
        {[-2.75, 2.75].map((z) => <mesh key={`f${z}`} position={[0, 0, z]} rotation-x={Math.PI / 2} material={steelM} castShadow><cylinderGeometry args={[2.5, 2.5, 0.25, 40]} /></mesh>)}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * TAU) / 12;
          return <mesh key={`b${i}`} position={[2.2 * Math.cos(a), 2.2 * Math.sin(a), 2.92]} rotation-x={Math.PI / 2} material={steelM}><cylinderGeometry args={[0.13, 0.13, 0.15, 8]} /></mesh>;
        })}
        {/* the buckets */}
        {fixed.plates.map((at, j) => <Inst key={j} geo={unitBox} material={j < 3 ? steelM : red} at={at} />)}
        <Inst geo={unitBox} material={steel("#55595f")} at={fixed.lips} />
        <Inst geo={unitBox} material={red} at={fixed.links} />
        <Inst geo={toothGeo} material={toothM} at={fixed.teethM} />
        <Inst geo={LUMP} material={soil} at={heaps} />
        {glowBuckets > 0.02 && Array.from({ length: N }, (_, i) => (
          <group key={`g${i}`} rotation-z={(i * TAU) / N}>
            <mesh position={[BAG.bucketR + LIP[0], LIP[1], 0]} material={glow(TECH.amber, qz(glowBuckets))}><boxGeometry args={[0.2, 0.2, 3.8]} /></mesh>
          </group>
        ))}
        {Array.from({ length: Math.min(N, Math.max(0, Math.floor(litCount))) }, (_, i) => (
          <group key={`c${i}`} rotation-z={(i * TAU) / N}>
            <mesh position={[BAG.bucketR + LIP[0], LIP[1], 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.26, 0.26, 3.9]} /></mesh>
            <mesh position={[BAG.bucketR - 0.05, -0.05, 0]} material={xray(TECH.amber, 0.9)} userData={{ noClip: true }}><boxGeometry args={[2.9, 2.9, 3.9]} /></mesh>
          </group>
        ))}
        {litMark(lit, litK)}
        {lit2 !== lit && litMark(lit2, litK)}
      </group>
    </group>
  );
};

// ---- the conveyor belt ---------------------------------------------------------------------------------------------

export type BeltProps = {
  path: V3[];
  width?: number;
  travel?: number;
  /** metres from the start the soil has reached (default all) */
  front?: number;
  gap?: number;
  heap?: number;
  seed?: number;
  lit?: number;
  frame?: boolean;
  /** stands down to the ground every n metres (0 none) */
  stands?: number;
};

function pathInfo(path: V3[]) {
  const segs = path.slice(1).map((q, i) => {
    const p = path[i]!;
    const d = sub(q, p);
    return { p, q, l: len(d), dir: unit(d) };
  });
  const L = segs.reduce((a, s) => a + s.l, 0);
  const at = (s: number): { pos: V3; dir: V3 } => {
    let r = Math.max(0, Math.min(L, s));
    for (const sg of segs) {
      if (r <= sg.l) return { pos: addv(sg.p, mulv(sg.dir, r)), dir: sg.dir };
      r -= sg.l;
    }
    const last = segs[segs.length - 1]!;
    return { pos: last.q, dir: last.dir };
  };
  return { segs, L, at };
}

function basis(dir: V3): { side: V3; n: V3 } {
  const side = unit(cross(dir, [0, 1, 0]));
  const n = unit(cross(side, dir));
  return { side, n };
}

/** A conveyor along `path` (metres): belt, rollers, frame, moving cleats and heaps of soil. */
export const Belt: React.FC<BeltProps> = ({ path, width = 2.2, travel = 0, front = Infinity, gap = 2.6, heap = 0.75, seed = 1, lit = 0, frame = true, stands = 0 }) => {
  const info = useMemo(() => pathInfo(path), [path]);
  const rub = lit > 0.05 ? mat("rubber", "#2a2522", { emissive: TECH.amber, emissiveIntensity: qz(lit) * 0.6 }) : rubber("#1f2023");
  const steelM = steel("#7b8087");
  const grey = paintedMetal(BAGC.grey);
  const soil = mat("clay", BAGC.soil, { roughness: 1 });
  const fixed = useMemo(() => {
    const belt: THREE.Matrix4[] = [];
    const rollers: THREE.Matrix4[] = [];
    const rails: THREE.Matrix4[] = [];
    const legs: THREE.Matrix4[] = [];
    for (const sg of info.segs) {
      const { side, n } = basis(sg.dir);
      const mid = addv(sg.p, mulv(sg.dir, sg.l / 2));
      belt.push(new THREE.Matrix4().makeBasis(new THREE.Vector3(...sg.dir), new THREE.Vector3(...n), new THREE.Vector3(...side)).setPosition(...mid).multiply(new THREE.Matrix4().makeScale(sg.l, 0.1, width)));
      if (frame) for (const s of [-1, 1]) {
        const off = addv(mulv(side, s * (width / 2 + 0.2)), mulv(n, -0.45));
        rails.push(rodMatrix(addv(sg.p, off), addv(sg.q, off), 0.12));
      }
    }
    for (let s = 0.6; s < info.L; s += 1.5) {
      const { pos, dir } = info.at(s);
      const { side, n } = basis(dir);
      const c = addv(pos, mulv(n, -0.2));
      rollers.push(rodMatrix(addv(c, mulv(side, -width / 2)), addv(c, mulv(side, width / 2)), 0.16));
    }
    if (stands > 0) for (let s = 1; s < info.L; s += stands) {
      const { pos, dir } = info.at(s);
      const { side } = basis(dir);
      for (const k of [-1, 1]) {
        const top = addv(addv(pos, [0, -0.5, 0]), mulv(side, k * (width / 2 + 0.2)));
        if (top[1] > 0.3) legs.push(rodMatrix(top, [top[0], 0, top[2]], 0.1));
      }
    }
    return { belt, rollers, rails, legs };
  }, [info, width, frame, stands]);
  // cleats and heaps travel with the belt
  const cleats: THREE.Matrix4[] = [];
  for (let s = travel % 2.2; s < info.L; s += 2.2) {
    const { pos, dir } = info.at(s);
    const { side, n } = basis(dir);
    cleats.push(new THREE.Matrix4().makeBasis(new THREE.Vector3(...dir), new THREE.Vector3(...n), new THREE.Vector3(...side)).setPosition(...addv(pos, mulv(n, 0.06))).multiply(new THREE.Matrix4().makeScale(0.12, 0.05, width * 0.86)));
  }
  const heaps: THREE.Matrix4[] = [];
  const count = Math.ceil(info.L / gap) + 1;
  const base = travel - Math.floor(travel / gap) * gap;
  const lap = Math.floor(travel / gap);
  for (let i = 0; i < count; i++) {
    const s = base + i * gap;
    if (s > info.L || s > front) continue;
    const id = i - lap;
    const r = hash(id * 1.7 + seed, seed * 3.1);
    const { pos, dir } = info.at(s);
    const { side, n } = basis(dir);
    const k = heap * (0.75 + 0.5 * r);
    const at = addv(addv(pos, mulv(n, 0.22 * k + 0.05)), mulv(side, (r - 0.5) * 0.4));
    heaps.push(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(r, id * 0.7, 0.2)), new THREE.Vector3(0.75 * k, 0.42 * k, 0.7 * k)));
  }
  return (
    <group>
      <Inst geo={unitBox} material={rub} at={fixed.belt} />
      <Inst geo={unitCyl} material={steelM} at={fixed.rollers} />
      <Inst geo={unitCyl} material={grey} at={fixed.rails} />
      <Inst geo={unitCyl} material={grey} at={fixed.legs} />
      <Inst geo={unitBox} material={rubber("#34353a")} at={cleats} shadow={false} />
      <Inst geo={LUMP2} material={soil} at={heaps} />
    </group>
  );
};

/** The boom belt's path (upper body frame, metres): from the wheel's chute up the boom into the machine house. */
export const BOOM_BELT: V3[] = [
  baggerPoint("beltStart"),
  baggerPoint("boomBase"),
  [3, 22.6, 0],
];
/** The discharge belt (lower frame): from the centre chute to the end over the bench conveyor. */
export const DISCHARGE_BELT: V3[] = [
  [BAG.dBase[0], BAG.dBase[1] + 1.6, BAG.dBase[2]],
  [BAG.dTip[0], BAG.dTip[1] + 1.6, BAG.dTip[2]],
];

// ---- crawlers ------------------------------------------------------------------------------------------------------

/** A crawler plate's pose at arc length s round a track (track frame: centre at origin, along x). */
function trackAt(s: number): { x: number; y: number; a: number } {
  const Lh = BAG.trackHalf, r = BAG.trackR;
  const straight = 2 * Lh, arc = Math.PI * r;
  const L = 2 * straight + 2 * arc;
  let u = ((s % L) + L) % L;
  if (u < straight) return { x: -Lh + u, y: r, a: 0 };
  u -= straight;
  if (u < arc) { const t = u / r; return { x: Lh + r * Math.sin(t), y: r * Math.cos(t), a: -t }; }
  u -= arc;
  if (u < straight) return { x: Lh - u, y: -r, a: -Math.PI };
  u -= straight;
  const t = u / r;
  return { x: -Lh - r * Math.sin(t), y: -r * Math.cos(t), a: -Math.PI - t };
}
const TRACK_L = 4 * BAG.trackHalf + TAU * BAG.trackR;
const PLATES = Math.round(TRACK_L / 0.82);

/** The tracks' positions (lower frame): four per crawler group. */
export const TRACKS: V3[] = BAG.groups.flatMap((g) => [[-6.2, 0, -2.25], [-6.2, 0, 2.25], [6.2, 0, -2.25], [6.2, 0, 2.25]].map((o) => [g[0] + o[0]!, BAG.trackR + 0.25, g[2] + o[2]!] as V3));

const Crawlers: React.FC<{ roll: number; lit: number }> = ({ roll, lit }) => {
  const plateM = steel("#4a4d52");
  const frameM = paintedMetal(BAGC.grey);
  const dark = paintedMetal(BAGC.dark);
  const plates: THREE.Matrix4[] = [];
  const pitch = TRACK_L / PLATES;
  // the bottom run stays on the ground as the machine moves: plates run backwards relative to the frame
  for (const tp of TRACKS) for (let i = 0; i < PLATES; i++) {
    const p = trackAt(i * pitch - roll);
    plates.push(new THREE.Matrix4().compose(new THREE.Vector3(tp[0] + p.x, tp[1] + p.y, tp[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, p.a)), new THREE.Vector3(0.74, 0.3, BAG.trackW)));
  }
  const spin = -roll / BAG.trackR;
  return (
    <group>
      <Inst geo={unitBox} material={lit > 0.05 ? mat("brushed", "#5a5d62", { emissive: TECH.amber, emissiveIntensity: qz(lit) * 0.8 }) : plateM} at={plates} />
      {TRACKS.map((tp, i) => (
        <group key={i} position={tp}>
          {/* the frame between the wheels, the sprocket and idler at the ends, rollers */}
          <BB args={[2 * BAG.trackHalf, 2.0, BAG.trackW - 0.6]} position={[0, 0, 0]} material={frameM} radius={0.2} />
          {[-BAG.trackHalf, BAG.trackHalf].map((x) => (
            <group key={x} position={[x, 0, 0]} rotation-z={spin}>
              <mesh rotation-x={Math.PI / 2} material={dark} castShadow><cylinderGeometry args={[BAG.trackR - 0.12, BAG.trackR - 0.12, BAG.trackW - 0.4, 24]} /></mesh>
              {[0, 1, 2].map((k) => <mesh key={k} rotation-z={(k * Math.PI) / 3} position={[0, 0, BAG.trackW / 2 - 0.15]} material={frameM}><boxGeometry args={[2.6, 0.25, 0.1]} /></mesh>)}
            </group>
          ))}
          {[-3, -1, 1, 3].map((x) => <mesh key={`r${x}`} position={[x, -BAG.trackR + 0.35, 0]} rotation-x={Math.PI / 2} rotation-y={spin} material={dark}><cylinderGeometry args={[0.32, 0.32, BAG.trackW - 0.7, 12]} /></mesh>)}
        </group>
      ))}
      {/* each group's beam and its pivot column up to the substructure */}
      {BAG.groups.map((g, i) => (
        <group key={`g${i}`} position={g}>
          <BB args={[16, 1.6, 7]} position={[0, 4.1, 0]} material={frameM} radius={0.3} />
          <mesh position={[0, 5.6, 0]} material={dark} castShadow><cylinderGeometry args={[1.6, 2.0, 2.2, 20]} /></mesh>
          <Rod p={[0, 6.2, 0]} q={[-g[0] * 0.55, 7.2, -g[2] * 0.55]} r={0.9} material={frameM} />
        </group>
      ))}
    </group>
  );
};

// ---- the machine ---------------------------------------------------------------------------------------------------

function boardTexture(text: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 220;
  const x = c.getContext("2d")!;
  x.fillStyle = BAGC.white; x.fillRect(0, 0, 1024, 220);
  x.fillStyle = BAGC.red; x.fillRect(0, 0, 1024, 26); x.fillRect(0, 194, 1024, 26);
  x.fillStyle = "#23262b";
  x.font = "800 150px Poppins, Arial, sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(text, 512, 116);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export type BaggerProps = Group & {
  slew?: number;
  wheel?: number;
  travel?: number;
  front?: number;
  dTravel?: number;
  roll?: number;
  casing?: number;
  stream?: number;
  /** the falling soil's lump size (m) and count (a close or high camera reads 0.9 and 60) */
  streamSize?: number;
  streamN?: number;
  fillAt?: (theta: number) => number;
  lit?: number;
  lit2?: number;
  litK?: number;
  glowBuckets?: number;
  teeth?: number;
  wheelLit?: number;
  beltLit?: number;
  tracksLit?: number;
  cabLit?: number;
  t?: number;
  board?: string;
  /** leave the discharge boom out */
  noDischarge?: boolean;
  /** leave the cab's shell out (a camera inside CabRoom) */
  noCab?: boolean;
  litCount?: number;
  /** frames of the words the line says about the machine: its teeth flash and its wheel's rims glow on each */
  hit?: number[];
  f?: number;
};

export const Bagger: React.FC<BaggerProps> = ({
  slew = 0, wheel = 0, travel = 0, front, dTravel, roll = 0, casing = 1, stream = 0, streamSize = 0.45, streamN = 34, fillAt, lit = -1, lit2 = -1, litK = 1, glowBuckets = 0, teeth = 0,
  wheelLit = 0, beltLit = 0, tracksLit = 0, cabLit = 0, t = 0, board = "BAGGER", noDischarge = false, noCab = false, litCount = 0, hit, f = 0, ...g
}) => {
  const hk = hitAt(f, hit);
  const white = paintedMetal(BAGC.white);
  const grey = paintedMetal(BAGC.grey);
  const red = paintedMetal(BAGC.red);
  const dark = paintedMetal(BAGC.dark);
  const cable = steel("#3d4046");
  const B0 = BAG.boomBase, B1 = BAG.boomTip;
  const boomL = len(sub(B1, B0));
  const boomPitch = Math.atan2(B1[1] - B0[1], B1[0] - B0[0]);
  const cwL = len(sub(BAG.cwTip, BAG.cwBase));
  const cwPitch = Math.atan2(BAG.cwTip[1] - BAG.cwBase[1], BAG.cwTip[0] - BAG.cwBase[0]);
  const dL = len(sub(BAG.dTip, BAG.dBase));
  const dDir = unit(sub(BAG.dTip, BAG.dBase));
  const boomRods = useMemo(() => trussRods(boomL, BAG.boomHalf, BAG.boomHalf, 5, 0.16, 0.32), [boomL]);
  const cwRods = useMemo(() => trussRods(cwL, 2, 2, 5, 0.15, 0.3), [cwL]);
  const towerRods = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const feet: V3[] = [[9, 14, 5], [9, 14, -5], [-11, 14, 5], [-11, 14, -5]];
    const head: V3[] = [[0.5, BAG.tower[1], 1.6], [0.5, BAG.tower[1], -1.6], [-2.5, BAG.tower[1], 1.6], [-2.5, BAG.tower[1], -1.6]];
    feet.forEach((f, i) => out.push(rodMatrix(f, head[i]!, 0.55)));
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      const p = feet.map((f, i) => addv(f, mulv(sub(head[i]!, f), u)));
      out.push(rodMatrix(p[0]!, p[1]!, 0.22), rodMatrix(p[2]!, p[3]!, 0.22), rodMatrix(p[0]!, p[2]!, 0.22), rodMatrix(p[1]!, p[3]!, 0.22));
      const q = feet.map((f, i) => addv(f, mulv(sub(head[i]!, f), (k - 1) / 8)));
      out.push(rodMatrix(q[0]!, p[2]!, 0.16), rodMatrix(q[1]!, p[3]!, 0.16));
    }
    return out;
  }, []);
  const rails = useMemo(() => {
    // walkway handrail posts along the boom's -z side and the counterweight boom
    const out: THREE.Matrix4[] = [];
    for (let x = 1; x < boomL - 2; x += 2.5) out.push(rodMatrix([x, BAG.boomHalf + 0.1, -BAG.boomHalf - 1.4], [x, BAG.boomHalf + 1.2, -BAG.boomHalf - 1.4], 0.05));
    return out;
  }, [boomL]);
  const dRods = useMemo(() => trussRods(dL, 1.3, 1.5, 4, 0.12, 0.24), [dL]);
  const ringTeeth = useMemo(() => Array.from({ length: 96 }, (_, i) => {
    const a = (i * TAU) / 96;
    return new THREE.Matrix4().compose(new THREE.Vector3(11.5 * Math.cos(a), 10.6, 11.5 * Math.sin(a)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, 0)), new THREE.Vector3(0.5, 0.5, 0.35));
  }), []);
  const tex = useMemo(() => boardTexture(board), [board]);
  const boardM = useMemo(() => (tex ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.2 }) : white), [tex, white]);
  const casingM = casing > 0.98 ? white : xray("#bfe6ff", 0.25 + 0.75 * qz(casing));
  const H = BAG.hub;
  const beltTop = baggerPoint("beltStart");
  const chute = baggerPoint("chute");
  const tipBucket = baggerPoint("tip");
  return (
    <group {...g}>
      {/* ---- lower: crawlers, substructure, slewing ring, discharge boom ---- */}
      <Crawlers roll={roll} lit={tracksLit} />
      <mesh position={[0, 8.6, 0]} material={grey} castShadow receiveShadow><cylinderGeometry args={[12.5, 14, 3.6, 8]} /></mesh>
      <mesh position={[0, 10.6, 0]} material={dark} castShadow><cylinderGeometry args={[11.4, 11.4, 0.6, 64]} /></mesh>
      <Inst geo={unitBox} material={steel("#5c6067")} at={ringTeeth} />
      {!noDischarge && (
        <group>
          <group position={BAG.dBase} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...dDir))}>
            <Inst geo={unitCyl} material={white} at={dRods} />
          </group>
          <Belt path={DISCHARGE_BELT} width={2.0} travel={dTravel ?? travel} seed={7} />
          {/* its far end on a support with its own little crawler, a drop chute onto the bench conveyor */}
          <Rod p={[BAG.dTip[0], BAG.dTip[1] - 1, BAG.dTip[2]]} q={[BAG.dTip[0] - 2, 2.2, BAG.dTip[2] + 1]} r={0.5} material={white} />
          <Rod p={[BAG.dTip[0], BAG.dTip[1] - 1, BAG.dTip[2]]} q={[BAG.dTip[0] + 2, 2.2, BAG.dTip[2] + 1]} r={0.5} material={white} />
          <BB args={[7, 1.8, 3]} position={[BAG.dTip[0], 1.1, BAG.dTip[2] + 1]} material={dark} radius={0.3} />
          <mesh position={[BAG.dTip[0], BAG.dTip[1] - 2.5, BAG.dTip[2] - 1.5]} material={grey} castShadow><cylinderGeometry args={[1.4, 0.8, 3, 12, 1, true]} /></mesh>
        </group>
      )}
      {/* ---- upper: everything that slews ---- */}
      <group rotation-y={slew}>
        <BB args={[34, 3, 17]} position={[0, 12.6, 0]} material={white} radius={0.4} />
        <BB args={[34.2, 0.5, 17.2]} position={[0, 14.0, 0]} material={red} radius={0.15} />
        {/* the machine house: winches, drives; louvres and a window strip */}
        <BB args={[19, 7.5, 12.5]} position={[-4, 17.9, 0]} material={white} radius={0.35} />
        <BB args={[16, 1.0, 0.12]} position={[-4, 19.5, 6.3]} material={glow("#ffd59a", 0.55)} radius={0.04} cast={false} />
        {Array.from({ length: 7 }, (_, i) => <BB key={i} args={[1.6, 2.6, 0.12]} position={[-12 + i * 2.4, 16.2, 6.3]} material={grey} radius={0.04} />)}
        <BB args={[19.4, 0.5, 12.9]} position={[-4, 21.8, 0]} material={red} radius={0.12} />
        {/* the tower and its head pulley */}
        <Inst geo={unitCyl} material={white} at={towerRods} />
        <BB args={[5, 3, 5]} position={[BAG.tower[0] - 1, BAG.tower[1] + 0.5, 0]} material={red} radius={0.3} />
        <mesh position={[BAG.tower[0] - 1, BAG.tower[1] + 2.4, 0]} rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[1.4, 1.4, 3.2, 24]} /></mesh>
        {/* stays from the tower head to the boom and the counterweight boom */}
        {[-1.2, 1.2].map((z) => (
          <group key={z}>
            <Rod p={[BAG.tower[0], BAG.tower[1], z]} q={[B1[0] - 4, B1[1] + BAG.boomHalf, z * 1.6]} r={0.2} material={cable} />
            <Rod p={[BAG.tower[0], BAG.tower[1], z]} q={addv(addv(B0, mulv(sub(B1, B0), 0.55)), [0, BAG.boomHalf, z * 1.6])} r={0.2} material={cable} />
            <Rod p={[BAG.tower[0] - 2, BAG.tower[1], z]} q={[BAG.cwTip[0] + 2, BAG.cwTip[1] + 2, z * 1.4]} r={0.24} material={cable} />
          </group>
        ))}
        {/* the cutting boom: a lattice box with the belt on top under its hood, a walkway with a handrail */}
        <group position={B0} rotation-z={boomPitch}>
          <Inst geo={unitCyl} material={white} at={boomRods} />
          <Inst geo={unitCyl} material={steel("#8c9096")} at={rails} />
          <Rod p={[1, BAG.boomHalf + 1.2, -BAG.boomHalf - 1.4]} q={[boomL - 2, BAG.boomHalf + 1.2, -BAG.boomHalf - 1.4]} r={0.07} material={steel("#8c9096")} />
          <BB args={[boomL - 2, 0.15, 1.3]} position={[boomL / 2, BAG.boomHalf + 0.05, -BAG.boomHalf - 0.9]} material={grey} radius={0.03} />
          {/* the hood over the belt: an arched casing; `casing` turns it to glass */}
          <mesh position={[boomL / 2 - 1.5, BAG.boomHalf + 0.55, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 1]} material={casingM} castShadow={casing > 0.98} userData={{ noClip: true }}>
            <cylinderGeometry args={[1.55, 1.55, boomL - 5, 28, 1, true, Math.PI, Math.PI]} />
          </mesh>
          {/* the pivot bearings */}
          {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * (BAG.boomHalf + 0.4)]} rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[1.5, 1.5, 0.8, 24]} /></mesh>)}
          {/* the name board on the wheel's side */}
          <mesh position={[23.5, 0, BAG.boomHalf + 0.32]} material={boardM}><planeGeometry args={[17, 3.6]} /></mesh>
          <BB args={[17.6, 4.2, 0.2]} position={[23.5, 0, BAG.boomHalf + 0.18]} material={dark} radius={0.06} />
        </group>
        <Belt path={BOOM_BELT} width={2.1} travel={travel} front={front} lit={beltLit} seed={3} frame={false} />
        {/* the wheel's gearbox and drive on the boom's tip, the axle out to the hub */}
        <BB args={[6, 5, 2.6]} position={[H[0] - 1.5, H[1] + 0.5, 1.4]} material={red} radius={0.3} />
        <mesh position={[H[0], H[1], 2.4]} rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[1.1, 1.1, 2.6, 24]} /></mesh>
        <BB args={[4.4, 3, 3.6]} position={[H[0] - 6, H[1] + 2.6, 1.4]} material={grey} radius={0.3} />
        {/* the chute from the top of the wheel onto the belt */}
        <mesh position={chute} rotation={[0.55, 0, 0.2]} material={steel("#6c7077")} castShadow><boxGeometry args={[3.8, 0.18, 3.6]} /></mesh>
        <BucketWheel position={H} angle={wheel} fillAt={fillAt} lit={lit} lit2={lit2} litK={litK} glowBuckets={glowBuckets} litCount={litCount} teeth={Math.max(teeth, hk)} wheelLit={Math.max(wheelLit, 0.6 * hk)} />
        <SoilStream from={[tipBucket[0] + 0.5, tipBucket[1] - 0.6, tipBucket[2]]} to={[beltTop[0] - 1, beltTop[1] + 0.3, 0.2]} t={t} k={stream} size={streamSize} n={streamN} />
        {/* the counterweight boom and its weight */}
        <group position={BAG.cwBase} rotation-z={cwPitch}>
          <Inst geo={unitCyl} material={white} at={cwRods} />
        </group>
        <mesh position={[BAG.cwTip[0] - 3, BAG.cwTip[1] - 4, 0]} material={concrete("#8e8a82")} castShadow receiveShadow><BevelGeometry args={[11, 10, 10]} radius={0.4} /></mesh>
        <BB args={[11.2, 0.6, 10.2]} position={[BAG.cwTip[0] - 3, BAG.cwTip[1] + 1.2, 0]} material={red} radius={0.12} />
        {/* the operator's cab under the boom: glass front over the face */}
        {!noCab && <group position={BAG.cab}>
          <BB args={[4.6, 3.4, 3.6]} material={white} radius={0.25} />
          <mesh position={[2.33, 0.2, 0]} rotation-y={Math.PI / 2} material={cabLit > 0.05 ? glow("#ffd9a0", 0.4 + 0.5 * qz(cabLit)) : glass("#8fc0dd", { opacity: 0.55 })}><planeGeometry args={[3.2, 2.2]} /></mesh>
          <mesh position={[0, 0.2, 1.82]} material={cabLit > 0.05 ? glow("#ffd9a0", 0.3 + 0.4 * qz(cabLit)) : glass("#8fc0dd", { opacity: 0.55 })}><planeGeometry args={[3.6, 2.0]} /></mesh>
          <BB args={[4.8, 0.3, 3.8]} position={[0, -1.75, 0]} material={red} radius={0.08} />
          <Rod p={[0, 1.7, 0]} q={[0, 4.8, -2]} r={0.25} material={grey} />
        </group>}
      </group>
    </group>
  );
};

// ---- falling soil --------------------------------------------------------------------------------------------------

/** Chunks of soil falling from `from` to `to` in a curving stream (looping), `k` 0..1 how thick. `t` frames. */
export const SoilStream: React.FC<{ from: V3; to: V3; t: number; k: number; n?: number; size?: number; seed?: number }> = ({ from, to, t, k, n = 34, size = 0.45, seed = 1 }) => {
  if (k <= 0.02) return null;
  const at: THREE.Matrix4[] = [];
  const shown = Math.round(n * c01(k));
  for (let i = 0; i < shown; i++) {
    const r = hash(i * 3.3 + seed, seed);
    const u = ((i / n + t * 0.045 + r * 0.05) % 1 + 1) % 1;
    const e = u * u;
    const p: V3 = [from[0] + (to[0] - from[0]) * u + (r - 0.5) * 0.8, from[1] + (to[1] - from[1]) * e, from[2] + (to[2] - from[2]) * u + (hash(i, 9) - 0.5) * 0.9];
    const s = size * (0.5 + r) * (u < 0.1 ? u * 10 : 1);
    at.push(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(u * 6 + i, i, u * 4)), new THREE.Vector3(s, s * 0.8, s)));
  }
  return <Inst geo={LUMP2} material={mat("clay", BAGC.soil, { roughness: 1 })} at={at} shadow={false} />;
};

/** Chunks kicked up at `at` `t` frames ago (ballistic, settling, then gone after ~1.6 s); `dir` the push. */
export const SoilBurst: React.FC<{ at: V3; t: number; n?: number; size?: number; dir?: V3; seed?: number; spread?: number }> = ({ at, t, n = 26, size = 0.4, dir = [-1, 1.4, 0], seed = 1, spread = 1 }) => {
  if (t < 0 || t > 50) return null;
  const s = t / 30;
  const out: THREE.Matrix4[] = [];
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed, 1.3), b = hash(i * 2.1, seed + 2), c = hash(i * 0.7, seed + 5);
    const v: V3 = [(dir[0] + (a - 0.5) * 2 * spread) * 4, (dir[1] + b * spread) * 4, (dir[2] + (c - 0.5) * 2 * spread) * 4];
    const y = at[1] + v[1] * s - 4.9 * s * s;
    const sc = size * (0.4 + a) * (1 - c01((t - 36) / 14));
    out.push(new THREE.Matrix4().compose(new THREE.Vector3(at[0] + v[0] * s, Math.max(at[1] - 2, y), at[2] + v[2] * s), new THREE.Quaternion().setFromEuler(new THREE.Euler(s * 5 + i, i, s * 3)), new THREE.Vector3(sc, sc * 0.8, sc)));
  }
  return <Inst geo={LUMP2} material={mat("clay", "#7a5536", { roughness: 1 })} at={out} shadow={false} />;
};

// ---- the mine ------------------------------------------------------------------------------------------------------

export type Bite = { a0: number; a1: number; depth: number };

/** The terraced face's profile [radius, height] from the bench outward (metres). */
export const FACE_PROFILE: [number, number][] = [[83, -0.5], [85.5, 1], [88, 24], [118, 24.6], [122, 47], [152, 47.5], [157, 68], [230, 69], [700, 74]];

function terraceGeometry(a0: number, a1: number, profile: [number, number][], bite: Bite | null, seg = 140, sub = 5, taper = 0): THREE.BufferGeometry {
  // subdivide the profile
  const prof: [number, number, number][] = [];
  profile.forEach((p, i) => {
    if (i === 0) { prof.push([p[0], p[1], 0]); return; }
    const q = profile[i - 1]!;
    for (let k = 1; k <= sub; k++) prof.push([q[0] + (p[0] - q[0]) * (k / sub), q[1] + (p[1] - q[1]) * (k / sub), i]);
  });
  const rows = prof.length, cols = seg + 1;
  const pos = new Float32Array(rows * cols * 3), col = new Float32Array(rows * cols * 3);
  const cSand = new THREE.Color(BAGC.sand), cSoil = new THREE.Color(BAGC.soil), cLig = new THREE.Color(BAGC.lignite), cClay = new THREE.Color("#8f8274"), cFresh = new THREE.Color(BAGC.soilDark);
  const tmp = new THREE.Color();
  for (let j = 0; j < cols; j++) {
    const a = a0 + ((a1 - a0) * j) / seg;
    const w = bite ? smooth(bite.a0 - 0.03, bite.a0 + 0.015, a) * (1 - smooth(bite.a1 - 0.015, bite.a1 + 0.03, a)) : 0;
    for (let i = 0; i < rows; i++) {
      const [r0, y, segI] = prof[i]!;
      const face = segI === 2 || segI === 4 || segI === 6 || segI === 1;
      const nz = fbm(a * 60, y * 0.18);
      let r = r0 + (face ? (nz - 0.5) * 3.2 : (nz - 0.5) * 0.6);
      const tk = taper > 0 ? Math.min(smooth(a0, a0 + taper, a), 1 - smooth(a1 - taper, a1, a)) : 1;
      const yy = (y + (face ? 0 : (nz - 0.5) * 0.7)) * (0.04 + 0.96 * tk);
      const low = segI <= 2 || (segI === 3 && i === sub * 2 + 1);
      if (w > 0 && low && y > -0.4) r += bite!.depth * w * (y < 24.5 ? 1 : 0.4);
      const x = r * Math.cos(a), z = r * Math.sin(a);
      const o = (i * cols + j) * 3;
      pos[o] = x; pos[o + 1] = yy; pos[o + 2] = z;
      // strata: sand on top, clay bands, a dark lignite seam low on the first face, fresh dark soil in the bite
      const band = Math.sin(yy * 0.9 + nz * 2.5);
      if (!face) tmp.copy(cSoil).lerp(cSand, 0.5 + 0.3 * nz);
      else if (yy < 9 && yy > 2.5) tmp.copy(cLig).lerp(cSoil, 0.25 * nz);
      else if (band > 0.55) tmp.copy(cClay).lerp(cSand, 0.3 * nz);
      else tmp.copy(cSoil).lerp(cSand, 0.35 + 0.45 * nz);
      if (w > 0 && low) tmp.lerp(cFresh, 0.6 * w);
      tmp.multiplyScalar(0.85 + 0.3 * hash(i * 1.3, j * 0.7));
      col[o] = tmp.r; col[o + 1] = tmp.g; col[o + 2] = tmp.b;
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
    const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The cut end of a terraced face at angle `a`: a solid wall of strata from the bench up to the profile (so a face seen
 * end-on reads as a block of earth, not a sheet). Same noise as the face's edge column. */
function capGeometry(a: number, profile: [number, number][], sub = 5, rowsDown = 28): THREE.BufferGeometry {
  const prof: [number, number, number][] = [];
  profile.forEach((p, i) => {
    if (i === 0) { prof.push([p[0], p[1], 0]); return; }
    const q = profile[i - 1]!;
    for (let k = 1; k <= sub; k++) prof.push([q[0] + (p[0] - q[0]) * (k / sub), q[1] + (p[1] - q[1]) * (k / sub), i]);
  });
  const n = prof.length, R = rowsDown + 1;
  const pos = new Float32Array(n * R * 3), col = new Float32Array(n * R * 3);
  const cSand = new THREE.Color(BAGC.sand), cSoil = new THREE.Color(BAGC.soil), cLig = new THREE.Color(BAGC.lignite), cClay = new THREE.Color("#8f8274");
  const tmp = new THREE.Color();
  const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;   // the wall's normal (along the ring)
  prof.forEach(([r0, y, segI], i) => {
    const face = segI === 2 || segI === 4 || segI === 6 || segI === 1;
    const nz = fbm(a * 60, y * 0.18);
    const r = r0 + (face ? (nz - 0.5) * 3.2 : (nz - 0.5) * 0.6);
    const top = y + (face ? 0 : (nz - 0.5) * 0.7);
    for (let k = 0; k < R; k++) {
      const h = top + (-0.6 - top) * (k / rowsDown);
      // a rough, crumbly cut: pushed in and out along the wall's normal, more in the soft bands
      const rough = (fbm(r * 0.35, h * 0.45) - 0.5) * 2.2 + (fbm(r * 1.3, h * 1.6) - 0.5) * 0.7;
      const o = (i * R + k) * 3;
      pos[o] = r * ca + tx * rough; pos[o + 1] = h; pos[o + 2] = r * sa + tz * rough;
      // strata by height: sand on top, clay bands, the dark lignite seam low down
      const band = Math.sin(h * 0.9 + fbm(r * 0.08, h * 0.1) * 2.5);
      const w = fbm(r * 0.5, h * 0.8);
      if (h < 9 && h > 2.5) tmp.copy(cLig).lerp(cSoil, 0.2 + 0.3 * w);
      else if (band > 0.55) tmp.copy(cClay).lerp(cSand, 0.3 * w);
      else if (band < -0.6) tmp.copy(cSoil).lerp(cLig, 0.25);
      else tmp.copy(cSoil).lerp(cSand, 0.3 + 0.5 * w);
      tmp.multiplyScalar(0.78 + 0.22 * w + 0.12 * (rough / 3));
      col[o] = tmp.r; col[o + 1] = tmp.g; col[o + 2] = tmp.b;
    }
  });
  const idx: number[] = [];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < rowsDown; k++) {
    const a0 = i * R + k, b0 = a0 + 1, a1 = a0 + R, b1 = a1 + 1;
    idx.push(a0, b0, a1, a1, b0, b1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The terraced face, a ring segment round the origin (metres). `bite` cuts a fresh curved slice into the lowest face.
 * `cap` closes an end (or both) with a solid wall of strata, so the face seen end-on reads as a block of earth. */
export const MineFace: React.FC<Group & { a0?: number; a1?: number; bite?: Bite | null; profile?: [number, number][]; taper?: number; cap?: "a0" | "a1" | "both" }> = ({ a0 = -1.0, a1 = 1.0, bite = null, profile = FACE_PROFILE, taper = 0, cap, ...g }) => {
  const key = bite ? `${Math.round(bite.a0 * 200)}|${Math.round(bite.a1 * 200)}|${Math.round(bite.depth * 10)}` : "none";
  const geo = useMemo(() => terraceGeometry(a0, a1, profile, bite, 140, 5, taper), [a0, a1, profile, key, taper]); // eslint-disable-line react-hooks/exhaustive-deps
  const capA = useMemo(() => (cap === "a0" || cap === "both" ? capGeometry(a0, profile) : null), [cap, a0, profile]);
  const capB = useMemo(() => (cap === "a1" || cap === "both" ? capGeometry(a1, profile) : null), [cap, a1, profile]);
  const m = mat("clay", "#ffffff", { vertexColors: true, roughness: 0.97 });
  const mc = mat("clay", "#ffffff", { vertexColors: true, roughness: 0.97, side: THREE.DoubleSide });
  return (
    <group {...g}>
      <mesh geometry={geo} material={m} castShadow receiveShadow />
      {capA && <mesh geometry={capA} material={mc} castShadow receiveShadow />}
      {capB && <mesh geometry={capB} material={mc} castShadow receiveShadow />}
    </group>
  );
};

/** The bench the machine stands on (soil with crawler ruts) and the pit's far terraced slopes behind it, the rim. */
export const PitFloor: React.FC<Group & { size?: number }> = ({ size = 1400, ...g }) => {
  const geo = useMemo(() => {
    const pg = new THREE.PlaneGeometry(size, size, 240, 240);
    pg.rotateX(-Math.PI / 2);
    const p = pg.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const a = new THREE.Color("#8a6a48"), b = new THREE.Color("#b08a5e"), rut = new THREE.Color("#4e3826");
    const tmp = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const n = fbm(x * 0.05, z * 0.05);
      const ruts = Math.max(0, 1 - Math.abs(((z + 1.2) % 9 + 9) % 9 - 4.5) / 1.4) * smooth(-90, -20, x) * (Math.abs(z) < 30 ? 1 : 0);
      p.setY(i, (n - 0.5) * 0.5 - 0.15 * ruts);
      tmp.copy(a).lerp(b, n).lerp(rut, 0.45 * ruts).multiplyScalar(0.9 + 0.2 * hash(x, z));
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    pg.computeVertexNormals();
    return pg;
  }, [size]);
  const back: [number, number][] = useMemo(() => [[150, -0.5], [156, 22], [190, 22.5], [196, 46], [230, 46.5], [236, 70], [300, 71], [700, 74]], []);
  return (
    <group {...g}>
      <mesh geometry={geo} material={mat("clay", "#ffffff", { vertexColors: true, roughness: 1 })} receiveShadow />
      <MineFace a0={Math.PI * 0.62} a1={Math.PI * 1.45} profile={back} />
    </group>
  );
};

/** The bench conveyor: along the bench behind the machine (z = BAG.groundZ), then up the far slope to the rim. */
export const GROUND_BELT: V3[] = [[60, 2.6, BAG.groundZ], [-110, 2.6, BAG.groundZ], [-150, 2.6, BAG.groundZ - 20], [-205, 48, BAG.groundZ - 46], [-240, 72, BAG.groundZ - 62]];

// ---- an ordinary excavator ---------------------------------------------------------------------------------------

export const EXC = { boomL: 5.7, stickL: 2.9, foot: [0.9, 2.0, 0.35] as V3 };

/** A 20-tonne hydraulic excavator (metres), nose +x, tracks on y = 0. */
export const Excavator: React.FC<Group & { swing?: number; boom?: number; stick?: number; bucket?: number; load?: number; roll?: number; lit?: number; hit?: number[]; f?: number }> = ({
  swing = 0, boom = 0.5, stick = -1.6, bucket = -0.8, load = 0, roll = 0, lit: lit0 = 0, hit, f = 0, ...g
}) => {
  const lit = Math.max(lit0, 0.6 * hitAt(f, hit));
  const yel = lit > 0.05 ? mat("glossy", BAGC.yellow, { emissive: TECH.amber, emissiveIntensity: qz(lit) * 0.5 }) : paintedMetal(BAGC.yellow);
  const dark = paintedMetal("#2c2e32");
  const tr = rubber("#222326");
  const steelM = steel("#8a8e94");
  const spin = -roll / 0.4;
  return (
    <group {...g}>
      {[-1.1, 1.1].map((z) => (
        <group key={z} position={[0, 0.45, z]}>
          <BB args={[4.2, 0.9, 0.6]} material={tr} radius={0.3} />
          <BB args={[3.4, 0.5, 0.45]} position={[0, 0.05, 0]} material={dark} radius={0.1} />
          {[-1.7, 1.7].map((x) => <mesh key={x} position={[x, 0, 0.32]} rotation-z={spin} rotation-x={Math.PI / 2} material={steelM}><cylinderGeometry args={[0.33, 0.33, 0.08, 12]} /></mesh>)}
        </group>
      ))}
      <mesh position={[0, 1.05, 0]} material={dark}><cylinderGeometry args={[0.8, 0.8, 0.3, 24]} /></mesh>
      <group position={[0, 1.2, 0]} rotation-y={swing}>
        <BB args={[3.0, 1.0, 2.5]} position={[-0.4, 0.5, 0]} material={yel} radius={0.15} />
        <BB args={[1.0, 1.0, 2.4]} position={[-1.7, 0.55, 0]} material={dark} radius={0.25} />
        {/* the cab on the left with its glass */}
        <BB args={[1.0, 1.6, 0.95]} position={[0.55, 1.8, 0.7]} material={yel} radius={0.1} />
        <mesh position={[1.06, 1.85, 0.7]} rotation-y={Math.PI / 2} material={glass("#9fc8e0", { opacity: 0.5 })}><planeGeometry args={[0.85, 1.3]} /></mesh>
        <mesh position={[0.55, 1.85, 1.18]} material={glass("#9fc8e0", { opacity: 0.5 })}><planeGeometry args={[0.9, 1.2]} /></mesh>
        {/* boom, stick and bucket */}
        <group position={[EXC.foot[0], EXC.foot[1] - 1.2, -0.25]} rotation-z={boom}>
          <BB args={[EXC.boomL, 0.55, 0.45]} position={[EXC.boomL / 2, 0, 0]} material={yel} radius={0.12} />
          <Rod p={[0.4, -0.45, 0]} q={[EXC.boomL * 0.55, -0.35, 0]} r={0.11} material={steelM} />
          <group position={[EXC.boomL, 0, 0]} rotation-z={stick}>
            <BB args={[EXC.stickL, 0.42, 0.38]} position={[EXC.stickL / 2, 0, 0]} material={yel} radius={0.1} />
            <Rod p={[-0.4, 0.35, 0]} q={[EXC.stickL * 0.6, 0.3, 0]} r={0.09} material={steelM} />
            <group position={[EXC.stickL, 0, 0]} rotation-z={bucket}>
              <BB args={[0.12, 1.1, 1.0]} position={[0.1, -0.5, 0]} material={dark} radius={0.03} />
              <BB args={[0.9, 0.12, 1.0]} position={[0.55, -1.0, 0]} material={dark} radius={0.03} />
              {[-0.5, 0.5].map((z) => <BB key={z} args={[1.0, 1.1, 0.06]} position={[0.5, -0.5, z]} material={dark} radius={0.02} />)}
              {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[1.05, -1.0, -0.36 + i * 0.24]} rotation-z={-Math.PI / 2} material={steelM}><coneGeometry args={[0.06, 0.25, 6]} /></mesh>)}
              {load > 0.03 && <mesh geometry={LUMP} position={[0.5, -0.55, 0]} scale={[0.42 * load, 0.4 * load, 0.45 * load]} material={mat("clay", BAGC.soil, { roughness: 1 })} />}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// ---- people ------------------------------------------------------------------------------------------------------

const Bone: React.FC<{ p: V3; q: V3; r: number; r2?: number; material: THREE.Material }> = ({ p, q, r, r2, material }) => {
  const d = unit(sub(q, p));
  const l = len(sub(q, p));
  const quat = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(d[0], d[1], d[2]));
  return (
    <mesh position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} quaternion={quat} material={material} castShadow>
      <cylinderGeometry args={[r2 ?? r, r, Math.max(0.01, l), 14]} />
    </mesh>
  );
};

export type WorkerProps = Group & {
  coat?: string;
  trousers?: string;
  vest?: boolean;
  hat?: "hard" | "beanie" | "none";
  hatColor?: string;
  walk?: number;
  stride?: number;
  /** hand targets in the torso frame (before lean), [right, left] */
  hands?: [V3, V3];
  lean?: number;
  sit?: boolean;
  turn?: number;
  tone?: string;
};

/** A person about 1.75 m tall facing +z (metres): coat or work shirt, optional hi-vis vest, a hard hat or a beanie. */
export const Worker3D: React.FC<WorkerProps> = ({ coat = "#34465f", trousers = "#2a2f3a", vest = false, hat = "hard", hatColor = "#f2f0ea", walk = 0, stride = 0.24, hands, lean = 0, sit = false, turn = 0, tone = "#d2ad92", children, ...g }) => {
  const cloth = mat("clay", coat);
  const legM = mat("clay", trousers);
  const shoe = rubber("#1d1f24");
  const skin = mat("clay", tone);
  const sw = walk === 0 ? 0 : Math.sin(walk);
  const hipY = sit ? 0.5 : 0.88;
  const feet: V3[] = sit
    ? [[-0.12, 0.05, 0.5], [0.12, 0.05, 0.5]]
    : [[-0.1, 0.05 + Math.max(0, Math.cos(walk)) * (walk === 0 ? 0 : 0.07), stride * sw], [0.1, 0.05 + Math.max(0, -Math.cos(walk)) * (walk === 0 ? 0 : 0.07), -stride * sw]];
  const hipP: V3[] = [[-0.1, hipY, 0], [0.1, hipY, 0]];
  const legs = hipP.map((h, i) => ik(h, feet[i]!, 0.43, 0.42, sit ? [0, 1, 1] : [0, 0, 1]));
  const sh: V3[] = [[-0.21, 1.42 - 0.88, 0], [0.21, 1.42 - 0.88, 0]];
  const rest: [V3, V3] = [[-0.25 - 0.02 * sw, 0.84 - 0.88, 0.06 - 0.1 * sw], [0.25 + 0.02 * sw, 0.84 - 0.88, 0.06 + 0.1 * sw]];
  const tgt = hands ?? rest;
  const arms = sh.map((s, i) => ik(s, tgt[i]!, 0.3, 0.28, [i === 0 ? -0.5 : 0.5, -0.4, -0.7]));
  return (
    <group {...g}>
      {legs.map((l, i) => (
        <group key={i}>
          <Bone p={hipP[i]!} q={l.mid} r={0.06} r2={0.075} material={legM} />
          <Bone p={l.mid} q={l.end} r={0.05} r2={0.06} material={legM} />
          <BB args={[0.1, 0.07, 0.24]} radius={0.03} position={[l.end[0], l.end[1] - 0.01, l.end[2] + 0.05]} material={shoe} />
        </group>
      ))}
      <BB args={[0.32, 0.16, 0.2]} radius={0.06} position={[0, hipY + 0.04, 0]} material={legM} />
      <group position={[0, hipY, 0]} rotation-x={lean}>
        <mesh position={[0, 0.32, 0]} scale={[1, 1, 0.62]} material={cloth} castShadow><cylinderGeometry args={[0.21, 0.17, 0.5, 24]} /></mesh>
        {vest && <mesh position={[0, 0.33, 0]} scale={[1.05, 0.9, 0.66]} material={mat("clay", "#ecc419")} castShadow><cylinderGeometry args={[0.21, 0.17, 0.46, 24, 1, true]} /></mesh>}
        {vest && <mesh position={[0, 0.25, 0.12]} material={glow("#e8f0f4", 0.8)}><boxGeometry args={[0.34, 0.035, 0.01]} /></mesh>}
        {arms.map((a, i) => (
          <group key={i}>
            <Bone p={sh[i]!} q={a.mid} r={0.05} r2={0.06} material={cloth} />
            <Bone p={a.mid} q={a.end} r={0.042} r2={0.048} material={cloth} />
            <mesh position={a.end} material={skin} castShadow><sphereGeometry args={[0.048, 14, 10]} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.62, 0]} material={skin} castShadow><cylinderGeometry args={[0.045, 0.05, 0.12, 14]} /></mesh>
        <Bust3D position={[0, 0.76, 0.01]} scale={0.15} turn={turn} tone={tone} shirt={coat} body={false} blink="bagger-worker" />
        {hat === "hard" && (
          <group position={[0, 0.86, 0.0]} rotation-y={turn}>
            <mesh material={plasticHat(hatColor)} castShadow><sphereGeometry args={[0.135, 20, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
            <mesh position={[0, 0.005, 0.03]} material={plasticHat(hatColor)}><cylinderGeometry args={[0.16, 0.16, 0.015, 24]} /></mesh>
          </group>
        )}
        {hat === "beanie" && (
          <group position={[0, 0.85, 0]}>
            <mesh material={mat("clay", hatColor)} castShadow><sphereGeometry args={[0.13, 20, 12, 0, TAU, 0, Math.PI / 1.8]} /></mesh>
            <mesh position={[0, 0.14, 0]} material={mat("clay", hatColor)}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
          </group>
        )}
        {children}
      </group>
    </group>
  );
};
const plasticHat = (c: string) => mat("glossy", c);

// ---- the operator's cab inside ------------------------------------------------------------------------------------

/** The cab inside (metres; floor y = 0, windows toward +x, door on +z): two operators at joysticks before a console. */
export const CabRoom: React.FC<Group & { door?: number; t?: number; screens?: number; hands?: number; wallColor?: string; lamp?: number }> = ({ door = 0, t = 0, screens = 1, hands = 0, wallColor = "#d9d6cf", lamp = 2.2, ...g }) => {
  const wall = paintedMetal(wallColor);
  const dark = paintedMetal("#3a3e45");
  const seatM = mat("clay", "#22262c");
  const glassM = glass("#a9d2ea", { opacity: 0.22 });
  return (
    <group {...g}>
      <BB args={[4.4, 0.1, 3.4]} position={[0, -0.05, 0]} material={paintedMetal("#5b6068")} radius={0.02} />
      <BB args={[4.4, 0.1, 3.4]} position={[0, 2.65, 0]} material={wall} radius={0.02} />
      <BB args={[0.1, 2.7, 3.4]} position={[-2.2, 1.3, 0]} material={wall} radius={0.02} />
      <BB args={[4.4, 2.7, 0.1]} position={[0, 1.3, -1.7]} material={wall} radius={0.02} />
      {/* the front windows, sloped out over the face, mullions */}
      <mesh position={[2.15, 1.45, 0]} rotation={[0, -Math.PI / 2, -0.18]} material={glassM}><planeGeometry args={[3.3, 2.3]} /></mesh>
      {[-1.1, 0, 1.1].map((z) => <BB key={z} args={[0.08, 2.4, 0.08]} position={[2.12, 1.4, z]} rotation={[0, 0, 0.18]} material={dark} radius={0.02} />)}
      <BB args={[0.8, 0.9, 3.3]} position={[1.75, 0.45, 0]} material={dark} radius={0.06} />
      {/* the door on +z: wall either side, the leaf swinging out */}
      <BB args={[2.6, 2.7, 0.1]} position={[0.9, 1.3, 1.7]} material={wall} radius={0.02} />
      <group position={[-1.5, 0, 1.7]} rotation-y={-1.4 * c01(door)}>
        <BB args={[1.0, 2.2, 0.08]} position={[0.5, 1.1, 0]} material={paintedMetal(BAGC.red)} radius={0.02} />
        <mesh position={[0.5, 1.5, 0.05]} material={glassM}><planeGeometry args={[0.6, 0.6]} /></mesh>
      </group>
      {/* the console with its screens */}
      {[-0.8, 0.8].map((z, i) => (
        <group key={z}>
          <mesh position={[1.4, 1.15, z]} rotation-y={-Math.PI / 2} material={screen(i ? "#2fbf7a" : "#2a8bff", 0.4 + 0.4 * screens * (0.85 + 0.15 * Math.sin(t / 7 + i)))}><planeGeometry args={[0.7, 0.42]} /></mesh>
          {/* the seat and the operator at the joysticks */}
          <BB args={[0.55, 0.12, 0.55]} position={[0.2, 0.48, z]} material={seatM} radius={0.04} />
          <BB args={[0.12, 0.75, 0.55]} position={[-0.1, 0.9, z]} rotation={[0, 0, 0.12]} material={seatM} radius={0.04} />
          {[-0.33, 0.33].map((dz) => (
            <group key={dz} position={[0.55, 0.72, z + dz]}>
              <BB args={[0.35, 0.08, 0.12]} material={dark} radius={0.02} />
              <mesh position={[0.08, 0.1 + 0.02 * Math.sin(t / 9 + dz * 9 + i), 0]} rotation-z={-0.2 + 0.2 * hands * Math.sin(t / 11 + i + dz)} material={rubber("#15171a")}><cylinderGeometry args={[0.025, 0.03, 0.18, 10]} /></mesh>
            </group>
          ))}
          <Worker3D position={[0.08, 0, z]} rotation-y={Math.PI / 2} sit vest hat="none" coat={i ? "#3d4f6b" : "#4a3c34"} hands={[[-0.33, 0.25, 0.48], [0.33, 0.25, 0.48]]} turn={0.15 * Math.sin(t / 40 + i)} />
        </group>
      ))}
      {/* the crew board beside the door */}
      <BB args={[1.0, 0.7, 0.04]} position={BAG.cabBoard} material={paintedMetal("#2b3038")} radius={0.01} />
      <pointLight position={[0, 2.3, 0]} intensity={lamp} distance={6} color="#ffe7c4" />
    </group>
  );
};

// ---- a snowy driveway at dusk ---------------------------------------------------------------------------------------

/** A house front, a driveway with a cleared strip, snow banks, falling snow (metres). Driveway along z toward +z from the
 * garage at z = -6; `cleared` metres cleared from the garage; `porch` 0..1 the porch light. */
export const SnowYard: React.FC<Group & { t?: number; porch?: number; cleared?: number }> = ({ t = 0, porch = 0, cleared = 3, ...g }) => {
  const snow = mat("clay", "#eef3fa", { roughness: 0.9 });
  const siding = paintedMetal("#6f7f8e");
  const trim = paintedMetal("#eceae4");
  const flakes = useMemo(() => Array.from({ length: 220 }, (_, i) => [hash(i, 1) * 24 - 12, hash(i, 2) * 9, hash(i, 3) * 20 - 8, hash(i, 4)] as [number, number, number, number]), []);
  const flakeAt = flakes.map(([x, y, z, r]) => {
    const yy = ((y - t * (0.02 + 0.015 * r)) % 9 + 9) % 9;
    return new THREE.Matrix4().compose(new THREE.Vector3(x + 0.3 * Math.sin(t / 20 + r * 6), yy, z), new THREE.Quaternion(), new THREE.Vector3(0.025, 0.025, 0.025));
  });
  const pq = qz(porch, 20);
  const banks = useMemo(() => Array.from({ length: 16 }, (_, i) => new THREE.Matrix4().compose(new THREE.Vector3((i % 2 ? 2.4 : -2.4) + (hash(i, 5) - 0.5) * 0.4, 0.15, -5 + Math.floor(i / 2) * 1.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i, 0)), new THREE.Vector3(0.9, 0.45 + 0.2 * hash(i, 6), 0.9))), []);
  return (
    <group {...g}>
      {/* the yard under snow, the driveway (asphalt where cleared) */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={snow} receiveShadow><planeGeometry args={[60, 60]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -6 + cleared / 2]} material={mat("clay", "#2d3036", { roughness: 0.8 })} receiveShadow><planeGeometry args={[4, Math.max(0.01, cleared)]} /></mesh>
      <mesh position={[0, 0.07, -6 + cleared + (14 - cleared) / 2]} material={snow} receiveShadow castShadow><BevelGeometry args={[4, 0.14, Math.max(0.2, 14 - cleared)]} radius={0.05} /></mesh>
      <Inst geo={LUMP} material={snow} at={banks} />
      {/* the house: siding, roof with snow, the garage door, windows lit warm, the porch with its light */}
      <BB args={[14, 5.5, 0.4]} position={[2, 2.75, -6.5]} material={siding} radius={0.05} />
      <mesh position={[2, 6.3, -8]} rotation-x={0.55} material={paintedMetal("#3c3f45")} castShadow><boxGeometry args={[14.6, 0.2, 4]} /></mesh>
      <mesh position={[2, 6.45, -7.9]} rotation-x={0.55} material={snow}><boxGeometry args={[14.6, 0.18, 3.8]} /></mesh>
      <BB args={[3.4, 2.6, 0.1]} position={[0, 1.3, -6.28]} material={trim} radius={0.03} />
      {[0.5, 1.1, 1.7, 2.3].map((y) => <mesh key={y} position={[0, y, -6.22]} material={paintedMetal("#d8d6d0")}><boxGeometry args={[3.3, 0.04, 0.02]} /></mesh>)}
      {[5.5, 8].map((x) => (
        <group key={x} position={[x, 3.2, -6.27]}>
          <mesh material={glow("#ffc978", 0.7)}><planeGeometry args={[1.4, 1.2]} /></mesh>
          <mesh position={[0, 0, 0.02]} material={trim}><boxGeometry args={[1.5, 0.06, 0.04]} /></mesh>
        </group>
      ))}
      <BB args={[1.0, 2.2, 0.1]} position={[3.6, 1.1, -6.27]} material={paintedMetal("#7b2c24")} radius={0.02} />
      <mesh position={[3.0, 2.5, -6.15]} material={pq > 0.05 ? glow("#ffd08a", 0.5 + 0.5 * pq) : mat("glass", "#cfc8b8")}><sphereGeometry args={[0.12, 14, 10]} /></mesh>
      {pq > 0 && <pointLight position={[3.0, 2.5, -5.6]} intensity={9 * pq} distance={10} color="#ffc070" castShadow />}
      <Inst geo={unitBox} material={glow("#ffffff", 0.85)} at={flakeAt} shadow={false} />
    </group>
  );
};

/** A snow shovel from the hand at `grip` along to the other hand at `end` and on to its blade (metres). */
export const SnowShovel: React.FC<{ grip: V3; end: V3; load?: number; hit?: number[]; f?: number }> = ({ grip, end, load = 0, hit, f = 0 }) => {
  const hk = hitAt(f, hit, 8);
  const d = unit(sub(end, grip));
  const tip = addv(end, mulv(d, 0.75));
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d));
  return (
    <group>
      <Rod p={addv(grip, mulv(d, -0.12))} q={tip} r={0.018} material={mat("clay", "#6b4a2c")} />
      <mesh position={addv(grip, mulv(d, -0.14))} rotation-z={Math.PI / 2} material={rubber("#202125")}><cylinderGeometry args={[0.02, 0.02, 0.14, 8]} /></mesh>
      <group position={tip} quaternion={quat}>
        <BB args={[0.5, 0.04, 0.42]} position={[0, -0.04, 0.2]} rotation={[0.3, 0, 0]} material={paintedMetal("#2b6fc4")} radius={0.01} />
        {load > 0.03 && <mesh geometry={LUMP} position={[0, 0.04 + 0.03 * hk, 0.22]} scale={[0.2 * load * (1 + 0.15 * hk), 0.1 * load * (1 - 0.2 * hk), 0.18 * load]} material={mat("clay", "#eef3fa", { roughness: 0.9 })} />}
      </group>
    </group>
  );
};
