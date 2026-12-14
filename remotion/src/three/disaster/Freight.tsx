// Freight (2026-12-14, for v-20261214-42, East Palestine): a North American freight train on the kit's `Track` (gauge 0.36,
// rails at y = 0, front toward +x), with one wheel bearing that overheats, and a trackside heat ("hot box") detector.
// Illustrations, not to scale.
//   - FreightTrain: `kinds` lists the vehicles from the front: "loco" (a road diesel: long hood, cab with windows,
//     exhaust stacks, black and white), "hopper" (a covered hopper: grey slope-sheeted body, roof hatches, chutes
//     under it), "tank" (a tank car: a long cylinder with a dome, walkway and a red diamond placard), "box" (a boxcar);
//     `poses` derail any vehicle (CarPose, as `Train`); `travelled` turns the wheels; `hot` = {car, k} lights one
//     bearing at the end of the leading axle of that car's rear truck (amber → orange → red, sparks and a glow light
//     from k 0.6); `drop` 0..1 lets that axle fall away under the car (the bearing has failed).
//   - HotBearing: the glowing bearing on its own (an axle end with its adapter), `k`, `f`.
//   - HotboxDetector: a trackside detector: a scanner box on a sleeper by each rail, a cabinet with a mast antenna and a
//     lamp; `scan` 0..1 flashes the scanners' beams up at the passing wheels, `alarm` 0..1 lights the lamp red.
// Pure functions of the frame; figures come in through the beat's params, never typed here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { glow } from "../Proc";
import { paintedMetal, steel } from "../materials";
import type { CarPose } from "./Vehicles";

const GAUGE = 0.36, WHEEL_R = 0.1, TRUCK_Y = WHEEL_R;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 20) => Math.round(c01(x) * n) / n;

export type FreightKind = "loco" | "hopper" | "tank" | "box";
export const FREIGHT = { gauge: GAUGE, wheel: WHEEL_R, gap: 0.14, len: { loco: 3.4, hopper: 2.6, tank: 2.9, box: 2.8 } as Record<FreightKind, number> } as const;

const useFreightMats = () => useMemo(() => ({
  steel: steel("#7d8288"),
  dark: paintedMetal("#26282b"),
  black: paintedMetal("#141518"),
  white: paintedMetal("#e9e9e4"),
  hopper: paintedMetal("#9da3a6"),
  hopperDark: paintedMetal("#7f8589"),
  tank: paintedMetal("#2b2d31"),
  box: paintedMetal("#7a3324"),
  glass: new THREE.MeshStandardMaterial({ color: "#2a3a4a", roughness: 0.15, metalness: 0.4, emissive: "#ffd79a", emissiveIntensity: 0.15 }),
  placard: paintedMetal("#c8322b"),
}), []);

/** the glowing end of an axle: the bearing adapter, hot from amber to red */
export const HotBearing: React.FC<{ k: number; f: number; side?: 1 | -1 }> = ({ k, f, side = 1 }) => {
  const kk = q(k);
  const col = useMemo(() => {
    const out: THREE.Material[] = [];
    for (let i = 0; i <= 20; i++) {
      const v = i / 20;
      const c = new THREE.Color("#ffb347").lerp(new THREE.Color("#ff3a12"), c01((v - 0.4) / 0.6));
      out.push(glow(`#${c.getHexString()}`, 0.6 + 0.4 * v));
    }
    return out;
  }, []);
  if (kk <= 0.01) return null;
  const flick = 1 + 0.12 * Math.sin(f * 1.9) + 0.06 * Math.sin(f * 4.3);
  return (
    <group position={[0, 0, side * (GAUGE / 2 + 0.08)]}>
      <mesh rotation-x={Math.PI / 2} material={col[Math.round(kk * 20)]} scale={[1 + 0.25 * kk * flick, 1, 1 + 0.25 * kk * flick]}><cylinderGeometry args={[0.055, 0.055, 0.07, 14]} /></mesh>
      <pointLight intensity={kk * 6 * flick} distance={1.6} color="#ff7a2a" />
      {kk > 0.6
        ? Array.from({ length: 10 }, (_, i) => {
          const a = ((f * 0.07 + i * 0.1) % 1);
          const x = -a * 0.9 - random(`sp${i}`) * 0.1, y = -0.02 + a * 0.12 - a * a * 0.35, z = side * (random(`sz${i}`) * 0.12);
          return <mesh key={i} position={[x, y, z]} material={col[16]} scale={0.014 * (1 - a)}><sphereGeometry args={[1, 6, 4]} /></mesh>;
        })
        : null}
    </group>
  );
};

/** a three-piece freight truck: side frames, bolster, two wheelsets; `hotAxle` lights the leading axle's bearing on +z */
const Truck: React.FC<{ x: number; spin: number; f: number; hot?: number; drop?: number }> = ({ x, spin, f, hot = 0, drop = 0 }) => {
  const M = useFreightMats();
  return (
    <group position={[x, TRUCK_Y, 0]}>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0.02, s * (GAUGE / 2 + 0.06)]} material={M.dark}><boxGeometry args={[0.62, 0.09, 0.04]} /></mesh>)}
      <mesh position={[0, 0.07, 0]} material={M.dark}><boxGeometry args={[0.12, 0.08, GAUGE + 0.16]} /></mesh>
      {[0.2, -0.2].map((dx, i) => {
        const lead = i === 0;
        const fall = lead ? drop : 0;
        return (
          <group key={dx} position={[dx - fall * 0.15, -fall * 0.14, 0]} rotation-x={fall * 0.35}>
            <mesh rotation-x={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.025, 0.025, GAUGE + 0.2, 8]} /></mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[0, 0, s * GAUGE / 2]} rotation-x={Math.PI / 2} rotation-y={spin} material={M.steel}><cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.035, 16]} /></mesh>
            ))}
            {[-1, 1].map((s) => <mesh key={`b${s}`} position={[0, 0, s * (GAUGE / 2 + 0.08)]} rotation-x={Math.PI / 2} material={M.black}><cylinderGeometry args={[0.05, 0.05, 0.06, 12]} /></mesh>)}
            {lead && hot > 0 ? <HotBearing k={hot} f={f} side={1} /> : null}
          </group>
        );
      })}
    </group>
  );
};

/** one freight vehicle of length `len` centred on x = 0, deck at TRUCK_Y + 0.12 */
const Vehicle: React.FC<{ kind: FreightKind; len: number; spin: number; f: number; hot?: number; drop?: number }> = ({ kind, len, spin, f, hot = 0, drop = 0 }) => {
  const M = useFreightMats();
  const deck = TRUCK_Y + 0.16;
  const body = (() => {
    if (kind === "loco") {
      return (
        <group>
          <mesh position={[0, deck + 0.03, 0]} material={M.black}><boxGeometry args={[len, 0.06, 0.74]} /></mesh>
          <mesh position={[-0.25, deck + 0.36, 0]} material={M.black} castShadow><boxGeometry args={[len - 1.0, 0.6, 0.56]} /></mesh>
          <mesh position={[len / 2 - 0.45, deck + 0.44, 0]} material={M.black} castShadow><boxGeometry args={[0.62, 0.78, 0.72]} /></mesh>
          <mesh position={[len / 2 - 0.13, deck + 0.6, 0]} material={M.glass}><boxGeometry args={[0.02, 0.2, 0.6]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[len / 2 - 0.45, deck + 0.62, s * 0.365]} material={M.glass}><boxGeometry args={[0.36, 0.18, 0.01]} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`w${s}`} position={[-0.2, deck + 0.18, s * 0.285]} material={M.white}><boxGeometry args={[len - 1.4, 0.05, 0.005]} /></mesh>)}
          {[-0.4, -0.1].map((x) => <mesh key={x} position={[x, deck + 0.72, 0]} material={M.dark}><cylinderGeometry args={[0.04, 0.05, 0.1, 10]} /></mesh>)}
          <mesh position={[len / 2 + 0.01, deck + 0.3, 0]}><boxGeometry args={[0.02, 0.06, 0.06]} /><meshBasicMaterial color="#fff6d6" toneMapped={false} /></mesh>
        </group>
      );
    }
    if (kind === "hopper") {
      return (
        <group>
          <mesh position={[0, deck + 0.42, 0]} material={M.hopper} castShadow><boxGeometry args={[len - 0.1, 0.56, 0.74]} /></mesh>
          <mesh position={[0, deck + 0.72, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.3]} material={M.hopper}><cylinderGeometry args={[0.37, 0.37, len - 0.1, 18, 1, false]} /></mesh>
          {[-0.75, 0, 0.75].map((x) => <mesh key={x} position={[x, deck + 0.84, 0]} material={M.hopperDark}><boxGeometry args={[0.36, 0.04, 0.22]} /></mesh>)}
          {[-0.7, 0, 0.7].map((x) => (
            <mesh key={`c${x}`} position={[x, deck + 0.06, 0]} rotation-z={Math.PI} material={M.hopperDark}><coneGeometry args={[0.24, 0.26, 4]} /></mesh>
          ))}
          {Array.from({ length: 7 }, (_, i) => [-1, 1].map((s) => (
            <mesh key={`r${i}${s}`} position={[-len / 2 + 0.25 + i * ((len - 0.5) / 6), deck + 0.42, s * 0.375]} material={M.hopperDark}><boxGeometry args={[0.03, 0.56, 0.01]} /></mesh>
          )))}
        </group>
      );
    }
    if (kind === "tank") {
      return (
        <group>
          <mesh position={[0, deck + 0.42, 0]} rotation-z={Math.PI / 2} material={M.tank} castShadow><cylinderGeometry args={[0.36, 0.36, len - 0.3, 22]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * (len - 0.3) / 2, deck + 0.42, 0]} scale={[0.4, 1, 1]} material={M.tank}><sphereGeometry args={[0.36, 18, 12]} /></mesh>)}
          <mesh position={[0, deck + 0.82, 0]} material={M.dark}><cylinderGeometry args={[0.12, 0.12, 0.1, 14]} /></mesh>
          <mesh position={[0, deck + 0.79, 0]} material={M.dark}><boxGeometry args={[0.9, 0.02, 0.36]} /></mesh>
          {[-1, 1].map((s) => <mesh key={`p${s}`} position={[len * 0.3, deck + 0.42, s * 0.365]} rotation-x={s * 0} rotation-z={Math.PI / 4} material={M.placard}><boxGeometry args={[0.13, 0.13, 0.01]} /></mesh>)}
          <mesh position={[0, deck + 0.02, 0]} material={M.dark}><boxGeometry args={[len - 0.2, 0.05, 0.3]} /></mesh>
        </group>
      );
    }
    return <mesh position={[0, deck + 0.4, 0]} material={M.box} castShadow><boxGeometry args={[len - 0.1, 0.72, 0.74]} /></mesh>;
  })();
  return (
    <group>
      {body}
      <Truck x={-len * 0.36} spin={spin} f={f} hot={hot} drop={drop} />
      <Truck x={len * 0.36} spin={spin + 0.7} f={f} />
      {[-1, 1].map((s) => <mesh key={s} position={[s * (len / 2 + 0.04), TRUCK_Y + 0.12, 0]} material={M.dark}><boxGeometry args={[0.1, 0.06, 0.08]} /></mesh>)}
    </group>
  );
};

export type FreightTrainProps = {
  kinds: FreightKind[];
  f: number;
  poses?: CarPose[];
  travelled?: number;
  hot?: { car: number; k: number; drop?: number };
  position?: [number, number, number];
};

/** the train: vehicle 0 at the front, its front end at x = 0, the rest behind it toward -x */
export const FreightTrain: React.FC<FreightTrainProps> = ({ kinds, f, poses = [], travelled = 0, hot, position }) => {
  const spin = travelled / WHEEL_R;
  let x = 0;
  return (
    <group position={position}>
      {kinds.map((kind, i) => {
        const len = FREIGHT.len[kind];
        const cx = x - len / 2;
        x -= len + FREIGHT.gap;
        const p = poses[i] ?? {};
        const h = hot && hot.car === i ? hot : undefined;
        return (
          <group key={i} position={[cx + (p.dx ?? 0), p.dy ?? 0, p.dz ?? 0]} rotation={[p.roll ?? 0, p.yaw ?? 0, p.pitch ?? 0]}>
            <Vehicle kind={kind} len={len} spin={spin} f={f} hot={h?.k ?? 0} drop={h?.drop ?? 0} />
          </group>
        );
      })}
    </group>
  );
};

/** the x of vehicle i's centre (front at 0), and of its rear truck's leading axle, the hot one */
export function freightCarX(kinds: FreightKind[], i: number): number {
  let x = 0;
  for (let j = 0; j < i; j++) x -= FREIGHT.len[kinds[j]!] + FREIGHT.gap;
  return x - FREIGHT.len[kinds[i]!] / 2;
}
export function freightHotX(kinds: FreightKind[], i: number): number {
  return freightCarX(kinds, i) - FREIGHT.len[kinds[i]!] * 0.36 + 0.2;
}

/** a trackside heat detector: scanner boxes by the rails, a cabinet, a mast, a lamp */
export const HotboxDetector: React.FC<{ x: number; scan?: number; alarm?: number; f?: number }> = ({ x, scan = 0, alarm = 0, f = 0 }) => {
  const M = useFreightMats();
  const beam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#7fe0ff", transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), []);
  const lamp = alarm > 0.5 && Math.floor(f / 6) % 2 === 0;
  beam.opacity = 0.55 * c01(scan);
  return (
    <group position={[x, 0, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0.05, s * (GAUGE / 2 + 0.12)]}>
          <mesh material={M.hopperDark}><boxGeometry args={[0.16, 0.08, 0.1]} /></mesh>
          {scan > 0.02 ? <mesh position={[0, 0.14, -s * 0.06]} rotation-x={s * 0.5} material={beam}><coneGeometry args={[0.05, 0.26, 10, 1, true]} /></mesh> : null}
        </group>
      ))}
      <group position={[0, 0, -1.1]}>
        <mesh position={[0, 0.3, 0]} material={M.hopper} castShadow><boxGeometry args={[0.36, 0.6, 0.28]} /></mesh>
        <mesh position={[0.12, 1.0, 0]} material={M.steel}><cylinderGeometry args={[0.015, 0.015, 1.4, 6]} /></mesh>
        <mesh position={[0, 0.7, 0]}><sphereGeometry args={[0.06, 12, 8]} /><meshBasicMaterial color={lamp ? "#ff2a1a" : alarm > 0.5 ? "#5a1410" : "#2a3a2a"} toneMapped={false} /></mesh>
        {lamp ? <pointLight position={[0, 0.7, 0.1]} intensity={4} distance={2.5} color="#ff3020" /> : null}
      </group>
    </group>
  );
};
