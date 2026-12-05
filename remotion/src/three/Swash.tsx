// Swash (2026-12-05, for v-20261205-22): a helicopter's rotor head and its controls, mast up +y.
// `RotorHead`: the mast, the swashplate (a stationary bottom ring held by three control rods and a rotating top ring
// on a ring of balls between them), one pitch rod per blade from the top ring up to that blade's horn, the hub and
// the blades. `tiltX` / `tiltZ` tip the plate (toward +x / toward -z), `lift` 0..1 raises it (collective); each
// blade's pitch follows the plate's height at that blade's place round the circle, so it twists steeper where the
// plate is high and flatter where it is low, and the blade disc tips with the plate. `split` 0..1 lifts the plate
// off the mast and parts its two rings (an exploded view). Also `CyclicStick`, `CollectiveLever`, `LiftArrow`.
// Illustrations, not to scale; pitch angles exaggerated so the twist reads. Pure functions of their props.
import React from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const SWASH = {
  plateY: 0.55,
  plateR: 0.42,
  hubY: 1.55,
  hornR: 0.34,
  bladeR: 2.6,
  chord: 0.2,
  /** pitch: base, per unit of collective, per unit of plate height at the blade */
  pitch0: 0.12,
  pitchLift: 0.22,
  pitchCyc: 2.2,
  steel: "#a6aebb",
  dark: "#3f4652",
  top: "#d9b25a",
  bottom: "#7c8796",
} as const;

/** the plate's height offset at azimuth a (a blade at a sits at (cos a, 0, -sin a)) */
export const plateRise = (a: number, tiltX: number, tiltZ: number, r: number = SWASH.plateR) => r * (Math.sin(tiltX) * Math.cos(a) + Math.sin(tiltZ) * Math.sin(a));
/** a blade's pitch (radians) at azimuth a */
export const bladePitch = (a: number, tiltX: number, tiltZ: number, lift: number) =>
  SWASH.pitch0 + SWASH.pitchLift * lift + SWASH.pitchCyc * plateRise(a, tiltX, tiltZ);

const UP = new THREE.Vector3(0, 1, 0);
/** a round rod from a to b */
export const Rod: React.FC<{ a: V3; b: V3; r?: number; material: THREE.Material }> = ({ a, b, r = 0.025, material }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const mid = va.add(vb).multiplyScalar(0.5);
  return (
    <mesh position={[mid.x, mid.y, mid.z]} quaternion={q} material={material} castShadow>
      <cylinderGeometry args={[r, r, len, 10]} />
    </mesh>
  );
};

export type RotorHeadProps = Group & {
  /** rotor angle (radians) */
  psi?: number;
  tiltX?: number;
  tiltZ?: number;
  lift?: number;
  blades?: number;
  bladeR?: number;
  /** 0..1 fades the blades to a translucent disc */
  blur?: number;
  /** exploded view: the plate lifts off and its rings part */
  split?: number;
  plateLit?: number;
  topLit?: number;
  bottomLit?: number;
  rodLit?: number;
  /** index of a blade painted bright (or -1) */
  mark?: number;
  /** 0..1 colours blades by pitch: amber steep, cyan flat */
  heat?: number;
  /** frame and the words' frames the head punches on */
  f?: number;
  hit?: number | number[];
  /** show the three stationary control rods below the plate */
  servos?: boolean;
};

export const RotorHead: React.FC<RotorHeadProps> = ({
  psi = 0, tiltX = 0, tiltZ = 0, lift = 0, blades = 4, bladeR = SWASH.bladeR, blur = 0, split = 0, plateLit = 0, topLit = 0, bottomLit = 0, rodLit = 0,
  mark = -1, heat = 0, f = 0, hit, servos = true, ...g
}) => {
  const k = 1 + 0.05 * punch(f, hit);
  const py = SWASH.plateY + 0.16 * lift + split * 1.1;
  const gap = split * 0.35;
  const steel = mat("brushed", SWASH.steel);
  const rodM = rodLit > 0.05 ? glow(TECH.amber, qz(0.4 + 0.5 * rodLit)) : mat("brushed", "#c9cfd8");
  const topM = mat("gold", SWASH.top, { roughness: 0.3 });
  const botM = mat("brushed", SWASH.bottom);
  const topGlow = Math.max(topLit, plateLit), botGlow = Math.max(bottomLit, plateLit);
  const bladeOp = 1 - 0.8 * Math.min(1, Math.max(0, blur));
  const tiltRot: [number, number, number] = [tiltZ, 0, tiltX];
  return (
    <group {...g} scale={k}>
      {/* the mast */}
      <mesh position={[0, SWASH.hubY / 2, 0]} material={steel} castShadow>
        <cylinderGeometry args={[0.07, 0.09, SWASH.hubY + 0.2, 16]} />
      </mesh>
      {/* the swashplate: bottom ring (still), the balls, the top ring (turns with psi) */}
      <group position={[0, py, 0]} rotation={tiltRot}>
        <mesh position={[0, -gap, 0]} material={botM} castShadow>
          <cylinderGeometry args={[SWASH.plateR + 0.06, SWASH.plateR + 0.06, 0.07, 40, 1, true]} />
        </mesh>
        <mesh position={[0, -gap - 0.035, 0]} rotation-x={-Math.PI / 2} material={botM}>
          <ringGeometry args={[0.12, SWASH.plateR + 0.06, 40]} />
        </mesh>
        {botGlow > 0.05 && (
          <mesh position={[0, -gap, 0]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, qz(0.4 + 0.5 * botGlow))}>
            <torusGeometry args={[SWASH.plateR + 0.07, 0.014, 6, 48]} />
          </mesh>
        )}
        <group rotation-y={psi * 0.5}>
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * (SWASH.plateR - 0.05), 0.045 - gap / 2, -Math.sin(a) * (SWASH.plateR - 0.05)]} material={split > 0.05 ? glow("#ffffff", 0.8) : mat("aluminium")}>
                <sphereGeometry args={[0.03, 10, 8]} />
              </mesh>
            );
          })}
        </group>
        <group position={[0, 0.09 + gap, 0]} rotation-y={psi}>
          <mesh material={topM} castShadow>
            <cylinderGeometry args={[SWASH.plateR, SWASH.plateR, 0.07, 40, 1, true]} />
          </mesh>
          <mesh position={[0, 0.035, 0]} rotation-x={-Math.PI / 2} material={topM}>
            <ringGeometry args={[0.12, SWASH.plateR, 40]} />
          </mesh>
          {topGlow > 0.05 && (
            <mesh position={[0, 0.04, 0]} rotation-x={Math.PI / 2} material={glow(TECH.amber, qz(0.4 + 0.5 * topGlow))}>
              <torusGeometry args={[SWASH.plateR + 0.01, 0.014, 6, 48]} />
            </mesh>
          )}
          {Array.from({ length: blades }, (_, i) => {
            const a = (i / blades) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * SWASH.hornR, 0.04, -Math.sin(a) * SWASH.hornR]} material={topM}>
                <sphereGeometry args={[0.045, 10, 8]} />
              </mesh>
            );
          })}
        </group>
      </group>
      {/* the three still control rods from below to the bottom ring */}
      {servos && split < 0.05 && [0, 2.1, 4.2].map((a, i) => {
        const y = py + plateRise(a, tiltX, tiltZ, SWASH.plateR + 0.04) - 0.03;
        return <Rod key={i} a={[Math.cos(a) * 0.46, -0.3, -Math.sin(a) * 0.46]} b={[Math.cos(a) * (SWASH.plateR + 0.04), y, -Math.sin(a) * (SWASH.plateR + 0.04)]} r={0.03} material={mat("brushed", SWASH.dark)} />;
      })}
      {/* the pitch rods, the hub and the blades, all turning with psi */}
      {split < 0.05 && Array.from({ length: blades }, (_, i) => {
        const a = psi + (i / blades) * Math.PI * 2;
        const lo: V3 = [Math.cos(a) * SWASH.hornR, py + 0.13 + plateRise(a, tiltX, tiltZ, SWASH.hornR), -Math.sin(a) * SWASH.hornR];
        const hi: V3 = [Math.cos(a) * SWASH.hornR, SWASH.hubY - 0.12, -Math.sin(a) * SWASH.hornR];
        return <Rod key={i} a={lo} b={hi} r={0.022} material={rodM} />;
      })}
      <group position={[0, SWASH.hubY, 0]}>
        <mesh material={mat("brushed", "#8f98a6")} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.16, 24]} />
        </mesh>
        <mesh position={[0, 0.12, 0]} material={mat("brushed", SWASH.dark)}>
          <sphereGeometry args={[0.14, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* the disc tips with the plate */}
        <group rotation={tiltRot}>
          {Array.from({ length: blades }, (_, i) => {
            const a = psi + (i / blades) * Math.PI * 2;
            const th = bladePitch(a, tiltX, tiltZ, lift);
            const steep = Math.min(1, Math.max(0, (th - SWASH.pitch0) / 0.35));
            const col = i === mark ? "#ffffff" : heat > 0.05 ? (steep > 0.5 ? TECH.amber : TECH.cyan) : "#2d3138";
            const m = i === mark ? mat("white", "#f4f1e6", { emissive: "#fff3c8", emissiveIntensity: 0.25 }) : heat > 0.05 ? mat("white", col, { emissive: col, emissiveIntensity: qz(0.15 + 0.35 * heat, 4) }) : mat("glossy", col);
            return (
              <group key={i} rotation-y={a}>
                <mesh position={[0.2, -0.12, 0]} material={mat("brushed", SWASH.steel)}>
                  <boxGeometry args={[0.32, 0.08, 0.12]} />
                </mesh>
                <group position={[0.3, 0, 0]} rotation-x={th}>
                  <mesh position={[bladeR / 2, 0, 0]} material={bladeOp < 0.99 && i !== mark ? mat("glossy", col, { transparent: true, opacity: qz(bladeOp) }) : m} castShadow>
                    <boxGeometry args={[bladeR, 0.035, SWASH.chord]} />
                  </mesh>
                </group>
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
};

/** The cyclic stick: a floor boot, a stick with a grip, tipped toward +x by `tilt`. */
export const CyclicStick: React.FC<Group & { tilt?: number; lit?: number }> = ({ tilt = 0, lit = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("rubber")}><sphereGeometry args={[0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <group rotation-z={-tilt}>
      <mesh position={[0, 0.5, 0]} material={mat("brushed", "#2c3038")} castShadow><cylinderGeometry args={[0.035, 0.045, 1.0, 12]} /></mesh>
      <mesh position={[0.03, 1.08, 0]} rotation-z={-0.2} material={lit > 0.05 ? glow(TECH.amber, qz(0.5 + 0.5 * lit)) : mat("rubber", "#1b1d22")} castShadow>
        <capsuleGeometry args={[0.07, 0.22, 6, 12]} />
      </mesh>
    </group>
  </group>
);

/** The collective lever beside the seat: pivots at its back end, `raise` 0..1 lifts its handle. */
export const CollectiveLever: React.FC<Group & { raise?: number; lit?: number }> = ({ raise = 0, lit = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("brushed", "#3a3f48")}><boxGeometry args={[0.2, 0.2, 0.2]} /></mesh>
    <group rotation-z={0.1 + 0.45 * raise}>
      <mesh position={[0.55, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#2c3038")} castShadow><cylinderGeometry args={[0.04, 0.04, 1.1, 12]} /></mesh>
      <mesh position={[1.15, 0, 0]} rotation-z={Math.PI / 2} material={lit > 0.05 ? glow(TECH.amber, qz(0.5 + 0.5 * lit)) : mat("rubber", "#1b1d22")}><cylinderGeometry args={[0.07, 0.07, 0.3, 14]} /></mesh>
    </group>
  </group>
);

/** A glowing up arrow of length `len` (0 hides it), for lift. */
export const LiftArrow: React.FC<Group & { len?: number; color?: string }> = ({ len = 1, color = TECH.amber, ...g }) => {
  if (len <= 0.02) return null;
  const m = glow(color, 0.9);
  return (
    <group {...g}>
      <mesh position={[0, len / 2, 0]} material={m}><cylinderGeometry args={[0.05, 0.05, len, 10]} /></mesh>
      <mesh position={[0, len + 0.12, 0]} material={m}><coneGeometry args={[0.13, 0.26, 14]} /></mesh>
    </group>
  );
};
