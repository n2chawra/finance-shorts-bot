// Tower (2026-12-10, for v-20261210-42 Hard Rock Hotel New Orleans): a steel-framed high-rise under construction
// and one bolted beam-to-column connection close up. Illustrations, not to scale.
//   - `SteelTower`: `floors` storeys of steel columns, beams and concrete deck slabs on a footprint `w` x `d`, standing on
//     y = 0; the lower `clad` storeys wear a cladding skin with windows, a tower crane beside it. `hotFloor` + `hot` 0..1
//     walk that floor's beams along the ramp; `collapse` 0..1 drops every floor from `failFloor` up: they sag at
//     their middle, then pancake down onto the floors below (each slab settles a little lower than the one under it,
//     tilted, its beams bent), with seeded debris and a dust cloud on the street; `crane` on/off.
//   - `towerFloorY(f)`: the top of floor f's slab before the collapse.
//   - `BoltedJoint`: a W-shape steel column (flanges along x) with a beam framing into its flange through a shear tab
//     and `bolts` bolts; `hot` 0..1 ramps the tab and bolts, `shear` 0..1 snaps the bolts (heads fly out) and lets the
//     beam end drop and swing down; `load` 0..1 draws the load arrows on the beam; `hit` (a frame) punches the bolts on a word.
// Pure functions of their props; seeded scatter; no figures.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { type V3 } from "../core";
import { glow } from "../Proc";
import { rampColor } from "./look";

export const TOWER = { FH: 0.42, W: 4.2, D: 2.4, BAYS: [5, 3] as [number, number] } as const;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const c = cl(x); return c * c * (3 - 2 * c); };
export const towerFloorY = (f: number) => (f + 1) * TOWER.FH;

const STEEL = "#7d858f", RUSTP = "#9a5a3a", SLAB = "#b9b4aa", CLAD = "#d7d3c8", GLASS = "#5c7f96";

export type SteelTowerProps = { floors?: number; clad?: number; failFloor?: number; collapse?: number; hotFloor?: number; hot?: number; crane?: boolean; frame?: number; seed?: string };

export const SteelTower: React.FC<SteelTowerProps> = ({ floors = 18, clad = 9, failFloor = 15, collapse = 0, hotFloor = -1, hot = 0, crane = true, frame = 0, seed = "tower" }) => {
  const { W, D, FH, BAYS } = TOWER;
  const cols: [number, number][] = [];
  for (let i = 0; i <= BAYS[0]; i++) for (let k = 0; k <= BAYS[1]; k++) cols.push([-W / 2 + (i * W) / BAYS[0], -D / 2 + (k * D) / BAYS[1]]);
  const top = floors * FH;
  const failY = failFloor * FH;
  // the falling part: floors >= failFloor sag then drop to pancake on top of floor failFloor - k (k grows with collapse)
  const sag = sm(collapse / 0.25);
  const fall = sm((collapse - 0.2) / 0.8);
  const fallenOnto = Math.max(failFloor - 1 - Math.round(6 * fall), clad - 1);
  const debris = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    x: (random(`${seed}-dx${i}`) - 0.5) * W * 1.6, z: D / 2 + 0.2 + random(`${seed}-dz${i}`) * 1.6, s: 0.05 + random(`${seed}-ds${i}`) * 0.12, r: random(`${seed}-dr${i}`) * 3,
  })), [seed, W, D]);
  return (
    <group>
      {/* columns of the standing part */}
      {cols.map(([x, z], i) => {
        const h = collapse > 0 ? Math.min(top, failY + (top - failY) * (1 - fall)) : top;
        return <mesh key={`c${i}`} position={[x, h / 2, z]} castShadow><boxGeometry args={[0.07, h, 0.07]} /><meshStandardMaterial color={STEEL} roughness={0.5} metalness={0.7} /></mesh>;
      })}
      {Array.from({ length: floors }, (_, f) => {
        const y0 = towerFloorY(f);
        const falling = f >= failFloor;
        let y = y0, tilt = 0, bend = 0;
        if (falling && collapse > 0) {
          const target = towerFloorY(fallenOnto) + 0.07 * (f - failFloor + 1);
          y = y0 + (target - y0) * fall - 0.18 * sag * (1 - fall);
          tilt = (random(`${seed}-t${f}`) - 0.5) * 0.5 * fall;
          bend = 0.18 * sag;
        }
        const isHot = f === hotFloor && hot > 0;
        const beamCol = isHot ? rampColor(hot) : f < clad ? STEEL : RUSTP;
        return (
          <group key={`f${f}`} position={[0, y, 0]} rotation-z={tilt}>
            {/* deck slab, sagging in the middle while it fails */}
            <mesh position={[0, -0.02 - bend * 0.5, 0]} castShadow receiveShadow scale={[1, 1, 1]}>
              <boxGeometry args={[W + 0.1, 0.045, D + 0.1]} />
              <meshStandardMaterial color={SLAB} roughness={0.9} />
            </mesh>
            {/* perimeter and interior beams */}
            {Array.from({ length: BAYS[1] + 1 }, (_, k) => (
              <mesh key={`bx${k}`} position={[0, -0.07 - bend * (k === 0 || k === BAYS[1] ? 0.2 : 1), -D / 2 + (k * D) / BAYS[1]]} castShadow>
                <boxGeometry args={[W, 0.05, 0.035]} />
                <meshStandardMaterial color={beamCol} roughness={0.5} metalness={0.6} emissive={isHot ? rampColor(hot) : "#000"} emissiveIntensity={isHot ? 0.6 * hot : 0} />
              </mesh>
            ))}
            {Array.from({ length: BAYS[0] + 1 }, (_, i) => (
              <mesh key={`bz${i}`} position={[-W / 2 + (i * W) / BAYS[0], -0.07, 0]} castShadow>
                <boxGeometry args={[0.035, 0.05, D]} />
                <meshStandardMaterial color={beamCol} roughness={0.5} metalness={0.6} />
              </mesh>
            ))}
            {/* cladding with windows on the lower floors */}
            {f < clad ? (
              <group>
                <mesh position={[0, -FH / 2, D / 2 + 0.06]}><boxGeometry args={[W + 0.14, FH - 0.02, 0.02]} /><meshStandardMaterial color={CLAD} roughness={0.7} /></mesh>
                {Array.from({ length: 10 }, (_, i) => <mesh key={`w${i}`} position={[-W / 2 + 0.22 + i * (W - 0.44) / 9, -FH / 2, D / 2 + 0.075]}><boxGeometry args={[0.24, FH * 0.55, 0.01]} /><meshStandardMaterial color={GLASS} roughness={0.15} metalness={0.4} /></mesh>)}
              </group>
            ) : null}
          </group>
        );
      })}
      {/* the tower crane beside it */}
      {crane ? (
        <group position={[W / 2 + 0.9, 0, -0.3]}>
          <mesh position={[0, (top + 1.4) / 2, 0]} castShadow><boxGeometry args={[0.22, top + 1.4, 0.22]} /><meshStandardMaterial color="#e2b23a" roughness={0.5} metalness={0.4} wireframe /></mesh>
          <mesh position={[-1.2, top + 1.45, 0]} castShadow><boxGeometry args={[4.4, 0.14, 0.16]} /><meshStandardMaterial color="#e2b23a" roughness={0.5} metalness={0.4} /></mesh>
          <mesh position={[0.9, top + 1.3, 0]}><boxGeometry args={[0.5, 0.3, 0.3]} /><meshStandardMaterial color="#5a5f66" /></mesh>
          <mesh position={[0, top + 1.6, 0]} material={glow("#ff3b30", 0.9)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
        </group>
      ) : null}
      {/* debris and dust on the street once it falls */}
      {fall > 0.3 ? debris.map((d, i) => (
        <mesh key={`d${i}`} position={[d.x, d.s / 2, d.z]} rotation={[d.r, d.r * 2, 0]} scale={sm((fall - 0.3) / 0.5)} castShadow>
          <boxGeometry args={[d.s * 2, d.s, d.s * 1.4]} />
          <meshStandardMaterial color={i % 3 ? SLAB : RUSTP} roughness={0.9} />
        </mesh>
      )) : null}
      {fall > 0.2 ? Array.from({ length: 16 }, (_, i) => {
        const life = cl((fall - 0.2) / 0.8);
        const a = (i / 16) * Math.PI * 2;
        const r = 0.6 + life * (1.5 + random(`${seed}-pr${i}`) * 1.5);
        return (
          <mesh key={`p${i}`} position={[Math.cos(a) * r * 1.4, 0.3 + life * (0.8 + random(`${seed}-py${i}`) * 1.2) + towerFloorY(fallenOnto) * 0.3 * (i % 2), D / 2 + Math.sin(a) * r * 0.6 + 0.4]} scale={0.4 + life * 1.2}>
            <sphereGeometry args={[0.45, 10, 8]} />
            <meshStandardMaterial color="#cfc6b6" transparent opacity={0.55 * (1 - life * 0.5)} roughness={1} depthWrite={false} />
          </mesh>
        );
      }) : null}
      {/* frame-driven crane light blink */}
      <mesh position={[W / 2 + 0.9, top + 1.7, -0.3]} visible={crane && Math.floor(frame / 15) % 2 === 0} material={glow("#ff3b30", 1)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
    </group>
  );
};

export type BoltedJointProps = { bolts?: number; hot?: number; shear?: number; load?: number; frame?: number; hit?: number };

/** A W column along y at the origin (flange faces ±x); a beam along +x frames into its +x flange through a shear tab. */
export const BoltedJoint: React.FC<BoltedJointProps> = ({ bolts = 3, hot = 0, shear = 0, load = 0, frame = 0, hit }) => {
  const bump = hit === undefined || frame < hit || frame > hit + 14 ? 0 : Math.sin(((frame - hit) / 14) * Math.PI);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: STEEL, roughness: 0.45, metalness: 0.8 }), []);
  const tabCol = hot > 0 ? rampColor(hot) : "#8f969f";
  const drop = sm(shear) * 1.4;
  const swing = sm((shear - 0.15) / 0.85) * 0.5;
  const boltY = (i: number) => 0.45 - (i * 0.9) / Math.max(1, bolts - 1);
  return (
    <group>
      {/* the column: two flanges and a web */}
      <mesh position={[0.32, 0, 0]} material={steel} castShadow><boxGeometry args={[0.06, 4, 0.9]} /></mesh>
      <mesh position={[-0.32, 0, 0]} material={steel} castShadow><boxGeometry args={[0.06, 4, 0.9]} /></mesh>
      <mesh position={[0, 0, 0]} material={steel} castShadow><boxGeometry args={[0.6, 4, 0.04]} /></mesh>
      {/* the shear tab welded to the flange */}
      <mesh position={[0.55, 0, 0.05]} castShadow><boxGeometry args={[0.42, 1.25, 0.04]} /><meshStandardMaterial color={tabCol} roughness={0.5} metalness={0.6} emissive={hot > 0.5 ? tabCol : "#000"} emissiveIntensity={hot > 0.5 ? (hot - 0.5) : 0} /></mesh>
      {/* the beam (I-shape along +x), dropping and swinging down once the bolts go */}
      <group position={[0.62, -drop, 0]} rotation-z={-swing}>
        <mesh position={[1.6, 0.62, 0]} material={steel} castShadow><boxGeometry args={[3.2, 0.06, 0.55]} /></mesh>
        <mesh position={[1.6, -0.62, 0]} material={steel} castShadow><boxGeometry args={[3.2, 0.06, 0.55]} /></mesh>
        <mesh position={[1.6, 0, -0.02]} material={steel} castShadow><boxGeometry args={[3.2, 1.2, 0.035]} /></mesh>
        {/* load arrows pressing down on the beam */}
        {[0.9, 1.7, 2.5].map((x, i) => load > 0 ? (
          <group key={i} position={[x, 0.75 + 0.6 * (1 - load) + 0.05 * Math.sin(frame / 6 + i), 0]}>
            <mesh position={[0, 0.35, 0]} material={glow("#ffb020", 0.9 * load)}><cylinderGeometry args={[0.035, 0.035, 0.5, 8]} /></mesh>
            <mesh position={[0, 0.05, 0]} rotation-x={Math.PI} material={glow("#ffb020", 0.9 * load)}><coneGeometry args={[0.1, 0.16, 12]} /></mesh>
          </group>
        ) : null)}
      </group>
      {/* the bolts: heads on the near face, flying out as they snap */}
      {Array.from({ length: bolts }, (_, i) => {
        const snap = sm((shear - i * 0.08) / 0.3);
        const v: V3 = [0.62 + snap * (0.6 + i * 0.2), boltY(i) - snap * snap * 1.2, 0.09 + snap * (0.9 + i * 0.3)];
        return (
          <group key={i} position={v} rotation={[Math.PI / 2 + snap * (3 + i), snap * 2, 0]} scale={1 + 0.5 * bump}>
            <mesh castShadow><cylinderGeometry args={[0.07, 0.07, 0.05, 6]} /><meshStandardMaterial color={hot > 0 ? rampColor(Math.min(1, hot + 0.1)) : "#b8bec6"} roughness={0.35} metalness={0.9} /></mesh>
            <mesh position={[0, -0.07, 0]}><cylinderGeometry args={[0.035, 0.035, 0.12, 8]} /><meshStandardMaterial color="#9aa0a6" roughness={0.35} metalness={0.9} /></mesh>
          </group>
        );
      })}
    </group>
  );
};
