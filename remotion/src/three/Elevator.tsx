// Elevator safety brake (2026-12-03, for v-20261203-21): an open-frame elevator car between two toothed guide
// rails, the wagon spring on its crosshead with a pawl on each end, the hoist rope tied to the spring's middle, a
// shaft and an axe. `squeeze` 1 = the rope's pull holds the spring bowed and the pawls in, clear of the teeth;
// 0 = the spring has sprung back and the pawls sit in the teeth. Illustrations, not to scale.
// Pure functions of their props (no clocks, no randomness). Coordinates: the car's deck centre at the origin,
// rails along x = ±ELEV.railX, teeth facing the car, up = +y.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { glow, mat } from "./Proc";
import type { V3 } from "./core";
import { BevelGeometry } from "./Bevel";

type Group = ThreeElements["group"];

export const ELEV = {
  w: 1.6, d: 1.3, h: 2.3,
  /** the rails' centre lines */
  railX: 1.06,
  /** tooth pitch along a rail */
  pitch: 0.16,
  /** how far a pawl travels out from "held in" to "in the teeth" */
  reach: 0.24,
  wood: "#8a5a32", iron: "#3c4350", steel: "#8d96a6", rope: "#c9a874",
} as const;

/** A steel guide rail with saw teeth facing the car, from y0 to y0 + height, at x (side -1 left / +1 right). */
export const ToothRail: React.FC<Group & { side: -1 | 1; y0?: number; height: number; lit?: number; litAt?: number }> = ({ side, y0 = -1, height, lit = 0, litAt, ...g }) => {
  const n = Math.max(1, Math.floor(height / ELEV.pitch));
  const tooth = useMemo(() => {
    // a right-triangle prism: flat on top (it catches a falling pawl), sloped below
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0.11, 0); s.lineTo(0, -ELEV.pitch * 0.9); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  }, []);
  const x = side * ELEV.railX;
  return (
    <group {...g}>
      <mesh position={[x + side * 0.07, y0 + height / 2, 0]} material={mat("brushed", ELEV.steel)} castShadow>
        <BevelGeometry args={[0.1, height, 0.22]} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const y = y0 + (i + 1) * ELEV.pitch;
        const hot = litAt !== undefined && Math.abs(y - litAt) < ELEV.pitch * 1.5 ? lit : 0;
        return (
          <mesh key={i} geometry={tooth} position={[x + side * 0.02, y, -0.06]} rotation-y={side > 0 ? Math.PI : 0}
            material={hot > 0.02 ? glow("#ffb23e", Math.min(1, 0.4 + hot)) : mat("brushed", "#a7b0bf")} />
        );
      })}
    </group>
  );
};

/** The wagon spring: a steel leaf bowed upward, `span` wide when sprung; `squeeze` 1 bows it higher and pulls its
 * ends in by ELEV.reach. Its middle (the rope's tie point) sits at y = rise. */
export function springShape(squeeze: number) {
  const span = ELEV.w / 2 + 0.12 - ELEV.reach * squeeze; // half-span to the pawl's root
  const rise = 0.12 + 0.2 * squeeze;
  return { span, rise };
}

export const WagonSpring: React.FC<Group & { squeeze: number; lit?: number }> = ({ squeeze, lit = 0, ...g }) => {
  const q = Math.round(squeeze * 40) / 40;
  const { span, rise } = springShape(q);
  const geo = useMemo(() => {
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-span, 0, 0), new THREE.Vector3(0, rise * 2, 0), new THREE.Vector3(span, 0, 0));
    return new THREE.TubeGeometry(c, 32, 0.035, 8, false);
  }, [span, rise]);
  return (
    <group {...g}>
      <mesh geometry={geo} material={lit > 0.02 ? glow("#5fd4ff", Math.min(1, 0.5 + lit)) : mat("brushed", "#c3c9d4")} castShadow />
      {/* a second, shorter leaf under it, as on a cart spring */}
      <mesh position={[0, rise * 0.5, 0]} material={mat("brushed", "#9aa3b2")}><BevelGeometry args={[span * 0.9, 0.04, 0.09]} /></mesh>
      {/* the pawls: hooked iron dogs on the ends */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * span, 0, 0]}>
          <mesh position={[s * 0.09, 0, 0]} material={mat("brushed", ELEV.iron)} castShadow><BevelGeometry args={[0.2, 0.08, 0.14]} /></mesh>
          <mesh position={[s * 0.2, -0.03, 0]} rotation-z={s * -0.6} material={mat("brushed", ELEV.iron)}><BevelGeometry args={[0.08, 0.12, 0.14]} /></mesh>
        </group>
      ))}
      {/* the rope's tie eye at the middle */}
      <mesh position={[0, rise + 0.04, 0]} rotation-x={Math.PI / 2} material={mat("brushed", ELEV.iron)}><torusGeometry args={[0.06, 0.018, 8, 20]} /></mesh>
    </group>
  );
};

/** The open-frame car: a plank deck, four posts, a crosshead beam and the wagon spring on top. `ghost` turns the
 * frame to a see-through shell so the spring reads. Origin at the deck's centre. */
export const ElevatorCar: React.FC<Group & { squeeze: number; lit?: number; ghost?: number; crate?: boolean }> = ({ squeeze, lit = 0, ghost = 0, crate = true, ...g }) => {
  const { w, d, h } = ELEV;
  const frame = ghost > 0.02 ? mat("glass", "#9fdcff", { opacity: Math.max(0.12, 0.6 * (1 - ghost)) }) : mat("clay", ELEV.wood);
  return (
    <group {...g}>
      {/* deck planks */}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[0, 0, -d / 2 + (i + 0.5) * (d / 6)]} material={frame} castShadow receiveShadow>
          <BevelGeometry args={[w, 0.08, d / 6 - 0.02]} />
        </mesh>
      ))}
      {/* posts */}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz], i) => (
        <mesh key={i} position={[sx! * (w / 2 - 0.05), h / 2, sz! * (d / 2 - 0.05)]} material={frame} castShadow>
          <BevelGeometry args={[0.08, h, 0.08]} />
        </mesh>
      ))}
      {/* side frames toward the rails, with guide shoes */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (w / 2 - 0.05), h, 0]} material={frame}><BevelGeometry args={[0.08, 0.08, d]} /></mesh>
          {[0.15, h - 0.1].map((y) => (
            <mesh key={y} position={[s * (w / 2 + 0.07), y, 0]} material={mat("brushed", ELEV.iron)}><BevelGeometry args={[0.14, 0.12, 0.3]} /></mesh>
          ))}
        </group>
      ))}
      {/* the crosshead beam the spring rides on */}
      <mesh position={[0, h + 0.08, 0]} material={mat("clay", "#5a3a22")} castShadow><BevelGeometry args={[w + 0.3, 0.14, 0.2]} /></mesh>
      <WagonSpring squeeze={squeeze} lit={lit} position={[0, h + 0.2, 0]} />
      {/* a crate of goods on the deck */}
      {crate && <mesh position={[-0.35, 0.3, -0.1]} material={mat("clay", "#a7783f")} castShadow><BevelGeometry args={[0.5, 0.45, 0.5]} /></mesh>}
    </group>
  );
};

/** Where the rope ties on, in the car's space. */
export function ropeTie(squeeze: number): V3 {
  return [0, ELEV.h + 0.2 + springShape(squeeze).rise + 0.08, 0];
}

/** The hoist rope from `top` down to `bottom`; `cut` 0..1 parts it at `at` (a fraction from the bottom): the upper
 * end whips up and the lower end falls slack onto the spring. `taut` glows it. */
export const HoistRope: React.FC<{ top: V3; bottom: V3; cut?: number; at?: number; taut?: number }> = ({ top, bottom, cut = 0, at = 0.3, taut = 0 }) => {
  const material = taut > 0.02 ? glow("#ffcf7a", Math.min(1, 0.45 + taut)) : mat("rubber", ELEV.rope, { roughness: 0.8 });
  const seg = (a: V3, b: V3, key: string) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const len = Math.max(0.001, Math.hypot(dx, dy, dz));
    const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
    return (
      <mesh key={key} position={mid} quaternion={q} material={material}>
        <cylinderGeometry args={[0.03, 0.03, len, 8]} />
      </mesh>
    );
  };
  if (cut <= 0) return <group>{seg(bottom, top, "whole")}</group>;
  const cy = bottom[1] + (top[1] - bottom[1]) * at;
  const upEnd: V3 = [top[0] + 0.15 * cut, cy + 1.2 * cut, top[2]];
  const lowEnd: V3 = [bottom[0] + 0.35 * cut, Math.max(bottom[1] + 0.05, cy - 0.9 * cut), bottom[2] + 0.1 * cut];
  return (
    <group>
      {seg(upEnd, top, "up")}
      {seg(bottom, lowEnd, "low")}
      {/* frayed strands at both ends */}
      {[upEnd, lowEnd].map((e, i) => (
        <group key={i} position={e}>
          {[-1, 0, 1].map((k) => (
            <mesh key={k} position={[k * 0.025, (i === 0 ? -1 : 1) * 0.04, 0]} rotation-z={k * 0.5} material={mat("rubber", "#e2c08a")}>
              <cylinderGeometry args={[0.008, 0.008, 0.1, 4]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** A shaft: a back wall (`wall` colour; brick courses when `brick`), corner columns, floor slabs every `storey` with lit doorways. */
export const Shaft: React.FC<Group & { y0?: number; height: number; storey?: number; glass?: boolean; lights?: number; wall?: string; brick?: boolean }> = ({ y0 = -1, height, storey = 3, glass = true, lights = 1, wall = "#1a2232", brick = false, ...g }) => {
  const floors = Math.floor(height / storey) + 1;
  const W = ELEV.railX * 2 + 0.9, D = ELEV.d + 0.8;
  return (
    <group {...g}>
      <mesh position={[0, y0 + height / 2, -D / 2]} material={mat("clay", wall)} receiveShadow><BevelGeometry args={[W, height, 0.1]} /></mesh>
      {brick && Array.from({ length: Math.floor(height / 0.5) }, (_, i) => (
        <mesh key={`c${i}`} position={[0, y0 + i * 0.5, -D / 2 + 0.055]} material={mat("clay", "#2a1810")}><BevelGeometry args={[W, 0.03, 0.01]} /></mesh>
      ))}
      {[-1, 1].map((s) => [-1, 1].map((z) => (
        <mesh key={`${s}${z}`} position={[s * W / 2, y0 + height / 2, z * D / 2]} material={mat("brushed", "#4a5262")}><BevelGeometry args={[0.12, height, 0.12]} /></mesh>
      )))}
      {Array.from({ length: floors }, (_, i) => {
        const y = y0 + i * storey;
        return (
          <group key={i}>
            <mesh position={[0, y, -D / 2 + 0.06]} material={mat("clay", "#2b3446")}><BevelGeometry args={[W, 0.18, 0.14]} /></mesh>
            <mesh position={[0, y + 1.1, -D / 2 + 0.07]} material={glow("#ffd59a", 0.22 * lights)}><BevelGeometry args={[1.1, 2, 0.02]} /></mesh>
          </group>
        );
      })}
      {glass && (
        <mesh position={[0, y0 + height / 2, D / 2]} material={mat("glass", "#9fdcff", { opacity: 0.08 })}><BevelGeometry args={[W, height, 0.02]} /></mesh>
      )}
    </group>
  );
};

/** An axe, head at the origin, handle down; `swing` rotates it about the grip. */
export const Axe: React.FC<Group & { swing?: number }> = ({ swing = 0, ...g }) => (
  <group {...g}>
    <group rotation-z={swing}>
      <mesh position={[0, -0.45, 0]} material={mat("clay", "#7a5230")}><cylinderGeometry args={[0.025, 0.03, 0.9, 8]} /></mesh>
      <mesh position={[0.1, 0, 0]} material={mat("brushed", "#b8c0cc")}><BevelGeometry args={[0.22, 0.16, 0.04]} /></mesh>
    </group>
  </group>
);
