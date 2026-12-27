// Carrier (2026-12-27, for v-20261227-21, how one steel wire on a US Navy carrier stops a landing F/A-18 Hornet): the
// jet, the angled landing deck with its four cross-deck pendants, the Mk 7-style arresting engine below deck, and a
// fishing reel for the "it's a drag, like a reel" metaphor. Metres throughout; pure functions of their props (`f`
// frames): no clocks, no Math.random, no figure typed in (labels and figures come from params in the beat file).
//
//   `Hornet`          an F/A-18-shaped twin-engine Navy fighter, 17.1 m long, nose toward +x, the wing plane on y = 0,
//                     span along z (+z the right wing). Radome and pitot, lofted fuselage with frame seams, bubble canopy
//                     with its bow, sill and an ejection seat with pilot, leading-edge extensions (LEX) along the
//                     cockpit, trapezoid mid wings with leading-edge and trailing-edge flap seams, folding outer panels
//                     with ailerons and tip launch rails, twin outward-canted fins with rudders, all-moving stabilators,
//                     two D-shaped intakes under the LEX with splitter plates, nacelles, two nozzles with petals and an
//                     afterburner, tricycle gear (twin nose wheels with launch bar, main legs with braces), the tailhook
//                     on a long arm hinged under the tail between the nozzles with its damper, low-vis insignia,
//                     formation light strips, rivets. `ghost` shows the two engines through an x-ray skin.
//   `HORNET`          layout; `hornetPoint(name, opts)` named points; `hookAngle(hook, swing)`; `hookTip(angle)`.
//   `CarrierDeck`     120 m of angled landing deck (x -60..60, the jet lands toward +x), 40 m wide (z -20..20), its top
//                     on y = 0: non-skid deck drawn on a canvas (grit, plate seams, patches, tyre marks, lane edge lines,
//                     the dashed centreline, the foul line, ramp stripes, wire marks), tie-down rings, lane lights, the
//                     deck edge coaming, hull sides, catwalks with grating, posts and rails, the island on its sponson
//                     (+z, starboard), four cross-deck pendants on bowed leaf-spring supports, terminals, purchase-cable
//                     stubs and deck-edge sheaves in slots. One wire can be caught (`catchWire`, `pull`, `hookAt`: a V to
//                     the hook while the terminals slide out by `ends`), the deck round one sheave can turn see-through
//                     (`see`) to show the purchase cable going down over two sheaves below deck, the wire can be bolted
//                     to the deck instead (`tied`) and snap (`snap`).
//   `DECK`            layout; `deckPoint(name, opts)`; `deckCablePath(wire, side)` the purchase cable's way below deck.
//   `ArrestingEngine` the Mk 7-style engine (x -7.5..8.2, floor on y = 0): the cylinder on saddles and base rails, the
//                     ram, the moving crosshead with two banks of sheaves riding guide rails, the fixed sheave banks by
//                     the gland, the reeved purchase cable and its lead toward the deck over a fairlead, the control
//                     valve with bonnet, handwheel, cam lever, orifice plate and metering pin, the pipe to the
//                     accumulator with its gauge, the floor, and a two-piece casing that slides open.
//   `ENG`             layout; `engPoint(name, stroke)` named points.
//   `FishingReel`     a spinning rod and reel (origin at the reel seat, rod along +x, reel hanging below): cork grips,
//                     reel seat, tapered blank that bends, guides, reel foot and body, rotor, bail with line roller,
//                     spool with line, drag knob, handle; line through the guides.
//   `REEL`, `reelPoint(name, bend)`.
// `Sea`, `FarSky` and `Clouds` are re-exported from daylight/carrier.tsx (the sea plane is at y = 0: put it in a group
// about 18 m below this deck). Illustrations, not engineering drawings.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, chrome, finish, glass, paintedMetal, plastic, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

export { Sea, FarSky, Clouds } from "./daylight/carrier";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const DEG = Math.PI / 180;

/** A lit part that keeps its colour (below the bloom threshold). */
const lamp = (color: string, k: number) => mat("glossy", color, { emissive: color, emissiveIntensity: q(0.3 + 0.7 * c01(k)) * 1.1, roughness: 0.3 });

// ---- shared geometry helpers -------------------------------------------------------------------------------------------

/** A station: x, width, height, centre height, superellipse exponent, rake (x shift per metre up). */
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

/** A flat planform in the wing plane: shape (x, y) → world (x, ·, z = shape y), thickness t centred on y = 0. */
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

/** A round bar between two points. */
const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; seg?: number; shadow?: boolean }> = ({ a, b, r, m, seg = 12, shadow = true }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  if (len < 1e-4) return null;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={va.clone().add(vb).multiplyScalar(0.5).toArray() as V3} quaternion={quat} material={m} castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[r, r, len, seg]} />
    </mesh>
  );
};

/** A cable through points: round segments with small joint balls so the bends stay closed. */
const Cable: React.FC<{ pts: V3[]; r: number; m: THREE.Material }> = ({ pts, r, m }) => (
  <group>
    {pts.slice(0, -1).map((p, i) => <Rod key={`s${i}`} a={p} b={pts[i + 1]!} r={r} m={m} seg={8} />)}
    {pts.slice(1, -1).map((p, i) => <mesh key={`j${i}`} position={p} material={m}><sphereGeometry args={[r, 8, 6]} /></mesh>)}
  </group>
);

/** One instance's placement. */
type Xf = { p: V3; r?: V3; s?: V3 };
/** Instanced copies of one geometry (children) at the given placements. */
const Inst: React.FC<{ items: Xf[]; m: THREE.Material; shadow?: boolean; children: React.ReactNode }> = ({ items, m, shadow = false, children }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(it.p[0], it.p[1], it.p[2]);
      const r = it.r ?? [0, 0, 0];
      o.rotation.set(r[0], r[1], r[2]);
      const s = it.s ?? [1, 1, 1];
      o.scale.set(s[0], s[1], s[2]);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  }, [items]);
  if (!items.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={m} frustumCulled={false} castShadow={shadow} receiveShadow>
      {children}
    </instancedMesh>
  );
};

/** One wheel: tyre, hub and axle, axle along z. */
const Wheel: React.FC<{ r: number; w: number; at: V3; spin?: number }> = ({ r, w, at, spin = 0 }) => (
  <group position={at} rotation-x={Math.PI / 2}>
    <group rotation-y={spin}>
      <mesh material={rubber()} {...sh}><cylinderGeometry args={[r, r, w, 28]} /></mesh>
      <mesh position={[0, 0, 0]} rotation-x={Math.PI / 2} material={rubber("#1c1d20")}><torusGeometry args={[r * 0.99, w * 0.12, 6, 28]} /></mesh>
      <mesh material={brushedAluminium("#b8bec6")}><cylinderGeometry args={[r * 0.58, r * 0.58, w + 0.02, 20]} /></mesh>
      <mesh position={[r * 0.35, 0, 0]} material={steel("#5d646c")}><boxGeometry args={[0.04, w + 0.03, 0.04]} /></mesh>
    </group>
    <mesh material={steel("#5d646c")}><cylinderGeometry args={[r * 0.18, r * 0.18, w + 0.06, 10]} /></mesh>
  </group>
);

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

// =========================================================================================================================
// Hornet
// =========================================================================================================================

/** Leading and trailing edge x of the wing at span z. */
const xLE = (z: number) => 0.8 - 0.488 * (z - 1.1);
const xTE = (z: number) => -3.3 + 0.0565 * (z - 1.1);

export const HORNET = {
  L: 17.1, noseX: 8.55, tailX: -8.55,
  /** the wheels' bottoms with the gear down */
  groundY: -2.0,
  /** wing: root z inside the body, fold line, tip (the launch rail just outside) */
  rootZ: 0.7, foldZ: 4.0, tipZ: 5.7,
  /** the tailhook: hinge, arm length, stowed angle, the angle (deg below the body axis) that puts the point on the deck
   * with the gear down and the jet level */
  hookHinge: [-5.4, -0.5, 0] as V3, hookLen: 2.65, hookStow: 2, hookDeck: 30.7,
  nacZ: 0.72, nacY: -0.33, nozzleX: -8.4,
  cockpit: [4.3, 1.0, 0] as V3,
  colors: { skin: "#8b949b", under: "#a4abb1", dark: "#6c747b", radome: "#737b82", seam: "#6f777e", star: "#5f676d", flame: "#ff8a2a", hook: "#ffb340", slime: "#c8ff7a" },
} as const;

/** The hook arm's angle below the body axis in degrees: `hook` 0 stowed .. 1 on the deck, plus `swing` degrees. */
export function hookAngle(hook = 0, swing = 0): number {
  return HORNET.hookStow + (HORNET.hookDeck - HORNET.hookStow) * c01(hook) + swing;
}

/** The hook point's lowest spot (where it meets a wire) for an arm angle in degrees, in the jet's frame. */
export function hookTip(angleDeg: number): V3 {
  const a = angleDeg * DEG, c = Math.cos(a), s = Math.sin(a);
  const lx = -HORNET.hookLen - 0.05, ly = -0.14;
  const [hx, hy] = HORNET.hookHinge;
  return [hx + lx * c - ly * s, hy + lx * s + ly * c, 0];
}

export type HornetPointName = "nose" | "radome" | "canopy" | "cockpit" | "hookTip" | "hookHinge" | "tail" | "finR" | "finL"
  | "centre" | "nozzles" | "nozzleR" | "nozzleL" | "wingtipR" | "wingtipL" | "foldR" | "intakeR" | "intakeL" | "lexR"
  | "noseGear" | "mainGearR" | "mainGearL" | "stabR";
export type HornetPointOpts = { hook?: number; hookSwing?: number; fold?: number };

/** Named points in the jet's frame, for cameras, labels and focus. */
export function hornetPoint(name: HornetPointName, opts: HornetPointOpts = {}): V3 {
  const fa = c01(opts.fold ?? 0) * 100 * DEG;
  const tip = (sd: 1 | -1): V3 => {
    const r = HORNET.tipZ - HORNET.foldZ;
    return [-2.25, Math.sin(fa) * r + 0.05, sd * (HORNET.foldZ + Math.cos(fa) * r)];
  };
  switch (name) {
    case "nose": return [8.6, 0.0, 0];
    case "radome": return [7.8, 0.05, 0];
    case "canopy": return [4.35, 1.2, 0];
    case "cockpit": return HORNET.cockpit;
    case "hookTip": return hookTip(hookAngle(opts.hook ?? 0, opts.hookSwing ?? 0));
    case "hookHinge": return HORNET.hookHinge;
    case "tail": return [-6.0, 2.2, 0];
    case "finR": return [-6.0, 2.3, 1.55];
    case "finL": return [-6.0, 2.3, -1.55];
    case "nozzles": return [HORNET.nozzleX, HORNET.nacY, 0];
    case "nozzleR": return [HORNET.nozzleX, HORNET.nacY, HORNET.nacZ];
    case "nozzleL": return [HORNET.nozzleX, HORNET.nacY, -HORNET.nacZ];
    case "wingtipR": return tip(1);
    case "wingtipL": return tip(-1);
    case "foldR": return [-1.9, 0.08, HORNET.foldZ];
    case "intakeR": return [2.4, HORNET.nacY, HORNET.nacZ + 0.05];
    case "intakeL": return [2.4, HORNET.nacY, -HORNET.nacZ - 0.05];
    case "lexR": return [3.0, 0.18, 0.85];
    case "noseGear": return [5.3, -1.72, 0];
    case "mainGearR": return [-1.5, -1.6, 1.6];
    case "mainGearL": return [-1.5, -1.6, -1.6];
    case "stabR": return [-7.1, -0.15, 2.2];
    case "centre": default: return [0, 0, 0];
  }
}

// fuselage stations (x, w, h, yc, p)
const FUSE: St[] = [
  [8.55, 0.03, 0.03, 0.0, 2], [8.3, 0.3, 0.28, 0.0, 2], [7.8, 0.6, 0.56, 0.02, 2], [7.0, 0.88, 0.84, 0.06, 2.1],
  [6.0, 1.06, 1.08, 0.12, 2.3], [5.0, 1.16, 1.28, 0.18, 2.5], [4.0, 1.22, 1.3, 0.18, 2.8], [3.0, 1.36, 1.2, 0.12, 3],
  [2.0, 1.6, 1.04, 0.06, 3.4], [0, 1.72, 0.94, 0.02, 4], [-3, 1.66, 0.88, 0.02, 4], [-5.5, 1.5, 0.78, 0.0, 4],
  [-7.0, 1.2, 0.58, -0.06, 3.5], [-7.9, 0.8, 0.36, -0.12, 3], [-8.25, 0.2, 0.1, -0.14, 2],
];
const NAC: St[] = [
  [2.42, 0.68, 0.78, -0.33, 5, 0.22], [1.5, 0.8, 0.84, -0.36, 4.2], [-2, 0.86, 0.86, -0.38, 3.6], [-5.5, 0.86, 0.84, -0.35, 3],
  [-7.1, 0.8, 0.78, -0.33, 2.3], [-7.6, 0.76, 0.76, -0.33, 2],
];
const DUCT: St[] = [[2.44, 0.56, 0.66, -0.33, 5, 0.22], [1.6, 0.6, 0.66, -0.36, 4], [0.6, 0.5, 0.5, -0.38, 3]];
const LIP: St[] = [[2.47, 0.7, 0.8, -0.33, 5, 0.22], [2.36, 0.71, 0.81, -0.33, 5, 0.22]];

const innerWing = () => poly([[xLE(HORNET.rootZ), HORNET.rootZ], [xLE(HORNET.foldZ), HORNET.foldZ], [xTE(HORNET.foldZ), HORNET.foldZ], [xTE(HORNET.rootZ), HORNET.rootZ]]);
const outerWing = () => {
  const d = HORNET.tipZ - HORNET.foldZ;
  return poly([[xLE(HORNET.foldZ), 0], [xLE(HORNET.tipZ), d], [xTE(HORNET.tipZ), d], [xTE(HORNET.foldZ), 0]]);
};
const LEX = () => poly([[6.0, 0.4], [4.6, 0.68], [3.0, 0.93], [1.6, 1.12], [0.9, 1.28], [0.3, 1.2], [0.3, 0.4]]);
const FIN = () => poly([[-3.4, 0], [-5.3, 2.55], [-6.45, 2.55], [-6.95, 0.15], [-6.95, 0]]);
const STAB = () => poly([[0.9, 0], [-0.55, 2.25], [-1.35, 2.3], [-1.5, 0.7], [-1.4, 0]]);
const star = (r: number) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.38 : r;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return poly(pts);
};

/** Instanced rivets (small flattened domes). */
const Rivets: React.FC<{ pts: V3[]; r?: number; m: THREE.Material }> = ({ pts, r = 0.013, m }) => {
  const items = useMemo(() => pts.map((p) => ({ p, s: [1, 0.45, 1] as V3 })), [pts]);
  return <Inst items={items} m={m}><sphereGeometry args={[r, 6, 4]} /></Inst>;
};

/** Nozzle petals round the exit (instanced), exit toward −x. */
const Petals: React.FC<{ m: THREE.Material }> = ({ m }) => {
  const items = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return { p: [-0.55, Math.sin(a) * 0.395, Math.cos(a) * 0.395] as V3, r: [Math.PI / 2 - a, 0, -0.06] as V3 };
  }), []);
  return <Inst items={items} m={m}><boxGeometry args={[0.6, 0.02, 0.17]} /></Inst>;
};

export type HornetProps = {
  f?: number; hit?: number | number[];
  /** gear 1 down .. 0 up */
  gear?: number;
  /** tailhook 0 stowed .. 1 on the deck (gear down, level); `hookSwing` extra degrees down (+) or up (−) */
  hook?: number; hookSwing?: number;
  /** the hook arm glows amber 0..1 */
  hookLit?: number;
  /** afterburner 0..1 */
  burn?: number;
  /** x-ray skin 0..1 showing the two engines */
  ghost?: number;
  /** wing fold 0 spread .. 1 folded up */
  fold?: number;
  /** stabilator angle in degrees (+ leading edge up) */
  stab?: number;
  /** pilot in the seat (default true) */
  crew?: boolean;
  /** wheel turn (radians) */
  wheelSpin?: number;
};

export const Hornet: React.FC<HornetProps> = ({
  f = 0, hit, gear = 1, hook = 0, hookSwing = 0, hookLit = 0, burn = 0, ghost = 0, fold = 0, stab = 0, crew = true, wheelSpin = 0,
}) => {
  const k = 1 + 0.015 * punch(f, hit);
  const C = HORNET.colors;
  const skin = paintedMetal(C.skin);
  const under = paintedMetal(C.under);
  const dark = paintedMetal(C.dark);
  const seamM = paintedMetal(C.seam);
  const black = mat("blackPlastic", "#141619");
  const g = q(ghost, 20);
  const xr = g > 0.04;
  const ghostM = xr ? xray("#bcd4ec", 0.35 + 0.65 * (1 - g)) : skin;
  const ghostU = xr ? xray("#bcd4ec", 0.35 + 0.65 * (1 - g)) : under;
  const gearK = c01(gear);
  const flameL = 1.0 + 3.6 * q(burn, 20);
  const hookA = hookAngle(hook, hookSwing);
  const foldA = c01(fold) * 100 * DEG;

  const G = useMemo(() => {
    const fuse = loft(FUSE, 44);
    const radome = loft(FUSE.slice(0, 4), 44, 0, 1.006);
    const nac = ([1, -1] as const).map((sd) => loft(NAC, 36, sd * HORNET.nacZ));
    const duct = ([1, -1] as const).map((sd) => loft(DUCT, 30, sd * HORNET.nacZ));
    const lip = ([1, -1] as const).map((sd) => loft(LIP, 30, sd * HORNET.nacZ));
    const seams = [7.0, 6.0, 2.7, -1.0, -4.6].map((x) => {
      const [w, h, y, p] = section(FUSE, x);
      return loft([[x + 0.015, w, h, y, p], [x - 0.015, w, h, y, p]], 44, 0, 1.006);
    });
    const nacSeams = [0.4, -3.4, -6.4].map((x) => {
      const [w, h, y, p] = section(NAC, x);
      return ([1, -1] as const).map((sd) => loft([[x + 0.015, w, h, y, p], [x - 0.015, w, h, y, p]], 36, sd * HORNET.nacZ, 1.006));
    }).flat();
    const inner = flatExtrude(innerWing(), 0.1, 0.03);
    const outer = flatExtrude(outerWing(), 0.08, 0.025);
    const lex = flatExtrude(LEX(), 0.07, 0.025);
    const fin = uprightExtrude(FIN(), 0.09, 0.02);
    const stabG = flatExtrude(STAB(), 0.07, 0.02);
    const nozzle = new THREE.LatheGeometry([[0.42, 0], [0.43, -0.25], [0.41, -0.55], [0.38, -0.82], [0.37, -0.84]].map(([r, y]) => new THREE.Vector2(r!, y!)), 32);
    const starG = new THREE.ShapeGeometry(star(0.22));
    return { fuse, radome, nac, duct, lip, seams, nacSeams, inner, outer, lex, fin, stabG, nozzle, starG };
  }, []);

  const rivets = useMemo(() => {
    const pts: V3[] = [];
    [6.0, 2.7].forEach((x) => { for (let j = 0; j < 30; j++) { const a = (j / 30) * Math.PI * 2; if (Math.sin(a) > -0.2) pts.push(onLoft(FUSE, x - 0.06, a)); } });
    ([1, -1] as const).forEach((sd) => {
      for (let i = 0; i < 22; i++) { const x = 5.6 - i * 0.24; pts.push([x, 0.183, sd * (0.42 + (5.8 - x) * 0.155)]); }
      for (let i = 0; i < 18; i++) { const z = 1.2 + i * 0.16; pts.push([xLE(z) - 0.42, 0.083, sd * z]); }
    });
    return pts;
  }, []);

  // the hook damper: from a fixed lug on the body to a lug on the arm
  const armLug: V3 = (() => {
    const a = hookA * DEG, c = Math.cos(a), s = Math.sin(a);
    const lx = -0.9, ly = 0.07;
    return [HORNET.hookHinge[0] + lx * c - ly * s, HORNET.hookHinge[1] + lx * s + ly * c, 0];
  })();
  const damperBase: V3 = [-4.55, -0.42, 0];
  const damperMid: V3 = [(damperBase[0] + armLug[0]) / 2, (damperBase[1] + armLug[1]) / 2, 0];
  const hookM = hookLit > 0.04 ? lamp(C.hook, hookLit) : paintedMetal("#ecece8");

  const wing = (side: 1 | -1) => (
    <group key={`wing${side}`} scale={[1, 1, side]}>
      {/* inner wing: leading-edge flap and trailing-edge flap seams, a fence of rivets, the fold hinge fairing */}
      <mesh geometry={G.inner} material={skin} {...sh} />
      <Rod a={[xLE(HORNET.rootZ + 0.5) - 0.34, 0.082, HORNET.rootZ + 0.5]} b={[xLE(HORNET.foldZ) - 0.3, 0.082, HORNET.foldZ - 0.02]} r={0.008} m={seamM} seg={6} shadow={false} />
      <Rod a={[xTE(1.3) + 0.62, 0.082, 1.3]} b={[xTE(3.9) + 0.6, 0.082, 3.9]} r={0.008} m={seamM} seg={6} shadow={false} />
      {[1.3, 2.6, 3.9].map((z) => <Rod key={z} a={[xTE(z) + 0.62, 0.082, z]} b={[xTE(z), 0.082, z]} r={0.007} m={seamM} seg={6} shadow={false} />)}
      <mesh position={[(xLE(HORNET.foldZ) + xTE(HORNET.foldZ)) / 2, 0, HORNET.foldZ]} rotation-z={Math.PI / 2} material={dark}><cylinderGeometry args={[0.055, 0.055, 2.3, 12]} /></mesh>
      {/* outer panel folds up about the hinge line (x axis at the fold) */}
      <group position={[0, 0, HORNET.foldZ]} rotation-x={-foldA}>
        <mesh geometry={G.outer} material={skin} {...sh} />
        {/* aileron and its seam, the leading-edge flap seam, the tip launch rail and nav light */}
        <mesh position={[xTE(4.85) + 0.28, 0, 0.85]} material={dark}><BevelGeometry args={[0.55, 0.07, 1.5]} /></mesh>
        <Rod a={[xLE(HORNET.foldZ + 0.05) - 0.3, 0.067, 0.05]} b={[xLE(HORNET.tipZ) - 0.25, 0.067, HORNET.tipZ - HORNET.foldZ - 0.05]} r={0.007} m={seamM} seg={6} shadow={false} />
        <mesh position={[-2.25, 0, HORNET.tipZ - HORNET.foldZ + 0.06]} material={paintedMetal("#7c848b")} {...sh}><BevelGeometry args={[2.6, 0.12, 0.1]} /></mesh>
        <mesh position={[-0.92, 0, HORNET.tipZ - HORNET.foldZ + 0.06]} rotation-z={-Math.PI / 2} material={paintedMetal("#7c848b")}><coneGeometry args={[0.06, 0.3, 10]} /></mesh>
        <mesh position={[xLE(HORNET.tipZ) - 0.1, 0.03, HORNET.tipZ - HORNET.foldZ - 0.05]} material={side > 0 ? glow("#3dff7a", 0.9) : glow("#ff3d3d", 0.9)}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
      </group>
      {/* the LEX along the cockpit, with its slime-light strip */}
      <mesh geometry={G.lex} position={[0, 0.12, 0]} material={skin} {...sh} />
      <mesh position={[3.2, 0.165, 0.86]} rotation-y={0.17} material={lamp(C.slime, 0.25)}><boxGeometry args={[1.0, 0.006, 0.05]} /></mesh>
      {/* the intake: splitter plate and the boundary-layer bleed slot above the lip */}
      <mesh position={[2.15, -0.15, 0.3]} material={steel("#8a9097")}><BevelGeometry args={[0.7, 0.62, 0.025]} /></mesh>
      <mesh position={[2.2, 0.05, HORNET.nacZ]} material={black}><boxGeometry args={[0.3, 0.04, 0.5]} /></mesh>
      {/* the twin fins, canted out, with rudders, a low-vis stripe, the tip cap and a slime light */}
      <group position={[0, 0.28, 0.72]} rotation-x={20 * DEG}>
        <mesh geometry={G.fin} material={skin} {...sh} />
        <mesh position={[-6.65, 0.85, 0]} rotation-z={-0.18} material={dark}><BevelGeometry args={[0.5, 1.5, 0.1]} /></mesh>
        <mesh position={[-5.9, 2.1, 0]} material={seamM}><boxGeometry args={[0.95, 0.12, 0.1]} /></mesh>
        <mesh position={[-5.95, 2.56, 0]} material={black}><BevelGeometry args={[1.0, 0.05, 0.1]} /></mesh>
        <mesh position={[-4.6, 1.4, 0.05]} rotation-z={-0.93} material={lamp(C.slime, 0.25)}><boxGeometry args={[0.7, 0.05, 0.005]} /></mesh>
      </group>
      {/* the all-moving stabilator on its pivot */}
      <group position={[-6.55, -0.15, 0.85]} rotation-z={stab * DEG}>
        <mesh geometry={G.stabG} material={skin} {...sh} />
        <mesh material={steel("#7b8188")} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.06, 0.06, 0.25, 12]} /></mesh>
      </group>
      {/* low-vis insignia on the nacelle side and a forward slime light */}
      <group position={[-2.6, -0.3, HORNET.nacZ + 0.435]}>
        <mesh material={paintedMetal(C.star)}><ringGeometry args={[0.27, 0.3, 32]} /></mesh>
        <mesh geometry={G.starG} position={[0, 0, 0.002]} material={paintedMetal(C.star)} />
      </group>
      <mesh position={[6.2, 0.15, 0.53]} rotation-y={0.1} material={lamp(C.slime, 0.25)}><boxGeometry args={[0.05, 0.5, 0.005]} /></mesh>
      {/* the main leg: oleo, chrome piston, side brace, door; folds inward on `gear` */}
      {gearK > 0.02 && (
        <group position={[-1.3, -0.45, 1.0]} rotation-x={(1 - gearK) * 85 * DEG}>
          <Rod a={[0, 0, 0]} b={[-0.15, -0.75, 0.42]} r={0.1} m={paintedMetal("#e9e9e5")} />
          <Rod a={[-0.15, -0.75, 0.42]} b={[-0.2, -1.15, 0.6]} r={0.065} m={chrome()} />
          <Rod a={[0.6, -0.05, 0.1]} b={[-0.1, -0.6, 0.34]} r={0.035} m={paintedMetal("#e9e9e5")} />
          <Rod a={[-0.6, -0.05, 0.05]} b={[-0.14, -0.7, 0.4]} r={0.03} m={steel("#8a9097")} />
          <Wheel r={0.4} w={0.25} at={[-0.2, -1.15, 0.72]} spin={wheelSpin} />
          <mesh position={[-0.2, -0.35, -0.05]} rotation-x={0.5} material={under}><BevelGeometry args={[1.0, 0.6, 0.03]} /></mesh>
        </group>
      )}
    </group>
  );

  return (
    <group scale={k}>
      {/* the fuselage (x-ray with `ghost`), radome, frame seams, anti-glare panel, pitot probes */}
      <mesh geometry={G.fuse} material={ghostM} {...sh} />
      <mesh geometry={G.radome} material={paintedMetal(C.radome)} />
      {G.seams.map((sg, i) => <mesh key={`seam${i}`} geometry={sg} material={seamM} />)}
      <mesh position={[6.3, 0.69, 0]} rotation-z={-0.1} material={black}><BevelGeometry args={[1.3, 0.04, 0.42]} /></mesh>
      {([1, -1] as const).map((sd) => <Rod key={`pit${sd}`} a={[7.2, 0.1, sd * 0.4]} b={[7.65, 0.1, sd * 0.42]} r={0.012} m={chrome()} seg={6} />)}
      <mesh position={[8.75, 0, 0]} rotation-z={-Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.008, 0.02, 0.4, 8]} /></mesh>
      <mesh position={[-1.2, 0.47, 0]} material={seamM}><BevelGeometry args={[1.4, 0.02, 0.7]} /></mesh>
      <Rivets pts={rivets} m={steel("#737a82")} />
      {/* the canopy: bubble, windscreen bow, sills; the seat and pilot under it */}
      <mesh position={[4.35, 0.72, 0]} scale={[1.45, 0.52, 0.44]} material={glass("#d4e6ee", { opacity: 0.32 })}>
        <sphereGeometry args={[1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[5.3, 0.72, 0]} rotation-y={Math.PI / 2} scale={[1, 0.39 / 0.332, 1]} material={dark}><torusGeometry args={[0.332, 0.025, 8, 24, Math.PI]} /></mesh>
      <mesh position={[3.6, 0.72, 0]} rotation-y={Math.PI / 2} scale={[1, 0.46 / 0.385, 1]} material={dark}><torusGeometry args={[0.385, 0.02, 8, 24, Math.PI]} /></mesh>
      {([1, -1] as const).map((sd) => <mesh key={`sill${sd}`} position={[4.35, 0.73, sd * 0.43]} material={dark}><BevelGeometry args={[2.8, 0.05, 0.05]} /></mesh>)}
      <group position={[4.0, 0.8, 0]}>
        <mesh position={[0, 0.15, 0]} material={mat("blackPlastic", "#2a2c2a")}><BevelGeometry args={[0.42, 0.75, 0.48]} /></mesh>
        <mesh position={[-0.12, 0.6, 0]} material={mat("blackPlastic", "#1e2022")}><BevelGeometry args={[0.2, 0.3, 0.4]} /></mesh>
        <mesh position={[0.05, 0.53, 0.18]} material={paintedMetal("#e3c23a")}><boxGeometry args={[0.05, 0.05, 0.05]} /></mesh>
        {crew && (
          <group position={[0.18, 0, 0]}>
            <mesh position={[0, 0.25, 0]} material={plastic("#5c6450")}><BevelGeometry args={[0.3, 0.45, 0.4]} /></mesh>
            <mesh position={[0.02, 0.62, 0]} material={plastic("#e8e8e4", true)}><sphereGeometry args={[0.14, 18, 14]} /></mesh>
            <mesh position={[0.1, 0.6, 0]} scale={[0.6, 0.7, 1]} material={mat("glossy", "#1a1d26")}><sphereGeometry args={[0.13, 16, 12, -Math.PI / 2, Math.PI]} /></mesh>
          </group>
        )}
      </group>
      {/* the two nacelles (x-ray with `ghost`), seams, intake lips and the dark ducts */}
      {G.nac.map((ng, i) => <mesh key={`nac${i}`} geometry={ng} material={ghostU} {...sh} />)}
      {G.nacSeams.map((ng, i) => <mesh key={`ns${i}`} geometry={ng} material={seamM} />)}
      {G.lip.map((lg, i) => <mesh key={`lip${i}`} geometry={lg} material={brushedAluminium("#c4c9cf")} />)}
      {G.duct.map((dg, i) => <mesh key={`duct${i}`} geometry={dg} material={mat("blackPlastic", "#0c0e11", { side: THREE.DoubleSide })} />)}
      {/* inside (with ghost): the two engines with fan faces and afterburner sections */}
      {xr && ([1, -1] as const).map((sd) => (
        <group key={`eng${sd}`} position={[0, HORNET.nacY - 0.03, sd * HORNET.nacZ]}>
          <mesh position={[-2.6, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#a9aeb6")}><cylinderGeometry args={[0.36, 0.33, 4.2, 24]} /></mesh>
          <mesh position={[-6.0, 0, 0]} rotation-z={Math.PI / 2} material={steel("#7a6e62")}><cylinderGeometry args={[0.33, 0.36, 2.6, 24]} /></mesh>
          <mesh position={[-0.45, 0, 0]} rotation-z={-Math.PI / 2} material={lamp("#7fd8ff", 0.4 + 0.5 * g)}><cylinderGeometry args={[0.34, 0.34, 0.06, 24]} /></mesh>
        </group>
      ))}
      {/* the wings, LEX, fins, stabilators, insignia and main gear, mirrored */}
      {wing(1)}
      {wing(-1)}
      {/* the nozzles: shell, dark inside, petals, flame holder glow, the afterburner */}
      {([1, -1] as const).map((sd) => (
        <group key={`noz${sd}`} position={[-7.56, HORNET.nacY, sd * HORNET.nacZ]}>
          <mesh geometry={G.nozzle} rotation-z={-Math.PI / 2} material={steel("#6e665e")} {...sh} />
          <mesh geometry={G.nozzle} rotation-z={-Math.PI / 2} scale={[0.93, 1, 0.93]} material={mat("blackPlastic", "#121315", { side: THREE.BackSide })} />
          <Petals m={steel("#5b5650")} />
          <mesh position={[-0.5, 0, 0]} rotation-y={-Math.PI / 2} material={burn > 0.03 ? glow("#ffb35a", 0.6 + 0.4 * q(burn)) : steel("#3a3d41")}><circleGeometry args={[0.34, 28]} /></mesh>
          {burn > 0.03 && (
            <group>
              <mesh position={[-0.84 - flameL / 2, 0, 0]} rotation-z={Math.PI / 2} material={glow(C.flame, 0.4 + 0.45 * q(burn))}><coneGeometry args={[0.33, flameL, 28, 1, true]} /></mesh>
              <mesh position={[-0.84 - flameL * 0.35, 0, 0]} rotation-z={Math.PI / 2} material={glow("#ffd27a", 0.5 + 0.4 * q(burn))}><coneGeometry args={[0.2, flameL * 0.7, 20, 1, true]} /></mesh>
              {Array.from({ length: 4 }, (_, i) => (
                <mesh key={i} position={[-1.2 - i * 0.6 * (0.5 + q(burn)) + 0.04 * Math.sin(f / 3 + i), 0, 0]} scale={[1.6, 1, 1]} material={glow(i % 2 ? "#ffb36b" : "#9fd3ff", (0.25 + 0.5 * q(burn)) * (1 - i * 0.18))}>
                  <sphereGeometry args={[0.18 - i * 0.022, 14, 10]} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}
      {/* the tailhook: hinge fitting, the long arm with black bands, the hook point with its throat, the damper */}
      <mesh position={[HORNET.hookHinge[0] + 0.1, HORNET.hookHinge[1] + 0.06, 0]} material={steel("#7b8188")}><BevelGeometry args={[0.4, 0.14, 0.3]} /></mesh>
      <group position={HORNET.hookHinge} rotation-z={hookA * DEG}>
        <mesh rotation-x={Math.PI / 2} material={steel("#c9ced4")}><cylinderGeometry args={[0.05, 0.05, 0.34, 12]} /></mesh>
        <mesh position={[-HORNET.hookLen / 2, 0, 0]} rotation-z={Math.PI / 2} material={hookM} {...sh}><cylinderGeometry args={[0.045, 0.065, HORNET.hookLen, 14]} /></mesh>
        {[-0.7, -1.3, -1.9].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#1d2023")}><cylinderGeometry args={[0.062, 0.062, 0.2, 14]} /></mesh>)}
        <group position={[-HORNET.hookLen, 0, 0]}>
          <mesh position={[-0.02, -0.04, 0]} material={steel("#8d949b")} {...sh}><BevelGeometry args={[0.26, 0.14, 0.13]} /></mesh>
          <mesh position={[-0.1, -0.1, 0]} rotation-z={Math.PI} material={steel("#a4abb2")}><torusGeometry args={[0.06, 0.035, 8, 14, Math.PI]} /></mesh>
          <mesh position={[0.04, -0.12, 0]} rotation-z={0.5} material={steel("#a4abb2")}><BevelGeometry args={[0.1, 0.07, 0.11]} /></mesh>
        </group>
      </group>
      <Rod a={damperBase} b={damperMid} r={0.045} m={steel("#6f767d")} />
      <Rod a={damperMid} b={armLug} r={0.022} m={chrome()} />
      {/* the nose leg: strut, chrome oleo, torque link, twin wheels, launch bar, taxi light; folds forward */}
      {gearK > 0.02 && (
        <group position={[5.3, -0.4, 0]} rotation-z={(1 - gearK) * 90 * DEG}>
          <mesh position={[0, -0.4, 0]} material={paintedMetal("#e9e9e5")} {...sh}><cylinderGeometry args={[0.08, 0.08, 0.8, 12]} /></mesh>
          <mesh position={[0, -0.98, 0]} material={chrome()} {...sh}><cylinderGeometry args={[0.05, 0.05, 0.6, 12]} /></mesh>
          <mesh position={[0.08, -0.95, 0]} rotation-z={0.4} material={steel("#7b8188")}><BevelGeometry args={[0.05, 0.35, 0.05]} /></mesh>
          <Wheel r={0.28} w={0.16} at={[0, -1.32, 0.15]} spin={wheelSpin} />
          <Wheel r={0.28} w={0.16} at={[0, -1.32, -0.15]} spin={wheelSpin} />
          <mesh position={[0, -1.32, 0]} rotation-x={Math.PI / 2} material={steel("#5d646c")}><cylinderGeometry args={[0.04, 0.04, 0.3, 10]} /></mesh>
          <mesh position={[0.42, -1.05, 0]} rotation-z={0.45} material={steel("#5e646b")}><BevelGeometry args={[0.75, 0.06, 0.1]} /></mesh>
          <mesh position={[0.12, -0.45, 0.09]} material={lamp("#fff3d0", 0.4)}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
        </group>
      )}
    </group>
  );
};

// =========================================================================================================================
// The landing deck
// =========================================================================================================================

export const DECK = {
  x0: -60, x1: 60, half: 20,
  /** the landing lane's edge lines (z) */
  laneHalf: 12,
  /** the four pendants' x (12 m apart), their height on the supports, radius (drawn a little thicker than the real
   * 35 mm so it reads), the deck-edge sheave slots' z and the pendant terminals' z */
  wires: [-26, -14, -2, 10] as const, wireY: 0.07, wireR: 0.03, endZ: 16, termZ: 15,
  sheaveR: 0.4,
  /** the gallery under the see-through patch: from the sheave, x -6..+4 and the edge inboard 5 m; floor 4 m down */
  gallery: { back: 6, fwd: 4, inboard: 5, depth: 4.2 },
  catwalkY: -1.3, catwalkW: 1.8,
  island: { x0: 20, x1: 44, z0: 25, z1: 32, h: 10 },
  colors: { deck: "#4d5155", hull: "#7d858c", wire: "#b6bbc1", purchase: "#8a8e93", lit: "#ffcf3a", cable: "#38e1ff", see: "#38e1ff", bolt: "#5c6166" },
} as const;

const wireX = (i: number) => DECK.wires[Math.max(0, Math.min(DECK.wires.length - 1, Math.round(i)))]!;

/** The purchase cable's way from the deck-edge slot down over two sheaves to the gallery's back wall and on toward
 * the engine (−x), for wire `wire` on side `side` (+1 starboard +z, −1 port). */
export function deckCablePath(wire = 2, side: 1 | -1 = -1): V3[] {
  const x = wireX(wire), s = side, R = DECK.sheaveR, y0 = DECK.wireY, z = DECK.endZ;
  const c1: [number, number] = [y0 - R, z]; // sheave 1 centre (y, z), axle along x
  const arc1: V3[] = [0.25, 0.5, 0.75].map((t) => {
    const a = Math.PI / 2 - t * (Math.PI / 2);
    return [x, c1[0] + Math.sin(a) * R, s * (c1[1] + Math.cos(a) * R)];
  });
  const yb = -3.0; // sheave 2 centre height, axle along z: turns the cable from down to −x
  const arc2: V3[] = [0.25, 0.5, 0.75].map((t) => {
    const a = t * (Math.PI / 2);
    return [x - R + Math.cos(a) * R, yb - Math.sin(a) * R, s * (z + R)];
  });
  return [[x, y0, s * z], ...arc1, [x, c1[0], s * (z + R)], [x, yb, s * (z + R)], ...arc2, [x - R, yb - R, s * (z + R)], [x - DECK.gallery.back - 4, yb - R, s * (z + R)]];
}

export type DeckPointName = "centre" | "ramp" | "wire0" | "wire1" | "wire2" | "wire3" | "wire" | "hook" | "sheave" | "slot"
  | "terminal" | "gallery" | "island" | "mast" | "catwalk";
export type DeckPointOpts = { wire?: number; side?: 1 | -1; pull?: number };

/** Named points on the deck (y = 0 the deck top). `wire` / `side` pick the pendant and edge; `pull` moves "hook". */
export function deckPoint(name: DeckPointName, opts: DeckPointOpts = {}): V3 {
  const w = opts.wire ?? 2, s = opts.side ?? -1, x = wireX(w);
  switch (name) {
    case "ramp": return [DECK.x0, 0, 0];
    case "wire0": return [wireX(0), DECK.wireY, 0];
    case "wire1": return [wireX(1), DECK.wireY, 0];
    case "wire2": return [wireX(2), DECK.wireY, 0];
    case "wire3": return [wireX(3), DECK.wireY, 0];
    case "wire": return [x, DECK.wireY, 0];
    case "hook": return [x + (opts.pull ?? 0), DECK.wireY, 0];
    case "sheave": return [x, DECK.wireY - DECK.sheaveR, s * DECK.endZ];
    case "slot": return [x, 0, s * DECK.endZ];
    case "terminal": return [x, DECK.wireY, s * DECK.termZ];
    case "gallery": return [x - 1, -2.4, s * (DECK.endZ - 0.5)];
    case "island": return [(DECK.island.x0 + DECK.island.x1) / 2, DECK.island.h / 2, (DECK.island.z0 + DECK.island.z1) / 2];
    case "mast": return [34, 26, 28.5];
    case "catwalk": return [x, DECK.catwalkY, s * (DECK.half + DECK.catwalkW / 2)];
    case "centre": default: return [0, 0, 0];
  }
}

/** The deck seen from above: u = (x + 60) / 120, v = (z + 20) / 40. Non-skid grit, plate seams, patches, tyre marks,
 * the lane's edge lines, the dashed centreline, the red-and-white foul line, the ramp stripes and the wire marks. */
function deckTex(): THREE.CanvasTexture {
  const P = 20, W = 120 * P, H = 40 * P;
  const X = (x: number) => (x - DECK.x0) * P;
  const Z = (z: number) => (DECK.half - z) * P;
  return canvasTex("cd-deck", W, H, (g) => {
    g.fillStyle = DECK.colors.deck; g.fillRect(0, 0, W, H);
    // non-skid applied in patches: slightly different greys
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(${rnd("cdp", i) > 0.5 ? "95,99,104" : "58,61,65"},${0.15 + rnd("cdq", i) * 0.2})`;
      g.fillRect(rnd("cdx", i) * W, rnd("cdy", i) * H, 60 + rnd("cdw", i) * 200, 40 + rnd("cdh", i) * 120);
    }
    // grit
    for (let i = 0; i < 40000; i++) {
      const v = rnd("cdg", i);
      g.fillStyle = v > 0.5 ? `rgba(190,194,198,${0.1 + rnd("cda", i) * 0.15})` : `rgba(15,17,20,${0.15 + rnd("cdb", i) * 0.2})`;
      g.fillRect(rnd("cgx", i) * W, rnd("cgy", i) * H, 1 + rnd("cgw", i) * 3, 1 + rnd("cgh", i) * 2);
    }
    // plate seams
    g.strokeStyle = "rgba(25,27,30,0.4)"; g.lineWidth = 1.5;
    for (let x = 0; x <= 120; x += 3) { g.beginPath(); g.moveTo(x * P, 0); g.lineTo(x * P, H); g.stroke(); }
    for (let z = 0; z <= 40; z += 2.5) { g.beginPath(); g.moveTo(0, z * P); g.lineTo(W, z * P); g.stroke(); }
    // tyre marks through the wires: long rubber streaks along x near the centreline
    for (let i = 0; i < 140; i++) {
      const x0 = X(-45 + rnd("ctm", i) * 60), z0 = Z((rnd("ctz", i) - 0.5) * 9);
      g.fillStyle = `rgba(14,14,16,${0.08 + rnd("cto", i) * 0.18})`;
      g.fillRect(x0, z0, 80 + rnd("ctl", i) * 380, 3 + rnd("ctw", i) * 4);
    }
    // oil and hook scuffs round the wires
    DECK.wires.forEach((wx, j) => {
      for (let i = 0; i < 30; i++) {
        g.fillStyle = `rgba(20,20,22,${0.08 + rnd(`cws${j}`, i) * 0.15})`;
        g.beginPath(); g.ellipse(X(wx + rnd(`cwx${j}`, i) * 8), Z((rnd(`cwz${j}`, i) - 0.5) * 8), 6 + rnd(`cwr${j}`, i) * 20, 3 + rnd(`cwq${j}`, i) * 8, 0, 0, Math.PI * 2); g.fill();
      }
    });
    // the lane's edge lines, the dashed centreline
    g.fillStyle = "#e9e9e4";
    for (const s of [-1, 1]) g.fillRect(X(DECK.x0 + 1), Z(s * DECK.laneHalf) - 4, W - 2 * P, 8);
    for (let x = DECK.x0 + 2; x < DECK.x1; x += 6) g.fillRect(X(x), Z(0) - 3, 3 * P, 6);
    // the foul line: red and white, outboard of the lane on the island side
    for (let x = DECK.x0 + 1, i = 0; x < DECK.x1; x += 1.5, i++) { g.fillStyle = i % 2 ? "#e9e9e4" : "#b3352e"; g.fillRect(X(x), Z(DECK.laneHalf + 2.5) - 4, 1.5 * P, 8); }
    // deck edge lines
    g.fillStyle = "#d8d8d2";
    for (const s of [-1, 1]) g.fillRect(0, Z(s * (DECK.half - 0.4)) - 3, W, 6);
    // the ramp: stripes at the stern end
    for (let z = -DECK.half; z < DECK.half; z += 2) { g.fillStyle = "#e9e9e4"; g.fillRect(X(DECK.x0), Z(z + 1), 2 * P, P); }
    // wire marks: short white bars where each pendant lies, and the slot boxes at the edges
    DECK.wires.forEach((wx) => {
      for (const s of [-1, 1]) {
        g.fillStyle = "#e9e9e4"; g.fillRect(X(wx) - 4, Z(s * (DECK.laneHalf - 0.5)) - 20, 8, 40);
        g.strokeStyle = "#d8c23a"; g.lineWidth = 3; g.strokeRect(X(wx - 1.2), Z(s * DECK.endZ) - 1.4 * P, 2.4 * P, 2.8 * P);
      }
    });
  });
}

const deckMats = new Map<string, THREE.MeshStandardMaterial>();
/** The deck's material; `o` < 1 makes it see-through (a cached copy per opacity step). */
function deckMat(o = 1): THREE.MeshStandardMaterial {
  const key = q(o, 20).toFixed(2);
  let m = deckMats.get(key);
  if (!m) {
    m = finish(new THREE.MeshStandardMaterial({ map: deckTex(), roughness: 0.9, metalness: 0.15, transparent: o < 1, opacity: o, depthWrite: o >= 1 }), "concrete");
    deckMats.set(key, m);
  }
  return m;
}

/** A flat deck geometry from a shape in (x, −z), facing up, with UVs on the deck texture. */
function deckGeometry(shape: THREE.Shape): THREE.BufferGeometry {
  const g = new THREE.ShapeGeometry(shape, 4);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - DECK.x0) / (DECK.x1 - DECK.x0);
    uv[i * 2 + 1] = (p.getZ(i) + DECK.half) / (2 * DECK.half);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/** A bowed leaf-spring wire support, its arch along x (0.9 long, crown 0.06 up), 0.1 wide. */
function springGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.45, 0); s.quadraticCurveTo(0, 0.11, 0.45, 0); s.lineTo(0.45, 0.012); s.quadraticCurveTo(0, 0.124, -0.45, 0.012); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 12 });
  g.translate(0, 0, -0.05);
  return g;
}

export type CarrierDeckProps = {
  f?: number; hit?: number | number[];
  /** the wire the hook takes (0..3, 0 nearest the stern); −1 none */
  catchWire?: number;
  /** metres the caught wire has been pulled along +x (from its rest line) */
  pull?: number;
  /** the hook's point (overrides `pull`): the caught wire runs from its two deck-edge ends to here */
  hookAt?: V3;
  /** metres of purchase cable paid out of each slot (the terminals slide toward the hook); default follows the V */
  ends?: number;
  /** the caught wire glows 0..1; the purchase cable glows (cyan) 0..1 */
  wireLit?: number; cableLit?: number;
  /** the deck round one slot turns see-through 0..1, showing the purchase cable below; which wire and side */
  see?: number; seeWire?: number; seeSide?: 1 | -1;
  /** illustration: the wire ends bolted to the deck instead (0..1, at 0.5 it switches) */
  tied?: number;
  /** illustration: the tied wire frays (0..0.3), parts (≈0.3) and its halves whip back (to 1) */
  snap?: number;
  /** how far back toward its bolt each snapped half ends, 0..1 of the way (default 0.72) */
  recoil?: number;
  /** the island on its sponson (default true), the catwalks (default true) */
  island?: boolean; catwalks?: boolean;
  /** illustration: the wires and cables drawn this many times thicker so they read from a distance (default 1) */
  thick?: number;
};

export const CarrierDeck: React.FC<CarrierDeckProps> = ({
  f = 0, hit, catchWire = 2, pull = 0, hookAt, ends, wireLit = 0, cableLit = 0, see = 0, seeWire, seeSide = -1,
  tied = 0, snap = 0, recoil = 0.72, island = true, catwalks = true, thick = 1,
}) => {
  const WR = DECK.wireR * Math.max(0.2, thick);
  const k = 1 + 0.01 * punch(f, hit);
  const C = DECK.colors;
  const sw = seeWire ?? (catchWire >= 0 ? catchWire : 2);
  const sx = wireX(sw), ss = seeSide;
  const gal = DECK.gallery;
  const seeK = q(see, 20);
  const isTied = tied >= 0.5;

  // the deck top with the gallery's hole, the patch that fills it, and the underside
  const G = useMemo(() => {
    const z0 = ss * (DECK.endZ - gal.inboard), z1 = ss * (DECK.half - 0.3);
    const hx0 = sx - gal.back, hx1 = sx + gal.fwd;
    const hz0 = Math.min(z0, z1), hz1 = Math.max(z0, z1);
    const outer = new THREE.Shape();
    outer.moveTo(DECK.x0, -DECK.half); outer.lineTo(DECK.x1, -DECK.half); outer.lineTo(DECK.x1, DECK.half); outer.lineTo(DECK.x0, DECK.half); outer.closePath();
    const hole = new THREE.Path();
    hole.moveTo(hx0, -hz0); hole.lineTo(hx0, -hz1); hole.lineTo(hx1, -hz1); hole.lineTo(hx1, -hz0); hole.closePath();
    outer.holes.push(hole);
    const top = deckGeometry(outer);
    const patch = deckGeometry(poly([[hx0, -hz0], [hx1, -hz0], [hx1, -hz1], [hx0, -hz1]]));
    return { top, patch, hole: { x0: hx0, x1: hx1, z0: hz0, z1: hz1 }, spring: springGeometry() };
  }, [sx, ss, gal.back, gal.fwd, gal.inboard]);

  const H = G.hole;
  const wireM = steel(C.wire);
  const purchaseM = cableLit > 0.04 ? lamp(C.cable, cableLit) : steel(C.purchase);
  const caughtM = wireLit > 0.04 ? lamp(C.lit, wireLit) : wireM;
  const slotM = mat("blackPlastic", "#101214");
  const edgeM = paintedMetal("#5a6066");
  const hullM = paintedMetal(C.hull);

  // the caught wire's hook point
  const cx = catchWire >= 0 ? wireX(catchWire) : 0;
  const hook: V3 | null = catchWire >= 0 && (hookAt || pull > 0.01) ? (hookAt ?? [cx + pull, DECK.wireY, 0]) : null;

  // leaf-spring supports under every wire (flattened under a caught one)
  const springs = useMemo(() => {
    const out: Xf[] = [];
    DECK.wires.forEach((wx, i) => {
      const flat = hook && i === catchWire;
      for (let j = 0; j < 10; j++) out.push({ p: [wx, 0, -13.5 + j * 3], s: [1, flat ? 0.2 : 1, 1] });
    });
    return out;
  }, [hook, catchWire]);

  // tie-down rings in a grid, deck lights along the centreline and the lane edges
  const tiedowns = useMemo(() => {
    const out: Xf[] = [];
    for (let x = DECK.x0 + 2; x < DECK.x1; x += 3.6) for (let z = -DECK.half + 2; z < DECK.half - 1; z += 3.6) {
      if (Math.abs(z) < 1) continue;
      out.push({ p: [x + (Math.round(z) % 2) * 1.8, 0.008, z], r: [-Math.PI / 2, 0, 0] });
    }
    return out;
  }, []);
  const lights = useMemo(() => {
    const out: Xf[] = [];
    for (let x = DECK.x0 + 4; x < DECK.x1; x += 12) { out.push({ p: [x, 0.01, 0] }); out.push({ p: [x + 6, 0.01, DECK.laneHalf + 0.6] }); out.push({ p: [x + 6, 0.01, -DECK.laneHalf - 0.6] }); }
    return out;
  }, []);
  // catwalk grating bars and rail posts
  const grate = useMemo(() => {
    const out: Xf[] = [];
    for (const s of [-1, 1]) for (let x = DECK.x0 + 0.2; x < DECK.x1; x += 0.3) out.push({ p: [x, DECK.catwalkY, s * (DECK.half + DECK.catwalkW / 2)] });
    return out;
  }, []);
  const posts = useMemo(() => {
    const out: Xf[] = [];
    for (const s of [-1, 1]) for (let x = DECK.x0 + 1; x < DECK.x1; x += 2.4) out.push({ p: [x, DECK.catwalkY + 0.55, s * (DECK.half + DECK.catwalkW - 0.05)] });
    return out;
  }, []);

  /** The fittings at one end of a wire: slot, sheave, purchase stub, terminal (or the deck bolt when tied). */
  const end = (x: number, s: 1 | -1, term: V3, legDir: V3 | null, key: string, lit: boolean) => {
    const slot: V3 = [x, DECK.wireY, s * DECK.endZ];
    const dir = legDir ?? [0, 0, -s];
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
    if (isTied) {
      return (
        <group key={key}>
          <mesh position={[x, 0.06, s * DECK.endZ]} material={paintedMetal(C.bolt)} {...sh}><BevelGeometry args={[1.1, 0.12, 1.1]} /></mesh>
          {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([dx, dz], i) => (
            <mesh key={i} position={[x + dx!, 0.16, s * DECK.endZ + dz!]} material={steel("#8d949b")}><cylinderGeometry args={[0.09, 0.09, 0.09, 6]} /></mesh>
          ))}
          <mesh position={[x, 0.26, s * DECK.endZ]} material={steel("#9aa1a9")} {...sh}><cylinderGeometry args={[0.26, 0.28, 0.2, 6]} /></mesh>
          <mesh position={[x, DECK.wireY + 0.32, s * DECK.endZ]} rotation-y={Math.PI / 2} material={steel("#b5bcc4")}><torusGeometry args={[0.14, 0.04, 10, 20]} /></mesh>
        </group>
      );
    }
    return (
      <group key={key}>
        {/* the slot in the deck, its yellow-edged cover frame, the sheave turning the cable down */}
        <mesh position={[x, 0.004, s * DECK.endZ]} rotation-x={-Math.PI / 2} material={slotM}><planeGeometry args={[0.7, 1.3]} /></mesh>
        <mesh position={[x, DECK.wireY - DECK.sheaveR, s * DECK.endZ]} rotation-z={Math.PI / 2} material={steel("#6d737a")} {...sh}><cylinderGeometry args={[DECK.sheaveR, DECK.sheaveR, 0.16, 28]} /></mesh>
        <mesh position={[x, DECK.wireY - DECK.sheaveR, s * DECK.endZ]} rotation-z={Math.PI / 2} material={steel("#a3a9b0")}><cylinderGeometry args={[0.09, 0.09, 0.4, 12]} /></mesh>
        {/* the purchase cable stub from slot to terminal, the swaged terminal */}
        <Rod a={slot} b={term} r={WR * 1.05} m={lit ? purchaseM : steel(C.purchase)} seg={8} />
        <mesh position={term} quaternion={quat} material={steel("#9aa1a9")} {...sh}><cylinderGeometry args={[0.07, 0.06, 0.38, 12]} /></mesh>
        <mesh position={term} quaternion={quat} material={steel("#7d848c")}><torusGeometry args={[0.075, 0.018, 6, 14]} /></mesh>
      </group>
    );
  };

  // ---- the wires
  const wires = DECK.wires.map((x, i) => {
    const caught = hook && i === catchWire;
    if (!caught) {
      const tz = isTied ? DECK.endZ : DECK.termZ;
      return (
        <group key={`w${i}`}>
          <Rod a={[x, DECK.wireY + 0.03, -tz]} b={[x, DECK.wireY + 0.03, tz]} r={WR} m={wireM} seg={8} />
          {([1, -1] as const).map((s) => end(x, s, [x, DECK.wireY + 0.03, s * DECK.termZ], null, `e${s}`, false))}
        </group>
      );
    }
    const Hk = hook!;
    const legs = ([1, -1] as const).map((s) => {
      const S: V3 = [x, DECK.wireY, s * DECK.endZ];
      const d = new THREE.Vector3(Hk[0] - S[0], Hk[1] - S[1], Hk[2] - S[2]);
      const len = d.length();
      d.normalize();
      const auto = Math.max(0, len - DECK.endZ);
      const out = isTied ? 0 : Math.min(len - 0.3, (DECK.endZ - DECK.termZ) + (ends ?? auto));
      const T: V3 = [S[0] + d.x * out, S[1] + d.y * out, S[2] + d.z * out];
      return { s, S, T, dir: [d.x, d.y, d.z] as V3, len };
    });
    // snapping: fray (0..0.3), part (0.3), halves whip back toward their ends (0.3..1)
    const sn = isTied ? c01(snap) : 0;
    const parted = sn > 0.3;
    const r = c01((sn - 0.3) / 0.7);
    const eo = 1 - Math.pow(1 - r, 3);
    const halves = parted ? legs.map(({ s, S }) => {
      const E: V3 = [Hk[0] + (S[0] - Hk[0]) * recoil * eo + Math.sin(r * Math.PI) * 5, Hk[1] + Math.sin(r * Math.PI) * 2.4, Hk[2] + (S[2] - Hk[2]) * recoil * eo];
      const pts: V3[] = Array.from({ length: 13 }, (_, j) => {
        const u = j / 12;
        const w = Math.sin(u * Math.PI * 3 - r * 12) * (1 - r) * 1.6 * u;
        return [S[0] + (E[0] - S[0]) * u + w, S[1] + (E[1] - S[1]) * u + Math.abs(w) * 0.4 + Math.sin(u * Math.PI) * 0.5 * (1 - r), S[2] + (E[2] - S[2]) * u];
      });
      return { s, pts, E };
    }) : [];
    return (
      <group key={`w${i}`}>
        {!parted && legs.map(({ s, T }) => <Rod key={`p${s}`} a={T} b={Hk} r={WR} m={caughtM} seg={8} />)}
        {legs.map(({ s, S, T, dir }) => end(x, s, isTied ? S : T, [-dir[0], -dir[1], -dir[2]], `e${s}`, true))}
        {/* fraying: broken outer strands sticking out round the hook point */}
        {sn > 0.02 && !parted && Array.from({ length: 7 }, (_, j) => {
          const a = (j / 7) * Math.PI * 2 + rnd("fray", j);
          const L = 0.12 + (sn / 0.3) * 0.45 * (0.6 + 0.4 * rnd("frl", j));
          return <Rod key={`fr${j}`} a={Hk} b={[Hk[0] + Math.cos(a) * L * 0.6, Hk[1] + Math.abs(Math.sin(a)) * L, Hk[2] + (rnd("frz", j) - 0.5) * L * 1.4]} r={0.006} m={wireM} seg={5} shadow={false} />;
        })}
        {sn > 0.22 && sn < 0.45 && <mesh position={Hk} material={glow("#fff1b0", q(1 - Math.abs(sn - 0.3) / 0.15))}><sphereGeometry args={[0.35, 16, 12]} /></mesh>}
        {halves.map(({ s, pts, E }) => (
          <group key={`h${s}`}>
            <Cable pts={pts} r={WR} m={caughtM} />
            {Array.from({ length: 6 }, (_, j) => {
              const a = (j / 6) * Math.PI * 2 + rnd(`wh${s}`, j);
              const L = 0.25 + 0.5 * r;
              return <Rod key={j} a={E} b={[E[0] + Math.cos(a) * L, E[1] + Math.sin(a) * L, E[2] + (rnd(`whz${s}`, j) - 0.5) * L]} r={0.007} m={wireM} seg={5} shadow={false} />;
            })}
          </group>
        ))}
      </group>
    );
  });

  // the purchase cable below the see-through patch
  const below = seeK > 0.02 ? deckCablePath(sw, ss) : [];
  const caughtHere = hook && sw === catchWire && !isTied;

  return (
    <group scale={k}>
      {/* the deck top (with the gallery's hole), the patch that fills it, the underside */}
      <mesh geometry={G.top} material={deckMat(1)} receiveShadow />
      <mesh geometry={G.patch} position={[0, 0.002, 0]} material={deckMat(1 - 0.88 * seeK)} receiveShadow={seeK < 0.5} />
      {seeK > 0.02 && (
        <group>
          {/* the see-through edge: a thin cyan frame round the patch */}
          {[[H.x0, H.z0, H.x1, H.z0], [H.x0, H.z1, H.x1, H.z1], [H.x0, H.z0, H.x0, H.z1], [H.x1, H.z0, H.x1, H.z1]].map(([a, b, c, d], i) => (
            <Rod key={i} a={[a!, 0.03, b!]} b={[c!, 0.03, d!]} r={0.035} m={glow(C.see, 0.3 + 0.6 * seeK)} seg={6} shadow={false} />
          ))}
          {/* the gallery: floor, walls (inside faces), deck beams, a lamp */}
          <mesh position={[(H.x0 + H.x1) / 2, -gal.depth / 2, (H.z0 + H.z1) / 2]} material={mat("blackPlastic", "#2a2f35", { side: THREE.BackSide })}>
            <boxGeometry args={[H.x1 - H.x0, gal.depth, H.z1 - H.z0]} />
          </mesh>
          {[H.x0 + 2, H.x0 + 5, H.x0 + 8].map((bx) => <mesh key={bx} position={[bx, -0.35, (H.z0 + H.z1) / 2]} material={paintedMetal("#8b9299")}><BevelGeometry args={[0.2, 0.6, H.z1 - H.z0 - 0.05]} /></mesh>)}
          <mesh position={[(H.x0 + H.x1) / 2, -gal.depth + 0.05, (H.z0 + H.z1) / 2]} rotation-x={-Math.PI / 2} material={steel("#5f656b")}><planeGeometry args={[H.x1 - H.x0 - 0.1, H.z1 - H.z0 - 0.1]} /></mesh>
          <mesh position={[H.x0 + 0.3, -1.2, (H.z0 + H.z1) / 2]} material={lamp("#fff0c8", 0.6)}><BevelGeometry args={[0.1, 0.2, 1.2]} /></mesh>
          {/* the purchase cable going down, the lower sheave on its bracket */}
          <Cable pts={below} r={WR * 1.6} m={caughtHere || cableLit > 0.04 ? purchaseM : steel(C.purchase)} />
          <group position={[sx - DECK.sheaveR, -3.0, ss * (DECK.endZ + DECK.sheaveR)]}>
            <mesh rotation-x={Math.PI / 2} material={steel("#6d737a")} {...sh}><cylinderGeometry args={[DECK.sheaveR, DECK.sheaveR, 0.16, 28]} /></mesh>
            <mesh rotation-x={Math.PI / 2} material={steel("#a3a9b0")}><cylinderGeometry args={[0.09, 0.09, 0.5, 12]} /></mesh>
            <mesh position={[0, 0.7, 0]} material={paintedMetal("#6b737a")}><BevelGeometry args={[0.3, 1.2, 0.5]} /></mesh>
          </group>
          <mesh position={[sx, -0.4 - DECK.wireY, ss * DECK.endZ]} material={paintedMetal("#6b737a")}><BevelGeometry args={[0.9, 0.25, 1.2]} /></mesh>
        </group>
      )}
      {/* tie-down rings, the deck lights */}
      <Inst items={tiedowns} m={steel("#3e4246")}><torusGeometry args={[0.1, 0.015, 4, 12]} /></Inst>
      <Inst items={lights} m={lamp("#fff4dc", 0.5)}><cylinderGeometry args={[0.1, 0.12, 0.02, 12]} /></Inst>
      {/* the wires on their leaf-spring supports */}
      <Inst items={springs} m={steel("#7d848b")} shadow><primitive object={G.spring} attach="geometry" /></Inst>
      {wires}
      {/* the deck edge: coaming, hull sides, the stern's round-down */}
      {([1, -1] as const).map((s) => (
        <group key={`edge${s}`}>
          <mesh position={[0, 0.04, s * (DECK.half - 0.05)]} material={edgeM} {...sh}><BevelGeometry args={[DECK.x1 - DECK.x0, 0.1, 0.12]} /></mesh>
          <mesh position={[0, -3.2, s * DECK.half]} material={hullM} receiveShadow><boxGeometry args={[DECK.x1 - DECK.x0, 6.3, 0.2]} /></mesh>
        </group>
      ))}
      <mesh position={[DECK.x0, -0.35, 0]} rotation-x={Math.PI / 2} material={hullM}><cylinderGeometry args={[0.35, 0.35, DECK.half * 2, 16, 1, false, Math.PI, Math.PI / 2]} /></mesh>
      <mesh position={[DECK.x0 - 0.17, -3.4, 0]} material={hullM}><boxGeometry args={[0.2, 6, DECK.half * 2]} /></mesh>
      {/* the catwalks: grating, stringers, posts and two rails */}
      {catwalks && (
        <group>
          <Inst items={grate} m={steel("#5a5f64")}><boxGeometry args={[0.05, 0.05, DECK.catwalkW]} /></Inst>
          <Inst items={posts} m={paintedMetal("#8d949b")}><cylinderGeometry args={[0.025, 0.025, 1.1, 6]} /></Inst>
          {([1, -1] as const).map((s) => (
            <group key={`cw${s}`}>
              {[DECK.half + 0.05, DECK.half + DECK.catwalkW - 0.05].map((z) => <mesh key={z} position={[0, DECK.catwalkY - 0.08, s * z]} material={paintedMetal("#6b7279")}><boxGeometry args={[DECK.x1 - DECK.x0, 0.14, 0.06]} /></mesh>)}
              {[0.55, 1.05].map((y) => <mesh key={y} position={[0, DECK.catwalkY + y, s * (DECK.half + DECK.catwalkW - 0.05)]} rotation-z={Math.PI / 2} material={paintedMetal("#8d949b")}><cylinderGeometry args={[0.025, 0.025, DECK.x1 - DECK.x0, 6]} /></mesh>)}
            </group>
          ))}
        </group>
      )}
      {/* the island on its sponson (starboard): tiers, bridge windows, radar faces, the mast */}
      {island && <Island />}
    </group>
  );
};

const Island: React.FC = () => {
  const I = DECK.island;
  const grey = paintedMetal("#8a9299");
  const greyD = paintedMetal("#757d84");
  const win = mat("glossy", "#0e1720", { emissive: "#ffd9a0", emissiveIntensity: 0.12 });
  const cx = (I.x0 + I.x1) / 2, cz = (I.z0 + I.z1) / 2;
  return (
    <group>
      <mesh position={[(I.x0 + I.x1) / 2 + 1, -0.3, DECK.half + 7.5]} material={paintedMetal("#555a5f")} receiveShadow><BevelGeometry args={[I.x1 - I.x0 + 14, 0.6, 15]} /></mesh>
      <mesh position={[cx, I.h / 2, cz]} material={grey} {...sh}><BevelGeometry args={[I.x1 - I.x0, I.h, I.z1 - I.z0]} /></mesh>
      <mesh position={[cx + 1, I.h + 3, cz]} material={grey} {...sh}><BevelGeometry args={[16, 6, 6]} /></mesh>
      <mesh position={[cx + 2, I.h + 7, cz]} material={greyD} {...sh}><BevelGeometry args={[11, 2.2, 7.2]} /></mesh>
      {/* window strips: primary flight control and the bridge */}
      {[I.h + 5.6, I.h + 7.2].map((y) => <mesh key={y} position={[cx + 2, y, cz - 3.62]} material={win}><boxGeometry args={[10.6, 0.8, 0.05]} /></mesh>)}
      <mesh position={[cx + 7.6, I.h + 7.2, cz]} material={win}><boxGeometry args={[0.05, 0.8, 6.8]} /></mesh>
      {/* radar faces and doors */}
      {[cx - 4, cx + 6].map((x) => <mesh key={x} position={[x, I.h + 3.2, cz - 3.05]} rotation-x={-0.15} material={greyD}><BevelGeometry args={[3, 3, 0.2]} /></mesh>)}
      {[I.x0 + 2, I.x0 + 8, I.x0 + 16].map((x) => <mesh key={x} position={[x, 1.2, I.z0 - 0.02]} material={paintedMetal("#62696f")}><boxGeometry args={[1.0, 2.2, 0.06]} /></mesh>)}
      {/* the mast: four legs, cross bars, a platform, a rotating dish and a whip */}
      <group position={[34, I.h + 8, 28.5]}>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Rod key={i} a={[a! * 1.2, 0, b! * 1.2]} b={[a! * 0.4, 12, b! * 0.4]} r={0.12} m={grey} seg={6} />)}
        {[3, 6, 9].map((y) => <mesh key={y} position={[0, y, 0]} material={grey}><boxGeometry args={[2.2 - y * 0.13, 0.15, 2.2 - y * 0.13]} /></mesh>)}
        <mesh position={[0, 12, 0]} material={greyD}><BevelGeometry args={[2.4, 0.3, 2.4]} /></mesh>
        <mesh position={[0, 13, 0]} rotation-x={-0.3} material={paintedMetal("#9aa1a8")}><BevelGeometry args={[3.2, 1.2, 0.2]} /></mesh>
        <Rod a={[0, 12, 0]} b={[0, 17, 0]} r={0.05} m={steel("#9aa1a8")} seg={6} />
      </group>
    </group>
  );
};

// =========================================================================================================================
// The arresting engine
// =========================================================================================================================

export const ENG = {
  /** the cylinder's axis height above the floor, its ends, outer and bore radii */
  Y: 1.3, cylX0: -6, cylX1: 1.0, cylR: 0.55, boreR: 0.44, ramR: 0.3,
  /** the fixed sheave banks' x; the crosshead's x at full stroke and its travel */
  fixedX: 1.9, crossMin: 2.8, travel: 5.0,
  sheaveR: 0.6, sheaveT: 0.15, bankN: 4, bankZ0: 0.45, bankDz: 0.19,
  valveX: -6.85, orificeZ: -0.3,
  accum: [-6.85, 0, -2.75] as V3, accumR: 0.6, accumH: 2.6,
  /** the lead cable leaves the fairlead straight up to this height (toward the deck) */
  leadUp: 6,
  colors: { cyl: "#6b7880", frame: "#4d5860", fluid: "#ffb340", valve: "#7a8389", wheel: "#c2372d", accum: "#55728a", casing: "#58646c", glass: "#cfe6f0" },
} as const;

/** the casing's centre x and length (clear of the fixed sheave banks) */
const CAS_X = (ENG.cylX0 + ENG.cylX1) / 2 - 0.55, CAS_W = ENG.cylX1 - ENG.cylX0 + 1.2;
const SADDLES = [-5.2, -3.4, -1.6, 0.2];
const ramLen = ENG.crossMin + ENG.travel - ENG.cylX1 + 0.5;
const crossX = (stroke: number) => ENG.crossMin + ENG.travel * (1 - c01(stroke));
const bankZs = (): number[] => {
  const out: number[] = [];
  for (let i = 0; i < ENG.bankN; i++) { const z = ENG.bankZ0 + i * ENG.bankDz; out.push(z, -z); }
  return out.sort((a, b) => a - b);
};
const leadZ = ENG.bankZ0 + (ENG.bankN - 1) * ENG.bankDz;

export type EngPointName = "cylinder" | "ram" | "crosshead" | "valve" | "orifice" | "sheaves" | "fixedSheaves" | "accumulator"
  | "gauge" | "leadOut" | "fairlead" | "gland" | "centre";

/** Named points of the engine (floor at y = 0) at a stroke 0..1. */
export function engPoint(name: EngPointName, stroke = 0): V3 {
  const xc = crossX(stroke);
  switch (name) {
    case "cylinder": return [(ENG.cylX0 + ENG.cylX1) / 2, ENG.Y, 0];
    case "ram": return [(ENG.cylX1 + xc) / 2, ENG.Y, 0];
    case "crosshead": return [xc, ENG.Y, 0];
    case "sheaves": return [xc, ENG.Y, 0];
    case "fixedSheaves": return [ENG.fixedX, ENG.Y, 0];
    case "valve": return [ENG.valveX, ENG.Y, 0];
    case "orifice": return [ENG.valveX, ENG.Y, ENG.orificeZ];
    case "accumulator": return [ENG.accum[0], ENG.accum[1] + 0.3 + ENG.accumH / 2, ENG.accum[2]];
    case "gauge": return [ENG.accum[0] + ENG.accumR + 0.05, 1.9, ENG.accum[2]];
    case "gland": return [ENG.cylX1, ENG.Y, 0];
    case "fairlead": return [ENG.fixedX - 1.55, ENG.Y + ENG.sheaveR + 0.35, leadZ];
    case "leadOut": return [ENG.fixedX - 1.9, ENG.Y + ENG.leadUp, leadZ];
    case "centre": default: return [0, ENG.Y, 0];
  }
}

/** A sheave: grooved disc on a hub with lightening holes (so its turn reads), axle along z. */
const Sheave: React.FC<{ at: V3; r: number; t: number; spin: number; m: THREE.Material }> = ({ at, r, t, spin, m }) => {
  const geo = useMemo(() => new THREE.LatheGeometry(
    [[0.12 * r, -t / 2], [r * 0.98, -t / 2], [r, -t * 0.4], [r * 0.9, -t * 0.12], [r * 0.9, t * 0.12], [r, t * 0.4], [r * 0.98, t / 2], [0.12 * r, t / 2]]
      .map(([a, b]) => new THREE.Vector2(a!, b!)), 32,
  ), [r, t]);
  return (
    <group position={at} rotation-z={spin}>
      <mesh geometry={geo} rotation-x={Math.PI / 2} material={m} {...sh} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0]} rotation-x={Math.PI / 2} material={mat("blackPlastic", "#16181b")}><cylinderGeometry args={[r * 0.14, r * 0.14, t * 1.02, 12]} /></mesh>;
      })}
      <mesh rotation-x={Math.PI / 2} material={paintedMetal("#d2a32a")}><cylinderGeometry args={[r * 0.2, r * 0.2, t * 1.15, 16]} /></mesh>
    </group>
  );
};

/** One bank of sheaves on a stub axle between side plates, at x. */
const SheaveBank: React.FC<{ x: number; spin: number; frame: THREE.Material; sheaveM: THREE.Material }> = ({ x, spin, frame, sheaveM }) => (
  <group>
    {bankZs().map((z) => <Sheave key={z} at={[x, ENG.Y, z]} r={ENG.sheaveR} t={ENG.sheaveT} spin={spin} m={sheaveM} />)}
    {([1, -1] as const).map((s) => (
      <group key={s}>
        <mesh position={[x, ENG.Y, s * 0.3]} material={frame} {...sh}><BevelGeometry args={[1.5, 1.6, 0.08]} /></mesh>
        <mesh position={[x, ENG.Y, s * 1.2]} material={frame} {...sh}><BevelGeometry args={[1.5, 1.6, 0.08]} /></mesh>
        <mesh position={[x, ENG.Y, s * 0.75]} rotation-x={Math.PI / 2} material={steel("#a3a9b0")}><cylinderGeometry args={[0.07, 0.07, 1.0, 12]} /></mesh>
        {[1.24, 0.26].map((z) => <mesh key={z} position={[x, ENG.Y, s * z]} rotation-x={Math.PI / 2} material={steel("#8d949b")}><cylinderGeometry args={[0.13, 0.13, 0.03, 6]} /></mesh>)}
      </group>
    ))}
  </group>
);

/** A bolt circle (instanced hex heads) on a flange facing ±x at x. */
const BoltRing: React.FC<{ x: number; r: number; n: number; face: 1 | -1 }> = ({ x, r, n, face }) => {
  const items = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { p: [x + face * 0.02, ENG.Y + Math.sin(a) * r, Math.cos(a) * r] as V3, r: [0, 0, Math.PI / 2] as V3 };
  }), [x, r, n, face]);
  return <Inst items={items} m={steel("#9aa1a9")}><cylinderGeometry args={[0.04, 0.04, 0.06, 6]} /></Inst>;
};

/** A dial face with ticks only (no numbers), for the accumulator gauge. */
function dialTex(): THREE.CanvasTexture {
  return canvasTex("eng-dial", 256, 256, (g) => {
    g.fillStyle = "#f1efe8"; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#1b1d20";
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * 0.75 + (i / 40) * Math.PI * 1.5;
      g.lineWidth = i % 5 ? 2 : 5;
      const r0 = i % 5 ? 98 : 88;
      g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke();
    }
    g.strokeStyle = "#c2372d"; g.lineWidth = 8;
    g.beginPath(); g.arc(128, 128, 105, Math.PI * 2.0, Math.PI * 2.25); g.stroke();
  });
}

export type ArrestingEngineProps = {
  f?: number; hit?: number | number[];
  /** 0 crosshead out (ram extended) .. 1 crosshead pulled in, the ram deep in the cylinder */
  stroke?: number;
  /** the cylinder, valve and pipe as x-ray glass with the amber fluid inside, 0..1 */
  see?: number;
  /** the control valve's opening 0..1 (1 wide; the orifice shrinks as it falls, the metering pin goes in) */
  valve?: number;
  /** the glowing fluid jet through the orifice toward the accumulator 0..1 */
  flow?: number;
  /** sheave turn (radians); default follows the stroke */
  spin?: number;
  /** a two-piece housing round the cylinder: 0 closed .. 1 slid open; leave undefined for none */
  casing?: number;
  /** the purchase cable glows (cyan) 0..1; the lead toward the deck is drawn (default true) */
  cableLit?: number; lead?: boolean;
  /** the floor plate (default true) */
  floor?: boolean;
};

export const ArrestingEngine: React.FC<ArrestingEngineProps> = ({
  f = 0, hit, stroke = 0, see = 0, valve = 1, flow = 0, spin, casing, cableLit = 0, lead = true, floor = true,
}) => {
  const k = 1 + 0.02 * punch(f, hit);
  const C = ENG.colors;
  const st = c01(stroke);
  const xc = crossX(st);
  const ramX0 = xc - ramLen;
  const turn = spin ?? (ENG.travel * st * 2 * 4) / ENG.sheaveR; // cable speed through the reeving
  const sk = q(see, 20);
  const fl = q(flow, 20);
  const vo = c01(valve);
  const orR = 0.04 + 0.13 * vo;
  const frame = paintedMetal(C.frame);
  const cylM = paintedMetal(C.cyl);
  const sheaveM = steel("#8f969d");
  const cableM = cableLit > 0.04 ? lamp(DECK.colors.cable, cableLit) : steel("#7d8288");
  const glassM = glass(C.glass, { opacity: 0.16 });
  const xrM = xray("#9fd8ff", 0.6);
  const fluidM = mat("glass", C.fluid, { opacity: 0.35 + 0.4 * sk, emissive: C.fluid, emissiveIntensity: 0.15 + 0.5 * fl, transmission: 0, roughness: 0.2 });
  const valveM = paintedMetal(C.valve);
  const R = ENG.sheaveR, Y = ENG.Y;
  const zs = bankZs();
  const xf = ENG.fixedX;

  const saddles = SADDLES;
  const saddleBolts = useMemo(() => SADDLES.flatMap((x) => [-0.55, 0.55].flatMap((z) => [-0.25, 0.25].map((dx) => ({ p: [x + dx, 0.48, z] as V3 })))), []);

  // the reeving: top and bottom runs between each pair, wraps round the far sides; the outermost +z fixed sheave
  // hands its top run on to the lead instead of wrapping
  const runs = zs.map((z) => (
    <group key={`run${z}`}>
      <Rod a={[xf, Y + R, z]} b={[xc, Y + R, z]} r={0.03} m={cableM} seg={8} />
      <Rod a={[xf, Y - R, z]} b={[xc, Y - R, z]} r={0.03} m={cableM} seg={8} />
      <mesh position={[xc, Y, z]} rotation-z={-Math.PI / 2} material={cableM}><torusGeometry args={[R * 0.92, 0.03, 6, 20, Math.PI]} /></mesh>
      {!(lead && z === leadZ) && <mesh position={[xf, Y, z]} rotation-z={Math.PI / 2} material={cableM}><torusGeometry args={[R * 0.92, 0.03, 6, 20, Math.PI]} /></mesh>}
    </group>
  ));
  const fair = engPoint("fairlead");

  // the casing: two halves round the cylinder that slide apart along z
  const casingK = casing === undefined ? -1 : c01(casing);
  const casingRibs = useMemo(() => Array.from({ length: 8 }, (_, i) => ({ p: [CAS_X - CAS_W / 2 + 0.5 + i * ((CAS_W - 1) / 7), Y, 1.04] as V3 })), []);

  const jetLen = 0.3 + 1.5 * fl;

  return (
    <group scale={k}>
      {/* the floor: plate with a safety-yellow border; base rails (I-beams) under the cylinder; crosshead guide rails */}
      {floor && (
        <group>
          <mesh position={[0.5, -0.02, -0.6]} rotation-x={-Math.PI / 2} material={steel("#5c6167")} receiveShadow><planeGeometry args={[20, 9]} /></mesh>
          {[[0.5, 3.5, 20, 0.12], [0.5, -4.7, 20, 0.12]].map(([x, z, w, d], i) => <mesh key={i} position={[x!, 0.001, z!]} rotation-x={-Math.PI / 2} material={paintedMetal("#d1aa2a")}><planeGeometry args={[w!, d!]} /></mesh>)}
        </group>
      )}
      {([1, -1] as const).map((s) => (
        <group key={`base${s}`}>
          <mesh position={[0.35, 0.03, s * 0.55]} material={frame} {...sh}><BevelGeometry args={[15.6, 0.06, 0.36]} /></mesh>
          <mesh position={[0.35, 0.21, s * 0.55]} material={frame} {...sh}><boxGeometry args={[15.6, 0.3, 0.05]} /></mesh>
          <mesh position={[0.35, 0.39, s * 0.55]} material={frame} {...sh}><BevelGeometry args={[15.6, 0.06, 0.36]} /></mesh>
          <mesh position={[(ENG.crossMin + ENG.crossMin + ENG.travel) / 2, 0.45, s * 1.45]} material={steel("#a7adb4")} {...sh}><BevelGeometry args={[ENG.travel + 1.8, 0.1, 0.16]} /></mesh>
        </group>
      ))}
      {/* the saddles and clamp bands holding the cylinder, their bolts */}
      {saddles.map((x) => (
        <group key={`sad${x}`}>
          <mesh position={[x, 0.6, 0]} material={frame} {...sh}><BevelGeometry args={[0.7, 0.36, 1.5]} /></mesh>
          <mesh position={[x, Y, 0]} rotation-y={Math.PI / 2} material={steel("#7b8188")}><torusGeometry args={[ENG.cylR + 0.02, 0.04, 8, 32]} /></mesh>
        </group>
      ))}
      <Inst items={saddleBolts} m={steel("#9aa1a9")}><cylinderGeometry args={[0.035, 0.035, 0.06, 6]} /></Inst>
      {/* the cylinder: tube (glass with `see`), weld rings, head and gland flanges with bolt rings, the gland nut */}
      <mesh position={[(ENG.cylX0 + ENG.cylX1) / 2, Y, 0]} rotation-z={Math.PI / 2} material={sk > 0.04 ? glassM : cylM} {...sh}>
        <cylinderGeometry args={[ENG.cylR, ENG.cylR, ENG.cylX1 - ENG.cylX0, 40, 1, sk > 0.04]} />
      </mesh>
      {sk > 0.04 && <mesh position={[(ENG.cylX0 + ENG.cylX1) / 2, Y, 0]} rotation-z={Math.PI / 2} scale={1.01} material={xrM}><cylinderGeometry args={[ENG.cylR, ENG.cylR, ENG.cylX1 - ENG.cylX0, 40, 1, true]} /></mesh>}
      {sk > 0.04 && (
        <group>
          {/* the fluid (amber) and the ram's end inside it */}
          <mesh position={[(ENG.cylX0 + ENG.cylX1) / 2, Y, 0]} rotation-z={Math.PI / 2} material={fluidM}><cylinderGeometry args={[ENG.boreR, ENG.boreR, ENG.cylX1 - ENG.cylX0 - 0.1, 32]} /></mesh>
          <mesh position={[Math.max(ENG.cylX0 + 0.05, ramX0) - 0.02, Y, 0]} rotation-y={-Math.PI / 2} material={lamp(C.fluid, 0.3 + 0.7 * fl)}><circleGeometry args={[ENG.ramR * 1.05, 24]} /></mesh>
        </group>
      )}
      {[-4.3, -2.5, -0.7].map((x) => <mesh key={x} position={[x, Y, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#5f6b73")}><cylinderGeometry args={[ENG.cylR + 0.015, ENG.cylR + 0.015, 0.05, 40]} /></mesh>)}
      {([[ENG.cylX0, -1], [ENG.cylX1, 1]] as const).map(([x, face]) => (
        <group key={`fl${x}`}>
          <mesh position={[x, Y, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#5a666e")} {...sh}><cylinderGeometry args={[0.76, 0.76, 0.24, 40]} /></mesh>
          <BoltRing x={x + face * 0.12} r={0.66} n={16} face={face} />
        </group>
      ))}
      <mesh position={[ENG.cylX1 + 0.22, Y, 0]} rotation-z={Math.PI / 2} material={steel("#a7adb4")}><cylinderGeometry args={[0.42, 0.42, 0.2, 6]} /></mesh>
      {/* the ram: chrome, from inside the cylinder out to the crosshead */}
      <mesh position={[ramX0 + ramLen / 2, Y, 0]} rotation-z={Math.PI / 2} material={chrome()} {...sh}><cylinderGeometry args={[ENG.ramR, ENG.ramR, ramLen, 32]} /></mesh>
      {/* the fixed sheave banks by the gland, on their pedestal */}
      <mesh position={[xf, 0.25, 0]} material={frame} {...sh}><BevelGeometry args={[1.6, 0.5, 2.6]} /></mesh>
      <SheaveBank x={xf} spin={-turn} frame={frame} sheaveM={sheaveM} />
      {/* the crosshead: centre block on the ram's end, its sheave banks, guide shoes on the rails */}
      <group>
        <mesh position={[xc + 0.1, Y, 0]} material={paintedMetal("#6a757d")} {...sh}><BevelGeometry args={[1.0, 1.1, 0.55]} /></mesh>
        <mesh position={[xc - 0.45, Y, 0]} rotation-z={Math.PI / 2} material={steel("#9aa1a9")}><cylinderGeometry args={[0.4, 0.4, 0.12, 6]} /></mesh>
        <SheaveBank x={xc} spin={turn} frame={frame} sheaveM={sheaveM} />
        {([1, -1] as const).map((s) => (
          <group key={`shoe${s}`}>
            <mesh position={[xc, 0.58, s * 1.45]} material={steel("#6f767d")} {...sh}><BevelGeometry args={[1.3, 0.18, 0.26]} /></mesh>
            <mesh position={[xc, 0.4 + (Y - 0.4) / 2 + 0.05, s * 1.3]} material={frame}><BevelGeometry args={[0.3, Y - 0.4, 0.12]} /></mesh>
          </group>
        ))}
      </group>
      {runs}
      {/* the lead: off the outermost fixed sheave, along −x to the fairlead, then up toward the deck */}
      {lead && (
        <group>
          <Rod a={[xf, Y + R, leadZ]} b={[fair[0], Y + R, leadZ]} r={0.035} m={cableM} seg={8} />
          <Sheave at={fair} r={0.35} t={0.14} spin={turn * 1.7} m={sheaveM} />
          <mesh position={fair} rotation-z={Math.PI / 2} material={cableM}><torusGeometry args={[0.35, 0.035, 6, 14, Math.PI / 2]} /></mesh>
          <Rod a={[fair[0] - 0.35, fair[1], leadZ]} b={engPoint("leadOut")} r={0.035} m={cableM} seg={8} />
          <mesh position={[fair[0], fair[1] + 0.6, leadZ + 0.2]} material={frame}><BevelGeometry args={[0.2, 1.2, 0.08]} /></mesh>
          <mesh position={[fair[0], (Y + 0.4) / 2 + 0.2, leadZ + 0.2]} material={frame}><BevelGeometry args={[0.25, Y + 0.4, 0.25]} /></mesh>
        </group>
      )}
      {/* the control valve: body (glass with `see`), bonnet and stem, handwheel, cam lever (turns with `valve`),
          the orifice plate and metering pin inside, the pipe to the accumulator and the jet through it */}
      <group position={[ENG.valveX, Y, 0]}>
        <mesh position={[0.45, 0, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#5a666e")}><cylinderGeometry args={[0.32, 0.32, 0.4, 24]} /></mesh>
        <mesh material={sk > 0.04 ? glassM : valveM} {...sh}><BevelGeometry args={[0.9, 1.0, 1.0]} /></mesh>
        {sk > 0.04 && <mesh scale={1.01} material={xrM}><boxGeometry args={[0.9, 1.0, 1.0]} /></mesh>}
        <mesh position={[0, 0.65, 0]} material={valveM}><cylinderGeometry args={[0.26, 0.32, 0.3, 20]} /></mesh>
        <mesh position={[0, 0.95, 0]} material={chrome()}><cylinderGeometry args={[0.04, 0.04, 0.4, 10]} /></mesh>
        <group position={[0, 1.15, 0]} rotation-y={(1 - vo) * Math.PI * 2}>
          <mesh rotation-x={Math.PI / 2} material={paintedMetal(C.wheel)}><torusGeometry args={[0.28, 0.03, 8, 28]} /></mesh>
          {[0, 1, 2].map((i) => <mesh key={i} rotation-y={(i * Math.PI) / 3} material={paintedMetal(C.wheel)}><boxGeometry args={[0.56, 0.025, 0.03]} /></mesh>)}
        </group>
        <group position={[0.1, 0.1, 0.52]} rotation-z={(1 - vo) * 70 * DEG}>
          <mesh position={[0.3, 0, 0]} material={steel("#8d949b")}><BevelGeometry args={[0.7, 0.1, 0.05]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={steel("#b5bcc4")}><cylinderGeometry args={[0.07, 0.07, 0.08, 14]} /></mesh>
          <mesh position={[0.62, 0, 0.03]} rotation-x={Math.PI / 2} material={steel("#b5bcc4")}><cylinderGeometry args={[0.05, 0.05, 0.06, 12]} /></mesh>
        </group>
        {/* inside: the orifice (its hole shrinks as the valve closes) and the metering pin pushing into it */}
        <mesh position={[0, 0, ENG.orificeZ]} material={steel("#b9bfc6")}><ringGeometry args={[orR, 0.38, 32]} /></mesh>
        <mesh position={[0, 0, ENG.orificeZ]} rotation-y={Math.PI} material={steel("#b9bfc6")}><ringGeometry args={[orR, 0.38, 32]} /></mesh>
        <mesh position={[0, 0, ENG.orificeZ + 0.2 + 0.25 * vo]} rotation-x={-Math.PI / 2} material={chrome()}><coneGeometry args={[0.17, 0.4, 20]} /></mesh>
        {fl > 0.02 && (
          <group>
            <mesh position={[0, 0, ENG.orificeZ - jetLen / 2]} rotation-x={-Math.PI / 2} material={glow(C.fluid, 0.4 + 0.5 * fl)}><coneGeometry args={[orR * 0.95, jetLen, 20, 1, true]} /></mesh>
            {Array.from({ length: 8 }, (_, i) => {
              const u = ((i / 8 + f * 0.04 * (0.5 + fl)) % 1);
              return <mesh key={i} position={[(rnd("jet", i) - 0.5) * 0.12, (rnd("jey", i) - 0.5) * 0.12, ENG.orificeZ - 0.2 - u * 2.0]} material={glow("#ffd27a", q((1 - u) * fl))}><sphereGeometry args={[0.035, 8, 6]} /></mesh>;
            })}
          </group>
        )}
        {/* the pipe to the accumulator, its flanges */}
        <mesh position={[0, 0, -1.25]} rotation-x={Math.PI / 2} material={sk > 0.04 ? glassM : paintedMetal("#6f7b83")} {...sh}><cylinderGeometry args={[0.16, 0.16, 1.5, 20, 1, sk > 0.04]} /></mesh>
        {[-0.55, -1.95].map((z) => <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2} material={paintedMetal("#5a666e")}><cylinderGeometry args={[0.24, 0.24, 0.08, 20]} /></mesh>)}
      </group>
      {/* the accumulator: domed tank on its stand ring, the top fitting, a gauge whose needle follows the flow */}
      <group position={ENG.accum}>
        <mesh position={[0, 0.3 + ENG.accumH / 2, 0]} material={paintedMetal(C.accum)} {...sh}><cylinderGeometry args={[ENG.accumR, ENG.accumR, ENG.accumH, 32]} /></mesh>
        {[0.3, 0.3 + ENG.accumH].map((y, i) => <mesh key={y} position={[0, y, 0]} scale={[1, 0.45, 1]} rotation-x={i ? 0 : Math.PI} material={paintedMetal(C.accum)}><sphereGeometry args={[ENG.accumR, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
        <mesh position={[0, 0.15, 0]} material={frame}><cylinderGeometry args={[0.5, 0.6, 0.3, 24]} /></mesh>
        <mesh position={[0, 0.3 + ENG.accumH + 0.4, 0]} material={steel("#9aa1a9")}><cylinderGeometry args={[0.08, 0.12, 0.25, 12]} /></mesh>
        {[0.9, 2.3].map((y) => <mesh key={y} position={[0, y, 0]} material={paintedMetal("#4a6478")}><cylinderGeometry args={[ENG.accumR + 0.012, ENG.accumR + 0.012, 0.04, 32]} /></mesh>)}
        <group position={[ENG.accumR + 0.05, 1.9, 0]} rotation-y={Math.PI / 2}>
          <mesh rotation-x={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.17, 0.17, 0.06, 24]} /></mesh>
          <mesh position={[0, 0, 0.032]}><circleGeometry args={[0.15, 28]} /><meshStandardMaterial map={dialTex()} roughness={0.4} /></mesh>
          <mesh position={[0, 0, 0.04]} rotation-z={Math.PI * 0.75 - (0.2 + 0.7 * fl) * Math.PI * 1.5 - Math.PI / 2} material={paintedMetal("#c2372d")}>
            <boxGeometry args={[0.012, 0.2, 0.005]} />
          </mesh>
        </group>
      </group>
      {/* the casing: two halves with ribs, sliding apart along z with `casing` */}
      {casingK >= 0 && ([1, -1] as const).map((s) => (
        <group key={`cas${s}`} position={[0, 0, s * casingK * 2.6]} scale={[1, 1, s]}>
          <mesh position={[CAS_X, Y, 1.0]} material={paintedMetal(C.casing)} {...sh}><BevelGeometry args={[CAS_W, 2.0, 0.06]} /></mesh>
          <mesh position={[CAS_X, Y + 1.0, 0.5]} material={paintedMetal(C.casing)} {...sh}><BevelGeometry args={[CAS_W, 0.06, 1.0]} /></mesh>
          {[CAS_X - CAS_W / 2, CAS_X + CAS_W / 2].map((x) => <mesh key={x} position={[x, Y, 0.5]} material={paintedMetal(C.casing)}><BevelGeometry args={[0.06, 2.0, 1.0]} /></mesh>)}
          <Inst items={casingRibs} m={paintedMetal("#4c575f")}><boxGeometry args={[0.08, 2.0, 0.06]} /></Inst>
        </group>
      ))}
    </group>
  );
};

// =========================================================================================================================
// The fishing reel
// =========================================================================================================================

export const REEL = {
  /** butt end x, the blank's start (end of the fore grip) and its length */
  buttX: -0.45, blankX: 0.32, blankL: 1.45,
  r0: 0.0095, r1: 0.0016,
  /** guides at these fractions of the blank, ring radius at each */
  guides: [0.06, 0.2, 0.36, 0.52, 0.67, 0.8, 0.91, 1.0] as const,
  guideR: [0.024, 0.016, 0.011, 0.008, 0.0065, 0.0055, 0.005, 0.0045] as const,
  /** the reel: body centre, spool centre, spool radius, drag knob */
  body: [0, -0.085, 0] as V3, spool: [0.075, -0.088, 0] as V3, spoolR: 0.026, drag: [0.108, -0.088, 0] as V3,
  colors: { blank: "#1d2a3a", cork: "#c49a64", body: "#2c3036", line: "#e9ff5a", wrap: "#c8a44a", spool: "#b9bfc6", knob: "#c2372d" },
} as const;

/** The blank's centreline: points and tangent angles from u = 0 (fore grip) to 1 (tip) at a bend 0..1. */
function blankLine(bend: number, n = 28): { p: [number, number][]; a: number[] } {
  const p: [number, number][] = [];
  const a: number[] = [];
  let x = REEL.blankX, y = 0;
  const ds = REEL.blankL / n;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const th = -c01(bend) * 1.35 * Math.pow(u, 2.2);
    p.push([x, y]);
    a.push(th);
    x += Math.cos(th) * ds;
    y += Math.sin(th) * ds;
  }
  return { p, a };
}
function blankAt(bend: number, u: number): { p: V3; a: number } {
  const { p, a } = blankLine(bend);
  const i = Math.min(p.length - 1, Math.max(0, Math.round(u * (p.length - 1))));
  return { p: [p[i]![0], p[i]![1], 0], a: a[i]! };
}

export type ReelPointName = "tip" | "butt" | "reel" | "spool" | "drag" | "handle" | "bail" | "grip";

/** Named points of the rod and reel (origin at the reel seat) at a bend 0..1. */
export function reelPoint(name: ReelPointName, bend = 0): V3 {
  switch (name) {
    case "tip": return blankAt(bend, 1).p;
    case "butt": return [REEL.buttX, 0, 0];
    case "spool": return REEL.spool;
    case "drag": return REEL.drag;
    case "handle": return [0, -0.085, 0.09];
    case "bail": return [0.075, -0.088 + 0.04, 0];
    case "grip": return [-0.28, 0, 0];
    case "reel": default: return REEL.body;
  }
}

export type FishingReelProps = {
  f?: number; hit?: number | number[];
  /** the rod's bend 0 straight .. 1 deep (tip pulled down) */
  bend?: number;
  /** the spool's turn about the rod axis (radians): it turns when the drag lets line slip */
  spool?: number;
  /** the drag knob's turn 0..1 (a full turn), its index mark shows it */
  drag?: number;
  /** the rotor and handle's turn (radians) */
  crank?: number;
  /** the drag knob glows 0..1; the line glows 0..1 */
  dragLit?: number; lineLit?: number;
  /** where the line goes after the tip (default 1.5 m down-and-out) */
  lineTo?: V3;
  lineR?: number;
};

export const FishingReel: React.FC<FishingReelProps> = ({ f = 0, hit, bend = 0, spool = 0, drag = 0, crank = 0, dragLit = 0, lineLit = 0, lineTo, lineR = 0.0012 }) => {
  const k = 1 + 0.03 * punch(f, hit);
  const C = REEL.colors;
  const b = q(bend, 40);
  const blankM = mat("glossy", C.blank, { roughness: 0.18, metalness: 0.2, clearcoat: 1 });
  const cork = mat("clay", C.cork, { roughness: 0.85 });
  const bodyM = paintedMetal(C.body);
  const lineM = lineLit > 0.04 ? lamp(C.line, lineLit) : mat("glossy", C.line, { roughness: 0.3 });
  const knobM = dragLit > 0.04 ? lamp(C.knob, dragLit) : paintedMetal(C.knob);

  // the tapered blank as a tube built on the bent centreline
  const blankG = useMemo(() => {
    const { p, a } = blankLine(b);
    const seg = 10;
    const pos: number[] = [];
    const idx: number[] = [];
    p.forEach(([x, y], i) => {
      const u = i / (p.length - 1);
      const r = REEL.r0 + (REEL.r1 - REEL.r0) * u;
      const th = a[i]!;
      const nx = -Math.sin(th), ny = Math.cos(th);
      for (let j = 0; j < seg; j++) {
        const t = (j / seg) * Math.PI * 2;
        pos.push(x + nx * Math.cos(t) * r, y + ny * Math.cos(t) * r, Math.sin(t) * r);
      }
    });
    for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < seg; j++) {
      const a0 = i * seg + j, b0 = i * seg + ((j + 1) % seg), c0 = (i + 1) * seg + j, d0 = (i + 1) * seg + ((j + 1) % seg);
      idx.push(a0, c0, b0, b0, c0, d0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [b]);

  // guides: ring below the blank on two feet, with a thread wrap
  const guides = REEL.guides.map((u, i) => {
    const { p, a } = blankAt(b, u);
    const rr = REEL.guideR[i]!;
    const h = rr + 0.012;
    return { p, a, rr, h };
  });
  // the line: spool → under the bail roller → each guide's ring centre → tip → away
  const tip = blankAt(b, 1);
  const linePts: V3[] = [
    [REEL.spool[0] + 0.012, REEL.spool[1] + REEL.spoolR, 0.004],
    ...guides.map(({ p, a, h }) => [p[0] + Math.sin(a) * h, p[1] - Math.cos(a) * h, 0] as V3),
    [tip.p[0] + 0.004, tip.p[1] - 0.003, 0],
    lineTo ?? [tip.p[0] + 0.5, tip.p[1] - 1.5, 0],
  ];
  // knurl ridges round the drag knob
  const knurl = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const t = (i / 16) * Math.PI * 2;
    return { p: [0, Math.cos(t) * 0.0145, Math.sin(t) * 0.0145] as V3, r: [t, 0, 0] as V3 };
  }), []);

  return (
    <group scale={k}>
      {/* butt cap, rear cork grip, reel seat with its hood nut, fore grip, winding check */}
      <mesh position={[REEL.buttX + 0.01, 0, 0]} rotation-z={Math.PI / 2} material={rubber("#1b1c1f")}><cylinderGeometry args={[0.016, 0.017, 0.03, 20]} /></mesh>
      <mesh position={[-0.28, 0, 0]} rotation-z={Math.PI / 2} material={cork} {...sh}><cylinderGeometry args={[0.014, 0.0155, 0.32, 24]} /></mesh>
      <mesh position={[-0.01, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#20252c")}><cylinderGeometry args={[0.0125, 0.0125, 0.2, 20]} /></mesh>
      {[-0.1, 0.08].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={brushedAluminium("#9fa6ae")}><cylinderGeometry args={[0.0145, 0.0145, 0.025, 20]} /></mesh>)}
      <mesh position={[0.21, 0, 0]} rotation-z={Math.PI / 2} material={cork} {...sh}><cylinderGeometry args={[0.011, 0.0135, 0.2, 24]} /></mesh>
      <mesh position={[REEL.blankX, 0, 0]} rotation-z={Math.PI / 2} material={brushedAluminium("#9fa6ae")}><cylinderGeometry args={[0.0105, 0.0105, 0.008, 16]} /></mesh>
      {/* the blank */}
      <mesh geometry={blankG} material={blankM} {...sh} />
      {guides.map(({ p, a, rr, h }, i) => (
        <group key={`g${i}`} position={p} rotation-z={a}>
          <mesh position={[0, -h, 0]} rotation-y={Math.PI / 2} material={chrome()}><torusGeometry args={[rr, rr * 0.18 + 0.0007, 8, 20]} /></mesh>
          <mesh position={[0, -h, 0]} rotation-y={Math.PI / 2} material={mat("ceramic", "#2a2d36")}><torusGeometry args={[rr * 0.86, rr * 0.08 + 0.0004, 6, 20]} /></mesh>
          <Rod a={[-0.008 - rr, 0, 0]} b={[0, -h + rr, 0]} r={0.0008} m={chrome()} seg={5} shadow={false} />
          <Rod a={[0.008 + rr, 0, 0]} b={[0, -h + rr, 0]} r={0.0008} m={chrome()} seg={5} shadow={false} />
          <mesh rotation-z={Math.PI / 2} material={mat("glossy", C.wrap)}><cylinderGeometry args={[REEL.r0 * 1.25, REEL.r0 * 1.25, 0.02 + rr, 12]} /></mesh>
        </group>
      ))}
      <mesh position={tip.p} rotation-z={tip.a} material={chrome()}><torusGeometry args={[0.003, 0.0008, 6, 12]} /></mesh>
      {/* the reel: foot, stem, gearbox body with its side cover, the rotor with bail arms, bail wire, line roller */}
      <mesh position={[0, -0.008, 0]} material={bodyM}><BevelGeometry args={[0.06, 0.006, 0.014]} /></mesh>
      <mesh position={[0, -0.035, 0]} rotation-z={0.15} material={bodyM}><BevelGeometry args={[0.014, 0.05, 0.012]} /></mesh>
      <mesh position={REEL.body} scale={[1.25, 1, 0.8]} material={bodyM} {...sh}><sphereGeometry args={[0.026, 24, 18]} /></mesh>
      <mesh position={[REEL.body[0], REEL.body[1], 0.021]} material={brushedAluminium("#a8aeb6")}><cylinderGeometry args={[0.016, 0.016, 0.004, 24]} /></mesh>
      <group position={[0.045, -0.088, 0]} rotation-x={crank}>
        <mesh rotation-z={Math.PI / 2} material={bodyM} {...sh}><cylinderGeometry args={[0.024, 0.018, 0.022, 24, 1, true]} /></mesh>
        {([1, -1] as const).map((s) => <mesh key={s} position={[0.012, 0, s * 0.026]} material={bodyM}><BevelGeometry args={[0.03, 0.008, 0.006]} /></mesh>)}
        <mesh position={[0.031, 0, 0]} rotation-x={Math.PI / 2} rotation-y={Math.PI / 2} material={chrome()}><torusGeometry args={[0.027, 0.0012, 6, 24, Math.PI]} /></mesh>
        <mesh position={[0.031, 0.0, 0.027]} rotation-z={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.0028, 0.0028, 0.006, 10]} /></mesh>
      </group>
      {/* the spool (turns with `spool`): rim, line wound on it, the ribs that show its turn */}
      <group position={REEL.spool} rotation-x={spool}>
        <mesh rotation-z={Math.PI / 2} material={brushedAluminium(C.spool)} {...sh}><cylinderGeometry args={[REEL.spoolR, REEL.spoolR * 0.96, 0.026, 32]} /></mesh>
        <mesh rotation-z={Math.PI / 2} material={lineM}><cylinderGeometry args={[REEL.spoolR * 0.93, REEL.spoolR * 0.93, 0.027, 32]} /></mesh>
        <mesh position={[0.014, 0, 0]} rotation-z={Math.PI / 2} material={brushedAluminium(C.spool)}><cylinderGeometry args={[REEL.spoolR * 1.02, REEL.spoolR, 0.003, 32]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[-0.0136, Math.cos((i * 2 * Math.PI) / 3) * 0.018, Math.sin((i * 2 * Math.PI) / 3) * 0.018]} material={paintedMetal("#3a3f45")}><boxGeometry args={[0.002, 0.006, 0.006]} /></mesh>)}
      </group>
      {/* the drag knob on the front of the spool (turns with `drag`): knob, knurl ridges, the index mark */}
      <group position={REEL.drag} rotation-x={c01(drag) * Math.PI * 2}>
        <mesh rotation-z={Math.PI / 2} material={knobM} {...sh}><cylinderGeometry args={[0.0135, 0.0145, 0.014, 24]} /></mesh>
        <Inst items={knurl} m={knobM}><boxGeometry args={[0.012, 0.0015, 0.002]} /></Inst>
        <mesh position={[0.0075, 0.009, 0]} material={plastic("#f2f2ee")}><boxGeometry args={[0.001, 0.005, 0.0018]} /></mesh>
      </group>
      {/* the handle: shaft through the body, crank arm and knob, turning with `crank` */}
      <group position={[REEL.body[0], REEL.body[1], 0.028]} rotation-z={crank}>
        <mesh rotation-x={Math.PI / 2} material={brushedAluminium("#a8aeb6")}><cylinderGeometry args={[0.003, 0.003, 0.02, 10]} /></mesh>
        <mesh position={[0, -0.025, 0.01]} material={brushedAluminium("#a8aeb6")}><BevelGeometry args={[0.008, 0.055, 0.004]} /></mesh>
        <mesh position={[0, -0.052, 0.018]} rotation-x={Math.PI / 2} material={plastic("#1d1f22")}><cylinderGeometry args={[0.006, 0.0075, 0.018, 14]} /></mesh>
      </group>
      {/* the line */}
      <Cable pts={linePts} r={lineR} m={lineM} />
    </group>
  );
};

// =========================================================================================================================
// Additions (2026-12-27, v-20261227-21 director; additive: nothing above draws differently)
// =========================================================================================================================

/** More landing deck past `CarrierDeck`'s bow end (x 60 .. 60 + `len`), so a jet can run out its real distance from a
 * wire: the same non-skid deck (the wire-free stretch of its texture repeated in 40 m pieces: lane lines, centreline,
 * foul line, no wire marks), lane lights, the deck-edge coaming, hull sides, catwalk rails and the bow edge. Deck top
 * on y = 0 like the deck it continues. */
export const DeckApron: React.FC<{ len?: number; catwalks?: boolean }> = ({ len = 80, catwalks = true }) => {
  const pieces = Math.max(1, Math.ceil(len / 40));
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(40, 2 * DECK.half, 1, 1);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      // texture x 20..60 (no wire marks there)
      uv[i * 2] = (p.getX(i) + 20 + 40 - DECK.x0) / (DECK.x1 - DECK.x0);
      uv[i * 2 + 1] = (p.getZ(i) + DECK.half) / (2 * DECK.half);
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return g;
  }, []);
  const lights = useMemo(() => {
    const out: Xf[] = [];
    for (let x = DECK.x1 + 4; x < DECK.x1 + len; x += 12) { out.push({ p: [x, 0.01, 0] }); out.push({ p: [x + 6, 0.01, DECK.laneHalf + 0.6] }); out.push({ p: [x + 6, 0.01, -DECK.laneHalf - 0.6] }); }
    return out;
  }, [len]);
  const hullM = paintedMetal(DECK.colors.hull);
  const edgeM = paintedMetal("#5a6066");
  const x0 = DECK.x1, cx = DECK.x1 + len / 2;
  return (
    <group>
      {Array.from({ length: pieces }, (_, i) => (
        <mesh key={i} geometry={geo} position={[x0 + 20 + i * 40, 0, 0]} material={deckMat(1)} receiveShadow />
      ))}
      <Inst items={lights} m={lamp("#fff4dc", 0.5)}><cylinderGeometry args={[0.1, 0.12, 0.02, 12]} /></Inst>
      {([1, -1] as const).map((s) => (
        <group key={`ae${s}`}>
          <mesh position={[cx, 0.04, s * (DECK.half - 0.05)]} material={edgeM} {...sh}><BevelGeometry args={[len, 0.1, 0.12]} /></mesh>
          <mesh position={[cx, -3.2, s * DECK.half]} material={hullM} receiveShadow><boxGeometry args={[len, 6.3, 0.2]} /></mesh>
          {catwalks && [0.55, 1.05].map((y) => <mesh key={y} position={[cx, DECK.catwalkY + y, s * (DECK.half + DECK.catwalkW - 0.05)]} rotation-z={Math.PI / 2} material={paintedMetal("#8d949b")}><cylinderGeometry args={[0.025, 0.025, len, 6]} /></mesh>)}
          {catwalks && <mesh position={[cx, DECK.catwalkY - 0.08, s * (DECK.half + DECK.catwalkW / 2)]} material={steel("#5a5f64")}><boxGeometry args={[len, 0.06, DECK.catwalkW]} /></mesh>}
        </group>
      ))}
      <mesh position={[x0 + pieces * 40 + 0.1, -3.2, 0]} material={hullM}><boxGeometry args={[0.2, 6.6, DECK.half * 2]} /></mesh>
    </group>
  );
};

/** Turning spokes on the two sheaves that carry one wire's purchase cable down under its deck-edge slot (the deck-edge
 * sheave, axle along x, and the lower one in the gallery, axle along z), so a viewer sees them spin: `angle` radians.
 * Put it in the deck's frame next to a `CarrierDeck` with `see` up for that wire and side. */
export const DeckSheaveSpin: React.FC<{ wire?: number; side?: 1 | -1; angle?: number; lit?: number }> = ({ wire = 2, side = -1, angle = 0, lit = 0.6 }) => {
  const x = wireX(wire), R = DECK.sheaveR;
  const m = lit > 0.04 ? lamp("#ffcf3a", lit) : paintedMetal("#d2a32a");
  const spokes = (n: number) => Array.from({ length: n }, (_, i) => (
    <mesh key={i} rotation-z={(i / n) * Math.PI} material={m}><boxGeometry args={[R * 1.7, 0.06, 0.02]} /></mesh>
  ));
  return (
    <group>
      {/* the deck-edge sheave: axle along x; spokes on both faces */}
      {[-0.095, 0.095].map((dx) => (
        <group key={dx} position={[x + dx, DECK.wireY - R, side * DECK.endZ]} rotation-y={Math.PI / 2}>
          <group rotation-z={angle}>{spokes(3)}</group>
        </group>
      ))}
      {/* the gallery sheave: axle along z */}
      {[-0.095, 0.095].map((dz) => (
        <group key={dz} position={[x - R, -3.0, side * (DECK.endZ + R) + dz]}>
          <group rotation-z={-angle}>{spokes(3)}</group>
        </group>
      ))}
    </group>
  );
};

/** A big game fish (a tuna shape, nose toward +x, about `len` long): a lofted body dark blue over silver, a forked tail
 * that sweeps with `wag` (radians), dorsal and anal fins, pectoral fins, a row of finlets, an eye; `spray` 0..1 throws
 * water drops off it as it breaks the surface. */
export const GameFish: React.FC<{ len?: number; wag?: number; spray?: number; f?: number }> = ({ len = 1.4, wag = 0, spray = 0, f = 0 }) => {
  const s = len / 1.4;
  const geo = useMemo(() => loft([
    [0.7, 0.02, 0.02, 0, 2], [0.62, 0.12, 0.16, 0.0, 2], [0.45, 0.24, 0.3, 0.01, 2.1], [0.2, 0.3, 0.38, 0.02, 2.2],
    [-0.1, 0.28, 0.36, 0.02, 2.2], [-0.35, 0.18, 0.22, 0.01, 2], [-0.52, 0.07, 0.08, 0.0, 2], [-0.58, 0.04, 0.05, 0, 2],
  ], 28), []);
  const tail = useMemo(() => uprightExtrude(poly([[0, 0.02], [-0.16, 0.26], [-0.12, 0.27], [-0.06, 0.05], [-0.06, -0.05], [-0.12, -0.27], [-0.16, -0.26], [0, -0.02]]), 0.02, 0.006), []);
  const dorsal = useMemo(() => uprightExtrude(poly([[0.12, 0], [0.02, 0.16], [-0.04, 0.15], [-0.08, 0]]), 0.015, 0.004), []);
  const pect = useMemo(() => flatExtrude(poly([[0, 0], [-0.22, 0.1], [-0.25, 0.08], [-0.04, -0.02]]), 0.01, 0.003), []);
  const back = mat("glossy", "#1f3b63", { roughness: 0.25, metalness: 0.35 });
  const belly = mat("glossy", "#c9d2da", { roughness: 0.2, metalness: 0.6 });
  const fin = mat("glossy", "#e0b62c", { roughness: 0.4 });
  const sp = q(spray, 20);
  return (
    <group scale={s}>
      <mesh geometry={geo} material={back} {...sh} />
      <mesh geometry={geo} position={[0, -0.025, 0]} scale={[0.98, 0.86, 1.03]} material={belly} />
      <mesh geometry={dorsal} position={[0.05, 0.17, 0]} material={back} />
      <mesh geometry={dorsal} position={[-0.02, -0.17, 0]} scale={[0.8, -0.8, 1]} material={fin} />
      {([1, -1] as const).map((sd) => <mesh key={sd} geometry={pect} position={[0.32, -0.04, sd * 0.12]} rotation-x={sd * 0.35} material={back} />)}
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i}>
          <mesh position={[-0.28 - i * 0.055, 0.1 - i * 0.014, 0]} material={fin}><coneGeometry args={[0.012, 0.04, 4]} /></mesh>
          <mesh position={[-0.28 - i * 0.055, -0.1 + i * 0.014, 0]} rotation-z={Math.PI} material={fin}><coneGeometry args={[0.012, 0.04, 4]} /></mesh>
        </group>
      ))}
      <group position={[-0.57, 0, 0]} rotation-y={wag}><mesh geometry={tail} material={back} /></group>
      {([1, -1] as const).map((sd) => (
        <group key={`eye${sd}`} position={[0.52, 0.04, sd * 0.085]}>
          <mesh material={mat("glossy", "#e8e2c8")}><sphereGeometry args={[0.028, 12, 10]} /></mesh>
          <mesh position={[0, 0, sd * 0.016]} material={mat("glossy", "#0b0c0e", { roughness: 0.05 })}><sphereGeometry args={[0.017, 12, 10]} /></mesh>
        </group>
      ))}
      {sp > 0.02 && Array.from({ length: 26 }, (_, i) => {
        const a = rnd("fsa", i) * Math.PI * 2, u = (rnd("fsu", i) + f * 0.05) % 1;
        const r = 0.15 + 0.6 * u;
        return <mesh key={`sp${i}`} position={[Math.cos(a) * r * 0.8, -0.1 + 0.9 * u - 1.2 * u * u, Math.sin(a) * r * 0.5]} material={glow("#e9f6ff", q(sp * (1 - u), 10))}><sphereGeometry args={[0.025 + 0.02 * rnd("fsr", i), 8, 6]} /></mesh>;
      })}
    </group>
  );
};
