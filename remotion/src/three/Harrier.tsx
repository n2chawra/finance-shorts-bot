// Harrier (2026-12-24, for v-20261224-21, how a hovering Harrier keeps level with puffs of engine air): a Harrier
// jump jet in metres (about 14 m long, 9.3 m span), nose toward +x, the main wheels' bottoms on y = 0, span along z
// (+z is the right wing). Its layout follows the published descriptions (ASME landmark #168, the Pegasus engine; NASA
// TM on the YAV-8B reaction controls): a lofted fuselage with a bubble canopy and two big side intakes, a shoulder wing
// with anhedral, its ailerons hinged on the trailing edge, outrigger wheels in pods at the wingtips, an anhedral
// all-moving tailplane, the fin and rudder, a tail boom; bicycle main gear; the Pegasus engine in the middle with FOUR
// nozzles that swivel together from pointing aft to pointing down (front pair cold, rear pair hot); the reaction
// control system: a butterfly valve on top of the engine that opens with the nozzle angle and ducts that run forward
// to the nose valve, out along the wings to the wingtip valves, and back to the tail's pitch and two yaw valves.
//   `Harrier`        the jet (props below); `proto` draws Hawker's P.1127-style prototype (pale, shorter nose)
//   `HAR`            shared layout (nozzle pivots, valve points)
//   `harrierPoint`   a named point on the jet (for labels and cameras), in the jet's own frame
//   `ductAt`         a point along one of the reaction-control ducts, 0..1 from the valve to its end
//   `nozzleMouth`    where a nozzle's jet leaves, for an angle
//   `LiftJet`        a shimmering column of air out of one nozzle
//   `Puff`           a short white jet of air out of a valve
//   `DesertPad`      the place: sand, a concrete pad with a painted circle, mesas, rocks, scrub, a windsock
//   `SandRing`       sand blasting outward along the ground from under a hovering jet
//   `SandGust`       a wall of blown sand crossing the frame along x
//   `HarrierCockpit` the cockpit: panel, stick, rudder pedals, throttle and the nozzle lever, a nozzle dial, a glove
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, chrome, concrete, glass, paintedMetal, plastic, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const DEG = Math.PI / 180;

/** A lit part that keeps its colour in daylight. */
const lamp = (color: string, k: number) => mat("glossy", color, { emissive: color, emissiveIntensity: q(0.35 + 0.65 * c01(k)) * 1.2, roughness: 0.3 });

// ---- layout ---------------------------------------------------------------------------------------------------------

type St = [number, number, number, number];
/** The fuselage stations, nose to tail: x, width, height, centre height (metres). */
const BODY: St[] = [
  [7.05, 0.04, 0.04, 1.62], [6.85, 0.3, 0.3, 1.6], [6.4, 0.6, 0.62, 1.6], [5.7, 0.9, 0.98, 1.64], [4.9, 1.05, 1.28, 1.72],
  [4.0, 1.14, 1.46, 1.8], [3.1, 1.24, 1.62, 1.86], [2.0, 1.36, 1.74, 1.9], [0.6, 1.4, 1.74, 1.92], [-0.8, 1.32, 1.6, 1.96],
  [-2.2, 1.1, 1.36, 2.02], [-3.6, 0.82, 1.06, 2.1], [-4.8, 0.6, 0.82, 2.16], [-5.9, 0.42, 0.6, 2.2], [-6.7, 0.26, 0.4, 2.22],
  [-7.05, 0.04, 0.06, 2.22],
];
/** The intake cheeks either side (x, radius, centre height). */
const CHEEK: [number, number, number][] = [
  [3.05, 0.56, 1.8], [2.2, 0.62, 1.78], [1.2, 0.62, 1.74], [0.0, 0.56, 1.72], [-1.0, 0.44, 1.74], [-1.9, 0.12, 1.8],
];

export const HAR = {
  L: 14.1, span: 9.25,
  wingY: 2.62, anhedral: 12 * DEG, tailAnhedral: 15 * DEG,
  /** nozzle pivots [x, y, |z|]; front pair (cold fan air) larger, rear pair (hot core gas) */
  nozzles: [[1.15, 1.32, 1.22], [-1.35, 1.36, 1.02]] as [number, number, number][],
  nozzleR: [0.36, 0.3] as [number, number],
  /** the butterfly valve on top of the engine */
  valve: [-0.3, 2.55, 0] as V3,
  /** reaction-control valve points (jet frame) */
  nose: [6.05, 1.18, 0] as V3,
  tail: [-6.85, 2.05, 0] as V3,
  canopy: [4.35, 2.4, 0] as V3,
  intake: [3.05, 1.8, 0.78] as V3,
  engine: { x0: 2.55, x1: -2.0, y: 1.82, r: 0.62 },
  colors: { skin: "#6b757c", proto: "#c9cdcf", duct: "#38d6ff", air: "#eaf8ff", valve: "#ffb340", hot: "#7a6250" },
} as const;

const TIP_S = 4.42, TIP_X = -1.55;
/** The wingtip valve's position for a side (+1 right, -1 left), with the wing's anhedral applied. */
function tipPoint(side: 1 | -1): V3 {
  return [TIP_X, HAR.wingY - Math.sin(HAR.anhedral) * TIP_S - 0.3, side * (0.3 + Math.cos(HAR.anhedral) * TIP_S)];
}

export type HarrierPart = "nose" | "tail" | "wingR" | "wingL" | "valve" | "engine" | "canopy" | "intake" | "nozzleFR" | "nozzleFL" | "nozzleRR" | "nozzleRL" | "aileronR" | "aileronL" | "centre" | "belly";
/** Named points on the jet (jet frame): for labels, focus and camera anchors. */
export function harrierPoint(name: HarrierPart): V3 {
  const nz = (i: 0 | 1, sd: 1 | -1): V3 => [HAR.nozzles[i]![0] - 0.1, HAR.nozzles[i]![1] - 0.35, sd * (HAR.nozzles[i]![2] + 0.1)];
  const ail = (sd: 1 | -1): V3 => [-1.95, HAR.wingY - Math.sin(HAR.anhedral) * 3.27, sd * (0.3 + Math.cos(HAR.anhedral) * 3.27)];
  switch (name) {
    case "nose": return HAR.nose;
    case "tail": return HAR.tail;
    case "wingR": return tipPoint(1);
    case "wingL": return tipPoint(-1);
    case "valve": return HAR.valve;
    case "engine": return [0.3, HAR.engine.y, 0];
    case "canopy": return HAR.canopy;
    case "intake": return HAR.intake;
    case "nozzleFR": return nz(0, 1);
    case "nozzleFL": return nz(0, -1);
    case "nozzleRR": return nz(1, 1);
    case "nozzleRL": return nz(1, -1);
    case "aileronR": return ail(1);
    case "aileronL": return ail(-1);
    case "belly": return [0, 1.0, 0];
    case "centre": default: return [0, 2.0, 0];
  }
}

// ---- geometry helpers ---------------------------------------------------------------------------------------------

/** A lofted body through superellipse sections (x, w, h, yc), offset `z`; smooth normals, outward. */
function loft(st: St[], n = 36, p = 2.5, z = 0, grow = 1): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  st.forEach(([x, w, h, y]) => {
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const cz = Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2) * grow;
      const cy = Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * (h / 2) * grow;
      pos.push(x, y + cy, z + cz);
    }
  });
  for (let i = 0; i < st.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j, b = i * n + ((j + 1) % n), c = (i + 1) * n + j, d = (i + 1) * n + ((j + 1) % n);
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** One half of the wing as a planform in (x forward, s outward), with a notch for the aileron. */
function wingHalf(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(1.55, 0);
  s.lineTo(-0.95, 4.55);
  s.lineTo(-1.85, 4.62);
  s.lineTo(-2.08, 4.0);
  s.lineTo(-1.7, 3.98);
  s.lineTo(-1.74, 2.55);
  s.lineTo(-2.28, 2.52);
  s.lineTo(-2.4, 0);
  s.closePath();
  return s;
}

function tailHalf(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-4.9, 0); s.lineTo(-5.95, 2.0); s.lineTo(-6.4, 2.03); s.lineTo(-6.5, 0); s.closePath();
  return s;
}

function finShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-4.4, 0); s.lineTo(-5.75, 1.75); s.lineTo(-6.15, 1.78); s.lineTo(-6.1, 0.4); s.lineTo(-6.3, 0); s.closePath();
  return s;
}

/** Extruded planform lying flat: shape (x, y=s) → world (x, ·, z = s), thickness `t` centred on y = 0. */
function flatExtrude(shape: THREE.Shape, t: number, bevel = 0.03): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -t / 2);
  g.rotateX(Math.PI / 2);
  return g;
}

// ---- the reaction-control ducts -------------------------------------------------------------------------------------

export type DuctName = "nose" | "tail" | "wingR" | "wingL";
export const DUCTS: DuctName[] = ["nose", "tail", "wingR", "wingL"];
const ductPts = (name: DuctName): V3[] => {
  const v = HAR.valve;
  switch (name) {
    case "nose": return [v, [0.8, 2.66, 0], [2.4, 2.6, 0], [3.4, 2.1, 0], [4.8, 1.62, 0], [5.7, 1.32, 0], [HAR.nose[0], HAR.nose[1] + 0.06, 0]];
    case "tail": return [v, [-1.4, 2.62, 0], [-3.2, 2.48, 0], [-5.0, 2.32, 0], [-6.2, 2.16, 0], HAR.tail];
    case "wingR":
    case "wingL": {
      const sd = name === "wingR" ? 1 : -1;
      const at = (s: number, x: number, dy = 0): V3 => [x, HAR.wingY - Math.sin(HAR.anhedral) * s + dy, sd * (0.3 + Math.cos(HAR.anhedral) * s)];
      const tp = tipPoint(sd as 1 | -1);
      return [v, [-0.4, 2.64, sd * 0.25], at(0.6, -0.5), at(2.0, -0.95), at(3.4, -1.3), at(4.2, -1.5, -0.1), [tp[0], tp[1] + 0.05, tp[2]]];
    }
  }
};
const curves = new Map<DuctName, THREE.CatmullRomCurve3>();
const curve = (name: DuctName) => {
  let c = curves.get(name);
  if (!c) {
    c = new THREE.CatmullRomCurve3(ductPts(name).map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.2);
    curves.set(name, c);
  }
  return c;
};
/** A point along a reaction-control duct, u 0 at the valve → 1 at its end valve (jet frame). */
export function ductAt(name: DuctName, u: number): V3 {
  const p = curve(name).getPointAt(c01(u));
  return [p.x, p.y, p.z];
}

// ---- the parts -------------------------------------------------------------------------------------------------------

/** One swivelling nozzle: a fairing on the fuselage side, the can that turns about the span axis, and the vane
 * cascade at its mouth. `angle` 0 aft → 1 straight down (98°, a little forward of down as on the real one). */
const Nozzle: React.FC<{ at: V3; r: number; angle: number; hot?: boolean; side: 1 | -1; lit?: number; skin: THREE.Material }> = ({ at, r, angle, hot = false, side, lit = 0, skin }) => {
  const a = c01(angle) * 98 * DEG;
  const can = hot ? steel(HAR.colors.hot) : steel("#8c939b");
  const inner = hot ? mat("blackPlastic", "#2a1a12", { emissive: "#ff6a1a", emissiveIntensity: 0.25 }) : mat("blackPlastic", "#15181c");
  const vane = steel(hot ? "#5a4636" : "#6f767e");
  const ring = lit > 0.04 ? lamp("#38d6ff", lit) : steel("#b5bcc4");
  return (
    <group position={at}>
      <mesh position={[0, 0.05, -side * 0.12]} scale={[1.3, 1.05, 0.6]} material={skin} {...sh}><sphereGeometry args={[r * 1.02, 24, 16]} /></mesh>
      <group rotation-z={a}>
        <mesh position={[0, 0, side * 0.06]} rotation-x={Math.PI / 2} material={ring}><torusGeometry args={[r * 0.98, 0.04, 8, 32]} /></mesh>
        <mesh position={[-r * 0.2, 0, side * 0.06]} material={can} {...sh}><sphereGeometry args={[r, 24, 16]} /></mesh>
        <mesh position={[-r * 0.9, 0, side * 0.06]} rotation-z={Math.PI / 2} material={can} {...sh}><cylinderGeometry args={[r * 0.95, r, r * 1.3, 28, 1, true]} /></mesh>
        <mesh position={[-r * 1.52, 0, side * 0.06]} rotation-y={-Math.PI / 2} material={inner}><circleGeometry args={[r * 0.92, 24]} /></mesh>
        {[-0.5, 0, 0.5].map((v, i) => (
          <mesh key={i} position={[-r * 1.5, v * r * 0.9, side * 0.06]} rotation-z={0.25} material={vane}><boxGeometry args={[r * 0.35, 0.03, r * 1.7]} /></mesh>
        ))}
        <mesh position={[-r * 1.55, 0, side * 0.06]} rotation-y={Math.PI / 2} material={steel(hot ? "#4b3b2e" : "#5d646c")}><torusGeometry args={[r * 0.95, 0.035, 8, 28]} /></mesh>
      </group>
    </group>
  );
};

/** The mouth of a nozzle (where its jet leaves) for `angle` 0..1, in the jet frame. */
export function nozzleMouth(i: 0 | 1, side: 1 | -1, angle: number): V3 {
  const n = HAR.nozzles[i]!, r = HAR.nozzleR[i]!;
  const a = c01(angle) * 98 * DEG, d = r * 1.6;
  return [n[0] - Math.cos(a) * d, n[1] - Math.sin(a) * d, side * (n[2] + 0.06)];
}

/** A reaction-control valve: a dark port ringed in steel on the skin; `normal` the way it blows; a ring when lit. */
const ValvePort: React.FC<{ at: V3; normal: V3; r?: number; lit?: number; color?: string }> = ({ at, normal, r = 0.11, lit = 0, color = HAR.colors.valve }) => {
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...normal).normalize()), [normal[0], normal[1], normal[2]]);
  return (
    <group position={at} quaternion={quat}>
      <mesh material={steel("#8a9199")}><cylinderGeometry args={[r * 1.35, r * 1.5, 0.05, 20]} /></mesh>
      <mesh position={[0, 0.027, 0]} rotation-x={-Math.PI / 2} material={mat("blackPlastic", "#0d0f12")}><circleGeometry args={[r, 20]} /></mesh>
      {lit > 0.04 && (
        <mesh position={[0, 0.035, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[r * 1.6, r * 2.6, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.9 * q(lit)} depthWrite={false} side={2} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

/** A short white jet of air out of a valve: `k` 0..1 strength, `dir` the way it blows, `f` frames. Seeded billows. */
export const Puff: React.FC<{ at: V3; dir: V3; k: number; f: number; len?: number; r?: number; seed?: string; color?: string; scale?: number }> = ({ at, dir, k, f, len: len0 = 1.6, r: r0 = 0.15, seed = "puff", color = "#f4fbff", scale = 1 }) => {
  const len = len0 * scale, r = r0 * Math.sqrt(scale);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()), [dir[0], dir[1], dir[2]]);
  if (k < 0.03) return null;
  const L = len * (0.4 + 0.6 * c01(k));
  return (
    <group position={at} quaternion={quat}>
      <mesh position={[0, L * 0.35, 0]}><cylinderGeometry args={[r * 2.6, r * 0.8, L * 0.7, 20, 1, true]} /><meshBasicMaterial color={color} transparent opacity={0.38 * q(k)} depthWrite={false} side={2} toneMapped={false} /></mesh>
      <mesh position={[0, L * 0.18, 0]}><cylinderGeometry args={[r * 1.4, r * 0.7, L * 0.36, 16, 1, true]} /><meshBasicMaterial color={color} transparent opacity={0.65 * q(k)} depthWrite={false} side={2} toneMapped={false} /></mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const u = ((f * 0.07 + rnd(seed, i)) % 1);
        const sx = (rnd(seed, i + 20) - 0.5) * r * 2.5 * u;
        const sz = (rnd(seed, i + 40) - 0.5) * r * 2.5 * u;
        return (
          <mesh key={i} position={[sx, u * L, sz]}>
            <sphereGeometry args={[r * (0.7 + 2.2 * u), 10, 8]} />
            <meshBasicMaterial color={color} transparent opacity={q(k * 0.55 * (1 - u))} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A shimmering column of air out of a nozzle, straight down to the ground `len` below; `k` 0..1. */
export const LiftJet: React.FC<{ at: V3; len: number; r: number; k: number; f: number; hot?: boolean; tint?: string; seed?: string }> = ({ at, len, r, k, f, hot = false, tint, seed = "jet" }) => {
  if (k < 0.03 || len <= 0.05) return null;
  const col = tint ?? (hot ? "#ffe2c2" : "#e4f5ff");
  return (
    <group position={at}>
      <mesh position={[0, -len / 2, 0]}><cylinderGeometry args={[r * 0.95, r * 2.2, len, 24, 1, true]} /><meshBasicMaterial color={col} transparent opacity={0.16 * q(k)} depthWrite={false} side={2} toneMapped={false} /></mesh>
      <mesh position={[0, -len / 2, 0]}><cylinderGeometry args={[r * 0.6, r * 1.3, len, 20, 1, true]} /><meshBasicMaterial color={col} transparent opacity={0.22 * q(k)} depthWrite={false} side={2} toneMapped={false} /></mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const u = ((f * 0.05 + i / 6 + rnd(seed, i) * 0.05) % 1);
        return (
          <mesh key={i} position={[0, -u * len, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[r * (0.95 + 1.2 * u), 0.035 + 0.05 * u, 6, 28]} />
            <meshBasicMaterial color={col} transparent opacity={q(k * 0.45 * (1 - 0.6 * u))} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** One wheel: tyre, hub and axle, axle along z. */
const Wheel: React.FC<{ r: number; w: number; at: V3 }> = ({ r, w, at }) => (
  <group position={at} rotation-x={Math.PI / 2}>
    <mesh material={rubber()} {...sh}><cylinderGeometry args={[r, r, w, 24]} /></mesh>
    <mesh material={brushedAluminium("#b8bec6")}><cylinderGeometry args={[r * 0.55, r * 0.55, w + 0.02, 20]} /></mesh>
    <mesh material={steel("#5d646c")}><cylinderGeometry args={[r * 0.18, r * 0.18, w + 0.06, 10]} /></mesh>
  </group>
);

/** A duct glowing from the valve out to `k` of its length, with a bright head. */
const DuctGlow: React.FC<{ name: DuctName; k: number; r?: number }> = ({ name, k, r = 0.1 }) => {
  const kk = Math.round(c01(k) * 40) / 40;
  const g = useMemo(() => {
    const c = curve(name);
    const pts = Array.from({ length: 24 }, (_, i) => c.getPointAt((i / 23) * Math.max(0.02, kk)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 10, false);
  }, [name, kk, r]);
  return (
    <group>
      <mesh geometry={g} material={glow(HAR.colors.duct, 0.9)} />
      {kk < 0.999 && <mesh position={ductAt(name, kk)} material={glow("#e9fbff", 1)}><sphereGeometry args={[r * 1.8, 14, 10]} /></mesh>}
    </group>
  );
};

export type HarrierPuffs = Partial<Record<"nose" | "tailDown" | "tailUp" | "yawR" | "yawL" | "wingR" | "wingL" | "wingRUp" | "wingLUp", number>>;

export type HarrierProps = {
  f?: number; hit?: number | number[];
  /** the four nozzles 0 aft → 1 down */
  nozzle?: number;
  /** the right / left aileron −1 up … +1 down; the tailplane −1..1; the rudder −1..1 */
  aileronR?: number; aileronL?: number; stab?: number; rudder?: number;
  /** the ailerons lit amber 0..1 */
  aileronLit?: number;
  /** the wings lit pale blue 0..1 */
  wingLit?: number;
  /** gear 1 down, 0 up */
  gear?: number;
  /** 0 solid skin, 1 x-ray so the engine, the valve and the ducts read */
  see?: number;
  /** x-ray as dark smoked glass (reads on a bright daylight scene) instead of the additive glow */
  darkXray?: boolean;
  /** the butterfly valve 0 shut → 1 open, and lit amber */
  valve?: number; valveLit?: number;
  /** each duct lit, 0..1 grown from the valve */
  ducts?: Partial<Record<DuctName, number>>;
  /** air dots streaming along the lit ducts 0..1 */
  air?: number;
  /** the engine's fan angle (radians) and the compressor glow */
  spin?: number; engineLit?: number;
  /** a stream of glowing air from the compressor up into the valve 0..1 */
  bleed?: number;
  /** the valves at the ends ringed 0..1 */
  valveRing?: Partial<Record<DuctName, number>>;
  /** puffs 0..1 */
  puff?: HarrierPuffs;
  /** the four lift columns 0..1, reaching `jetLen` metres below the nozzles */
  jets?: number; jetLen?: number;
  /** the nozzles' rings lit cyan 0..1 */
  nozzleLit?: number;
  /** Hawker's P.1127-style prototype: pale finish, shorter nose, no strakes */
  proto?: boolean;
  /** the pilot's helmet in the canopy */
  pilot?: boolean;
  /** every reaction-control puff this many times longer (default 1): reads on a phone from a whole-jet shot */
  puffSize?: number;
};

/** The jet. */
export const Harrier: React.FC<HarrierProps> = ({
  f = 0, hit, nozzle = 1, aileronR = 0, aileronL = 0, stab = 0, rudder = 0, aileronLit = 0, wingLit = 0, gear = 1, see = 0, darkXray = true,
  valve = 0, valveLit = 0, ducts = {}, air = 0, spin = 0, engineLit = 0, bleed = 0, valveRing = {}, puff = {}, jets = 0, jetLen = 3, nozzleLit = 0, proto = false, pilot = true, puffSize = 1,
}) => {
  const k = 1 + 0.015 * punch(f, hit);
  const xr = see > 0.05;
  const skinCol = proto ? HAR.colors.proto : HAR.colors.skin;
  const skin = xr
    ? (darkXray ? mat("glass", "#26323a", { opacity: 0.9 - 0.65 * q(see), transmission: 0, roughness: 0.25 }) : xray("#bcd4ec", 0.4 + 0.6 * (1 - q(see))))
    : paintedMetal(skinCol);
  const edge = xr ? xray("#cfe8ff", 0.4 + 0.4 * q(see)) : null;
  const wingM = wingLit > 0.04 && !xr ? lamp("#8fd8ff", wingLit * 0.6) : skin;
  const dark = paintedMetal(proto ? "#9aa0a4" : "#3f474d");
  const radome = paintedMetal(proto ? "#b4b8ba" : "#4a5257");
  const black = mat("blackPlastic", "#14171a");
  const ailM = aileronLit > 0.04 ? lamp("#ffb340", aileronLit) : skin;
  const bodyG = useMemo(() => loft(proto ? BODY.map(([x, w, h, y]) => [x > 4 ? 4 + (x - 4) * 0.82 : x, w, h, y] as St) : BODY, 40, 2.6), [proto]);
  const seamG = useMemo(() => [5.2, 3.4, -1.6, -3.9].map((x) => {
    const i = BODY.findIndex((s) => s[0] < x);
    const a = BODY[i - 1]!, b = BODY[i]!;
    const t = (a[0] - x) / (a[0] - b[0]);
    const w = a[1] + (b[1] - a[1]) * t, h = a[2] + (b[2] - a[2]) * t, y = a[3] + (b[3] - a[3]) * t;
    return loft([[x + 0.02, w, h, y], [x - 0.02, w, h, y]], 40, 2.6, 0, 1.01);
  }), []);
  const cheekG = useMemo(() => ([1, -1] as const).map((sd) => loft(CHEEK.map(([x, r, y]) => [x, r * 1.8, r * 2, y] as St), 28, 2.2, sd * 0.78)), []);
  const wingG = useMemo(() => flatExtrude(wingHalf(), 0.14, 0.04), []);
  const tailG = useMemo(() => flatExtrude(tailHalf(), 0.07, 0.02), []);
  const finG = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(finShape(), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    g.translate(0, 0, -0.05);
    return g;
  }, []);
  const ductG = useMemo(() => DUCTS.map((n) => new THREE.TubeGeometry(curve(n), 48, 0.07, 10, false)), []);
  const engM = engineLit > 0.04 ? lamp("#ffb340", engineLit * 0.7) : brushedAluminium("#a9b0b8");
  const gearK = c01(gear);
  const nzOn = c01((nozzle - 0.6) / 0.4);
  return (
    <group scale={k}>
      {/* fuselage, panel seams, the anti-glare panel ahead of the canopy, the radome and the pitot probe */}
      <mesh geometry={bodyG} material={skin} {...sh} />
      {edge && <mesh geometry={bodyG} scale={1.004} material={edge} />}
      {!xr && seamG.map((g, i) => <mesh key={`seam${i}`} geometry={g} material={dark} />)}
      {!xr && <mesh position={[5.35, 2.18, 0]} rotation-z={-0.22} material={black}><BevelGeometry args={[1.0, 0.05, 0.42]} radius={0.015} /></mesh>}
      {!xr && <mesh position={[6.62, 1.6, 0]} rotation-z={-Math.PI / 2} material={radome} {...sh}><coneGeometry args={[0.31, 0.85, 28]} /></mesh>}
      <mesh position={[7.35, 1.6, 0]} rotation-z={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.012, 0.02, 0.7, 8]} /></mesh>
      {/* intake cheeks, their lips and dark mouths, the blow-in doors and a red warning band */}
      {cheekG.map((g, i) => <mesh key={`cheek${i}`} geometry={g} material={skin} {...sh} />)}
      {([1, -1] as const).map((sd) => (
        <group key={`in${sd}`} position={[CHEEK[0]![0] + 0.02, CHEEK[0]![2], sd * 0.78]}>
          <mesh rotation-y={Math.PI / 2} scale={[0.9, 1, 1]} material={brushedAluminium("#c9ced4")} {...sh}><torusGeometry args={[0.5, 0.07, 12, 32]} /></mesh>
          <mesh rotation-y={Math.PI / 2} position={[-0.06, 0, 0]} scale={[0.9, 1, 1]} material={mat("blackPlastic", "#0b0d10")}><circleGeometry args={[0.5, 28]} /></mesh>
          {!xr && Array.from({ length: 6 }, (_, i) => (
            <mesh key={`bd${i}`} position={[-0.45 - (i % 3) * 0.3, i < 3 ? 0.2 : -0.14, sd * 0.53]} rotation-x={sd * 0.15} material={dark}><boxGeometry args={[0.22, 0.15, 0.02]} /></mesh>
          ))}
          {!xr && <mesh position={[-0.16, 0, 0]} rotation-y={Math.PI / 2} scale={[0.95, 1.08, 1]} material={paintedMetal("#b3312a")}><torusGeometry args={[0.55, 0.018, 6, 32]} /></mesh>}
        </group>
      ))}
      {/* the bubble canopy, its frame, the seat's headrest and the pilot's helmet with its visor */}
      <group position={HAR.canopy}>
        <mesh scale={[1.25, 0.48, 0.46]} material={glass("#cfe6f5", { opacity: 0.3 })}><sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0.5, 0, 0]} rotation-y={Math.PI / 2} scale={[0.46, 0.48, 1]} material={dark}><torusGeometry args={[0.98, 0.05, 8, 24, Math.PI]} /></mesh>
        <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} scale={[1.25, 0.46, 1]} material={dark}><ringGeometry args={[0.96, 1.03, 40]} /></mesh>
        <mesh position={[-0.6, 0.12, 0]} material={black}><BevelGeometry args={[0.16, 0.46, 0.32]} radius={0.04} /></mesh>
        {pilot && <mesh position={[-0.25, 0.24, 0]} material={plastic("#d9d6c8", true)}><sphereGeometry args={[0.15, 18, 14]} /></mesh>}
        {pilot && <mesh position={[-0.14, 0.22, 0]} scale={[0.4, 0.6, 0.9]} material={mat("glossy", "#1b2430", { roughness: 0.1 })}><sphereGeometry args={[0.15, 16, 12]} /></mesh>}
      </group>
      {/* the dorsal spine behind the canopy, over the engine */}
      <mesh position={[1.6, 2.66, 0]} scale={[2.6, 0.2, 0.4]} material={skin} {...sh}><sphereGeometry args={[1, 28, 14]} /></mesh>
      {/* the wings, each half drooping with the anhedral; the aileron hinged at the notch; the outrigger pod at the tip */}
      {([1, -1] as const).map((sd) => {
        const ail = sd === 1 ? aileronR : aileronL;
        return (
          <group key={`w${sd}`} position={[0, HAR.wingY, sd * 0.3]} rotation-x={sd * HAR.anhedral}>
            <group scale={[1, 1, sd]}>
              <mesh geometry={wingG} material={wingM} {...sh} />
              {!xr && <mesh position={[-0.35, 0.08, 2.2]} material={dark}><boxGeometry args={[1.3, 0.09, 0.025]} /></mesh>}
              <group position={[-1.72, 0, 3.27]} rotation-z={-ail * 24 * DEG}>
                <mesh position={[-0.27, 0, 0]} material={ailM} {...sh}><BevelGeometry args={[0.52, 0.09, 1.4]} radius={0.03} /></mesh>
              </group>
              <mesh position={[-2.1, -0.02, 1.35]} material={skin} {...sh}><BevelGeometry args={[0.34, 0.08, 2.2]} radius={0.03} /></mesh>
              <group position={[TIP_X, -0.3, TIP_S]}>
                <mesh rotation-z={Math.PI / 2} material={skin} {...sh}><capsuleGeometry args={[0.16, 1.5, 8, 16]} /></mesh>
                <mesh position={[0.2, 0.18, 0]} material={skin}><BevelGeometry args={[0.8, 0.2, 0.06]} radius={0.02} /></mesh>
                <mesh position={[0.95, 0, 0]} rotation-z={-Math.PI / 2} material={dark}><coneGeometry args={[0.16, 0.3, 16]} /></mesh>
                {gearK > 0.05 && (
                  <group position={[-0.15, -0.15 - 0.5 * gearK, 0]}>
                    <mesh position={[0, 0.28, 0]} material={chrome()}><cylinderGeometry args={[0.035, 0.035, 0.6, 8]} /></mesh>
                    <Wheel r={0.16} w={0.1} at={[0, -0.05, 0]} />
                  </group>
                )}
              </group>
            </group>
          </group>
        );
      })}
      {/* wingtip valves: a down-blowing port under the pod's nose and an up-blowing one on top */}
      {([1, -1] as const).map((sd) => {
        const p = tipPoint(sd);
        const lit = (sd === 1 ? valveRing.wingR : valveRing.wingL) ?? 0;
        return (
          <group key={`tv${sd}`}>
            <ValvePort at={[p[0] + 0.5, p[1] - 0.16, p[2]]} normal={[0, -1, 0]} lit={lit} r={0.08} />
            <ValvePort at={[p[0] + 0.5, p[1] + 0.16, p[2]]} normal={[0, 1, 0]} lit={lit * 0.6} r={0.07} />
          </group>
        );
      })}
      {/* the tail: fin and rudder, the all-moving tailplane with its anhedral, the ventral fin, the boom and its valves */}
      <mesh geometry={finG} position={[0, 2.45, 0]} material={skin} {...sh} />
      <group position={[-6.12, 2.5, 0]} rotation-y={rudder * 20 * DEG}>
        <mesh position={[-0.15, 0.85, 0]} material={skin} {...sh}><BevelGeometry args={[0.3, 1.2, 0.08]} radius={0.02} /></mesh>
      </group>
      {[1, -1].map((sd) => (
        <group key={`tp${sd}`} position={[0, 2.18, sd * 0.22]} rotation-x={sd * HAR.tailAnhedral}>
          <group position={[-5.6, 0, 0]} rotation-z={-stab * 8 * DEG}>
            <group position={[5.6, 0, 0]} scale={[1, 1, sd]}>
              <mesh geometry={tailG} material={skin} {...sh} />
            </group>
          </group>
        </group>
      ))}
      <mesh position={[-5.7, 1.7, 0]} rotation-z={0.45} material={skin} {...sh}><BevelGeometry args={[0.9, 0.36, 0.06]} radius={0.02} /></mesh>
      <mesh position={[-6.65, 2.1, 0]} rotation-z={Math.PI / 2} material={skin} {...sh}><capsuleGeometry args={[0.15, 0.6, 8, 16]} /></mesh>
      <ValvePort at={[HAR.tail[0], HAR.tail[1] - 0.15, 0]} normal={[0, -1, 0]} lit={valveRing.tail ?? 0} r={0.075} />
      <ValvePort at={[HAR.tail[0], HAR.tail[1] + 0.15, 0]} normal={[0, 1, 0]} lit={(valveRing.tail ?? 0) * 0.6} r={0.065} />
      <ValvePort at={[HAR.tail[0] + 0.12, HAR.tail[1], 0.15]} normal={[0, 0, 1]} lit={(valveRing.tail ?? 0) * 0.8} r={0.065} />
      <ValvePort at={[HAR.tail[0] + 0.12, HAR.tail[1], -0.15]} normal={[0, 0, -1]} lit={(valveRing.tail ?? 0) * 0.8} r={0.065} />
      <ValvePort at={[HAR.nose[0], HAR.nose[1] + 0.02, 0]} normal={[0, -1, 0]} lit={valveRing.nose ?? 0} r={0.09} />
      {/* ventral strakes (not on the prototype) */}
      {!proto && [1, -1].map((sd) => <mesh key={`st${sd}`} position={[0.1, 1.0, sd * 0.42]} material={skin} {...sh}><BevelGeometry args={[2.4, 0.2, 0.06]} radius={0.02} /></mesh>)}
      {/* the four nozzles and their lift columns */}
      {HAR.nozzles.map((n, i) => ([1, -1] as const).map((sd) => (
        <Nozzle key={`nz${i}${sd}`} at={[n[0], n[1], sd * n[2]]} r={HAR.nozzleR[i]!} angle={nozzle} hot={i === 1} side={sd} lit={nozzleLit} skin={skin} />
      )))}
      {jets > 0.03 && nzOn > 0.03 && ([0, 1] as const).map((i) => ([1, -1] as const).map((sd) => (
        <LiftJet key={`lj${i}${sd}`} at={nozzleMouth(i, sd, nozzle)} len={jetLen} r={HAR.nozzleR[i]! * 0.9} k={jets * nzOn} f={f + i * 7} hot={i === 1} seed={`lj${i}${sd}`} />
      )))}
      {/* bicycle main gear: the nose leg and the twin-wheel main leg, with their doors */}
      {gearK > 0.05 && (
        <group>
          <group position={[3.6, 1.05 + (1 - gearK) * 0.6, 0]}>
            <mesh position={[0, -0.35, 0]} material={chrome()}><cylinderGeometry args={[0.05, 0.05, 0.75, 10]} /></mesh>
            <Wheel r={0.26} w={0.18} at={[0, -0.76, 0]} />
            <mesh position={[0, -0.05, 0.22]} material={skin}><boxGeometry args={[0.8, 0.45, 0.02]} /></mesh>
          </group>
          <group position={[-0.6, 1.05 + (1 - gearK) * 0.6, 0]}>
            <mesh position={[0, -0.32, 0]} material={chrome()}><cylinderGeometry args={[0.07, 0.07, 0.7, 10]} /></mesh>
            <mesh position={[0, -0.72, 0]} rotation-x={Math.PI / 2} material={steel("#6a7078")}><cylinderGeometry args={[0.05, 0.05, 0.5, 8]} /></mesh>
            <Wheel r={0.31} w={0.18} at={[0, -0.72, 0.2]} />
            <Wheel r={0.31} w={0.18} at={[0, -0.72, -0.2]} />
            <mesh position={[0.1, -0.05, 0.24]} material={skin}><boxGeometry args={[1.1, 0.45, 0.02]} /></mesh>
          </group>
        </group>
      )}
      {/* inside, through the skin: the Pegasus engine and its fan, the nozzle ducts, the butterfly valve, the ducts */}
      {see > 0.3 && (
        <group>
          <mesh position={[(HAR.engine.x0 + HAR.engine.x1) / 2, HAR.engine.y, 0]} rotation-z={Math.PI / 2} material={engM}><cylinderGeometry args={[HAR.engine.r * 0.85, HAR.engine.r, HAR.engine.x0 - HAR.engine.x1, 32]} /></mesh>
          {[0.6, -0.2, -1.0].map((x, i) => <mesh key={`er${i}`} position={[x, HAR.engine.y, 0]} rotation-z={Math.PI / 2} material={steel("#6b737c")}><cylinderGeometry args={[HAR.engine.r * 0.98, HAR.engine.r * 0.98, 0.07, 32]} /></mesh>)}
          <group position={[HAR.engine.x0 + 0.05, HAR.engine.y, 0]} rotation-x={spin}>
            {Array.from({ length: 22 }, (_, i) => <mesh key={i} rotation-x={(i / 22) * Math.PI * 2} material={steel("#c9d0d8")}><boxGeometry args={[0.04, HAR.engine.r * 1.9, 0.12]} /></mesh>)}
            <mesh rotation-z={-Math.PI / 2} material={steel("#8f969e")}><coneGeometry args={[0.18, 0.3, 20]} /></mesh>
          </group>
          {HAR.nozzles.map((n, i) => ([1, -1] as const).map((sd) => (
            <mesh key={`nd${i}${sd}`} position={[n[0], (n[1] + HAR.engine.y) / 2, sd * n[2] * 0.62]} rotation-x={sd * 0.9} material={steel(i === 1 ? HAR.colors.hot : "#8c939b")}><cylinderGeometry args={[0.17, 0.2, 0.75, 16]} /></mesh>
          )))}
          {/* the linkage from the front nozzle's drive up to the valve */}
          <mesh position={[0.45, 2.05, 0.55]} rotation-z={0.9} rotation-x={0.5} material={steel("#c4cad1")}><cylinderGeometry args={[0.025, 0.025, 1.4, 8]} /></mesh>
          <group position={HAR.valve}>
            <mesh rotation-x={Math.PI / 2} material={valveLit > 0.04 ? lamp(HAR.colors.valve, valveLit) : steel("#9aa1a9")}><cylinderGeometry args={[0.22, 0.22, 0.24, 24, 1, true]} /></mesh>
            <mesh position={[0, -0.26, 0]} material={steel("#8a9199")}><cylinderGeometry args={[0.08, 0.1, 0.32, 12]} /></mesh>
            <group rotation-y={c01(valve) * Math.PI / 2}>
              <mesh rotation-x={Math.PI / 2} material={steel("#e2e6ea")}><cylinderGeometry args={[0.19, 0.19, 0.03, 24]} /></mesh>
              <mesh material={steel("#7d848c")}><cylinderGeometry args={[0.02, 0.02, 0.5, 8]} /></mesh>
            </group>
          </group>
          {bleed > 0.03 && Array.from({ length: 8 }, (_, i) => {
            const u = ((f * 0.04 + i / 8) % 1);
            const p: V3 = [1.4 + (HAR.valve[0] - 1.4) * u, HAR.engine.y + 0.3 + (HAR.valve[1] - HAR.engine.y - 0.3) * u, 0];
            return <mesh key={`bl${i}`} position={p} material={glow(HAR.colors.air, 0.9 * q(bleed))}><sphereGeometry args={[0.09, 10, 8]} /></mesh>;
          })}
          {DUCTS.map((n, i) => {
            const k2 = ducts[n] ?? 0;
            return (
              <group key={`duct${n}`}>
                <mesh geometry={ductG[i]!} material={steel("#9aa1a9")} />
                {k2 > 0.02 && <DuctGlow name={n} k={k2} />}
              </group>
            );
          })}
        </group>
      )}
      {/* air dots streaming along the lit ducts */}
      {air > 0.03 && DUCTS.map((n) => {
        const k2 = ducts[n] ?? 0;
        if (k2 < 0.05) return null;
        return Array.from({ length: 10 }, (_, i) => {
          const u = ((f * 0.03 + i / 10) % 1);
          if (u > k2) return null;
          return <mesh key={`ad${n}${i}`} position={ductAt(n, u)} material={glow(HAR.colors.air, 0.9 * q(air))}><sphereGeometry args={[0.11, 10, 8]} /></mesh>;
        });
      })}
      {/* the puffs */}
      <Puff scale={puffSize} at={[HAR.nose[0], HAR.nose[1] - 0.04, 0]} dir={[0, -1, 0]} k={puff.nose ?? 0} f={f} seed="pn" />
      <Puff scale={puffSize} at={[HAR.tail[0], HAR.tail[1] - 0.18, 0]} dir={[0, -1, 0]} k={puff.tailDown ?? 0} f={f} seed="ptd" len={1.2} r={0.12} />
      <Puff scale={puffSize} at={[HAR.tail[0], HAR.tail[1] + 0.18, 0]} dir={[0, 1, 0]} k={puff.tailUp ?? 0} f={f} seed="ptu" len={1.2} r={0.12} />
      <Puff scale={puffSize} at={[HAR.tail[0] + 0.12, HAR.tail[1], 0.18]} dir={[0, 0, 1]} k={puff.yawR ?? 0} f={f} seed="pyr" len={1.3} r={0.11} />
      <Puff scale={puffSize} at={[HAR.tail[0] + 0.12, HAR.tail[1], -0.18]} dir={[0, 0, -1]} k={puff.yawL ?? 0} f={f} seed="pyl" len={1.3} r={0.11} />
      {([1, -1] as const).map((sd) => {
        const p = tipPoint(sd);
        return (
          <group key={`pw${sd}`}>
            <Puff scale={puffSize} at={[p[0] + 0.5, p[1] - 0.18, p[2]]} dir={[0, -1, 0]} k={(sd === 1 ? puff.wingR : puff.wingL) ?? 0} f={f} seed={`pw${sd}`} />
            <Puff scale={puffSize} at={[p[0] + 0.5, p[1] + 0.18, p[2]]} dir={[0, 1, 0]} k={(sd === 1 ? puff.wingRUp : puff.wingLUp) ?? 0} f={f} seed={`pwu${sd}`} len={1.2} r={0.11} />
          </group>
        );
      })}
    </group>
  );
};

// ---- the places ---------------------------------------------------------------------------------------------------

/** The desert: rolling sand (dunes from sines), a concrete pad with joints, a painted ring and cross and a scorched
 * patch, mesas on the horizon, rocks and scrub, a windsock whose sock swings with `wind` (−1..1). Pad centre at the
 * origin, ground y = 0. */
export const DesertPad: React.FC<Group & { f?: number; wind?: number }> = ({ f = 0, wind = 0, ...g }) => {
  const sandM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d2a86e", roughness: 0.96 }), []);
  const sandG = useMemo(() => {
    const geo = new THREE.PlaneGeometry(320, 320, 160, 160);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const amp = c01((Math.hypot(x, y) - 14) / 30);
      pos.setZ(i, amp * (0.9 * Math.sin(x * 0.11 + y * 0.05) + 0.6 * Math.sin(y * 0.17 - x * 0.04) + 0.25 * Math.sin((x + y) * 0.41)));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);
  const padM = useMemo(() => concrete("#b3aa9a", [4, 4]), []);
  const joint = mat("clay", "#7c766b", { sheen: 0 });
  const rockM = mat("clay", "#9c6a43", { sheen: 0, roughness: 0.95 });
  const rock2 = mat("clay", "#7d5438", { sheen: 0, roughness: 0.95 });
  const scrub = mat("clay", "#6f7a3c", { sheen: 0 });
  const paint = mat("clay", "#f2d34a", { sheen: 0 });
  const sockA = 0.15 * Math.sin(f / 23) + wind * 0.9;
  return (
    <group {...g}>
      <mesh geometry={sandG} rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} material={sandM} receiveShadow />
      <mesh position={[0, 0.0, 0]} material={padM} receiveShadow><boxGeometry args={[22, 0.06, 22]} /></mesh>
      {[-5.5, 0, 5.5].map((v, i) => (
        <group key={`j${i}`}>
          <mesh position={[v, 0.035, 0]} material={joint}><boxGeometry args={[0.05, 0.01, 22]} /></mesh>
          <mesh position={[0, 0.035, v]} material={joint}><boxGeometry args={[22, 0.01, 0.05]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2} material={paint}><ringGeometry args={[7.4, 7.8, 72]} /></mesh>
      <mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2} material={paint}><planeGeometry args={[4, 0.4]} /></mesh>
      <mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2} rotation-z={Math.PI / 2} material={paint}><planeGeometry args={[4, 0.4]} /></mesh>
      <mesh position={[0, 0.045, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[4.5, 40]} /><meshBasicMaterial color="#3a2f25" transparent opacity={0.16} depthWrite={false} /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = -1.1 + i * 0.32 + rnd("mesa", i) * 0.15, d = 110 + rnd("mesa", i + 9) * 50;
        const w = 14 + rnd("mesa", i + 18) * 22, h = 8 + rnd("mesa", i + 27) * 12;
        return (
          <group key={`m${i}`} position={[Math.sin(a) * d, 0, -Math.cos(a) * d]}>
            <mesh position={[0, h / 2, 0]} material={i % 2 ? rockM : rock2}><cylinderGeometry args={[w * 0.42, w * 0.55, h, 7]} /></mesh>
            <mesh position={[0, h + 0.4, 0]} material={rock2}><cylinderGeometry args={[w * 0.44, w * 0.44, 0.8, 7]} /></mesh>
          </group>
        );
      })}
      {Array.from({ length: 40 }, (_, i) => {
        const a = rnd("rk", i) * Math.PI * 2, d = 14 + rnd("rk", i + 50) * 40;
        const s = 0.2 + rnd("rk", i + 100) * 0.7;
        const p: V3 = [Math.cos(a) * d, s * 0.3, Math.sin(a) * d];
        return i % 3 === 0
          ? <mesh key={`sc${i}`} position={p} scale={[s * 1.2, s * 0.7, s * 1.2]} material={scrub} castShadow><icosahedronGeometry args={[0.8, 1]} /></mesh>
          : <mesh key={`rk${i}`} position={p} scale={[s, s * 0.6, s * 0.8]} rotation-y={a} material={i % 2 ? rockM : rock2} castShadow><dodecahedronGeometry args={[0.7, 0]} /></mesh>;
      })}
      <group position={[-10.5, 0, -9]}>
        <mesh position={[0, 2.5, 0]} material={steel("#c9ced4")}><cylinderGeometry args={[0.05, 0.07, 5, 10]} /></mesh>
        <group position={[0, 4.9, 0]} rotation-y={sockA} rotation-z={-0.25 + 0.1 * Math.sin(f / 11)}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0.35 + i * 0.4, -0.02 * i, 0]} rotation-z={Math.PI / 2} material={mat("clay", i % 2 ? "#f4f4f0" : "#e8572a", { sheen: 0 })}><cylinderGeometry args={[0.26 - i * 0.04, 0.3 - i * 0.04, 0.4, 14, 1, true]} /></mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

/** Sand blasting outward along the ground from `at` (a ring of grains and low dust), `k` 0..1, `f` frames. */
export const SandRing: React.FC<{ at?: V3; k: number; f: number; r0?: number; r1?: number; n?: number; seed?: string; color?: string }> = ({ at = [0, 0, 0], k, f, r0 = 1.5, r1 = 9, n = 70, seed = "sand", color = "#e4c590" }) => {
  if (k < 0.03) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        if (rnd(seed, i) > 0.3 + 0.7 * k) return null;
        const a = rnd(seed, i + 1) * Math.PI * 2;
        const u = ((f * (0.025 + 0.02 * rnd(seed, i + 2)) + rnd(seed, i + 3)) % 1);
        const r = r0 + (r1 - r0) * u;
        const y = 0.1 + 0.9 * u * (1 - u) + rnd(seed, i + 4) * 0.3;
        return (
          <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]}>
            <sphereGeometry args={[0.18 + 0.5 * u, 8, 6]} />
            <meshBasicMaterial color={color} transparent opacity={q(k * 0.42 * (1 - u))} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A wall of blown sand crossing along +x: its front at `x`, `k` 0..1 thickness, `f` frames; spans z −`w`..`w`. */
export const SandGust: React.FC<{ x: number; k: number; f: number; w?: number; h?: number; depth?: number; n?: number; seed?: string; color?: string }> = ({ x, k, f, w = 14, h = 6, depth = 8, n = 110, seed = "gust", color = "#dcb57d" }) => {
  if (k < 0.03) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const dx = -rnd(seed, i) * depth, z = (rnd(seed, i + 1) - 0.5) * 2 * w;
        const y = Math.pow(rnd(seed, i + 2), 1.6) * h + 0.2 * Math.sin(f / 9 + i);
        const s = 0.4 + rnd(seed, i + 3) * 1.1;
        const fade = 1 + dx / depth;
        return (
          <mesh key={i} position={[x + dx, y, z]}>
            <sphereGeometry args={[s, 8, 6]} />
            <meshBasicMaterial color={color} transparent opacity={q(k * 0.32 * fade)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the cockpit ----------------------------------------------------------------------------------------------------

export type CockpitProps = {
  f?: number;
  /** the stick: pitch −1 forward … +1 back, roll −1 left … +1 right */
  pitch?: number; roll?: number;
  /** the rudder pedals −1 left in … +1 right in */
  pedal?: number;
  /** the nozzle lever 0 forward (nozzles aft) → 1 back (nozzles down); the throttle 0..1 */
  lever?: number; throttle?: number;
  /** lights (amber) 0..1 */
  stickLit?: number; pedalLit?: number; leverLit?: number;
  /** the right glove on the stick 0..1 */
  hand?: number;
};

const Dial: React.FC<{ at: V3; r: number; a: number }> = ({ at, r, a }) => (
  <group position={at} rotation-y={-Math.PI / 2} rotation-x={-0.25}>
    <mesh rotation-x={Math.PI / 2} material={steel("#2a2f34")}><cylinderGeometry args={[r * 1.15, r * 1.15, 0.03, 24]} /></mesh>
    <mesh position={[0, 0, 0.017]} material={mat("blackPlastic", "#0c0e10")}><circleGeometry args={[r, 24]} /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.785) * r * 0.8, Math.sin(i * 0.785) * r * 0.8, 0.02]} rotation-z={i * 0.785} material={glow("#dfe8e2", 0.8)}><boxGeometry args={[r * 0.2, 0.008, 0.002]} /></mesh>)}
    <mesh position={[0, 0, 0.023]} rotation-z={a} material={glow("#f4f1d8", 0.95)}><boxGeometry args={[0.012, r * 1.5, 0.003]} /></mesh>
  </group>
);

/** The cockpit: the floor, side walls and consoles, the instrument panel under its coaming with dials and an attitude
 * ball that follows `pitch`/`roll`, the centre stick (boot, shaft, grip with a trigger and a trim hat), the rudder
 * pedals in the footwell, and on the left console the throttle with the nozzle lever beside it, its dial on the panel.
 * Origin at the stick's base, x forward, y up, z right; about 1.3 m across. */
export const HarrierCockpit: React.FC<CockpitProps> = ({ f = 0, pitch = 0, roll = 0, pedal = 0, lever = 0, throttle = 0.7, stickLit = 0, pedalLit = 0, leverLit = 0, hand = 0 }) => {
  const panel = mat("blackPlastic", "#1e2328", { roughness: 0.7 });
  const grey = paintedMetal("#3c4349");
  const lit = (k: number, base: THREE.Material) => (k > 0.04 ? lamp("#ffb340", k) : base);
  const sp = pitch * 14 * DEG, sr = roll * 14 * DEG;
  return (
    <group>
      <mesh position={[0.3, -0.05, 0]} material={grey} receiveShadow><boxGeometry args={[2.4, 0.06, 1.3]} /></mesh>
      {[1, -1].map((sd) => <mesh key={`con${sd}`} position={[-0.1, 0.36, sd * 0.52]} material={panel} {...sh}><BevelGeometry args={[1.3, 0.16, 0.24]} radius={0.03} /></mesh>)}
      {[1, -1].map((sd) => <mesh key={`wall${sd}`} position={[0.0, 0.4, sd * 0.66]} material={grey} {...sh}><BevelGeometry args={[2.0, 0.9, 0.05]} radius={0.02} /></mesh>)}
      <mesh position={[0.95, 0.72, 0]} rotation-z={0.25} material={panel} {...sh}><BevelGeometry args={[0.1, 0.62, 1.1]} radius={0.03} /></mesh>
      <mesh position={[0.92, 1.07, 0]} rotation-z={-0.6} material={grey} {...sh}><BevelGeometry args={[0.35, 0.08, 1.15]} radius={0.03} /></mesh>
      <Dial at={[0.87, 0.82, -0.32]} r={0.075} a={f * 0.002} />
      <Dial at={[0.87, 0.82, 0.32]} r={0.075} a={0.6} />
      <Dial at={[0.92, 0.6, -0.32]} r={0.065} a={-0.4} />
      <Dial at={[0.92, 0.6, 0.32]} r={0.075} a={0.8 - c01(lever) * 1.6} />
      <group position={[0.86, 0.72, 0]}>
        <group rotation-z={sp} rotation-x={sr}>
          <mesh material={mat("glossy", "#3c6fb5")}><sphereGeometry args={[0.1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh rotation-x={Math.PI} material={mat("glossy", "#6b4a2e")}><sphereGeometry args={[0.1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        </group>
        <mesh position={[-0.02, 0, 0]} rotation-y={Math.PI / 2} material={steel("#2a2f34")}><torusGeometry args={[0.105, 0.015, 8, 24]} /></mesh>
      </group>
      <mesh position={[0, 0.03, 0]} material={rubber("#191b1d")}><cylinderGeometry args={[0.09, 0.12, 0.1, 16]} /></mesh>
      <group rotation-z={-sp} rotation-x={sr}>
        <mesh position={[0, 0.3, 0]} material={lit(stickLit, steel("#4a5056"))}><cylinderGeometry args={[0.018, 0.024, 0.5, 10]} /></mesh>
        <mesh position={[0, 0.6, 0]} rotation-z={0.15} material={lit(stickLit, rubber("#2a2c2f"))}><capsuleGeometry args={[0.04, 0.14, 6, 12]} /></mesh>
        <mesh position={[0.05, 0.57, 0]} material={paintedMetal("#8e1f1a")}><boxGeometry args={[0.02, 0.05, 0.03]} /></mesh>
        <mesh position={[0, 0.71, 0]} material={steel("#9aa1a9")}><cylinderGeometry args={[0.012, 0.012, 0.03, 8]} /></mesh>
        {hand > 0.04 && (
          <group position={[0, 0.6, 0]} scale={0.7 + 0.3 * c01(hand)}>
            {/* a gloved fist round the grip: four fingers wrapped round the front, the thumb over the top, the cuff */}
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[0, 0.045 - i * 0.03, 0]} rotation-x={Math.PI / 2} rotation-z={-Math.PI / 2} material={mat("clay", "#4a3a2c", { sheen: 0.3 })}>
                <torusGeometry args={[0.05, 0.016, 8, 16, Math.PI * 1.3]} />
              </mesh>
            ))}
            <mesh position={[-0.045, 0.0, 0]} scale={[0.6, 1.2, 1]} material={mat("clay", "#55432f", { sheen: 0.3 })}><sphereGeometry args={[0.055, 14, 10]} /></mesh>
            <mesh position={[-0.01, 0.075, 0.035]} rotation-z={1.1} material={mat("clay", "#4a3a2c", { sheen: 0.3 })}><capsuleGeometry args={[0.014, 0.05, 4, 8]} /></mesh>
            <mesh position={[-0.16, -0.07, 0]} rotation-z={1.0} material={mat("clay", "#3d4a3a", { sheen: 0.1 })}><capsuleGeometry args={[0.045, 0.2, 6, 10]} /></mesh>
          </group>
        )}
      </group>
      {[1, -1].map((sd) => {
        const into = sd === 1 ? c01(pedal) : c01(-pedal), out = sd === 1 ? c01(-pedal) : c01(pedal);
        return (
          <group key={`pd${sd}`} position={[0.72 + into * 0.08 - out * 0.04, 0.12, sd * 0.2]}>
            <mesh rotation-z={0.5} material={lit(pedalLit, steel("#5b6168"))} {...sh}><BevelGeometry args={[0.04, 0.24, 0.12]} radius={0.01} /></mesh>
            <mesh position={[0.06, -0.08, 0]} material={steel("#3c4248")}><cylinderGeometry args={[0.015, 0.015, 0.2, 8]} /></mesh>
          </group>
        );
      })}
      <group position={[-0.05, 0.45, -0.5]}>
        <mesh material={panel}><boxGeometry args={[0.5, 0.02, 0.06]} /></mesh>
        <group position={[0.1 - throttle * 0.2, 0, 0]} rotation-z={-0.3}>
          <mesh position={[0, 0.08, 0]} material={steel("#555b61")}><cylinderGeometry args={[0.015, 0.015, 0.16, 8]} /></mesh>
          <mesh position={[0, 0.18, 0]} material={rubber("#24272a")}><BevelGeometry args={[0.1, 0.08, 0.07]} radius={0.02} /></mesh>
        </group>
        <group position={[0.05, 0, 0.1]} rotation-z={0.6 - c01(lever) * 1.1}>
          <mesh position={[0, 0.09, 0]} material={lit(leverLit, steel("#6a7077"))}><cylinderGeometry args={[0.012, 0.012, 0.18, 8]} /></mesh>
          <mesh position={[0, 0.19, 0]} material={lit(leverLit, plastic("#d8d4c4"))}><sphereGeometry args={[0.03, 12, 10]} /></mesh>
        </group>
      </group>
    </group>
  );
};
