// Coaster (2026-12-07, for v-20261207-41 Mindbender): a steel looping coaster and an indoor mall atrium.
// `CoasterTrack` draws twin tubular rails and a spine along a curve that lies in the x-y plane (it may drift
// in z so a loop's exit passes beside its entry), with cross-ties and support columns. `coasterPose` puts a
// car on it (its up points to the inside of a loop). `CoasterCar` is one car: a moulded body with two
// rows of seats and lap bars, a chassis, and four wheel sets (road wheel on top of the rail, upstop under
// it, guide wheel at the side) bolted to the frame by a plate with four bolts; `hot` walks one set along the
// ramp, `loose` rattles it and backs its bolts out, `drop` lets it fall away. `MallAtrium` is a glass-roofed
// shopping-mall hall: tiled floor, two levels of lit shopfronts with balcony rails, concrete pillars, a roof
// truss with glazing. Illustrations, not to scale.
import type { ThreeElements } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "../core";
import { glow } from "../Proc";
import { rampColor, useDLook } from "./look";

type Group = ThreeElements["group"];
const sh = { castShadow: true, receiveShadow: true } as const;

/** The gauge: rails sit at z = ±COASTER.gauge/2 in the car's space, the rail tube radius, the car's size. */
export const COASTER = { gauge: 0.36, rail: 0.035, carL: 0.78, carW: 0.5, wheel: 0.045 } as const;

/** A smooth curve through the points (Catmull-Rom, centripetal). */
export function coasterCurve(points: V3[]): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
}

/** The pose of a car at u (0..1 along the curve): position on the track's centre line and a quaternion
 * whose x is along the track and whose y is the track's "up" (toward the inside of a loop). */
export function coasterPose(curve: THREE.Curve<THREE.Vector3>, u: number): { pos: THREE.Vector3; quat: THREE.Quaternion; up: THREE.Vector3; tan: THREE.Vector3 } {
  const uu = Math.min(1, Math.max(0, u));
  const pos = curve.getPointAt(uu);
  const tan = curve.getTangentAt(uu).normalize();
  const up = new THREE.Vector3(-tan.y, tan.x, 0);
  if (up.lengthSq() < 1e-6) up.set(0, 1, 0);
  up.normalize();
  const side = new THREE.Vector3().crossVectors(tan, up).normalize();
  const m = new THREE.Matrix4().makeBasis(tan, up, side);
  return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m), up, tan };
}

export type CoasterTrackProps = Group & {
  points: V3[];
  /** rail colour (the ride's paint) */
  color?: string;
  /** support columns down to y = 0 where the track runs upright */
  supports?: boolean;
  /** a stretch (u0..u1) glowing along the ramp at `hot` 0..1 */
  hot?: { u: [number, number]; k: number };
};

/** CoasterTrack: twin tubular rails, a heavier spine below them, cross-ties and support columns. */
export const CoasterTrack: React.FC<CoasterTrackProps> = ({ points, color = "#d0352b", supports = true, hot, ...g }) => {
  const { paint } = useDLook();
  const curve = useMemo(() => coasterCurve(points), [JSON.stringify(points)]);
  const geo = useMemo(() => {
    const n = 320;
    const rail = (off: number, dy: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= n; i++) {
        const { pos, up, tan } = coasterPose(curve, i / n);
        const side = new THREE.Vector3().crossVectors(tan, up).normalize();
        pts.push(pos.clone().addScaledVector(side, off).addScaledVector(up, dy));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, COASTER.rail, 8);
    };
    const spine = (() => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= n; i++) {
        const { pos, up } = coasterPose(curve, i / n);
        pts.push(pos.clone().addScaledVector(up, -0.17));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, COASTER.rail * 1.7, 8);
    })();
    return { l: rail(-COASTER.gauge / 2, 0), r: rail(COASTER.gauge / 2, 0), spine };
  }, [curve]);
  const ties = useMemo(() => {
    const len = curve.getLength();
    const count = Math.floor(len / 0.32);
    return Array.from({ length: count }, (_, i) => coasterPose(curve, (i + 0.5) / count));
  }, [curve]);
  const cols = useMemo(() => {
    const out: { x: number; z: number; y: number }[] = [];
    const len = curve.getLength();
    const count = Math.floor(len / 1.3);
    for (let i = 0; i <= count; i++) {
      const { pos, up } = coasterPose(curve, i / count);
      if (up.y > 0.8 && pos.y > 0.35) out.push({ x: pos.x, z: pos.z, y: pos.y - 0.2 });
    }
    return out;
  }, [curve]);
  const railMat = paint("accent", color);
  const hotMat = hot && hot.k > 0 ? glow("#" + rampColor(hot.k).getHexString(), 1) : null;
  return (
    <group {...g}>
      <mesh geometry={geo.l} material={railMat} {...sh} />
      <mesh geometry={geo.r} material={railMat} {...sh} />
      <mesh geometry={geo.spine} material={railMat} {...sh} />
      {ties.map((p, i) => {
        const u = (i + 0.5) / ties.length;
        const lit = hotMat && hot && u >= hot.u[0] && u <= hot.u[1];
        return (
          <group key={i} position={p.pos} quaternion={p.quat}>
            <mesh position={[0, -0.09, 0]} material={lit ? hotMat! : paint("steel", "#8b8f94")} {...sh}><boxGeometry args={[0.04, 0.16, COASTER.gauge + 0.04]} /></mesh>
          </group>
        );
      })}
      {supports && cols.map((c, i) => (
        <group key={`c${i}`} position={[c.x, 0, c.z]}>
          <mesh position={[0, c.y / 2, 0]} material={railMat} {...sh}><cylinderGeometry args={[0.07, 0.09, c.y, 12]} /></mesh>
          <mesh position={[0, 0.03, 0]} material={paint("concrete", "#9a958c")} {...sh}><cylinderGeometry args={[0.16, 0.18, 0.06, 14]} /></mesh>
        </group>
      ))}
    </group>
  );
};

export type CoasterCarProps = Group & {
  /** body and seat colours */
  livery?: { body?: string; stripe?: string; seat?: string; bar?: string };
  /** which wheel set is the story's (0 front-left, 1 front-right, 2 rear-left, 3 rear-right) */
  part?: number;
  /** that set's stress 0..1 (grey → amber → red) */
  hot?: number;
  /** 0..1: the set rattles and its bolts back out (story frames drive it) */
  loose?: number;
  /** 0..1: the set falls away from the car (down and back, tumbling) */
  drop?: number;
  /** the frame, for the rattle */
  t?: number;
  /** hide the wheel sets (e.g. for a far shot) */
  wheels?: boolean;
};

/** One wheel set in the car's space at its corner: plate, bracket, road / upstop / guide wheels, 4 bolts. */
const WheelSet: React.FC<{ side: number; hotMat: THREE.Material | null; loose: number; t: number; paint: ReturnType<typeof useDLook>["paint"] }> = ({ side, hotMat, loose, t, paint }) => {
  const steel = hotMat ?? paint("steel", "#9aa0a6");
  const nylon = paint("dark", "#3a3d42");
  const r = COASTER.wheel, rr = COASTER.rail;
  const out = loose * 0.05;
  return (
    <group>
      {/* mounting plate under the chassis, bolted up into the frame */}
      <mesh position={[0, 0.1, 0]} material={steel} {...sh}><boxGeometry args={[0.16, 0.025, 0.12]} /></mesh>
      {[[-0.05, -0.035], [0.05, -0.035], [-0.05, 0.035], [0.05, 0.035]].map(([x, z], i) => (
        <group key={i} position={[x!, 0.125 - out * (0.6 + 0.4 * Math.sin(t / 3 + i)), z!]} rotation-y={loose * (3 + i) + (loose > 0 ? t * 0.05 * loose : 0)}>
          <mesh material={hotMat ?? paint("metal", "#c9ced4")} castShadow><cylinderGeometry args={[0.016, 0.016, 0.02, 6]} /></mesh>
          <mesh position={[0, -0.03, 0]} material={paint("metal", "#c9ced4")}><cylinderGeometry args={[0.007, 0.007, 0.05 + out, 6]} /></mesh>
        </group>
      ))}
      {/* the bracket hangs round the outside of the rail */}
      <mesh position={[0, 0.02, side * (rr + r * 0.9 + 0.02)]} material={steel} {...sh}><boxGeometry args={[0.13, 0.2, 0.025]} /></mesh>
      {/* road wheel on top of the rail, upstop under it (axes across the track), guide wheel at the side (axis up) */}
      {[-0.035, 0.035].map((x, i) => (
        <group key={i}>
          <mesh position={[x, rr + r, 0]} rotation-x={Math.PI / 2} material={nylon} {...sh}><cylinderGeometry args={[r, r, 0.04, 16]} /></mesh>
          <mesh position={[x, -(rr + r * 0.8), 0]} rotation-x={Math.PI / 2} material={nylon} {...sh}><cylinderGeometry args={[r * 0.8, r * 0.8, 0.035, 14]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0, side * (rr + r * 0.75)]} material={nylon} {...sh}><cylinderGeometry args={[r * 0.75, r * 0.75, 0.035, 14]} /></mesh>
      <mesh position={[0, rr + r, side * 0.03]} material={steel}><boxGeometry args={[0.1, 0.02, 0.06]} /></mesh>
    </group>
  );
};

/** CoasterCar: one car of a looping coaster, its origin on the track's centre line (rails at z = ±gauge/2). */
export const CoasterCar: React.FC<CoasterCarProps> = ({ livery = {}, part = 2, hot = 0, loose = 0, drop = 0, t = 0, wheels = true, ...g }) => {
  const { paint } = useDLook();
  const body = paint("body", livery.body ?? "#2c5fb0");
  const stripe = paint("trim", livery.stripe ?? "#f2c230");
  const seat = paint("dark", livery.seat ?? "#23262b");
  const bar = paint("metal", livery.bar ?? "#c9ced4");
  const hotMat = hot > 0 ? glow("#" + rampColor(hot).getHexString(), 1) : null;
  const L = COASTER.carL, W = COASTER.carW, half = COASTER.gauge / 2;
  const corners: [number, number][] = [[L * 0.3, -1], [L * 0.3, 1], [-L * 0.3, -1], [-L * 0.3, 1]];
  return (
    <group {...g}>
      {/* chassis and frame rails */}
      <mesh position={[0, 0.14, 0]} material={paint("steel", "#6d7278")} {...sh}><boxGeometry args={[L * 0.9, 0.04, W * 0.7]} /></mesh>
      {/* the moulded body: a tub with a rounded nose */}
      <mesh position={[0, 0.27, 0]} material={body} {...sh}><boxGeometry args={[L * 0.82, 0.22, W]} /></mesh>
      <mesh position={[L * 0.41, 0.27, 0]} rotation-x={Math.PI / 2} material={body} {...sh}><cylinderGeometry args={[0.11, 0.11, W, 16, 1, false, 0, Math.PI]} /></mesh>
      <mesh position={[0, 0.3, W / 2 + 0.003]} material={stripe}><boxGeometry args={[L * 0.8, 0.04, 0.006]} /></mesh>
      <mesh position={[0, 0.3, -W / 2 - 0.003]} material={stripe}><boxGeometry args={[L * 0.8, 0.04, 0.006]} /></mesh>
      {/* two rows of seats with high backs, and lap bars */}
      {[0.12, -0.2].map((x, i) => (
        <group key={i} position={[x, 0.38, 0]}>
          <mesh position={[0, 0, 0]} material={seat} {...sh}><boxGeometry args={[0.18, 0.05, W * 0.86]} /></mesh>
          <mesh position={[-0.08, 0.1, 0]} material={seat} {...sh}><boxGeometry args={[0.04, 0.2, W * 0.86]} /></mesh>
          <mesh position={[0.07, 0.09, 0]} rotation-x={Math.PI / 2} material={bar} castShadow><cylinderGeometry args={[0.012, 0.012, W * 0.8, 8]} /></mesh>
        </group>
      ))}
      {wheels && corners.map(([x, s], i) => {
        const mine = i === part;
        const d = mine ? drop : 0;
        if (mine && d >= 1) return null;
        const rattle = mine ? loose * 0.012 * Math.sin(t * 2.3) : 0;
        return (
          <group key={i} position={[x - d * 0.6, -d * 1.4 + rattle, s * half + s * d * 0.3]} rotation={[d * 2.2 * s, 0, d * 1.6]}>
            <WheelSet side={s} hotMat={mine ? hotMat : null} loose={mine ? loose : 0} t={t} paint={paint} />
          </group>
        );
      })}
    </group>
  );
};

export type MallAtriumProps = Group & {
  /** hall size: width (x), depth (z), height of the roof (y) */
  size?: [number, number, number];
  /** concrete pillars on the floor (x, z) */
  pillars?: [number, number][];
  /** 0..1: the shop lights (1 open, 0 after hours) */
  lights?: number;
  seed?: string;
};

/** MallAtrium: a glass-roofed shopping-mall hall around the ride, the camera inside it. */
export const MallAtrium: React.FC<MallAtriumProps> = ({ size = [24, 14, 9], pillars = [], lights = 1, seed = "mall", ...g }) => {
  const { paint } = useDLook();
  const [W, D, H] = size;
  const tile = paint("ground", "#cbbfa8");
  const wall = paint("concrete", "#d8cdb8");
  const level = 3.2;
  const shops = useMemo(() => Array.from({ length: 2 * 12 }, (_, i) => ({
    lv: Math.floor(i / 12), i: i % 12,
    c: ["#f5d38a", "#9fd3e6", "#f3a6a0", "#c6e3a1", "#f7e3b5", "#b9b0e8"][Math.floor(rnd(seed, i) * 6)]!,
    on: rnd(seed, i + 40) > 0.15,
  })), [seed]);
  return (
    <group {...g}>
      {/* the tiled floor with a darker inlay ring */}
      <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2} material={tile} receiveShadow><planeGeometry args={[W, D]} /></mesh>
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[-W / 2 + (i * W) / 12, 0.001, 0]} rotation-x={-Math.PI / 2} material={paint("dark", "#8f8572")}><planeGeometry args={[0.03, D]} /></mesh>
      ))}
      {/* the back wall: two levels of shopfronts with lit windows and balcony rails */}
      <mesh position={[0, H / 2, -D / 2]} material={wall} receiveShadow><boxGeometry args={[W, H, 0.2]} /></mesh>
      {shops.map((s) => {
        const x = -W / 2 + 1 + s.i * ((W - 2) / 11);
        const y = 0.9 + s.lv * level;
        return (
          <group key={`${s.lv}-${s.i}`} position={[x, y, -D / 2 + 0.11]}>
            <mesh material={s.on ? glow(s.c, 0.35 + 0.55 * lights) : paint("dark", "#2a2c30")}><planeGeometry args={[1.5, 1.5]} /></mesh>
            <mesh position={[0, 1.0, 0.01]} material={paint("dark", "#2e2b27")}><planeGeometry args={[1.6, 0.3]} /></mesh>
            <mesh position={[0, 1.0, 0.02]} material={glow(s.c, 0.5 * lights + 0.1)}><planeGeometry args={[0.9, 0.12]} /></mesh>
          </group>
        );
      })}
      {[level].map((y, i) => (
        <group key={i}>
          <mesh position={[0, y - 0.1, -D / 2 + 0.9]} material={wall} {...sh}><boxGeometry args={[W, 0.25, 1.6]} /></mesh>
          <mesh position={[0, y + 0.45, -D / 2 + 1.7]} material={paint("glass", "#9fc0c8")}><boxGeometry args={[W, 0.7, 0.03]} /></mesh>
          <mesh position={[0, y + 0.82, -D / 2 + 1.7]} material={paint("metal", "#c9ced4")}><boxGeometry args={[W, 0.05, 0.06]} /></mesh>
        </group>
      ))}
      {/* side walls */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * W / 2, H / 2, 0]} material={wall} receiveShadow><boxGeometry args={[0.2, H, D]} /></mesh>)}
      {/* the roof truss and glazing */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-W / 2 + (i * W) / 8, H, 0]} material={paint("steel", "#e8e4dc")} castShadow><boxGeometry args={[0.12, 0.25, D]} /></mesh>
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={`r${i}`} position={[0, H + 0.05, -D / 2 + (i * D) / 4]} material={paint("steel", "#e8e4dc")}><boxGeometry args={[W, 0.12, 0.1]} /></mesh>
      ))}
      <mesh position={[0, H + 0.2, 0]} rotation-x={Math.PI / 2} material={paint("glass", "#bcd6e0")}><planeGeometry args={[W, D]} /></mesh>
      {/* pillars: round concrete columns with a capital */}
      {pillars.map(([x, z], i) => (
        <group key={`p${i}`} position={[x, 0, z]}>
          <mesh position={[0, H / 2, 0]} material={wall} {...sh}><cylinderGeometry args={[0.3, 0.3, H, 20]} /></mesh>
          <mesh position={[0, H - 0.2, 0]} material={wall} {...sh}><cylinderGeometry args={[0.45, 0.3, 0.4, 20]} /></mesh>
          <mesh position={[0, 0.1, 0]} material={wall} {...sh}><cylinderGeometry args={[0.36, 0.38, 0.2, 20]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** A point given in a car's own space (x along the track, y up, z across), in world space. */
export function carLocal(pos: THREE.Vector3, quat: THREE.Quaternion, local: V3): V3 {
  const w = new THREE.Vector3(...local).applyQuaternion(quat).add(pos);
  return [w.x, w.y, w.z];
}

/** A car leaving the track: from its pose on the rail, its rear swings out by `yaw` (radians about the world's
 * up, pivoting on the car's front), its loose corner rolls up by `roll`, the whole car lifts by `lift` and slides
 * `slide` toward +z; then, with `to` and `k`, it moves on toward the point `to` (k 0..1). */
export function carOffTrack(pose: { pos: THREE.Vector3; quat: THREE.Quaternion }, o: { yaw?: number; roll?: number; lift?: number; slide?: number; to?: V3; k?: number }): { pos: THREE.Vector3; quat: THREE.Quaternion } {
  const { yaw = 0, roll = 0, lift = 0, slide = 0, to, k = 0 } = o;
  const front = pose.pos.clone().add(new THREE.Vector3(COASTER.carL / 2, 0, 0).applyQuaternion(pose.quat));
  const qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  const qr = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), roll);
  const quat = qy.multiply(pose.quat.clone()).multiply(qr);
  let pos = front.add(new THREE.Vector3(-COASTER.carL / 2, 0, 0).applyQuaternion(quat)).add(new THREE.Vector3(0, lift, slide));
  if (to && k > 0) pos = pos.lerp(new THREE.Vector3(...to), Math.min(1, k));
  return { pos, quat };
}
