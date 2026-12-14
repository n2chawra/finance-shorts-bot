// F1 (2026-12-14, for v-20261214-21): a generic 2026-rules Formula 1 car with movable front and rear wing flaps
// (corner mode steep, straight mode flat), an older-rules car whose DRS slot opens in the rear wing, a weighbridge
// for scrutineering and a wind-tunnel section. Nose toward +x, wheel bottoms at y = 0, metres. No team livery.
// From formula1.com's description of the FIA 2026 rules (movable front and rear wings, 3400 mm wheelbase,
// 1900 mm width). Illustrations, not to scale. Pure functions of their props; no figures drawn here.
import React from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { Airfoil } from "./Aero";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;

/** Proportions (metres): 2026 wheelbase 3.4, width 1.9. */
export const F1 = {
  wheelbase: 3.4,
  width: 1.9,
  frontX: 1.7,
  rearX: -1.7,
  tyreR: 0.36,
  track: 0.72,
  /** flap angles (radians, trailing edge up): corner mode and straight mode */
  steep: 0.72,
  flat: 0.1,
  /** where the wings sit (for cameras, arrows and labels) */
  frontWing: [2.62, 0.2, 0] as V3,
  rearWing: [-2.3, 1.02, 0] as V3,
  nose: [2.3, 0.35, 0] as V3,
  cockpit: [0.2, 0.75, 0] as V3,
};

/** The flap angle for `open` 0 (corner mode, steep) → 1 (straight mode, flat). */
export const flapAngle = (open: number) => F1.steep + (F1.flat - F1.steep) * c01(open);

type Paint = (color: string, preset?: "glossy" | "brushed" | "rubber" | "blackPlastic") => THREE.Material;

/** One wing element hinged at its leading edge (`hinge`), chord toward -x, inverted (pushes down). */
const WingEl: React.FC<{ hinge: V3; chord: number; span: number; angle: number; m: THREE.Material; lit?: number; ghost?: boolean }> = ({ hinge, chord, span, angle, m, lit = 0, ghost }) => (
  <group position={hinge} rotation-z={-angle}>
    <group position={[-chord / 2, 0, 0]} rotation-y={Math.PI}>
      <Airfoil chord={chord} span={span} camber={-0.07} camberAt={0.45} thick={0.1} material={m} />
    </group>
    {lit > 0.02 && !ghost && (
      <mesh position={[-chord + 0.01, 0, 0]} material={glow(TECH.cyan, qz(lit))}>
        <boxGeometry args={[0.02, 0.012, span * 0.98]} />
      </mesh>
    )}
  </group>
);

const Wheel: React.FC<{ pos: V3; r: number; w: number; spin: number; brake: number; paint: Paint; ghost?: boolean }> = ({ pos, r, w, spin, brake, paint, ghost }) => (
  <group position={pos}>
    <group rotation-z={-spin}>
      <mesh rotation-x={Math.PI / 2} material={paint("#1d1e22", "rubber")} castShadow>
        <cylinderGeometry args={[r, r, w, 36]} />
      </mesh>
      {/* sidewall stripe and rim, so the spin reads */}
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0, (s * w) / 2]}>
          <mesh material={paint("#3a3d44", "brushed")}>
            <torusGeometry args={[r * 0.66, 0.018, 8, 36]} />
          </mesh>
          <mesh position={[0, 0, s * 0.004]} rotation-x={Math.PI / 2} material={paint("#24262b", "brushed")}>
            <cylinderGeometry args={[r * 0.6, r * 0.6, 0.01, 28]} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[0, 0, s * 0.012]} rotation-z={(i / 5) * Math.PI * 2} material={paint("#9aa1ac", "brushed")}>
              <boxGeometry args={[r * 1.1, 0.03, 0.01]} />
            </mesh>
          ))}
          {!ghost && (
            <mesh position={[r * 0.82, 0, s * 0.003]} material={mat("white", "#f2c23a")}>
              <boxGeometry args={[0.04, 0.12, 0.006]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
    {brake > 0.02 && !ghost && (
      <mesh rotation-x={Math.PI / 2} material={glow("#ff7a1a", qz(brake))}>
        <cylinderGeometry args={[r * 0.5, r * 0.5, w + 0.02, 24]} />
      </mesh>
    )}
  </group>
);

const Strut: React.FC<{ a: V3; b: V3; r?: number; m: THREE.Material }> = ({ a, b, r = 0.018, m }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} material={m}>
      <cylinderGeometry args={[r, r, len, 8]} />
    </mesh>
  );
};

export type F1CarProps = Group & {
  /** front flaps: 0 corner mode (steep) → 1 straight mode (flat) */
  front?: number;
  /** rear flap: 0 steep → 1 flat (on the older car, 1 is the open DRS slot) */
  rear?: number;
  /** wheel turn (radians) */
  spin?: number;
  /** steering angle of the front wheels (radians) */
  steer?: number;
  /** brake discs glowing 0..1 */
  brake?: number;
  /** lights the front / rear flap hinges */
  frontLit?: number;
  rearLit?: number;
  /** older-rules car: longer and wider, wider front wing, a single DRS flap */
  old?: boolean;
  /** an x-ray ghost (for "the cars before") */
  ghost?: boolean;
  body?: string;
  accent?: string;
  /** the driver's helmet turns (radians) */
  look?: number;
};

/** A generic 2026-rules F1 car (nose +x). `front` and `rear` swing the wing flaps between corner mode and
 * straight mode; `old` draws a bigger pre-2026 car whose `rear` opens the DRS slot instead. */
export const F1Car: React.FC<F1CarProps> = ({
  front = 0, rear = 0, spin = 0, steer = 0, brake = 0, frontLit = 0, rearLit = 0, old = false, ghost = false,
  body = "#2c3039", accent = TECH.cyan, look = 0, ...g
}) => {
  const sc = old ? 1.06 : 1;
  const W = (old ? 2.0 : F1.width) / 2;
  const paint: Paint = (color, preset = "glossy") => (ghost ? xray(TECH.cyan, 0.8) : mat(preset, color));
  const bodyM = paint(body);
  const accentM = ghost ? xray(TECH.cyan, 0.8) : mat("glossy", accent, { emissive: accent, emissiveIntensity: 0.25 });
  const carbon = paint("#15161a");
  const fx = F1.frontX * sc, rx = F1.rearX * sc, R = F1.tyreR, tz = W - 0.2;
  const fa = old ? F1.steep : flapAngle(front);
  const ra = old ? F1.steep - (F1.steep + 0.15) * c01(rear) : flapAngle(rear);
  const wingSpan = old ? 2.0 : 1.8;
  return (
    <group {...g}>
      {/* floor */}
      <mesh position={[-0.1 * sc, 0.07, 0]} material={carbon} castShadow receiveShadow>
        <BevelGeometry args={[4.3 * sc, 0.04, 1.35]} />
      </mesh>
      {/* tub: cockpit section, tapering nose, engine cover */}
      <mesh position={[0.45 * sc, 0.36, 0]} material={bodyM} castShadow>
        <BevelGeometry args={[1.7 * sc, 0.46, 0.62]} radius={0.12} />
      </mesh>
      <mesh position={[1.75 * sc, 0.3, 0]} rotation-z={-Math.PI / 2} scale={[1, 1, 0.75]} material={bodyM} castShadow>
        <cylinderGeometry args={[0.07, 0.24, 1.2 * sc, 20]} />
      </mesh>
      <mesh position={[-0.95 * sc, 0.42, 0]} rotation-z={-0.06} material={bodyM} castShadow>
        <BevelGeometry args={[1.5 * sc, 0.5, 0.5]} radius={0.14} />
      </mesh>
      <mesh position={[-1.85 * sc, 0.33, 0]} material={bodyM} castShadow>
        <BevelGeometry args={[0.6, 0.28, 0.32]} radius={0.08} />
      </mesh>
      {/* airbox over the driver's head and the engine-cover fin */}
      <mesh position={[-0.35 * sc, 0.78, 0]} material={bodyM} castShadow>
        <BevelGeometry args={[0.5, 0.3, 0.26]} radius={0.1} />
      </mesh>
      <mesh position={[-0.4 * sc, 0.8, 0]} material={carbon}>
        <BevelGeometry args={[0.04, 0.16, 0.18]} />
      </mesh>
      <mesh position={[-1.2 * sc, 0.75, 0]} material={bodyM}>
        <BevelGeometry args={[1.0, 0.24, 0.025]} />
      </mesh>
      {/* sidepods */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[-0.25 * sc, 0.3, s * 0.52]} material={bodyM} castShadow>
            <BevelGeometry args={[1.5 * sc, 0.34, 0.42]} radius={0.12} />
          </mesh>
          <mesh position={[0.52 * sc, 0.33, s * 0.55]} material={carbon}>
            <BevelGeometry args={[0.04, 0.2, 0.32]} />
          </mesh>
          {/* accent stripe along the pod */}
          <mesh position={[-0.25 * sc, 0.3, s * 0.735]} material={accentM}>
            <boxGeometry args={[1.3 * sc, 0.035, 0.004]} />
          </mesh>
        </group>
      ))}
      {/* cockpit: driver's helmet and the halo */}
      <group position={[0.12 * sc, 0.66, 0]} rotation-y={look}>
        <mesh material={paint("#f1f2f4")} castShadow>
          <sphereGeometry args={[0.13, 24, 18]} />
        </mesh>
        <mesh position={[0.08, 0.01, 0]} rotation-y={Math.PI / 2} material={paint("#0f1116")}>
          <boxGeometry args={[0.16, 0.06, 0.06]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} material={accentM}>
          <torusGeometry args={[0.132, 0.012, 6, 24]} />
        </mesh>
      </group>
      <mesh position={[0.15 * sc, 0.86, 0]} rotation-x={Math.PI / 2} scale={[1.35, 1, 1]} material={carbon}>
        <torusGeometry args={[0.22, 0.028, 8, 28, Math.PI]} />
      </mesh>
      <Strut a={[0.63 * sc, 0.6, 0]} b={[0.45 * sc, 0.86, 0]} r={0.03} m={carbon} />
      {/* front wing: fixed main plane, two flaps on one hinge line, endplates, pillars to the nose */}
      <group position={[(old ? 2.75 : 2.62) * sc - 2.62, 0, 0]}>
        <WingEl hinge={[2.92, 0.11, 0]} chord={0.3} span={wingSpan} angle={0.08} m={carbon} ghost={ghost} />
        <WingEl hinge={[2.64, 0.15, 0]} chord={0.17} span={wingSpan - 0.06} angle={fa} m={bodyM} lit={frontLit} ghost={ghost} />
        <WingEl hinge={[2.5, 0.21 + 0.08 * Math.sin(fa), 0]} chord={0.13} span={wingSpan - 0.1} angle={fa + 0.1} m={accentM} lit={frontLit} ghost={ghost} />
        {[1, -1].map((s) => (
          <mesh key={s} position={[2.7, 0.19, s * (wingSpan / 2 + 0.01)]} material={carbon} castShadow>
            <BevelGeometry args={[0.55, 0.3, 0.02]} />
          </mesh>
        ))}
        {[1, -1].map((s) => (
          <Strut key={s} a={[2.62, 0.14, s * 0.12]} b={[2.3, 0.3, s * 0.08]} r={0.02} m={carbon} />
        ))}
      </group>
      {/* rear wing: main plane, one flap, endplates, a pillar to the gearbox */}
      <group position={[(rx + 1.7) - 0.6 * (sc - 1), 0, 0]}>
        <WingEl hinge={[-2.08, 0.95, 0]} chord={0.3} span={old ? 1.05 : 1.0} angle={0.12} m={carbon} ghost={ghost} />
        <WingEl hinge={[-2.24, 1.04, 0]} chord={0.24} span={old ? 1.0 : 0.95} angle={ra} m={old ? bodyM : accentM} lit={rearLit} ghost={ghost} />
        {[1, -1].map((s) => (
          <mesh key={s} position={[-2.25, 0.86, s * ((old ? 1.05 : 1.0) / 2 + 0.01)]} material={carbon} castShadow>
            <BevelGeometry args={[0.6, 0.5, 0.02]} />
          </mesh>
        ))}
        <mesh position={[-2.1, 0.65, 0]} material={carbon}>
          <BevelGeometry args={[0.12, 0.6, 0.04]} />
        </mesh>
        {/* rain light */}
        <mesh position={[-2.43, 0.62, 0]} material={ghost ? xray(TECH.cyan, 0.8) : glow("#ff3a3a", 0.8)}>
          <boxGeometry args={[0.02, 0.05, 0.14]} />
        </mesh>
      </group>
      {/* suspension arms to the four hubs */}
      {[fx, rx].map((x, i) => [1, -1].map((s) => (
        <group key={`${i}${s}`}>
          <Strut a={[x + (i ? 0.25 : -0.1), 0.44, s * 0.28]} b={[x, 0.42, s * (tz - 0.12)]} m={carbon} />
          <Strut a={[x + (i ? -0.25 : 0.25), 0.26, s * 0.3]} b={[x, 0.3, s * (tz - 0.12)]} m={carbon} />
        </group>
      )))}
      {/* wheels */}
      {[1, -1].map((s) => (
        <group key={s}>
          <group position={[fx, R, s * tz]} rotation-y={steer}>
            <Wheel pos={[0, 0, 0]} r={R} w={0.33} spin={spin} brake={brake} paint={paint} ghost={ghost} />
          </group>
          <Wheel pos={[rx, R, s * tz]} r={R} w={0.4} spin={spin} brake={brake} paint={paint} ghost={ghost} />
        </group>
      ))}
    </group>
  );
};

/** Scrutineering weighbridge: four flat pads under the wheels and a wall readout (the figure goes on it from the
 * beat). `press` 0..1 sinks the pads a little as the car rolls on; `lit` glows the pads' edges. */
export const Weighbridge: React.FC<Group & { press?: number; lit?: number; old?: boolean }> = ({ press = 0, lit = 0, ...g }) => {
  const pads: V3[] = [[F1.frontX, 0, F1.track + 0.03], [F1.frontX, 0, -F1.track - 0.03], [F1.rearX, 0, F1.track + 0.03], [F1.rearX, 0, -F1.track - 0.03]];
  return (
    <group {...g}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]} material={mat("glossy", "#3a3e46")} receiveShadow>
        <planeGeometry args={[14, 10]} />
      </mesh>
      {pads.map((p, i) => (
        <group key={i} position={[p[0], -0.012 * c01(press), p[2]]}>
          <mesh position={[0, 0.02, 0]} material={mat("brushed", "#8f96a1")} receiveShadow>
            <BevelGeometry args={[0.8, 0.04, 0.6]} />
          </mesh>
          <mesh position={[0, 0.042, 0]} material={lit > 0.02 ? glow(TECH.cyan, qz(lit)) : mat("white", "#e0c13a")}>
            <boxGeometry args={[0.82, 0.004, 0.62]} />
          </mesh>
        </group>
      ))}
      {/* cables from the pads to the readout */}
      {pads.map((p, i) => (
        <mesh key={`c${i}`} position={[p[0] * 0.5, 0.01, p[2] - 1.0 * Math.sign(p[2])]} material={mat("rubber", "#111216")}>
          <boxGeometry args={[Math.abs(p[0]) + 0.2, 0.02, 0.03]} />
        </mesh>
      ))}
      {/* back wall with the readout panel (screen face toward +z) */}
      <mesh position={[0, 2.5, -2.4]} material={mat("clay", "#262a31")} receiveShadow>
        <planeGeometry args={[14, 5]} />
      </mesh>
      <mesh position={[0, 2.1, -2.35]} material={mat("blackPlastic", "#0c0d10")}>
        <BevelGeometry args={[1.0, 0.92, 0.08]} />
      </mesh>
      <mesh position={[0, 2.1, -2.305]} material={glow("#123a5a", 0.7)}>
        <planeGeometry args={[0.92, 0.84]} />
      </mesh>
    </group>
  );
};

/** A wind tunnel's test section around the origin: floor, ceiling and back wall with a grid of rivets, light strips,
 * a honeycomb at the inlet (+x) and a speed dial on the back wall at `DIAL` whose needle sits at `speed` 0..1. */
export const TUNNEL_DIAL: V3 = [-2.6, 2.1, -2.2];
export const WindTunnel: React.FC<Group & { speed?: number }> = ({ speed = 0.8, ...g }) => (
  <group {...g}>
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.4, 0]} material={mat("brushed", "#3b4049")} receiveShadow>
      <planeGeometry args={[14, 6]} />
    </mesh>
    <mesh position={[0, 0.8, -2.4]} material={mat("clay", "#2a2f37")} receiveShadow>
      <planeGeometry args={[14, 5]} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 0.8 + s * 1.9, -2.38]} material={glow("#dfe9ff", 0.5)}>
        <boxGeometry args={[13, 0.04, 0.02]} />
      </mesh>
    ))}
    {/* honeycomb flow straightener at the inlet */}
    <group position={[5.2, 0.4, -0.6]}>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0, -1.5 + i * 0.5, 0]} material={mat("brushed", "#5b616b")}>
          <boxGeometry args={[0.06, 0.04, 3.4]} />
        </mesh>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={`v${i}`} position={[0, 0, -1.7 + i * 0.48]} material={mat("brushed", "#5b616b")}>
          <boxGeometry args={[0.06, 3.1, 0.04]} />
        </mesh>
      ))}
    </group>
    {/* the speed dial */}
    <group position={TUNNEL_DIAL}>
      <mesh rotation-x={Math.PI / 2} material={mat("white", "#e9ecf1")}>
        <cylinderGeometry args={[0.42, 0.42, 0.04, 36]} />
      </mesh>
      <mesh position={[0, 0, 0.025]} material={mat("brushed", "#3a3f48")}>
        <torusGeometry args={[0.43, 0.03, 8, 36]} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (1.15 - (i / 8) * 1.3);
        return (
          <mesh key={i} position={[0.34 * Math.cos(a), 0.34 * Math.sin(a), 0.03]} rotation-z={a} material={mat("blackPlastic", "#1a1c20")}>
            <boxGeometry args={[0.08, 0.015, 0.01]} />
          </mesh>
        );
      })}
      <group position={[0, 0, 0.04]} rotation-z={Math.PI * (1.15 - c01(speed) * 1.3)}>
        <mesh position={[0.15, 0, 0]} material={glow("#ff4a3d", 1)}>
          <boxGeometry args={[0.32, 0.025, 0.01]} />
        </mesh>
      </group>
    </group>
  </group>
);
