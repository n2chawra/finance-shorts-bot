// Convoy (2026-12-29, for v-20261229-21): what drives in and out of a cargo jet, and the air base round it, in metres,
// front toward +x, ground y = 0, origin at the vehicle's centre on the ground. `Abrams` (an M1-shaped main battle tank:
// tracks with seven road wheels a side under side skirts, a sloped glacis, the flat angular turret with its long gun,
// mantlet, sights, hatches and bustle rack; `turret` yaw, `gun` elevation, `roll` turns the wheels, `dust`), `ArmyTruck`
// (a cab-over three-axle military truck: `bed` "cargo" with a canvas cover or "flat" at `TRUCK.bedY`, `roll`, `reverse`
// white reversing lamps, `brake`), `Pickup` (a full-size pickup with a driver's `Bust3D` head behind the glass, `roll`,
// `steer`, `reverse`), `UtilityTrailer` (origin at the hitch, the trailer behind it toward -x; `roll`), `HeightPole` (a
// striped pole with a fixed cyan mark at `mark` and an amber ring sliding to `ring`), `PerimeterFence` (chain-link along x
// with posts, a top wire and a gate gap), `WrightFlyer` (the 1903 Flyer: two fabric wings 12.3 m across on struts, the
// forward elevator, twin rudders, two pusher propellers turned by `prop`, the pilot lying on the lower wing) and `TapeRun`
// (a measuring tape that unreels from `from` to `to` by `k`, with a case and ticks). Geometry only, no figures.
// Illustrations, not to scale where marked. Not in index.ts: import the file.
import React from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { clamp01, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { glass, paintedMetal, rubber, steel } from "./materials";
import { Bust3D } from "./Face3D";

type Group = ThreeElements["group"];
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

const Wheel: React.FC<{ r: number; w: number; at: V3; roll?: number; hub?: string }> = ({ r, w, at, roll = 0, hub = "#5c6158" }) => (
  <group position={at} rotation-z={-roll / r}>
    <mesh rotation-x={Math.PI / 2} material={rubber("#1f2022")} castShadow><cylinderGeometry args={[r, r, w, 24]} /></mesh>
    <mesh rotation-x={Math.PI / 2} material={paintedMetal(hub)}><cylinderGeometry args={[r * 0.58, r * 0.58, w + 0.02, 6]} /></mesh>
  </group>
);

export type AbramsProps = Group & { turret?: number; gun?: number; roll?: number; color?: string; lit?: number };
/** An M1-shaped tank, about 7.9 m hull, 9.8 m with the gun forward, 3.7 m wide, 2.4 m tall. */
export const Abrams: React.FC<AbramsProps> = ({ turret = 0, gun = 0, roll = 0, color = "#b9a57c", lit = 0, ...g }) => {
  const paint = paintedMetal(color);
  const dark = paintedMetal("#6d6450");
  const trackM = rubber("#2a2a2a");
  const hull = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.9, 0.55); s.lineTo(3.2, 0.55); s.lineTo(3.95, 1.05); s.lineTo(3.4, 1.75); s.lineTo(-3.9, 1.85); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
    e.translate(0, 0, -1.2);
    return e;
  }, []);
  const tur = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(2.0, 0); s.lineTo(1.2, 1.55); s.lineTo(-2.4, 1.65); s.lineTo(-2.7, 0.9); s.lineTo(-2.7, -0.9); s.lineTo(-2.4, -1.65); s.lineTo(1.2, -1.55); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.72, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.1, bevelSegments: 2 });
    e.rotateX(-Math.PI / 2);
    return e;
  }, []);
  const l = q(lit);
  return (
    <group {...g}>
      {([1, -1] as const).map((sd) => (
        <group key={sd} position={[0, 0, sd * 1.5]}>
          <mesh position={[0, 0.5, 0]} material={trackM} castShadow><BevelGeometry args={[7.7, 0.95, 0.64]} /></mesh>
          {Array.from({ length: 7 }, (_, i) => -2.9 + i * 0.95).map((x) => (
            <Wheel key={x} r={0.36} w={0.5} at={[x, 0.38, sd * 0.1]} roll={roll} hub="#8a7d5d" />
          ))}
          <Wheel r={0.42} w={0.5} at={[-3.55, 0.75, sd * 0.1]} roll={roll} hub="#6d6450" />
          <Wheel r={0.38} w={0.5} at={[3.55, 0.78, sd * 0.1]} roll={roll} hub="#6d6450" />
          {/* side skirt */}
          <mesh position={[-0.2, 1.12, sd * 0.36]} material={paint} castShadow><BevelGeometry args={[7.2, 0.62, 0.08]} /></mesh>
        </group>
      ))}
      <mesh geometry={hull} material={paint} castShadow receiveShadow />
      {/* turret */}
      <group position={[0.1, 1.86, 0]} rotation-y={turret}>
        <mesh geometry={tur} material={paint} castShadow />
        <group position={[2.0, 0.42, 0]} rotation-z={gun}>
          <mesh position={[0.1, 0, 0]} material={dark}><BevelGeometry args={[0.5, 0.5, 0.75]} /></mesh>
          <mesh position={[2.9, 0, 0]} rotation-z={Math.PI / 2} material={paint} castShadow><cylinderGeometry args={[0.085, 0.11, 5.4, 14]} /></mesh>
          <mesh position={[3.0, 0, 0]} rotation-z={Math.PI / 2} material={paint}><cylinderGeometry args={[0.15, 0.15, 0.8, 14]} /></mesh>
        </group>
        <mesh position={[-0.4, 0.9, 0.7]} material={dark}><cylinderGeometry args={[0.38, 0.4, 0.22, 16]} /></mesh>
        <mesh position={[0.6, 0.95, -0.8]} material={dark}><BevelGeometry args={[0.5, 0.36, 0.4]} /></mesh>
        <mesh position={[0.3, 0.88, 0.95]} material={glass("#253545")}><BevelGeometry args={[0.3, 0.2, 0.3]} /></mesh>
        <mesh position={[-2.9, 0.45, 0]} material={steel("#6b6553")}><BevelGeometry args={[0.6, 0.5, 2.8]} /></mesh>
        {l > 0 && <mesh position={[-0.2, 0.36, 0]} scale={[2.9, 0.5, 2.0]} material={glow("#ffb23e", 0.25 * l)} userData={{ noClip: true }}><sphereGeometry args={[1, 16, 10]} /></mesh>}
      </group>
    </group>
  );
};

/** Dimensions of the truck (bed top height, length, width). */
export const TRUCK = { bedY: 1.45, len: 7.0, w: 2.44 };
export type ArmyTruckProps = Group & { bed?: "cargo" | "flat"; roll?: number; reverse?: number; brake?: number; color?: string };
/** A cab-over three-axle military truck, about 7 m long, 2.44 m wide. */
export const ArmyTruck: React.FC<ArmyTruckProps> = ({ bed = "cargo", roll = 0, reverse = 0, brake = 0, color = "#6e7150", ...g }) => {
  const paint = paintedMetal(color);
  const dark = paintedMetal("#3c3f33");
  const canvas = mat("clay", "#7c7a5a", { sheen: 0.2 });
  return (
    <group {...g}>
      {[2.45, -1.0, -2.55].map((x) => ([1, -1] as const).map((sd) => (
        <Wheel key={`${x}${sd}`} r={0.55} w={0.42} at={[x, 0.55, sd * 0.98]} roll={roll} />
      )))}
      <mesh position={[0, 0.95, 0]} material={dark} castShadow><BevelGeometry args={[6.8, 0.3, 1.1]} /></mesh>
      {/* cab */}
      <mesh position={[2.55, 1.95, 0]} material={paint} castShadow><BevelGeometry args={[1.9, 1.75, TRUCK.w]} /></mesh>
      <mesh position={[3.51, 2.25, 0]} material={glass("#22303c")}><BevelGeometry args={[0.04, 0.75, 2.1]} /></mesh>
      {([1, -1] as const).map((sd) => <mesh key={sd} position={[2.75, 2.25, sd * 1.23]} material={glass("#22303c")}><BevelGeometry args={[0.9, 0.7, 0.03]} /></mesh>)}
      <mesh position={[3.53, 1.35, 0]} material={dark}><BevelGeometry args={[0.1, 0.5, 2.2]} /></mesh>
      {([1, -1] as const).map((sd) => <mesh key={`h${sd}`} position={[3.55, 1.55, sd * 0.9]} material={glow("#fff3c4", 0.8)}><circleGeometry args={[0.12, 12]} /></mesh>)}
      {/* bed */}
      <mesh position={[-1.05, TRUCK.bedY - 0.1, 0]} material={paint} castShadow receiveShadow><BevelGeometry args={[4.7, 0.2, TRUCK.w]} /></mesh>
      {bed === "cargo" ? (
        <>
          {([1, -1] as const).map((sd) => <mesh key={sd} position={[-1.05, TRUCK.bedY + 0.3, sd * 1.17]} material={paint}><BevelGeometry args={[4.7, 0.6, 0.08]} /></mesh>)}
          <mesh position={[-1.05, TRUCK.bedY + 1.0, 0]} material={canvas} castShadow><BevelGeometry args={[4.6, 1.5, 2.36]} radius={0.25} /></mesh>
        </>
      ) : (
        <mesh position={[1.45, TRUCK.bedY + 0.45, 0]} material={dark}><BevelGeometry args={[0.12, 0.9, 2.3]} /></mesh>
      )}
      {/* rear lamps: red brake, white reversing */}
      {([1, -1] as const).map((sd) => (
        <group key={`r${sd}`} position={[-3.42, 1.05, sd * 1.0]}>
          <mesh position={[0, 0, 0]} rotation-y={-Math.PI / 2} material={glow("#ff3030", 0.35 + 0.6 * q(brake))}><planeGeometry args={[0.2, 0.14]} /></mesh>
          <mesh position={[0, 0, -sd * 0.25]} rotation-y={-Math.PI / 2} material={reverse > 0.02 ? glow("#ffffff", 0.4 + 0.6 * q(reverse)) : dark}><planeGeometry args={[0.2, 0.14]} /></mesh>
        </group>
      ))}
      {reverse > 0.05 && <pointLight position={[-4.2, 1.1, 0]} intensity={12 * q(reverse)} distance={6} color="#ffffff" />}
    </group>
  );
};

export type PickupProps = Group & { roll?: number; steer?: number; reverse?: number; color?: string; turn?: number };
/** A full-size pickup, about 5.8 m long, with a driver behind the glass; the hitch at PICKUP.hitch. */
export const PICKUP = { hitch: [-3.05, 0.55, 0] as V3, len: 5.8 };
export const Pickup: React.FC<PickupProps> = ({ roll = 0, steer = 0, reverse = 0, color = "#a8352c", turn = 0, ...g }) => {
  const paint = paintedMetal(color);
  const dark = paintedMetal("#2c2e31");
  return (
    <group {...g}>
      {[1.75, -1.75].map((x) => ([1, -1] as const).map((sd) => (
        <group key={`${x}${sd}`} position={[x, 0, sd * 0.86]} rotation-y={x > 0 ? steer : 0}>
          <Wheel r={0.42} w={0.3} at={[0, 0.42, 0]} roll={roll} hub="#b9bec4" />
        </group>
      )))}
      <mesh position={[0.1, 0.85, 0]} material={paint} castShadow><BevelGeometry args={[5.6, 0.7, 2.0]} radius={0.12} /></mesh>
      <mesh position={[2.15, 1.25, 0]} material={paint} castShadow><BevelGeometry args={[1.5, 0.3, 1.98]} /></mesh>
      <mesh position={[0.35, 1.6, 0]} material={paint} castShadow><BevelGeometry args={[2.1, 1.0, 1.92]} radius={0.15} /></mesh>
      <mesh position={[1.42, 1.62, 0]} rotation-z={0.42} material={glass("#283846")}><BevelGeometry args={[0.04, 0.82, 1.7]} /></mesh>
      {([1, -1] as const).map((sd) => <mesh key={sd} position={[0.35, 1.7, sd * 0.965]} material={glass("#283846")}><BevelGeometry args={[1.7, 0.55, 0.02]} /></mesh>)}
      <mesh position={[-1.85, 1.4, 0]} material={paint}><BevelGeometry args={[2.2, 0.4, 1.98]} /></mesh>
      <mesh position={[-1.85, 1.2, 0]} material={dark}><BevelGeometry args={[2.1, 0.06, 1.8]} /></mesh>
      <mesh position={[2.95, 0.75, 0]} material={steel("#c9cdd2")}><BevelGeometry args={[0.12, 0.3, 1.9]} /></mesh>
      <mesh position={[PICKUP.hitch[0] + 0.15, PICKUP.hitch[1], 0]} material={steel()}><BevelGeometry args={[0.4, 0.1, 0.1]} /></mesh>
      {([1, -1] as const).map((sd) => <mesh key={`w${sd}`} position={[-2.96, 1.1, sd * 0.8]} rotation-y={-Math.PI / 2} material={reverse > 0.02 ? glow("#ffffff", 0.4 + 0.6 * q(reverse)) : glow("#ff3a2a", 0.5)}><planeGeometry args={[0.18, 0.3]} /></mesh>)}
      {/* the driver */}
      <Bust3D position={[0.4, 1.45, 0.42]} rotation-y={Math.PI / 2 + turn} scale={0.15} shirt="#4b6a8c" hair="#5b4a3a" blink="pickup-driver" />
    </group>
  );
};

/** A utility trailer behind its hitch (origin at the hitch ball, the trailer along -x). */
export const UtilityTrailer: React.FC<Group & { roll?: number; color?: string }> = ({ roll = 0, color = "#5a6a78", ...g }) => {
  const paint = paintedMetal(color);
  return (
    <group {...g}>
      <mesh position={[-0.75, 0.0, 0]} material={steel("#5f646a")}><BevelGeometry args={[1.5, 0.12, 0.12]} /></mesh>
      <mesh position={[-3.3, 0.6, 0]} material={paint} castShadow><BevelGeometry args={[3.6, 0.15, 1.9]} /></mesh>
      {([1, -1] as const).map((sd) => <mesh key={sd} position={[-3.3, 0.95, sd * 0.93]} material={paint} castShadow><BevelGeometry args={[3.6, 0.55, 0.06]} /></mesh>)}
      <mesh position={[-5.08, 0.95, 0]} material={paint}><BevelGeometry args={[0.06, 0.55, 1.9]} /></mesh>
      {([1, -1] as const).map((sd) => <Wheel key={`w${sd}`} r={0.36} w={0.22} at={[-3.4, 0.0 + 0.36 - 0.55 + 0.55, sd * 1.08]} roll={roll} hub="#9aa0a6" />)}
    </group>
  );
};

/** A striped height pole: red and white bands to `h`, a cyan mark fixed at `mark`, an amber ring at `ring`. */
export const HeightPole: React.FC<Group & { h?: number; mark?: number; ring?: number; lit?: number }> = ({ h = 4.5, mark = 1.45, ring = 2.65, lit = 1, ...g }) => {
  const n = Math.round(h / 0.5);
  return (
    <group {...g}>
      <mesh position={[0, 0.06, 0]} material={paintedMetal("#3c4046")}><cylinderGeometry args={[0.45, 0.5, 0.12, 20]} /></mesh>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[0, 0.25 + i * 0.5, 0]} material={paintedMetal(i % 2 ? "#e9ecef" : "#c9372c")} castShadow><cylinderGeometry args={[0.09, 0.09, 0.5, 12]} /></mesh>
      ))}
      <mesh position={[0, mark, 0]} rotation-x={Math.PI / 2} material={glow("#5fe3ff", 0.9 * q(lit))}><torusGeometry args={[0.32, 0.05, 8, 28]} /></mesh>
      <mesh position={[0, mark, 0]} material={glow("#5fe3ff", 0.6 * q(lit))}><boxGeometry args={[1.1, 0.05, 0.05]} /></mesh>
      <mesh position={[0, ring, 0]} rotation-x={Math.PI / 2} material={glow("#ffb23e", 0.95 * q(lit))}><torusGeometry args={[0.24, 0.07, 10, 28]} /></mesh>
    </group>
  );
};

/** Chain-link fence along x from x0 to x1 at z = 0, posts every 3 m, a gate gap between gap[0] and gap[1]. */
export const PerimeterFence: React.FC<Group & { x0?: number; x1?: number; gap?: [number, number] }> = ({ x0 = -60, x1 = 60, gap, ...g }) => {
  const post = steel("#8d9399");
  const meshM = React.useMemo(() => new THREE.MeshStandardMaterial({ color: "#9aa2aa", metalness: 0.6, roughness: 0.5, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }), []);
  const runs: [number, number][] = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  return (
    <group {...g}>
      {runs.map(([a, b]) => (
        <group key={a}>
          <mesh position={[(a + b) / 2, 1.1, 0]} material={meshM}><planeGeometry args={[b - a, 2.2]} /></mesh>
          <mesh position={[(a + b) / 2, 2.2, 0]} rotation-z={Math.PI / 2} material={post}><cylinderGeometry args={[0.03, 0.03, b - a, 6]} /></mesh>
          {Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => a + i * 3).map((x) => (
            <mesh key={x} position={[x, 1.2, 0]} material={post} castShadow><cylinderGeometry args={[0.05, 0.05, 2.4, 8]} /></mesh>
          ))}
        </group>
      ))}
      {gap && gap.map((x) => (
        <mesh key={`g${x}`} position={[x, 1.3, 0]} material={paintedMetal("#e0b12a")} castShadow><cylinderGeometry args={[0.11, 0.11, 2.6, 12]} /></mesh>
      ))}
    </group>
  );
};

/** The 1903 Wright Flyer: origin at the lower wing's centre, nose (the forward elevator) toward +x. */
export const WrightFlyer: React.FC<Group & { prop?: number }> = ({ prop = 0, ...g }) => {
  const cloth = mat("clay", "#e9dfc4", { sheen: 0.4 });
  const wood = mat("clay", "#9c7448", { sheen: 0 });
  const span = 12.3, chord = 1.98, gap = 1.83;
  return (
    <group {...g}>
      {[0, gap].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={cloth} castShadow><BevelGeometry args={[chord, 0.06, span]} /></mesh>
      ))}
      {Array.from({ length: 7 }, (_, i) => -5.4 + i * 1.8).map((z) => ([0.8, -0.8] as const).map((x) => (
        <mesh key={`${z}${x}`} position={[x, gap / 2, z]} material={wood}><cylinderGeometry args={[0.025, 0.025, gap, 6]} /></mesh>
      )))}
      {/* forward elevator on outriggers */}
      <group position={[3.2, 0.7, 0]}>
        {[0, 0.6].map((y) => <mesh key={y} position={[0, y, 0]} material={cloth}><BevelGeometry args={[0.8, 0.04, 4.6]} /></mesh>)}
      </group>
      {([1, -1] as const).map((sd) => <mesh key={`o${sd}`} position={[1.9, 0.6, sd * 0.5]} rotation-z={-0.2} material={wood}><boxGeometry args={[2.6, 0.04, 0.04]} /></mesh>)}
      {/* twin rudders behind */}
      {([1, -1] as const).map((sd) => <mesh key={`r${sd}`} position={[-3.4, 0.95, sd * 0.35]} material={cloth}><BevelGeometry args={[0.6, 1.8, 0.03]} /></mesh>)}
      {([1, -1] as const).map((sd) => <mesh key={`b${sd}`} position={[-2.2, 0.9, sd * 0.4]} material={wood}><boxGeometry args={[2.5, 0.04, 0.04]} /></mesh>)}
      {/* two pusher propellers behind the wings */}
      {([1, -1] as const).map((sd) => (
        <group key={`p${sd}`} position={[-1.15, 0.95, sd * 1.6]} rotation-x={sd * prop}>
          <mesh material={wood}><BevelGeometry args={[0.06, 2.5, 0.16]} /></mesh>
        </group>
      ))}
      {/* the pilot lying on the lower wing, and the engine beside him */}
      <mesh position={[0.1, 0.17, -0.35]} rotation-z={Math.PI / 2} material={mat("clay", "#3d3a36", { sheen: 0 })}><capsuleGeometry args={[0.16, 1.1, 6, 10]} /></mesh>
      <mesh position={[0.75, 0.2, -0.35]} material={mat("clay", "#c8a78a", { sheen: 0 })}><sphereGeometry args={[0.13, 14, 10]} /></mesh>
      <mesh position={[0.0, 0.25, 0.4]} material={steel("#5a5e63")}><BevelGeometry args={[0.6, 0.4, 0.5]} /></mesh>
    </group>
  );
};

/** A measuring tape unreeling along a straight line from `from` to `to` (k 0..1), yellow with black ticks, its case at
 * `from`; `lit` brightens it. */
export const TapeRun: React.FC<{ from: V3; to: V3; k: number; lit?: number; width?: number; ticks?: number }> = ({ from, to, k, lit = 0, width = 0.35, ticks = 24 }) => {
  const kk = Math.round(clamp01(k) * 200) / 200;
  const dx = to[0] - from[0], dz = to[2] - from[2], dy = to[1] - from[1];
  const L = Math.hypot(dx, dy, dz), yaw = Math.atan2(-dz, dx), pitch = Math.atan2(dy, Math.hypot(dx, dz));
  const len = Math.max(0.01, L * kk);
  const tape = q(lit) > 0 ? glow("#ffd84a", 0.6 + 0.4 * q(lit)) : mat("clay", "#f2c62e", { sheen: 0 });
  return (
    <group position={from} rotation-y={yaw}>
      <group rotation-z={pitch}>
        <mesh position={[len / 2, 0.03, 0]} material={tape} userData={{ noClip: true }}><boxGeometry args={[len, 0.03, width]} /></mesh>
        {Array.from({ length: ticks }, (_, i) => ((i + 1) / ticks) * L).filter((x) => x < len).map((x) => (
          <mesh key={x} position={[x, 0.05, width * 0.25]} material={mat("clay", "#151515", { sheen: 0 })}><boxGeometry args={[0.05, 0.01, width * 0.5]} /></mesh>
        ))}
        <mesh position={[-0.35, 0.45, 0]} material={paintedMetal("#2b2d31")} castShadow><BevelGeometry args={[0.9, 0.9, 0.5]} /></mesh>
        <mesh position={[-0.35, 0.45, 0.26]} material={mat("clay", "#f2c62e", { sheen: 0 })}><circleGeometry args={[0.3, 20]} /></mesh>
      </group>
    </group>
  );
};
