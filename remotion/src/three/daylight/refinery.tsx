// A refinery's crude distillation unit (first made for v-20261222-73, Jamnagar): the atmospheric crude column and the
// fired heater beside it, in metres, modelled from photos and drawings of real crude units (Commons "Crude oil
// distillation column", "Fractionating column" diagrams; Reliance Jamnagar aerial photos).
//
// CrudeColumn: a two-diameter steel shell (wider hot bottom section, a cone, a slimmer top section) with elliptical
// heads, aluminium insulation cladding with its band seams, a skirt with an access opening on a concrete ring with
// anchor bolts, part-ring platforms with grating, toe plates and yellow handrails, caged ladders between them,
// flanged nozzles with their pipes: the feed inlet, side draws (naphtha, kerosene, diesel), the overhead vapour line
// over the top and down, the bottom outlet; manways with blind flanges, bolt rings and davits; relief valves and a davit
// crane on top; temperature dials. Cut open (`cut`), its inside shows the real working: some 25 trays, each a deck
// with rows of bubble caps, a weir and a downcomer to the tray below, a liquid layer on every tray coloured by its
// height, vapour bubbling through the caps, the hot glow at the bottom fading to cool at the top (`heat`), and the
// heavy residue pool lying in the bottom head.
//
// FiredHeater: a box heater on legs: casing panels with stiffeners, peep doors, floor burners with their flames,
// vertical radiant tubes with return bends (glowing as the crude in them heats), the convection section with its tube
// bank, the stack with a platform and ladder, the crossover pipe and the transfer line out to the column. Its front
// wall can be cut away (`cut`). Pure functions of their props; no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish, brushedAluminium, concrete as concreteMat } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";
import { paintedIron, ironRough, galvanised, brickMap } from "./materials";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------------------------------------------------------
// geometry of the column (metres; the axis is y, the cut opens toward +z)

export const COL = {
  skirtTop: 6,
  /** bottom section: hot zone (flash zone, stripping trays) */
  r0: 3.4,
  bottomTop: 21,
  coneTop: 24,
  /** top section */
  r1: 2.6,
  top: 50,
  head: 1.4,
  /** trays: first and last deck height, spacing */
  tray0: 8.6,
  trayGap: 1.65,
  trays: 25,
  /** the feed enters the flash zone here */
  feedY: 10.2,
  /** side draws: height and the colour of what comes out */
  draws: {
    naphtha: { y: 44.2, col: "#f3d98a" },
    kero: { y: 37.6, col: "#e8b84e" },
    diesel: { y: 30.9, col: "#c98a2a" },
  },
  gas: { col: "#e9f2f6" },
  residue: { col: "#151110" },
  shell: 0.035,
};

/** radius of the shell at height y */
export function colR(y: number): number {
  if (y <= COL.bottomTop) return COL.r0;
  if (y >= COL.coneTop) return COL.r1;
  return mix(COL.r0, COL.r1, (y - COL.bottomTop) / (COL.coneTop - COL.bottomTop));
}
export const trayY = (i: number) => COL.tray0 + i * COL.trayGap;
/** 0 at the bottom, 1 at the top: how cool a height is */
export const coolAt = (y: number) => clamp01((y - COL.skirtTop) / (COL.top - COL.skirtTop));
/** the liquid's colour on a tray at height y: dark heavy at the bottom, pale at the top */
export function liquidCol(y: number): THREE.Color {
  const k = coolAt(y);
  const stops = ["#2a1608", "#6b3410", "#b06a1e", "#d9a640", "#f1dc9a"];
  const s = k * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(s));
  return new THREE.Color(stops[i]!).lerp(new THREE.Color(stops[i + 1]!), s - i);
}
/** heat glow colour at height y (orange low, blue high) */
export function heatCol(y: number): THREE.Color {
  const k = coolAt(y);
  return new THREE.Color("#ff5a12").lerp(new THREE.Color("#ffb347"), clamp01(k * 2)).lerp(new THREE.Color("#5aa8ff"), clamp01(k * 1.6 - 0.6));
}

// the shell profile (outer), bottom head to top head
function shellProfile(r: (y: number) => number, extra = 0): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  const yb = COL.skirtTop;
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2((COL.r0 + extra) * Math.sin(a), yb - (COL.head * 0.8 + extra) * Math.cos(a)));
  }
  pts.push(new THREE.Vector2(COL.r0 + extra, COL.bottomTop));
  pts.push(new THREE.Vector2(COL.r1 + extra, COL.coneTop));
  pts.push(new THREE.Vector2(COL.r1 + extra, COL.top));
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push(new THREE.Vector2((COL.r1 + extra) * Math.cos(a), COL.top + (COL.head + extra) * Math.sin(a)));
  }
  void r;
  return pts;
}

/** a lathe with a gap of `gap` radians centred on +z (the cut) */
function useLathe(key: string, pts: THREE.Vector2[], gap: number, seg = 72): THREE.LatheGeometry {
  const g = Math.round(gap * 200) / 200;
  return useMemo(() => new THREE.LatheGeometry(pts, seg, g / 2, TAU - Math.max(0.0001, g)), [key, g]);
}

/** the insulation cladding: overlapping aluminium sheets (vertical lap seams), rivet lines, rain streaks and grime */
function cladTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c8cbcd"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 24; i++) {
    const x = (i * 1024) / 24;
    const sh = 200 + Math.round(random(`cl${i}`) * 25);
    g.fillStyle = `rgb(${sh},${sh + 2},${sh + 4})`; g.fillRect(x, 0, 1024 / 24, 1024);
    g.fillStyle = "rgba(60,64,70,0.55)"; g.fillRect(x, 0, 2, 1024);
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x + 2, 0, 1, 1024);
    for (let y = 8; y < 1024; y += 22) { g.fillStyle = "rgba(70,70,70,0.6)"; g.fillRect(x + 6, y, 2, 2); }
  }
  for (let i = 0; i < 90; i++) {
    const x = random(`st${i}`) * 1024, y = random(`sy${i}`) * 900, l = 40 + random(`sl${i}`) * 200;
    const gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, "rgba(110,90,60,0.28)"); gr.addColorStop(1, "rgba(110,90,60,0)");
    g.fillStyle = gr; g.fillRect(x, y, 2 + random(`sw${i}`) * 4, l);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 4);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// static instanced meshes: one geometry and material, many matrices
type M4 = THREE.Matrix4;
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean; colors?: THREE.Color[] }> = ({ mats, material, children, shadow = true, colors }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.count = mats.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!mats.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, mats.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>
      {children}
    </instancedMesh>
  );
};
const mat4 = (p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, "YXZ")), new THREE.Vector3(...s));
/** a point on a ring around the column axis: angle measured from +z toward +x */
const ring = (r: number, a: number, y: number): V3 => [r * Math.sin(a), y, r * Math.cos(a)];

// ---------------------------------------------------------------------------------------------------------------
// materials

export function useRefineryMats() {
  return useMemo(() => {
    const clad = brushedAluminium("#c9ccd0");
    clad.side = THREE.DoubleSide;
    clad.map = cladTex();
    clad.color.set("#ffffff");
    const inner = finish(new THREE.MeshStandardMaterial({ color: "#5d544c", roughness: 0.8, metalness: 0.5, side: THREE.DoubleSide, map: paintedIron("#6a5a4d", "colin"), roughnessMap: ironRough("colin") }), "metal");
    const steelDark = finish(new THREE.MeshStandardMaterial({ color: "#5f6468", roughness: 0.5, metalness: 0.85 }), "metal");
    const steelPaint = finish(new THREE.MeshStandardMaterial({ color: "#8d9296", roughness: 0.55, metalness: 0.5, map: paintedIron("#8d9296", "colp"), roughnessMap: ironRough("colp") }), "paint");
    const yellow = finish(new THREE.MeshStandardMaterial({ color: "#e7b416", roughness: 0.45, metalness: 0.3, map: paintedIron("#e7b416", "rail") }), "paint");
    const grating = finish(new THREE.MeshStandardMaterial({ map: galvanised(), color: "#a7aaa8", roughness: 0.5, metalness: 0.8, side: THREE.DoubleSide }), "metal");
    const galv = finish(new THREE.MeshStandardMaterial({ map: galvanised(), roughness: 0.4, metalness: 0.85 }), "metal");
    const pipeSilver = brushedAluminium("#b8bcc0");
    const pipeGrey = finish(new THREE.MeshStandardMaterial({ color: "#7d8287", roughness: 0.5, metalness: 0.6, map: paintedIron("#7d8287", "pipe") }), "paint");
    const concrete = concreteMat("#b7b1a6", [2, 2]);
    const red = finish(new THREE.MeshStandardMaterial({ color: "#b8322a", roughness: 0.45, metalness: 0.4 }), "paint");
    const tray = finish(new THREE.MeshStandardMaterial({ color: "#8a8f93", roughness: 0.45, metalness: 0.85, side: THREE.DoubleSide }), "metal");
    const cap = finish(new THREE.MeshStandardMaterial({ color: "#a9adb0", roughness: 0.35, metalness: 0.9 }), "metal");
    const glassM = new THREE.MeshPhysicalMaterial({ color: "#e9f3f6", roughness: 0.05, metalness: 0, transmission: 0.0, transparent: true, opacity: 0.28, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
    const dial = new THREE.MeshStandardMaterial({ color: "#f4f2ea", roughness: 0.4 });
    const black = new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: 0.5 });
    const residue = new THREE.MeshPhysicalMaterial({ color: "#1d1410", roughness: 0.08, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, emissive: new THREE.Color("#3a1a08"), emissiveIntensity: 0.35 });
    const casing = finish(new THREE.MeshStandardMaterial({ color: "#c3c6c4", roughness: 0.55, metalness: 0.5, map: paintedIron("#c3c6c4", "heater"), roughnessMap: ironRough("heater"), side: THREE.DoubleSide }), "paint");
    const refractory = new THREE.MeshStandardMaterial({ color: "#e8d6bc", map: brickMap([4, 4]), roughness: 0.95, side: THREE.DoubleSide });
    const stiffener = finish(new THREE.MeshStandardMaterial({ color: "#3f4a55", roughness: 0.5, metalness: 0.5 }), "paint");
    const stackPaint = finish(new THREE.MeshStandardMaterial({ color: "#8a8e90", roughness: 0.6, metalness: 0.4, map: paintedIron("#8a8e90", "stack"), roughnessMap: ironRough("stack") }), "paint");
    const valveGreen = finish(new THREE.MeshStandardMaterial({ color: "#2f6b45", roughness: 0.45, metalness: 0.4 }), "paint");
    const slot = new THREE.MeshBasicMaterial({ color: "#151515" });
    return { stiffener, stackPaint, valveGreen, slot, clad, inner, steelDark, steelPaint, yellow, grating, galv, pipeSilver, pipeGrey, concrete, red, tray, cap, glassM, dial, black, residue, casing, refractory };
  }, []);
}
export type RMats = ReturnType<typeof useRefineryMats>;

// ---------------------------------------------------------------------------------------------------------------
// pipes: a polyline with rounded elbows, optionally with a glass section and fluid moving in it

export function pipeCurve(pts: V3[], bend = 0.6): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const v = pts.map((p) => new THREE.Vector3(...p));
  let cur = v[0]!.clone();
  for (let i = 1; i < v.length; i++) {
    const a = v[i]!;
    if (i < v.length - 1) {
      const b = v[i + 1]!;
      const inDir = a.clone().sub(v[i - 1]!).normalize();
      const outDir = b.clone().sub(a).normalize();
      const r = Math.min(bend, a.distanceTo(v[i - 1]!) * 0.45, b.distanceTo(a) * 0.45);
      const p0 = a.clone().addScaledVector(inDir, -r);
      const p1 = a.clone().addScaledVector(outDir, r);
      path.add(new THREE.LineCurve3(cur, p0));
      path.add(new THREE.QuadraticBezierCurve3(p0, a.clone(), p1));
      cur = p1;
    } else path.add(new THREE.LineCurve3(cur, a.clone()));
  }
  return path;
}

/** fluid streaks moving along a pipe: a canvas stripe texture, its offset driven by the frame */
function stripeTex(col: string, seed: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 16;
  const g = c.getContext("2d")!;
  const base = new THREE.Color(col);
  g.fillStyle = `#${base.getHexString()}`; g.fillRect(0, 0, 256, 16);
  for (let i = 0; i < 26; i++) {
    const x = random(`${seed}${i}`) * 256, w = 6 + random(`${seed}w${i}`) * 28;
    const l = base.clone().offsetHSL(0, 0, (random(`${seed}l${i}`) - 0.4) * 0.25);
    g.fillStyle = `#${l.getHexString()}`; g.globalAlpha = 0.8; g.fillRect(x, 0, w, 16);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** a pipe: insulated or painted outer tube, flanges at the joints; `flow` > 0 shows the fluid through a glass outer
 * (the pipe "x-rayed"), moving `speed` metres a frame; `fill` 0..1 how far along the fluid has reached */
export const Pipe: React.FC<{ pts: V3[]; r: number; mats: RMats; outer?: "silver" | "grey"; flow?: number; col?: string; t?: number; speed?: number; fill?: number; flanges?: boolean; id: string }> = ({
  pts, r, mats, outer = "silver", flow = 0, col = "#c98a2a", t = 0, speed = 0.08, fill = 1, flanges = true, id,
}) => {
  const curve = useMemo(() => pipeCurve(pts, r * 3), [id]);
  const len = useMemo(() => curve.getLength(), [curve]);
  const tube = useMemo(() => new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, Math.max(24, Math.round(len * 6)), r, 18, false), [curve]);
  const inner = useMemo(() => new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, Math.max(24, Math.round(len * 6)), r * 0.82, 14, false), [curve]);
  const tex = useMemo(() => stripeTex(col, id), [col, id]);
  const fluid = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.15, metalness: 0.05, emissive: new THREE.Color(col), emissiveIntensity: 0.25, transparent: true }), [tex]);
  tex.repeat.set(len / 3, 1);
  tex.offset.x = -(t * speed) / 3;
  // the fluid only fills the pipe up to `fill`: a draw range on the inner tube
  const segs = (inner.parameters as { tubularSegments: number }).tubularSegments;
  const idx = inner.index ? inner.index.count : 0;
  inner.setDrawRange(0, Math.round((idx * clamp01(fill)) / 6) * 6);
  void segs;
  const fl = useMemo(() => {
    if (!flanges) return [] as M4[];
    const out: M4[] = [];
    const n = Math.max(2, Math.floor(len / 6));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const p = curve.getPointAt(Math.min(0.999, Math.max(0.001, u)));
      const d = curve.getTangentAt(Math.min(0.999, Math.max(0.001, u)));
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      out.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)));
    }
    return out;
  }, [curve]);
  const xray = flow > 0.01;
  return (
    <group>
      <mesh geometry={tube} material={xray ? mats.glassM : outer === "silver" ? mats.pipeSilver : mats.pipeGrey} castShadow={!xray} receiveShadow />
      {xray && <mesh geometry={inner} material={fluid} />}
      <Inst mats={fl} material={mats.steelDark}><cylinderGeometry args={[r * 1.35, r * 1.35, r * 0.35, 18]} /></Inst>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the column's parts

/** a flanged nozzle pointing out of the shell at angle a, height y; returns the flange face centre */
export const nozzleEnd = (a: number, y: number, len = 0.9) => ring(colR(y) + COL.shell + 0.25 + len, a, y);

const Nozzle: React.FC<{ a: number; y: number; r: number; len?: number; mats: RMats }> = ({ a, y, r, len = 0.9, mats }) => {
  const R = colR(y);
  const bolts = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const b = (i / 12) * TAU;
    return mat4([Math.cos(b) * r * 1.2, 0, Math.sin(b) * r * 1.2], [0, 0, 0], [1, 1, 1]);
  }), [r]);
  return (
    <group>
      <group position={[0, 0, 0]} rotation-y={a}>
        <mesh position={[0, y, R + 0.25 + len / 2]} rotation-x={Math.PI / 2} material={mats.steelPaint} castShadow>
          <cylinderGeometry args={[r, r, len + 0.5, 20]} />
        </mesh>
        <mesh position={[0, y, R + 0.25 + len]} rotation-x={Math.PI / 2} material={mats.steelDark} castShadow>
          <cylinderGeometry args={[r * 1.45, r * 1.45, r * 0.4, 24]} />
        </mesh>
        <group position={[0, y, R + 0.25 + len + r * 0.22]} rotation-x={Math.PI / 2}>
          <Inst mats={bolts} material={mats.galv}><cylinderGeometry args={[r * 0.09, r * 0.09, r * 0.55, 6]} /></Inst>
        </group>
        {/* the reinforcing pad where it meets the shell */}
        <mesh position={[0, y, R + 0.1]} rotation-x={Math.PI / 2} material={mats.steelPaint}>
          <cylinderGeometry args={[r * 1.8, r * 1.8, 0.06, 24]} />
        </mesh>
      </group>
    </group>
  );
};

/** a manway: a short neck, a blind flange with its bolt ring and handle, hung on a small davit */
const Manway: React.FC<{ a: number; y: number; mats: RMats }> = ({ a, y, mats }) => {
  const R = colR(y);
  const r = 0.42;
  const bolts = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const b = (i / 16) * TAU;
    return mat4([Math.cos(b) * r * 1.22, 0, Math.sin(b) * r * 1.22]);
  }), []);
  return (
    <group rotation-y={a}>
      <mesh position={[0, y, R + 0.35]} rotation-x={Math.PI / 2} material={mats.steelPaint} castShadow><cylinderGeometry args={[r, r, 0.75, 24]} /></mesh>
      <mesh position={[0, y, R + 0.76]} rotation-x={Math.PI / 2} material={mats.steelDark} castShadow><cylinderGeometry args={[r * 1.38, r * 1.38, 0.1, 28]} /></mesh>
      <mesh position={[0, y, R + 0.84]} rotation-x={Math.PI / 2} material={mats.steelPaint} castShadow><cylinderGeometry args={[r * 1.38, r * 1.38, 0.08, 28]} /></mesh>
      <group position={[0, y, R + 0.86]} rotation-x={Math.PI / 2}>
        <Inst mats={bolts} material={mats.galv}><cylinderGeometry args={[0.03, 0.03, 0.22, 6]} /></Inst>
      </group>
      {/* handle on the cover */}
      <mesh position={[0, y, R + 0.95]} rotation-z={Math.PI / 2} material={mats.galv}><torusGeometry args={[0.14, 0.018, 6, 12, Math.PI]} /></mesh>
      {/* davit: post on the shell, arm over the cover */}
      <mesh position={[r * 1.7, y + 0.35, R + 0.25]} material={mats.galv} castShadow><cylinderGeometry args={[0.035, 0.035, 1.3, 8]} /></mesh>
      <mesh position={[r * 1.7, y + 1.0, R + 0.55]} rotation-x={Math.PI / 2} material={mats.galv} castShadow><cylinderGeometry args={[0.03, 0.03, 0.65, 8]} /></mesh>
      <mesh position={[r * 0.85, y + 1.0, R + 0.86]} rotation-z={Math.PI / 2} material={mats.galv} castShadow><cylinderGeometry args={[0.028, 0.028, r * 1.7, 8]} /></mesh>
    </group>
  );
};

/** a dial thermometer on a thermowell; `k` 0..1 how far the needle has swung (cold to hot) */
export const TempDial: React.FC<{ a: number; y: number; k: number; mats: RMats; s?: number }> = ({ a, y, k, mats, s = 1 }) => {
  const R = colR(y);
  const ang = mix(2.3, -2.3, clamp01(k));
  return (
    <group rotation-y={a}>
      <group position={[0, y, R + 0.28]} scale={s}>
        <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.12]} material={mats.galv}><cylinderGeometry args={[0.05, 0.05, 0.4, 8]} /></mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.12]} material={mats.steelDark}><cylinderGeometry args={[0.34, 0.34, 0.12, 28]} /></mesh>
        <mesh position={[0, 0, 0.185]} material={mats.dial}><circleGeometry args={[0.3, 28]} /></mesh>
        {/* the red zone on the dial */}
        <mesh position={[0, 0, 0.188]} material={mats.red}><ringGeometry args={[0.22, 0.28, 20, 1, -2.3 + Math.PI / 2 - 0.0, 1.1]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => {
          const b = mix(2.3, -2.3, i / 8) + Math.PI / 2;
          return <mesh key={i} position={[Math.cos(b) * 0.25, Math.sin(b) * 0.25, 0.19]} rotation-z={b} material={mats.black}><planeGeometry args={[0.06, 0.012]} /></mesh>;
        })}
        <mesh position={[0, 0, 0.2]} rotation-z={ang} material={mats.black}>
          <boxGeometry args={[0.022, 0.46, 0.01]} />
        </mesh>
        <mesh position={[0, 0, 0.215]} rotation-x={Math.PI / 2} material={mats.red}><cylinderGeometry args={[0.03, 0.03, 0.02, 10]} /></mesh>
        <mesh position={[0, 0, 0.21]} material={mats.glassM}><circleGeometry args={[0.31, 28]} /></mesh>
      </group>
    </group>
  );
};

/** a part-ring platform at height y from angle a0 to a1, with grating, toe plate, posts and two rails */
const Platform: React.FC<{ y: number; a0: number; a1: number; w?: number; mats: RMats }> = ({ y, a0, a1, w = 1.25, mats }) => {
  const R = colR(y) + 0.2;
  const deck = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, R + w, a0, a1, false);
    s.absarc(0, 0, R, a1, a0, true);
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 48 });
  }, [y, a0, a1, w]);
  const toe = useMemo(() => new THREE.CylinderGeometry(R + w, R + w, 0.15, 64, 1, true, Math.PI / 2 + a0, a1 - a0), [y, a0, a1, w]);
  const rail = (rr: number) => new THREE.TorusGeometry(rr, 0.03, 6, 64, a1 - a0);
  const top = useMemo(() => rail(R + w - 0.04), [y]);
  const posts = useMemo(() => {
    const n = Math.max(3, Math.round(((a1 - a0) * (R + w)) / 1.5));
    return Array.from({ length: n + 1 }, (_, i) => {
      const b = mix(a0, a1, i / n);
      return mat4([Math.cos(b) * (R + w - 0.04), 0.55, -Math.sin(b) * (R + w - 0.04)]);
    });
  }, [y]);
  // radial bearer brackets under the deck
  const brackets = useMemo(() => {
    const n = Math.max(3, Math.round((a1 - a0) / 0.5));
    return Array.from({ length: n + 1 }, (_, i) => {
      const b = mix(a0, a1, i / n);
      return mat4([Math.cos(b) * (R + w / 2), -0.25, -Math.sin(b) * (R + w / 2)], [0, b, 0]);
    });
  }, [y]);
  return (
    <group position={[0, y, 0]}>
      {/* the shape is in the x/-z plane: lay it flat */}
      <mesh geometry={deck} rotation-x={-Math.PI / 2} position={[0, -0.08, 0]} material={mats.grating} castShadow receiveShadow />
      <mesh geometry={toe} position={[0, 0.07, 0]} material={mats.yellow} />
      <mesh geometry={top} rotation-x={-Math.PI / 2} rotation-z={a0} position={[0, 1.08, 0]} material={mats.yellow} castShadow />
      <mesh geometry={top} rotation-x={-Math.PI / 2} rotation-z={a0} position={[0, 0.58, 0]} material={mats.yellow} />
      <Inst mats={posts} material={mats.yellow}><cylinderGeometry args={[0.03, 0.03, 1.1, 6]} /></Inst>
      <Inst mats={brackets} material={mats.steelPaint}><boxGeometry args={[w, 0.4, 0.08]} /></Inst>
    </group>
  );
};

/** a caged ladder up the shell at angle a from y0 to y1 */
const CagedLadder: React.FC<{ a: number; y0: number; y1: number; mats: RMats }> = ({ a, y0, y1, mats }) => {
  const R = Math.max(colR(y0), colR(y1)) + 0.45;
  const h = y1 - y0;
  const rungs = useMemo(() => Array.from({ length: Math.floor(h / 0.3) }, (_, i) => mat4([0, y0 + 0.15 + i * 0.3, 0], [0, 0, Math.PI / 2])), [y0, y1]);
  const hoops = useMemo(() => Array.from({ length: Math.floor((h - 2.2) / 0.9) }, (_, i) => mat4([0, y0 + 2.2 + i * 0.9, 0.4], [Math.PI / 2, 0, 0])), [y0, y1]);
  const bars = useMemo(() => [-0.75, -0.4, 0, 0.4, 0.75].map((b) => mat4([Math.sin(b) * 0.38, y0 + 2.2 + (h - 2.2) / 2, 0.4 + Math.cos(b) * 0.38])), [y0, y1]);
  return (
    <group rotation-y={a}>
      <group position={[0, 0, R]}>
        <mesh position={[-0.22, y0 + h / 2, 0]} material={mats.yellow} castShadow><boxGeometry args={[0.06, h, 0.08]} /></mesh>
        <mesh position={[0.22, y0 + h / 2, 0]} material={mats.yellow} castShadow><boxGeometry args={[0.06, h, 0.08]} /></mesh>
        <Inst mats={rungs} material={mats.galv}><cylinderGeometry args={[0.018, 0.018, 0.44, 6]} /></Inst>
        <Inst mats={hoops} material={mats.yellow}><torusGeometry args={[0.42, 0.05, 6, 20, Math.PI * 1.15]} /></Inst>
        <Inst mats={bars} material={mats.yellow}><boxGeometry args={[0.045, h - 2.2, 0.045]} /></Inst>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the inside: trays with bubble caps, weirs and downcomers; liquid on each; vapour bubbles

const CAP_GRID = (() => {
  const out: [number, number][] = [];
  for (let x = -2.6; x <= 2.6; x += 0.62) for (let z = -2.6; z <= 2.6; z += 0.62) out.push([x, z]);
  return out;
})();

/** a bubble cap's outline: a skirt with a scalloped hem, shoulders and a dome (around y, from the tray up) */
const CAP_PROFILE = [[0.215, -0.12], [0.225, -0.1], [0.225, 0.06], [0.2, 0.12], [0.14, 0.155], [0.0, 0.17]].map(([x, y]) => new THREE.Vector2(x, y));

/** which side a tray's downcomer is on (alternates) */
export const dcSide = (i: number) => (i % 2 === 0 ? 1 : -1);

function trayCaps(i: number): [number, number][] {
  const y = trayY(i);
  const R = colR(y) - COL.shell - 0.12;
  const s = dcSide(i);
  const chord = R * 0.62; // the downcomer chord: x beyond it is the downcomer
  return CAP_GRID.filter(([x, z]) => Math.hypot(x, z) < R - 0.3 && x * s < chord - 0.35 && x * -s < chord - 0.15);
}

export const Trays: React.FC<{ mats: RMats; t: number; level?: (i: number) => number; bubble?: (i: number) => number; only?: [number, number]; glow?: number }> = ({
  mats, t, level = () => 1, bubble = () => 1, only = [0, COL.trays - 1], glow = 0,
}) => {
  const idx = useMemo(() => Array.from({ length: only[1] - only[0] + 1 }, (_, k) => only[0] + k), [only[0], only[1]]);
  const decks = useMemo(() => idx.map((i) => {
    const y = trayY(i), R = colR(y) - COL.shell - 0.04, s = dcSide(i), c = R * 0.62;
    const sh = new THREE.Shape();
    const th = Math.acos(c / R);
    // circle segment from the chord at x = s*c around the far side
    if (s > 0) sh.absarc(0, 0, R, th, TAU - th, false); else sh.absarc(0, 0, R, Math.PI + th, Math.PI - th + TAU, false);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 40 });
    return { i, y, g, R, c, s };
  }), [idx]);
  const caps = useMemo(() => {
    const risers: M4[] = [], hats: M4[] = [], slots: M4[] = [], bolts: M4[] = [];
    for (const i of idx) {
      const y = trayY(i);
      for (const [x, z] of trayCaps(i)) {
        risers.push(mat4([x, y + 0.12, z]));
        hats.push(mat4([x, y + 0.2, z]));
        bolts.push(mat4([x, y + 0.36, z]));
        for (let k = 0; k < 10; k++) {
          const b = (k / 10) * TAU;
          slots.push(mat4([x + Math.sin(b) * 0.226, y + 0.075, z + Math.cos(b) * 0.226], [0, b, 0]));
        }
      }
    }
    return { risers, hats, slots, bolts };
  }, [idx]);
  const weirs = useMemo(() => decks.map(({ y, R, c, s }) => {
    const half = Math.sqrt(R * R - c * c);
    return { dc: mat4([s * c, y - COL.trayGap / 2 + 0.06, 0], [0, 0, 0], [1, 1, 1]), weir: mat4([-s * c, y + 0.14, 0]), half, len: COL.trayGap - 0.12 };
  }), [decks]);
  const liquid = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: false, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.92 }), []);
  const bub = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#fff6e6", roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }), []);
  // bubbles: at every cap, a few spheres rising through the liquid and out of the slots, a function of t
  const bubRef = useRef<THREE.InstancedMesh>(null);
  const bubN = caps.hats.length * 3;
  useLayoutEffect(() => {
    const m = bubRef.current;
    if (!m) return;
    const o = new THREE.Object3D();
    let n = 0;
    for (const i of idx) {
      const y = trayY(i);
      const k = clamp01(bubble(i));
      for (const [x, z] of trayCaps(i)) {
        for (let j = 0; j < 3; j++) {
          const ph = (t * 0.06 + random(`b${i}${x}${z}${j}`)) % 1;
          const ang = random(`ba${i}${x}${z}${j}`) * TAU;
          const rr = 0.2 + ph * 0.12;
          o.position.set(x + Math.cos(ang) * rr, y + 0.13 + ph * 0.32 * (0.3 + 0.7 * k), z + Math.sin(ang) * rr);
          const sc = k * (0.04 + 0.06 * Math.sin(ph * Math.PI));
          o.scale.setScalar(Math.max(0.0001, sc));
          o.updateMatrix();
          m.setMatrixAt(n++, o.matrix);
        }
      }
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      {decks.map(({ i, y, g, R, c, s }) => {
        const lv = clamp01(level(i));
        const col = liquidCol(y);
        return (
          <group key={i}>
            <mesh geometry={g} rotation-x={-Math.PI / 2} position={[0, y - 0.05, 0]} material={mats.tray} castShadow receiveShadow />
            {/* the liquid layer held by the weir */}
            {lv > 0.01 && (
              <mesh geometry={g} rotation-x={-Math.PI / 2} position={[0, y + 0.005, 0]} scale={[0.985, 0.985, 2.6 * lv]}>
                <meshPhysicalMaterial color={col} emissive={col} emissiveIntensity={0.15 + glow * 0.5 * (1 - coolAt(y))} roughness={0.1} clearcoat={1} transparent opacity={0.9} />
              </mesh>
            )}
            {/* the downcomer: a curved-chord plate hanging from this tray to just above the next one down */}
            <mesh position={[s * c, y - COL.trayGap / 2 + 0.05, 0]} rotation-y={Math.PI / 2} material={mats.tray} castShadow>
              <boxGeometry args={[Math.sqrt(R * R - c * c) * 2 - 0.05, COL.trayGap - 0.1, 0.035]} />
            </mesh>
            {/* the outlet weir on the opposite edge */}
            <mesh position={[s * (c - 0.06), y + 0.17, 0]} rotation-y={Math.PI / 2} material={mats.steelDark} castShadow>
              <boxGeometry args={[Math.sqrt(R * R - c * c) * 2 - 0.05, 0.36, 0.05]} />
            </mesh>
            {/* the downcomer's bolted joint strips and its foot clearance bar */}
            {[-0.6, 0, 0.6].map((zz) => (
              <mesh key={zz} position={[s * c - s * 0.03, y - COL.trayGap / 2 + 0.05, zz * Math.sqrt(R * R - c * c)]} material={mats.steelDark}><boxGeometry args={[0.03, COL.trayGap - 0.15, 0.06]} /></mesh>
            ))}
            {/* the tray's support ring on the shell */}
            <mesh position={[0, y - 0.09, 0]} rotation-x={Math.PI / 2} material={mats.steelDark}><torusGeometry args={[R - 0.02, 0.04, 4, 48]} /></mesh>
          </group>
        );
      })}
      <Inst mats={caps.risers} material={mats.steelDark}><cylinderGeometry args={[0.1, 0.1, 0.2, 10]} /></Inst>
      <Inst mats={caps.hats} material={mats.cap}><latheGeometry args={[CAP_PROFILE, 16]} /></Inst>
      <Inst mats={caps.slots} material={mats.slot} shadow={false}><boxGeometry args={[0.05, 0.11, 0.02]} /></Inst>
      <Inst mats={caps.bolts} material={mats.galv}><cylinderGeometry args={[0.025, 0.025, 0.05, 6]} /></Inst>
      <instancedMesh ref={bubRef} args={[undefined, undefined, Math.max(1, bubN)]} material={bub} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
      {void liquid}
      {void weirs}
    </group>
  );
};

/** a sight glass on a vertical line: a steel frame with bolted glass windows, the fuel visible running down inside */
export const SightGlass: React.FC<{ at: V3; col: string; k: number; t: number; mats: RMats }> = ({ at, col, k, t, mats }) => {
  const fluid = useMemo(() => new THREE.MeshStandardMaterial({ color: col, emissive: new THREE.Color(col), emissiveIntensity: 0.35, roughness: 0.1, transparent: true }), [col]);
  fluid.opacity = 0.35 + 0.6 * clamp01(k);
  const drops = Array.from({ length: 6 }, (_, i) => ((t * 0.04 + i / 6) % 1));
  return (
    <group position={at}>
      <mesh material={mats.steelDark} castShadow><boxGeometry args={[0.7, 1.4, 0.7]} /></mesh>
      <mesh position={[0, 0.78, 0]} material={mats.steelDark}><cylinderGeometry args={[0.42, 0.42, 0.12, 18]} /></mesh>
      <mesh position={[0, -0.78, 0]} material={mats.steelDark}><cylinderGeometry args={[0.42, 0.42, 0.12, 18]} /></mesh>
      {[1, -1].map((sd) => (
        <group key={sd} position={[0, 0, sd * 0.36]}>
          <mesh material={fluid}><planeGeometry args={[0.42, 1.1]} /></mesh>
          <mesh position={[0, 0, sd * 0.01]} material={mats.glassM}><planeGeometry args={[0.46, 1.14]} /></mesh>
          {[[-0.27, 0.6], [0.27, 0.6], [-0.27, -0.6], [0.27, -0.6], [-0.27, 0], [0.27, 0]].map(([x, y], j) => (
            <mesh key={j} position={[x!, y!, sd * 0.02]} rotation-x={Math.PI / 2} material={mats.galv}><cylinderGeometry args={[0.03, 0.03, 0.04, 6]} /></mesh>
          ))}
        </group>
      ))}
      {k > 0.05 && drops.map((u, i) => (
        <mesh key={i} position={[0.05 * Math.sin(i * 2.1), 0.5 - u * 1.0, 0.3]} material={fluid}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the column

export type DrawFlow = { naphtha?: number; kero?: number; diesel?: number; gas?: number; residue?: number; feed?: number };

export const CrudeColumn: React.FC<{
  t: number;
  /** 0 closed, 1 the front opened wide */
  cut?: number;
  /** 0..1 the hot-bottom/cool-top glow inside */
  heat?: number;
  /** each side stream x-rayed and flowing (0..1) */
  flows?: DrawFlow;
  /** tray liquid levels and bubbling, 0..1 by tray index */
  level?: (i: number) => number;
  bubble?: (i: number) => number;
  /** dial needles: bottom and top, 0..1 cold..hot */
  dials?: [number, number];
  /** the residue pool in the bottom head: 0..1 full; `lift` a blob that tries to rise */
  pool?: number;
  lift?: number;
  /** draw the inside (trays); off for far shots */
  inside?: boolean;
}> = ({ t, cut = 0, heat = 0, flows = {}, level, bubble, dials = [0.8, 0.25], pool = 0.7, lift = 0, inside = true }) => {
  const mats = useRefineryMats();
  const gap = cut * 2.1;
  const outerPts = useMemo(() => shellProfile(colR, 0.12), []);
  const innerPts = useMemo(() => shellProfile(colR, 0), []);
  const outer = useLathe("outer", outerPts, gap, 96);
  const innerG = useLathe("inner", innerPts, gap, 96);
  // vertex-coloured glow skin just inside the shell
  const glowG = useMemo(() => {
    const g = new THREE.LatheGeometry(shellProfile(colR, -0.03), 72, gap / 2, TAU - Math.max(0.0001, gap));
    const pos = g.getAttribute("position");
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const c = heatCol(pos.getY(i));
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    return g;
  }, [Math.round(gap * 200)]);
  const glowM = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  glowM.opacity = 0.55 * heat;
  // cladding band seams every 1.2 m, and the cut-face rims
  const seams = useMemo(() => {
    const out: { y: number; r: number }[] = [];
    for (let y = COL.skirtTop + 0.6; y < COL.top; y += 1.2) if (y < COL.bottomTop - 0.1 || y > COL.coneTop + 0.1) out.push({ y, r: colR(y) + 0.125 });
    return out;
  }, []);
  const seamG = useMemo(() => seams.map(({ r }) => new THREE.TorusGeometry(r, 0.018, 4, 96, TAU - Math.max(0.0001, gap))), [Math.round(gap * 200)]);
  const rimPts = useMemo(() => {
    // two vertical strips (the shell's cut thickness) at +/- gap/2
    return [-1, 1].map((s) => {
      const a = (s * gap) / 2;
      return { a };
    });
  }, [gap]);
  const skirt = useLathe("skirt", useMemo(() => [new THREE.Vector2(COL.r0 + 0.06, 0.25), new THREE.Vector2(COL.r0 + 0.06, COL.skirtTop)], []), Math.max(gap, 0.0001), 72);
  const anchors = useMemo(() => Array.from({ length: 24 }, (_, i) => mat4(ring(COL.r0 + 0.32, (i / 24) * TAU, 0.42))), []);
  const nuts = useMemo(() => Array.from({ length: 24 }, (_, i) => mat4(ring(COL.r0 + 0.32, (i / 24) * TAU, 0.33))), []);
  const fl = flows;
  const residueTop = COL.skirtTop - COL.head * 0.8 + (COL.head * 0.8 + 1.4) * pool;
  return (
    <group>
      {/* foundation: an octagonal concrete pedestal, a base ring and anchor bolts */}
      <mesh position={[0, -0.25, 0]} material={mats.concrete} receiveShadow castShadow><cylinderGeometry args={[COL.r0 + 1.1, COL.r0 + 1.3, 1.0, 8]} /></mesh>
      <mesh position={[0, 0.3, 0]} material={mats.steelDark} castShadow><cylinderGeometry args={[COL.r0 + 0.5, COL.r0 + 0.5, 0.12, 64]} /></mesh>
      <Inst mats={anchors} material={mats.galv}><cylinderGeometry args={[0.04, 0.04, 0.3, 6]} /></Inst>
      <Inst mats={nuts} material={mats.steelDark}><cylinderGeometry args={[0.08, 0.08, 0.08, 6]} /></Inst>
      {/* the skirt, painted, with its access opening on the -x side */}
      <mesh geometry={skirt} material={mats.steelPaint} castShadow receiveShadow />
      <group rotation-y={-Math.PI / 2}>
        <mesh position={[0, 1.6, COL.r0 + 0.08]} material={mats.black}><planeGeometry args={[1.1, 1.8]} /></mesh>
        <mesh position={[0, 1.6, COL.r0 + 0.1]} material={mats.steelDark}><torusGeometry args={[0.62, 0.05, 6, 24]} /></mesh>
      </group>
      {/* the shell: cladding outside, rusty steel inside, the glow skin, seams */}
      <mesh geometry={outer} material={mats.clad} castShadow receiveShadow />
      <mesh geometry={innerG} material={mats.inner} receiveShadow />
      {heat > 0.01 && <mesh geometry={glowG} material={glowM} />}
      {seams.map(({ y }, i) => (
        <mesh key={i} geometry={seamG[i]} position={[0, y, 0]} rotation-x={Math.PI / 2} rotation-z={-(Math.PI / 2) + gap / 2 + Math.PI} material={mats.steelDark} />
      ))}
      {cut > 0.01 && rimPts.map(({ a }, i) => (
        <group key={i} rotation-y={a}>
          <mesh position={[0, (COL.skirtTop + COL.bottomTop) / 2, COL.r0 + 0.06]} material={mats.red}><boxGeometry args={[0.04, COL.bottomTop - COL.skirtTop, 0.14]} /></mesh>
          <mesh position={[0, (COL.coneTop + COL.top) / 2, COL.r1 + 0.06]} material={mats.red}><boxGeometry args={[0.04, COL.top - COL.coneTop, 0.14]} /></mesh>
        </group>
      ))}
      {/* inside */}
      {inside && cut > 0.01 && <Trays mats={mats} t={t} level={level} bubble={bubble} glow={heat} />}
      {inside && (
        <mesh position={[0, residueTop, 0]} material={mats.residue}>
          <cylinderGeometry args={[COL.r0 - 0.08, COL.r0 - 0.08, 0.04, 48]} />
        </mesh>
      )}
      {inside && pool > 0.01 && (
        <mesh position={[0, (COL.skirtTop - COL.head * 0.8 + residueTop) / 2, 0]} material={mats.residue}>
          <cylinderGeometry args={[COL.r0 - 0.06, COL.r0 * 0.5, residueTop - (COL.skirtTop - COL.head * 0.8), 40]} />
        </mesh>
      )}
      {inside && lift > 0.001 && (
        <mesh position={[0.4, residueTop + Math.sin(clamp01(lift) * Math.PI) * 1.3, 1.0]} scale={[0.45, 0.45 + 0.25 * Math.sin(clamp01(lift) * Math.PI), 0.45]} material={mats.residue}>
          <sphereGeometry args={[1, 18, 14]} />
        </mesh>
      )}
      {/* platforms (every ~7 m) and the ladders between them, on the -x/-z side so the cut stays clear */}
      {[13, 20, 27.5, 34.5, 41, 47.5].map((y, i) => (
        <Platform key={y} y={y} a0={Math.PI * 0.55 + (i % 2) * 0.2} a1={Math.PI * 1.75 + (i % 2) * 0.15} mats={mats} />
      ))}
      <Platform y={COL.top + 0.4} a0={0} a1={TAU * 0.999} w={1.0} mats={mats} />
      {[[0.25, 13], [13, 20], [20, 27.5], [27.5, 34.5], [34.5, 41], [41, 47.5], [47.5, COL.top + 0.4]].map(([a, b], i) => (
        <CagedLadder key={i} a={Math.PI * (i % 2 ? 1.05 : 1.35)} y0={a!} y1={b!} mats={mats} />
      ))}
      {/* manways */}
      {[9.2, 23.0, 36.0, 48.6].map((y, i) => <Manway key={y} a={Math.PI * (1.2 + (i % 2) * 0.35)} y={y} mats={mats} />)}
      {/* nozzles */}
      <Nozzle a={-Math.PI / 2} y={COL.feedY} r={0.55} len={1.2} mats={mats} />
      {(["naphtha", "kero", "diesel"] as const).map((k, i) => <Nozzle key={k} a={Math.PI / 2} y={COL.draws[k].y} r={0.3} len={0.8 + i * 0.1} mats={mats} />)}
      <TempDial a={Math.PI * 0.3} y={COL.skirtTop + 1.8} k={dials[0]} mats={mats} s={2.4} />
      <TempDial a={Math.PI * 0.3} y={COL.top - 1.6} k={dials[1]} mats={mats} s={2.4} />
      {/* the nameplate */}
      <group rotation-y={Math.PI * 0.12}>
        <mesh position={[0, COL.skirtTop + 3.2, COL.r0 + 0.16]} material={mats.steelDark}><boxGeometry args={[1.0, 0.6, 0.04]} /></mesh>
        <mesh position={[0, COL.skirtTop + 3.2, COL.r0 + 0.185]} material={mats.dial}><planeGeometry args={[0.85, 0.45]} /></mesh>
        {[0.12, 0, -0.12].map((dy) => <mesh key={dy} position={[0, COL.skirtTop + 3.2 + dy, COL.r0 + 0.19]} material={mats.black}><planeGeometry args={[0.7, 0.03]} /></mesh>)}
      </group>
      {/* a valve on each side draw, and a sight glass on the naphtha line */}
      {(["naphtha", "kero", "diesel"] as const).map((k, i) => {
        const e = nozzleEnd(Math.PI / 2, COL.draws[k].y, 0.8 + i * 0.1);
        return (
          <group key={k} position={[e[0] + 0.45, COL.draws[k].y, e[2]]}>
            <mesh rotation-z={Math.PI / 2} material={mats.valveGreen} castShadow><cylinderGeometry args={[0.34, 0.34, 0.5, 16]} /></mesh>
            <mesh position={[0, 0.45, 0]} material={mats.valveGreen}><boxGeometry args={[0.3, 0.5, 0.3]} /></mesh>
            <mesh position={[0, 0.85, 0]} material={mats.galv}><cylinderGeometry args={[0.03, 0.03, 0.4, 6]} /></mesh>
            <mesh position={[0, 1.05, 0]} rotation-x={Math.PI / 2} material={mats.red}><torusGeometry args={[0.28, 0.035, 6, 20]} /></mesh>
          </group>
        );
      })}
      <SightGlass at={[nozzleEnd(Math.PI / 2, COL.draws.naphtha.y, 0.8)[0] + 0.9, COL.draws.naphtha.y - 1.8, nozzleEnd(Math.PI / 2, COL.draws.naphtha.y, 0.8)[2] + 0.05]} col={COL.draws.naphtha.col} k={fl.naphtha ?? 0} t={t} mats={mats} />
      {/* top: relief valves with their tail pipes and the davit crane */}
      {[0.4, 1.3, 2.4].map((a, i) => (
        <group key={i} rotation-y={a}>
          <mesh position={[0, COL.top + COL.head + 0.2, 1.1]} material={mats.red} castShadow><cylinderGeometry args={[0.16, 0.2, 0.7, 14]} /></mesh>
          <mesh position={[0, COL.top + COL.head + 0.7, 1.1]} material={mats.red} castShadow><cylinderGeometry args={[0.09, 0.09, 0.5, 10]} /></mesh>
          <mesh position={[0, COL.top + COL.head + 0.25, 1.45]} rotation-x={Math.PI / 2} material={mats.steelPaint}><cylinderGeometry args={[0.1, 0.1, 0.7, 10]} /></mesh>
        </group>
      ))}
      <group rotation-y={Math.PI * 1.6}>
        <mesh position={[0, COL.top + 2.6, COL.r1 - 0.4]} material={mats.yellow} castShadow><cylinderGeometry args={[0.12, 0.14, 4.2, 12]} /></mesh>
        <mesh position={[0, COL.top + 4.6, COL.r1 + 0.6]} rotation-x={Math.PI / 2} material={mats.yellow} castShadow><boxGeometry args={[0.18, 2.4, 0.22]} /></mesh>
        <mesh position={[0, COL.top + 3.9, COL.r1 + 1.7]} material={mats.steelDark}><cylinderGeometry args={[0.012, 0.012, 1.4, 4]} /></mesh>
        <mesh position={[0, COL.top + 3.15, COL.r1 + 1.7]} rotation-x={Math.PI / 2} material={mats.steelDark}><torusGeometry args={[0.1, 0.03, 6, 12, Math.PI * 1.5]} /></mesh>
      </group>
      {/* overhead vapour line: up out of the top head, over, and down the +x/-z side to the ground */}
      <Pipe id="ovhd" mats={mats} r={0.55} pts={[[0, COL.top + COL.head - 0.2, 0], [0, COL.top + COL.head + 1.4, 0], [COL.r1 + 1.8, COL.top + COL.head + 1.4, -1.4], [COL.r1 + 1.8, 1.0, -1.4], [COL.r1 + 8, 1.0, -1.4]]}
        flow={fl.gas ?? 0} col={COL.gas.col} t={t} speed={0.18} />
      {/* side draws: out, down to the pipe rack at 3 m, then away along +x */}
      {(["naphtha", "kero", "diesel"] as const).map((k, i) => {
        const y = COL.draws[k].y;
        const e = nozzleEnd(Math.PI / 2, y, 0.8 + i * 0.1);
        const x0 = e[0] + 0.1, z = 0.9 - i * 0.9;
        return (
          <Pipe key={k} id={`draw-${k}`} mats={mats} r={0.24} outer="grey" pts={[[e[0] - 0.3, y, e[2]], [x0 + 0.8 + i * 0.6, y, e[2]], [x0 + 0.8 + i * 0.6, 3.2 + i * 0.5, z], [x0 + 14, 3.2 + i * 0.5, z]]}
            flow={fl[k] ?? 0} col={COL.draws[k].col} t={t} speed={0.1} fill={fl[k] === undefined ? 1 : Math.min(1, (fl[k] ?? 0) * 1.4)} />
        );
      })}
      {/* bottom outlet: out of the bottom head through the skirt, along the ground */}
      <Pipe id="bottoms" mats={mats} r={0.36} outer="grey" pts={[[0, COL.skirtTop - COL.head * 0.75, 0], [0, 1.4, 0], [COL.r0 + 0.6, 1.4, 0.9], [COL.r0 + 12, 1.4, 0.9]]}
        flow={fl.residue ?? 0} col={COL.residue.col} t={t} speed={0.03} fill={fl.residue === undefined ? 1 : Math.min(1, (fl.residue ?? 0) * 1.3)} />
      {/* the feed: in from -x */}
      <Pipe id="feed" mats={mats} r={0.5} outer="grey" pts={[[-colR(COL.feedY) - 0.2, COL.feedY, 0], [-colR(COL.feedY) - 3, COL.feedY, 0], [-colR(COL.feedY) - 3, 2.2, 0], [-20, 2.2, 0]]}
        flow={fl.feed ?? 0} col="#3a2414" t={t} speed={0.14} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// the fired heater (a box heater): firebox on legs, burners, radiant tubes, convection section, stack

export const HEATER = { x: -24, z: 0, w: 9, d: 6, legs: 2.2, h: 9, conv: 4, stack: 22 };
/** the transfer line's start on the heater (outlet header) */
export const heaterOutlet: V3 = [HEATER.x + HEATER.w / 2 + 0.6, HEATER.legs + 2.2, 0];

export const FiredHeater: React.FC<{ t: number; cut?: number; fire?: number; glow?: number; mats?: RMats }> = ({ t, cut = 0, fire = 1, glow = 0, mats: given }) => {
  const own = useRefineryMats();
  const mats = given ?? own;
  const { w, d, legs, h, conv, stack } = HEATER;
  const y0 = legs, y1 = legs + h;
  const tubes = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 14; i++) {
      const x = -w / 2 + 0.6 + i * ((w - 1.2) / 13);
      out.push(mat4([x, y0 + h / 2, -d / 2 + 0.55]));
      out.push(mat4([x, y0 + h / 2, d / 2 - 0.55]));
    }
    return out;
  }, []);
  const bends = useMemo(() => tubes.map((m) => {
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    return mat4([p.x + (w - 1.2) / 26, y0 + h / 2 + (h - 0.8) / 2, p.z]);
  }).filter((_, i) => Math.floor(i / 2) % 2 === 0), [tubes]);
  const bendsLow = useMemo(() => tubes.map((m) => {
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    return mat4([p.x + (w - 1.2) / 26, y0 + h / 2 - (h - 0.8) / 2, p.z], [0, 0, Math.PI]);
  }).filter((_, i) => Math.floor(i / 2) % 2 === 1 && i < 26), [tubes]);
  const burners = useMemo(() => Array.from({ length: 6 }, (_, i) => mat4([-w / 2 + 1 + i * ((w - 2) / 5), y0 - 0.45, 0])), []);
  const stiff = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i <= 6; i++) out.push(mat4([-w / 2 + (i * w) / 6, y0 + h / 2, -d / 2 - 0.08]));
    for (let i = 0; i <= 4; i++) out.push(mat4([-w / 2 - 0.08, y0 + h / 2, -d / 2 + (i * d) / 4], [0, Math.PI / 2, 0]));
    return out;
  }, []);
  const legM = useMemo(() => [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]].map(([a, b]) => mat4([a! * (w / 2 - 0.2), legs / 2, b! * (d / 2 - 0.2)])), []);
  const peeps = useMemo(() => [-1, 1].flatMap((sd) => [-1, 1].map((k) => mat4([sd * (w / 2 + 0.08), y0 + 1.5, k * d / 4], [0, Math.PI / 2, 0]))), []);
  const convTubes = useMemo(() => {
    const out: M4[] = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) out.push(mat4([0, y1 + 0.6 + r * 0.5, -d / 4 + 0.35 + c * ((d / 2 - 0.7) / 7)], [0, 0, Math.PI / 2]));
    return out;
  }, []);
  const finMats = useMemo(() => {
    const out: M4[] = [];
    for (let r = 0; r < 6; r++) for (let c2 = 0; c2 < 8; c2++) for (let k = 0; k < 60; k++) {
      out.push(mat4([-(w * 0.75 - 0.6) / 2 + (k / 59) * (w * 0.75 - 0.6), -conv / 2 + 0.5 + r * 0.5, -d / 4 + 0.35 + c2 * ((d / 2 - 0.7) / 7)], [0, 0, Math.PI / 2]));
    }
    return out;
  }, []);
  const tubeM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#56514c", roughness: 0.45, metalness: 0.8, emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0 }), []);
  tubeM.emissiveIntensity = glow * 0.55;
  tubeM.color.set(new THREE.Color("#56514c").lerp(new THREE.Color("#8a3a1c"), glow));
  tubeM.roughness = 0.35;
  const flameM = useMemo(() => new THREE.MeshBasicMaterial({ map: glowTexture(), color: "#ffb04a", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  flameM.opacity = 0.85 * fire;
  const flames = useMemo(() => Array.from({ length: 6 }, (_, i) => i), []);
  const wallGap = cut * 0.999;
  return (
    <group position={[HEATER.x, 0, HEATER.z]}>
      {/* concrete footings and legs */}
      {legM.map((m, i) => {
        const p = new THREE.Vector3().setFromMatrixPosition(m);
        return <mesh key={i} position={[p.x, 0.15, p.z]} material={mats.concrete} receiveShadow><boxGeometry args={[0.9, 0.3, 0.9]} /></mesh>;
      })}
      <Inst mats={legM} material={mats.stiffener}><boxGeometry args={[0.32, legs, 0.32]} /></Inst>
      {/* floor plate and the burner throats under it */}
      <mesh position={[0, y0 - 0.05, 0]} material={mats.casing} castShadow receiveShadow><BevelGeometry args={[w + 0.3, 0.2, d + 0.3]} /></mesh>
      <Inst mats={burners} material={mats.steelDark}><cylinderGeometry args={[0.32, 0.42, 0.9, 16]} /></Inst>
      {/* casing: back, ends, roof; the front wall slides down out of view with `cut` */}
      <mesh position={[0, y0 + h / 2, -d / 2]} material={mats.casing} castShadow receiveShadow><boxGeometry args={[w, h, 0.12]} /></mesh>
      <mesh position={[-w / 2, y0 + h / 2, 0]} material={mats.casing} castShadow receiveShadow><boxGeometry args={[0.12, h, d]} /></mesh>
      <mesh position={[w / 2, y0 + h / 2, 0]} material={mats.casing} castShadow receiveShadow><boxGeometry args={[0.12, h, d]} /></mesh>
      <mesh position={[0, y1, 0]} material={mats.casing} castShadow receiveShadow><BevelGeometry args={[w + 0.2, 0.2, d + 0.2]} /></mesh>
      {wallGap < 0.99 && (
        <mesh position={[0, y1 - (h * (1 - wallGap)) / 2, d / 2]} material={mats.casing} castShadow receiveShadow><boxGeometry args={[w, h * (1 - wallGap), 0.12]} /></mesh>
      )}
      {/* the front casing frame round the cut: corner posts and a sill, their cut edges painted red */}
      {cut > 0.01 && (
        <group position={[0, 0, d / 2]}>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (w / 2 - 0.1), y0 + h / 2, 0.02]} material={mats.stiffener}><boxGeometry args={[0.22, h, 0.22]} /></mesh>)}
          <mesh position={[0, y0 + 0.15, 0.02]} material={mats.stiffener}><boxGeometry args={[w, 0.25, 0.22]} /></mesh>
          <mesh position={[0, y1 - h * (1 - cut * 0.999) - 0.02, 0.07]} material={mats.red}><boxGeometry args={[w - 0.3, 0.05, 0.14]} /></mesh>
        </group>
      )}
      {/* refractory lining inside */}
      <mesh position={[0, y0 + h / 2, -d / 2 + 0.12]} material={mats.refractory}><planeGeometry args={[w - 0.2, h - 0.2]} /></mesh>
      <Inst mats={stiff} material={mats.stiffener}><boxGeometry args={[0.18, h, 0.18]} /></Inst>
      {/* horizontal stiffener bands on the back and ends, and the explosion door on the -x end */}
      {[0.25, 0.5, 0.75].map((k) => (
        <group key={k}>
          <mesh position={[0, y0 + h * k, -d / 2 - 0.1]} material={mats.stiffener}><boxGeometry args={[w + 0.2, 0.16, 0.16]} /></mesh>
          <mesh position={[-w / 2 - 0.1, y0 + h * k, 0]} material={mats.stiffener}><boxGeometry args={[0.16, 0.16, d + 0.2]} /></mesh>
          <mesh position={[w / 2 + 0.1, y0 + h * k, 0]} material={mats.stiffener}><boxGeometry args={[0.16, 0.16, d + 0.2]} /></mesh>
        </group>
      ))}
      <group position={[-w / 2 - 0.12, y0 + h * 0.62, 0]}>
        <mesh material={mats.red}><boxGeometry args={[0.08, 1.2, 1.2]} /></mesh>
        <mesh position={[-0.06, 0.62, 0]} rotation-x={Math.PI / 2} material={mats.galv}><cylinderGeometry args={[0.05, 0.05, 1.0, 8]} /></mesh>
        {[-0.45, 0.45].map((zz) => [-0.45, 0.45].map((yy) => <mesh key={`${zz}${yy}`} position={[-0.05, yy, zz]} rotation-z={Math.PI / 2} material={mats.galv}><cylinderGeometry args={[0.04, 0.04, 0.06, 6]} /></mesh>))}
      </group>
      <Inst mats={peeps} material={mats.steelDark}><boxGeometry args={[0.45, 0.45, 0.1]} /></Inst>
      {/* radiant tubes and their return bends */}
      <Inst mats={tubes} material={tubeM}><cylinderGeometry args={[0.15, 0.15, h - 0.8, 16]} /></Inst>
      <Inst mats={bends} material={tubeM}><torusGeometry args={[(w - 1.2) / 26, 0.15, 10, 14, Math.PI]} /></Inst>
      <Inst mats={bendsLow} material={tubeM}><torusGeometry args={[(w - 1.2) / 26, 0.15, 10, 14, Math.PI]} /></Inst>
      {/* tube guides on the back wall */}
      {[0.3, 0.65].map((k) => <mesh key={k} position={[0, y0 + h * k, -d / 2 + 0.3]} material={mats.steelDark}><boxGeometry args={[w - 0.6, 0.12, 0.2]} /></mesh>)}
      {/* flames from the burners */}
      {fire > 0.01 && flames.map((i) => {
        const fl = 1 + 0.18 * Math.sin(t * 0.7 + i * 1.7) + 0.1 * Math.sin(t * 1.9 + i);
        return (
          <group key={i} position={[-w / 2 + 1 + i * ((w - 2) / 5), y0 + 0.2, 0]}>
            {/* the burner tile ring and the flame body: a blue root, an orange-yellow tongue */}
            <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2} material={mats.refractory}><ringGeometry args={[0.22, 0.62, 24]} /></mesh>
            <mesh position={[0, 0.25 * fire, 0]} scale={[1, fire, 1]}><coneGeometry args={[0.3, 0.7, 16, 1, true]} /><meshBasicMaterial color="#3d6dff" transparent opacity={0.9} side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, (0.5 + 1.5 * fl) * fire, 0]} scale={[1 + 0.08 * Math.sin(t * 1.3 + i), fl * fire, 1]}><coneGeometry args={[0.42, 3.0, 16, 1, true]} /><meshBasicMaterial color="#ff9a2e" transparent opacity={0.75} side={THREE.DoubleSide} depthWrite={false} /></mesh>
            <mesh position={[0, (0.4 + 1.0 * fl) * fire, 0]} scale={[1, fl * fire, 1]}><coneGeometry args={[0.25, 2.0, 12, 1, true]} /><meshBasicMaterial color="#ffe27a" transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} /></mesh>
            <mesh position={[0, 0.55 * fire, 0]} scale={[1, fire, 1]}><cylinderGeometry args={[0.2, 0.2, 0.12, 16]} /><meshStandardMaterial color="#3a3836" metalness={0.8} roughness={0.4} /></mesh>
            {[0, 1, 2, 3, 4, 5].map((j) => (
              <mesh key={j} position={[Math.sin(j + t * 0.3) * 0.12, (0.9 + ((t * 0.05 + j / 6) % 1) * 3.2) * fire, Math.cos(j * 2 + t * 0.2) * 0.12]} scale={0.18 * (1 - ((t * 0.05 + j / 6) % 1))}>
                <sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffc04a" transparent opacity={0.6} depthWrite={false} />
              </mesh>
            ))}
            <mesh position={[0, 1.6 * fl * fire, 0]} scale={[1.6, 4.2 * fl * fire, 1.6]} material={flameM}><planeGeometry args={[1, 1]} /></mesh>
            <mesh position={[0, 1.6 * fl * fire, 0]} rotation-y={Math.PI / 2} scale={[1.3, 3.6 * fl * fire, 1.3]} material={flameM}><planeGeometry args={[1, 1]} /></mesh>
            <pointLight position={[0, 1.5, 0]} intensity={14 * fire} distance={7} color="#ff8a3a" />
          </group>
        );
      })}
      {/* convection section, its tube bank, and the stack */}
      {cut < 0.01 ? (
        <mesh position={[0, y1 + conv / 2 + 0.1, 0]} material={mats.casing} castShadow receiveShadow><BevelGeometry args={[w * 0.75, conv, d / 2]} /></mesh>
      ) : (
        <group position={[0, y1 + conv / 2 + 0.1, 0]}>
          {/* cut open at the front: the tube bank shows, the casing's edge painted red */}
          <mesh position={[0, 0, -d / 4]} material={mats.casing} castShadow receiveShadow><boxGeometry args={[w * 0.75, conv, 0.1]} /></mesh>
          <mesh position={[0, conv / 2 - 0.05, 0]} material={mats.casing} castShadow><boxGeometry args={[w * 0.75, 0.1, d / 2]} /></mesh>
          <mesh position={[0, conv / 2 - 0.4, d / 4]} material={mats.casing} castShadow><boxGeometry args={[w * 0.75, 0.7, 0.1]} /></mesh>
          <mesh position={[0, conv / 2 - 0.76, d / 4 + 0.03]} material={mats.red}><boxGeometry args={[w * 0.75, 0.04, 0.12]} /></mesh>
          {/* finned tubes: fin discs along each tube row */}
          {Array.from({ length: 6 }, (_, r) => Array.from({ length: 8 }, (_, c2) => (
            <mesh key={`${r}${c2}`} position={[0, -conv / 2 + 0.5 + r * 0.5, -d / 4 + 0.35 + c2 * ((d / 2 - 0.7) / 7)]} rotation-z={Math.PI / 2} material={mats.steelDark}>
              <cylinderGeometry args={[0.07, 0.07, w * 0.75 - 0.3, 10]} />
            </mesh>
          )))}
          <Inst mats={finMats} material={mats.galv} shadow={false}><cylinderGeometry args={[0.15, 0.15, 0.012, 14]} /></Inst>
        </group>
      )}
      <group position={[0, 0, 0]}>
        <Inst mats={convTubes} material={mats.steelDark}><cylinderGeometry args={[0.09, 0.09, w * 0.75 - 0.3, 8]} /></Inst>
      </group>
      {/* header boxes at both ends of the convection bank, with their bolted covers */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * (w * 0.375 + 0.28), y1 + conv / 2 + 0.1, 0]}>
          <mesh material={mats.casing} castShadow><BevelGeometry args={[0.55, conv - 0.3, d / 2 - 0.2]} /></mesh>
          {Array.from({ length: 4 }, (_, i) => (
            <mesh key={i} position={[sd * 0.29, -conv / 2 + 0.7 + i * ((conv - 1.2) / 3), 0]} material={mats.steelDark}><boxGeometry args={[0.04, 0.5, d / 2 - 0.5]} /></mesh>
          ))}
        </group>
      ))}
      {/* fuel-gas header under the floor and a riser to every burner */}
      <mesh position={[0, y0 - 1.25, 0.9]} rotation-z={Math.PI / 2} material={mats.pipeGrey} castShadow><cylinderGeometry args={[0.12, 0.12, w - 0.6, 10]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-w / 2 + 1 + i * ((w - 2) / 5), 0, 0]}>
          <mesh position={[0, y0 - 1.25, 0.45]} rotation-x={Math.PI / 2} material={mats.pipeGrey}><cylinderGeometry args={[0.05, 0.05, 0.9, 8]} /></mesh>
          <mesh position={[0, y0 - 0.95, 0]} material={mats.red}><cylinderGeometry args={[0.08, 0.08, 0.2, 8]} /></mesh>
        </group>
      ))}
      {/* stack platform with its rail, and the ladder up the stack */}
      <mesh position={[0, y1 + conv + 1.2 + stack * 0.55, 0]} material={mats.grating} castShadow><cylinderGeometry args={[1.9, 1.9, 0.08, 32]} /></mesh>
      <mesh position={[0, y1 + conv + 1.2 + stack * 0.55 + 1.05, 0]} rotation-x={Math.PI / 2} material={mats.yellow}><torusGeometry args={[1.85, 0.03, 6, 40]} /></mesh>
      <mesh position={[0, y1 + conv + 1.2 + stack * 0.55 + 0.55, 0]} rotation-x={Math.PI / 2} material={mats.yellow}><torusGeometry args={[1.85, 0.025, 6, 40]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[Math.cos((i / 10) * TAU) * 1.85, y1 + conv + 1.2 + stack * 0.55 + 0.55, Math.sin((i / 10) * TAU) * 1.85]} material={mats.yellow}><cylinderGeometry args={[0.025, 0.025, 1.05, 5]} /></mesh>
      ))}
      <group position={[0, 0, 1.15]}>
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, y1 + conv + 1.2 + stack * 0.5, 0]} material={mats.yellow}><boxGeometry args={[0.05, stack * 0.9, 0.06]} /></mesh>
        ))}
        {Array.from({ length: Math.floor((stack * 0.9) / 0.35) }, (_, i) => (
          <mesh key={i} position={[0, y1 + conv + 1.2 + stack * 0.05 + i * 0.35, 0]} rotation-z={Math.PI / 2} material={mats.galv}><cylinderGeometry args={[0.016, 0.016, 0.44, 5]} /></mesh>
        ))}
      </group>
      <mesh position={[0, y1 + conv + 0.6, 0]} material={mats.casing} castShadow><cylinderGeometry args={[0.9, 1.6, 1.2, 24]} /></mesh>
      <mesh position={[0, y1 + conv + 1.2 + stack / 2, 0]} material={mats.stackPaint} castShadow><cylinderGeometry args={[0.85, 0.95, stack, 24]} /></mesh>
      {[0.3, 0.6, 0.97].map((k) => (
        <mesh key={k} position={[0, y1 + conv + 1.2 + stack * k, 0]} rotation-x={Math.PI / 2} material={k > 0.9 ? mats.red : mats.steelDark}><torusGeometry args={[0.92, 0.07, 6, 32]} /></mesh>
      ))}
      <mesh position={[0, y1 + conv + 1.2 + stack + 0.2, 0]} material={mats.red}><sphereGeometry args={[0.16, 10, 8]} /></mesh>
      {/* roof platform with rails, and the ladder up the end wall */}
      <mesh position={[0, y1 + 0.18, d / 2 + 0.6]} material={mats.grating} castShadow><boxGeometry args={[w, 0.08, 1.1]} /></mesh>
      <mesh position={[0, y1 + 1.2, d / 2 + 1.12]} material={mats.yellow}><boxGeometry args={[w, 0.06, 0.06]} /></mesh>
      <mesh position={[0, y1 + 0.7, d / 2 + 1.12]} material={mats.yellow}><boxGeometry args={[w, 0.05, 0.05]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[-w / 2 + (i * w) / 6, y1 + 0.7, d / 2 + 1.12]} material={mats.yellow}><boxGeometry args={[0.05, 1.05, 0.05]} /></mesh>
      ))}
      <group position={[w / 2 + 0.5, 0, d / 2 - 0.8]}>
        <mesh position={[0, (y1 + 0.2) / 2, -0.22]} material={mats.yellow}><boxGeometry args={[0.06, y1 + 0.2, 0.06]} /></mesh>
        <mesh position={[0, (y1 + 0.2) / 2, 0.22]} material={mats.yellow}><boxGeometry args={[0.06, y1 + 0.2, 0.06]} /></mesh>
        {Array.from({ length: Math.floor(y1 / 0.3) }, (_, i) => (
          <mesh key={i} position={[0, 0.3 + i * 0.3, 0]} rotation-x={Math.PI / 2} material={mats.galv}><cylinderGeometry args={[0.018, 0.018, 0.44, 6]} /></mesh>
        ))}
      </group>
      {/* inlet and outlet headers on the end wall */}
      <mesh position={[w / 2 + 0.3, y0 + h - 1.0, 0]} rotation-x={Math.PI / 2} material={mats.pipeGrey} castShadow><cylinderGeometry args={[0.28, 0.28, d - 1, 14]} /></mesh>
      <mesh position={[w / 2 + 0.3, y0 + 2.2, 0]} rotation-x={Math.PI / 2} material={mats.pipeGrey} castShadow><cylinderGeometry args={[0.4, 0.4, d - 1, 14]} /></mesh>
    </group>
  );
};

export default {};

// ---------------------------------------------------------------------------------------------------------------
// an Indian domestic LPG cylinder (14.2 kg, red), in metres: welded body of two drawn halves with its seam band, foot
// ring with drain cut-outs, a shroud collar with two hand-holes, the valve pad, the brass self-closing valve with its
// spindle, the dust cap on its chain, painted test-date panel on the shroud, the stencilled band
export const LpgCylinder: React.FC<{ at?: V3; rot?: number; s?: number }> = ({ at = [0, 0, 0], rot = 0, s = 1 }) => {
  const m = useMemo(() => ({
    red: finish(new THREE.MeshStandardMaterial({ color: "#c8231c", roughness: 0.32, metalness: 0.3, map: paintedIron("#c8231c", "lpg"), side: THREE.DoubleSide }), "paint"),
    redDark: finish(new THREE.MeshStandardMaterial({ color: "#8e1612", roughness: 0.5, metalness: 0.3 }), "paint"),
    brass: finish(new THREE.MeshStandardMaterial({ color: "#c79a3c", roughness: 0.28, metalness: 0.95 }), "metal"),
    black: new THREE.MeshStandardMaterial({ color: "#1d1d1f", roughness: 0.6 }),
    steel: finish(new THREE.MeshStandardMaterial({ color: "#8f9396", roughness: 0.4, metalness: 0.85 }), "metal"),
    rubber: new THREE.MeshStandardMaterial({ color: "#2a2a2c", roughness: 0.85 }),
  }), []);
  // the body: two drawn halves, a smooth torispherical dome at each end (sampled finely so it never facets)
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const R = 0.155, y0 = 0.075, y1 = 0.595, k = 0.09;
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * (Math.PI / 2); pts.push(new THREE.Vector2(R * Math.sin(a), y0 + k - k * Math.sin(a + Math.PI / 2) * 1)); }
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * (Math.PI / 2); pts.push(new THREE.Vector2(R * Math.cos(a), y1 - k + k * Math.sin(a))); }
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  // a band with openings: full rings above and below, arcs between them leaving `gaps` (centre angles) open
  const band = (r0: number, r1: number, h: number, gaps: number[], gw: number) => {
    const out: THREE.CylinderGeometry[] = [];
    const sorted = [...gaps].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i]! + gw / 2, b = (sorted[(i + 1) % sorted.length]! - gw / 2 + (i + 1 === sorted.length ? TAU : 0));
      out.push(new THREE.CylinderGeometry(r1, r0, h, 48, 1, true, a, b - a));
    }
    return out;
  };
  const shroudArcs = useMemo(() => band(0.1, 0.098, 0.04, [Math.PI / 2, -Math.PI / 2], 0.75), []);
  const footArcs = useMemo(() => band(0.145, 0.142, 0.035, [0, Math.PI / 2, Math.PI, -Math.PI / 2], 0.32), []);
  return (
    <group position={at} rotation-y={rot} scale={s}>
      <mesh geometry={body} material={m.red} castShadow receiveShadow />
      {/* the circumferential weld of the two halves, and the welds of foot ring and collar */}
      <mesh position={[0, 0.335, 0]} rotation-x={Math.PI / 2} material={m.redDark}><torusGeometry args={[0.1555, 0.005, 8, 96]} /></mesh>
      <mesh position={[0, 0.088, 0]} rotation-x={Math.PI / 2} material={m.redDark}><torusGeometry args={[0.132, 0.006, 8, 80]} /></mesh>
      <mesh position={[0, 0.583, 0]} rotation-x={Math.PI / 2} material={m.redDark}><torusGeometry args={[0.096, 0.006, 8, 72]} /></mesh>
      {/* foot ring: a lower band, four drain cut-outs, an upper band, rolled bottom edge */}
      <mesh position={[0, 0.0175, 0]} material={m.red} castShadow><cylinderGeometry args={[0.142, 0.145, 0.035, 64, 1, true]} /></mesh>
      {footArcs.map((g, i) => <mesh key={i} geometry={g} position={[0, 0.0525, 0]} material={m.red} castShadow />)}
      <mesh position={[0, 0.08, 0]} material={m.red}><cylinderGeometry args={[0.135, 0.142, 0.02, 64, 1, true]} /></mesh>
      <mesh position={[0, 0.002, 0]} rotation-x={Math.PI / 2} material={m.red}><torusGeometry args={[0.145, 0.004, 6, 64]} /></mesh>
      {/* the shroud collar: lower band, two hand-holes, upper band with its rolled rim */}
      <mesh position={[0, 0.605, 0]} material={m.red} castShadow><cylinderGeometry args={[0.1, 0.096, 0.04, 56, 1, true]} /></mesh>
      {shroudArcs.map((g, i) => <mesh key={i} geometry={g} position={[0, 0.645, 0]} material={m.red} castShadow />)}
      <mesh position={[0, 0.68, 0]} material={m.red} castShadow><cylinderGeometry args={[0.102, 0.1, 0.03, 56, 1, true]} /></mesh>
      <mesh position={[0, 0.695, 0]} rotation-x={Math.PI / 2} material={m.red}><torusGeometry args={[0.102, 0.006, 8, 56]} /></mesh>
      {/* valve pad, brass self-closing valve: hex, body, outlet with its landing ring, spindle with rubber O-ring */}
      <mesh position={[0, 0.6, 0]} material={m.steel}><cylinderGeometry args={[0.032, 0.038, 0.016, 28]} /></mesh>
      <mesh position={[0, 0.615, 0]} material={m.brass}><cylinderGeometry args={[0.022, 0.022, 0.014, 6]} /></mesh>
      <mesh position={[0, 0.638, 0]} material={m.brass} castShadow><cylinderGeometry args={[0.016, 0.019, 0.032, 24]} /></mesh>
      <mesh position={[0, 0.657, 0]} material={m.brass}><cylinderGeometry args={[0.021, 0.021, 0.006, 28]} /></mesh>
      <mesh position={[0, 0.662, 0]} rotation-x={Math.PI / 2} material={m.rubber}><torusGeometry args={[0.011, 0.0025, 6, 20]} /></mesh>
      <mesh position={[0, 0.664, 0]} material={m.steel}><cylinderGeometry args={[0.006, 0.006, 0.008, 12]} /></mesh>
      {/* dust cap hanging on its chain */}
      <mesh position={[0.045, 0.632, 0.01]} material={m.black}><cylinderGeometry args={[0.018, 0.018, 0.02, 20]} /></mesh>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.016 + i * 0.008, 0.645 - i * 0.003, 0.004]} rotation-y={i % 2 ? Math.PI / 2 : 0} material={m.steel}><torusGeometry args={[0.004, 0.0012, 4, 8]} /></mesh>)}
    </group>
  );
};
