// The Iron Pillar of Delhi in the Qutub complex (first made for v-20261221-72): the dark wrought-iron pillar with its
// bell capital inside a low railing on the stone courtyard, the colonnade's arches and Qutub Minar behind; monsoon
// rain (instanced streaks with splash rings) and a sun that breaks through; a new iron gate beside it whose bars rust
// orange and shed flakes; and the explanation devices: an iron slice cut out of a surface (grey grains, slag streaks,
// green phosphorus specks that drift up to the skin), an orange porous rust crust that puffs, cracks and falls, a
// thin dense dark layer that grows and holds, a water film that comes and goes, rolling drops, a hair for scale.
// Units: metres (the slice pieces are drawn at their own magnified scale, placed where a beat wants them).
// Pure functions of their props; figures come in as props.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, dirtMap } from "./materials";
import { Tree } from "./models";
import type { V3 } from "./stage";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };

export const PL = {
  h: 6.1, // above ground (7.21 m with 1.12 m below)
  r0: 0.21, // base radius (about 41 cm across)
  r1: 0.15, // top of the shaft
  cap: 1.05, // the bell capital's height
  gateX: 3.4, // the new gate stands at x = gateX
};
/** an overcast monsoon light, the sun high behind-right */
export const PL_SUN: V3 = [20, 36, 18];

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function flat(col: string, rough = 0.8, metal = 0): THREE.MeshStandardMaterial {
  const k = `${col}|${rough}|${metal}`;
  let m = matCache.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }); matCache.set(k, m); }
  return m;
}
const glowCache = new Map<string, THREE.MeshBasicMaterial>();
function glow(col: string, opacity = 1): THREE.MeshBasicMaterial {
  const k = `${col}|${opacity}`;
  let m = glowCache.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }); glowCache.set(k, m); }
  return m;
}
const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  texCache.set(key, t);
  return t;
}

/** the pillar's dark, slightly glossy wrought iron with a faint hammered mottling */
function ironSkin() {
  return canvasTex("pl-iron", 512, 1024, (g) => {
    g.fillStyle = "#3b3631"; g.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 4200; i++) {
      g.globalAlpha = 0.06 + random(`pi${i}`) * 0.12;
      g.fillStyle = random(`pc${i}`) > 0.55 ? "#6b5a48" : random(`pd${i}`) > 0.5 ? "#26221f" : "#57504a";
      const s = 3 + random(`ps${i}`) * 14;
      g.beginPath(); g.ellipse(random(`px${i}`) * 512, random(`py${i}`) * 1024, s, s * 0.6, 0, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  });
}

// ---- the pillar and the place -------------------------------------------------------------------------------------

/** the Iron Pillar standing at the origin: a tapering shaft, the bell capital (rings, an inverted lotus bell, a
 * box and the top block); `sheen` adds a wet gloss, `skin` makes the protective skin glow faintly */
export const IronPillar: React.FC<{ sheen?: number; skin?: number }> = ({ sheen = 0, skin = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: ironSkin(), color: "#8a7c70", roughness: 0.6, metalness: 0.25, emissive: "#c2602a", emissiveIntensity: 0 }), []);
  mat.roughness = 0.6 - 0.3 * clamp01(sheen);
  mat.emissiveIntensity = 0.35 * clamp01(skin);
  const bell = useMemo(() => {
    // a lathe profile for the capital from the shaft's top up
    const pts: [number, number][] = [
      [PL.r1, 0], [PL.r1 + 0.05, 0.04], [PL.r1 + 0.05, 0.08], [PL.r1 + 0.02, 0.1], [PL.r1 + 0.06, 0.14], [PL.r1 + 0.06, 0.18], [PL.r1 + 0.03, 0.2],
      [PL.r1 + 0.04, 0.24], [0.27, 0.32], [0.29, 0.42], [0.26, 0.52], [0.2, 0.58], [0.17, 0.6], [0.2, 0.62], [0.2, 0.66], [0.16, 0.68],
    ];
    return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  }, []);
  return (
    <group>
      <mesh position={[0, PL.h / 2, 0]} castShadow receiveShadow material={mat}><cylinderGeometry args={[PL.r1, PL.r0, PL.h - PL.cap, 40, 8]} /></mesh>
      <mesh position={[0, PL.h - PL.cap, 0]} castShadow material={mat} geometry={bell} />
      <mesh position={[0, PL.h - PL.cap + 0.82, 0]} castShadow material={mat}><BevelGeometry args={[0.34, 0.24, 0.34]} /></mesh>
      <mesh position={[0, PL.h - PL.cap + 0.98, 0]} castShadow material={mat}><cylinderGeometry args={[0.07, 0.12, 0.12, 16]} /></mesh>
      {/* a band of old inscription marks low on the shaft */}
      <mesh position={[0, 1.95, 0]}><cylinderGeometry args={[PL.r0 - 0.012, PL.r0 - 0.012, 0.32, 40, 1, true]} /><meshStandardMaterial color="#2a2622" roughness={0.9} transparent opacity={0.5} /></mesh>
    </group>
  );
};

/** the low iron railing round the pillar and the stone platform it stands on */
export const Railing: React.FC = () => {
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([2, 2], "#c9b79a"), roughness: 0.95 }), []);
  const bar = flat("#2b2f33", 0.5, 0.6);
  const n = 28, R = 1.5;
  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow material={stone}><cylinderGeometry args={[R + 0.25, R + 0.3, 0.24, 40]} /></mesh>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * R, 0.75, Math.sin(a) * R]} material={bar}><cylinderGeometry args={[0.02, 0.02, 1.0, 6]} /></mesh>;
      })}
      {[0.5, 1.22].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={bar}><torusGeometry args={[R, 0.025, 6, 64]} /></mesh>)}
    </group>
  );
};

/** the stone courtyard: paving, the colonnade's red-and-grey arches behind, lawns and trees */
export const Courtyard: React.FC<{ wet?: number }> = ({ wet = 0 }) => {
  const pave = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([40, 40], "#b7a588"), roughness: 0.9 }), []);
  pave.roughness = 0.9 - 0.6 * clamp01(wet);
  pave.metalness = 0.15 * clamp01(wet);
  const red = flat("#a2553b", 0.9);
  const grey = flat("#9d968a", 0.95);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([20, 20]), color: "#6f9a4c", roughness: 1 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={pave}><planeGeometry args={[200, 200]} /></mesh>
      {/* the screen of arches behind the pillar */}
      <group position={[0, 0, -14]}>
        {Array.from({ length: 7 }, (_, i) => {
          const x = (i - 3) * 4.2;
          const big = i === 3;
          const h = big ? 14 : 8.5;
          return (
            <group key={i} position={[x, 0, 0]}>
              <mesh position={[-1.75, h / 2, 0]} castShadow receiveShadow material={grey}><BevelGeometry args={[0.8, h, 1.6]} /></mesh>
              <mesh position={[0, h + 0.8, 0]} castShadow receiveShadow material={red}><BevelGeometry args={[4.4, 1.6, 1.6]} /></mesh>
              <mesh position={[0, h - 0.2, 0]} rotation-x={Math.PI / 2} material={red}><torusGeometry args={[1.35, 0.4, 8, 24, Math.PI]} /></mesh>
            </group>
          );
        })}
      </group>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 22, 0.02, 0]} rotation-x={-Math.PI / 2} material={lawn}><planeGeometry args={[18, 60]} /></mesh>)}
      {Array.from({ length: 10 }, (_, i) => <Tree key={i} at={[(i % 2 ? 1 : -1) * (16 + random(`qt${i}`) * 10), 0, -4 - i * 4]} s={1.6} seed={`ql${i}`} />)}
    </group>
  );
};

/** a new iron gate on two stone posts, its bars rusting orange on `rust`, flakes falling `flakes` frames after they
 * start; `hit` shakes it */
export const RustGate: React.FC<{ x?: number; z?: number; yaw?: number; rust: number; f: number; flakes?: number }> = ({ x = PL.gateX, z = 0.6, yaw = -0.5, rust, f, flakes = -1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2c3035", roughness: 0.45, metalness: 0.6 }), []);
  const c = new THREE.Color("#2c3035").lerp(new THREE.Color("#b5521d"), clamp01(rust));
  mat.color.copy(c);
  mat.roughness = 0.45 + 0.5 * clamp01(rust);
  mat.metalness = 0.6 * (1 - clamp01(rust));
  const stone = flat("#c7b393", 0.95);
  const W = 2.4, H = 1.8;
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 + 0.2), 1.05, 0]} castShadow receiveShadow material={stone}><BevelGeometry args={[0.36, 2.1, 0.36]} /></mesh>)}
      {Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[-W / 2 + 0.1 + i * (W - 0.2) / 10, 0.2 + H / 2, 0]} castShadow material={mat}><BevelGeometry args={[0.05, H, 0.05]} /></mesh>)}
      {[0.25, 0.2 + H / 2, 0.15 + H].map((y) => <mesh key={y} position={[0, y, 0]} castShadow material={mat}><BevelGeometry args={[W, 0.07, 0.06]} /></mesh>)}
      {/* orange streaks running down the posts */}
      {rust > 0.2 && [-1, 1].map((s) => <mesh key={`st${s}`} position={[s * (W / 2 + 0.2) - s * 0.1, 0.9, 0.185]} material={glow("#a9481a", 0.6 * clamp01(rust))}><planeGeometry args={[0.08, 1.1 * clamp01(rust)]} /></mesh>)}
      {/* rust flakes falling off the bars */}
      {flakes >= 0 && Array.from({ length: 18 }, (_, i) => {
        const u = (((flakes + i * 9) * 0.02) % 1);
        const bx = -W / 2 + random(`gf${i}`) * W;
        const y = 0.3 + H - u * (H + 0.25) + random(`gy${i}`) * 0.3;
        return <mesh key={i} position={[bx + Math.sin(u * 9 + i) * 0.05, Math.max(0.01, y), 0.05 + u * 0.15]} rotation={[u * 6, i, u * 4]} scale={0.035 + random(`gs${i}`) * 0.03} material={flat("#c2601f", 0.95)}><boxGeometry args={[1, 0.25, 1]} /></mesh>;
      })}
    </group>
  );
};

/** monsoon rain: instanced streaks falling in a box around c, `k` how hard (0 dry) */
export const Rain: React.FC<{ c: V3; t: number; k: number; box?: V3; n?: number }> = ({ c, t, k, box = [24, 16, 24], n = 1400 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const base = useMemo(() => Array.from({ length: n }, (_, i) => [random(`rx${i}`), random(`ry${i}`), random(`rz${i}`), random(`rs${i}`)] as const), [n]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#d9e3ea", transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }), []);
  mat.opacity = 0.5 * clamp01(k);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    const show = Math.floor(n * clamp01(k));
    base.forEach(([bx, by, bz, bs], i) => {
      const fall = ((by * box[1] + t * (0.55 + bs * 0.25)) % box[1] + box[1]) % box[1];
      o.position.set(c[0] - box[0] / 2 + bx * box[0] + t * 0.02, c[1] + box[1] / 2 - fall, c[2] - box[2] / 2 + bz * box[2]);
      o.rotation.set(0, 0, 0.08);
      o.scale.set(1, i < show ? 1 : 0, 1);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} material={mat} frustumCulled={false}>
      <boxGeometry args={[0.012, 0.42, 0.012]} />
    </instancedMesh>
  );
};

/** splash rings spreading on the paving around (cx, cz), `k` how many */
export const Splashes: React.FC<{ cx?: number; cz?: number; t: number; k: number; r?: number }> = ({ cx = 0, cz = 0, t, k, r = 6 }) => {
  if (k < 0.02) return null;
  return (
    <group>
      {Array.from({ length: 40 }, (_, i) => {
        const u = ((t * 0.05 + random(`sp${i}`)) % 1);
        const x = cx + (random(`sx${i}`) - 0.5) * 2 * r, z = cz + (random(`sz${i}`) - 0.5) * 2 * r;
        return <mesh key={i} position={[x, 0.015, z]} rotation-x={-Math.PI / 2} scale={0.05 + u * 0.18} material={glow("#e6edf2", 0.5 * (1 - u) * clamp01(k))}><ringGeometry args={[0.8, 1, 16]} /></mesh>;
      })}
    </group>
  );
};

/** water sheeting down the pillar's shaft (`k`), a thin glossy sleeve with running beads */
export const PillarStream: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  if (k < 0.02) return null;
  return (
    <group>
      <mesh position={[0, PL.h / 2 - 0.4, 0]}><cylinderGeometry args={[PL.r1 + 0.006, PL.r0 + 0.006, PL.h - PL.cap - 0.2, 40, 1, true]} /><meshStandardMaterial color="#cfe0ea" transparent opacity={0.22 * k} roughness={0.05} metalness={0.2} depthWrite={false} /></mesh>
      {Array.from({ length: 24 }, (_, i) => {
        const a = random(`pb${i}`) * Math.PI * 2;
        const u = ((t * 0.02 + random(`pu${i}`)) % 1);
        const y = PL.h - PL.cap - u * (PL.h - PL.cap);
        const r = PL.r1 + (PL.r0 - PL.r1) * (1 - y / PL.h) + 0.01;
        return <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={0.018 * k} material={glow("#eef6fb")}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

// ---- the slices: what happens in the iron's skin, magnified --------------------------------------------------------

/** grey metal grains with dark slag streaks, as a texture */
function grainTex(key: string, base: string, slag: number) {
  return canvasTex(key, 512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    // grains: polygons in two greys
    for (let i = 0; i < 160; i++) {
      const cx = random(`${key}gx${i}`) * 512, cy = random(`${key}gy${i}`) * 512, r = 18 + random(`${key}gr${i}`) * 26;
      g.fillStyle = random(`${key}gc${i}`) > 0.66 ? "#6c7177" : random(`${key}gd${i}`) > 0.5 ? "#bcc0c5" : "#8f9399";
      g.globalAlpha = 0.95;
      g.beginPath();
      for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2 + random(`${key}ga${i}`); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8); }
      g.fill();
      g.globalAlpha = 0.8; g.strokeStyle = "#45484d"; g.lineWidth = 3; g.stroke();
    }
    g.globalAlpha = 0.85; g.fillStyle = "#2b2622";
    for (let i = 0; i < slag; i++) {
      const x = random(`${key}sx${i}`) * 512, y = random(`${key}sy${i}`) * 512;
      g.beginPath(); g.ellipse(x, y, 16 + random(`${key}sl${i}`) * 30, 2.5, 0, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  });
}

/** a slice of iron cut out of a surface, its skin on top (+y) facing up and its section facing the camera (+z):
 * `w` × `h` × `d`, `specks` phosphorus specks (green) drifting up to the skin on `rise`, `lit` lights them;
 * `slag` dark streaks; `eaten` lowers the metal's top (water eating it) */
export const IronSlice: React.FC<{ at?: V3; w?: number; h?: number; d?: number; specks?: number; rise?: number; lit?: number; slag?: number; eaten?: number; t?: number; seed?: string }> = ({
  at = [0, 0, 0], w = 3, h = 1.6, d = 1.2, specks = 0, rise = 0, lit = 0, slag = 18, eaten = 0, t = 0, seed = "a",
}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: grainTex(`pl-grain-${seed}-${slag}`, "#9a9ea3", slag), roughness: 0.45, metalness: 0.5 }), [seed, slag]);
  const top = flat("#7e8288", 0.4, 0.6);
  const hh = h - eaten;
  return (
    <group position={at}>
      <mesh position={[0, hh / 2, 0]} castShadow receiveShadow material={[top, top, top, top, mat, mat]}>
        <boxGeometry args={[w, hh, d]} />
      </mesh>
      {/* red section edges where it was cut */}
      <mesh position={[0, hh - 0.01, d / 2 + 0.004]}><planeGeometry args={[w, 0.02]} /><meshBasicMaterial color="#b8402c" /></mesh>
      {Array.from({ length: specks }, (_, i) => {
        const x = (random(`${seed}px${i}`) - 0.5) * (w - 0.15);
        const y0 = 0.08 + random(`${seed}py${i}`) * (hh - 0.2);
        const y = y0 + (hh - 0.04 - y0) * sm(rise * (0.7 + 0.5 * random(`${seed}pr${i}`)));
        const s = 0.018 + 0.006 * Math.sin(t * 0.2 + i) * clamp01(lit);
        return <mesh key={i} position={[x, y, d / 2 + 0.01]} scale={s * (1 + 0.6 * clamp01(lit))} material={glow(lit > 0.3 ? "#6dff7a" : "#5fbf62")}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** a porous orange rust crust on top of a slice: `k` grows it (puffed, holed), `crack` cracks it, `drop` (0..1) lifts
 * and drops its middle slab away */
export const RustCrust: React.FC<{ at: V3; w: number; d: number; k: number; crack?: number; drop?: number }> = ({ at, w, d, k, crack = 0, drop = 0 }) => {
  if (k < 0.01) return null;
  const n = 9;
  const th = 0.28 * sm(k);
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const x = -w / 2 + (i + 0.5) * (w / n);
        const isDrop = i >= 3 && i <= 5;
        const dy = isDrop ? -2.2 * drop * drop : 0;
        const dx = isDrop ? 0.6 * drop * (i - 4) : 0;
        const tilt = isDrop ? drop * 1.2 * (i - 4 + 0.5) : crack * 0.12 * Math.sin(i * 2.1);
        const hh = th * (0.8 + 0.5 * random(`rc${i}`));
        return (
          <group key={i} position={[x + dx, hh / 2 + dy + (isDrop ? drop * 0.5 : 0), 0]} rotation-z={tilt}>
            <mesh castShadow material={flat(i % 2 ? "#b5521d" : "#c86a2a", 1)}><BevelGeometry args={[w / n - 0.03 - 0.04 * crack, hh, d]} /></mesh>
            {Array.from({ length: 3 }, (_, j) => <mesh key={j} position={[(random(`rh${i}${j}`) - 0.5) * 0.18, (random(`rv${i}${j}`) - 0.5) * hh * 0.6, d / 2 + 0.005]} material={flat("#5a2a10", 1)}><circleGeometry args={[0.025 + 0.02 * random(`rr${i}${j}`), 10]} /></mesh>)}
          </group>
        );
      })}
    </group>
  );
};

/** the thin dense protective layer on a slice's top: dark brown, smooth; `k` builds it from scattered grains into
 * one packed skin (grains pack together as k → 1), `thick` its thickness, `glowK` lights it */
export const DenseLayer: React.FC<{ at: V3; w: number; d: number; k: number; thick?: number; glowK?: number }> = ({ at, w, d, k, thick = 0.06, glowK = 0 }) => {
  if (k < 0.01) return null;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a2c1c", roughness: 0.35, metalness: 0.3, emissive: "#ff7a2a", emissiveIntensity: 0 }), []);
  mat.emissiveIntensity = 0.6 * clamp01(glowK);
  const n = 22;
  const pack = sm(k);
  return (
    <group position={at}>
      {pack > 0.85 && <mesh position={[0, thick / 2, 0]} material={mat} castShadow><BevelGeometry args={[w, thick, d]} /></mesh>}
      {pack <= 0.98 && Array.from({ length: n }, (_, i) => {
        const x = -w / 2 + (i + 0.5) * (w / n);
        const loose = 1 - pack;
        return <mesh key={i} position={[x + (random(`dl${i}`) - 0.5) * 0.15 * loose, thick / 2 + loose * random(`dy${i}`) * 0.25, (random(`dz${i}`) - 0.5) * 0.3 * loose]} material={mat} scale={[1 - 0.4 * loose, 1, 1]}><BevelGeometry args={[w / n, thick, d * (0.6 + 0.4 * pack)]} /></mesh>;
      })}
    </group>
  );
};

/** a thin water film on a slice's top (`k`), and drops falling on it from above that either soak in (`soak` true)
 * or bead and roll off the sides */
export const WaterOnTop: React.FC<{ at: V3; w: number; d: number; t: number; k: number; drops?: number; soak?: boolean }> = ({ at, w, d, t, k, drops = 0, soak = false }) => (
  <group position={at}>
    {k > 0.02 && <mesh position={[0, 0.02, 0]}><boxGeometry args={[w, 0.04 * k, d]} /><meshStandardMaterial color="#9fc6dc" transparent opacity={0.45 * k} roughness={0.05} depthWrite={false} /></mesh>}
    {drops > 0.02 && Array.from({ length: 12 }, (_, i) => {
      const u = ((t * 0.035 + random(`wd${i}`)) % 1);
      const x0 = (random(`wx${i}`) - 0.5) * w * 0.9;
      // fall onto the top (u < 0.5), then soak in or roll to the edge
      const y = u < 0.5 ? 1.6 * (1 - u * 2) : soak ? -0.1 * (u - 0.5) * 2 : 0.05;
      const x = u < 0.5 || soak ? x0 : x0 + Math.sign(x0 || 1) * (u - 0.5) * 2 * (w / 2 - Math.abs(x0) + 0.3);
      const yy = !soak && u > 0.5 && Math.abs(x) > w / 2 ? 0.05 - (Math.abs(x) - w / 2) * 3 : y;
      return <mesh key={i} position={[x, yy, (random(`wz${i}`) - 0.5) * d * 0.6]} scale={[0.05, u < 0.5 ? 0.09 : 0.04, 0.05].map((v) => v * clamp01(drops)) as unknown as V3} material={glow("#dff1fb")}><sphereGeometry args={[1, 10, 8]} /></mesh>;
    })}
  </group>
);

/** a hair lying across for scale (about 0.07 mm drawn at the slices' magnification `mag` units per mm) */
export const Hair: React.FC<{ at: V3; len?: number; mag: number; k: number }> = ({ at, len = 2.4, mag, k }) => {
  if (k < 0.01) return null;
  const r = (0.07 * mag) / 2;
  return (
    <mesh position={at} rotation-z={Math.PI / 2} scale={[1, sm(k), 1]} material={flat("#1a1412", 0.5)} castShadow>
      <cylinderGeometry args={[r, r, len, 16]} />
    </mesh>
  );
};

/** a cloud over the slice set that brings rain, then moves off to let the sun through (`x` its position) */
export const SunCloud: React.FC<{ x: number; y?: number; sun: number }> = ({ x, y = 3.6, sun }) => (
  <group>
    <group position={[x, y, -0.4]}>
      {[[-0.6, 0, 0.5], [0, 0.2, 0.65], [0.6, 0, 0.5], [0.2, -0.15, 0.45]].map(([dx, dy, r], i) => (
        <mesh key={i} position={[dx!, dy!, 0]} material={flat("#7d858c", 1)}><sphereGeometry args={[r!, 18, 12]} /></mesh>
      ))}
    </group>
    {sun > 0.02 && (
      <group position={[2.2, 3.4, -0.6]} scale={0.4 + 0.6 * sm(sun)}>
        <mesh material={glow("#ffd36b")}><sphereGeometry args={[0.45, 20, 14]} /></mesh>
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} rotation-z={(i / 10) * Math.PI * 2} position={[0, 0, 0]} material={glow("#ffe9a8")}><boxGeometry args={[1.6, 0.05, 0.02]} /></mesh>)}
      </group>
    )}
  </group>
);

/** steam curls rising off a drying surface (`k`) */
export const Steam: React.FC<{ at: V3; w: number; t: number; k: number }> = ({ at, w, t, k }) => {
  if (k < 0.02) return null;
  return (
    <group position={at}>
      {Array.from({ length: 14 }, (_, i) => {
        const u = ((t * 0.02 + random(`st${i}`)) % 1);
        return <mesh key={i} position={[(random(`sx${i}`) - 0.5) * w + Math.sin(u * 6 + i) * 0.08, u * 1.2, 0.2]} scale={0.06 + u * 0.12} material={glow("#f4f4f0", 0.35 * (1 - u) * k)}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** a worn dark workbench top and a wall of tiles behind it, textured so the frame never reads empty */
export function benchTex(key: "top" | "wall") {
  return canvasTex(`pl-bench-${key}`, 512, 512, (g) => {
    g.fillStyle = key === "top" ? "#4a4038" : "#3a3f45"; g.fillRect(0, 0, 512, 512);
    if (key === "top") {
      for (let i = 0; i < 60; i++) { g.globalAlpha = 0.35; g.strokeStyle = random(`bt${i}`) > 0.5 ? "#2e2721" : "#6a5c4f"; g.lineWidth = 2 + random(`bw${i}`) * 4; g.beginPath(); const y = random(`by${i}`) * 512; g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 8); g.stroke(); }
      for (let i = 0; i < 200; i++) { g.globalAlpha = 0.5; g.fillStyle = random(`bc${i}`) > 0.5 ? "#2b241f" : "#76685a"; g.beginPath(); g.arc(random(`bx${i}`) * 512, random(`bz${i}`) * 512, 2 + random(`br${i}`) * 6, 0, Math.PI * 2); g.fill(); }
    } else {
      g.globalAlpha = 1;
      for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { g.fillStyle = random(`wt${x}${y}`) > 0.5 ? "#454b52" : "#3b4046"; g.fillRect(x + 3, y + 3, 58, 58); }
      g.globalAlpha = 0.4; g.fillStyle = "#23272b";
      for (let i = 0; i < 300; i++) g.fillRect(random(`wx${i}`) * 512, random(`wy${i}`) * 512, 3, 3);
    }
    g.globalAlpha = 1;
  }, [6, 6]);
}

export default {};
