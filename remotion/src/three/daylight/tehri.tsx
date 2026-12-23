// Tehri on the Bhagirathi (first made for v-20261223-72), in metres, modelled from THDC India's project description, the
// Indian Geotechnical Society's paper on its construction and Commons photographs of the dam: a narrow V-shaped Himalayan
// gorge (river along +x, flowing downstream to +x; left bank +z); an earth-and-rockfill dam 260.5 m high with a clay core,
// upstream slope 2.5:1 and downstream 2:1, haul-road berms on its downstream face, riprap upstream, a crest road with
// parapets and lamps; small cofferdams upstream and downstream; four horseshoe diversion tunnels (11 m across), two through
// each bank, with concrete portals, steel gates in their slots and hoists, and concrete plugs; a mining dump truck; a
// two-boom tunnelling drill jumbo; and an underground Francis turbine unit (spiral casing, stay vanes, wicket gates,
// runner, shaft, generator, draft tube) in a rock cavern with its overhead crane.
// Pure functions of their props; no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { concreteMap } from "./materials";
import { bevelBoxGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** the gorge and the dam's numbers (metres) */
export const TH = {
  /** dam height, crest half-width, slopes (horizontal per vertical) */
  H: 260.5, crest: 10, up: 2.5, down: 2.0,
  /** riverbed half-width and the bank slope (rise per metre out) */
  bed: 32, bank: 1.08,
  /** cofferdams: x and height */
  cofUp: -820, cofDown: 640, cofH: 42,
  /** the diversion tunnels: radius, ends, bank offsets (two per bank) */
  tr: 5.5, tx0: -980, tx1: 780, tz: [62, 92],
};
/** the set is drawn at a tenth of its size (one unit = 20 m) so the whole gorge fits the stage's camera range and sky;
 * every piece is built in metres inside `<TehriScale>`, and `ts(p)` turns a point in metres into stage units */
export const TS = 0.05;
export const ts = (p: V3): V3 => [p[0] * TS, p[1] * TS, p[2] * TS];
export const TehriScale: React.FC<{ children: React.ReactNode }> = ({ children }) => <group scale={TS}>{children}</group>;
/** half-width of the gorge at height y */
export const gorgeHalf = (y: number) => TH.bed + Math.max(0, y) / TH.bank;
/** the dam's upstream and downstream face x at height y (crest at H) */
export const damUpX = (y: number) => -TH.crest - TH.up * (TH.H - y);
export const damDownX = (y: number) => TH.crest + TH.down * (TH.H - y);

// ---- textures ----------------------------------------------------------------------------------------------------

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1]) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
/** layered Himalayan rock: grey-brown strata, joints, lichen and vegetation patches */
const rockTex = (seed: string) => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#8a8172"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) {
    const y = random(`${seed}y${i}`) * 1024, h = 4 + random(`${seed}h${i}`) * 30;
    g.fillStyle = ["#7a7163", "#9a917f", "#6e675c", "#a59c88", "#857a68"][i % 5]!; g.globalAlpha = 0.55;
    g.fillRect(0, y, 1024, h);
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 5000; i++) { g.fillStyle = random(`${seed}c${i}`) > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(30,25,20,0.12)"; g.fillRect(random(`${seed}x${i}`) * 1024, random(`${seed}z${i}`) * 1024, 2 + random(`${seed}s${i}`) * 5, 2); }
  g.strokeStyle = "rgba(40,35,30,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 90; i++) { const x = random(`${seed}jx${i}`) * 1024, y = random(`${seed}jy${i}`) * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (random(`${seed}jd${i}`) - 0.5) * 60, y + 30 + random(`${seed}jl${i}`) * 90); g.stroke(); }
}, [24, 24]);
/** rockfill: packed boulders of many greys with dark voids, over broad patches of lighter and darker tipped rock and
 * dust from the trucks (one tile covers about 40 m of the face) */
const fillTex = (seed: string, base: string, dark = 0) => canvasTex(1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) {
    const x = random(`${seed}px${i}`) * 1024, y = random(`${seed}py${i}`) * 1024, r = 80 + random(`${seed}pr${i}`) * 200;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const c = random(`${seed}pc${i}`) > 0.5 ? "rgba(255,245,225,0.22)" : "rgba(40,35,30,0.25)";
    gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 1800; i++) {
    const x = random(`${seed}x${i}`) * 1024, y = random(`${seed}y${i}`) * 1024, r = 7 + random(`${seed}r${i}`) * 22;
    const v = 105 + Math.floor(random(`${seed}v${i}`) * 100) - dark;
    g.fillStyle = `rgb(${v},${v - 5},${v - 12})`;
    g.beginPath(); g.ellipse(x, y, r, r * (0.55 + random(`${seed}e${i}`) * 0.45), random(`${seed}a${i}`) * 3, 0, TAU); g.fill();
    g.strokeStyle = "rgba(25,22,20,0.55)"; g.lineWidth = 2; g.stroke();
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.25, r * 0.4, r * 0.25, 0, 0, TAU); g.fill();
  }
}, [1 / 40, 1 / 40]);
/** riprap: big placed angular blocks with dark joints between them */
const blockTex = (seed: string) => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#3e3b37"; g.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 16; row++) for (let col = 0; col < 12; col++) {
    const x = col * 86 + (row % 2) * 43 + (random(`${seed}o${row}${col}`) - 0.5) * 20, y = row * 64;
    const w = 70 + random(`${seed}w${row}${col}`) * 22, h = 50 + random(`${seed}h${row}${col}`) * 14;
    const v = 92 + Math.floor(random(`${seed}v${row}${col}`) * 70);
    g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
    g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + w * 0.9, y); g.lineTo(x + w, y + h * 0.8); g.lineTo(x + w * 0.15, y + h); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + w * 0.9, y); g.lineTo(x + w * 0.7, y + h * 0.3); g.lineTo(x + w * 0.1, y + h * 0.35); g.closePath(); g.fill();
  }
}, [1 / 25, 1 / 25]);
/** cast concrete: soft mottling, formwork panel joints every couple of metres, tie holes, rain streaks */
const formTex = (base: string) => canvasTex(1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { const x = random(`fm${i}`) * 1024, y = random(`fn${i}`) * 1024, r = 60 + random(`fr${i}`) * 180; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`fc${i}`) > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(40,40,40,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = "rgba(40,38,34,0.35)"; g.lineWidth = 3;
  for (let x = 0; x <= 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
  for (let y = 0; y <= 1024; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.fillStyle = "rgba(30,30,30,0.5)";
  for (let x = 64; x < 1024; x += 128) for (let y = 64; y < 1024; y += 128) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
  for (let i = 0; i < 40; i++) { const x = random(`fs${i}`) * 1024, l = 80 + random(`fl${i}`) * 300; const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, "rgba(60,55,45,0.28)"); gr.addColorStop(1, "rgba(60,55,45,0)"); g.fillStyle = gr; g.fillRect(x, 0, 3 + random(`fw${i}`) * 5, l); }
}, [1 / 8, 1 / 8]);
/** grey shotcrete over a rock cut, with drips and rock bolt plates showing through */
const shotTex = () => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#8f8b84"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) { g.fillStyle = random(`sh${i}`) > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(30,28,25,0.12)"; g.fillRect(random(`shx${i}`) * 1024, random(`shy${i}`) * 1024, 2 + random(`shs${i}`) * 4, 2 + random(`sht${i}`) * 4); }
  for (let i = 0; i < 60; i++) { const x = random(`dx${i}`) * 1024, l = 60 + random(`dl${i}`) * 300, y = random(`dy${i}`) * 700; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(70,60,45,0.3)"); gr.addColorStop(1, "rgba(70,60,45,0)"); g.fillStyle = gr; g.fillRect(x, y, 3 + random(`dw${i}`) * 6, l); }
}, [1 / 12, 1 / 12]);
/** fast grey-green Himalayan water with foam streaks along the flow (u along the river) */
const waterTex = () => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#5e7f78"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    g.globalAlpha = 0.12 + random(`w${i}`) * 0.4;
    g.fillStyle = random(`wc${i}`) > 0.55 ? "#e8efe9" : random(`wd${i}`) > 0.5 ? "#476a64" : "#86a49c";
    g.fillRect(random(`wx${i}`) * 1024, random(`wy${i}`) * 1024, 20 + random(`wl${i}`) * 90, 2 + random(`wh${i}`) * 3);
  }
  g.globalAlpha = 1;
}, [8, 4]);

let _m: ReturnType<typeof mats> | null = null;
function mats() {
  return {
    rock: finish(new THREE.MeshStandardMaterial({ map: (() => { const t = rockTex("rk"); t.repeat.set(140, 48); return t; })(), color: "#c9cdd2", roughness: 0.95, vertexColors: true, side: THREE.DoubleSide }), "clay"),
    crag: finish(new THREE.MeshStandardMaterial({ map: (() => { const t = rockTex("cg"); t.repeat.set(2, 2); return t; })(), roughness: 0.95, flatShading: true }), "clay"),
    cliffFace: finish(new THREE.MeshStandardMaterial({ map: (() => { const t = rockTex("ff2"); t.repeat.set(3, 3); return t; })(), color: "#9a9389", roughness: 0.95, flatShading: true, side: THREE.DoubleSide }), "clay"),
    cliff: finish(new THREE.MeshStandardMaterial({ map: (() => { const t = rockTex("cf"); t.repeat.set(1 / 30, 1 / 30); return t; })(), roughness: 0.95 }), "clay"),
    blocks: finish(new THREE.MeshStandardMaterial({ map: blockTex("bk"), roughness: 0.9 }), "clay"),
    shot: finish(new THREE.MeshStandardMaterial({ map: shotTex(), roughness: 0.95 }), "concrete"),
    black: finish(new THREE.MeshStandardMaterial({ color: "#26272a", roughness: 0.6, metalness: 0.4 }), "metal"),
    chromeRod: finish(new THREE.MeshStandardMaterial({ color: "#d7dadd", roughness: 0.15, metalness: 1 }), "chrome"),
    cabGlass: new THREE.MeshStandardMaterial({ color: "#7d9aa8", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55 }),
    skin: new THREE.MeshStandardMaterial({ color: "#c88f6a", roughness: 0.6 }),
    vest: new THREE.MeshStandardMaterial({ color: "#ff7a1a", roughness: 0.7 }),
    paint: new THREE.MeshStandardMaterial({ color: "#f2f0ea", roughness: 0.6 }),
    screen: new THREE.MeshStandardMaterial({ color: "#163a52", emissive: "#3aa0d8", emissiveIntensity: 0.6, roughness: 0.3 }),
    caveRock: finish(new THREE.MeshStandardMaterial({ map: (() => { const t = rockTex("cv"); t.repeat.set(4, 2); return t; })(), roughness: 0.95, side: THREE.BackSide }), "clay"),
    fill: finish(new THREE.MeshStandardMaterial({ map: fillTex("df", "#7f7463", 30), color: "#e2d6c2", roughness: 0.95 }), "clay"),
    fineFill: finish(new THREE.MeshStandardMaterial({ map: (() => { const t = fillTex("ff", "#857a68", 48); t.repeat.set(1 / 15, 1 / 15); return t; })(), color: "#d9ccb6", roughness: 0.95 }), "clay"),
    riprap: finish(new THREE.MeshStandardMaterial({ map: fillTex("rr", "#5d5c59", 30), roughness: 0.9 }), "clay"),
    clay: finish(new THREE.MeshStandardMaterial({ color: "#7a5236", roughness: 0.95 }), "clay"),
    rustGate: finish(new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g) => { g.fillStyle = "#2f5f8f"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { const x = random(`gr${i}`) * 512, l = 40 + random(`gl${i}`) * 300; const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, "rgba(140,80,40,0.55)"); gr.addColorStop(1, "rgba(140,80,40,0)"); g.fillStyle = gr; g.fillRect(x, random(`gy${i}`) * 300, 3 + random(`gw${i}`) * 8, l); } for (let i = 0; i < 400; i++) { g.fillStyle = "rgba(20,30,40,0.25)"; g.fillRect(random(`gx${i}`) * 512, random(`gz${i}`) * 512, 4, 4); } }), roughness: 0.6, metalness: 0.4 }), "metal"),
    tread: finish(new THREE.MeshStandardMaterial({ color: "#3a3a3d", roughness: 0.85 }), "rubber"),
    filter: new THREE.MeshStandardMaterial({ color: "#c8b48a", roughness: 1 }),
    concrete: finish(new THREE.MeshStandardMaterial({ map: formTex("#b9b3a8"), roughness: 0.9 }), "concrete"),
    concreteDark: finish(new THREE.MeshStandardMaterial({ map: formTex("#928e86"), roughness: 0.95 }), "concrete"),
    concreteBox: finish(new THREE.MeshStandardMaterial({ map: (() => { const t = formTex("#b9b3a8"); t.repeat.set(3, 3); return t; })(), roughness: 0.9 }), "concrete"),
    mud: new THREE.MeshStandardMaterial({ color: "#6b5640", roughness: 1, transparent: true, opacity: 0.7 }),
    splat: new THREE.MeshStandardMaterial({ map: canvasTex(1024, 256, (g) => { g.clearRect(0, 0, 1024, 256); for (let i = 0; i < 260; i++) { const x = random(`ms${i}`) * 1024, y = 256 - Math.pow(random(`mt${i}`), 3.2) * 256, r = 3 + random(`mr${i}`) * 26; g.fillStyle = `rgba(${100 + Math.floor(random(`mc${i}`) * 30)},80,55,${0.4 + random(`mo${i}`) * 0.5})`; g.beginPath(); g.ellipse(x, y, r, r * 0.6, random(`ma${i}`) * 3, 0, TAU); g.fill(); } }), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }),
    road: new THREE.MeshStandardMaterial({ color: "#4d4b48", roughness: 0.9 }),
    white: new THREE.MeshStandardMaterial({ color: "#e9e6df", roughness: 0.7 }),
    steel: finish(new THREE.MeshStandardMaterial({ color: "#5d6a72", roughness: 0.45, metalness: 0.8 }), "metal"),
    yellow: finish(new THREE.MeshStandardMaterial({ color: "#e3a41c", roughness: 0.45, metalness: 0.3 }), "paint"),
    yellowDark: finish(new THREE.MeshStandardMaterial({ color: "#b37d12", roughness: 0.55, metalness: 0.3 }), "paint"),
    tyre: finish(new THREE.MeshStandardMaterial({ color: "#232325", roughness: 0.92 }), "rubber"),
    hub: finish(new THREE.MeshStandardMaterial({ color: "#8d8f90", roughness: 0.4, metalness: 0.8 }), "metal"),
    glass: new THREE.MeshStandardMaterial({ color: "#26343c", roughness: 0.08, metalness: 0.6 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffe9a8", emissiveIntensity: 1.2 }),
    red: finish(new THREE.MeshStandardMaterial({ color: "#b8382a", roughness: 0.5 }), "paint"),
    blue: finish(new THREE.MeshStandardMaterial({ color: "#2f5f8f", roughness: 0.45, metalness: 0.4 }), "paint"),
    green: finish(new THREE.MeshStandardMaterial({ color: "#3f7d5c", roughness: 0.5, metalness: 0.3 }), "paint"),
    rust: finish(new THREE.MeshStandardMaterial({ color: "#7a4a2c", roughness: 0.8, metalness: 0.4 }), "metal"),
    leaf: new THREE.MeshStandardMaterial({ color: "#3e5a2c", roughness: 1 }),
    leaf2: new THREE.MeshStandardMaterial({ color: "#516b33", roughness: 1 }),
    bark: new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 1 }),
  };
}
const useM = () => useMemo(() => (_m ??= mats()), []);

type M4 = THREE.Matrix4;
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean }> = ({ mats: ms, material, children, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = ms.length; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, ms.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};
const m4 = (p: V3, q: THREE.Quaternion = new THREE.Quaternion(), s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(...s));
const qE = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

// ---- the gorge ---------------------------------------------------------------------------------------------------

/** the terrain's height at (x, z): a flat riverbed, steep banks broken into crags and ledges rising to forested ridges */
export function ground(x: number, z: number): number {
  const a = Math.abs(z) - TH.bed;
  if (a <= 0) return -2 + 0.8 * Math.sin(x * 0.05) * Math.sin(z * 0.2);
  const ramp = Math.min(1, a / 50);
  const n = 14 * Math.sin(x * 0.011 + z * 0.006) + 9 * Math.sin(x * 0.027 - z * 0.019 + 1.3) + 5 * Math.sin(x * 0.061 + z * 0.043) + 22 * Math.sin(x * 0.0042 + Math.sign(z) * 1.7)
    + 4 * Math.sin(x * 0.13 + z * 0.11 + Math.sin(z * 0.05) * 2) * Math.sin(x * 0.067 - z * 0.09) + 1.6 * Math.sin(x * 0.29 + z * 0.23 + Math.sin(x * 0.02) * 3);
  let h = a * TH.bank + n * ramp;
  // ledges: the slope steps in crags (steeper risers, flatter treads) on the lower banks
  if (h < 320) { const st = Math.sin(h * 0.16 + x * 0.004); h += 9 * st * Math.abs(st) * ramp; }
  h = h < 380 ? h : 380 + (h - 380) * 0.35;
  // a cut in the slope at each tunnel mouth (the portals stand in a notch blasted out of the bank)
  // only in front of the portal (upstream of an inlet, downstream of an outlet): the rock behind it stays, cut steep
  for (const [ex, dir] of [[TH.tx0, -1], [TH.tx1, 1]] as const) {
    const ahead = (x - ex) * dir;
    if (ahead < -2) continue;
    const ez = Math.sign(z) * (TH.bed + 36);
    const d = Math.hypot(Math.max(0, ahead - 6) * 0.8, z - ez);
    if (d < 70) { const t = clamp01((d - 26) / 44); h = Math.min(h, 1 + (h - 1) * t * t * (3 - 2 * t)); }
  }
  return h;
}
const slopeAt = (x: number, z: number) => { const y = ground(x, z), s = Math.sign(z || 1); return Math.max(Math.abs(ground(x, z + s * 3) - y), Math.abs(ground(x + 3, z) - y)) / 3; };

/** the gorge: two steep banks of broken grey rock with scree at their feet and chir-pine forest on the gentler slopes;
 * `ghost` 0..1 fades the left bank (z > 0), `ghostRight` the right bank, to a see-through section */
export const Gorge: React.FC<{ ghost?: number; ghostRight?: number; trees?: boolean }> = ({ ghost = 0, ghostRight = 0, trees = true }) => {
  const M = useM();
  const geos = useMemo(() => [1, -1].map((side) => {
    const g = new THREE.PlaneGeometry(3600, 1240, 300, 140);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, side * 600);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = ground(x, z);
      p.setY(i, y);
      const s = slopeAt(x, z);
      // grey rock on the steep faces, tan scree low down, green forest floor where the slope eases
      const green = clamp01((0.75 - s) * 2.2) * clamp01((y - 25) / 30);
      const scree = clamp01(1 - Math.abs(y - 14) / 16) * clamp01((0.9 - s) * 2);
      const wet = clamp01(1 - y / 8);
      const steep = clamp01((s - 0.7) * 1.5);
      const r = 0.72 - 0.3 * wet - 0.34 * green + 0.08 * scree - 0.16 * steep, gg = 0.7 - 0.26 * wet - 0.16 * green + 0.04 * scree - 0.17 * steep, b = 0.66 - 0.24 * wet - 0.42 * green - 0.08 * scree - 0.18 * steep;
      col.push(r, gg, b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return { side, g };
  }), []);
  const ghostM = useMemo(() => { const m = M.rock.clone(); m.transparent = true; m.depthWrite = false; return m; }, [M]);
  // chir pines: a trunk and three stacked canopy tiers, in clumps where a noise field says so, of mixed sizes
  const pines = useMemo(() => {
    const trunk: M4[] = [], tiers: M4[][] = [[], [], []];
    for (let i = 0; i < 5200; i++) {
      const x = -1700 + random(`tx${i}`) * 3400, side = random(`ts${i}`) > 0.5 ? 1 : -1, zl = 40 + random(`tz${i}`) * 900;
      const z = side * zl, y = ground(x, z);
      const clump = Math.sin(x * 0.012 + z * 0.02) + Math.sin(x * 0.031 - z * 0.017);
      if (slopeAt(x, z) > 0.8 || y < 30 || clump < -0.2 || (x > -720 && x < 600 && y < 280)) continue;
      const h = 14 + random(`th${i}`) * 22, ry = random(`tr${i}`) * TAU;
      trunk.push(m4([x, y + h * 0.3, z], qE(0, ry, 0), [h * 0.035, h * 0.6, h * 0.035]));
      [0.45, 0.68, 0.88].forEach((k, j) => tiers[j]!.push(m4([x, y + h * k, z], qE(0, ry + j, 0), [h * (0.36 - j * 0.09), h * 0.34, h * (0.36 - j * 0.09)])));
    }
    return { trunk, tiers };
  }, []);
  // scree and fallen boulders at the foot of the crags, and outcrops on the steepest faces
  const rocks = useMemo(() => {
    const out: M4[] = [];
    const mouths = [0, 1, 2, 3].flatMap((i) => [0, 1].map((u) => { const q = tunnelPath(i).getPointAt(u); return [q.x, q.z] as [number, number]; }));
    for (let i = 0; i < 2600; i++) {
      const x = -1700 + random(`rx${i}`) * 3400, side = random(`rs${i}`) > 0.5 ? 1 : -1, z = side * (TH.bed + 2 + random(`rz${i}`) * 320);
      const y = ground(x, z), s = slopeAt(x, z);
      if (x > -720 && x < 600 && y < 270) continue;
      // keep the tunnel portals' cuts clear: no outcrop hanging in front of a portal
      if (mouths.some(([px, pz]) => Math.hypot(x - px, z - pz) < 110)) continue;
      const big = s > 1.0 ? 9 + random(`rb${i}`) * 16 : 1.5 + random(`rb${i}`) * 4;
      // crags sit half sunk in the slope and run along it as ribs of rock; scree stays small and loose
      out.push(s > 1.0 ? m4([x, y - big * 0.1, z], qE(random(`rq${i}`) * 0.6, random(`ra${i}`) * 3, Math.sign(z) * 0.5), [big * 1.3, big * 0.85, big * 1.0]) : m4([x, y + big * 0.2, z], qE(random(`ra${i}`) * 3, random(`rc${i}`) * 3, 0), [big, big * 0.7, big * 1.1]));
    }
    return out;
  }, []);
  return (
    <group>
      {geos.map(({ side, g }) => {
        const gh = side > 0 ? ghost : ghostRight;
        if (gh > 0.01) ghostM.opacity = 1 - 0.82 * gh;
        return <mesh key={side} geometry={g} material={gh > 0.01 ? ghostM : M.rock} receiveShadow castShadow={gh < 0.01} />;
      })}
      {/* the riverbed between the banks: grey river gravel and boulders */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -2.2, 0]} material={M.riprap} receiveShadow><planeGeometry args={[3600, TH.bed * 2 + 6]} /></mesh>
      {ghost < 0.5 && ghostRight < 0.5 && <Inst mats={rocks} material={M.crag}><primitive object={crag(11)} attach="geometry" /></Inst>}
      {trees && ghost < 0.5 && (
        <group>
          <Inst mats={pines.trunk} material={M.bark}><cylinderGeometry args={[0.7, 1, 1, 5]} /></Inst>
          {pines.tiers.map((t, j) => <Inst key={j} mats={t} material={j === 1 ? M.leaf2 : M.leaf}><coneGeometry args={[1, 1, 7]} /></Inst>)}
        </group>
      )}
    </group>
  );
};

/** river or lake water from x0 to x1 at `level`, flowing `flow` (texture travel per frame), `rapids` 0..1 whitens it;
 * a band of foam where it laps the banks */
export const Water: React.FC<{ f: number; x0: number; x1: number; level: number; flow?: number; rapids?: number; k?: number }> = ({ f, x0, x1, level, flow = 0.02, rapids = 0, k = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: waterTex(), roughness: 0.14, metalness: 0.15, transparent: true }), []);
  const foam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#eef3ef", transparent: true, depthWrite: false }), []);
  if (k < 0.01 || x1 <= x0) return null;
  mat.opacity = 0.94 * k;
  mat.color.set(new THREE.Color("#6f9a94").lerp(new THREE.Color("#d3e3de"), rapids * 0.75));
  mat.map!.repeat.set((x1 - x0) / 90, 5);
  mat.map!.offset.set(-f * flow, Math.sin(f * 0.02) * 0.01);
  foam.opacity = 0.55 * k * (0.6 + 0.4 * Math.sin(f * 0.2));
  const half = gorgeHalf(level);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, level, 0]} material={mat} receiveShadow><planeGeometry args={[x1 - x0, 2 * half + 60]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, level + 0.15, s * (half - 1.5)]} material={foam}><planeGeometry args={[x1 - x0, 3 + 2 * rapids]} /></mesh>)}
    </group>
  );
};

// ---- the dam -----------------------------------------------------------------------------------------------------

/** the rockfill dam raised to `k` 0..1 of its height; `cut` 0..1 slides its near half (z > 0) away and shows the
 * section: the clay core, the sand filters, the rock shoulders and the upstream riprap; benches with roads on the
 * downstream face; once finished, the crest road with markings, footway, parapets and lamps */
export const TehriDam: React.FC<{ k?: number; cut?: number }> = ({ k = 1, cut = 0 }) => {
  const M = useM();
  const yt = Math.max(2, TH.H * k);
  const kk = Math.round(yt);
  const W = 2 * gorgeHalf(TH.H) + 80;
  const mk = (z0: number, z1: number, poly: [number, number][]) => {
    const s = new THREE.Shape();
    poly.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false });
    g.translate(0, 0, z0);
    // the dam's ends run into the abutments: at each height it reaches just into the rock of the V
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), lim = gorgeHalf(y) + 12; if (Math.abs(z) > lim) p.setZ(i, Math.sign(z) * lim); }
    g.computeVertexNormals();
    return g;
  };
  const shell = (z0: number, z1: number) => mk(z0, z1, [[damUpX(0), 0], [damDownX(0), 0], [damDownX(kk), kk], [damUpX(kk), kk]]);
  const coreX = (y: number, s: number, w = 5) => s * (w + 0.28 * (TH.H - y));
  const geo = useMemo(() => ({
    far: shell(-W / 2, 0),
    near: shell(0, W / 2),
    core: mk(-W / 2, 0.3, [[coreX(0, -1), 0], [coreX(0, 1), 0], [coreX(kk, 1), kk], [coreX(kk, -1), kk]]),
    filt: mk(-W / 2, 0.2, [[coreX(0, -1, 16), 0], [coreX(0, 1, 16), 0], [coreX(kk, 1, 16), kk], [coreX(kk, -1, 16), kk]]),
    rip: mk(-W / 2, W / 2, [[damUpX(0) - 1.2, 0], [damUpX(0) + 7, 0], [damUpX(kk) + 7, kk], [damUpX(kk) - 1.2, kk]]),
    ripCut: mk(-W / 2, 0.25, [[damUpX(0) - 1.2, 0], [damUpX(0) + 7, 0], [damUpX(kk) + 7, kk], [damUpX(kk) - 1.2, kk]]),
  }), [kk]);
  // benches across the downstream face: a level road on each, an outer kerb, a drain at the inner toe
  // when the dam is cut open the benches stop at the section (they belong to the far half only)
  const halfCut = cut > 0.01;
  const benches = useMemo(() => {
    const road: M4[] = [], kerb: M4[] = [], drain: M4[] = [];
    const bz = halfCut ? -W / 4 : 0, bw = halfCut ? W / 2 : W;
    for (let y = 30; y < kk - 8; y += 34) {
      const x = damDownX(y);
      road.push(m4([x - 6, y + 0.4, bz], undefined, [12, 1.0, bw]));
      kerb.push(m4([x - 0.4, y + 1.3, bz], undefined, [0.8, 1.0, bw]));
      drain.push(m4([x - 11.6, y + 0.95, bz], undefined, [0.8, 0.2, bw]));
    }
    return { road, kerb, drain };
  }, [kk, halfCut, W]);
  const posts = useMemo(() => Array.from({ length: 22 }, (_, i) => -W / 2 + 70 + i * ((W - 140) / 21)), [W]);
  const dashes = useMemo(() => Array.from({ length: 60 }, (_, i) => m4([0, TH.H + 0.82, -W / 2 + 10 + i * (W / 60)], undefined, [0.25, 0.02, 4])), [W]);
  const done = k > 0.985;
  const showCut = cut > 0.01;
  return (
    <group>
      <mesh geometry={geo.far} material={[M.fill, M.fineFill]} castShadow receiveShadow />
      <group position={[0, 0, cut * W * 0.7]}>
        {cut < 0.98 && <mesh geometry={geo.near} material={[M.fill, M.fineFill]} castShadow receiveShadow />}
      </group>
      <mesh geometry={showCut ? geo.ripCut : geo.rip} material={[M.blocks, M.blocks]} receiveShadow castShadow />
      {showCut && <mesh geometry={geo.filt} material={[M.filter, M.filter]} />}
      {showCut && <mesh geometry={geo.core} material={[M.clay, M.clay]} />}
      <Inst mats={benches.road} material={M.road}><boxGeometry args={[1, 1, 1]} /></Inst>
      <Inst mats={benches.kerb} material={M.concrete}><boxGeometry args={[1, 1, 1]} /></Inst>
      <Inst mats={benches.drain} material={M.concreteDark} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
      {done && (
        <group>
          {/* the crest: asphalt road with a dashed centre line, a kerbed footway each side, parapets with coping, lamps */}
          <mesh position={[0, TH.H + 0.4, 0]} material={M.road} receiveShadow><boxGeometry args={[TH.crest * 2, 0.8, W]} /></mesh>
          <Inst mats={dashes} material={M.white} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * (TH.crest - 1.6), TH.H + 1.0, 0]} material={M.concrete} receiveShadow><boxGeometry args={[2.2, 0.4, W]} /></mesh>
              <mesh position={[s * (TH.crest - 0.4), TH.H + 1.7, 0]} material={M.concrete} castShadow><boxGeometry args={[0.6, 1.5, W]} /></mesh>
              <mesh position={[s * (TH.crest - 0.4), TH.H + 2.5, 0]} material={M.concreteDark}><boxGeometry args={[0.85, 0.18, W]} /></mesh>
            </group>
          ))}
          {posts.map((z, i) => (
            <group key={i} position={[(i % 2 ? 1 : -1) * (TH.crest - 1.4), TH.H + 1.2, z]}>
              <mesh position={[0, 4.5, 0]} material={M.steel}><cylinderGeometry args={[0.12, 0.18, 9, 8]} /></mesh>
              <mesh position={[(i % 2 ? -1 : 1) * 1.0, 9, 0]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.07, 0.07, 2.0, 6]} /></mesh>
              <mesh position={[(i % 2 ? -1 : 1) * 2.0, 8.85, 0]} material={M.steel}><boxGeometry args={[0.9, 0.25, 0.45]} /></mesh>
              <mesh position={[(i % 2 ? -1 : 1) * 2.0, 8.7, 0]} material={M.lamp}><boxGeometry args={[0.7, 0.06, 0.35]} /></mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/** a small rockfill cofferdam across the river at x with a brown clay face on its upstream (−x) side, raised to `k` */
export const Cofferdam: React.FC<{ x: number; k: number }> = ({ x, k }) => {
  const M = useM();
  const h = Math.max(0.5, TH.cofH * k);
  const W = 2 * gorgeHalf(h) + 30;
  const b = 2 * TH.cofH + 8;
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-b, 0); s.lineTo(b, 0); s.lineTo(4, h); s.lineTo(-4, h); s.lineTo(-b, 0);
    const e = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
    e.translate(0, 0, -W / 2);
    return e;
  }, [h, W]);
  const face = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-b - 1.5, 0); s.lineTo(-b + 6, 0); s.lineTo(-4 + 1, h); s.lineTo(-4 - 1.2, h); s.lineTo(-b - 1.5, 0);
    const e = new THREE.ExtrudeGeometry(s, { depth: W - 2, bevelEnabled: false });
    e.translate(0, 0, -(W - 2) / 2);
    return e;
  }, [h, W]);
  if (k < 0.01) return null;
  return (
    <group position={[x, 0, 0]}>
      <mesh geometry={g} material={[M.riprap, M.fill]} castShadow receiveShadow />
      <mesh geometry={face} material={[M.clay, M.clay]} receiveShadow />
      <mesh position={[0, h + 0.3, 0]} material={M.road}><boxGeometry args={[8, 0.6, W]} /></mesh>
    </group>
  );
};

// ---- the diversion tunnels -----------------------------------------------------------------------------------------

/** a horseshoe of radius r: a half circle on top of straight walls, a flat invert (in the shape's x, y) */
function horseshoe(r: number, hole = 0): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-r, -r * 0.8); s.lineTo(r, -r * 0.8); s.lineTo(r, 0); s.absarc(0, 0, r, 0, Math.PI, false); s.lineTo(-r, -r * 0.8);
  if (hole > 0) {
    const h = new THREE.Path(); const q = r - hole;
    h.moveTo(-q, -q * 0.8 + hole * 0.2); h.lineTo(-q, 0); h.absarc(0, 0, q, Math.PI, 0, true); h.lineTo(q, -q * 0.8 + hole * 0.2); h.lineTo(-q, -q * 0.8 + hole * 0.2);
    s.holes.push(h);
  }
  return s;
}
/** the path of diversion tunnel `i` (0, 1 left bank; 2, 3 right bank), curving into the bank round the dam */
export function tunnelPath(i: number): THREE.CatmullRomCurve3 {
  const side = i < 2 ? 1 : -1, z0 = TH.tz[i % 2]!;
  const pts: V3[] = [[TH.tx0, TH.tr * 0.8, side * (TH.bed + 26 + (i % 2) * 20)], [TH.tx0 + 300, TH.tr * 0.8, side * (z0 + 40)], [0, TH.tr * 0.8, side * (z0 + 140)], [TH.tx1 - 260, TH.tr * 0.8, side * (z0 + 40)], [TH.tx1, TH.tr * 0.8, side * (TH.bed + 26 + (i % 2) * 20)]];
  return new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
}
/** the four diversion tunnels: concrete-lined horseshoe tubes; `bored` 0..1 how far each has been dug, `flow` 0..1 the
 * river in them, `plug` 0..1 concrete filling a length of each, `glow` lights the lining */
export const DiversionTunnels: React.FC<{ f: number; bored?: number; flow?: number; plug?: number; glow?: number; only?: number[] }> = ({ f, bored = 1, flow = 0, plug = 0, glow = 0, only }) => {
  const M = useM();
  const tubes = useMemo(() => [0, 1, 2, 3].map((i) => {
    const path = tunnelPath(i);
    const steps = 80;
    const lining = new THREE.ExtrudeGeometry(horseshoe(TH.tr + 0.8, 0.8), { steps, bevelEnabled: false, extrudePath: path });
    const water = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); const r = TH.tr - 0.2; s.moveTo(-r, -TH.tr * 0.8); s.lineTo(r, -TH.tr * 0.8); s.lineTo(r, -TH.tr * 0.2); s.lineTo(-r, -TH.tr * 0.2); s.lineTo(-r, -TH.tr * 0.8); return s; })(), { steps, bevelEnabled: false, extrudePath: path });
    return { i, path, lining, water };
  }), []);
  const glowM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8d2c4", emissive: "#ffcf6a", emissiveIntensity: 0, roughness: 0.8, side: THREE.DoubleSide }), []);
  const liningM = useMemo(() => { const m = M.concrete.clone(); m.side = THREE.DoubleSide; return m; }, [M]);
  const waterM = useMemo(() => new THREE.MeshStandardMaterial({ map: waterTex(), color: "#cfe3df", roughness: 0.2, transparent: true, opacity: 0.95 }), []);
  glowM.emissiveIntensity = 0.6 * glow;
  waterM.map!.repeat.set(30, 1); waterM.map!.offset.set(-f * 0.03, 0);
  return (
    <group>
      {tubes.filter((t) => !only || only.includes(t.i)).map((t) => {
        const n = t.lining.index ? t.lining.index.count : t.lining.attributes.position!.count;
        const shown = Math.floor(n * clamp01(bored));
        if (t.lining.index) t.lining.setDrawRange(0, Math.floor(shown / 3) * 3);
        else t.lining.setDrawRange(0, Math.floor(shown / 3) * 3);
        return (
          <group key={t.i}>
            <mesh geometry={t.lining} material={glow > 0.01 ? glowM : liningM} castShadow receiveShadow />
            {flow > 0.01 && <mesh geometry={t.water} material={waterM} />}
            {plug > 0.01 && <PlugFill path={t.path} k={plug} />}
          </group>
        );
      })}
    </group>
  );
};
const PlugFill: React.FC<{ path: THREE.CatmullRomCurve3; k: number }> = ({ path, k }) => {
  const M = useM();
  const g = useMemo(() => {
    const sub = new THREE.CatmullRomCurve3(Array.from({ length: 6 }, (_, j) => path.getPointAt(0.18 + (j / 5) * 0.06)));
    return new THREE.ExtrudeGeometry(horseshoe(TH.tr + 0.05), { steps: 12, bevelEnabled: false, extrudePath: sub });
  }, [path]);
  const n = g.index ? g.index.count : g.attributes.position!.count;
  g.setDrawRange(0, Math.floor((n * clamp01(k)) / 3) * 3);
  return <mesh geometry={g} material={M.concreteDark} />;
};

/** a diversion tunnel's concrete portal at the end of tunnel `i` (`end` 0 the upstream inlet, 1 the outlet), set in a
 * benched rock cut with shotcrete and rock bolts: headwall with a thick lining ring and construction joints, coping,
 * stepped wing walls into the rock, apron, steel-lined gate slots, a stiffened steel gate on guide wheels that drops on
 * `gate` 0..1, two hoist towers carrying a deck with handrails and a ladder, the hoist (grooved drum, motor, gearbox)
 * and twin ropes to the gate's lifting beam, and a board for the beat's sign */
export const TunnelPortal: React.FC<{ i: number; end?: 0 | 1; gate?: number; f?: number }> = ({ i, end = 0, gate = 0, f = 0 }) => {
  const M = useM();
  const path = useMemo(() => tunnelPath(i), [i]);
  const p = path.getPointAt(end ? 1 : 0), d = path.getTangentAt(end ? 1 : 0);
  // the portal faces out of the tunnel: against the path's direction at the inlet, along it at the outlet
  const yaw = Math.atan2(d.x, d.z) + (end ? 0 : Math.PI);
  const R = TH.tr + 0.8;
  const Wd = R + 7;
  const wall = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-Wd, -R * 0.8); s.lineTo(Wd, -R * 0.8); s.lineTo(Wd, R + 6); s.lineTo(-Wd, R + 6); s.lineTo(-Wd, -R * 0.8);
    s.holes.push(new THREE.Path(horseshoe(R + 0.2).getPoints(32).reverse()));
    return new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 });
  }, [R]);
  const ring = useMemo(() => new THREE.ExtrudeGeometry(horseshoe(R + 2.2, 2.0), { depth: 1.6, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }), [R]);
  // the rock cut behind the portal: a benched face of rock with shotcrete, its bolts in a grid
  const cut = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-Wd - 6, -R * 0.8); s.lineTo(Wd + 6, -R * 0.8); s.lineTo(Wd + 6, R + 22); s.lineTo(-Wd - 6, R + 22); s.lineTo(-Wd - 6, -R * 0.8);
    s.holes.push(new THREE.Path(horseshoe(R + 1.3).getPoints(32).reverse()));
    const g = new THREE.ExtrudeGeometry(s, { depth: 9, bevelEnabled: false });
    const pp = g.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j < pp.count; j++) { const x = pp.getX(j), y = pp.getY(j); if (pp.getZ(j) > 8.5) pp.setZ(j, 9 + 0.6 * Math.sin(x * 0.9) * Math.sin(y * 0.7)); }
    g.computeVertexNormals();
    return g;
  }, [R]);
  // a rock face (in the portal's frame, at the back of the cut): a displaced plane, flat-shaded blasted rock
  const face = useMemo(() => {
    const g = new THREE.PlaneGeometry(2 * Wd + 60, 48, 52, 30);
    const pp = g.attributes.position as THREE.BufferAttribute;
    // smooth value noise (hashed lattice, eased): blocky blasted rock without a repeating pattern
    const h = (a: number, b: number) => random(`vn${a},${b}`);
    const vn = (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      return (h(xi, yi) * (1 - sx) + h(xi + 1, yi) * sx) * (1 - sy) + (h(xi, yi + 1) * (1 - sx) + h(xi + 1, yi + 1) * sx) * sy; };
    for (let j = 0; j < pp.count; j++) {
      const x = pp.getX(j), y = pp.getY(j) + 24 + R + 19;
      const n = 3.2 * vn(x * 0.12, y * 0.12) + 1.4 * vn(x * 0.35 + 7, y * 0.35) + 0.5 * vn(x * 0.9 + 3, y * 0.9 + 5);
      pp.setXYZ(j, x, y, -12 + n - Math.max(0, y - R - 30) * 0.5);
    }
    g.computeVertexNormals();
    return g.toNonIndexed();
  }, [R]);
  const tunnelIn = useMemo(() => { const g = new THREE.ExtrudeGeometry(horseshoe(R + 0.6, 0.6), { depth: 30, bevelEnabled: false }); g.translate(0, 0, -30); return g; }, [R]);
  const bolts = useMemo(() => {
    const out: M4[] = [];
    for (let x = -Wd - 4; x <= Wd + 4; x += 3) for (let y = R + 8; y <= R + 20; y += 3) out.push(m4([x + ((y / 3) % 2) * 1.5, y, -3.6], qE(Math.PI / 2, 0, 0)));
    for (let j = 0; j < 16; j++) { const a = (j / 15) * Math.PI; out.push(m4([Math.cos(a) * (R + 2.2), Math.sin(a) * (R + 1.2), 3.88], qE(Math.PI / 2, 0, 0))); }
    return out;
  }, [R]);
  const joints = useMemo(() => [-Wd / 2, Wd / 2].map((x) => m4([x, R * 0.6, 2.32], undefined, [0.08, R * 2 + 6, 0.05])), [R]);
  const girders = useMemo(() => Array.from({ length: 7 }, (_, j) => m4([0, -R * 0.8 + 0.9 + j * ((2 * R + 0.4) / 7), 0.85], undefined, [2 * R + 0.6, 0.5, 0.7])), [R]);
  const stiff = useMemo(() => [-R * 0.55, -R * 0.18, R * 0.18, R * 0.55].map((x) => m4([x, R * 0.1, 0.7], undefined, [0.25, 2 * R, 0.5])), [R]);
  const wheels = useMemo(() => { const out: M4[] = []; for (const s of [-1, 1]) for (const y of [-R * 0.5, R * 0.6]) out.push(m4([s * (R + 0.55), y, 0.35], qE(0, 0, Math.PI / 2))); return out; }, [R]);
  const rail = useMemo(() => { const out: M4[] = []; for (let x = -Wd + 1; x <= Wd - 1; x += 2.2) out.push(m4([x, R + 18.3, 4.6])); for (let x = -Wd + 1; x <= Wd - 1; x += 2.2) out.push(m4([x, R + 18.3, -0.4])); return out; }, [R]);
  const nameM = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 200;
    const g = c.getContext("2d")!;
    g.fillStyle = "#efece4"; g.fillRect(0, 0, 1024, 200); g.strokeStyle = "#2b2b2b"; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 180);
    g.fillStyle = "#1f3f73"; g.font = "bold 120px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(`TUNNEL T-${(i % 2) * 2 + (i < 2 ? 1 : 2)}`, 512, 104);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  }, [i]);
  const drop = (1 - clamp01(gate)) * (2 * R + 3);
  const hoistY = R + 17.3;
  return (
    <group position={[p.x, p.y, p.z]} rotation-y={yaw}>
      <group position={[0, 0, -2.2]}>
        {/* the rock cut: shotcreted face, two benches stepping back up the slope, rock above them */}
        <mesh geometry={cut} position={[0, 0, -12.4]} material={M.shot} receiveShadow castShadow />
        {/* the bank the tunnel is driven into: a steep face of dark blasted rock behind and both sides of the cut, its
            top stepping back in two benches */}
        <mesh geometry={face} material={M.cliffFace} receiveShadow castShadow />
        <mesh position={[0, R + 30, -30]} scale={[Wd + 34, 34, 22]} material={M.cliffFace} receiveShadow castShadow><primitive object={crag(12)} attach="geometry" /></mesh>
        <mesh position={[0, R * 0.6, -20]} scale={[Wd + 26, R + 24, 16]} material={M.cliffFace} receiveShadow castShadow><primitive object={crag(23)} attach="geometry" /></mesh>
        <mesh geometry={tunnelIn} position={[0, 0, -2.2]} material={M.concreteDark} receiveShadow />
        {[-1, 1].map((sd) => <mesh key={`sf${sd}`} position={[sd * (Wd + 20), R + 8, -28]} rotation-y={sd * 0.7} scale={[12, R + 24, 14]} material={M.cliffFace} receiveShadow castShadow><primitive object={crag(20 + sd)} attach="geometry" /></mesh>)}
        <Inst mats={bolts} material={M.steel} shadow={false}><cylinderGeometry args={[0.18, 0.18, 0.12, 6]} /></Inst>
        {/* the headwall, its lining ring, joints and coping, the name board */}
        <mesh geometry={wall} material={M.concrete} castShadow receiveShadow />
        <mesh geometry={ring} position={[0, 0, 2.2]} material={M.concreteDark} castShadow />
        <Inst mats={joints} material={M.black} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
        <mesh position={[0, R + 6.3, 1.1]} material={M.concreteDark} castShadow><boxGeometry args={[2 * Wd + 0.8, 0.6, 3.0]} /></mesh>
        <mesh position={[0, R + 3.4, 2.42]} material={nameM}><boxGeometry args={[2 * R + 8, 2.6, 0.12]} /></mesh>
        {/* wing walls: stepping down into the rock either side */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (Wd + 0.8), 0, 4]} rotation-y={s * 0.35}>
            <mesh position={[0, R * 0.9, 0]} material={M.concrete} castShadow receiveShadow><primitive object={bevelBoxGeometry([1.6, R * 2 + 4, 6], 0.12)} attach="geometry" /></mesh>
            <mesh position={[0, R * 0.2, 5.5]} material={M.concrete} castShadow receiveShadow><primitive object={bevelBoxGeometry([1.6, R * 1.6, 5], 0.12)} attach="geometry" /></mesh>
            <mesh position={[0, R * 1.9 + 2.2, 0]} material={M.concreteDark}><boxGeometry args={[2.0, 0.4, 6.2]} /></mesh>
          </group>
        ))}
        <mesh position={[0, -R * 0.8 - 0.3, 9]} material={M.concreteDark} receiveShadow><boxGeometry args={[2 * Wd + 8, 0.6, 18]} /></mesh>
        {/* gate slots: recessed steel-lined channels, and the gate itself: skin plate, girders, stiffeners, guide wheels, seals */}
        {[-1, 1].map((s) => <mesh key={`sl${s}`} position={[s * (R + 0.6), R * 0.6, 2.6]} material={M.black}><boxGeometry args={[1.0, 2 * R + 8, 1.4]} /></mesh>)}
        <group position={[0, drop, 2.7]}>
          <mesh position={[0, R * 0.1, 0]} material={M.rustGate} castShadow><primitive object={bevelBoxGeometry([2 * R + 0.8, 2 * R + 0.6, 0.35], 0.05)} attach="geometry" /></mesh>
          <Inst mats={girders} material={M.blue}><boxGeometry args={[1, 1, 1]} /></Inst>
          <Inst mats={stiff} material={M.blue}><boxGeometry args={[1, 1, 1]} /></Inst>
          <Inst mats={wheels} material={M.steel}><cylinderGeometry args={[0.45, 0.45, 0.3, 14]} /></Inst>
          <mesh position={[0, -R * 0.8 - 0.15, 0]} material={M.tyre}><boxGeometry args={[2 * R + 0.8, 0.25, 0.4]} /></mesh>
          <mesh position={[0, R * 1.1 + 0.7, 0.4]} material={M.yellow} castShadow><boxGeometry args={[2 * R, 0.7, 0.9]} /></mesh>
        </group>
        {/* the hoist: two towers, the deck with handrails and a ladder, the drum with flanges and rope wraps, motor, gearbox */}
        {[-1, 1].map((s) => <mesh key={`ht${s}`} position={[s * (R + 2.6), R + 11, 2.1]} material={M.concrete} castShadow><primitive object={bevelBoxGeometry([2.2, 12, 3.0], 0.12)} attach="geometry" /></mesh>)}
        <mesh position={[0, hoistY, 2.1]} material={M.concrete} castShadow receiveShadow><boxGeometry args={[2 * Wd, 0.8, 5.6]} /></mesh>
        <Inst mats={rail} material={M.yellow}><boxGeometry args={[0.08, 1.1, 0.08]} /></Inst>
        {[4.6, -0.4].map((z) => <mesh key={z} position={[0, hoistY + 1.5, z]} material={M.yellow}><boxGeometry args={[2 * Wd - 1, 0.08, 0.08]} /></mesh>)}
        {Array.from({ length: 9 }, (_, j) => <mesh key={`ld${j}`} position={[Wd - 0.4, R + 6.8 + j * 1.2, 4.95]} material={M.yellow}><boxGeometry args={[0.9, 0.06, 0.06]} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={`ls${s}`} position={[Wd - 0.4 + s * 0.45, R + 11.6, 4.95]} material={M.yellow}><boxGeometry args={[0.06, 11, 0.06]} /></mesh>)}
        <group position={[0, hoistY + 1.6, 2.1]}>
          <mesh rotation-z={Math.PI / 2} material={M.steel} castShadow><cylinderGeometry args={[0.9, 0.9, 4.2, 24]} /></mesh>
          {[-2.15, 2.15].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[1.25, 1.25, 0.15, 24]} /></mesh>)}
          {Array.from({ length: 10 }, (_, j) => <mesh key={`w${j}`} position={[-1.8 + j * 0.4, 0, 0]} rotation-y={Math.PI / 2} material={M.black}><torusGeometry args={[0.93, 0.06, 6, 24]} /></mesh>)}
          <mesh position={[3.6, -0.2, 0]} rotation-z={Math.PI / 2} material={M.green} castShadow><cylinderGeometry args={[0.7, 0.7, 1.8, 18]} /></mesh>
          {Array.from({ length: 8 }, (_, j) => <mesh key={`fin${j}`} position={[3.6, -0.2 + Math.cos((j / 8) * TAU) * 0.72, Math.sin((j / 8) * TAU) * 0.72]} material={M.green}><boxGeometry args={[1.6, 0.08, 0.08]} /></mesh>)}
          <mesh position={[2.6, -0.4, 0]} material={M.yellowDark} castShadow><primitive object={bevelBoxGeometry([0.9, 1.4, 1.6], 0.06)} attach="geometry" /></mesh>
        </group>
        {[-1.2, 1.2].map((x) => <mesh key={`rp${x}`} position={[x, (hoistY + 1.6 + drop + R * 1.1 + 0.7) / 2, 2.6]} material={M.steel}><cylinderGeometry args={[0.05, 0.05, Math.max(0.1, hoistY + 1.6 - drop - R * 1.1 - 0.7), 5]} /></mesh>)}
      </group>
    </group>
  );
};

/** a lump of broken rock (unit size): an icosahedron whose corners are pushed in and out, flat-shaded like fresh crag */
const _crags: Record<number, THREE.BufferGeometry> = {};
function crag(seed: number): THREE.BufferGeometry {
  if (_crags[seed]) return _crags[seed]!;
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const key = (x: number, y: number, z: number) => `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
  const moved: Record<string, number> = {};
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = key(x, y, z);
    const m = moved[k] ?? (moved[k] = 0.78 + 0.34 * random(`cr${seed}${k}`));
    p.setXYZ(i, x * m, Math.max(-0.6, y * m), z * m);
  }
  g.computeVertexNormals();
  return (_crags[seed] = g);
}

// ---- machines ------------------------------------------------------------------------------------------------------

/** a big off-road mining dump truck (about 10 m long), nose to +x: black frame, rounded yellow dump body with a V-floor,
 * boxed side ribs, a top rail and a canopy over the cab; front wheels and dual rear wheels with chevron lugs; the upper
 * deck with handrails, the diagonal access ladder across the grille, a framed glass cab with its driver, mirror and
 * wipers, the radiator with its grille, headlights, the exhaust stack, the fuel tank, chrome hoist cylinders; `tip`
 * 0..1 raises the body, `load` 0..1 its heap of rocks, `roll` turns the wheels (radians) */
export const DumpTruck: React.FC<{ at?: V3; rot?: number; tip?: number; load?: number; roll?: number; s?: number }> = ({ at = [0, 0, 0], rot = 0, tip = 0, load = 1, roll = 0, s = 1 }) => {
  const M = useM();
  const body = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-5.2, 0.5); sh.quadraticCurveTo(-2, -0.15, 1.2, 0.05); sh.lineTo(1.6, 0.45); sh.lineTo(1.6, 2.4); sh.lineTo(3.9, 2.8); sh.lineTo(3.95, 3.05); sh.lineTo(-4.7, 2.75); sh.lineTo(-5.7, 1.7); sh.lineTo(-5.2, 0.5);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 5.4, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
    g.translate(0, 0, -2.7);
    return g;
  }, []);
  const rocks = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const r = 0.25 + Math.pow(random(`dr${i}`), 2) * 0.9;
    const x = -4.4 + random(`dx${i}`) * 5.2, z = -2.2 + random(`dz${i}`) * 4.4;
    const heap = 2.4 + 1.3 * (1 - Math.abs(x + 1.5) / 3.2) * (1 - Math.abs(z) / 2.6);
    return m4([x, heap - r * 0.3 + random(`dh${i}`) * 0.3, z], qE(random(`da${i}`) * 3, random(`db${i}`) * 3, 0), [r, r * (0.6 + random(`dt${i}`) * 0.4), r * (0.8 + random(`du${i}`) * 0.4)]);
  }), []);
  const lugs = useMemo(() => {
    const out: M4[] = [];
    for (let j = 0; j < 18; j++) { const a = (j / 18) * TAU; for (const side of [-1, 1]) out.push(m4([Math.cos(a) * 1.3, side * 0.22, Math.sin(a) * 1.3], qE(0, -a, side * 0.6), [0.28, 0.5, 0.36])); }
    return out;
  }, []);
  const tyre = (dz: number, key: string) => (
    <group key={key} position={[0, dz, 0]}>
      <mesh material={M.tyre} castShadow><cylinderGeometry args={[1.18, 1.18, 0.9, 32]} /></mesh>
      {[-0.45, 0.45].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={M.tyre}><torusGeometry args={[1.0, 0.2, 10, 32]} /></mesh>)}
      <Inst mats={lugs} material={M.tread}><boxGeometry args={[1, 1, 1]} /></Inst>
    </group>
  );
  const wheel = (x: number, z: number, key: string, dual = false) => (
    <group key={key} position={[x, 1.35, z]} rotation-x={Math.PI / 2}>
      <group rotation-y={roll}>
        {dual ? [tyre(-0.5, "a"), tyre(0.5, "b")] : tyre(0, "a")}
        <mesh position={[0, (dual ? 0.98 : 0.48) * Math.sign(z), 0]} material={M.hub}><cylinderGeometry args={[0.72, 0.8, 0.1, 20]} /></mesh>
        <mesh position={[0, (dual ? 1.02 : 0.52) * Math.sign(z), 0]} material={M.yellowDark}><cylinderGeometry args={[0.32, 0.36, 0.12, 14]} /></mesh>
        {Array.from({ length: 10 }, (_, j) => <mesh key={`n${j}`} position={[Math.cos((j / 10) * TAU) * 0.55, (dual ? 1.04 : 0.54) * Math.sign(z), Math.sin((j / 10) * TAU) * 0.55]} material={M.steel}><cylinderGeometry args={[0.055, 0.055, 0.1, 6]} /></mesh>)}
      </group>
    </group>
  );
  const a = -0.85 * clamp01(tip);
  const rails = Array.from({ length: 7 }, (_, j) => 1.8 + j * 0.42);
  const hazard = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 64;
    const g = c.getContext("2d")!; g.fillStyle = "#f2c200"; g.fillRect(0, 0, 512, 64); g.fillStyle = "#1c1c1c";
    for (let x = -64; x < 576; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, 64); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  }, []);
  return (
    <group position={at} rotation-y={rot} scale={s}>
      {/* frame rails and cross members, the fuel tank, the hydraulic tank */}
      {[-0.9, 0.9].map((z) => <mesh key={z} position={[-0.6, 1.6, z]} material={M.black} castShadow><primitive object={bevelBoxGeometry([8.8, 0.55, 0.42], 0.05)} attach="geometry" /></mesh>)}
      {[-3.6, -1.2, 1.4].map((x) => <mesh key={`cm${x}`} position={[x, 1.6, 0]} material={M.black}><boxGeometry args={[0.4, 0.35, 1.8]} /></mesh>)}
      <mesh position={[0.4, 1.55, 1.95]} material={M.black} castShadow><primitive object={bevelBoxGeometry([2.4, 1.1, 0.8], 0.15)} attach="geometry" /></mesh>
      <mesh position={[0.4, 2.2, 1.95]} material={M.steel}><cylinderGeometry args={[0.16, 0.16, 0.2, 10]} /></mesh>
      {[-0.6, 0, 0.6].map((x) => <mesh key={`ts${x}`} position={[0.4 + x, 1.55, 2.37]} material={M.steel}><boxGeometry args={[0.06, 1.12, 0.04]} /></mesh>)}
      <mesh position={[0.4, 1.55, -1.95]} material={M.yellowDark} castShadow><primitive object={bevelBoxGeometry([1.8, 1.1, 0.8], 0.15)} attach="geometry" /></mesh>
      {wheel(2.6, 2.05, "fl")}{wheel(2.6, -2.05, "fr")}
      {wheel(-3.6, 2.45, "rl", true)}{wheel(-3.6, -2.45, "rr", true)}
      {[-1, 1].map((sd) => <mesh key={`fd${sd}`} position={[2.6, 2.85, sd * 2.05]} material={M.yellow} castShadow><primitive object={bevelBoxGeometry([3.0, 0.18, 1.3], 0.06)} attach="geometry" /></mesh>)}
      {/* front: bumper, radiator housing and grille, headlights, the deck with handrails, the diagonal ladder */}
      <mesh position={[4.3, 1.4, 0]} material={M.black} castShadow><primitive object={bevelBoxGeometry([0.6, 0.8, 4.4], 0.1)} attach="geometry" /></mesh>
      <mesh position={[4.61, 1.4, 0]} material={hazard}><boxGeometry args={[0.02, 0.36, 4.0]} /></mesh>
      {/* mud thrown up on the fenders, the lower body and the frame */}
      {[-1, 1].map((sd) => <mesh key={`md${sd}`} position={[2.6, 2.95, sd * 2.05]} rotation-x={-Math.PI / 2} material={M.splat}><planeGeometry args={[3.0, 1.3]} /></mesh>)}
      <mesh position={[3.9, 2.5, 0]} material={M.yellow} castShadow><primitive object={bevelBoxGeometry([0.9, 1.9, 2.7], 0.12)} attach="geometry" /></mesh>
      <mesh position={[4.36, 2.45, 0]} material={M.black}><boxGeometry args={[0.04, 1.5, 2.2]} /></mesh>
      {Array.from({ length: 9 }, (_, j) => <mesh key={`g${j}`} position={[4.39, 1.85 + j * 0.16, 0]} material={M.steel}><boxGeometry args={[0.03, 0.05, 2.1]} /></mesh>)}
      {[-1.6, 1.6].map((z) => <group key={`hl${z}`} position={[4.5, 3.6, z]}><mesh material={M.black}><boxGeometry args={[0.3, 0.45, 0.6]} /></mesh><mesh position={[0.16, 0, 0]} material={M.lamp}><boxGeometry args={[0.02, 0.32, 0.48]} /></mesh></group>)}
      <mesh position={[3.0, 3.35, 0]} material={M.yellow} castShadow><primitive object={bevelBoxGeometry([2.6, 0.16, 5.2], 0.05)} attach="geometry" /></mesh>
      {Array.from({ length: 6 }, (_, j) => <mesh key={`hp${j}`} position={[1.9 + j * 0.45, 3.95, 2.55]} material={M.yellow}><boxGeometry args={[0.06, 1.1, 0.06]} /></mesh>)}
      <mesh position={[3.0, 4.5, 2.55]} material={M.yellow}><boxGeometry args={[2.5, 0.07, 0.07]} /></mesh>
      <mesh position={[4.3, 4.5, 0]} material={M.yellow}><boxGeometry args={[0.07, 0.07, 5.1]} /></mesh>
      <group position={[4.55, 2.3, 0.2]} rotation-x={-0.55}>
        {[-0.45, 0.45].map((z) => <mesh key={z} position={[0, 0, z]} material={M.yellow}><boxGeometry args={[0.08, 3.6, 0.08]} /></mesh>)}
        {rails.map((y, j) => <mesh key={j} position={[0, y - 3.3, 0]} material={M.steel}><boxGeometry args={[0.3, 0.05, 0.9]} /></mesh>)}
      </group>
      {/* the cab: pillars, glass, door, roof, mirror arm, wipers, the driver inside */}
      <group position={[2.9, 4.4, 1.35]}>
        <mesh position={[0, -0.85, 0]} material={M.yellow}><primitive object={bevelBoxGeometry([2.0, 0.4, 1.9], 0.06)} attach="geometry" /></mesh>
        <mesh position={[0, 0.98, 0]} material={M.yellow} castShadow><primitive object={bevelBoxGeometry([2.1, 0.22, 2.0], 0.08)} attach="geometry" /></mesh>
        {[[-0.95, -0.9], [0.95, -0.9], [-0.95, 0.9], [0.95, 0.9]].map(([x, z], j) => <mesh key={j} position={[x!, 0.1, z!]} material={M.black}><boxGeometry args={[0.1, 1.6, 0.1]} /></mesh>)}
        <mesh position={[0, 0.1, 0]} material={M.cabGlass}><boxGeometry args={[1.85, 1.55, 1.75]} /></mesh>
        <mesh position={[0.2, 0.06, 0.88]} material={M.black}><boxGeometry args={[0.04, 1.5, 0.04]} /></mesh>
        {[-0.4, 0.4].map((z) => <mesh key={z} position={[0.97, 0.05, z]} rotation-x={0.6} material={M.black}><boxGeometry args={[0.05, 1.0, 0.06]} /></mesh>)}
        <mesh position={[0.1, -0.2, -0.2]} material={M.vest}><capsuleGeometry args={[0.2, 0.35, 4, 10]} /></mesh>
        <mesh position={[0.1, 0.25, -0.2]} material={M.skin}><sphereGeometry args={[0.13, 12, 10]} /></mesh>
        <mesh position={[0.1, 0.36, -0.2]} material={M.yellow}><sphereGeometry args={[0.15, 12, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0.95, 0.5, 1.3]} rotation-y={0.4} material={M.black}><boxGeometry args={[0.08, 0.08, 0.9]} /></mesh>
        <mesh position={[1.05, 0.4, 1.8]} material={M.black}><boxGeometry args={[0.12, 0.8, 0.5]} /></mesh>
        <mesh position={[1.12, 0.4, 1.8]} material={M.glass}><boxGeometry args={[0.02, 0.7, 0.42]} /></mesh>
      </group>
      <mesh position={[2.0, 4.7, -1.7]} material={M.black}><cylinderGeometry args={[0.14, 0.14, 2.6, 10]} /></mesh>
      <mesh position={[2.0, 6.05, -1.7]} rotation-z={0.3} material={M.black}><cylinderGeometry args={[0.18, 0.15, 0.25, 10]} /></mesh>
      {[-1.9, 1.9].map((z) => <mesh key={`tl${z}`} position={[-5.9, 1.6, z]} material={M.red}><boxGeometry args={[0.06, 0.25, 0.4]} /></mesh>)}
      {/* the dump body on its rear hinge: boxed ribs, top rail, the heap of rocks */}
      <group position={[-4.9, 2.0, 0]} rotation-z={-a}>
        <group position={[4.9, 0, 0]}>
          <mesh geometry={body} material={M.yellow} castShadow receiveShadow />
          {/* panel seams down the body sides, a band of mud and scrapes along its floor */}
          {[-2.83, 2.83].map((z) => [-3.35, -2.05, -0.75, 0.55].map((x) => <mesh key={`sm${z}${x}`} position={[x, 1.4, z]} material={M.black}><boxGeometry args={[0.03, 2.2, 0.02]} /></mesh>))}
          {[-2.84, 2.84].map((z) => <mesh key={`mb${z}`} position={[-1.8, 0.55, z + Math.sign(z) * 0.01]} rotation-y={z > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[7.6, 0.9]} /></mesh>)}
          {[-2.82, 2.82].map((z) => Array.from({ length: 5 }, (_, j) => <mesh key={`rb${z}${j}`} position={[-4 + j * 1.3, 1.5, z]} material={M.yellow} castShadow><primitive object={bevelBoxGeometry([0.3, 2.4, 0.26], 0.05)} attach="geometry" /></mesh>))}
          {[-2.85, 2.85].map((z) => <mesh key={`tr${z}`} position={[-0.5, 2.72, z]} rotation-z={-0.03} material={M.yellowDark} castShadow><primitive object={bevelBoxGeometry([9.6, 0.32, 0.34], 0.06)} attach="geometry" /></mesh>)}
          {load > 0.01 && <Inst mats={rocks.slice(0, Math.round(rocks.length * load))} material={M.cliff}><dodecahedronGeometry args={[1, 0]} /></Inst>}
        </group>
      </group>
      {[-1, 1].map((z) => {
        const L = 1.4 + 2.6 * clamp01(tip);
        const ang = 0.15 + 0.55 * clamp01(tip);
        return (
          <group key={`hc${z}`} position={[0.6, 1.9, z * 1.25]} rotation-z={ang}>
            <mesh position={[0, 0.55, 0]} material={M.black}><cylinderGeometry args={[0.22, 0.22, 1.1, 12]} /></mesh>
            <mesh position={[0, 1.1 + (L - 1.1) / 2, 0]} material={M.chromeRod}><cylinderGeometry args={[0.13, 0.13, Math.max(0.1, L - 1.1), 10]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---- the turbine ---------------------------------------------------------------------------------------------------

/** a ring of points round the spiral casing's axis at angle a with section radius r */
function scrollGeometry(from = 0): THREE.BufferGeometry {
  const segs = 120, rad = 28, wrap = TAU * 0.94;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, a = u * wrap;
    const sec = 2.6 - 2.05 * u;                 // the section tapers from the inlet to the tail
    const rc = 5.4 + sec;                       // its centre stays just outside the stay ring
    const cx = Math.cos(a), cz = Math.sin(a);
    for (let j = 0; j <= rad; j++) {
      const b = (j / rad) * TAU;
      const rr = rc + Math.cos(b) * sec, y = Math.sin(b) * sec * 0.9;
      pos.push(cx * rr, y, cz * rr);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) {
    if ((i / segs) * wrap < from) continue;
    const a = i * (rad + 1) + j, b = a + rad + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** an aerofoil section (chord c, thickness t) for vanes and wicket gates */
function foil(c: number, t: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-c / 2, 0); s.bezierCurveTo(-c / 2, t, c / 4, t * 0.8, c / 2, 0); s.bezierCurveTo(c / 4, -t * 0.5, -c / 2, -t * 0.7, -c / 2, 0);
  return s;
}

/** a Francis turbine unit (spiral casing about 16 m across): the tapering steel spiral casing with flange rings fed by
 * its penstock, two stay rings with aerofoil stay vanes between them, the wicket gates on stems with levers, links and
 * the regulating ring with two servomotors on the head cover (`open` 0..1), the runner (crown, band, curved blades,
 * cone) turning on `spin` (radians), the shaft, the generator in its concrete barrel with the machine-hall floor at its
 * top (stator frame with air coolers, rotor, top bracket arms, exciter), the steel draft-tube cone and the concrete
 * elbow to the tailrace; `cut` 0..1 opens the near half of the casing, head cover and barrel to show the runner;
 * `cavern` adds the underground power house: arched rock roof (seen from inside), crane rails and the gantry crane, the
 * next units in a row and the control board */
export const FrancisUnit: React.FC<{ spin?: number; open?: number; cut?: number; cavern?: boolean; flow?: number; board?: number }> = ({ spin = 0, open = 0.7, cut = 0, cavern = true, flow = 0, board = 0 }) => {
  const M = useM();
  const casing = useMemo(() => scrollGeometry(), []);
  const casingBack = useMemo(() => scrollGeometry(Math.PI), []);
  const flanges = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const u = i / 9, a = u * TAU * 0.94, sec = 2.6 - 2.05 * u, rc = 5.4 + sec;
    return { p: [Math.cos(a) * rc, 0, Math.sin(a) * rc] as V3, a, r: sec + 0.08 };
  }), []);
  // a runner blade: a twisted, curved surface from the crown (top, outer) down to the band (bottom), double-sided
  const blade = useMemo(() => {
    const nu = 24, nv = 16, pos: number[] = [], idx: number[] = [];
    const P = (u: number, v: number, side: number) => {
      const y = 1.85 * (1 - u) + 0.02, r0 = 3.05 - 0.45 * u, twist = -0.25 + 0.35 * u;
      const r = r0 - 1.3 * v * (1 - 0.35 * u), a = twist * v + 0.06 * Math.sin(v * Math.PI) + side * (0.16 / r) * (0.35 + 0.65 * Math.sin(Math.min(1, v * 1.4 + 0.15) * Math.PI * 0.5)) * (1 - 0.6 * v);
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    const base = (side: number) => { const o = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...P(i / nu, j / nv, side)); return o; };
    const A = base(1), B = base(-1);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      idx.push(A + a, A + b, A + a + 1, A + b, A + b + 1, A + a + 1);
      idx.push(B + a, B + a + 1, B + b, B + b, B + a + 1, B + b + 1);
    }
    // the four edges closing the two faces into a solid blade
    const edge = (k: (t: number) => number, n: number) => { for (let t = 0; t < n; t++) { const p0 = k(t), p1 = k(t + 1); idx.push(A + p0, B + p0, A + p1, A + p1, B + p0, B + p1); } };
    edge((t) => t * (nv + 1), nu); edge((t) => t * (nv + 1) + nv, nu); edge((t) => t, nv); edge((t) => nu * (nv + 1) + t, nv);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const ng = g.toNonIndexed(); ng.computeVertexNormals();
    return ng;
  }, []);
  // the band: a thick conical steel ring round the blades' lower outer edges, joining them
  const bandG = useMemo(() => new THREE.LatheGeometry([[2.42, -1.7], [2.92, -1.7], [2.98, -1.35], [2.86, -0.42], [2.62, -0.42], [2.5, -1.2], [2.42, -1.7]].map(([x, y]) => new THREE.Vector2(x, y)), 56), []);
  const crownG = useMemo(() => new THREE.LatheGeometry([[0.9, 0.35], [3.15, 0.35], [3.45, 0.62], [3.3, 0.95], [1.4, 1.1], [0.9, 1.1], [0.9, 0.35]].map(([x, y]) => new THREE.Vector2(x, y)), 56), []);
  const copperM = useMemo(() => (new THREE.MeshStandardMaterial({ color: "#b8693a", roughness: 0.45, metalness: 0.5 })), []);
  const coreM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a4046", roughness: 0.5, metalness: 0.4 }), []);
  const bladeM = useMemo(() => { const m = M.hub.clone(); m.side = THREE.DoubleSide; return m; }, [M]);
  const stayG = useMemo(() => new THREE.ExtrudeGeometry(foil(1.6, 0.35), { depth: 2.0, bevelEnabled: false }), []);
  const wgG = useMemo(() => new THREE.ExtrudeGeometry(foil(1.0, 0.22), { depth: 1.7, bevelEnabled: false }), []);
  const stays = useMemo(() => Array.from({ length: 20 }, (_, i) => m4([Math.cos((i / 20) * TAU) * 5.0, -1.0, Math.sin((i / 20) * TAU) * 5.0], qE(-Math.PI / 2, -(i / 20) * TAU - 0.6, 0))), []);
  const gates = useMemo(() => Array.from({ length: 24 }, (_, i) => m4([Math.cos((i / 24) * TAU) * 4.05, -0.85, Math.sin((i / 24) * TAU) * 4.05], qE(-Math.PI / 2, -(i / 24) * TAU + 0.3 - 0.9 * open, 0))), [open]);
  const stems = useMemo(() => Array.from({ length: 24 }, (_, i) => m4([Math.cos((i / 24) * TAU) * 4.05, 1.6, Math.sin((i / 24) * TAU) * 4.05])), []);
  const levers = useMemo(() => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU; return m4([Math.cos(a) * 4.05 + Math.cos(a + 1.57) * 0.35, 2.2, Math.sin(a) * 4.05 + Math.sin(a + 1.57) * 0.35], qE(0, -a - 1.57 + 0.4 * open, 0)); }), [open]);
  const coolers = useMemo(() => Array.from({ length: 8 }, (_, i) => m4([Math.cos((i / 8) * TAU + 0.2) * 6.6, 9.0, Math.sin((i / 8) * TAU + 0.2) * 6.6], qE(0, -(i / 8) * TAU - 0.2, 0))), []);
  const coolerFins = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; for (let k = 0; k < 15; k++) out.push(m4([Math.cos(a) * 7.36, 9.0 - 1.4 + k * 0.2, Math.sin(a) * 7.36], qE(0, -a, 0), [0.3, 0.07, 2.3])); for (const dz of [-0.8, 0.8]) out.push(m4([Math.cos(a) * 7.05 - Math.sin(a) * dz, 11.6, Math.sin(a) * 7.05 + Math.cos(a) * dz], qE(0, -a, 0), [0.22, 2.0, 0.22])); }
    return out;
  }, []);
  const arms = useMemo(() => Array.from({ length: 6 }, (_, i) => m4([Math.cos((i / 6) * TAU) * 3.6, 12.2, Math.sin((i / 6) * TAU) * 3.6], qE(0, -(i / 6) * TAU, 0))), []);
  const casingM = useMemo(() => { const m = M.blue.clone(); m.side = THREE.DoubleSide; return m; }, [M]);
  const waterM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#7fd0ff", transparent: true, opacity: 0.5, depthWrite: false }), []);
  const half = cut > 0.01;
  // the near half (z > 0) of the head cover and the barrel are left out when cut open
  const arc = half ? Math.PI : TAU;
  const arcStart = half ? Math.PI : 0;
  return (
    <group>
      {cavern && (
        <group>
          {/* the cavern seen from inside: rock walls and an arched crown (back faces only, so the camera sees in from
              outside), crane rails on corbels, the gantry crane, lights, the next units in a row, the control board */}
          <mesh position={[16, 12, 0]} material={M.caveRock}><boxGeometry args={[96, 56, 34]} /></mesh>
          <mesh position={[16, 40, 0]} rotation-z={Math.PI / 2} material={M.caveRock}><cylinderGeometry args={[17, 17, 96, 24, 1, true, Math.PI, Math.PI]} /></mesh>
          {[-14, 14].map((z) => <mesh key={z} position={[16, 25, z]} material={M.concreteDark}><boxGeometry args={[96, 1.2, 1.6]} /></mesh>)}
          <group position={[6, 26.8, 0]}>
            {[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 0, 0]} material={M.yellow} castShadow><primitive object={bevelBoxGeometry([0.9, 1.9, 27], 0.08)} attach="geometry" /></mesh>)}
            {Array.from({ length: 10 }, (_, i) => <mesh key={`st${i}`} position={[0, -0.75, -12 + i * 2.66]} material={M.yellowDark}><boxGeometry args={[1.4, 0.18, 0.18]} /></mesh>)}
            {[-1.1, 1.1].flatMap((x) => Array.from({ length: 9 }, (_, i) => <mesh key={`rb${x}${i}`} position={[x + Math.sign(x) * 0.46, 0, -12 + i * 3]} material={M.yellowDark}><boxGeometry args={[0.04, 1.6, 0.12]} /></mesh>))}
            {[-14, 14].map((z) => (
              <group key={z} position={[0, -0.6, z]}>
                <mesh material={M.yellowDark} castShadow><primitive object={bevelBoxGeometry([5.2, 1.3, 1.6], 0.08)} attach="geometry" /></mesh>
                {[-1.8, 1.8].map((x) => <mesh key={x} position={[x, -0.75, 0]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.45, 0.45, 0.4, 14]} /></mesh>)}
              </group>
            ))}
            <group position={[0, 1.35, 3]}>
              <mesh material={M.yellowDark} castShadow><primitive object={bevelBoxGeometry([3.4, 0.6, 3.2], 0.06)} attach="geometry" /></mesh>
              <mesh position={[0, 0.85, 0.3]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.6, 0.6, 2.2, 18]} /></mesh>
              {[-1.15, 1.15].map((x) => <mesh key={x} position={[x, 0.85, 0.3]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.8, 0.8, 0.1, 18]} /></mesh>)}
              <mesh position={[0, 0.75, -1.1]} rotation-z={Math.PI / 2} material={M.green}><cylinderGeometry args={[0.4, 0.4, 1.2, 14]} /></mesh>
            </group>
            {[-0.25, 0.25].map((x) => <mesh key={`hr${x}`} position={[x, -5.4, 3.3]} material={M.steel}><cylinderGeometry args={[0.04, 0.04, 11, 4]} /></mesh>)}
            <mesh position={[0, -10.9, 3.3]} material={M.yellowDark}><primitive object={bevelBoxGeometry([1.0, 0.9, 0.6], 0.06)} attach="geometry" /></mesh>
            <mesh position={[0, -11.7, 3.3]} rotation-y={Math.PI / 2} material={M.red}><torusGeometry args={[0.3, 0.1, 8, 16, Math.PI * 1.4]} /></mesh>
          </group>
          {[-20, 0, 20, 40].map((x) => <mesh key={x} position={[x, 33, -15.5]} material={M.lamp}><boxGeometry args={[2.4, 0.5, 0.5]} /></mesh>)}
          {[22, 44].map((x) => (
            <group key={`u${x}`} position={[x, 0, 0]}>
              <mesh position={[0, 11.0, 0]} material={M.green} castShadow><cylinderGeometry args={[6.2, 6.2, 3.8, 40]} /></mesh>
              <mesh position={[0, 13.4, 0]} material={M.steel}><cylinderGeometry args={[3.6, 6.2, 0.8, 40]} /></mesh>
              <mesh position={[0, 14.4, 0]} material={M.green}><cylinderGeometry args={[1.6, 1.8, 1.4, 20]} /></mesh>
            </group>
          ))}
          <group position={[-10, 8.6, -12]}>
            {Array.from({ length: 5 }, (_, i) => (
              <group key={i} position={[i * 2.2, 0, 0]}>
                <mesh position={[0, 1.4, 0]} material={M.paint} castShadow><primitive object={bevelBoxGeometry([2.0, 2.8, 1.0], 0.05)} attach="geometry" /></mesh>
                <mesh position={[0, 1.9, 0.52]} material={M.screen}><boxGeometry args={[1.4, 0.8, 0.03]} /></mesh>
                {[0, 1, 2].map((j) => <mesh key={j} position={[-0.5 + j * 0.5, 0.9, 0.52]} material={j === board % 3 ? M.lamp : M.red}><cylinderGeometry args={[0.07, 0.07, 0.03, 10]} /></mesh>)}
              </group>
            ))}
          </group>
        </group>
      )}
      {/* a spare runner on its stand on the machine-hall floor: crown, curved blades and band, plain to see */}
      {cavern && (
        <group position={[13, 9.4, -12]}>
          <mesh position={[0, -0.25, 0]} material={M.yellowDark}><cylinderGeometry args={[2.0, 2.2, 0.5, 24]} /></mesh>
          <group position={[0, 1.6, 0]} scale={0.62}>
            <mesh geometry={crownG} material={bladeM} castShadow />
            <mesh geometry={bandG} material={bladeM} castShadow />
            {Array.from({ length: 15 }, (_, i) => <mesh key={i} geometry={blade} material={bladeM} rotation-y={(i / 15) * TAU} position={[0, -1.3, 0]} castShadow />)}
            <mesh position={[0, -0.4, 0]} rotation-x={Math.PI} material={M.hub}><coneGeometry args={[1.0, 2.2, 24]} /></mesh>
            {Array.from({ length: 12 }, (_, i) => <mesh key={`cb${i}`} position={[Math.cos((i / 12) * TAU) * 1.15, 1.15, Math.sin((i / 12) * TAU) * 1.15]} material={M.steel}><cylinderGeometry args={[0.12, 0.12, 0.14, 8]} /></mesh>)}
          </group>
        </group>
      )}
      {/* the machine-hall floor (top of the generator barrel), with its opening and a handrail */}
      {half ? (
        <mesh position={[16, 8.6, -12]} material={M.concreteBox} receiveShadow><boxGeometry args={[cavern ? 96 : 26, 0.6, 6]} /></mesh>
      ) : (
        <mesh position={[0, 8.6, 0]} material={M.concreteBox} receiveShadow><boxGeometry args={[cavern ? 96 : 26, 0.6, cavern ? 30 : 26]} /></mesh>
      )}
      {Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU; return <mesh key={`hr${i}`} position={[Math.cos(a) * 8.4, 9.5, Math.sin(a) * 8.4]} material={M.yellow}><boxGeometry args={[0.08, 1.2, 0.08]} /></mesh>; })}
      <mesh position={[0, 10.1, 0]} rotation-x={Math.PI / 2} material={M.yellow}><torusGeometry args={[8.4, 0.05, 6, 60]} /></mesh>
      {/* the concrete barrel and the pit round the casing (opened on the near side when cut) */}
      <mesh position={[0, 4.2, 0]} material={M.concreteDark}><cylinderGeometry args={[8.6, 8.6, 8.2, 48, 1, true, arcStart, arc]} /></mesh>
      <group position={[0, 0, 0]}>
        {/* the spiral casing, its flange rings, the penstock coming in through the rock wall */}
        <mesh geometry={half ? casingBack : casing} material={casingM} castShadow receiveShadow />
        {flanges.map((fl, i) => (!half || fl.a > Math.PI) && <mesh key={i} position={fl.p} rotation-y={-fl.a} material={M.yellowDark}><torusGeometry args={[fl.r + 0.08, 0.28, 8, 32]} /></mesh>)}
        <mesh position={[7.9, 0, -14]} rotation-x={Math.PI / 2} material={M.blue} castShadow><cylinderGeometry args={[2.6, 2.6, 22, 28]} /></mesh>
        {[-6.5, -12, -18, -24].map((z) => <mesh key={z} position={[7.9, 0, z]} rotation-x={Math.PI / 2} material={M.steel}><torusGeometry args={[2.7, 0.16, 8, 32]} /></mesh>)}
        <mesh position={[7.9, 0, -18]} rotation-x={Math.PI / 2} material={M.steel}><cylinderGeometry args={[1.0, 1.0, 5.4, 16]} /></mesh>
        {/* stay rings and stay vanes, wicket gates, their stems, levers and the regulating ring with servomotors */}
        {[-1.05, 1.05].map((y) => <mesh key={y} position={[0, y, 0]} material={M.steel}><cylinderGeometry args={[5.8, 5.8, 0.35, 48, 1, false]} /></mesh>)}
        <Inst mats={stays} material={M.steel}><primitive object={stayG} attach="geometry" /></Inst>
        <Inst mats={gates} material={M.hub}><primitive object={wgG} attach="geometry" /></Inst>
        <mesh position={[0, 1.35, 0]} material={M.steel}><cylinderGeometry args={[4.6, 4.6, 0.5, 48, 1, false, arcStart, arc]} /></mesh>
        <Inst mats={stems} material={M.steel}><cylinderGeometry args={[0.1, 0.1, 1.2, 8]} /></Inst>
        <Inst mats={levers} material={M.yellowDark}><boxGeometry args={[0.18, 0.12, 0.8]} /></Inst>
        <mesh position={[0, 2.35, 0]} rotation-x={Math.PI / 2} rotation-z={0.3 * open} material={M.yellowDark}><torusGeometry args={[3.5, 0.16, 8, 48]} /></mesh>
        {[-1, 1].map((s) => <group key={s} position={[s * 3.0, 2.35, -2.8]} rotation-y={s * 0.6}><mesh rotation-z={Math.PI / 2} material={M.green}><cylinderGeometry args={[0.4, 0.4, 2.6, 14]} /></mesh><mesh position={[s * -1.6, 0, 0]} rotation-z={Math.PI / 2} material={M.chromeRod}><cylinderGeometry args={[0.12, 0.12, 1.0, 8]} /></mesh></group>)}
        {/* the runner: crown, band and curved blades, turning, and its cone */}
        <group rotation-y={spin}>
          <mesh geometry={crownG} material={bladeM} castShadow />
          <mesh geometry={bandG} material={bladeM} castShadow />
          {Array.from({ length: 15 }, (_, i) => <mesh key={i} geometry={blade} material={bladeM} rotation-y={(i / 15) * TAU} position={[0, -1.3, 0]} castShadow />)}
          <mesh position={[0, -0.4, 0]} rotation-x={Math.PI} material={M.hub}><coneGeometry args={[1.0, 2.2, 24]} /></mesh>
          {Array.from({ length: 12 }, (_, i) => <mesh key={`cb${i}`} position={[Math.cos((i / 12) * TAU) * 1.15, 1.15, Math.sin((i / 12) * TAU) * 1.15]} material={M.steel}><cylinderGeometry args={[0.12, 0.12, 0.14, 8]} /></mesh>)}
        </group>
        {/* shaft, generator: stator frame with air coolers, rotor rim seen through its vents, top bracket arms, exciter */}
        <mesh position={[0, 5.0, 0]} rotation-y={spin} material={M.steel}><cylinderGeometry args={[0.9, 0.9, 7, 20]} /></mesh>
        <mesh position={[0, 10.6, 0]} material={M.green} castShadow><cylinderGeometry args={[6.2, 6.2, 3.6, 48, 1, false, arcStart, arc]} /></mesh>
        {Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU; if (half && Math.sin(a) > 0) return null; return <mesh key={`sr${i}`} position={[Math.cos(a) * 6.28, 10.6, Math.sin(a) * 6.28]} rotation-y={-a} material={M.green}><boxGeometry args={[0.18, 3.6, 0.3]} /></mesh>; })}
        {[9.0, 12.2].map((y) => <mesh key={`sb${y}`} position={[0, y, 0]} rotation-x={Math.PI / 2} material={M.steel}><torusGeometry args={[6.3, 0.12, 6, 64, half ? Math.PI : TAU]} /></mesh>)}
        <Inst mats={coolers} material={M.paint}><primitive object={bevelBoxGeometry([1.2, 3.2, 2.6], 0.08)} attach="geometry" /></Inst>
        <Inst mats={coolerFins} material={M.steel} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
        {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + 0.2; return (
          <group key={`cf${i}`} position={[Math.cos(a) * 7.2, 9.0, Math.sin(a) * 7.2]} rotation-y={-a}>
            <mesh material={coreM}><boxGeometry args={[0.1, 3.0, 2.3]} /></mesh>
            {[-1.75, 1.75].map((y) => <mesh key={y} position={[0.05, y, 0]} rotation-x={Math.PI / 2} material={M.blue}><cylinderGeometry args={[0.2, 0.2, 2.5, 10]} /></mesh>)}
          </group>
        ); })}
        {/* the stator, seen in the cut: laminated core inside the frame, copper end windings above and below it */}
        {half && <mesh position={[0, 10.6, 0]} material={coreM}><cylinderGeometry args={[6.05, 6.05, 2.6, 48, 1, true, Math.PI, Math.PI]} /></mesh>}
        {half && <mesh position={[0, 10.6, 0]} material={coreM}><cylinderGeometry args={[5.0, 5.0, 2.6, 48, 1, true, Math.PI, Math.PI]} /></mesh>}
        {half && Array.from({ length: 30 }, (_, i) => { const a = Math.PI + (i / 29) * Math.PI; return <group key={`sl${i}`}>
          <mesh position={[Math.cos(a) * 5.0, 10.6, Math.sin(a) * 5.0]} rotation-y={-a} material={M.black}><boxGeometry args={[0.12, 2.6, 0.14]} /></mesh>
          {[9.1, 12.1].map((y) => <mesh key={y} position={[Math.cos(a) * 5.5, y, Math.sin(a) * 5.5]} rotation-y={-a + Math.PI / 2} material={copperM}><torusGeometry args={[0.28, 0.1, 6, 12, Math.PI]} /></mesh>)}
        </group>; })}
        {half && [Math.PI, TAU].map((a) => <mesh key={`sc${a}`} position={[Math.cos(a) * 5.52, 10.6, Math.sin(a) * 5.52]} rotation-y={-a} material={coreM}><boxGeometry args={[1.05, 2.6, 0.08]} /></mesh>)}
        <group rotation-y={spin}>
          <mesh position={[0, 10.6, 0]} material={M.steel}><cylinderGeometry args={[4.3, 4.3, 3.0, 40]} /></mesh>
          {Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * TAU; return <mesh key={`pl${i}`} position={[Math.cos(a) * 4.6, 10.6, Math.sin(a) * 4.6]} rotation-y={-a} material={M.rust}><boxGeometry args={[0.6, 2.6, 0.7]} /></mesh>; })}
          {[9.25, 11.95].map((y) => <mesh key={`rr${y}`} position={[0, y, 0]} rotation-x={Math.PI / 2} material={M.steel}><torusGeometry args={[4.6, 0.22, 8, 64]} /></mesh>)}
        </group>
        <Inst mats={arms} material={M.yellowDark}><primitive object={bevelBoxGeometry([5.2, 0.8, 0.9], 0.08)} attach="geometry" /></Inst>
        <mesh position={[0, 12.6, 0]} material={M.steel}><cylinderGeometry args={[1.8, 2.2, 0.7, 24]} /></mesh>
        <mesh position={[0, 13.6, 0]} material={M.green}><cylinderGeometry args={[1.5, 1.7, 1.4, 24]} /></mesh>
        {/* the draft tube: steel cone under the runner, the concrete elbow block turning out to the tailrace */}
        <mesh position={[0, -4.2, 0]} material={M.rust}><cylinderGeometry args={[2.6, 3.5, 4.4, 32, 1, true]} /></mesh>
        <mesh position={[3.6, -6.4, 0]} rotation-z={Math.PI} material={M.rust}><torusGeometry args={[3.6, 3.2, 20, 32, Math.PI / 2]} /></mesh>
        <mesh position={[7.4, -10, 0]} rotation-z={Math.PI / 2} material={M.rust}><cylinderGeometry args={[3.6, 3.2, 7.6, 32, 1, true]} /></mesh>
        <mesh position={[6, -12.6, 0]} material={M.concreteDark} receiveShadow><primitive object={bevelBoxGeometry([22, 2.2, 12], 0.2)} attach="geometry" /></mesh>
        {flow > 0.01 && <mesh position={[0, 0, 0]} rotation-y={spin * 1.5} material={waterM}><torusGeometry args={[5.6, 1.0, 10, 48]} /></mesh>}
      </group>
    </group>
  );
};

export default {};
