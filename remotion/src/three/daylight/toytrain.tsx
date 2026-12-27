// The Darjeeling Himalayan Railway B-class "toy train" (first made for v-20261227-71): a small 0-4-0 saddle-tank
// steam engine on 2 ft (610 mm) gauge, built 1889-1925 by Sharp Stewart, North British, Baldwin and Tindharia, in the
// railway's blue livery with white lining. Real proportions: coupled wheels of 26 in (0.66 m), outside cylinders of
// 11 x 14 in (stroke 0.356 m) under the smokebox, a wheelbase of about 1.7 m, about 4.5 m over the buffer beams and
// 2.95 m to the chimney top. Drawn: the plate frames with horn gaps and axleboxes, four spoked wheels with crescent
// counterweights and bright tyres, crank pins, coupling rods, connecting rods, crossheads on slide bars, piston rods,
// a simplified Walschaerts gear (return crank, eccentric rod, expansion link, radius rod, combination lever), lagged
// cylinders with valve chests and drain cocks, brake blocks; the boiler, the black smokebox with its dished door,
// hinge straps and dart handle, the tall flared chimney, the saddle tank (lined, riveted, handrails), the dome and
// brass safety valves, the open-backed cab (spectacle windows, curved roof, rear pillars, backhead with fire door,
// gauge glasses and regulator), the coal bunker heaped with coal, red buffer beams with the central buffer-coupler and
// chain, two front sandboxes with pipes to the rails, the headlamp, the whistle, steps and the brass number plate.
// The coaches: short blue-and-cream bogie coaches with a row of windows, a curved roof with rain strips and roof rails,
// end balconies with railings and steps, truss rods and small bogies.
//
// Props are pure numbers: `roll` (metres travelled; the wheels turn roll / r and every rod follows), `puff` (0..1, one
// chimney puff from leaving the chimney to gone), `drain` (0..1, steam from the cylinder cocks), `coaches` (0..N).
//
// Units: metres. Length along +x, the engine's front at +x, y up from the RAIL TOP, z across. Origin: rail top, track
// centre, midway between the engine's two axles. Coaches trail toward -x (`coachX(i)` is coach i's centre).
// No figures typed, no clocks, seeded rng only.
import React, { useLayoutEffect, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish, steel, glass as glassMat, rubber as rubberMat, copper as copperMat } from "../materials";
import { paintedIron, ironRough } from "./materials";
import { BevelGeometry, bevelExtrude } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const R = (k: string) => random(`tt-${k}`);

// ---- dimensions ---------------------------------------------------------------------------------------------------

export const TT = {
  gauge: 0.61,
  /** rail centre z (head 45 mm wide), rail height */
  railZ: 0.3275,
  railH: 0.09,
  /** coupled wheel radius (26 in), axle half-spacing, crank radius (half the 14 in stroke), connecting rod length */
  r: 0.33,
  ax: 0.84,
  rc: 0.178,
  L: 1.5,
  /** the wheel's tread plane z, coupling-rod plane, connecting-rod plane, cylinder centre z and axis height */
  wheelZ: 0.335,
  crZ: 0.448,
  conZ: 0.5,
  cylZ: 0.53,
  cy: 0.44,
  cylX0: 1.22,
  cylX1: 1.72,
  /** running plate top, its half width; buffer beams (front face, rear face) */
  plate: 0.82,
  half: 0.95,
  front: 2.02,
  rear: -2.42,
  /** boiler, smokebox, chimney */
  boilerY: 1.32,
  boilerR: 0.42,
  smokeX0: 0.98,
  smokeX1: 1.62,
  smokeR: 0.47,
  chimX: 1.32,
  chimTop: 2.95,
  /** saddle tank: x range, half width, flat side top, crown */
  tankX0: -0.55,
  tankX1: 1.0,
  tankHalf: 0.74,
  tankSide: 1.72,
  tankTop: 2.08,
  tankBot: 0.96,
  /** cab and bunker */
  cabX0: -1.92,
  cabX1: -0.55,
  cabEave: 2.6,
  roofTop: 2.74,
  bunkerTop: 1.55,
  /** coach: length over headstocks, gap between vehicles (coupler to coupler), bogie wheel radius, half width */
  coachLen: 7.0,
  gap: 0.36,
  cwr: 0.23,
  coachHalf: 0.98,
};
/** the engine alone: length (rear beam to front coupler), height (rail top to chimney top), width */
export const TOYENGINE_SIZE: V3 = [TT.front + 0.16 - (TT.rear - 0.16), TT.chimTop, TT.half * 2];
/** coach i's centre x (i from 0, the one behind the engine) */
export const coachX = (i: number) => TT.rear - 0.16 - TT.gap / 2 - 0.16 - TT.coachLen / 2 - i * (TT.coachLen + 0.32 + TT.gap);
/** the train's length and its middle x, for `coaches` coaches */
export const toyTrainSpan = (coaches: number): { x0: number; x1: number; len: number; mid: number } => {
  const x1 = TT.front + 0.16;
  const x0 = coaches > 0 ? coachX(coaches - 1) - TT.coachLen / 2 - 0.16 : TT.rear - 0.16;
  return { x0, x1, len: x1 - x0, mid: (x0 + x1) / 2 };
};
/** the engine plus two coaches */
export const TOYTRAIN_SIZE: V3 = [toyTrainSpan(2).len, TT.chimTop, TT.half * 2];
/** the coupled wheels' angle (radians about +z) for `roll` metres travelled toward +x */
export const wheelAngle = (roll: number) => -roll / TT.r;
/** a crank pin's position (x, y) on one side: side +1 is the +z side, which leads the -z side by a quarter turn */
export function crankPin(roll: number, axleX: number, side: 1 | -1): [number, number] {
  const th = wheelAngle(roll) + (side > 0 ? 0 : Math.PI / 2);
  return [axleX + TT.rc * Math.cos(th), TT.r + TT.rc * Math.sin(th)];
}
/** the crosshead's x on one side (the piston's position is crosshead x + 0.79) */
export function crossheadX(roll: number, side: 1 | -1): number {
  const [px, py] = crankPin(roll, -TT.ax, side);
  return px + Math.sqrt(TT.L * TT.L - (TT.cy - py) * (TT.cy - py));
}

// ---- materials ----------------------------------------------------------------------------------------------------

const mats = new Map<string, THREE.Material>();
function mat<M extends THREE.Material>(key: string, make: () => M): M {
  const hit = mats.get(key);
  if (hit) return hit as M;
  const m = make();
  mats.set(key, m);
  return m;
}
const painted = (key: string, col: string, rough = 0.5, metal = 0.12) =>
  mat(`p-${key}`, () => finish(new THREE.MeshStandardMaterial({ map: paintedIron(col, `tt${key}`), roughnessMap: ironRough(`tt${key}`), roughness: rough, metalness: metal }), "paint"));
const std = (key: string, color: string, rough = 0.6, metal = 0.1, extra: THREE.MeshStandardMaterialParameters = {}) =>
  mat(`s-${key}`, () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra })));

const texs = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const hit = texs.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texs.set(key, t);
  return t;
}
/** sooty black smokebox: heat-dulled paint, grey ash bloom, rust where the heat burns it */
const sootTex = () => canvasTex("soot", 512, 512, (g) => {
  g.fillStyle = "#1e1d1c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = R(`sx${i}`) * 512, y = R(`sy${i}`) * 512, rr = 2 + R(`sr${i}`) * 26;
    g.fillStyle = R(`sk${i}`) > 0.75 ? `rgba(120,70,40,${0.06 + R(`sa${i}`) * 0.1})` : `rgba(140,136,128,${0.03 + R(`sb${i}`) * 0.06})`;
    g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
  }
});
/** wooden planks (cab floor, balconies) */
const woodTex = () => canvasTex("wood", 512, 512, (g) => {
  g.fillStyle = "#6b4a2e"; g.fillRect(0, 0, 512, 512);
  for (let p = 0; p < 8; p++) {
    g.fillStyle = `rgba(${90 + R(`wp${p}`) * 40},${60 + R(`wq${p}`) * 25},${36 + R(`wr${p}`) * 16},0.8)`;
    g.fillRect(0, p * 64 + 2, 512, 60);
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = `rgba(40,24,12,${0.15 + R(`wg${p}-${k}`) * 0.2})`; g.lineWidth = 1;
      const y = p * 64 + 4 + R(`wy${p}-${k}`) * 56;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (R(`wa${p}${k}`) - 0.5) * 8, 340, y + (R(`wb${p}${k}`) - 0.5) * 8, 512, y); g.stroke();
    }
    g.fillStyle = "rgba(20,12,6,0.9)"; g.fillRect(0, p * 64, 512, 2);
  }
});

const M = {
  blue: () => painted("blue", "#2d5ea8", 0.42),
  black: () => painted("black", "#1a1a1c", 0.62, 0.2),
  red: () => painted("red", "#9c2a22", 0.5),
  cream: () => painted("cream", "#e8dcbc", 0.5, 0.05),
  roof: () => painted("roof", "#a7a69f", 0.75, 0.05),
  coachBlue: () => painted("cblue", "#2a5aa2", 0.45),
  soot: () => mat("soot", () => finish(new THREE.MeshStandardMaterial({ map: sootTex(), roughness: 0.85, metalness: 0.25 }), "metal")),
  steelBright: () => steel("#c3c6ca"),
  steelDark: () => std("steeld", "#5c5f63", 0.45, 0.85),
  tyre: () => std("tyre", "#8e9195", 0.32, 1),
  brass: () => std("brass", "#c99b3e", 0.28, 1),
  copper: () => copperMat("#c07a44"),
  glass: () => glassMat("#cfe4ee", { opacity: 0.35 }),
  rubber: () => rubberMat("#232326"),
  wood: () => mat("wood", () => finish(new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.8, metalness: 0 }), "clay")),
  coal: () => std("coal", "#141416", 0.42, 0.15),
  white: () => std("white", "#f1eee4", 0.45, 0),
  lens: () => std("lens", "#fff4d6", 0.1, 0, { emissive: "#ffe6a8", emissiveIntensity: 0.6 }),
  backhead: () => std("backhead", "#2a2826", 0.7, 0.3),
  rail: () => std("rail", "#6f6458", 0.55, 0.75),
  railHead: () => std("railhead", "#b0b2b4", 0.25, 1),
  sleeper: () => mat("sleeper", () => finish(new THREE.MeshStandardMaterial({ map: woodTex(), color: "#8f8378", roughness: 0.9, metalness: 0 }), "clay")),
  ballast: () => std("ballast", "#77736c", 0.95, 0),
};

// ---- geometry cache -----------------------------------------------------------------------------------------------

const geos = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  const hit = geos.get(key);
  if (hit) return hit;
  const g = make();
  geos.set(key, g);
  return g;
}
const v2 = (pts: [number, number][]) => pts.map(([a, b]) => new THREE.Vector2(a, b));
/** a lathe about +x (profile: [radius, x]) */
const latheX = (key: string, pts: [number, number][], seg = 32) => geo(key, () => new THREE.LatheGeometry(v2(pts), seg).rotateZ(-Math.PI / 2));
/** a lathe about +z (profile: [radius, z]) */
const latheZ = (key: string, pts: [number, number][], seg = 32) => geo(key, () => new THREE.LatheGeometry(v2(pts), seg).rotateX(Math.PI / 2));
/** a lathe about +y */
const latheY = (key: string, pts: [number, number][], seg = 28) => geo(key, () => new THREE.LatheGeometry(v2(pts), seg));
const rrect = (w: number, h: number, r: number, cx = 0, cy = 0): THREE.Shape => {
  const s = new THREE.Shape();
  const x0 = cx - w / 2, y0 = cy - h / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
};
const rrectPath = (w: number, h: number, r: number, cx = 0, cy = 0): THREE.Path => {
  const s = rrect(w, h, r, cx, cy);
  const p = new THREE.Path(s.getPoints(4).reverse());
  return p;
};
const UNIT = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  sph: new THREE.SphereGeometry(1, 8, 6),
  lump: new THREE.DodecahedronGeometry(1, 0),
  puff: new THREE.IcosahedronGeometry(1, 2),
};

// ---- instancing and bars ------------------------------------------------------------------------------------------

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function xf(p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): THREE.Matrix4 {
  return new THREE.Matrix4().compose(_v.set(...p).clone(), _q.setFromEuler(_e.set(r[0], r[1], r[2])).clone(), _s.set(...s).clone());
}
function segXf(a: V3, b: V3, r: number): THREE.Matrix4 {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va), l = Math.max(1e-5, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), q, new THREE.Vector3(r, l, r));
}
const Inst: React.FC<{ geo: THREE.BufferGeometry; material: THREE.Material; xfs: THREE.Matrix4[]; shadow?: boolean }> = ({ geo: g, material, xfs, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    xfs.forEach((t, i) => m.setMatrixAt(i, t));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!xfs.length) return null;
  return <instancedMesh key={xfs.length} ref={ref} args={[g, material, xfs.length]} castShadow={shadow} receiveShadow />;
};
/** a round bar between two points */
const Bar: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const t = segXf(a, b, r);
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  t.decompose(p, q, s);
  return <mesh geometry={UNIT.cyl} material={m} position={p} quaternion={q} scale={s} castShadow />;
};
/** a bevelled box */
const B: React.FC<{ s: V3; p: V3; m: THREE.Material; r?: V3; rad?: number }> = ({ s, p, m, r, rad }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow>
    <BevelGeometry args={s} radius={rad} />
  </mesh>
);
/** a lining frame (a thin rounded-rectangle outline), lying in the local x-y plane */
const liningGeo = (w: number, h: number, line = 0.018, r = 0.05) => geo(`lin${w.toFixed(3)}x${h.toFixed(3)}x${line}`, () => {
  const s = rrect(w, h, r);
  s.holes.push(rrectPath(w - line * 2, h - line * 2, Math.max(0.005, r - line)));
  return new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 6 });
});
const Lining: React.FC<{ w: number; h: number; p: V3; ry?: number; m?: THREE.Material; line?: number }> = ({ w, h, p, ry = 0, m, line }) => (
  <mesh geometry={liningGeo(w, h, line)} material={m ?? M.white()} position={p} rotation={[0, ry, 0]} />
);

// ---- track --------------------------------------------------------------------------------------------------------

const railGeo = () => geo("rail", () => {
  // flat-bottom rail section (z, y): foot, web, head; extruded along x (1 m), top at y = 0
  const s = new THREE.Shape();
  const H = TT.railH;
  s.moveTo(-0.04, -H); s.lineTo(0.04, -H); s.lineTo(0.04, -H + 0.008); s.lineTo(0.009, -H + 0.02); s.lineTo(0.007, -0.025);
  s.lineTo(0.0225, -0.018); s.lineTo(0.0225, -0.004); s.quadraticCurveTo(0.0225, 0, 0.018, 0); s.lineTo(-0.018, 0);
  s.quadraticCurveTo(-0.0225, 0, -0.0225, -0.004); s.lineTo(-0.0225, -0.018); s.lineTo(-0.007, -0.025); s.lineTo(-0.009, -H + 0.02);
  s.lineTo(-0.04, -H + 0.008); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
});
const ballastGeo = () => geo("ballast", () => {
  const s = new THREE.Shape();
  s.moveTo(-0.95, -0.3); s.lineTo(0.95, -0.3); s.lineTo(0.68, -0.16); s.lineTo(-0.68, -0.16); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
});

/** A straight piece of 2 ft gauge track from x0 to x1: flat-bottom rails (top at y = 0) on wooden sleepers every
 * 0.65 m with base plates and spikes, on a ballast shoulder (whose bottom is at y = -0.3). */
export const ToyTrack: React.FC<{ x0?: number; x1?: number; ballast?: boolean }> = ({ x0 = -6, x1 = 6, ballast = true }) => {
  const len = x1 - x0, mid = (x0 + x1) / 2;
  const n = Math.max(1, Math.floor(len / 0.65));
  const sl: THREE.Matrix4[] = [], plates: THREE.Matrix4[] = [], spikes: THREE.Matrix4[] = [], stones: THREE.Matrix4[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * (len / n);
    const j = (R(`sj${i}`) - 0.5) * 0.04;
    sl.push(xf([x, -TT.railH - 0.055, j * 0.5], [0, j * 0.3, 0], [0.18, 0.11, 1.28]));
    for (const z of [-TT.railZ, TT.railZ]) {
      plates.push(xf([x, -TT.railH - 0.003, z], [0, 0, 0], [0.13, 0.008, 0.16]));
      for (const dz of [-0.055, 0.055]) spikes.push(xf([x + (dz > 0 ? 0.03 : -0.03), -TT.railH + 0.006, z + dz], [0, 0, 0], [0.012, 0.016, 0.012]));
    }
  }
  if (ballast) {
    const m = Math.floor(len * 26);
    for (let i = 0; i < m; i++) {
      const x = x0 + R(`bx${i}`) * len, z = (R(`bz${i}`) - 0.5) * 1.5;
      const top = -0.16 - Math.max(0, Math.abs(z) - 0.62) * 0.5;
      const s = 0.025 + R(`bs${i}`) * 0.03;
      stones.push(xf([x, top - 0.012, z], [R(`ba${i}`) * 3, R(`bb${i}`) * 3, 0], [s, s * 0.7, s]));
    }
  }
  return (
    <group>
      {[-TT.railZ, TT.railZ].map((z) => <mesh key={z} geometry={railGeo()} material={M.rail()} position={[mid, 0, z]} scale={[len, 1, 1]} castShadow receiveShadow />)}
      {[-TT.railZ, TT.railZ].map((z) => <mesh key={`h${z}`} geometry={UNIT.box} material={M.railHead()} position={[mid, -0.0035, z]} scale={[len, 0.007, 0.036]} />)}
      <Inst geo={UNIT.box} material={M.sleeper()} xfs={sl} />
      <Inst geo={UNIT.box} material={M.steelDark()} xfs={plates} />
      <Inst geo={UNIT.cyl} material={M.steelDark()} xfs={spikes} shadow={false} />
      {ballast && <mesh geometry={ballastGeo()} material={M.ballast()} position={[mid, 0, 0]} scale={[len, 1, 1]} receiveShadow />}
      {ballast && <Inst geo={UNIT.lump} material={M.ballast()} xfs={stones} shadow={false} />}
    </group>
  );
};

// ---- wheels and motion --------------------------------------------------------------------------------------------

/** the coupled wheel's parts in its own frame (axle along z, outer face toward +z) */
const wheelParts = () => ({
  tyre: latheZ("w-tyre", [[0.295, 0.05], [0.33, 0.05], [0.334, 0.03], [0.338, -0.035], [0.36, -0.042], [0.365, -0.05], [0.358, -0.058], [0.33, -0.058], [0.295, -0.052]], 48),
  rim: latheZ("w-rim", [[0.255, 0.04], [0.298, 0.045], [0.298, -0.045], [0.255, -0.04], [0.255, 0.04]], 40),
  hub: latheZ("w-hub", [[0.001, 0.07], [0.05, 0.07], [0.06, 0.06], [0.09, 0.05], [0.1, 0.03], [0.1, -0.05], [0.001, -0.05]], 24),
  spoke: geo("w-spoke", () => new THREE.CylinderGeometry(0.018, 0.026, 1, 8).scale(1, 1, 0.75)),
  weight: geo("w-cw", () => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.258, Math.PI * 0.62, Math.PI * 1.38, false);
    s.absarc(0, 0, 0.13, Math.PI * 1.25, Math.PI * 0.75, true);
    s.closePath();
    return bevelExtrude(s, 0.07, 0.008);
  }),
  boss: latheZ("w-boss", [[0.001, 0.09], [0.06, 0.09], [0.07, 0.08], [0.075, 0.0], [0.001, 0.0]], 20),
  pin: latheZ("w-pin", [[0.001, 0.0], [0.034, 0.0], [0.034, 0.2], [0.042, 0.205], [0.042, 0.225], [0.001, 0.225]], 16),
});
const SPOKES = 10;
/** One coupled wheel (axle along z) turned to `ang`, its crank pin at angle 0 at radius rc. `side` mirrors it. */
const CoupledWheel: React.FC<{ ang: number; side: 1 | -1; pinLen: number }> = ({ ang, side, pinLen }) => {
  const w = wheelParts();
  const spokes: THREE.Matrix4[] = [];
  for (let i = 0; i < SPOKES; i++) {
    const a = ((i + 0.5) / SPOKES) * Math.PI * 2;
    const rm = 0.18;
    spokes.push(xf([Math.cos(a) * rm, Math.sin(a) * rm, 0.005], [0, 0, a - Math.PI / 2], [1, 0.19, 1]));
  }
  return (
    <group scale={[1, 1, side]}>
      <group rotation={[0, 0, side > 0 ? ang : -ang]}>
        <mesh geometry={w.tyre} material={M.tyre()} castShadow receiveShadow />
        <mesh geometry={w.rim} material={M.black()} castShadow />
        <mesh geometry={w.hub} material={M.black()} castShadow />
        <Inst geo={w.spoke} material={M.black()} xfs={spokes} />
        <mesh geometry={w.weight} material={M.black()} position={[0, 0, 0.005]} castShadow />
        <mesh geometry={w.boss} material={M.black()} position={[TT.rc, 0, 0.02]} castShadow />
        <mesh geometry={w.pin} material={M.steelBright()} position={[TT.rc, 0, 0.05]} scale={[1, 1, pinLen / 0.225]} castShadow />
        {/* axle end and the white-lined tyre edge */}
        <mesh geometry={UNIT.cyl} material={M.steelBright()} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.075]} scale={[0.05, 0.02, 0.05]} />
        <mesh material={M.white()} position={[0, 0, 0.046]}><torusGeometry args={[0.296, 0.004, 4, 48]} /></mesh>
      </group>
    </group>
  );
};

const rodGeo = (key: string, len: number, r0: number, r1: number, h0: number, h1: number, depth: number) => geo(key, () => {
  const s = new THREE.Shape();
  s.moveTo(0, -h0 / 2);
  s.lineTo(len, -h1 / 2);
  s.absarc(len, 0, r1, -Math.PI / 2 + 0.35, Math.PI / 2 - 0.35, false);
  s.lineTo(len, h1 / 2);
  s.lineTo(0, h0 / 2);
  s.absarc(0, 0, r0, Math.PI / 2 + 0.35, Math.PI * 1.5 - 0.35, false);
  s.closePath();
  const hole0 = new THREE.Path(); hole0.absarc(0, 0, r0 * 0.45, 0, Math.PI * 2, true);
  const hole1 = new THREE.Path(); hole1.absarc(len, 0, r1 * 0.45, 0, Math.PI * 2, true);
  s.holes.push(hole0, hole1);
  return bevelExtrude(s, depth, depth * 0.15, 2, 16);
});

/** One side's motion: coupling rod, connecting rod, crosshead and slide bars, piston rod, the valve gear. */
const Motion: React.FC<{ roll: number; side: 1 | -1 }> = ({ roll, side }) => {
  const z = (v: number) => v * side;
  const [fx, fy] = crankPin(roll, TT.ax, side);
  const [rx, ry] = crankPin(roll, -TT.ax, side);
  const xh = crossheadX(roll, side);
  const conAng = Math.atan2(ry - TT.cy, rx - xh);
  const coup = rodGeo("rod-c", TT.ax * 2, 0.055, 0.055, 0.06, 0.06, 0.03);
  const con = rodGeo("rod-k", TT.L, 0.05, 0.068, 0.05, 0.07, 0.034);
  // valve gear
  const th = wheelAngle(roll) + (side > 0 ? 0 : Math.PI / 2);
  const E: [number, number] = [-TT.ax + 0.1 * Math.cos(th + Math.PI / 2), TT.r + 0.1 * Math.sin(th + Math.PI / 2)];
  const P: [number, number] = [0.18, 0.66];
  const phi = ((E[0] + TT.ax) / 0.1) * 0.32;
  const foot: [number, number] = [P[0] + 0.14 * Math.sin(phi), P[1] - 0.14 * Math.cos(phi)];
  const die: [number, number] = [P[0] - 0.05 * Math.sin(phi), P[1] + 0.05 * Math.cos(phi)];
  const vx = 1.06 + 0.55 * (die[0] - P[0]) + 0.18 * (xh - 0.66);
  const zv = z(0.575);
  return (
    <group>
      {/* coupling rod (moves without turning) */}
      <mesh geometry={coup} material={M.steelBright()} position={[rx, ry, z(TT.crZ)]} castShadow />
      {/* connecting rod, small end at the crosshead */}
      <mesh geometry={con} material={M.steelBright()} position={[xh, TT.cy, z(TT.conZ)]} rotation={[0, 0, conAng]} castShadow />
      {/* rear crank pin collar and the return crank */}
      <mesh geometry={UNIT.cyl} material={M.steelBright()} position={[rx, ry, z(0.535)]} rotation={[Math.PI / 2, 0, 0]} scale={[0.045, 0.03, 0.045]} />
      <Bar a={[rx, ry, z(0.56)]} b={[E[0], E[1], z(0.56)]} r={0.022} m={M.steelBright()} />
      <Bar a={[E[0], E[1], zv]} b={[foot[0], foot[1], zv]} r={0.016} m={M.steelBright()} />
      {/* expansion link on its bracket */}
      <group position={[P[0], P[1], zv]} rotation={[0, 0, phi]}>
        <mesh material={M.steelDark()} castShadow>
          <torusGeometry args={[0.5, 0.018, 6, 12, 0.4]} />
        </mesh>
        <B s={[0.05, 0.22, 0.03]} p={[0, -0.04, 0]} m={M.steelDark()} />
      </group>
      <B s={[0.36, 0.08, 0.03]} p={[P[0] + 0.12, P[1] + 0.08, z(0.555)]} m={M.black()} r={[0, 0, -0.2]} />
      <Bar a={[die[0], die[1], z(0.6)]} b={[vx, 0.72, z(0.6)]} r={0.014} m={M.steelBright()} />
      {/* combination lever and union link from the crosshead */}
      <Bar a={[vx, 0.74, z(0.62)]} b={[xh + 0.04, TT.cy - 0.13, z(0.62)]} r={0.014} m={M.steelBright()} />
      <Bar a={[xh, TT.cy - 0.1, z(0.6)]} b={[xh + 0.04, TT.cy - 0.13, z(0.6)]} r={0.012} m={M.steelBright()} />
      {/* valve spindle into the valve chest */}
      <Bar a={[vx, 0.72, z(TT.cylZ)]} b={[TT.cylX0 + 0.02, 0.72, z(TT.cylZ)]} r={0.012} m={M.steelBright()} />
      {/* crosshead between slide bars, piston rod into the cylinder */}
      <B s={[0.16, 0.12, 0.09]} p={[xh + 0.02, TT.cy, z(TT.cylZ - 0.01)]} m={M.steelDark()} rad={0.01} />
      <mesh geometry={UNIT.cyl} material={M.steelBright()} position={[xh, TT.cy, z(TT.conZ - 0.005)]} rotation={[Math.PI / 2, 0, 0]} scale={[0.028, 0.08, 0.028]} />
      <Bar a={[xh + 0.08, TT.cy, z(TT.cylZ)]} b={[xh + 0.79, TT.cy, z(TT.cylZ)]} r={0.022} m={M.steelBright()} />
      {[0.075, -0.075].map((dy) => <B key={dy} s={[TT.cylX0 - 0.4, 0.03, 0.05]} p={[(TT.cylX0 + 0.4) / 2, TT.cy + dy, z(TT.cylZ)]} m={M.steelBright()} />)}
      {/* motion bracket */}
      <B s={[0.06, 0.4, 0.34]} p={[0.38, 0.6, z(0.4)]} m={M.black()} />
      {/* (front pin, for the beat coder: fx, fy is where the coupling rod's front eye sits) */}
      <mesh geometry={UNIT.cyl} material={M.steelBright()} position={[fx, fy, z(0.475)]} rotation={[Math.PI / 2, 0, 0]} scale={[0.036, 0.02, 0.036]} />
    </group>
  );
};

// ---- the engine's shell -------------------------------------------------------------------------------------------

const tankGeo = () => geo("tank", () => {
  const h = TT.tankHalf;
  const s = new THREE.Shape();
  s.moveTo(-h + 0.04, TT.tankBot); s.lineTo(h - 0.04, TT.tankBot); s.quadraticCurveTo(h, TT.tankBot, h, TT.tankBot + 0.04);
  s.lineTo(h, TT.tankSide);
  s.absellipse(0, TT.tankSide, h, TT.tankTop - TT.tankSide, 0, Math.PI, false, 0);
  s.lineTo(-h, TT.tankBot + 0.04); s.quadraticCurveTo(-h, TT.tankBot, -h + 0.04, TT.tankBot);
  const g = bevelExtrude(s, TT.tankX1 - TT.tankX0, 0.03, 3, 40);
  return g.rotateY(Math.PI / 2);
});
const roofGeo = () => geo("cabroof", () => {
  const s = new THREE.Shape();
  const hw = TT.half + 0.07, n = 24;
  for (let i = 0; i <= n; i++) {
    const t = -1 + (2 * i) / n;
    const p = [hw * t, TT.roofTop - (TT.roofTop - TT.cabEave) * t * t] as const;
    if (i === 0) s.moveTo(p[0], p[1]); else s.lineTo(p[0], p[1]);
  }
  for (let i = n; i >= 0; i--) {
    const t = -1 + (2 * i) / n;
    s.lineTo(hw * t, TT.roofTop - (TT.roofTop - TT.cabEave) * t * t - 0.035);
  }
  s.closePath();
  return bevelExtrude(s, TT.cabX1 - TT.cabX0 + 0.22, 0.01, 2, 4).rotateY(Math.PI / 2);
});
const cabFrontGeo = () => geo("cabfront", () => {
  const s = new THREE.Shape();
  const hw = TT.half, n = 20;
  s.moveTo(-hw, TT.plate);
  s.lineTo(hw, TT.plate);
  for (let i = 0; i <= n; i++) {
    const t = 1 - (2 * i) / n;
    s.lineTo(hw * t, TT.roofTop - 0.035 - (TT.roofTop - TT.cabEave) * t * t);
  }
  s.closePath();
  for (const z of [-0.5, 0.5]) { const h = new THREE.Path(); h.absarc(z, 2.27, 0.15, 0, Math.PI * 2, true); s.holes.push(h); }
  return bevelExtrude(s, 0.03, 0.006, 2, 24).rotateY(Math.PI / 2);
});
const cabSideGeo = () => geo("cabside", () => {
  const s = new THREE.Shape();
  const x0 = TT.cabX0, x1 = TT.cabX1, y0 = TT.plate, y1 = TT.cabEave;
  s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(-1.6, y1); s.lineTo(-1.6, 1.72);
  s.quadraticCurveTo(-1.6, TT.bunkerTop, -1.72, TT.bunkerTop); s.lineTo(x0, TT.bunkerTop); s.closePath();
  s.holes.push(rrectPath(0.62, 0.62, 0.09, -0.98, 2.0));
  return bevelExtrude(s, 0.028, 0.006, 2, 12);
});
const smokeboxGeo = () => latheX("smokebox", [[0.001, TT.smokeX0], [TT.smokeR, TT.smokeX0], [TT.smokeR, TT.smokeX1 - 0.04], [TT.smokeR + 0.02, TT.smokeX1 - 0.03], [TT.smokeR + 0.02, TT.smokeX1], [0.001, TT.smokeX1]], 48);
const doorGeo = () => latheX("smokedoor", [[0.001, 0.1], [0.12, 0.095], [0.26, 0.075], [0.36, 0.045], [0.41, 0.02], [0.425, 0.0], [0.001, 0.0]], 48);
const boilerGeo = () => latheX("boiler", [[TT.boilerR, -0.62], [TT.boilerR, TT.smokeX0 + 0.02]], 40);
const chimneyGeo = () => latheY("chimney", [[0.21, 0], [0.17, 0.04], [0.145, 0.12], [0.13, 0.25], [0.125, 0.9], [0.135, 0.98], [0.175, 1.06], [0.19, 1.1], [0.19, 1.14], [0.165, 1.16], [0.11, 1.16], [0.105, 1.0], [0.1, 0.2]], 32);
const domeGeo = () => latheY("dome", [[0.2, 0], [0.19, 0.05], [0.17, 0.12], [0.17, 0.2], [0.15, 0.27], [0.1, 0.31], [0.001, 0.33]], 28);
const lampGeo = () => latheX("lamp", [[0.001, -0.14], [0.1, -0.14], [0.12, -0.1], [0.13, 0.04], [0.15, 0.06], [0.15, 0.09], [0.12, 0.09]], 28);
const whistleGeo = () => latheY("whistle", [[0.012, 0], [0.012, 0.08], [0.035, 0.09], [0.035, 0.2], [0.04, 0.21], [0.02, 0.24], [0.001, 0.25]], 16);
const valveGeo = () => latheY("safety", [[0.045, 0], [0.04, 0.03], [0.032, 0.05], [0.032, 0.2], [0.045, 0.22], [0.02, 0.25], [0.001, 0.26]], 16);
const cylGeo = () => latheX("cyl", [[0.001, TT.cylX0], [0.185, TT.cylX0], [0.185, TT.cylX0 + 0.03], [0.165, TT.cylX0 + 0.04], [0.165, TT.cylX1 - 0.04], [0.185, TT.cylX1 - 0.03], [0.185, TT.cylX1], [0.15, TT.cylX1 + 0.02], [0.11, TT.cylX1 + 0.05], [0.001, TT.cylX1 + 0.05]], 32);
const bufferGeo = () => latheX("cbuf", [[0.001, 0], [0.11, 0], [0.11, 0.02], [0.07, 0.03], [0.065, 0.12], [0.001, 0.12]], 20);

/** rivet heads along a line */
function rivetLine(out: THREE.Matrix4[], a: V3, b: V3, n: number, rot: V3, s = 0.011) {
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    out.push(xf([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], rot, [s, s * 0.6, s]));
  }
}

/** The engine alone. `roll` metres travelled (+x), `puff` 0..1 one chimney puff, `drain` 0..1 cylinder-cock steam. */
export const ToyEngine: React.FC<{ roll?: number; puff?: number; drain?: number }> = ({ roll = 0, puff = 0, drain = 0 }) => {
  const ang = wheelAngle(roll);
  const rivets: THREE.Matrix4[] = [];
  for (const s of [1, -1]) {
    rivetLine(rivets, [TT.tankX0 + 0.06, TT.tankBot + 0.04, s * (TT.tankHalf + 0.004)], [TT.tankX1 - 0.06, TT.tankBot + 0.04, s * (TT.tankHalf + 0.004)], 22, [s * Math.PI / 2, 0, 0]);
    rivetLine(rivets, [TT.tankX0 + 0.04, TT.tankBot + 0.08, s * (TT.tankHalf + 0.004)], [TT.tankX0 + 0.04, TT.tankSide, s * (TT.tankHalf + 0.004)], 10, [s * Math.PI / 2, 0, 0]);
    rivetLine(rivets, [TT.tankX1 - 0.04, TT.tankBot + 0.08, s * (TT.tankHalf + 0.004)], [TT.tankX1 - 0.04, TT.tankSide, s * (TT.tankHalf + 0.004)], 10, [s * Math.PI / 2, 0, 0]);
    rivetLine(rivets, [TT.front + 0.004, 0.42, s * 0.12], [TT.front + 0.004, 0.42, s * 0.9], 7, [0, 0, -Math.PI / 2]);
    rivetLine(rivets, [TT.front + 0.004, 0.74, s * 0.12], [TT.front + 0.004, 0.74, s * 0.9], 7, [0, 0, -Math.PI / 2]);
    rivetLine(rivets, [TT.cabX0 + 0.03, TT.plate + 0.05, s * (TT.half + 0.03)], [TT.cabX1 - 0.03, TT.plate + 0.05, s * (TT.half + 0.03)], 12, [s * Math.PI / 2, 0, 0]);
    rivetLine(rivets, [TT.cabX1 - 0.03, TT.plate + 0.1, s * (TT.half + 0.03)], [TT.cabX1 - 0.03, TT.cabEave - 0.05, s * (TT.half + 0.03)], 14, [s * Math.PI / 2, 0, 0]);
  }
  // smokebox ring rivets
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    rivets.push(xf([TT.smokeX1 - 0.015, TT.boilerY + Math.sin(a) * (TT.smokeR + 0.021), Math.cos(a) * (TT.smokeR + 0.021)], [a, 0, 0], [0.011, 0.007, 0.011]));
  }
  const knobs: THREE.Matrix4[] = [];
  for (const s of [1, -1]) for (const x of [-0.42, 0.1, 0.85]) knobs.push(xf([x, 1.6, s * (TT.tankHalf + 0.035)], [Math.PI / 2, 0, 0], [0.012, 0.07, 0.012]));
  // coal heap in the bunker
  const coal: THREE.Matrix4[] = [];
  for (let i = 0; i < 70; i++) {
    const x = TT.rear + 0.08 + R(`cx${i}`) * 0.42, z = (R(`cz${i}`) - 0.5) * 1.6;
    const top = TT.bunkerTop + 0.12 * (1 - Math.abs(z) / 0.85) * (1 - Math.abs(x - (TT.rear + 0.29)) / 0.35) + R(`cy${i}`) * 0.04;
    const s = 0.04 + R(`cs${i}`) * 0.05;
    coal.push(xf([x, top - 0.02, z], [R(`ca${i}`) * 3, R(`cb${i}`) * 3, R(`cc${i}`) * 3], [s, s * 0.8, s * 1.1]));
  }
  // brake blocks and hangers (inside each wheel, facing the other axle)
  const blocks: THREE.Matrix4[] = [], hangers: THREE.Matrix4[] = [];
  for (const ax of [-TT.ax, TT.ax]) for (const s of [1, -1]) {
    const bx = ax - Math.sign(ax) * (TT.r + 0.04);
    blocks.push(xf([bx, TT.r, s * TT.wheelZ], [0, 0, 0], [0.05, 0.24, 0.07]));
    hangers.push(segXf([bx + Math.sign(ax) * 0.01, TT.r + 0.1, s * 0.27], [bx + Math.sign(ax) * 0.03, 0.74, s * 0.27], 0.016));
  }
  const steps: THREE.Matrix4[] = [];
  for (const s of [1, -1]) {
    for (const y of [0.32, 0.58]) steps.push(xf([-1.76, y, s * (TT.half - 0.02)], [0, 0, 0], [0.32, 0.02, 0.16]));
    for (const y of [0.42, 0.66]) steps.push(xf([1.86, y, s * (TT.half - 0.08)], [0, 0, 0], [0.18, 0.02, 0.14]));
  }
  const stepHang: THREE.Matrix4[] = [];
  for (const s of [1, -1]) for (const x of [-1.91, -1.61]) stepHang.push(segXf([x, 0.3, s * (TT.half - 0.03)], [x, TT.plate - 0.02, s * (TT.half - 0.03)], 0.012));
  return (
    <group>
      {/* frames with horn gaps, axleboxes, axles */}
      {[1, -1].map((s) => <mesh key={`fr${s}`} geometry={frameGeo()} material={M.black()} position={[0, 0, s * 0.24]} castShadow receiveShadow />)}
      {[-TT.ax, TT.ax].map((x) => [1, -1].map((s) => <B key={`ab${x}${s}`} s={[0.22, 0.2, 0.1]} p={[x, TT.r + 0.04, s * 0.215]} m={M.steelDark()} rad={0.015} />))}
      {[-TT.ax, TT.ax].map((x) => <mesh key={`axl${x}`} geometry={UNIT.cyl} material={M.steelDark()} position={[x, TT.r, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.055, 0.62, 0.055]} />)}
      {/* wheels */}
      {[-TT.ax, TT.ax].map((x) => [1, -1].map((s) => (
        <group key={`wh${x}${s}`} position={[x, TT.r, (s as number) * TT.wheelZ]}>
          <CoupledWheel ang={ang + (s > 0 ? 0 : Math.PI / 2)} side={s as 1 | -1} pinLen={x < 0 ? 0.225 : 0.15} />
        </group>
      )))}
      <Inst geo={UNIT.box} material={M.steelDark()} xfs={blocks} />
      <Inst geo={UNIT.cyl} material={M.black()} xfs={hangers} />
      {/* motion, both sides */}
      <Motion roll={roll} side={1} />
      <Motion roll={roll} side={-1} />
      {/* cylinders with valve chests, drain cocks and cover studs */}
      {[1, -1].map((s) => (
        <group key={`cy${s}`}>
          <mesh geometry={cylGeo()} material={M.black()} position={[0, TT.cy, s * TT.cylZ]} castShadow receiveShadow />
          {[TT.cylX0 + 0.15, TT.cylX1 - 0.15].map((x) => <mesh key={x} geometry={UNIT.cyl} material={M.steelBright()} position={[x, TT.cy, s * TT.cylZ]} rotation={[0, 0, Math.PI / 2]} scale={[0.168, 0.025, 0.168]} />)}
          <B s={[0.42, 0.17, 0.2]} p={[(TT.cylX0 + TT.cylX1) / 2, 0.695, s * TT.cylZ]} m={M.black()} rad={0.02} />
          <B s={[0.36, 0.02, 0.16]} p={[(TT.cylX0 + TT.cylX1) / 2, 0.79, s * TT.cylZ]} m={M.steelDark()} />
          {[0.36, 0.4].map((dz, k) => <Bar key={k} a={[TT.cylX0 + 0.08 + k * 0.32, TT.cy - 0.17, s * TT.cylZ]} b={[TT.cylX0 + 0.06 + k * 0.32, 0.08, s * (TT.cylZ - 0.05 + dz * 0)]} r={0.01} m={M.copper()} />)}
          {/* steam pipe from smokebox to valve chest */}
          <Bar a={[1.32, 1.0, s * 0.42]} b={[1.42, 0.78, s * TT.cylZ]} r={0.045} m={M.black()} />
          {/* front cover bolt circle */}
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <mesh key={i} geometry={UNIT.sph} material={M.steelBright()} position={[TT.cylX1 + 0.002, TT.cy + Math.sin(a) * 0.16, s * TT.cylZ + Math.cos(a) * 0.16]} scale={0.012} />;
          })}
        </group>
      ))}
      {/* running plate with its edge angle */}
      <B s={[TT.front - TT.rear, 0.03, TT.half * 2]} p={[(TT.front + TT.rear) / 2, TT.plate - 0.015, 0]} m={M.black()} />
      {[1, -1].map((s) => <B key={`va${s}`} s={[TT.front - TT.rear - 0.02, 0.07, 0.02]} p={[(TT.front + TT.rear) / 2, TT.plate - 0.05, s * (TT.half - 0.01)]} m={M.blue()} />)}
      {[1, -1].map((s) => <mesh key={`vl${s}`} geometry={UNIT.box} material={M.white()} position={[(TT.front + TT.rear) / 2, TT.plate - 0.05, s * (TT.half + 0.001)]} scale={[TT.front - TT.rear - 0.1, 0.008, 0.002]} />)}
      {/* buffer beams, central buffer-couplers, chain, vacuum hoses */}
      <B s={[0.07, 0.44, TT.half * 2]} p={[TT.front - 0.035, 0.58, 0]} m={M.red()} rad={0.012} />
      <B s={[0.07, 0.44, TT.half * 2]} p={[TT.rear + 0.035, 0.58, 0]} m={M.red()} rad={0.012} />
      <mesh geometry={bufferGeo()} material={M.black()} position={[TT.front, 0.52, 0]} castShadow />
      <B s={[0.05, 0.16, 0.22]} p={[TT.front + 0.13, 0.52, 0]} m={M.steelDark()} rad={0.01} />
      <mesh geometry={bufferGeo()} material={M.black()} position={[TT.rear, 0.52, 0]} rotation={[0, Math.PI, 0]} castShadow />
      <B s={[0.05, 0.16, 0.22]} p={[TT.rear - 0.13, 0.52, 0]} m={M.steelDark()} rad={0.01} />
      {/* coupling hook through the buffer head */}
      <mesh material={M.steelDark()} position={[TT.front + 0.19, 0.47, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><torusGeometry args={[0.045, 0.014, 8, 14, Math.PI * 1.2]} /></mesh>
      <Bar a={[TT.front + 0.02, 0.38, -0.32]} b={[TT.front + 0.1, 0.18, -0.34]} r={0.025} m={M.rubber()} />
      {/* sandboxes on the front, with lids, and sand pipes to the front wheels */}
      {[1, -1].map((s) => (
        <group key={`sb${s}`}>
          <B s={[0.26, 0.32, 0.34]} p={[1.84, TT.plate + 0.16, s * 0.56]} m={M.blue()} rad={0.03} />
          <B s={[0.2, 0.04, 0.26]} p={[1.84, TT.plate + 0.34, s * 0.56]} m={M.black()} rad={0.012} />
          <mesh geometry={UNIT.sph} material={M.brass()} position={[1.84, TT.plate + 0.37, s * 0.56]} scale={0.02} />
          <Lining w={0.3} h={0.26} p={[1.84, TT.plate + 0.16, s * (0.73 + 0.001)]} line={0.012} />
          <Bar a={[1.76, TT.plate - 0.02, s * 0.5]} b={[TT.ax + TT.r + 0.05, 0.06, s * TT.wheelZ]} r={0.012} m={M.steelDark()} />
        </group>
      ))}
      {/* boiler, smokebox, door, saddle */}
      <mesh geometry={boilerGeo()} material={M.blue()} position={[0, TT.boilerY, 0]} castShadow />
      <mesh geometry={smokeboxGeo()} material={M.soot()} position={[0, TT.boilerY, 0]} castShadow receiveShadow />
      <mesh geometry={doorGeo()} material={M.soot()} position={[TT.smokeX1, TT.boilerY, 0]} castShadow />
      <B s={[0.5, 0.42, 0.7]} p={[1.3, TT.plate + 0.17, 0]} m={M.black()} rad={0.03} />
      {[0.16, -0.2].map((y) => <B key={`hg${y}`} s={[0.02, 0.04, 0.5]} p={[TT.smokeX1 + 0.075 - Math.abs(y) * 0.1, TT.boilerY + y, -0.08]} m={M.steelDark()} rad={0.006} />)}
      <mesh geometry={UNIT.cyl} material={M.steelBright()} position={[TT.smokeX1 + 0.12, TT.boilerY, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.03, 0.08, 0.03]} />
      <B s={[0.02, 0.025, 0.2]} p={[TT.smokeX1 + 0.165, TT.boilerY, 0]} m={M.steelBright()} rad={0.006} />
      <Bar a={[TT.smokeX1 + 0.06, TT.boilerY + 0.33, -0.25]} b={[TT.smokeX1 + 0.06, TT.boilerY + 0.33, 0.25]} r={0.011} m={M.steelBright()} />
      <Inst geo={UNIT.sph} material={M.soot()} xfs={rivets.slice(-24)} shadow={false} />
      {/* chimney */}
      <mesh geometry={chimneyGeo()} material={M.soot()} position={[TT.chimX, TT.boilerY + TT.smokeR - 0.05, 0]} castShadow />
      {/* headlamp on the smokebox top, its bracket and its turbo-generator */}
      <group position={[TT.smokeX1 - 0.06, TT.boilerY + TT.smokeR + 0.16, 0]}>
        <mesh geometry={lampGeo()} material={M.black()} castShadow />
        <mesh material={M.lens()} position={[0.085, 0, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.125, 28]} /></mesh>
        <mesh material={M.brass()} position={[0.09, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.135, 0.012, 8, 28]} /></mesh>
        <B s={[0.12, 0.1, 0.1]} p={[-0.02, -0.15, 0]} m={M.black()} />
      </group>
      <mesh geometry={UNIT.cyl} material={M.black()} position={[TT.smokeX0 + 0.08, TT.boilerY + TT.smokeR + 0.02, 0.28]} rotation={[0, 0, Math.PI / 2]} scale={[0.07, 0.24, 0.07]} castShadow />
      {/* saddle tank, its lining, rivets, handrails; dome and safety valves */}
      <mesh geometry={tankGeo()} material={M.blue()} position={[(TT.tankX0 + TT.tankX1) / 2, 0, 0]} castShadow receiveShadow />
      {[1, -1].map((s) => <Lining key={`tl${s}`} w={TT.tankX1 - TT.tankX0 - 0.16} h={TT.tankSide - TT.tankBot - 0.12} p={[(TT.tankX0 + TT.tankX1) / 2, (TT.tankBot + TT.tankSide) / 2 + 0.02, s * (TT.tankHalf + (s > 0 ? 0.001 : -0.005))]} />)}
      <Inst geo={UNIT.sph} material={M.blue()} xfs={rivets.slice(0, -24)} shadow={false} />
      {[1, -1].map((s) => <Bar key={`hr${s}`} a={[-0.45, 1.6, s * (TT.tankHalf + 0.07)]} b={[0.88, 1.6, s * (TT.tankHalf + 0.07)]} r={0.012} m={M.steelBright()} />)}
      <Inst geo={UNIT.cyl} material={M.steelBright()} xfs={knobs} />
      <mesh geometry={domeGeo()} material={M.blue()} position={[0.3, TT.tankTop - 0.03, 0]} castShadow />
      <mesh material={M.brass()} position={[0.3, TT.tankTop + 0.29, 0]}><cylinderGeometry args={[0.1, 0.12, 0.04, 20]} /></mesh>
      <mesh material={M.black()} position={[-0.25, TT.tankTop - 0.01, 0]}><cylinderGeometry args={[0.14, 0.17, 0.08, 20]} /></mesh>
      {[-0.06, 0.06].map((z) => <mesh key={`sv${z}`} geometry={valveGeo()} material={M.brass()} position={[-0.25, TT.tankTop + 0.03, z]} castShadow />)}
      {/* filler lid on the tank crown */}
      <mesh material={M.black()} position={[0.75, TT.tankTop - 0.06, 0]}><cylinderGeometry args={[0.13, 0.13, 0.06, 20]} /></mesh>
      <B s={[0.03, 0.03, 0.18]} p={[0.75, TT.tankTop - 0.02, 0]} m={M.steelBright()} />
      {/* cab: front sheet with spectacles, sides, roof, rear pillars, floor */}
      <mesh geometry={cabFrontGeo()} material={M.blue()} position={[TT.cabX1 - 0.015, 0, 0]} castShadow receiveShadow />
      {[-0.5, 0.5].map((z) => (
        <group key={`sp${z}`} position={[TT.cabX1, 2.27, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh material={M.brass()}><torusGeometry args={[0.158, 0.016, 8, 28]} /></mesh>
          <mesh material={M.glass()}><circleGeometry args={[0.152, 28]} /></mesh>
        </group>
      ))}
      {[1, -1].map((s) => <mesh key={`cs${s}`} geometry={cabSideGeo()} material={M.blue()} position={[0, 0, s * (TT.half - 0.014)]} castShadow receiveShadow />)}
      {[1, -1].map((s) => <Lining key={`cl${s}`} w={TT.cabX1 - TT.cabX0 - 0.42} h={0.6} p={[(TT.cabX0 + TT.cabX1) / 2 + 0.15, 1.2, s * (TT.half + (s > 0 ? 0.002 : -0.006))]} />)}
      {[1, -1].map((s) => <Bar key={`cw${s}`} a={[-1.29, 1.69, s * (TT.half + 0.004)]} b={[-0.67, 1.69, s * (TT.half + 0.004)]} r={0.008} m={M.white()} />)}
      <mesh geometry={roofGeo()} material={M.roof()} position={[(TT.cabX0 + TT.cabX1) / 2 - 0.02, 0, 0]} castShadow receiveShadow />
      {[1, -1].map((s) => <Bar key={`gu${s}`} a={[TT.cabX0 - 0.12, TT.cabEave - 0.01, s * (TT.half + 0.06)]} b={[TT.cabX1 + 0.1, TT.cabEave - 0.01, s * (TT.half + 0.06)]} r={0.012} m={M.roof()} />)}
      {[1, -1].map((s) => <Bar key={`pl${s}`} a={[TT.cabX0 + 0.04, TT.bunkerTop, s * (TT.half - 0.04)]} b={[TT.cabX0 + 0.04, TT.cabEave - 0.02, s * (TT.half - 0.04)]} r={0.03} m={M.blue()} />)}
      {[1, -1].map((s) => <Bar key={`gr${s}`} a={[-1.62, 1.0, s * (TT.half + 0.03)]} b={[-1.62, 2.4, s * (TT.half + 0.03)]} r={0.012} m={M.steelBright()} />)}
      <mesh geometry={UNIT.box} material={M.wood()} position={[(TT.cabX0 + TT.cabX1) / 2, TT.plate + 0.012, 0]} scale={[TT.cabX1 - TT.cabX0 - 0.04, 0.02, TT.half * 2 - 0.06]} receiveShadow />
      {/* backhead in the cab: firebox back, fire-hole door, gauge glasses, regulator, pressure gauge */}
      <B s={[0.04, 0.9, 0.9]} p={[TT.cabX1 - 0.05, 1.3, 0]} m={M.backhead()} rad={0.08} />
      <B s={[0.04, 0.26, 0.34]} p={[TT.cabX1 - 0.08, 1.05, 0]} m={M.black()} rad={0.03} />
      <B s={[0.02, 0.04, 0.12]} p={[TT.cabX1 - 0.11, 1.05, 0.1]} m={M.steelBright()} rad={0.008} />
      {[-0.22, 0.22].map((z) => <mesh key={`gg${z}`} material={M.glass()} position={[TT.cabX1 - 0.1, 1.6, z]}><cylinderGeometry args={[0.018, 0.018, 0.26, 10]} /></mesh>)}
      {[-0.22, 0.22].map((z) => [1.46, 1.74].map((y) => <mesh key={`gb${z}${y}`} material={M.brass()} position={[TT.cabX1 - 0.1, y, z]}><cylinderGeometry args={[0.03, 0.03, 0.05, 10]} /></mesh>))}
      <mesh material={M.brass()} position={[TT.cabX1 - 0.1, 1.85, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.04, 20]} /></mesh>
      <mesh material={M.white()} position={[TT.cabX1 - 0.123, 1.85, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.065, 20]} /></mesh>
      <Bar a={[TT.cabX1 - 0.1, 1.68, 0]} b={[TT.cabX1 - 0.3, 1.58, 0.2]} r={0.014} m={M.steelBright()} />
      <Bar a={[TT.cabX1 - 0.12, 1.4, -0.32]} b={[TT.cabX1 - 0.12, 2.1, -0.32]} r={0.016} m={M.copper()} />
      {/* whistle on the cab roof front */}
      <mesh geometry={whistleGeo()} material={M.brass()} position={[TT.cabX1 - 0.05, TT.roofTop - 0.02, 0.18]} castShadow />
      {/* bunker with lining and coal */}
      <B s={[TT.cabX0 - TT.rear, TT.bunkerTop - TT.plate, TT.half * 2]} p={[(TT.cabX0 + TT.rear) / 2, (TT.bunkerTop + TT.plate) / 2, 0]} m={M.blue()} rad={0.025} />
      {[1, -1].map((s) => <Lining key={`bl${s}`} w={TT.cabX0 - TT.rear - 0.12} h={TT.bunkerTop - TT.plate - 0.14} p={[(TT.cabX0 + TT.rear) / 2, (TT.bunkerTop + TT.plate) / 2, s * (TT.half + (s > 0 ? 0.001 : -0.005))]} />)}
      <Lining w={TT.half * 2 - 0.16} h={TT.bunkerTop - TT.plate - 0.14} p={[TT.rear - 0.005, (TT.bunkerTop + TT.plate) / 2, 0]} ry={-Math.PI / 2} />
      <Bar a={[TT.rear - 0.02, TT.bunkerTop + 0.08, -0.7]} b={[TT.rear - 0.02, TT.bunkerTop + 0.08, 0.7]} r={0.014} m={M.steelBright()} />
      <Inst geo={UNIT.lump} material={M.coal()} xfs={coal} />
      {/* rear lamp */}
      <group position={[TT.rear - 0.08, 1.2, -0.6]}>
        <B s={[0.12, 0.18, 0.14]} p={[0, 0, 0]} m={M.red()} rad={0.02} />
        <mesh material={M.lens()} position={[-0.062, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.04, 16]} /></mesh>
      </group>
      {/* brass number plate on the cab side: a raised rim and a raised oval boss, no figures */}
      {[1, -1].map((s) => (
        <group key={`np${s}`} position={[-1.15, 1.2, s * (TT.half + 0.016)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <mesh geometry={geo("np", () => bevelExtrude(rrect(0.36, 0.2, 0.05), 0.012, 0.003))} material={M.red()} />
          <mesh geometry={liningGeo(0.36, 0.2, 0.02)} material={M.brass()} position={[0, 0, 0.004]} />
          <mesh material={M.brass()} position={[0, 0, 0.006]} scale={[1.8, 0.7, 0.2]}><sphereGeometry args={[0.05, 16, 10]} /></mesh>
        </group>
      ))}
      {/* steps */}
      <Inst geo={UNIT.box} material={M.steelDark()} xfs={steps} />
      <Inst geo={UNIT.cyl} material={M.black()} xfs={stepHang} />
      {/* steam and smoke */}
      <Puff puff={puff} at={[TT.chimX, TT.chimTop, 0]} />
      {drain > 0 && [1, -1].map((s) => <Puff key={`dr${s}`} puff={drain} at={[TT.cylX0 + 0.2, 0.1, s * (TT.cylZ + 0.1)]} drain />)}
    </group>
  );
};

const frameGeo = () => geo("frame", () => {
  const s = new THREE.Shape();
  const pts: [number, number][] = [[TT.front - 0.06, TT.plate - 0.02], [TT.front - 0.06, 0.38], [1.25, 0.24], [0.98, 0.24], [0.98, 0.46], [0.7, 0.46], [0.7, 0.24], [-0.7, 0.24], [-0.7, 0.46], [-0.98, 0.46], [-0.98, 0.24], [-1.6, 0.24], [TT.rear + 0.06, 0.38], [TT.rear + 0.06, TT.plate - 0.02]];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  for (const x of [0, -1.6, 1.6]) { const h = new THREE.Path(); h.absarc(x, 0.56, 0.08, 0, Math.PI * 2, true); s.holes.push(h); }
  return bevelExtrude(s, 0.03, 0.005, 1, 12);
});

/** a puff of smoke (or white drain steam) rising from `at`, `puff` 0..1 through its life */
export const Puff: React.FC<{ puff: number; at: V3; drain?: boolean }> = ({ puff, at, drain = false }) => {
  if (puff <= 0 || puff >= 1) return null;
  const n = drain ? 4 : 8;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const t = clamp01((puff - i * 0.05) / 0.7);
        if (t <= 0) return null;
        const k = `${drain ? "d" : "p"}${i}`;
        const rise = drain ? t * 0.35 : t * 1.7 + R(`${k}y`) * 0.1;
        const drift = drain ? t * 0.5 * Math.sign(at[2]) : (R(`${k}z`) - 0.5) * 0.3 * t;
        const back = drain ? -t * 0.15 : -t * 0.9;
        const rad = drain ? 0.06 + t * 0.22 : 0.13 + t * 0.55 * (0.7 + R(`${k}r`) * 0.5);
        const op = (1 - t) * (drain ? 0.6 : 0.8) * sstep(0, 0.08, t);
        const col = drain ? "#f4f4f2" : i % 3 === 0 ? "#5c5753" : "#8f8a84";
        return (
          <mesh key={k} geometry={UNIT.puff} position={[back + (R(`${k}x`) - 0.5) * 0.1, rise, drift]} scale={[rad, rad * 0.85, rad]}>
            <meshStandardMaterial color={col} roughness={1} metalness={0} transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- coaches ------------------------------------------------------------------------------------------------------

const coachSideGeo = () => geo("coachside", () => {
  const L = TT.coachLen - 1.1, s = rrect(L, 0.95, 0.02, 0, 1.88);
  const n = 6, pitch = L / n;
  for (let i = 0; i < n; i++) s.holes.push(rrectPath(pitch * 0.66, 0.6, 0.07, -L / 2 + pitch * (i + 0.5), 1.9));
  return bevelExtrude(s, 0.03, 0.006, 2, 8);
});
const coachRoofGeo = () => geo("coachroof", () => {
  const s = new THREE.Shape();
  const hw = TT.coachHalf + 0.06, n = 24, top = 2.62, eave = 2.36;
  for (let i = 0; i <= n; i++) { const t = -1 + (2 * i) / n; const y = top - (top - eave) * t * t; if (i) s.lineTo(hw * t, y); else s.moveTo(hw * t, y); }
  for (let i = n; i >= 0; i--) { const t = -1 + (2 * i) / n; s.lineTo(hw * t, top - (top - eave) * t * t - 0.04); }
  s.closePath();
  return bevelExtrude(s, TT.coachLen + 0.1, 0.012, 2, 4).rotateY(Math.PI / 2);
});
const coachEndGeo = () => geo("coachend", () => {
  const s = new THREE.Shape();
  const hw = TT.coachHalf, n = 20, top = 2.58, eave = 2.34;
  s.moveTo(-hw, 0.8); s.lineTo(hw, 0.8);
  for (let i = 0; i <= n; i++) { const t = 1 - (2 * i) / n; s.lineTo(hw * t, top - (top - eave) * t * t); }
  s.closePath();
  s.holes.push(rrectPath(0.56, 1.5, 0.08, 0, 1.6));
  s.holes.push(rrectPath(0.32, 0.4, 0.05, 0.62, 1.95));
  s.holes.push(rrectPath(0.32, 0.4, 0.05, -0.62, 1.95));
  return bevelExtrude(s, 0.03, 0.006, 2, 8).rotateY(Math.PI / 2);
});
const smallWheelGeo = () => latheZ("cw", [[0.001, 0.045], [0.06, 0.05], [0.19, 0.04], [0.205, 0.04], [0.23, 0.035], [0.232, -0.03], [0.255, -0.035], [0.255, -0.045], [0.21, -0.05], [0.06, -0.04], [0.001, -0.04]], 32);

/** A coach centred on x = 0 (length 7.0 m over headstocks), its bogie wheels turned for `roll` metres. */
export const ToyCoach: React.FC<{ roll?: number; seed?: number }> = ({ roll = 0, seed = 0 }) => {
  const L = TT.coachLen, body = L - 1.1, hw = TT.coachHalf;
  const wa = -roll / TT.cwr;
  const glassPanes: THREE.Matrix4[] = [], bars: THREE.Matrix4[] = [], balusters: THREE.Matrix4[] = [], vents: THREE.Matrix4[] = [], wheels: THREE.Matrix4[] = [];
  const n = 6, pitch = body / n;
  for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    const x = -body / 2 + pitch * (i + 0.5);
    glassPanes.push(xf([x, 1.9, s * (hw - 0.03)], [0, 0, 0], [pitch * 0.66, 0.6, 0.005]));
    bars.push(xf([x, 1.62, s * (hw - 0.02)], [0, 0, 0], [pitch * 0.7, 0.035, 0.03]));
    bars.push(xf([x, 1.92, s * (hw - 0.02)], [0, 0, 0], [0.025, 0.6, 0.02]));
  }
  for (const e of [1, -1]) {
    const x0 = e * (body / 2), x1 = e * (L / 2 - 0.04);
    for (const s of [1, -1]) for (let k = 0; k <= 5; k++) balusters.push(xf([x0 + (x1 - x0) * (k / 5), 1.07, s * (hw - 0.03)], [0, 0, 0], [0.012, 0.5, 0.012]));
    for (let k = 0; k <= 8; k++) {
      const z = -hw + 0.03 + ((2 * hw - 0.06) * k) / 8;
      if (Math.abs(z) < 0.32) continue;
      balusters.push(xf([x1, 1.07, z], [0, 0, 0], [0.012, 0.5, 0.012]));
    }
  }
  for (let i = 0; i < 4; i++) vents.push(xf([-body / 2 + (body / 4) * (i + 0.5), 2.64, 0], [0, 0, 0], [0.09, 0.08, 0.09]));
  for (const bx of [-L / 2 + 1.3, L / 2 - 1.3]) for (const dx of [-0.55, 0.55]) for (const s of [1, -1]) {
    wheels.push(xf([bx + dx, TT.cwr, s * TT.wheelZ], [0, s > 0 ? 0 : Math.PI, s > 0 ? wa : -wa]));
  }
  const spokes: THREE.Matrix4[] = [];
  for (const w of wheels) for (let k = 0; k < 4; k++) {
    // web holes as dark discs on the wheel face
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    w.decompose(p, q, sc);
    const a = wa + (k / 4) * Math.PI * 2 + seed;
    spokes.push(xf([p.x + Math.cos(a) * 0.12, p.y + Math.sin(a) * 0.12, p.z + Math.sign(p.z) * 0.046], [Math.PI / 2, 0, 0], [0.04, 0.005, 0.04]));
  }
  return (
    <group>
      {/* underframe: solebars, headstocks, truss rods with queen posts, vacuum cylinder */}
      {[1, -1].map((s) => <B key={`sb${s}`} s={[L, 0.16, 0.06]} p={[0, 0.72, s * (hw - 0.08)]} m={M.black()} />)}
      {[1, -1].map((e) => <B key={`hs${e}`} s={[0.08, 0.26, hw * 2]} p={[e * (L / 2 - 0.04), 0.66, 0]} m={M.red()} rad={0.012} />)}
      {[1, -1].map((s) => (
        <group key={`tr${s}`}>
          <Bar a={[-L / 2 + 0.6, 0.64, s * 0.55]} b={[-1.2, 0.36, s * 0.55]} r={0.014} m={M.steelDark()} />
          <Bar a={[-1.2, 0.36, s * 0.55]} b={[1.2, 0.36, s * 0.55]} r={0.014} m={M.steelDark()} />
          <Bar a={[1.2, 0.36, s * 0.55]} b={[L / 2 - 0.6, 0.64, s * 0.55]} r={0.014} m={M.steelDark()} />
          {[-1.2, 1.2].map((x) => <Bar key={x} a={[x, 0.36, s * 0.55]} b={[x, 0.66, s * 0.55]} r={0.02} m={M.black()} />)}
        </group>
      ))}
      <mesh geometry={UNIT.cyl} material={M.black()} position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.16, 0.36, 0.16]} castShadow />
      {/* floor */}
      <B s={[L, 0.06, hw * 2]} p={[0, 0.82, 0]} m={M.wood()} />
      {/* body: blue lower panels with lining, cream window band, glazing, mouldings */}
      {[1, -1].map((s) => <B key={`lw${s}`} s={[body, 0.62, 0.03]} p={[0, 1.13, s * (hw - 0.015)]} m={M.coachBlue()} />)}
      {[1, -1].map((s) => Array.from({ length: 3 }, (_, i) => <Lining key={`ll${s}${i}`} w={body / 3 - 0.14} h={0.46} p={[-body / 3 + (body / 3) * i, 1.12, s * (hw + (s > 0 ? 0.001 : -0.005))]} line={0.012} />))}
      {[1, -1].map((s) => <mesh key={`us${s}`} geometry={coachSideGeo()} material={M.cream()} position={[0, 0, s * (hw - 0.015)]} castShadow receiveShadow />)}
      <Inst geo={UNIT.box} material={M.glass()} xfs={glassPanes} shadow={false} />
      <Inst geo={UNIT.box} material={M.wood()} xfs={bars} />
      {[1, -1].map((s) => <B key={`wb${s}`} s={[body + 0.02, 0.05, 0.05]} p={[0, 1.44, s * (hw - 0.005)]} m={M.coachBlue()} rad={0.01} />)}
      {[1, -1].map((s) => <B key={`cr${s}`} s={[body + 0.02, 0.04, 0.05]} p={[0, 2.33, s * (hw - 0.005)]} m={M.coachBlue()} rad={0.01} />)}
      {/* end walls with door and windows, the door itself, end windows' glass */}
      {[1, -1].map((e) => (
        <group key={`ew${e}`} position={[e * (body / 2), 0, 0]}>
          <mesh geometry={coachEndGeo()} material={M.coachBlue()} castShadow />
          <B s={[0.03, 1.46, 0.54]} p={[e * -0.03, 1.6, 0]} m={M.wood()} rad={0.01} />
          <mesh material={M.glass()} position={[e * -0.01, 2.0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.36, 0.42]} /></mesh>
          {[0.62, -0.62].map((z) => <mesh key={z} material={M.glass()} position={[e * -0.01, 1.95, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.32, 0.4]} /></mesh>)}
          <mesh geometry={UNIT.sph} material={M.brass()} position={[e * 0.02, 1.55, 0.2]} scale={0.025} />
        </group>
      ))}
      {/* roof with rain strips, roof rails and ventilators */}
      <mesh geometry={coachRoofGeo()} material={M.roof()} castShadow receiveShadow />
      {[1, -1].map((s) => <Bar key={`rs${s}`} a={[-L / 2 - 0.03, 2.48, s * 0.72]} b={[L / 2 + 0.03, 2.48, s * 0.72]} r={0.01} m={M.roof()} />)}
      {[1, -1].map((s) => <Bar key={`rr${s}`} a={[-body / 2, 2.66, s * 0.4]} b={[body / 2, 2.66, s * 0.4]} r={0.012} m={M.steelDark()} />)}
      {[1, -1].map((s) => Array.from({ length: 5 }, (_, i) => <Bar key={`rp${s}${i}`} a={[-body / 2 + (body / 4) * i, 2.58, s * 0.4]} b={[-body / 2 + (body / 4) * i, 2.66, s * 0.4]} r={0.01} m={M.steelDark()} />))}
      <Inst geo={UNIT.cyl} material={M.black()} xfs={vents} />
      {/* balconies: railings, top rails, steps, lamp bracket */}
      <Inst geo={UNIT.cyl} material={M.black()} xfs={balusters} />
      {[1, -1].map((e) => (
        <group key={`bc${e}`}>
          {[1, -1].map((s) => <Bar key={`tr${s}`} a={[e * (body / 2), 1.33, s * (hw - 0.03)]} b={[e * (L / 2 - 0.04), 1.33, s * (hw - 0.03)]} r={0.016} m={M.black()} />)}
          {[1, -1].map((s) => <Bar key={`te${s}`} a={[e * (L / 2 - 0.04), 1.33, s * (hw - 0.03)]} b={[e * (L / 2 - 0.04), 1.33, s * 0.3]} r={0.016} m={M.black()} />)}
          {[1, -1].map((s) => <Bar key={`gp${s}`} a={[e * (L / 2 - 0.04), 0.82, s * (hw - 0.03)]} b={[e * (L / 2 - 0.04), 2.4, s * (hw - 0.03)]} r={0.02} m={M.coachBlue()} />)}
          {[0.36, 0.56].map((y) => <B key={`st${y}`} s={[0.3, 0.02, 0.5]} p={[e * (L / 2 - 0.2), y, 0]} m={M.steelDark()} />)}
          <mesh geometry={bufferGeo()} material={M.black()} position={[e * L / 2, 0.52, 0]} rotation={[0, e > 0 ? 0 : Math.PI, 0]} castShadow />
          <B s={[0.05, 0.16, 0.22]} p={[e * (L / 2 + 0.13), 0.52, 0]} m={M.steelDark()} rad={0.01} />
          <B s={[0.07, 0.3, 0.12]} p={[e * (L / 2 - 0.02), 0.62, 0]} m={M.black()} />
        </group>
      ))}
      {/* bogies */}
      {[-L / 2 + 1.3, L / 2 - 1.3].map((bx) => (
        <group key={`bg${bx}`} position={[bx, 0, 0]}>
          {[1, -1].map((s) => <B key={`bf${s}`} s={[1.6, 0.14, 0.05]} p={[0, TT.cwr + 0.04, s * 0.42]} m={M.black()} rad={0.012} />)}
          {[1, -1].map((s) => [-0.55, 0.55].map((dx) => <B key={`bx${s}${dx}`} s={[0.14, 0.16, 0.08]} p={[dx, TT.cwr, s * 0.45]} m={M.steelDark()} rad={0.01} />))}
          {[1, -1].map((s) => [0, 1, 2].map((k) => <B key={`ls${s}${k}`} s={[0.9 - k * 0.18, 0.016, 0.06]} p={[0, TT.cwr + 0.15 + k * 0.018, s * 0.42]} m={M.steelDark()} />))}
          <B s={[0.24, 0.12, 1.0]} p={[0, TT.cwr + 0.2, 0]} m={M.black()} rad={0.012} />
          {[-0.55, 0.55].map((dx) => <mesh key={`ax${dx}`} geometry={UNIT.cyl} material={M.steelDark()} position={[dx, TT.cwr, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.04, 0.76, 0.04]} />)}
        </group>
      ))}
      <Inst geo={smallWheelGeo()} material={M.tyre()} xfs={wheels} />
      <Inst geo={UNIT.cyl} material={M.black()} xfs={spokes} shadow={false} />
    </group>
  );
};

/** The engine and `coaches` coaches behind it (toward -x). */
export const ToyTrain: React.FC<{ roll?: number; puff?: number; drain?: number; coaches?: number }> = ({ roll = 0, puff = 0, drain = 0, coaches = 2 }) => (
  <group>
    <ToyEngine roll={roll} puff={puff} drain={drain} />
    {Array.from({ length: coaches }, (_, i) => (
      <group key={i} position={[coachX(i), 0, 0]}>
        <ToyCoach roll={roll} seed={i} />
      </group>
    ))}
  </group>
);
