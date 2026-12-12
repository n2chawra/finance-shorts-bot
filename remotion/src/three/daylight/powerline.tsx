// A town street's power line and why it hangs loose (first made for v-20261212-72): a small-town street (tarmac,
// footpath, shop fronts with awnings, a parked scooter, a street light that turns on at night); two concrete poles
// with crossarms and white pin insulators that lean in on `lean`; three wires strung between them whose curve
// follows `sag` (metres at mid-span; 0 is dead straight) and whose colour reddens with `strain`; red or green strain
// arrows running along a wire into the pole tops; a wire that breaks at its right insulator and falls to the road
// (`fall`) with sparks; sparrows that hop along a wire and fly off; the conductor cut open (aluminium strands round a
// steel core, the outer layer peeling back on `peel`, frost on `frost`, the bundle drawing in on `shrink`); a test
// stand with a wire between two clamps, a tension dial (a needle on `k`, a red break mark at the end, a green band
// whose end is a prop) and an open rule book whose page turns and takes a stamp; a vegetable cart and a passer-by.
// Units: metres, y up, the street along x, the camera side +z. Pure functions of their props; no figure typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** a winter morning: low sun from the east (left), soft haze */
export const WINTER_SUN: V3 = [-14, 7, 10];
/** a summer afternoon: the sun high and hard */
export const SUMMER_SUN: V3 = [-4, 20, 6];
export const TOWN_FOG = { near: 25, far: 90 };
export const TOWN_FOG_COLOR = "#d9dfe2";

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.05, emissive?: string, glow = 0): THREE.Material {
  const g = q(glow, 10);
  const k = `pl${key}|${color}|${rough}|${metal}|${emissive ?? ""}|${g}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = g * 2.2; }
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `plb${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1 || additive, opacity: o, depthWrite: o >= 1 && !additive,
    side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  matCache.set(k, m);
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
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  if (texCache.size > 300) texCache.clear();
  texCache.set(key, t);
  return t;
}
function fitFont(g: CanvasRenderingContext2D, text: string, max: number, size: number, min = 24): void {
  let s = size;
  g.font = `bold ${s}px Poppins, Arial, sans-serif`;
  while (s > min && g.measureText(text).width > max) { s -= 4; g.font = `bold ${s}px Poppins, Arial, sans-serif`; }
}

// ---- the layout ------------------------------------------------------------------------------------------

export const PL = {
  poleX: [-3.2, 3.2] as [number, number],
  poleZ: -1.2,
  armY: 7.0,
  /** the three wires' offsets along z on the crossarm */
  wires: [-0.55, 0, 0.55] as number[],
  insY: 7.22,
};
/** the top of the insulator for wire i on the left (0) or right (1) pole, with the pole's lean */
export function insulator(side: 0 | 1, i: number, lean = 0): V3 {
  const x = PL.poleX[side];
  const dir = side === 0 ? 1 : -1;
  const a = lean * 0.08 * dir;
  return [x + Math.sin(a) * PL.insY, Math.cos(a) * PL.insY, PL.poleZ + PL.wires[i]!];
}
/** a point on the wire from a to b at u 0..1 hanging with mid-span sag `sag` */
export function wirePoint(a: V3, b: V3, u: number, sag: number): V3 {
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * sag * u * (1 - u), a[2] + (b[2] - a[2]) * u];
}

// ---- the street ------------------------------------------------------------------------------------------

/** a small-town street: tarmac with a worn centre line, footpaths, a row of shop fronts with awnings and signboards,
 * a parked scooter and a street light (`lamp` 0..1 turns it on) */
export const TownStreet: React.FC<{ lamp?: number; night?: number }> = ({ lamp = 0, night = 0 }) => {
  const tar = useMemo(() => canvasTex("pl-tar", 512, 512, (g) => {
    g.fillStyle = "#4b4d50"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) { const v = 60 + Math.floor(random(`t${i}`) * 40); g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(random(`tx${i}`) * 512, random(`ty${i}`) * 512, 3, 3); }
  }, [8, 3]), []);
  const tarMat = useMemo(() => new THREE.MeshStandardMaterial({ map: tar, roughness: 0.85 }), [tar]);
  const shops = ["#c0563a", "#3f7f9c", "#d6a33a", "#6c8f4a", "#9b5c8f", "#c97d3a"];
  const glow = glowTexture();
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 3]} receiveShadow material={tarMat}><planeGeometry args={[40, 8]} /></mesh>
      {[-6, -2, 2, 6, 10, -10].map((x) => <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.005, 3]} material={basic("#e8e2c8", 0.7)}><planeGeometry args={[1.8, 0.12]} /></mesh>)}
      <mesh position={[0, 0.08, -0.6]} receiveShadow material={mat("footpath", "#a8a296", 0.85)}><BevelGeometry args={[40, 0.16, 2.4]} /></mesh>
      {shops.map((c, i) => {
        const x = -12 + i * 4.4;
        return (
          <group key={i} position={[x, 0, -2.8]}>
            <mesh position={[0, 2.2, 0]} castShadow receiveShadow material={mat(`shopw${i % 2}`, i % 2 ? "#e9dfc8" : "#dccdb0", 0.9)}><BevelGeometry args={[4.2, 4.4, 1.8]} /></mesh>
            <mesh position={[0, 1.1, 0.91]} material={mat("shopin", "#3a3530", 0.8)}><planeGeometry args={[3.2, 2.0]} /></mesh>
            <mesh position={[0, 2.35, 1.15]} rotation-x={0.35} castShadow material={mat(`awn${i}`, c, 0.8)}><BevelGeometry args={[3.6, 0.05, 0.9]} /></mesh>
            <mesh position={[0, 3.2, 0.92]} material={mat(`sign${i}`, shops[(i + 2) % shops.length]!, 0.6)}><BevelGeometry args={[3.4, 0.6, 0.05]} /></mesh>
            {night > 0.3 && <mesh position={[0, 1.1, 0.92]} material={basic("#ffcf7a", 0.5 * night)}><planeGeometry args={[3.0, 1.8]} /></mesh>}
          </group>
        );
      })}
      {/* the parked scooter */}
      <group position={[1.2, 0, 0.5]} rotation-y={0.2}>
        <RoundedBox args={[1.2, 0.35, 0.36]} radius={0.12} position={[0, 0.45, 0]} castShadow material={mat("scoot", "#2f6fb3", 0.35, 0.2)} />
        <RoundedBox args={[0.5, 0.12, 0.32]} radius={0.05} position={[-0.15, 0.7, 0]} castShadow material={mat("seat", "#1c1c1c", 0.6)} />
        <mesh position={[0.55, 0.85, 0]} rotation-z={-0.3} material={mat("stem", "#2a2a2a", 0.4, 0.6)}><cylinderGeometry args={[0.03, 0.03, 0.6, 8]} /></mesh>
        {[-0.45, 0.5].map((x) => <mesh key={x} position={[x, 0.2, 0]} rotation-x={Math.PI / 2} castShadow material={mat("tyre", "#141414", 0.8)}><torusGeometry args={[0.15, 0.06, 10, 20]} /></mesh>)}
      </group>
      {/* the street light on the far pole side */}
      <group position={[-7, 0, -1.2]}>
        <mesh position={[0, 3, 0]} castShadow material={mat("lpole", "#6f7377", 0.5, 0.6)}><cylinderGeometry args={[0.06, 0.08, 6, 10]} /></mesh>
        <mesh position={[0.5, 5.9, 0.3]} material={mat("lhead", "#3a3d40", 0.4, 0.5)}><BevelGeometry args={[0.7, 0.12, 0.3]} /></mesh>
        {lamp > 0.05 && <pointLight position={[0.6, 5.7, 0.6]} intensity={30 * lamp} distance={16} decay={1.4} color="#ffc977" castShadow />}
        {lamp > 0.05 && <sprite position={[0.6, 5.8, 0.5]} scale={[2.2 * lamp, 2.2 * lamp, 1]}><spriteMaterial map={glow} color="#ffc977" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>}
      </group>
    </group>
  );
};

// ---- poles and wires --------------------------------------------------------------------------------------

/** a tapered concrete pole at x on the pole line, with a steel crossarm and three white pin insulators; `lean`
 * 0..1 tips its top toward the other pole (side 0 leans +x, side 1 leans -x); `creak` shakes it a little */
export const ConcretePole: React.FC<{ side: 0 | 1; lean?: number; creak?: number }> = ({ side, lean = 0, creak = 0 }) => {
  const x = PL.poleX[side];
  const dir = side === 0 ? 1 : -1;
  const a = lean * 0.08 * dir + creak * 0.006;
  const conc = mat("conc", "#b9b6ae", 0.85);
  const steel = mat("arm", "#5c6166", 0.45, 0.7);
  const porcelain = mat("ins", "#f4f2ec", 0.25, 0.05);
  return (
    <group position={[x, 0, PL.poleZ]} rotation-z={-a}>
      <mesh position={[0, PL.insY / 2 - 0.1, 0]} castShadow receiveShadow material={conc}><cylinderGeometry args={[0.09, 0.15, PL.insY + 0.2, 12]} /></mesh>
      <mesh position={[0, PL.armY, 0]} castShadow material={steel}><BevelGeometry args={[0.1, 0.1, 1.5]} /></mesh>
      {[-0.35, 0.35].map((z) => <mesh key={z} position={[0, PL.armY - 0.3, z * 0.6]} rotation-x={z > 0 ? -0.8 : 0.8} material={steel}><BevelGeometry args={[0.04, 0.7, 0.04]} /></mesh>)}
      {PL.wires.map((z) => (
        <group key={z} position={[0, PL.armY + 0.05, z]}>
          <mesh position={[0, 0.04, 0]} material={steel}><cylinderGeometry args={[0.012, 0.012, 0.08, 6]} /></mesh>
          {[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.08 + k * 0.045, 0]} castShadow material={porcelain}><cylinderGeometry args={[0.035 - k * 0.006, 0.05 - k * 0.006, 0.04, 16]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

/** one wire from a to b with mid-span sag; `strain` 0..1 reddens it, `ice` frosts it */
export const Wire: React.FC<{ a: V3; b: V3; sag: number; strain?: number; ice?: number; r?: number }> = ({ a, b, sag, strain = 0, ice = 0, r = 0.018 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) pts.push(new THREE.Vector3(...wirePoint(a, b, i / 40, sag)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 8, false);
  }, [a[0], a[1], a[2], b[0], b[1], b[2], Math.round(sag * 200) / 200, r]);
  const col = ice > 0.4 ? "#c9d6de" : "#3a3c3f";
  return <mesh geometry={geo} castShadow material={mat("wire", col, 0.4, 0.75, "#ff2a1a", strain)} />;
};

/** the three wires between the poles */
export const Span: React.FC<{ sag: number; lean?: number; strain?: number; ice?: number; skip?: number[] }> = ({ sag, lean = 0, strain = 0, ice = 0, skip = [] }) => (
  <group>
    {PL.wires.map((_, i) => (skip.includes(i) ? null : <Wire key={i} a={insulator(0, i, lean)} b={insulator(1, i, lean)} sag={sag} strain={strain} ice={ice} />))}
  </group>
);

/** arrows along the wire from mid-span toward both insulators: red (strain) or green (safe), `k` 0..1 how far they've run, `size` their thickness */
export const StrainArrows: React.FC<{ i?: number; sag: number; lean?: number; k: number; color?: string; size?: number }> = ({ i = 2, sag, lean = 0, k, color = "#ff3a2a", size = 1 }) => {
  if (k <= 0.01) return null;
  const a = insulator(0, i, lean), b = insulator(1, i, lean);
  const out: React.ReactNode[] = [];
  for (const side of [0, 1]) {
    for (let n = 0; n < 3; n++) {
      const u0 = 0.5 + (side ? 1 : -1) * (0.08 + n * 0.13 + 0.2 * k);
      const u = Math.min(0.97, Math.max(0.03, u0));
      const p = wirePoint(a, b, u, sag);
      out.push(
        <group key={`${side}${n}`} position={[p[0], p[1] + 0.25, p[2] + 0.3]} rotation-z={side ? -Math.PI / 2 : Math.PI / 2} scale={size}>
          <mesh material={basic(color, clamp01(k * 1.5))}><coneGeometry args={[0.13, 0.32, 3]} /></mesh>
          <mesh position={[0, -0.25, 0]} material={basic(color, clamp01(k * 1.5))}><cylinderGeometry args={[0.04, 0.04, 0.3, 6]} /></mesh>
        </group>,
      );
    }
  }
  return <group>{out}</group>;
};

/** a burst of sparks at `at`, `age` frames since it began (gone after ~30) */
export const Sparks: React.FC<{ at: V3; age: number; n?: number; color?: string; seed?: string }> = ({ at, age, n = 14, color = "#9fd4ff", seed = "sp" }) => {
  const glow = glowTexture();
  if (age < 0 || age > 34) return null;
  const k = age / 34;
  return (
    <group position={at}>
      <sprite scale={[1.4 * (1 - k), 1.4 * (1 - k), 1]}><spriteMaterial map={glow} color={color} transparent opacity={1 - k} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      {Array.from({ length: n }, (_, j) => {
        const a = random(`${seed}a${j}`) * TAU, v = 0.04 + random(`${seed}v${j}`) * 0.05, up = random(`${seed}u${j}`) * 0.06;
        const t = age;
        return <mesh key={j} position={[Math.cos(a) * v * t, up * t - 0.0025 * t * t, Math.sin(a) * v * t * 0.5]} material={basic(j % 3 ? "#ffd58a" : color, 1 - k)}><sphereGeometry args={[0.03, 6, 6]} /></mesh>;
      })}
    </group>
  );
};

/** a sparrow at `at` facing +x: body, head, beak, tail, wings that flap on `flap` (0 folded, 1 open, moving on t) */
export const Sparrow: React.FC<{ at: V3; flap?: number; t?: number; s?: number; yaw?: number }> = ({ at, flap = 0, t = 0, s = 1, yaw = 0 }) => {
  const brown = mat("spb", "#8a5a34", 0.8);
  const light = mat("spl", "#d9c3a0", 0.8);
  const w = flap * (0.5 + 0.5 * Math.sin(t * 1.6));
  return (
    <group position={at} rotation-y={yaw} scale={s * 0.12}>
      <mesh position={[0, 0.45, 0]} scale={[1.3, 0.9, 0.85]} castShadow material={light}><sphereGeometry args={[0.4, 14, 10]} /></mesh>
      <mesh position={[0, 0.6, 0]} scale={[1.3, 0.7, 0.86]} material={brown}><sphereGeometry args={[0.4, 14, 10]} /></mesh>
      <mesh position={[0.42, 0.85, 0]} castShadow material={brown}><sphereGeometry args={[0.24, 12, 10]} /></mesh>
      <mesh position={[0.66, 0.83, 0]} rotation-z={-Math.PI / 2} material={mat("beak", "#3a2a1a", 0.5)}><coneGeometry args={[0.06, 0.16, 8]} /></mesh>
      <mesh position={[0.52, 0.9, 0.17]} material={basic("#111")}><sphereGeometry args={[0.035, 6, 6]} /></mesh>
      <mesh position={[0.52, 0.9, -0.17]} material={basic("#111")}><sphereGeometry args={[0.035, 6, 6]} /></mesh>
      <mesh position={[-0.6, 0.55, 0]} rotation-z={0.4} material={brown}><BevelGeometry args={[0.5, 0.06, 0.24]} /></mesh>
      {[1, -1].map((sd) => (
        <group key={sd} position={[0, 0.62, sd * 0.3]} rotation-x={sd * (0.2 + w * 1.3)}>
          <mesh position={[-0.05, 0, sd * 0.25]} material={brown}><BevelGeometry args={[0.55, 0.05, 0.5]} /></mesh>
        </group>
      ))}
      {[0.08, -0.08].map((z) => <mesh key={z} position={[0.05, 0.05, z]} material={mat("leg", "#6a4a2a", 0.6)}><cylinderGeometry args={[0.02, 0.02, 0.3, 4]} /></mesh>)}
    </group>
  );
};

// ---- inside the wire ---------------------------------------------------------------------------------------

/** the conductor cut open along x (about 1.6 m shown, its cut end at +x): a steel core of 7 strands and 12
 * aluminium strands laid round it; `peel` 0..1 lifts the outer layer back from the cut end, `frost` 0..1 whitens it
 * and grows ice specks, `shrink` 0..1 draws the bundle in and pulls the cut end back */
export const Conductor: React.FC<{ peel?: number; frost?: number; shrink?: number; glint?: number; steelCore?: boolean }> = ({ peel = 0, frost = 0, shrink = 0, glint = 0, steelCore = false }) => {
  const L = 1.6, R = 0.09;
  const strand = (r: number, n: number, rad: number, lay: number, phase = 0) => {
    const out: THREE.TubeGeometry[] = [];
    for (let j = 0; j < n; j++) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 50; i++) {
        const x = -L / 2 + (L * i) / 50;
        const a = phase + (j / n) * TAU + (x / lay) * TAU;
        pts.push(new THREE.Vector3(x, Math.cos(a) * r, Math.sin(a) * r));
      }
      out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, rad, 8, false));
    }
    return out;
  };
  const geos = useMemo(() => ({
    core: [new THREE.CylinderGeometry(R * 0.2, R * 0.2, L, 12).rotateZ(Math.PI / 2), ...strand(R * 0.4, 6, R * 0.2, 0.9)],
    outer: strand(R * 0.8, 12, R * 0.2, -1.1, 0.2),
  }), []);
  const alu = mat("calu", frost > 0.5 ? "#e6eef2" : "#c8ccd0", 0.3 - 0.1 * glint, 0.85, "#ffffff", glint * 0.15);
  const steel = steelCore ? mat("csteel", "#8f969c", 0.35, 0.9) : alu;
  const sx = 1 - 0.07 * shrink;
  const specks = Math.round(60 * clamp01(frost));
  return (
    <group scale={[sx, 1 - 0.04 * shrink, 1 - 0.04 * shrink]} position={[-0.06 * shrink, 0, 0]}>
      {geos.core.map((g, i) => <mesh key={`c${i}`} geometry={g} castShadow material={steel} />)}
      {geos.outer.map((g, i) => (
        // each outer strand lifts away from the cut end as the layer peels
        <group key={`o${i}`} position={[0, 0, 0]} rotation-x={0}>
          <group position={[L / 2, 0, 0]} rotation-z={0} scale={[1, 1 + peel * 0.9, 1 + peel * 0.9]}>
            <mesh geometry={g} position={[-L / 2, 0, 0]} castShadow material={alu} visible={!(peel > 0.98 && i % 2)} />
          </group>
        </group>
      ))}
      {Array.from({ length: specks }, (_, j) => {
        const x = -L / 2 + random(`fx${j}`) * L, a = random(`fa${j}`) * TAU, r = R * (1 + 0.85 * peel) * 1.02;
        return <mesh key={j} position={[x, Math.cos(a) * r, Math.sin(a) * r]} material={basic("#f4fbff", 0.9)}><sphereGeometry args={[0.006 + random(`fs${j}`) * 0.006, 6, 6]} /></mesh>;
      })}
    </group>
  );
};

// ---- the test stand -----------------------------------------------------------------------------------------

/** the tension dial: an arc with a green band from its start to `band` 0..1, a red break mark at the end, a needle at
 * `k` 0..1 of the way, and `fig` painted under the band by `figK` */
function dialTex(k: number, band: number, fig: string, figK: number, flash: number): THREE.CanvasTexture {
  k = q(k, 40);   // draw exactly what the cache key names (a parallel render reuses it)
  band = q(band, 40);   // draw exactly what the cache key names (a parallel render reuses it)
  figK = q(figK, 6);   // draw exactly what the cache key names (a parallel render reuses it)
  flash = q(flash, 4);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`pl-dial-${q(k, 40)}-${q(band, 40)}-${fig}-${q(figK, 6)}-${q(flash, 4)}`, 640, 640, (g) => {
    g.fillStyle = "#f6f3ea"; g.beginPath(); g.arc(320, 320, 310, 0, TAU); g.fill();
    g.strokeStyle = "#2a2d31"; g.lineWidth = 16; g.beginPath(); g.arc(320, 320, 302, 0, TAU); g.stroke();
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
    const ang = (u: number) => a0 + (a1 - a0) * u;
    g.lineWidth = 48;
    g.strokeStyle = "#d9d4c6"; g.beginPath(); g.arc(320, 320, 230, a0, a1); g.stroke();
    g.strokeStyle = "#2fae5a"; g.beginPath(); g.arc(320, 320, 230, a0, ang(band)); g.stroke();
    g.strokeStyle = flash > 0.5 ? "#ff2a2a" : "#c62f3a"; g.beginPath(); g.arc(320, 320, 230, ang(0.95), a1); g.stroke();
    g.strokeStyle = "#2a2d31"; g.lineWidth = 6;
    for (let i = 0; i <= 20; i++) { const a = ang(i / 20); g.beginPath(); g.moveTo(320 + Math.cos(a) * 180, 320 + Math.sin(a) * 180); g.lineTo(320 + Math.cos(a) * (i % 5 ? 196 : 206), 320 + Math.sin(a) * (i % 5 ? 196 : 206)); g.stroke(); }
    if (figK > 0.05 && fig) {
      g.globalAlpha = clamp01(figK * 1.4);
      g.fillStyle = "#1f8a46"; g.textAlign = "center"; fitFont(g, fig, 300, 120, 60); g.fillText(fig, 320, 470);
      g.globalAlpha = 1;
    }
    const a = ang(clamp01(k));
    g.strokeStyle = "#c62f3a"; g.lineWidth = 14; g.lineCap = "round";
    g.beginPath(); g.moveTo(320, 320); g.lineTo(320 + Math.cos(a) * 250, 320 + Math.sin(a) * 250); g.stroke();
    g.fillStyle = "#2a2d31"; g.beginPath(); g.arc(320, 320, 30, 0, TAU); g.fill();
  });
}

function bookTex(page: number, stamp: number): THREE.CanvasTexture {
  page = q(page, 2);   // draw exactly what the cache key names (a parallel render reuses it)
  stamp = q(stamp, 4);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`pl-book-${q(page, 2)}-${q(stamp, 4)}`, 512, 360, (g) => {
    g.fillStyle = "#fbf7ea"; g.fillRect(0, 0, 512, 360);
    g.fillStyle = "#d9d2bd"; g.fillRect(253, 0, 6, 360);
    g.fillStyle = "#1f3354"; g.textAlign = "left"; fitFont(g, page > 0.5 ? "SAFETY RULES" : "REGULATIONS", 210, 30); g.fillText(page > 0.5 ? "SAFETY RULES" : "REGULATIONS", 24, 50);
    g.fillStyle = "#9aa0a8";
    for (let i = 0; i < 9; i++) { g.fillRect(24, 80 + i * 28, 200 - (i % 3) * 30, 8); g.fillRect(280, 40 + i * 32, 200 - (i % 4) * 25, 8); }
    if (page > 0.5) {
      g.strokeStyle = "#2fae5a"; g.lineWidth = 6; g.strokeRect(272, 150, 220, 70);
      g.fillStyle = "#1f3354"; fitFont(g, "CONDUCTOR TENSION", 200, 22); g.fillText("CONDUCTOR TENSION", 282, 192);
    }
    if (stamp > 0.2) {
      g.save(); g.translate(130, 290); g.rotate(-0.2); g.globalAlpha = Math.min(1, stamp);
      g.strokeStyle = "#c62f3a"; g.lineWidth = 6; g.strokeRect(-90, -30, 180, 60);
      g.fillStyle = "#c62f3a"; g.textAlign = "center"; fitFont(g, "LAW", 150, 40); g.fillText("LAW", 0, 14);
      g.restore();
    }
  });
}

export const STAND = { dial: [0.55, 1.35, 0.12] as V3, wireY: 1.0, book: [-0.55, 0.92, 0.35] as V3 };

/** a supply-yard test stand at the origin: a steel bench, two clamps holding a short wire at STAND.wireY that
 * straightens with `k`, a tension dial on a post (needle `k`, band end `band`, `fig` painted by `figK`, the break mark
 * flashing on `flash`), a drum of conductor, and an open rule book on a stool whose page turns on `page` and takes a
 * stamp on `stamp`; a substation fence behind */
export const TestStand: React.FC<{ k: number; band: number; fig?: string; figK?: number; flash?: number; page?: number; stamp?: number }> = ({ k, band, fig = "", figK = 0, flash = 0, page = 0, stamp = 0 }) => {
  const dtex = useMemo(() => dialTex(k, band, fig, figK, flash), [k, band, fig, figK, flash]);
  const btex = useMemo(() => bookTex(page, stamp), [page, stamp]);
  const steel = mat("bench", "#5f6870", 0.45, 0.7);
  const a: V3 = [-0.75, STAND.wireY, 0], b: V3 = [0.25, STAND.wireY, 0];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("yard", "#9a9384", 0.9)}><planeGeometry args={[14, 10]} /></mesh>
      {/* the fence and a transformer behind */}
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-4 + i * 0.75, 1.1, -2.2]} material={steel}><cylinderGeometry args={[0.03, 0.03, 2.2, 6]} /></mesh>)}
      <mesh position={[0, 1.1, -2.2]} material={basic("#7d858c", 0.35)}><planeGeometry args={[8.5, 2.1]} /></mesh>
      <mesh position={[1.8, 1.0, -3.2]} castShadow material={mat("trafo", "#6f8a6a", 0.6, 0.3)}><BevelGeometry args={[1.4, 2.0, 1.0]} /></mesh>
      {/* bench and clamps */}
      <mesh position={[-0.25, 0.85, 0]} castShadow receiveShadow material={steel}><BevelGeometry args={[1.5, 0.06, 0.5]} /></mesh>
      {[-0.95, 0.45].map((x) => <mesh key={x} position={[x, 0.42, 0]} material={steel}><BevelGeometry args={[0.06, 0.84, 0.45]} /></mesh>)}
      {[a, b].map((p, i) => <mesh key={i} position={[p[0] + (i ? 0.05 : -0.05), STAND.wireY - 0.05, 0]} castShadow material={mat("clamp", "#c9a032", 0.4, 0.6)}><BevelGeometry args={[0.1, 0.2, 0.14]} /></mesh>)}
      <Wire a={a} b={b} sag={0.12 * (1 - clamp01(k * 1.2))} strain={flash * 0.8} r={0.016} />
      {/* the dial on its post */}
      <mesh position={[STAND.dial[0], 0.65, STAND.dial[2] - 0.05]} material={steel}><cylinderGeometry args={[0.03, 0.03, 1.3, 8]} /></mesh>
      <group position={STAND.dial}>
        <mesh position={[0, 0, -0.03]} rotation-x={Math.PI / 2} castShadow material={mat("dialcase", "#30353a", 0.4, 0.6)}><cylinderGeometry args={[0.27, 0.27, 0.05, 40]} /></mesh>
        <mesh position={[0, 0, 0.006]}><circleGeometry args={[0.25, 48]} /><meshBasicMaterial map={dtex} toneMapped={false} /></mesh>
      </group>
      {/* the drum of conductor */}
      <group position={[-1.7, 0.55, -0.6]} rotation-x={Math.PI / 2}>
        <mesh castShadow material={mat("drum", "#8a5a34", 0.8)}><cylinderGeometry args={[0.55, 0.55, 0.08, 24]} /></mesh>
        <mesh position={[0, 0.45, 0]} castShadow material={mat("drum", "#8a5a34", 0.8)}><cylinderGeometry args={[0.55, 0.55, 0.08, 24]} /></mesh>
        <mesh position={[0, 0.22, 0]} castShadow material={mat("coil", "#aab0b6", 0.35, 0.85)}><cylinderGeometry args={[0.42, 0.42, 0.38, 24]} /></mesh>
      </group>
      {/* the rule book on a stool */}
      <mesh position={[STAND.book[0], 0.44, STAND.book[2]]} castShadow material={mat("stool", "#6b4a2e", 0.7)}><cylinderGeometry args={[0.22, 0.2, 0.88, 16]} /></mesh>
      <group position={STAND.book} rotation-x={-1.1}>
        <mesh position={[0, 0, -0.01]} castShadow material={mat("cover", "#24406b", 0.6)}><BevelGeometry args={[0.44, 0.31, 0.02]} /></mesh>
        <mesh position={[0, 0, 0.003]}><planeGeometry args={[0.42, 0.295]} /><meshStandardMaterial map={btex} roughness={0.9} /></mesh>
        {page > 0.02 && page < 0.98 && (
          <group position={[0, 0, 0.006]} rotation-y={-Math.PI * page}>
            <mesh position={[0.105, 0, 0]} material={mat("pageturn", "#f3efe2", 0.9)}><planeGeometry args={[0.21, 0.295]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};

/** a vegetable cart (wooden, two bicycle wheels, heaped greens and tomatoes) at `at` */
export const VegCart: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[0, 0.85, 0]} castShadow receiveShadow material={mat("cart", "#8a5a34", 0.7)}><BevelGeometry args={[1.6, 0.1, 0.9]} /></mesh>
    {[-0.5, 0.5].map((z) => <mesh key={z} position={[0, 0.4, z * 0.95]} rotation-x={Math.PI / 2} castShadow material={mat("cwheel", "#2a2a2a", 0.6, 0.4)}><torusGeometry args={[0.4, 0.03, 8, 24]} /></mesh>)}
    {Array.from({ length: 24 }, (_, i) => (
      <mesh key={i} position={[-0.65 + (i % 8) * 0.18, 0.97 + Math.floor(i / 8) * 0.05, -0.3 + Math.floor(i / 8) * 0.28]} castShadow material={mat(`veg${i % 3}`, ["#3f8a3a", "#d8402e", "#e3a32a"][i % 3]!, 0.6)}>
        <sphereGeometry args={[0.08, 10, 8]} />
      </mesh>
    ))}
  </group>
);

/** a thin glowing curve from a to b with mid-span sag (a ghost of where a wire would hang), `k` 0..1 draws it on */
export const GhostWire: React.FC<{ a: V3; b: V3; sag: number; color: string; k?: number; dashed?: boolean; r?: number }> = ({ a, b, sag, color, k = 1, dashed = false, r = 0.025 }) => {
  const n = 40;
  const upto = Math.round(n * clamp01(k));
  const segs = useMemo(() => {
    const out: { p: V3; len: number; quat: THREE.Quaternion }[] = [];
    for (let i = 0; i < n; i++) {
      if (dashed && i % 2) continue;
      const p0 = new THREE.Vector3(...wirePoint(a, b, i / n, sag)), p1 = new THREE.Vector3(...wirePoint(a, b, (i + 1) / n, sag));
      const d = p1.clone().sub(p0);
      out.push({ p: p0.clone().add(p1).multiplyScalar(0.5).toArray() as V3, len: d.length(), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) });
    }
    return out;
  }, [a[0], a[1], a[2], b[0], b[1], b[2], sag, dashed]);
  if (upto <= 0) return null;
  return (
    <group>
      {segs.filter((_, i) => (dashed ? i * 2 : i) < upto).map((s, i) => (
        <mesh key={i} position={s.p} quaternion={s.quat} material={basic(color, 0.9)}><cylinderGeometry args={[r, r, s.len * 1.02, 6]} /></mesh>
      ))}
    </group>
  );
};

/** a red cross mark at `at` facing the camera side, `k` 0..1 its scale-in */
export const CrossMark: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 0.5 }) => {
  if (k <= 0.01) return null;
  const sc = s * (k < 1 ? 1.25 * k : 1);
  return (
    <group position={at} scale={sc}>
      {[1, -1].map((d) => <mesh key={d} rotation-z={d * Math.PI / 4} material={basic("#e8333a")}><BevelGeometry args={[1.0, 0.18, 0.05]} /></mesh>)}
    </group>
  );
};

/** a pale band between two wire curves (the room the wire swings in), `k` 0..1 its opacity */
export const SwingBand: React.FC<{ a: V3; b: V3; sagHi: number; sagLo: number; k: number; color?: string }> = ({ a, b, sagHi, sagLo, k, color = "#7be08f" }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos: number[] = [];
    const n = 40;
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n;
      const h0 = wirePoint(a, b, u0, sagHi), h1 = wirePoint(a, b, u1, sagHi), l0 = wirePoint(a, b, u0, sagLo), l1 = wirePoint(a, b, u1, sagLo);
      pos.push(...h0, ...l0, ...h1, ...h1, ...l0, ...l1);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [a[0], a[1], a[2], b[0], b[1], b[2], sagHi, sagLo]);
  if (k <= 0.01) return null;
  return <mesh geometry={geo} material={basic(color, 0.45 * clamp01(k))} />;
};

/** a line crew's truck at `at` facing +x: a cab with a windscreen that frosts on `frost`, a flat bed carrying a
 * cable drum that turns on `turn` (radians) */
export const CrewTruck: React.FC<{ at: V3; frost?: number; turn?: number }> = ({ at, frost = 0, turn = 0 }) => {
  const paint = mat("truck", "#e2b23a", 0.45, 0.3);
  const dark = mat("tdark", "#26282b", 0.6);
  return (
    <group position={at}>
      <RoundedBox args={[1.8, 1.6, 2.1]} radius={0.12} position={[2.2, 1.35, 0]} castShadow material={paint} />
      <mesh position={[3.11, 1.6, 0]} rotation-y={Math.PI / 2} material={basic(frost > 0.3 ? "#dfeaf0" : "#6f8796", 0.6 + 0.35 * clamp01(frost))}><planeGeometry args={[1.8, 0.8]} /></mesh>
      <mesh position={[-0.6, 0.75, 0]} castShadow receiveShadow material={dark}><BevelGeometry args={[4.0, 0.2, 2.1]} /></mesh>
      {[-1.8, -0.4, 2.3].map((x) => [1, -1].map((z) => <mesh key={`${x}${z}`} position={[x, 0.42, z * 1.0]} rotation-x={Math.PI / 2} castShadow material={mat("ttyre", "#151515", 0.8)}><cylinderGeometry args={[0.42, 0.42, 0.3, 20]} /></mesh>))}
      <group position={[-0.8, 1.75, 0]} rotation-x={Math.PI / 2}>
        <group rotation-y={turn}>
          {[-0.55, 0.55].map((y) => <mesh key={y} position={[0, y, 0]} castShadow material={mat("tdrum", "#8a5a34", 0.8)}><cylinderGeometry args={[0.9, 0.9, 0.1, 28]} /></mesh>)}
          <mesh castShadow material={mat("tcoil", "#b4b9be", 0.35, 0.85)}><cylinderGeometry args={[0.7, 0.7, 1.0, 28]} /></mesh>
          <mesh position={[0.7, 0, 0]} material={dark}><BevelGeometry args={[0.05, 1.0, 0.05]} /></mesh>
        </group>
      </group>
    </group>
  );
};

// ---- added by the animator for v-20261212-72 (additive) -------------------------------------------------------

/** the sun in the sky at `at` (far away, world space): a hot core and a wide glow; `k` 0..1 brings it in (it swells and
 * brightens from a pale disc), `blaze` 0..1 adds a slow breathing flare (summer noon) */
export const SunDisc: React.FC<{ at: V3; k: number; blaze?: number; t?: number; size?: number }> = ({ at, k, blaze = 0, t = 0, size = 6 }) => {
  const glow = glowTexture();
  if (k <= 0.01) return null;
  const e = 1 - Math.pow(1 - clamp01(k), 3);
  const breathe = 1 + blaze * (0.06 * Math.sin(t * 0.21) + 0.04 * Math.sin(t * 0.53));
  const s = size * (0.6 + 0.4 * e) * breathe;
  return (
    <group position={at}>
      <sprite scale={[s * 3.2, s * 3.2, 1]} renderOrder={-1}><spriteMaterial map={glow} color="#ffd98a" transparent opacity={0.55 * e * (0.7 + 0.3 * blaze)} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      <sprite scale={[s, s, 1]} renderOrder={-1}><spriteMaterial map={glow} color="#fff4d6" transparent opacity={0.95 * e} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
    </group>
  );
};

/** a sag gauge: a dashed straight line from insulator to insulator (`line` 0..1 draws it from a to b) and, at
 * mid-span, a measuring arrow from that line down to the wire's lowest point (`drop` 0..1 grows it down, its heads
 * land with a small overshoot); `color` the arrow's, the line stays white */
export const SagGauge: React.FC<{ a: V3; b: V3; sag: number; line: number; drop: number; color?: string; z?: number }> = ({ a, b, sag, line, drop, color = "#ffcf3a", z = 0.35 }) => {
  const out: React.ReactNode[] = [];
  const n = 24;
  const upto = Math.round(n * clamp01(line));
  for (let i = 0; i < upto; i += 2) {
    const u0 = i / n, u1 = Math.min(1, (i + 1) / n);
    const p0 = wirePoint(a, b, u0, 0), p1 = wirePoint(a, b, u1, 0);
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    out.push(<mesh key={`d${i}`} position={[(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2 + z]} rotation-z={Math.PI / 2} material={basic("#ffffff", 0.95)}><cylinderGeometry args={[0.03, 0.03, len, 6]} /></mesh>);
  }
  if (drop > 0.01) {
    const top = wirePoint(a, b, 0.5, 0), bot = wirePoint(a, b, 0.5, sag);
    const d = clamp01(drop);
    const over = d < 1 ? 1 - Math.pow(1 - d, 3) : 1;
    const h = Math.max(0.02, (top[1] - bot[1]) * over);
    const zz = top[2] + z;
    out.push(
      <group key="arrow" position={[top[0], top[1], zz]}>
        <mesh position={[0, -h / 2, 0]} material={basic(color)}><cylinderGeometry args={[0.035, 0.035, h, 8]} /></mesh>
        <mesh position={[0, -0.09, 0]} material={basic(color)}><coneGeometry args={[0.11, 0.2, 12]} /></mesh>
        <mesh position={[0, -h + 0.09, 0]} rotation-z={Math.PI} material={basic(color)}><coneGeometry args={[0.11, 0.2, 12]} /></mesh>
        {d > 0.95 && <mesh position={[0, -h, 0]} rotation-z={Math.PI / 2} material={basic(color)}><cylinderGeometry args={[0.025, 0.025, 0.5, 6]} /></mesh>}
      </group>,
    );
  }
  return <group>{out}</group>;
};

/** a night sky inside the day dome: a deep-blue gradient sphere (darker overhead, a faint glow on the horizon) with
 * stars and a moon; `k` 0..1 fades it in over the day sky (dusk falling) */
export const NightSky: React.FC<{ k: number; moon?: V3 }> = ({ k, moon = [40, 60, -120] }) => {
  const tex = useMemo(() => canvasTex("pl-nightsky", 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#04070f"); gr.addColorStop(0.35, "#0b1630"); gr.addColorStop(0.5, "#1d3050"); gr.addColorStop(0.56, "#3a4a66"); gr.addColorStop(1, "#11161f");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  }), []);
  const stars = useMemo(() => Array.from({ length: 90 }, (_, j) => {
    const az = random(`ns-a${j}`) * TAU, el = 0.15 + random(`ns-e${j}`) * 1.2;
    return { p: [Math.cos(az) * Math.cos(el) * 200, Math.sin(el) * 200, Math.sin(az) * Math.cos(el) * 200] as V3, s: 0.5 + random(`ns-s${j}`) * 0.9 };
  }), []);
  const glow = glowTexture();
  if (k <= 0.01) return null;
  const o = clamp01(k);
  return (
    <group>
      <mesh scale={250} renderOrder={-2}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} toneMapped={false} transparent opacity={o} depthWrite={false} />
      </mesh>
      {stars.map((st, j) => <mesh key={j} position={st.p} renderOrder={-1}><sphereGeometry args={[st.s * 0.35, 6, 6]} /><meshBasicMaterial color="#e8f0ff" fog={false} toneMapped={false} transparent opacity={o * 0.9} /></mesh>)}
      <group position={moon}>
        <mesh renderOrder={-1}><sphereGeometry args={[5, 24, 18]} /><meshBasicMaterial color="#f2f0e4" fog={false} toneMapped={false} transparent opacity={o} /></mesh>
        <sprite scale={[34, 34, 1]} renderOrder={-1}><spriteMaterial map={glow} color="#bcd0ff" transparent opacity={0.35 * o} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      </group>
    </group>
  );
};

export default {};
