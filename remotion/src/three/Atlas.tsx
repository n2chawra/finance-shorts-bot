// Atlas (2026-12-17, for v-20261217-21, Boston Dynamics' electric Atlas turning round without moving its feet):
// `AtlasBot` (a slim light-grey electric humanoid about 1.9 units tall, facing +z: a round head with a ring-lamp face
// and camera lenses round its rim, dark joint rings, two-bone IK arms and legs; its upper body turns on the waist by
// `waist` radians while the feet stay put, `headYaw` turns the head on top; `xray` turns the waist shell see-through
// over a lit motor ring whose rotor turns with `spin`; `lit` lights its joints one after another from the ankles up;
// `lenses` lights the head's cameras; children ride in the upper body's frame (a crate between the hands)),
// `PersonRig` (a person in work clothes on the same rig, a `Bust3D` head; `waist` twists them, `bands` draws the amber
// muscle bands from hip to ribs that stretch with the twist; `walk`, `stride` for steps), `TwistArc` (a flat arc round a
// waist from 0 to `angle`, an end mark when `stop`, a full open ring when `full`), `PalletRack` (steel pallet racking:
// blue uprights, orange beams, three levels, `boxes` on them; `ruler` paints a height ruler up the front upright to
// `rulerTop`), `CardBox` (a taped cardboard box, `outline` glows its edges), `ViewCones` (camera view cones fanning
// round a point, `k` 0..1 how far round, `hit` lights one), `Footprints` (glowing shoe outlines on the floor, each from
// its frame) and `FloorScale` (a low platform scale with a readout panel for a `FigLabel3D`). Proportions from
// Boston Dynamics' Atlas product page (1.9 m, slim limbs, round head with a ring light); joint internals drawn
// generically. Illustrations, not to scale. No figures drawn here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { Bust3D } from "./Face3D";
import { ik } from "./Factory";
import { brushedAluminium, paintedMetal, plastic, rubber, steel } from "./materials";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const Y = new THREE.Vector3(0, 1, 0);

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material }> = ({ args, radius, material, position, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

const Bone: React.FC<{ p: V3; q: V3; r: number; r2?: number; material: THREE.Material }> = ({ p, q, r, r2, material }) => {
  const d = unit(sub(q, p));
  const l = len(sub(q, p));
  const quat = useMemo(() => new THREE.Quaternion(), []);
  quat.setFromUnitVectors(Y, new THREE.Vector3(d[0], d[1], d[2]));
  return (
    <mesh position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} quaternion={quat} material={material} castShadow>
      <cylinderGeometry args={[r2 ?? r, r, Math.max(0.01, l), 18]} />
    </mesh>
  );
};

/** A dark joint ring with an optional glow band (`lit` 0..1). */
const JointRing: React.FC<{ at: V3; r: number; lit?: number; axis?: "x" | "y" | "z"; material: THREE.Material }> = ({ at, r, lit = 0, axis = "x", material }) => {
  const rot: V3 = axis === "x" ? [0, 0, Math.PI / 2] : axis === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0];
  return (
    <group position={at} rotation={rot}>
      <mesh material={material} castShadow><cylinderGeometry args={[r, r, r * 1.1, 22]} /></mesh>
      {lit > 0.02 && <mesh material={glow(TECH.cyan, qz(lit))}><torusGeometry args={[r * 1.02, r * 0.14, 8, 28]} /></mesh>}
    </group>
  );
};

/** A simple mitt hand with four fingers and a thumb that close on `grip`; fingers along `along`. */
const Mitt: React.FC<{ at: V3; along: V3; grip: number; shell: THREE.Material; dark: THREE.Material; mirror?: boolean }> = ({ at, along, grip, shell, dark, mirror }) => {
  const a = unit(along);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  quat.setFromUnitVectors(Y, new THREE.Vector3(a[0], a[1], a[2]));
  const g = c01(grip);
  return (
    <group position={at} quaternion={quat}>
      <BB args={[0.035, 0.09, 0.08]} radius={0.012} position={[0, 0.045, 0]} material={shell} />
      {[-0.027, -0.009, 0.009, 0.027].map((z, i) => (
        <group key={i} position={[0, 0.09, z]} rotation-z={(mirror ? 1 : -1) * (0.2 + 1.2 * g)}>
          <mesh position={[0, 0.025, 0]} material={dark} castShadow><capsuleGeometry args={[0.008, 0.035, 4, 8]} /></mesh>
        </group>
      ))}
      <group position={[0, 0.03, 0.045]} rotation-x={0.6 + 0.7 * g}>
        <mesh position={[0, 0.02, 0]} material={dark} castShadow><capsuleGeometry args={[0.009, 0.03, 4, 8]} /></mesh>
      </group>
    </group>
  );
};

export type AtlasBotProps = Group & {
  /** the upper body's turn on the waist, radians (+ turns toward +x); the legs and feet never turn */
  waist?: number;
  /** the head's own turn on the neck, radians */
  headYaw?: number;
  /** hand targets in the upper body's own frame (+z forward, feet at y = 0); omit for arms at its sides */
  hands?: [V3, V3];
  grip?: number;
  /** 0..1 knees dip (a lift) */
  crouch?: number;
  /** 0..1 the waist shell turns see-through over the motor ring */
  xray?: number;
  /** the motor's rotor angle, radians (spin it with the waist) */
  spin?: number;
  /** 0..1 the waist ring's glow */
  ring?: number;
  /** 0..1 the joints light one after another from the ankles up */
  lit?: number;
  /** 0..1 the head's camera lenses light, one after another round the rim */
  lenses?: number;
  /** 0..1 the hip rings glow */
  hips?: number;
  /** the face lamp's brightness 0..1 */
  lamp?: number;
};

export const ATLAS = { hipY: 0.98, waistY: 1.1, chestY: 1.38, shoulderY: 1.5, headY: 1.75, shoulderX: 0.22, footX: 0.12 };

/** Boston Dynamics' electric Atlas, generic proportions (an illustration). */
export const AtlasBot: React.FC<AtlasBotProps> = ({ waist = 0, headYaw = 0, hands, grip = 0.3, crouch = 0, xray: see = 0, spin = 0, ring = 0, lit = 0, lenses = 0, hips = 0, lamp = 0.8, children, ...g }) => {
  const shell = paintedMetal("#c9ccd1");
  const panel = plastic("#e7e8ea");
  const dark = mat("blackPlastic", "#1a1c21");
  const jointM = paintedMetal("#2f3238");
  const dip = 0.09 * c01(crouch);
  const hipY = ATLAS.hipY - dip;
  const feet: V3[] = [[-ATLAS.footX, 0.07, 0.02], [ATLAS.footX, 0.07, 0.02]];
  const hipP: V3[] = [[-0.11, hipY, 0], [0.11, hipY, 0]];
  const legs = hipP.map((h, i) => ik(h, feet[i]!, 0.47, 0.46, [0, 0, 1]));
  const sh: V3[] = [[-ATLAS.shoulderX, ATLAS.shoulderY - dip, 0], [ATLAS.shoulderX, ATLAS.shoulderY - dip, 0]];
  const rest: [V3, V3] = [[-0.26, hipY - 0.08, 0.06], [0.26, hipY - 0.08, 0.06]];
  const tgt = hands ?? rest;
  const arms = sh.map((s, i) => ik(s, tgt[i]!, 0.33, 0.31, [i === 0 ? -0.5 : 0.5, -0.4, -0.7]));
  // joints by height, lit in order from the ankles up
  const order = [0, 1, 2, 3, 4, 5, 6, 7];
  const jl = (i: number) => c01(lit * order.length - i);
  const wy = ATLAS.waistY - dip;
  return (
    <group {...g}>
      {/* legs and feet (never turn) */}
      {legs.map((l, i) => (
        <group key={i}>
          <Bone p={hipP[i]!} q={l.mid} r={0.055} r2={0.07} material={shell} />
          <JointRing at={l.mid} r={0.06} lit={jl(2)} material={jointM} />
          <Bone p={l.mid} q={l.end} r={0.045} r2={0.055} material={shell} />
          <JointRing at={l.end} r={0.045} lit={jl(0)} material={jointM} />
          <BB args={[0.11, 0.07, 0.25]} radius={0.025} position={[l.end[0], 0.035, l.end[2] + 0.05]} material={dark} />
          <JointRing at={hipP[i]!} r={0.07} lit={Math.max(jl(3), c01(hips))} material={jointM} />
        </group>
      ))}
      {/* pelvis */}
      <BB args={[0.34, 0.14, 0.2]} radius={0.05} position={[0, hipY + 0.02, 0]} material={shell} />
      {/* the waist joint: shell (see-through on `xray`), motor ring and rotor */}
      <group position={[0, wy, 0]}>
        <mesh material={see > 0.02 ? xray(TECH.cyan, 0.8) : jointM} castShadow={see < 0.5}><cylinderGeometry args={[0.13, 0.14, 0.12, 32]} /></mesh>
        {see > 0.02 && (
          <group>
            <mesh material={copperish()}><torusGeometry args={[0.1, 0.022, 10, 36]} /></mesh>
            <group rotation-y={spin}>
              {Array.from({ length: 8 }, (_, i) => (
                <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * 0.06, 0, Math.sin((i / 8) * Math.PI * 2) * 0.06]} material={steel("#b8bcc3")}>
                  <boxGeometry args={[0.03, 0.08, 0.02]} />
                </mesh>
              ))}
              <mesh material={brushedAluminium("#9aa0a8")}><cylinderGeometry args={[0.035, 0.035, 0.1, 16]} /></mesh>
              <mesh position={[0.075, 0.045, 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.03, 0.012, 0.012]} /></mesh>
            </group>
          </group>
        )}
        {(ring > 0.02 || jl(4) > 0.02) && <mesh rotation-x={Math.PI / 2} material={glow(TECH.cyan, qz(Math.max(ring, jl(4))))}><torusGeometry args={[0.145, 0.012, 8, 40]} /></mesh>}
      </group>
      {/* the upper body: turns on the waist */}
      <group position={[0, 0, 0]} rotation-y={waist}>
        <group position={[0, -dip, 0]}>
          <mesh position={[0, ATLAS.chestY, 0]} scale={[1, 1, 0.62]} material={shell} castShadow><cylinderGeometry args={[0.2, 0.14, 0.42, 28]} /></mesh>
          <BB args={[0.28, 0.26, 0.05]} radius={0.03} position={[0, ATLAS.chestY + 0.03, 0.115]} material={panel} />
          <BB args={[0.18, 0.06, 0.02]} radius={0.008} position={[0, ATLAS.chestY - 0.06, 0.142]} material={dark} />
          {/* neck and head: a round head with a ring lamp for a face and camera lenses round its rim */}
          <mesh position={[0, 1.62, 0]} material={jointM}><cylinderGeometry args={[0.045, 0.06, 0.1, 16]} /></mesh>
          <JointRing at={[0, 1.62, 0]} r={0.05} lit={jl(7)} axis="y" material={jointM} />
          <group position={[0, ATLAS.headY, 0]} rotation-y={headYaw}>
            <mesh rotation-x={Math.PI / 2} material={shell} castShadow><cylinderGeometry args={[0.13, 0.13, 0.15, 40]} /></mesh>
            <mesh position={[0, 0, 0.076]} rotation-x={Math.PI / 2} material={mat("glossy", "#07080b")}><cylinderGeometry args={[0.105, 0.105, 0.005, 40]} /></mesh>
            <mesh position={[0, 0, 0.08]} material={glow("#fff3d6", qz(lamp))}><torusGeometry args={[0.085, 0.008, 8, 40]} /></mesh>
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
              return (
                <group key={i} position={[Math.sin(a) * 0.134, Math.cos(a) * 0.06, Math.cos(a) * 0.0 + (Math.abs(Math.cos(a)) > 0.5 ? 0 : 0)]} rotation-y={a}>
                  <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.0]} material={dark}><cylinderGeometry args={[0.018, 0.018, 0.012, 16]} /></mesh>
                  {c01(lenses * 6 - i) > 0.02 && <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.007]} material={glow(TECH.cyan, qz(c01(lenses * 6 - i)))}><cylinderGeometry args={[0.013, 0.013, 0.004, 12]} /></mesh>}
                </group>
              );
            })}
          </group>
          {/* shoulders and arms */}
          {arms.map((a, i) => (
            <group key={i}>
              <JointRing at={sh[i]!} r={0.068} lit={jl(6)} material={jointM} />
              <Bone p={sh[i]!} q={a.mid} r={0.042} r2={0.05} material={shell} />
              <JointRing at={a.mid} r={0.045} lit={jl(5)} material={jointM} />
              <Bone p={a.mid} q={a.end} r={0.036} r2={0.042} material={shell} />
              <Mitt at={a.end} along={unit(sub(a.end, a.mid))} grip={grip} shell={dark} dark={jointM} mirror={i === 1} />
            </group>
          ))}
          {children}
        </group>
      </group>
    </group>
  );
};

let copperCache: THREE.Material | null = null;
function copperish(): THREE.Material {
  if (!copperCache) copperCache = mat("copper", "#c7773c");
  return copperCache;
}

export type PersonRigProps = Group & {
  /** the twist at the waist, radians */
  waist?: number;
  /** 0..1 amber muscle bands from hip to ribs, stretched by the twist */
  bands?: number;
  /** walk phase (0 standing) and stride */
  walk?: number;
  stride?: number;
  /** hand targets in the upper body's frame; omit for arms at the sides */
  hands?: [V3, V3];
  shirt?: string;
  trousers?: string;
  /** the head's own turn */
  turn?: number;
  /** a slip: 0..1 one foot skids out */
  slip?: number;
};

/** A person in work clothes (hi-vis vest over a shirt, dark trousers) on a simple rig, about 1.75 tall, facing +z. */
export const PersonRig: React.FC<PersonRigProps> = ({ waist = 0, bands = 0, walk = 0, stride = 0.2, hands, shirt = "#3b4a63", trousers = "#2a2f3a", turn = 0, slip = 0, children, ...g }) => {
  const cloth = mat("clay", shirt);
  const legM = mat("clay", trousers);
  const vest = mat("clay", "#e8c21e");
  const shoe = rubber("#1d1f24");
  const skin = mat("clay", "#d2ad92");
  const sw = walk === 0 ? 0 : Math.sin(walk);
  const hipY = 0.88;
  const feet: V3[] = [
    [-0.1 - 0.12 * c01(slip), 0.05 + Math.max(0, Math.cos(walk)) * (walk === 0 ? 0 : 0.06), stride * sw + 0.18 * c01(slip)],
    [0.1, 0.05 + Math.max(0, -Math.cos(walk)) * (walk === 0 ? 0 : 0.06), -stride * sw],
  ];
  const hipP: V3[] = [[-0.1, hipY, 0], [0.1, hipY, 0]];
  const legs = hipP.map((h, i) => ik(h, feet[i]!, 0.43, 0.42, [0, 0, 1]));
  const sh: V3[] = [[-0.21, 1.42, 0], [0.21, 1.42, 0]];
  const rest: [V3, V3] = [[-0.25 - 0.02 * sw, 0.84, 0.06 - 0.1 * sw], [0.25 + 0.02 * sw, 0.84, 0.06 + 0.1 * sw]];
  const tgt = hands ?? rest;
  const arms = sh.map((s, i) => ik(s, tgt[i]!, 0.3, 0.28, [i === 0 ? -0.5 : 0.5, -0.4, -0.7]));
  const stretch = c01(bands) * (1 + 0.6 * Math.min(1, Math.abs(waist) / 1.2));
  return (
    <group {...g}>
      {legs.map((l, i) => (
        <group key={i}>
          <Bone p={hipP[i]!} q={l.mid} r={0.06} r2={0.075} material={legM} />
          <Bone p={l.mid} q={l.end} r={0.05} r2={0.06} material={legM} />
          <BB args={[0.1, 0.07, 0.24]} radius={0.03} position={[l.end[0], 0.035, l.end[2] + 0.05]} material={shoe} />
        </group>
      ))}
      <BB args={[0.32, 0.16, 0.2]} radius={0.06} position={[0, hipY + 0.04, 0]} material={legM} />
      <group rotation-y={waist}>
        <mesh position={[0, 1.2, 0]} scale={[1, 1, 0.6]} material={cloth} castShadow><cylinderGeometry args={[0.2, 0.16, 0.48, 24]} /></mesh>
        <mesh position={[0, 1.2, 0]} scale={[1.04, 0.92, 0.64]} material={vest} castShadow><cylinderGeometry args={[0.2, 0.16, 0.48, 24, 1, true]} /></mesh>
        {arms.map((a, i) => (
          <group key={i}>
            <Bone p={sh[i]!} q={a.mid} r={0.045} r2={0.055} material={cloth} />
            <Bone p={a.mid} q={a.end} r={0.035} r2={0.042} material={skin} />
            <mesh position={a.end} material={skin} castShadow><sphereGeometry args={[0.045, 14, 10]} /></mesh>
          </group>
        ))}
        <mesh position={[0, 1.5, 0]} material={skin} castShadow><cylinderGeometry args={[0.045, 0.05, 0.12, 14]} /></mesh>
        <Bust3D position={[0, 1.64, 0.01]} scale={0.15} turn={turn} shirt={shirt} body={false} blink="person-rig" />
        {children}
      </group>
      {/* the muscle bands from the hip to the opposite ribs: they stretch and glow as the body twists */}
      {stretch > 0.02 && [-1, 1].map((s) => {
        const from: V3 = [s * 0.13, hipY + 0.08, 0.1];
        const a = waist;
        const to: V3 = [Math.cos(a) * -s * 0.15 + Math.sin(a) * 0.1, 1.36, -Math.sin(a) * -s * 0.15 + Math.cos(a) * 0.1];
        return <Bone key={s} p={from} q={to} r={0.018 + 0.008 * stretch} material={glow(TECH.amber, qz(0.4 + 0.5 * stretch))} />;
      })}
    </group>
  );
};

/** A flat arc round a waist at height `y`: from 0 to `angle` (radians, toward +x from +z); `stop` draws an end mark,
 * `full` an open full ring (no end mark), `color`. */
export const TwistArc: React.FC<Group & { angle: number; r?: number; y?: number; stop?: number; full?: number; color?: string; width?: number }> = ({ angle, r = 0.42, y = 1.1, stop = 0, full = 0, color = TECH.amber, width = 0.025, ...g }) => {
  const a = Math.max(0.01, Math.min(Math.PI * 2, Math.abs(angle)));
  const sgn = angle < 0 ? -1 : 1;
  return (
    <group {...g} position-y={(g.position as V3 | undefined)?.[1] ?? y}>
      <group rotation-x={-Math.PI / 2} rotation-z={sgn > 0 ? Math.PI / 2 : Math.PI / 2 - a} >
        <mesh material={glow(color, 0.95)}><ringGeometry args={[r - width, r + width, 96, 1, 0, a]} /></mesh>
        {full > 0.02 && <mesh material={glow(TECH.cyan, qz(full * 0.9))}><ringGeometry args={[r + 0.05, r + 0.05 + width, 128, 1, 0, Math.PI * 2 * c01(full)]} /></mesh>}
      </group>
      {stop > 0.02 && (
        <mesh position={[Math.sin(sgn * a) * r, 0, Math.cos(sgn * a) * r]} rotation-y={sgn * a} material={glow(color, qz(stop))}>
          <boxGeometry args={[0.03, 0.26 * c01(stop), 0.12]} />
        </mesh>
      )}
    </group>
  );
};

/** The 12 edges of a box as thin bars: [centre, size]. */
function boxEdges(size: V3, t = 0.014): [V3, V3][] {
  const [w, h, d] = [size[0] / 2 + t / 2, size[1] / 2 + t / 2, size[2] / 2 + t / 2];
  const out: [V3, V3][] = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    out.push([[0, a * h, b * d], [size[0] + 2 * t, t, t]]);
    out.push([[a * w, 0, b * d], [t, size[1] + 2 * t, t]]);
    out.push([[a * w, b * h, 0], [t, t, size[2] + 2 * t]]);
  }
  return out;
}

/** A taped cardboard box; `outline` 0..1 glows its edges (`color`). */
export const CardBox: React.FC<Group & { size?: V3; outline?: number; color?: string }> = ({ size = [0.4, 0.3, 0.32], outline = 0, color = TECH.cyan, ...g }) => {
  const card = mat("clay", "#b88a55");
  const tape = mat("clay", "#d9c39a");
  return (
    <group {...g}>
      <BB args={size} radius={0.012} material={card} />
      <mesh position={[0, size[1] / 2 + 0.001, 0]} rotation-x={-Math.PI / 2} material={tape}><planeGeometry args={[size[0] * 1.001, 0.05]} /></mesh>
      {outline > 0.02 && (
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(size[0] * 1.04, size[1] * 1.04, size[2] * 1.04)]} />
          <lineBasicMaterial color={color} transparent opacity={c01(outline)} toneMapped={false} />
        </lineSegments>
      )}
      {/* glowing edge bars, thick enough to read on a phone (a 1 px line vanishes at Shorts size) */}
      {outline > 0.02 && boxEdges(size).map(([p, s], i) => (
        <mesh key={i} position={p} material={glow(color, qz(outline))}><boxGeometry args={s} /></mesh>
      ))}
    </group>
  );
};

/** Steel pallet racking, its front along +z at z = 0, centred on x: `bays` bays of `bayW`, three levels; `boxes`
 * fills the levels (a seeded pattern); `ruler` 0..1 paints a height ruler up the left upright, to `rulerTop`. */
export const PalletRack: React.FC<Group & { bays?: number; bayW?: number; height?: number; levels?: number[]; boxes?: boolean; ruler?: number; rulerTop?: number; hideBox?: [number, number] }> = ({ bays = 3, bayW = 1.2, height = 2.6, levels = [0.15, 1.0, 1.85], boxes = true, ruler = 0, rulerTop = 2.3, hideBox, ...g }) => {
  const up = paintedMetal("#2659a8");
  const beam = paintedMetal("#e2731d");
  const deck = steel("#8d939b");
  const w = bays * bayW;
  const depth = 0.9;
  return (
    <group {...g}>
      {Array.from({ length: bays + 1 }, (_, i) => {
        const x = -w / 2 + i * bayW;
        return [0, -depth].map((z) => <BB key={`${i}${z}`} args={[0.07, height, 0.07]} radius={0.01} position={[x, height / 2, z]} material={up} />);
      })}
      {levels.map((y, li) => Array.from({ length: bays }, (_, b) => {
        const x = -w / 2 + (b + 0.5) * bayW;
        return (
          <group key={`${li}-${b}`}>
            <BB args={[bayW - 0.07, 0.09, 0.05]} radius={0.01} position={[x, y, 0]} material={beam} />
            <BB args={[bayW - 0.07, 0.09, 0.05]} radius={0.01} position={[x, y, -depth]} material={beam} />
            <mesh position={[x, y + 0.05, -depth / 2]} material={deck} receiveShadow><boxGeometry args={[bayW - 0.08, 0.02, depth]} /></mesh>
            {boxes && [0, 1].map((k) => {
              if (hideBox && hideBox[0] === li && hideBox[1] === b * 2 + k) return null;
              const bx = x - bayW / 4 + k * (bayW / 2);
              const hgt = 0.28 + 0.08 * (((li * 7 + b * 3 + k * 5) % 3) / 2);
              return <CardBox key={k} position={[bx, y + 0.06 + hgt / 2, -0.3]} size={[0.42, hgt, 0.5]} />;
            })}
          </group>
        );
      }))}
      {ruler > 0.02 && (
        <group position={[-w / 2 + 0.05, 0, 0.045]}>
          <mesh position={[0, (rulerTop * c01(ruler)) / 2, 0]} material={glow(TECH.cyan, 0.9)}><boxGeometry args={[0.03, rulerTop * c01(ruler), 0.01]} /></mesh>
          {Array.from({ length: Math.floor(rulerTop / 0.1) + 1 }, (_, i) => i * 0.1).filter((h) => h <= rulerTop * c01(ruler)).map((h, i) => (
            <mesh key={i} position={[0.03, h, 0]} material={glow(TECH.cyan, 0.7)}><boxGeometry args={[i % 5 === 0 ? 0.09 : 0.05, 0.008, 0.008]} /></mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/** Camera view cones fanning round a point (a head), lying flat-ish: `n` cones, `k` 0..1 how far round they reach,
 * `hit` lights cone `hitIndex` brighter (the one that finds the box); `alpha` scales the others' opacity, `spread` the
 * cone's radius to length. */
export const ViewCones: React.FC<Group & { n?: number; k?: number; reach?: number; hit?: number; hitIndex?: number; alpha?: number; spread?: number }> = ({ n = 6, k = 1, reach = 1.6, hit = 0, hitIndex = 3, alpha = 1, spread = 0.42, ...g }) => (
  <group {...g}>
    {Array.from({ length: n }, (_, i) => {
      const show = c01(k * n - i);
      if (show <= 0.02) return null;
      const a = (i / n) * Math.PI * 2;
      const bright = (i === hitIndex ? 0.25 + 0.5 * c01(hit) : 0.18) * (i === hitIndex ? Math.max(alpha, c01(hit)) : alpha);
      return (
        <group key={i} rotation-y={a}>
          <mesh position={[0, 0, (reach * show) / 2]} rotation-x={-Math.PI / 2}>
            <coneGeometry args={[reach * spread * show, reach * show, 24, 1, true]} />
            <meshBasicMaterial color={i === hitIndex && hit > 0.1 ? "#7ff7ff" : TECH.cyan} transparent opacity={qz(bright * show, 20)} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      );
    })}
  </group>
);

/** Glowing shoe outlines on the floor: each print [x, z, yaw, frame it lands]; `f` the frame; `color`; `fade` 0..1 dims all. */
export const Footprints: React.FC<{ f: number; prints: [number, number, number, number][]; color?: string; fade?: number }> = ({ f, prints, color = TECH.amber, fade = 0 }) => (
  <group>
    {prints.map(([x, z, yaw, at], i) => {
      const o = c01((f - at) / 6) * (1 - c01(fade));
      if (o <= 0.02) return null;
      const flash = 1 + 0.6 * Math.max(0, 1 - (f - at) / 10);
      return (
        <group key={i} position={[x, 0.004, z]} rotation-y={yaw}>
          <mesh rotation-x={-Math.PI / 2} scale={[1, 1.9, 1]} material={glow(color, qz(o * 0.6 * flash, 20))}><ringGeometry args={[0.055, 0.07, 28]} /></mesh>
        </group>
      );
    })}
  </group>
);

/** A low platform scale with a dark readout panel on a short post at its back; put a FigLabel3D at `SCALE_READOUT`. */
export const FloorScale: React.FC<Group & { press?: number }> = ({ press = 0, ...g }) => (
  <group {...g}>
    <BB args={[0.8, 0.08, 0.7]} radius={0.02} position={[0, 0.04, 0]} material={paintedMetal("#3a3e46")} />
    <BB args={[0.74, 0.03, 0.64]} radius={0.01} position={[0, 0.09 - 0.012 * c01(press), 0]} material={steel("#a9aeb6")} />
    <BB args={[0.06, 0.9, 0.06]} position={[0.36, 0.5, -0.3]} material={paintedMetal("#3a3e46")} />
    <BB args={[0.36, 0.22, 0.05]} radius={0.02} position={[0.36, 1.0, -0.3]} material={mat("blackPlastic", "#101216")} />
  </group>
);
export const SCALE_READOUT: V3 = [0.36, 1.0, -0.26];
