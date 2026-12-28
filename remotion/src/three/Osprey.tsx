// Osprey (2026-12-28, for v-20261228-22, how the V-22 turns from a helicopter into a plane): a Bell Boeing V-22 Osprey
// tiltrotor in metres, nose toward +x, the wheels' bottoms on y = 0, span along z (+z is the right wing). Its layout
// follows Bell's and Boeing's published drawings and photos: a 17.5 m fuselage with a rounded nose, a glazed cockpit
// (windshield, side and chin windows), a refuelling probe on the right of the nose, sponsons low on both sides holding
// the twin-wheel main gear, a nose gear, a rear loading ramp under an upswept tail; a high wing on top of the cabin, 14 m
// across, swept forward 6 degrees and thick, with flaperons along its trailing edge; at each wingtip a nacelle that
// pivots as a whole about the span axis (0 degrees pointing ahead, 90 straight up, 97 the furthest back) carrying its
// engine and its three-bladed proprotor (11.6 m across, twisted, tapered, turning the other way from its twin); an
// H-tail with twin fins on the ends of the tailplane. Inside (x-ray): the interconnect (cross) drive shaft along the
// wing's aft spar in segments with couplings and hanger bearings, through the mid-wing gearbox, out to each tilt-axis
// gearbox at the pivots, so either engine turns both rotors; in the nacelles the engine and the proprotor gearbox; in
// the cabin the troop seats along both walls (24) and their riders.
//   `Osprey`       the aircraft (props below)
//   `OSP`          shared layout (pivots, wing, shaft, rotor radius)
//   `ospreyPoint`  a named point on the aircraft for labels and cameras, for a nacelle angle
//   `rotorDisc`    the hub and the spin axis of one rotor, for a nacelle angle
//   `DesertRun`    endless desert ground for flight shots: dunes, rocks and scrub that scroll by with `travel`
//   `GhostHeli`    an x-ray outline of a conventional single-rotor helicopter (for comparisons)
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, chrome, glass, paintedMetal, plastic, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const DEG = Math.PI / 180;
const lamp = (color: string, k: number) => mat("glossy", color, { emissive: color, emissiveIntensity: q(0.35 + 0.65 * c01(k)) * 1.2, roughness: 0.3 });

// ---- layout ---------------------------------------------------------------------------------------------------------

type St = [number, number, number, number];
/** Fuselage stations nose → tail: x, width, height, centre height (m). Bottom about 0.8 m up, top about 3.35. */
const BODY: St[] = [
  [8.55, 0.06, 0.06, 1.8], [8.35, 0.62, 0.6, 1.8], [7.95, 1.2, 1.22, 1.86], [7.3, 1.7, 1.86, 1.96], [6.4, 2.06, 2.32, 2.04],
  [5.3, 2.24, 2.52, 2.07], [3.5, 2.3, 2.6, 2.07], [0.0, 2.32, 2.62, 2.07], [-3.4, 2.28, 2.58, 2.09], [-4.9, 2.08, 2.26, 2.3],
  [-6.2, 1.66, 1.62, 2.7], [-7.3, 1.08, 1.0, 3.05], [-8.05, 0.5, 0.46, 3.25], [-8.4, 0.08, 0.08, 3.3],
];
/** The sponsons either side of the lower cabin (x, width, height, centre height). */
const SPONSON: St[] = [[2.9, 0.08, 0.2, 1.2], [2.4, 0.6, 0.9, 1.25], [1.2, 0.78, 1.08, 1.3], [-1.6, 0.78, 1.08, 1.3], [-2.6, 0.55, 0.8, 1.35], [-3.1, 0.08, 0.2, 1.4]];

const CHORD = 2.55, SWEEP = 6 * DEG, SEMI = 6.36;
const ROOT_LE = 1.24;
/** The wing's leading edge x at span |z|. */
const leAt = (z: number) => ROOT_LE + Math.abs(z) * Math.tan(SWEEP);

export const OSP = {
  L: 17.5,
  wingY: 3.6, chord: CHORD, semi: SEMI, thick: 0.58,
  /** the nacelle pivots (conversion axis) at the wingtips, z = ±7.05 */
  pivot: [leAt(SEMI) - CHORD / 2, 3.62, 7.05] as V3,
  /** where the hub sits along the nacelle axis from the pivot */
  hub: 3.55,
  R: 5.8,
  /** the cross-shaft line along the aft spar, from the mid-wing gearbox to the tilt-axis gearbox at a pivot: x at span z */
  shaftX: (z: number) => (ROOT_LE - CHORD * 0.66) + ((leAt(SEMI) - CHORD / 2) - (ROOT_LE - CHORD * 0.66)) * Math.min(1, Math.abs(z) / 6.7),
  shaftY: 3.6,
  /** the tail */
  tailX: -7.55, tailY: 3.62, finZ: 2.85,
  cabin: { x0: -3.8, x1: 3.2, floor: 1.0 },
  colors: { skin: "#6f777e", dark: "#454c52", radome: "#5b6268", shaft: "#38e1ff", engine: "#ffb340", hot: "#ff7a2a", seat: "#8d2f2a" },
} as const;

/** The hub of one rotor and its spin axis (world-aircraft frame) for a nacelle angle (degrees: 0 ahead, 90 up). */
export function rotorDisc(side: 1 | -1, tilt: number): { hub: V3; axis: V3 } {
  const a = tilt * DEG, p = OSP.pivot;
  const axis: V3 = [Math.cos(a), Math.sin(a), 0];
  return { hub: [p[0] + axis[0] * OSP.hub, p[1] + axis[1] * OSP.hub, side * p[2]], axis };
}

export type OspreyPart = "nose" | "cockpit" | "tail" | "centre" | "cabin" | "belly" | "ramp" | "pivotR" | "pivotL" | "hubR" | "hubL" | "podR" | "podL"
  | "wingR" | "wingL" | "wingRoot" | "wingMidR" | "wingMidL" | "shaftMid" | "shaftR" | "shaftL" | "exhaustR" | "exhaustL";
/** Named points on the aircraft (its own frame) for a nacelle angle `tilt` (degrees). */
export function ospreyPoint(name: OspreyPart, tilt = 90): V3 {
  const p = OSP.pivot, a = tilt * DEG;
  const along = (sd: 1 | -1, u: number): V3 => [p[0] + Math.cos(a) * u, p[1] + Math.sin(a) * u, sd * p[2]];
  const mid = (z: number): V3 => [leAt(z) - CHORD / 2, OSP.wingY + 0.1, z];
  switch (name) {
    case "nose": return [8.0, 1.9, 0];
    case "cockpit": return [6.8, 2.75, 0];
    case "tail": return [OSP.tailX, 4.4, 0];
    case "cabin": return [0, 2.0, 0];
    case "belly": return [0, 0.9, 0];
    case "ramp": return [-6.0, 1.6, 0];
    case "pivotR": return [p[0], p[1], p[2]];
    case "pivotL": return [p[0], p[1], -p[2]];
    case "hubR": return rotorDisc(1, tilt).hub;
    case "hubL": return rotorDisc(-1, tilt).hub;
    case "podR": return along(1, 1.0);
    case "podL": return along(-1, 1.0);
    case "exhaustR": return along(1, -2.2);
    case "exhaustL": return along(-1, -2.2);
    case "wingR": return mid(5.6);
    case "wingL": return mid(-5.6);
    case "wingMidR": return mid(3.2);
    case "wingMidL": return mid(-3.2);
    case "wingRoot": return mid(0.6);
    case "shaftMid": return [OSP.shaftX(0), OSP.shaftY, 0];
    case "shaftR": return [OSP.shaftX(5.8), OSP.shaftY, 5.8];
    case "shaftL": return [OSP.shaftX(-5.8), OSP.shaftY, -5.8];
    case "centre": default: return [0, 2.6, 0];
  }
}

// ---- geometry helpers ---------------------------------------------------------------------------------------------

/** A lofted body along x through superellipse sections (x, w, h, yc); `a0..a1` (radians, 0 = +z, π/2 = top) keeps an
 * arc of each section only (a glazing band, an open shell). Smooth normals. */
function loft(st: St[], n = 40, p = 3, z = 0, grow = 1, a0 = 0, a1 = Math.PI * 2): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const closed = a1 - a0 >= Math.PI * 2 - 1e-6;
  const ring = closed ? n : n + 1;
  st.forEach(([x, w, h, y]) => {
    for (let j = 0; j < ring; j++) {
      const a = a0 + ((a1 - a0) * j) / n;
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(x, y + Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * (h / 2) * grow, z + Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2) * grow);
    }
  });
  for (let i = 0; i < st.length - 1; i++) {
    for (let j = 0; j < (closed ? n : n); j++) {
      const j1 = closed ? (j + 1) % n : j + 1;
      const A = i * ring + j, B = i * ring + j1, C = (i + 1) * ring + j, D = (i + 1) * ring + j1;
      idx.push(A, B, C, B, D, C);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** NACA 4-digit thickness (t = thickness/chord) with a little camber: the section's closed outline, x 0..1 nose → tail. */
function foil(t: number, camber = 0.02, n = 18): [number, number][] {
  const pts: [number, number][] = [];
  const yt = (x: number) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  const yc = (x: number) => (x < 0.4 ? (camber / 0.16) * (0.8 * x - x * x) : (camber / 0.36) * (0.2 + 0.8 * x - x * x));
  for (let i = n; i >= 0; i--) { const x = (1 - Math.cos((i / n) * Math.PI)) / 2; pts.push([x, yc(x) + yt(x)]); }
  for (let i = 1; i < n; i++) { const x = (1 - Math.cos((i / n) * Math.PI)) / 2; pts.push([x, yc(x) - yt(x)]); }
  return pts;
}

/** One spanwise slice of the wing from z0 to z1 (signed), the section along x (nose toward +x), swept forward. */
function wingSlice(z0: number, z1: number): THREE.BufferGeometry {
  const sec = foil(OSP.thick / CHORD);
  const pos: number[] = [];
  const idx: number[] = [];
  const m = sec.length;
  [z0, z1].forEach((z) => {
    const le = leAt(z);
    sec.forEach(([u, v]) => pos.push(le - u * CHORD, OSP.wingY + v * CHORD, z));
  });
  for (let j = 0; j < m; j++) {
    const j1 = (j + 1) % m;
    if (z1 > z0) idx.push(j, m + j, j1, j1, m + j, m + j1);
    else idx.push(j, j1, m + j, j1, m + j1, m + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A proprotor blade along +y from r0 to R: tapered, thin, twisted (high pitch at the root, low at the tip). */
function bladeGeo(R: number): THREE.BufferGeometry {
  const r0 = 0.75, N = 14, M = 10;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, r = r0 + (R - r0) * u;
    const c = 0.92 - 0.36 * u, t = c * (0.14 - 0.07 * u);
    const pitch = (38 - 45 * u) * DEG;
    for (let j = 0; j < M; j++) {
      const a = (j / M) * Math.PI * 2;
      // a lens section: chord along z (leading edge at -z), thickness along x
      const zc = (Math.cos(a) * c) / 2, xc = Math.sin(a) * (t / 2) * (1 - 0.35 * Math.cos(a));
      const x = xc * Math.cos(pitch) - zc * Math.sin(pitch);
      const z = xc * Math.sin(pitch) + zc * Math.cos(pitch);
      pos.push(x, r, z);
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * M + j, b = i * M + ((j + 1) % M), c = (i + 1) * M + j, d = (i + 1) * M + ((j + 1) % M);
      idx.push(a, b, c, b, d, c);
    }
  }
  // tip cap
  const tip = pos.length / 3;
  pos.push(0, R + 0.04, 0);
  for (let j = 0; j < M; j++) idx.push(N * M + j, N * M + ((j + 1) % M), tip);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The nacelle body along its own +x (pivot at the origin): fat over the engine and the gearbox, tapering to the spinner. */
const POD: St[] = [
  [-2.45, 0.32, 0.36, 0.02], [-2.2, 0.98, 1.06, 0.04], [-1.5, 1.34, 1.56, 0.05], [-0.4, 1.44, 1.74, 0.02], [0.9, 1.44, 1.72, 0.0],
  [2.0, 1.36, 1.5, -0.02], [2.7, 1.08, 1.1, 0.0], [3.05, 0.86, 0.86, 0.0],
];

/** A flat shape extruded `t` thick along z, centred. */
function plate(shape: THREE.Shape, t: number, bevel = 0.03): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -t / 2);
  return g;
}
/** The fuselage section at x: width, height, centre (interpolated between stations). */
function bodyAt(x: number): [number, number, number] {
  const i = Math.max(1, BODY.findIndex((s) => s[0] < x));
  const a = BODY[i - 1]!, b = BODY[i]!;
  const t = c01((a[0] - x) / (a[0] - b[0]));
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
}
/** A point on the fuselage skin at x and section angle a (0 = +z, π/2 = top). */
function onBody(x: number, a: number, grow = 1): V3 {
  const [w, h, y] = bodyAt(x);
  const c = Math.cos(a), s = Math.sin(a), p = 3.2;
  return [x, y + Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * (h / 2) * grow, Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2) * grow];
}
const frames = new Map<number, THREE.BufferGeometry>();
/** A glazing frame across the top of the nose at x. */
function frameRing(x: number): THREE.BufferGeometry {
  let g = frames.get(x);
  if (!g) {
    const [w, h, y] = bodyAt(x);
    g = loft([[x + 0.03, w, h, y], [x - 0.03, w, h, y]], 40, 3.2, 0, 1.022, Math.PI * 0.08, Math.PI * 0.92);
    frames.set(x, g);
  }
  return g;
}
/** A round bar from a to b. */
const Strut: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material }> = ({ a, b, r, material }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={quat} material={material}><cylinderGeometry args={[r, r, len, 8]} /></mesh>;
};

function finShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0.95, -0.75); s.lineTo(-1.0, -0.75); s.lineTo(-1.35, 1.85); s.lineTo(-0.3, 1.85); s.closePath();
  return s;
}

const Wheel: React.FC<{ r: number; w: number; at: V3 }> = ({ r, w, at }) => (
  <group position={at} rotation-x={Math.PI / 2}>
    <mesh material={rubber()} {...sh}><cylinderGeometry args={[r, r, w, 26]} /></mesh>
    <mesh material={brushedAluminium("#b8bec6")}><cylinderGeometry args={[r * 0.56, r * 0.56, w + 0.02, 20]} /></mesh>
    <mesh material={steel("#5d646c")}><cylinderGeometry args={[r * 0.16, r * 0.16, w + 0.06, 10]} /></mesh>
  </group>
);

// ---- the parts ------------------------------------------------------------------------------------------------------

/** One proprotor in the nacelle's frame (spin axis +x, hub at the origin): spinner, hub yoke, three twisted blades with
 * their cuffs and tip caps; `blur` fades the blades into a disc; `lit` rings the tip path. */
const Proprotor: React.FC<{ psi: number; blur: number; lit?: number; color?: string; R: number; dir?: 1 | -1 }> = ({ psi, blur, lit = 0, color = "#38e1ff", R, dir = 1 }) => {
  const g = useMemo(() => bladeGeo(R), [R]);
  const bo = 1 - 0.7 * q(blur);
  // spinning blades stay dark slate (they read on a bright sky and on sand alike), with a smear of two trailing ghosts
  const bladeM = bo < 0.98 ? mat("clay", "#3a4048", { transparent: true, opacity: Math.max(0.6, Math.round(bo * 10) / 10), depthWrite: false, roughness: 0.5 }) : mat("blackPlastic", "#2a2e33", { roughness: 0.45 });
  const ghostM = [0.32, 0.16].map((o) => mat("clay", "#3a4048", { transparent: true, opacity: Math.round(o * q(blur) * 100) / 100, depthWrite: false, roughness: 0.6 }));
  const tipM = mat("glossy", "#e9eef2", bo < 0.98 ? { transparent: true, opacity: Math.round(bo * 10) / 10, depthWrite: false } : undefined);
  const discCol = "#c8d2dc";
  return (
    <group>
      {/* spinner and hub */}
      <mesh position={[0.35, 0, 0]} rotation-z={-Math.PI / 2} material={paintedMetal(OSP.colors.skin)} {...sh}><coneGeometry args={[0.6, 1.25, 32]} /></mesh>
      <mesh position={[-0.35, 0, 0]} rotation-z={Math.PI / 2} material={paintedMetal(OSP.colors.dark)} {...sh}><cylinderGeometry args={[0.62, 0.66, 0.35, 32]} /></mesh>
      <group rotation-x={psi}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-x={(i * 2 * Math.PI) / 3}>
            <mesh position={[-0.05, 0.62, 0]} material={steel("#8d949c")} {...sh}><cylinderGeometry args={[0.13, 0.16, 0.5, 14]} /></mesh>
            <mesh geometry={g} material={bladeM} castShadow />
            <mesh position={[0, R - 0.25, 0]} scale={[0.06, 0.42, 0.55]} material={tipM}><sphereGeometry args={[1, 10, 8]} /></mesh>
            {blur > 0.3 && ghostM.map((gm, k) => (
              <group key={`g${k}`} rotation-x={-dir * 0.11 * (k + 1)}><mesh geometry={g} material={gm} /></group>
            ))}
          </group>
        ))}
      </group>
      {blur > 0.05 && (
        <mesh rotation-y={Math.PI / 2} position={[0.02, 0, 0]}>
          <ringGeometry args={[0.7, R, 72]} />
          <meshBasicMaterial color={discCol} transparent opacity={0.08 + 0.12 * q(blur)} depthWrite={false} side={2} toneMapped={false} />
        </mesh>
      )}
      {blur > 0.05 && (
        <mesh rotation-y={Math.PI / 2} position={[0.03, 0, 0]}>
          <ringGeometry args={[R - 0.12, R + 0.02, 96]} />
          <meshBasicMaterial color="#59626d" transparent opacity={0.45 * q(blur)} depthWrite={false} side={2} toneMapped={false} />
        </mesh>
      )}
      {lit > 0.04 && (
        <mesh rotation-y={Math.PI / 2} position={[0.05, 0, 0]}>
          <ringGeometry args={[R - 0.12, R + 0.06, 96]} />
          <meshBasicMaterial color={color} transparent opacity={0.85 * q(lit)} depthWrite={false} side={2} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

/** A seated trooper facing +z (across the cabin): helmet, head, torso in a vest, legs bent at the knee. */
const Rider: React.FC<{ at: V3; face: 1 | -1; lit?: number }> = ({ at, face, lit = 0 }) => {
  const uni = mat("clay", lit > 0.3 ? "#9b8a62" : "#7d6f50", { roughness: 0.9 });
  const vest = mat("clay", "#4e5438", { roughness: 0.9 });
  const skin = mat("clay", "#c69878", { roughness: 0.7 });
  const helm = mat("clay", "#5a5e44", { roughness: 0.8 });
  return (
    <group position={at} rotation-y={face === 1 ? 0 : Math.PI}>
      <mesh position={[0, 0.72, 0.02]} material={vest} castShadow><capsuleGeometry args={[0.19, 0.38, 6, 12]} /></mesh>
      <mesh position={[0, 1.13, 0.04]} material={skin} castShadow><sphereGeometry args={[0.12, 14, 10]} /></mesh>
      <mesh position={[0, 1.19, 0.02]} scale={[1, 0.8, 1.05]} material={helm} castShadow><sphereGeometry args={[0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.46, 0.22]} rotation-x={Math.PI / 2} material={uni} castShadow><capsuleGeometry args={[0.075, 0.32, 5, 10]} /></mesh>
          <mesh position={[x, 0.22, 0.42]} material={uni} castShadow><capsuleGeometry args={[0.07, 0.34, 5, 10]} /></mesh>
          <mesh position={[x, 0.04, 0.48]} material={mat("clay", "#2b261f")} ><boxGeometry args={[0.11, 0.08, 0.26]} /></mesh>
        </group>
      ))}
      {[-0.24, 0.24].map((x) => <mesh key={`a${x}`} position={[x, 0.7, 0.1]} rotation-x={0.4} material={uni} castShadow><capsuleGeometry args={[0.06, 0.34, 5, 10]} /></mesh>)}
    </group>
  );
};

export type OspreyProps = {
  f?: number; hit?: number | number[];
  /** nacelle angles in degrees (0 pointing ahead, 90 straight up, 97 the furthest back): both, or the right / left */
  tilt?: number; tiltR?: number; tiltL?: number;
  /** rotor angles (radians); the left turns the other way. Default: from `f` at flight speed */
  psiR?: number; psiL?: number;
  /** blades blurred to discs 0..1 (each side) */
  blurR?: number; blurL?: number;
  /** tip-path rings lit 0..1 (each side) and their colour */
  ringR?: number; ringL?: number; ringColor?: string;
  /** engine power 0..1 each side (exhaust glow; 0 = the engine has quit) */
  engR?: number; engL?: number;
  /** gear 1 down, 0 up */
  gear?: number;
  /** the fuselage skin 0 solid → 1 dark x-ray (cabin, seats and riders read) */
  see?: number;
  /** the wing skin 0 solid → 1 x-ray (the shaft reads); a number or a function of span z (a patch, a wipe) */
  wingSee?: number | ((z: number) => number);
  /** the nacelles' skin x-ray 0..1 (engine and gearboxes read) */
  podSee?: number;
  /** the wing lit 0..1 (pale blue, the answer) */
  wingLit?: number;
  /** the cross-shaft drawn (even under a solid skin, for a hint through a patch), its spin angle, lit 0..1, and a
   * glow running along it from the right tip (`run` 0 → 1 reaches the left tip) */
  shaft?: boolean; shaftSpin?: number; shaftLit?: number; shaftRun?: number;
  /** the gearboxes lit 0..1 */
  boxLit?: number;
  /** the cabin lit 0..1 and the share of the 24 seats filled 0..1 */
  cabinLit?: number; riders?: number;
  /** the right cabin wall cut away (a cutaway) 0..1 */
  cut?: number;
  /** flaperons down 0..1 (slow flight) */
  flap?: number;
  /** a section view: the right wing beyond span z = cutAt is left out, with its nacelle and that half of the shaft
   * (put an Airfoil cap at the cut) */
  cutAt?: number;
};

/** The aircraft. */
export const Osprey: React.FC<OspreyProps> = ({
  f = 0, hit, tilt = 90, tiltR, tiltL, psiR, psiL, blurR = 0.85, blurL = 0.85, ringR = 0, ringL = 0, ringColor = "#38e1ff",
  engR = 1, engL = 1, gear = 1, see = 0, wingSee = 0, podSee = 0, wingLit = 0, shaft = false, shaftSpin, shaftLit = 0, shaftRun = 0,
  boxLit = 0, cabinLit = 0, riders = 0, cut = 0, flap = 0, cutAt,
}) => {
  const kept = (z: number) => cutAt === undefined || z < cutAt;
  const k = 1 + 0.012 * punch(f, hit);
  const tR = tiltR ?? tilt, tL = tiltL ?? tilt;
  const pR = psiR ?? f * 0.36, pL = psiL ?? -f * 0.36;
  const spin = shaftSpin ?? f * 0.5;
  const xr = see > 0.05;
  const skinSolid = paintedMetal(OSP.colors.skin);
  const xrayM = (k2: number) => mat("glass", "#26323a", { opacity: Math.round((0.92 - 0.7 * q(k2)) * 10) / 10, transmission: 0, roughness: 0.25 });
  const skin = xr ? xrayM(see) : skinSolid;
  const dark = paintedMetal(OSP.colors.dark);
  const black = mat("blackPlastic", "#121417");
  const bodyG = useMemo(() => loft(BODY, 44, 3.2), []);
  const cutG = useMemo(() => loft(BODY.filter((s) => s[0] <= 5.3 && s[0] >= -4.9), 44, 3.2, 0, 1, Math.PI * 0.3, Math.PI * 1.7), []);
  const noseG = useMemo(() => loft(BODY.filter((s) => s[0] >= 5.3), 44, 3.2), []);
  const tailG = useMemo(() => loft(BODY.filter((s) => s[0] <= -4.9), 44, 3.2), []);
  const cutM = mat("clay", OSP.colors.skin, { side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3 });
  const glazeG = useMemo(() => loft(BODY.filter((s) => s[0] > 5.6 && s[0] < 8.2), 40, 3.2, 0, 1.012, Math.PI * 0.1, Math.PI * 0.9), []);
  const chinG = useMemo(() => [[1.62, 1.74], [1.26, 1.38]].map(([a, b]) => loft(BODY.filter((s) => s[0] > 6.3 && s[0] < 8.0), 40, 3.2, 0, 1.012, Math.PI * a!, Math.PI * b!)), []);
  const seamG = useMemo(() => [5.6, 3.3, -2.9, -4.9].map((x) => {
    const i = BODY.findIndex((s) => s[0] < x);
    const a = BODY[i - 1]!, b = BODY[i]!;
    const t = (a[0] - x) / (a[0] - b[0]);
    const w = a[1] + (b[1] - a[1]) * t, h = a[2] + (b[2] - a[2]) * t, y = a[3] + (b[3] - a[3]) * t;
    return loft([[x + 0.02, w, h, y], [x - 0.02, w, h, y]], 44, 3.2, 0, 1.006);
  }), []);
  const sponG = useMemo(() => ([1, -1] as const).map((sd) => loft(SPONSON, 28, 2.6, sd * 1.22)), []);
  const podG = useMemo(() => loft([...POD].reverse(), 36, 2.4), []);
  const N = 6;
  const slices = useMemo(() => {
    const out: { g: THREE.BufferGeometry; z: number }[] = [];
    for (const sd of [1, -1]) for (let i = 0; i < N; i++) {
      const z0 = (sd * SEMI * i) / N, z1 = (sd * SEMI * (i + 1)) / N;
      out.push({ g: wingSlice(z0, z1), z: (z0 + z1) / 2 });
    }
    return out;
  }, []);
  const finG = useMemo(() => plate(finShape(), 0.16, 0.03), []);
  const seeAt = (z: number) => c01(typeof wingSee === "function" ? wingSee(z) : wingSee);
  const wingSolid = wingLit > 0.04 ? lamp("#8fd8ff", wingLit * 0.55) : skinSolid;
  const anyWingSee = slices.some((s) => seeAt(s.z) > 0.05);
  const showShaft = shaft || anyWingSee || podSee > 0.3;
  const gearK = c01(gear);
  const nRiders = Math.round(c01(riders) * 24);
  const cabinM = mat("clay", "#3b3f42", { roughness: 0.95 });
  const seatM = mat("clay", OSP.colors.seat, { roughness: 0.9, emissive: "#ffb070", emissiveIntensity: q(cabinLit * 0.25) });
  const shaftM = shaftLit > 0.04 ? lamp(OSP.colors.shaft, shaftLit) : steel("#3d4248");
  const boxM = boxLit > 0.04 ? lamp(OSP.colors.engine, boxLit) : steel("#7b828a");
  const interior = xr || cut > 0.05;

  // the cross-shaft: straight runs root → tip each side, couplings and hanger bearings every ~1.6 m
  const shaftRunSide = (sd: 1 | -1) => {
    const a: V3 = [OSP.shaftX(0.35), OSP.shaftY, sd * 0.35];
    const b: V3 = [OSP.shaftX(6.7), OSP.shaftY, sd * 6.7];
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
    const mid: V3 = [(a[0] + b[0]) / 2, OSP.shaftY, (a[2] + b[2]) / 2];
    // the lit run: from the right tip (u = 0) inboard and on across to the left tip (u = 1)
    const runIn = sd === 1 ? c01(shaftRun * 2) : c01(shaftRun * 2 - 1);
    return (
      <group key={`sh${sd}`} position={mid} rotation-y={yaw}>
        <group rotation-x={Math.PI / 2}>
          <group rotation-y={spin}>
            <mesh material={shaftM} castShadow><cylinderGeometry args={[0.085, 0.085, len, 18]} /></mesh>
            {/* a painted stripe so the turning reads */}
            <mesh position={[0.086, 0, 0]} material={mat("glossy", "#f3c623")}><boxGeometry args={[0.02, len * 0.98, 0.05]} /></mesh>
            {Array.from({ length: 4 }, (_, i) => (
              <group key={i} position={[0, -len / 2 + (len * (i + 0.5)) / 4, 0]}>
                <mesh material={steel("#a7aeb6")}><cylinderGeometry args={[0.16, 0.16, 0.08, 20]} /></mesh>
                {Array.from({ length: 6 }, (_, j) => (
                  <mesh key={j} position={[Math.cos((j * Math.PI) / 3) * 0.12, 0.05, Math.sin((j * Math.PI) / 3) * 0.12]} material={steel("#d8dde2")}><cylinderGeometry args={[0.018, 0.018, 0.05, 6]} /></mesh>
                ))}
              </group>
            ))}
          </group>
          {/* hanger bearings bolted to the spar (they don't turn) */}
          {Array.from({ length: 3 }, (_, i) => (
            <group key={`hb${i}`} position={[0, -len / 2 + (len * (i + 1)) / 4, 0]}>
              <mesh rotation-x={Math.PI / 2} material={steel("#5c636b")}><torusGeometry args={[0.13, 0.04, 8, 20]} /></mesh>
              <mesh position={[0.22, 0, 0]} material={steel("#5c636b")}><boxGeometry args={[0.3, 0.06, 0.16]} /></mesh>
            </group>
          ))}
          {/* the glow running along */}
          {runIn > 0.02 && (
            <mesh position={[0, sd === 1 ? len / 2 - (len * runIn) / 2 : -len / 2 + (len * runIn) / 2, 0]} material={glow(OSP.colors.shaft, 0.9)}>
              <cylinderGeometry args={[0.12, 0.12, len * runIn, 14]} />
            </mesh>
          )}
          {runIn > 0.02 && runIn < 0.99 && (
            <mesh position={[0, sd === 1 ? len / 2 - len * runIn : -len / 2 + len * runIn, 0]} material={glow("#eaffff", 1)}><sphereGeometry args={[0.2, 14, 10]} /></mesh>
          )}
        </group>
      </group>
    );
  };

  const nacelle = (sd: 1 | -1) => {
    const t = sd === 1 ? tR : tL;
    const p = OSP.pivot;
    const eng = sd === 1 ? engR : engL;
    const podX = podSee > 0.05;
    const podM = podX ? xrayM(podSee) : skinSolid;
    const hot = eng > 0.05 ? mat("white", OSP.colors.hot, { emissive: OSP.colors.hot, emissiveIntensity: q(eng) * 2.2, roughness: 1 }) : black;
    return (
      <group key={`pod${sd}`} position={[p[0], p[1], sd * p[2]]}>
        {/* the fixed wingtip fairing round the conversion bearing */}
        <mesh rotation-x={Math.PI / 2} position={[0, 0, -sd * 0.62]} material={dark} {...sh}><cylinderGeometry args={[0.42, 0.42, 0.2, 28]} /></mesh>
        <group rotation-z={t * DEG}>
          <group scale={[1, 1, sd]}>
            <mesh geometry={podG} material={podM} {...sh} />
            {!podX && [-1.0, 1.3].map((x) => <mesh key={x} geometry={podSeam(x)} material={dark} />)}
            {/* the engine intake: a scoop under the front (in plane mode), with its dark mouth and screen */}
            <group position={[2.0, -0.72, 0.18]}>
              <mesh scale={[1.0, 0.34, 0.5]} material={podM} {...sh}><sphereGeometry args={[0.6, 20, 12]} /></mesh>
              <mesh position={[0.5, -0.02, 0]} rotation-y={Math.PI / 2} scale={[0.85, 0.42, 1]} material={black}><circleGeometry args={[0.32, 20]} /></mesh>
            </group>
            {/* the exhaust at the back (IR suppressor), glowing with the engine's power */}
            <group position={[-2.4, 0.05, 0.12]}>
              <mesh rotation-z={Math.PI / 2} material={steel("#4b4f55")} {...sh}><cylinderGeometry args={[0.36, 0.42, 0.3, 24, 1, true]} /></mesh>
              <mesh position={[-0.14, 0, 0]} rotation-y={-Math.PI / 2} material={hot}><circleGeometry args={[0.33, 24]} /></mesh>
              {eng > 0.05 && (
                <mesh position={[-0.55, 0, 0]} rotation-z={Math.PI / 2}>
                  <cylinderGeometry args={[0.55, 0.3, 0.8, 20, 1, true]} />
                  <meshBasicMaterial color="#ffd2a8" transparent opacity={q(eng) * 0.18} depthWrite={false} side={2} toneMapped={false} />
                </mesh>
              )}
            </group>
            {/* a nav light on the outboard side */}
            <mesh position={[0.4, 0.2, 0.73]} material={glow(sd === 1 ? "#3cff7a" : "#ff3c3c", 1)}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
            {/* inside: the engine, the proprotor gearbox, the tilt-axis gearbox at the pivot */}
            {podX && (
              <group>
                <mesh position={[-1.1, 0.0, 0]} rotation-z={Math.PI / 2} material={eng > 0.05 ? lamp(OSP.colors.engine, eng * 0.6) : steel("#2f3337")}><cylinderGeometry args={[0.42, 0.5, 2.2, 28]} /></mesh>
                <mesh position={[2.25, 0, 0]} material={boxM}><BevelGeometry args={[0.9, 0.95, 0.95]} radius={0.12} /></mesh>
                <mesh position={[0.9, 0, 0]} rotation-z={Math.PI / 2} material={steel("#9aa1a9")}><cylinderGeometry args={[0.09, 0.09, 2.1, 12]} /></mesh>
              </group>
            )}
            {(podX || showShaft) && <mesh position={[0, 0, -0.35]} material={boxM}><BevelGeometry args={[0.75, 0.75, 0.6]} radius={0.1} /></mesh>}
            <group position={[OSP.hub, 0, 0]}>
              <Proprotor psi={sd === 1 ? pR : pL} blur={sd === 1 ? blurR : blurL} lit={sd === 1 ? ringR : ringL} color={ringColor} R={OSP.R} dir={sd} />
            </group>
          </group>
        </group>
      </group>
    );
  };

  return (
    <group scale={k}>
      {/* fuselage, panel seams, cockpit glazing with its frames, chin windows, radome, refuelling probe */}
      <mesh geometry={cut > 0.05 ? cutG : bodyG} material={cut > 0.05 ? cutM : skin} {...sh} />
      {cut > 0.05 && (
        <group>
          {/* the uncut nose and tail beyond the cutaway */}
          <mesh geometry={noseG} material={skin} {...sh} />
          <mesh geometry={tailG} material={skin} {...sh} />
        </group>
      )}
      {!xr && seamG.map((g, i) => <mesh key={`seam${i}`} geometry={g} material={dark} />)}
      <mesh geometry={glazeG} material={mat("glossy", "#16212b", { roughness: 0.08, metalness: 0.3 })} />
      {chinG.map((g, i) => <mesh key={`chin${i}`} geometry={g} material={mat("glossy", "#16212b", { roughness: 0.08, metalness: 0.3 })} />)}
      {[0.1, 0.3, 0.5, 0.7, 0.9].map((a) => <Strut key={`mul${a}`} a={onBody(6.4, a * Math.PI, 1.02)} b={onBody(7.95, a * Math.PI, 1.02)} r={0.035} material={dark} />)}
      {[6.4, 7.3].map((x) => <mesh key={`fr${x}`} geometry={frameRing(x)} material={dark} />)}
      <mesh position={[8.45, 1.8, 0]} rotation-z={-Math.PI / 2} material={paintedMetal(OSP.colors.radome)} {...sh}><coneGeometry args={[0.32, 0.4, 24]} /></mesh>
      <group position={[7.6, 2.55, 0.72]}>
        <mesh position={[0.9, 0, 0]} rotation-z={Math.PI / 2 - 0.04} material={paintedMetal("#5a6167")} castShadow><cylinderGeometry args={[0.06, 0.08, 2.4, 10]} /></mesh>
        <mesh position={[2.12, 0.05, 0]} rotation-z={-Math.PI / 2} material={chrome()}><coneGeometry args={[0.1, 0.2, 12]} /></mesh>
      </group>
      {/* cabin windows and the crew door on the right */}
      {!xr && ([1, -1] as const).map((sd) => [-2.6, -0.6, 1.4, 3.0].map((x) => (
        <mesh key={`win${sd}${x}`} position={[x, 2.45, sd * 1.165]} rotation-y={sd === 1 ? 0 : Math.PI} material={mat("glossy", "#1a2630", { roughness: 0.1 })}><BevelGeometry args={[0.34, 0.36, 0.03]} radius={0.06} /></mesh>
      )))}
      {!xr && <mesh position={[4.35, 1.9, 1.17]} material={dark}><boxGeometry args={[1.0, 1.55, 0.02]} /></mesh>}
      {!xr && <mesh position={[4.35, 1.9, 1.185]} material={skinSolid}><boxGeometry args={[0.92, 1.47, 0.02]} /></mesh>}
      {/* the rear ramp's hinge line and edges under the upswept tail */}
      {!xr && [[-4.95, 0, 1.9], [-6.3, 0, 1.4]].map(([x, , w], i) => <mesh key={`rp${i}`} position={[x!, i ? 2.0 : 1.2, 0]} rotation-z={0.42} material={dark}><boxGeometry args={[0.04, 0.04, w!]} /></mesh>)}
      {/* the sponsons and the gear */}
      {sponG.map((g, i) => <mesh key={`sp${i}`} geometry={g} material={skin} {...sh} />)}
      {gearK > 0.05 && ([1, -1] as const).map((sd) => (
        <group key={`mg${sd}`} position={[-0.4, (1 - gearK) * 0.95, sd * 1.4]}>
          <mesh position={[0, 0.85, 0]} material={chrome()}><cylinderGeometry args={[0.07, 0.07, 0.7, 10]} /></mesh>
          <Wheel r={0.42} w={0.26} at={[0, 0.42, sd * 0.16]} />
          <Wheel r={0.42} w={0.26} at={[0, 0.42, -sd * 0.16]} />
        </group>
      ))}
      {gearK > 0.05 && (
        <group position={[5.75, (1 - gearK) * 0.6, 0]}>
          <mesh position={[0, 0.62, 0]} material={chrome()}><cylinderGeometry args={[0.055, 0.055, 0.6, 10]} /></mesh>
          <Wheel r={0.3} w={0.18} at={[0, 0.3, 0.13]} />
          <Wheel r={0.3} w={0.18} at={[0, 0.3, -0.13]} />
        </group>
      )}
      {/* the cabin inside: floor, seats along both walls, riders, a warm light */}
      {interior && (
        <group>
          <mesh position={[-0.3, OSP.cabin.floor, 0]} material={cabinM} receiveShadow><BevelGeometry args={[7.6, 0.08, 2.0]} radius={0.02} /></mesh>
          {Array.from({ length: 24 }, (_, i) => {
            const sd = i % 2 === 0 ? 1 : -1;
            const n = Math.floor(i / 2);
            const x = OSP.cabin.x1 - 0.3 - n * 0.6;
            return (
              <group key={`seat${i}`} position={[x, OSP.cabin.floor + 0.04, sd * 0.88]}>
                <mesh position={[0, 0.42, 0]} material={seatM}><BevelGeometry args={[0.5, 0.06, 0.42]} radius={0.02} /></mesh>
                <mesh position={[0, 0.85, sd * 0.2]} material={seatM}><BevelGeometry args={[0.5, 0.7, 0.05]} radius={0.02} /></mesh>
                <mesh position={[0, 0.2, -sd * 0.18]} material={steel("#8a9098")}><cylinderGeometry args={[0.02, 0.02, 0.42, 6]} /></mesh>
                {i < nRiders && <Rider at={[0, 0.0, sd * 0.05]} face={sd === 1 ? -1 : 1} lit={cabinLit} />}
              </group>
            );
          })}
          {cabinLit > 0.04 && <pointLight position={[0, 2.6, 0]} intensity={18 * q(cabinLit)} distance={9} color="#ffd3a0" />}
          {cabinLit > 0.04 && [-2.5, 0, 2.5].map((x) => <mesh key={`cl${x}`} position={[x, 3.15, 0]} material={glow("#ffe2b8", 0.9)}><boxGeometry args={[0.8, 0.04, 0.12]} /></mesh>)}
        </group>
      )}
      {/* the wing on top: a fairing, the swept slices (x-ray where asked), flaperon lines */}
      <mesh position={[0.1, 3.38, 0]} scale={[3.2, 0.28, 1.1]} material={skinSolid} {...sh}><sphereGeometry args={[1, 28, 14]} /></mesh>
      {slices.map(({ g, z }, i) => {
        if (!kept(z)) return null;
        const s = seeAt(z);
        return <mesh key={`ws${i}`} geometry={g} material={s > 0.05 ? xrayM(s) : wingSolid} {...sh} />;
      })}
      {([1, -1] as const).map((sd) => [[1.0, 3.0], [3.4, 6.1]].map(([z0, z1], i) => {
        const zm = (z0! + z1!) / 2;
        if (seeAt(sd * zm) > 0.3 || !kept(sd * zm)) return null;
        return (
          <group key={`fl${sd}${i}`} position={[leAt(zm) - CHORD * 0.97, OSP.wingY + 0.02, sd * zm]} rotation-y={sd * SWEEP} rotation-z={-flap * 0.5}>
            <mesh position={[-0.0, 0, 0]} material={dark}><boxGeometry args={[0.04, 0.05, z1! - z0!]} /></mesh>
          </group>
        );
      }))}
      {/* the cross-shaft and the mid-wing gearbox */}
      {showShaft && (
        <group>
          {cutAt === undefined && shaftRunSide(1)}
          {shaftRunSide(-1)}
          <mesh position={[OSP.shaftX(0), OSP.shaftY, 0]} material={boxM}><BevelGeometry args={[0.7, 0.42, 0.62]} radius={0.08} /></mesh>
        </group>
      )}
      {/* the two nacelles */}
      {cutAt === undefined && nacelle(1)}
      {nacelle(-1)}
      {/* the H-tail: tailplane on top of the upswept rear, twin fins with rudders at its ends */}
      <mesh position={[OSP.tailX, OSP.tailY, 0]} material={skinSolid} {...sh}><BevelGeometry args={[1.5, 0.16, OSP.finZ * 2]} radius={0.06} /></mesh>
      <mesh position={[OSP.tailX - 0.62, OSP.tailY, 0]} material={dark}><boxGeometry args={[0.04, 0.17, OSP.finZ * 2 - 0.4]} /></mesh>
      {[1, -1].map((sd) => (
        <group key={`fin${sd}`} position={[OSP.tailX, OSP.tailY, sd * OSP.finZ]}>
          <mesh geometry={finG} material={skinSolid} {...sh} />
          <mesh position={[-1.08, 0.55, 0]} rotation-z={-0.13} material={dark}><boxGeometry args={[0.04, 2.3, 0.17]} /></mesh>
          <mesh position={[-0.75, 1.86, 0]} material={glow("#fff6e8", 0.8)}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
        </group>
      ))}
    </group>
  );
};

const seamCache = new Map<number, THREE.BufferGeometry>();
/** A thin seam ring round the nacelle at local x (cached). */
function podSeam(x: number): THREE.BufferGeometry {
  let g = seamCache.get(x);
  if (!g) {
    const i = POD.findIndex((s) => s[0] > x);
    const a = POD[i - 1]!, b = POD[i]!;
    const t = (x - a[0]) / (b[0] - a[0]);
    const w = a[1] + (b[1] - a[1]) * t, h = a[2] + (b[2] - a[2]) * t, y = a[3] + (b[3] - a[3]) * t;
    g = loft([[x + 0.02, w, h, y], [x - 0.02, w, h, y]], 36, 2.4, 0, 1.01);
    seamCache.set(x, g);
  }
  return g;
}

// ---- places ---------------------------------------------------------------------------------------------------------

/** The dunes' height at world (x, z) of a DesertRun. */
const dune = (x: number, z: number) => 0.9 * Math.sin(x * 0.07 + z * 0.03) + 0.5 * Math.sin(z * 0.11 - x * 0.05) + 0.22 * Math.sin((x - z) * 0.33);

/** Endless desert for flight shots, its surface at y = 0 of the group: sand dunes, rocks and scrub that scroll back
 * along -x as `travel` (metres flown) grows, far mesas that stay put. Move the group down to fly higher. */
export const DesertRun: React.FC<{ travel: number; f?: number; rocks?: number; outcrops?: number; seed?: string; sand?: string }> = ({ travel, rocks = 320, outcrops = 14, seed = "run", sand = "#cf9f68" }) => {
  const L = 240;
  const sandM = useMemo(() => new THREE.MeshStandardMaterial({ color: sand, roughness: 0.97 }), [sand]);
  const sandG = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1000, 1000, 200, 200);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, dune(pos.getX(i), -pos.getY(i)));
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);
  const rockM = mat("clay", "#9c6a43", { sheen: 0, roughness: 0.95 });
  const rock2 = mat("clay", "#7d5438", { sheen: 0, roughness: 0.95 });
  const scrub = mat("clay", "#6f7a3c", { sheen: 0 });
  return (
    <group>
      <mesh geometry={sandG} rotation-x={-Math.PI / 2} material={sandM} receiveShadow />
      {Array.from({ length: rocks }, (_, i) => {
        const x0 = rnd(seed, i) * L, z = (rnd(seed, i + 500) - 0.5) * 160;
        const x = ((((x0 - travel) % L) + L) % L) - L / 2;
        const s = 0.4 + rnd(seed, i + 900) * 2.2;
        return i % 3 === 0
          ? <mesh key={i} position={[x, dune(x, z) + s * 0.3, z]} scale={[s * 1.3, s * 0.7, s * 1.3]} material={scrub} castShadow><icosahedronGeometry args={[0.8, 1]} /></mesh>
          : <mesh key={i} position={[x, dune(x, z) + s * 0.2, z]} scale={[s, s * 0.6, s * 0.8]} rotation-y={i} material={i % 2 ? rockM : rock2} castShadow><dodecahedronGeometry args={[0.7, 0]} /></mesh>;
      })}
      {/* rock outcrops and small buttes that scroll past (they give the ground scale and speed) */}
      {Array.from({ length: outcrops }, (_, i) => {
        const x0 = rnd(seed + "o", i) * L, z = (rnd(seed + "o", i + 50) - 0.5) * 220;
        const x = ((((x0 - travel) % L) + L) % L) - L / 2;
        const w = 4 + rnd(seed + "o", i + 90) * 9, h = 2 + rnd(seed + "o", i + 130) * 7;
        return (
          <group key={`o${i}`} position={[x, dune(x, z) - 0.3, z]} rotation-y={i * 1.7}>
            <mesh position={[0, h / 2, 0]} material={i % 2 ? rockM : rock2} castShadow receiveShadow><cylinderGeometry args={[w * 0.4, w * 0.55, h, 7]} /></mesh>
            <mesh position={[w * 0.5, h * 0.25, w * 0.2]} material={rock2} castShadow><dodecahedronGeometry args={[w * 0.3, 0]} /></mesh>
          </group>
        );
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const a = -1.4 + i * 0.3 + rnd("mesaR", i) * 0.15, d = 150 + rnd("mesaR", i + 9) * 50;
        const w = 18 + rnd("mesaR", i + 18) * 26, h = 10 + rnd("mesaR", i + 27) * 16;
        return (
          <group key={`m${i}`} position={[Math.cos(a) * d, 0, Math.sin(a) * d]}>
            <mesh position={[0, h / 2, 0]} material={i % 2 ? rockM : rock2}><cylinderGeometry args={[w * 0.42, w * 0.55, h, 7]} /></mesh>
            <mesh position={[0, h + 0.4, 0]} material={rock2}><cylinderGeometry args={[w * 0.44, w * 0.44, 0.8, 7]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** An x-ray outline of a conventional helicopter (one main rotor, a tail boom and a tail rotor, skids), nose +x, its
 * skids on y = 0, about `L` long; `k` 0..1 fades it, `psi` turns the rotor. */
export const GhostHeli: React.FC<{ k: number; L?: number; psi?: number; color?: string }> = ({ k, L = 15, psi = 0, color = "#bfe6ff" }) => {
  const kq = q(k);
  const body = useMemo(() => loft([[0.5, 0.05, 0.05, 0.62], [0.47, 0.16, 0.2, 0.6], [0.38, 0.22, 0.27, 0.62], [0.15, 0.24, 0.29, 0.62], [-0.05, 0.18, 0.22, 0.66], [-0.15, 0.06, 0.08, 0.72], [-0.5, 0.04, 0.05, 0.74]].map(([x, w, h, y]) => [x! * L, w! * L, h! * L, y! * L * 0.35] as St), 28, 2.2), [L]);
  if (kq <= 0) return null;
  const m = xray(color, Math.round((0.3 + 0.7 * kq) * 10) / 10);
  const R = L * 0.38;
  return (
    <group>
      <mesh geometry={body} material={m} />
      <group position={[0.08 * L, L * 0.35 * 0.62 + 0.18 * L, 0]} rotation-y={psi}>
        {[0, 1, 2, 3].map((i) => <mesh key={i} rotation-y={(i * Math.PI) / 2} position={[0, 0, 0]} material={m}><boxGeometry args={[R * 2, 0.06, 0.35]} /></mesh>)}
        <mesh rotation-x={-Math.PI / 2} material={m}><ringGeometry args={[R - 0.1, R, 64]} /></mesh>
      </group>
      <group position={[-0.5 * L, L * 0.26 + 0.4, 0.2]} rotation-z={psi * 2}>
        {[0, 1].map((i) => <mesh key={i} rotation-z={(i * Math.PI) / 2} material={m}><boxGeometry args={[L * 0.12, 0.12, 0.04]} /></mesh>)}
      </group>
      {[1, -1].map((sd) => <mesh key={sd} position={[0.1 * L, 0.05, sd * 0.1 * L]} rotation-z={Math.PI / 2} material={m}><cylinderGeometry args={[0.06, 0.06, 0.45 * L, 8]} /></mesh>)}
    </group>
  );
};
