// Factory (2026-12-11, for v-20261211-21, Figure's humanoid at BMW Spartanburg): a car body shop's welding cell.
// `Humanoid` (a faceless grey general-purpose humanoid in the style of Figure 02: rounded head with a dark visor,
// tapered torso, two arms and legs solved by two-bone IK so the hands go where the beat puts them and the feet
// walk; five-finger hands that close on `grip`), `SheetPart` (a stamped sheet-metal part with flanges and two
// locating holes, `HOLE_X`), `WeldFixture` (a blue steel table with two locating pins at `FIX.pins`, four
// pneumatic clamps `clamp`, a tolerance ring `ring` round a pin), `PartsRack` (a steel rack of parts; `taken`
// hides the top one, `rise` slides the rest up a slot), `WeldRobot` (a six-axis orange arm with a spot-weld gun:
// `reach` from rest to the work pose, `yaw`, `squeeze`; children ride on the gun tip), `CarShell` (an SUV body in
// white on a yellow skid), `BodyLine` (shells gliding along x by `shift`), `CycleDial` (a fence-mounted dial:
// the whole cycle ring `sweep`, an inner load band `load`), `ShopSign` (a dark board for a figure) and `ShopHall`
// (concrete floor with safety lines, cell fence, pillars, light bars `lights`). Layout from Figure AI's
// "Production at BMW" post (a humanoid loading sheet-metal parts onto weld fixtures in the body shop, then welding
// robots); proportions are generic. Illustrations, not to scale. No figures drawn here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, concrete, paintedMetal, plastic, rubber, steel } from "./materials";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const addS = (a: V3, b: V3, s = 1): V3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const Y = new THREE.Vector3(0, 1, 0);

/** A bevelled box (local helper: BevelBox's mesh-args typing collides with `args`). */
const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material; castShadow?: boolean; receiveShadow?: boolean }> = ({ args, radius, material, position, rotation, castShadow = true, receiveShadow = true }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow={castShadow} receiveShadow={receiveShadow}>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

/** Shared layout of the welding cell (fixture at the origin, floor y = 0, the humanoid's side is +z). */
export const FIX = {
  top: 0.92,
  plate: [1.3, 0.05, 0.86] as V3,
  pins: [[-0.32, 0.92, 0], [0.32, 0.92, 0]] as V3[],
  pinH: 0.11,
  /** where the humanoid stands to load (it faces -z) */
  stand: [0, 0, 0.66] as V3,
  /** the parts rack and the welding robots */
  rack: [-2.3, 0, 0.2] as V3,
  robots: [[-1.25, 0, -0.95], [1.25, 0, -0.95]] as V3[],
  line: -3.2,
  blue: "#1d5fae",
  orange: "#e8731d",
  grey: "#7d838c",
  dark: "#2a2d33",
};
/** The part's locating holes, in its own frame (x across, centred). */
export const HOLE_X = 0.32;

/** Two-bone IK: the joint between `a` and the target `t` for bone lengths l1, l2, bending toward `pole`. */
export function ik(a: V3, t: V3, l1: number, l2: number, pole: V3): { mid: V3; end: V3 } {
  const v = sub(t, a);
  const d = Math.min(Math.max(len(v), Math.abs(l1 - l2) + 1e-3), (l1 + l2) * 0.999);
  const dir = unit(v);
  const end = addS(a, dir, d);
  const x = (l1 * l1 + d * d - l2 * l2) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const pp = unit(addS(pole, dir, -dot(pole, dir)));
  return { mid: addS(addS(a, dir, x), pp, h), end };
}

/** A capsule bone from p to q (length fixed by the caller so the geometry never changes). */
const Bone: React.FC<{ p: V3; q: V3; r: number; length: number; material: THREE.Material }> = ({ p, q, r, length, material }) => {
  const d = unit(sub(q, p));
  const quat = useMemo(() => new THREE.Quaternion(), []);
  quat.setFromUnitVectors(Y, new THREE.Vector3(d[0], d[1], d[2]));
  return (
    <mesh position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} quaternion={quat} material={material} castShadow>
      <capsuleGeometry args={[r, Math.max(0.01, length - r), 6, 14]} />
    </mesh>
  );
};

const Joint: React.FC<{ at: V3; r: number; material: THREE.Material }> = ({ at, r, material }) => (
  <mesh position={at} material={material} castShadow><sphereGeometry args={[r, 16, 12]} /></mesh>
);

/** A five-finger hand at `at`, palm facing `palm` (unit, local), fingers along `along`; `grip` 0 open → 1 closed. */
const Hand: React.FC<{ at: V3; along: V3; palm: V3; grip: number; shell: THREE.Material; joint: THREE.Material }> = ({ at, along, palm, grip, shell, joint }) => {
  const a = unit(along), n = unit(palm);
  const side = unit([a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]]);
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...side), new THREE.Vector3(...a), new THREE.Vector3(...n));
  const quat = new THREE.Quaternion().setFromRotationMatrix(m);
  const g = c01(grip);
  return (
    <group position={at} quaternion={quat}>
      <BB args={[0.085, 0.09, 0.035]} position={[0, 0.04, 0]} material={shell} castShadow />
      {[-0.03, -0.01, 0.01, 0.03].map((x, i) => (
        <group key={i} position={[x, 0.085, 0]} rotation-x={0.25 + 1.1 * g}>
          <mesh position={[0, 0.022, 0]} material={joint} castShadow><capsuleGeometry args={[0.009, 0.03, 4, 8]} /></mesh>
          <group position={[0, 0.045, 0]} rotation-x={0.2 + 0.9 * g}>
            <mesh position={[0, 0.018, 0]} material={shell} castShadow><capsuleGeometry args={[0.0085, 0.024, 4, 8]} /></mesh>
          </group>
        </group>
      ))}
      <group position={[0.048, 0.03, 0.01]} rotation-z={-0.8 + 0.35 * g} rotation-x={0.5 + 0.6 * g}>
        <mesh position={[0, 0.025, 0]} material={shell} castShadow><capsuleGeometry args={[0.011, 0.035, 4, 8]} /></mesh>
      </group>
    </group>
  );
};

export type HumanoidProps = Group & {
  /** the hands' targets in the humanoid's own frame (+z forward, feet at y = 0); omit for arms at its sides */
  hands?: [V3, V3];
  /** 0..1 how closed the fingers are */
  grip?: number;
  /** walk phase in radians (0 = standing); `stride` its length */
  walk?: number;
  stride?: number;
  /** head pitch (radians, + looks down) and yaw */
  look?: number;
  headYaw?: number;
  /** 0..1 the visor's status light */
  visor?: number;
  /** a small dip of the whole body (knees bend) 0..1 */
  crouch?: number;
};

/** A faceless grey general-purpose humanoid, about 1.7 units tall, facing +z. Children ride in its own frame
 * (put the part it carries between its hands). */
export const Humanoid: React.FC<HumanoidProps> = ({ hands, grip = 0.6, walk = 0, stride = 0.22, look = 0.15, headYaw = 0, visor = 0.5, crouch = 0, children, ...g }) => {
  const shell = paintedMetal("#8d939b");
  const dark = mat("blackPlastic", "#1b1d22");
  const jointM = paintedMetal("#33363d");
  const face = mat("glossy", "#07080b");
  const lift = Math.abs(Math.sin(walk)) * 0.012 * (stride > 0 ? 1 : 0);
  const hipY = 0.9 - 0.08 * c01(crouch) + lift;
  const sw = walk === 0 ? 0 : Math.sin(walk);
  const feet: V3[] = [
    [-0.1, 0.06 + Math.max(0, Math.cos(walk)) * (walk === 0 ? 0 : 0.07), stride * sw],
    [0.1, 0.06 + Math.max(0, -Math.cos(walk)) * (walk === 0 ? 0 : 0.07), -stride * sw],
  ];
  const hips: V3[] = [[-0.1, hipY, 0], [0.1, hipY, 0]];
  const legs = hips.map((h, i) => ik(h, feet[i]!, 0.43, 0.42, [0, 0, 1]));
  const sh: V3[] = [[-0.23, hipY + 0.5, 0], [0.23, hipY + 0.5, 0]];
  const rest: [V3, V3] = [[-0.27 - 0.02 * sw, hipY - 0.06, 0.08 - 0.12 * sw], [0.27 + 0.02 * sw, hipY - 0.06, 0.08 + 0.12 * sw]];
  const tgt = hands ?? rest;
  const arms = sh.map((s, i) => ik(s, tgt[i]!, 0.34, 0.32, [i === 0 ? -0.6 : 0.6, -0.6, -0.5]));
  return (
    <group {...g}>
      {/* legs */}
      {legs.map((l, i) => (
        <group key={i}>
          <Bone p={hips[i]!} q={l.mid} r={0.062} length={0.43} material={shell} />
          <Joint at={l.mid} r={0.058} material={jointM} />
          <Bone p={l.mid} q={l.end} r={0.05} length={0.42} material={shell} />
          <BB args={[0.1, 0.06, 0.22]} position={[l.end[0], l.end[1] - 0.03, l.end[2] + 0.04]} material={dark} castShadow />
        </group>
      ))}
      {/* pelvis, waist, torso */}
      <BB args={[0.32, 0.14, 0.2]} position={[0, hipY + 0.02, 0]} material={jointM} castShadow />
      <mesh position={[0, hipY + 0.14, 0]} material={dark} castShadow><cylinderGeometry args={[0.1, 0.12, 0.12, 20]} /></mesh>
      <group position={[0, hipY + 0.36, 0]}>
        <mesh scale={[1, 1, 0.62]} material={shell} castShadow><cylinderGeometry args={[0.24, 0.15, 0.36, 28]} /></mesh>
        <BB args={[0.3, 0.2, 0.04]} position={[0, 0.04, 0.14]} material={dark} castShadow />
        <mesh position={[0, 0.07, 0.163]} material={glow(TECH.cyan, qz(0.4 + 0.6 * visor))}><boxGeometry args={[0.12, 0.012, 0.004]} /></mesh>
      </group>
      {/* shoulders and arms */}
      {arms.map((a, i) => (
        <group key={i}>
          <Joint at={sh[i]!} r={0.075} material={jointM} />
          <Bone p={sh[i]!} q={a.mid} r={0.05} length={0.34} material={shell} />
          <Joint at={a.mid} r={0.047} material={jointM} />
          <Bone p={a.mid} q={a.end} r={0.042} length={0.32} material={shell} />
          <Hand at={a.end} along={unit(sub(a.end, a.mid))} palm={[i === 0 ? 1 : -1, 0, 0]} grip={grip} shell={dark} joint={jointM} />
        </group>
      ))}
      {/* neck and head */}
      <mesh position={[0, hipY + 0.6, 0]} material={jointM}><cylinderGeometry args={[0.045, 0.055, 0.08, 14]} /></mesh>
      <group position={[0, hipY + 0.73, 0]} rotation={[look, headYaw, 0]}>
        <BB args={[0.2, 0.25, 0.22]} radius={0.06} material={shell} castShadow />
        <BB args={[0.17, 0.15, 0.03]} radius={0.012} position={[0, 0.01, 0.105]} material={face} />
        <mesh position={[0, 0.01, 0.122]} material={glow(TECH.cyan, qz(0.15 + 0.85 * visor))}><boxGeometry args={[0.11, 0.008, 0.002]} /></mesh>
      </group>
      {children}
    </group>
  );
};

/** A stamped sheet-metal part, about 1.0 × 0.55, flat in its own xz plane, flanges bent down along z, two
 * locating holes at ±HOLE_X; `holes` lights them (0..1, `holeColor`). */
export const SheetPart: React.FC<Group & { holes?: number; holeColor?: string; welds?: number }> = ({ holes = 0, holeColor = TECH.amber, welds = 0, ...g }) => {
  const sheet = steel("#b9bec6");
  return (
    <group {...g}>
      <BB args={[1.0, 0.014, 0.5]} material={sheet} castShadow receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * 0.25]} rotation-x={s * 0.55}>
          <BB args={[1.0, 0.012, 0.12]} position={[0, 0, s * 0.06]} material={sheet} castShadow />
        </group>
      ))}
      <BB args={[0.5, 0.02, 0.16]} position={[0, 0.012, 0]} material={sheet} castShadow />
      {[-HOLE_X, HOLE_X].map((x) => (
        <group key={x} position={[x, 0.009, 0]}>
          <mesh rotation-x={-Math.PI / 2} material={mat("blackPlastic", "#050506")}><circleGeometry args={[0.032, 24]} /></mesh>
          {holes > 0.02 && <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]} material={glow(holeColor, qz(holes))}><ringGeometry args={[0.034, 0.05, 32]} /></mesh>}
        </group>
      ))}
      {welds > 0.02 && Array.from({ length: 6 }, (_, i) => {
        const x = -0.4 + i * 0.16;
        if (i / 6 > welds) return null;
        return <mesh key={i} position={[x, 0.01, 0.2]} rotation-x={-Math.PI / 2} material={glow("#ffb23e", 0.9)}><circleGeometry args={[0.018, 14]} /></mesh>;
      })}
    </group>
  );
};

/** The weld fixture: a blue table with a steel top plate, two locating pins at FIX.pins (chamfered tips), four
 * pneumatic clamps (`clamp` 0 open, raised → 1 closed on the part), `pins` lights the pins' bases, and a tolerance
 * ring round pin `ringPin` (`ring` 0..1 how far it has closed in, `ringColor`). */
export const WeldFixture: React.FC<Group & { clamp?: number; pins?: number; ring?: number; ringPin?: number; ringColor?: string; pinRise?: number; showPins?: boolean; showClamps?: boolean; target?: number; tighten?: number; targetColor?: string; targetWidth?: number }> = ({ clamp = 0, pins = 0, ring = 0, ringPin = 1, ringColor = TECH.amber, pinRise = 1, showPins = true, showClamps = true, target = 0, tighten = 1, targetColor = TECH.amber, targetWidth, ...g }) => {
  const frame = paintedMetal(FIX.blue);
  const top = steel("#a7adb5");
  const pinM = steel("#d3d7dd");
  return (
    <group {...g}>
      {[[-0.55, -0.32], [0.55, -0.32], [-0.55, 0.32], [0.55, 0.32]].map(([x, z], i) => (
        <BB key={i} args={[0.08, FIX.top - 0.05, 0.08]} position={[x!, (FIX.top - 0.05) / 2, z!]} material={frame} castShadow />
      ))}
      <BB args={[1.2, 0.08, 0.72]} position={[0, FIX.top - 0.09, 0]} material={frame} castShadow />
      <BB args={FIX.plate} position={[0, FIX.top - 0.025, 0]} material={top} castShadow receiveShadow />
      <BB args={[1.25, 0.04, 0.1]} position={[0, 0.12, 0]} material={frame} castShadow />
      {target > 0.02 && <TargetOutline y={FIX.top + 0.004} k={target} tighten={tighten} color={targetColor} width={targetWidth} />}
      {showPins && FIX.pins.map((p, i) => (
        <group key={i} position={[p[0], FIX.top, p[2]]}>
          <mesh position={[0, 0.02, 0]} material={frame}><cylinderGeometry args={[0.045, 0.05, 0.04, 20]} /></mesh>
          <group scale={[1, Math.max(0.2, pinRise), 1]}>
            <mesh position={[0, 0.06, 0]} material={pinM} castShadow><cylinderGeometry args={[0.026, 0.026, 0.07, 20]} /></mesh>
            <mesh position={[0, 0.105, 0]} material={pinM} castShadow><coneGeometry args={[0.026, 0.035, 20]} /></mesh>
          </group>
          {pins > 0.02 && <mesh position={[0, 0.042, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, qz(pins))}><ringGeometry args={[0.052, 0.066, 32]} /></mesh>}
          {i === ringPin && ring > 0.02 && (
            <mesh position={[0, 0.05, 0]} rotation-x={-Math.PI / 2} material={glow(ringColor, 0.95)}>
              <ringGeometry args={[0.03 + 0.25 * (1 - c01(ring)), 0.042 + 0.25 * (1 - c01(ring)), 48]} />
            </mesh>
          )}
        </group>
      ))}
      {showClamps && [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].map(([x, z], i) => (
        <group key={i} position={[x!, FIX.top + 0.04, z!]}>
          <BB args={[0.08, 0.08, 0.08]} material={paintedMetal("#3b3f46")} castShadow />
          <group position={[0, 0.04, 0]} rotation-z={(x! < 0 ? 1 : -1) * (1 - c01(clamp)) * 1.25}>
            <BB args={[0.2, 0.035, 0.05]} position={[x! < 0 ? 0.1 : -0.1, 0.02, 0]} material={paintedMetal("#d8dde3")} castShadow />
            <mesh position={[x! < 0 ? 0.19 : -0.19, -0.005, 0]} material={rubber("#e2b13a")}><boxGeometry args={[0.04, 0.03, 0.05]} /></mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

/** A glowing rectangle on the fixture plate marking where the part must land: `k` 0..1 draws it on (its four
 * sides in turn), `tighten` 0 wide → 1 hugging the part's footprint (1.0 × 0.5) with a thin margin. */
export const TargetOutline: React.FC<{ y: number; k: number; tighten: number; color: string; width?: number }> = ({ y, k, tighten, color, width = 0.014 }) => {
  const m = 0.03 + 0.28 * (1 - c01(tighten));
  const w = 1.0 + 2 * m, d = 0.5 + 2 * m, t = width;
  const sides: [number, number, number, number][] = [[0, -d / 2, w, t], [w / 2, 0, t, d], [0, d / 2, w, t], [-w / 2, 0, t, d]];
  const kk = c01(k) * 4;
  return (
    <group position={[0, y, 0]}>
      {sides.map(([x, z, sx, sz], i) => {
        const f = c01(kk - i);
        if (f <= 0) return null;
        return (
          <mesh key={i} position={[x, 0, z]} rotation-x={-Math.PI / 2} scale={[sx > sz ? f : 1, sz > sx ? f : 1, 1]} material={glow(color, 0.95)}>
            <planeGeometry args={[sx, sz]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A steel parts rack: two uprights, slots of parts one above the other (`n`), `taken` hides the top one,
 * `rise` 0..1 slides the rest up one slot, `lit` lights the top part's edge. */
export const PartsRack: React.FC<Group & { n?: number; taken?: number; rise?: number; lit?: number }> = ({ n = 5, taken = 0, rise = 0, lit = 0, ...g }) => {
  const frame = paintedMetal("#3a4f6b");
  const slot = 0.2;
  return (
    <group {...g}>
      {[-0.6, 0.6].map((x) => [-0.35, 0.35].map((z) => (
        <BB key={`${x}${z}`} args={[0.06, 1.5, 0.06]} position={[x, 0.75, z]} material={frame} castShadow />
      )))}
      {Array.from({ length: n + 1 }, (_, i) => (
        <group key={i} position={[0, 0.28 + i * slot - 0.03, 0]}>
          {[-0.35, 0.35].map((z) => <BB key={z} args={[1.26, 0.03, 0.04]} position={[0, 0, z]} material={frame} castShadow />)}
        </group>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const top = i === n - 1;
        if (top && taken > 0.5) return null;
        const y = 0.3 + i * slot + (taken > 0.5 ? rise * slot : 0);
        return <SheetPart key={i} position={[0, Math.min(y, 0.3 + (n - 1) * slot), 0]} holes={top || (taken > 0.5 && i === n - 2) ? lit : 0} holeColor={TECH.cyan} />;
      })}
    </group>
  );
};

/** A six-axis industrial robot with a spot-weld gun, about 2 units tall at full stretch, base at its origin,
 * facing +z at `yaw` 0. `reach` 0 rest (folded up) → 1 work pose (gun down at `workAt`, in its own frame);
 * `squeeze` closes the gun. Children ride on the gun's tip. */
export const WeldRobot: React.FC<Group & { yaw?: number; reach?: number; squeeze?: number; workAt?: V3 }> = ({ yaw = 0, reach = 0, squeeze = 0, workAt = [0, 1.0, 1.05], children, ...g }) => {
  const body = paintedMetal(FIX.orange);
  const darkM = paintedMetal("#2b2d31");
  const k = c01(reach);
  const restAt: V3 = [0, 1.9, 0.45];
  const tip: V3 = [0, restAt[1] + (workAt[1] + 0.22 - restAt[1]) * k, restAt[2] + (workAt[2] - restAt[2]) * k];
  const sh: V3 = [0, 0.75, 0.05];
  const { mid } = ik(sh, tip, 0.85, 0.8, [0, 1, -0.4]);
  const wrist = tip;
  return (
    <group {...g}>
      <mesh position={[0, 0.12, 0]} material={darkM} castShadow><cylinderGeometry args={[0.3, 0.34, 0.24, 28]} /></mesh>
      <group rotation-y={yaw}>
        <mesh position={[0, 0.42, 0]} material={body} castShadow><cylinderGeometry args={[0.24, 0.27, 0.36, 28]} /></mesh>
        <BB args={[0.3, 0.32, 0.36]} position={[0, 0.72, 0.02]} material={body} castShadow />
        <Joint at={sh} r={0.13} material={darkM} />
        <Bone p={sh} q={mid} r={0.11} length={0.85} material={body} />
        <Joint at={mid} r={0.1} material={darkM} />
        <Bone p={mid} q={wrist} r={0.085} length={0.8} material={body} />
        <group position={wrist}>
          <Joint at={[0, 0, 0]} r={0.08} material={darkM} />
          {/* the C-gun hangs straight down from the wrist */}
          <BB args={[0.1, 0.22, 0.12]} position={[0, -0.12, 0]} material={darkM} castShadow />
          <mesh position={[0, -0.27, 0.06]} rotation-x={Math.PI / 2} material={steel("#b0b5bc")} castShadow><torusGeometry args={[0.09, 0.02, 10, 24, Math.PI]} /></mesh>
          <mesh position={[0, -0.24 + 0.05 * c01(squeeze), 0.15]} material={copperTip()} castShadow><cylinderGeometry args={[0.014, 0.014, 0.08, 10]} /></mesh>
          <mesh position={[0, -0.36, 0.15]} material={copperTip()} castShadow><cylinderGeometry args={[0.014, 0.014, 0.06, 10]} /></mesh>
          <group position={[0, -0.3, 0.15]}>{children}</group>
        </group>
      </group>
    </group>
  );
};
const copperTip = () => mat("copper", "#c87a45");

/** An SUV body in white (grey primer shell, open window frames, empty wheel arches) on a yellow skid, about
 * 2.4 units long along x, nose toward +x. */
export const CarShell: React.FC<Group & { lit?: number }> = ({ lit = 0, ...g }) => {
  const shellM = paintedMetal("#b8bcc2");
  const hole = mat("blackPlastic", "#15171b");
  return (
    <group {...g}>
      <BB args={[2.5, 0.08, 0.5]} position={[0, 0.06, 0]} material={paintedMetal("#e2b13a")} castShadow />
      <group position={[0, 0.2, 0]}>
        <BB args={[2.4, 0.5, 0.92]} radius={0.08} position={[0, 0.35, 0]} material={shellM} castShadow receiveShadow />
        <BB args={[1.45, 0.46, 0.86]} radius={0.1} position={[-0.25, 0.8, 0]} material={shellM} castShadow />
        {[-1, 1].map((s) => (
          <group key={s}>
            <BB args={[0.52, 0.3, 0.02]} position={[-0.6, 0.82, s * 0.43]} material={hole} />
            <BB args={[0.5, 0.3, 0.02]} position={[0.02, 0.82, s * 0.43]} material={hole} />
            {[-0.78, 0.78].map((x) => (
              <mesh key={x} position={[x, 0.16, s * 0.44]} material={hole}><cylinderGeometry args={[0.27, 0.27, 0.04, 24, 1, false, 0, Math.PI]} /></mesh>
            ))}
          </group>
        ))}
        <mesh position={[0.48, 0.82, 0]} rotation-z={-0.7} material={hole}><boxGeometry args={[0.02, 0.5, 0.8]} /></mesh>
        {lit > 0.02 && <mesh position={[0, 0.62, 0.47]} material={glow(TECH.cyan, qz(lit))}><boxGeometry args={[2.2, 0.01, 0.005]} /></mesh>}
      </group>
    </group>
  );
};

/** A row of car shells on skids along x (spaced `gap`), slid by `shift` (world units), within ±`span`. */
export const BodyLine: React.FC<Group & { shift?: number; gap?: number; span?: number; lit?: number }> = ({ shift = 0, gap = 3.2, span = 9, lit = 0, ...g }) => {
  const n = Math.ceil((2 * span) / gap) + 1;
  return (
    <group {...g}>
      {[-0.3, 0.3].map((z) => <BB key={z} args={[2 * span + 3, 0.06, 0.08]} position={[0, 0.03, z]} material={steel("#6d737b")} receiveShadow />)}
      {Array.from({ length: n }, (_, i) => {
        const x = ((((i * gap + shift + span) % (n * gap)) + n * gap) % (n * gap)) - span;
        return <CarShell key={i} position={[x, 0.04, 0]} lit={lit} />;
      })}
    </group>
  );
};

/** A dark dial board on a post: the cycle ring sweeping `sweep` 0..1 (cyan) and the inner load band `load` 0..1
 * (amber); `lit` brightens the edge. Figures go on it from the beat (FigLabel3D, face "front"). */
export const CycleDial: React.FC<Group & { sweep?: number; load?: number; lit?: number }> = ({ sweep = 0, load = 0, lit = 0, ...g }) => (
  <group {...g}>
    <BB args={[1.3, 1.3, 0.06]} material={mat("blackPlastic", "#0d1016")} castShadow />
    <mesh position={[0, 0, 0.034]} material={mat("blackPlastic", "#1a1f29")}><ringGeometry args={[0.44, 0.52, 64]} /></mesh>
    {sweep > 0.005 && <mesh position={[0, 0, 0.036]} material={glow(TECH.cyan, 0.95)}><ringGeometry args={[0.44, 0.52, 64, 1, Math.PI / 2 - 2 * Math.PI * c01(sweep), 2 * Math.PI * c01(sweep)]} /></mesh>}
    <mesh position={[0, 0, 0.034]} material={mat("blackPlastic", "#1a1f29")}><ringGeometry args={[0.34, 0.4, 64]} /></mesh>
    {load > 0.005 && <mesh position={[0, 0, 0.036]} material={glow(TECH.amber, 0.95)}><ringGeometry args={[0.34, 0.4, 64, 1, Math.PI / 2 - 2 * Math.PI * c01(load), 2 * Math.PI * c01(load)]} /></mesh>}
    {lit > 0.02 && <mesh position={[0, 0.66, 0.035]} material={glow(TECH.cyan, qz(lit))}><boxGeometry args={[1.26, 0.02, 0.01]} /></mesh>}
  </group>
);

/** A dark board with a lit top edge, `w` × `h`, for a figure from the beat. */
export const ShopSign: React.FC<Group & { w?: number; h?: number; lit?: number; color?: string }> = ({ w = 1.6, h = 0.9, lit = 0, color = TECH.amber, ...g }) => (
  <group {...g}>
    <BB args={[w, h, 0.06]} material={mat("blackPlastic", "#0d1016")} castShadow />
    {lit > 0.02 && <mesh position={[0, h / 2 - 0.03, 0.035]} material={glow(color, qz(lit))}><boxGeometry args={[w - 0.06, 0.025, 0.01]} /></mesh>}
  </group>
);

/** The body shop around the cell: concrete floor with yellow walkway lines, a cell fence (`fence`), steel pillars
 * and overhead light bars (`lights` 0..1). Centred on the fixture. */
export const ShopHall: React.FC<Group & { lights?: number; fence?: boolean; cellLight?: number }> = ({ lights = 1, fence = true, cellLight = 0, ...g }) => {
  const floorM = useMemo(() => concrete("#8f8c86", [6, 6]), []);
  const post = paintedMetal("#e2b13a");
  const mesh = mat("blackPlastic", "#2c3038");
  return (
    <group {...g}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} material={floorM} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
      {[[-3.4, 2.0], [3.4, 2.0]].map(([x, z], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x!, 0.004, z!]} material={paintedMetal("#e2b13a")}><planeGeometry args={[0.12, 12]} /></mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 2.6]} material={paintedMetal("#e2b13a")}><planeGeometry args={[12, 0.12]} /></mesh>
      {fence && [-2.9, 2.9].map((x) => (
        <group key={x} position={[x, 0, -0.6]}>
          {[-1.1, 0, 1.1].map((z) => <BB key={z} args={[0.06, 1.7, 0.06]} position={[0, 0.85, z]} material={post} castShadow />)}
          <mesh position={[0, 0.95, 0]} rotation-y={Math.PI / 2} material={mesh}><planeGeometry args={[2.2, 1.4]} /></mesh>
        </group>
      ))}
      {[-6, 6].map((x) => [-5, 3].map((z) => <BB key={`${x}${z}`} args={[0.4, 7, 0.4]} position={[x, 3.5, z]} material={paintedMetal("#5b6370")} castShadow />))}
      {[-2.5, 0, 2.5].map((z) => (
        <group key={z} position={[0, 4.6, z]}>
          <BB args={[9, 0.1, 0.3]} material={brushedAluminium()} />
          <mesh position={[0, -0.06, 0]} material={glow("#eaf2ff", qz(0.2 + 0.8 * lights))}><boxGeometry args={[8.8, 0.02, 0.22]} /></mesh>
        </group>
      ))}
      <pointLight position={[0, 4, 1]} intensity={6 * lights} distance={14} color="#f3f6ff" />
      {cellLight > 0.02 && <pointLight position={[0, 2.6, 0.4]} intensity={4 * cellLight} distance={5} color="#5aa0ff" />}
      <BB args={[30, 8, 0.3]} position={[0, 4, -9]} material={plastic("#3b4150")} />
    </group>
  );
};
