// A Billion Switches, social day 2026-12-26, Story abs-4: the models. A wide-chord titanium fan blade (twisted, swept,
// dovetail root) in a root clamp and a tip clamp, a main-line diesel locomotive on a lifting beam, the lifting hall,
// a turbofan's fan on a stand made of the same blade, a worker. Units are metres. Illustration, not a real test.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { PersonRig } from "../../three/Atlas";
import { BBox, Rod } from "./art-20261219-abs";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

const phys = (key: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs26-${key}`, () => new THREE.MeshPhysicalMaterial(p));
const M = {
  ti: () => phys("ti", { color: "#b9bfc9", roughness: 0.27, metalness: 0.92, envMapIntensity: 1.5, side: THREE.DoubleSide }),
  tiEdge: () => phys("tiEdge", { color: "#aeb4bd", roughness: 0.38, metalness: 0.95, envMapIntensity: 1.3 }),
  clamp: () => phys("clamp", { color: "#d99400", roughness: 0.48, metalness: 0.15, clearcoat: 0.4 }),
  forged: () => phys("forged", { color: "#4a4f57", roughness: 0.5, metalness: 0.7 }),
  bolt: () => phys("bolt", { color: "#d5d9de", roughness: 0.25, metalness: 1 }),
  rope: () => phys("rope", { map: canvasTex("abs26-rope", 64, 64, (g) => {
    g.fillStyle = "#6d7278"; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "#25282c"; g.lineWidth = 7;
    for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 40, 0); g.stroke(); }
  }, [3, 24]), roughness: 0.45, metalness: 0.6 }),
  ropeFar: () => phys("ropeFar", { color: "#3b3f45", roughness: 0.6, metalness: 0.5 }),
  red: () => phys("red", { color: "#a80f0c", roughness: 0.36, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
  redDark: () => phys("redDark", { color: "#6d1713", roughness: 0.6, metalness: 0.2 }),
  cream: () => phys("cream", { color: "#efe7d2", roughness: 0.4, clearcoat: 0.5 }),
  yellow: () => phys("yellow", { color: "#f0b000", roughness: 0.42, clearcoat: 0.5 }),
  roof: () => phys("roof", { color: "#5b6067", roughness: 0.65, metalness: 0.3 }),
  dark: () => phys("dark", { color: "#2b2d31", roughness: 0.7, metalness: 0.4 }),
  frame: () => phys("frame", { color: "#4a4d52", roughness: 0.7, metalness: 0.35 }),
  wheel: () => phys("wheel", { color: "#6f6a64", roughness: 0.5, metalness: 0.7 }),
  tread: () => phys("tread", { color: "#d2d5d9", roughness: 0.2, metalness: 1 }),
  glass: () => phys("glass", { color: "#16222e", roughness: 0.06, metalness: 0.3, clearcoat: 1, envMapIntensity: 1.6 }),
  lamp: () => phys("lamp", { color: "#ffffff", emissive: "#fff1c9", emissiveIntensity: 1.4 }),
  steelwork: () => phys("steelwork", { color: "#5d7486", roughness: 0.6, metalness: 0.25 }),
  wall: () => phys("wall", { map: canvasTex("abs26-wall", 256, 64, (g) => {
    for (let i = 0; i < 16; i++) { const k = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); k.addColorStop(0, "#74818b"); k.addColorStop(0.5, "#96a3ac"); k.addColorStop(1, "#6b7882"); g.fillStyle = k; g.fillRect(i * 16, 0, 16, 64); }
  }, [10, 1]), roughness: 0.75, metalness: 0.15, side: THREE.DoubleSide }),
  nacelle: () => phys("nacelle", { color: "#e9edf2", roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }),
  liner: () => phys("liner", { color: "#5e666f", roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }),
  spinner: () => phys("spinner", { color: "#23272d", roughness: 0.35, clearcoat: 0.6 }),
};

export const SPAN = 1.18;
/** a smooth curve through the keys (cubic Hermite, finite-difference slopes): no ripples in the blade's edges */
const lerpK = (keys: [number, number][], s: number) => {
  const n = keys.length, d = (i: number) => (keys[i + 1]![1] - keys[i]![1]) / (keys[i + 1]![0] - keys[i]![0]);
  const m = (i: number) => (i === 0 ? d(0) : i === n - 1 ? d(n - 2) : (d(i - 1) + d(i)) / 2);
  for (let i = 1; i < n; i++) {
    const [a, x] = keys[i - 1]!, [b, y] = keys[i]!;
    if (s <= b || i === n - 1) {
      const h = b - a, t = (s - a) / h, t2 = t * t, t3 = t2 * t;
      return x * (2 * t3 - 3 * t2 + 1) + h * m(i - 1) * (t3 - 2 * t2 + t) + y * (3 * t2 - 2 * t3) + h * m(i) * (t3 - t2);
    }
  }
  return keys[0]![1];
};
/** the blade's surface: s 0 root .. 1 tip (hanging down -y), u 0 leading .. 1 trailing edge, side +1/-1 */
function bladePoint(s: number, u: number, side: number): V3 {
  const chord = lerpK([[0, 0.3], [0.45, 0.47], [0.8, 0.59], [1, 0.55]], s);
  const lead = lerpK([[0, -0.13], [0.4, -0.235], [0.75, -0.325], [1, -0.225]], s); // the S of the leading edge
  const th = lerpK([[0, 0.052], [0.4, 0.028], [1, 0.013]], s);
  const camber = lerpK([[0, 0.055], [0.5, 0.032], [1, 0.012]], s);
  const x = lead + chord * u;
  const t = th * 2.2 * (Math.sqrt(u + 0.0008) - u) * (1 - 0.25 * u) + 0.0012;
  const z = camber * 4 * u * (1 - u) + side * t;
  const a = lerpK([[0, 0.62], [0.5, 0.05], [1, -0.36]], s);
  return [x * Math.cos(a) + z * Math.sin(a), -s * SPAN, -x * Math.sin(a) + z * Math.cos(a)];
}
let bladeGeo: THREE.BufferGeometry | null = null;
function blade(): THREE.BufferGeometry {
  if (bladeGeo) return bladeGeo;
  const NS = 160, NU = 64, pos: number[] = [], idx: number[] = [], ring = NU * 2;
  for (let i = 0; i <= NS; i++) for (let j = 0; j < ring; j++) {
    const up = j < NU, w = up ? j / NU : (ring - j) / NU;
    const u = (1 - Math.cos(w * Math.PI)) / 2;
    pos.push(...bladePoint(i / NS, u, up ? 1 : -1));
  }
  for (let i = 0; i < NS; i++) for (let j = 0; j < ring; j++) {
    const a = i * ring + j, b = i * ring + ((j + 1) % ring), c = a + ring, d = b + ring;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return (bladeGeo = g);
}

/** the blade with its dovetail root; root's underside at y = 0, tip at -SPAN */
export const FanBlade: React.FC<{ root?: boolean }> = ({ root = true }) => {
  const dove = useMemo(() => {
    const s = new THREE.Shape();
    ([[-0.034, -0.012], [-0.04, 0.03], [-0.088, 0.085], [-0.088, 0.125], [-0.07, 0.145], [0.07, 0.145], [0.088, 0.125], [0.088, 0.085], [0.04, 0.03], [0.034, -0.012]] as [number, number][]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3 });
    g.translate(0, 0, -0.17);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={blade()} material={M.ti()} castShadow receiveShadow />
      {root && <mesh geometry={dove} rotation-y={0.62 + Math.PI / 2} material={M.tiEdge()} castShadow receiveShadow />}
    </group>
  );
};

const Hex: React.FC<{ p: V3; r?: number }> = ({ p, r = 0.022 }) => <mesh position={p} rotation-x={Math.PI / 2} material={M.bolt()} castShadow><cylinderGeometry args={[r, r, 0.03, 6]} /></mesh>;

/** the whole hang: crane hook block, root clamp, blade, tip clamp and shackle. y = 0 at the root; TIP is where the rope leaves */
export const TIP_Y = -SPAN - 0.3;
export const BladeRig: React.FC = () => {
  const jaw = useMemo(() => {
    // a steel block with the dovetail slot open toward the viewer
    const s = new THREE.Shape();
    ([[-0.24, 0.0], [-0.24, 0.3], [-0.17, 0.37], [0.17, 0.37], [0.24, 0.3], [0.24, 0.0], [0.046, 0.0], [0.05, 0.026], [0.098, 0.08], [0.098, 0.13], [0.078, 0.155], [-0.078, 0.155], [-0.098, 0.13], [-0.098, 0.08], [-0.05, 0.026], [-0.046, 0.0]] as [number, number][]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 });
    g.translate(0, 0, -0.14);
    return g;
  }, []);
  return (
    <group>
      <group rotation-y={0.62 - Math.PI / 2 + Math.PI}>
        <mesh geometry={jaw} material={M.clamp()} castShadow receiveShadow />
        {[-0.18, 0.18].map((x) => [0.07, 0.22].map((y) => <Hex key={`${x}${y}`} p={[x, y, 0.16]} r={0.026} />))}
        <BBox args={[0.07, 0.24, 0.16]} position={[0, 0.46, 0]} material={M.clamp()} castShadow receiveShadow />
      </group>
      {/* hook, block with its sheaves and the crane's ropes */}
      <mesh position={[0, 0.6, 0]} rotation-z={0.5} material={M.forged()} castShadow><torusGeometry args={[0.1, 0.036, 18, 48, Math.PI * 1.55]} /></mesh>
      <mesh position={[0, 0.76, 0]} material={M.forged()} castShadow><cylinderGeometry args={[0.045, 0.045, 0.16, 24]} /></mesh>
      <BBox args={[0.5, 0.42, 0.26]} position={[0, 1.04, 0]} material={M.clamp()} castShadow receiveShadow />
      {[-0.17, -0.06, 0.06, 0.17].map((x) => <Rod key={x} a={[x, 1.2, 0]} b={[x, 13, 0]} r={0.022} material={M.ropeFar()} />)}
      <FanBlade />
      {/* the tip clamp: two bolted plates across the tip, a lug, a bow shackle and the rope */}
      <group position={[0.02, -SPAN - 0.02, 0]} rotation-y={-0.4}>
        {[-0.034, 0.034].map((z) => <BBox key={z} args={[0.56, 0.12, 0.034]} position={[0.06, 0, z]} material={M.forged()} castShadow receiveShadow />)}
        {[-0.16, -0.01, 0.14, 0.29].map((x) => <Hex key={x} p={[x, 0, 0.062]} />)}
        <BBox args={[0.14, 0.12, 0.05]} position={[0, -0.11, 0]} material={M.forged()} castShadow />
        <mesh position={[0, -0.13, 0]} rotation-x={Math.PI / 2} material={M.bolt()}><cylinderGeometry args={[0.026, 0.026, 0.15, 20]} /></mesh>
        <mesh position={[0, -0.17, 0]} rotation-y={Math.PI / 2} material={M.bolt()} castShadow><torusGeometry args={[0.065, 0.02, 14, 40]} /></mesh>
      </group>
      <Rod a={[0, TIP_Y + 0.08, 0]} b={[0, TIP_Y - 0.06, 0]} r={0.062} material={M.forged()} />
    </group>
  );
};

const Bogie: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, 0]}>
    {[-1.95, 0, 1.95].map((d) => (
      <group key={d} position={[d, 0.53, 0]}>
        <mesh rotation-x={Math.PI / 2} material={M.wheel()} castShadow><cylinderGeometry args={[0.09, 0.09, 2.1, 20]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0, s * 0.76]}>
            <mesh rotation-x={Math.PI / 2} material={M.wheel()} castShadow receiveShadow><cylinderGeometry args={[0.52, 0.52, 0.12, 48]} /></mesh>
            <mesh rotation-x={Math.PI / 2} material={M.tread()}><cylinderGeometry args={[0.53, 0.53, 0.08, 48, 1, true]} /></mesh>
            <mesh rotation-x={Math.PI / 2} position={[0, 0, -s * 0.07]} material={M.wheel()}><cylinderGeometry args={[0.56, 0.56, 0.03, 48]} /></mesh>
            <BBox args={[0.36, 0.34, 0.22]} position={[0, 0, s * 0.28]} material={M.frame()} castShadow />
            <mesh position={[0, 0, s * 0.41]} rotation-x={Math.PI / 2} material={M.wheel()}><cylinderGeometry args={[0.12, 0.12, 0.06, 24]} /></mesh>
            {[-0.3, 0.3].map((e) => <mesh key={e} position={[e, 0.18, s * 0.28]} material={M.yellow()} castShadow><cylinderGeometry args={[0.07, 0.07, 0.26, 16]} /></mesh>)}
          </group>
        ))}
      </group>
    ))}
    {[-1, 1].map((s) => (
      <group key={s}>
        <BBox args={[5.1, 0.24, 0.16]} position={[0, 0.94, s * 1.05]} material={M.frame()} castShadow receiveShadow />
        {[-0.98, 0.98].map((d) => <BBox key={d} args={[0.5, 0.34, 0.14]} position={[d, 0.74, s * 1.06]} material={M.frame()} castShadow />)}
      </group>
    ))}
    <BBox args={[4.4, 0.36, 1.2]} position={[0, 0.75, 0]} material={M.dark()} castShadow />
  </group>
);

/** a main-line diesel-electric locomotive, 20 m long along x, wheels' lowest point at y = 0, both ends with a cab */
export const DieselLoco: React.FC = () => {
  const body = useMemo(() => {
    const s = new THREE.Shape();
    ([[-9.7, 1.15], [9.7, 1.15], [9.8, 2.28], [9.05, 3.5], [8.6, 3.72], [-8.6, 3.72], [-9.05, 3.5], [-9.8, 2.28]] as [number, number][]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.13, bevelSegments: 5 });
    g.translate(0, 0, -1.2);
    return g;
  }, []);
  const Z = 1.33;
  return (
    <group>
      <mesh geometry={body} material={M.red()} castShadow receiveShadow />
      <BBox args={[19.4, 0.24, 2.5]} position={[0, 1.02, 0]} material={M.dark()} castShadow receiveShadow />
      <BBox args={[16, 0.14, 2.0]} position={[0, 3.9, 0]} material={M.roof()} castShadow receiveShadow />
      {/* roof: radiator fans, exhaust, a hatch */}
      {[-6, -4.5, -3].map((x) => <mesh key={x} position={[x, 4.02, 0]} material={M.dark()} castShadow><cylinderGeometry args={[0.6, 0.65, 0.16, 32]} /></mesh>)}
      <BBox args={[1.1, 0.3, 0.5]} position={[1.2, 4.05, 0]} material={M.dark()} castShadow />
      <BBox args={[3, 0.14, 1.3]} position={[4.8, 4.02, 0]} material={M.roof()} castShadow />
      {[-1, 1].map((s) => (
        <group key={s} scale={[1, 1, s]}>
          {/* a cream band, the grilles, doors, cab windows, sill steps */}
          <mesh position={[0, 1.62, Z]} material={M.cream()} receiveShadow><boxGeometry args={[18.9, 0.3, 0.02]} /></mesh>
          {([[-4.5, 4.6], [1.3, 2.6], [5.2, 2.2]] as [number, number][]).map(([x, w]) => (
            <group key={x} position={[x, 2.72, Z]}>
              <mesh material={M.redDark()} receiveShadow><boxGeometry args={[w, 1.15, 0.03]} /></mesh>
              {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, -0.48 + i * 0.12, 0.03]} rotation-x={0.5} material={M.roof()} castShadow><boxGeometry args={[w - 0.12, 0.07, 0.02]} /></mesh>)}
              {Array.from({ length: Math.round(w / 1.1) - 1 }, (_, i) => <mesh key={i} position={[-w / 2 + (i + 1) * (w / Math.round(w / 1.1)), 0, 0.045]} material={M.red()}><boxGeometry args={[0.09, 1.15, 0.05]} /></mesh>)}
            </group>
          ))}
          {[-1, 1].map((e) => (
            <group key={e}>
              <mesh position={[e * 8.55, 2.85, Z]} material={M.glass()}><boxGeometry args={[0.75, 0.62, 0.03]} /></mesh>
              <mesh position={[e * 7.55, 2.42, Z]} material={M.redDark()}><boxGeometry args={[0.72, 1.95, 0.012]} /></mesh>
              <mesh position={[e * 7.55, 2.42, Z + 0.006]} material={M.red()}><boxGeometry args={[0.66, 1.89, 0.012]} /></mesh>
              <mesh position={[e * 7.55, 2.9, Z + 0.014]} material={M.glass()}><boxGeometry args={[0.44, 0.5, 0.012]} /></mesh>
              {[-0.44, 0.44].map((d) => <Rod key={d} a={[e * 7.55 + d, 1.3, Z + 0.06]} b={[e * 7.55 + d, 3.0, Z + 0.06]} r={0.02} material={M.bolt()} />)}
              {/* the lifting lug */}
              <BBox args={[0.5, 0.3, 0.16]} position={[e * 5.9, 1.12, Z + 0.06]} material={M.yellow()} castShadow />
            </group>
          ))}
          <Rod a={[-9, 1.2, Z + 0.02]} b={[9, 1.2, Z + 0.02]} r={0.025} material={M.dark()} />
        </group>
      ))}
      {/* the two faces: yellow panel, split windscreen, lamps, buffers, coupler, hoses */}
      {[1, -1].map((e) => (
        <group key={e} rotation-y={e > 0 ? 0 : Math.PI}>
          <BBox args={[0.05, 0.86, 2.3]} position={[9.9, 1.72, 0]} rotation-z={-0.088} material={M.yellow()} receiveShadow />
          <group position={[9.55, 2.91, 0]} rotation-z={0.55}>
            {[-0.58, 0.58].map((z) => <BBox key={z} args={[0.05, 1.0, 1.04]} position={[0.02, 0, z]} material={M.glass()} />)}
            {[-0.58, 0.58].map((z) => <Rod key={z} a={[0.06, -0.48, z]} b={[0.06, 0.2, z + 0.25]} r={0.012} material={M.dark()} />)}
          </group>
          {[-0.85, 0.85].map((z) => <mesh key={z} position={[9.95, 1.95, z]} rotation-z={Math.PI / 2} material={M.lamp()}><cylinderGeometry args={[0.13, 0.13, 0.06, 24]} /></mesh>)}
          <mesh position={[9.25, 3.68, 0]} rotation-z={Math.PI / 2} material={M.lamp()}><cylinderGeometry args={[0.12, 0.12, 0.12, 24]} /></mesh>
          <BBox args={[0.3, 0.42, 2.6]} position={[9.86, 1.05, 0]} material={M.dark()} castShadow />
          {[-0.87, 0.87].map((z) => (
            <group key={z}>
              <mesh position={[10.2, 1.05, z]} rotation-z={Math.PI / 2} material={M.dark()} castShadow><cylinderGeometry args={[0.1, 0.13, 0.5, 20]} /></mesh>
              <mesh position={[10.46, 1.05, z]} rotation-z={Math.PI / 2} material={M.wheel()} castShadow><cylinderGeometry args={[0.24, 0.24, 0.05, 32]} /></mesh>
            </group>
          ))}
          <BBox args={[0.5, 0.18, 0.16]} position={[10.15, 0.98, 0]} material={M.wheel()} castShadow />
          <BBox args={[0.08, 0.45, 2.4]} position={[9.85, 0.55, 0]} rotation-z={0.15} material={M.yellow()} castShadow />
        </group>
      ))}
      <Bogie x={-6.2} /><Bogie x={6.2} />
      <BBox args={[5.4, 0.72, 2.5]} position={[0, 0.62, 0]} material={M.frame()} castShadow receiveShadow />
      {[-1.9, 0, 1.9].map((x) => <BBox key={x} args={[0.08, 0.76, 2.54]} position={[x, 0.62, 0]} material={M.dark()} castShadow />)}
    </group>
  );
};

/** the lifting beam over the locomotive with its slings; `y` beam height, `top` where they meet (locomotive's frame) */
export const LiftBeam: React.FC<{ y: number; top: number }> = ({ y, top }) => (
  <group>
    <BBox args={[12.6, 0.5, 0.36]} position={[0, y, 0]} material={M.clamp()} castShadow receiveShadow />
    {[-1, 1].map((e) => (
      <group key={e}>
        <BBox args={[0.34, 0.36, 3.3]} position={[e * 5.9, y, 0]} material={M.clamp()} castShadow receiveShadow />
        <Rod a={[e * 5.4, y + 0.2, 0]} b={[0, top, 0]} r={0.055} material={M.ropeFar()} />
        {[-1, 1].map((s) => <Rod key={s} a={[e * 5.9, y, s * 1.5]} b={[e * 5.9, 1.2, s * 1.47]} r={0.05} material={M.ropeFar()} />)}
      </group>
    ))}
    <mesh position={[0, top, 0]} material={M.forged()} castShadow><torusGeometry args={[0.24, 0.08, 14, 36]} /></mesh>
  </group>
);

/** the fan end of a turbofan on a transport stand, facing +z; made of the same blade */
export const FanOnStand: React.FC = () => {
  const cowl = useMemo(() => new THREE.LatheGeometry(([[1.36, -1.6], [1.36, 0.0], [1.4, 0.35], [1.5, 0.5], [1.62, 0.42], [1.7, 0.1], [1.74, -0.8], [1.66, -2.4]] as [number, number][]).map(([r, y]) => new THREE.Vector2(r, y)), 96), []);
  const lip = useMemo(() => new THREE.LatheGeometry(([[1.375, 0.2], [1.41, 0.37], [1.5, 0.51], [1.62, 0.44], [1.69, 0.2]] as [number, number][]).map(([r, y]) => new THREE.Vector2(r, y)), 96), []);
  return (
    <group position={[0, 2.35, 0]}>
      <group rotation-x={Math.PI / 2}>
        <mesh geometry={cowl} material={M.nacelle()} castShadow receiveShadow />
        <mesh geometry={lip} material={phys("lip", { color: "#dfe3e8", roughness: 0.14, metalness: 1, side: THREE.DoubleSide })} castShadow />
        <mesh position={[0, -0.7, 0]} material={M.liner()}><cylinderGeometry args={[1.35, 1.35, 1.3, 64, 1, true]} /></mesh>
        <mesh position={[0, -0.9, 0]} material={M.dark()}><cylinderGeometry args={[1.35, 1.35, 0.05, 64]} /></mesh>
        <mesh position={[0, 0.02, 0]} material={M.spinner()} castShadow><coneGeometry args={[0.37, 0.62, 48]} /></mesh>
      </group>
      {Array.from({ length: 20 }, (_, i) => (
        <group key={i} rotation-z={(i / 20) * Math.PI * 2}><group position={[0, -0.33, -0.35]} rotation-y={0.75} scale={0.86}><mesh geometry={blade()} material={M.ti()} castShadow receiveShadow /></group></group>
      ))}
      {/* the stand */}
      {[-1.25, 1.25].map((x) => (
        <group key={x}>
          <Rod a={[x, -2.0, 0.1]} b={[x * 0.95, -1.05, -0.4]} r={0.09} material={M.clamp()} />
          <Rod a={[x, -2.0, -1.9]} b={[x * 0.95, -1.05, -1.4]} r={0.09} material={M.clamp()} />
          <BBox args={[0.2, 0.22, 2.7]} position={[x, -2.05, -0.8]} material={M.clamp()} castShadow />
          {[0.35, -1.95].map((z) => <mesh key={z} position={[x, -2.2, z]} rotation-z={Math.PI / 2} material={M.dark()} castShadow><cylinderGeometry args={[0.15, 0.15, 0.12, 24]} /></mesh>)}
        </group>
      ))}
      {[0.3, -1.9].map((z) => <BBox key={z} args={[2.7, 0.2, 0.2]} position={[0, -2.05, z]} material={M.clamp()} castShadow />)}
    </group>
  );
};

/** a worker in hi-vis with a hard hat, facing +z before the yaw */
export const HallWorker: React.FC<{ at: V3; yaw: number; hands?: [V3, V3]; hat?: string }> = ({ at, yaw, hands, hat = "#ffffff" }) => (
  <PersonRig position={at} rotation={[0, yaw, 0]} shirt="#f26a1b" trousers="#26324a" hands={hands}>
    <mesh position={[0, 1.7, 0.01]} material={phys(`hat${hat}`, { color: hat, roughness: 0.35 })} castShadow><sphereGeometry args={[0.135, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0, 1.7, 0.04]} material={phys(`hat${hat}`, { color: hat, roughness: 0.35 })}><cylinderGeometry args={[0.165, 0.165, 0.018, 28]} /></mesh>
    {[1.08, 1.24].map((y) => <mesh key={y} position={[0, y, 0]} scale={[1.07, 1, 0.68]} material={phys("tape", { color: "#f2f5f7", roughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.15 })}><cylinderGeometry args={[0.198, 0.193, 0.045, 24, 1, true]} /></mesh>)}
  </PersonRig>
);

/** the lifting hall: portal frames down z, glazed upper walls, the crane bridge, a floor with rails and safety lines */
export const Hall: React.FC<{ craneY: number }> = ({ craneY }) => {
  const HW = 17, EAVE = 23, RIDGE = 29, END = -48;
  const floor = phys("floor", { map: canvasTex("abs26-floor", 1024, 1024, (g) => {
    g.fillStyle = "#8f9496"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "f1", 1024, 1024, 160, ["#7c8284", "#a3a7a8", "#6b6f70"], 20, 90, 0.12);
    speckle(g, "f2", 1024, 1024, 60, ["#3b3d3f"], 6, 40, 0.14);
    g.strokeStyle = "rgba(50,54,58,0.5)"; g.lineWidth = 3;
    for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  }, [4, 8]), roughness: 0.42, metalness: 0.05 });
  const pane = phys("pane", { color: "#dcecf6", emissive: "#cfe4f3", emissiveIntensity: 0.55, roughness: 0.3 });
  const S = M.steelwork();
  const frames = [8, -4, -16, -28, -40];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -5]} material={floor} receiveShadow><planeGeometry args={[HW * 2, 100]} /></mesh>
      {/* side walls: cladding below and between, two bands of glass */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * HW, 0, 0]} rotation-y={-s * Math.PI / 2}>
          <mesh position={[-s * 5, EAVE / 2, 0]} material={M.wall()} receiveShadow><planeGeometry args={[100, EAVE]} /></mesh>
          {[-34, -22, -10, 2, 14].map((z) => [6.5, 15].map((y) => (
            <group key={`${z}${y}`} position={[s * z, y, 0.05]}>
              <mesh material={pane}><planeGeometry args={[9.6, 5.4]} /></mesh>
              {[-3.2, 0, 3.2].map((d) => <mesh key={d} position={[d, 0, 0.05]} material={S}><boxGeometry args={[0.14, 5.4, 0.1]} /></mesh>)}
              {[-2.7, 0, 2.7].map((d) => <mesh key={d} position={[0, d, 0.05]} material={S}><boxGeometry args={[9.6, 0.14, 0.1]} /></mesh>)}
            </group>
          )))}
        </group>
      ))}
      {/* the end wall: a great door and a tall window over it */}
      <mesh position={[0, RIDGE / 2, END]} material={M.wall()}><planeGeometry args={[HW * 2, RIDGE]} /></mesh>
      <mesh position={[0, 4.2, END + 0.1]} material={phys("door", { color: "#33586f", roughness: 0.6 })}><planeGeometry args={[15, 8.4]} /></mesh>
      {[-6, -3, 0, 3, 6].map((x) => <mesh key={x} position={[x, 4.2, END + 0.2]} material={S}><boxGeometry args={[0.2, 8.4, 0.15]} /></mesh>)}
      {/* roof: panels with skylights */}
      {[-1, 1].map((s) => {
        const L = Math.hypot(HW, RIDGE - EAVE), a = Math.atan2(RIDGE - EAVE, HW);
        return (
          <group key={s} position={[(s * HW) / 2, (EAVE + RIDGE) / 2, -5]} rotation-z={-s * a}>
            <mesh rotation-x={Math.PI / 2} material={M.wall()}><planeGeometry args={[L, 100]} /></mesh>
            <mesh rotation-x={Math.PI / 2} position={[0, -0.1, 0]} material={pane}><planeGeometry args={[4, 90]} /></mesh>
          </group>
        );
      })}
      {frames.map((z) => (
        <group key={z} position={[0, 0, z]}>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * (HW - 0.45), EAVE / 2, 0]} material={S} receiveShadow><boxGeometry args={[0.7, EAVE, 0.55]} /></mesh>
              <mesh position={[(s * HW) / 2, (EAVE + RIDGE) / 2 - 0.5, 0]} rotation-z={-s * Math.atan2(RIDGE - EAVE, HW)} material={S}><boxGeometry args={[Math.hypot(HW, RIDGE - EAVE), 0.8, 0.45]} /></mesh>
              <mesh position={[s * (HW - 1.1), craneY - 1.4, 0]} material={S}><boxGeometry args={[1.4, 0.6, 0.5]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* crane rails and the bridge with its trolley */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (HW - 1.5), craneY - 0.8, -5]} material={S}><boxGeometry args={[0.5, 0.8, 100]} /></mesh>)}
      {[-1.1, 1.1].map((z) => <BBox key={z} args={[HW * 2 - 2.4, 1.5, 0.7]} position={[0, craneY + 0.4, z]} material={M.clamp()} receiveShadow />)}
      <BBox args={[3, 0.9, 3.2]} position={[0, craneY + 1.5, 0]} material={M.forged()} />
      {/* the locomotive's track let into the floor, the yellow safety box around the lift */}
      <group rotation-y={LOCO_YAW}>
        {[-0.75, 0.75].map((z) => <mesh key={z} position={[0, 0.012, z]} material={M.tread()} receiveShadow><boxGeometry args={[32, 0.03, 0.08]} /></mesh>)}
        {[-3.4, 3.4].map((z) => <mesh key={z} position={[0, 0.012, z]} material={M.yellow()} receiveShadow><boxGeometry args={[25, 0.014, 0.18]} /></mesh>)}
        {[-12.5, 12.5].map((x) => <mesh key={x} position={[x, 0.012, 0]} material={M.yellow()} receiveShadow><boxGeometry args={[0.18, 0.014, 6.98]} /></mesh>)}
      </group>
    </group>
  );
};
export const LOCO_YAW = -0.76;
export const Rope: React.FC<{ y0: number; y1: number }> = ({ y0, y1 }) => <Rod a={[0, y0, 0]} b={[0, y1, 0]} r={0.05} material={M.rope()} />;
export const Cone: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <BBox args={[0.42, 0.05, 0.42]} position={[0, 0.025, 0]} material={phys("coneO", { color: "#f0561d", roughness: 0.55 })} castShadow />
    <mesh position={[0, 0.4, 0]} material={phys("coneO", { color: "#f0561d", roughness: 0.55 })} castShadow><cylinderGeometry args={[0.03, 0.16, 0.72, 24]} /></mesh>
    <mesh position={[0, 0.42, 0]} material={M.cream()}><cylinderGeometry args={[0.082, 0.116, 0.18, 24]} /></mesh>
  </group>
);
