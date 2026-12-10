// MAX gear (2026-12-08, for v-20261208-21): a stretched narrow-body jet (Boeing 737 MAX 10-like proportions: white
// body, blue belly and tail) with its semi-levered main landing gear. Each main leg is an outer cylinder fixed in the
// wing root, an inner piston that slides out of it (`extend`: the leg grows on takeoff rotation, lifting the body),
// a lever at its foot carrying the two-wheel axle, and a shrink link at its top that pulls the piston back up as the
// leg folds (`shrink`), so the leg fits the wheel well when it swings inboard (`retract`). Also a runway and a
// desert floor. Illustrations, not to scale (the gear is drawn a little large so its parts read).
// Pure functions of their props (no clocks, no randomness). Units: about 4 m each. The jet's nose toward +x, up +y,
// the ground at y = 0; the jet's origin is on the ground between the main wheels, so `pitch` turns it about the point
// where the main wheels touch (as a real rotation does).
import React from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { glow, mat, xray } from "./Proc";
import { clamp01 } from "./core";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = ThreeElements["group"];

export const JET = {
  /** fuselage radius; the body's centre is `xc` ahead of the main wheels */
  R: 0.47,
  xc: 0.55,
  /** lengths: the stretched jet and the one it came from (ratio as the real ones) */
  long: 10.95,
  short: 10.54,
  /** wheel radius, the gear's half-track, the leg's length mount → foot, its extension and how far shrink pulls in */
  wheelR: 0.15,
  track: 0.72,
  leg: 0.42,
  ext: 0.06,
  shrinkBy: 0.08,
  /** the lever: from the leg's foot back to the axle */
  lever: [-0.13, -0.05] as [number, number],
  white: "#eef1f6",
  blue: "#1d3f8f",
  amber: "#ffb23e",
  cyan: "#45d4ff",
  red: "#ff3b30",
  green: "#4cff9a",
} as const;

let FIN: THREE.ExtrudeGeometry | null = null;
/** the fin's outline: a swept trapezoid, root along the tail cone, its leading edge sloping back to the tip */
export function finGeometry(): THREE.ExtrudeGeometry {
  if (FIN) return FIN;
  const sh = new THREE.Shape();
  sh.moveTo(0, 0); sh.lineTo(1.9, 0); sh.lineTo(0.75, 1.55); sh.lineTo(0.15, 1.55); sh.closePath();
  FIN = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
  return FIN;
}

/** the height of the leg's mount (the wing root) above the ground for an extension 0..1 */
export const mountY = (extend: number) => JET.wheelR - JET.lever[1] + JET.leg + JET.ext * clamp01(extend);
/** the belly's height above the ground (the body rides on the legs) */
export const bellyY = (extend: number) => mountY(extend) - 0.08;
/** the tail's lowest point in the jet's own frame (before pitch) */
export const tailPoint = (len: number, extend: number): [number, number] => [JET.xc - len / 2 + 0.45, bellyY(extend) + 0.16];
/** the tail's height above the ground at a pitch (radians, nose up) */
export function tailClear(len: number, extend: number, pitch: number): number {
  const [x, y] = tailPoint(len, extend);
  return x * Math.sin(pitch) + y * Math.cos(pitch);
}

export type MainLegProps = Group & {
  side: -1 | 1;
  extend?: number;
  shrink?: number;
  /** 0 = down, 1 = folded inboard */
  retract?: number;
  spin?: number;
  /** glows: the piston, the lever, the shrink link, the whole leg (with `legColor`) */
  pistonLit?: number;
  leverLit?: number;
  linkLit?: number;
  legLit?: number;
  legColor?: string;
  ghost?: number;
};

/** One main leg, from its mount (the origin) down: outer cylinder, piston, lever, two wheels, a side brace and the
 * shrink link at the top. Folds about the x axis inboard. */
export const MainLeg: React.FC<MainLegProps> = ({ side, extend = 0, shrink = 0, retract = 0, spin = 0, pistonLit = 0, leverLit = 0, linkLit = 0, legLit = 0, legColor = JET.red, ghost = 0, ...g }) => {
  const q = (x: number) => Math.round(clamp01(x) * 10) / 10;
  const out = JET.ext * clamp01(extend) - JET.shrinkBy * clamp01(shrink);
  const outer = 0.26;
  const pistonL = JET.leg - outer + out;
  const footY = -(outer + pistonL);
  const shell = ghost > 0.05 ? xray(JET.cyan, 0.6 + 0.4 * ghost) : legLit > 0.05 ? glow(legColor, q(0.3 + legLit * 0.6)) : mat("brushed", "#aab2c0");
  const piston = pistonLit > 0.05 ? glow(JET.cyan, q(0.35 + pistonLit * 0.6)) : mat("brushed", "#e3e8ef");
  const lever = leverLit > 0.05 ? glow(JET.amber, q(0.35 + leverLit * 0.6)) : mat("brushed", "#8a93a3");
  const link = linkLit > 0.05 ? glow(JET.amber, q(0.35 + linkLit * 0.6)) : mat("brushed", "#7b8494");
  const ax = JET.lever[0], ay = footY + JET.lever[1];
  const lAng = Math.atan2(JET.lever[1], JET.lever[0]);
  const lLen = Math.hypot(JET.lever[0], JET.lever[1]);
  return (
    <group {...g} rotation-x={side * (Math.PI / 2) * clamp01(retract)}>
      {/* the shrink link: two short bars from the mount to the piston's head, folding as it pulls */}
      {[0, 1].map((i) => (
        <mesh key={i} position={[0.05, -0.04 - i * 0.05 - (0.02 * clamp01(shrink)), -side * 0.06]} rotation-z={(i ? -1 : 1) * (0.5 + 0.6 * clamp01(shrink))} material={link}>
          <BevelGeometry args={[0.1, 0.022, 0.03]} />
        </mesh>
      ))}
      {/* outer cylinder */}
      <mesh position={[0, -outer / 2, 0]} material={shell} castShadow>
        <cylinderGeometry args={[0.04, 0.04, outer, 16]} />
      </mesh>
      {/* the piston sliding out of it */}
      <mesh position={[0, -outer - pistonL / 2 + 0.02, 0]} material={piston} castShadow>
        <cylinderGeometry args={[0.028, 0.028, pistonL + 0.04, 16]} />
      </mesh>
      {/* side brace up to the wing */}
      <mesh position={[0.06, -0.14, -side * 0.12]} rotation-x={side * 0.7} material={shell}>
        <BevelGeometry args={[0.025, 0.3, 0.025]} />
      </mesh>
      {/* the lever at the foot, back to the axle */}
      <mesh position={[ax / 2, footY + JET.lever[1] / 2, 0]} rotation-z={lAng} material={lever} castShadow>
        <BevelGeometry args={[lLen + 0.04, 0.04, 0.05]} />
      </mesh>
      {/* axle and two wheels */}
      <mesh position={[ax, ay, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#6c7484")}>
        <cylinderGeometry args={[0.018, 0.018, 0.28, 10]} />
      </mesh>
      {[-1, 1].map((w) => (
        <group key={w} position={[ax, ay, w * 0.1]} rotation-z={-spin}>
          <mesh rotation-x={Math.PI / 2} material={mat("rubber", "#1f2127")} castShadow>
            <cylinderGeometry args={[JET.wheelR, JET.wheelR, 0.09, 26]} />
          </mesh>
          <mesh position={[0, 0, w * 0.047]} rotation-x={Math.PI / 2} material={mat("brushed", "#c3c9d4")}>
            <cylinderGeometry args={[JET.wheelR * 0.55, JET.wheelR * 0.55, 0.005, 20]} />
          </mesh>
          <mesh position={[0, 0, w * 0.05]} material={mat("rubber", "#555b66")}>
            <BevelGeometry args={[JET.wheelR * 0.9, 0.012, 0.004]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export type MaxJetProps = Group & {
  len?: number;
  /** nose-up pitch (radians), about the main wheels' contact */
  pitch?: number;
  extend?: number;
  shrink?: number;
  retract?: number;
  spin?: number;
  /** 0..1: the body turns to an x-ray shell */
  ghost?: number;
  /** glows */
  bodyLit?: number;
  stretchLit?: number;
  tailLit?: number;
  pistonLit?: number;
  leverLit?: number;
  linkLit?: number;
  legLit?: number;
  legColor?: string;
  wellLit?: number;
  wellColor?: string;
  /** only the gear and a belly slice (for close looks under the body) */
  bellyOnly?: boolean;
  f?: number;
  hit?: number | number[];
};

/** The jet. Its origin is on the ground between the main wheels. The stretch (len - JET.short) sits just ahead of
 * the wing; `stretchLit` lights that section. */
export const MaxJet: React.FC<MaxJetProps> = ({ len = JET.long, pitch = 0, extend = 0, shrink = 0, retract = 0, spin = 0, ghost = 0, bodyLit = 0,
  stretchLit = 0, tailLit = 0, pistonLit = 0, leverLit = 0, linkLit = 0, legLit = 0, legColor, wellLit = 0, wellColor = JET.green, bellyOnly = false, f = 0, hit, ...g }) => {
  const q = (x: number) => Math.round(clamp01(x) * 10) / 10;
  const pk = 1 + 0.02 * punch(f, hit);
  const R = JET.R;
  const my = mountY(extend);
  const cy = bellyY(extend) + R;
  const see = ghost > 0.05;
  const skin = see ? xray(JET.cyan, 0.45 + 0.5 * ghost) : bodyLit > 0.05 ? glow("#bcd6ff", q(0.25 + bodyLit * 0.4)) : mat("white", JET.white);
  const belly = see ? skin : mat("glossy", JET.blue);
  const x0 = JET.xc - len / 2;            // tail end
  const x1 = JET.xc + len / 2;            // nose tip
  const tailL = 2.2, noseL = 0.9;
  const barrel = len - tailL - noseL;
  const bx = x0 + tailL + barrel / 2;
  const stretch = len - JET.short;
  return (
    <group {...g} scale={pk}>
      <group rotation-z={pitch}>
        {!bellyOnly && (
          <group>
            {/* barrel, with a blue belly strip and a window line */}
            <mesh position={[bx, cy, 0]} rotation-z={Math.PI / 2} material={skin} castShadow>
              <cylinderGeometry args={[R, R, barrel, 40]} />
            </mesh>
            <mesh position={[bx, cy - R * 0.55, 0]} rotation-z={Math.PI / 2} material={belly}>
              <cylinderGeometry args={[R * 0.86, R * 0.86, barrel + 0.01, 40, 1, false, Math.PI * 0.75, Math.PI * 0.5]} />
            </mesh>
            {!see && [-1, 1].map((s) => (
              <mesh key={s} position={[bx + 0.2, cy + R * 0.28, s * (R * 0.96)]} material={mat("glossy", "#11151d")}>
                <BevelGeometry args={[barrel - 0.8, 0.07, 0.01]} />
              </mesh>
            ))}
            {/* the stretch section, lit on its word */}
            {stretchLit > 0.03 && (
              <mesh position={[JET.xc + 1.4, cy, 0]} rotation-z={Math.PI / 2} material={glow(JET.amber, q(0.25 + stretchLit * 0.5))}>
                <cylinderGeometry args={[R + 0.012, R + 0.012, stretch, 40, 1, true]} />
              </mesh>
            )}
            {/* nose */}
            <mesh position={[x1 - noseL, cy, 0]} scale={[noseL, R, R]} material={skin}>
              <sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh position={[x1 - noseL * 0.45, cy + R * 0.42, 0]} material={mat("glossy", "#0c1018")}>
              <BevelGeometry args={[0.28, 0.08, R * 1.1]} />
            </mesh>
            {/* tail cone: its underside sweeps up toward the fin */}
            <mesh position={[x0 + tailL / 2, cy + R * 0.32, 0]} rotation-z={-Math.PI / 2 - 0.2} scale={[1, 1, 0.9]} material={tailLit > 0.05 ? glow(JET.red, q(0.35 + tailLit * 0.6)) : skin} castShadow>
              <cylinderGeometry args={[R * 0.98, R * 0.25, tailL + 0.15, 32]} />
            </mesh>
            {/* fin: a swept trapezoid rising from the tail cone */}
            <mesh position={[x0 + 0.2, cy + R * 0.7, -0.03]} geometry={finGeometry()} material={see ? skin : mat("glossy", JET.blue)} castShadow />
            {[-1, 1].map((s) => (
              <mesh key={s} position={[x0 + 0.55, cy + 0.25, s * 0.9]} rotation-y={-s * 0.5} material={skin}>
                <BevelGeometry args={[0.55, 0.04, 1.2]} />
              </mesh>
            ))}
            {/* wings, swept, with an engine under each */}
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[0.35 - 0.6, my + 0.08, s * 2.4]} rotation-y={-s * 0.45} material={skin} castShadow>
                  <BevelGeometry args={[0.95, 0.07, 4.2]} />
                </mesh>
                <mesh position={[0.95, my - 0.05, s * 1.25]} rotation-z={Math.PI / 2} material={mat("white", "#dfe4ec")} castShadow>
                  <cylinderGeometry args={[0.24, 0.21, 0.9, 28]} />
                </mesh>
                <mesh position={[1.41, my - 0.05, s * 1.25]} rotation-z={Math.PI / 2} material={mat("glossy", "#0b0e15")}>
                  <cylinderGeometry args={[0.2, 0.2, 0.02, 28]} />
                </mesh>
              </group>
            ))}
          </group>
        )}
        {bellyOnly && (
          <mesh position={[0.1, cy, 0]} rotation-z={Math.PI / 2} material={skin}>
            <cylinderGeometry args={[R, R, 2.6, 40]} />
          </mesh>
        )}
        {/* the wheel wells on the belly, inboard of each leg */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[-0.13, cy - Math.sqrt(R * R - 0.2 * 0.2) + 0.012, s * 0.2]} rotation-x={-Math.PI / 2 + s * 0.42}
            material={wellLit > 0.05 ? glow(wellColor, q(0.3 + wellLit * 0.6)) : mat("rubber", "#07080c")}>
            <circleGeometry args={[0.19, 28]} />
          </mesh>
        ))}
        {/* the main legs */}
        {[-1, 1].map((s) => (
          <MainLeg key={s} side={s as -1 | 1} position={[0, my, s * JET.track]} extend={extend} shrink={shrink} retract={retract} spin={spin}
            pistonLit={pistonLit} leverLit={leverLit} linkLit={linkLit} legLit={legLit} legColor={legColor} />
        ))}
        {/* nose gear (fixed, simple) */}
        {retract < 0.5 && (
          <group position={[x1 - 1.6, 0, 0]}>
            <mesh position={[0, (cy - R) / 2 + 0.06, 0]} material={mat("brushed", "#aab2c0")}>
              <cylinderGeometry args={[0.025, 0.025, cy - R - 0.1, 12]} />
            </mesh>
            {[-1, 1].map((w) => (
              <mesh key={w} position={[0, 0.1, w * 0.06]} rotation-x={Math.PI / 2} material={mat("rubber", "#1f2127")}>
                <cylinderGeometry args={[0.1, 0.1, 0.06, 20]} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
};

/** A runway along x: asphalt, a dashed centre line (scrolled by `shift`), edge lights, desert on both sides. */
export const Runway: React.FC<Group & { shift?: number; len?: number; lit?: number }> = ({ shift = 0, len = 80, lit = 0.8, ...g }) => {
  const n = 26;
  const dash = len / n;
  return (
    <group {...g}>
      <mesh position={[0, -0.02, 0]} material={mat("clay", "#c9a46e")} receiveShadow>
        <BevelGeometry args={[len + 40, 0.02, 60]} />
      </mesh>
      <mesh position={[0, -0.005, 0]} material={mat("clay", "#2a2c31")} receiveShadow>
        <BevelGeometry args={[len, 0.02, 3.6]} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const x = ((((i * dash - shift) % len) + len) % len) - len / 2;
        return (
          <mesh key={i} position={[x, 0.008, 0]} material={mat("white", "#e8e8e8")}>
            <BevelGeometry args={[dash * 0.45, 0.004, 0.08]} />
          </mesh>
        );
      })}
      {[-1, 1].map((s) =>
        Array.from({ length: n }, (_, i) => {
          const x = ((((i * dash - shift) % len) + len) % len) - len / 2;
          return (
            <mesh key={`${s}${i}`} position={[x, 0.05, s * 1.85]} material={glow("#ffe2a0", Math.round(lit * 10) / 10)}>
              <sphereGeometry args={[0.05, 8, 6]} />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

/** A low desert ridge line on the horizon. */
export const DesertRidge: React.FC<Group> = (g) => (
  <group {...g}>
    {[-40, -22, -6, 12, 28, 44].map((x, i) => (
      <mesh key={x} position={[x, 1.5 + (i % 3), -38 - (i % 2) * 5]} scale={[9 + (i % 3) * 3, 3 + (i % 2) * 2, 4]} material={mat("clay", "#5b3a2a")}>
        <sphereGeometry args={[1, 16, 10]} />
      </mesh>
    ))}
  </group>
);
