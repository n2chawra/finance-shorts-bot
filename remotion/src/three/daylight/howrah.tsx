// Howrah Bridge, the cantilever bridge over the Hooghly (first made for v-20261206-71): two steel towers on
// the banks, each with a river arm reaching over the water and a land arm tied down to an anchor block, a
// middle span hung between the river arms' tips, the roadway with buses, lorries and taxis, the muddy river
// with a ferry, the city on both banks; the old floating bridge of moored boats that opened for ships, with a
// steamship and bullock carts; a close-up joint plate whose rivets punch in red-hot, a nut and bolt that fall
// away, and a bronze plaque whose figure comes in as a prop; a glowing load path from the middle span along
// the arms into the towers and down into the banks.
// Units: about 2 m. x runs along the bridge (Howrah bank at -x, Kolkata at +x), y up, the river flows along z.
// Pure functions of their props; figures come in as props.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, dirtMap, paintedIron } from "./materials";
import { Tree } from "./models";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };

/** the bridge's proportions (real: 457 m between the towers, 141 m river arms, 99 m land arms, a 172 m middle
 * span, towers about 82 m tall; here halved) */
export const HB = {
  deck: 7,
  half: 7, // the truss planes at z = ±half
  tower: 115, // the towers at x = ±tower
  tip: 45, // the river arms' tips at x = ±tip
  mid: 43, // the middle span runs x = -mid..mid
  end: 165, // the land arms end (the anchor blocks) at x = ±end
  bank: 108, // the river's edges at x = ±bank
  ground: 3, // the banks' ground height
  towerTop: 44, // the towers' top above the deck
};
/** the sunrise from the east (the Kolkata side, +x), warm and low */
export const HB_SUN: V3 = [42, 20, 30];

/** the top chord's height above the deck at |x| = ax */
export function topH(ax: number): number {
  if (ax <= HB.mid) return 11 + 4 * (1 - (ax / HB.mid) ** 2);
  if (ax <= HB.tower) return 13 + 27 * Math.pow(clamp01((ax - HB.tip) / (HB.tower - HB.tip)), 1.6);
  return 13 + 27 * Math.pow(clamp01((HB.end - ax) / (HB.end - HB.tower)), 1.25);
}

// ---- members ---------------------------------------------------------------------------------------

type Member = { a: V3; b: V3; w: number; key: number };
const BOX = new THREE.BoxGeometry(1, 1, 1);
const X = new THREE.Vector3(1, 0, 0);

function matrixOf(m: Member): THREE.Matrix4 {
  const a = new THREE.Vector3(...m.a), b = new THREE.Vector3(...m.b);
  const d = b.clone().sub(a);
  const len = Math.max(0.01, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(X, d.normalize());
  return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(len + m.w * 0.5, m.w, m.w));
}

/** a truss over panel points xs (bottom at the deck, top on the chord curve), both planes, bracing between;
 * `key` of each member is its distance from `from` (for growing it out panel by panel) */
function truss(xs: number[], from: number, heavy = 1): Member[] {
  const out: Member[] = [];
  const D = HB.deck;
  const top = (x: number) => D + topH(Math.abs(x));
  const k = (x0: number, x1: number) => Math.min(Math.abs(x0 - from), Math.abs(x1 - from));
  for (const z of [-HB.half, HB.half]) {
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i]!;
      out.push({ a: [x, D, z], b: [x, top(x), z], w: 0.55 * heavy, key: k(x, x) });
      if (i === xs.length - 1) continue;
      const x1 = xs[i + 1]!;
      out.push({ a: [x, D, z], b: [x1, D, z], w: 1.0 * heavy, key: k(x, x1) });
      out.push({ a: [x, top(x), z], b: [x1, top(x1), z], w: 1.1 * heavy, key: k(x, x1) });
      // the main diagonal leans toward the tower; a lighter one crosses it
      const near = Math.abs(x - from) < Math.abs(x1 - from) ? x : x1, far = near === x ? x1 : x;
      out.push({ a: [near, top(near), z], b: [far, D, z], w: 0.6 * heavy, key: k(x, x1) + 0.5 });
      out.push({ a: [near, D, z], b: [far, top(far), z], w: 0.32 * heavy, key: k(x, x1) + 0.6 });
      // a mid-height strut
      const ym0 = (D + top(x)) / 2, ym1 = (D + top(x1)) / 2;
      out.push({ a: [x, ym0, z], b: [x1, ym1, z], w: 0.3 * heavy, key: k(x, x1) + 0.7 });
    }
  }
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]!;
    out.push({ a: [x, top(x), -HB.half], b: [x, top(x), HB.half], w: 0.45, key: k(x, x) + 0.2 });
    out.push({ a: [x, D - 0.4, -HB.half - 2.6], b: [x, D - 0.4, HB.half + 2.6], w: 0.5, key: k(x, x) + 0.1 });
    if (i < xs.length - 1) {
      const x1 = xs[i + 1]!;
      out.push({ a: [x, top(x), -HB.half], b: [x1, top(x1), HB.half], w: 0.25, key: k(x, x1) + 0.8 });
      out.push({ a: [x, top(x), HB.half], b: [x1, top(x1), -HB.half], w: 0.25, key: k(x, x1) + 0.8 });
    }
  }
  return out.sort((p, q) => p.key - q.key);
}

const pts = (x0: number, x1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);

/** the Howrah side's parts (the Kolkata side is its mirror) */
export const RIVER_ARM = truss(pts(-HB.tower, -HB.tip, 10), -HB.tower, 1.1);
export const LAND_ARM = truss(pts(-HB.end, -HB.tower, 7), -HB.tower, 1.05);
export const MIDDLE = truss(pts(-HB.mid, HB.mid, 12), 0, 0.95);
/** the tower: two posts in each plane from the pier to above the top chord, cross-braced, a portal on top;
 * keyed by height so it climbs panel by panel */
export const TOWER: Member[] = (() => {
  const out: Member[] = [];
  const T = -HB.tower, y0 = 1, y1 = HB.deck + HB.towerTop;
  const lv = pts(y0, y1, 9);
  for (const z of [-HB.half, HB.half]) {
    for (const dx of [-2.2, 2.2]) for (let i = 0; i < lv.length - 1; i++) out.push({ a: [T + dx, lv[i]!, z], b: [T + dx, lv[i + 1]!, z], w: 1.5, key: lv[i]! });
    for (let i = 0; i < lv.length - 1; i++) {
      out.push({ a: [T - 2.2, lv[i]!, z], b: [T + 2.2, lv[i + 1]!, z], w: 0.45, key: lv[i]! + 0.5 });
      out.push({ a: [T + 2.2, lv[i]!, z], b: [T - 2.2, lv[i + 1]!, z], w: 0.45, key: lv[i]! + 0.5 });
      out.push({ a: [T - 2.2, lv[i + 1]!, z], b: [T + 2.2, lv[i + 1]!, z], w: 0.5, key: lv[i + 1]! });
    }
  }
  for (const y of [HB.deck + 22, HB.deck + 33, y1]) {
    out.push({ a: [T - 2.2, y, -HB.half], b: [T - 2.2, y, HB.half], w: 0.9, key: y });
    out.push({ a: [T + 2.2, y, -HB.half], b: [T + 2.2, y, HB.half], w: 0.9, key: y });
    out.push({ a: [T, y - 4, -HB.half], b: [T, y, HB.half], w: 0.4, key: y });
    out.push({ a: [T, y, -HB.half], b: [T, y - 4, HB.half], w: 0.4, key: y });
  }
  return out.sort((p, q) => p.key - q.key);
})();

const Members: React.FC<{ list: Member[]; k?: number; mat: THREE.Material }> = ({ list, k = 1, mat }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(() => list.map(matrixOf), [list]);
  const n = Math.round(list.length * clamp01(k));
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.count = n;
  });
  if (n <= 0) return null;
  return <instancedMesh ref={ref} args={[BOX, mat, list.length]} castShadow receiveShadow frustumCulled={false} />;
};

const STEEL = "#9aa4a8";
function useSteel(seed: string, glow: number, glowCol: string) {
  const mat = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: paintedIron("#a7b0b3", `hb${seed}`), color: STEEL, roughness: 0.5, metalness: 0.35 }), "paint"), [seed]);
  mat.emissive.set(glowCol);
  mat.emissiveIntensity = glow;
  return mat;
}
const useFlat = (col: string, rough = 0.8, metal = 0.05) =>
  useMemo(() => finish(new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal })), [col, rough, metal]);

/** the roadway between x0 and x1 (asphalt with lane lines, footpaths outside the trusses) */
export const Roadway: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => {
  const road = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#4a4a4c"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { g.globalAlpha = 0.2; g.fillStyle = random(`rd${i}`) > 0.5 ? "#5b5b5d" : "#3c3c3e"; g.fillRect(random(`rx${i}`) * 256, random(`ry${i}`) * 256, 3, 3); }
    g.globalAlpha = 0.9; g.fillStyle = "#e9e3cf";
    for (const y of [85, 171]) for (let x = 0; x < 256; x += 64) g.fillRect(x, y - 2, 34, 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, (x1 - x0) / 14), 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  }, [x0, x1]);
  const walk = useFlat("#b9b3a6", 0.9);
  const rail = useFlat("#7f878b", 0.5, 0.4);
  const len = x1 - x0;
  if (len <= 0.1) return null;
  const cx = (x0 + x1) / 2;
  return (
    <group>
      <mesh position={[cx, HB.deck - 0.35, 0]} receiveShadow castShadow material={road}><BevelGeometry args={[len, 0.7, HB.half * 2 - 0.6]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[cx, HB.deck - 0.2, s * (HB.half + 1.6)]} receiveShadow castShadow material={walk}><BevelGeometry args={[len, 0.4, 2.6]} /></mesh>
          <mesh position={[cx, HB.deck + 0.6, s * (HB.half + 2.85)]} castShadow material={rail}><BevelGeometry args={[len, 0.12, 0.12]} /></mesh>
        </group>
      ))}
    </group>
  );
};

export type Part = { k?: number; glow?: number; col?: string };
/** one side of the bridge, built at the Howrah tower; `mirror` draws the Kolkata side. `droop` tips the arms
 * about the tower (radians, + lowers the river arm); `tie` 0..1 clamps the land arm's end to its anchor block. */
export const Side: React.FC<{ mirror?: boolean; tower?: Part; river?: Part; land?: Part; droop?: number; tie?: number; tieGlow?: number; pier?: number }> = ({
  mirror = false, tower = {}, river = {}, land = {}, droop = 0, tie = 1, tieGlow = 0, pier = 1,
}) => {
  const tMat = useSteel(`t${mirror}`, tower.glow ?? 0, tower.col ?? "#ffb54a");
  const rMat = useSteel(`r${mirror}`, river.glow ?? 0, river.col ?? "#3fa7ff");
  const lMat = useSteel(`l${mirror}`, land.glow ?? 0, land.col ?? "#ff8a2a");
  const conc = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([2, 3], "#c4bcae"), roughness: 0.95 }), []);
  const tieMat = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#6f777b", roughness: 0.45, metalness: 0.5 })), []);
  tieMat.emissive.set("#ff7a1a");
  tieMat.emissiveIntensity = tieGlow;
  const T = -HB.tower;
  const rk = river.k ?? 1, lk = land.k ?? 1;
  const ps = sm(pier);
  return (
    <group scale={[mirror ? -1 : 1, 1, 1]}>
      {/* the tower's foundation at the water's edge */}
      <group position={[T, -8 + 9 * ps, 0]}>
        <mesh castShadow receiveShadow material={conc}><BevelGeometry args={[10, 2 + 0, HB.half * 2 + 6]} /></mesh>
        <mesh position={[0, -5, 0]} receiveShadow material={conc}><BevelGeometry args={[11, 8, HB.half * 2 + 7]} /></mesh>
      </group>
      <Members list={TOWER} k={tower.k ?? 1} mat={tMat} />
      <group position={[T, HB.deck, 0]} rotation-z={-droop}>
        <group position={[-T, -HB.deck, 0]}>
          <Members list={RIVER_ARM} k={rk} mat={rMat} />
          <Members list={LAND_ARM} k={lk} mat={lMat} />
          <Roadway x0={T} x1={T + (HB.tower - HB.tip) * clamp01(rk * 1.05)} />
          <Roadway x0={T - (HB.end - HB.tower) * clamp01(lk * 1.05)} x1={T} />
        </group>
      </group>
      {/* the anchor block in the ground and the ties that hold the land arm's end down */}
      <mesh position={[-HB.end, HB.ground - 2.5, 0]} castShadow receiveShadow material={conc}><BevelGeometry args={[8, 7, HB.half * 2 + 4]} /></mesh>
      {tie > 0.01 && [-HB.half, HB.half].map((z) => [-1.2, 0, 1.2].map((dx) => (
        <mesh key={`${z}${dx}`} position={[-HB.end + dx, HB.ground + 1 + (HB.deck - HB.ground - 1) * (1 - sm(tie) / 2) - (HB.deck - HB.ground - 1) / 2 * (1 - sm(tie)), z]}
          scale={[1, Math.max(0.01, sm(tie)), 1]} castShadow material={tieMat}>
          <BevelGeometry args={[0.5, HB.deck - HB.ground + 1, 0.5]} />
        </mesh>
      )))}
    </group>
  );
};

/** the middle span, hung between the river arms' tips; `drop` lifts it (units above its place) */
export const Middle: React.FC<{ k?: number; glow?: number; drop?: number; joint?: number }> = ({ k = 1, glow = 0, drop = 0, joint = 0 }) => {
  const mat = useSteel("m", glow, "#ffcf5a");
  const jMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe08a", transparent: true, toneMapped: false }), []);
  jMat.opacity = clamp01(joint) * 0.85;
  return (
    <group position={[0, drop, 0]}>
      <Members list={MIDDLE} k={k} mat={mat} />
      {k > 0.99 && <Roadway x0={-HB.mid - 2} x1={HB.mid + 2} />}
      {joint > 0.01 && [-1, 1].map((s) => [-HB.half, HB.half].map((z) => (
        <mesh key={`${s}${z}`} position={[s * (HB.mid + 1), HB.deck + 1, z]} material={jMat} scale={1 + joint * 0.8}>
          <sphereGeometry args={[1.1, 16, 12]} />
        </mesh>
      )))}
    </group>
  );
};

/** the whole bridge, every part in place, with optional glows */
export const HowrahBridge: React.FC<{ glowMid?: number; glowRiver?: number; glowTower?: number; joint?: number }> = ({ glowMid = 0, glowRiver = 0, glowTower = 0, joint = 0 }) => (
  <group>
    <Side tower={{ glow: glowTower }} river={{ glow: glowRiver }} />
    <Side mirror tower={{ glow: glowTower }} river={{ glow: glowRiver }} />
    <Middle glow={glowMid} joint={joint} />
  </group>
);

// ---- the river and the banks -----------------------------------------------------------------------

/** the muddy Hooghly (flowing along -z at `flow` units a frame) */
export const River: React.FC<{ f: number; flow?: number; tint?: string }> = ({ f, flow = 0.05, tint = "#ffffff" }) => {
  const mat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 1024;
    const g = c.getContext("2d")!;
    g.fillStyle = "#7d7a5c"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 3200; i++) {
      g.globalAlpha = 0.1 + random(`hw${i}`) * 0.25;
      g.fillStyle = random(`hc${i}`) > 0.6 ? "#c9c2a0" : random(`hd${i}`) > 0.5 ? "#5f5d44" : "#9aa08a";
      g.fillRect(random(`hx${i}`) * 1024, random(`hy${i}`) * 1024, 2, 8 + random(`hl${i}`) * 40);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.28, metalness: 0.15 });
  }, []);
  mat.color.set(tint);
  mat.map!.offset.set(Math.sin(f * 0.01) * 0.004, (f * flow) / 160);
  return <mesh rotation-x={-Math.PI / 2} material={mat} receiveShadow><planeGeometry args={[1400, 1400]} /></mesh>;
};

/** a city block of `n` buildings between x0 and x1 (|x|), along z, seeded */
const Block: React.FC<{ x0: number; x1: number; z0: number; z1: number; n: number; seed: string; hmax?: number }> = ({ x0, x1, z0, z1, n, seed, hmax = 22 }) => {
  const cols = ["#d8c9a8", "#c98f6a", "#e4dccb", "#b9a58a", "#d6b37c", "#a9b1a6", "#cf7d5e", "#efe6d2"];
  const mats = useMemo(() => cols.map((c) => new THREE.MeshStandardMaterial({ map: concreteMap([1, 2], c), roughness: 0.9 })), []);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const w = 6 + random(`${seed}w${i}`) * 9, d = 6 + random(`${seed}d${i}`) * 9, h = 5 + random(`${seed}h${i}`) * hmax;
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0), z = z0 + random(`${seed}z${i}`) * (z1 - z0);
        return <mesh key={i} position={[x, HB.ground + h / 2, z]} castShadow receiveShadow material={mats[i % mats.length]!}><BevelGeometry args={[w, h, d]} /></mesh>;
      })}
    </group>
  );
};

/** the two banks: embankments, ghats, roads, the city and trees; Howrah station's red-brick front on the west */
export const Banks: React.FC = () => {
  const land = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([30, 30]), color: "#a59a7e", roughness: 1 }), []);
  const bank = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([10, 1], "#9b927d"), roughness: 1 }), []);
  const brick = useFlat("#a3442e", 0.9);
  const roof = useFlat("#6e2b1f", 0.9);
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (HB.bank + 400), HB.ground / 2 - 0.2, 0]} receiveShadow material={land}><BevelGeometry args={[800, HB.ground + 0.4, 1400]} /></mesh>
          {/* the stone embankment and its ghat steps down to the water */}
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[s * (HB.bank - 1.2 - i * 1.3), (HB.ground * (4 - i)) / 4 - 0.4, 0]} receiveShadow material={bank}><BevelGeometry args={[1.3, 0.8, 1400]} /></mesh>
          ))}
          <Block x0={s * 140} x1={s * 270} z0={-250} z1={-30} n={46} seed={`n${s}`} />
          <Block x0={s * 170} x1={s * 270} z0={40} z1={220} n={34} seed={`s${s}`} hmax={16} />
          {Array.from({ length: 14 }, (_, i) => (
            <Tree key={i} at={[s * (HB.bank + 6 + random(`tx${s}${i}`) * 20), HB.ground, -200 + i * 30 + random(`tz${s}${i}`) * 10]} s={2.2} seed={`hb${s}${i}`} />
          ))}
        </group>
      ))}
      {/* Howrah station: a long red-brick front with towers, on the west bank upstream of the bridge */}
      <group position={[-200, HB.ground, -70]}>
        <mesh position={[0, 9, 0]} castShadow receiveShadow material={brick}><BevelGeometry args={[90, 18, 24]} /></mesh>
        {[-40, -14, 14, 40].map((x) => (
          <group key={x}>
            <mesh position={[x, 16, 9]} castShadow material={brick}><BevelGeometry args={[8, 32, 8]} /></mesh>
            <mesh position={[x, 34, 9]} castShadow material={roof}><coneGeometry args={[6, 6, 4]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

// ---- traffic and boats ------------------------------------------------------------------------------

export type VehicleKind = "bus" | "lorry" | "taxi";
/** a vehicle on the deck at x heading `dir` (+1 toward Kolkata) in lane z */
export const Vehicle: React.FC<{ kind: VehicleKind; x: number; z: number; dir?: number; y?: number; tint?: string }> = ({ kind, x, z, dir = 1, y = HB.deck, tint }) => {
  const L = kind === "bus" ? 6 : kind === "lorry" ? 5 : 2.4;
  const H = kind === "bus" ? 1.7 : kind === "lorry" ? 1.8 : 0.8;
  const W = kind === "taxi" ? 0.95 : 1.25;
  const body = useFlat(tint ?? (kind === "bus" ? "#c8312b" : kind === "lorry" ? "#e08a1e" : "#f2c919"), 0.5, 0.2);
  const stripe = useFlat(kind === "bus" ? "#f2c919" : "#2f5c8f", 0.6);
  const glass = useFlat("#26323a", 0.15, 0.6);
  const tyre = useFlat("#1c1c1c", 0.9);
  const load = useFlat("#8a7a58", 1);
  return (
    <group position={[x, y, z]} rotation-y={dir > 0 ? 0 : Math.PI}>
      {kind === "lorry" ? (
        <group>
          <mesh position={[L / 2 - 0.8, 0.95, 0]} castShadow material={body}><BevelGeometry args={[1.5, 1.5, W * 2]} /></mesh>
          <mesh position={[L / 2 - 0.2, 1.25, 0]} material={glass}><BevelGeometry args={[0.4, 0.6, W * 1.9]} /></mesh>
          <mesh position={[-0.6, 0.95, 0]} castShadow material={stripe}><BevelGeometry args={[L - 1.8, 1.2, W * 2]} /></mesh>
          <mesh position={[-0.6, 1.75, 0]} castShadow material={load}><BevelGeometry args={[L - 2, 0.6, W * 1.8]} /></mesh>
        </group>
      ) : (
        <group>
          <mesh position={[0, 0.3 + H / 2, 0]} castShadow material={body}><BevelGeometry args={[L, H, W * 2]} /></mesh>
          <mesh position={[0, 0.3 + H * 0.62, 0]} material={glass}><BevelGeometry args={[L * 0.92, H * 0.32, W * 2 + 0.04]} /></mesh>
          {kind === "bus" && <mesh position={[0, 0.3 + H * 0.25, 0]} material={stripe}><BevelGeometry args={[L + 0.02, 0.22, W * 2 + 0.05]} /></mesh>}
          {kind === "taxi" && <mesh position={[-0.1, 0.3 + H + 0.25, 0]} castShadow material={body}><BevelGeometry args={[L * 0.55, 0.5, W * 1.8]} /></mesh>}
        </group>
      )}
      {[-L * 0.32, L * 0.32].map((wx) => [-W, W].map((wz) => (
        <mesh key={`${wx}${wz}`} position={[wx, 0.32, wz]} rotation-x={Math.PI / 2} material={tyre}><cylinderGeometry args={[0.32, 0.32, 0.25, 14]} /></mesh>
      )))}
    </group>
  );
};

/** a river ferry: a low hull, a roofed deck, passengers; it rocks */
export const Ferry: React.FC<{ x: number; z: number; f: number; yaw?: number }> = ({ x, z, f, yaw = 0 }) => {
  const hull = useFlat("#2e5d73", 0.7);
  const top = useFlat("#e9e2cf", 0.8);
  const roof = useFlat("#c7432f", 0.8);
  const ppl = ["#d94f3b", "#e8c43a", "#3a6fb0", "#f2f2ee", "#6aa84f"];
  return (
    <group position={[x, 0.2 + Math.sin(f * 0.12) * 0.12, z]} rotation={[Math.sin(f * 0.09) * 0.02, yaw, Math.sin(f * 0.11) * 0.025]}>
      <mesh position={[0, 0.5, 0]} castShadow material={hull}><BevelGeometry args={[4.5, 1.2, 14]} /></mesh>
      <mesh position={[0, 0.5, 7.2]} rotation-y={Math.PI / 4} castShadow material={hull}><BevelGeometry args={[3.2, 1.2, 3.2]} /></mesh>
      <mesh position={[0, 1.15, 0]} material={top}><BevelGeometry args={[4.3, 0.12, 13.6]} /></mesh>
      <mesh position={[0, 3.2, -1]} castShadow material={roof}><BevelGeometry args={[4.6, 0.25, 10]} /></mesh>
      {[-1.9, 1.9].map((px) => [-5, -1, 3].map((pz) => <mesh key={`${px}${pz}`} position={[px, 2.2, pz]} material={top}><BevelGeometry args={[0.15, 2, 0.15]} /></mesh>))}
      {Array.from({ length: 16 }, (_, i) => (
        <group key={i} position={[-1.4 + (i % 4) * 0.95, 1.2, -5 + Math.floor(i / 4) * 2.6 + random(`fp${i}`) * 0.6]}>
          <mesh position={[0, 0.5, 0]} material={useFlatCached(ppl[i % ppl.length]!)}><capsuleGeometry args={[0.22, 0.6, 4, 8]} /></mesh>
          <mesh position={[0, 1.15, 0]} material={useFlatCached("#5a3a28")}><sphereGeometry args={[0.18, 10, 8]} /></mesh>
        </group>
      ))}
    </group>
  );
};
const flatCache = new Map<string, THREE.MeshStandardMaterial>();
function useFlatCached(col: string) {
  let m = flatCache.get(col);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }); flatCache.set(col, m); }
  return m;
}

/** a see-through pillar standing in the river under the middle (the support that isn't there): `k` raises it,
 * `red` turns it red, `sink` lowers it back under the water */
export const GhostPillar: React.FC<{ x?: number; k: number; red: number; sink: number }> = ({ x = 0, k, red, sink }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dfe9f2", transparent: true, roughness: 0.3, depthWrite: false }), []);
  mat.color.set(new THREE.Color("#dfe9f2").lerp(new THREE.Color("#e2372b"), clamp01(red)));
  mat.emissive.set("#e2372b");
  mat.emissiveIntensity = clamp01(red) * 0.6;
  mat.opacity = 0.55 * sm(k) * (1 - sm(sink));
  if (k <= 0.01 || sink >= 0.99) return null;
  const h = HB.deck + 8;
  return (
    <group position={[x, -h / 2 + h * sm(k) - h * sm(sink) * 0.8, 0]}>
      <mesh material={mat}><cylinderGeometry args={[3.2, 3.6, h, 28]} /></mesh>
    </group>
  );
};

/** the old floating bridge: a row of moored wooden boats under a timber deck; `open` swings the middle part
 * aside for a ship; it bobs on the current */
export const BoatBridge: React.FC<{ f: number; open: number }> = ({ f, open }) => {
  const wood = useFlat("#6b4a2b", 0.9);
  const deck = useFlat("#a07a4f", 0.95);
  const rail = useFlat("#5a3d22", 0.9);
  const boat = (x: number, i: number) => (
    <group key={i} position={[x, Math.sin(f * 0.08 + i * 0.7) * 0.15, 0]} rotation-x={Math.sin(f * 0.07 + i) * 0.02}>
      <mesh position={[0, 0.3, 0]} castShadow material={wood}><BevelGeometry args={[3, 1.6, 9]} /></mesh>
      <mesh position={[0, 0.5, 4.9]} rotation-x={0.5} castShadow material={wood}><BevelGeometry args={[2.6, 1.2, 2]} /></mesh>
    </group>
  );
  const span = (x0: number, x1: number) => (
    <group>
      <mesh position={[(x0 + x1) / 2, 2.1, 0]} castShadow receiveShadow material={deck}><BevelGeometry args={[x1 - x0, 0.4, 7]} /></mesh>
      {[-3.4, 3.4].map((z) => <mesh key={z} position={[(x0 + x1) / 2, 2.9, z]} castShadow material={rail}><BevelGeometry args={[x1 - x0, 0.15, 0.15]} /></mesh>)}
    </group>
  );
  const bob = Math.sin(f * 0.08) * 0.12;
  const o = sm(open);
  return (
    <group>
      <group position={[0, bob, 0]}>
        {pts(-HB.bank, -14, 14).map((x, i) => boat(x, i))}
        {pts(14, HB.bank, 14).map((x, i) => boat(x, i + 20))}
        {span(-HB.bank, -12)}
        {span(12, HB.bank)}
      </group>
      {/* the opening middle: two halves swing downstream about their shore-side ends */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 12, bob, 0]} rotation-y={s * o * 1.25}>
          <group position={[-s * 6, 0, 0]}>
            {[-4, 0, 4].map((dx, i) => boat(dx, 40 + i + s * 3))}
            {span(-6, 6)}
          </group>
        </group>
      ))}
    </group>
  );
};

/** a steamship coming up the river (along -z) with a smoking funnel */
export const Steamer: React.FC<{ z: number; f: number; x?: number }> = ({ z, f, x = 0 }) => {
  const hull = useFlat("#2a2a2c", 0.7);
  const deck = useFlat("#ece6d6", 0.8);
  const funnel = useFlat("#b8402c", 0.6);
  const smoke = useFlat("#4d4a47", 1);
  return (
    <group position={[x, 0.3 + Math.sin(f * 0.07) * 0.1, z]}>
      <mesh position={[0, 1.2, 0]} castShadow material={hull}><BevelGeometry args={[6, 2.6, 26]} /></mesh>
      <mesh position={[0, 1.2, -14]} rotation-y={Math.PI / 4} castShadow material={hull}><BevelGeometry args={[4.2, 2.6, 4.2]} /></mesh>
      <mesh position={[0, 3.3, 2]} castShadow material={deck}><BevelGeometry args={[5, 1.8, 12]} /></mesh>
      <mesh position={[0, 6, 1]} castShadow material={funnel}><cylinderGeometry args={[0.9, 1, 4, 16]} /></mesh>
      <mesh position={[0, 6, -8]} castShadow material={deck}><cylinderGeometry args={[0.15, 0.15, 7, 8]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const life = 80, age = (f + (i * life) / 8) % life, k = age / life;
        return (
          <mesh key={i} position={[k * 3, 8 + k * 7, 1 + k * 9]} scale={0.8 + k * 3} material={smoke}>
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a bullock cart crossing (x, z), heading `dir` */
export const Cart: React.FC<{ x: number; z: number; y?: number; dir?: number; f: number }> = ({ x, z, y = 2.3, dir = 1, f }) => {
  const wood = useFlat("#7a5533", 0.9);
  const bull = useFlat("#e3dccb", 0.9);
  const hay = useFlat("#cdb36a", 1);
  const step = Math.sin(f * 0.25) * 0.08;
  return (
    <group position={[x, y, z]} rotation-y={dir > 0 ? 0 : Math.PI}>
      <mesh position={[-1, 0.9, 0]} castShadow material={wood}><BevelGeometry args={[2.4, 0.3, 1.6]} /></mesh>
      <mesh position={[-1, 1.4, 0]} castShadow material={hay}><BevelGeometry args={[2.2, 0.8, 1.4]} /></mesh>
      {[-0.95, 0.95].map((wz) => <mesh key={wz} position={[-1, 0.7, wz]} rotation-x={Math.PI / 2} material={wood}><cylinderGeometry args={[0.7, 0.7, 0.12, 12]} /></mesh>)}
      <mesh position={[0.9, 0.9, 0]} material={wood}><BevelGeometry args={[1.6, 0.12, 0.12]} /></mesh>
      {[-0.4, 0.4].map((bz) => (
        <group key={bz} position={[2.1, step * (bz > 0 ? 1 : -1), bz]}>
          <mesh position={[0, 0.95, 0]} castShadow material={bull}><BevelGeometry args={[1.5, 0.7, 0.55]} /></mesh>
          <mesh position={[0.9, 1.2, 0]} castShadow material={bull}><BevelGeometry args={[0.45, 0.4, 0.38]} /></mesh>
          {[-0.5, 0.5].map((lx) => <mesh key={lx} position={[lx, 0.35, 0]} material={bull}><BevelGeometry args={[0.16, 0.7, 0.4]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

// ---- the load path ----------------------------------------------------------------------------------

/** the Howrah half's load path from x (on the middle span) to the tip, along the arm's top chord to the tower
 * top, down the tower into the ground */
function loadPath(x: number): V3[] {
  const D = HB.deck;
  const out: V3[] = [[x, D + 0.6, 0], [-HB.mid, D + 0.6, 0], [-HB.tip, D + 2, 0]];
  for (const ax of pts(HB.tip, HB.tower, 8).slice(1)) out.push([-ax, D + topH(ax) * 0.92, 0]);
  out.push([-HB.tower, D + HB.towerTop, 0], [-HB.tower, 0, 0], [-HB.tower, -6, 0]);
  return out;
}
function along(p: V3[], s: number): V3 {
  const lens = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1], q[2] - p[i]![2]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = clamp01(s) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]! || i === lens.length - 1) {
      const t = lens[i]! > 0 ? Math.min(1, d / lens[i]!) : 0;
      const a = p[i]!, b = p[i + 1]!;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    d -= lens[i]!;
  }
  return p[p.length - 1]!;
}

/** glowing beads that run from the load at `x` along both halves' arms into the towers and down: `k` 0..1 is how
 * far the glow has reached; beads keep flowing behind it */
export const LoadFlow: React.FC<{ x: number; k: number; f: number; fade?: number }> = ({ x, k, f, fade = 0 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffb02e", transparent: true, toneMapped: false, depthWrite: false }), []);
  mat.opacity = 0.95 * (1 - clamp01(fade));
  if (k <= 0.005 || fade >= 0.99) return null;
  const halves: V3[][] = [loadPath(x), loadPath(-x).map(([a, b, c]) => [-a, b, c] as V3)];
  return (
    <group>
      {halves.map((path, h) => [-HB.half, HB.half].map((z) => (
        <group key={`${h}${z}`} position={[0, 0, z]}>
          {Array.from({ length: 40 }, (_, i) => {
            const s = ((i / 40 + f * 0.012) % 1) * k;
            const p = along(path, s);
            return <mesh key={i} position={p} material={mat} scale={0.55 + 0.25 * Math.sin(i * 1.7 + f * 0.2)}><sphereGeometry args={[1, 10, 8]} /></mesh>;
          })}
          <mesh position={along(path, k)} material={mat} scale={1.4}><sphereGeometry args={[1, 14, 10]} /></mesh>
        </group>
      )))}
    </group>
  );
};

// ---- the joint plate (close-up) --------------------------------------------------------------------

const RIVETS: { x: number; y: number; row: number }[] = (() => {
  const out: { x: number; y: number; row: number }[] = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) out.push({ x: -0.9 + c * 0.3, y: 0.75 - r * 0.3, row: r });
  return out;
})();

/** a big gusset plate where three members meet, facing +z at `at` (about 2.4 units across); `rivets` 0..1
 * punches the rows in (each glows red-hot, then cools by `cool`); `bolt` 0..1 drops a nut and bolt that turn grey
 * and fall away; a bronze plaque beside it whose label and figure are props */
export const JointPlate: React.FC<{ at: V3; f: number; rivets: number; bolt: number; plaque?: { label: string; text: string; k: number }; plaqueX?: number }> = ({ at, f, rivets, bolt, plaque, plaqueX = 0 }) => {
  const plate = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#a7b0b3", "hbplate"), color: STEEL, roughness: 0.5, metalness: 0.35 }), []);
  const bronze = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 640;
    const g = c.getContext("2d")!;
    const grd = g.createLinearGradient(0, 0, 1024, 640);
    grd.addColorStop(0, "#8a5a24"); grd.addColorStop(0.5, "#c08a45"); grd.addColorStop(1, "#7a4c1c");
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "#5a3612"; g.lineWidth = 18; g.strokeRect(14, 14, 996, 612);
    g.fillStyle = "#3b2208"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px Poppins, Arial, sans-serif"; g.fillText(plaque?.label ?? "", 512, 150);
    g.font = "bold 270px Poppins, Arial, sans-serif"; g.fillText(plaque?.text ?? "", 512, 420);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.7 });
  }, [plaque?.label, plaque?.text]);
  const grey = useFlat("#6c6f70", 0.4, 0.7);
  const n = RIVETS.length;
  const shown = rivets * n;
  return (
    <group position={at}>
      {/* the members: a vertical post, a diagonal and a chord, as built-up I-sections behind the plate */}
      <mesh position={[0, 0, -0.35]} castShadow receiveShadow material={plate}><BevelGeometry args={[1.1, 7, 0.5]} /></mesh>
      <mesh position={[1.4, -0.3, -0.35]} rotation-z={-0.75} castShadow receiveShadow material={plate}><BevelGeometry args={[0.9, 6, 0.45]} /></mesh>
      <mesh position={[-0.2, -1.4, -0.3]} castShadow receiveShadow material={plate}><BevelGeometry args={[8, 0.9, 0.5]} /></mesh>
      <mesh castShadow receiveShadow material={plate}><BevelGeometry args={[2.6, 2.4, 0.08]} /></mesh>
      {RIVETS.map((r, i) => {
        const k = clamp01(shown - i);
        if (k <= 0) return null;
        const age = (shown - i) * 3;
        const hot = Math.max(0, 1 - age / 14);
        return (
          <mesh key={i} position={[r.x, r.y, 0.05 + (1 - sm(k)) * 0.5]} scale={[1, 1, 0.55]}>
            <sphereGeometry args={[0.085, 14, 10]} />
            <meshStandardMaterial color={new THREE.Color("#8b9294").lerp(new THREE.Color("#ff4a12"), hot)} emissive="#ff3a00" emissiveIntensity={hot * 2.2} roughness={0.5} metalness={0.4} />
          </mesh>
        );
      })}
      {bolt > 0.01 && bolt < 0.99 && (
        <group position={[0.6, 0.3 + 1.6 * (1 - sm(bolt * 2)) - Math.max(0, bolt - 0.5) * 2 * 4, 0.6]} rotation={[0.3 + bolt * 2, bolt * 3, 0.2]}>
          <mesh material={grey}><cylinderGeometry args={[0.07, 0.07, 0.8, 12]} /></mesh>
          <mesh position={[0, 0.42, 0]} material={grey}><cylinderGeometry args={[0.15, 0.15, 0.12, 6]} /></mesh>
          <mesh position={[0, -0.2, 0]} material={grey}><cylinderGeometry args={[0.15, 0.15, 0.12, 6]} /></mesh>
          <mesh position={[0, 0.1, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.25, 0.03, 6, 20]} /><meshBasicMaterial color="#e2372b" toneMapped={false} transparent opacity={clamp01((bolt - 0.15) * 4)} /></mesh>
        </group>
      )}
      {plaque && plaque.k > 0.01 && (
        <group position={[plaqueX, 2.25, 0.06]} scale={[1, sm(plaque.k), 1]}>
          <mesh position={[0, 0, -0.04]} material={grey}><BevelGeometry args={[2.05, 1.33, 0.06]} /></mesh>
          <mesh material={bronze} position={[0, 0, 0.0]}><planeGeometry args={[1.95, 1.22]} /></mesh>
          <pointLight position={[0.4, 0.3, 1.2]} intensity={0.6 * plaque.k * (1 + 0.15 * Math.sin(f * 0.2))} distance={4} color="#ffd9a0" />
        </group>
      )}
    </group>
  );
};

export default {};

/** a thing reacts on its word: at frame `hit` it gives a short springy punch (a squash and settle) about `at` */
export const Punch: React.FC<{ f: number; hit: number; at?: V3; amt?: number; children: React.ReactNode }> = ({ f, hit, at = [0, 0, 0], amt = 0.05, children }) => {
  const t = f - hit;
  const b = t < 0 ? 0 : Math.exp(-t / 7) * Math.sin(t * 0.55);
  const s = 1 + amt * b;
  return (
    <group position={at} scale={[s, 2 - s, s]}>
      <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
    </group>
  );
};
