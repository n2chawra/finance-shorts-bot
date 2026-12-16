// An army firing range at dawn and the race between a rifle bullet and the sound of its own shot (first made for
// v-20261216-72, why on a real range the plate rings before the bang arrives). A long dusty range along +x from the
// firing point at x = 0 to a steel plate at `RANGE.plate` with an earth berm behind it, lane posts, scrub and low
// hills; a rifle on its bipod over a sandbag rest with a soldier lying behind it (seen from the side or behind, never
// aimed at anyone); a chronograph beside the muzzle whose screen takes its text from the beat; a steel plate that
// rings and swings on its chains; the sound of the shot as a dome of pressed air spreading from the muzzle; and the
// bullet's own shock cone, a small sonic boom riding with it. Units: metres, y up, z across (camera side +z).
// Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { dirtMap } from "./materials";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** dawn: the sun low over the range, from behind the camera's left */
export const RANGE_SUN: V3 = [-18, 7, 14];
export const RANGE_FOG = { near: 60, far: 700 };
export const RANGE_FOG_COLOR = "#e9d9c4";
/** the range's layout: the muzzle's point, the plate's x */
export const RANGE = { muzzle: [0.55, 0.32, 0] as V3, plate: 380, plateY: 1.2 };

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (key: string, color: string, rough = 0.6, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  mat(`r${key}${color}${rough}${metal}`, () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra })));
function basic(color: string, opacity = 1): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  return mat(`rb${color}${o}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide }));
}
/** a glow material the dawn haze never fades (a tracer or a wavefront read from far down the range) */
function bright(color: string, opacity = 1): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  return mat(`rbn${color}${o}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, fog: false }));
}
const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}

/** a soft glow sprite-like ball */
const Glow: React.FC<{ at: V3; s: number; color: string; o?: number; far?: boolean }> = ({ at, s, color, o = 1, far = false }) => (
  <group position={at} userData={{ noClip: true }}>
    <mesh scale={s * 0.35} material={far ? bright(color, o) : basic(color, o)}><sphereGeometry args={[1, 12, 10]} /></mesh>
    <mesh scale={s} material={far ? bright(color, o * 0.25) : basic(color, o * 0.25)}><sphereGeometry args={[1, 12, 10]} /></mesh>
  </group>
);

// ---- the range ---------------------------------------------------------------------------------------------

/** dusty range ground: blotches of lighter and darker earth, stones and footprints at a scale a close camera reads */
function groundTex(key: string, base: string, cols: string[]): THREE.CanvasTexture {
  const t = canvasTex(key, 1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 1400; i++) {
      g.globalAlpha = 0.35 + random(`${key}a${i}`) * 0.4;
      g.fillStyle = cols[Math.floor(random(`${key}c${i}`) * cols.length)]!;
      const r = 8 + random(`${key}r${i}`) * 46;
      g.beginPath(); g.ellipse(random(`${key}x${i}`) * 1024, random(`${key}y${i}`) * 1024, r, r * (0.4 + random(`${key}e${i}`) * 0.6), random(`${key}o${i}`) * 3, 0, TAU); g.fill();
    }
    for (let i = 0; i < 5000; i++) {
      g.globalAlpha = 0.6 + random(`${key}pa${i}`) * 0.4;
      g.fillStyle = random(`${key}pc${i}`) > 0.5 ? "#5a4a3a" : "#e6d2b4";
      const r = 1.5 + random(`${key}pr${i}`) * 4;
      g.beginPath(); g.arc(random(`${key}px${i}`) * 1024, random(`${key}py${i}`) * 1024, r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** the dusty range from the firing point to past the plate: ground, a firing mat, lane posts every 50 m, the earth
 * berm behind the plate, scrub bushes and low hills in the dawn haze */
export const FiringRange: React.FC = () => {
  const ground = mat("rground", () => {
    const t = groundTex("rg", "#b48a5e", ["#8a6444", "#d8b386", "#9c7450", "#e2c49a", "#7a583c"]).clone();
    t.repeat.set(200, 116); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#ffffff", roughness: 1 });
  });
  const bushes = useMemo(() => Array.from({ length: 90 }, (_, i) => ({
    x: -30 + random(`rbx${i}`) * 480, z: (random(`rbs${i}`) > 0.5 ? 1 : -1) * (7 + random(`rbz${i}`) * 60), s: 0.4 + random(`rbr${i}`) * 1.0,
  })), []);
  const hills = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ x: -80 + i * 60 + random(`rhx${i}`) * 30, z: -170 - random(`rhz${i}`) * 50, r: 60 + random(`rhr${i}`) * 60, h: 25 + random(`rhh${i}`) * 35 })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[200, 0, 0]} material={ground} receiveShadow><planeGeometry args={[1200, 700]} /></mesh>
      {/* the lane: packed earth with two wheel ruts and white edge lines */}
      <mesh rotation-x={-Math.PI / 2} position={[RANGE.plate / 2, 0.01, 0]} material={mat("rlane", () => {
        const t = groundTex("rl", "#cfae84", ["#b08c64", "#e8cfa8", "#a5835e", "#f0dcbc"]).clone();
        t.repeat.set(66, 1.4); t.needsUpdate = true;
        return new THREE.MeshStandardMaterial({ map: t, color: "#ffffff", roughness: 1 });
      })} receiveShadow><planeGeometry args={[RANGE.plate + 20, 8]} /></mesh>
      {[-1.3, 1.3].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[RANGE.plate / 2 + 4, 0.015, z]} material={std("rut", "#8a6a48", 1)}><planeGeometry args={[RANGE.plate + 8, 0.45]} /></mesh>)}
      {[-3.9, 3.9].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[RANGE.plate / 2 + 4, 0.016, z]} material={std("edge", "#f4f0e6", 0.8)}><planeGeometry args={[RANGE.plate + 8, 0.12]} /></mesh>)}
      <Scatter />
      {/* firing mat */}
      <mesh rotation-x={-Math.PI / 2} position={[-0.6, 0.02, 0]} material={std("mat", "#5c6a3a", 0.95)} receiveShadow><planeGeometry args={[2.6, 1.3]} /></mesh>
      {/* lane posts every 50 m, both sides */}
      {Array.from({ length: 8 }, (_, i) => (i + 1) * 50).map((x) => [-4.2, 4.2].map((z) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.45, 0]} material={std("post", "#f0ece2", 0.7)} castShadow><BevelGeometry args={[0.12, 0.9, 0.12]} /></mesh>
          <mesh position={[0, 0.82, 0]} material={std("posttop", "#c8382c", 0.6)}><BevelGeometry args={[0.13, 0.12, 0.13]} /></mesh>
        </group>
      )))}
      {/* the berm behind the plate: a long heap of earth */}
      <mesh position={[RANGE.plate + 14, -2, 0]} scale={[10, 8, 40]} material={mat("rberm", () => new THREE.MeshStandardMaterial({ map: dirtMap([4, 10]), color: "#d2ad80", roughness: 1, flatShading: true }))} receiveShadow castShadow><icosahedronGeometry args={[1, 3]} /></mesh>
      <RangeDressing />
      {bushes.map((b, i) => (
        <mesh key={i} position={[b.x, b.s * 0.35, b.z]} scale={[b.s, b.s * 0.65, b.s]} material={std("bush", i % 3 ? "#6f7a3e" : "#83854a", 1, 0, { flatShading: true })} castShadow><icosahedronGeometry args={[1, 0]} /></mesh>
      ))}
      {hills.map((h, i) => (
        <mesh key={i} position={[h.x, -4, h.z]} scale={[h.r, h.h, h.r * 0.6]} material={mat("rhill", () => new THREE.MeshStandardMaterial({ map: dirtMap([6, 3]), color: "#d6b896", roughness: 1, flatShading: true }))}><icosahedronGeometry args={[1, 2]} /></mesh>
      ))}
    </group>
  );
};

/** stones and dry grass tufts strewn over the ground near the range (instanced): texture the camera can read */
const Scatter: React.FC = () => {
  const rocks = useRef<THREE.InstancedMesh>(null);
  const tufts = useRef<THREE.InstancedMesh>(null);
  const N = 2600, M = 1800;
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const put = (im: THREE.InstancedMesh | null, n: number, seed: string, cols: string[], tall: boolean) => {
      if (!im) return;
      for (let i = 0; i < n; i++) {
        const x = -25 + random(`${seed}x${i}`) * (RANGE.plate + 45);
        const side = random(`${seed}s${i}`) > 0.5 ? 1 : -1;
        const zr = random(`${seed}z${i}`);
        const z = zr < 0.25 ? (zr / 0.25 - 0.5) * 7.6 : side * (4.2 + Math.pow((zr - 0.25) / 0.75, 1.6) * 40);
        const s = (tall ? 0.12 : 0.06) + random(`${seed}r${i}`) * (tall ? 0.22 : 0.16);
        o.position.set(x, tall ? s * 0.5 : s * 0.3, z);
        o.rotation.set(0, random(`${seed}a${i}`) * TAU, 0);
        o.scale.set(s * (tall ? 0.8 : 1.3), s * (tall ? 1.4 : 0.6), s);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
        im.setColorAt(i, c.set(cols[Math.floor(random(`${seed}c${i}`) * cols.length)]!));
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    };
    put(rocks.current, N, "sr", ["#8f877c", "#6f675e", "#a89c8a", "#5c554d"], false);
    put(tufts.current, M, "st", ["#8a8a46", "#a39a58", "#6c7438", "#b5a26a"], true);
  });
  return (
    <group>
      <instancedMesh ref={rocks} args={[undefined, undefined, N]} castShadow receiveShadow frustumCulled={false}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.95} flatShading />
      </instancedMesh>
      <instancedMesh ref={tufts} args={[undefined, undefined, M]} castShadow frustumCulled={false}>
        <coneGeometry args={[0.6, 1, 5]} />
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>
    </group>
  );
};

/** a red range flag on a pole: the range is live */
const RangeFlag: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 2.5, 0]} material={std("fpole", "#9a9ea4", 0.4, 0.7)} castShadow><cylinderGeometry args={[0.04, 0.05, 5, 8]} /></mesh>
    <mesh position={[0.45, 4.6, 0]} material={basic("#d42a1f")}><planeGeometry args={[0.9, 0.6]} /></mesh>
  </group>
);

/** what stands around a firing point and a target: sandbag walls, a range-control tower, red flags, a target bunker */
const RangeDressing: React.FC = () => {
  const bag = std("rbag", "#a08e64", 0.95);
  const wall = (x0: number, z: number, n: number, rows: number, key: string) =>
    Array.from({ length: rows }, (_, r) => Array.from({ length: n - r }, (_, i) => (
      <RoundedBox key={`${key}${r}${i}`} args={[0.55, 0.24, 0.34]} radius={0.08} smoothness={2} position={[x0 + i * 0.57 + r * 0.28, 0.12 + r * 0.24, z]} rotation-y={(random(`${key}${r}${i}`) - 0.5) * 0.15} castShadow receiveShadow material={bag} />
    )));
  return (
    <group>
      {/* the firing point: a low wall on the far side and a tower behind */}
      {wall(-2.6, -1.4, 7, 2, "fpa")}
      <group position={[-7, 0, -6]}>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a! * 1.1, 2, b! * 1.1]} material={std("tleg", "#6b6f74", 0.5, 0.6)} castShadow><cylinderGeometry args={[0.08, 0.1, 4, 8]} /></mesh>)}
        <mesh position={[0, 4.6, 0]} material={std("tcab", "#d9cfb8", 0.8)} castShadow><BevelGeometry args={[3, 1.6, 3]} /></mesh>
        <mesh position={[0, 4.75, 1.51]} material={std("twin", "#2a3a48", 0.1, 0.3)}><planeGeometry args={[2.3, 0.6]} /></mesh>
        <mesh position={[0, 5.6, 0]} material={std("troof", "#8c3b2a", 0.7)} castShadow><BevelGeometry args={[3.5, 0.2, 3.5]} /></mesh>
      </group>
      <RangeFlag at={[-3.5, 0, -3]} />
      {/* the target end: a bunker wall beside the plate and a flag */}
      {wall(RANGE.plate - 9, -3.2, 8, 3, "tb")}
      <RangeFlag at={[RANGE.plate + 4, 0, -4.5]} />
    </group>
  );
};

// ---- the rifle and the soldier ----------------------------------------------------------------------------

/** a rifle on its bipod, muzzle toward +x at RANGE.muzzle: barrel with a flash hider, handguard, receiver with a
 * carry handle, a curved magazine, a stock; `recoil` 0..1 kicks it back */
export const Rifle: React.FC<{ recoil?: number }> = ({ recoil = 0 }) => {
  const black = std("gun", "#1f2124", 0.45, 0.6);
  const wood = std("gunwood", "#3a2a1e", 0.6, 0.1);
  const kick = -0.04 * Math.sin(clamp01(recoil) * Math.PI);
  const [mx, my] = RANGE.muzzle;
  return (
    <group position={[kick, 0, 0]}>
      <mesh position={[mx - 0.27, my, 0]} rotation-z={Math.PI / 2} material={black} castShadow><cylinderGeometry args={[0.011, 0.011, 0.55, 12]} /></mesh>
      <mesh position={[mx - 0.03, my, 0]} rotation-z={Math.PI / 2} material={black}><cylinderGeometry args={[0.016, 0.016, 0.07, 10]} /></mesh>
      <RoundedBox args={[0.3, 0.06, 0.055]} radius={0.015} position={[mx - 0.62, my - 0.005, 0]} material={wood} castShadow />
      <RoundedBox args={[0.3, 0.08, 0.06]} radius={0.012} position={[mx - 0.92, my - 0.01, 0]} material={black} castShadow />
      <mesh position={[mx - 0.92, my + 0.06, 0]} material={black}><BevelGeometry args={[0.18, 0.02, 0.02]} /></mesh>
      <mesh position={[mx - 0.86, my - 0.14, 0]} rotation-z={0.25} material={black} castShadow><BevelGeometry args={[0.05, 0.2, 0.035]} /></mesh>
      <mesh position={[mx - 1.04, my - 0.09, 0]} rotation-z={-0.2} material={wood}><BevelGeometry args={[0.035, 0.1, 0.03]} /></mesh>
      <RoundedBox args={[0.32, 0.09, 0.045]} radius={0.02} position={[mx - 1.22, my - 0.03, 0]} rotation-z={0.08} material={wood} castShadow />
      {/* bipod legs */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[mx - 0.42, my / 2, s * 0.06]} rotation-x={s * 0.25} material={black} castShadow><cylinderGeometry args={[0.006, 0.006, my, 8]} /></mesh>
      ))}
    </group>
  );
};

const Seg: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={va.clone().add(vb).multiplyScalar(0.5)} quaternion={qn} material={m} castShadow receiveShadow><capsuleGeometry args={[r, Math.max(0.001, d.length()), 6, 12]} /></mesh>;
};

/** a soldier lying behind the rifle (olive uniform, helmet), hands on it; `t` drives a slow breath, `recoil`
 * jolts the shoulder */
export const ProneSoldier: React.FC<{ t: number; recoil?: number }> = ({ t, recoil = 0 }) => {
  const olive = std("olive", "#56603a", 0.9);
  const oliveD = std("oliveD", "#454d2e", 0.9);
  const skin = std("skinr", "#8a5a3e", 0.6);
  const boot = std("bootr", "#1d1d1d", 0.7);
  const helmet = std("helm", "#4a5530", 0.7, 0.1);
  const b = Math.sin(t * 0.08) * 0.006;
  const k = -0.03 * Math.sin(clamp01(recoil) * Math.PI);
  const [mx, my] = RANGE.muzzle;
  const sh: V3 = [mx - 1.32 + k, my - 0.02 + b, -0.12];
  return (
    <group>
      {/* torso and hips lying along -x */}
      <mesh position={[mx - 1.62 + k, 0.17 + b, -0.1]} rotation-z={Math.PI / 2 - 0.08} scale={[1, 1, 0.8]} material={olive} castShadow><capsuleGeometry args={[0.17, 0.42, 8, 16]} /></mesh>
      <mesh position={[mx - 2.05, 0.13, -0.12]} rotation-z={Math.PI / 2} scale={[1, 1, 0.85]} material={oliveD} castShadow><capsuleGeometry args={[0.15, 0.2, 8, 14]} /></mesh>
      {/* legs spread behind */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Seg a={[mx - 2.2, 0.12, -0.12 + s * 0.09]} b={[mx - 2.65, 0.1, -0.12 + s * 0.22]} r={0.075} m={oliveD} />
          <Seg a={[mx - 2.65, 0.1, -0.12 + s * 0.22]} b={[mx - 3.1, 0.08, -0.12 + s * 0.32]} r={0.065} m={oliveD} />
          <RoundedBox args={[0.12, 0.14, 0.1]} radius={0.03} position={[mx - 3.2, 0.1, -0.12 + s * 0.34]} material={boot} castShadow />
        </group>
      ))}
      {/* arms to the rifle: right hand on the grip, left under the handguard */}
      <Seg a={sh} b={[mx - 1.02, 0.08, -0.05]} r={0.055} m={olive} />
      <Seg a={[mx - 1.02, 0.08, -0.05]} b={[mx - 0.88, my - 0.12, -0.03]} r={0.045} m={olive} />
      <mesh position={[mx - 0.88, my - 0.12, -0.03]} material={skin}><sphereGeometry args={[0.035, 10, 8]} /></mesh>
      <Seg a={[sh[0], sh[1], -0.3]} b={[mx - 0.75, 0.07, -0.15]} r={0.055} m={olive} />
      <Seg a={[mx - 0.75, 0.07, -0.15]} b={[mx - 0.6, my - 0.04, -0.03]} r={0.045} m={olive} />
      <mesh position={[mx - 0.6, my - 0.04, -0.03]} material={skin}><sphereGeometry args={[0.035, 10, 8]} /></mesh>
      {/* head down to the sight, under a helmet */}
      <mesh position={[mx - 1.22 + k, my + 0.07 + b, -0.04]} material={skin}><sphereGeometry args={[0.09, 16, 12]} /></mesh>
      <mesh position={[mx - 1.24 + k, my + 0.11 + b, -0.04]} scale={[1.15, 0.8, 1.05]} material={helmet} castShadow><sphereGeometry args={[0.12, 20, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
    </group>
  );
};

// ---- the chronograph and the plate ---------------------------------------------------------------------

/** a chronograph on a short tripod beside the muzzle (the bullet passes over its two sky screens) and a readout
 * whose text is a prop, lit on `k`; `blink` 0..1 flashes the screens as the bullet passes */
export const Chronograph: React.FC<{ at: V3; text: string; unit: string; k: number; blink?: number; hit?: number; readoutAt?: V3; readoutYaw?: number }> = ({ at, text, unit, k, blink = 0, hit = 0, readoutAt = [0.05, 0.62, 0.45], readoutYaw = -0.2 }) => {
  const tex = canvasTex(`chrono-${text}-${unit}`, 512, 256, (g) => {
    g.fillStyle = "#0b1a10"; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#6dff8a"; g.textAlign = "center"; g.textBaseline = "middle";
    let fs = 150;
    g.font = `bold ${fs}px "Courier New", monospace`;
    while (fs > 40 && g.measureText(text).width > 470) { fs -= 6; g.font = `bold ${fs}px "Courier New", monospace`; }
    g.fillText(text, 256, 108);
    g.font = "bold 46px Poppins, Arial, sans-serif";
    g.fillText(unit, 256, 214);
  });
  const s = 1 + 0.08 * Math.sin(clamp01(hit) * Math.PI);
  return (
    <group position={at}>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * TAU;
        return <mesh key={i} position={[Math.cos(a) * 0.12, 0.2, Math.sin(a) * 0.12]} rotation-z={Math.cos(a) * 0.3} rotation-x={-Math.sin(a) * 0.3} material={std("tri", "#2c2c2c", 0.5, 0.6)}><cylinderGeometry args={[0.01, 0.01, 0.42, 6]} /></mesh>;
      })}
      <mesh position={[0, 0.42, 0]} material={std("chbody", "#1d3a6e", 0.4, 0.2)} castShadow><BevelGeometry args={[0.5, 0.06, 0.14]} /></mesh>
      {[-0.2, 0.2].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.55, 0]} material={std("chrod", "#d8d8d8", 0.4, 0.5)}><cylinderGeometry args={[0.006, 0.006, 0.22, 6]} /></mesh>
          <mesh position={[x, 0.66, 0]} material={basic(blink > 0.1 ? "#fff6b0" : "#f2f2f2", 0.85)}><planeGeometry args={[0.16, 0.08]} /></mesh>
        </group>
      ))}
      {/* the readout on its own stand, turned to the camera */}
      <group position={readoutAt} rotation-y={readoutYaw} scale={s}>
        <mesh position={[0, -0.28, -0.02]} material={std("chpost", "#2c2c2c", 0.5, 0.6)}><cylinderGeometry args={[0.012, 0.012, 0.56, 6]} /></mesh>
        <mesh position={[0, 0, -0.02]} material={std("chbox", "#262a2e", 0.45, 0.4)} castShadow><BevelGeometry args={[0.6, 0.32, 0.05]} /></mesh>
        <mesh position={[0, 0, 0.012]}><planeGeometry args={[0.54, 0.27]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.25 + 0.75 * clamp01(k))} /></mesh>
      </group>
    </group>
  );
};

/** a round steel plate hung on two chains from a frame at `at` (the plate's centre); `hit` frames since it was
 * struck: it flashes, rings (shaking rings of air) and swings, a puff of dust and paint flies off */
export const SteelPlate: React.FC<{ at: V3; hit: number; r?: number; t: number }> = ({ at, hit, r = 0.6, t }) => {
  const struck = hit >= 0;
  const swing = struck ? 0.5 * Math.exp(-hit / 40) * Math.sin(hit * 0.28) : Math.sin(t * 0.05) * 0.01;
  const frame = std("pframe", "#3b3f44", 0.5, 0.6);
  const top = r + 0.6;
  return (
    <group position={at}>
      {[-1, 1].map((s) => <mesh key={s} position={[0, (top - at[1]) / 2 + 0.3, s * (r + 0.35)]} material={frame} castShadow><cylinderGeometry args={[0.05, 0.05, at[1] + top - 0.0, 8]} /></mesh>)}
      <mesh position={[0, top, 0]} rotation-x={Math.PI / 2} material={frame} castShadow><cylinderGeometry args={[0.05, 0.05, 2 * r + 0.8, 8]} /></mesh>
      <group position={[0, top, 0]} rotation-z={swing}>
        {[-1, 1].map((s) => <mesh key={s} position={[0, -(top) / 2 + r / 2 - 0.05, s * r * 0.5]} material={std("chain", "#8a8f96", 0.4, 0.8)}><cylinderGeometry args={[0.012, 0.012, top - r, 6]} /></mesh>)}
        <group position={[0, -top, 0]}>
          {/* painted white on both faces (lit a little from within so its shaded back still reads as the plate), a red
              ring on each face (QA v-20261216-72: from behind it read as a grey disc) */}
          <mesh rotation-z={Math.PI / 2} material={std("plate2", "#f1efe8", 0.5, 0.1, { emissive: "#ffffff", emissiveIntensity: 0.32 })} castShadow><cylinderGeometry args={[r, r, 0.03, 40]} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[0.017 * sd, 0, 0]} rotation-y={sd * Math.PI / 2} material={basic("#ff3b2a", 0.95)}><ringGeometry args={[r * 0.2, r * 0.3, 32]} /></mesh>)}
          {[-1, 1].map((sd) => <mesh key={`o${sd}`} position={[0.017 * sd, 0, 0]} rotation-y={sd * Math.PI / 2} material={basic("#ff3b2a", 0.95)}><ringGeometry args={[r * 0.82, r * 0.92, 40]} /></mesh>)}
          {struck && hit < 8 && <Glow at={[-0.05, 0, 0]} s={0.6 * (1 - hit / 8)} color="#fff4c0" />}
          {struck && hit < 50 && [0, 1, 2].map((i) => {
            const k = clamp01((hit - i * 7) / 30);
            if (k <= 0 || k >= 1) return null;
            return <mesh key={i} position={[-0.05, 0, 0]} rotation-y={Math.PI / 2} scale={1 + k * 2} material={basic("#ffffff", (1 - k) * 0.7)}><torusGeometry args={[r, 0.008, 6, 48]} /></mesh>;
          })}
          {struck && hit < 30 && Array.from({ length: 18 }, (_, i) => {
            const a = random(`pd${i}`) * TAU, sp = 0.03 + random(`ps${i}`) * 0.05;
            const d = hit * sp;
            return <mesh key={i} position={[-d * 0.8, Math.sin(a) * d - 0.002 * hit * hit * 0.1, Math.cos(a) * d]} scale={0.02 + 0.03 * (1 - hit / 30)} material={basic("#d8c4a4", 0.8 * (1 - hit / 30))}><sphereGeometry args={[1, 6, 4]} /></mesh>;
          })}
        </group>
      </group>
    </group>
  );
};

// ---- sound and the bullet ---------------------------------------------------------------------------------

/** the bang spreading from `at` as a dome of pressed air of radius `r`: a faint shell, a bright ring where it
 * meets the ground, and two inner ripples; `o` fades it; `red` tints it (the film's version). `glow` 0..1 makes it
 * readable from far off: a stronger shell with rings of latitude and a wide ground band; `wall` (metres) stands a
 * shimmering curtain of pressed air on its front down the lane (+x), `wallW` metres either side of it, with dust
 * kicked up along its foot; `t` (frames) makes the curtain and dust shimmer; `shell` scales the shell's haze (lower it
 * when the camera sits inside the dome) */
export const SoundDome: React.FC<{ at: V3; r: number; o?: number; red?: number; glow?: number; wall?: number; wallW?: number; t?: number; shell?: number }> = ({ at, r, o = 1, red = 0, glow = 0, wall = 0, wallW = 30, t = 0, shell = 1 }) => {
  if (r <= 0.02 || o <= 0.02) return null;
  const col = red > 0.5 ? "#ff7a5a" : "#bfe3ff";
  const g = clamp01(glow);
  const spread = Math.min(Math.PI / 2, wallW / Math.max(1, r));
  return (
    <group position={[at[0], 0.02, at[2]]} userData={{ noClip: true }}>
      <mesh scale={r} material={basic(col, (0.03 + 0.07 * g) * o * shell)}><sphereGeometry args={[1, 48, 24, 0, TAU, 0, Math.PI / 2]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} scale={r} material={basic(col, 0.75 * o)}><ringGeometry args={[0.985, 1, 96]} /></mesh>
      {[0.93, 0.86].map((k, i) => <mesh key={i} rotation-x={-Math.PI / 2} scale={r * k} material={basic(col, 0.3 * o)}><ringGeometry args={[0.99, 1, 96]} /></mesh>)}
      <mesh rotation-x={Math.PI / 2} scale={r * 0.995} material={basic(col, 0.35 * o)}><torusGeometry args={[1, 0.0035, 6, 96]} /></mesh>
      {g > 0 && (
        <group>
          <mesh rotation-x={-Math.PI / 2} scale={r} material={basic(col, 0.45 * g * o)}><ringGeometry args={[Math.max(0.5, 1 - Math.max(0.3, 0.035 * r) / r), 1, 128]} /></mesh>
          {[0.08, 0.2, 0.36, 0.56, 0.78].map((e, i) => {
            const a = e * Math.PI / 2;
            return <mesh key={i} position={[0, r * Math.sin(a), 0]} rotation-x={Math.PI / 2} scale={r * Math.cos(a)} material={basic(col, (0.5 - i * 0.07) * g * o)}><torusGeometry args={[1, 0.004 / Math.max(0.2, Math.cos(a)), 6, 128]} /></mesh>;
          })}
        </group>
      )}
      {wall > 0 && (
        <group>
          {[1, 0.97].map((k, i) => (
            <mesh key={i} scale={[r * k, wall * (1 + 0.06 * Math.sin(t * 0.4 + i)), r * k]} position={[0, wall * 0.5 * (1 + 0.06 * Math.sin(t * 0.4 + i)), 0]}>
              <cylinderGeometry args={[1, 1, 1, 64, 1, true, Math.PI / 2 - spread, 2 * spread]} />
              <meshBasicMaterial map={curtainTex()} color={red > 0.5 ? "#ff9a7a" : "#eaf6ff"} transparent opacity={(i ? 0.45 : 0.9) * o} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          ))}
          {Array.from({ length: 70 }, (_, i) => {
            const a = (random(`sdd${i}`) * 2 - 1) * spread;
            const back = random(`sdb${i}`) * Math.max(0.6, 0.02 * r);
            const h = (0.15 + random(`sdh${i}`) * 0.6) * Math.min(wall, 2 + 0.012 * r) * (0.8 + 0.2 * Math.sin(t * 0.2 + i));
            const sz = (0.12 + random(`sds${i}`) * 0.25) * Math.min(3, 0.4 + 0.01 * r);
            return <mesh key={i} position={[(r - back) * Math.cos(a), h * 0.6, (r - back) * Math.sin(a)]} scale={[sz * 1.6, sz * 0.8, sz * 1.6]} material={basic("#e2cba4", 0.45 * o * (1 - back / Math.max(0.6, 0.02 * r) * 0.6))}><sphereGeometry args={[1, 8, 6]} /></mesh>;
          })}
        </group>
      )}
    </group>
  );
};

/** a vertical glow that is bright at its foot and fades upward, in bands (the curtain of a wavefront) */
function curtainTex(): THREE.CanvasTexture {
  return canvasTex("r-curtain", 64, 256, (g) => {
    const gr = g.createLinearGradient(0, 256, 0, 0);
    gr.addColorStop(0, "rgba(255,255,255,0.95)");
    gr.addColorStop(0.25, "rgba(255,255,255,0.5)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    g.globalAlpha = 0.35; g.fillStyle = "#ffffff";
    for (let y = 30; y < 256; y += 46) g.fillRect(0, 256 - y, 64, 3);
  });
}

/** the shock cone a supersonic bullet drags behind its nose at `nose` (travelling +x): a pale cone of pressed
 * air opening backward, with rings sliding down it; `len` its length, `o` its opacity, `t` frames */
export const ShockCone: React.FC<{ nose: V3; len: number; o?: number; t: number; half?: number; hit?: number }> = ({ nose, len, o = 1, t, half = 0.42, hit = 0 }) => {
  if (len <= 0.01 || o <= 0.02) return null;
  const r = Math.tan(half) * len * (1 + 0.12 * Math.sin(clamp01(hit) * Math.PI));
  return (
    <group position={nose} userData={{ noClip: true }}>
      <mesh position={[-len / 2, 0, 0]} rotation-z={-Math.PI / 2} material={basic("#e8f6ff", 0.12 * o)}><coneGeometry args={[r, len, 48, 1, true]} /></mesh>
      {Array.from({ length: 5 }, (_, i) => {
        const u = ((i / 5 + t * 0.03) % 1);
        return <mesh key={i} position={[-u * len, 0, 0]} rotation-y={Math.PI / 2} material={basic("#ffffff", (1 - u) * 0.7 * o)}><torusGeometry args={[r * u + 0.001, 0.003 * len, 6, 48]} /></mesh>;
      })}
    </group>
  );
};

/** fine motes of air hanging in the light around a bullet's flight line (+x), fixed in the world as the bullet passes
 * (`tip` its nose's x, `y` the line's height); those the nose has passed are shoved out to the shock cone (`half` its
 * half-angle), more so as `cone` 0..1 grows */
export const AirMotes: React.FC<{ tip: number; y: number; cone: number; half?: number; n?: number }> = ({ tip, y, cone, half = 0.42, n = 160 }) => {
  const m = basic("#fff8e8", 0.75);
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const span = 6;
        const x = tip + 2.2 - (((tip + random(`mx${i}`) * span) % span) + span) % span;
        const a = random(`ma${i}`) * TAU;
        const r0 = 0.03 + Math.pow(random(`mr${i}`), 0.7) * 0.75;
        const d = tip - x;
        const edge = Math.tan(half) * d;
        const shove = d > 0 && r0 < edge + 0.05 ? (edge + 0.03 - r0) * (1 - Math.exp(-d / 0.12)) * (0.4 + 0.6 * clamp01(cone)) : 0;
        const r = r0 + Math.max(0, shove);
        const s = 0.004 + random(`ms${i}`) * 0.006;
        return <mesh key={i} position={[x, y + Math.sin(a) * r, Math.cos(a) * r]} scale={shove > 0.01 ? s * 1.5 : s} material={m}><sphereGeometry args={[1, 6, 4]} /></mesh>;
      })}
    </group>
  );
};

/** a bullet's bright streak at `at` travelling +x (for wide shots where the bullet itself is too small) */
export const Streak: React.FC<{ at: V3; len: number; s?: number; far?: boolean }> = ({ at, len, s = 0.25, far = false }) => (
  <group userData={{ noClip: true }}>
    <Glow at={at} s={s} color="#ffe2a0" far={far} />
    {Array.from({ length: 10 }, (_, i) => {
      const u = (i + 0.5) / 10;
      return <Glow key={i} at={[at[0] - len * u, at[1], at[2]]} s={s * 0.7 * (1 - u)} color="#ffb060" o={0.8 * (1 - u)} far={far} />;
    })}
  </group>
);

/** a smoke puff from the muzzle, curling and spreading for `k` frames since the shot */
export const MuzzleSmoke: React.FC<{ at: V3; k: number }> = ({ at, k }) => {
  if (k < 0 || k > 120) return null;
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = random(`ms${i}`) * TAU;
        const d = (0.05 + 0.25 * random(`md${i}`)) * Math.sqrt(k / 10);
        const s = 0.04 + 0.02 * k * (0.5 + random(`mz${i}`));
        return <mesh key={i} position={[at[0] + d * 1.4 + k * 0.004, at[1] + Math.sin(a) * d * 0.5 + k * 0.003, at[2] + Math.cos(a) * d]} scale={Math.min(0.14, s * 0.4)} material={basic("#e8e2d8", Math.max(0, 0.25 * (1 - k / 120)))}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

export default {};
