// The borewell set (first made for v-20261224-72): the field the rig drills in and the pieces its story needs, around
// the rig and hammer models (borerig.tsx, dthhammer.tsx), which are used as they are.
//
// Two stages. The field (`BoreWorld`, metres, the rig at the origin nose to +x, its hole at `HOLE`): late-morning sun
// through dry-field haze, a bare plot with crops beyond, villagers at the plot's edge, and — when the ground is shown
// cut open — a section on the plane x = HX through the hole facing -x (`EarthCut`, the camera in a trench cut toward
// -x, so nothing of the trucks hangs over it). The hole bottom (`DeepWorld`, the hammer's own frame at DTH_SCALE: hole
// bottom at 0, the axis on y, the cut open toward +z): a dark stage, the rock face widened past the model's column
// (`RockFace`) and the long hole above it up to a speck of daylight (`Shaft`).
//
// Pieces: the cloud of cuttings at the hole mouth (`DustCloud`, brown in soil, grey in rock, with grains thrown out),
// the water fountain (`Fountain`), chips raining down (`ChipRain`), an air path drawn in light along the hose, up the mast,
// down the pipe and back up outside it (`AirPath`, `rigAirPts`, `annulusPts`), packed grit and cracks at the bit
// (`PackedGrit`, `Cracks`), the capped well with its pump and the field channel (`PumpHead`, `Channel`), a farmer's slate
// whose words are props (`Slate`), a red X (`RedX`), a ghost bucket on a rope (`GhostBucket`), a question mark that faces
// the camera (`QFace`, `camFront`), villagers watching (`Villagers`), a white cut flash (`CutFlash`). Pure functions of
// their props and the frame; no figure is typed here.
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import { RIG, COMP_OUT, rigHeadWorldY } from "./borerig";
import { DTH } from "./dthhammer";
import { dirtMap, waterStreaks } from "./materials";
import { Person, Tree } from "./models";
import { QuestionMark } from "./freight";
import type { PathKey } from "./jamnagar";
import { finish } from "../materials";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0 → 1 eased over `len` frames from `at` */
export const k01 = (f: number, at: number, len: number) => ease(clamp01((f - at) / Math.max(1, len)));

// ---- the field's numbers -----------------------------------------------------------------------------------------

/** the cut plane (x) through the hole, and the hole mouth (the rig at the origin, mast up) */
export const HX = RIG.hole[0];
export const HOLE: V3 = [RIG.hole[0], 0, RIG.hole[1]];
/** late-morning sun, high behind the camera's left; dry haze */
export const FIELD_SUN: V3 = [-14, 24, 11];
export const FIELD_FOG = { near: 45, far: 330 };
export const FIELD_FOG_COLOR = "#e5dccb";
/** the channel from the well to the crops (ground points, metres) */
export const CH_PTS: V3[] = [[HX + 0.55, 0, -0.75], [HX + 2.4, 0, -1.55], [1.0, 0, -1.6], [7.2, 0, -1.6], [46, 0, -1.6]];
/** the crop rows behind the plot: row x positions run from `x0` every `dx`, along z */
export const CROPS = { x0: 7.6, dx: 0.72, rows: 52, z0: -26, z1: 22 };

/** a camera key in metres (both stages are drawn in their own units: this is the plain key) */
export const K = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos, look, fov, ...(glide !== undefined ? { glide } : {}) });

// ---- textures ----------------------------------------------------------------------------------------------------

const _tex = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = _tex.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  _tex.set(key, t);
  return t;
}
function dots(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a = 0.7) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.5 + 0.5 * random(`${seed}a${i}`));
    g.fillStyle = cols[Math.floor(random(`${seed}c${i}`) * cols.length)]!;
    const r = r0 + random(`${seed}r${i}`) * (r1 - r0);
    g.beginPath();
    g.ellipse(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, r, r * (0.55 + 0.45 * random(`${seed}e${i}`)), random(`${seed}o${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
/** the ground in section, one tile per metre: soil (brown, roots and pebbles), rock (speckled grey granite), wet
 * (dark fractured rock with water glinting in its cracks) */
export type LayerKind = "soil" | "rock" | "wet";
const LAYER_TEX: Record<LayerKind, () => THREE.CanvasTexture> = {
  soil: () => canvasTex("bs-soil", 512, 512, (g) => {
    g.fillStyle = "#7b5434"; g.fillRect(0, 0, 512, 512);
    dots(g, "ss1", 512, 512, 900, ["#5f3f25", "#94693f", "#6d4a2c", "#a57a4d"], 6, 22, 0.35);
    dots(g, "ss2", 512, 512, 7000, ["#4c3320", "#b08657", "#3d2918", "#c79c6a"], 0.8, 2.6, 0.6);
    dots(g, "ss3", 512, 512, 120, ["#9a948a", "#b7b0a3", "#77716a"], 3, 9, 0.9);
    g.strokeStyle = "rgba(60,38,20,0.55)"; g.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) { g.beginPath(); let x = random(`sr${i}`) * 512, y = random(`sq${i}`) * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (random(`sx${i}${k}`) - 0.5) * 40; y += 10 + random(`sy${i}${k}`) * 18; g.lineTo(x, y); } g.stroke(); }
  }),
  rock: () => canvasTex("bs-rock", 512, 512, (g) => {
    g.fillStyle = "#8d8a86"; g.fillRect(0, 0, 512, 512);
    dots(g, "rg1", 512, 512, 600, ["#a8a39d", "#76726e", "#9b928b"], 8, 26, 0.3);
    dots(g, "rg2", 512, 512, 9000, ["#2a2827", "#d9d4cc", "#b59e93", "#555150", "#f0ece4"], 0.8, 3.2, 0.75);
    dots(g, "rg3", 512, 512, 500, ["#c9a99a", "#1f1d1c"], 2.5, 5, 0.8);
    g.strokeStyle = "rgba(40,38,36,0.4)"; g.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) { g.beginPath(); let x = random(`rk${i}`) * 512, y = 0; g.moveTo(x, y); while (y < 512) { x += (random(`rkx${i}${y}`) - 0.5) * 30; y += 20; g.lineTo(x, y); } g.stroke(); }
  }),
  wet: () => canvasTex("bs-wet", 512, 512, (g) => {
    g.fillStyle = "#3b4446"; g.fillRect(0, 0, 512, 512);
    dots(g, "wg1", 512, 512, 4000, ["#556064", "#2a3133", "#6d7a7d", "#202628"], 1, 4, 0.7);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = "rgba(20,26,28,0.9)"; g.lineWidth = 2 + random(`wl${i}`) * 3;
      g.beginPath(); let x = random(`wx${i}`) * 512, y = random(`wy${i}`) * 512; g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (random(`wa${i}${k}`) - 0.5) * 90; y += (random(`wb${i}${k}`) - 0.5) * 50; g.lineTo(x, y); }
      g.stroke();
      g.strokeStyle = "rgba(150,210,235,0.55)"; g.lineWidth = 1; g.stroke();
    }
    dots(g, "wg2", 512, 512, 400, ["#bfe6f5", "#e8f8ff"], 0.8, 2, 0.8);
  }),
};
const darker: Record<LayerKind, string> = { soil: "#4f3520", rock: "#4d4a47", wet: "#252c2e" };

/** a plane `w` × `h` metres whose texture repeats once a metre (`tile`) */
const _planes = new Map<string, THREE.PlaneGeometry>();
function tiledPlane(w: number, h: number, tile = 1, ox = 0, oy = 0): THREE.PlaneGeometry {
  const key = [w, h, tile, ox, oy].map((x) => x.toFixed(3)).join("|");
  const hit = _planes.get(key);
  if (hit) return hit;
  if (_planes.size > 600) { const [k0, g0] = _planes.entries().next().value!; g0.dispose(); _planes.delete(k0); }
  const g = new THREE.PlaneGeometry(w, h);
  _planes.set(key, g);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ox + (uv.getX(i) * w) / tile, oy + (uv.getY(i) * h) / tile);
  uv.needsUpdate = true;
  return g;
}
let _layerMats: Record<LayerKind, THREE.MeshStandardMaterial> | null = null;
export const layerMats = () => {
  if (_layerMats) return _layerMats;
  const mk = (k: LayerKind) => finish(new THREE.MeshStandardMaterial({ map: LAYER_TEX[k](), roughness: k === "wet" ? 0.45 : 0.95, side: THREE.DoubleSide }), k === "rock" ? "concrete" : "clay");
  _layerMats = { soil: mk("soil"), rock: mk("rock"), wet: mk("wet") };
  return _layerMats;
};

let _soft: THREE.CanvasTexture | null = null;
function softTex(): THREE.CanvasTexture {
  if (_soft) return _soft;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _soft = new THREE.CanvasTexture(c);
  return _soft;
}

/** instanced meshes from a list of matrices (and colours) */
const Inst: React.FC<{ mats: THREE.Matrix4[]; colors?: THREE.Color[]; material: THREE.Material; shadow?: boolean; children: React.ReactNode }> = ({ mats, colors, material, shadow = true, children }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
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
  return <instancedMesh ref={ref} args={[undefined, undefined, Math.max(1, mats.length)]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};
const m4 = (p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));

// ---- the stages --------------------------------------------------------------------------------------------------

/** the field stage: late-morning sun through dry haze; `overlay` 2D on top (the source line, a cut flash) */
export const BoreWorld: React.FC<{ f: number; look: V3; shadowBox?: number; sun?: V3; exposure?: number; overlay?: React.ReactNode; children: React.ReactNode }> = ({ f, look, shadowBox = 14, sun = FIELD_SUN, exposure = 1.18, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={sun} fog={FIELD_FOG} fogColor={FIELD_FOG_COLOR} shadowBox={shadowBox} shadowAt={[look[0], 0, look[2]]} quality="fast" softShadows={0} exposure={exposure} overlay={overlay}>
      {children}
    </DayStage>
  </Freeze>
);

/** the hole-bottom stage (the hammer's frame at DTH_SCALE): underground, a cool museum light on the cut face, the hole
 * above falling to black */
export const DeepWorld: React.FC<{ f: number; look: V3; shadowBox?: number; overlay?: React.ReactNode; children: React.ReactNode }> = ({ f, look, shadowBox = 10, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage under sun={[6, 14, 18]} fog={{ near: 30, far: 230 }} fogColor="#141210" shadowBox={shadowBox} shadowAt={[look[0], look[1], look[2]]} quality="fast" softShadows={0} exposure={1.15} overlay={overlay}>
      {children}
    </DayStage>
  </Freeze>
);

/** a white flash over the frame at a cut: `at` its frame */
export const CutFlash: React.FC<{ f: number; at: number; len?: number }> = ({ f, at, len = 8 }) => {
  const u = (f - at) / len;
  if (u < 0 || u > 1) return null;
  return <div style={{ position: "absolute", inset: 0, background: "#fffaf0", opacity: 0.85 * (1 - u) * (1 - u), pointerEvents: "none" }} />;
};

// ---- the field ---------------------------------------------------------------------------------------------------

/** the drilling plot and the farm round it: dry packed earth, mud ridges, wheat rows behind the rig (x > 7), a mustard
 * strip and neem trees far off, a hut. `notch` cuts the trench in front of the section (x < HX, |z| < W, `D` deep) and
 * lines its walls with the section's layers. `channel` draws the dug channel to the crops (`Channel` fills it). */
export const Field: React.FC<{ notch?: { W: number; D: number; layers: Layer[] }; channel?: boolean }> = ({ notch, channel = false }) => {
  const ground = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: dirtMap([1, 1]), color: "#d8c3a4", roughness: 1 }), "clay"), []);
  const ridge = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: dirtMap([1, 1]), color: "#b89a78", roughness: 1 }), "clay"), []);
  const wheat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 }), []);
  const mustard = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0c228", roughness: 0.7 }), []);
  const hutWall = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#c9a77c", roughness: 0.95 }), "clay"), []);
  const thatch = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8b7346", roughness: 1 }), []);
  // the ground: one big plane, or three round the trench
  const planes = useMemo(() => {
    const S = 520;
    const at = (x0: number, x1: number, z0: number, z1: number) => ({ g: tiledPlane(x1 - x0, z1 - z0, 3), p: [(x0 + x1) / 2, 0, (z0 + z1) / 2] as V3 });
    if (!notch) return [at(-S / 2, S / 2, -S / 2, S / 2)];
    return [at(HX, S / 2, -S / 2, S / 2), at(-S / 2, HX, notch.W, S / 2), at(-S / 2, HX, -S / 2, -notch.W)];
  }, [notch?.W]);
  // the crop rows: wheat clumps along z on each row, a gap where the channel crosses; jittered height and tint
  const crops = useMemo(() => {
    const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    for (let r = 0; r < CROPS.rows; r++) {
      const x = CROPS.x0 + r * CROPS.dx;
      for (let z = CROPS.z0; z < CROPS.z1; z += 0.42) {
        if (z > -2.2 && z < -1.0) continue;
        const j = `${r}:${Math.round(z * 10)}`;
        const h = 0.55 + random(`ch${j}`) * 0.3;
        mats.push(m4([x + (random(`cx${j}`) - 0.5) * 0.16, h / 2, z + (random(`cz${j}`) - 0.5) * 0.16], [(random(`ca${j}`) - 0.5) * 0.2, random(`cb${j}`) * 3, (random(`cc${j}`) - 0.5) * 0.2], [0.2 + random(`cw${j}`) * 0.08, h, 0.2]));
        cols.push(new THREE.Color().setHSL(0.24 + random(`ct${j}`) * 0.05, 0.45 + random(`cs${j}`) * 0.15, 0.3 + random(`cl${j}`) * 0.1));
      }
    }
    return { mats, cols };
  }, []);
  const yellow = useMemo(() => {
    const mats: THREE.Matrix4[] = [];
    for (let i = 0; i < 1400; i++) mats.push(m4([-60 + random(`my${i}`) * 50, 0.55, -40 - random(`mz${i}`) * 14], [0, random(`mr${i}`) * 3, 0], [0.32, 0.5 + random(`mh${i}`) * 0.3, 0.32]));
    return mats;
  }, []);
  return (
    <group>
      {planes.map((p, i) => <mesh key={i} geometry={p.g} material={ground} position={p.p} rotation-x={-Math.PI / 2} receiveShadow />)}
      {/* mud ridges round the plot and between the fields */}
      {([[[CROPS.x0 - 0.6, 0.12, -2], [0.5, 0.24, 48]], [[-2, 0.12, -9.5], [26, 0.24, 0.5]], [[-2, 0.12, 9.5], [26, 0.24, 0.5]], [[-40, 0.12, -24], [40, 0.24, 0.5]]] as [V3, V3][]).map(([p, s], i) => (
        <mesh key={`r${i}`} position={p} material={ridge} castShadow receiveShadow><boxGeometry args={s} /></mesh>
      ))}
      <Inst mats={crops.mats} colors={crops.cols} material={wheat}><coneGeometry args={[0.5, 1, 5]} /></Inst>
      <Inst mats={yellow} material={mustard} shadow={false}><coneGeometry args={[0.5, 1, 5]} /></Inst>
      {([[-34, -16, 1.2, "nt1"], [26, -34, 1.4, "nt2"], [-22, 26, 1.1, "nt3"], [52, 14, 1.5, "nt4"], [-58, -30, 1.3, "nt5"]] as [number, number, number, string][]).map(([x, z, s, seed]) => <Tree key={seed} at={[x, 0, z]} s={s} seed={seed} />)}
      {/* a mud hut with a thatched roof at the field's far corner */}
      <group position={[-30, 0, -34]} rotation-y={0.4}>
        <mesh position={[0, 1.2, 0]} material={hutWall} castShadow receiveShadow><boxGeometry args={[4.2, 2.4, 3.2]} /></mesh>
        <mesh position={[0, 2.9, 0]} rotation-y={Math.PI / 4} material={thatch} castShadow><coneGeometry args={[3.4, 1.6, 4]} /></mesh>
        <mesh position={[0.6, 0.85, 1.61]} material={thatch}><boxGeometry args={[0.8, 1.7, 0.04]} /></mesh>
      </group>
      {notch && <Trench W={notch.W} D={notch.D} layers={notch.layers} />}
      {channel && <ChannelBed />}
    </group>
  );
};

// ---- the ground in section ---------------------------------------------------------------------------------------

/** a layer of the ground from the surface: down to `to` metres, its kind */
export type Layer = { to: number; kind: LayerKind };
/** the usual ground: brown soil over granite */
export const SOIL_ROCK = (soil: number, D: number): Layer[] => [{ to: soil, kind: "soil" }, { to: D, kind: "rock" }];

/** the trench walls (z = ±W, running toward -x) and its floor, lined with the same layers */
const Trench: React.FC<{ W: number; D: number; layers: Layer[] }> = ({ W, D, layers }) => {
  const M = layerMats();
  const L = 140;
  const strips = useMemo(() => {
    let top = 0;
    return layers.map((l) => { const a = top, b = Math.min(D, l.to); top = b; return { a, b, kind: l.kind }; }).filter((s) => s.b > s.a);
  }, [layers, D]);
  return (
    <group>
      {strips.map((s, i) => [-1, 1].map((sd) => (
        <mesh key={`${i}${sd}`} geometry={tiledPlane(L, s.b - s.a, 1, 0, -s.b)} material={M[s.kind]} position={[HX - L / 2, -(s.a + s.b) / 2, sd * W]} rotation-y={sd > 0 ? Math.PI : 0} receiveShadow />
      )))}
      <mesh geometry={tiledPlane(L, 2 * W, 1)} material={M[strips[strips.length - 1]?.kind ?? "rock"]} position={[HX - L / 2, -D, 0]} rotation-x={-Math.PI / 2} receiveShadow />
    </group>
  );
};

/** The ground under the hole cut open on the plane x = HX, facing -x (the camera in the trench): its layers, the hole
 * as a groove to `hole` metres deep, the casing's back half through the top `casing` metres with red cut edges. `string`:
 * "drill" draws the drill pipe below the rig's own stub (turning with `spin`) and `bottom` at its foot (the hammer, in
 * metres, origin at the hole bottom, its cut facing the camera); "pump" draws a pump's riser pipe in the casing down to
 * `hole - 1`; "none" an empty hole. `grit` metres of grey grit packed round the bottom of the string; `glowGap` 0..1
 * the empty gap outside the pipe lit faintly. */
export const EarthCut: React.FC<{ D: number; hole: number; W: number; layers: Layer[]; spin?: number; string?: "drill" | "pump" | "none"; bottom?: React.ReactNode; casing?: number; grit?: number; glowGap?: number; f?: number }> = ({
  D, hole, W, layers, spin = 0, string = "drill", bottom, casing = 3, grit = 0, glowGap = 0, f = 0,
}) => {
  const M = layerMats();
  const hr = RIG.holeR;
  const strips = useMemo(() => {
    let top = 0;
    return layers.map((l) => { const a = top, b = Math.min(D, l.to); top = b; return { a, b, kind: l.kind }; }).filter((s) => s.b > s.a);
  }, [layers, D]);
  const mats = useMemo(() => ({
    casing: finish(new THREE.MeshStandardMaterial({ color: "#8f9396", metalness: 0.75, roughness: 0.42, side: THREE.DoubleSide }), "metal"),
    edge: new THREE.MeshStandardMaterial({ color: "#c64a33", roughness: 0.6 }),
    pipe: finish(new THREE.MeshStandardMaterial({ color: "#35383c", metalness: 0.55, roughness: 0.5 }), "paint"),
    stripe: new THREE.MeshStandardMaterial({ color: "#d9a427", roughness: 0.6 }),
    joint: finish(new THREE.MeshStandardMaterial({ color: "#55595e", metalness: 0.8, roughness: 0.35 }), "metal"),
    riser: finish(new THREE.MeshStandardMaterial({ color: "#e9e6dd", roughness: 0.5 }), "plastic"),
    grit: new THREE.MeshStandardMaterial({ color: "#8f8a84", roughness: 0.95, flatShading: true }),
    glow: new THREE.MeshBasicMaterial({ color: "#9fd8ff", transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
  }), []);
  mats.glow.opacity = 0.45 * clamp01(glowGap) * (0.8 + 0.2 * Math.sin(f * 0.2));
  const walls = useMemo(() => strips.map((s) => ({ ...s, wall: new THREE.MeshStandardMaterial({ color: darker[s.kind], roughness: 0.95, side: THREE.DoubleSide }) })), [strips]);
  const gritChips = useMemo(() => {
    if (grit < 0.01) return [];
    const out: THREE.Matrix4[] = [];
    const n = Math.round(260 * Math.min(1, grit / 1.5));
    for (let i = 0; i < n; i++) {
      const y = -hole + random(`eg${i}`) * grit, side = random(`es${i}`) > 0.5 ? 1 : -1, s = 0.018 + random(`ez${i}`) * 0.02;
      out.push(m4([HX + 0.01 + random(`ex${i}`) * 0.05, y, side * (RIG.pipeR + 0.005 + random(`ew${i}`) * (hr - RIG.pipeR))], [random(`ea${i}`) * 3, random(`eb${i}`) * 3, 0], [s, s * 0.7, s]));
    }
    return out;
  }, [grit, hole]);
  const pipeTop = -0.55, pipeBot = -hole + 1.34;
  return (
    <group>
      {/* the cut face: each layer either side of the hole, and whole below the hole bottom */}
      {strips.map((s, i) => {
        const out: React.ReactNode[] = [];
        const hb = Math.min(s.b, hole);
        if (hb > s.a) for (const sd of [-1, 1]) out.push(<mesh key={`${i}h${sd}`} geometry={tiledPlane(W - hr, hb - s.a, 1, 0, -hb)} material={M[s.kind]} position={[HX - 0.002, -(s.a + hb) / 2, sd * (hr + (W - hr) / 2)]} rotation-y={-Math.PI / 2} receiveShadow />);
        const fa = Math.max(s.a, hole);
        if (s.b > fa) out.push(<mesh key={`${i}f`} geometry={tiledPlane(2 * W, s.b - fa, 1, 0, -s.b)} material={M[s.kind]} position={[HX - 0.002, -(fa + s.b) / 2, 0]} rotation-y={-Math.PI / 2} receiveShadow />);
        // the hole's back wall through this layer
        if (hb > s.a) out.push(<mesh key={`${i}w`} position={[HX, -(s.a + hb) / 2, 0]} material={walls[i]!.wall}><cylinderGeometry args={[hr, hr, hb - s.a, 16, 1, true, 0, Math.PI]} /></mesh>);
        return out;
      })}
      <mesh position={[HX, -hole + 0.001, 0]} rotation-x={-Math.PI / 2} material={walls[walls.length - 1]?.wall}><circleGeometry args={[hr, 16, -Math.PI / 2, Math.PI]} /></mesh>
      {/* the casing's back half and its red cut edges */}
      <mesh position={[HX, (0.3 - casing) / 2, 0]} material={mats.casing}><cylinderGeometry args={[RIG.casingR, RIG.casingR, 0.3 + casing, 20, 1, true, 0, Math.PI]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={`ce${sd}`} position={[HX - 0.003, (0.3 - casing) / 2, sd * RIG.casingR]} material={mats.edge}><boxGeometry args={[0.004, 0.3 + casing, 0.014]} /></mesh>)}
      {/* the empty gap outside the pipe, lit */}
      {glowGap > 0.01 && [-1, 1].map((sd) => <mesh key={`gg${sd}`} position={[HX + 0.01, -hole / 2, sd * (RIG.pipeR + hr) / 2]} material={mats.glow}><boxGeometry args={[0.01, hole, hr - RIG.pipeR]} /></mesh>)}
      {string === "drill" && (
        <group position={[HX, 0, 0]} rotation-y={spin}>
          <mesh position={[0, (pipeTop + pipeBot) / 2, 0]} material={mats.pipe}><cylinderGeometry args={[RIG.pipeR, RIG.pipeR, pipeTop - pipeBot, 18]} /></mesh>
          <mesh position={[RIG.pipeR - 0.003, (pipeTop + pipeBot) / 2, 0]} material={mats.stripe}><boxGeometry args={[0.012, pipeTop - pipeBot, 0.022]} /></mesh>
          {Array.from({ length: Math.floor((pipeTop - pipeBot) / 6) }, (_, j) => <mesh key={j} position={[0, pipeBot + 6 * (j + 1), 0]} material={mats.joint}><cylinderGeometry args={[0.066, 0.066, 0.22, 8]} /></mesh>)}
        </group>
      )}
      {string === "drill" && bottom && <group position={[HX, -hole, 0]} rotation-y={-Math.PI / 2}>{bottom}</group>}
      {string === "pump" && <mesh position={[HX, (0.45 - hole + 1) / 2, 0]} material={mats.riser}><cylinderGeometry args={[0.03, 0.03, 0.45 + hole - 1, 14]} /></mesh>}
      <Inst mats={gritChips} material={mats.grit}><dodecahedronGeometry args={[1, 0]} /></Inst>
    </group>
  );
};

// ---- the hole bottom stage (the hammer's own frame, metres; drawn inside a group scaled DTH_SCALE) -----------------

/** the cut face of the rock widened past the model's column, to `R` metres either side, from `y0` down to `y1` up */
export const RockFace: React.FC<{ R?: number; y0?: number; y1?: number; wet?: number }> = ({ R = 4, y0 = -2, y1 = DTH.rockTop, wet = 0 }) => {
  const M = layerMats();
  const r0 = DTH.rockR;
  const wetM = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1d3646", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0, depthWrite: false }), []);
  wetM.opacity = 0.55 * clamp01(wet);
  const [w0, w1] = DTH.wetY;
  return (
    <group>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh geometry={tiledPlane(R - r0, w0 - y0, 0.25)} material={M.rock} position={[sd * (r0 + (R - r0) / 2), (y0 + w0) / 2, -0.001]} receiveShadow />
          <mesh geometry={tiledPlane(R - r0, w1 - w0, 0.25)} material={M.wet} position={[sd * (r0 + (R - r0) / 2), (w0 + w1) / 2, -0.001]} receiveShadow />
          <mesh geometry={tiledPlane(R - r0, w1 - w0, 0.25)} material={wetM} position={[sd * (r0 + (R - r0) / 2), (w0 + w1) / 2, 0.001]} />
          <mesh geometry={tiledPlane(R - r0, y1 - w1, 0.25)} material={M.rock} position={[sd * (r0 + (R - r0) / 2), (w1 + y1) / 2, -0.001]} receiveShadow />
        </group>
      ))}
      <mesh geometry={tiledPlane(2 * r0, DTH.rockBottom - y0, 0.25)} material={M.rock} position={[0, (y0 + DTH.rockBottom) / 2, -0.001]} receiveShadow />
    </group>
  );
};

/** The long hole above the model's column, from DTH.rockTop to `y1` metres: the hole's back wall, the cut face either
 * side to `R`, the drill pipe going on up (turning with `spin`, a tool joint every 6 m), and at the top the hole mouth
 * as a bright speck of daylight. `air` / `chips` / `wet` 0..1 the exhaust air, rock chips and water drops racing up the
 * gap outside the pipe (`t` seconds), `speed` metres a second. */
export const Shaft: React.FC<{ y1?: number; R?: number; spin?: number; air?: number; chips?: number; wet?: number; t?: number; speed?: number; chipCol?: string; size?: number; y0?: number; dense?: number; bare?: boolean; wetCol?: string }> = ({
  y1 = 40, R = 4, spin = 0, air = 0, chips = 0, wet = 0, t = 0, speed = 3, chipCol, size = 1, y0: from, dense = 1, bare = false, wetCol,
}) => {
  const M = layerMats();
  const y0 = DTH.rockTop, hole = DTH.hole, pr = DTH.pipeR;
  const f0 = from ?? y0;   // where the stream starts (below rockTop it rides past the hammer, the model's own column)
  const mats = useMemo(() => ({
    wall: new THREE.MeshStandardMaterial({ color: "#3a3734", roughness: 0.95, side: THREE.DoubleSide }),
    pipe: finish(new THREE.MeshStandardMaterial({ color: "#35383c", metalness: 0.55, roughness: 0.5 }), "paint"),
    stripe: new THREE.MeshStandardMaterial({ color: "#d9a427", roughness: 0.6 }),
    joint: finish(new THREE.MeshStandardMaterial({ color: "#55595e", metalness: 0.8, roughness: 0.35 }), "metal"),
    sky: new THREE.MeshBasicMaterial({ color: "#fffbea", toneMapped: false, fog: false }),
    halo: new THREE.SpriteMaterial({ map: softTex(), color: "#fff4d0", transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.9 }),
    air: new THREE.MeshStandardMaterial({ color: "#e4f6ff", emissive: "#6cc8ff", emissiveIntensity: 0.7, roughness: 0.2, transparent: true, opacity: 0.85 }),
    chip: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, flatShading: true }),
    water: new THREE.MeshPhysicalMaterial({ color: "#3a9fe0", emissive: "#0d4f86", emissiveIntensity: 0.5, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 }),
  }), []);
  if (wetCol) { mats.water.color.set(wetCol); mats.water.emissive.set(wetCol).multiplyScalar(0.45); }
  const L = y1 - y0;
  const flow = useMemo(() => {
    const LL = y1 - f0;
    // stretch: 1 a tumbling chip, above 1 a streak along the flow (air, water)
    const beads = (n: number, seed: string, sz: [number, number], stretch: number) => {
      const out: THREE.Matrix4[] = [];
      for (let i = 0; i < n; i++) {
        const phi = Math.PI * (0.56 + 0.88 * random(`${seed}p${i}`));
        const y = f0 + frac(random(`${seed}s${i}`) + (t * speed * (0.8 + 0.4 * random(`${seed}v${i}`))) / LL) * LL;
        const inner = y < DTH.headTop ? DTH.headR : y < 1.34 ? DTH.caseR : pr;
        const r = inner + 0.004 + random(`${seed}r${i}`) * Math.max(0.002, hole - inner - 0.008);
        const s = size * (sz[0] + random(`${seed}z${i}`) * (sz[1] - sz[0]));
        out.push(stretch > 1
          ? m4([Math.sin(phi) * r, y, Math.cos(phi) * r], [0, 0, 0], [s * 0.6, s * stretch * (0.7 + 0.6 * random(`${seed}l${i}`)), s * 0.6])
          : m4([Math.sin(phi) * r, y, Math.cos(phi) * r], [random(`${seed}a${i}`) * 6 + t * 5, random(`${seed}b${i}`) * 6, 0], [s, s * 0.7, s]));
      }
      return out;
    };
    const tones = ["#b8aba2", "#8d847e", "#3a3634", "#d8cec4", "#a98d80", "#6c625a"];
    const chipM = beads(Math.round(900 * dense * clamp01(chips)), "shc", [0.0025, 0.006], 1);
    return {
      air: beads(Math.round(700 * dense * clamp01(air)), "sha", [0.002, 0.0035], 9),
      chips: chipM,
      chipCols: chipM.map((_, i) => new THREE.Color(chipCol ?? tones[i % tones.length]!).offsetHSL(0, 0, ((i % 5) - 2) * 0.03)),
      wet: beads(Math.round(400 * dense * clamp01(wet)), "shw", [0.0018, 0.0034], 5),
    };
  }, [air, chips, wet, t, speed, L, chipCol, size, f0, dense]);
  const stream = (
    <>
      <Inst mats={flow.air} material={mats.air} shadow={false}><sphereGeometry args={[1, 8, 6]} /></Inst>
      <Inst mats={flow.chips} colors={flow.chipCols} material={mats.chip}><dodecahedronGeometry args={[1, 0]} /></Inst>
      <Inst mats={flow.wet} material={mats.water} shadow={false}><sphereGeometry args={[1, 8, 6]} /></Inst>
    </>
  );
  // `bare`: only the stream (a second, denser stream over another Shaft)
  if (bare) return <group>{stream}</group>;
  return (
    <group>
      <mesh position={[0, (y0 + y1) / 2, 0]} material={mats.wall}><cylinderGeometry args={[hole, hole, L, 18, 1, true, Math.PI / 2, Math.PI]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} geometry={tiledPlane(R - hole, L, 0.25)} material={M.rock} position={[sd * (hole + (R - hole) / 2), (y0 + y1) / 2, -0.001]} receiveShadow />)}
      <group rotation-y={spin}>
        <mesh position={[0, (DTH.pipeTop + y1) / 2, 0]} material={mats.pipe}><cylinderGeometry args={[pr, pr, y1 - DTH.pipeTop, 20]} /></mesh>
        <mesh position={[pr - 0.003, (DTH.pipeTop + y1) / 2, 0]} material={mats.stripe}><boxGeometry args={[0.012, y1 - DTH.pipeTop, 0.02]} /></mesh>
        {Array.from({ length: Math.floor((y1 - DTH.pipeTop) / 6) }, (_, j) => <mesh key={j} position={[0, DTH.pipeTop + 4 + 6 * j, 0]} material={mats.joint}><cylinderGeometry args={[0.066, 0.066, 0.22, 8]} /></mesh>)}
      </group>
      {/* the hole mouth far above: a speck of daylight round the pipe */}
      <mesh position={[0, y1, 0]} rotation-x={Math.PI / 2} material={mats.sky}><ringGeometry args={[pr, hole, 24]} /></mesh>
      <sprite position={[0, y1 - 0.2, 0]} material={mats.halo} scale={[hole * 9, hole * 9, 1]} />
      {stream}
    </group>
  );
};

/** grey grit packed in the gap round the hammer from the hole bottom up `fill` metres (static: packed, not flowing),
 * and a loose heap of chips at the bit's edge (`heap` 0..1); metres, the hammer's frame */
export const PackedGrit: React.FC<{ fill?: number; heap?: number; col?: string; s?: number }> = ({ fill = 0, heap = 0, col = "#8f8a84", s: big = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, flatShading: true }), []);
  const set = useMemo(() => {
    const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    const base = new THREE.Color(col);
    const top = 0.02 + fill;
    const N = 1400;
    for (let i = 0; i < N && fill > 0.005; i++) {
      const y = 0.005 + random(`pg${i}`) * 1.25;
      if (y > top) continue;
      const inner = y < DTH.headTop ? DTH.headR - 0.004 : y < 1.34 ? DTH.caseR : DTH.pipeR;
      const phi = Math.PI * (0.53 + 0.94 * random(`pp${i}`));
      const r = inner + 0.002 + random(`pr${i}`) * Math.max(0.001, DTH.hole - inner - 0.003);
      const s = big * Math.min(0.006, 0.0025 + random(`pz${i}`) * 0.004);
      mats.push(m4([Math.sin(phi) * r, y, Math.cos(phi) * r], [random(`pa${i}`) * 6, random(`pb${i}`) * 6, 0], [s, s * 0.7, s]));
      cols.push(base.clone().offsetHSL(0, 0, (random(`pl${i}`) - 0.5) * 0.18));
    }
    const M = Math.round(260 * clamp01(heap));
    for (let i = 0; i < M; i++) {
      const phi = Math.PI * (0.5 + random(`hp${i}`)), r = DTH.headR - 0.01 + random(`hr${i}`) * 0.014;
      const s = big * (0.002 + random(`hz${i}`) * 0.0035);
      mats.push(m4([Math.sin(phi) * r, DTH.headTop + random(`hy${i}`) * 0.07 * clamp01(heap * 1.5), Math.cos(phi) * r], [random(`ha${i}`) * 6, random(`hb${i}`) * 6, 0], [s, s * 0.7, s]));
      cols.push(base.clone().offsetHSL(0, 0, (random(`hl${i}`) - 0.5) * 0.2));
    }
    return { mats, cols };
  }, [fill, heap, col, big]);
  return <Inst mats={set.mats} colors={set.cols} material={mat}><dodecahedronGeometry args={[1, 0]} /></Inst>;
};

/** cracks spreading through the rock under the bit on the cut face, `k` 0..1 how far they have run (metres, the
 * hammer's frame) */
export const Cracks: React.FC<{ k: number; seed?: string; wet?: boolean }> = ({ k, seed = "ck", wet = false }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: wet ? "#1b3a4a" : "#1a1714" }), [wet]);
  const segs = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let c = 0; c < 7; c++) {
      let x = (random(`${seed}x${c}`) - 0.5) * 0.15, y = -0.001;
      const ang0 = -Math.PI / 2 + (random(`${seed}a${c}`) - 0.5) * 1.6;
      for (let j = 0; j < 7; j++) {
        if ((j + 1) / 7 > k + 0.02) break;
        const a = ang0 + (random(`${seed}t${c}${j}`) - 0.5) * 0.9, l = 0.012 + random(`${seed}l${c}${j}`) * 0.016;
        const nx = x + Math.cos(a) * l, ny = Math.max(DTH.rockBottom + 0.01, y + Math.sin(a) * l);
        out.push(m4([(x + nx) / 2, (y + ny) / 2, 0.0012], [0, 0, Math.atan2(ny - y, nx - x)], [Math.hypot(nx - x, ny - y), 0.0016 * (1 - j / 9), 0.001]));
        x = nx; y = ny;
      }
    }
    return out;
  }, [k, seed]);
  return <Inst mats={segs} material={mat} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>;
};

// ---- things at the hole mouth ------------------------------------------------------------------------------------

/** the cloud of cuttings the air blows out of the hole at `at`: soft puffs shot up out of the mouth, slowing, swelling
 * and drifting with the `wind`, colour `col` (brown in soil, grey in rock); `k` 0..1 how strong, `burst` the frame a
 * strong puff starts; `grains` 0..1 sharp chips thrown out on arcs that fall round the mouth and glint */
export const DustCloud: React.FC<{ f: number; at: V3; k: number; col: string; burst?: number; wind?: V3; grains?: number; n?: number; size?: number; rise?: number }> = ({
  f, at, k, col, burst = -1e9, wind = [0.9, 0, 1.4], grains = 0, n = 44, size = 1.4, rise = 5.5,
}) => {
  const mats = useMemo(() => Array.from({ length: n }, () => new THREE.SpriteMaterial({ map: softTex(), transparent: true, depthWrite: false })), [n]);
  const grainM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8c8782", roughness: 0.35, metalness: 0.45, flatShading: true }), []);
  const c0 = useMemo(() => new THREE.Color(), []);
  const kick = f >= burst ? clamp01((f - burst) / 6) * Math.exp(-Math.max(0, f - burst - 6) / 40) : 0;
  const grainSet = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const N = Math.round(90 * clamp01(grains));
    for (let i = 0; i < N; i++) {
      const per = 26 + random(`dg${i}`) * 20, ph = random(`dp${i}`);
      const u = frac(f / per + ph), tt = u * per / 30;
      const a = random(`da${i}`) * TAU, v = 1.2 + random(`dv${i}`) * 2.4, up = 4 + random(`du${i}`) * 5;
      const ty = up * tt - 4.9 * tt * tt;
      const land = (up + Math.sqrt(up * up)) / 9.8;
      const tc = Math.min(tt, land);
      const y = tt < land ? at[1] + 0.3 + ty : at[1] + 0.02;
      const s = 0.02 + random(`ds${i}`) * 0.035;
      out.push(m4([at[0] + Math.cos(a) * v * tc + wind[0] * tc * 0.3, y, at[2] + Math.sin(a) * v * tc + wind[2] * tc * 0.3], [tt * 9 + i, tt * 7, i], [s, s * 0.7, s]));
    }
    return out;
  }, [f, grains, at[0], at[1], at[2]]);
  if (k < 0.01 && grains < 0.01) return null;
  c0.set(col);
  return (
    <group>
      {k >= 0.01 && mats.map((m, i) => {
        const per = 34 + random(`dc${i}`) * 20;
        const u = frac(f / per + random(`dq${i}`));
        // up out of the mouth fast, then slowing, swelling and drifting downwind
        const jet = 1 - Math.pow(1 - Math.min(1, u * 1.6), 2);
        const a = random(`dr${i}`) * TAU, spread = (0.3 + 1.6 * u) * size;
        const y = at[1] + 0.2 + rise * (0.35 + 0.65 * (1 + kick)) * jet * (0.7 + 0.5 * random(`dy${i}`));
        const x = at[0] + Math.cos(a) * spread * 0.6 + wind[0] * u * 3, z = at[2] + Math.sin(a) * spread * 0.6 + wind[2] * u * 3;
        const s = size * (0.5 + 2.4 * u) * (1 + 0.6 * kick);
        m.color.copy(c0).offsetHSL(0, 0, (random(`dl${i}`) - 0.5) * 0.08 + 0.04 * u);
        m.opacity = clamp01(k) * 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.75 + 0.25 * random(`do${i}`));
        return <sprite key={i} material={m} position={[x, y, z]} scale={[s, s, s]} />;
      })}
      <Inst mats={grainSet} material={grainM} shadow={false}><dodecahedronGeometry args={[1, 0]} /></Inst>
    </group>
  );
};

/** a white water fountain thrown out of the hole at `at`, up to about `h` metres (`k` 0..1 how strong): a glassy,
 * streaming core that frays into a crown at the top, water falling back as thin streaks stretched along their flight
 * (never round beads), white mist at the crown, a skirt of splash low round the mouth, foam and a wet ring spreading on
 * the ground. Aerated borewell water: white and grey-blue, not glass-clear. */
export const Fountain: React.FC<{ f: number; at: V3; k: number; h?: number }> = ({ f, at, k, h = 6 }) => {
  const mats = useMemo(() => {
    const sheet = (rep: [number, number], op: number) => {
      const t = waterStreaks().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
      return new THREE.MeshStandardMaterial({ map: t, color: "#f2f9ff", emissive: "#8fb9d2", emissiveIntensity: 0.25, transparent: true, opacity: op, roughness: 0.12, depthWrite: false, side: THREE.DoubleSide });
    };
    return {
      core: sheet([3, 2], 0.92), skin: sheet([5, 3], 0.5), crown: sheet([6, 1], 0.55), skirt: sheet([8, 1], 0.6),
      streak: new THREE.MeshStandardMaterial({ color: "#f4fbff", emissive: "#a9d4ec", emissiveIntensity: 0.3, roughness: 0.15, transparent: true, opacity: 0.8, depthWrite: false }),
      foam: new THREE.MeshStandardMaterial({ color: "#f6f4ee", roughness: 0.7, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
      wet: new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 0.15, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    };
  }, []);
  const mist = useMemo(() => Array.from({ length: 16 }, () => new THREE.SpriteMaterial({ map: softTex(), color: "#ffffff", transparent: true, depthWrite: false })), []);
  const H = h * clamp01(k);
  const streaks = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    if (k < 0.01) return out;
    const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), q = new THREE.Quaternion();
    const add = (p: V3, v: V3, r: number, blur: number) => {
      const sp = Math.hypot(v[0], v[1], v[2]) || 1;
      dir.set(v[0] / sp, v[1] / sp, v[2] / sp);
      q.setFromUnitVectors(up, dir);
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(r, Math.min(0.55, Math.max(0.05, sp * blur)), r)));
    };
    // water thrown out of the crown and falling back round the mouth on arcs
    for (let i = 0; i < 520; i++) {
      const v = Math.sqrt(2 * 9.8 * H * (0.6 + 0.4 * random(`fv${i}`)));
      const T = (2 * v) / 9.8, u = frac(f / (T * 30) + random(`fp${i}`)), tt = u * T;
      const a = random(`fa${i}`) * TAU, lat = (0.2 + random(`fl${i}`) * 0.6) * (0.35 + H * 0.12);
      const vy = v - 9.8 * tt;
      const y = at[1] + 0.3 + v * tt - 4.9 * tt * tt;
      if (y < at[1] + 0.02) continue;
      add([at[0] + Math.cos(a) * lat * tt, y, at[2] + Math.sin(a) * lat * tt], [Math.cos(a) * lat, vy, Math.sin(a) * lat], 0.008 + random(`fs${i}`) * 0.014, 0.05);
    }
    // the low skirt: water shooting sideways out of the mouth and slapping the ground
    for (let i = 0; i < 160; i++) {
      const per = 10 + random(`sk${i}`) * 8, u = frac(f / per + random(`sq${i}`)), tt = u * per / 30;
      const a = random(`sa${i}`) * TAU, vh = 1.4 + random(`sv${i}`) * 1.8, vy0 = 1.5 + random(`sy${i}`) * 1.5;
      const y = at[1] + 0.35 + vy0 * tt - 4.9 * tt * tt;
      if (y < at[1] + 0.02) continue;
      add([at[0] + Math.cos(a) * (0.12 + vh * tt), y, at[2] + Math.sin(a) * (0.12 + vh * tt)], [Math.cos(a) * vh, vy0 - 9.8 * tt, Math.sin(a) * vh], 0.007 + random(`sz${i}`) * 0.01, 0.05);
    }
    return out;
  }, [f, k, h, at[0], at[1], at[2]]);
  if (k < 0.01) return null;
  for (const m of [mats.core, mats.skin, mats.crown, mats.skirt]) (m.map as THREE.Texture).offset.y = -f * 0.11;
  (mats.crown.map as THREE.Texture).offset.y = f * 0.05;
  mats.core.opacity = 0.92 * clamp01(k * 1.6);
  mats.wet.opacity = 0.55 * clamp01(k * 2);
  mats.foam.opacity = 0.8 * clamp01(k * 2);
  const pulse = 1 + 0.06 * Math.sin(f * 0.9) + 0.04 * Math.sin(f * 2.3);
  const top = at[1] + 0.25 + H * 0.88 * pulse;
  return (
    <group>
      {/* the core: a dense streaming column, a looser skin round it, both wobbling */}
      <mesh position={[at[0], (at[1] + 0.25 + top) / 2, at[2]]} material={mats.core} rotation-y={f * 0.07}><cylinderGeometry args={[0.07 + 0.05 * k, 0.11, top - at[1] - 0.25, 16, 6, true]} /></mesh>
      <mesh position={[at[0], (at[1] + 0.25 + top) / 2, at[2]]} material={mats.skin} rotation-y={-f * 0.05}><cylinderGeometry args={[0.2 + 0.18 * k, 0.15, (top - at[1] - 0.25) * 1.02, 18, 6, true]} /></mesh>
      {/* the crown: the column frays and curls over at the top */}
      <mesh position={[at[0], top - 0.15 * H * 0.15, at[2]]} material={mats.crown} rotation-y={f * 0.04}><cylinderGeometry args={[0.55 + 0.25 * H * 0.15, 0.18, 0.5 + 0.06 * H, 20, 2, true]} /></mesh>
      {/* the skirt of splash round the mouth */}
      <mesh position={[at[0], at[1] + 0.3, at[2]]} material={mats.skirt}><cylinderGeometry args={[0.7 * k + 0.15, 0.12, 0.45, 20, 1, true]} /></mesh>
      <Inst mats={streaks} material={mats.streak} shadow={false}><cylinderGeometry args={[1, 0.6, 1, 5, 1]} /></Inst>
      {mist.map((m, i) => {
        const u = frac(f / 46 + i / 16), a = i * 2.39996;
        const low = i % 4 === 0;
        m.opacity = (low ? 0.35 : 0.5) * clamp01(k) * Math.sin(Math.PI * u);
        const s = (0.7 + 1.9 * u) * (0.55 + 0.12 * H) * (low ? 1.3 : 1);
        const y = low ? at[1] + 0.4 + 0.5 * u : top - 0.3 + 0.6 * u;
        return <sprite key={i} material={m} position={[at[0] + Math.cos(a) * u * 1.4, y, at[2] + Math.sin(a) * u * 1.4]} scale={[s, s, s]} />;
      })}
      <mesh position={[at[0], 0.014, at[2]]} rotation-x={-Math.PI / 2} material={mats.foam}><ringGeometry args={[0.25, 0.45 + 0.6 * clamp01(k), 40]} /></mesh>
      <mesh position={[at[0], 0.012, at[2]]} rotation-x={-Math.PI / 2} material={mats.wet}><circleGeometry args={[0.6 + 1.6 * clamp01(k), 40]} /></mesh>
    </group>
  );
};

/** sharp rock chips raining down round `at` from frame `hit`, bouncing once and settling on the ground (`r` metres
 * round, `n` of them) */
export const ChipRain: React.FC<{ f: number; at: V3; hit: number; n?: number; r?: number; s?: number }> = ({ f, at, hit, n = 60, r = 0.8, s = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4, metalness: 0.3, flatShading: true }), []);
  const set = useMemo(() => {
    const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    const tones = ["#8d8781", "#5e5853", "#b3aca4", "#3f3b38", "#a39182"];
    for (let i = 0; i < n; i++) {
      const t0 = hit + random(`cr${i}`) * 26, tt = (f - t0) / 30;
      if (tt < 0) continue;
      const fall = 1.6 + random(`ch${i}`) * 1.4;
      const tl = Math.sqrt((2 * fall) / 9.8);
      const a = random(`ca${i}`) * TAU, d = Math.sqrt(random(`cd${i}`)) * r;
      let y: number;
      if (tt < tl) y = fall - 4.9 * tt * tt;
      else { const b = tt - tl, bv = 1.2; y = Math.max(0, bv * b - 4.9 * b * b); }
      const sz = s * (0.012 + random(`cs${i}`) * 0.02);
      const rot = tt < tl + 0.25 ? tt * 12 : (tl + 0.25) * 12;
      mats.push(m4([at[0] + Math.cos(a) * d, at[1] + y + sz * 0.5, at[2] + Math.sin(a) * d], [rot + i, rot * 0.7, i], [sz, sz * 0.65, sz * 1.2]));
      cols.push(new THREE.Color(tones[i % tones.length]!));
    }
    return { mats, cols };
  }, [f, hit, n, r, s, at[0], at[1], at[2]]);
  return <Inst mats={set.mats} colors={set.cols} material={mat} shadow={false}><dodecahedronGeometry args={[1, 0]} /></Inst>;
};

/** chips (and with `water`, drops) carried up the gap outside the pipe in the field's section, from the bit at `hole`
 * metres to the mouth: seen in the open half on the cut plane, drawn bigger than life so a wide shot reads them; `k`
 * 0..1 how many, `col` their colour, `speed` metres a second, `t` seconds */
export const AnnulusChips: React.FC<{ hole: number; k: number; t: number; col: string; speed?: number; n?: number; s?: number; water?: boolean }> = ({ hole, k, t, col, speed = 4, n = 160, s = 1, water = false }) => {
  const mat = useMemo(() => water
    ? new THREE.MeshPhysicalMaterial({ color: "#3a9fe0", emissive: "#0d4f86", emissiveIntensity: 0.5, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 })
    : new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, flatShading: true }), [water]);
  const set = useMemo(() => {
    const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    const N = Math.round(n * clamp01(k)), L = hole + 0.25, base = new THREE.Color(col);
    for (let i = 0; i < N; i++) {
      const y = -hole + frac(random(`ac${i}`) + (t * speed * (0.8 + 0.4 * random(`av${i}`))) / L) * L;
      const sd = random(`as${i}`) > 0.5 ? 1 : -1, u = random(`au${i}`);
      const z = sd * (RIG.pipeR + 0.006 + u * (RIG.holeR - RIG.pipeR - 0.012)) * (y > 0 ? 1 + (y / 0.25) * 2 : 1);
      const sz = s * (0.008 + random(`az${i}`) * 0.01);
      mats.push(m4([HX + 0.004 + random(`ax${i}`) * 0.03, y, z], [random(`aa${i}`) * 6 + t * 7, random(`ab${i}`) * 6, 0], [sz, sz * 0.7, sz]));
      cols.push(base.clone().offsetHSL(0, 0, (random(`al${i}`) - 0.5) * 0.16));
    }
    return { mats, cols };
  }, [hole, k, t, col, speed, n, s]);
  return <Inst mats={set.mats} colors={water ? undefined : set.cols} material={mat} shadow={false}>{water ? <sphereGeometry args={[1, 8, 6]} /> : <dodecahedronGeometry args={[1, 0]} />}</Inst>;
};

// ---- the air path ------------------------------------------------------------------------------------------------

/** the air's way from the compressor's outlet along the red hose to the rig, up the standpipe on the mast, round the
 * gooseneck into the head's swivel and down inside the drill pipe to the hammer at `hole` metres (the rig at the
 * origin, mast up, the compressor where BoreRig puts it by default) */
export function rigAirPts(headY: number, hole: number): V3[] {
  const c = RIG.compressorAt, out: V3 = [c[0] + COMP_OUT[0], c[1] + COMP_OUT[1], c[2] + COMP_OUT[2] + 0.1];
  const hy = rigHeadWorldY(headY);
  return [
    out, [out[0] - 0.3, 0.35, out[2] + 0.2], [out[0] - 0.5, 0.05, out[2] + 0.6], [-4.6, 0.05, -1.6], [-4.95, 0.05, -0.6], [-5.0, 0.3, 0.45],
    [-4.97, 1.42, 0.85], [-5.05, 1.2, 0.5], [-5.1, 2.4, 0.44], [-5.1, 7, 0.44], [-5.1, 11.3, 0.44], [-5.35, 11.6, 0.54], [-6.13, 11.35, 0.42],
    [-6.4, Math.max(hy + 2.0, 10.4), 0.3], [-6.2, hy + 1.1, 0.1], [HX, hy + 0.84, 0], [HX, hy - 0.3, 0], [HX, 0, 0], [HX, -hole * 0.5, 0], [HX, -hole + 1.0, 0],
  ];
}
/** the air's way back: out of the bit at `hole` metres, up the gap outside the pipe on side `sd` (±1), to the mouth */
export const annulusPts = (hole: number, sd: number): V3[] => [[HX, -hole + 0.02, 0], [HX + 0.01, -hole + 0.1, sd * 0.075], [HX + 0.01, -hole * 0.5, sd * 0.075], [HX + 0.01, 0.1, sd * 0.075], [HX, 0.5, sd * 0.25]];

/** a path drawn in light along `pts` (metres): a glowing tube from the start to `k` 0..1 of its length with a bright
 * head while it grows, and beads of air running along the lit part; `r` its radius, `col` its colour, `speed` metres a
 * second the beads move, `t` seconds */
export const AirPath: React.FC<{ pts: V3[]; k: number; t: number; r?: number; col?: string; speed?: number; beads?: number; fade?: number }> = ({ pts, k, t, r = 0.05, col = "#59c4ff", speed = 6, beads = 40, fade = 1 }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [pts]);
  const len = useMemo(() => curve.getLength(), [curve]);
  const mats = useMemo(() => ({
    tube: new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false }),
    head: new THREE.MeshBasicMaterial({ color: "#e8f8ff", transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }),
    bead: new THREE.MeshBasicMaterial({ color: "#f2fbff", transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }),
  }), [col]);
  const kk = clamp01(k);
  const seg = Math.max(2, Math.ceil(90 * kk));
  const tube = useMemo(() => {
    if (kk < 0.003) return null;
    const p = Array.from({ length: seg + 1 }, (_, j) => curve.getPointAt((j / seg) * kk));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), seg * 2, r, 8, false);
  }, [curve, kk, seg, r]);
  const beadMats = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    if (kk < 0.003) return out;
    // dashes of rushing air stretched along the path (not round beads), each its own length
    const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
    for (let i = 0; i < beads; i++) {
      const u = frac(i / beads + (t * speed) / len) * kk;
      const p = curve.getPointAt(u), tg = curve.getTangentAt(u);
      q.setFromUnitVectors(up, tg);
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(r * 0.55, r * (4 + 4 * random(`apd${i}`)), r * 0.55)));
    }
    return out;
  }, [curve, kk, t, speed, len, beads, r]);
  React.useEffect(() => () => tube?.dispose(), [tube]);
  if (!tube || fade < 0.01) return null;
  mats.tube.opacity = 0.62 * fade; mats.head.opacity = 0.95 * fade; mats.bead.opacity = 0.95 * fade;
  const head = curve.getPointAt(kk);
  return (
    <group>
      <mesh geometry={tube} material={mats.tube} />
      {kk < 0.995 && <mesh position={head} material={mats.head}><sphereGeometry args={[r * 1.7, 14, 10]} /></mesh>}
      <Inst mats={beadMats} material={mats.bead} shadow={false}><cylinderGeometry args={[1, 1, 1, 6, 1]} /></Inst>
    </group>
  );
};

// ---- the finished well -------------------------------------------------------------------------------------------

/** the cased well after the rig has gone (at HOLE): the casing standing 0.45 m, a bolted cap that drops on with `cap`
 * 0..1, a white delivery pipe out of the cap bending down to the channel's head, a starter box on a stake with its lamp
 * lit on `on`, and water gushing from the pipe into the channel (`gush` 0..1) */
export const PumpHead: React.FC<{ f: number; cap: number; on?: number; gush?: number }> = ({ f, cap, on = 0, gush = 0 }) => {
  const M = useMemo(() => ({
    casing: finish(new THREE.MeshStandardMaterial({ color: "#8f9396", metalness: 0.75, roughness: 0.45 }), "metal"),
    cap: finish(new THREE.MeshStandardMaterial({ color: "#2f5d8a", metalness: 0.5, roughness: 0.5 }), "paint"),
    bolt: finish(new THREE.MeshStandardMaterial({ color: "#c9cbcd", metalness: 0.9, roughness: 0.3 }), "metal"),
    pvc: finish(new THREE.MeshStandardMaterial({ color: "#e9e6dd", roughness: 0.5 }), "plastic"),
    box: finish(new THREE.MeshStandardMaterial({ color: "#7d8a93", metalness: 0.4, roughness: 0.55 }), "paint"),
    wood: new THREE.MeshStandardMaterial({ color: "#6b4c32", roughness: 0.9 }),
    lamp: new THREE.MeshBasicMaterial({ color: "#3a1010", toneMapped: false }),
    trough: finish(new THREE.MeshStandardMaterial({ color: "#a9a49b", roughness: 0.9 }), "concrete"),
    water: new THREE.MeshPhysicalMaterial({ color: "#d9f0ff", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }),
  }), []);
  M.lamp.color.set(on > 0.5 ? "#ff3b2a" : "#3a1010");
  const [hx, , hz] = HOLE;
  const capY = 0.47 + (1 - ease(clamp01(cap))) * 1.6;
  const end: V3 = [hx + 0.45, 0.42, hz - 0.62];
  const drops = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    if (gush < 0.01) return out;
    for (let i = 0; i < 70; i++) {
      const u = frac(f / 14 + random(`pd${i}`)), tt = u * 0.3;
      const vx = 0.9 + random(`pv${i}`) * 0.5;
      const y = end[1] - 4.9 * tt * tt;
      if (y < 0.03) continue;
      const s = 0.02 + random(`ps${i}`) * 0.02;
      out.push(m4([end[0] + vx * tt * 0.6, y, end[2] - vx * tt * 0.5 + (random(`pz${i}`) - 0.5) * 0.06], [0, 0, 0], [s, s * 1.5, s]));
    }
    return out;
  }, [f, gush]);
  return (
    <group>
      <mesh position={[hx, 0.22, hz]} material={M.casing} castShadow><cylinderGeometry args={[RIG.casingR, RIG.casingR, 0.48, 24]} /></mesh>
      <group position={[hx, capY, hz]}>
        <mesh material={M.cap} castShadow><cylinderGeometry args={[RIG.casingR + 0.03, RIG.casingR + 0.03, 0.04, 24]} /></mesh>
        {Array.from({ length: 6 }, (_, j) => <mesh key={j} position={[Math.cos((j / 6) * TAU) * (RIG.casingR + 0.015), 0.03, Math.sin((j / 6) * TAU) * (RIG.casingR + 0.015)]} material={M.bolt}><cylinderGeometry args={[0.008, 0.008, 0.03, 6]} /></mesh>)}
        {cap > 0.95 && <>
          <mesh position={[0, 0.12, 0]} material={M.pvc} castShadow><cylinderGeometry args={[0.032, 0.032, 0.2, 14]} /></mesh>
          <mesh position={[0.08, 0.22, -0.11]} rotation={[0.9, 0, -0.55]} material={M.pvc} castShadow><cylinderGeometry args={[0.032, 0.032, 0.3, 14]} /></mesh>
          <mesh position={[end[0] - hx - 0.1, end[1] - capY + 0.02, end[2] - hz + 0.1]} rotation={[0.75, 0, -0.65]} material={M.pvc} castShadow><cylinderGeometry args={[0.032, 0.032, 0.5, 14]} /></mesh>
        </>}
      </group>
      {/* the cable to the starter box on its stake */}
      <mesh position={[hx - 0.9, 0.55, hz + 0.9]} material={M.wood} castShadow><boxGeometry args={[0.07, 1.1, 0.07]} /></mesh>
      <mesh position={[hx - 0.9, 0.95, hz + 0.83]} material={M.box} castShadow><boxGeometry args={[0.26, 0.32, 0.12]} /></mesh>
      <mesh position={[hx - 0.83, 1.04, hz + 0.765]} material={M.lamp}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
      {/* the channel head: a small cement trough the pipe pours into */}
      <mesh position={[end[0] + 0.25, 0.06, end[2] - 0.2]} material={M.trough} receiveShadow castShadow><boxGeometry args={[0.7, 0.14, 0.6]} /></mesh>
      <Inst mats={drops} material={M.water} shadow={false}><sphereGeometry args={[1, 8, 6]} /></Inst>
      {gush > 0.01 && <PourArc f={f} from={end} k={gush} />}
    </group>
  );
};

/** the stream pouring out of the delivery pipe at `from` into the trough: a glassy rope of water on its arc with streaks
 * running down it, and white churn where it lands */
const PourArc: React.FC<{ f: number; from: V3; k: number }> = ({ f, from, k }) => {
  const mat = useMemo(() => {
    const t = waterStreaks().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3);
    return new THREE.MeshStandardMaterial({ map: t, color: "#eaf6ff", emissive: "#7fb0cc", emissiveIntensity: 0.25, roughness: 0.1, transparent: true, opacity: 0.88, depthWrite: false });
  }, []);
  const churn = useMemo(() => new THREE.SpriteMaterial({ map: softTex(), color: "#ffffff", transparent: true, depthWrite: false }), []);
  const geo = useMemo(() => {
    const pts = Array.from({ length: 12 }, (_, i) => { const tt = (i / 11) * 0.3; return new THREE.Vector3(from[0] + 0.66 * tt, from[1] - 4.9 * tt * tt * 0.9, from[2] - 0.55 * tt); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.026, 8, false);
  }, [from[0], from[1], from[2]]);
  (mat.map as THREE.Texture).offset.y = f * 0.2;
  mat.opacity = 0.88 * clamp01(k);
  churn.opacity = 0.6 * clamp01(k) * (0.8 + 0.2 * Math.sin(f * 0.7));
  return (
    <group>
      <mesh geometry={geo} material={mat} />
      <sprite material={churn} position={[from[0] + 0.2, 0.15, from[2] - 0.17]} scale={[0.28 + 0.04 * Math.sin(f * 0.9), 0.2, 0.28]} />
    </group>
  );
};

/** the dug channel bed along CH_PTS, with low mud banks */
const ChannelBed: React.FC = () => {
  const bed = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6b4e34", roughness: 1 }), []);
  const bank = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: dirtMap([1, 1]), color: "#a88a68", roughness: 1 }), "clay"), []);
  const segs = useMemo(() => CH_PTS.slice(1).map((b, i) => { const a = CH_PTS[i]!; return { c: [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2] as V3, len: Math.hypot(b[0] - a[0], b[2] - a[2]), yaw: -Math.atan2(b[2] - a[2], b[0] - a[0]) }; }), []);
  return (
    <group>
      {segs.map((s, i) => (
        <group key={i} position={s.c} rotation-y={s.yaw}>
          <mesh position={[0, 0.006, 0]} rotation-x={-Math.PI / 2} material={bed} receiveShadow><planeGeometry args={[s.len + 0.3, 0.42]} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[0, 0.06, sd * 0.3]} material={bank} castShadow receiveShadow><boxGeometry args={[s.len + 0.3, 0.12, 0.2]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

/** the water in the channel: running from the well to `k` 0..1 of the channel's length with a frothy front, then
 * out along the furrows between the crop rows (`furrows` 0..1 how far it has spread) */
export const Channel: React.FC<{ f: number; k: number; furrows?: number }> = ({ f, k, furrows = 0 }) => {
  const water = useMemo(() => {
    const t = waterStreaks().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.rotation = Math.PI / 2;
    return new THREE.MeshStandardMaterial({ map: t, color: "#9ec4d4", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.92 });
  }, []);
  const foam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f3f0e6", roughness: 0.6, transparent: true, opacity: 0.9 }), []);
  (water.map as THREE.Texture).offset.x = -f * 0.03;
  const segs = useMemo(() => {
    const out: { a: V3; b: V3; l: number }[] = [];
    for (let i = 1; i < CH_PTS.length; i++) out.push({ a: CH_PTS[i - 1]!, b: CH_PTS[i]!, l: Math.hypot(CH_PTS[i]![0] - CH_PTS[i - 1]![0], CH_PTS[i]![2] - CH_PTS[i - 1]![2]) });
    return out;
  }, []);
  const total = segs.reduce((s, x) => s + x.l, 0);
  let left = clamp01(k) * total;
  const parts: React.ReactNode[] = [];
  let front: V3 | null = null;
  segs.forEach((s, i) => {
    if (left <= 0) return;
    const l = Math.min(s.l, left); left -= l;
    const u = l / s.l, bx = s.a[0] + (s.b[0] - s.a[0]) * u, bz = s.a[2] + (s.b[2] - s.a[2]) * u;
    const yaw = -Math.atan2(s.b[2] - s.a[2], s.b[0] - s.a[0]);
    parts.push(<mesh key={i} position={[(s.a[0] + bx) / 2, 0.035, (s.a[2] + bz) / 2]} rotation={[-Math.PI / 2, 0, yaw]} material={water}><planeGeometry args={[l + 0.05, 0.4]} /></mesh>);
    front = [bx, 0.05, bz];
  });
  const fr = front as V3 | null;
  const rows = Math.round(CROPS.rows * clamp01(furrows * 1.2));
  return (
    <group>
      {parts}
      {fr && k < 0.999 && Array.from({ length: 7 }, (_, i) => <mesh key={`f${i}`} position={[fr[0] - i * 0.06, 0.05 + 0.02 * Math.sin(f * 0.6 + i), fr[2] + (random(`cf${i}`) - 0.5) * 0.3]} material={foam} scale={0.05 + random(`cg${i}`) * 0.04}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
      {/* furrows filling between the crop rows, from the channel out along ±z, nearest rows first */}
      {furrows > 0.01 && Array.from({ length: rows }, (_, r) => {
        const x = CROPS.x0 + (r + 0.5) * CROPS.dx;
        const reach = clamp01(furrows * 1.4 - r / CROPS.rows) * 18;
        if (reach < 0.05) return null;
        return [-1, 1].map((sd) => <mesh key={`${r}${sd}`} position={[x, 0.03, -1.6 + sd * (0.3 + reach / 2)]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={water}><planeGeometry args={[reach, 0.26]} /></mesh>);
      })}
    </group>
  );
};

/** the water in a finished well, seen on the field's cut plane (metres below the ground as positive depths): water
 * seeping out of the wet layer's cracks (`wet` [top, bottom] depth) and running along the cut face into the hole
 * (`seep` 0..1), the hole filling with it from `hole` up to `level` (`fill` 0..1), and the pump's riser cut open,
 * water rushing up inside it to the mouth (`rise` 0..1 how far up, `t` seconds). Drawn bigger than life so it reads. */
export const WellWater: React.FC<{ hole: number; wet: [number, number]; level: number; seep: number; fill: number; rise: number; t: number; W?: number }> = ({ hole, wet, level, seep, fill, rise, t, W = 2.4 }) => {
  const M = useMemo(() => {
    const tx = waterStreaks().clone(); tx.needsUpdate = true; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 6);
    return {
      pool: new THREE.MeshStandardMaterial({ color: "#2f8fd6", emissive: "#0f4d86", emissiveIntensity: 0.45, roughness: 0.08, transparent: true, opacity: 0.82, depthWrite: false, side: THREE.DoubleSide }),
      surf: new THREE.MeshBasicMaterial({ color: "#bfe7ff", transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }),
      riser: new THREE.MeshStandardMaterial({ map: tx, color: "#58b4f2", emissive: "#1f6fb0", emissiveIntensity: 0.55, roughness: 0.1, transparent: true, opacity: 0.95, depthWrite: false }),
      streak: new THREE.MeshBasicMaterial({ color: "#e6f6ff", transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }),
      seep: new THREE.MeshBasicMaterial({ color: "#7fd0ff", transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }),
      glint: new THREE.MeshPhysicalMaterial({ color: "#1d4a66", roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    };
  }, []);
  const hr = RIG.holeR;
  const lv = -hole + (hole - level) * clamp01(fill);
  const riserTop = -hole + 1 + (hole - 1 + 0.45) * clamp01(rise);
  (M.riser.map as THREE.Texture).offset.y = -t * 2.2;
  M.glint.opacity = 0.6 * clamp01(seep * 1.5);
  const sets = useMemo(() => {
    const seepM: THREE.Matrix4[] = [], up: THREE.Matrix4[] = [];
    const n = Math.round(90 * clamp01(seep));
    for (let i = 0; i < n; i++) {
      // a trickle: out of a crack in the wet layer, along the face toward the hole, then down its wall
      const sd = random(`ws${i}`) > 0.5 ? 1 : -1, d0 = wet[0] + 0.1 + random(`wd${i}`) * (wet[1] - wet[0] - 0.2);
      const z0 = sd * (hr + 0.15 + random(`wz${i}`) * (W - 0.2)), sp = 0.5 + random(`wv${i}`) * 0.6;
      const u = frac(random(`wp${i}`) + t * sp / Math.abs(z0));
      const z = z0 * (1 - u), y = -d0 - 0.03 * Math.sin(u * 9 + i) - (Math.abs(z) < hr ? 0 : 0);
      seepM.push(m4([HX - 0.012, y, z], [0, 0, 0], [0.006, 0.014 + 0.01 * random(`wh${i}`), 0.05 + 0.06 * random(`wl${i}`)]));
    }
    // white dashes racing up the riser
    const m = Math.round(70 * clamp01(rise));
    for (let i = 0; i < m; i++) {
      const y = -hole + 1 + frac(random(`ru${i}`) + t * 1.6) * (riserTop + hole - 1);
      if (y > riserTop) continue;
      up.push(m4([HX - 0.033, y, (random(`rz${i}`) - 0.5) * 0.03], [0, 0, 0], [0.004, 0.08 + 0.08 * random(`rl${i}`), 0.004]));
    }
    return { seepM, up };
  }, [seep, rise, t, wet[0], wet[1], hole, riserTop, W]);
  return (
    <group>
      {/* the wet layer glistening */}
      {seep > 0.01 && [-1, 1].map((sd) => <mesh key={sd} position={[HX - 0.006, -(wet[0] + wet[1]) / 2, sd * (hr + W / 2)]} rotation-y={-Math.PI / 2} material={M.glint}><planeGeometry args={[W, wet[1] - wet[0]]} /></mesh>)}
      <Inst mats={sets.seepM} material={M.seep} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
      {/* the water standing in the hole, its surface bright */}
      {fill > 0.01 && <>
        <mesh position={[HX - 0.004, (lv - hole) / 2, 0]} material={M.pool}><cylinderGeometry args={[hr - 0.004, hr - 0.004, lv + hole, 18, 1, true, Math.PI, Math.PI]} /></mesh>
        <mesh position={[HX - 0.004, lv, 0]} rotation-x={-Math.PI / 2} material={M.surf}><circleGeometry args={[hr - 0.004, 18, Math.PI / 2, Math.PI]} /></mesh>
      </>}
      {/* the riser cut open toward the camera: water rushing up inside it */}
      {rise > 0.01 && <>
        <mesh position={[HX - 0.004, (riserTop - hole + 1) / 2, 0]} material={M.riser}><cylinderGeometry args={[0.031, 0.031, riserTop + hole - 1, 14, 1, true, Math.PI, Math.PI]} /></mesh>
        <Inst mats={sets.up} material={M.streak} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
      </>}
    </group>
  );
};

/** water seeping out of the wet layer on the hole-bottom stage's cut face (the hammer's frame, metres): trickles
 * bead out of the layer's cracks, run along the face toward the hole and spill over its edge, the band glistening;
 * `k` 0..1 how much, `t` seconds, `y` the layer [bottom, top], `R` how far out the face goes. Drawn bigger than life. */
export const FaceSeep: React.FC<{ k: number; t: number; y?: [number, number]; R?: number }> = ({ k, t, y = DTH.wetY, R = 0.9 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#6cc6ff", transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }), []);
  const hi = useMemo(() => new THREE.MeshBasicMaterial({ color: "#e3f6ff", transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }), []);
  const sets = useMemo(() => {
    const a: THREE.Matrix4[] = [], b: THREE.Matrix4[] = [];
    const n = Math.round(170 * clamp01(k));
    for (let i = 0; i < n; i++) {
      const sd = random(`fs${i}`) > 0.5 ? 1 : -1;
      const x0 = DTH.hole + 0.03 + random(`fx${i}`) * (R - DTH.hole - 0.05), yy = y[0] + 0.02 + random(`fy${i}`) * (y[1] - y[0] - 0.04);
      const u = frac(random(`fp${i}`) + (t * (0.08 + 0.06 * random(`fv${i}`))) / x0);
      const x = DTH.hole + (x0 - DTH.hole) * (1 - u);
      const wob = 0.004 * Math.sin(u * 14 + i);
      const len = 0.022 + 0.03 * random(`fl${i}`);
      a.push(m4([sd * (x + len / 2), yy + wob, 0.004], [0, 0, 0], [len, 0.0035, 0.002]));
      if (i % 3 === 0) b.push(m4([sd * (x + len * 0.15), yy + wob + 0.0008, 0.0055], [0, 0, 0], [len * 0.3, 0.0015, 0.001]));
    }
    // water spilling off the hole's edge into the gap, falling a little before the air takes it
    for (let i = 0; i < Math.round(40 * clamp01(k)); i++) {
      const sd = i % 2 ? 1 : -1, yy = y[0] + 0.02 + random(`dy${i}`) * (y[1] - y[0] - 0.04), u = frac(random(`dp${i}`) + t * 1.4);
      a.push(m4([sd * (DTH.hole - 0.004 * u), yy - 0.03 * u * u, 0.004], [0, 0, 0], [0.003, 0.012, 0.002]));
    }
    return { a, b };
  }, [k, t, y[0], y[1], R]);
  if (k < 0.01) return null;
  return (
    <group>
      <Inst mats={sets.a} material={mat} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
      <Inst mats={sets.b} material={hi} shadow={false}><boxGeometry args={[1, 1, 1]} /></Inst>
    </group>
  );
};

/** a burst of sharp rock chips knocked out at `at` on frame `hit`: thrown up and out on arcs (toward ±x and the camera
 * at +z), tumbling, falling back under gravity; no mist. `s` the chip size and throw (stage units), `n` how many. */
export const ChipBurst: React.FC<{ f: number; at: V3; hit: number; s?: number; n?: number; len?: number }> = ({ f, at, hit, s = 1, n = 26, len = 20 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, metalness: 0.1, flatShading: true }), []);
  const u = f - hit;
  const set = useMemo(() => {
    const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    if (u < 0 || u > len) return { mats, cols };
    const tones = ["#5a524b", "#8d8780", "#cfc6ba", "#3d3834", "#a69a8c"];
    const tt = u / 30;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, a = (random(`cb${i}`) - 0.5) * 1.2;
      const v = (1.6 + random(`cv${i}`) * 2.4) * s, up = (1.2 + random(`cu${i}`) * 2.2) * s;
      const x = at[0] + side * Math.cos(a) * v * tt, z = at[2] + Math.abs(Math.sin(a)) * v * tt * 0.8 + 0.05 * s;
      const y = Math.max(at[1] - 0.05 * s, at[1] + up * tt - 9.8 * s * tt * tt * 0.9);
      const sz = s * (0.035 + random(`cz${i}`) * 0.05) * (1 - 0.3 * (u / len));
      mats.push(m4([x, y, z], [tt * 14 + i, tt * 9, i], [sz, sz * 0.7, sz * 1.1]));
      cols.push(new THREE.Color(tones[i % tones.length]!));
    }
    return { mats, cols };
  }, [u, at[0], at[1], at[2], s, n, len]);
  if (!set.mats.length) return null;
  return <Inst mats={set.mats} colors={set.cols} material={mat} shadow={false}><dodecahedronGeometry args={[1, 0]} /></Inst>;
};

/** a heap of crushed rock at the hole bottom's two corners beside the bit, on the hole-bottom stage in stage units (the
 * hole floor at y 0, the cut toward +z): `k` 0..1 how big it has grown (chips settle in from the bottom up), `lift`
 * 0..1 the air sweeping it away up the gap (chips rise off it, the heap shrinks). Drawn bigger than life so it reads. */
export const ChipHeap: React.FC<{ k: number; lift?: number; t?: number; x0?: number; x1?: number; h?: number }> = ({ k, lift = 0, t = 0, x0 = 0.66, x1 = 1.12, h = 0.6 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, flatShading: true }), []);
  const set = useMemo(() => {
    const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    const tones = ["#4f4842", "#7d756d", "#b9afa3", "#655d55", "#9a8f83", "#d8d0c4"];
    const N = 150;
    for (let i = 0; i < N; i++) {
      const rank = i / N;                       // the bottom chips first
      if (rank > k) break;
      const sd = i % 2 ? 1 : -1;
      const u = random(`hx${i}`), across = x0 + (x1 - x0) * u;
      const top = h * (1 - Math.abs(u - 0.35) * 1.1);   // a mound, highest near the bit's edge
      let y = Math.max(0.02, top * rank * (0.6 + 0.4 * random(`hy${i}`)));
      const z = 0.3 + random(`hz${i}`) * 0.45;
      let x = sd * across;
      // swept: each chip leaves the heap at its own moment and shoots up the gap
      const go = clamp01(lift * 1.6 - random(`hg${i}`) * 0.6);
      if (go > 0) { y += go * go * 6; x = sd * (across + (0.82 - across) * go); }
      if (go >= 1) continue;
      const s = 0.05 + random(`hs${i}`) * 0.06;
      mats.push(m4([x, y, z], [random(`ha${i}`) * 6 + go * t * 9, random(`hb${i}`) * 6, 0], [s, s * 0.7, s * 1.1]));
      cols.push(new THREE.Color(tones[i % tones.length]!));
    }
    return { mats, cols };
  }, [k, lift, t, x0, x1, h]);
  return <Inst mats={set.mats} colors={set.cols} material={mat}><dodecahedronGeometry args={[1, 0]} /></Inst>;
};

/** rock chips riding a path (metres, like AirPath's): tumbling dark and light grit spread a little round the line,
 * racing along the lit part, `k` 0..1 how far the path has grown, `speed` metres a second, `t` seconds */
export const PathChips: React.FC<{ pts: V3[]; k: number; t: number; n?: number; s?: number; speed?: number; spread?: number }> = ({ pts, k, t, n = 60, s = 0.07, speed = 6, spread = 0.08 }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [pts]);
  const len = useMemo(() => curve.getLength(), [curve]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, flatShading: true }), []);
  const set = useMemo(() => {
    const mats: THREE.Matrix4[] = [], cols: THREE.Color[] = [];
    const kk = clamp01(k);
    if (kk < 0.01) return { mats, cols };
    const tones = ["#4f4842", "#7d756d", "#3b3632", "#9a8f83", "#5e564f"];
    for (let i = 0; i < n; i++) {
      const u = frac(random(`pc${i}`) + (t * speed * (0.8 + 0.4 * random(`pv${i}`))) / len) * kk;
      const p = curve.getPointAt(u);
      const sz = s * (0.6 + 0.8 * random(`pz${i}`));
      mats.push(m4([p.x + (random(`px${i}`) - 0.5) * spread * 0.3, p.y + (random(`py${i}`) - 0.5) * spread, p.z + (random(`pq${i}`) - 0.5) * spread * 2], [t * 7 + i, t * 5 + i * 0.3, i], [sz, sz * 0.7, sz * 1.1]));
      cols.push(new THREE.Color(tones[i % tones.length]!));
    }
    return { mats, cols };
  }, [curve, len, k, t, n, s, speed, spread]);
  if (!set.mats.length) return null;
  return <Inst mats={set.mats} colors={set.cols} material={mat} shadow={false}><dodecahedronGeometry args={[1, 0]} /></Inst>;
};

// ---- signs and marks ---------------------------------------------------------------------------------------------

/** a farmer's slate on a stake at `at` (ground point), turned `ry`: a black board in a wooden frame with `text` chalked
 * big and `sub` small under it (both props). It drops onto its stake on `hit` with a bounce and a wobble that settles. */
export const Slate: React.FC<{ at: V3; ry?: number; text: string; sub?: string; f: number; hit: number; w?: number }> = ({ at, ry = 0, text, sub = "", f, hit, w = 1.0 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 680;
    const g = c.getContext("2d")!;
    g.fillStyle = "#1e2422"; g.fillRect(0, 0, 1024, 680);
    for (let i = 0; i < 1600; i++) { g.globalAlpha = 0.06 + random(`sl${i}`) * 0.08; g.fillStyle = "#e9e5d8"; g.fillRect(random(`sx${i}`) * 1024, random(`sy${i}`) * 680, 1 + random(`sw${i}`) * 30, 1 + random(`sh${i}`) * 3); }
    g.globalAlpha = 1;
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f4f1e4";
    let size = 300;
    g.font = `700 ${size}px Poppins, sans-serif`;
    while (g.measureText(text).width > 900 && size > 80) { size -= 10; g.font = `700 ${size}px Poppins, sans-serif`; }
    g.fillText(text, 512, sub ? 290 : 340);
    if (sub) {
      let s2 = 110;
      g.font = `600 ${s2}px Poppins, sans-serif`;
      while (g.measureText(sub).width > 920 && s2 > 40) { s2 -= 6; g.font = `600 ${s2}px Poppins, sans-serif`; }
      g.fillText(sub, 512, 545);
    }
    // a chalky edge: dust the letters
    for (let i = 0; i < 900; i++) { g.globalAlpha = 0.35; g.fillStyle = "#1e2422"; g.fillRect(random(`cd${i}`) * 1024, random(`ce${i}`) * 680, 2, 2); }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub]);
  const board = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.18 }), [tex]);
  const wood = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#8a6440", roughness: 0.85 }), "clay"), []);
  if (f < hit) return null;
  const u = f - hit;
  const drop = 1 - Math.exp(-u / 4) * Math.cos(u * 0.5);
  const h = w * 0.66;
  const y = at[1] + 1.05 + (1 - Math.min(1.12, drop)) * 1.4;
  const wob = 0.12 * Math.exp(-u / 10) * Math.sin(u * 0.7);
  return (
    <group position={[at[0], 0, at[2]]} rotation-y={ry}>
      <mesh position={[0, 0.6, -0.04]} material={wood} castShadow><boxGeometry args={[0.07, 1.2, 0.05]} /></mesh>
      <group position={[0, y, 0]} rotation-z={wob}>
        <mesh material={board} castShadow><boxGeometry args={[w, h, 0.025]} /></mesh>
        {[[0, h / 2], [0, -h / 2]].map(([x, yy], i) => <mesh key={`h${i}`} position={[x!, yy!, 0]} material={wood}><boxGeometry args={[w + 0.06, 0.05, 0.04]} /></mesh>)}
        {[[-w / 2, 0], [w / 2, 0]].map(([x, yy], i) => <mesh key={`v${i}`} position={[x!, yy!, 0]} material={wood}><boxGeometry args={[0.05, h + 0.06, 0.04]} /></mesh>)}
      </group>
    </group>
  );
};

/** a red X slammed over a thing at `at`, turned `ry` to face the camera, `s` metres across; pops in on `hit` with an
 * overshoot and a shake, leaves on `out` */
export const RedX: React.FC<{ at: V3; ry?: number; s?: number; f: number; hit: number; out?: number }> = ({ at, ry = 0, s = 1, f, hit, out = 1e9 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0261c", emissive: "#a5120a", emissiveIntensity: 0.6, roughness: 0.4 }), []);
  const rim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }), []);
  if (f < hit) return null;
  const u = f - hit;
  const pop = 1 + 0.35 * Math.exp(-u / 4) * Math.cos(u * 0.8);
  const k = clamp01(u / 4) * (1 - clamp01((f - out) / 8));
  if (k < 0.01) return null;
  const shake = 0.04 * Math.exp(-u / 6) * Math.sin(u * 2.2);
  return (
    <group position={at} rotation-y={ry} rotation-z={shake} scale={s * k * pop}>
      {[1, -1].map((d) => (
        <group key={d} rotation-z={(d * Math.PI) / 4}>
          <mesh material={rim}><boxGeometry args={[1.08, 0.24, 0.03]} /></mesh>
          <mesh position={[0, 0, 0.02]} material={mat}><boxGeometry args={[1.0, 0.17, 0.04]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** a pale ghost of a bucket hanging on a rope over the hole at `at` (its rim height), dropping in with `k` 0..1 and
 * swinging a little: the old way that is not used */
export const GhostBucket: React.FC<{ at: V3; k: number; f: number }> = ({ at, k, f }) => {
  const g = useMemo(() => new THREE.LatheGeometry([[0.001, 0], [0.13, 0], [0.15, 0.02], [0.17, 0.3], [0.185, 0.32], [0.17, 0.32], [0.155, 0.03], [0.001, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 28), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eef4ff", emissive: "#9fb4d0", emissiveIntensity: 0.5, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), []);
  const rope = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e2d6b8", transparent: true, opacity: 0.6, depthWrite: false }), []);
  if (k < 0.01) return null;
  mat.opacity = 0.5 * clamp01(k); rope.opacity = 0.6 * clamp01(k);
  const y = at[1] + (1 - ease(clamp01(k))) * 1.2;
  const sw = 0.08 * Math.sin(f * 0.13);
  return (
    <group position={[at[0], y, at[2]]} rotation-z={sw}>
      <mesh geometry={g} material={mat} position={[0, -0.32, 0]} />
      <mesh position={[0, 0.12, 0]} material={rope}><torusGeometry args={[0.17, 0.008, 6, 24, Math.PI]} /></mesh>
      <mesh position={[0, 1.6, 0]} material={rope}><cylinderGeometry args={[0.01, 0.01, 2.9, 6]} /></mesh>
    </group>
  );
};

/** a question mark (QuestionMark) at `at` turned by `yaw` to face the camera */
export const QFace: React.FC<{ at: V3; yaw: number; k: number; s?: number; t?: number }> = ({ at, yaw, k, s = 1, t = 0 }) => (
  <group position={at} rotation-y={yaw}><QuestionMark at={[0, 0, 0]} k={k} s={s} t={t} /></group>
);
/** a point `d` in front of the camera, `right`/`up` across the view, and the yaw that faces the camera (a sign that
 * stays in frame while the camera moves) */
export const camFront = (pose: { pos: V3; look: V3 }, d: number, right: number, up: number): { at: V3; yaw: number } => {
  const [px, py, pz] = pose.pos, fx = pose.look[0] - px, fy = pose.look[1] - py, fz = pose.look[2] - pz;
  const l = Math.hypot(fx, fy, fz) || 1, hx = Math.hypot(fx, fz) || 1;
  const rx = -fz / hx, rz = fx / hx;
  return { at: [px + (fx / l) * d + rx * right, py + (fy / l) * d + up, pz + (fz / l) * d + rz * right], yaw: Math.atan2(-fx, -fz) };
};
/** the yaw that turns a sign at `at` to face a camera at `cam` */
export const faceYaw = (at: V3, cam: V3) => Math.atan2(cam[0] - at[0], cam[2] - at[2]);

/** three villagers watching from the plot's edge, well away from the hole: one with hands on hips, one shading his
 * eyes, a boy pointing at the rig; each breathes and shifts a little */
export const Villagers: React.FC<{ f: number; at?: V3; face?: V3 }> = ({ f, at = [-15.5, 0, -10.8], face = HOLE }) => {
  const people = [
    { d: [0, 0, 0] as V3, shirt: "#e8e2d0", pose: "hips" },
    { d: [1.1, 0, 0.6] as V3, shirt: "#b8473a", pose: "shade" },
    { d: [-0.9, 0, 0.8] as V3, shirt: "#3f6fa8", pose: "point", s: 0.78 },
  ];
  return (
    <group>
      {people.map((p, i) => {
        const feet: V3 = [at[0] + p.d[0], 0, at[2] + p.d[2]];
        const yaw = -Math.atan2(face[2] - feet[2], face[0] - feet[0]);
        const s = p.s ?? 1;
        const fwd: V3 = [Math.cos(-yaw), 0, Math.sin(-yaw)], side: V3 = [-fwd[2], 0, fwd[0]];
        const pt = (fd: number, sd: number, up: number): V3 => [feet[0] + fwd[0] * fd + side[0] * sd, up, feet[2] + fwd[2] * fd + side[2] * sd];
        const br = 0.01 * Math.sin(f * 0.08 + i * 2);
        const hands: [V3, V3] = p.pose === "hips" ? [pt(0.05, -0.24, 0.96 + br), pt(0.05, 0.24, 0.96 + br)]
          : p.pose === "shade" ? [pt(0.12, -0.08, 1.58 + br), pt(0.05, 0.22, 0.8)]
            : [pt(0.12, -0.2, 0.82), pt(0.62, 0.1, 1.42 + 0.03 * Math.sin(f * 0.1))];
        return <group key={i}><group scale={s} position={[feet[0] * (1 - s), 0, feet[2] * (1 - s)]}><Person feet={feet} yaw={yaw} hands={hands} shirt={p.shirt} lean={0.05} /></group></group>;
      })}
    </group>
  );
};

export default {};
