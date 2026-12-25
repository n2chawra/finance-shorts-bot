// Big Boy (2026-12-25, for v-20261225-21, how a 4-8-8-4 "simple Mallet" bends round a curve): Union Pacific's Big Boy
// steam locomotive in metres, nose toward +x, the rail tops on y = 0, the track centre on z = 0 (+z is the right side).
// Its layout follows the published drawings of the class: two engines under one boiler. The boiler, firebox, cab and
// the REAR engine (four 68-inch driver axles, its two cylinders just ahead of them, a four-wheel trailing truck under the
// firebox) are one rigid group; the FRONT engine (its own frame, two cylinders under the smokebox, four driver axles,
// the four-wheel leading truck and the pilot) hangs on a vertical hinge pin at the front of the rear frame and carries
// the front of the boiler on a sliding bearing. On a curve the front engine swings out from under the boiler while the
// boiler keeps pointing along the rear engine.
//   `BigBoy`          the locomotive (props below), optional tender
//   `BB`              shared layout (axles, hinge, cylinders, boiler), metres, in the locomotive's frame
//   `bigBoyPoint`     a named point (camera anchors, labels) in the locomotive's frame for a swing
//   `bigBoyWorld`     the same point in the world for a placement from `bigBoyOnTrack`
//   `bigBoyOnTrack`   where the locomotive stands on a `CurvedTrack` at arc length s: position, rotation, swing, trucks
//   `CurvedTrack`     two rails on instanced ties on ballast, along an arc (or straight)
//   `trackPose`, `trackPoint`, `TRACK`
// The locomotive's origin is the centre of the rear engine's driver set (between its 2nd and 3rd axles), on the rails.
// Pure functions of their props (`f` frames for smoke and steam): no clocks, no Math.random. No figure is typed here:
// the number boards show the `number` string the beat passes in (from params.fig). An illustration, not to scale.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FONT } from "../design/fonts";
import { rnd, useFontReady, type V3 } from "./core";
import { glow, mat, xray as xrayMat } from "./Proc";
import { BevelGeometry, bevelExtrude } from "./Bevel";
import { chrome, copper, glass, steel } from "./materials";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** A bevelled box: mesh props + `args` (w, h, d). */
const Bx: React.FC<Omit<React.JSX.IntrinsicElements["mesh"], "args"> & { args: [number, number, number] }> = ({ args, ...m }) => (
  <mesh {...m}>
    <BevelGeometry args={args} />
  </mesh>
);

// ---- layout -----------------------------------------------------------------------------------------------------

const R = 0.864; // 68-inch drivers
const AX = 1.83; // driver axle spacing
const RC = 0.406; // crank throw (32-inch stroke)
const ROD = 3.9; // main rod
const CYL = { y: 0.95, z: 1.2, r: 0.42, len: 1.1 } as const;
/** a cylinder ahead of its main driver: its centre from the main axle */
const cylAhead = ROD + RC + 0.35 + CYL.len / 2;

export const BB = {
  /** driver radius, axle spacing, crank throw, main rod, wheel centre plane |z| */
  R, axle: AX, crank: RC, rod: ROD, wheelZ: 0.76,
  /** rear engine driver axles (loco frame, front to rear); the main driver is index 2 */
  rear: [1.5 * AX, 0.5 * AX, -0.5 * AX, -1.5 * AX] as number[],
  /** the hinge pin's x (loco frame): the front engine's frame turns about it */
  hinge: 5.2,
  /** front engine driver axles in the FRONT frame (origin on the hinge, front to rear); main is index 2 */
  front: [0.95 + 3 * AX, 0.95 + 2 * AX, 0.95 + AX, 0.95] as number[],
  /** the centre of the front engine's driver set, front frame */
  frontC: 0.95 + 1.5 * AX,
  cyl: CYL,
  rearCylX: -0.5 * AX + cylAhead,
  frontCylX: 0.95 + AX + cylAhead,
  /** leading truck (front frame) and trailing truck (loco frame): axles, pivot, wheel radius */
  lead: { x: [10.55, 9.35] as number[], pivot: 9.95, r: 0.457 },
  trail: { x: [-4.6, -6.1] as number[], pivot: -5.35, r: 0.533 },
  /** the sliding bearing that carries the boiler on the front frame (front frame x) */
  bearing: 6.6,
  boiler: { x0: -2.2, x1: 12.75, y: 3.05, r0: 1.32, r1: 1.18 },
  smokebox: { x0: 12.75, x1: 15.6, r: 1.22 },
  firebox: { x0: -6.0, x1: -2.0, y0: 1.85, y1: 4.3, w: 2.9 },
  cab: { x0: -8.0, x1: -5.4, y0: 1.95, y1: 4.55, roof: 4.88, w: 3.15 },
  stack: { x: 14.3, top: 4.93 },
  domes: { steam: 5.6, sand: [9.6, 2.2] as number[] },
  pilot: 11.5,
  /** the drawbar pin behind the cab; the tender hangs on it */
  drawbar: -8.3,
  tender: { x0: -8.55, x1: -23.85, y0: 1.45, h: 4.45, w: 3.2, front: -10.6, rearT: -19.5, r: 0.457 },
  colors: { paint: "#141518", graphite: "#2b2c30", front: "#3fc6ff", rear: "#ff8a3d", hot: "#ffb340", rim: "#e9e8e2" },
} as const;

export type BigBoyPart =
  | "hinge" | "frontFrame" | "rearFrame" | "boiler" | "smokebox" | "firebox" | "cab" | "stack" | "headlight" | "plate"
  | "steamDome" | "sandDome" | "frontCylinder" | "rearCylinder" | "frontDrivers" | "rearDrivers" | "mainRod" | "sideRod"
  | "crosshead" | "leadTruck" | "trailTruck" | "bearing" | "pilot" | "airPumps" | "tender" | "centre";

/** Parts on the front engine (they turn with the swing). */
const FRONT_PARTS: Partial<Record<BigBoyPart, V3>> = {
  frontFrame: [5.5, 1.0, 0],
  frontCylinder: [BB.frontCylX, CYL.y, CYL.z],
  frontDrivers: [BB.frontC, R, 0.83],
  leadTruck: [BB.lead.pivot, 0.5, 0],
  bearing: [BB.bearing, 1.55, 0],
  pilot: [11.2, 0.8, 0],
  airPumps: [10.95, 2.0, 0.75],
};
const REAR_PARTS: Partial<Record<BigBoyPart, V3>> = {
  hinge: [BB.hinge, 1.0, 0],
  rearFrame: [-1, 1.0, 0],
  boiler: [5.5, BB.boiler.y, 0],
  smokebox: [14.2, BB.boiler.y, 0],
  firebox: [-4, 3.0, 0],
  cab: [-6.7, 3.4, 0],
  stack: [BB.stack.x, 4.8, 0],
  headlight: [15.8, 3.75, 0],
  plate: [15.75, BB.boiler.y, 0],
  steamDome: [BB.domes.steam, 4.6, 0],
  sandDome: [9.6, 4.55, 0],
  rearCylinder: [BB.rearCylX, CYL.y, CYL.z],
  rearDrivers: [0, R, 0.83],
  mainRod: [1.5, 0.9, 1.07],
  sideRod: [0, R, 0.94],
  crosshead: [BB.rearCylX - 1.3, CYL.y, CYL.z],
  trailTruck: [BB.trail.pivot, 0.55, 0],
  tender: [-16, 3, 0],
  centre: [4, 2.4, 0],
};

/** A named point in the locomotive's own frame (origin: the rear driver set's centre on the rails). Front-engine
 * parts follow `swing` (and `gap`, the hinge pulled apart). */
export function bigBoyPoint(name: BigBoyPart, swing = 0, gap = 0): V3 {
  const f = FRONT_PARTS[name];
  if (f) {
    const c = Math.cos(swing), s = Math.sin(swing);
    return [BB.hinge + gap + f[0] * c + f[2] * s, f[1], -f[0] * s + f[2] * c];
  }
  return REAR_PARTS[name] ?? REAR_PARTS.centre!;
}

// ---- the track --------------------------------------------------------------------------------------------------

export const TRACK = {
  /** rail head centres |z| (standard gauge 1435 mm between the heads' inner faces) */
  railZ: 0.7175 + 0.037,
  railH: 0.172,
  tie: { len: 2.6, w: 0.23, h: 0.18, spacing: 0.6 },
  /** the ballast's top and its foot: a floor under the track goes at `base` */
  ballastTop: -0.3,
  base: -0.85,
} as const;

/** A point on the track centre line at arc length s: an arc of `radius` that starts at the origin heading +x and bends
 * toward +z (`side` 1) or -z (-1); a radius of 0 or Infinity is straight along x. `yaw` is a group's rotation-y that
 * points its +x along the track. */
export function trackPose(s: number, radius: number, side: 1 | -1 = 1): { x: number; z: number; yaw: number } {
  if (!Number.isFinite(radius) || radius <= 0) return { x: s, z: 0, yaw: 0 };
  const a = s / radius;
  return { x: radius * Math.sin(a), z: side * radius * (1 - Math.cos(a)), yaw: -side * a };
}

/** A world point at arc length s, `lat` metres across the track (toward the track's own +z), `y` up. */
export function trackPoint(s: number, radius: number, side: 1 | -1 = 1, lat = 0, y = 0): V3 {
  const p = trackPose(s, radius, side);
  return [p.x + lat * Math.sin(p.yaw), y, p.z + lat * Math.cos(p.yaw)];
}

/** A closed profile (u across, v up) swept along the track from s0 to s1; crisp across the edges, smooth along. */
function sweepGeometry(profile: [number, number][], s0: number, s1: number, radius: number, side: 1 | -1, offset = 0): THREE.BufferGeometry {
  let pr = profile;
  let area = 0;
  for (let i = 0; i < pr.length; i++) {
    const a = pr[i]!, b = pr[(i + 1) % pr.length]!;
    area += a[0] * b[1] - b[0] * a[1];
  }
  if (area > 0) pr = [...pr].reverse(); // clockwise, so the faces point outward
  const n = Math.max(2, Math.ceil(Math.abs(s1 - s0) / 0.5));
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let run = 0;
  for (let e = 0; e < pr.length; e++) {
    const a = pr[e]!, b = pr[(e + 1) % pr.length]!;
    const el = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const base = pos.length / 3;
    for (let k = 0; k <= n; k++) {
      const s = s0 + ((s1 - s0) * k) / n;
      const p = trackPose(s, radius, side);
      const lx = Math.sin(p.yaw), lz = Math.cos(p.yaw);
      for (const [u, v, w] of [[a[0], a[1], run], [b[0], b[1], run + el]] as [number, number, number][]) {
        pos.push(p.x + (u + offset) * lx, v, p.z + (u + offset) * lz);
        uv.push((s - s0) / 4, w);
      }
    }
    for (let k = 0; k < n; k++) {
      const a0 = base + 2 * k, b0 = a0 + 1, a1 = a0 + 2, b1 = a0 + 3;
      idx.push(a0, b0, a1, b0, b1, a1);
    }
    run += el;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const RAIL: [number, number][] = [
  [-0.037, 0], [0.037, 0], [0.037, -0.045], [0.0085, -0.055], [0.0085, -0.155], [0.075, -0.16], [0.075, -0.172],
  [-0.075, -0.172], [-0.075, -0.16], [-0.0085, -0.155], [-0.0085, -0.055], [-0.037, -0.045],
];
const BALLAST: [number, number][] = [[-1.85, TRACK.ballastTop], [1.85, TRACK.ballastTop], [2.75, TRACK.base], [-2.75, TRACK.base]];

/** Instances of one geometry at fixed matrices (one draw call). */
const Inst: React.FC<{ geo: THREE.BufferGeometry; material: THREE.Material; at: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, material, at, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    at.forEach((mx, i) => m.setMatrixAt(i, mx));
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh key={at.length} ref={ref} args={[geo, material, at.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

const E = new THREE.Euler();
const Qt = new THREE.Quaternion();
const ONE = new THREE.Vector3(1, 1, 1);
/** T(x, y, z) · Ry(ry) · Rz(rz) */
function mx(x: number, y: number, z: number, ry = 0, rz = 0, s = 1): THREE.Matrix4 {
  E.set(0, ry, rz, "YZX");
  Qt.setFromEuler(E);
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Qt, s === 1 ? ONE : new THREE.Vector3(s, s, s));
}

export type CurvedTrackProps = Group & {
  /** curve radius in metres (0 or Infinity: straight) */
  radius?: number;
  /** 1 bends toward +z, -1 toward -z */
  side?: 1 | -1;
  /** arc length range (metres along the centre line); s = 0 is the origin, heading +x */
  from?: number;
  to?: number;
  ballast?: boolean;
  /** 0..1: the rails glow (to point at the curve) */
  glowRails?: number;
};

/** Standard-gauge track along an arc: two rails (a real head, web and foot) on wooden ties, on a ballast bank. */
export const CurvedTrack: React.FC<CurvedTrackProps> = ({ radius = 120, side = 1, from = -40, to = 40, ballast = true, glowRails = 0, ...g }) => {
  const rails = useMemo(() => [-1, 1].map((sd) => sweepGeometry(RAIL, from, to, radius, side, sd * TRACK.railZ)), [from, to, radius, side]);
  const bank = useMemo(() => (ballast ? sweepGeometry(BALLAST, from, to, radius, side) : null), [ballast, from, to, radius, side]);
  const ties = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const { spacing, h } = TRACK.tie;
    for (let s = from + spacing / 2; s < to; s += spacing) {
      const p = trackPose(s, radius, side);
      // a tie's long side runs across the track; a seeded few-millimetre wobble so they don't look stamped
      out.push(mx(p.x, -TRACK.railH - h / 2, p.z, p.yaw + (rnd("bbtie", Math.round(s * 10)) - 0.5) * 0.03));
    }
    return out;
  }, [from, to, radius, side]);
  const tieGeo = useMemo(() => new THREE.BoxGeometry(TRACK.tie.w, TRACK.tie.h, TRACK.tie.len), []);
  const plateGeo = useMemo(() => new THREE.BoxGeometry(0.2, 0.02, 0.36), []);
  const plates = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const { spacing } = TRACK.tie;
    for (let s = from + spacing / 2; s < to; s += spacing) {
      const p = trackPose(s, radius, side);
      for (const sd of [-1, 1]) {
        const z = sd * TRACK.railZ;
        out.push(mx(p.x + z * Math.sin(p.yaw), -TRACK.railH - 0.005, p.z + z * Math.cos(p.yaw), p.yaw));
      }
    }
    return out;
  }, [from, to, radius, side]);
  const k = q(glowRails);
  const railM = k > 0.05 ? mat("brushed", "#ffd28a", { emissive: BB.colors.hot, emissiveIntensity: k * 1.6 }) : steel("#8d9096");
  return (
    <group {...g}>
      {rails.map((geo, i) => <mesh key={i} geometry={geo} material={railM} {...sh} />)}
      <Inst geo={tieGeo} material={mat("clay", "#4b3b2d", { roughness: 0.95 })} at={ties} />
      <Inst geo={plateGeo} material={steel("#5d5f63")} at={plates} shadow={false} />
      {bank && <mesh geometry={bank} material={mat("clay", "#5f5b55", { roughness: 0.98 })} receiveShadow />}
    </group>
  );
};

// ---- placing the locomotive on the track ---------------------------------------------------------------------------

type P2 = [number, number];
/** the arc length, searched from `from` in `dir`, whose track point lies `d` from X */
function along(radius: number, side: 1 | -1, from: number, X: P2, d: number, dir: 1 | -1): number {
  const dist = (s: number) => {
    const p = trackPose(s, radius, side);
    return Math.hypot(p.x - X[0], p.z - X[1]);
  };
  let lo = from, hi = from + dir * (d + 4);
  for (let i = 0; i < 48; i++) {
    const m = (lo + hi) / 2;
    if (dist(m) < d) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
/** local (x, z) of a group rotated by yaw → world offset */
const rot = (x: number, z: number, yaw: number): P2 => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];
/** world offset → local (x, z) of a group rotated by yaw */
const unrot = (dx: number, dz: number, yaw: number): P2 => [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)];
const yawOf = (dx: number, dz: number) => Math.atan2(-dz, dx);

export type BigBoyPlace = {
  position: V3;
  rotation: V3;
  swing: number;
  lead: number;
  leadShift: number;
  trail: number;
  trailShift: number;
  tenderYaw: number;
  wheelTurn: number;
};

/** Where the locomotive stands with its rear driver set's centre at arc length `s` on a track of `radius` / `side`
 * (the same as the `CurvedTrack`'s): the rear engine (and the boiler) tangent to the track, the front engine turned
 * about the hinge so its own driver set's centre is on the track (`swing`), each truck turned and shifted onto the
 * rails, the tender turned about the drawbar. `wheelTurn` is s / driver radius (it rolls forward as s grows).
 * Spread it straight onto the component: `<BigBoy {...bigBoyOnTrack(s, R, 1)} />`. */
export function bigBoyOnTrack(s: number, radius: number, side: 1 | -1 = 1): BigBoyPlace {
  const P = trackPose(s, radius, side);
  const y0 = P.yaw;
  const h = rot(BB.hinge, 0, y0);
  const H: P2 = [P.x + h[0], P.z + h[1]];
  const sF = along(radius, side, s + BB.hinge, H, BB.frontC, 1);
  const F = trackPose(sF, radius, side);
  const yF = yawOf(F.x - H[0], F.z - H[1]);
  // leading truck: its centre on the track, ahead of the front driver set
  const sL = along(radius, side, sF, [F.x, F.z], BB.lead.pivot - BB.frontC, 1);
  const L = trackPose(sL, radius, side);
  const lLoc = unrot(L.x - H[0], L.z - H[1], yF);
  // trailing truck: behind the rear driver set
  const sT = along(radius, side, s, [P.x, P.z], -BB.trail.pivot, -1);
  const T = trackPose(sT, radius, side);
  const tLoc = unrot(T.x - P.x, T.z - P.z, y0);
  // tender: hangs on the drawbar, its rear truck on the track
  const d = rot(BB.drawbar, 0, y0);
  const D: P2 = [P.x + d[0], P.z + d[1]];
  const sR = along(radius, side, s + BB.drawbar, D, BB.drawbar - BB.tender.rearT, -1);
  const Rt = trackPose(sR, radius, side);
  const yT = yawOf(D[0] - Rt.x, D[1] - Rt.z);
  return {
    position: [P.x, 0, P.z],
    rotation: [0, y0, 0],
    swing: wrap(yF - y0),
    lead: wrap(L.yaw - yF),
    leadShift: lLoc[1],
    trail: wrap(T.yaw - y0),
    trailShift: tLoc[1],
    tenderYaw: wrap(yT - y0),
    wheelTurn: s / R,
  };
}

/** A named point in the world for a placement from `bigBoyOnTrack`. */
export function bigBoyWorld(name: BigBoyPart, place: BigBoyPlace, gap = 0): V3 {
  const p = bigBoyPoint(name, place.swing, gap);
  const w = rot(p[0], p[2], place.rotation[1]);
  return [place.position[0] + w[0], p[1], place.position[2] + w[1]];
}

// ---- geometry ------------------------------------------------------------------------------------------------------

/** Merge parts that share one material (all made non-indexed). */
function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const list = parts.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    g.clearGroups();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k);
    return g;
  });
  return mergeGeometries(list, false)!;
}

/** A lathe along x (profile points are [x, radius]). */
function latheX(pts: [number, number][], seg = 48): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), seg);
  g.rotateZ(-Math.PI / 2);
  return g;
}
/** A lathe along z (profile points are [z, radius]): wheels, outer face toward +z. */
function latheZ(pts: [number, number][], seg = 48): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(pts.map(([z, r]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return g;
}

type WheelGeo = { tyre: THREE.BufferGeometry; centre: THREE.BufferGeometry; rim: THREE.BufferGeometry };

/** A spoked driver: steel tyre with a flange (inner side), white-painted rim edge, sixteen spokes, a hub, a crescent
 * counterweight opposite the crank pin (the pin sits at +x in the wheel's own frame). */
function driverGeo(r: number): WheelGeo {
  const tyre = latheZ([[0.07, r - 0.085], [0.07, r], [-0.03, r], [-0.05, r + 0.032], [-0.07, r + 0.032], [-0.07, r - 0.085], [0.07, r - 0.085]]);
  const rim = new THREE.RingGeometry(r - 0.08, r - 0.012, 48);
  rim.translate(0, 0, 0.0715);
  const parts: THREE.BufferGeometry[] = [];
  const hub = new THREE.CylinderGeometry(0.22, 0.24, 0.2, 24);
  hub.rotateX(Math.PI / 2);
  parts.push(hub);
  const boss = new THREE.CylinderGeometry(0.11, 0.11, 0.24, 16);
  boss.rotateX(Math.PI / 2);
  boss.translate(RC, 0, 0.12);
  parts.push(boss);
  const ring = latheZ([[0.05, r - 0.085], [0.05, r - 0.15], [-0.05, r - 0.15], [-0.05, r - 0.085]]);
  parts.push(ring);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const len = r - 0.15 - 0.2;
    const sp = new THREE.BoxGeometry(len, 0.055, 0.075);
    sp.translate(0.2 + len / 2, 0, 0);
    sp.rotateZ(a);
    parts.push(sp);
  }
  // counterweight: a crescent between the spokes opposite the pin
  const cw = new THREE.Shape();
  const a0 = Math.PI - 0.95, a1 = Math.PI + 0.95, ri = 0.3, ro = r - 0.12;
  cw.absarc(0, 0, ro, a0, a1, false);
  cw.absarc(0, 0, ri, a1, a0, true);
  const cwg = bevelExtrude(cw, 0.1, 0.012, 2, 24); // centred on z
  parts.push(cwg);
  return { tyre, centre: merge(parts), rim };
}

/** A smaller truck wheel: steel tyre and flange, a dished black centre. */
function truckWheelGeo(r: number): WheelGeo {
  const tyre = latheZ([[0.065, r - 0.07], [0.065, r], [-0.03, r], [-0.045, r + 0.03], [-0.065, r + 0.03], [-0.065, r - 0.07], [0.065, r - 0.07]], 36);
  const centre = latheZ([[0.04, r - 0.07], [0.02, r * 0.45], [0.06, 0.12], [0.09, 0.0001], [-0.09, 0.0001], [-0.06, 0.12], [-0.04, r - 0.07]], 36);
  const rim = new THREE.RingGeometry(r - 0.065, r - 0.01, 36);
  rim.translate(0, 0, 0.066);
  return { tyre, centre, rim };
}

/** The wheels of one set of axles at `xs`, both sides, turned by `turn` (rolling forward), instanced by material. */
const WheelSet: React.FC<{ xs: number[]; r: number; turn: number; geo: WheelGeo; centreM: THREE.Material; phase?: boolean }> = ({ xs, r, turn, geo, centreM, phase = false }) => {
  const at = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (const x of xs) {
      // right side (+z): local +x pin at world angle -turn; left side mirrored by a half turn about y, its pin a
      // quarter turn ahead (the two sides' cranks are 90 degrees apart)
      out.push(mx(x, r, BB.wheelZ, 0, -turn));
      out.push(mx(x, r, -BB.wheelZ, Math.PI, turn + (phase ? Math.PI / 2 : 0)));
    }
    return out;
  }, [xs, r, turn, phase]);
  const axles = useMemo(() => xs.map((x) => mx(x, r, 0)), [xs, r]);
  const axleGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.1, 0.1, 2 * BB.wheelZ, 12);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);
  return (
    <group>
      <Inst geo={geo.tyre} material={steel("#8f9399")} at={at} />
      <Inst geo={geo.centre} material={centreM} at={at} />
      <Inst geo={geo.rim} material={mat("white", BB.colors.rim, { roughness: 0.5 })} at={at} shadow={false} />
      <Inst geo={axleGeo} material={steel("#5f6268")} at={axles} shadow={false} />
    </group>
  );
};

// ---- the engines ---------------------------------------------------------------------------------------------------

type Mats = {
  rod: THREE.Material;
  hot: THREE.Material;
  hl: (p: BigBoyPart) => boolean;
};

/** One side's motion: the side rod over all four crank pins, the main rod to the main pin, crosshead, piston rod,
 * guides. `axles` front to rear, main index 2; the cylinder ahead of them at `cylX`. */
const Motion: React.FC<{ axles: number[]; cylX: number; turn: number; side: 1 | -1; m: Mats }> = ({ axles, cylX, turn, side, m }) => {
  const th = -turn + (side < 0 ? Math.PI / 2 : 0);
  const px = RC * Math.cos(th), py = R + RC * Math.sin(th);
  const x0 = axles[0]! + px, x3 = axles[axles.length - 1]! + px;
  const main = axles[2]! + px;
  const dy = CYL.y - py;
  const dx = Math.sqrt(ROD * ROD - dy * dy);
  const xc = main + dx;
  const ang = Math.atan2(dy, dx);
  const cylRear = cylX - CYL.len / 2;
  const guideLen = 2 * RC + 0.6;
  const z = side;
  const rodM = m.hl("sideRod") ? m.hot : m.rod;
  const mainM = m.hl("mainRod") ? m.hot : m.rod;
  const xhM = m.hl("crosshead") ? m.hot : m.rod;
  return (
    <group>
      {/* side rod: one bar through the four crank pins, with a boss at each */}
      <Bx args={[x0 - x3 + 0.34, 0.17, 0.07]} position={[(x0 + x3) / 2, py, z * 0.94]} material={rodM} {...sh} />
      {axles.map((a) => (
        <mesh key={a} position={[a + px, py, z * 0.98]} rotation-x={Math.PI / 2} material={rodM}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 16]} />
        </mesh>
      ))}
      {/* main rod: crosshead to the main crank pin */}
      <group position={[(main + xc) / 2, (py + CYL.y) / 2, z * 1.07]} rotation-z={ang}>
        <Bx args={[ROD, 0.15, 0.08]} material={mainM} {...sh} />
        <mesh position={[-ROD / 2, 0, 0]} rotation-x={Math.PI / 2} material={mainM}>
          <cylinderGeometry args={[0.15, 0.15, 0.09, 20]} />
        </mesh>
        <mesh position={[ROD / 2, 0, 0]} rotation-x={Math.PI / 2} material={mainM}>
          <cylinderGeometry args={[0.11, 0.11, 0.09, 16]} />
        </mesh>
      </group>
      {/* crosshead on its guides, the piston rod into the cylinder */}
      <Bx args={[0.38, 0.26, 0.22]} position={[xc, CYL.y, z * CYL.z]} material={xhM} {...sh} />
      <mesh position={[(xc + cylRear) / 2 + 0.1, CYL.y, z * CYL.z]} rotation-z={Math.PI / 2} material={chrome()}>
        <cylinderGeometry args={[0.05, 0.05, Math.max(0.05, cylRear - xc + 0.2), 12]} />
      </mesh>
      {[-1, 1].map((u) => (
        <Bx key={u} args={[guideLen, 0.07, 0.16]} position={[cylRear - guideLen / 2, CYL.y + u * 0.17, z * CYL.z]} material={m.rod} {...sh} />
      ))}
    </group>
  );
};

/** A cylinder with its steam chest (piston valve) above, head covers and drain cocks. */
const Cylinder: React.FC<{ x: number; side: 1 | -1; material: THREE.Material; steamOn: number; f: number }> = ({ x, side, material, steamOn, f }) => {
  const body = useMemo(() => latheX([[-CYL.len / 2, 0.0001], [-CYL.len / 2, CYL.r + 0.04], [-CYL.len / 2 + 0.08, CYL.r + 0.04], [-CYL.len / 2 + 0.1, CYL.r], [CYL.len / 2 - 0.1, CYL.r], [CYL.len / 2 - 0.08, CYL.r + 0.04], [CYL.len / 2, CYL.r + 0.04], [CYL.len / 2 + 0.05, CYL.r - 0.05], [CYL.len / 2 + 0.06, 0.0001]], 36), []);
  const chest = useMemo(() => latheX([[-0.62, 0.0001], [-0.62, 0.26], [0.62, 0.26], [0.66, 0.2], [0.67, 0.0001]], 28), []);
  return (
    <group position={[x, CYL.y, side * CYL.z]}>
      <mesh geometry={body} material={material} {...sh} />
      <mesh geometry={chest} position={[0, CYL.r + 0.2, -side * 0.05]} material={material} {...sh} />
      <Bx args={[CYL.len * 0.9, 0.3, 0.5]} position={[0, CYL.r * 0.5, -side * 0.35]} material={material} {...sh} />
      {steamOn > 0.02 && <Wisps f={f} k={steamOn} side={side} seed={`cock${x}`} />}
    </group>
  );
};

/** Steam from the drain cocks: low white jets blowing out sideways, seeded. */
const Wisps: React.FC<{ f: number; k: number; side: 1 | -1; seed: string }> = ({ f, k, side, seed }) => {
  const n = 6, life = 26;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const t = (((f + (i * life) / n + rnd(seed, i) * 4) % life) + life) % life / life;
        const op = q((1 - t) * 0.55 * k, 10);
        if (op <= 0) return null;
        const s = 0.12 + t * 0.75;
        return (
          <mesh key={i} position={[-0.3 - t * 0.6 + rnd(seed, i + 9) * 0.2, -0.35 + t * 0.35, side * (0.2 + t * 1.6)]} scale={[s * 1.3, s, s]}
            material={mat("white", "#f2f5f8", { transparent: true, opacity: op, depthWrite: false, roughness: 1 })}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Exhaust from the stack: dark puffs rising and drifting back, seeded. */
const Smoke: React.FC<{ f: number; k: number; at: V3 }> = ({ f, k, at }) => {
  const n = 10, life = 70;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const t = (((f + (i * life) / n) % life) + life) % life / life;
        const op = q((1 - t) * (t < 0.08 ? t / 0.08 : 1) * 0.7 * k, 10);
        if (op <= 0) return null;
        const s = (0.35 + t * 2.2) * (0.75 + 0.5 * rnd("bbsmoke", i + 40));
        return (
          <mesh key={i} position={[-t * 5 - rnd("bbsmoke", i) * 1.4, t * (3.6 + 1.8 * rnd("bbsmoke", i + 60)), (rnd("bbsmoke", i + 20) - 0.5) * 2.4 * t]} scale={[s * 1.3, s, s * 1.1]}
            material={mat("clay", "#34353a", { transparent: true, opacity: op, depthWrite: false })}>
            <sphereGeometry args={[1, 14, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A canvas texture with `text` (white on black), for the number boards and the plate. */
function useNumberTexture(text: string, round: boolean): THREE.CanvasTexture | null {
  const ready = useFontReady(800);
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = round ? 256 : 384;
    c.height = round ? 256 : 128;
    return c;
  }, [round]);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [canvas]);
  useLayoutEffect(() => {
    const g = canvas.getContext("2d")!;
    g.fillStyle = "#0d0e10";
    g.fillRect(0, 0, canvas.width, canvas.height);
    if (round) {
      g.strokeStyle = "#cfd2d6";
      g.lineWidth = 10;
      g.beginPath();
      g.arc(128, 128, 116, 0, Math.PI * 2);
      g.stroke();
    }
    if (ready && text) {
      g.fillStyle = round ? "#e6e8ea" : "#f4f1e6";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `800 ${round ? 70 : 84}px ${FONT}`;
      g.fillText(text, canvas.width / 2, canvas.height / 2 + 4, canvas.width - 40);
    }
    tex.needsUpdate = true;
  }, [ready, text, round, canvas, tex]);
  return tex;
}

const NumberFace: React.FC<{ text: string; round?: boolean; size: [number, number]; lit: number } & Group> = ({ text, round = false, size, lit, ...g }) => {
  const tex = useNumberTexture(text, round);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 0, roughness: 0.5 }), [tex]);
  m.emissiveIntensity = round ? 0.15 : 0.15 + 0.8 * q(lit);
  return (
    <group {...g}>
      <mesh material={m}>
        {round ? <circleGeometry args={[size[0] / 2, 40]} /> : <planeGeometry args={size} />}
      </mesh>
    </group>
  );
};

// ---- the locomotive ------------------------------------------------------------------------------------------------

export type BigBoyProps = Group & {
  /** front engine yaw about the hinge pin (radians, + turns its nose toward -z); from `bigBoyOnTrack` on a curve */
  swing?: number;
  /** driver rotation (radians, + rolls forward toward +x); drives the rods. Truck wheels turn to match. */
  wheelTurn?: number;
  /** 0..1: the boiler, smokebox, firebox, cab and tender turn to an x-ray shell, so the frames, the hinge, the bearing
   * and the boiler's fire tubes show */
  xray?: number;
  /** 0..1: the front engine (frame, cylinders, wheel centres, pilot) tints blue, the rear engine orange */
  split?: number;
  /** metres the front engine is pulled forward off the hinge pin (an exploded look at the pin) */
  gap?: number;
  /** leading truck yaw (radians, in the front frame) and its sideways shift (metres) */
  lead?: number;
  leadShift?: number;
  /** trailing truck yaw and shift (rear frame) */
  trail?: number;
  trailShift?: number;
  /** draw the tender; its yaw about the drawbar (radians, rear frame) */
  tender?: boolean;
  tenderYaw?: number;
  /** 0..1 exhaust from the stack; 0..1 steam from the cylinder drain cocks; `f` the frame that animates them */
  smoke?: number;
  steam?: number;
  f?: number;
  /** 0..1 the headlight */
  headlight?: number;
  /** text on the number boards and the smokebox plate (a string from params.fig; empty boards if left out) */
  number?: string;
  /** parts glowing amber, `hot` 0..1 their glow */
  highlight?: BigBoyPart[];
  hot?: number;
};

/** The Big Boy: the rear engine and boiler at the origin pointing +x, the front engine on its hinge at `BB.hinge`. */
export const BigBoy: React.FC<BigBoyProps> = ({
  swing = 0, wheelTurn = 0, xray = 0, split = 0, gap = 0, lead = 0, leadShift = 0, trail = 0, trailShift = 0,
  tender = true, tenderYaw = 0, smoke = 0, steam = 0, f = 0, headlight = 0.6, number = "", highlight = [], hot = 1, ...g
}) => {
  const hs = new Set(highlight);
  const hl = (p: BigBoyPart) => hs.has(p);
  const hk = q(hot);
  const hotM = mat("glossy", BB.colors.hot, { emissive: BB.colors.hot, emissiveIntensity: 0.3 + hk * 1.2, roughness: 0.35 });
  const paint = mat("glossy", BB.colors.paint, { roughness: 0.42, clearcoatRoughness: 0.3, metalness: 0.25 });
  const graphite = mat("clay", BB.colors.graphite, { roughness: 0.7, metalness: 0.2 });
  const sk = q(split);
  const tint = (c: string) => {
    if (sk <= 0) return paint;
    const col = new THREE.Color(BB.colors.paint).lerp(new THREE.Color(c), 0.7 * sk);
    return mat("glossy", `#${col.getHexString()}`, { emissive: c, emissiveIntensity: 0.45 * sk, roughness: 0.42 });
  };
  const frontM = tint(BB.colors.front), rearM = tint(BB.colors.rear);
  const xk = q(xray);
  const shell = xk > 0.05;
  const shellM = (base: THREE.Material, part: BigBoyPart) => (hl(part) ? hotM : shell ? xrayMat("#9fd8ff", xk) : base);
  const rodM = steel("#b4b8be");
  const pick = (part: BigBoyPart, base: THREE.Material) => (hl(part) ? hotM : base);

  const drv = useMemo(() => driverGeo(R), []);
  const leadW = useMemo(() => truckWheelGeo(BB.lead.r), []);
  const trailW = useMemo(() => truckWheelGeo(BB.trail.r), []);
  const tenderW = useMemo(() => truckWheelGeo(BB.tender.r), []);

  const { boiler: bo, smokebox: sb, firebox: fb, cab, stack, tender: td } = BB;
  const boilerGeo = useMemo(() => latheX([
    [bo.x0, 0.0001], [bo.x0, bo.r0], [bo.x0 + 3.4, bo.r0], [bo.x0 + 3.6, bo.r0 - 0.04], [bo.x1, bo.r1], [bo.x1, 0.0001],
  ], 56), [bo]);
  const smokeGeo = useMemo(() => latheX([
    [sb.x0 - 0.02, 0.0001], [sb.x0 - 0.02, sb.r], [sb.x1 - 0.06, sb.r], [sb.x1, sb.r - 0.05], [sb.x1 + 0.03, sb.r - 0.16],
    [sb.x1 + 0.08, 0.75], [sb.x1 + 0.13, 0.3], [sb.x1 + 0.14, 0.0001],
  ], 56), [sb]);
  const bands = useMemo(() => [-0.6, 1.2, 3.4, 5.6, 7.8, 10.0, 12.4].map((x) => {
    const t = (x - bo.x0) / (bo.x1 - bo.x0);
    return { x, r: (x < bo.x0 + 3.5 ? bo.r0 : bo.r0 + (bo.r1 - bo.r0) * t) + 0.012 };
  }), [bo]);
  const domeGeo = useMemo(() => latheX([[0, 0.0001], [0, 0.55], [0.14, 0.55], [0.38, 0.48], [0.5, 0.34], [0.56, 0.0001]], 32), []);
  /** the boiler's top at x (domes sit on it) */
  const topAt = (x: number) => bo.y - 0.15 + (x < bo.x0 + 3.5 ? bo.r0 : bo.r0 + ((bo.r1 - bo.r0) * (x - bo.x0)) / (bo.x1 - bo.x0));
  const fireboxGeo = useMemo(() => {
    // round-top firebox section in (z, y), extruded along x
    const w = fb.w / 2, s = new THREE.Shape();
    s.moveTo(-w, fb.y0);
    s.lineTo(w, fb.y0);
    s.lineTo(w, 3.2);
    s.quadraticCurveTo(w, fb.y1, 0, fb.y1);
    s.quadraticCurveTo(-w, fb.y1, -w, 3.2);
    s.lineTo(-w, fb.y0);
    const gm = bevelExtrude(s, fb.x1 - fb.x0, 0.04, 3, 24);
    gm.rotateY(Math.PI / 2);
    gm.translate((fb.x0 + fb.x1) / 2, 0, 0); // bevelExtrude is centred on its depth
    return gm;
  }, [fb]);
  const roofGeo = useMemo(() => {
    const w = cab.w / 2 + 0.12, s = new THREE.Shape();
    s.moveTo(-w, cab.y1);
    s.lineTo(w, cab.y1);
    s.quadraticCurveTo(0, cab.roof + 0.18, -w, cab.y1);
    const gm = bevelExtrude(s, cab.x1 - cab.x0 + 0.35, 0.02, 2, 24);
    gm.rotateY(Math.PI / 2);
    gm.translate((cab.x0 + cab.x1) / 2 - 0.025, 0, 0);
    return gm;
  }, [cab]);
  const tenderGeo = useMemo(() => {
    const w = td.w / 2, y1 = td.h, s = new THREE.Shape();
    s.moveTo(-w, td.y0);
    s.lineTo(w, td.y0);
    s.lineTo(w, y1 - 0.45);
    s.quadraticCurveTo(w, y1, w - 0.45, y1);
    s.lineTo(-w + 0.45, y1);
    s.quadraticCurveTo(-w, y1, -w, y1 - 0.45);
    s.lineTo(-w, td.y0);
    const gm = bevelExtrude(s, td.x0 - td.x1, 0.06, 3, 16);
    gm.rotateY(Math.PI / 2);
    gm.translate((td.x0 + td.x1) / 2, 0, 0);
    return gm;
  }, [td]);
  const flues = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 3; j++) {
      const z = i * 0.24, y = j * 0.24;
      if (Math.hypot(z, y + 0.1) < bo.r1 - 0.2) out.push(mx((bo.x0 + bo.x1) / 2, bo.y + y, z));
    }
    return out;
  }, [bo]);
  const flueGeo = useMemo(() => {
    const gm = new THREE.CylinderGeometry(0.055, 0.055, bo.x1 - bo.x0 - 0.2, 8, 1, true);
    gm.rotateZ(Math.PI / 2);
    return gm;
  }, [bo]);

  const leadTurn = (wheelTurn * R) / BB.lead.r, trailTurn = (wheelTurn * R) / BB.trail.r, tenderTurn = (wheelTurn * R) / td.r;
  const steamK = q(steam);
  const lampK = q(headlight);

  return (
    <group {...g}>
      {/* ============ REAR: rear engine + boiler, firebox, cab (one rigid group at the origin) ============ */}
      <group name="rearFrame">
        {/* bar frame plates, cross members, axle boxes */}
        {[-1, 1].map((s) => (
          <Bx key={s} args={[BB.hinge + 0.4 - -7.0, 0.7, 0.12]} position={[(BB.hinge + 0.4 + -7.0) / 2, 1.0, s * 0.5]} material={pick("rearFrame", rearM)} {...sh} />
        ))}
        {[-6.8, -3.7, 1.83, 3.6].map((x) => <Bx key={x} args={[0.25, 0.5, 1.0]} position={[x, 1.05, 0]} material={pick("rearFrame", rearM)} {...sh} />)}
        {BB.rear.map((x) => [-1, 1].map((s) => <Bx key={`${x}${s}`} args={[0.36, 0.42, 0.2]} position={[x, R, s * 0.5]} material={pick("rearFrame", rearM)} />))}
        {/* the hinge clevis: two jaws over and under the front frame's tongue, and the pin */}
        {[0.7, 1.32].map((y) => <Bx key={y} args={[0.7, 0.12, 0.8]} position={[BB.hinge, y, 0]} material={pick("hinge", pick("rearFrame", rearM))} {...sh} />)}
        <mesh position={[BB.hinge, 1.0, 0]} material={hl("hinge") ? hotM : chrome()} {...sh}>
          <cylinderGeometry args={[0.13, 0.13, 0.86, 24]} />
        </mesh>
        <mesh position={[BB.hinge, 1.45, 0]} material={hl("hinge") ? hotM : steel()}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 24]} />
        </mesh>
        {/* rear cylinders and their saddle */}
        {([-1, 1] as const).map((s) => <Cylinder key={s} x={BB.rearCylX} side={s} material={pick("rearCylinder", rearM)} steamOn={steamK} f={f} />)}
        <Bx args={[CYL.len, 1.05, 1.8]} position={[BB.rearCylX, 1.22, 0]} material={pick("rearCylinder", rearM)} {...sh} />
        <WheelSet xs={BB.rear} r={R} turn={wheelTurn} geo={drv} centreM={pick("rearDrivers", rearM)} phase />
        {([-1, 1] as const).map((s) => <Motion key={s} axles={BB.rear} cylX={BB.rearCylX} turn={wheelTurn} side={s} m={{ rod: rodM, hot: hotM, hl }} />)}
        {/* trailing truck under the firebox */}
        <group position={[BB.trail.pivot, 0, trailShift]} rotation-y={trail}>
          <Bx args={[2.2, 0.32, 1.3]} position={[0, BB.trail.r + 0.1, 0]} material={pick("trailTruck", rearM)} {...sh} />
          <WheelSet xs={BB.trail.x.map((x) => x - BB.trail.pivot)} r={BB.trail.r} turn={trailTurn} geo={trailW} centreM={pick("trailTruck", paint)} />
        </group>
      </group>

      <group name="boiler">
        <mesh geometry={boilerGeo} position={[0, bo.y, 0]} material={shellM(paint, "boiler")} {...sh} />
        {!shell && bands.map((b) => (
          <mesh key={b.x} position={[b.x, bo.y, 0]} rotation-y={Math.PI / 2} material={steel("#3a3c40")}>
            <torusGeometry args={[b.r, 0.014, 6, 56]} />
          </mesh>
        ))}
        <mesh geometry={smokeGeo} position={[0, bo.y, 0]} material={shellM(graphite, "smokebox")} {...sh} />
        {/* the boiler's fire tubes, seen through the x-ray shell */}
        {shell && <Inst geo={flueGeo} material={glow("#ff9a4d", q(0.25 + 0.35 * xk))} at={flues} shadow={false} />}
        {shell && <mesh position={[(fb.x0 + fb.x1) / 2, 2.9, 0]} material={glow("#ff6a2a", q(0.3 + 0.4 * xk))}><boxGeometry args={[fb.x1 - fb.x0 - 0.5, 1.6, fb.w - 0.5]} /></mesh>}
        {/* stack (an oval double stack), domes, the bearing pad under the smokebox */}
        <mesh position={[stack.x, (bo.y + sb.r - 0.3 + stack.top) / 2, 0]} scale={[1, 1, 1.7]} material={shellM(graphite, "stack")} {...sh}>
          <cylinderGeometry args={[0.36, 0.42, stack.top - bo.y - sb.r + 0.3, 28]} />
        </mesh>
        <mesh position={[stack.x, stack.top, 0]} rotation-x={Math.PI / 2} scale={[1, 1.7, 1]} material={shellM(graphite, "stack")}>
          <torusGeometry args={[0.36, 0.05, 8, 28]} />
        </mesh>
        <mesh geometry={domeGeo} position={[BB.domes.steam, topAt(BB.domes.steam), 0]} rotation-z={Math.PI / 2} scale={[1, 1.1, 1]} material={shellM(paint, "steamDome")} {...sh} />
        <mesh geometry={domeGeo} position={[BB.domes.sand[0]!, topAt(BB.domes.sand[0]!), 0]} rotation-z={Math.PI / 2} scale={[1, 2.6, 0.95]} material={shellM(paint, "sandDome")} {...sh} />
        <mesh geometry={domeGeo} position={[BB.domes.sand[1]!, topAt(BB.domes.sand[1]!), 0]} rotation-z={Math.PI / 2} scale={[0.95, 1.6, 0.9]} material={shellM(paint, "sandDome")} {...sh} />
        <Bx args={[0.9, 0.08, 1.0]} position={[BB.hinge + BB.bearing, bo.y - sb.r - 0.03, 0]} material={hl("bearing") ? hotM : steel()} />
        {/* handrails and running boards */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[(bo.x0 + sb.x1) / 2, bo.y + 0.35, s * (bo.r0 + 0.1)]} rotation-z={Math.PI / 2} material={steel("#9a9ea4")}>
              <cylinderGeometry args={[0.022, 0.022, sb.x1 - bo.x0 - 0.4, 8]} />
            </mesh>
            <Bx args={[sb.x1 - fb.x1 - 0.6, 0.06, 0.42]} position={[(sb.x1 + fb.x1) / 2 - 0.3, 1.97, s * 1.45]} material={shellM(paint, "boiler")} {...sh} />
            {/* smoke lifters beside the smokebox */}
            <Bx args={[2.5, 1.9, 0.04]} position={[sb.x0 + 1.4, 3.0, s * 1.5]} rotation-x={s * 0.06} material={shellM(paint, "smokebox")} {...sh} />
          </group>
        ))}
        {/* smokebox front: headlight, number boards, plate */}
        <group position={[sb.x1 + 0.1, 0, 0]}>
          <mesh position={[0.12, 3.75, 0]} rotation-z={Math.PI / 2} material={pick("headlight", paint)} {...sh}>
            <cylinderGeometry args={[0.26, 0.3, 0.42, 28]} />
          </mesh>
          <mesh position={[0.34, 3.75, 0]} rotation-y={Math.PI / 2} material={lampK > 0.05 ? glow("#fff2cc", 1) : glass("#d9e6ee", { opacity: 0.5 })}>
            <circleGeometry args={[0.22, 28]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Bx args={[0.12, 0.3, 0.62]} position={[0.02, 3.8, s * 0.62]} rotation-y={s * 0.35} material={pick("plate", paint)} />
              <NumberFace text={number} size={[0.56, 0.22]} lit={lampK} position={[0.09, 3.8, s * 0.64]} rotation-y={Math.PI / 2 + s * 0.35} />
            </group>
          ))}
          <NumberFace text={number} round size={[0.56, 0.56]} lit={0} position={[0.16, bo.y - 0.05, 0]} rotation-y={Math.PI / 2} />
        </group>
        {lampK > 0.05 && <pointLight position={[sb.x1 + 1.2, 3.75, 0]} color="#ffe9b8" intensity={6 * lampK} distance={18} decay={2} />}
        {/* firebox and ash pan */}
        <mesh geometry={fireboxGeo} material={shellM(graphite, "firebox")} {...sh} />
        <Bx args={[2.0, 0.6, 0.9]} position={[-4.8, 1.55, 0]} material={shellM(paint, "firebox")} />
        {/* cab: walls, windows, roof */}
        <group>
          <Bx args={[cab.x1 - cab.x0, cab.y1 - cab.y0, cab.w]} position={[(cab.x0 + cab.x1) / 2, (cab.y0 + cab.y1) / 2, 0]} material={shellM(paint, "cab")} {...sh} />
          <mesh geometry={roofGeo} material={shellM(paint, "cab")} {...sh} />
          {!shell && [-1, 1].map((s) => (
            <group key={s}>
              {[cab.x0 + 0.65, cab.x0 + 1.55].map((x) => (
                <mesh key={x} position={[x, 3.75, s * (cab.w / 2 + 0.006)]} material={glass("#c7dceb", { opacity: 0.55 })}>
                  <boxGeometry args={[0.7, 0.75, 0.01]} />
                </mesh>
              ))}
              <mesh position={[cab.x1 + 0.006, 3.85, s * 0.95]} material={glass("#c7dceb", { opacity: 0.55 })}>
                <boxGeometry args={[0.01, 0.6, 0.6]} />
              </mesh>
            </group>
          ))}
        </group>
        <Bx args={[0.5, 0.3, 0.5]} position={[BB.drawbar + 0.1, 1.2, 0]} material={steel("#55585d")} />
      </group>

      {/* ============ FRONT: the front engine on the hinge pin ============ */}
      <group name="frontFrame" position={[BB.hinge + gap, 0, 0]} rotation-y={swing}>
        {/* frame plates and the tongue that reaches back between the clevis jaws */}
        {[-1, 1].map((s) => (
          <Bx key={s} args={[BB.pilot - 0.9, 0.7, 0.12]} position={[(BB.pilot - 0.9) / 2 + 0.55, 1.0, s * 0.5]} material={pick("frontFrame", frontM)} {...sh} />
        ))}
        <Bx args={[1.0, 0.4, 0.5]} position={[0.3, 1.0, 0]} material={pick("hinge", pick("frontFrame", frontM))} {...sh} />
        {[0.8, 5.3, 9.0].map((x) => <Bx key={x} args={[0.25, 0.5, 1.0]} position={[x, 1.05, 0]} material={pick("frontFrame", frontM)} {...sh} />)}
        {BB.front.map((x) => [-1, 1].map((s) => <Bx key={`${x}${s}`} args={[0.36, 0.42, 0.2]} position={[x, R, s * 0.5]} material={pick("frontFrame", frontM)} />))}
        {/* the sliding bearing that carries the boiler */}
        <Bx args={[0.8, bo.y - sb.r - 0.07 - 1.3, 0.9]} position={[BB.bearing, (1.3 + bo.y - sb.r - 0.07) / 2, 0]} material={hl("bearing") ? hotM : copper("#b07a3a")} {...sh} />
        {/* front cylinders and saddle under the smokebox */}
        {([-1, 1] as const).map((s) => <Cylinder key={s} x={BB.frontCylX} side={s} material={pick("frontCylinder", frontM)} steamOn={steamK} f={f} />)}
        <Bx args={[CYL.len, 1.08, 1.8]} position={[BB.frontCylX, 1.25, 0]} material={pick("frontCylinder", frontM)} {...sh} />
        <WheelSet xs={BB.front} r={R} turn={wheelTurn} geo={drv} centreM={pick("frontDrivers", frontM)} phase />
        {([-1, 1] as const).map((s) => <Motion key={s} axles={BB.front} cylX={BB.frontCylX} turn={wheelTurn} side={s} m={{ rod: rodM, hot: hotM, hl }} />)}
        {/* leading truck */}
        <group position={[BB.lead.pivot, 0, leadShift]} rotation-y={lead}>
          <Bx args={[1.9, 0.28, 1.25]} position={[0, BB.lead.r + 0.1, 0]} material={pick("leadTruck", frontM)} {...sh} />
          <WheelSet xs={BB.lead.x.map((x) => x - BB.lead.pivot)} r={BB.lead.r} turn={leadTurn} geo={leadW} centreM={pick("leadTruck", paint)} />
        </group>
        {/* pilot deck, footboards, coupler, the two air pumps on the deck */}
        <Bx args={[0.9, 0.18, 2.9]} position={[BB.pilot - 0.5, 1.32, 0]} material={pick("pilot", frontM)} {...sh} />
        <Bx args={[0.6, 0.95, 2.7]} position={[BB.pilot - 0.3, 0.75, 0]} rotation-z={-0.45} material={pick("pilot", frontM)} {...sh} />
        <Bx args={[0.55, 0.22, 0.3]} position={[BB.pilot + 0.05, 0.95, 0]} material={steel("#55585d")} {...sh} />
        {[-1, 1].map((s) => (
          <group key={s} position={[BB.pilot - 0.55, 1.41, s * 0.8]}>
            <mesh position={[0, 0.55, 0]} material={pick("airPumps", paint)} {...sh}>
              <cylinderGeometry args={[0.2, 0.2, 1.1, 20]} />
            </mesh>
            <mesh position={[0, 0.2, 0]} material={pick("airPumps", graphite)}>
              <cylinderGeometry args={[0.24, 0.24, 0.08, 20]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ============ TENDER on the drawbar ============ */}
      {tender && (
        <group position={[BB.drawbar, 0, 0]} rotation-y={tenderYaw}>
          <group position={[-BB.drawbar, 0, 0]} name="tender">
            <mesh geometry={tenderGeo} material={shellM(paint, "tender")} {...sh} />
            <Bx args={[td.x0 - td.x1, 0.35, 1.2]} position={[(td.x0 + td.x1) / 2, 1.25, 0]} material={pick("tender", paint)} {...sh} />
            {[td.front, td.rearT].map((x, i) => {
              const xs = i === 0 ? [0.7, -0.7] : [3.2, 1.6, 0, -1.6, -3.2];
              return (
                <group key={x} position={[x, 0, 0]}>
                  <Bx args={[xs[0]! - xs[xs.length - 1]! + 1.0, 0.3, 1.25]} position={[0, td.r + 0.12, 0]} material={pick("tender", paint)} {...sh} />
                  <WheelSet xs={xs} r={td.r} turn={tenderTurn} geo={tenderW} centreM={pick("tender", paint)} />
                </group>
              );
            })}
          </group>
        </group>
      )}

      {q(smoke) > 0 && <Smoke f={f} k={q(smoke)} at={[stack.x, stack.top + 0.15, 0]} />}
    </group>
  );
};
