// Tomcat (2026-12-26, for v-20261226-22, how the F-14 Tomcat's swing wings sweep themselves): a Grumman F-14-shaped
// two-seat Navy fighter in metres (19.1 m long), nose toward +x, the wing plane on y = 0, span along z (+z is the right
// wing). Its layout follows public drawings: a wide flat "pancake" body between two widely spaced engine nacelles with
// raked rectangular intakes; the fixed wing glove along the body's sides, ending forward in a sharp tip by the cockpit,
// made of an upper and a lower skin with the slot between them; the outer wing panels pivoting on pins at the glove's
// outer edge and sliding into that slot as they sweep, from 20 degrees (span about 19.5 m) to 68 (about 11.6 m) and 75
// (oversweep, on deck); a central wing box carrying both pivots; one sweep actuator per wing between the box and the
// wing's root horn, the two tied by a hollow crossover shaft through the box that keeps them in step; the Central Air
// Data Computer behind the rear seat; twin outward-canted fins, all-moving stabilators on tail booms, ventral fins, two
// afterburning nozzles, the bubble canopy with two seats, the tailhook and the landing gear.
//   `Tomcat`         the jet (props below)
//   `SweepActuator`  one sweep actuator on its own along +x (base eye at x = 0), `ext` 0..1, `lit`
//   `SweepDial`      a protractor arc drawn on a surface round a pivot (alias `Protractor3D`), `from` / `to` / `k`
//   `SpanTape`       a glowing tape strung between two wingtip points, with end clips
//   `TOMCAT`         shared layout (pivots, actuator anchors, ground height); `tomcatPoint(name, sweep, opts)` named
//                    points for cameras and labels; `tomcatSpan(sweep)` tip-to-tip distance (geometry only)
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. An illustration.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, chrome, glass, paintedMetal, plastic, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const DEG = Math.PI / 180;

/** A lit part that keeps its colour in daylight (below the bloom threshold). */
const lamp = (color: string, k: number) => mat("glossy", color, { emissive: color, emissiveIntensity: q(0.3 + 0.7 * c01(k)) * 1.1, roughness: 0.3 });

// ---- layout ---------------------------------------------------------------------------------------------------------

const PX = -1.4, PZ = 2.65;
/** where the wing's root horn sits on the panel, in panel coords (u outward from the pivot, v forward) */
const HORN: [number, number] = [0.2, 0.45];
/** the actuator's base eye on the crossover gearbox (right side; the left mirrors z) */
const ANCHOR: V3 = [-0.55, 0, 1.25];
/** the crossover shaft's x inside the wing box */
const SHAFT_X = -1.0;

export const TOMCAT = {
  L: 19.1, noseX: 9.55, tailX: -9.55,
  /** sweep limits in degrees: fully spread, fully swept in flight, oversweep for the deck */
  sweepMin: 20, sweepMax: 68, sweepOver: 75,
  /** the right pivot (the left is z mirrored) */
  pivot: [PX, 0, PZ] as V3,
  /** the right actuator's base eye on the crossover gearbox */
  anchor: ANCHOR,
  shaftX: SHAFT_X,
  /** the wing box spans x box[0]..box[1] at the centre (its front edge swept back to boxFrontTip at z ±boxZ) */
  box: [-2.25, -0.85] as [number, number], boxZ: 2.3, boxFrontTip: -1.35,
  nacZ: 1.45, nacY: -0.72,
  /** the wheels' bottoms with the gear down */
  groundY: -2.25,
  cockpit: [4.95, 1.0, 0] as V3,
  cadc: [3.55, 0.86, 0] as V3,
  /** the panel's tip chord centre in panel coords (u, v) and its outermost point */
  tip: [7.3, -0.2] as [number, number], tipOut: [7.32, 0.45] as [number, number],
  colors: { skin: "#7d868e", under: "#959ca3", dark: "#5f676e", radome: "#6c747b", act: "#ffb340", pivot: "#38e1ff", box: "#c77dff", cadc: "#5dffa0", shaft: "#ffe066", tape: "#38e1ff", flame: "#ff8a2a" },
} as const;

const clampSweep = (s: number) => Math.min(TOMCAT.sweepOver, Math.max(TOMCAT.sweepMin, s));

/** A point on a wing panel (panel coords u, v, height y) in the jet's frame, for a side (+1 right) and sweep (deg). */
function wingPoint(side: 1 | -1, sweep: number, u: number, v: number, y = 0): V3 {
  const a = clampSweep(sweep) * DEG;
  const c = Math.cos(a), s = Math.sin(a);
  return [PX + v * c - u * s, y, side * (PZ + u * c + v * s)];
}

/** The tip-to-tip distance (m) at a sweep, from the panel's outermost point: geometry only, never typed on screen. */
export function tomcatSpan(sweep: number): number {
  return 2 * Math.abs(wingPoint(1, sweep, TOMCAT.tipOut[0], TOMCAT.tipOut[1])[2]);
}

export type TomcatPointName = "nose" | "cockpit" | "cadc" | "glove" | "gloveL" | "pivotL" | "pivotR" | "actuatorL" | "actuatorR"
  | "tipL" | "tipR" | "tail" | "nozzles" | "shaft" | "box" | "hook" | "canopy" | "intakeR" | "stabR" | "centre";
export type TomcatPointOpts = { sweepL?: number; sweepR?: number; roll?: number };

/** Named points in the jet's frame (before `roll` unless given in opts) for cameras, labels and focus. */
export function tomcatPoint(name: TomcatPointName, sweep = 20, opts: TomcatPointOpts = {}): V3 {
  const sL = opts.sweepL ?? sweep, sR = opts.sweepR ?? sweep;
  const act = (side: 1 | -1): V3 => {
    const h = wingPoint(side, side > 0 ? sR : sL, HORN[0], HORN[1]);
    const a: V3 = [ANCHOR[0], 0, side * ANCHOR[2]];
    return [(a[0] + h[0]) / 2, 0.02, (a[2] + h[2]) / 2];
  };
  let p: V3;
  switch (name) {
    case "nose": p = [9.55, 0.03, 0]; break;
    case "cockpit": p = TOMCAT.cockpit; break;
    case "cadc": p = TOMCAT.cadc; break;
    case "glove": p = [1.0, 0.22, 1.9]; break;
    case "gloveL": p = [1.0, 0.22, -1.9]; break;
    case "pivotR": p = [PX, 0.1, PZ]; break;
    case "pivotL": p = [PX, 0.1, -PZ]; break;
    case "actuatorR": p = act(1); break;
    case "actuatorL": p = act(-1); break;
    case "tipR": p = wingPoint(1, sR, TOMCAT.tip[0], TOMCAT.tip[1], 0.03); break;
    case "tipL": p = wingPoint(-1, sL, TOMCAT.tip[0], TOMCAT.tip[1], 0.03); break;
    case "tail": p = [-7.0, 1.4, 0]; break;
    case "nozzles": p = [-8.95, TOMCAT.nacY, 0]; break;
    case "shaft": p = [SHAFT_X, 0, 0]; break;
    case "box": p = [-1.55, 0, 0]; break;
    case "hook": p = [-8.4, -1.0, 0]; break;
    case "canopy": p = [4.95, 1.15, 0]; break;
    case "intakeR": p = [3.5, TOMCAT.nacY, TOMCAT.nacZ]; break;
    case "stabR": p = [-7.4, -0.6, 3.6]; break;
    case "centre": default: p = [0, 0, 0];
  }
  const r = (opts.roll ?? 0) * DEG;
  if (!r) return p;
  const c = Math.cos(r), s = Math.sin(r);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}

// ---- geometry helpers -------------------------------------------------------------------------------------------------

/** A station: x, width, height, centre height, superellipse exponent (2 round … 5 boxy), rake (x shift per metre up). */
type St = [number, number, number, number, number, number?];

/** A lofted body through superellipse sections, offset `z`; open ends, smooth normals. */
function loft(st: St[], n = 40, z = 0, grow = 1): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  st.forEach(([x, w, h, y, p, rake = 0]) => {
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const cz = Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2) * grow;
      const cy = Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * (h / 2) * grow;
      pos.push(x + rake * cy, y + cy, z + cz);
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

/** The station values at x (linear between stations). */
function section(st: St[], x: number): [number, number, number, number] {
  for (let i = 1; i < st.length; i++) {
    const a = st[i - 1]!, b = st[i]!;
    if ((x <= a[0] && x >= b[0]) || (x >= a[0] && x <= b[0])) {
      const t = (x - a[0]) / (b[0] - a[0] || 1);
      return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t];
    }
  }
  const e = st[st.length - 1]!;
  return [e[1], e[2], e[3], e[4]];
}

/** A point on a loft's section at x, angle a (0 = +z side, π/2 = top). */
function onLoft(st: St[], x: number, a: number, z = 0, lift = 1.004): V3 {
  const [w, h, y, p] = section(st, x);
  const c = Math.cos(a), s = Math.sin(a);
  return [x, y + Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * (h / 2) * lift, z + Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * (w / 2) * lift];
}

/** A flat planform lying in the wing plane: shape (x, y) → world (x, ·, z = shape y), thickness t centred on y = 0. */
function flatExtrude(shape: THREE.Shape, t: number, bevel = 0.02): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -t / 2);
  g.rotateX(Math.PI / 2);
  return g;
}

/** An upright planform (x, y) extruded across z, thickness t centred on z = 0. */
function uprightExtrude(shape: THREE.Shape, t: number, bevel = 0.02): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -t / 2);
  return g;
}

const poly = (pts: [number, number][]) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
};

/** The outer wing panel planform in (x = v forward, y = u outward), pivot at the origin, unswept. */
function panelShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0.6, 0);
  s.lineTo(0.6, 7.1);
  s.quadraticCurveTo(0.6, 7.32, 0.3, 7.32);
  s.lineTo(-0.9, 7.22);
  s.lineTo(-2.1, 1.4);
  s.quadraticCurveTo(-2.0, 0.55, -1.75, 0.3);
  s.quadraticCurveTo(-1.3, -0.35, -0.6, -0.55);
  s.quadraticCurveTo(0.2, -0.62, 0.5, -0.3);
  s.closePath();
  return s;
}
/** The panel's half thickness at span u (root 0.08 m, tapering to the tip). */
const panelHalf = (u: number) => 0.08 * (1 - 0.5 * c01(u / 7.3));

/** The glove planform (x, z) on the right side: the sharp tip by the cockpit, the swept leading edge out to the pivot,
 * the short outer edge (the slot the panel slides through) and the aft part the panel tucks under. */
const GLOVE: [number, number][] = [[4.4, 0.85], [-0.95, 3.55], [-1.35, 3.66], [-1.75, 3.6], [-2.6, 3.2], [-4.2, 2.1], [-4.8, 0.85]];
const gloveShape = () => poly(GLOVE);

// fuselage stations (x, w, h, yc, p)
const FORE: St[] = [
  [9.55, 0.03, 0.03, 0.02, 2], [9.35, 0.34, 0.32, 0.03, 2], [8.9, 0.66, 0.62, 0.05, 2], [8.2, 0.94, 0.88, 0.08, 2.1],
  [7.4, 1.14, 1.08, 0.12, 2.3], [6.5, 1.28, 1.24, 0.17, 2.5], [5.5, 1.38, 1.3, 0.2, 2.7], [4.5, 1.5, 1.25, 0.17, 3],
  [3.5, 1.66, 1.12, 0.12, 3.4], [2.6, 1.76, 0.92, 0.05, 3.8], [1.6, 1.8, 0.76, -0.04, 4],
];
const PANCAKE: St[] = [
  [2.2, 1.8, 0.78, -0.04, 4], [0, 1.84, 0.7, -0.1, 4.5], [-3, 1.84, 0.66, -0.1, 4.5], [-5.5, 1.7, 0.56, -0.12, 4.5],
  [-7.2, 1.4, 0.4, -0.15, 4], [-8.4, 1.0, 0.22, -0.17, 3.5], [-9.35, 0.55, 0.1, -0.18, 3], [-9.55, 0.05, 0.04, -0.18, 2],
];
const SPINE: St[] = [[3.3, 0.5, 0.2, 0.62, 2.4], [2.4, 0.9, 0.5, 0.42, 2.6], [0.5, 0.9, 0.42, 0.3, 2.8], [-2.5, 0.8, 0.34, 0.26, 2.8], [-4.8, 0.5, 0.2, 0.2, 2.6], [-5.6, 0.06, 0.04, 0.16, 2]];
const NAC: St[] = [
  [3.45, 1.05, 1.15, -0.72, 6, 0.28], [2.6, 1.1, 1.2, -0.75, 5], [0, 1.15, 1.2, -0.75, 4.5], [-3, 1.15, 1.15, -0.75, 4],
  [-5.5, 1.1, 1.1, -0.75, 3], [-7.0, 1.0, 1.0, -0.74, 2.2], [-7.6, 0.94, 0.94, -0.72, 2],
];
const DUCT: St[] = [[3.5, 0.86, 0.96, -0.72, 6, 0.28], [2.6, 0.9, 1.0, -0.75, 5], [1.6, 0.86, 0.86, -0.75, 3]];
const FIN = () => poly([[-4.4, 0], [-6.6, 2.85], [-7.55, 2.85], [-8.1, 0.25], [-8.1, 0]]);
const STAB = () => poly([[1.4, 0], [-1.0, 2.95], [-1.75, 2.98], [-1.55, 0.9], [-1.9, 0]]);
const VENTRAL = () => poly([[-5.0, 0], [-6.1, -0.62], [-6.6, -0.62], [-6.5, 0]]);

// ---- small shared parts ---------------------------------------------------------------------------------------------

/** Instanced rivets (small flattened domes) at the given points. */
const Rivets: React.FC<{ pts: V3[]; r?: number; m: THREE.Material }> = ({ pts, r = 0.014, m }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    pts.forEach((p, i) => {
      tmp.position.set(p[0], p[1], p[2]);
      tmp.scale.set(1, 0.45, 1);
      tmp.updateMatrix();
      im.setMatrixAt(i, tmp.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  }, [pts, tmp]);
  if (!pts.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} material={m} frustumCulled={false}>
      <sphereGeometry args={[r, 6, 4]} />
    </instancedMesh>
  );
};

/** A bar of square section between two points (seams, braces, tape). */
const Bar: React.FC<{ a: V3; b: V3; w: number; h?: number; m: THREE.Material; round?: boolean }> = ({ a, b, w, h, m, round = false }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  if (len < 1e-4) return null;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), vb.clone().sub(va).normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5).toArray() as V3;
  return (
    <mesh position={mid} quaternion={quat} material={m}>
      {round ? <cylinderGeometry args={[w / 2, w / 2, len, 10]} /> : <boxGeometry args={[len, h ?? w, w]} />}
    </mesh>
  );
};
const RoundBar: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  if (len < 1e-4) return null;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={va.clone().add(vb).multiplyScalar(0.5).toArray() as V3} quaternion={quat} material={m} {...sh}><cylinderGeometry args={[r, r, len, 12]} /></mesh>;
};

/** One wheel: tyre, hub and axle, axle along z. */
const Wheel: React.FC<{ r: number; w: number; at: V3 }> = ({ r, w, at }) => (
  <group position={at} rotation-x={Math.PI / 2}>
    <mesh material={rubber()} {...sh}><cylinderGeometry args={[r, r, w, 28]} /></mesh>
    <mesh material={brushedAluminium("#b8bec6")}><cylinderGeometry args={[r * 0.58, r * 0.58, w + 0.02, 20]} /></mesh>
    <mesh material={steel("#5d646c")}><cylinderGeometry args={[r * 0.18, r * 0.18, w + 0.06, 10]} /></mesh>
  </group>
);

// ---- the sweep actuator -----------------------------------------------------------------------------------------------

/** The actuator's proportions (metres): eye-to-eye length closed and its stroke, body length, radius. */
export const ACT = { closed: 1.81, stroke: 0.29, body: 1.2, eye: 0.13, r: 0.1, rod: 0.05 } as const;

export type SweepActuatorProps = {
  /** extension 0 closed … 1 fully out */
  ext?: number;
  /** eye-to-eye length in metres (overrides `ext`) */
  len?: number;
  /** glow 0..1 (amber) */
  lit?: number;
  f?: number; hit?: number | number[];
  /** the screw's turn (radians); default follows the extension */
  spin?: number;
  /** hydraulic lines on the body (default true) */
  lines?: boolean;
};

/** One sweep actuator along +x: the base eye (pin along y) at x = 0, the body, the screw/ram and the rod-end eye at
 * its full length. Sized as on the jet; scale the group for a close shot. */
export const SweepActuator: React.FC<SweepActuatorProps> = ({ ext = 0, len, lit = 0, f = 0, hit, spin, lines = true }) => {
  const L = len ?? ACT.closed + ACT.stroke * c01(ext);
  const k = 1 + 0.04 * punch(f, hit);
  const body = ACT.body, e = ACT.eye;
  const x1 = e + body; // body end
  const rodLen = Math.max(0.02, L - e - x1);
  const turn = spin ?? (L - ACT.closed) * 40;
  const bodyM = lit > 0.04 ? lamp(TOMCAT.colors.act, lit) : paintedMetal("#6f7a6a");
  const rodM = lit > 0.04 ? mat("brushed", "#e6d2a8", { emissive: TOMCAT.colors.act, emissiveIntensity: q(lit * 0.5) }) : chrome();
  const bodyG = useMemo(() => {
    const pts = [[0, 0], [0.07, 0], [0.09, 0.04], [ACT.r, 0.09], [ACT.r, body - 0.16], [ACT.r * 1.18, body - 0.13], [ACT.r * 1.18, body - 0.03], [0.07, body]]
      .map(([r, y]) => new THREE.Vector2(r!, y!));
    return new THREE.LatheGeometry(pts, 32);
  }, [body]);
  // thread crests along the exposed rod (instanced rings)
  const n = 16;
  const rings = useMemo(() => Array.from({ length: n }, (_, i) => i), []);
  const ringRef = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const im = ringRef.current;
    if (!im) return;
    rings.forEach((i) => {
      tmp.position.set(x1 + 0.06 + ((rodLen - 0.12) * i) / (n - 1), 0, 0);
      tmp.rotation.set(0, Math.PI / 2, 0);
      tmp.updateMatrix();
      im.setMatrixAt(i, tmp.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  }, [rings, rodLen, x1, tmp]);
  const eyeM = steel("#9aa1a9");
  return (
    <group scale={k}>
      {/* base eye: a lug with its pin (along y) */}
      <mesh rotation-x={0} material={eyeM} {...sh}><cylinderGeometry args={[e * 0.75, e * 0.75, 0.1, 24]} /></mesh>
      <mesh material={steel("#c9ced4")}><cylinderGeometry args={[e * 0.3, e * 0.3, 0.16, 12]} /></mesh>
      <mesh position={[e * 0.75, 0, 0]} material={eyeM}><BevelGeometry args={[e * 0.9, 0.1, 0.12]} /></mesh>
      {/* the body (the screw's housing and its gland) */}
      <mesh geometry={bodyG} position={[e, 0, 0]} rotation-z={-Math.PI / 2} material={bodyM} {...sh} />
      {/* the screw / ram: rod, thread crests, the flat that shows it turning, the gland nut */}
      <group position={[0, 0, 0]} rotation-x={turn}>
        <mesh position={[x1 + rodLen / 2, 0, 0]} rotation-z={-Math.PI / 2} material={rodM} {...sh}><cylinderGeometry args={[ACT.rod, ACT.rod, rodLen + 0.1, 20]} /></mesh>
        <instancedMesh ref={ringRef} args={[undefined, undefined, n]} material={steel("#b5bcc4")} frustumCulled={false}>
          <torusGeometry args={[ACT.rod, 0.008, 6, 18]} />
        </instancedMesh>
        <mesh position={[x1 + rodLen / 2, ACT.rod * 0.92, 0]} material={paintedMetal("#2b2f35")}><boxGeometry args={[rodLen, 0.012, 0.02]} /></mesh>
      </group>
      <mesh position={[x1 + 0.02, 0, 0]} rotation-z={Math.PI / 2} material={steel("#7d848c")}><cylinderGeometry args={[ACT.rod * 1.7, ACT.rod * 1.7, 0.06, 6]} /></mesh>
      {/* rod-end eye */}
      <group position={[L, 0, 0]}>
        <mesh material={eyeM} {...sh}><cylinderGeometry args={[e * 0.65, e * 0.65, 0.08, 24]} /></mesh>
        <mesh material={steel("#c9ced4")}><cylinderGeometry args={[e * 0.28, e * 0.28, 0.14, 12]} /></mesh>
        <mesh position={[-e * 0.6, 0, 0]} material={eyeM}><BevelGeometry args={[e * 0.8, 0.08, 0.1]} /></mesh>
      </group>
      {/* hydraulic ports and lines */}
      {lines && [0.3, body - 0.25].map((x, i) => (
        <group key={i}>
          <mesh position={[e + x, ACT.r + 0.02, 0]} material={brushedAluminium()}><cylinderGeometry args={[0.025, 0.025, 0.06, 10]} /></mesh>
          <RoundBar a={[e + x, ACT.r + 0.05, 0]} b={[e + x - 0.25 + i * 0.5, ACT.r + 0.09, -0.08 - i * 0.04]} r={0.012} m={steel("#c6a46a")} />
        </group>
      ))}
    </group>
  );
};

/** The actuator strung between two points (the base eye at `a`). */
const ActuatorBetween: React.FC<{ a: V3; b: V3; lit: number; spin?: number }> = ({ a, b, lit, spin }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const L = va.distanceTo(vb);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), vb.clone().sub(va).normalize());
  return <group position={a} quaternion={quat}><SweepActuator len={L} lit={lit} spin={spin} lines={false} /></group>;
};

// ---- the jet ----------------------------------------------------------------------------------------------------------

export type TomcatProps = {
  f?: number; hit?: number | number[];
  /** wing sweep in degrees, 20 spread … 68 swept … 75 oversweep; both wings */
  sweep?: number;
  /** optional per-wing overrides (degrees), for wings shown out of step */
  sweepL?: number; sweepR?: number;
  /** bank about the x axis, degrees; positive drops the right (+z) wing */
  roll?: number;
  /** 0 solid, 1 the glove's upper skin and the body's top go x-ray (box, pivots, actuators, shaft show) */
  ghost?: number;
  /** x-ray as dark smoked glass (reads on a daylight deck) instead of the additive glow */
  darkXray?: boolean;
  /** glows 0..1: both actuators, both pivots, the central wing box, the crossover shaft */
  actLit?: number; pivotLit?: number; boxLit?: number; shaftLit?: number;
  /** the crossover shaft's turn (radians); default follows the sweep */
  shaftSpin?: number;
  /** the outer wing panels lit pale blue 0..1 */
  panelLit?: number;
  /** the Central Air Data Computer behind the rear seat glowing 0..1 */
  cadc?: number;
  /** afterburner 0..1 */
  burn?: number;
  /** gear 1 down, 0 up; tailhook 0 stowed, 1 down */
  gear?: number; hook?: number;
  /** stabilator angle, degrees (positive leading edge up) */
  stab?: number;
  /** the crew's helmets in the canopy */
  crew?: boolean;
};

export const Tomcat: React.FC<TomcatProps> = ({
  f = 0, hit, sweep = 20, sweepL, sweepR, roll = 0, ghost = 0, darkXray = false, actLit = 0, pivotLit = 0, boxLit = 0, shaftLit = 0, shaftSpin,
  panelLit = 0, cadc = 0, burn = 0, gear = 1, hook = 0, stab = 0, crew = true,
}) => {
  const k = 1 + 0.015 * punch(f, hit);
  const sL = clampSweep(sweepL ?? sweep), sR = clampSweep(sweepR ?? sweep);
  const C = TOMCAT.colors;
  const skin = paintedMetal(C.skin);
  const under = paintedMetal(C.under);
  const dark = paintedMetal(C.dark);
  const seamM = paintedMetal("#6a7279");
  const black = mat("blackPlastic", "#15181b");
  const g = q(ghost, 20);
  const xr = g > 0.04;
  const ghostM = xr ? (darkXray ? mat("glass", "#26323a", { opacity: 0.92 - 0.7 * g, transmission: 0, roughness: 0.25 }) : xray("#bcd4ec", 0.35 + 0.65 * (1 - g))) : skin;
  const panelM = panelLit > 0.04 ? lamp("#8fd8ff", panelLit * 0.6) : skin;
  const spin = shaftSpin ?? ((sL + sR) / 2 - 20) * DEG * 14;

  const G = useMemo(() => {
    const fore = loft(FORE, 44);
    const radome = loft(FORE.slice(0, 4), 44, 0, 1.006);
    const pancake = loft(PANCAKE, 44);
    const spine = loft(SPINE, 32);
    const nac = ([1, -1] as const).map((sd) => loft(NAC, 40, sd * TOMCAT.nacZ));
    const duct = ([1, -1] as const).map((sd) => loft(DUCT, 32, sd * TOMCAT.nacZ));
    const seams = [8.15, 6.9, 2.9, 0.6].map((x) => {
      const src = x > 1.7 ? FORE : PANCAKE;
      const [w, h, y, p] = section(src, x);
      return loft([[x + 0.015, w, h, y, p], [x - 0.015, w, h, y, p]], 44, 0, 1.006);
    });
    const nacSeams = [1.2, -2.6, -5.6].map((x) => {
      const [w, h, y, p] = section(NAC, x);
      return ([1, -1] as const).map((sd) => loft([[x + 0.015, w, h, y, p], [x - 0.015, w, h, y, p]], 40, sd * TOMCAT.nacZ, 1.006));
    }).flat();
    const panel = flatExtrude(panelShape(), 0.12, 0.02);
    const pp = panel.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) pp.setY(i, pp.getY(i) * (panelHalf(pp.getZ(i)) / 0.08));
    panel.computeVertexNormals();
    // the glove: a thick upper part (y −0.1..0.215, its leading edge rounded by a deep bevel) and the lower skin under it
    const gloveTop = flatExtrude(gloveShape(), 0.155, 0.08);
    const gloveBot = flatExtrude(gloveShape(), 0.06, 0.035);
    const fin = uprightExtrude(FIN(), 0.1, 0.02);
    const stabG = flatExtrude(STAB(), 0.08, 0.02);
    const ventral = uprightExtrude(VENTRAL(), 0.06, 0.015);
    const bz = TOMCAT.boxZ, bf = TOMCAT.box[1], bt = TOMCAT.boxFrontTip, bb = TOMCAT.box[0];
    const boxG = flatExtrude(poly([[bt, -bz], [bf, -1.0], [bf, 1.0], [bt, bz], [bb, bz], [bb, -bz]]), 0.17, 0.015);
    const nozzle = new THREE.LatheGeometry([[0.5, 0], [0.49, -0.3], [0.45, -0.8], [0.42, -1.3], [0.4, -1.32]].map(([r, y]) => new THREE.Vector2(r!, y!)), 32);
    return { fore, radome, pancake, spine, nac, duct, seams, nacSeams, panel, gloveTop, gloveBot, fin, stabG, ventral, boxG, nozzle };
  }, []);

  // rivets: rows round two fuselage frames, along each glove's leading edge (upper skin), and on the panel's spars
  const bodyRivets = useMemo(() => {
    const pts: V3[] = [];
    [6.9, 2.9].forEach((x) => { for (let j = 0; j < 30; j++) { const a = (j / 30) * Math.PI * 2; if (Math.sin(a) > -0.3) pts.push(onLoft(FORE, x - 0.06, a)); } });
    ([1, -1] as const).forEach((sd) => {
      const [a, b] = [GLOVE[0]!, GLOVE[1]!];
      for (let i = 1; i < 26; i++) { const t = i / 26; pts.push([a[0] + (b[0] - a[0]) * t - 0.28, 0.218, sd * (a[1] + (b[1] - a[1]) * t)]); }
      for (let i = 0; i < 14; i++) pts.push([-2.4 - i * 0.16, 0.218, sd * (1.2 + i * 0.012)]);
    });
    return pts;
  }, []);
  const panelRivets = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < 24; i++) { const u = 0.9 + i * 0.26; pts.push([0.25, panelHalf(u) + 0.004, u]); pts.push([-0.55 - u * 0.05, panelHalf(u) + 0.004, u]); }
    return pts;
  }, []);

  const actM = actLit;
  const pivM = pivotLit > 0.04 ? lamp(C.pivot, pivotLit) : steel("#a8b0b8");
  const boxM = boxLit > 0.04 ? lamp(C.box, boxLit * 0.8) : mat("brushed", "#8c8f96");
  // with the skin x-rayed the box itself turns to tinted glass, so the crossover shaft inside it reads
  const boxShell = g > 0.3
    ? mat("glass", boxLit > 0.04 ? C.box : "#9aa0a8", { opacity: 0.42, transmission: 0, roughness: 0.3, emissive: C.box, emissiveIntensity: q(boxLit * 0.6) })
    : boxM;
  const shaftM = shaftLit > 0.04 ? lamp(C.shaft, shaftLit) : steel("#b7bcc2");
  const gearK = c01(gear);
  const fold = (1 - gearK) * (Math.PI / 2);
  const flameL = 1.0 + 4.0 * q(burn, 20);

  const wing = (side: 1 | -1) => {
    const s = side > 0 ? sR : sL;
    return (
      <group key={`wing${side}`} position={[PX, 0, side * PZ]} scale={[1, 1, side]}>
        <group rotation-y={-s * DEG}>
          <mesh geometry={G.panel} material={panelM} {...sh} />
          {/* the slat line along the leading edge, the flap and spoiler seams, the tip light */}
          <Bar a={[0.3, panelHalf(1) + 0.002, 1.0]} b={[0.3, panelHalf(7) + 0.002, 7.0]} w={0.02} h={0.006} m={seamM} />
          <Bar a={[-1.2, panelHalf(1.6) + 0.002, 1.8]} b={[-0.55, panelHalf(6.4) + 0.002, 6.6]} w={0.02} h={0.006} m={seamM} />
          {[2.2, 3.0, 3.8, 4.6].map((u, i) => (
            <mesh key={`sp${i}`} position={[-0.85 + u * 0.04, panelHalf(u) + 0.004, u + 0.35]} rotation-y={0.2} material={dark}><boxGeometry args={[0.32, 0.008, 0.72]} /></mesh>
          ))}
          <mesh position={[0.6, 0, 4]} material={paintedMetal("#9aa2a9")}><BevelGeometry args={[0.05, panelHalf(4) * 1.6, 6.0]} /></mesh>
          <mesh position={[0.05, 0, 7.3]} material={side > 0 ? glow("#3dff7a", 0.9) : glow("#ff3d3d", 0.9)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
          <Rivets pts={panelRivets} m={steel("#7a8189")} />
          {/* the root horn the actuator pulls on, and the lug round the pivot */}
          <mesh position={[HORN[1], 0, HORN[0]]} material={steel("#8f969e")}><cylinderGeometry args={[0.13, 0.13, 0.15, 20]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={steel("#8f969e")}><torusGeometry args={[0.3, 0.05, 10, 28]} /></mesh>
        </group>
        {/* the pivot pin and the box's upper and lower clevis plates round it */}
        <mesh material={pivM} {...sh}><cylinderGeometry args={[0.17, 0.17, 0.26, 24]} /></mesh>
        <mesh position={[0, 0.14, 0]} material={pivM}><cylinderGeometry args={[0.24, 0.24, 0.03, 24]} /></mesh>
        {[0.093, -0.093].map((y) => (
          <mesh key={y} position={[0, y, -0.3]} material={boxM}><BevelGeometry args={[0.95, 0.02, 1.05]} /></mesh>
        ))}
        {pivotLit > 0.04 && <mesh rotation-x={-Math.PI / 2} position={[0, 0.16, 0]} material={glow(C.pivot, 0.4 + 0.5 * q(pivotLit))}><ringGeometry args={[0.32, 0.4, 36]} /></mesh>}
      </group>
    );
  };

  return (
    <group scale={k} rotation-x={roll * DEG}>
      {/* the forward fuselage, its radome, frame seams, the anti-glare panel, the pitot probe */}
      <mesh geometry={G.fore} material={skin} {...sh} />
      <mesh geometry={G.radome} material={paintedMetal(C.radome)} />
      {G.seams.map((sg, i) => <mesh key={`seam${i}`} geometry={sg} material={seamM} />)}
      <mesh position={[7.0, 0.725, 0]} rotation-z={-0.06} material={black}><BevelGeometry args={[1.0, 0.04, 0.5]} /></mesh>
      <mesh position={[9.95, 0.03, 0]} rotation-z={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.012, 0.022, 0.8, 8]} /></mesh>
      <Rivets pts={bodyRivets} m={steel("#737a82")} />
      {/* the pancake between the nacelles and the dorsal spine: x-ray with `ghost` (the wing box sits inside) */}
      <mesh geometry={G.pancake} material={ghostM} {...sh} />
      <mesh geometry={G.spine} material={ghostM} {...sh} />
      {/* the two nacelles, their seams, raked rectangular intake lips, the dark ducts and the engine faces */}
      {G.nac.map((ng, i) => <mesh key={`nac${i}`} geometry={ng} material={under} {...sh} />)}
      {G.nacSeams.map((ng, i) => <mesh key={`ns${i}`} geometry={ng} material={seamM} />)}
      {G.duct.map((dg, i) => <mesh key={`duct${i}`} geometry={dg} material={mat("blackPlastic", "#0c0e11", { side: THREE.DoubleSide })} />)}
      {([1, -1] as const).map((sd) => (
        <group key={`in${sd}`}>
          <IntakeLip at={[3.47, TOMCAT.nacY + 0.02, sd * TOMCAT.nacZ]} />
          <mesh position={[1.62, -0.75, sd * TOMCAT.nacZ]} rotation-y={Math.PI / 2} material={steel("#454b52")}><circleGeometry args={[0.45, 28]} /></mesh>
          <mesh position={[1.7, -0.75, sd * TOMCAT.nacZ]} rotation-z={-Math.PI / 2} material={steel("#6a7178")}><coneGeometry args={[0.14, 0.2, 18]} /></mesh>
          {/* the intake's variable ramp, hinged at the top inside the mouth */}
          <mesh position={[2.9, -0.24, sd * TOMCAT.nacZ]} rotation-z={0.12} material={dark}><BevelGeometry args={[1.0, 0.03, 0.82]} /></mesh>
        </group>
      ))}
      {/* the gloves: the thick upper part (x-ray with `ghost`) and the lower skin;
          the outer panel slides in between them */}
      {([1, -1] as const).map((sd) => (
        <group key={`glove${sd}`} scale={[1, 1, sd]}>
          <mesh geometry={G.gloveTop} position={[0, 0.0575, 0]} material={ghostM} {...sh} />
          <mesh geometry={G.gloveBot} position={[0, -0.165, 0]} material={under} {...sh} />
          {!xr && <Bar a={[2.6, 0.217, 1.25]} b={[-2.4, 0.217, 1.25]} w={0.018} h={0.006} m={seamM} />}
          {!xr && <Bar a={[1.0, 0.217, 1.6]} b={[-1.9, 0.217, 3.0]} w={0.018} h={0.006} m={seamM} />}
        </group>
      ))}
      {/* the outer wing panels on their pivots */}
      {wing(1)}
      {wing(-1)}
      {/* inside: the central wing box, the crossover shaft and its gearboxes, the two sweep actuators */}
      <mesh geometry={G.boxG} material={boxShell} {...sh} />
      {[-2.0, -1.7, -1.4].map((x) => <mesh key={`rib${x}`} position={[x, 0.102, 0]} material={steel("#757b82")}><boxGeometry args={[0.04, 0.008, TOMCAT.boxZ * 2]} /></mesh>)}
      {boxLit > 0.04 && <mesh geometry={G.boxG} scale={[1.01, 1.25, 1.01]} material={xray(C.box, 0.5 + 0.5 * q(boxLit))} />}
      <CrossShaft spin={spin} m={shaftM} lit={shaftLit} />
      {([1, -1] as const).map((sd) => {
        const h = wingPoint(sd, sd > 0 ? sR : sL, HORN[0], HORN[1]);
        return <ActuatorBetween key={`act${sd}`} a={[ANCHOR[0], 0, sd * ANCHOR[2]]} b={h} lit={actM} spin={spin * 0.5} />;
      })}
      {/* the bubble canopy with its frame bows, the two seats, the coamings, the crew, and the CADC behind the rear seat */}
      <group position={[4.95, 0.72, 0]}>
        <mesh scale={[1.7, 0.62, 0.52]} material={glass("#cfe6f5", { opacity: 0.28 })}><sphereGeometry args={[1, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        {[1.25, 0.0, -1.2].map((x, i) => {
          const s = Math.sqrt(Math.max(0.02, 1 - (x / 1.7) ** 2));
          return <mesh key={`bow${i}`} position={[x, 0, 0]} rotation-y={Math.PI / 2} scale={[0.52 * s, 0.62 * s, 1]} material={dark}><torusGeometry args={[1, 0.035, 8, 28, Math.PI]} /></mesh>;
        })}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]} scale={[1.7, 0.52, 1]} material={dark}><ringGeometry args={[0.95, 1.02, 48]} /></mesh>
        {[0.6, -0.65].map((x, i) => (
          <group key={`seat${i}`} position={[x, 0, 0]}>
            <mesh position={[-0.18, 0.18, 0]} material={black}><BevelGeometry args={[0.16, 0.5, 0.36]} radius={0.03} /></mesh>
            <mesh position={[0.08, 0.02, 0]} material={black}><BevelGeometry args={[0.4, 0.12, 0.4]} radius={0.03} /></mesh>
            <mesh position={[0.5, 0.12, 0]} material={black}><BevelGeometry args={[0.16, 0.2, 0.62]} radius={0.03} /></mesh>
            {crew && <mesh position={[-0.02, 0.34, 0]} material={plastic("#e7e2cf", true)}><sphereGeometry args={[0.14, 18, 14]} /></mesh>}
            {crew && <mesh position={[0.09, 0.32, 0]} scale={[0.4, 0.6, 0.9]} material={mat("glossy", "#1b2430", { roughness: 0.1 })}><sphereGeometry args={[0.14, 16, 12]} /></mesh>}
          </group>
        ))}
      </group>
      <Cadc k={cadc} ghost={g} />
      {/* the twin fins, canted outward, each with its rudder seam and a dark tip */}
      {([1, -1] as const).map((sd) => (
        <group key={`fin${sd}`} position={[0, -0.15, sd * 1.4]} rotation-x={sd * 5 * DEG}>
          <mesh geometry={G.fin} material={skin} {...sh} />
          <Bar a={[-7.62, 0.35, 0.073]} b={[-7.15, 2.8, 0.073]} w={0.006} h={0.02} m={seamM} />
          <Bar a={[-7.62, 0.35, -0.073]} b={[-7.15, 2.8, -0.073]} w={0.006} h={0.02} m={seamM} />
          <mesh position={[-7.08, 2.83, 0]} material={black}><BevelGeometry args={[0.95, 0.06, 0.13]} /></mesh>
        </group>
      ))}
      {/* the tail booms, the all-moving stabilators and the ventral fins */}
      {([1, -1] as const).map((sd) => (
        <group key={`tail${sd}`} scale={[1, 1, sd]}>
          <mesh position={[-6.6, -0.6, 2.05]} rotation-z={Math.PI / 2} material={under} {...sh}><capsuleGeometry args={[0.17, 3.2, 8, 16]} /></mesh>
          <group position={[-6.9, -0.6, 2.15]} rotation-z={stab * DEG}>
            <mesh geometry={G.stabG} material={skin} {...sh} />
          </group>
          <group position={[0, -0.74, 2.0]} rotation-x={-0.5}>
            <mesh geometry={G.ventral} material={under} {...sh} />
          </group>
        </group>
      ))}
      {/* the nozzles: a convergent-divergent shell with petals, the dark inside, the flame holder glow, the flame */}
      {([1, -1] as const).map((sd) => (
        <group key={`noz${sd}`} position={[-7.6, TOMCAT.nacY, sd * TOMCAT.nacZ]}>
          <mesh geometry={G.nozzle} rotation-z={Math.PI / 2} material={steel("#6e665e")} {...sh} />
          <mesh geometry={G.nozzle} rotation-z={Math.PI / 2} scale={[0.94, 1, 0.94]} material={mat("blackPlastic", "#121315", { side: THREE.BackSide })} />
          <Petals />
          <mesh position={[-0.9, 0, 0]} rotation-y={Math.PI / 2} material={burn > 0.03 ? glow("#ffb35a", 0.6 + 0.4 * q(burn)) : steel("#3a3d41")}><circleGeometry args={[0.38, 28]} /></mesh>
          {burn > 0.03 && (
            <group>
              <mesh position={[-1.32 - flameL / 2, 0, 0]} rotation-z={Math.PI / 2} material={glow(C.flame, 0.4 + 0.45 * q(burn))}><coneGeometry args={[0.36, flameL, 28, 1, true]} /></mesh>
              <mesh position={[-1.32 - flameL * 0.35, 0, 0]} rotation-z={Math.PI / 2} material={glow("#ffd27a", 0.5 + 0.4 * q(burn))}><coneGeometry args={[0.22, flameL * 0.7, 20, 1, true]} /></mesh>
              {Array.from({ length: 4 }, (_, i) => (
                <mesh key={i} position={[-1.7 - i * 0.7 * (0.5 + q(burn)) + 0.04 * Math.sin(f / 3 + i), 0, 0]} scale={[1.6, 1, 1]} material={glow(i % 2 ? "#ffb36b" : "#9fd3ff", (0.25 + 0.5 * q(burn)) * (1 - i * 0.18))}>
                  <sphereGeometry args={[0.2 - i * 0.025, 14, 10]} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}
      {/* the tailhook under the beaver tail */}
      <group position={[-6.4, -0.42, 0]} rotation-z={c01(hook) * 48 * DEG}>
        <mesh position={[-1.2, 0, 0]} rotation-z={Math.PI / 2} material={steel("#8d949b")} {...sh}><cylinderGeometry args={[0.05, 0.06, 2.4, 12]} /></mesh>
        <mesh position={[-2.42, -0.04, 0]} material={paintedMetal("#202326")}><BevelGeometry args={[0.18, 0.12, 0.16]} /></mesh>
        {[-0.6, -1.4, -2.0].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-y={Math.PI / 2} material={paintedMetal(x < -1.8 ? "#202326" : "#f2f2f0")}><cylinderGeometry args={[0.065, 0.065, 0.18, 12]} /></mesh>)}
      </group>
      {/* landing gear: twin-wheel nose leg with its launch bar, main legs under the gloves; they fold forward on `gear` */}
      {gearK > 0.02 && (
        <group>
          <group position={[6.3, -0.42, 0]} rotation-z={fold}>
            <mesh position={[0, -0.72, 0]} material={chrome()} {...sh}><cylinderGeometry args={[0.06, 0.06, 1.45, 12]} /></mesh>
            <mesh position={[0, -0.25, 0]} material={steel("#7b8188")}><cylinderGeometry args={[0.09, 0.09, 0.5, 12]} /></mesh>
            <Wheel r={0.33} w={0.18} at={[0, -1.5, 0.16]} />
            <Wheel r={0.33} w={0.18} at={[0, -1.5, -0.16]} />
            <mesh position={[0.45, -1.35, 0]} rotation-z={-0.5} material={steel("#5e646b")}><BevelGeometry args={[0.8, 0.06, 0.1]} /></mesh>
          </group>
          {([1, -1] as const).map((sd) => (
            <group key={`mg${sd}`} position={[-1.1, -0.25, sd * 2.5]} rotation-z={fold}>
              <mesh position={[0, -0.7, 0]} material={chrome()} {...sh}><cylinderGeometry args={[0.08, 0.08, 1.4, 14]} /></mesh>
              <mesh position={[0, -0.25, 0]} material={steel("#7b8188")}><cylinderGeometry args={[0.12, 0.12, 0.5, 14]} /></mesh>
              <RoundBar a={[0.0, -0.9, 0]} b={[0.8, -0.05, -sd * 0.25]} r={0.035} m={steel("#7b8188")} />
              <Wheel r={0.5} w={0.32} at={[0, -1.5, sd * 0.12]} />
              <mesh position={[0.1, -0.35, sd * 0.32]} material={under}><BevelGeometry args={[1.1, 0.6, 0.03]} /></mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/** The intake's rectangular, raked lip facing +x. */
const IntakeLip: React.FC<{ at: V3 }> = ({ at }) => {
  const geo = useMemo(() => {
    const rr = (w: number, h: number, r: number) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
      s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      return s;
    };
    const outer = rr(1.08, 1.18, 0.16);
    const inner = rr(0.88, 0.98, 0.1);
    outer.holes.push(inner as unknown as THREE.Path);
    const g = new THREE.ExtrudeGeometry(outer, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    g.translate(0, 0, -0.05);
    return g;
  }, []);
  return <group position={at} rotation-z={-Math.atan(0.28)}><mesh geometry={geo} rotation-y={Math.PI / 2} material={brushedAluminium("#c4c9cf")} {...sh} /></group>;
};

/** Nozzle petals round the exit (instanced), in the nozzle's frame (exit toward −x). */
const Petals: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const n = 16;
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      tmp.position.set(-1.0, Math.sin(a) * 0.43, Math.cos(a) * 0.43);
      tmp.rotation.set(Math.PI / 2 - a, 0, 0);
      tmp.updateMatrix();
      im.setMatrixAt(i, tmp.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [tmp]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} material={steel("#5b5650")} frustumCulled={false}>
      <boxGeometry args={[0.62, 0.02, 0.15]} />
    </instancedMesh>
  );
};

/** The hollow crossover shaft along z inside the wing box, with its spline collars, a stripe that shows it turning,
 * and the right-angle gearboxes at each end that drive the actuators' screws. */
const CrossShaft: React.FC<{ spin: number; m: THREE.Material; lit: number }> = ({ spin, m, lit }) => {
  const half = ANCHOR[2] - 0.12;
  return (
    <group position={[SHAFT_X, 0, 0]}>
      <group rotation-z={spin}>
        <mesh rotation-x={Math.PI / 2} material={m} {...sh}><cylinderGeometry args={[0.055, 0.055, half * 2, 20, 1, true]} /></mesh>
        <mesh rotation-x={Math.PI / 2} material={mat("blackPlastic", "#16181b", { side: THREE.BackSide })}><cylinderGeometry args={[0.04, 0.04, half * 2, 16, 1, true]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * half]} material={steel("#8a9098")}><torusGeometry args={[0.048, 0.008, 6, 16]} /></mesh>)}
        <mesh position={[0, 0.056, 0]} material={paintedMetal("#c8302a")}><boxGeometry args={[0.012, 0.008, half * 2]} /></mesh>
        {[-0.8, -0.25, 0.25, 0.8].map((z) => <mesh key={z} position={[0, 0, z]} material={steel("#9aa1a9")}><cylinderGeometry args={[0.075, 0.075, 0.07, 12]} /></mesh>)}
      </group>
      {lit > 0.04 && <mesh rotation-x={Math.PI / 2} material={xray(TOMCAT.colors.shaft, 0.5 + 0.5 * q(lit))}><cylinderGeometry args={[0.1, 0.1, half * 2, 20, 1, true]} /></mesh>}
      {[-1, 1].map((s) => (
        <mesh key={`gb${s}`} position={[0.22, 0, s * ANCHOR[2]]} material={steel("#7b828a")} {...sh}><BevelGeometry args={[0.36, 0.17, 0.26]} /></mesh>
      ))}
    </group>
  );
};

/** The Central Air Data Computer: a small box on a tray behind the rear seat, its face glowing on `k`. */
const Cadc: React.FC<{ k: number; ghost: number }> = ({ k, ghost }) => {
  const [x, y, z] = TOMCAT.cadc;
  const on = k > 0.03;
  return (
    <group position={[x, y, z]}>
      <mesh material={paintedMetal("#2a2e33")} {...sh}><BevelGeometry args={[0.34, 0.2, 0.3]} /></mesh>
      <mesh position={[0.172, 0, 0]} rotation-y={Math.PI / 2} material={on ? lamp(TOMCAT.colors.cadc, k) : mat("blackPlastic", "#14171a")}><planeGeometry args={[0.24, 0.13]} /></mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-0.02 + i * 0.05, 0.102, 0]} material={steel("#5d646c")}><boxGeometry args={[0.02, 0.006, 0.26]} /></mesh>)}
      <mesh position={[0, -0.11, 0]} material={steel("#5d646c")}><BevelGeometry args={[0.42, 0.02, 0.36]} /></mesh>
      {(on || ghost > 0.3) && <mesh scale={[1.25, 1.35, 1.25]} material={xray(TOMCAT.colors.cadc, 0.3 + 0.7 * q(Math.max(k, ghost * 0.4)))}><boxGeometry args={[0.34, 0.2, 0.3]} /></mesh>}
    </group>
  );
};

// ---- the dial and the tape -------------------------------------------------------------------------------------------

export type SweepDialProps = {
  /** radius (m) */
  r?: number;
  /** the arc's start and end sweep angles (degrees, measured from the spanwise axis toward the tail, like the wing) */
  from?: number; to?: number;
  /** draw-on 0..1 (the arc and its ticks grow from `from` toward `to`) */
  k?: number;
  /** +1 for a right-wing pivot, −1 mirrors for the left */
  side?: 1 | -1;
  /** tick spacing (degrees) and every how many ticks a long one */
  step?: number; major?: number;
  /** band width (m), colour, glow 0..1, lift off the surface */
  w?: number; color?: string; lit?: number; y?: number;
  /** a dim track over the whole range before it draws (default true) */
  track?: boolean;
};

/** A protractor drawn flat on a surface (the deck, the ground, the glove) round a pivot at its origin: a dim track,
 * the bright arc from `from` to the drawn angle, tick marks, two spokes (start and current angle) and a centre dot.
 * Angles are geometry only; figures come from params as labels. */
export const SweepDial: React.FC<SweepDialProps> = ({ r = 3, from = 20, to = 68, k = 1, side = 1, step = 5, major = 4, w = 0.12, color = TOMCAT.colors.tape, lit = 1, y = 0.02, track = true }) => {
  const kk = q(k, 60);
  const cur = from + (to - from) * kk;
  const bright = mat("white", color, { emissive: color, emissiveIntensity: q(0.35 + 0.75 * c01(lit)) * 1.2, roughness: 0.6, side: THREE.DoubleSide });
  const dim = mat("white", "#5b6b7d", { emissive: color, emissiveIntensity: 0.12, roughness: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
  const lo = Math.min(from, to), hi = Math.max(from, to);
  const a0 = Math.min(from, cur), a1 = Math.max(from, cur);
  const dir = (a: number): [number, number] => [-Math.sin(a * DEG), Math.cos(a * DEG)];
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-6; t += step) ticks.push(t);
  const spoke = (a: number, m: THREE.Material, len = r + 0.25) => {
    const [dx, dz] = dir(a);
    return <Bar a={[0, 0.004, 0]} b={[dx * len, 0.004, dz * len]} w={0.04} h={0.01} m={m} />;
  };
  return (
    <group position={[0, y, 0]} scale={[1, 1, side]}>
      {track && <mesh rotation-x={Math.PI / 2} material={dim}><ringGeometry args={[r - w / 2, r + w / 2, 64, 1, (lo + 90) * DEG, (hi - lo) * DEG]} /></mesh>}
      {a1 - a0 > 0.2 && <mesh position={[0, 0.003, 0]} rotation-x={Math.PI / 2} material={bright}><ringGeometry args={[r - w / 2, r + w / 2, 64, 1, (a0 + 90) * DEG, (a1 - a0) * DEG]} /></mesh>}
      {ticks.map((t, i) => {
        const shown = (to >= from ? t <= cur + 1e-6 : t >= cur - 1e-6) && kk > 0;
        const long = Math.round(t / step) % major === 0;
        const [dx, dz] = dir(t);
        const r0 = r + w / 2 + 0.02, r1 = r0 + (long ? 0.32 : 0.16);
        return <Bar key={i} a={[dx * r0, 0.004, dz * r0]} b={[dx * r1, 0.004, dz * r1]} w={long ? 0.035 : 0.022} h={0.008} m={shown ? bright : dim} />;
      })}
      {spoke(from, bright)}
      {kk > 0.01 && spoke(cur, bright, r + 0.45)}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 0]} material={bright}><ringGeometry args={[0.08, 0.16, 24]} /></mesh>
    </group>
  );
};
/** Alias of `SweepDial`. */
export const Protractor3D = SweepDial;

/** A tape's end clip: a yellow jaw with a steel lower lip and a ring, at x along the tape (`s` which end). */
const TapeClip: React.FC<{ x: number; s: 1 | -1; w: number; k: number }> = ({ x, s, w, k }) => (
  <group position={[x, 0, 0]} scale={k}>
    <mesh position={[-s * 0.06, 0, 0]} material={paintedMetal("#e8b030")} {...sh}><BevelGeometry args={[0.16, 0.12, w + 0.1]} /></mesh>
    <mesh position={[-s * 0.06, -0.08, 0]} material={steel("#8a9098")}><BevelGeometry args={[0.12, 0.04, w + 0.06]} /></mesh>
    <mesh position={[-s * 0.06, 0.075, 0]} rotation-x={Math.PI / 2} material={steel("#c9ced4")}><torusGeometry args={[0.035, 0.012, 6, 14]} /></mesh>
  </group>
);

export type SpanTapeProps = {
  /** the two wingtip points (e.g. tomcatPoint("tipL", s) and tomcatPoint("tipR", s)) */
  a: V3; b: V3;
  /** draw-on 0..1 from `a` toward `b` */
  k?: number;
  /** glow 0..1, colour, tape width (m) */
  lit?: number; color?: string; w?: number;
  /** tick spacing along the tape (m) */
  tick?: number;
  f?: number; hit?: number | number[];
};

/** A glowing tape strung from `a` to `b` (wingtip to wingtip), flat side up, with a clip at each end and ticks every
 * `tick` metres from `a`; feed it the tip points each frame and it shortens as the wings sweep. */
export const SpanTape: React.FC<SpanTapeProps> = ({ a, b, k = 1, lit = 1, color = TOMCAT.colors.tape, w = 0.14, tick = 0.5, f = 0, hit }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const full = va.distanceTo(vb);
  const L = full * q(k, 60);
  const d = full > 1e-4 ? vb.clone().sub(va).normalize() : new THREE.Vector3(1, 0, 0);
  // a basis with the tape's length along local x and its flat face up
  const up0 = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(d, up0).normalize();
  const up = new THREE.Vector3().crossVectors(side, d).normalize();
  const quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, up, side));
  const pk = 1 + 0.08 * punch(f, hit);
  const tapeM = mat("white", color, { emissive: color, emissiveIntensity: q(0.35 + 0.75 * c01(lit)) * 1.2, roughness: 0.6 });
  const MAX = 80;
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const nTicks = Math.min(MAX, Math.max(0, Math.floor(L / tick)));
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    for (let i = 0; i < MAX; i++) {
      tmp.position.set((i + 1) * tick, 0.008, 0);
      tmp.scale.set(1, 1, i % 2 ? 0.55 : 1);
      tmp.updateMatrix();
      im.setMatrixAt(i, tmp.matrix);
    }
    im.count = nTicks;
    im.instanceMatrix.needsUpdate = true;
  }, [nTicks, tick, tmp]);
  if (full < 1e-4) return null;
  return (
    <group position={a} quaternion={quat}>
      {L > 0.01 && <mesh position={[L / 2, 0, 0]} material={tapeM}><boxGeometry args={[L, 0.012, w]} /></mesh>}
      <instancedMesh ref={ref} args={[undefined, undefined, MAX]} material={mat("white", "#0b1a26", { roughness: 0.8 })} frustumCulled={false}>
        <boxGeometry args={[0.02, 0.004, w * 0.6]} />
      </instancedMesh>
      <TapeClip x={0} s={1} w={w} k={pk} />
      {L > 0.05 && <TapeClip x={L} s={-1} w={w} k={pk} />}
    </group>
  );
};
