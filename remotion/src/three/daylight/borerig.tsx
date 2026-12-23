// A truck-mounted borewell rig with its compressor truck (first made for v-20261224-72), in metres, the way they work in
// Indian village fields: a painted 10-wheel lorry (nose to +x) carrying a folding lattice mast pivoted at its rear, raised
// by two hydraulic cylinders over the hole behind the truck; a rotary head (top drive) riding two guide rails on the mast,
// pulled by a feed cylinder through a 2:1 chain; the drill pipe from the head down through the foot clamp and the casing
// pipe at the hole mouth; a side rack of spare 6 m drill pipes; four outrigger jacks on pads; the operator's platform
// with its handrail and the control panel of levers and gauges; the hydraulic tank, deck power pack, diesel tank and
// exhaust stack; and beside it a second lorry with a screw air compressor in a louvred canopy, its air hose running over
// the ground to the rig, up the mast and down a gooseneck to the head's swivel. With `cutaway` the ground below the hole
// is drawn in section (the back half of a soil block), showing the casing, the pipe string and the hammer at the bottom.
// Modelled from Commons photographs of water-well rigs in India and the DTH drilling article (sizes are typical, not one
// maker's). Pure functions of their props and the frame; no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random, useCurrentFrame } from "remotion";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { paintedIron, strataMap, dirtMap } from "./materials";
import { bevelBoxGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** the rig's key numbers (metres, in the rig's own frame: ground y = 0, truck centreline z = 0, nose to +x) */
export const RIG = {
  /** the mast pivot on the truck's rear bolsters, and how far behind it the mast's guide face stands */
  pivot: [-4.6, 2.6] as [number, number],
  /** mast chords' local x (rear and front faces), its half-width (z), its local length from the foot to the crown */
  mastX: [-0.62, -1.08] as [number, number], mastZ: 0.3, mastFoot: -2.5, mastTop: 8.6,
  /** the drill-pipe axis in the mast's local x; the rotary head's travel (world y of the spindle, raised mast) */
  pipeLX: -1.45, headLow: 1.3, headHigh: 9.6,
  /** the hole on the ground (world x, z) when the mast is up; the drill pipe, casing and hole radii */
  hole: [-6.05, 0] as [number, number], pipeR: 0.057, casingR: 0.095, holeR: 0.083,
  /** where the compressor truck stands beside the rig by default */
  compressorAt: [1.0, 0, -3.7] as V3,
};
/** world y of the rotary head's spindle for `headY` 0..1 (mast raised) */
export const rigHeadWorldY = (headY: number) => RIG.headLow + (RIG.headHigh - RIG.headLow) * clamp01(headY);
/** the hole mouth (rig frame), where the cuttings and the water come out */
export const rigHole = (): V3 => [RIG.hole[0], 0, RIG.hole[1]];

// ---- textures -----------------------------------------------------------------------------------------------------

const _tex = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], srgb = true) {
  const k = `${key}|${repeat.join("x")}`;
  const hit = _tex.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  _tex.set(k, t);
  return t;
}
/** steel chequer plate: raised diagonal lozenges on a dull galvanised ground, scuffed where boots go */
const chequerTex = () => canvasTex("chq", 512, 512, (g) => {
  g.fillStyle = "#8b8e8f"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    g.save(); g.translate(x * 32 + 16, y * 32 + 16); g.rotate(((x + y) % 2 ? 1 : -1) * 0.785);
    g.fillStyle = "#a9acad"; g.fillRect(-11, -3, 22, 6); g.fillStyle = "rgba(30,30,30,0.35)"; g.fillRect(-11, 2, 22, 2);
    g.restore();
  }
  for (let i = 0; i < 40; i++) { const x = random(`cq${i}`) * 512, y = random(`cr${i}`) * 512, r = 20 + random(`cs${i}`) * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`ct${i}`) > 0.5 ? "rgba(110,80,50,0.3)" : "rgba(40,40,40,0.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}, [3, 3]);
/** black and yellow hazard stripes (bumpers, the rear under-run bar) */
const hazardTex = () => canvasTex("hz", 512, 64, (g) => {
  g.fillStyle = "#f0bf14"; g.fillRect(0, 0, 512, 64); g.fillStyle = "#1c1c1c";
  for (let x = -64; x < 576; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, 64); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(90,70,40,0.35)"; g.fillRect(random(`hz${i}`) * 512, random(`hy${i}`) * 64, 3, 2); }
});
/** the painted band along an Indian lorry's cab: red and yellow borders, a row of flowers and diamonds on white (no words) */
const bandTex = (seed: string, a: string, b: string) => canvasTex(`band${seed}`, 1024, 128, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 1024, 128);
  g.fillStyle = a; g.fillRect(0, 0, 1024, 18); g.fillRect(0, 110, 1024, 18);
  g.fillStyle = b; g.fillRect(0, 18, 1024, 7); g.fillRect(0, 103, 1024, 7);
  for (let i = 0; i < 16; i++) {
    const x = i * 64 + 32;
    g.fillStyle = i % 2 ? a : "#2f7a3a"; g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 22, 64); g.lineTo(x, 94); g.lineTo(x - 22, 64); g.closePath(); g.fill();
    g.fillStyle = b; for (let p = 0; p < 6; p++) { const an = (p / 6) * TAU; g.beginPath(); g.arc(x + Math.cos(an) * 8, 64 + Math.sin(an) * 8, 5, 0, TAU); g.fill(); }
    g.fillStyle = "#1b1b1b"; g.beginPath(); g.arc(x, 64, 4, 0, TAU); g.fill();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = "rgba(120,95,60,0.18)"; g.fillRect(random(`bd${seed}${i}`) * 1024, random(`be${seed}${i}`) * 128, 2 + random(`bf${i}`) * 6, 2); }
});
/** a pressure gauge's face: white dial, black ticks, red zone, a needle at `at` (0..1) */
const gaugeTex = (at: number) => canvasTex(`gauge${at}`, 128, 128, (g) => {
  g.fillStyle = "#1d1d1d"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#f3f1ea"; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill();
  g.strokeStyle = "#c2281e"; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 46, 0.25 * Math.PI, 0.75 * Math.PI - 0.0, false); g.stroke();
  g.strokeStyle = "#111"; g.lineWidth = 2;
  for (let i = 0; i <= 20; i++) { const an = 0.75 * Math.PI + (i / 20) * 1.5 * Math.PI; const r0 = i % 5 ? 44 : 38; g.beginPath(); g.moveTo(64 + Math.cos(an) * r0, 64 + Math.sin(an) * r0); g.lineTo(64 + Math.cos(an) * 52, 64 + Math.sin(an) * 52); g.stroke(); }
  const an = 0.75 * Math.PI + at * 1.5 * Math.PI;
  g.strokeStyle = "#111"; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(an) * 46, 64 + Math.sin(an) * 46); g.stroke();
  g.fillStyle = "#111"; g.beginPath(); g.arc(64, 64, 6, 0, TAU); g.fill();
});
/** grime streaks and dust on the compressor canopy's cream paint */
const canopyTex = () => canvasTex("canopy", 1024, 1024, (g) => {
  g.fillStyle = "#e6dfcb"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) { const x = random(`cn${i}`) * 1024, y = random(`co${i}`) * 1024, r = 60 + random(`cp${i}`) * 200; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(90,80,60,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 80; i++) { const x = random(`cs${i}`) * 1024, y = random(`ct${i}`) * 900, l = 60 + random(`cu${i}`) * 260; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(70,60,45,0.28)"); gr.addColorStop(1, "rgba(70,60,45,0)"); g.fillStyle = gr; g.fillRect(x, y, 2 + random(`cv${i}`) * 5, l); }
  // a dust line along the bottom, where field dust settles
  const gr = g.createLinearGradient(0, 1024, 0, 760); gr.addColorStop(0, "rgba(140,110,75,0.55)"); gr.addColorStop(1, "rgba(140,110,75,0)"); g.fillStyle = gr; g.fillRect(0, 760, 1024, 264);
}, [0.25, 0.4]);
/** a radiator or fan guard: black mesh on a dark grey frame */
const meshTex = () => canvasTex("mesh", 256, 256, (g) => {
  g.fillStyle = "#151515"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#6c6f72"; g.lineWidth = 3;
  for (let x = 0; x <= 256; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(256, x); g.stroke(); }
}, [4, 4]);
/** a fan guard: a steel wire grid on nothing (alpha-tested), so the fan shows through */
const guardTex = () => canvasTex("guard", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#8a8d90"; g.lineWidth = 4;
  for (let x = 0; x <= 256; x += 21) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(256, x); g.stroke(); }
}, [3, 3]);
/** field mud splashed on the lower body, chassis and mudguards (transparent decal) */
const splatTex = () => canvasTex("splat", 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  for (let i = 0; i < 320; i++) { const x = random(`ms${i}`) * 1024, y = 256 - Math.pow(random(`mt${i}`), 2.6) * 256, r = 3 + random(`mr${i}`) * 24; g.fillStyle = `rgba(${120 + Math.floor(random(`mc${i}`) * 30)},95,65,${0.35 + random(`mo${i}`) * 0.5})`; g.beginPath(); g.ellipse(x, y, r, r * 0.6, random(`ma${i}`) * 3, 0, TAU); g.fill(); }
});

// ---- materials ----------------------------------------------------------------------------------------------------

function paint(color: string, seed: string, rough = 0.5) {
  const t = paintedIron(color, seed);
  return finish(new THREE.MeshStandardMaterial({ map: t, roughness: rough, metalness: 0.25 }), "paint");
}
let _m: ReturnType<typeof mats> | null = null;
function mats() {
  const pipeSteel = finish(new THREE.MeshStandardMaterial({ color: "#4a4c4e", roughness: 0.5, metalness: 0.85 }), "metal");
  return {
    cabBlue: paint("#1f5ca3", "rcab", 0.38),
    cabRed: paint("#b8321f", "ccab", 0.38),
    mast: paint("#e2861b", "mast", 0.5),
    mastDark: paint("#b4650f", "mastd", 0.55),
    rig: paint("#2c5f8e", "rigd", 0.5),
    chassis: finish(new THREE.MeshStandardMaterial({ color: "#1f2022", roughness: 0.65, metalness: 0.4 }), "metal"),
    grey: paint("#55595c", "grey", 0.55),
    canopy: finish(new THREE.MeshStandardMaterial({ map: canopyTex(), roughness: 0.55, metalness: 0.2 }), "paint"),
    louvre: finish(new THREE.MeshStandardMaterial({ color: "#3b3e40", roughness: 0.6, metalness: 0.4 }), "metal"),
    chequer: finish(new THREE.MeshStandardMaterial({ map: chequerTex(), roughness: 0.55, metalness: 0.7 }), "metal"),
    pipe: pipeSteel,
    joint: finish(new THREE.MeshStandardMaterial({ color: "#6f6458", roughness: 0.4, metalness: 0.9 }), "metal"),
    steel: finish(new THREE.MeshStandardMaterial({ color: "#8c9196", roughness: 0.35, metalness: 0.9 }), "metal"),
    rust: finish(new THREE.MeshStandardMaterial({ color: "#6e4127", roughness: 0.85, metalness: 0.4 }), "metal"),
    chrome: finish(new THREE.MeshStandardMaterial({ color: "#dfe2e5", roughness: 0.12, metalness: 1 }), "chrome"),
    tyre: finish(new THREE.MeshStandardMaterial({ color: "#222224", roughness: 0.9 }), "rubber"),
    tread: finish(new THREE.MeshStandardMaterial({ color: "#2b2b2d", roughness: 0.92 }), "rubber"),
    hose: finish(new THREE.MeshStandardMaterial({ color: "#1d1c1c", roughness: 0.75 }), "rubber"),
    airHose: finish(new THREE.MeshStandardMaterial({ color: "#7a1f18", roughness: 0.7 }), "rubber"),
    rubberPad: finish(new THREE.MeshStandardMaterial({ color: "#2a2a2a", roughness: 0.95 }), "rubber"),
    wheel: paint("#d8d4c8", "whl", 0.45),
    wheelRed: paint("#9e2b1d", "whr", 0.45),
    glass: new THREE.MeshPhysicalMaterial({ color: "#9cb4c2", roughness: 0.04, metalness: 0.85, clearcoat: 1, clearcoatRoughness: 0.03 }),
    stepYellow: paint("#e9b21c", "stp", 0.45),
    cream: paint("#ece6d4", "crm", 0.4),
    screenLcd: new THREE.MeshStandardMaterial({ color: "#0d3a3a", emissive: "#2fd0c0", emissiveIntensity: 0.7, roughness: 0.2 }),
    green: finish(new THREE.MeshStandardMaterial({ color: "#2f9a3f", roughness: 0.4 }), "plastic"),
    capYellow: finish(new THREE.MeshStandardMaterial({ color: "#f2c21a", roughness: 0.5 }), "plastic"),
    lamp: new THREE.MeshStandardMaterial({ color: "#fff6dc", emissive: "#ffeec0", emissiveIntensity: 0.5, roughness: 0.1 }),
    redLens: new THREE.MeshStandardMaterial({ color: "#c0221a", emissive: "#5a0805", emissiveIntensity: 0.6, roughness: 0.2 }),
    amber: new THREE.MeshStandardMaterial({ color: "#f09a1c", emissive: "#5a3200", emissiveIntensity: 0.5, roughness: 0.2 }),
    black: finish(new THREE.MeshStandardMaterial({ color: "#151516", roughness: 0.7, metalness: 0.2 }), "plastic"),
    seat: new THREE.MeshStandardMaterial({ color: "#5b3a26", roughness: 0.8 }),
    lever: finish(new THREE.MeshStandardMaterial({ color: "#c42a1e", roughness: 0.4 }), "plastic"),
    knob: finish(new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.35 }), "plastic"),
    hazard: new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: 0.55 }),
    bandBlue: new THREE.MeshStandardMaterial({ map: bandTex("b", "#c62a1e", "#f0b414"), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }),
    bandRed: new THREE.MeshStandardMaterial({ map: bandTex("r", "#1e4f99", "#f0b414"), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }),
    mesh: new THREE.MeshStandardMaterial({ map: meshTex(), roughness: 0.7, metalness: 0.4 }),
    guard: new THREE.MeshStandardMaterial({ map: guardTex(), alphaTest: 0.5, transparent: false, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide }),
    splat: new THREE.MeshStandardMaterial({ map: splatTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 }),
    label: new THREE.MeshStandardMaterial({ color: "#f2c21a", roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }),
    gauges: [0.35, 0.6, 0.2, 0.75].map((a) => new THREE.MeshStandardMaterial({ map: gaugeTex(a), roughness: 0.25 })),
    soil: new THREE.MeshStandardMaterial({ map: strataMap(3), roughness: 0.95, side: THREE.DoubleSide }),
    holeWall: new THREE.MeshStandardMaterial({ color: "#3d3631", roughness: 0.95, side: THREE.DoubleSide }),
    dirt: new THREE.MeshStandardMaterial({ map: dirtMap([2, 2]), roughness: 0.95 }),
    cuttings: finish(new THREE.MeshStandardMaterial({ color: "#9a958c", roughness: 0.95, flatShading: true }), "clay"),
    cutEdge: new THREE.MeshStandardMaterial({ color: "#d23a2a", roughness: 0.5, side: THREE.DoubleSide }),
    casing: finish(new THREE.MeshStandardMaterial({ color: "#6b5a48", roughness: 0.6, metalness: 0.7, side: THREE.DoubleSide }), "metal"),
    carbide: finish(new THREE.MeshStandardMaterial({ color: "#c8ccd0", roughness: 0.25, metalness: 1 }), "metal"),
  };
}
const useM = () => useMemo(() => (_m ??= mats()), []);

// ---- small helpers ------------------------------------------------------------------------------------------------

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
const UP = new THREE.Vector3(0, 1, 0);
/** a unit (1 tall, along y) piece stretched from a to b, `t` thick */
function span(a: V3, b: V3, t: number | [number, number]): M4 {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const [tx, tz] = typeof t === "number" ? [t, t] : t;
  return new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), q, new THREE.Vector3(tx, len, tz));
}
/** a round bar from a to b */
const Bar: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number }> = ({ a, b, r, material, seg = 12 }) => {
  const mm = span(a, b, 1);
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  mm.decompose(p, q, s);
  return <mesh position={p} quaternion={q} material={material} castShadow><cylinderGeometry args={[r, r, s.y, seg]} /></mesh>;
};
/** a hydraulic cylinder from its base a to its rod eye b: painted barrel of `barrel` metres, chrome rod for the rest */
const Ram: React.FC<{ a: V3; b: V3; r: number; barrel: number; paintM: THREE.Material; rodM: THREE.Material }> = ({ a, b, r, barrel, paintM, rodM }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va); const L = dir.length(); dir.normalize();
  const bl = Math.min(barrel, L - 0.05);
  const e: V3 = va.clone().addScaledVector(dir, bl).toArray() as V3;
  const g: V3 = va.clone().addScaledVector(dir, bl - 0.08).toArray() as V3;
  return (
    <group>
      <Bar a={a} b={e} r={r} material={paintM} seg={16} />
      <Bar a={g} b={e} r={r * 1.12} material={paintM} seg={16} />
      <Bar a={e} b={b} r={r * 0.55} material={rodM} seg={12} />
      <mesh position={a} rotation-x={Math.PI / 2} material={paintM}><cylinderGeometry args={[r * 0.9, r * 0.9, r * 2.4, 12]} /></mesh>
      <mesh position={b} rotation-x={Math.PI / 2} material={paintM}><cylinderGeometry args={[r * 0.75, r * 0.75, r * 2.2, 12]} /></mesh>
    </group>
  );
};
/** a flexible hose along a smooth curve through `pts` */
const Hose: React.FC<{ pts: V3[]; r: number; material: THREE.Material; seg?: number }> = ({ pts, r, material, seg = 48 }) => {
  const key = pts.map((p) => p.map((v) => v.toFixed(3)).join(",")).join(";");
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), seg, r, 8, false), [key, r, seg]);
  return <mesh geometry={geo} material={material} castShadow />;
};
const BBox: React.FC<{ s: V3; p: V3; m: THREE.Material; r?: number; rot?: V3; shadow?: boolean }> = ({ s, p, m, r, rot, shadow = true }) => {
  const geo = useMemo(() => bevelBoxGeometry(s, r), [s[0], s[1], s[2], r]);
  return <mesh geometry={geo} position={p} rotation={rot ?? [0, 0, 0]} material={m} castShadow={shadow} receiveShadow />;
};

/** a lathe from a (radius, height) profile, turned round y */
function lathe(pts: [number, number][], seg = 40) { return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); }

// ---- the lorry: cab, chassis, wheels ------------------------------------------------------------------------------

const WR = 0.52;            // tyre radius (10.00-20)
const _geo: Record<string, THREE.BufferGeometry> = {};
const geo = (k: string, make: () => THREE.BufferGeometry) => (_geo[k] ??= make());
function cabGeometry() {
  return geo("cab", () => {
    const s = new THREE.Shape();
    s.moveTo(3.0, 1.15); s.lineTo(4.12, 1.15); s.lineTo(4.12, 0.98); s.lineTo(5.0, 0.98); s.lineTo(5.06, 1.78);
    s.lineTo(4.9, 2.82); s.quadraticCurveTo(4.8, 3.1, 4.4, 3.1); s.lineTo(3.45, 3.1); s.quadraticCurveTo(3.0, 3.08, 3.0, 2.6); s.lineTo(3.0, 1.15);
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.1, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 14 });
    g.translate(0, 0, -1.05);
    return g;
  });
}
/** the wheel arch over the front tyre: a half ring extruded across */
function archGeometry() {
  return geo("arch", () => {
    const s = new THREE.Shape();
    s.absarc(0, 0, WR + 0.12, 0, Math.PI, false); s.absarc(0, 0, WR + 0.05, Math.PI, 0, true);
    return new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -0.17);
  });
}
const tyreGeo = () => geo("tyre", () => lathe([[0.29, -0.135], [0.4, -0.142], [0.47, -0.138], [0.505, -0.12], [WR, -0.085], [WR, 0.085], [0.505, 0.12], [0.47, 0.138], [0.4, 0.142], [0.29, 0.135], [0.29, -0.135]], 44));
const discGeo = () => geo("disc", () => lathe([[0.001, 0.05], [0.1, 0.05], [0.13, 0.035], [0.2, 0.01], [0.27, -0.03], [0.29, -0.06], [0.295, -0.13], [0.285, -0.13], [0.27, -0.05], [0.2, 0.0], [0.13, 0.02], [0.001, 0.03]], 36));

/** one wheel position: tyre (or dual pair), steel disc with hand holes, hub, nuts; axle along z, `side` ±1 outward */
const Wheel: React.FC<{ at: V3; side: 1 | -1; dual?: boolean; roll: number; disc: THREE.Material }> = ({ at, side, dual = false, roll, disc }) => {
  const M = useM();
  const lugs = useMemo(() => {
    const out: M4[] = [];
    for (let j = 0; j < 30; j++) {
      const a = (j / 30) * TAU + (0);
      for (const k of [-1, 1]) out.push(m4([Math.cos(a) * (WR + 0.012), k * 0.052, Math.sin(a) * (WR + 0.012)], qE(0, -a + (k * 0.18), 0), [0.05, 0.09, 0.07]));
    }
    return out;
  }, []);
  const nuts = useMemo(() => Array.from({ length: 10 }, (_, j) => m4([Math.cos((j / 10) * TAU) * 0.15, 0, Math.sin((j / 10) * TAU) * 0.15])), []);
  const holes = useMemo(() => Array.from({ length: 6 }, (_, j) => m4([Math.cos((j / 6) * TAU + 0.3) * 0.205, 0, Math.sin((j / 6) * TAU + 0.3) * 0.205], qE(0, 0, 0), [1, 1, 1])), []);
  const tyre = (dy: number, k: string) => (
    <group key={k} position={[0, dy, 0]}>
      <mesh geometry={tyreGeo()} material={M.tyre} castShadow receiveShadow />
      <mesh position={[0, 0.142, 0]} rotation-x={Math.PI / 2} material={M.tread}><torusGeometry args={[0.4, 0.008, 4, 40]} /></mesh>
      <Inst mats={lugs} material={M.tread}><boxGeometry args={[1, 1, 1]} /></Inst>
    </group>
  );
  const out = dual ? 0.32 : 0.16;
  return (
    <group position={at} rotation-x={side * Math.PI / 2}>
      <group rotation-y={roll}>
        {dual ? [tyre(0, "o"), tyre(-0.3, "i")] : tyre(0, "o")}
        {/* outer steel disc (dished), its hand holes, the hub and its ten nuts */}
        <mesh geometry={discGeo()} position={[0, 0.1, 0]} material={disc} castShadow />
        <group position={[0, 0.115, 0]}><Inst mats={holes} material={M.black} shadow={false}><cylinderGeometry args={[0.035, 0.035, 0.012, 12]} /></Inst></group>
        <group position={[0, 0.125, 0]}>
          <mesh material={M.steel}><cylinderGeometry args={[0.19, 0.19, 0.03, 24]} /></mesh>
          <mesh position={[0, 0.05, 0]} material={M.lever}><cylinderGeometry args={[0.06, 0.08, 0.06, 16]} /></mesh>
          <Inst mats={nuts} material={M.chrome} shadow={false}><cylinderGeometry args={[0.024, 0.024, 0.07, 6]} /></Inst>
        </group>
      </group>
      {/* the axle stub inward */}
      <mesh position={[0, -out, 0]} material={M.chassis}><cylinderGeometry args={[0.07, 0.07, 0.3, 12]} /></mesh>
    </group>
  );
};

/** the Indian 10-wheel lorry under both machines (nose to +x): ladder frame, a semi-forward cab painted `cab` with its
 * decorated band, chrome grille and round headlamps, bumper with hazard stripes, mirrors, wipers, sun visor, roof lamps,
 * front axle and tandem rear duals, mudguards and flaps, tail lamps, the rear under-run bar, mud on the lower body.
 * `rearTo`: where the frame ends at the back. */
const Lorry: React.FC<{ cab: THREE.Material; band: THREE.Material; disc: THREE.Material; roll?: number; rearTo?: number }> = ({ cab, band, disc, roll = 0, rearTo = -5.0 }) => {
  const M = useM();
  const len = 4.75 - rearTo;
  const mid = (4.75 + rearTo) / 2;
  const tassel = useMemo(() => Array.from({ length: 7 }, (_, j) => m4([5.2, 0.62 - random(`ts${j}`) * 0.05, -0.15 + j * 0.05], qE(0, 0, 0.1 * (random(`tr${j}`) - 0.5)), [1, 0.9 + random(`tl${j}`) * 0.3, 1])), []);
  const slats = useMemo(() => Array.from({ length: 6 }, (_, j) => m4([5.18, 1.18 + j * 0.085, 0])), []);
  return (
    <group>
      {/* frame rails, cross members */}
      {[-0.45, 0.45].map((z) => <BBox key={z} s={[len, 0.26, 0.09]} p={[mid, 0.97, z]} m={M.chassis} r={0.02} />)}
      {[-4.6, -3.5, -2.2, -0.6, 1.2, 2.8].filter((x) => x > rearTo).map((x) => <mesh key={`cm${x}`} position={[x, 0.97, 0]} material={M.chassis}><boxGeometry args={[0.12, 0.2, 0.9]} /></mesh>)}
      {/* front axle, rear axle housings with differentials, leaf springs */}
      <mesh position={[3.5, WR, 0]} rotation-x={Math.PI / 2} material={M.chassis}><cylinderGeometry args={[0.06, 0.06, 1.9, 10]} /></mesh>
      {[-1.6, -2.95].map((x) => (
        <group key={`ax${x}`} position={[x, WR, 0]}>
          <mesh rotation-x={Math.PI / 2} material={M.chassis}><cylinderGeometry args={[0.09, 0.09, 1.9, 12]} /></mesh>
          <mesh material={M.chassis} castShadow><sphereGeometry args={[0.24, 16, 12]} /></mesh>
        </group>
      ))}
      {[3.5, -1.6, -2.95].map((x) => [-0.45, 0.45].map((z) => (
        <group key={`lf${x}${z}`} position={[x, WR + 0.2, z]}>
          {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, k * 0.03, 0]} material={M.steel}><boxGeometry args={[1.3 - k * 0.22, 0.025, 0.08]} /></mesh>)}
        </group>
      )))}
      {/* wheels: singles in front, tandem duals behind */}
      <Wheel at={[3.5, WR, 1.03]} side={1} roll={roll} disc={disc} />
      <Wheel at={[3.5, WR, -1.03]} side={-1} roll={roll} disc={disc} />
      {[-1.6, -2.95].map((x) => [1, -1].map((sd) => <Wheel key={`w${x}${sd}`} at={[x, WR, sd * 1.06]} side={sd as 1 | -1} dual roll={roll} disc={disc} />))}
      {/* rear mudguards over the tandem, rubber mud flaps behind it */}
      {[1, -1].map((sd) => (
        <group key={`mg${sd}`}>
          <BBox s={[2.6, 0.05, 0.62]} p={[-2.27, 1.15, sd * 0.93]} m={M.chassis} r={0.02} />
          <mesh position={[-3.65, 0.72, sd * 0.93]} material={M.rubberPad} castShadow><boxGeometry args={[0.02, 0.6, 0.55]} /></mesh>
          <mesh position={[-0.95, 0.72, sd * 0.93]} material={M.rubberPad} castShadow><boxGeometry args={[0.02, 0.6, 0.55]} /></mesh>
          <mesh position={[-2.27, 1.18, sd * 1.245]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[2.6, 0.1]} /></mesh>
        </group>
      ))}
      {/* rear: under-run bar with hazard stripes, tail lamps */}
      <group position={[rearTo + 0.05, 0.62, 0]}>
        <BBox s={[0.12, 0.14, 2.3]} p={[0, 0, 0]} m={M.chassis} r={0.02} />
        <mesh position={[-0.062, 0, 0]} rotation-y={-Math.PI / 2} material={M.hazard}><planeGeometry args={[2.25, 0.12]} /></mesh>
        {[-0.5, 0.5].map((z) => <mesh key={z} position={[0.06, 0.2, z]} material={M.chassis}><boxGeometry args={[0.06, 0.3, 0.06]} /></mesh>)}
      </group>
      {[1, -1].map((sd) => (
        <group key={`tl${sd}`} position={[rearTo + 0.02, 1.0, sd * 1.0]}>
          <mesh material={M.chassis}><boxGeometry args={[0.06, 0.14, 0.34]} /></mesh>
          <mesh position={[-0.035, 0, -0.08]} material={M.redLens}><boxGeometry args={[0.02, 0.1, 0.13]} /></mesh>
          <mesh position={[-0.035, 0, 0.08]} material={M.amber}><boxGeometry args={[0.02, 0.1, 0.13]} /></mesh>
        </group>
      ))}
      {/* the cab: shell, painted band, door seams and handles, glass, wheel arches, steps */}
      <mesh geometry={cabGeometry()} material={cab} castShadow receiveShadow />
      {[1, -1].map((sd) => (
        <group key={`cs${sd}`}>
          <mesh position={[3.95, 1.86, sd * 1.172]} rotation-y={sd > 0 ? 0 : Math.PI} material={band}><planeGeometry args={[1.9, 0.2]} /></mesh>
          <mesh position={[4.12, 1.22, sd * 1.172]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[2.1, 0.3]} /></mesh>
          {/* door outline seams */}
          {([[3.28, 2.0, 0.028, 1.72], [4.52, 2.0, 0.028, 1.72]] as [number, number, number, number][]).map(([x, y, w, h], j) => <mesh key={`ds${j}`} position={[x, y, sd * 1.172]} material={M.black}><boxGeometry args={[w, h, 0.01]} /></mesh>)}
          <mesh position={[3.9, 1.16, sd * 1.172]} material={M.black}><boxGeometry args={[1.27, 0.028, 0.01]} /></mesh>
          <mesh position={[3.9, 2.86, sd * 1.172]} material={M.black}><boxGeometry args={[1.27, 0.028, 0.01]} /></mesh>
          {/* the door handle in its chrome dish, the lock, the hinges */}
          <mesh position={[3.48, 1.98, sd * 1.178]} material={M.chrome}><boxGeometry args={[0.26, 0.09, 0.012]} /></mesh>
          <BBox s={[0.2, 0.045, 0.05]} p={[3.48, 1.98, sd * 1.2]} m={M.chrome} r={0.015} />
          <mesh position={[3.62, 1.98, sd * 1.19]} rotation-x={Math.PI / 2} material={M.knob}><cylinderGeometry args={[0.018, 0.018, 0.03, 10]} /></mesh>
          {[1.45, 2.55].map((y) => <BBox key={`dh${y}`} s={[0.06, 0.16, 0.04]} p={[4.5, y, sd * 1.19]} m={M.chrome} r={0.012} />)}
          {/* side window and quarter light: glass set in thick black rubber, a rain visor over them */}
          <BBox s={[1.18, 0.74, 0.04]} p={[3.92, 2.45, sd * 1.165]} m={M.black} r={0.03} />
          <mesh position={[3.92, 2.45, sd * 1.187]} material={M.glass}><boxGeometry args={[1.06, 0.62, 0.006]} /></mesh>
          <mesh position={[4.05, 2.45, sd * 1.19]} material={M.black}><boxGeometry args={[0.03, 0.62, 0.008]} /></mesh>
          <BBox s={[1.25, 0.03, 0.12]} p={[3.92, 2.86, sd * 1.22]} rot={[sd * 0.4, 0, 0]} m={M.black} r={0.01} />
          {/* front wheel arch, a step under the door, the grab handle */}
          <mesh geometry={archGeometry()} position={[3.5, WR, sd * 1.03]} material={M.chassis} castShadow />
          <group position={[4.42, 0, sd * 1.1]}>
            {[-0.24, 0.24].map((dx) => <BBox key={dx} s={[0.04, 0.55, 0.05]} p={[dx, 0.72, sd * 0.06]} m={M.stepYellow} r={0.01} />)}
            {[0.5, 0.85].map((y) => <group key={y}><BBox s={[0.5, 0.05, 0.26]} p={[0, y, sd * 0.06]} m={M.stepYellow} r={0.012} /><mesh position={[0, y + 0.027, sd * 0.06]} rotation-x={-Math.PI / 2} material={M.chequer}><planeGeometry args={[0.46, 0.22]} /></mesh></group>)}
          </group>
          <Bar a={[4.88, 1.4, sd * 1.19]} b={[4.86, 2.4, sd * 1.19]} r={0.015} material={M.chrome} />
          {/* mirror on its arm */}
          <Bar a={[4.82, 2.75, sd * 1.15]} b={[4.95, 2.65, sd * 1.5]} r={0.014} material={M.black} />
          <Bar a={[4.82, 2.15, sd * 1.15]} b={[4.95, 2.25, sd * 1.5]} r={0.014} material={M.black} />
          <BBox s={[0.06, 0.42, 0.22]} p={[4.96, 2.45, sd * 1.55]} m={M.black} r={0.02} />
          <mesh position={[4.995, 2.45, sd * 1.55]} material={M.glass}><boxGeometry args={[0.005, 0.36, 0.18]} /></mesh>
        </group>
      ))}
      {/* windscreen (two panes on the raked front), wipers, the sun visor, three roof marker lamps */}
      <mesh position={[5.04, 2.32, 0]} rotation-z={0.152} material={M.black}><boxGeometry args={[0.03, 0.98, 2.2]} /></mesh>
      {[-0.55, 0.55].map((z) => <mesh key={`ws${z}`} position={[5.058, 2.32, z]} rotation-z={0.152} material={M.glass}><boxGeometry args={[0.012, 0.84, 1.0]} /></mesh>)}
      <mesh position={[5.062, 2.32, 0]} rotation-z={0.152} material={M.black}><boxGeometry args={[0.025, 0.9, 0.07]} /></mesh>
      {[-0.5, 0.5].map((z) => <Bar key={`wp${z}`} a={[5.125, 1.88, z - 0.05]} b={[5.05, 2.5, z + 0.22]} r={0.014} material={M.black} />)}
      <BBox s={[0.42, 0.04, 2.3]} p={[5.0, 3.1, 0]} rot={[0, 0, -0.25]} m={cab} r={0.015} />
      {[-0.6, 0, 0.6].map((z) => <mesh key={`rl${z}`} position={[4.7, 3.12, z]} material={M.amber}><boxGeometry args={[0.08, 0.06, 0.14]} /></mesh>)}
      {/* inside: dashboard, steering wheel, seat back */}
      <BBox s={[0.35, 0.3, 2.0]} p={[4.75, 1.75, 0]} m={M.black} r={0.03} />
      <group position={[4.5, 2.05, 0.5]} rotation-z={1.0}>
        <mesh rotation-x={Math.PI / 2} material={M.black}><torusGeometry args={[0.2, 0.02, 8, 24]} /></mesh>
      </group>
      <BBox s={[0.14, 0.7, 1.9]} p={[3.4, 1.85, 0]} m={M.seat} r={0.05} />
      {/* front: grille in its black recess with chrome slats, round headlamps in chrome bezels, indicators */}
      <BBox s={[0.05, 0.72, 2.0]} p={[5.12, 1.38, 0]} m={M.cream} r={0.02} />
      <BBox s={[0.04, 0.6, 1.24]} p={[5.15, 1.4, 0]} m={M.chrome} r={0.015} />
      <mesh position={[5.172, 1.4, 0]} material={M.black}><boxGeometry args={[0.01, 0.52, 1.14]} /></mesh>
      <Inst mats={slats} material={M.chrome}><boxGeometry args={[0.03, 0.035, 1.08]} /></Inst>
      {[-0.82, 0.82].map((z) => (
        <group key={`hl${z}`} position={[5.15, 1.35, z * 1.03]} rotation-z={-Math.PI / 2}>
          <mesh material={M.chrome}><cylinderGeometry args={[0.13, 0.13, 0.04, 24]} /></mesh>
          <mesh position={[0, 0.022, 0]} material={M.lamp}><sphereGeometry args={[0.11, 20, 10, 0, TAU, 0, 0.6]} /></mesh>
          <mesh position={[0, 0.0, Math.sign(z) * 0.22]} material={M.amber}><cylinderGeometry args={[0.05, 0.05, 0.04, 14]} /></mesh>
        </group>
      ))}
      <mesh position={[5.142, 1.7, 0]} material={band} rotation-y={Math.PI / 2}><planeGeometry args={[2.2, 0.14]} /></mesh>
      {/* bumper with hazard stripes, the black nazar tassel hanging from it, tow hooks */}
      <BBox s={[0.2, 0.3, 2.45]} p={[5.12, 0.8, 0]} m={M.chassis} r={0.04} />
      <mesh position={[5.225, 0.8, 0]} rotation-y={Math.PI / 2} material={M.hazard}><planeGeometry args={[2.3, 0.2]} /></mesh>
      <Inst mats={tassel} material={M.black} shadow={false}><cylinderGeometry args={[0.008, 0.004, 0.18, 4]} /></Inst>
      {[-0.6, 0.6].map((z) => <mesh key={`th${z}`} position={[5.25, 0.62, z]} rotation-x={Math.PI / 2} material={M.lever}><torusGeometry args={[0.05, 0.015, 6, 12]} /></mesh>)}
      {/* mud on the chassis rails */}
      {[1, -1].map((sd) => <mesh key={`mr${sd}`} position={[mid, 0.9, sd * 0.497]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[len, 0.25]} /></mesh>)}
    </group>
  );
};

// ---- the compressor truck -----------------------------------------------------------------------------------------

/** a lorry carrying a diesel screw air compressor (about 1000 cfm at 25 bar class, the size borewell rigs use) in a
 * louvred cream canopy: side intake louvres, hinged doors with lock handles, the cooler outlet grille with its fan on
 * top, a lifting eye, the exhaust stack with its rain flap, a gauge panel and the service valve manifold at the rear,
 * a spare hose coiled on the bed and the compressor's own diesel tank. `on` shakes the canopy, flaps the rain cap,
 * spins the fan and blurs the louvres; its outlet is at `COMP_OUT` in the truck's frame. */
export const COMP_OUT: V3 = [-5.1, 1.55, 0.75];
export const CompressorTruck: React.FC<{ at?: V3; rot?: number; on?: boolean; roll?: number; s?: number }> = ({ at = [0, 0, 0], rot = 0, on = true, roll = 0, s = 1 }) => {
  const M = useM();
  const f = useCurrentFrame();
  const shake = on ? 0.006 * Math.sin(f * 2.3) + 0.003 * Math.sin(f * 5.1 + 1) : 0;
  const tilt = on ? 0.0012 * Math.sin(f * 3.7) : 0;
  const flap = on ? 0.35 + 0.28 * Math.abs(Math.sin(f * 1.9)) : 0;
  const fan = on ? f * 0.9 : 0.4;
  const L = 4.4, X0 = -2.75, Y0 = 1.32, H = 2.05, W = 2.25;
  const DOORS = [-1.62, -0.54, 0.54, 1.62];     // canopy length, centre x, floor y, height, width
  const louvres = useMemo(() => {
    const out: M4[] = [];
    for (const sd of [1, -1]) for (const px of DOORS.slice(0, 3)) for (let j = 0; j < 13; j++) out.push(m4([X0 + px, Y0 + 0.45 + j * 0.105, sd * (W / 2 + 0.03)], qE(sd * -0.65, 0, 0), [0.82, 0.025, 0.09]));
    return out;
  }, []);
  const hinges = useMemo(() => {
    const out: M4[] = [];
    for (const sd of [1, -1]) for (const px of DOORS) for (const y of [Y0 + 0.35, Y0 + 1.06, Y0 + 1.8]) out.push(m4([X0 + px - 0.5, y, sd * (W / 2 + 0.025)]));
    return out;
  }, []);
  const blades = useMemo(() => Array.from({ length: 7 }, (_, j) => { const an = (j / 7) * TAU; return m4([Math.cos(an) * 0.42, 0, -Math.sin(an) * 0.42], qE(0, an, 0.4), [0.6, 0.015, 0.2]); }), []);
  const coil = useMemo(() => Array.from({ length: 4 }, (_, j) => m4([0.95, 1.26 + j * 0.075, -0.4], qE(Math.PI / 2, 0, 0), [1, 1, 1])), []);
  return (
    <group position={at} rotation-y={rot} scale={s}>
      <Lorry cab={M.cabRed} band={M.bandRed} disc={M.wheelRed} roll={roll} rearTo={-5.0} />
      {/* the bed: a subframe and chequer floor */}
      <BBox s={[7.6, 0.14, 2.4]} p={[-1.25, 1.18, 0]} m={M.grey} r={0.03} />
      <mesh position={[-1.25, 1.252, 0]} rotation-x={-Math.PI / 2} material={M.chequer}><planeGeometry args={[7.5, 2.3]} /></mesh>
      {/* the compressor's diesel tank (D-section, strapped) and battery box below the bed */}
      <group position={[0.7, 0.72, 1.0]}>
        <mesh rotation-z={Math.PI / 2} material={M.steel} castShadow><cylinderGeometry args={[0.28, 0.28, 1.4, 24]} /></mesh>
        {[-0.45, 0.45].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={M.chassis}><cylinderGeometry args={[0.29, 0.29, 0.05, 24]} /></mesh>)}
        <mesh position={[0.3, 0.3, 0]} material={M.chassis}><cylinderGeometry args={[0.06, 0.06, 0.06, 12]} /></mesh>
      </group>
      <BBox s={[0.6, 0.35, 0.4]} p={[-0.6, 0.78, 1.05]} m={M.chassis} r={0.03} />
      {/* a spare air hose coiled on the bed */}
      <Inst mats={coil} material={M.airHose}><torusGeometry args={[0.42, 0.04, 8, 32]} /></Inst>
      <BBox s={[0.7, 0.5, 0.55]} p={[1.0, 1.5, 0.75]} m={M.mastDark} r={0.04} />
      {/* the canopy, shaking when on */}
      <group position={[0, shake, 0]} rotation-x={tilt}>
        <BBox s={[L + 0.1, 0.16, W + 0.1]} p={[X0, Y0 - 0.02, 0]} m={M.chassis} r={0.03} />
        <BBox s={[L, H, W]} p={[X0, Y0 + H / 2 + 0.06, 0]} m={M.canopy} r={0.07} />
        {/* side louvre panels in recessed dark frames, door seams, hinges and lock handles, a yellow warning label */}
        {[1, -1].map((sd) => (
          <group key={`sp${sd}`}>
            {DOORS.slice(0, 3).map((px) => <mesh key={px} position={[X0 + px, Y0 + 1.08, sd * (W / 2 + 0.004)]} material={M.black}><boxGeometry args={[0.88, 1.45, 0.01]} /></mesh>)}
            {/* door shut lines round each of the four doors, the red band along the foot */}
            {[...DOORS.map((px) => px - 0.535), 2.155].map((x) => <mesh key={`dsm${x}`} position={[X0 + x, Y0 + 1.08, sd * (W / 2 + 0.006)]} material={M.black}><boxGeometry args={[0.025, H - 0.12, 0.012]} /></mesh>)}
            {[0.1, 2.02].map((y) => <mesh key={`dsh${y}`} position={[X0, Y0 + y, sd * (W / 2 + 0.006)]} material={M.black}><boxGeometry args={[L - 0.1, 0.025, 0.012]} /></mesh>)}
            <mesh position={[X0, Y0 + 0.24, sd * (W / 2 + 0.008)]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.lever}><planeGeometry args={[L - 0.1, 0.1]} /></mesh>
            {DOORS.map((px) => <group key={`hd${px}`} position={[X0 + px + 0.38, Y0 + 1.0, sd * (W / 2 + 0.03)]}><BBox s={[0.07, 0.22, 0.03]} p={[0, 0, 0]} m={M.chrome} r={0.01} /><BBox s={[0.04, 0.12, 0.05]} p={[0, -0.03, sd * 0.03]} m={M.knob} r={0.012} /></group>)}
            {/* the fourth door: a service hatch with its yellow warning labels and a sight window */}
            <mesh position={[X0 + DOORS[3]!, Y0 + 1.5, sd * (W / 2 + 0.006)]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.label}><planeGeometry args={[0.42, 0.28]} /></mesh>
            <mesh position={[X0 + DOORS[3]!, Y0 + 1.5, sd * (W / 2 + 0.008)]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.black}><circleGeometry args={[0.08, 3]} /></mesh>
            <mesh position={[X0 + DOORS[3]!, Y0 + 0.9, sd * (W / 2 + 0.006)]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.black}><planeGeometry args={[0.5, 0.36]} /></mesh>
            <mesh position={[X0 + DOORS[3]!, Y0 + 0.9, sd * (W / 2 + 0.01)]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.glass}><planeGeometry args={[0.44, 0.3]} /></mesh>
            {DOORS.slice(0, 3).map((px) => <mesh key={`lb${px}`} position={[X0 + px - 0.3, Y0 + 0.28, sd * (W / 2 + 0.01)]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.label}><planeGeometry args={[0.16, 0.06]} /></mesh>)}
            <mesh position={[X0, Y0 + 0.3, sd * (W / 2 + 0.006)]} rotation-y={sd > 0 ? 0 : Math.PI} material={M.splat}><planeGeometry args={[L, 0.5]} /></mesh>
          </group>
        ))}
        <Inst mats={louvres} material={M.louvre}><primitive object={geo("slat", () => bevelBoxGeometry([1, 1, 1], 0.2))} attach="geometry" /></Inst>
        <Inst mats={hinges} material={M.chrome} shadow={false}><cylinderGeometry args={[0.03, 0.03, 0.16, 10]} /></Inst>
        {/* the roof: cooler outlet grille with the fan under it, a lifting eye in its frame, the exhaust stack and flap */}
        <group position={[X0 + 1.05, Y0 + H + 0.06, 0]}>
          {[-0.9, 0.9].map((z) => <BBox key={`cw${z}`} s={[1.7, 0.28, 0.06]} p={[0, 0.14, z]} m={M.canopy} r={0.02} />)}
          {[-0.82, 0.82].map((x) => <BBox key={`cx${x}`} s={[0.06, 0.28, 1.86]} p={[x, 0.14, 0]} m={M.canopy} r={0.02} />)}
          <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} material={M.black}><planeGeometry args={[1.6, 1.75]} /></mesh>
          <mesh position={[0, 0.27, 0]} rotation-x={-Math.PI / 2} material={M.guard}><planeGeometry args={[1.6, 1.75]} /></mesh>
          <mesh position={[0, 0.06, 0]} rotation-x={Math.PI / 2} material={M.louvre}><torusGeometry args={[0.74, 0.03, 8, 40]} /></mesh>
          <group position={[0, 0.1, 0]} rotation-y={fan}>
            <mesh material={M.steel}><cylinderGeometry args={[0.12, 0.12, 0.08, 16]} /></mesh>
            <Inst mats={blades} material={M.louvre}><boxGeometry args={[1, 1, 1]} /></Inst>
          </group>
        </group>
        <group position={[X0 - 0.3, Y0 + H + 0.06, 0]}>
          {[-0.18, 0.18].map((z) => <BBox key={z} s={[0.3, 0.12, 0.05]} p={[0, 0.06, z]} m={M.grey} r={0.015} />)}
          <mesh position={[0, 0.26, 0]} material={M.steel}><torusGeometry args={[0.12, 0.025, 8, 18]} /></mesh>
        </group>
        <group position={[X0 - 1.6, Y0 + H + 0.06, -0.65]}>
          <mesh position={[0, 0.3, 0]} material={M.rust} castShadow><cylinderGeometry args={[0.07, 0.08, 0.6, 14]} /></mesh>
          <group position={[0.07, 0.6, 0]} rotation-z={flap}><mesh position={[-0.075, 0, 0]} material={M.rust}><cylinderGeometry args={[0.085, 0.085, 0.01, 14]} /></mesh></group>
        </group>
        {/* the rear end: a gauge panel and the service valves with red ball-valve handles */}
        <group position={[X0 - L / 2 - 0.005, Y0 + 1.3, 0.3]}>
          <BBox s={[0.06, 0.7, 1.1]} p={[0, 0, -0.1]} m={M.louvre} r={0.02} />
          <BBox s={[0.12, 0.04, 1.14]} p={[-0.05, 0.37, -0.1]} rot={[0, 0, 0.3]} m={M.louvre} r={0.01} />
          {[-0.45, -0.18, 0.09].map((z, j) => <group key={z} position={[-0.035, 0.14, z]} rotation-z={Math.PI / 2}>
            <mesh material={M.gauges[j]!}><cylinderGeometry args={[0.09, 0.09, 0.01, 24]} /></mesh>
            <mesh material={M.chrome}><torusGeometry args={[0.093, 0.013, 6, 24]} /></mesh>
          </group>)}
          <mesh position={[-0.034, -0.1, -0.3]} rotation-y={-Math.PI / 2} material={M.screenLcd}><planeGeometry args={[0.24, 0.13]} /></mesh>
          {[[-0.05, M.green], [0.07, M.lever], [0.19, M.knob]].map(([z, m], j) => <mesh key={`bt${j}`} position={[-0.04, -0.1, z as number]} rotation-z={Math.PI / 2} material={m as THREE.Material}><cylinderGeometry args={[0.03, 0.03, 0.03, 14]} /></mesh>)}
          <mesh position={[-0.034, -0.27, -0.1]} rotation-y={-Math.PI / 2} material={M.label}><planeGeometry args={[0.5, 0.07]} /></mesh>
        </group>
        {/* the outlet manifold */}
        <group position={[COMP_OUT[0] + 0.1, COMP_OUT[1], 0]}>
          <Bar a={[0, 0, -0.1]} b={[0, 0, 0.75]} r={0.05} material={M.steel} />
          {[0.25, 0.65].map((z) => (
            <group key={z} position={[-0.08, 0, z]}>
              <mesh rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.045, 0.045, 0.16, 12]} /></mesh>
              <mesh position={[-0.05, 0, 0]} material={M.chrome}><sphereGeometry args={[0.055, 14, 10]} /></mesh>
              <mesh position={[-0.05, 0.08, 0.05]} rotation-x={z < 0.5 ? 0.9 : 0} material={M.lever}><boxGeometry args={[0.025, 0.02, 0.2]} /></mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

// ---- the rig ------------------------------------------------------------------------------------------------------

/** turn a point in the mast's own frame into the rig's frame for mast angle θ (0 = up) */
function mastPt(p: V3, th: number): V3 {
  const c = Math.cos(th), s = Math.sin(th);
  return [RIG.pivot[0] + p[0] * c - p[1] * s, RIG.pivot[1] + p[0] * s + p[1] * c, p[2]];
}

/** the DTH hammer and bit at the foot of the pipe string (a plain stand-in; pass `bottom` to draw the real one) */
const HammerStub: React.FC = () => {
  const M = useM();
  const buttons = useMemo(() => {
    const out: M4[] = [];
    for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU; out.push(m4([Math.cos(a) * 0.065, -0.005, Math.sin(a) * 0.065])); }
    for (let j = 0; j < 4; j++) { const a = (j / 4) * TAU + 0.4; out.push(m4([Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03])); }
    return out;
  }, []);
  return (
    <group>
      <mesh position={[0, 0.75, 0]} material={M.steel} castShadow><cylinderGeometry args={[0.068, 0.068, 1.2, 24]} /></mesh>
      <mesh position={[0, 0.1, 0]} material={M.joint}><cylinderGeometry args={[0.08, 0.07, 0.2, 24]} /></mesh>
      <Inst mats={buttons} material={M.carbide} shadow={false}><sphereGeometry args={[0.012, 8, 6]} /></Inst>
    </group>
  );
};

/** the truck-mounted DTH borewell rig (and, with `compressor`, its compressor truck beside it), in metres, nose to +x.
 * `mast` 0..1 raises the mast from lying over the cab to upright over the hole behind the truck; `headY` 0..1 runs the
 * rotary head up the mast; `spin` turns the drill pipe and spindle (radians); `jacks` 0..1 lowers the outriggers to the
 * ground; `cutaway` draws the ground below the hole in section to `depth` metres with the casing, the pipe string and
 * the hammer (`bottom` replaces the stand-in hammer: drawn at the pipe's foot, hanging down to the hole bottom 1.4 m below); `heap` 0..1 the grey cuttings
 * piled round the casing; `compressorOn` runs the compressor; `roll` turns the wheels. The hole is at `rigHole()`. */
export const BoreRig: React.FC<{
  at?: V3; rot?: number; s?: number; mast?: number; spin?: number; headY?: number; jacks?: number; cutaway?: boolean; depth?: number;
  heap?: number; compressor?: boolean; compressorAt?: V3; compressorOn?: boolean; roll?: number; bottom?: React.ReactNode;
}> = ({ at = [0, 0, 0], rot = 0, s = 1, mast = 1, spin = 0, headY = 0.5, jacks = 1, cutaway = false, depth = 9, heap = 0, compressor = true, compressorAt = RIG.compressorAt, compressorOn = true, roll = 0, bottom }) => {
  const M = useM();
  const up = clamp01(mast);
  const th = -(1 - up) * Math.PI / 2;
  const [xr, xf] = RIG.mastX, zr = RIG.mastZ, yb = RIG.mastFoot, yt = RIG.mastTop;
  const hy = rigHeadWorldY(headY) - RIG.pivot[1];          // head spindle, mast-local y
  const yc = 3.1 + (hy - (RIG.headLow - RIG.pivot[1])) / 2;  // the feed cylinder's crosshead (2:1 chain)
  const drilling = up > 0.999;
  // the lattice: four chords, ties and zig-zag braces on both sides and the back
  const lattice = useMemo(() => {
    const out: M4[] = [];
    const n = 13, step = (yt - yb) / n;
    for (let i = 0; i < n; i++) {
      const y0 = yb + i * step, y1 = y0 + step;
      for (const z of [-zr, zr]) out.push(span([i % 2 ? xr : xf, y0, z], [i % 2 ? xf : xr, y1, z], 0.045));
      out.push(span([xr, y0, i % 2 ? -zr : zr], [xr, y1, i % 2 ? zr : -zr], 0.045));
    }
    for (let i = 0; i <= n; i++) {
      const y = yb + i * step;
      for (const z of [-zr, zr]) out.push(span([xr, y, z], [xf, y, z], 0.05));
      out.push(span([xr, y, -zr], [xr, y, zr], 0.05));
      out.push(span([xf, y, -zr], [xf, y, zr], 0.05));
    }
    return out;
  }, []);
  const clamps = useMemo(() => Array.from({ length: 9 }, (_, i) => m4([xr + 0.06, yb + 0.8 + i * 1.15, zr + 0.09], qE(0, 0, 0), [1, 1, 1])), []);
  // the 2:1 feed chain: up from its anchor to the crosshead sheave, over it and down to the head's carriage
  const chain = useMemo(() => {
    const out: M4[] = [];
    const run = (z: number, a: number, b: number) => { for (let y = a, k = 0; y < b; y += 0.07, k++) out.push(m4([-0.85, y, z], qE(0, k % 2 ? Math.PI / 2 : 0, 0), [1, 1, 1])); };
    run(-0.13, -1.8, yc); run(0.13, hy + 0.35, yc);
    return out;
  }, [yc, hy]);
  // spare drill pipes in the side rack (6 m, two rows of four), its cradles
  const rack = useMemo(() => {
    const out: M4[] = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) out.push(m4([-0.65, 1.52 + r * 0.14, -0.74 - c * 0.145 - (r ? 0.07 : 0)], qE(0, 0, Math.PI / 2)));
    return out;
  }, []);
  const rackJoints = useMemo(() => rack.flatMap((mm) => { const p = new THREE.Vector3().setFromMatrixPosition(mm); return [m4([p.x - 2.85, p.y, p.z], qE(0, 0, Math.PI / 2)), m4([p.x + 2.85, p.y, p.z], qE(0, 0, Math.PI / 2))]; }), [rack]);
  const rackCaps = useMemo(() => rack.flatMap((mm) => { const p = new THREE.Vector3().setFromMatrixPosition(mm); return [m4([p.x - 3.04, p.y, p.z], qE(0, 0, Math.PI / 2)), m4([p.x + 3.04, p.y, p.z], qE(0, 0, Math.PI / 2))]; }), [rack]);
  const levers = useMemo(() => Array.from({ length: 6 }, (_, j) => m4([0, 0, -0.3 + j * 0.12], qE(0, 0, -0.25 + 0.1 * Math.sin(j * 1.7)))), []);
  const rail = useMemo(() => {
    const out: M4[] = [];
    for (let j = 0; j < 5; j++) out.push(m4([-4.5 + j * 0.4, 1.82, 2.08]));
    for (let j = 0; j < 2; j++) out.push(m4([-4.5, 1.82, 1.3 + j * 0.39]));
    return out;
  }, []);
  const bolts = useMemo(() => Array.from({ length: 8 }, (_, j) => m4([Math.cos((j / 8) * TAU) * 0.11, 0, Math.sin((j / 8) * TAU) * 0.11])), []);
  const headHousing = useMemo(() => lathe([[0.001, -0.02], [0.13, -0.02], [0.15, 0.0], [0.17, 0.04], [0.3, 0.05], [0.31, 0.08], [0.29, 0.1], [0.29, 0.34], [0.31, 0.36], [0.31, 0.4], [0.2, 0.42], [0.001, 0.42]], 40), []);
  const headRibs = useMemo(() => Array.from({ length: 10 }, (_, j) => { const an = (j / 10) * TAU + 0.31; return m4([RIG.pipeLX + Math.cos(an) * 0.295, 0.22, Math.sin(an) * 0.295], qE(0, -an, 0), [0.03, 0.24, 0.03]); }), []);
  const headBolts = useMemo(() => Array.from({ length: 16 }, (_, j) => m4([Math.cos((j / 16) * TAU) * 0.27, 0, Math.sin((j / 16) * TAU) * 0.27])), []);
  // where things meet the mast (rig frame)
  const ramTop = (z: number) => mastPt([xr, 2.2, z], th);
  const standTop: V3 = [xr + 0.12, yt - 0.15, zr + 0.14];
  const standFoot: V3 = [xr + 0.12, yb + 1.0, zr + 0.14];
  const swivel: V3 = [RIG.pipeLX, hy + 0.72, 0];
  const footW = mastPt(standFoot, th);
  const manifold: V3 = [-4.85, 1.42, 0.85];
  const comp = compressorAt;
  const compOut: V3 = [comp[0] + COMP_OUT[0], comp[1] + COMP_OUT[1], comp[2] + COMP_OUT[2] + 0.1];
  const hole: V3 = [mastPt([RIG.pipeLX, 0, 0], 0)[0], 0, 0];
  const jackY = 0.06 + (1 - clamp01(jacks)) * 0.55;
  const pipeBottom = cutaway ? -depth + 1.4 : -0.6;
  const heapLumps = useMemo(() => Array.from({ length: 60 }, (_, i) => {
    const a = random(`hp${i}`) * TAU, r = 0.15 + Math.sqrt(random(`hq${i}`)) * 0.75, sz = 0.02 + random(`hs${i}`) * 0.05;
    return m4([Math.cos(a) * r, 0.22 * (1 - r / 0.95) + sz * 0.3, Math.sin(a) * r], qE(random(`ha${i}`) * 3, random(`hb${i}`) * 3, 0), [sz, sz * 0.7, sz]);
  }), []);
  const heapGeo = useMemo(() => lathe([[0.001, 0.24], [0.15, 0.23], [0.4, 0.14], [0.75, 0.04], [0.95, 0]], 32), []);
  return (
    <group position={at} rotation-y={rot} scale={s}>
      <Lorry cab={M.cabBlue} band={M.bandBlue} disc={M.wheel} roll={roll} rearTo={-5.0} />
      {/* the rig deck: chequer plate over a painted subframe */}
      <BBox s={[7.7, 0.16, 2.44]} p={[-1.15, 1.18, 0]} m={M.rig} r={0.03} />
      <mesh position={[-1.15, 1.262, 0]} rotation-x={-Math.PI / 2} material={M.chequer}><planeGeometry args={[7.6, 2.34]} /></mesh>
      {/* the mast rest behind the cab (posts, beam, rubber V-pads) */}
      {[-0.55, 0.55].map((z) => <BBox key={`mr${z}`} s={[0.14, 1.95, 0.14]} p={[2.7, 2.25, z]} m={M.rig} r={0.02} />)}
      <BBox s={[0.18, 0.16, 1.3]} p={[2.7, 3.2, 0]} m={M.rig} r={0.02} />
      {[-0.38, 0.38].map((z) => <mesh key={`vp${z}`} position={[2.7, 3.3, z]} rotation-x={z > 0 ? 0.5 : -0.5} material={M.rubberPad}><boxGeometry args={[0.2, 0.05, 0.25]} /></mesh>)}
      {/* the exhaust stack behind the cab: pipe, perforated heat shield, rain cap */}
      <group position={[2.85, 0, 1.0]}>
        <Bar a={[0, 1.0, 0]} b={[0, 3.45, 0]} r={0.055} material={M.rust} />
        <mesh position={[0, 2.6, 0]} material={M.chrome}><cylinderGeometry args={[0.08, 0.08, 0.9, 16, 1, true]} /></mesh>
        <mesh position={[0, 3.46, 0.03]} rotation-x={0.5} material={M.rust}><cylinderGeometry args={[0.07, 0.07, 0.01, 12]} /></mesh>
        {[1.6, 3.1].map((y) => <mesh key={y} position={[0, y, -0.06]} material={M.chassis}><boxGeometry args={[0.04, 0.05, 0.12]} /></mesh>)}
      </group>
      {/* the deck power pack: engine hood with radiator grille, the hydraulic pump, a filter */}
      <group position={[1.65, 1.26, 0.3]}>
        <BBox s={[1.6, 1.05, 1.4]} p={[0, 0.53, 0]} m={M.rig} r={0.06} />
        <mesh position={[0.3, 0.55, 0.705]} material={M.mesh}><boxGeometry args={[0.8, 0.7, 0.01]} /></mesh>
        {[-0.5, 0.0].map((x) => <mesh key={x} position={[x, 0.55, 0.705]} material={M.black}><boxGeometry args={[0.01, 0.9, 0.012]} /></mesh>)}
        <mesh position={[-0.95, 0.4, 0.2]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.16, 0.16, 0.3, 18]} /></mesh>
        <mesh position={[-0.6, 1.15, 0.45]} material={M.lever}><cylinderGeometry args={[0.07, 0.07, 0.2, 14]} /></mesh>
      </group>
      {/* the hydraulic oil tank: filler and breather, sight glass, return filter, hoses to the mast */}
      <group position={[-0.25, 1.26, 0.62]}>
        <BBox s={[1.9, 0.95, 0.9]} p={[0, 0.48, 0]} m={M.rig} r={0.05} />
        <mesh position={[0.5, 1.0, 0]} material={M.chrome}><cylinderGeometry args={[0.07, 0.07, 0.1, 14]} /></mesh>
        <mesh position={[-0.6, 1.02, 0.15]} material={M.steel}><cylinderGeometry args={[0.1, 0.1, 0.16, 16]} /></mesh>
        <mesh position={[0.2, 0.5, 0.455]} material={M.chrome}><boxGeometry args={[0.1, 0.3, 0.01]} /></mesh>
        <mesh position={[0.2, 0.47, 0.462]} material={M.amber}><boxGeometry args={[0.05, 0.18, 0.005]} /></mesh>
        <mesh position={[0.6, 0.5, 0.456]} rotation-y={0} material={M.label}><planeGeometry args={[0.3, 0.2]} /></mesh>
      </group>
      <Hose pts={[[-1.1, 1.6, 0.6], [-2.2, 1.5, 0.45], [-3.6, 1.45, 0.3], mastPt([xr + 0.05, 0.6, -zr - 0.1], th), mastPt([xr + 0.05, 1.6, -zr - 0.12], th)]} r={0.022} material={M.hose} />
      <Hose pts={[[-1.1, 1.55, 0.5], [-2.2, 1.43, 0.36], [-3.6, 1.38, 0.22], mastPt([xr + 0.05, 0.5, -zr - 0.17], th), mastPt([xr + 0.05, 1.6, -zr - 0.19], th)]} r={0.022} material={M.hose} />
      {/* the diesel tank on the chassis side (D-section, two straps) and the toolbox */}
      <group position={[1.4, 0.75, -1.0]}>
        <mesh rotation-z={Math.PI / 2} material={M.steel} castShadow><cylinderGeometry args={[0.3, 0.3, 1.5, 28]} /></mesh>
        {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={M.chassis}><cylinderGeometry args={[0.31, 0.31, 0.05, 28]} /></mesh>)}
        <mesh position={[0.35, 0.31, 0]} material={M.chrome}><cylinderGeometry args={[0.06, 0.06, 0.06, 14]} /></mesh>
      </group>
      <BBox s={[1.1, 0.42, 0.45]} p={[-0.3, 0.83, 1.0]} m={M.mastDark} r={0.03} />
      {/* the spare drill pipes in their side rack: three cradles, eight 6 m pipes with their tool joints */}
      {[-3.2, -0.65, 1.9].map((x) => (
        <group key={`rk${x}`} position={[x, 1.26, -0.95]}>
          <BBox s={[0.1, 0.5, 0.65]} p={[0, 0.25, 0]} m={M.rig} r={0.015} />
          {[-0.36, 0.36].map((z) => <mesh key={z} position={[0, 0.55, z]} material={M.rig}><boxGeometry args={[0.08, 0.6, 0.06]} /></mesh>)}
        </group>
      ))}
      <Inst mats={rack} material={M.pipe}><cylinderGeometry args={[RIG.pipeR, RIG.pipeR, 6, 16]} /></Inst>
      <Inst mats={rackJoints} material={M.steel}><cylinderGeometry args={[0.07, 0.07, 0.3, 18]} /></Inst>
      <Inst mats={rackCaps} material={M.capYellow}><cylinderGeometry args={[0.064, 0.07, 0.08, 18]} /></Inst>
      {/* the outrigger jacks: cross beams, square housings, chrome legs, pads */}
      {[-4.72, 2.45].map((x) => (
        <group key={`jk${x}`}>
          <BBox s={[0.22, 0.2, 2.9]} p={[x, 1.0, 0]} m={M.rig} r={0.02} />
          {[-1.32, 1.32].map((z) => (
            <group key={z} position={[x, 0, z]}>
              <BBox s={[0.2, 0.85, 0.2]} p={[0, 1.0, 0]} m={M.rig} r={0.025} />
              <mesh position={[0, 1.6, 0]} material={M.mastDark}><cylinderGeometry args={[0.08, 0.08, 0.4, 14]} /></mesh>
              <mesh position={[0, 1.83, 0]} material={M.steel}><cylinderGeometry args={[0.03, 0.03, 0.06, 8]} /></mesh>
              <Bar a={[0, 0.62, 0]} b={[0, jackY + 0.08, 0]} r={0.06} material={M.chrome} />
              <mesh position={[0, jackY + 0.06, 0]} material={M.steel}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
              <BBox s={[0.5, 0.06, 0.5]} p={[0, jackY, 0]} m={M.chassis} r={0.015} />
            </group>
          ))}
        </group>
      ))}
      {/* the mast pivot: two bolsters with the pivot pin, and the two raising cylinders */}
      {[-0.42, 0.42].map((z) => <BBox key={`bl${z}`} s={[0.6, 1.45, 0.06]} p={[RIG.pivot[0], 1.95, z]} m={M.rig} r={0.02} />)}
      <mesh position={[RIG.pivot[0], RIG.pivot[1], 0]} rotation-x={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.07, 0.07, 1.0, 14]} /></mesh>
      {[-0.42, 0.42].map((z) => <Ram key={`rr${z}`} a={[-3.0, 1.36, z]} b={ramTop(z)} r={0.09} barrel={1.85} paintM={M.mastDark} rodM={M.chrome} />)}
      {/* the operator's platform at the rear with its handrail and steps, the control panel with levers and gauges */}
      <group>
        <mesh position={[-3.7, 1.27, 1.7]} rotation-x={-Math.PI / 2} material={M.chequer}><planeGeometry args={[1.6, 0.85]} /></mesh>
        <BBox s={[1.65, 0.08, 0.9]} p={[-3.7, 1.22, 1.7]} m={M.rig} r={0.015} />
        <Inst mats={rail} material={M.mast}><cylinderGeometry args={[0.022, 0.022, 1.1, 8]} /></Inst>
        <Bar a={[-4.5, 2.35, 2.08]} b={[-2.9, 2.35, 2.08]} r={0.025} material={M.mast} />
        <Bar a={[-4.5, 1.85, 2.08]} b={[-2.9, 1.85, 2.08]} r={0.02} material={M.mast} />
        <Bar a={[-4.5, 2.35, 1.3]} b={[-4.5, 2.35, 2.08]} r={0.025} material={M.mast} />
        {[0.95, 0.65].map((y, j) => <BBox key={`st${y}`} s={[0.35, 0.035, 0.6]} p={[-2.72 + j * 0.0, y, 1.7]} m={M.chequer} r={0.01} />)}
        {[1.4, 2.0].map((z) => <Bar key={`sr${z}`} a={[-2.72, 0.55, z]} b={[-2.72, 1.2, z]} r={0.02} material={M.rig} />)}
        <group position={[-4.3, 1.26, 1.7]}>
          <BBox s={[0.12, 1.05, 0.12]} p={[0, 0.52, 0]} m={M.rig} r={0.02} />
          <group position={[0, 1.15, 0]} rotation-z={-0.35}>
            <BBox s={[0.7, 0.12, 0.85]} p={[0, 0, 0]} m={M.rig} r={0.03} />
            <group position={[0, 0.07, 0]}>
              <Inst mats={levers} material={M.steel}><cylinderGeometry args={[0.012, 0.012, 0.4, 8]} /></Inst>
            </group>
            {levers.map((mm, j) => { const p = new THREE.Vector3().setFromMatrixPosition(mm); return <mesh key={`kn${j}`} position={[p.x - 0.05, 0.27, p.z]} material={j % 2 ? M.knob : M.lever}><sphereGeometry args={[0.03, 10, 8]} /></mesh>; })}
          </group>
          <group position={[-0.15, 1.75, 0]}>
            <BBox s={[0.08, 0.32, 0.85]} p={[0, 0, 0]} m={M.rig} r={0.02} />
            {[-0.3, -0.1, 0.1, 0.3].map((z, j) => <group key={z} position={[0.045, 0.02, z]} rotation-z={-Math.PI / 2}>
              <mesh material={M.gauges[j]!}><cylinderGeometry args={[0.07, 0.07, 0.01, 24]} /></mesh>
              <mesh material={M.chrome}><torusGeometry args={[0.072, 0.01, 6, 24]} /></mesh>
            </group>)}
          </group>
          <BBox s={[0.02, 0.22, 0.22]} p={[-0.2, 2.06, 0]} m={M.label} r={0.0} shadow={false} />
        </group>
      </group>
      {/* the air: from the compressor over the ground to the rig's manifold, then up to the mast's standpipe */}
      {compressor && (
        <>
          <CompressorTruck at={comp} on={compressorOn} roll={roll} />
          <Hose pts={[compOut, [compOut[0] - 0.3, 0.35, compOut[2] + 0.2], [compOut[0] - 0.5, 0.045, compOut[2] + 0.6], [-4.45, 0.045, -1.75], [-4.95, 0.045, -0.6], [-5.0, 0.3, 0.45], [manifold[0] - 0.12, manifold[1], manifold[2]]]} r={0.04} material={M.airHose} seg={80} />
        </>
      )}
      <group position={manifold}>
        <Bar a={[0, 0, -0.05]} b={[0, 0, 0.3]} r={0.05} material={M.steel} />
        <mesh position={[0, 0.0, 0.15]} material={M.chrome}><sphereGeometry args={[0.06, 14, 10]} /></mesh>
        <mesh position={[0, 0.08, 0.15]} rotation-y={0.8} material={M.lever}><boxGeometry args={[0.2, 0.02, 0.025]} /></mesh>
        <mesh position={[0, -0.1, 0]} material={M.steel}><boxGeometry args={[0.1, 0.08, 0.1]} /></mesh>
      </group>
      <Hose pts={[[manifold[0], manifold[1], manifold[2] + 0.3], [manifold[0] - 0.2, manifold[1] + 0.2, manifold[2] + 0.2], [(manifold[0] + footW[0]) / 2 - 0.3, Math.max(manifold[1], footW[1]) + 0.3, (manifold[2] + footW[2]) / 2], footW]} r={0.04} material={M.airHose} />
      {/* ---- the mast (in its own frame: pivot at the origin, up along +y, its guide face at -x) */}
      <group position={[RIG.pivot[0], RIG.pivot[1], 0]} rotation-z={th}>
        {/* the pivot brackets from the pin back to the mast */}
        {[-zr, zr].map((z) => <BBox key={`pb${z}`} s={[0.75, 0.5, 0.05]} p={[(xr) / 2 - 0.05, 0, z + Math.sign(z) * 0.06]} m={M.mastDark} r={0.02} />)}
        {/* chords */}
        {[xr, xf].map((x) => [-zr, zr].map((z) => <BBox key={`ch${x}${z}`} s={[0.12, yt - yb, 0.12]} p={[x, (yt + yb) / 2, z]} m={M.mast} r={0.015} />))}
        <Inst mats={lattice} material={M.mast}><boxGeometry args={[1, 1, 1]} /></Inst>
        {/* guide rails on the front face */}
        {[-0.2, 0.2].map((z) => <mesh key={`gr${z}`} position={[xf - 0.08, (yt + yb) / 2 + 0.6, z]} material={M.steel}><boxGeometry args={[0.04, yt - yb - 1.6, 0.1]} /></mesh>)}
        {/* crown: top plate, two sheaves, a work lamp */}
        <BBox s={[0.75, 0.16, 0.8]} p={[(xr + xf) / 2, yt + 0.08, 0]} m={M.mastDark} r={0.02} />
        {[-0.13, 0.13].map((z) => <mesh key={`sh${z}`} position={[(xr + xf) / 2, yt + 0.25, z]} rotation-x={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.16, 0.16, 0.05, 20]} /></mesh>)}
        <mesh position={[(xr + xf) / 2, yt + 0.25, 0]} rotation-x={Math.PI / 2} material={M.chassis}><cylinderGeometry args={[0.03, 0.03, 0.4, 8]} /></mesh>
        <group position={[xf - 0.05, yt - 0.1, zr + 0.12]}><mesh material={M.chassis}><boxGeometry args={[0.12, 0.14, 0.18]} /></mesh><mesh position={[-0.065, 0, 0]} material={M.lamp}><boxGeometry args={[0.005, 0.1, 0.14]} /></mesh></group>
        {/* the foot: base plate on its pad, the pipe clamp table with its jaws and their cylinders */}
        <BBox s={[0.8, 0.12, 0.8]} p={[(xr + xf) / 2 - 0.1, yb + 0.06, 0]} m={M.mastDark} r={0.02} />
        <group position={[RIG.pipeLX, yb + 0.55, 0]}>
          <BBox s={[0.6, 0.22, 0.8]} p={[0.12, 0, 0]} m={M.mastDark} r={0.03} />
          {[-1, 1].map((sd) => <group key={`jw${sd}`}>
            <BBox s={[0.12, 0.14, 0.16]} p={[0, 0.17, sd * (RIG.pipeR + 0.08 + (drilling ? 0.03 : 0))]} m={M.steel} r={0.02} />
            <Bar a={[0, 0.17, sd * 0.2]} b={[0, 0.17, sd * 0.45]} r={0.04} material={M.lever} />
          </group>)}
        </group>
        {/* the feed cylinder in the mast's middle, its crosshead and sheave, the 2:1 chain */}
        <mesh position={[-0.85, (-1.8 + 3.0) / 2, 0]} material={M.mastDark}><cylinderGeometry args={[0.085, 0.085, 4.8, 18]} /></mesh>
        <mesh position={[-0.85, 3.0, 0]} material={M.mastDark}><cylinderGeometry args={[0.1, 0.1, 0.12, 18]} /></mesh>
        <mesh position={[-0.85, (3.0 + yc) / 2, 0]} material={M.chrome}><cylinderGeometry args={[0.045, 0.045, yc - 3.0, 12]} /></mesh>
        <group position={[-0.85, yc, 0]}>
          <BBox s={[0.25, 0.12, 0.42]} p={[0, -0.02, 0]} m={M.steel} r={0.02} />
          <mesh position={[0, 0.06, 0]} rotation-z={Math.PI / 2} material={M.steel}><cylinderGeometry args={[0.13, 0.13, 0.06, 20]} /></mesh>
        </group>
        <Inst mats={chain} material={M.chassis} shadow={false}><boxGeometry args={[0.035, 0.08, 0.015]} /></Inst>
        {/* hydraulic hoses down the mast's side, with clamps, and the loop to the head's motors */}
        {[0, 1, 2].map((k) => <mesh key={`hh${k}`} position={[xr + 0.06, (yb + 1 + yt - 0.5) / 2, -zr - 0.1 - k * 0.05]} material={M.hose}><cylinderGeometry args={[0.018, 0.018, yt - yb - 1.5, 8]} /></mesh>)}
        <Inst mats={clamps.map((mm) => mm.clone().setPosition(new THREE.Vector3().setFromMatrixPosition(mm).setZ(-zr - 0.15)))} material={M.steel} shadow={false}><boxGeometry args={[0.06, 0.05, 0.2]} /></Inst>
        <Hose pts={[[xr + 0.06, yt - 0.8, -zr - 0.1], [xr + 0.1, yt - 0.2, -zr - 0.5], [xf - 0.3, Math.max(hy + 1.6, yt - 0.6), -0.55], [RIG.pipeLX + 0.27, hy + 0.58, -0.2]]} r={0.022} material={M.hose} />
        <Hose pts={[[xr + 0.06, yt - 0.9, -zr - 0.2], [xr + 0.1, yt - 0.3, -zr - 0.62], [xf - 0.35, Math.max(hy + 1.5, yt - 0.7), -0.62], [RIG.pipeLX + 0.27, hy + 0.58, 0.14]]} r={0.022} material={M.hose} />
        {/* the air standpipe up the mast, its clamps, the gooseneck hose down to the head's swivel */}
        <mesh position={[standFoot[0], (standFoot[1] + standTop[1]) / 2, standFoot[2]]} material={M.steel}><cylinderGeometry args={[0.04, 0.04, standTop[1] - standFoot[1], 12]} /></mesh>
        <Inst mats={clamps} material={M.steel} shadow={false}><boxGeometry args={[0.1, 0.05, 0.1]} /></Inst>
        <Bar a={standTop} b={[standTop[0], standTop[1] + 0.25, standTop[2]]} r={0.045} material={M.steel} />
        <Hose pts={[[standTop[0], standTop[1] + 0.25, standTop[2]], [standTop[0] - 0.25, standTop[1] + 0.55, standTop[2] + 0.1], [xf - 0.45, standTop[1] + 0.3, 0.42], [RIG.pipeLX - 0.35, Math.max(hy + 2.0, (hy + standTop[1]) / 2 + 0.5), 0.3], [RIG.pipeLX - 0.15, hy + 1.1, 0.1], [swivel[0], swivel[1] + 0.12, 0]]} r={0.04} material={M.airHose} seg={72} />
        {/* the rotary head: carriage on its guide shoes, gearbox, two hydraulic motors, the air swivel, the spindle */}
        <group position={[0, hy, 0]}>
          <BBox s={[0.14, 0.9, 0.62]} p={[xf - 0.17, 0.25, 0]} m={M.mastDark} r={0.02} />
          {[-0.2, 0.2].map((z) => [-0.12, 0.62].map((y) => <BBox key={`gs${z}${y}`} s={[0.08, 0.14, 0.16]} p={[xf - 0.1, y, z]} m={M.rubberPad} r={0.015} />))}
          <BBox s={[0.42, 0.18, 0.26]} p={[xf - 0.32, 0.25, 0]} m={M.mastDark} r={0.02} />
          <BBox s={[0.4, 0.06, 0.32]} p={[-1.0, 0.35, 0]} m={M.steel} r={0.015} />
          {/* the gearbox: a cast round housing (lathe) with flanges, ribs and a bolt ring, the bearing nose below,
              a side cover, a breather and a lifting lug */}
          <mesh geometry={headHousing} position={[RIG.pipeLX, 0, 0]} material={M.mast} castShadow receiveShadow />
          <Inst mats={headRibs} material={M.mast}><boxGeometry args={[1, 1, 1]} /></Inst>
          <group position={[RIG.pipeLX, 0.38, 0]}><Inst mats={headBolts} material={M.chrome} shadow={false}><cylinderGeometry args={[0.014, 0.014, 0.03, 6]} /></Inst></group>
          <group position={[RIG.pipeLX, 0.06, 0]}><Inst mats={headBolts} material={M.chrome} shadow={false}><cylinderGeometry args={[0.014, 0.014, 0.03, 6]} /></Inst></group>
          <BBox s={[0.06, 0.2, 0.26]} p={[RIG.pipeLX - 0.33, 0.24, 0]} m={M.mastDark} r={0.02} />
          {[[-0.06, -0.1], [-0.06, 0.1], [0.06, -0.1], [0.06, 0.1]].map(([dy, dz], j) => <mesh key={`cb${j}`} position={[RIG.pipeLX - 0.365, 0.24 + dy!, dz!]} rotation-z={Math.PI / 2} material={M.chrome}><cylinderGeometry args={[0.012, 0.012, 0.02, 6]} /></mesh>)}
          <mesh position={[RIG.pipeLX - 0.36, 0.24, 0]} rotation-y={-Math.PI / 2} material={M.label}><planeGeometry args={[0.16, 0.1]} /></mesh>
          <mesh position={[RIG.pipeLX + 0.12, 0.46, 0.2]} material={M.knob}><cylinderGeometry args={[0.025, 0.02, 0.06, 10]} /></mesh>
          <mesh position={[RIG.pipeLX - 0.15, 0.44, 0]} rotation-y={Math.PI / 2} material={M.mastDark}><torusGeometry args={[0.05, 0.016, 8, 16, Math.PI]} /></mesh>
          {/* two hydraulic motors on top: mounting flange, body, end cap, their port blocks with hose stubs */}
          {[-0.17, 0.17].map((z) => (
            <group key={`hm${z}`} position={[RIG.pipeLX + 0.08, 0.4, z]}>
              <mesh position={[0, 0.02, 0]} material={M.grey}><cylinderGeometry args={[0.12, 0.12, 0.04, 20]} /></mesh>
              <mesh position={[0, 0.17, 0]} material={M.grey} castShadow><cylinderGeometry args={[0.095, 0.1, 0.26, 20]} /></mesh>
              {[0.1, 0.2].map((y) => <mesh key={y} position={[0, y, 0]} material={M.chassis}><torusGeometry args={[0.099, 0.006, 4, 24]} /></mesh>)}
              <mesh position={[0, 0.32, 0]} material={M.grey}><sphereGeometry args={[0.095, 18, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>
              <BBox s={[0.08, 0.1, 0.12]} p={[0.11, 0.18, 0]} m={M.steel} r={0.015} />
              {[-0.035, 0.035].map((dz) => <mesh key={dz} position={[0.17, 0.18, dz]} rotation-z={Math.PI / 2} material={M.chrome}><cylinderGeometry args={[0.018, 0.018, 0.07, 8]} /></mesh>)}
            </group>
          ))}
          {/* the air swivel on top: its body and the gooseneck elbow the air hose screws onto */}
          <mesh position={[RIG.pipeLX, 0.5, 0]} material={M.steel}><cylinderGeometry args={[0.075, 0.09, 0.14, 18]} /></mesh>
          <mesh position={[RIG.pipeLX, 0.6, 0]} material={M.steel}><cylinderGeometry args={[0.06, 0.06, 0.08, 16]} /></mesh>
          <group rotation-y={spin} position={[RIG.pipeLX, 0, 0]}>
            <mesh position={[0, 0.68, 0]} material={M.chrome}><cylinderGeometry args={[0.05, 0.06, 0.12, 14]} /></mesh>
            <mesh position={[0, -0.04, 0]} material={M.steel}><cylinderGeometry args={[0.16, 0.16, 0.06, 24]} /></mesh>
            <group position={[0, -0.08, 0]}><Inst mats={bolts} material={M.chrome} shadow={false}><cylinderGeometry args={[0.015, 0.015, 0.04, 6]} /></Inst></group>
            <mesh position={[0, -0.18, 0]} material={M.joint}><cylinderGeometry args={[0.075, 0.075, 0.2, 16]} /></mesh>
          </group>
        </group>
        {/* the drill pipe from the spindle down through the clamp and the casing, turning with `spin` */}
        {up > 0.6 && (
          <group position={[RIG.pipeLX, 0, 0]} rotation-y={spin}>
            <mesh position={[0, (hy - 0.28 + (pipeBottom - RIG.pivot[1])) / 2, 0]} material={M.pipe} castShadow>
              <cylinderGeometry args={[RIG.pipeR, RIG.pipeR, Math.max(0.1, hy - 0.28 - (pipeBottom - RIG.pivot[1])), 20]} />
            </mesh>
            <mesh position={[RIG.pipeR - 0.004, (hy - 0.28 + yb + 0.6) / 2, 0]} material={M.lever}><boxGeometry args={[0.012, Math.max(0.1, hy - 0.28 - yb - 0.6), 0.02]} /></mesh>
            {[hy - 0.4, hy - 6.4].filter((y) => y > yb + 0.8).map((y) => <mesh key={y} position={[0, y, 0]} material={M.joint}><cylinderGeometry args={[0.066, 0.066, 0.24, 6]} /></mesh>)}
          </group>
        )}
      </group>
      {/* the casing at the hole mouth, with its collar; the cuttings heaped round it */}
      <group position={hole}>
        {!cutaway && <mesh position={[0, 0.12, 0]} material={M.casing} castShadow><cylinderGeometry args={[RIG.casingR, RIG.casingR, 0.36, 24]} /></mesh>}
        {[-1, 1].map((sd) => <BBox key={`cl${sd}`} s={[0.03, 0.08, 0.06]} p={[0, 0.25, sd * (RIG.casingR + 0.02)]} m={M.rust} r={0.008} />)}
        <mesh position={[0, 0.3, 0]} material={M.rust}><cylinderGeometry args={[RIG.casingR + 0.015, RIG.casingR + 0.015, 0.08, 24, 1, cutaway]} /></mesh>
        {heap > 0.01 && <group scale={[1, clamp01(heap), 1]}>
          <mesh geometry={heapGeo} material={M.cuttings} receiveShadow />
          <Inst mats={heapLumps} material={M.cuttings}><dodecahedronGeometry args={[1, 0]} /></Inst>
        </group>}
      </group>
      {cutaway && <Section depth={depth} pipeBottom={pipeBottom} spin={spin} bottom={bottom} />}
    </group>
  );
};

/** the ground below the hole in section: the back half of a soil block cut on the plane z = 0 through the hole, the
 * bored hole as a dark groove, the casing's back half with red cut edges, the hammer at the pipe's foot */
const Section: React.FC<{ depth: number; pipeBottom: number; spin: number; bottom?: React.ReactNode }> = ({ depth, pipeBottom, spin, bottom }) => {
  const M = useM();
  const [hx] = RIG.hole, hr = RIG.holeR, half = 2.6, back = 2.4, cd = 3.0;
  return (
    <group position={[hx, 0, 0]}>
      <mesh position={[0, -depth / 2, -back / 2 - hr / 2]} material={M.soil}><boxGeometry args={[2 * half, depth, back - hr]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (half + hr) / 2, -depth / 2, 0.001]} material={M.soil}><planeGeometry args={[half - hr, depth]} /></mesh>)}
      <mesh position={[0, -depth / 2, 0]} material={M.holeWall}><cylinderGeometry args={[hr, hr, depth, 20, 1, true, Math.PI / 2, Math.PI]} /></mesh>
      <mesh position={[0, -depth + 0.001, -hr / 2]} rotation-x={-Math.PI / 2} material={M.holeWall}><planeGeometry args={[2 * hr, hr]} /></mesh>
      {/* the casing's back half through the soft top layers, and its red cut edges */}
      <mesh position={[0, (0.3 - cd) / 2, 0]} material={M.casing}><cylinderGeometry args={[RIG.casingR, RIG.casingR, 0.3 + cd, 24, 1, true, Math.PI / 2, Math.PI]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={`ce${sd}`} position={[sd * RIG.casingR, (0.3 - cd) / 2, 0.002]} material={M.cutEdge}><planeGeometry args={[0.012, 0.3 + cd]} /></mesh>)}
      <group position={[0, pipeBottom, 0]} rotation-y={spin}>{bottom ?? <group position={[0, -1.4, 0]}><HammerStub /></group>}</group>
    </group>
  );
};

export default {};
