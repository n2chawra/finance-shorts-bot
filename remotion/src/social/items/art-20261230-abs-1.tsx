/**
 * A car engine's wax thermostat cut in half where it sits: on the engine's coolant outlet, under the bolted water
 * outlet housing, with the upper radiator hose clamped on the housing's neck (S-20261230-abs-1). 1 unit = 1 cm; the
 * axis is y, the engine's machined face is y = 0, the cut is the plane z = 0 and everything kept is behind it.
 * Real proportions: a 58 mm flange, a 37 mm valve disc, a 19 mm copper wax cup, a 3.6 mm pin held by the bridge.
 * The valve is drawn open: the wax has pushed the cup and its disc down off the seat, against the spring.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

const phys = (k: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs30-${k}`, () => new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...p }));
const basic = (k: string, p: THREE.MeshBasicMaterialParameters) => mat(`abs30-${k}`, () => new THREE.MeshBasicMaterial(p));
type P = [number, number][];

/** how far the wax has pushed the valve off its seat */
export const OPEN = 0.85;
const BORE = 2.45, FL = 2.9, NECK_IN = 1.35, NECK_OUT = 1.68, NECK_TOP = 5.7, HOSE0 = 3.75, HOSE_OUT = 2.22;
/** points on the cut the words point at */
export const AT = {
  wax: [0.56, -OPEN - 1.55, 0] as V3, pin: [0, 1.25, 0] as V3, valve: [-1.15, -OPEN - 0.1, 0] as V3, spring: [-1.34, -2.62, 0] as V3,
};

const castTex = (key: string, base: string, cols: string[]) => canvasTex(`abs30-${key}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, key, 512, 512, 5200, cols, 0.8, 3.2, 0.42);
  g.filter = "blur(10px)"; speckle(g, `${key}b`, 512, 512, 60, ["#5d6468", "#d9dde0", "#77614a"], 14, 46, 0.2); g.filter = "none";
}, [3, 3]);
const brushed = (key: string, base: string, a: string, b: string) => canvasTex(`abs30-${key}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const y = ((i * 7919) % 512) + 0.5, x = (i * 104729) % 512; g.globalAlpha = 0.08 + ((i * 31) % 10) / 90; g.strokeStyle = i % 2 ? a : b; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + ((i * 53) % 200), y); g.stroke(); }
  g.globalAlpha = 1;
}, [2, 2]);

const M = {
  cast: () => phys("cast", { map: castTex("cast", "#7f868a", ["#a3aaae", "#646b70", "#8f9599", "#7a7062"]), envMapIntensity: 0.35, roughness: 0.66, metalness: 0.5, emissive: "#1c1f21", emissiveIntensity: 0.3 }),
  housing: () => phys("housing", { map: castTex("hous", "#979ea2", ["#bcc3c6", "#787f84", "#a6adb0"]), envMapIntensity: 0.5, roughness: 0.55, metalness: 0.55, emissive: "#1e2224", emissiveIntensity: 0.3 }),
  castCut: () => phys("castCut", { map: brushed("cc", "#8e969b", "#a9b0b4", "#737b80"), roughness: 0.7, metalness: 0, emissive: "#30363a", emissiveIntensity: 0.3 }),
  housCut: () => phys("housCut", { map: brushed("hc", "#aab2b7", "#c2c9cd", "#8c959a"), roughness: 0.7, metalness: 0, emissive: "#3c4246", emissiveIntensity: 0.3 }),
  steel: () => phys("steel", { map: brushed("st", "#cfd5d8", "#f2f5f6", "#9da5a9"), roughness: 0.3, metalness: 0.85, emissive: "#30363a", emissiveIntensity: 0.4 }),
  steelCut: () => phys("steelCut", { color: "#eef2f4", roughness: 0.6, metalness: 0, emissive: "#565c60", emissiveIntensity: 0.4 }),
  brass: () => phys("brass", { map: brushed("br", "#d9a83f", "#f7dc8e", "#a47420"), roughness: 0.32, metalness: 0.8, emissive: "#5c3d08", emissiveIntensity: 0.4 }),
  brassCut: () => phys("brassCut", { color: "#f0c040", roughness: 0.6, metalness: 0, emissive: "#6b4d0c", emissiveIntensity: 0.4 }),
  copper: () => phys("copper", { map: brushed("cu", "#c97843", "#f0b182", "#8f4a22"), roughness: 0.3, metalness: 0.85, emissive: "#5a2610", emissiveIntensity: 0.45 }),
  copperCut: () => phys("copperCut", { color: "#b07a12", roughness: 0.6, metalness: 0, emissive: "#3f2a04", emissiveIntensity: 0.4 }),
  wax: () => phys("wax", { map: canvasTex("abs30-wax", 256, 256, (g) => { g.fillStyle = "#f6e7b4"; g.fillRect(0, 0, 256, 256); g.filter = "blur(6px)"; speckle(g, "wx", 256, 256, 90, ["#fff8dc", "#e9cf86", "#f2dc9c"], 8, 26, 0.5); g.filter = "none"; }, [1, 1]), roughness: 0.25, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: "#7a6630", emissiveIntensity: 0.4 }),
  /** the thermostat's own metal behind the cut: drawn after the liquid sheet, so it keeps its colour */
  frame: () => phys("frame", { color: "#c9ced1", envMapIntensity: 0, roughness: 0.8, metalness: 0, emissive: "#6d7377", emissiveIntensity: 0.55, transparent: true }),
  cupBack: () => phys("cupBack", { map: brushed("cb", "#c9962c", "#f2d27a", "#8f6614"), envMapIntensity: 0, roughness: 0.7, metalness: 0, emissive: "#5a3f08", emissiveIntensity: 0.5, transparent: true }),
  rubber: () => phys("rubber", { color: "#1d1f22", roughness: 0.78, metalness: 0, emissive: "#0c0d0e", emissiveIntensity: 0.4 }),
  rubberCut: () => phys("rubberCut", { color: "#3b3f44", roughness: 0.85, metalness: 0, emissive: "#17191b", emissiveIntensity: 0.5 }),
  braid: () => basic("braid", { color: "#9c8f76" }),
  gasket: () => phys("gasket", { color: "#2e3a40", roughness: 0.9, metalness: 0 }),
  bolt: () => phys("bolt", { color: "#aeb6ba", roughness: 0.34, metalness: 0.9, emissive: "#2a2f32", emissiveIntensity: 0.4 }),
  boltCut: () => phys("boltCut", { color: "#59626a", roughness: 0.7, metalness: 0, emissive: "#1c2226", emissiveIntensity: 0.4 }),
  coolant: () => basic("coolant", { map: canvasTex("abs30-cool", 64, 512, (g) => { const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, "#ffb347"); l.addColorStop(0.55, "#ff8a2a"); l.addColorStop(1, "#f2541b"); g.fillStyle = l; g.fillRect(0, 0, 64, 512); }), transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }),
  plastic: () => phys("plastic", { color: "#1b1d20", roughness: 0.55, metalness: 0.1, clearcoat: 0.3, emissive: "#0b0c0d", emissiveIntensity: 0.4 }),
  yellow: () => phys("yellow", { color: "#f2c21b", roughness: 0.5, metalness: 0 }),
  red: () => phys("red", { color: "#c22a1e", roughness: 0.5, metalness: 0 }),
};

// ---- half a turned part: the back half of the solid, and its two cut faces on z = 0 -------------------------------

const halfLathe = (p: P, seg = 72) => new THREE.LatheGeometry([...p, p[0]!].map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), seg, Math.PI / 2, Math.PI);
const faces = (p: P) => {
  const s = [1, -1].map((k) => new THREE.Shape(p.map(([r, y]) => new THREE.Vector2(k * r, y))));
  const g = new THREE.ShapeGeometry(s, 8), pos = g.attributes.position!, uv = g.attributes.uv!;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) * 0.12, pos.getY(i) * 0.12);
  return g;
};
const Rev: React.FC<{ p: P; m: THREE.Material; c: THREE.Material; y?: number; x?: number; z?: number; seg?: number; ro?: number }> = ({ p, m, c, y = 0, x = 0, z = 0, seg, ro = 0 }) => {
  const [a, b] = useMemo(() => [halfLathe(p, seg), faces(p)], [p, seg]);
  return (
    <group position={[x, y, 0]}>
      <mesh geometry={a} material={m} castShadow receiveShadow renderOrder={ro} />
      <mesh geometry={b} material={c} position={[0, 0, z]} receiveShadow />
    </group>
  );
};

// ---- the engine's outlet, the housing bolted on it, the hose ------------------------------------------------------

const ENGINE: P = [[BORE, -30], [BORE, -0.12], [BORE + 0.12, 0], [5.0, 0], [5.0, -1.5], [5.6, -2.9], [8, -3.5], [60, -3.8], [60, -30]];
const HOUSING: P = [
  [FL + 0.05, 0.03], [5.0, 0.03], [5.0, 0.85], [4.85, 1.0], [3.55, 1.0], [3.2, 1.25], [2.95, 2.1], [2.3, 2.75], [1.9, 3.15], [NECK_OUT, 3.45], [NECK_OUT, NECK_TOP - 0.7], [NECK_OUT + 0.14, NECK_TOP - 0.5], [NECK_OUT + 0.14, NECK_TOP - 0.2], [NECK_OUT, NECK_TOP],
  [NECK_IN, NECK_TOP], [NECK_IN, 3.4], [1.5, 3.0], [2.0, 2.4], [2.42, 1.5], [2.5, 0.2], [FL + 0.05, 0.2],
];
const HOSE: P = [[NECK_OUT + 0.01, HOSE0], [HOSE_OUT, HOSE0], [HOSE_OUT, NECK_TOP - 0.75], [HOSE_OUT + 0.1, NECK_TOP - 0.4], [HOSE_OUT, NECK_TOP + 0.1], [HOSE_OUT, 30], [NECK_OUT + 0.01, 30], [NECK_OUT + 0.01, NECK_TOP + 0.05], [NECK_OUT + 0.15, NECK_TOP - 0.2], [NECK_OUT + 0.15, NECK_TOP - 0.5], [NECK_OUT + 0.01, NECK_TOP - 0.72]];
const BRAID: P = [[1.93, HOSE0 + 0.02], [1.99, HOSE0 + 0.02], [1.99, NECK_TOP - 0.75], [2.09, NECK_TOP - 0.4], [1.99, NECK_TOP + 0.1], [1.99, 30], [1.93, 30], [1.93, NECK_TOP + 0.1], [2.03, NECK_TOP - 0.4], [1.93, NECK_TOP - 0.75]];
const CLAMP: P = [[HOSE_OUT + 0.01, 4.0], [HOSE_OUT + 0.1, 4.0], [HOSE_OUT + 0.1, 4.95], [HOSE_OUT + 0.01, 4.95]];
const GASKET: P = [[FL + 0.05, 0], [5.0, 0], [5.0, 0.035], [FL + 0.05, 0.035]];
const BOLT: P = [[0, -1.9], [0.3, -1.9], [0.3, 1.0], [0.72, 1.0], [0.72, 1.12], [0.5, 1.16], [0.5, 1.62], [0.42, 1.7], [0, 1.7]];
const BOLTX = 4.12;

/** the liquid on the cut: one sheet filling the bore, the housing and the hose */
const coolantGeo = () => {
  const half: P = [[BORE, -30], [BORE, -0.12], [BORE + 0.12, 0], [FL + 0.05, 0.2], [2.5, 0.2], [2.42, 1.5], [2.0, 2.4], [1.5, 3.0], [NECK_IN, 3.4], [NECK_IN, NECK_TOP], [NECK_OUT, NECK_TOP + 0.05], [NECK_OUT, 30]];
  const s = new THREE.Shape([...half.map(([r, y]) => new THREE.Vector2(r, y)), ...half.slice().reverse().map(([r, y]) => new THREE.Vector2(-r, y))]);
  const g = new THREE.ShapeGeometry(s, 8), pos = g.attributes.position!, uv = g.attributes.uv!;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5, THREE.MathUtils.clamp((pos.getY(i) + 9) / 18, 0, 1));
  return g;
};

const Outlet: React.FC = () => {
  const liquid = useMemo(coolantGeo, []);
  const hex = useMemo(() => new THREE.CylinderGeometry(0.56, 0.56, 0.5, 6, 1, false, Math.PI / 2, Math.PI), []);
  return (
    <group>
      <Rev p={ENGINE} m={M.cast()} c={M.castCut()} />
      <Rev p={GASKET} m={M.gasket()} c={M.gasket()} />
      <Rev p={HOUSING} m={M.housing()} c={M.housCut()} />
      <Rev p={HOSE} m={M.rubber()} c={M.rubberCut()} />
      <Rev p={BRAID} m={M.braid()} c={M.braid()} z={0.004} />
      <Rev p={CLAMP} m={M.steel()} c={M.steelCut()} />
      {/* the clamp's worm screw, round the back */}
      <group rotation={[0, -2.25, 0]} position={[0, 4.47, 0]}>
        <mesh position={[HOSE_OUT + 0.32, 0, 0]} material={M.steel()} castShadow><boxGeometry args={[0.55, 0.8, 1.35]} /></mesh>
        <mesh position={[HOSE_OUT + 0.36, 0, 1.0]} rotation={[Math.PI / 2, 0, 0]} material={M.bolt()} castShadow><cylinderGeometry args={[0.36, 0.36, 0.7, 6]} /></mesh>
      </group>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Rev p={BOLT} m={M.bolt()} c={M.boltCut()} x={k * BOLTX} z={0.006} seg={24} />
          <mesh geometry={hex} material={M.bolt()} position={[k * BOLTX, 1.41, 0]} castShadow />
        </group>
      ))}
      {/* four whole bolts round the back of the flange, as on a real outlet */}
      {[1.05, 2.09].map((a) => (
        <group key={a} position={[Math.cos(a) * BOLTX, 1.0, -Math.sin(a) * BOLTX]}>
          <mesh position={[0, 0.07, 0]} material={M.bolt()} castShadow><cylinderGeometry args={[0.72, 0.72, 0.14, 24]} /></mesh>
          <mesh position={[0, 0.4, 0]} material={M.bolt()} castShadow><cylinderGeometry args={[0.56, 0.56, 0.5, 6]} /></mesh>
        </group>
      ))}
      <mesh geometry={liquid} material={M.coolant()} position={[0, 0, -0.02]} renderOrder={5} />
    </group>
  );
};

// ---- the thermostat -----------------------------------------------------------------------------------------------

const FLANGE: P = [[1.6, -0.2], [1.74, -0.24], [1.92, 0.0], [FL, 0.0], [FL, 0.19], [1.8, 0.19], [1.66, 0.0]];
const DISC: P = [[0.44, 0.0], [1.4, 0.0], [1.72, -0.16], [1.8, -0.12], [1.8, -0.3], [1.4, -0.2], [0.44, -0.2]];
const NECK: P = [[0.2, 0.72], [0.42, 0.72], [0.48, 0.6], [0.48, -0.2], [0.2, -0.2]];
const CUP: P = [[0.2, -0.2], [0.98, -0.2], [0.98, -1.95], [0.8, -2.16], [0, -2.18], [0, -2.02], [0.7, -2.0], [0.82, -1.86], [0.82, -0.36], [0.2, -0.36]];
const WAX: P = [[0.36, -0.36], [0.82, -0.36], [0.82, -1.86], [0.7, -2.0], [0, -2.02], [0, -1.02], [0.2, -0.98], [0.36, -0.82]];
const BOOT: P = [[0.185, 0.72], [0.2, 0.72], [0.2, -0.36], [0.36, -0.36], [0.36, -0.82], [0.2, -0.98], [0, -1.02], [0, -0.82], [0.185, -0.8]];
const RING: P = [[1.08, -3.36], [1.95, -3.36], [1.95, -3.2], [1.08, -3.2]];
const PIN_END = -OPEN - 0.8;
const PIN: P = [[0, PIN_END], [0.14, PIN_END], [0.18, PIN_END + 0.06], [0.18, 2.3], [0, 2.3]];
const SPRING_R = 1.34, WIRE = 0.125, TURNS = 5;

class Half extends THREE.Curve<THREE.Vector3> {
  constructor(private y0: number, private y1: number, private i: number) { super(); }
  override getPoint(t: number): THREE.Vector3 {
    const a = Math.PI + t * Math.PI, u = (this.i + 0.5 + t * 0.5) / TURNS;
    return new THREE.Vector3(Math.cos(a) * SPRING_R, this.y1 + (this.y0 - this.y1) * Math.min(1, Math.max(0, u)), Math.sin(a) * SPRING_R);
  }
}

const Spring: React.FC<{ top: number; bottom: number }> = ({ top, bottom }) => {
  const coils = useMemo(() => Array.from({ length: TURNS }, (_, i) => new THREE.TubeGeometry(new Half(bottom + WIRE, top - WIRE, i), 40, WIRE, 14)), [top, bottom]);
  const ends = useMemo(() => Array.from({ length: TURNS }, (_, i) => [0, 1].map((t) => new Half(bottom + WIRE, top - WIRE, i).getPoint(t))).flat(), [top, bottom]);
  return (
    <group>
      {coils.map((g, i) => <mesh key={i} geometry={g} material={M.frame()} castShadow receiveShadow renderOrder={6} />)}
      {ends.map((p, i) => <mesh key={i} position={[p.x, p.y, 0.003]} material={M.steelCut()}><circleGeometry args={[WIRE, 20]} /></mesh>)}
    </group>
  );
};

/** a bent strap of sheet steel: its outline in x/y, cut along its middle */
const strap = (pts: [number, number][], t: number, depth: number) => {
  const up: THREE.Vector2[] = [], dn: THREE.Vector2[] = [];
  pts.forEach(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    up.push(new THREE.Vector2(x - (dy / l) * t / 2, y + (dx / l) * t / 2)); dn.push(new THREE.Vector2(x + (dy / l) * t / 2, y - (dx / l) * t / 2));
  });
  return new THREE.ExtrudeGeometry(new THREE.Shape([...up, ...dn.reverse()]), { depth, bevelEnabled: false });
};

const Thermostat: React.FC = () => {
  const bridge = useMemo(() => strap([[-2.2, 0.27], [-1.75, 0.28], [-1.45, 0.55], [-0.75, 2.0], [-0.5, 2.22], [0.5, 2.22], [0.75, 2.0], [1.45, 0.55], [1.75, 0.28], [2.2, 0.27]], 0.17, 0.5), []);
  const leg = useMemo(() => strap([[2.3, -0.08], [2.08, -0.32], [2.0, -2.9], [1.85, -3.2], [1.3, -3.28]], 0.16, 0.8), []);
  return (
    <group>
      <Rev p={FLANGE} m={M.frame()} c={M.steelCut()} z={0.004} ro={6} />
      <mesh geometry={bridge} material={M.steel()} position={[0, 0, -0.5]} castShadow receiveShadow />
      <Rev p={PIN} m={M.steel()} c={M.steelCut()} z={0.012} seg={24} />
      {/* the lower frame: two legs round the back and the ring the spring stands on */}
      {[0.42, Math.PI - 0.42].map((a) => <group key={a} rotation={[0, a, 0]}><mesh geometry={leg} material={M.frame()} position={[0, 0, -0.4]} castShadow receiveShadow renderOrder={6} /></group>)}
      <Rev p={RING} m={M.frame()} c={M.steelCut()} z={0.004} ro={6} />
      <Spring top={-OPEN - 0.3} bottom={-3.2} />
      {/* what the wax moves: the cup, its neck and the valve disc */}
      <group position={[0, -OPEN, 0]}>
        <Rev p={DISC} m={M.cupBack()} c={M.brassCut()} z={0.004} ro={6} />
        <Rev p={NECK} m={M.brass()} c={M.brassCut()} z={0.006} seg={32} />
        <Rev p={CUP} m={M.cupBack()} c={M.copperCut()} z={0.006} seg={48} ro={6} />
        <Rev p={WAX} m={M.wax()} c={M.wax()} z={0.008} seg={32} />
        <Rev p={BOOT} m={M.rubber()} c={M.rubberCut()} z={0.01} seg={24} />
      </group>
    </group>
  );
};

// ---- the engine bay behind, out of focus --------------------------------------------------------------------------

const bayTex = () => canvasTex("abs30-bay", 1024, 512, (g) => {
  const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, "#3a3d42"); l.addColorStop(0.6, "#2a2c30"); l.addColorStop(1, "#1a1b1e"); g.fillStyle = l; g.fillRect(0, 0, 1024, 512);
  g.filter = "blur(8px)";
  // the open bonnet's underside, a work lamp, a tool board and a red tool chest
  g.fillStyle = "#4b5057"; g.fillRect(0, 0, 1024, 90);
  g.fillStyle = "#ffe7b0"; g.beginPath(); g.ellipse(210, 150, 60, 26, 0, 0, 7); g.fill();
  g.fillStyle = "#6a5a43"; g.fillRect(560, 130, 380, 170);
  ["#c8cdd0", "#c8cdd0", "#d0872b", "#c8cdd0", "#3a78b8", "#c8cdd0"].forEach((c, i) => { g.fillStyle = c; g.fillRect(590 + i * 56, 150 + (i % 2) * 14, 14, 110 - (i % 3) * 24); });
  g.fillStyle = "#b3261b"; g.fillRect(60, 300, 300, 212);
  g.fillStyle = "#1d1e21"; for (let i = 0; i < 4; i++) g.fillRect(70, 330 + i * 44, 280, 5);
  g.filter = "none";
});
const finTex = () => canvasTex("abs30-fins", 512, 256, (g) => {
  g.fillStyle = "#23262a"; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 4) { g.fillStyle = x % 8 ? "#34393e" : "#41474d"; g.fillRect(x, 0, 1.5, 256); }
  for (let y = 0; y < 256; y += 22) { g.fillStyle = "#4a5057"; g.fillRect(0, y, 512, 3); }
}, [4, 2]);

const Bay: React.FC = () => (
  <group>
    <mesh position={[0, 30, -170]}><planeGeometry args={[420, 210]} /><meshBasicMaterial map={bayTex()} toneMapped={false} color="#8a8a8a" /></mesh>
    {/* the radiator across the front of the car, and its black top tank */}
    <mesh position={[10, 2, -95]} material={phys("fins", { map: finTex(), roughness: 0.6, metalness: 0.5, side: THREE.FrontSide })}><boxGeometry args={[150, 26, 3]} /></mesh>
    <mesh position={[10, 16.5, -95]} material={M.plastic()}><boxGeometry args={[156, 5, 6]} /></mesh>
    <mesh position={[38, 20, -95]} material={M.yellow()}><cylinderGeometry args={[3.2, 3.2, 2.4, 24]} /></mesh>
    {/* the valve cover with its oil cap, beside the outlet */}
    <mesh position={[-34, -1.2, -26]} material={M.plastic()} castShadow receiveShadow><boxGeometry args={[48, 6, 22]} /></mesh>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-52 + i * 7, 2, -26]} material={M.plastic()}><boxGeometry args={[2.2, 0.8, 20]} /></mesh>)}
    <mesh position={[-30, 2.6, -24]} material={M.yellow()} castShadow><cylinderGeometry args={[2.6, 2.8, 1.4, 28]} /></mesh>
    {/* the battery and a heater hose on the other side */}
    <mesh position={[34, 4, -48]} material={M.plastic()} castShadow><boxGeometry args={[26, 16, 17]} /></mesh>
    <mesh position={[27, 12.8, -48]} material={M.red()}><boxGeometry args={[5, 2, 5]} /></mesh>
    <mesh position={[22, -1.6, -17]} rotation={[0, 0.5, Math.PI / 2]} material={M.rubber()} castShadow><cylinderGeometry args={[1.5, 1.5, 44, 20]} /></mesh>
    {/* the engine's own casting runs on behind the outlet */}
    <mesh position={[0, -19, -74]} material={M.cast()} receiveShadow><boxGeometry args={[300, 30, 132]} /></mesh>
  </group>
);

export const ThermostatScene: React.FC = () => (
  <group>
    <Bay />
    <Outlet />
    <Thermostat />
  </group>
);
