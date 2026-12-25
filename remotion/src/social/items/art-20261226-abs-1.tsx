/**
 * An automatic gas pump nozzle cut open along its middle, in a car's filler neck (S-20261226-abs-1). 1 unit = 10 cm.
 * The near half (z > 0) is taken away: every shell is its far half and the cut faces lie in the plane z = 0.
 * Inside, as in the ball-latch nozzles (US 4,130,148; US 4,031,930; OPW 11 family): inlet -> upper chamber -> spring-shut
 * main poppet on its seat -> lower chamber -> narrow venturi throat -> spout. The air tube runs from the sensing hole up
 * the spout into the diaphragm chamber; the diaphragm holds the latch pin of the plunger that carries the lever's front end.
 * Moment shown: fuel has covered the hole, the latch is free, the plunger has dropped, the poppet is shut.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";
import { BBox, Rod, Spring } from "./art-20261219-abs";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

type P2 = [number, number];
export const TILT = (27 * Math.PI) / 180;
const CT = Math.cos(TILT), ST = Math.sin(TILT);
/** nozzle frame -> world */
export const nz = ([x, y]: P2, z = 0): V3 => [x * CT - y * ST, x * ST + y * CT, z];

const phys = (k: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs26-${k}`, () => new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...p }));
const worn = (key: string, base: string, a: string, b: string) => canvasTex(`abs26-${key}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, `w${key}`, 512, 512, 60, [a, b], 20, 70, 0.07);
  speckle(g, `x${key}`, 512, 512, 900, [a, b], 0.6, 1.8, 0.16);
}, [1, 1]);
const M = {
  vinyl: () => phys("vinyl", { color: "#c5202a", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
  // clipped in world space: keep what lies behind local x = 2.12
  vinylNear: () => phys("vinylNear", { color: "#c5202a", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, clippingPlanes: [new THREE.Plane(new THREE.Vector3(CT, ST, 0), -2.12)] }),
  vinylCut: () => phys("vinylCut", { color: "#e2343c", roughness: 0.6 }),
  alu: () => phys("alu", { map: worn("alu", "#d3d6d8", "#a9adb0", "#f4f5f5"), roughness: 0.5, metalness: 0.25 }),
  aluIn: () => phys("aluIn", { color: "#8d9296", roughness: 0.5, metalness: 0.55 }),
  steel: () => phys("steel", { color: "#d8dce0", roughness: 0.2, metalness: 1 }),
  steelCut: () => phys("steelCut", { color: "#eef0f1", roughness: 0.45, metalness: 0.2 }),
  dark: () => phys("dark", { color: "#1b1d20", roughness: 0.6, metalness: 0.3 }),
  brass: () => phys("brass", { color: "#d2a44a", roughness: 0.28, metalness: 0.95 }),
  rubber: () => phys("rubber", { color: "#16171a", roughness: 0.75, sheen: 0.3 }),
  membrane: () => phys("membrane", { color: "#f08a24", roughness: 0.5 }),
  air: () => phys("air", { color: "#4fd0ff", roughness: 0.25, emissive: "#0aa0e6", emissiveIntensity: 0.5 }),
  fuel: () => phys("fuel", { color: "#ff920c", roughness: 0.12, emissive: "#c05000", emissiveIntensity: 0.3, transparent: true, opacity: 0.8, clearcoat: 1, clearcoatRoughness: 0.08, depthWrite: false }),
  fuelIn: () => phys("fuelIn", { color: "#ff9a10", roughness: 0.2, emissive: "#c85a00", emissiveIntensity: 0.3 }),
  fuelTop: () => phys("fuelTop", { color: "#ffd27a", roughness: 0.05, emissive: "#e08a10", emissiveIntensity: 0.5, clearcoat: 1 }),
  paint: () => phys("paint", { color: "#2b78b8", roughness: 0.24, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }),
  plastic: () => phys("plastic", { color: "#2b2e32", roughness: 0.6 }),
  neck: () => phys("neck", { color: "#7d858c", roughness: 0.38, metalness: 0.8 }),
  black: () => mat("abs26-black", () => new THREE.MeshBasicMaterial({ color: "#020304", side: THREE.DoubleSide })),
  glow: () => mat("abs26-glow", () => new THREE.MeshBasicMaterial({ color: "#7fe0ff", toneMapped: false })),
};

// ---- geometry in 2D outlines -------------------------------------------------------------------------------------
const smooth = (p: P2[], n = 160) => new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal").getPoints(n).slice(0, -1).map((v): P2 => [v.x, v.y]);
const area = (p: P2[]) => p.reduce((s, [x, y], i) => { const q = p[(i + 1) % p.length]!; return s + x * q[1] - q[0] * y; }, 0);
const inset = (p: P2[], d: number): P2[] => {
  const s = Math.sign(area(p));
  return p.map(([x, y], i) => {
    const a = p[(i - 1 + p.length) % p.length]!, b = p[(i + 1) % p.length]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - (s * d * (b[1] - a[1])) / l, y + (s * d * (b[0] - a[0])) / l];
  });
};
/** a grid of points as a smooth surface */
const grid = (rows: V3[][]) => {
  const g = new THREE.BufferGeometry(), n = rows[0]!.length, idx: number[] = [];
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(rows.flat(2), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(rows.flatMap((r, i) => r.flatMap((_, j) => [j / (n - 1), i / (rows.length - 1)])), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
/** the far half of a rounded body: its outline at z = 0 closing in towards the back */
const shell = (p: P2[], depth: number, close: number) => grid(Array.from({ length: 15 }, (_, k) => {
  const a = (k / 14) * Math.PI * 0.5, q = inset(p, close * (1 - Math.cos(a)));
  return [...q, q[0]!].map(([x, y]): V3 => [x, y, -depth * Math.sin(a)]);
}));
const face = (p: P2[], holes: P2[][] = []) => {
  const v = (q: P2[]) => q.map(([x, y]) => new THREE.Vector2(x, y));
  const s = new THREE.Shape(v(p));
  s.holes = holes.map((h) => new THREE.Path(v(h)));
  return new THREE.ShapeGeometry(s);
};

// ---- the spout ---------------------------------------------------------------------------------------------------
const SPOUT = new THREE.CatmullRomCurve3(([[0.55, -0.13], [0.3, -0.13], [0, -0.18], [-0.35, -0.36], [-0.75, -0.635], [-1.15, -0.918], [-1.55, -1.2]] as P2[]).map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
export const RO = 0.17, RI = 0.122;
/** a point of the spout: t along it (0 body .. 1 tip), n across it (+ = the underside) */
export const spoutAt = (t: number, n: number): P2 => {
  const p = SPOUT.getPointAt(Math.min(1, t)), d = SPOUT.getTangentAt(Math.min(1, t));
  return [p.x - d.y * n, p.y + d.x * n];
};
export const HOLE_T: [number, number] = [0.87, 0.926];
export const HOLE: P2 = spoutAt((HOLE_T[0] + HOLE_T[1]) / 2, (RO + RI) / 2);
const HOLE_IN = spoutAt(0.898, 0), HOLE_OUT = spoutAt(0.898, RO + 0.006), HOLE_ANG = Math.atan2(HOLE_OUT[1] - HOLE_IN[1], HOLE_OUT[0] - HOLE_IN[0]);
const halfPipe = (r: number, t0 = 0, t1 = 1) => grid(Array.from({ length: 90 }, (_, i) => {
  const t = t0 + ((t1 - t0) * i) / 89;
  return Array.from({ length: 25 }, (_, j): V3 => { const a = (j / 24) * Math.PI, q = spoutAt(t, Math.cos(a) * r); return [q[0], q[1], -Math.sin(a) * r]; });
}));
const strip = (n0: number, n1: number, t0: number, t1: number, z = 0) => grid(Array.from({ length: 70 }, (_, i) => {
  const t = t0 + ((t1 - t0) * i) / 69, a = spoutAt(t, n0), b = spoutAt(t, n1);
  return [[a[0], a[1], z], [b[0], b[1], z]] as V3[];
}));

const Spout: React.FC = () => {
  const g = useMemo(() => ({
    out: halfPipe(RO), inn: halfPipe(RI), up: strip(-RI, -RO, 0.07, 1, 0.003), lo1: strip(RI, RO, 0.07, HOLE_T[0], 0.003), lo2: strip(RI, RO, HOLE_T[1], 1, 0.003), fuel: strip(-RI, RI, 0.03, 0.995, 0.002),
    tip: grid([RO, RI].map((r) => Array.from({ length: 25 }, (_, j): V3 => { const a = (j / 24) * Math.PI, q = spoutAt(1, Math.cos(a) * r); return [q[0], q[1], -Math.sin(a) * r]; }))),
    // the air tube: from the hole in the underside, up inside the spout, through the body, round the rim into the closed chamber above the diaphragm
    air: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      spoutAt(0.898, RO - 0.01), spoutAt(0.893, 0.08), spoutAt(0.86, 0.035), spoutAt(0.8, 0.02), ...[0.7, 0.55, 0.4, 0.28, 0.17].map((t) => spoutAt(t, 0.02)), [0.42, -0.06] as P2, [0.52, 0.06] as P2, [0.545, 0.22] as P2, [0.525, 0.4] as P2, [0.535, 0.53] as P2, [0.6, 0.595] as P2, [0.77, 0.6] as P2,
    ].map(([x, y]) => new THREE.Vector3(x, y, 0.012))), 260, 0.034, 14, false),
    coil: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 300 }, (_, i) => {
      const u = i / 299, q = spoutAt(0.27 + u * 0.2, Math.cos(u * 2 * Math.PI * 12) * (RO + 0.014));
      return new THREE.Vector3(q[0], q[1], -Math.abs(Math.sin(u * 2 * Math.PI * 12)) * (RO + 0.014));
    })), 600, 0.014, 8, false),
  }), []);
  return (
    <group>
      <mesh geometry={g.out} material={M.steel()} castShadow receiveShadow />
      <mesh geometry={g.inn} material={M.aluIn()} receiveShadow />
      <mesh geometry={g.fuel} material={M.fuelIn()} receiveShadow />
      {[g.up, g.lo1, g.lo2, g.tip].map((x, i) => <mesh key={i} geometry={x} material={M.steelCut()} receiveShadow />)}
      <mesh geometry={g.coil} material={M.steel()} castShadow />
      <mesh geometry={g.air} material={M.air()} castShadow />
      {/* the mouth of the hole: a dark opening with a bright rim, facing out of the underside */}
      <group position={[HOLE_OUT[0], HOLE_OUT[1], 0.012]} rotation-z={HOLE_ANG}>
        <mesh rotation-y={Math.PI / 2} material={M.glow()}><torusGeometry args={[0.052, 0.012, 12, 32]} /></mesh>
        <mesh rotation-y={Math.PI / 2} material={M.black()}><circleGeometry args={[0.046, 24]} /></mesh>
      </group>
    </group>
  );
};

// ---- the body ----------------------------------------------------------------------------------------------------
const BODY = smooth([[3.35, 0.27], [2.7, 0.27], [2.25, 0.33], [1.98, 0.5], [1.75, 0.6], [1.34, 0.64], [1.22, 0.75], [0.62, 0.75], [0.44, 0.62], [0.38, 0.36], [0.28, 0.14], [0.16, 0.07], [0.08, -0.08], [0.13, -0.33], [0.4, -0.42], [0.72, -0.52], [1.1, -0.58], [1.65, -0.57], [1.98, -0.44], [2.3, -0.3], [2.7, -0.27], [3.35, -0.27]], 220);
const ALU = inset(BODY, 0.05);
const CAV: P2[] = [
  [3.33, 0.16], [1.98, 0.17], [1.9, 0.24], [1.88, 0.42], [1.28, 0.42], [1.27, 0.03], [1.4, 0], [1.4, -0.1], [1.26, -0.1], [1.12, -0.06], [0.98, -0.05], [0.8, -0.095], [0.68, -0.095], [0.5, -0.01], [0.3, -0.008],
  [0.3, -0.252], [0.5, -0.25], [0.68, -0.165], [0.8, -0.165], [0.98, -0.28], [1.14, -0.4], [1.26, -0.44], [1.76, -0.43], [1.84, -0.34], [1.84, -0.1], [1.7, -0.1], [1.7, 0], [1.88, 0], [1.98, -0.16], [3.33, -0.16],
];
const CHAMBER: P2[] = [[0.6, 0.28], [1.2, 0.28], [1.2, 0.63], [1.12, 0.67], [0.68, 0.67], [0.6, 0.63]];
const PORT: P2[] = [[0.695, -0.088], [0.74, -0.088], [0.57, 0.2], [0.535, 0.17]];
export const PART = { poppet: [1.68, 0.05] as P2, diaphragm: [1.06, 0.47] as P2, tube: spoutAt(0.42, 0.02) };

export const Nozzle: React.FC = () => {
  const g = useMemo(() => ({
    skin: shell(BODY, 0.36, 0.22), skinFace: face(BODY, [ALU]), alu: face(ALU, [CAV, CHAMBER, PORT]),
    cav: shell(CAV, 0.2, 0.03), cavBack: face(inset(CAV, 0.03)), ch: shell(CHAMBER, 0.24, 0.03), chBack: face(inset(CHAMBER, 0.03)), port: face(PORT), fuel: face(CAV),
    membrane: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.58, 0.4], [0.66, 0.4], [0.72, 0.38], [0.79, 0.48], [0.92, 0.5], [1.05, 0.48], [1.1, 0.38], [1.15, 0.4], [1.22, 0.4]].map(([x, y]) => new THREE.Vector3(x, y, -0.01))), 90, 0.02, 10, false),
    lever: (() => {
      const c = new THREE.CatmullRomCurve3(([[0.86, -0.87], [1.1, -0.83], [1.55, -0.74], [2.0, -0.75], [2.5, -0.86], [2.95, -0.88], [3.1, -0.8]] as P2[]).map(([x, y]) => new THREE.Vector3(x, y, 0)));
      const pts = c.getPoints(60);
      const s = new THREE.Shape([...pts.map((p) => new THREE.Vector2(p.x, p.y + 0.035)), ...pts.reverse().map((p) => new THREE.Vector2(p.x, p.y - 0.035))]);
      return new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2 }).translate(0, 0, -0.2);
    })(),
    guard: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(([[0.62, -0.42], [0.66, -0.75], [0.8, -1.08], [1.15, -1.2], [2.0, -1.23], [2.85, -1.21], [3.2, -1.02], [3.26, -0.6], [3.2, -0.2]] as P2[]).map(([x, y]) => new THREE.Vector3(x, y, -0.13)), false, "centripetal"), 160, 0.075, 18, false),
    hose: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(([[3.6, 0], [4.2, 0], [4.9, -0.35], [5.4, -1.3], [5.5, -3.5]] as P2[]).map(([x, y]) => new THREE.Vector3(x, y, 0))), 120, 0.2, 28, false),
  }), []);
  return (
    <group rotation-z={TILT}>
      <mesh geometry={g.skin} material={M.vinyl()} castShadow receiveShadow />
      {/* the grip is left whole: the near half of its vinyl cover, up to where the cut begins */}
      <mesh geometry={g.skin} scale={[1, 1, -1]} material={M.vinylNear()} castShadow receiveShadow />
      <mesh geometry={g.skinFace} material={M.vinylCut()} receiveShadow />
      <mesh geometry={g.alu} material={M.alu()} receiveShadow />
      <mesh geometry={g.cav} material={M.aluIn()} receiveShadow /><mesh geometry={g.cavBack} position-z={-0.2} material={M.aluIn()} />
      <mesh geometry={g.ch} material={M.dark()} receiveShadow /><mesh geometry={g.chBack} position-z={-0.22} material={M.dark()} />
      <mesh geometry={g.port} position-z={-0.02} material={M.dark()} />
      <mesh geometry={g.fuel} position-z={-0.05} material={M.fuelIn()} receiveShadow />
      <Spout />
      {/* collar holding the spout in the body */}
      {[[0.3, 0.2]].map(([x, r]) => <group key={x}><BBox args={[0.13, 0.06, 0.2]} position={[x!, -0.13 + r!, -0.11]} material={M.brass()} /><BBox args={[0.13, 0.06, 0.2]} position={[x!, -0.13 - r!, -0.11]} material={M.brass()} /></group>)}
      {/* the main poppet shut on its seat: disc, rubber face, stem down to the lever, spring above under its cap */}
      <mesh position={[1.55, 0.05, 0]} material={M.brass()} castShadow><cylinderGeometry args={[0.15, 0.2, 0.06, 40]} /></mesh>
      <mesh position={[1.55, 0.011, 0]} material={M.rubber()}><cylinderGeometry args={[0.2, 0.19, 0.026, 40]} /></mesh>
      <mesh position={[1.55, 0.12, 0]} material={M.brass()}><cylinderGeometry args={[0.055, 0.055, 0.12, 24]} /></mesh>
      <group position={[1.55, 0.09, 0]} rotation-z={Math.PI / 2}><Spring len={0.36} r={0.115} wire={0.02} turns={5} material={M.steel()} /></group>
      <Rod a={[1.55, 0, 0]} b={[1.55, -0.7, 0]} r={0.032} material={M.steel()} />
      <BBox args={[0.17, 0.12, 0.17]} position={[1.55, -0.52, 0]} material={M.brass()} />
      <BBox args={[0.72, 0.13, 0.62]} position={[1.58, 0.63, -0.3]} material={M.steel()} castShadow />
      <mesh position={[1.58, 0.72, -0.25]} material={M.steel()} castShadow><cylinderGeometry args={[0.16, 0.18, 0.08, 6]} /></mesh>
      {/* the diaphragm, its light spring, the latch pin and balls, the plunger that has just dropped */}
      <mesh geometry={g.membrane} material={M.membrane()} castShadow />
      <mesh position={[0.92, 0.46, -0.02]} material={M.membrane()}><cylinderGeometry args={[0.3, 0.3, 0.012, 40, 1, false, Math.PI / 2, Math.PI]} /></mesh>
      <mesh position={[0.92, 0.525, 0]} material={M.steel()}><cylinderGeometry args={[0.1, 0.1, 0.025, 30]} /></mesh>
      <Rod a={[0.92, 0.52, 0]} b={[0.92, 0.12, 0]} r={0.03} material={M.steel()} />
      {[-0.055, 0.055].map((d) => <mesh key={d} position={[0.92 + d, 0.19, 0.01]} material={M.brass()} castShadow><sphereGeometry args={[0.034, 20, 20]} /></mesh>)}
      <Rod a={[0.92, 0.14, 0]} b={[0.92, -0.86, 0]} r={0.062} material={M.steel()} />
      <Rod a={[0.92, 0.24, 0]} b={[0.92, 0.14, 0]} r={0.02} material={M.steel()} />
      <mesh position={[0.92, 0.77, -0.2]} material={M.steel()} castShadow><cylinderGeometry args={[0.31, 0.34, 0.1, 40]} /></mesh>
      {/* lever and its pin, the hand guard */}
      <mesh geometry={g.lever} material={M.steel()} castShadow receiveShadow />
      <mesh position={[0.92, -0.86, 0.03]} rotation-x={Math.PI / 2} material={M.brass()} castShadow><cylinderGeometry args={[0.045, 0.045, 0.16, 20]} /></mesh>
      <mesh geometry={g.guard} material={M.vinyl()} castShadow receiveShadow />
      {/* swivel and the whole black hose going back to the pump */}
      <Rod a={[3.3, 0, -0.02]} b={[3.42, 0, -0.02]} r={0.25} seg={6} material={M.steel()} />
      <Rod a={[3.42, 0, 0]} b={[3.62, 0, 0]} r={0.23} seg={32} material={M.steel()} />
      <mesh geometry={g.hose} material={M.rubber()} castShadow receiveShadow />
    </group>
  );
};

// ---- the car: filler neck, fuel, bowl, body side, flap -----------------------------------------------------------
const TIP = nz(spoutAt(1, 0)), T0 = nz(spoutAt(0.9, 0));
const L = Math.hypot(TIP[0] - T0[0], TIP[1] - T0[1]);
const D: P2 = [(TIP[0] - T0[0]) / L, (TIP[1] - T0[1]) / L]; // down the neck
const Q: P2 = [-D[1], D[0]]; // across it, + = lower side (right)
const NR = 0.37, NO = 0.42;
const C0: P2 = [TIP[0] - Q[0] * 0.09, TIP[1] - Q[1] * 0.09]; // the neck's axis: the spout lies on the lower side
const nk = (s: number, n: number): P2 => [C0[0] + D[0] * s + Q[0] * n, C0[1] + D[1] * s + Q[1] * n];
const S0 = -1.0, S1 = 3.2;
export const LEVEL = nz(HOLE)[1] + 0.17;
const sAt = (n: number) => (LEVEL - C0[1] - Q[1] * n) / D[1]; // where the fuel's surface cuts the line n
const XP = 0.16;
const bodyX = (y: number, z: number) => XP - 0.016 * (y + 0.4) ** 2 - (y > 1.15 ? 0.22 * (y - 1.15) : 0) - (y < -1.9 ? 0.03 * (y + 1.9) ** 2 : 0) - (z < -3.1 ? 0.55 * (-3.1 - z) ** 2 : 0);

export const Car: React.FC = () => {
  const g = useMemo(() => {
    const half = (r: number, s0: number, s1: number) => grid(Array.from({ length: 30 }, (_, i) => Array.from({ length: 33 }, (_, j): V3 => {
      const a = (j / 32) * Math.PI, q = nk(s0 + ((s1 - s0) * i) / 29, Math.cos(a) * r); return [q[0], q[1], -Math.sin(a) * r];
    })));
    const quad = (a: P2, b: P2, c: P2, d: P2) => face([a, b, c, d]);
    const top = Array.from({ length: 33 }, (_, j): V3 => { const a = (j / 32) * Math.PI, n = Math.cos(a) * NR, q = nk(sAt(n), n); return [q[0], LEVEL, -Math.sin(a) * NR]; });
    const mid = nk(sAt(0), 0);
    const open = (a: number): V3 => { const y = -0.42 + 0.86 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.75; const z = -0.8 * Math.sin(a) ** 0.75; return [bodyX(y, z), y, z]; };
    const N = 48;
    const bowl = grid(Array.from({ length: 14 }, (_, i) => Array.from({ length: N + 1 }, (_, j): V3 => {
      const a = (j / N) * Math.PI, u = i / 13, o = open(a), q = nk(S0, -Math.cos(a) * NO), e: V3 = [q[0], q[1], -Math.sin(a) * NO];
      const k = u ** 1.7, x = u ** 0.8; // deep first, then in to the neck
      return [o[0] + (e[0] - o[0]) * x, o[1] + (e[1] - o[1]) * k, o[2] + (e[2] - o[2]) * k];
    })));
    // the body side: rows of constant height, each starting at the opening's edge (or at the cut)
    const zo = (y: number) => { const c = Math.min(1, Math.abs((y + 0.42) / 0.86)) ** (1 / 0.75); return 0.8 * Math.max(0, 1 - c * c) ** 0.375; };
    const side = grid(Array.from({ length: 420 }, (_, i) => Array.from({ length: 60 }, (_, j): V3 => {
      const y = 3.4 - (i / 419) * 9, z = -zo(y) - (4.15 - zo(y)) * (j / 59);
      return [bodyX(y, z), y, z];
    })));
    const edge = (y0: number, y1: number) => face([...Array.from({ length: 30 }, (_, i): P2 => { const y = y0 + ((y1 - y0) * i) / 29; return [bodyX(y, 0), y]; }), ...Array.from({ length: 30 }, (_, i): P2 => { const y = y1 + ((y0 - y1) * i) / 29; return [bodyX(y, 0) - 0.055, y]; })]);
    const bw = (j0: number) => { const p = bowl.getAttribute("position"), pts: P2[] = []; for (let i = 0; i < 14; i++) pts.push([p.getX(i * (N + 1) + j0), p.getY(i * (N + 1) + j0)]); return face([...pts, ...pts.slice().reverse().map(([x, y]): P2 => [x - 0.045, y + (j0 ? -0.045 : 0.045)])]); };
    return {
      out: half(NO, S0, S1), inn: half(NR, S0, S1), lip: half(NO + 0.05, S0 - 0.02, S0 + 0.1), w1: quad(nk(S0, -NR), nk(S0, -NO), nk(S1, -NO), nk(S1, -NR)), w2: quad(nk(S0, NR), nk(S0, NO), nk(S1, NO), nk(S1, NR)),
      fuel: quad(nk(sAt(-NR), -NR), nk(sAt(NR), NR), nk(S1, NR), nk(S1, -NR)), top: grid([top, top.map((): V3 => [mid[0], LEVEL, 0])]),
      inner: face([[-6.3, -7], ...Array.from({ length: 40 }, (_, i): P2 => { const y = -7 + (i / 39) * 10.6; return [bodyX(Math.max(-5.6, y), -1.6) - 0.03, y]; }), [-6.3, 3.6]]),
      bowl, side, e1: edge(0.44, 3.4), e2: edge(-7, -1.28), b1: bw(0), b2: bw(N),
      flap: (() => { const s = new THREE.Shape(), w = 1.5, h = 1.62, r = 0.34; s.moveTo(r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(r, h); s.quadraticCurveTo(0, h, 0, h - r); s.lineTo(0, r); s.quadraticCurveTo(0, 0, r, 0); return s; })(),
      vent: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([nk(-0.7, -0.44), nk(-0.4, -0.66), nk(0.2, -0.72), nk(1.2, -0.72), nk(3, -0.72)].map(([x, y]) => new THREE.Vector3(x, y, -0.2))), 80, 0.085, 16, false),
      wire: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(([[-0.3, 3.4, -1.3], [-0.75, 2.0, -1.3], [-1.3, 0.9, -1.35], [-1.7, -0.4, -1.3], [-3.4, -1.0, -1.3]] as V3[]).map((p) => new THREE.Vector3(...p))), 80, 0.07, 12, false),
    };
  }, []);
  return (
    <group>
      <mesh geometry={g.out} material={M.neck()} castShadow receiveShadow />
      <mesh geometry={g.inn} material={M.neck()} receiveShadow />
      <mesh geometry={g.lip} material={M.steel()} castShadow />
      <mesh geometry={g.w1} material={M.steelCut()} /><mesh geometry={g.w2} material={M.steelCut()} />
      <mesh geometry={g.fuel} position-z={-0.004} material={M.fuel()} />
      <mesh geometry={g.top} position-y={-0.002} material={M.fuelTop()} />
      {Array.from({ length: 16 }, (_, i) => { const q = nk(0.15 + random(`bs${i}`) * 1.5, (random(`bn${i}`) - 0.5) * 0.6); return <mesh key={i} position={[q[0], q[1], 0]} material={M.fuelTop()}><sphereGeometry args={[0.008 + random(`br${i}`) * 0.018, 12, 12]} /></mesh>; })}
      <mesh geometry={g.bowl} material={M.plastic()} receiveShadow castShadow />
      <mesh geometry={g.b1} material={M.steelCut()} /><mesh geometry={g.b2} material={M.steelCut()} />
      <mesh geometry={g.side} material={M.paint()} receiveShadow castShadow />
      <mesh geometry={g.e1} position-z={0.002} material={M.steelCut()} /><mesh geometry={g.e2} position-z={0.002} material={M.steelCut()} />
      {/* the fuel flap swung open on its hinge at the far edge, black plastic inside */}
      <group position={[XP + 0.03, -1.23, -0.86]} rotation-y={0.62}>
        <mesh material={M.paint()} position-z={-0.05} castShadow receiveShadow><extrudeGeometry args={[g.flap, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 3 }]} /></mesh>
        <mesh material={M.plastic()} position={[0.1, 0.1, 0.0]} scale={[0.87, 0.88, 1]} receiveShadow><extrudeGeometry args={[g.flap, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 }]} /></mesh>
        <BBox args={[0.5, 0.09, 0.08]} position={[0.1, 1.2, 0.02]} material={M.plastic()} /><BBox args={[0.5, 0.09, 0.08]} position={[0.1, 0.42, 0.02]} material={M.plastic()} />
      </group>
      {/* inside the body side: the inner panel with its stiffening beads, breather hose, wiring */}
      <mesh geometry={g.inner} position-z={-1.6} material={phys("inner", { map: worn("inner", "#3b4856", "#2b3540", "#50606f"), roughness: 0.6, metalness: 0.3 })} receiveShadow />
      {[-3.4, -2.6, -1.8, -1.05].map((x, i) => <BBox key={x} args={[0.22, 2.6, 0.12]} position={[x, 1.6 - i * 0.12, -1.53]} material={phys("bead", { color: "#465565", roughness: 0.55, metalness: 0.3 })} />)}
      {[-3.2, -2.3].map((x) => <mesh key={x} position={[x, -1.1, -1.55]} rotation-x={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.26, 0.26, 0.06, 32]} /></mesh>)}
      <mesh geometry={g.vent} material={M.rubber()} castShadow receiveShadow />
      <mesh geometry={g.wire} material={M.rubber()} castShadow />
    </group>
  );
};

/** the forecourt behind: concrete, a pump under a lit canopy, a column, kerb and trees. It stays soft. */
export const Forecourt: React.FC = () => {
  const w = phys("fcW", { color: "#eceff0", roughness: 0.5 }), r = phys("fcR", { color: "#d8372f", roughness: 0.45 }), k = phys("fcK", { color: "#24282d", roughness: 0.4 });
  const lit = mat("abs26-lit", () => new THREE.MeshBasicMaterial({ color: "#fff1cf", toneMapped: false }));
  return (
    <group>
      <mesh position={[0, -8.6, -60]} rotation-x={-Math.PI / 2} material={phys("ground", { color: "#a49f96", roughness: 0.95 })} receiveShadow><planeGeometry args={[500, 500]} /></mesh>
      {[[-28, -60]].map(([x, z], i) => (
        <group key={i} position={[x! + 13.5, -8.6, z!]}>
          <BBox args={[14, 1.4, 6]} position={[0, 0.7, 0]} material={w} />
          <BBox args={[7, 16, 4]} position={[0, 9, 0]} material={w} /><BBox args={[7.1, 3.2, 4.1]} position={[0, 15.6, 0]} material={r} />
          <BBox args={[4.6, 2.6, 0.3]} position={[0, 12, 2]} material={k} />
          {[-2.1, 0, 2.1].map((x2, j) => <BBox key={x2} args={[1.2, 3.4, 0.9]} position={[x2, 6.6, 2.1]} material={j === 1 ? r : k} />)}
          <BBox args={[2, 34, 2]} position={[-7.5, 17, -14]} material={w} />
        </group>
      ))}
      <BBox args={[90, 3.6, 70]} position={[30, 27, -60]} material={w} /><BBox args={[90.4, 1.6, 70.4]} position={[30, 27.6, -60]} material={r} />
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[4 + (i % 3) * 14, 25.1, -34 - Math.floor(i / 3) * 24]} rotation-x={Math.PI / 2} material={lit}><planeGeometry args={[6, 5]} /></mesh>)}
      {/* the shop across the forecourt, its windows lit */}
      <BBox args={[120, 26, 10]} position={[-20, 4, -175]} material={w} /><BBox args={[121, 5, 11]} position={[-20, 15, -175]} material={r} />
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-74 + i * 10, 1, -169.8]} material={lit}><planeGeometry args={[8.4, 14]} /></mesh>)}
      {[[-34, -95], [-8, -95]].map(([x, z], i) => <mesh key={i} position={[x!, -8.5, z!]} rotation-x={-Math.PI / 2} material={w}><planeGeometry args={[1, 40]} /></mesh>)}
      {Array.from({ length: 26 }, (_, i) => <mesh key={i} position={[-60 + i * 9 + random(`tx${i}`) * 5, -2 + random(`ty${i}`) * 5, -210]} material={phys(`tree${i % 3}`, { color: ["#4f6b3a", "#60793f", "#3f5a33"][i % 3]!, roughness: 1 })}><icosahedronGeometry args={[9 + random(`tr${i}`) * 6, 2]} /></mesh>)}
    </group>
  );
};
