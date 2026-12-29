// The tank street (first made for v-20261228-71, "a car's petrol tank is shot: why doesn't it explode?"; its beats
// import it through videos/v-20261228-71/tankset.tsx). A dusty Indian side street at noon, in metres (ground y = 0):
// - the street runs along x; the red hatchback (`Hatchback`, hatchback.tsx, not edited here) is parked at the origin
//   with its front toward -x and its left side (the filler flap side) toward the camera at +z, a plastered boundary wall
//   behind it at z = `ST.wallZ`, a house with a black water tank on its roof behind the wall, a row of small shops with
//   half-rolled shutters, awnings and goods to the right (+x), a tea stall to the left, a concrete electric pole, a
//   neem tree, a parked scooter (`Scooter`), people standing well away (`Onlookers`);
// - `StreetSet` the street as it is; `filmSet` turns it into an action-film location (`FilmCrew`: a camera on a dolly
//   track, two lamps, a reflector, cones and tape, a crew who keep their distance);
// - the tank (`FuelTank`, fueltank.tsx, not edited here) where it sits under the rear seat (`tankMount`), or lifted out in
//   front of the car and turned so its cut faces the camera (`tankOut`);
// - effects: `PetrolJet` (a jet of petrol on a ballistic arc that breaks into drops), `Drips`, `Puddle` (a spreading wet
//   patch with an oily sheen), `Shimmer` (vapour rising off it, bending the light), `Vapour` (the rich vapour inside the
//   tank: soft swirling haze in a box), `AirSpecks` (the few specks of air in it, which `squeeze` pushes to the edges),
//   `MixPocket` (a pocket where vapour and air swirl together and burn blue on `lit`), `BurnGauge` (a gauge strip on the
//   tank wall: the narrow band where the mix can burn, its two figures from props, a needle that can swing past it),
//   `Fireball` (the film's fireball, run on `k` so it can grow and run back), `Tracer` (a film tracer streak),
//   `BulletHole` (a punched hole with chips), `CutLine` (a glowing cut traced round a box), `ChargeBox` (the stunt
//   crew's hidden charge, a taped box with its wire), `Spark`, `DustMotes`, `TestRig` (a test tank on a stand,
//   riddled with holes and dribbling into a tray, no fire);
// - camera: `CK` (a key in metres), `camPath`, `CamNow`; `TankWorld` the stage (a high noon sun, haze only far away).
// Pure functions of their props (no clocks, seeded random only); no figure is typed here: the gauge's figures are props.
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { DayStage, type V3 } from "./stage";
import type { GradeSpec } from "../grade";
import { camPath, CamNow, type PathKey } from "./jamnagar";
import { canvasTexture } from "../textures";
import { glowTexture } from "../core";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { Person } from "./models";
import { Bullet, CineCamera, Clapper, StudioLamp } from "./baraat";
import { FuelTank, TANK, tankJet } from "./fueltank";
import { CAR, CUT, FILLER, Hatchback, HOLE, TANK as CAR_TANK } from "./hatchback";

export { camPath, CamNow, Person, Bullet, FuelTank, TANK, tankJet, CAR, CUT, FILLER, Hatchback, HOLE, CAR_TANK };
export type { PathKey, V3 };

const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const addV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** 0 → 1 → 0 over `len` frames from `hit` (a punch) */
export const kick = (f: number, hit: number, len = 14) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
/** 0 → 1 eased over `len` frames from `a` */
export const k01 = (f: number, a: number, len: number) => smooth(a, a + Math.max(1, len), f);

// ---- the layout ---------------------------------------------------------------------------------------------------------

export const ST = {
  /** the boundary wall's face behind the car */
  wallZ: -2.7,
  /** the road's far edge (the shoulder runs from the wall to here) */
  roadZ: -1.3,
  /** the shops' fronts */
  shopZ: -3.4,
  /** where the parked scooter stands */
  scooter: [-4.6, 0, -1.7] as V3,
};

// ---- materials and textures ---------------------------------------------------------------------------------------------

const MATS = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  let m = MATS.get(key);
  if (!m) { m = make(); MATS.set(key, m); }
  return m;
}
const std = (key: string, color: string, roughness = 0.85, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  mat(key, () => finish(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })));
const basic = (key: string, color: string, opacity = 1) =>
  mat(key, () => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, toneMapped: false }));
const r = (seed: string, i: number) => random(`${seed}:${i}`);

/** calm speckle (small, low-contrast) over a base */
function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a: number) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.4 + r(seed, i * 5) * 0.6);
    g.fillStyle = cols[Math.floor(r(seed, i * 5 + 1) * cols.length)]!;
    const rad = r0 + r(seed, i * 5 + 2) * (r1 - r0);
    g.beginPath();
    g.ellipse(r(seed, i * 5 + 3) * w, r(seed, i * 5 + 4) * h, rad, rad * (0.6 + r(seed, i * 9) * 0.5), r(seed, i * 7) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

const repeatTex = (t: THREE.CanvasTexture, rx: number, ry: number) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
};

/** sun-bleached tarmac with dust blown over it, patched, an old oil stain or two */
const tarmacTex = () => canvasTexture("ts-tarmac", 1024, 1024, (g) => {
  g.fillStyle = "#6d6a66"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "tm1", 1024, 1024, 90, ["#77736d", "#66625d", "#7d7871"], 60, 180, 0.35);
  speckle(g, "tm2", 1024, 1024, 9000, ["#55524e", "#8a857d", "#4a4744", "#9a948a"], 0.8, 2.4, 0.5);
  speckle(g, "tm3", 1024, 1024, 40, ["#a58f72", "#b49c7c"], 50, 140, 0.18); // blown dust
  speckle(g, "tm4", 1024, 1024, 6, ["#3f3c39"], 30, 60, 0.18); // old oil stains
  // a patch of newer tar
  g.globalAlpha = 0.35; g.fillStyle = "#4f4c49"; g.fillRect(610, 280, 240, 170); g.globalAlpha = 1;
});

/** the packed-earth shoulder by the wall: pale dust, small stones, tyre marks */
const dustTex = () => canvasTexture("ts-dust", 1024, 1024, (g) => {
  g.fillStyle = "#b39a7a"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "ds1", 1024, 1024, 120, ["#bba283", "#a88f6f", "#c2aa8a"], 60, 200, 0.35);
  speckle(g, "ds2", 1024, 1024, 7000, ["#9a8263", "#cdb698", "#8b7558"], 0.8, 2.6, 0.5);
  speckle(g, "ds3", 1024, 1024, 260, ["#8f877c", "#a49b8e", "#7a7268"], 2, 5, 0.6);
  g.globalAlpha = 0.12; g.strokeStyle = "#7d6a52"; g.lineWidth = 26;
  for (const y of [300, 360, 690, 750]) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 20, 700, y - 25, 1024, y + 6); g.stroke(); }
  g.globalAlpha = 1;
});

/** old lime plaster painted `base`, faded, with damp at the foot and patches where it has peeled */
const plasterTex = (key: string, base: string) => canvasTexture(`ts-plaster-${key}`, 1024, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  speckle(g, `pl${key}1`, 1024, 512, 70, ["#ffffff", "#000000"], 40, 160, 0.05);
  speckle(g, `pl${key}2`, 1024, 512, 4000, ["#ffffff", "#5a5048"], 0.6, 1.8, 0.12);
  // damp rising from the foot
  const gr = g.createLinearGradient(0, 512, 0, 380);
  gr.addColorStop(0, "rgba(70,60,48,0.45)"); gr.addColorStop(1, "rgba(70,60,48,0)");
  g.fillStyle = gr; g.fillRect(0, 380, 1024, 132);
  // rain streaks from the coping
  g.globalAlpha = 0.1; g.fillStyle = "#4b4238";
  for (let i = 0; i < 26; i++) { const x = r(`pl${key}s`, i) * 1024; g.fillRect(x, 0, 3 + r(`pl${key}w`, i) * 6, 60 + r(`pl${key}h`, i) * 200); }
  // peeled patches showing the grey cement under the paint
  g.globalAlpha = 0.55; g.fillStyle = "#a59d92";
  for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(r(`pl${key}p`, i) * 1024, 120 + r(`pl${key}q`, i) * 300, 14 + r(`pl${key}r`, i) * 40, 8 + r(`pl${key}t`, i) * 22, r(`pl${key}u`, i), 0, TAU); g.fill(); }
  g.globalAlpha = 1;
});

/** a rolling shutter: corrugated galvanised slats, a little rust at the bottom */
const shutterTex = (key: string, tint: string) => canvasTexture(`ts-shutter-${key}`, 256, 512, (g) => {
  g.fillStyle = tint; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 12) {
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, y, 256, 3);
    g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, y + 8, 256, 3);
  }
  const gr = g.createLinearGradient(0, 512, 0, 420);
  gr.addColorStop(0, "rgba(120,60,30,0.5)"); gr.addColorStop(1, "rgba(120,60,30,0)");
  g.fillStyle = gr; g.fillRect(0, 420, 256, 92);
});

/** a striped canvas awning */
const awningTex = (key: string, a: string, b: string) => canvasTexture(`ts-awning-${key}`, 256, 64, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 64); }
  g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, 52, 256, 12);
});

/** an oily wet patch: dark and glossy, with a faint rainbow film swirling on it */
const sheenTex = () => canvasTexture("ts-sheen", 512, 512, (g) => {
  g.fillStyle = "#2a2724"; g.fillRect(0, 0, 512, 512);
  const cols = ["rgba(120,80,190,0.35)", "rgba(60,150,170,0.3)", "rgba(200,150,60,0.3)", "rgba(170,70,120,0.28)", "rgba(90,170,90,0.25)"];
  g.lineWidth = 9;
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = cols[i % cols.length]!;
    g.beginPath();
    const cx = 256 + (r("sh", i) - 0.5) * 300, cy = 256 + (r("sh2", i) - 0.5) * 300, rad = 20 + r("sh3", i) * 140;
    g.ellipse(cx, cy, rad, rad * (0.5 + r("sh4", i) * 0.5), r("sh5", i) * 3, 0, TAU * (0.4 + r("sh6", i) * 0.6));
    g.stroke();
  }
});

/** the petrol patch's face: warm amber with darker soaked streaks and only a faint rainbow film at its heart */
const amberSheenTex = () => canvasTexture("ts-sheen-amber", 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256);
  gr.addColorStop(0, "#c98a32"); gr.addColorStop(0.7, "#a86a20"); gr.addColorStop(1, "#7a4a16");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const cols = ["rgba(255,214,120,0.35)", "rgba(120,70,20,0.35)", "rgba(255,190,90,0.3)", "rgba(150,110,170,0.12)"];
  g.lineWidth = 8;
  for (let i = 0; i < 34; i++) {
    g.strokeStyle = cols[i % cols.length]!;
    g.beginPath();
    const cx = 256 + (r("sa", i) - 0.5) * 260, cy = 256 + (r("sa2", i) - 0.5) * 260, rad = 18 + r("sa3", i) * 130;
    g.ellipse(cx, cy, rad, rad * (0.5 + r("sa4", i) * 0.5), r("sa5", i) * 3, 0, TAU * (0.4 + r("sa6", i) * 0.6));
    g.stroke();
  }
});

// ---- the street -----------------------------------------------------------------------------------------------------------

/** a concrete electric pole with a crossarm, insulators and a few sagging wires along the street */
const Pole: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 4.2, 0]} castShadow receiveShadow material={std("ts-pole", "#b4afa6", 0.85)}><cylinderGeometry args={[0.1, 0.16, 8.4, 12]} /></mesh>
    <mesh position={[0, 7.9, 0]} castShadow material={std("ts-arm", "#5c6166", 0.5, 0.6)}><BevelGeometry args={[0.1, 0.1, 1.6]} /></mesh>
    {[-0.65, 0, 0.65].map((z) => <mesh key={z} position={[0, 8.05, z]} castShadow material={std("ts-ins", "#efece5", 0.25)}><cylinderGeometry args={[0.04, 0.055, 0.14, 12]} /></mesh>)}
    {/* the meter box and its cable */}
    <mesh position={[0, 2.2, 0.16]} castShadow material={std("ts-mbox", "#8a8f86", 0.6, 0.3)}><BevelGeometry args={[0.34, 0.46, 0.14]} /></mesh>
    <mesh position={[0, 5.2, 0.14]} material={std("ts-cable", "#1d1d1d", 0.6)}><cylinderGeometry args={[0.012, 0.012, 5.6, 6]} /></mesh>
  </group>
);

/** a wire from a to b sagging `sag` metres at mid-span */
const Sagging: React.FC<{ a: V3; b: V3; sag: number }> = ({ a, b, sag }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * sag * u * (1 - u), lerp(a[2], b[2], u))); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 5, false);
  }, [a[0], a[1], a[2], b[0], b[1], b[2], sag]);
  return <mesh geometry={geo} material={std("ts-wire", "#2b2b2b", 0.5, 0.3)} />;
};

/** a neem tree: a leaning trunk and a crown of dense small-leaf clumps */
const Neem: React.FC<{ at: V3; s?: number; seed?: string }> = ({ at, s = 1, seed = "nm" }) => {
  const leaf = std(`ts-leaf-${seed}`, "#4f6b2f", 0.9);
  const leaf2 = std(`ts-leaf2-${seed}`, "#5f7d36", 0.9);
  return (
    <group position={at} scale={s}>
      <mesh position={[0.15, 1.6, 0]} rotation-z={-0.1} castShadow material={std("ts-bark", "#5a4a3c", 0.95)}><cylinderGeometry args={[0.16, 0.26, 3.4, 10]} /></mesh>
      <mesh position={[0.6, 3.4, 0.2]} rotation-z={-0.6} castShadow material={std("ts-bark", "#5a4a3c", 0.95)}><cylinderGeometry args={[0.08, 0.14, 1.8, 8]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const a = r(`${seed}a`, i) * TAU, d = 0.4 + r(`${seed}d`, i) * 1.8;
        const p: V3 = [0.3 + Math.cos(a) * d, 3.9 + r(`${seed}y`, i) * 1.9, Math.sin(a) * d * 0.8];
        const k = 0.9 + r(`${seed}k`, i) * 0.8;
        return <mesh key={i} position={p} scale={[k * 1.2, k * 0.8, k]} castShadow material={i % 3 ? leaf : leaf2}><icosahedronGeometry args={[1, 1]} /></mesh>;
      })}
    </group>
  );
};

/** a small two-storey house behind the wall: plastered, grilled windows, a balcony and a black water tank on the roof */
const House: React.FC<{ at: V3; w: number; h: number; base: string; seed: string }> = ({ at, w, h, base, seed }) => {
  const wall = mat(`ts-house-${seed}`, () => finish(new THREE.MeshStandardMaterial({ map: repeatTex(plasterTex(seed, base), w / 6, h / 3), roughness: 0.92 })));
  const glass = std("ts-win", "#2e3438", 0.25, 0.1);
  const grille = std("ts-grille", "#3f4a44", 0.5, 0.5);
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow material={wall}><BevelGeometry args={[w, h, 5]} /></mesh>
      <mesh position={[0, h + 0.5, 2.3]} castShadow material={wall}><BevelGeometry args={[w, 1, 0.2]} /></mesh>
      {[0, 1].map((row) => [-1, 1].map((c) => (
        <group key={`${row}${c}`} position={[c * w * 0.25, 1.6 + row * 3, 2.51]}>
          <mesh material={glass}><planeGeometry args={[1.2, 1.3]} /></mesh>
          {[-0.4, -0.13, 0.13, 0.4].map((x) => <mesh key={x} position={[x, 0, 0.04]} material={grille}><boxGeometry args={[0.03, 1.3, 0.03]} /></mesh>)}
          <mesh position={[0, 0.72, 0.1]} castShadow material={wall}><BevelGeometry args={[1.5, 0.08, 0.3]} /></mesh>
        </group>
      )))}
      {/* the balcony with its railing */}
      <mesh position={[0, 3.05, 2.9]} castShadow receiveShadow material={wall}><BevelGeometry args={[w * 0.5, 0.16, 0.9]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-w * 0.24 + (i / 11) * w * 0.48, 3.55, 3.32]} material={grille}><boxGeometry args={[0.03, 0.9, 0.03]} /></mesh>)}
      <mesh position={[0, 4.0, 3.32]} material={grille}><boxGeometry args={[w * 0.5, 0.05, 0.05]} /></mesh>
      {/* the black water tank on the roof */}
      <group position={[w * 0.28, h, -0.6]}>
        <mesh position={[0, 0.75, 0]} castShadow material={std("ts-sintex", "#1c1c1e", 0.55)}><cylinderGeometry args={[0.65, 0.7, 1.5, 20]} /></mesh>
        <mesh position={[0, 1.55, 0]} castShadow material={std("ts-sintex", "#1c1c1e", 0.55)}><sphereGeometry args={[0.64, 20, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>
        {[0.3, 0.75, 1.2].map((y) => <mesh key={y} position={[0, y, 0]} material={std("ts-sintexr", "#2a2a2c", 0.5)}><torusGeometry args={[0.69, 0.02, 6, 30]} /></mesh>)}
      </group>
    </group>
  );
};

/** one small shop: plastered front, a shutter rolled half up over the dark inside, a striped awning, a blank coloured board,
 * goods on the step (crates, sacks) */
const Shop: React.FC<{ x: number; w: number; base: string; awn: [string, string]; board: string; up: number; seed: string }> = ({ x, w, base, awn, board, up, seed }) => {
  const wall = mat(`ts-shopw-${seed}`, () => finish(new THREE.MeshStandardMaterial({ map: plasterTex(`s${seed}`, base), roughness: 0.92 })));
  const shut = mat(`ts-shut-${seed}`, () => finish(new THREE.MeshStandardMaterial({ map: shutterTex(seed, "#8d9296"), roughness: 0.45, metalness: 0.5 })));
  const aw = mat(`ts-awn-${seed}`, () => new THREE.MeshStandardMaterial({ map: awningTex(seed, awn[0], awn[1]), roughness: 0.9, side: THREE.DoubleSide }));
  const H = 3.3, open = 2.4 * up;
  return (
    <group position={[x, 0, ST.shopZ]}>
      {/* the side piers and the lintel */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 - 0.2), H / 2, -0.3]} castShadow receiveShadow material={wall}><BevelGeometry args={[0.4, H, 0.9]} /></mesh>)}
      <mesh position={[0, H - 0.35, -0.3]} castShadow receiveShadow material={wall}><BevelGeometry args={[w, 0.7, 0.9]} /></mesh>
      {/* the upper storey */}
      <mesh position={[0, H + 1.6, -0.6]} castShadow receiveShadow material={wall}><BevelGeometry args={[w, 3.2, 1.6]} /></mesh>
      <mesh position={[0, H + 1.8, 0.21]} material={std("ts-win", "#2e3438", 0.25, 0.1)}><planeGeometry args={[w * 0.4, 1.1]} /></mesh>
      {/* the dark inside with shelves */}
      <mesh position={[0, 1.3, -0.7]} material={std("ts-inside", "#2b2622", 0.9)}><planeGeometry args={[w - 0.4, 2.6]} /></mesh>
      {[0.7, 1.3, 1.9].map((y) => <mesh key={y} position={[0, y, -0.55]} material={std("ts-shelf", "#6a5240", 0.8)}><boxGeometry args={[w - 0.5, 0.04, 0.3]} /></mesh>)}
      {[0.85, 1.45, 2.05].flatMap((y, j) => Array.from({ length: 6 }, (_, i) => (
        <mesh key={`${j}${i}`} position={[-w / 2 + 0.5 + i * (w - 1) / 5, y, -0.55]} material={std(`ts-good${(i + j) % 4}`, ["#c9453a", "#e2b33c", "#3f7fb3", "#e8e2d4"][(i + j) % 4]!, 0.6)}><boxGeometry args={[0.28, 0.24, 0.22]} /></mesh>
      )))}
      {/* the shutter, rolled up to `up` */}
      <mesh position={[0, (open + 2.6) / 2, -0.25]} material={shut}><planeGeometry args={[w - 0.4, Math.max(0.05, 2.6 - open)]} /></mesh>
      <mesh position={[0, 2.68, -0.18]} rotation-z={Math.PI / 2} castShadow material={std("ts-roll", "#7b8085", 0.4, 0.6)}><cylinderGeometry args={[0.13, 0.13, w - 0.3, 14]} /></mesh>
      {/* the awning */}
      <mesh position={[0, 2.55, 0.55]} rotation-x={-1.1} castShadow material={aw}><planeGeometry args={[w - 0.1, 1.5]} /></mesh>
      {/* the board */}
      <mesh position={[0, H - 0.35, 0.17]} castShadow material={std(`ts-board-${seed}`, board, 0.6)}><BevelGeometry args={[w - 0.5, 0.55, 0.05]} /></mesh>
      <mesh position={[0, H - 0.35, 0.2]} material={std(`ts-boardb-${seed}`, "#f1ead8", 0.6)}><planeGeometry args={[w * 0.5, 0.14]} /></mesh>
      {/* the step and the goods out front */}
      <mesh position={[0, 0.1, 0.35]} receiveShadow castShadow material={std("ts-step", "#a8a196", 0.85)}><BevelGeometry args={[w, 0.2, 0.7]} /></mesh>
      <RoundedBox args={[0.5, 0.32, 0.36]} radius={0.03} position={[-w / 2 + 0.6, 0.36, 0.5]} castShadow material={std("ts-crate", "#c44b2f", 0.7)} />
      <RoundedBox args={[0.5, 0.32, 0.36]} radius={0.03} position={[-w / 2 + 0.62, 0.69, 0.48]} castShadow material={std("ts-crate2", "#2f6fb3", 0.7)} />
      <mesh position={[w / 2 - 0.6, 0.45, 0.55]} scale={[1, 1.25, 0.9]} castShadow material={std("ts-sack", "#d9c9a3", 0.95)}><sphereGeometry args={[0.28, 14, 10]} /></mesh>
    </group>
  );
};

/** a tea stall at the street's left end: a wooden counter, a kettle on a stove, a bench */
const TeaStall: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 0.5, 0]} castShadow receiveShadow material={std("ts-counter", "#7a5a3e", 0.8)}><BevelGeometry args={[1.8, 1, 0.7]} /></mesh>
    <mesh position={[0, 2.3, 0.2]} rotation-x={-0.25} castShadow material={std("ts-tin", "#8a8f93", 0.45, 0.6)}><BevelGeometry args={[2.6, 0.04, 1.6]} /></mesh>
    {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, 1.15, 0.7]} castShadow material={std("ts-post", "#5a4632", 0.85)}><boxGeometry args={[0.07, 2.3, 0.07]} /></mesh>)}
    <mesh position={[0.4, 1.1, 0]} castShadow material={std("ts-stove", "#2a2a2a", 0.6, 0.4)}><cylinderGeometry args={[0.16, 0.18, 0.18, 14]} /></mesh>
    <mesh position={[0.4, 1.3, 0]} castShadow material={std("ts-kettle", "#c9cdd1", 0.3, 0.9)}><sphereGeometry args={[0.15, 16, 12]} /></mesh>
    <mesh position={[-0.4, 1.06, 0.1]} castShadow material={std("ts-glass", "#e8dcc0", 0.3)}><cylinderGeometry args={[0.03, 0.025, 0.08, 10]} /></mesh>
    <mesh position={[0.2, 0.42, 1.4]} castShadow receiveShadow material={std("ts-bench", "#6a4e36", 0.85)}><BevelGeometry args={[1.6, 0.08, 0.35]} /></mesh>
    {[-0.6, 0.6].map((x) => <mesh key={x} position={[0.2 + x, 0.2, 1.4]} material={std("ts-bench", "#6a4e36", 0.85)}><boxGeometry args={[0.06, 0.4, 0.3]} /></mesh>)}
  </group>
);

/** a scooter (an Indian step-through, metres, front toward +x local): apron, floorboard, seat, small wheels, handlebar with
 * mirrors and headlamp, a silencer down its right side; `hot` warms the silencer's tip */
export const Scooter: React.FC<{ at: V3; yaw?: number; color?: string; hot?: number }> = ({ at, yaw = 0, color = "#2f6fb3", hot = 0 }) => {
  const body = std(`ts-scoot-${color}`, color, 0.3, 0.15, { envMapIntensity: 1.2 });
  const black = std("ts-sblack", "#1a1a1a", 0.6);
  const tyre = std("ts-tyre", "#151515", 0.85);
  const chromeM = std("ts-chrome", "#d6d9dd", 0.12, 1);
  const silencer = mat("ts-silencer", () => finish(new THREE.MeshStandardMaterial({ color: "#3a3a3a", roughness: 0.4, metalness: 0.8, emissive: "#ff5a1a", emissiveIntensity: 0 })) as THREE.MeshStandardMaterial) as THREE.MeshStandardMaterial;
  silencer.emissiveIntensity = 0.6 * clamp01(hot);
  return (
    <group position={at} rotation-y={yaw}>
      {/* rear body under the seat */}
      <RoundedBox args={[0.8, 0.38, 0.5]} radius={0.16} position={[-0.32, 0.5, 0]} castShadow material={body} />
      <RoundedBox args={[0.62, 0.11, 0.3]} radius={0.05} position={[-0.3, 0.75, 0]} castShadow material={black} />
      {/* floorboard and the front apron */}
      <RoundedBox args={[0.55, 0.06, 0.34]} radius={0.02} position={[0.2, 0.28, 0]} castShadow material={black} />
      <RoundedBox args={[0.1, 0.62, 0.44]} radius={0.05} position={[0.52, 0.58, 0]} rotation-z={-0.18} castShadow material={body} />
      {/* steering column, handlebar, headlamp, mirrors */}
      <mesh position={[0.6, 0.85, 0]} rotation-z={-0.25} castShadow material={black}><cylinderGeometry args={[0.03, 0.03, 0.5, 8]} /></mesh>
      <RoundedBox args={[0.16, 0.12, 0.62]} radius={0.04} position={[0.67, 1.08, 0]} castShadow material={body} />
      <mesh position={[0.76, 1.08, 0]} rotation-z={-Math.PI / 2} material={std("ts-lamp", "#f4f2ea", 0.1)}><cylinderGeometry args={[0.06, 0.06, 0.03, 16]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0.64, 1.1, s * 0.36]} rotation-x={Math.PI / 2} material={black}><cylinderGeometry args={[0.018, 0.018, 0.14, 6]} /></mesh>
          <mesh position={[0.62, 1.3, s * 0.3]} material={black}><cylinderGeometry args={[0.008, 0.008, 0.3, 5]} /></mesh>
          <mesh position={[0.62, 1.45, s * 0.3]} scale={[0.4, 1, 1]} material={chromeM}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
        </group>
      ))}
      {/* wheels with hubs */}
      {[-0.5, 0.62].map((x) => (
        <group key={x} position={[x, 0.2, 0]}>
          <mesh rotation-x={Math.PI / 2} castShadow material={tyre}><torusGeometry args={[0.15, 0.055, 10, 22]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={std("ts-hub", "#9aa0a6", 0.35, 0.8)}><cylinderGeometry args={[0.1, 0.1, 0.08, 16]} /></mesh>
        </group>
      ))}
      {/* the front mudguard and the silencer */}
      <mesh position={[0.62, 0.33, 0]} rotation-x={Math.PI / 2} rotation-z={0.3} material={body}><torusGeometry args={[0.2, 0.04, 6, 14, Math.PI * 0.9]} /></mesh>
      <mesh position={[-0.42, 0.26, 0.23]} rotation-z={Math.PI / 2 - 0.12} castShadow material={silencer}><cylinderGeometry args={[0.055, 0.045, 0.55, 14]} /></mesh>
      <mesh position={[-0.12, 0.3, 0.22]} material={chromeM}><BevelGeometry args={[0.22, 0.13, 0.02]} /></mesh>
    </group>
  );
};

/** people of the street, standing well away from the car (feet, facing, shirt) */
export const ONLOOKERS: { at: V3; yaw: number; shirt: string }[] = [
  { at: [9.4, 0, -2.6], yaw: Math.PI * 0.92, shirt: "#e8e2cf" },
  { at: [12.6, 0, -1.4], yaw: Math.PI * 1.05, shirt: "#3a6fb0" },
  { at: [13.4, 0, -2.2], yaw: Math.PI * 0.95, shirt: "#c9532e" },
  { at: [-9.4, 0, -1.3], yaw: 0.1, shirt: "#7a3f8a" },
];
/** a standing person's relaxed hands (world points) for feet `at` facing `yaw` (lifted by `up`) */
export function restHands(at: V3, yaw = 0, up = 0): [V3, V3] {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const p = (lx: number, ly: number, lz: number): V3 => [at[0] + lx * c + lz * s, at[1] + ly, at[2] - lx * s + lz * c];
  return [p(0.08, 0.86 + up, -0.27), p(0.08, 0.86 + up * 0.4, 0.27)];
}
/** the onlookers, breathing and shifting; `back` 0..1 steps them further away, `point` raises the first one's arm */
export const Onlookers: React.FC<{ t: number; back?: number; point?: number; skip?: number[] }> = ({ t, back = 0, point = 0, skip = [] }) => (
  <group>
    {ONLOOKERS.map((o, i) => {
      if (skip.includes(i)) return null;
      const at: V3 = [o.at[0] + Math.sign(o.at[0]) * 1.6 * back, 0, o.at[2] - 0.6 * back];
      const hands = i === 1 && point > 0.02
        ? [addV(at, [-0.55 * point, 1.35 + 0.15 * point, 0.15]), restHands(at, o.yaw)[1]] as [V3, V3]
        : restHands(at, o.yaw, i === 2 ? 0.1 + 0.05 * Math.sin(t * 0.07) : 0);
      return <Person key={i} feet={at} yaw={o.yaw} hands={hands} lean={0.05 + 0.02 * Math.sin(t * 0.05 + i)} shirt={o.shirt} />;
    })}
  </group>
);

/** the street at noon: road, dusty shoulder, the wall behind the car, a house over it, the shops, a tea stall, a pole, a
 * neem tree, a parked scooter (`scooterHot` warms its silencer) and the onlookers (`people`) */
export const StreetSet: React.FC<{ t: number; people?: boolean; back?: number; point?: number; scooterHot?: number; scooterAt?: V3; scooterYaw?: number }> = ({ t, people = true, back = 0, point = 0, scooterHot = 0, scooterAt = ST.scooter, scooterYaw = 0.25 }) => {
  const road = mat("ts-road", () => finish(new THREE.MeshStandardMaterial({ map: repeatTex(tarmacTex(), 10, 2.4), roughness: 0.9 })));
  const dust = mat("ts-dustm", () => finish(new THREE.MeshStandardMaterial({ map: repeatTex(dustTex(), 12, 1.2), roughness: 0.97 })));
  const wall = mat("ts-wall", () => finish(new THREE.MeshStandardMaterial({ map: repeatTex(plasterTex("wall", "#d7c08f"), 2.4, 1), roughness: 0.93 })));
  const coping = std("ts-coping", "#9d968a", 0.85);
  return (
    <group>
      {/* the road and the far shoulder */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 4.2]} receiveShadow material={road}><planeGeometry args={[120, 11]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.002, -8]} receiveShadow material={dust}><planeGeometry args={[120, 14]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 13]} receiveShadow material={dust}><planeGeometry args={[120, 7]} /></mesh>
      {/* a crumbled road edge */}
      {Array.from({ length: 30 }, (_, i) => (
        <mesh key={i} position={[-30 + i * 2 + r("re", i), 0.01, ST.roadZ + 0.02 + r("rz", i) * 0.1]} rotation-y={r("ry", i)} scale={[0.5 + r("rs", i) * 0.8, 0.02, 0.15 + r("rt", i) * 0.2]} receiveShadow material={std("ts-edge", "#5f5b56", 0.9)}>
          <cylinderGeometry args={[1, 1, 1, 7]} />
        </mesh>
      ))}
      {/* the boundary wall behind the car, its coping and a green iron gate */}
      <mesh position={[-1.2, 1.25, ST.wallZ - 0.12]} castShadow receiveShadow material={wall}><BevelGeometry args={[11, 2.5, 0.24]} /></mesh>
      <mesh position={[-1.2, 2.56, ST.wallZ - 0.12]} castShadow material={coping}><BevelGeometry args={[11.1, 0.12, 0.36]} /></mesh>
      <mesh position={[-1.2, 0.14, ST.wallZ + 0.01]} receiveShadow material={std("ts-plinth", "#8f877b", 0.9)}><BevelGeometry args={[11, 0.28, 0.06]} /></mesh>
      <group position={[-7.6, 0, ST.wallZ - 0.1]}>
        {[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 1.4, 0]} castShadow material={wall}><BevelGeometry args={[0.45, 2.8, 0.45]} /></mesh>)}
        <mesh position={[0, 1.05, 0]} material={std("ts-gate", "#3f6a4c", 0.5, 0.5)}><BevelGeometry args={[1.75, 1.9, 0.04]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.8 + i * 0.2, 1.05, 0.04]} material={std("ts-gatebar", "#2f5038", 0.5, 0.5)}><boxGeometry args={[0.03, 1.8, 0.03]} /></mesh>)}
      </group>
      <House at={[-1.5, 0, -8.6]} w={10} h={6.2} base="#e3d6bd" seed="h1" />
      <House at={[-12.5, 0, -9.4]} w={8} h={6.6} base="#c9d7cf" seed="h2" />
      <Neem at={[3.6, 0, -4.4]} s={1.15} seed="n1" />
      <Neem at={[-14, 0, -5]} s={1} seed="n2" />
      {/* the shops to the right, the tea stall to the left */}
      <Shop x={6.5} w={3.6} base="#e6d3b3" awn={["#2f6fb3", "#e9e4d6"]} board="#d6452f" up={0.75} seed="a" />
      <Shop x={10.2} w={3.6} base="#d9e2d6" awn={["#2e8b57", "#efe9d8"]} board="#2f6fb3" up={1} seed="b" />
      <Shop x={13.9} w={3.6} base="#ecd9a6" awn={["#c7362b", "#f1ead6"]} board="#e0a92e" up={0.55} seed="c" />
      <Shop x={17.6} w={3.6} base="#e8c8b8" awn={["#6c4a9a", "#efe9d8"]} board="#2e8b57" up={1} seed="d" />
      <TeaStall at={[-10.8, 0, -2.6]} />
      <Pole at={[-5.6, 0, -2.1]} />
      <Pole at={[16, 0, -2.1]} />
      <Sagging a={[-5.6, 8.0, -2.1]} b={[16, 8.0, -2.1]} sag={0.7} />
      <Sagging a={[-5.6, 8.0, -2.75]} b={[16, 8.0, -2.75]} sag={0.75} />
      <Sagging a={[-5.6, 8.0, -1.45]} b={[16, 8.0, -1.45]} sag={0.65} />
      <Scooter at={scooterAt} yaw={scooterYaw} hot={scooterHot} />
      {/* a few stones and a dry tuft on the shoulder */}
      {Array.from({ length: 26 }, (_, i) => (
        <mesh key={`s${i}`} position={[-12 + r("st", i) * 26, 0.02, -2.5 + r("sz", i) * 1.1]} rotation={[r("sa", i), r("sb", i), 0]} scale={0.03 + r("sc", i) * 0.06} castShadow material={std("ts-stone", "#8e877c", 0.9)}>
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
      {people && <Onlookers t={t} back={back} point={point} />}
    </group>
  );
};

// ---- the film set ---------------------------------------------------------------------------------------------------------

/** the film's location on the same street: a cine camera on a dolly track facing the car from across the road, two lamps,
 * a white reflector, orange cones with tape across the road, two crew (one holding the clapper), all well away */
export const FilmCrew: React.FC<{ f: number; clap?: number; at?: V3 }> = ({ f, clap = 0, at = [0, 0, 0] }) => (
  <group position={at}>
    {/* the dolly track across the road's far side */}
    {[-0.35, 0.35].map((z) => <mesh key={z} position={[1.5, 0.03, 7.4 + z]} rotation-z={Math.PI / 2} castShadow material={std("ts-rail", "#9ea3aa", 0.35, 0.9)}><cylinderGeometry args={[0.025, 0.025, 6, 8]} /></mesh>)}
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-1.4 + i * 0.72, 0.015, 7.4]} receiveShadow material={std("ts-sleeper", "#5a4632", 0.85)}><boxGeometry args={[0.1, 0.03, 0.9]} /></mesh>)}
    <CineCamera at={[1.2 + 0.4 * Math.sin(f * 0.01), 0.04, 7.4]} yaw={Math.PI / 2} f={f} />
    <StudioLamp at={[-2.6, 0, 5.8]} aim={[0, 0.8, 0]} on={1} />
    <StudioLamp at={[4.8, 0, 6.1]} aim={[0.8, 0.8, 0]} on={1} />
    {/* the reflector */}
    <group position={[-3.6, 0, 3.4]} rotation-y={0.7}>
      <mesh position={[0, 1.3, 0]} castShadow material={std("ts-refl", "#f3f1ea", 0.4, 0, { side: THREE.DoubleSide })}><planeGeometry args={[1.3, 1.3]} /></mesh>
      <mesh position={[0, 0.6, -0.05]} material={std("ts-rstand", "#222", 0.5, 0.6)}><cylinderGeometry args={[0.015, 0.015, 1.2, 6]} /></mesh>
    </group>
    {/* cones and safety tape across the road */}
    {[-6.5, -3.2, 5.6, 8.8].map((x, i) => (
      <group key={i} position={[x, 0, 9.8]}>
        <mesh position={[0, 0.3, 0]} castShadow material={std("ts-cone", "#f05a1f", 0.6)}><coneGeometry args={[0.16, 0.6, 16]} /></mesh>
        <mesh position={[0, 0.36, 0]} material={std("ts-coneb", "#f4f2ea", 0.5)}><cylinderGeometry args={[0.085, 0.105, 0.08, 16]} /></mesh>
      </group>
    ))}
    <Sagging a={[-6.5, 0.55, 9.8]} b={[-3.2, 0.55, 9.8]} sag={0.06} />
    <Sagging a={[5.6, 0.55, 9.8]} b={[8.8, 0.55, 9.8]} sag={0.06} />
    {/* the crew by the camera */}
    <Person feet={[0.2, 0, 8.6]} yaw={Math.PI / 2 + 0.2} hands={[[0.45, 1.25, 7.95], [0.0, 0.9, 8.4]]} lean={0.06} shirt="#202226" />
    <Person feet={[2.6, 0, 8.3]} yaw={Math.PI / 2 - 0.3} hands={restHands([2.6, 0, 8.3], Math.PI / 2 - 0.3, 0.25)} lean={0.05 + 0.02 * Math.sin(f * 0.06)} shirt="#d8c34a" />
    <Clapper at={[0.5, 1.25, 7.9]} clap={clap} yaw={0.2} />
  </group>
);

/** the stunt crew's hidden charge: a small grey box taped in place, a wire running away from it; `glow` 0..1 the moment it
 * fires (a flash). Drawn as a closed box: no inside, no parts, never how it is made */
export const ChargeBox: React.FC<{ at: V3; yaw?: number; glow?: number; wireTo?: V3 }> = ({ at, yaw = 0, glow = 0, wireTo }) => {
  const tape = std("ts-tape", "#b9b49f", 0.8);
  const wire = useMemo(() => {
    if (!wireTo) return null;
    const a = new THREE.Vector3(...at), b = new THREE.Vector3(...wireTo);
    const mid = a.clone().lerp(b, 0.5); mid.y = Math.min(a.y, b.y) - 0.02;
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().lerp(mid, 0.5).setY(0.02), mid.setY(0.01), b]), 40, 0.006, 5, false);
  }, [at[0], at[1], at[2], wireTo?.[0], wireTo?.[1], wireTo?.[2]]);
  return (
    <group>
      <group position={at} rotation-y={yaw}>
        <RoundedBox args={[0.24, 0.12, 0.16]} radius={0.015} castShadow material={std("ts-cbox", "#5d6166", 0.55, 0.3)} />
        {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0, 0]} material={tape}><boxGeometry args={[0.05, 0.125, 0.165]} /></mesh>)}
      </group>
      {wire && <mesh geometry={wire} material={std("ts-cwire", "#c2361f", 0.6)} />}
      {glow > 0.01 && <Glow at={at} s={1.2 * glow} color="#fff0b8" o={glow} />}
    </group>
  );
};

// ---- small light effects ----------------------------------------------------------------------------------------------------

/** a soft additive glow sprite (metres) */
export const Glow: React.FC<{ at: V3; s: number | [number, number]; color: string; o: number; normal?: boolean }> = ({ at, s, color, o, normal = false }) => {
  if (o <= 0.005) return null;
  const [w, h] = typeof s === "number" ? [s, s] : s;
  return (
    <sprite position={at} scale={[w, h, 1]} renderOrder={6}>
      <spriteMaterial map={glowTexture()} color={color} transparent depthWrite={false} opacity={Math.min(1, o)} blending={normal ? THREE.NormalBlending : THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};
/** a soft, non-glowing haze sprite (dust, smoke, vapour) */
export const Soft: React.FC<{ at: V3; s: number | [number, number]; color: string; o: number; rot?: number; order?: number; over?: boolean }> = ({ at, s, color, o, rot = 0, order = 0, over = false }) => {
  if (o <= 0.004) return null;
  const [w, h] = typeof s === "number" ? [s, s] : s;
  return (
    <sprite position={at} scale={[w, h, 1]} renderOrder={order}>
      <spriteMaterial map={glowTexture()} color={color} transparent depthWrite={false} depthTest={!over} opacity={Math.min(1, o)} rotation={rot} />
    </sprite>
  );
};

/** dust motes drifting in the sun round `at` within `r` metres (`t` frames) */
export const DustMotes: React.FC<{ at: V3; r: number; t: number; n?: number; seed?: string; size?: number }> = ({ at, r: rad, t, n = 30, seed = "dm", size = 0.01 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const u = (t * 0.004 + random(`${seed}u${i}`)) % 1;
      const p: V3 = [at[0] + (random(`${seed}x${i}`) - 0.5) * 2 * rad + Math.sin(t * 0.02 + i) * rad * 0.1, at[1] + (u - 0.5) * rad, at[2] + (random(`${seed}z${i}`) - 0.5) * 2 * rad];
      return <Glow key={i} at={p} s={size * (0.6 + random(`${seed}s${i}`))} color="#fff3d8" o={0.5 * Math.sin(Math.PI * u)} />;
    })}
  </group>
);

/** a tiny spark: a white-hot point and a few bright bits flying out from `hit` (frames) for `len` frames */
export const Spark: React.FC<{ at: V3; f: number; hit: number; len?: number; s?: number; seed?: string; solid?: boolean }> = ({ at, f, hit, len = 10, s = 1, seed = "sp", solid = false }) => {
  if (f < hit || f > hit + len) return null;
  const u = (f - hit) / len;
  // `solid`: drawn in plain orange over a pale background (additive light vanishes on cream or white)
  return (
    <group>
      <Glow at={at} s={0.06 * s * (1 - u)} color={solid ? "#ff7a12" : "#fff6d0"} o={1 - u} normal={solid} />
      <Glow at={at} s={0.16 * s * (1 - u)} color="#ffb04a" o={0.7 * (1 - u)} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = random(`${seed}a${i}`) * TAU, e = random(`${seed}e${i}`) * 0.8;
        const d = 0.08 * s * u * (0.6 + random(`${seed}d${i}`));
        return <Glow key={i} at={[at[0] + Math.cos(a) * d, at[1] + Math.sin(e) * d - 0.04 * u * u, at[2] + Math.sin(a) * d]} s={0.012 * s * (solid ? 1.6 : 1)} color={solid ? "#e8560c" : "#ffd27a"} o={1 - u} normal={solid} />;
      })}
    </group>
  );
};

// ---- petrol ---------------------------------------------------------------------------------------------------------------

const petrolMat = () => mat("ts-petrol", () => new THREE.MeshPhysicalMaterial({ color: "#e0a63a", roughness: 0.05, metalness: 0, transmission: 0.35, transparent: true, opacity: 0.78, ior: 1.42, clearcoat: 1, depthWrite: false }));
const G = 9.81;

/** a point on a jet leaving `from` along `dir` (unit, any direction) at `v` m/s after `s` seconds */
export function jetPoint(from: V3, dir: V3, v: number, s: number): V3 {
  return [from[0] + dir[0] * v * s, from[1] + dir[1] * v * s - 0.5 * G * s * s, from[2] + dir[2] * v * s];
}
/** the seconds a jet takes to fall from `from` to the ground at `ground` */
export function jetTime(from: V3, dir: V3, v: number, ground = 0): number {
  const a = 0.5 * G, b = -dir[1] * v, c = -(from[1] - ground);
  return (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
}

/** a jet of petrol on its arc: a glossy amber stream from `from` along `dir` at `v` m/s to the ground, thinning toward its
 * end where it breaks into drops that fly on and splash; `k` 0..1 how much flows (it grows out from the hole and shrinks
 * back), `t` frames, `w` its width */
export const PetrolJet: React.FC<{ from: V3; dir: V3; v: number; k: number; t: number; w?: number; ground?: number; seed?: string; hit?: number }> = ({ from, dir, v: v0, k, t, w: w0 = 0.012, ground = 0, seed = "pj", hit = -99 }) => {
  // `hit` (a frame): a surge on its word, the jet thrown further and thicker
  const surge = kick(t, hit, 14);
  const v = v0 * (1 + 0.22 * surge), w = w0 * (1 + 0.3 * surge);
  const T = jetTime(from, dir, v, ground);
  const reach = clamp01(k);
  const geo = useMemo(() => {
    if (reach < 0.02) return null;
    const pts: THREE.Vector3[] = [];
    const n = 28;
    for (let i = 0; i <= n; i++) pts.push(new THREE.Vector3(...jetPoint(from, dir, v, (i / n) * T * reach * 0.82)));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 1, 8, false);
    // taper the tube: full at the hole, thin where it breaks up
    const pos = g.attributes.position as THREE.BufferAttribute;
    const path = new THREE.CatmullRomCurve3(pts);
    const ring = 9;
    for (let seg = 0; seg <= 48; seg++) {
      const u = seg / 48;
      const c = path.getPointAt(u);
      const rad = w * (1 - 0.65 * u) * (1 + 0.12 * Math.sin(u * 30 + t * 0.9));
      for (let j = 0; j < ring; j++) {
        const idx = seg * ring + j;
        const p = new THREE.Vector3(pos.getX(idx), pos.getY(idx), pos.getZ(idx)).sub(c);
        p.normalize().multiplyScalar(rad).add(c);
        pos.setXYZ(idx, p.x, p.y, p.z);
      }
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }, [from[0], from[1], from[2], dir[0], dir[1], dir[2], Math.round(v * 100), Math.round(reach * 60), Math.round(t), w]);
  if (!geo) return null;
  const pm = petrolMat();
  return (
    <group>
      <mesh geometry={geo} material={pm} />
      {/* drops breaking off its end and flying on to the ground */}
      {Array.from({ length: 16 }, (_, i) => {
        const ph = (t / 30 / Math.max(0.05, T * 0.35) + random(`${seed}p${i}`)) % 1;
        const s = T * reach * (0.78 + 0.22 * ph);
        const p = jetPoint(from, dir, v * (0.94 + 0.12 * random(`${seed}v${i}`)), s);
        if (p[1] < ground) return null;
        const sz = w * (0.5 + 0.7 * random(`${seed}s${i}`));
        return <mesh key={i} position={[p[0] + (random(`${seed}x${i}`) - 0.5) * w * 3, p[1], p[2] + (random(`${seed}z${i}`) - 0.5) * w * 3]} scale={[sz, sz * 1.4, sz]} material={pm}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
      {/* the splash where it lands */}
      {reach > 0.9 && Array.from({ length: 8 }, (_, i) => {
        const land = jetPoint(from, dir, v, T);
        const u = (t * 0.09 + random(`${seed}q${i}`)) % 1;
        const a = random(`${seed}a${i}`) * TAU, d = 0.06 * u;
        const y = ground + 0.05 * Math.sin(Math.PI * u);
        return <mesh key={`s${i}`} position={[land[0] + Math.cos(a) * d, y, land[2] + Math.sin(a) * d]} scale={w * 0.4} material={pm}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

/** petrol dripping from `from` to the ground: a drop swells, lets go and falls (stretched), a little splash ring on landing;
 * `rate` drops a second, `k` 0..1 how fast it runs (1 = a steady thin stream) */
export const Drips: React.FC<{ from: V3; ground?: number; t: number; rate?: number; k?: number; seed?: string; s?: number }> = ({ from, ground = 0, t, rate = 2.5, k = 0, seed = "dr", s = 1 }) => {
  const pm = petrolMat();
  const H = Math.max(0.02, from[1] - ground);
  const fall = Math.sqrt((2 * H) / G) * 30; // frames
  const period = 30 / rate;
  const out: React.ReactNode[] = [];
  const ph = t % period;
  // the hanging drop swelling at the hole
  const grow = ph / period;
  out.push(<mesh key="h" position={[from[0], from[1] - 0.004 * s * grow, from[2]]} scale={[0.006 * s * (0.5 + grow), 0.008 * s * (0.5 + grow * 1.4), 0.006 * s * (0.5 + grow)]} material={pm}><sphereGeometry args={[1, 12, 10]} /></mesh>);
  for (let n = 0; n < 4; n++) {
    const age = ph + n * period;
    if (age > fall + 8) continue;
    if (age <= fall) {
      const u = age / fall, y = from[1] - H * u * u;
      out.push(<mesh key={n} position={[from[0], y, from[2]]} scale={[0.005 * s, 0.009 * s * (1 + 1.5 * u), 0.005 * s]} material={pm}><sphereGeometry args={[1, 10, 8]} /></mesh>);
    } else {
      const u = (age - fall) / 8;
      out.push(<mesh key={n} position={[from[0], ground + 0.002, from[2]]} rotation-x={-Math.PI / 2} scale={0.01 * s + 0.03 * s * u} material={mat("ts-ring", () => new THREE.MeshBasicMaterial({ color: "#f0c56a", transparent: true, opacity: 0.5, depthWrite: false }))}><ringGeometry args={[0.8, 1, 24]} /></mesh>);
    }
  }
  // a steady thin stream once it runs fast
  if (k > 0.05) out.push(<mesh key="st" position={[from[0], ground + H / 2, from[2]]} scale={[0.003 * s * k, H, 0.003 * s * k]} material={pm}><cylinderGeometry args={[1, 0.6, 1, 8]} /></mesh>);
  void random(seed);
  return <group>{out}</group>;
};

/** a wet patch of petrol spreading on the road from `at`: dark, glossy, a faint rainbow film; `r` its radius in metres
 * (it grows as the caller raises it), `t` frames (the film slowly turns), a wavy, seeded edge */
export const Puddle: React.FC<{ at: V3; r: number; t: number; seed?: string; stretch?: [number, number]; hit?: number }> = ({ at, r: rad0, t, seed = "pd", stretch = [1, 1], hit = -99 }) => {
  // `hit` (a frame, read against `t`): a surge of petrol pushes its edge out with a ripple
  const rad = rad0 * (1 + 0.12 * kick(t, hit, 18));
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      const w = 1 + 0.14 * Math.sin(a * 3 + random(`${seed}a`) * 6) + 0.09 * Math.sin(a * 5 + random(`${seed}b`) * 6) + 0.05 * Math.sin(a * 9);
      const x = Math.cos(a) * w * stretch[0], y = Math.sin(a) * w * stretch[1];
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    return new THREE.ShapeGeometry(sh, 2);
  }, [seed, stretch[0], stretch[1]]);
  const sheen = useMemo(() => {
    // amber petrol on dust (2026-12-28: a mirror-clear coat reflected the noon sky and read as blue water): an amber body
    // that glows a little from inside, a soft satin coat and almost no environment reflection
    const m = new THREE.MeshPhysicalMaterial({ map: amberSheenTex(), color: "#f0b54a", emissive: "#7a4608", emissiveIntensity: 0.55, roughness: 0.32, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.08, transparent: true, opacity: 0.86, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    return m;
  }, []);
  if (rad < 0.005) return null;
  sheen.map!.rotation = t * 0.002;
  return (
    <group position={[at[0], (at[1] ?? 0) + 0.003, at[2]]} rotation-x={-Math.PI / 2}>
      <mesh geometry={geo} scale={[rad, rad, 1]} material={sheen} renderOrder={2} />
      {/* a darker wet rim where it soaks into the dust */}
      <mesh geometry={geo} scale={[rad * 1.07, rad * 1.07, 1]} position={[0, 0, -0.001]} material={mat("ts-wetrim", () => new THREE.MeshBasicMaterial({ color: "#3a2208", transparent: true, opacity: 0.3, depthWrite: false }))} renderOrder={1} />
    </group>
  );
};

/** vapour rising off a puddle into the open air: faint wavering haze columns that drift with the breeze (`t` frames, `k`
 * 0..1 how much, `r` the puddle's radius); `reach` leans the haze toward a point (the vapour finding the air) */
export const Shimmer: React.FC<{ at: V3; r: number; t: number; k: number; reach?: V3 | null; seed?: string; n?: number; o?: number; tint?: string }> = ({ at, r: rad, t, k, reach = null, seed = "sm", n = 26, o: o0 = 0.16, tint }) => {
  if (k < 0.02) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (t * 0.012 + random(`${seed}u${i}`)) % 1;
        const a = random(`${seed}a${i}`) * TAU, d = rad * Math.sqrt(random(`${seed}d${i}`));
        let p: V3 = [at[0] + Math.cos(a) * d, 0.02 + u * 0.45 * (0.6 + rad), at[2] + Math.sin(a) * d * 0.8];
        if (reach) p = mixV(p, [reach[0], reach[1] * u, reach[2]], 0.6 * u);
        p = [p[0] + Math.sin(t * 0.08 + i * 1.7) * 0.03, p[1], p[2] + Math.cos(t * 0.07 + i) * 0.02];
        const s = (0.12 + 0.25 * u) * (0.6 + rad);
        return <Soft key={i} at={p} s={[s * 0.6, s]} color={tint ?? (i % 3 ? "#d8d2e6" : "#cfd8c8")} o={o0 * k * Math.sin(Math.PI * u)} rot={Math.sin(t * 0.05 + i) * 0.3} />;
      })}
    </group>
  );
};

// ---- inside the tank ---------------------------------------------------------------------------------------------------------

/** a box in world metres: [min, max] */
export type Box = [V3, V3];
const inBox = (b: Box, u: V3): V3 => [lerp(b[0][0], b[1][0], u[0]), lerp(b[0][1], b[1][1], u[1]), lerp(b[0][2], b[1][2], u[2])];

/** the rich petrol vapour filling `box`: soft swirling haze puffs (pale amber-grey), `k` 0..1 how dense, `rise` 0..1 how far
 * up from the bottom it has risen (it swirls up off the liquid), `t` frames */
export const Vapour: React.FC<{ box: Box; k: number; rise?: number; t: number; n?: number; seed?: string; tint?: string; f?: number; hit?: number; o?: number; puff?: boolean }> = ({ box, k: k0, rise = 1, t, n = 40, seed = "vp", tint = "#e8d6a8", f = 0, hit = -99, o: o0 = 0.2, puff = false }) => {
  // `hit` (a frame, read against `f`): the haze swells and thickens for a moment on its word
  const k = k0 * (1 + 0.5 * kick(f, hit, 16));
  if (k < 0.01) return null;
  const size = (1 + 0.25 * kick(f, hit, 16)) * Math.min(box[1][0] - box[0][0], box[1][1] - box[0][1]) * 0.9;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const ux = (random(`${seed}x${i}`) + 0.03 * Math.sin(t * 0.03 + i * 2.1)) % 1;
        const uy = clamp01(random(`${seed}y${i}`) * rise + 0.04 * Math.sin(t * 0.04 + i));
        const uz = random(`${seed}z${i}`);
        const p = inBox(box, [Math.abs(ux), uy, uz]);
        const s = size * (0.5 + random(`${seed}s${i}`) * 0.7);
        // `puff`: firm billowing puffs (the soft glow sprites stayed too faint on the pale cut face)
        if (puff) return <Puff key={i} at={p} s={s * 1.1} color={i % 4 ? tint : "#b89848"} o={o0 * k * (0.5 + 0.3 * Math.sin(t * 0.05 + i))} rot={t * 0.004 * (i % 2 ? 1 : -1) + i} />;
        return <Soft key={i} at={p} s={[s * 1.3, s * 0.8]} color={i % 4 ? tint : "#d9c48e"} o={o0 * k * (0.6 + 0.4 * Math.sin(t * 0.05 + i))} rot={t * 0.004 * (i % 2 ? 1 : -1) + i} order={5} />;
      })}
    </group>
  );
};

/** the few specks of air inside the tank: small pale-blue beads drifting in `box`; `n` how many, `k` 0..1 shown, `squeeze`
 * 0..1 pushes them out to the walls (thick vapour leaves them no room), `toward` gathers them into a pocket at a point */
export const AirSpecks: React.FC<{ box: Box; n: number; k: number; t: number; squeeze?: number; toward?: V3 | null; gather?: number; seed?: string; s?: number; front?: boolean }> = ({
  box, n, k, t, squeeze = 0, toward = null, gather = 0, seed = "as", s = 1, front = false,
}) => {
  if (k < 0.01) return null;
  const c: V3 = mixV(box[0], box[1], 0.5);
  // `front`: drawn over the cut tank's section (seen through the cut, never hidden by its haze or caps)
  const m = front
    ? mat("ts-air-front", () => new THREE.MeshStandardMaterial({ color: "#bfe3ff", emissive: "#5fb2ff", emissiveIntensity: 1.3, roughness: 0.3, transparent: true, opacity: 0.95, depthTest: false }))
    : mat("ts-air", () => new THREE.MeshStandardMaterial({ color: "#bfe3ff", emissive: "#7cc4ff", emissiveIntensity: 0.9, roughness: 0.3, transparent: true, opacity: 0.95 }));
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        let p = inBox(box, [
          clamp01(random(`${seed}x${i}`) + 0.05 * Math.sin(t * 0.05 + i)),
          clamp01(random(`${seed}y${i}`) + 0.05 * Math.cos(t * 0.045 + i * 1.3)),
          clamp01(random(`${seed}z${i}`)),
        ]);
        if (squeeze > 0) {
          // out to the nearest wall in x or y
          const dx = p[0] - c[0], dy = p[1] - c[1];
          const hx = (box[1][0] - box[0][0]) / 2, hy = (box[1][1] - box[0][1]) / 2;
          const edge: V3 = Math.abs(dx) / hx > Math.abs(dy) / hy ? [c[0] + Math.sign(dx || 1) * hx * 0.96, p[1], p[2]] : [p[0], c[1] + Math.sign(dy || 1) * hy * 0.92, p[2]];
          p = mixV(p, edge, smooth(0, 1, squeeze));
        }
        if (toward && gather > 0) {
          const a = random(`${seed}g${i}`) * TAU, d = 0.02 * (0.4 + random(`${seed}h${i}`));
          p = mixV(p, [toward[0] + Math.cos(a + t * 0.08) * d, toward[1] + Math.sin(a * 2 + t * 0.06) * d * 0.6, toward[2] + Math.sin(a + t * 0.08) * d], smooth(0, 1, gather));
        }
        const sz = 0.0045 * s * (0.7 + 0.6 * random(`${seed}s${i}`)) * clamp01(k * 1.5);
        return <mesh key={i} position={p} scale={sz} material={m} renderOrder={6}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** a pocket where vapour and air swirl together at `at` (radius `r`): amber and blue wisps circling each other; `k` 0..1
 * shown, `lit` 0..1 the mix glows with the pale blue of a lean flame front (only where the mix is right) */
export const MixPocket: React.FC<{ at: V3; r: number; k: number; lit?: number; t: number; seed?: string; front?: boolean }> = ({ at, r: rad, k, lit = 0, t, seed = "mp", front = false }) => {
  if (k < 0.01) return null;
  return (
    <group>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * TAU + t * 0.07 * (i % 2 ? 1 : -1.3);
        const d = rad * (0.3 + 0.6 * random(`${seed}d${i}`));
        const p: V3 = [at[0] + Math.cos(a) * d, at[1] + Math.sin(a * 2) * d * 0.35, at[2] + Math.sin(a) * d * 0.6];
        return <Soft key={i} at={p} s={rad * 0.7} color={i % 2 ? "#e6cf96" : "#bfe0ff"} o={(front ? 0.55 : 0.32) * k} rot={a} order={6} over={front} />;
      })}
      {lit > 0.01 && (
        <group>
          {/* (2026-12-28: a solid blue body under the additive glow: additive blue alone vanished on the cream haze) */}
          <Glow at={at} s={rad * 2.2 * (0.85 + 0.15 * Math.sin(t * 0.6))} color="#2a63d8" o={0.75 * lit} normal />
          {/* the lean blue flame's body as a soft shell (a sprite alone did not read on the cream haze) */}
          <mesh position={at} scale={[rad * 1.15, rad * 0.8, rad * 0.5]} renderOrder={7} material={mat("ts-blueflame", () => new THREE.MeshBasicMaterial({ color: "#1d55f0", transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }))}>
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
          <Glow at={at} s={rad * 2.4 * (0.8 + 0.2 * Math.sin(t * 0.6))} color="#4f8dff" o={0.85 * lit} />
          <Glow at={at} s={rad * 1.2} color="#b8d4ff" o={0.7 * lit} />
          <pointLight position={at} intensity={0.25 * lit} distance={rad * 6} decay={2} color="#6aa0ff" />
        </group>
      )}
    </group>
  );
};

/** paints the gauge strip: a scale of ticks from the bottom (no air → vapour) up, a band between `lo` and `hi` (fractions of
 * the strip's height) where the mix can burn, its two figures written by the marks (props, never typed here) */
const gaugeTex = (low: string, high: string, lo: number, hi: number) => canvasTexture(`ts-gauge-${low}-${high}-${lo.toFixed(3)}-${hi.toFixed(3)}`, 512, 1024, (g) => {
  const W = 512, H = 1024, sx = 40, sw = 150;
  g.fillStyle = "#e9e5da"; g.fillRect(0, 0, W, H);
  // the strip: dark grey above and below the band (too lean below, too rich above)
  g.fillStyle = "#3b3f44"; g.fillRect(sx, 30, sw, H - 60);
  const y = (u: number) => H - 30 - u * (H - 60);
  // too rich: a warm grey-amber wash rising from the band
  const gr = g.createLinearGradient(0, y(hi), 0, y(1));
  gr.addColorStop(0, "#5c5548"); gr.addColorStop(1, "#7a6236");
  g.fillStyle = gr; g.fillRect(sx, y(1), sw, y(hi) - y(1));
  // the band where it can burn
  g.fillStyle = "#2f7fd8"; g.fillRect(sx, y(hi), sw, y(lo) - y(hi));
  g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(sx, y(hi), sw, 10);
  // ticks
  g.fillStyle = "#cfd3d8";
  for (let i = 0; i <= 20; i++) { const yy = y(i / 20); g.fillRect(sx + sw - (i % 5 ? 30 : 60), yy - 2, i % 5 ? 30 : 60, 4); }
  // the two marks and their figures
  g.fillStyle = "#1d1f22";
  for (const [u, txt] of [[lo, low], [hi, high]] as [number, string][]) {
    g.fillRect(sx + sw, y(u) - 4, 40, 8);
    g.font = "bold 92px Poppins, sans-serif";
    g.textBaseline = "middle";
    g.fillText(txt, sx + sw + 52, y(u));
  }
  g.strokeStyle = "#1d1f22"; g.lineWidth = 6; g.strokeRect(sx, 30, sw, H - 60);
});

/** a gauge strip fixed on the tank wall at `at` facing `ry` (its height `h` metres): the narrow band where petrol vapour in
 * air can burn, its two figures (`low`, `high`, props) by the marks; a needle (a red pointer on a rod) at `needle` (a
 * fraction of the strip; past 1 it bends against the stop and shakes); `k` 0..1 it unrolls up from the bottom, `glow` the
 * band lights, `hit` punches it */
export const BurnGauge: React.FC<{ at: V3; h: number; ry?: number; low: string; high: string; lo: number; hi: number; needle: number; k: number; glow?: number; f: number; hit?: number }> = ({
  at, h, ry = 0, low, high, lo, hi, needle, k, glow = 0, f, hit = -99,
}) => {
  const tex = gaugeTex(low, high, lo, hi);
  const face = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.22 }), [tex]);
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  face.emissiveIntensity = 0.22 + 0.35 * clamp01(glow);
  const w = h * 0.5;
  // the needle's height: the strip runs over (30..994)/1024 of the texture
  const over = needle > 1;
  const u = Math.min(needle, 1.02);
  const ny = -h / 2 + h * (30 / 1024) + u * h * (964 / 1024);
  const shake = over ? Math.sin(f * 2.1) * 0.004 * h : 0;
  const s = 1 + 0.12 * kick(f, hit, 12);
  const stripX = -w / 2 + w * ((40 + 75) / 512);
  // unroll: clip the face's height
  return (
    <group position={at} rotation-y={ry} scale={s}>
      <mesh position={[0, -h / 2 + (h * kk) / 2, -0.002]} material={std("ts-gback", "#2a2c2f", 0.5, 0.4)}><boxGeometry args={[w * 1.05, h * kk * 1.02, 0.004]} /></mesh>
      <group position={[0, -h / 2 + (h * kk) / 2, 0.0015]} scale={[1, kk, 1]}>
        <mesh material={face}><planeGeometry args={[w, h]} /></mesh>
      </group>
      {kk > 0.95 && (
        <group position={[stripX + w * 0.16, ny + shake, 0.006]}>
          <mesh rotation-z={Math.PI / 2} material={std(over ? "ts-needleR" : "ts-needle", over ? "#ff3b24" : "#e8452e", 0.4, 0.2, { emissive: "#ff2a10", emissiveIntensity: over ? 0.8 : 0.3 })}><coneGeometry args={[h * 0.022, h * 0.07, 3]} /></mesh>
          <mesh position={[h * 0.06, 0, 0]} rotation-z={Math.PI / 2} material={std("ts-nrod", "#1c1c1c", 0.5, 0.5)}><cylinderGeometry args={[h * 0.004, h * 0.004, h * 0.08, 6]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** the gauge's band as fractions of its height, from the figures' values on a 0..`top` scale (a percent of vapour in air) */
export function bandOf(low: number, high: number, top = 20): { lo: number; hi: number } {
  return { lo: clamp01(low / top), hi: clamp01(high / top) };
}
/** the leading number in a figure string ("1.4%" → 1.4) */
export const numOf = (s: string, dflt: number) => { const m = s.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : dflt; };

/** a glowing cut traced round a box (the section line round the tank), its head running `k` 0..1 of the way round */
export const CutLine: React.FC<{ a: V3; b: V3; k: number; t: number; plane?: "xy" | "zy" }> = ({ a, b, k, t, plane = "zy" }) => {
  const kk = clamp01(k);
  const pts = useMemo(() => {
    const [x0, y0, z0] = a, [x1, y1, z1] = b;
    const corners: V3[] = plane === "zy"
      ? [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]]
      : [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z0]];
    return corners.map((c) => new THREE.Vector3(...c));
  }, [a[0], a[1], a[2], b[0], b[1], b[2], plane]);
  const geo = useMemo(() => {
    if (kk < 0.01) return null;
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i]!, pts[i + 1]!));
    const total = path.getLength();
    const n = 60;
    const sub: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) sub.push(path.getPointAt(Math.min(1, (i / n) * kk)));
    void total;
    return { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub, false, "catmullrom", 0), 90, 0.004, 6, false), head: sub[sub.length - 1]! };
  }, [pts, Math.round(kk * 120)]);
  if (!geo) return null;
  return (
    <group>
      <mesh geometry={geo.g} material={basic("ts-cut", "#ff7a3a", 0.95)} />
      {kk < 0.999 && <Glow at={[geo.head.x, geo.head.y, geo.head.z]} s={0.08 * (1 + 0.2 * Math.sin(t * 0.8))} color="#ffb06a" o={1} />}
    </group>
  );
};

/** a bullet hole punched into a panel at `at` facing direction `n` (unit normal): a dark hole with bent-in petals, a ring
 * of bare metal or stress-whitened plastic round it, chips flying out from `hit` (frames); `r` its radius */
export const BulletHole: React.FC<{ at: V3; n: V3; r?: number; f: number; hit: number; ring?: string; chips?: string; seed?: string }> = ({ at, n, r: rad = 0.0045, f, hit, ring = "#cfd3d6", chips = "#c42a22", seed = "bh" }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize()), [n[0], n[1], n[2]]);
  if (f < hit) return null;
  const u = f - hit;
  const pop = clamp01(u / 2);
  const nn = new THREE.Vector3(...n).normalize();
  return (
    <group>
      <group position={at} quaternion={q} scale={pop}>
        <mesh position={[0, 0, 0.0008]} material={std(`ts-holering-${ring}`, ring, 0.35, 0.6)}><circleGeometry args={[rad * 2, 20]} /></mesh>
        <mesh position={[0, 0, 0.0012]} material={basic("ts-holeblack", "#050505")}><circleGeometry args={[rad, 14]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * TAU + random(`${seed}p${i}`);
          return <mesh key={i} position={[Math.cos(a) * rad * 1.05, Math.sin(a) * rad * 1.05, 0.0014]} rotation-z={a} material={std(`ts-holering-${ring}`, ring, 0.35, 0.6)}><planeGeometry args={[rad * 0.9, rad * 0.45]} /></mesh>;
        })}
      </group>
      {u < 16 && Array.from({ length: 10 }, (_, i) => {
        const a = random(`${seed}a${i}`) * TAU, sp = 0.6 + random(`${seed}v${i}`) * 0.8;
        const s = (u / 30) * sp;
        const side = new THREE.Vector3(Math.cos(a), Math.sin(a), 0).applyQuaternion(q).multiplyScalar(0.35 * s);
        const p: V3 = [at[0] + nn.x * s + side.x, at[1] + nn.y * s + side.y - 0.5 * G * (u / 30) * (u / 30), at[2] + nn.z * s + side.z];
        return <mesh key={i} position={p} rotation={[u * 0.4 + i, i, 0]} scale={rad * (0.4 + 0.4 * random(`${seed}s${i}`))} material={std(`ts-chip-${chips}`, chips, 0.5, 0.2)}><boxGeometry args={[1, 1, 0.3]} /></mesh>;
      })}
    </group>
  );
};

/** a film tracer: a short white-orange streak with a fading trail moving from `a` to `b` as `k` goes 0..1 */
export const Tracer: React.FC<{ a: V3; b: V3; k: number }> = ({ a, b, k }) => {
  if (k <= 0 || k >= 1.05) return null;
  const head = mixV(a, b, clamp01(k));
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => {
        const p = mixV(a, b, clamp01(k - i * 0.03));
        return <Glow key={i} at={p} s={0.18 * (1 - i / 9)} color={i ? "#ffb35a" : "#fff7e0"} o={(1 - i / 8) * 0.9} />;
      })}
      <Glow at={head} s={0.32} color="#ffd59a" o={0.8} />
    </group>
  );
};

/** the film's fireball at `at`: a churning ball of flame that grows as `k` goes 0..1 (white-yellow core, orange body, dark
 * smoke rolling up round it), lighting the street; `k` may run back down (the what-if rewinding), `s` its size in metres */
/** a billowing flame puff (a firm body of overlapping round lobes with a soft rim), for the fireball's lobes and smoke */
const puffTex = () => canvasTexture("ts-puff", 256, 256, (g) => {
  for (let i = 0; i < 18; i++) {
    const a = r("pf", i) * TAU, d = 30 + r("pf2", i) * 50, rr = 34 + r("pf3", i) * 30;
    const x = 128 + Math.cos(a) * d * (i < 6 ? 0.3 : 1), y = 128 + Math.sin(a) * d * (i < 6 ? 0.3 : 1);
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.65, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
  }
});
const Puff: React.FC<{ at: V3; s: number; color: string; o: number; rot?: number }> = ({ at, s, color, o, rot = 0 }) => (o <= 0.005 ? null : (
  <sprite position={at} scale={[s, s, 1]} renderOrder={6}>
    <spriteMaterial map={puffTex()} color={color} transparent depthWrite={false} opacity={Math.min(1, o)} rotation={rot} toneMapped={false} />
  </sprite>
));

export const Fireball: React.FC<{ at: V3; k: number; t: number; s?: number; seed?: string; f?: number; hit?: number }> = ({ at, k, t, s = 2.4, seed = "fb", f = 0, hit = -99 }) => {
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  // `hit` (a frame, read against `f`): the blast punches out once more on its word
  const R = (1 + 0.15 * kick(f, hit, 12)) * s * (0.15 + 0.85 * Math.sqrt(kk));
  return (
    <group>
      {/* the smoke rolling up and out round it */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = random(`${seed}sa${i}`) * TAU, e = 0.2 + random(`${seed}se${i}`) * 1.1;
        const d = R * (0.7 + 0.5 * random(`${seed}sd${i}`));
        const p: V3 = [at[0] + Math.cos(a) * Math.cos(e) * d, at[1] + Math.sin(e) * d + R * 0.5 * kk, at[2] + Math.sin(a) * Math.cos(e) * d * 0.7];
        return <Puff key={`s${i}`} at={p} s={R * (0.8 + 0.4 * random(`${seed}ss${i}`))} color={i % 3 ? "#3b3430" : "#56483d"} o={0.8 * smooth(0.25, 0.8, kk)} rot={t * 0.01 + i} />;
      })}
      {/* the flame body: orange lobes churning */}
      {Array.from({ length: 22 }, (_, i) => {
        const a = random(`${seed}a${i}`) * TAU + t * 0.03 * (i % 2 ? 1 : -1), e = (random(`${seed}e${i}`) - 0.3) * 1.4;
        const d = R * 0.55 * (0.3 + 0.7 * random(`${seed}d${i}`));
        const p: V3 = [at[0] + Math.cos(a) * Math.cos(e) * d, at[1] + Math.sin(e) * d * 0.8 + R * 0.25, at[2] + Math.sin(a) * Math.cos(e) * d * 0.7];
        const sz = R * (0.55 + 0.35 * random(`${seed}z${i}`)) * (0.9 + 0.1 * Math.sin(t * 0.5 + i));
        return i % 2 === 0
          ? <Puff key={i} at={p} s={sz} color={i % 3 ? "#e8501a" : "#ff7b1f"} o={0.95} rot={t * 0.02 * (i % 4 ? 1 : -1) + i} />
          : <Glow key={i} at={p} s={sz * 0.9} color={i % 3 ? "#ff8a24" : "#ffb23a"} o={0.5} />;
      })}
      {/* 2026-12-28: a smaller, dimmer core so the ball reads as orange fire, not a white glare */}
      <Glow at={[at[0], at[1] + R * 0.2, at[2]]} s={R * 0.75} color="#ffd27a" o={0.7} />
      <Glow at={[at[0], at[1] + R * 0.2, at[2]]} s={R * 2.2} color="#ff7a22" o={0.3} />
      <pointLight position={[at[0], at[1] + R * 0.4, at[2] + 0.6]} intensity={60 * kk} distance={R * 8} decay={1.6} color="#ff9a3a" />
    </group>
  );
};

/** a test tank on a steel stand (a second `FuelTank`, uncut) with a sandbag wall behind it: holes in a row along its side,
 * petrol dribbling from each into a tray below, no fire; `holes` how many are shown (0..3), `t` frames */
export const TestRig: React.FC<{ at: V3; ry?: number; holes: number; f: number; hits: number[]; s?: number }> = ({ at, ry = 0, holes, f, hits, s = 1 }) => {
  const steelM = std("ts-rigsteel", "#6d7378", 0.45, 0.8);
  const H = 0.55;
  const spots: V3[] = [[0.3 + 0.001, 0.07, 0.1], [0.3 + 0.001, 0.1, -0.02], [0.3 + 0.001, 0.06, -0.13]];
  return (
    <group position={at} rotation-y={ry} scale={s}>
      {/* the stand */}
      {[[-0.34, -0.22], [0.34, -0.22], [-0.34, 0.22], [0.34, 0.22]].map(([x, z], i) => <mesh key={i} position={[x!, H / 2, z!]} castShadow material={steelM}><boxGeometry args={[0.03, H, 0.03]} /></mesh>)}
      <mesh position={[0, H, 0]} castShadow material={steelM}><BevelGeometry args={[0.74, 0.03, 0.5]} /></mesh>
      {/* the drip tray */}
      <mesh position={[0.36, 0.03, 0]} castShadow material={std("ts-tray", "#9aa0a6", 0.3, 0.9)}><BevelGeometry args={[0.3, 0.05, 0.5]} /></mesh>
      <mesh position={[0.36, 0.055, 0]} rotation-x={-Math.PI / 2} material={petrolMat()}><planeGeometry args={[0.26, 0.44]} /></mesh>
      <group position={[0, H + 0.015, 0]}>
        <FuelTank cut={0} level={0.5} />
        {spots.slice(0, holes).map((p, i) => (
          <group key={i}>
            <BulletHole at={p} n={[1, 0, 0]} r={0.005} f={f} hit={hits[i] ?? 0} ring="#d7d4cc" chips="#2a2a2a" seed={`tr${i}`} />
            <Drips from={[p[0] + 0.006, p[1] - 0.004, p[2]]} ground={-H + 0.04} t={f + i * 7} rate={2 + i} />
          </group>
        ))}
      </group>
      {/* the sandbag wall behind it */}
      {Array.from({ length: 3 }, (_, row) => Array.from({ length: 5 }, (_, i) => (
        <mesh key={`${row}${i}`} position={[-0.9 + i * 0.45 + (row % 2) * 0.22, 0.12 + row * 0.22, -0.7]} scale={[0.24, 0.11, 0.16]} castShadow receiveShadow material={std("ts-sand", "#b8a37c", 0.95)}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
      )))}
    </group>
  );
};

// ---- the car and the lifted tank on the street -------------------------------------------------------------------------------

/** the jet out of the car's sill hole: from the hole in the skin, out over the street and down (m/s along `dir`) */
export const SKIN_JET = { from: [HOLE.skin[0], HOLE.skin[1] - 0.004, HOLE.skin[2] + 0.008] as V3, dir: (() => { const d = new THREE.Vector3(-0.12, -0.18, 1).normalize(); return [d.x, d.y, d.z] as V3; })(), v: 1.15 };
/** where the jet lands on the road */
export const JET_LAND: V3 = jetPoint(SKIN_JET.from, SKIN_JET.dir, SKIN_JET.v, jetTime(SKIN_JET.from, SKIN_JET.dir, SKIN_JET.v));
/** where the tank stands when it is lifted out onto the road beside the car (its cut faces +z, the camera's side) */
export const TANK_AT: V3 = [-0.86, 0, 1.78];
/** a point in the lifted tank's own coordinates (fueltank.tsx `TANK`) in the world */
export const tankW = (p: V3): V3 => [TANK_AT[0] + p[0], TANK_AT[1] + p[1], TANK_AT[2] + p[2]];
/** the inside of the lifted tank above a petrol `level` (0..1): the vapour space, world metres, behind the cut (z <= cut) */
export function vapourBox(level = 0.6): Box {
  const y0 = 0.013 + clamp01(level) * 0.2;
  return [tankW([-0.285, y0 + 0.006, -0.188]), tankW([0.285, 0.214, -0.01])];
}
/** the gauge strip's place: standing on the tank's roof just behind the cut, facing the camera */
export const GAUGE_AT: V3 = tankW([0.115, 0.236 + 0.085, -0.035]);
export const GAUGE_H = 0.16;
/** where the vent lets a little air in (the top right of the vapour space) and where vapour and air meet by it */
export const VENT_AT: V3 = tankW([0.25, 0.2, -0.11]);
export const POCKET_AT: V3 = tankW([0.17, 0.178, -0.09]);
/** the bullet's line through the tank: in through the right wall's hole, out through the left wall */
export const SHOT_IN: V3 = tankW([TANK.hole[0], TANK.hole[1], TANK.hole[2]]);
export const SHOT_OUT: V3 = tankW([-0.3, TANK.hole[1] + 0.004, TANK.hole[2] + 0.004]);

/** the film's what-if fireball over the car's rear (round the tank's place under the rear seat): where, how big, and the
 * churn frame it freezes on (so the beat that runs it back starts from the same picture) */
// (2026-12-28: raised and moved out past the rear quarter: inside the body the car hid it and only a glare showed)
export const FILM_BALL = { at: [-1.25, 1.0, 0.55] as V3, s: 1.9, frozen: 100 };

/** the red hatchback where it is parked, with its hole (`hole` 0..1 as hatchback.tsx reads it) and the frame */
export const ParkedCar: React.FC<{ f: number; hole?: number; cut?: number }> = ({ f, hole = 0, cut = 0 }) => <Hatchback hole={hole} cut={cut} frame={f} />;

/** the camera's views of the lifted tank (metres): the whole cut face; close on the liquid; close on the vapour space;
 * close on the vent corner; on the gauge strip */
export const TV = {
  whole: { pos: [-0.8, 0.76, 3.28] as V3, look: [-0.86, 0.15, 1.72] as V3 },
  liquid: { pos: [-0.97, 0.43, 2.38] as V3, look: [-0.92, 0.1, 1.72] as V3 },
  vapour: { pos: [-0.76, 0.46, 2.32] as V3, look: [-0.82, 0.18, 1.7] as V3 },
  vent: { pos: [-0.56, 0.43, 2.16] as V3, look: [-0.62, 0.19, 1.68] as V3 },
  gauge: { pos: [GAUGE_AT[0] + 0.04, GAUGE_AT[1] + 0.12, GAUGE_AT[2] + 0.46] as V3, look: [GAUGE_AT[0], GAUGE_AT[1] - 0.01, GAUGE_AT[2]] as V3 },
};

/** the tank lifted out onto the road beside the car (the car behind it, still leaking from its sill): `FuelTank` with its
 * props (`cut`, `level`, `vapour`, `air`, `hole`), set down from `drop` metres above the road; `children` drawn with it */
export const LiftedTank: React.FC<{ f: number; cut?: number; level?: number; vapour?: number; air?: number; hole?: number; drop?: number; carHole?: number; focus?: boolean; hit?: number; children?: React.ReactNode }> = ({
  f, cut = 1, level = 0.6, vapour = 0, air = 0, hole = 0, drop = 0, carHole = 0.4, hit = -99, children,
}) => (
  // `hit` (a frame): the tank jolts on its word (struck, or set rocking by the cut), its petrol sloshing with it
  <group>
    <StreetSet t={f} />
    <ParkedCar f={f} hole={carHole} />
    <Puddle at={[HOLE.skin[0], 0, HOLE.skin[2] + 0.03]} r={0.42} t={f} seed="hk1" />
    <FuelTank at={[TANK_AT[0] + 0.006 * kick(f, hit, 10), TANK_AT[1] + drop, TANK_AT[2]]} cut={cut} level={level + 0.03 * kick(f, hit, 18)} vapour={vapour} air={air} hole={hole} t={f / 30} />
    {children}
  </group>
);

// ---- the stage ------------------------------------------------------------------------------------------------------------

/** a camera key in metres (frame `at`, camera `pos`, point looked at `look`, `fov`, `glide` frames) */
export const CK = (at: number, pos: V3, look: V3, fov = 40, glide?: number): PathKey => ({ at, pos, look, fov, ...(glide !== undefined ? { glide } : {}) });
/** the noon sun: high, a little from the front-left of the camera, so the car's side is lit and its shadow falls short */
export const SUN_NOON: V3 = [-18, 62, 30];
/** the hook's first frame (and the loop's last): close on the rear quarter from behind and to the side, the sill hole in
 * the middle, the jet arcing out over the dusty street */
export const FLASH = { pos: [-1.85, 0.95, 2.05] as V3, look: [-0.85, 0.34, 0.92] as V3, fov: 42 };
/** the hook's frame 0 and the loop's last frame (2026-12-28: FLASH was so close the frame was a red panel): pulled back,
 * three-quarter from behind (the stream crosses the view instead of coming at it), the car's rear half taller than half the frame, the rear wheel, the sill hole with its
 * stream and the amber puddle all in frame */
export const HOOK0 = { pos: [-3.4, 1.15, 2.25] as V3, look: [-0.95, 0.42, 0.95] as V3, fov: 42 };
/** HOOK0 a step closer: where frame 0 creeps to */
export const HOOK0_IN = { pos: [-3.15, 1.09, 2.12] as V3, look: [-0.94, 0.41, 0.95] as V3, fov: 42 };
/** the stream's width in the hook's first frame and the loop's last (thick enough to read at HOOK0) */
export const HOOK0_JET_W = 0.022;
const NOON = { base: "day" as const, contrast: 0.33, warmth: 0.12, saturation: 1.06 };

/** this video's daylight: the camera at `pose` (from camPath), children in metres, haze only far away (fog from at least
 * twice the distance to the look point) */
export const TankWorld: React.FC<{
  f: number; pose: { pos: V3; look: V3; fov: number }; shadowBox?: number; focus?: V3 | null; exposure?: number; overlay?: React.ReactNode; children: React.ReactNode;
  /** 0..1 the action-film look: warmer, punchier (the what-if and the film set) */
  film?: number;
}> = ({ f, pose, shadowBox, focus = null, exposure, overlay, film = 0, children }) => {
  const fl = clamp01(film);
  const grade: GradeSpec = fl > 0.001 ? { base: "day", contrast: NOON.contrast + 0.14 * fl, warmth: NOON.warmth + 0.3 * fl, saturation: NOON.saturation + 0.18 * fl } : NOON;
  const d = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  const box = shadowBox ?? Math.min(26, Math.max(1.2, d * 0.9));
  const near = Math.max(60, d * 2.4);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN_NOON} shadowBox={box} shadowAt={[pose.look[0], Math.max(0, Math.min(pose.look[1], 3)), pose.look[2]]}
        quality="fast" softShadows={0} exposure={(exposure ?? 1.28) * (1 + 0.08 * fl)} focus={focus} fog={{ near, far: near + 160 }}
        fogColor="#dcd6c6" grade={grade} overlay={overlay}>
        <CamNow pose={pose} />
        {children}
      </DayStage>
    </Freeze>
  );
};

export default {};
