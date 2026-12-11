// An LPG kitchen and refinery set (first made for v-20261211-71, why an LPG cylinder smells: the gas itself is
// colourless and nearly odourless, so a stenching chemical, ethyl mercaptan, is mixed in at the refinery): a small
// Indian home kitchen in the evening (tiled floor, granite counter on cabinets with an open bay, a two-burner stove,
// a steel shelf, a window with the last light, a switchboard); a red domestic LPG cylinder (domes, foot ring, top
// guard ring, valve, a regulator with an orange hose to the stove) that can turn see-through (`see`) to show liquid
// gas below and vapour above, with yellow odorant specks (`specks`); a leak from the regulator drawn as soft puffs
// (`Leak`: a pale wisp, a blue x-ray stream, yellow specks that can split off), smell rings that rise and die, and
// a pool of heavy gas spreading over the floor (`GasPool`); a gauge painted on the wall whose danger band label is a
// prop (`WallMeter`); a refinery LPG section (white Horton spheres on legs, a pipe rack, a main pipe that turns
// see-through to show the liquid flowing, a yellow odorant dosing tank and pump whose drops are pushed into the
// pipe); and a turning cylinder-filling carousel with a filling head. Units: metres; y up, the camera side +z.
// Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish, glass } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** evening: a low warm sun through the window from the back-left */
export const KITCHEN_SUN: V3 = [-9, 7, -6];
export const KITCHEN_FOG = { near: 12, far: 40 };
export const KITCHEN_FOG_COLOR = "#e9dccb";
/** refinery noon: high sun from the front-left */
export const REFINERY_SUN: V3 = [-14, 22, 12];
export const REFINERY_FOG = { near: 60, far: 260 };
export const REFINERY_FOG_COLOR = "#dfe6ea";

// ---- materials -----------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.05, see = 0): THREE.Material {
  const s = q(see);
  const k = `lpg${key}|${color}|${s}|${rough}|${metal}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  if (s > 0) { m.transparent = true; m.opacity = 1 - 0.86 * s; m.depthWrite = s < 0.5; }
  matCache.set(k, m);
  return m;
}
function flat(key: string, color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `lpgf${key}|${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, transparent: o < 1 || additive, opacity: o, depthWrite: false, toneMapped: false,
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

// ---- the kitchen -----------------------------------------------------------------------------------------

/** the kitchen's layout (metres): back wall at z = K.back, counter along it, the cylinder bay under the stove */
export const K = {
  back: -1.25,
  left: -2.6,
  counterTop: 0.86,
  counterFront: -0.62,
  cyl: [-0.55, 0, -0.9] as V3,
  stove: [-0.55, 0.86, -0.95] as V3,
  meter: [1.55, 0, -1.24] as V3,
  switchboard: [1.95, 1.15, -1.24] as V3,
  door: 2.7,
};

const tileTex = () => canvasTex("lpg-tiles", 512, 512, (g) => {
  g.fillStyle = "#cdbfa8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = 196 + random(`tl${i}${j}`) * 18;
    g.fillStyle = `rgb(${v},${v - 10},${v - 26})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
  }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(90,70,50,${0.05 + random(`ts${i}`) * 0.06})`; g.fillRect(random(`tx${i}`) * 512, random(`ty${i}`) * 512, 2, 2); }
}, [6, 6]);
const graniteTex = () => canvasTex("lpg-granite", 512, 256, (g) => {
  g.fillStyle = "#2c2a2b"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2600; i++) {
    const v = random(`gr${i}`);
    g.fillStyle = v > 0.8 ? "rgba(200,190,180,0.5)" : v > 0.5 ? "rgba(120,100,90,0.5)" : "rgba(10,10,10,0.5)";
    g.fillRect(random(`gx${i}`) * 512, random(`gy${i}`) * 256, 2 + v * 3, 2 + v * 2);
  }
}, [3, 1]);
const wallTileTex = () => canvasTex("lpg-walltile", 256, 256, (g) => {
  g.fillStyle = "#c9c4b8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#eeeae0" : "#e6e1d5"; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
}, [10, 2]);

/** a steel vessel on the shelf (a kadhai, a pot, a dabba) */
const Vessel: React.FC<{ at: V3; r: number; h: number }> = ({ at, r, h }) => (
  <mesh position={[at[0], at[1] + h / 2, at[2]]} castShadow material={mat("steelpot", "#c9ccd0", 0.25, 0.9)}>
    <cylinderGeometry args={[r, r * 0.9, h, 28]} />
  </mesh>
);

/** a cabinet door front with a handle */
const Door: React.FC<{ x: number; w: number; h: number; z: number }> = ({ x, w, h, z }) => (
  <group position={[x, h / 2 + 0.06, z]}>
    <mesh castShadow receiveShadow material={mat("cab", "#e7dccb", 0.55)}><BevelGeometry args={[w - 0.02, h - 0.02, 0.03]} /></mesh>
    <mesh position={[w * 0.32, h * 0.3, 0.025]} material={mat("handle", "#a7a9ac", 0.3, 0.9)}><boxGeometry args={[0.02, 0.12, 0.02]} /></mesh>
  </group>
);

/** the kitchen: floor, back and left walls with a window, the counter on cabinets with an open bay for the
 * cylinder, a two-burner stove (flame `flame` 0..1, a small blue ring, never near a leak), a shelf of steel
 * vessels, a tube light and a doorway on the right */
export const Kitchen: React.FC<{ flame?: number; lamp?: number }> = ({ flame = 0, lamp = 1 }) => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.6 }), []);
  const top = useMemo(() => new THREE.MeshStandardMaterial({ map: graniteTex(), roughness: 0.25, metalness: 0.1 }), []);
  const dado = useMemo(() => new THREE.MeshStandardMaterial({ map: wallTileTex(), roughness: 0.35 }), []);
  const wall = mat("wall", "#e9dcc4", 0.9);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 1]} receiveShadow material={floor}><planeGeometry args={[12, 9]} /></mesh>
      {/* back wall with a window opening (four panels around it) */}
      <mesh position={[-1.9, 1.5, K.back]} receiveShadow material={wall}><planeGeometry args={[4.6, 3]} /></mesh>
      <mesh position={[2.45, 1.5, K.back]} receiveShadow material={wall}><planeGeometry args={[2.9, 3]} /></mesh>
      <mesh position={[0.6, 2.5, K.back]} receiveShadow material={wall}><planeGeometry args={[1.4, 1]} /></mesh>
      <mesh position={[0.6, 0.6, K.back]} receiveShadow material={wall}><planeGeometry args={[1.4, 1.2]} /></mesh>
      {/* the window: evening sky glow and a frame with bars */}
      <mesh position={[0.6, 1.6, K.back - 0.05]} material={flat("sky", "#f3c48a")}><planeGeometry args={[1.4, 0.8]} /></mesh>
      {[-0.7, 0, 0.7].map((dx) => <mesh key={dx} position={[0.6 + dx, 1.6, K.back + 0.01]} material={mat("wframe", "#5b6f6a", 0.5, 0.3)}><boxGeometry args={[0.05, 0.84, 0.05]} /></mesh>)}
      {[-0.4, 0.4].map((dy) => <mesh key={dy} position={[0.6, 1.6 + dy, K.back + 0.01]} material={mat("wframe", "#5b6f6a", 0.5, 0.3)}><boxGeometry args={[1.44, 0.05, 0.05]} /></mesh>)}
      {[-0.35, 0.35].map((dx) => <mesh key={dx} position={[0.6 + dx, 1.6, K.back + 0.02]} material={mat("bar", "#3a3a3a", 0.4, 0.8)}><cylinderGeometry args={[0.008, 0.008, 0.8, 8]} /></mesh>)}
      {/* tiled dado above the counter */}
      <mesh position={[-0.2, 1.15, K.back + 0.005]} material={dado}><planeGeometry args={[3.0, 0.55]} /></mesh>
      {/* left wall */}
      <mesh position={[K.left, 1.5, 0.5]} rotation-y={Math.PI / 2} receiveShadow material={wall}><planeGeometry args={[4, 3]} /></mesh>
      {/* the counter: granite slab on cabinets, an open bay under the stove */}
      <mesh position={[-0.25, K.counterTop - 0.02, -0.94]} castShadow receiveShadow material={top}><BevelGeometry args={[3.0, 0.04, 0.64]} /></mesh>
      <mesh position={[-1.35, 0.42, -0.96]} castShadow receiveShadow material={mat("carcass", "#d8ccb8", 0.7)}><boxGeometry args={[0.8, 0.84, 0.58]} /></mesh>
      <mesh position={[0.6, 0.42, -0.96]} castShadow receiveShadow material={mat("carcass", "#d8ccb8", 0.7)}><boxGeometry args={[1.3, 0.84, 0.58]} /></mesh>
      <Door x={-1.55} w={0.4} h={0.74} z={-0.66} />
      <Door x={-1.15} w={0.4} h={0.74} z={-0.66} />
      <Door x={0.15} w={0.42} h={0.74} z={-0.66} />
      <Door x={0.6} w={0.42} h={0.74} z={-0.66} />
      <Door x={1.05} w={0.42} h={0.74} z={-0.66} />
      {/* the bay's back and floor plinth */}
      <mesh position={[-0.55, 0.42, -1.2]} receiveShadow material={mat("bay", "#bfb19a", 0.8)}><planeGeometry args={[1.0, 0.84]} /></mesh>
      {/* the stove */}
      <group position={K.stove}>
        <mesh position={[0, 0.04, 0]} castShadow material={mat("stove", "#1c1c1e", 0.2, 0.6)}><BevelGeometry args={[0.72, 0.08, 0.4]} /></mesh>
        {[-0.18, 0.18].map((dx) => (
          <group key={dx} position={[dx, 0.09, 0]}>
            <mesh material={mat("burner", "#3a3533", 0.5, 0.7)}><cylinderGeometry args={[0.06, 0.07, 0.03, 24]} /></mesh>
            <mesh position={[0, 0.03, 0]} material={mat("pan", "#4a4a4c", 0.4, 0.8)}><torusGeometry args={[0.11, 0.008, 6, 24]} /></mesh>
            {flame > 0 && <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2} material={flat("flame", "#3f7bff", 0.8 * flame, true)}><ringGeometry args={[0.045, 0.07, 24]} /></mesh>}
          </group>
        ))}
        {[-0.18, 0.18].map((dx) => <mesh key={`k${dx}`} position={[dx, 0.04, 0.205]} rotation-x={Math.PI / 2} material={mat("knob", "#111", 0.4)}><cylinderGeometry args={[0.022, 0.022, 0.02, 16]} /></mesh>)}
      </group>
      {/* a steel shelf with vessels */}
      <mesh position={[-1.5, 1.75, K.back + 0.12]} castShadow material={mat("shelf", "#b9bcc0", 0.3, 0.9)}><boxGeometry args={[1.2, 0.02, 0.24]} /></mesh>
      <Vessel at={[-1.85, 1.76, K.back + 0.12]} r={0.1} h={0.18} />
      <Vessel at={[-1.55, 1.76, K.back + 0.12]} r={0.07} h={0.24} />
      <Vessel at={[-1.25, 1.76, K.back + 0.12]} r={0.12} h={0.12} />
      <Vessel at={[0.9, K.counterTop, -1.05]} r={0.09} h={0.2} />
      <Vessel at={[1.15, K.counterTop, -1.08]} r={0.06} h={0.14} />
      {/* the tube light over the window */}
      <mesh position={[0.6, 2.35, K.back + 0.05]} material={flat("tube", lamp > 0.5 ? "#fffaf0" : "#9a9890")}><capsuleGeometry args={[0.02, 1.0, 4, 8]} /></mesh>
      {lamp > 0 && <pointLight position={[0.6, 2.2, -0.6]} intensity={6 * lamp} distance={7} decay={1.6} color="#fff2dc" />}
      {/* the doorway on the right: a dark opening in a side wall */}
      <mesh position={[K.door + 0.6, 1.5, 0]} rotation-y={-Math.PI / 2} receiveShadow material={wall}><planeGeometry args={[1.2, 3]} /></mesh>
      <mesh position={[K.door, 1.0, 0.75]} rotation-y={-Math.PI / 2} material={flat("doorgap", "#5a4a3a")}><planeGeometry args={[0.9, 2.0]} /></mesh>
      <mesh position={[K.door, 1.5, -0.55]} rotation-y={-Math.PI / 2} receiveShadow material={wall}><planeGeometry args={[1.4, 3]} /></mesh>
    </group>
  );
};

/** the switchboard on the back wall: a plate with switches; `alarm` 0..1 floods it red with a ring round it */
export const Switchboard: React.FC<{ alarm?: number; f?: number }> = ({ alarm = 0, f = 0 }) => (
  <group position={K.switchboard}>
    <mesh position={[0, 0, 0.012]} castShadow material={mat("sb", "#f4f1ea", 0.4)}><BevelGeometry args={[0.3, 0.18, 0.022]} /></mesh>
    {[-0.09, -0.03, 0.03, 0.09].map((dx) => <mesh key={dx} position={[dx, 0.02, 0.026]} material={mat("sw", "#e2ddd2", 0.35)}><boxGeometry args={[0.04, 0.06, 0.012]} /></mesh>)}
    <mesh position={[0, -0.05, 0.026]} material={mat("sock", "#d8d2c6", 0.4)}><cylinderGeometry args={[0.025, 0.025, 0.01, 16]} /></mesh>
    {alarm > 0 && (
      <group>
        <mesh position={[0, 0, 0.04]} material={flat("sbred", "#ff2a1a", 0.35 * alarm * (0.75 + 0.25 * Math.sin(f * 0.6)))}><planeGeometry args={[0.34, 0.22]} /></mesh>
        <mesh position={[0, 0, 0.045]} scale={0.95 + 0.25 * alarm} material={flat("sbring", "#ff3b2a", 0.9 * alarm)}><ringGeometry args={[0.22, 0.25, 48]} /></mesh>
      </group>
    )}
  </group>
);

/** the gauge painted on the back wall above the floor: a tall scale whose red danger band starts at `band` of its
 * height (its label `label` from props), a needle at `level` 0..1, a green smell mark at `mark` (shown with
 * `markK`), lit by `k`; `pulse` throbs the band */
export const WallMeter: React.FC<{ label: string; level: number; band?: number; mark?: number; markK?: number; k?: number; pulse?: number; markLabel?: string }> = ({
  label, level, band = 0.55, mark = 0.11, markK = 0, k = 1, pulse = 0, markLabel = "",
}) => {
  const H = 1.05, W = 0.3;
  const tex = useMemo(() => canvasTex(`lpg-meter-${label}-${markLabel}-${band}`, 256, 1024, (g) => {
    g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, 256, 1024);
    const top = 1024 * (1 - band);
    const grd = g.createLinearGradient(0, 0, 0, top);
    grd.addColorStop(0, "#c81d12"); grd.addColorStop(1, "#ff5a3a");
    g.fillStyle = grd; g.fillRect(70, 20, 116, top - 20);
    g.fillStyle = "#e9e3d4"; g.fillRect(70, top, 116, 1004 - top);
    g.strokeStyle = "#333"; g.lineWidth = 6; g.strokeRect(70, 20, 116, 984);
    for (let i = 0; i <= 20; i++) { const y = 1004 - i * 49.2; g.fillStyle = "#333"; g.fillRect(i % 5 ? 186 : 176, y - 2, i % 5 ? 30 : 50, 4); }
  }), [label, band, markLabel]);
  const bandY = H * band;
  return (
    <group position={K.meter}>
      <mesh position={[0, 0.08 + H / 2, 0.006]}><planeGeometry args={[W, H]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.55 + 0.45 * clamp01(k))} /></mesh>
      {/* the danger band's glow and its label plate (figure from props) */}
      <mesh position={[-0.02, 0.08 + (bandY + H) / 2, 0.012]} material={flat("mband", "#ff2a1a", (0.1 + 0.35 * pulse) * k, true)}><planeGeometry args={[W * 0.5, H - bandY]} /></mesh>
      <LabelPlate at={[-0.37, 0.08 + bandY + 0.02, 0.02]} text={label} color="#c81d12" k={k} />
      {/* the needle: a black pointer with a blue bar below it */}
      <mesh position={[-0.02, 0.08 + (H * level) / 2, 0.014]} material={flat("mlevel", "#2f7bff", 0.75 * k)}><planeGeometry args={[W * 0.42, Math.max(0.001, H * level)]} /></mesh>
      <mesh position={[0.16, 0.08 + H * level, 0.02]} rotation-z={Math.PI / 2} castShadow material={mat("needle", "#111", 0.3, 0.4)}><coneGeometry args={[0.035, 0.09, 3]} /></mesh>
      {/* the green smell mark */}
      {markK > 0 && (
        <group position={[0, 0.08 + H * mark, 0.02]}>
          <mesh material={flat("mark", "#21c25e", 0.95 * markK)}><planeGeometry args={[W * 1.3, 0.028]} /></mesh>
          <mesh position={[-0.28, 0, 0]} scale={0.6 + 0.4 * markK} material={flat("markdot", "#21c25e", markK)}><circleGeometry args={[0.05, 24]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a small plate with a figure from props, drawn big */
export const LabelPlate: React.FC<{ at: V3; text: string; color: string; k?: number; w?: number }> = ({ at, text, color, k = 1, w = 0.42 }) => {
  const tex = useMemo(() => canvasTex(`lpg-plate-${text}-${color}`, 512, 256, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 256);
    g.fillStyle = color; g.fillRect(0, 0, 512, 22); g.fillRect(0, 234, 512, 22);
    g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
    let s = 170; g.font = `bold ${s}px Poppins, Arial, sans-serif`;
    while (s > 40 && g.measureText(text).width > 470) { s -= 6; g.font = `bold ${s}px Poppins, Arial, sans-serif`; }
    g.fillText(text, 256, 134);
  }), [text, color]);
  if (k <= 0) return null;
  const sc = 0.6 + 0.4 * clamp01(k);
  return (
    <group position={at} scale={sc}>
      <mesh position={[0, 0, -0.005]} material={mat("platebk", "#333", 0.5)}><BevelGeometry args={[w * 1.05, w * 0.55, 0.012]} /></mesh>
      <mesh position={[0, 0, 0.004]}><planeGeometry args={[w, w * 0.5]} /><meshBasicMaterial map={tex} toneMapped={false} transparent opacity={clamp01(k)} /></mesh>
    </group>
  );
};

// ---- the cylinder ----------------------------------------------------------------------------------------

/** the cylinder's body profile (domestic 14.2 kg size, roughly 0.31 m wide and 0.6 m to the top of the guard) */
export const CYL = { r: 0.155, foot: 0.06, body0: 0.09, body1: 0.5, dome: 0.07, top: 0.57, valve: 0.6, reg: 0.66 };

/** a red domestic LPG cylinder standing at `at`: foot ring, domed body, guard ring with handle holes, a brass valve
 * and a black regulator with an orange hose that runs to `hoseTo` (world point relative to `at`, optional).
 * `see` 0..1 turns the steel to glass to show the liquid gas (`level` 0..1 of the body) and the vapour above, with
 * yellow odorant specks through both (`specks` 0..1, swirling with `t`). */
export const Cylinder: React.FC<{ at: V3; see?: number; level?: number; specks?: number; t?: number; hoseTo?: V3; regulator?: boolean; yaw?: number }> = ({
  at, see = 0, level = 0.7, specks = 0, t = 0, hoseTo, regulator = true, yaw = 0,
}) => {
  const C = CYL;
  const red = mat("cylred", "#c4161c", 0.32, 0.35, see);
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    pts.push(new THREE.Vector2(0.0, C.body0 - 0.035));
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.sin(a) * C.r, C.body0 - Math.cos(a) * 0.035)); }
    pts.push(new THREE.Vector2(C.r, C.body1));
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.cos(a) * C.r, C.body1 + Math.sin(a) * C.dome)); }
    return new THREE.LatheGeometry(pts, 48);
  }, [C.r, C.body0, C.body1, C.dome]);
  const liquidH = (C.body1 - C.body0) * clamp01(level);
  const glassMat = useMemo(() => glass("#e8f2f8", { opacity: 0.18 }), []);
  const dots = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ a: random(`cs${i}`) * TAU, r: 0.02 + random(`cr${i}`) * 0.11, y: random(`cy${i}`), s: 0.4 + random(`cv${i}`) })), []);
  const hose = useMemo(() => {
    if (!hoseTo) return null;
    const a = new THREE.Vector3(0.08, C.reg + 0.01, 0);
    const b = new THREE.Vector3(...hoseTo);
    const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0.12, -0.05, 0.12));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().add(new THREE.Vector3(0.1, 0.02, 0)), mid, b]), 40, 0.011, 8);
  }, [hoseTo, C.reg]);
  return (
    <group position={at} rotation-y={yaw}>
      {/* foot ring */}
      <mesh position={[0, C.foot / 2, 0]} castShadow receiveShadow material={red}><cylinderGeometry args={[C.r * 0.93, C.r * 0.95, C.foot, 40, 1, true]} /></mesh>
      <mesh position={[0, C.foot / 2 + 0.01, 0]} castShadow material={red}><cylinderGeometry args={[C.r * 0.95, C.r * 0.95, 0.02, 40, 1, true]} /></mesh>
      {/* the body */}
      <mesh geometry={body} castShadow receiveShadow material={see > 0.5 ? glassMat : red} />
      {see > 0 && see <= 0.5 && <mesh geometry={body} material={glassMat} />}
      {/* a white band and the steel-grey guard ring */}
      <mesh position={[0, C.body1 - 0.06, 0]} material={mat("band", "#f2f2ee", 0.5, 0, see)}><cylinderGeometry args={[C.r + 0.002, C.r + 0.002, 0.03, 48, 1, true]} /></mesh>
      <mesh position={[0, C.top - 0.005, 0]} castShadow material={red}><cylinderGeometry args={[0.085, 0.09, 0.09, 32, 1, true]} /></mesh>
      <mesh position={[0, C.top + 0.04, 0]} rotation-x={Math.PI / 2} castShadow material={red}><torusGeometry args={[0.087, 0.008, 8, 32]} /></mesh>
      {/* the valve */}
      <mesh position={[0, C.valve, 0]} castShadow material={mat("brass", "#b8893a", 0.3, 0.9)}><cylinderGeometry args={[0.022, 0.026, 0.06, 20]} /></mesh>
      {regulator && (
        <group position={[0, C.reg, 0]}>
          <mesh castShadow material={mat("reg", "#202124", 0.35, 0.2)}><cylinderGeometry args={[0.042, 0.045, 0.06, 28]} /></mesh>
          <mesh position={[0, 0.04, 0]} castShadow material={mat("regknob", "#2b2c30", 0.3, 0.2)}><cylinderGeometry args={[0.025, 0.03, 0.025, 20]} /></mesh>
          <mesh position={[0.055, 0.005, 0]} rotation-z={Math.PI / 2} castShadow material={mat("nozzle", "#8d8f93", 0.3, 0.8)}><cylinderGeometry args={[0.01, 0.012, 0.04, 12]} /></mesh>
        </group>
      )}
      {hose && <mesh geometry={hose} castShadow material={mat("hose", "#e8721c", 0.55)} />}
      {/* inside: liquid gas below, vapour above, odorant specks */}
      {see > 0.05 && (
        <group>
          <mesh position={[0, C.body0 + liquidH / 2, 0]} material={flat("liquid", "#9fd3ff", 0.45 * see)}><cylinderGeometry args={[C.r * 0.97, C.r * 0.97, liquidH, 40]} /></mesh>
          <mesh position={[0, C.body0 + liquidH, 0]} rotation-x={-Math.PI / 2} material={flat("surf", "#d6efff", 0.6 * see)}><circleGeometry args={[C.r * 0.97, 40]} /></mesh>
          <mesh position={[0, C.body0 + liquidH + (C.body1 + C.dome - C.body0 - liquidH) / 2, 0]} material={flat("vap", "#e6f1ff", 0.14 * see)}><cylinderGeometry args={[C.r * 0.95, C.r * 0.95, C.body1 + C.dome - C.body0 - liquidH, 40]} /></mesh>
          {specks > 0 && dots.map((d, i) => {
            const y = C.body0 + 0.02 + ((d.y + t * 0.004 * d.s) % 1) * (C.body1 + C.dome * 0.5 - C.body0 - 0.04);
            const a = d.a + t * 0.03 * d.s;
            const show = clamp01(specks * 1.4 - d.y * 0.4);
            return show > 0 ? <mesh key={i} position={[Math.cos(a) * d.r, y, Math.sin(a) * d.r]} scale={0.006 + 0.005 * show} material={flat("speck", "#ffd21a", show)}><sphereGeometry args={[1, 8, 6]} /></mesh> : null;
          })}
        </group>
      )}
    </group>
  );
};

// ---- the gas -----------------------------------------------------------------------------------------------

/** a leak from `from` (world): soft puffs that leave along `dir`, then fall (`fall` 0..1 bends them down to the
 * floor); `wisp` 0..1 shows them pale (the gas as an eye might catch it), `xray` 0..1 shows them blue (the
 * invisible gas made visible); yellow odorant specks ride with them (`specks` 0..1); `split` 0..1 parts the
 * specks from the gas (the specks swing toward `splitTo`), `knot` 0..1 gathers the specks into a glowing knot */
export const Leak: React.FC<{ from: V3; t: number; dir?: V3; fall?: number; wisp?: number; xray?: number; specks?: number; split?: number; splitTo?: V3; knot?: number; knotAt?: V3; rate?: number }> = ({
  from, t, dir = [1, 0.1, 0.4], fall = 0, wisp = 0, xray = 0, specks = 0, split = 0, splitTo = [0.4, 0.2, 0.5], knot = 0, knotAt, rate = 1,
}) => {
  const tex = glowTexture();
  const N = 36;
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({ o: random(`lk${i}`), j: [random(`lx${i}`) - 0.5, random(`ly${i}`) - 0.5, random(`lz${i}`) - 0.5] })), []);
  const d = new THREE.Vector3(...dir).normalize();
  const life = 70;
  const ko = knotAt ?? [from[0] + 0.25, from[1] + 0.05, from[2] + 0.35];
  return (
    <group>
      {seeds.map((s, i) => {
        const age = ((t * rate + s.o * life) % life) / life; // 0..1 over its life
        const dist = 0.05 + age * 0.75;
        const drop = fall * age * age * from[1] * 1.1;
        const p: V3 = [from[0] + d.x * dist + s.j[0]! * age * 0.25, Math.max(0.02, from[1] + d.y * dist * (1 - fall) - drop + s.j[1]! * age * 0.1), from[2] + d.z * dist + s.j[2]! * age * 0.25];
        const size = 0.06 + age * 0.26;
        const fade = Math.sin(Math.PI * Math.min(1, age * 1.15));
        const out: React.ReactNode[] = [];
        if (wisp > 0) out.push(<sprite key="w" position={p} scale={[size, size, 1]}><spriteMaterial map={tex} color="#f2f4f6" transparent opacity={Math.min(0.85, 0.42 * wisp * fade)} depthWrite={false} toneMapped={false} /></sprite>);
        if (xray > 0) out.push(<sprite key="x" position={p} scale={[size * 1.1, size * 1.1, 1]}><spriteMaterial map={tex} color="#3d86ff" transparent opacity={0.5 * xray * fade} depthWrite={false} toneMapped={false} /></sprite>);
        if (specks > 0 && i % 2 === 0) {
          const sp: V3 = [p[0] + (splitTo[0] - p[0]) * split * age, p[1] + (splitTo[1] - p[1]) * split * age, p[2] + (splitTo[2] - p[2]) * split * age];
          const kp: V3 = [sp[0] + (ko[0] + Math.cos(i + t * 0.08) * 0.06 - sp[0]) * knot, sp[1] + (ko[1] + Math.sin(i * 1.7 + t * 0.08) * 0.05 - sp[1]) * knot, sp[2] + (ko[2] - sp[2]) * knot];
          out.push(<mesh key="s" position={kp} scale={0.012 + 0.006 * knot} material={flat("lkspeck", "#ffd21a", specks * Math.max(fade, knot))}><sphereGeometry args={[1, 8, 6]} /></mesh>);
          if (knot > 0) out.push(<sprite key="g" position={kp} scale={[0.07, 0.07, 1]}><spriteMaterial map={tex} color="#ffcc22" transparent opacity={0.5 * knot * specks} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></sprite>);
        }
        return <group key={i}>{out}</group>;
      })}
    </group>
  );
};

/** smell rings that rise off a point and die before they get far (`k` 0..1 shows them; `t` drives them) */
export const SmellRings: React.FC<{ at: V3; t: number; k: number; color?: string; reach?: number }> = ({ at, t, k, color = "#ffd21a", reach = 0.35 }) => (
  <group>
    {[0, 1, 2].map((i) => {
      const a = ((t * 0.025 + i / 3) % 1);
      const o = k * (1 - a) * 0.9;
      return o > 0.02 ? <mesh key={i} position={[at[0], at[1] + a * reach, at[2]]} rotation-x={-Math.PI / 2} scale={0.05 + a * 0.18} material={flat("ring", color, o)}><ringGeometry args={[0.8, 1, 40]} /></mesh> : null;
    })}
  </group>
);

/** heavy gas pooled on the floor around `at`: a translucent blue layer of radius `r` and height `h` with a soft
 * rolling edge (`t`), and yellow specks in it (`specks` 0..1) that can lift off upward (`rise` 0..1) */
export const GasPool: React.FC<{ at: V3; r: number; h: number; t: number; k?: number; specks?: number; rise?: number; color?: string; stretch?: number }> = ({
  at, r, h, t, k = 1, specks = 0, rise = 0, color = "#3d86ff", stretch = 1.6,
}) => {
  const tex = glowTexture();
  const puffs = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ a: random(`gp${i}`) * TAU, r: 0.4 + random(`gr${i}`) * 0.6, s: random(`gs${i}`) })), []);
  const dots = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ a: random(`gd${i}`) * TAU, r: random(`gdr${i}`), y: random(`gdy${i}`), s: random(`gds${i}`) })), []);
  if (r <= 0.001 || k <= 0) return null;
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} scale={[stretch, 1, 1]} material={flat("pool", color, 0.28 * k)}><cylinderGeometry args={[r, r * 1.04, h, 48, 1, false]} /></mesh>
      <mesh position={[0, h + 0.002, 0]} rotation-x={-Math.PI / 2} scale={[stretch, 1, 1]} material={flat("pooltop", "#8fbaff", 0.22 * k)}><circleGeometry args={[r, 48]} /></mesh>
      {puffs.map((p, i) => {
        const a = p.a + t * 0.01 * (p.s - 0.5);
        const rr = r * p.r;
        const sz = h * 2.2 + 0.08;
        return <sprite key={i} position={[Math.cos(a) * rr * stretch, h * 0.6, Math.sin(a) * rr]} scale={[sz, sz * 0.5, 1]}><spriteMaterial map={tex} color={color} transparent opacity={0.3 * k} depthWrite={false} toneMapped={false} /></sprite>;
      })}
      {specks > 0 && dots.map((d, i) => {
        const a = d.a + t * 0.02 * d.s;
        const lift = rise * clamp01(((t * 0.012 + d.y) % 1) * 1.2) * (0.6 + d.s);
        return <mesh key={`d${i}`} position={[Math.cos(a) * d.r * r * stretch, h * d.y + lift * 1.6, Math.sin(a) * d.r * r]} scale={0.012} material={flat("pspeck", "#ffd21a", specks * (1 - 0.5 * clamp01(lift - 1)))}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

// ---- the refinery ------------------------------------------------------------------------------------------

/** a Horton sphere: a white steel ball on legs with a ladder band (radius `r`) */
const Sphere: React.FC<{ at: V3; r: number }> = ({ at, r }) => (
  <group position={at}>
    <mesh position={[0, r * 1.25, 0]} castShadow receiveShadow material={mat("sph", "#eef0f0", 0.35, 0.2)}><sphereGeometry args={[r, 48, 32]} /></mesh>
    <mesh position={[0, r * 1.25, 0]} material={mat("sphband", "#9aa3a8", 0.4, 0.6)}><torusGeometry args={[r * 1.002, r * 0.015, 6, 64]} /></mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * TAU;
      return <mesh key={i} position={[Math.cos(a) * r * 0.9, r * 0.62, Math.sin(a) * r * 0.9]} castShadow material={mat("leg", "#c7cbcc", 0.5, 0.5)}><cylinderGeometry args={[r * 0.05, r * 0.06, r * 1.24, 10]} /></mesh>;
    })}
  </group>
);

/** the refinery's LPG yard: concrete ground, three spheres, a pipe rack, a main pipe along x at height REF.pipeY
 * (turns see-through on `see`, its liquid flowing on `t` with yellow drops mixed in from `mixK`), and the odorant
 * dosing skid at x = 0: a yellow tank, a pump whose flywheel turns (`pump`), a dosing line into the pipe whose drops
 * travel in on `dose` 0..1 */
export const REF = { pipeY: 1.1, pipeR: 0.28, z: 1.4 };
export const Refinery: React.FC<{ t: number; see?: number; pump?: number; dose?: number; mixK?: number; tankLit?: number }> = ({ t, see = 0, pump = 0, dose = 0, mixK = 0, tankLit = 0 }) => {
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b8b2a6", roughness: 0.9 }), []);
  const pipeMat = mat("pipe", "#9aa1a6", 0.35, 0.7, see * 0.92);
  const flowDots = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: random(`fx${i}`), r: random(`fr${i}`) * 0.8, a: random(`fa${i}`) * TAU, yel: random(`fy${i}`) })), []);
  const tex = glowTexture();
  const doseX = 0, P = REF;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={ground}><planeGeometry args={[220, 160]} /></mesh>
      {/* road markings */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 4.5]} material={flat("mark", "#e2c94a", 0.9)}><planeGeometry args={[60, 0.12]} /></mesh>
      <Sphere at={[-14, 0, -12]} r={6} />
      <Sphere at={[2, 0, -14]} r={6} />
      <Sphere at={[18, 0, -12]} r={6} />
      {/* pipe rack: steel portals carrying three pipes */}
      {[-12, -6, 0, 6, 12].map((x) => (
        <group key={x} position={[x, 0, -3]}>
          {[-1.2, 1.2].map((dz) => <mesh key={dz} position={[0, 2.2, dz]} castShadow material={mat("rack", "#6b7a85", 0.5, 0.6)}><boxGeometry args={[0.22, 4.4, 0.22]} /></mesh>)}
          <mesh position={[0, 4.4, 0]} castShadow material={mat("rack", "#6b7a85", 0.5, 0.6)}><boxGeometry args={[0.22, 0.22, 2.6]} /></mesh>
        </group>
      ))}
      {[-0.7, 0, 0.7].map((dz) => <mesh key={dz} position={[0, 4.68, -3 + dz]} rotation-z={Math.PI / 2} castShadow material={mat("rpipe", "#c9ccc8", 0.4, 0.6)}><cylinderGeometry args={[0.18, 0.18, 40, 20]} /></mesh>)}
      {/* the main LPG pipe on supports */}
      <mesh position={[0, P.pipeY, P.z]} rotation-z={Math.PI / 2} castShadow receiveShadow material={pipeMat}><cylinderGeometry args={[P.pipeR, P.pipeR, 40, 32, 1, true]} /></mesh>
      {[-12, -6, 6, 12].map((x) => <mesh key={x} position={[x, P.pipeY / 2, P.z]} castShadow material={mat("sup", "#8a8f93", 0.6, 0.4)}><boxGeometry args={[0.2, P.pipeY - P.pipeR, 0.5]} /></mesh>)}
      {[-3, 3].map((x) => <mesh key={x} position={[x, P.pipeY, P.z]} rotation-z={Math.PI / 2} castShadow material={mat("flange", "#7d8488", 0.4, 0.8)}><cylinderGeometry args={[P.pipeR * 1.3, P.pipeR * 1.3, 0.08, 32]} /></mesh>)}
      {see > 0.05 && (
        <group>
          <mesh position={[0, P.pipeY, P.z]} rotation-z={Math.PI / 2} material={flat("pliq", "#8cc7ff", 0.4 * see)}><cylinderGeometry args={[P.pipeR * 0.9, P.pipeR * 0.9, 40, 24]} /></mesh>
          {flowDots.map((d, i) => {
            const x = -20 + ((d.x * 40 + t * 0.06) % 40);
            const yellow = mixK > 0 && x > doseX && d.yel < 0.45 * mixK;
            return <mesh key={i} position={[x, P.pipeY + Math.cos(d.a) * d.r * P.pipeR * 0.8, P.z + Math.sin(d.a) * d.r * P.pipeR * 0.8]} scale={yellow ? 0.035 : 0.02} material={flat(yellow ? "pdy" : "pdw", yellow ? "#ffd21a" : "#e8f6ff", see * (yellow ? 1 : 0.8))}><sphereGeometry args={[1, 8, 6]} /></mesh>;
          })}
        </group>
      )}
      {/* the dosing skid */}
      <group position={[doseX, 0, P.z + 2.2]}>
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow material={mat("skid", "#55606a", 0.6, 0.5)}><boxGeometry args={[2.2, 0.2, 1.4]} /></mesh>
        <mesh position={[-0.5, 1.0, 0]} castShadow material={mat("dtank", "#f2c21b", 0.4, 0.3)}><cylinderGeometry args={[0.45, 0.45, 1.5, 32]} /></mesh>
        <mesh position={[-0.5, 1.75, 0]} castShadow material={mat("dtank", "#f2c21b", 0.4, 0.3)}><sphereGeometry args={[0.45, 32, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
        {tankLit > 0 && <sprite position={[-0.5, 1.2, 0.5]} scale={[1.6 * tankLit, 1.6 * tankLit, 1]}><spriteMaterial map={tex} color="#ffd84a" transparent opacity={0.45 * tankLit} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></sprite>}
        {/* the pump: a motor block and a turning flywheel */}
        <mesh position={[0.55, 0.45, 0]} castShadow material={mat("pumpb", "#2f5d8a", 0.45, 0.4)}><BevelGeometry args={[0.6, 0.5, 0.5]} /></mesh>
        <group position={[0.55, 0.45, 0.3]} rotation-z={-pump}>
          <mesh rotation-x={Math.PI / 2} castShadow material={mat("fly", "#9ea3aa", 0.35, 0.9)}><cylinderGeometry args={[0.2, 0.2, 0.05, 24]} /></mesh>
          <mesh position={[0.12, 0, 0.03]} material={mat("crank", "#d24a2a", 0.4, 0.3)}><boxGeometry args={[0.18, 0.04, 0.03]} /></mesh>
        </group>
        {/* the dosing line: up from the pump, over and down into the main pipe */}
        <mesh position={[0.55, 0.95, 0]} castShadow material={mat("dline", "#b5b9bd", 0.3, 0.8)}><cylinderGeometry args={[0.04, 0.04, 0.5, 12]} /></mesh>
        <mesh position={[0.55, 1.2, -1.1]} rotation-x={Math.PI / 2} castShadow material={mat("dline", "#b5b9bd", 0.3, 0.8)}><cylinderGeometry args={[0.04, 0.04, 2.2, 12]} /></mesh>
        {dose > 0 && [0, 1, 2, 3, 4].map((i) => {
          const a = ((t * 0.04 + i / 5) % 1);
          const z = -a * 2.2;
          const y = a > 0.85 ? 1.2 - (a - 0.85) * 4 * (1.2 - (P.pipeY - 0.05)) : 1.2;
          return <mesh key={i} position={[0.55, y + 0.02, z]} scale={0.06} material={flat("ddrop", "#ffd21a", dose)}><sphereGeometry args={[1, 12, 10]} /></mesh>;
        })}
      </group>
    </group>
  );
};

/** a turning filling carousel: a round platform (radius 2.4) with eight red cylinders on it turned by `turn`
 * (radians), the hero at the front (`heroSee`, `heroLevel`, `heroSpecks`) under a filling head whose clamp comes
 * down on `clamp` 0..1 */
export const Carousel: React.FC<{ t: number; turn: number; clamp: number; heroSee?: number; heroLevel?: number; heroSpecks?: number }> = ({ t, turn, clamp, heroSee = 0, heroLevel = 0, heroSpecks = 0 }) => {
  const R = 2.0;
  return (
    <group>
      <group rotation-y={turn}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={mat("carou", "#7b858c", 0.45, 0.6)}><cylinderGeometry args={[2.5, 2.5, 0.5, 64]} /></mesh>
        <mesh position={[0, 0.51, 0]} rotation-x={-Math.PI / 2} material={mat("caroutop", "#5d666c", 0.5, 0.6)}><ringGeometry args={[1.4, 2.5, 64]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * TAU - turn + Math.PI / 2; // world angle: the front slot (i = 0 at +z when turn = 0)
          const hero = i === 0;
          const la = (i / 8) * TAU;
          return (
            <group key={i} position={[Math.sin(la) * R, 0.5, Math.cos(la) * R]}>
              <group scale={2.2}>
                <Cylinder at={[0, 0, 0]} see={hero ? heroSee : 0} level={hero ? heroLevel : 0.75} specks={hero ? heroSpecks : 0} t={t} regulator={false} yaw={a} />
              </group>
            </group>
          );
        })}
      </group>
      {/* the filling head on a gantry arm over the front slot */}
      <mesh position={[0, 3.2, R + 1.3]} castShadow material={mat("post", "#2f5d8a", 0.45, 0.4)}><boxGeometry args={[0.25, 6.4, 0.25]} /></mesh>
      <mesh position={[0, 3.4, R + 0.6]} castShadow material={mat("arm", "#2f5d8a", 0.45, 0.4)}><boxGeometry args={[0.2, 0.2, 1.6]} /></mesh>
      <group position={[0, 3.3 - clamp * (3.3 - (0.5 + 1.55)), R]}>
        <mesh castShadow material={mat("head", "#f2c21b", 0.4, 0.3)}><BevelGeometry args={[0.32, 0.26, 0.32]} /></mesh>
        <mesh position={[0, -0.2, 0]} castShadow material={mat("headnz", "#9ea3aa", 0.3, 0.9)}><cylinderGeometry args={[0.06, 0.08, 0.16, 16]} /></mesh>
      </group>
      <mesh position={[0, (3.3 + 3.4) / 2 + 0.6 - clamp * 1.2, R]} material={mat("hosebl", "#1c1c1e", 0.6)}><cylinderGeometry args={[0.03, 0.03, 0.9 + clamp * 1.0, 10]} /></mesh>
    </group>
  );
};

export { RoundedBox };
