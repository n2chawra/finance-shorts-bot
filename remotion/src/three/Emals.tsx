// EMALS: the Electromagnetic Aircraft Launch System of USS Gerald R. Ford (CVN 78), and the steam catapult of the older
// carriers it replaces (2026-12-31, for v-20261231-22). Metres, y up, the catapult track along +x (the bow at +x).
//
// Layout (General Atomics 2017/2022; IEEE Spectrum, Jan 2004, "A High-Tech Launch System for Carriers"): a linear
// induction motor's stator segments lie end to end in a trough under the flight deck along the catapult, in two rows
// facing each other; the shuttle runs in the deck slot and carries the motor's armature, a vertical plate that runs in
// the gap between the two rows; power converters switch the segments on in sequence so a magnetic field travels down the
// track and pulls the plate. The aircraft's nose-gear launch bar hooks over the shuttle. The energy for a launch is held
// in the spinning rotors of generators below deck, charged from the ship's power and drained into the stator in a pulse
// of a few seconds. A steam catapult (Nimitz class): steam from the ship's reactor plant is held in a receiver tank and
// let by the launch valves into two slotted cylinders under the track, whose pistons are tied to the shuttle; a water
// brake stops them at the bow end, and steam vents from the track after a launch.
//
// Pieces: `FordDeck` (the bow of the flight deck at night or by day, its catapult tracks, see-through and lifting cover
// plates over each trough, markings and lights, island), `EmalsTrough` (the trough: walls, two stator rows of copper
// coils lit by a travelling wave, field arcs, feeders, rails), `EmalsShuttle`, `LaunchBar` (on a Hornet's nose gear),
// `DropTank`, `RotorGen` (an energy-storage generator: ribbed housing that turns to glass, the heavy disk rotor inside),
// `SteamCat` (the steam catapult under an older deck: receiver, launch valves, slotted cylinders, pistons, water brake,
// the steam main from the reactor compartment), `ReactorRoom`, `SteamCloud` (soft lit steam puffs), `DeckHand` (flight
// deck crew in coloured jerseys), `LaunchConsole` (the catapult control station's screen: coil diagram, push sliders),
// `Passage`, `PowerCables`, `JunctionBox`, `HatchDoor`, `NightSky`, `TinyCarrier` (a small drawn carrier for a TV
// screen), `EMALS`, `statorXs`, `waveLit`, `launchX`. Geometry only: no figures, no hull numbers, no lettering.
// Illustrations, not to scale in the moving parts. Not in `index.ts`: import the file.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import type { V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, chrome, copper, glass, paintedMetal, plastic, rubber, screen, steel } from "./materials";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };

// =========================================================================================================================
// layout
// =========================================================================================================================

export const EMALS = {
  /** the track: the shuttle's start and end x (about 94 m, as long as EMALS' launch run) */
  x0: -60, x1: 34,
  /** one stator segment's length; the rows' centre z (either side of the armature plate's gap) */
  seg: 1.6, rowZ: 0.22,
  /** the trough under the deck: half width, depth below its top */
  troughHalf: 0.78, troughD: 1.7,
  /** the deck plate's thickness (the trough's top is this far under the deck top); the slot's width */
  deckT: 0.9, slot: 0.2,
  /** the cover strip over each trough (half width) */
  strip: 1.6,
  /** the deck plan: stern end of the drawn section, the bow, the half width */
  stern: -135, bow: 44, half: 34,
  /** the shuttle's nose-gear hook point ahead of the jet's origin (a Hornet's nose gear is 5.3 m ahead) */
  barX: 6.5,
  colors: {
    deck: "#3c4044", deckDay: "#5a5e62", hull: "#59616a", line: "#e8e6dc", yellow: "#e2b52a", wall: "#58606a",
    core: "#3a3f47", wave: "#3fa9ff", waveHot: "#bfe6ff", steam: "#f4f8ff", cyan: "#38e1ff", amber: "#ffb340",
  },
} as const;

/** The centres of the stator segments along the track. */
export function statorXs(x0: number = EMALS.x0 - 1, x1: number = EMALS.x1 + 1, seg: number = EMALS.seg): number[] {
  const n = Math.max(1, Math.floor((x1 - x0) / seg));
  return Array.from({ length: n }, (_, i) => x0 + (i + 0.5) * seg);
}

/** How lit a segment at `x` is for a wave whose head is at `head`: full over a band `band` metres behind the head,
 * a short soft front ahead of it, dark further back (0 everywhere when `head` is undefined). */
export function waveLit(x: number, head: number | undefined, band = 9, front = 1.2): number {
  if (head === undefined) return 0;
  const d = head - x;
  if (d < -front) return 0;
  if (d < 0) return 1 + d / front;
  if (d < band) return 1 - 0.55 * (d / band);
  return Math.max(0, 0.45 - (d - band) / 6);
}

/** Distance run along the track `g` frames after a launch starts, at `a` metres a frame² (clamped at the track's end
 * plus `past`). */
export function launchX(g: number, a = 0.0167, past = 1e9): number {
  const t = Math.max(0, g);
  return Math.min(past, 0.5 * a * t * t);
}

// =========================================================================================================================
// helpers
// =========================================================================================================================

type Xf = { p: V3; r?: V3; s?: V3 };

const Inst: React.FC<{ items: Xf[]; m: THREE.Material; shadow?: boolean; children: React.ReactNode; order?: number }> = ({ items, m, shadow = false, children, order }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = Math.max(1, items.length);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(it.p[0], it.p[1], it.p[2]);
      const r = it.r ?? [0, 0, 0];
      o.rotation.set(r[0], r[1], r[2]);
      const s = it.s ?? [1, 1, 1];
      o.scale.set(s[0], s[1], s[2]);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.count = items.length;
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} material={m} frustumCulled={false} castShadow={shadow} receiveShadow renderOrder={order}>
      {children}
    </instancedMesh>
  );
};

const addCache = new Map<string, THREE.MeshBasicMaterial>();
/** An additive, unlit glow (light on top of a part): cached by colour and quantised opacity. */
function addGlow(color: string, opacity = 1): THREE.MeshBasicMaterial {
  const o = Math.round(c01(opacity) * 20) / 20;
  const key = `${color}|${o}`;
  let m = addCache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    addCache.set(key, m);
  }
  return m;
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

const Box: React.FC<{ args: V3; position?: V3; rotation?: V3; material: THREE.Material; radius?: number; shadow?: boolean }> = ({ args, position, rotation, material, radius, shadow = true }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow={shadow} receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

/** A tube along x from x0 to x1 (radius r) at y, z. */
const TubeX: React.FC<{ x0: number; x1: number; y: number; z: number; r: number; material: THREE.Material; seg?: number }> = ({ x0, x1, y, z, r, material, seg = 16 }) => (
  <mesh position={[(x0 + x1) / 2, y, z]} rotation-z={Math.PI / 2} material={material} castShadow receiveShadow>
    <cylinderGeometry args={[r, r, Math.max(0.01, x1 - x0), seg]} />
  </mesh>
);

/** A tube between two points. */
export const Rod3: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number }> = ({ a, b, r, material, seg = 12 }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = d.length() || 0.001;
  const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={qn} material={material} castShadow>
      <cylinderGeometry args={[r, r, L, seg]} />
    </mesh>
  );
};

// =========================================================================================================================
// the night sky over the sea
// =========================================================================================================================

function nightTex(): THREE.CanvasTexture {
  return canvasTex("emals-night", 2048, 1024, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 1024);
    gr.addColorStop(0, "#03060f"); gr.addColorStop(0.42, "#0a1428"); gr.addColorStop(0.5, "#1c2c48"); gr.addColorStop(0.53, "#0d1626"); gr.addColorStop(1, "#04070d");
    g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 1400; i++) {
      const x = random(`ns-x${i}`) * 2048, y = random(`ns-y${i}`) * 470;
      const r = 0.5 + random(`ns-r${i}`) * 1.3;
      g.fillStyle = `rgba(230,238,255,${0.25 + random(`ns-a${i}`) * 0.7})`;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // a low moon glow and its haze on the horizon
    const mg = g.createRadialGradient(1500, 330, 4, 1500, 330, 160);
    mg.addColorStop(0, "rgba(255,250,235,1)"); mg.addColorStop(0.08, "rgba(240,240,230,0.9)"); mg.addColorStop(0.2, "rgba(170,190,230,0.25)"); mg.addColorStop(1, "rgba(60,80,120,0)");
    g.fillStyle = mg; g.fillRect(1300, 150, 400, 380);
  });
}

/** A dark sky dome with stars, a low moon and a lighter horizon band (unfogged; it hides the stage's own sky). */
export const NightSky: React.FC<{ r?: number; spin?: number }> = ({ r = 700, spin = 0 }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => { if (o.userData?.sky) o.visible = false; });
  });
  return (
    <mesh scale={r} rotation-y={spin} renderOrder={-1}>
      <sphereGeometry args={[1, 48, 32]} />
      <meshBasicMaterial map={nightTex()} side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/** Dark night water: a big glossy plane with moving glints (y = 0 is its surface). */
export const NightSea: React.FC<{ t: number; color?: string }> = ({ t, color = "#0b1726" }) => {
  const tex = useMemo(() => canvasTex("emals-sea", 512, 512, (g) => {
    g.fillStyle = "#808890"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = random(`sw-x${i}`) * 512, y = random(`sw-y${i}`) * 512;
      g.fillStyle = `rgba(${random(`sw-c${i}`) > 0.5 ? "230,235,245" : "40,45,55"},${0.2 + random(`sw-a${i}`) * 0.4})`;
      g.beginPath(); g.ellipse(x, y, 6 + random(`sw-w${i}`) * 18, 1 + random(`sw-h${i}`) * 2, 0, 0, Math.PI * 2); g.fill();
    }
  }), []);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 60);
  tex.offset.set((t * 0.0006) % 1, (t * 0.0002) % 1);
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[3000, 3000]} />
      <meshStandardMaterial color={color} roughnessMap={tex} roughness={0.35} metalness={0.3} />
    </mesh>
  );
};

// =========================================================================================================================
// the trough: two rows of stator coils under the slot
// =========================================================================================================================

export type EmalsTroughProps = {
  /** the wave's head x (undefined: all dark) and the lit band's length behind it */
  head?: number; band?: number;
  /** a glow on every coil 0..1 (a "row lighting up" or a label's highlight), on top of the wave */
  lit?: number;
  /** one segment index to highlight (a label's segment) and its strength */
  pick?: number; pickK?: number;
  /** field arcs over the lit coils 0..1 */
  field?: number;
  /** the shuttle's x (its centre); undefined: no shuttle */
  shuttle?: number;
  /** leave the near (+z) wall out so the coils show side-on */
  open?: boolean;
  /** the walls turn to glass 0..1 */
  see?: number;
  /** a timed pattern: a function of the segment index for a blink (overrides the wave where higher) */
  pattern?: (i: number) => number;
  f?: number; hit?: number[];
  x0?: number; x1?: number;
};

/** The catapult trough in its own frame: top at y = 0 (just under the deck plates), centred on z = 0, along x. */
export const EmalsTrough: React.FC<EmalsTroughProps> = ({
  head, band = 9, lit = 0, pick, pickK = 0, field = 0, shuttle, open = false, see = 0, pattern, f = 0, hit, x0 = EMALS.x0 - 1, x1 = EMALS.x1 + 1,
}) => {
  const C = EMALS.colors;
  const xs = useMemo(() => statorXs(x0, x1), [x0, x1]);
  const H = EMALS.troughD, W = EMALS.troughHalf, L = x1 - x0, xc = (x0 + x1) / 2;
  const seeK = q(see, 10);
  const wallM = seeK > 0.05 ? glass("#a8c8e0", { opacity: 0.35 * (1 - seeK) + 0.12 }) : paintedMetal(C.wall);
  const floorM = paintedMetal("#4b525a");
  const coreM = steel(C.core);
  const cuM = copper("#cf7f45");
  const k = 1 + 0.02 * punch(f, hit);
  const levels = xs.map((x, i) => {
    let v = Math.max(waveLit(x, head, band), c01(lit));
    if (pattern) v = Math.max(v, c01(pattern(i)));
    if (pick === i) v = Math.max(v, c01(pickK));
    return v;
  });
  // per segment: three coil end-turns on the top of each row's core (flattened tori), and their glow when lit
  const coilItems = useMemo(() => {
    const out: Xf[] = [];
    xs.forEach((x) => [-1, 1].forEach((s) => [-0.48, 0, 0.48].forEach((dx) => out.push({ p: [x + dx, -0.24, s * EMALS.rowZ], r: [Math.PI / 2, 0, 0], s: [1.35, 1, 1] }))));
    return out;
  }, [xs]);
  const glowItems: Xf[] = [];
  const hotItems: Xf[] = [];
  xs.forEach((x, i) => {
    const v = levels[i]!;
    if (v < 0.04) return;
    [-1, 1].forEach((s) => [-0.48, 0, 0.48].forEach((dx) => {
      const it: Xf = { p: [x + dx, -0.24, s * EMALS.rowZ], r: [Math.PI / 2, 0, 0], s: [1.35 * (0.9 + 0.2 * v), 1, 1 + 0.6 * v] };
      (v > 0.7 ? hotItems : glowItems).push(it);
    }));
  });
  // field arcs: loops across the gap over the brightest segments
  const arcItems: Xf[] = [];
  if (field > 0.02) xs.forEach((x, i) => {
    const v = levels[i]! * field;
    if (v < 0.25) return;
    [-0.35, 0.35].forEach((dx, j) => arcItems.push({ p: [x + dx, -0.2, 0], r: [0, Math.PI / 2, 0], s: [0.9 + 0.5 * v + 0.08 * Math.sin(f / 3 + i + j), 0.7 + 0.9 * v, 1] }));
  });
  const ribs = useMemo(() => Array.from({ length: Math.floor(L / 3.2) }, (_, i) => x0 + 1.6 + i * 3.2), [L, x0]);
  const feederItems = useMemo(() => xs.flatMap((x) => [-1, 1].map((s) => ({ p: [x, -1.18, s * (W - 0.16)] as V3 }))), [xs, W]);
  return (
    <group scale={k}>
      {/* the trough: floor, far wall, near wall unless open, the top flanges the cover plates rest on */}
      <Box args={[L, 0.08, 2 * W + 0.2]} position={[xc, -H, 0]} material={floorM} shadow={false} />
      <Box args={[L, H, 0.08]} position={[xc, -H / 2, -W]} material={wallM} shadow={false} />
      {!open && <Box args={[L, H, 0.08]} position={[xc, -H / 2, W]} material={wallM} shadow={false} />}
      <Inst items={ribs.flatMap((x) => [{ p: [x, -H / 2, -W - 0.09] as V3 }, ...(open ? [] : [{ p: [x, -H / 2, W + 0.09] as V3 }])])} m={paintedMetal("#4d555d")}>
        <boxGeometry args={[0.16, H, 0.12]} />
      </Inst>
      {/* the stator rows: laminated iron cores, a groove between segments, copper coil end-turns on top */}
      <Inst items={xs.flatMap((x) => [-1, 1].map((s) => ({ p: [x, -0.78, s * EMALS.rowZ] as V3 })))} m={coreM} shadow>
        <boxGeometry args={[EMALS.seg - 0.07, 1.0, 0.24]} />
      </Inst>
      <Inst items={xs.flatMap((x) => [-1, 1].flatMap((s) => [-0.3, -0.1, 0.1, 0.3].map((dy) => ({ p: [x, -0.78 + dy, s * (EMALS.rowZ + 0.122)] as V3 }))))} m={paintedMetal("#22262c")}>
        <boxGeometry args={[EMALS.seg - 0.12, 0.012, 0.004]} />
      </Inst>
      <Inst items={coilItems} m={cuM} shadow>
        <torusGeometry args={[0.14, 0.045, 8, 20]} />
      </Inst>
      {glowItems.length > 0 && (
        <Inst items={glowItems} m={addGlow(C.wave, 0.85)} order={2}>
          <torusGeometry args={[0.14, 0.06, 8, 20]} />
        </Inst>
      )}
      {hotItems.length > 0 && (
        <Inst items={hotItems} m={addGlow(C.waveHot, 1)} order={2}>
          <torusGeometry args={[0.14, 0.065, 8, 20]} />
        </Inst>
      )}
      {/* a soft blue light pool on the trough floor under the lit band */}
      {head !== undefined && (
        <mesh position={[head - band / 2, -H + 0.05, 0]} rotation-x={-Math.PI / 2} material={addGlow(C.wave, 0.35)}>
          <planeGeometry args={[band + 2, 2 * W]} />
        </mesh>
      )}
      {arcItems.length > 0 && (
        <Inst items={arcItems} m={addGlow("#9fd6ff", 0.7)} order={3}>
          <torusGeometry args={[0.3, 0.012, 6, 24, Math.PI]} />
        </Inst>
      )}
      {/* power feeders: a cable from each segment down the wall into the busbar trays along the floor */}
      <Inst items={feederItems} m={rubber("#202328")}>
        <cylinderGeometry args={[0.035, 0.035, 0.9, 8]} />
      </Inst>
      {[-1, 1].map((s) => (open && s > 0 ? null : (
        <group key={s}>
          <TubeX x0={x0} x1={x1} y={-H + 0.2} z={s * (W - 0.16)} r={0.07} material={rubber("#1b1d21")} />
          <TubeX x0={x0} x1={x1} y={-H + 0.36} z={s * (W - 0.16)} r={0.05} material={copper("#b8703c")} />
        </group>
      )))}
      {/* the shuttle's rails along the top inner edges */}
      {[-1, 1].map((s) => <Box key={s} args={[L, 0.12, 0.12]} position={[xc, -0.1, s * 0.42]} material={steel("#8e959c")} radius={0.01} />)}
      {shuttle !== undefined && <EmalsShuttle x={shuttle} f={f} hit={hit} />}
    </group>
  );
};

/** The shuttle in the trough's frame (top y = 0): the armature plate in the gap between the rows, the carriage on its
 * rollers, the neck through the slot and, above the deck (y = deckT), the tow block with its notch for the launch bar. */
export const EmalsShuttle: React.FC<{ x: number; f?: number; hit?: number[]; lit?: number }> = ({ x, f = 0, hit, lit = 0 }) => {
  const al = brushedAluminium("#c9ced6");
  const body = paintedMetal("#c9a227");
  const dark = steel("#5c636b");
  const T = EMALS.deckT;
  const k = 1 + 0.06 * punch(f, hit);
  return (
    <group position={[x, 0, 0]} scale={k}>
      {/* the armature: a thick aluminium plate hanging in the gap */}
      <Box args={[3.2, 0.95, 0.07]} position={[0, -0.78, 0]} material={al} radius={0.02} />
      {[-1.2, -0.4, 0.4, 1.2].map((dx) => <Box key={dx} args={[0.06, 0.8, 0.09]} position={[dx, -0.74, 0]} material={dark} radius={0.01} />)}
      {/* carriage and rollers */}
      <Box args={[3.4, 0.22, 0.74]} position={[0, -0.06, 0]} material={dark} radius={0.04} />
      {[-1.3, -0.45, 0.45, 1.3].flatMap((dx) => [-1, 1].map((s) => (
        <mesh key={`${dx}${s}`} position={[dx, -0.1, s * 0.42]} rotation-x={Math.PI / 2} material={rubber("#2a2c30")}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 14]} />
        </mesh>
      )))}
      {/* the neck through the slot and the tow block on the deck */}
      <Box args={[2.2, T + 0.1, 0.12]} position={[0, T / 2, 0]} material={dark} radius={0.02} />
      <Box args={[1.6, 0.24, 0.34]} position={[0, T + 0.12, 0]} material={body} radius={0.06} />
      <Box args={[0.5, 0.12, 0.3]} position={[0.95, T + 0.06, 0]} material={body} radius={0.04} />
      <Box args={[0.14, 0.18, 0.36]} position={[0.6, T + 0.3, 0]} material={steel("#a8aeb4")} radius={0.03} />
      {lit > 0.02 && <mesh position={[0, T + 0.13, 0]} material={addGlow(EMALS.colors.cyan, 0.6 * lit)}><boxGeometry args={[1.7, 0.3, 0.42]} /></mesh>}
    </group>
  );
};

// =========================================================================================================================
// the flight deck's bow
// =========================================================================================================================

const deckMats = new Map<string, THREE.MeshStandardMaterial>();
/** The flight deck's surface: non-skid with darker worn lanes, tyre streaks, panel seams and a grid of tie-down
 * points, 16 m to a tile (the extruded deck's UVs are in metres). */
function deckMat(day: boolean): THREE.MeshStandardMaterial {
  const key = day ? "day" : "night";
  const hit = deckMats.get(key);
  if (hit) return hit;
  const base: [number, number, number] = day ? [92, 96, 100] : [52, 56, 61];
  const tex = canvasTex(`emals-deck-${key}`, 1024, 1024, (g) => {
    g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26000; i++) {
      const v = (random(`dk-v${i}`) - 0.5) * 36;
      g.fillStyle = `rgba(${base[0] + v},${base[1] + v},${base[2] + v},0.55)`;
      g.fillRect(random(`dk-x${i}`) * 1024, random(`dk-y${i}`) * 1024, 2 + random(`dk-s${i}`) * 3, 2 + random(`dk-t${i}`) * 3);
    }
    // worn, darker lanes and tyre streaks along x
    for (let i = 0; i < 70; i++) {
      const y = random(`dk-ly${i}`) * 1024, w = 6 + random(`dk-lw${i}`) * 30;
      g.fillStyle = `rgba(18,20,24,${0.05 + random(`dk-la${i}`) * 0.12})`;
      g.fillRect(random(`dk-lx${i}`) * 600 - 100, y, 300 + random(`dk-ll${i}`) * 700, w);
    }
    // panel seams every 4 m
    g.strokeStyle = "rgba(20,22,26,0.55)"; g.lineWidth = 2;
    for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.stroke(); g.beginPath(); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke(); }
    // tie-down points every 2 m
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      const x = 64 + a * 128, y = 64 + b * 128;
      g.fillStyle = "rgba(14,15,18,0.85)"; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(150,156,162,0.6)"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.stroke();
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / 16, 1 / 16);
  tex.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0.15 });
  deckMats.set(key, m);
  return m;
}

function deckPlan(): [number, number][] {
  const { stern, bow, half } = EMALS;
  return [[stern, -half], [12, -half], [32, -26], [bow, -10], [bow, 12], [36, 25], [12, half], [stern, half]];
}

export type TrackState = {
  z: number;
  /** wave head x and band; a uniform glow on all coils; a timed pattern */
  head?: number; band?: number; lit?: number; pattern?: (i: number) => number;
  /** field arcs 0..1, the shuttle x, a highlighted segment */
  field?: number; shuttle?: number; pick?: number; pickK?: number;
  /** cover plates see-through 0..1 over [seeX0, seeX1]; plates lift off 0..1 (staggered from `liftFrom`) */
  see?: number; seeX?: [number, number]; lift?: number; liftFrom?: number;
  /** the track's lamps glow 0..1 (white dashes along the slot) */
  lamps?: number;
  /** the trough itself is drawn (default true); its near (+z) wall left out */
  trough?: boolean; open?: boolean;
  /** steam: the older carrier's slot and the steam catapult under it instead (see SteamCat) */
  hit?: number[];
};

export type FordDeckProps = {
  f?: number;
  tracks?: TrackState[];
  /** day: the older carrier's lighter deck and no lamps */
  day?: boolean;
  /** the island and its lights (default true), its x */
  island?: boolean; islandX?: number;
  /** how bright the deck's floodlights and edge lights are */
  lights?: number;
  /** the hull under the deck down to the sea at y = -hullD (its top stays clear of the troughs); false for none (a
   * cut-away scene draws its own) */
  hullD?: number; hull?: boolean;
  /** the flight deck slab turns to faint glass 0..1 (a cut-away: what is under the deck shows through it) */
  ghost?: number;
  /** extra things under the deck in the deck's frame */
  children?: React.ReactNode;
};

/** The flight deck's bow section in its own frame: deck top y = 0, the bow at +x, catapult tracks along x at each
 * track's z, each with its cover strip over the trough (`EmalsTrough` drawn under it unless `trough: false`). */
export const FordDeck: React.FC<FordDeckProps> = ({ f = 0, tracks = [{ z: 0 }], day = false, island = true, islandX = -100, lights = 1, hullD = 18, hull: showHull = true, ghost = 0, children }) => {
  const C = EMALS.colors;
  const T = EMALS.deckT, SW = EMALS.strip;
  const zs = tracks.map((t) => t.z).join(",");
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    deckPlan().forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    tracks.forEach((t) => {
      const h = new THREE.Path();
      const a = EMALS.x0 - 4, b = EMALS.x1 + 2;
      h.moveTo(a, -(t.z - SW)); h.lineTo(b, -(t.z - SW)); h.lineTo(b, -(t.z + SW)); h.lineTo(a, -(t.z + SW)); h.closePath();
      s.holes.push(h);
    });
    const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 8 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -T, 0);
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zs]);
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    deckPlan().forEach(([x, z], i) => (i ? s.lineTo(x * 0.97 - 2, -z * 0.8) : s.moveTo(x * 0.97 - 2, -z * 0.8)));
    const top = T + EMALS.troughD + 0.4;
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.5, hullD - top), bevelEnabled: false, curveSegments: 8 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -hullD, 0);
    return g;
  }, [hullD]);
  const gk = q(ghost, 10);
  const deckM = gk > 0.05 ? glass(day ? "#dfe8ef" : "#9fb4c8", { opacity: 0.6 - 0.48 * gk }) : deckMat(day);
  const L = lights;
  const edge: V3[] = [];
  const plan = deckPlan();
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i]!, b = plan[(i + 1) % plan.length]!;
    if (a[0] === EMALS.stern && b[0] === EMALS.stern) continue;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
    for (let j = 0; j < n; j++) edge.push([a[0] + ((b[0] - a[0]) * j) / n, 0.08, a[1] + ((b[1] - a[1]) * j) / n]);
  }
  return (
    <group>
      <mesh geometry={geo} material={deckM} receiveShadow castShadow={gk <= 0.05} />
      {showHull && <mesh geometry={hull} material={paintedMetal(C.hull)} receiveShadow />}
      {/* the gallery deck's dark side band between the flight deck and the hull */}
      {showHull && <mesh position={[(EMALS.stern + 30) / 2, -(T + EMALS.troughD + 0.4) / 2 - 0.2, -EMALS.half * 0.8 - 0.05]} material={paintedMetal("#2b3036")}><planeGeometry args={[EMALS.stern * -1 + 30, T + EMALS.troughD]} /></mesh>}
      {/* painted lines: the foul lines and each catapult's centre and edge lines, the bow's edge stripe */}
      {tracks.map((t, i) => (
        <group key={`m${i}`}>
          {[-1, 1].map((s) => <mesh key={s} position={[(EMALS.x0 + EMALS.x1) / 2, 0.012, t.z + s * (SW + 0.35)]} rotation-x={-Math.PI / 2} material={mat("white", C.line, { roughness: 0.8 })}><planeGeometry args={[EMALS.x1 - EMALS.x0 + 6, 0.18]} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`y${s}`} position={[(EMALS.x0 + EMALS.x1) / 2 - 4, 0.012, t.z + s * (SW + 3.6)]} rotation-x={-Math.PI / 2} material={mat("white", C.yellow, { roughness: 0.8 })}><planeGeometry args={[EMALS.x1 - EMALS.x0 - 8, 0.22]} /></mesh>)}
          {/* the jet blast deflector behind the shuttle's start, lowered flat into the deck */}
          <Box args={[0.25, 0.08, 10]} position={[EMALS.x0 - 15, 0.04, t.z]} material={paintedMetal("#4a4f55")} radius={0.02} shadow={false} />
          <Box args={[5, 0.05, 10]} position={[EMALS.x0 - 12.5, 0.025, t.z]} material={paintedMetal("#2f3236")} radius={0.01} shadow={false} />
          <TrackStrip t={t} day={day} f={f} />
        </group>
      ))}
      {!day && <Inst items={edge.map((p) => ({ p }))} m={glow(L > 0.5 ? "#6fb4ff" : "#2c4e78", 1)}><sphereGeometry args={[0.12, 8, 6]} /></Inst>}
      {island && <Island x={islandX} day={day} lights={L} />}
      {children}
    </group>
  );
};

/** One track's cover strip (plates in 4 m lengths with the slot between their halves) and its trough. */
const TrackStrip: React.FC<{ t: TrackState; day: boolean; f: number }> = ({ t, day, f }) => {
  const C = EMALS.colors;
  const T = EMALS.deckT, SW = EMALS.strip, half = EMALS.slot / 2;
  const a = EMALS.x0 - 4, b = EMALS.x1 + 2;
  const n = Math.round((b - a) / 4);
  const plateM = paintedMetal(day ? C.deckDay : C.deck);
  const see = q(t.see ?? 0, 10);
  const [sx0, sx1] = t.seeX ?? [a, b];
  const clearM = glass("#9fd8ff", { opacity: 0.1 + 0.35 * (1 - see) });
  const lift = t.lift ?? 0;
  const lamps = t.lamps ?? (day ? 0 : 0.8);
  return (
    <group position={[0, 0, t.z]}>
      {Array.from({ length: n }, (_, i) => {
        const x = a + (i + 0.5) * 4;
        const inSee = see > 0.04 && x >= sx0 - 2 && x <= sx1 + 2;
        const lk = sm((lift * (n + 6) - (i - (t.liftFrom ?? 0) * n) * 0.6) / 5);
        if (lk > 0.98) return null;
        return [-1, 1].map((s) => {
          const w = SW - half;
          return (
            <group key={`${i}${s}`} position={[x, 2.5 * lk, s * (half + w / 2 + 2.6 * lk)]} rotation-x={s * 1.1 * lk}>
              <mesh position={[0, -T / 2, 0]} material={inSee ? clearM : plateM} receiveShadow castShadow={!inSee}>
                <BevelGeometry args={[3.94, T, w]} radius={0.03} />
              </mesh>
              {inSee && <mesh position={[0, 0.005, -s * (w / 2 - 0.03)]} material={addGlow(C.cyan, 0.9)}><boxGeometry args={[3.94, 0.02, 0.05]} /></mesh>}
            </group>
          );
        });
      })}
      {/* the slot's lamps: short white dashes every 4 m (EMALS' track lights) */}
      {lamps > 0.02 && <Inst items={Array.from({ length: n }, (_, i) => ({ p: [a + i * 4 + 2, 0.02, -half - 0.12] as V3 }))} m={glow("#f6f2e6", q(lamps))}><boxGeometry args={[0.4, 0.04, 0.08]} /></Inst>}
      {t.trough !== false && (
        <group position={[0, -T, 0]}>
          <EmalsTrough open={t.open} head={t.head} band={t.band} lit={t.lit} pattern={t.pattern} field={t.field} shuttle={t.shuttle} pick={t.pick} pickK={t.pickK} f={f} hit={t.hit} />
        </group>
      )}
    </group>
  );
};

/** The island: a tall grey block with its bridge windows and flood lamps, a mast and radar faces. */
const Island: React.FC<{ x: number; day: boolean; lights: number }> = ({ x, day, lights }) => {
  const M = paintedMetal(day ? "#7f878e" : "#5d656c");
  const win = day ? mat("glossy", "#26303a", { roughness: 0.2 }) : glow("#ffd9a0", 0.6 + 0.4 * q(lights));
  return (
    <group position={[x, 0, 27]}>
      <Box args={[24, 14, 8]} position={[0, 7, 0]} material={M} radius={0.3} />
      <Box args={[16, 6, 7]} position={[2, 17, 0]} material={M} radius={0.3} />
      {[11.5, 18.5].map((y) => <mesh key={y} position={[2, y, -3.56]} material={win}><boxGeometry args={[14, 0.9, 0.05]} /></mesh>)}
      <mesh position={[0, 4, -4.03]} material={win}><boxGeometry args={[20, 0.5, 0.05]} /></mesh>
      {/* radar faces and the mast */}
      {[-1, 1].map((s) => <Box key={s} args={[3.6, 3.6, 0.3]} position={[2 + s * 5, 17, -3.6]} material={paintedMetal("#4f575e")} radius={0.1} />)}
      <Rod3 a={[3, 20, 0]} b={[3, 30, 0]} r={0.35} material={M} />
      {[23, 26, 29].map((y) => <Box key={y} args={[4, 0.25, 0.25]} position={[3, y, 0]} material={M} radius={0.05} />)}
      {!day && <mesh position={[3, 30.4, 0]} material={glow("#ff3b30", 1)}><sphereGeometry args={[0.35, 10, 8]} /></mesh>}
      {!day && lights > 0.05 && [-8, 0, 8].map((dx) => <pointLight key={dx} position={[dx, 12, -6]} intensity={180 * lights} distance={70} decay={1.6} color="#ffe2b8" />)}
    </group>
  );
};

// =========================================================================================================================
// on the jet
// =========================================================================================================================

/** A Hornet's launch bar in the jet's frame (nose gear at [5.3, -1.72, 0], wheels on y = -2.0): `down` 0 raised .. 1
 * lowered onto the shuttle, `lit` glows it. */
export const LaunchBar: React.FC<{ down?: number; lit?: number }> = ({ down = 1, lit = 0 }) => {
  const L = 1.18;
  const m = lit > 0.05 ? glow(EMALS.colors.amber, 0.6 + 0.4 * q(lit)) : steel("#b5bbc1");
  // pivot on the nose strut; lowered, the tip rests on the deck ahead of the nose wheel (about [6.4, -1.93])
  return (
    <group position={[5.32, -1.45, 0]} rotation-z={1.15 + 0.6 * (1 - c01(down))}>
      <mesh position={[0, -L / 2, 0]} material={m} castShadow><boxGeometry args={[0.08, L, 0.1]} /></mesh>
      <mesh position={[0, -L, 0]} material={m}><boxGeometry args={[0.16, 0.08, 0.16]} /></mesh>
    </group>
  );
};

/** An external fuel tank under a wing (in the jet's frame at `at`), nose toward +x. */
export const DropTank: React.FC<{ at: V3; len?: number; r?: number }> = ({ at, len = 3.6, r = 0.32 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const rr = r * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + u * 0.96)), 0.55);
      pts.push(new THREE.Vector2(Math.max(0.001, rr), (u - 0.5) * len));
    }
    return new THREE.LatheGeometry(pts, 24);
  }, [len, r]);
  return (
    <group position={at}>
      <mesh geometry={geo} rotation-z={-Math.PI / 2} material={paintedMetal("#8f979e")} castShadow />
      <Box args={[0.9, 0.42, 0.06]} position={[0.1, r + 0.2, 0]} material={paintedMetal("#7c848b")} radius={0.02} />
      {[0, 1, 2].map((i) => <Box key={i} args={[0.42, 0.04, 0.42]} position={[-len / 2 + 0.25, 0, 0]} rotation={[(i * Math.PI) / 3, 0, 0]} material={paintedMetal("#7c848b")} radius={0.01} />)}
    </group>
  );
};

// =========================================================================================================================
// the energy-storage generator
// =========================================================================================================================

export type RotorGenProps = {
  /** rotor angle (radians), a motion blur 0..1 when it spins fast */
  spin?: number; blur?: number;
  /** the housing turns to glass 0..1 */
  see?: number;
  /** stored energy glow between rotor and stator 0..1; `drain` pulls it out as a brighter rim flash */
  charge?: number; drain?: number;
  /** the feed cables in the terminal box glow 0..1 (power in) */
  feed?: number;
  f?: number; hit?: number[];
};

/** One energy-storage generator, axis along x, standing on y = 0, about 4.4 m long and 3 m tall: a bedplate, two
 * bearing pedestals, a ribbed housing with end bells and a terminal box on top; inside, a heavy rotor of four thick
 * disks with magnets round their rims on one shaft. */
export const RotorGen: React.FC<RotorGenProps> = ({ spin = 0, blur = 0, see = 0, charge = 0, drain = 0, feed = 0, f = 0, hit }) => {
  const R = 1.25, Lh = 2.6, y = 1.55;
  const seeK = q(see, 10);
  const shell = seeK > 0.05 ? xray("#9fd2ff", 0.25 + 0.75 * (1 - seeK)) : paintedMetal("#56677a");
  const k = 1 + 0.02 * punch(f, hit);
  const b = q(blur, 10);
  const magnets = useMemo(() => {
    const out: Xf[] = [];
    [-0.9, -0.3, 0.3, 0.9].forEach((x) => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        out.push({ p: [x, Math.cos(a) * 0.98, Math.sin(a) * 0.98], r: [a, 0, 0] });
      }
    });
    return out;
  }, []);
  const ribs = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ p: [-Lh / 2 + 0.15 + (i * (Lh - 0.3)) / 8, 0, 0] as V3, r: [0, Math.PI / 2, 0] as V3 })), []);
  return (
    <group scale={k}>
      <Box args={[5.2, 0.3, 2.6]} position={[0, 0.15, 0]} material={paintedMetal("#3f474f")} radius={0.05} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 2.05, 0, 0]}>
          <Box args={[0.5, y + 0.1, 0.9]} position={[0, (y + 0.1) / 2 + 0.3, 0]} material={paintedMetal("#4a535c")} radius={0.05} />
          <mesh position={[0, y, 0]} rotation-z={Math.PI / 2} material={steel("#9aa1a8")}><cylinderGeometry args={[0.32, 0.32, 0.6, 20]} /></mesh>
        </group>
      ))}
      <group position={[0, y, 0]}>
        {/* the rotor: shaft, four thick disks, magnets round their rims, a white stripe on each face so the turn reads */}
        <group rotation-x={spin}>
          <TubeX x0={-2.4} x1={2.4} y={0} z={0} r={0.16} material={steel("#a7adb3")} />
          {[-0.9, -0.3, 0.3, 0.9].map((x) => (
            <group key={x}>
              <mesh position={[x, 0, 0]} rotation-z={Math.PI / 2} material={steel("#7d858d")} castShadow><cylinderGeometry args={[1.02, 1.02, 0.5, 40]} /></mesh>
              {b < 0.6 && <mesh position={[x + 0.255, 0.5, 0]} material={paintedMetal("#f2f0ea")}><boxGeometry args={[0.01, 0.95, 0.12]} /></mesh>}
            </group>
          ))}
          <Inst items={magnets} m={paintedMetal("#7a2b26")}><boxGeometry args={[0.46, 0.08, 0.26]} /></Inst>
        </group>
        {b > 0.05 && [-0.9, -0.3, 0.3, 0.9].map((x) => (
          <mesh key={`bl${x}`} position={[x + 0.27, 0, 0]} rotation-y={Math.PI / 2} material={addGlow("#c9d6e6", 0.18 * b)}>
            <ringGeometry args={[0.2, 1.0, 40]} />
          </mesh>
        ))}
        {/* the stored energy: a glowing ring in the air gap round the rotor */}
        {charge + drain > 0.03 && (
          <mesh rotation-y={Math.PI / 2} material={addGlow(drain > 0.3 ? "#e6f6ff" : EMALS.colors.wave, 0.25 + 0.5 * c01(charge) + 0.5 * c01(drain))}>
            <cylinderGeometry args={[1.12, 1.12, Lh - 0.3, 40, 1, true]} />
          </mesh>
        )}
        {/* the housing: shell, ribs, end bells */}
        <mesh rotation-z={Math.PI / 2} material={shell} castShadow={seeK < 0.05}><cylinderGeometry args={[R, R, Lh, 40, 1, true]} /></mesh>
        {seeK < 0.5 && <Inst items={ribs} m={paintedMetal("#4b5b6c")}><torusGeometry args={[R + 0.04, 0.06, 6, 40]} /></Inst>}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (Lh / 2 + 0.05), 0, 0]} rotation-z={(s * Math.PI) / 2} material={shell}>
            <sphereGeometry args={[R, 32, 12, 0, Math.PI * 2, 0, 0.55]} />
          </mesh>
        ))}
        {/* the terminal box and its three cables going up */}
        <Box args={[1.0, 0.5, 0.9]} position={[0, R + 0.22, 0]} material={paintedMetal("#45505b")} radius={0.05} />
        {[-0.3, 0, 0.3].map((z) => (
          <mesh key={z} position={[0, R + 1.6, z]} material={feed > 0.05 ? glow(EMALS.colors.cyan, 0.4 + 0.6 * q(feed)) : rubber("#1d1f23")}>
            <cylinderGeometry args={[0.07, 0.07, 2.4, 10]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// =========================================================================================================================
// the steam catapult under an older carrier's deck
// =========================================================================================================================

export const STEAM = {
  /** the cylinders' centre y (deck frame) and their z; radius */
  cylY: -1.05, cylZ: 0.48, cylR: 0.3,
  /** the receiver tank: centre and size */
  recX: -66, recY: -4.6, recR: 1.5, recL: 11,
  /** the reactor compartment's centre (under the receiver, so a tall shot holds deck, receiver and reactor) */
  reactor: [-63, -13.5, 0] as V3,
} as const;

export type SteamCatProps = {
  /** the pistons' x (they carry the shuttle) */
  piston?: number;
  /** cylinders, receiver and pipes turn to glass 0..1 */
  see?: number;
  /** steam in the main and the receiver 0..1; steam in the cylinders behind the pistons 0..1 */
  main?: number; fill?: number;
  /** the launch valves open 0..1 */
  valve?: number;
  f?: number; hit?: number[];
};

/** The steam catapult in the deck's frame (deck top y = 0, track along x from EMALS.x0 to x1): two slotted cylinders
 * under the slot with their pistons and the shuttle on the deck, the launch valves at the aft end fed by the receiver
 * tank below, the water brake at the bow end, and the lagged steam main going down toward the reactor compartment. */
export const SteamCat: React.FC<SteamCatProps> = ({ piston = EMALS.x0, see = 0, main = 0, fill = 0, valve = 0, f = 0, hit }) => {
  const C = EMALS.colors;
  const { cylY, cylZ, cylR, recX, recY, recR, recL } = STEAM;
  const x0 = EMALS.x0 - 1.5, x1 = EMALS.x1 + 2;
  const seeK = q(see, 10);
  const cylM = seeK > 0.05 ? xray("#cfe2f0", 0.3 + 0.7 * (1 - seeK)) : steel("#80878e");
  const lag = mat("clay", "#d9d6cc", { roughness: 0.9 });
  const steamM = addGlow(C.steam, 0.25 + 0.55 * c01(fill));
  const mainM = main > 0.03 ? addGlow(C.steam, 0.2 + 0.6 * c01(main)) : null;
  const k = 1 + 0.03 * punch(f, hit);
  return (
    <group scale={k}>
      {/* the trough that holds the cylinders */}
      <Box args={[x1 - x0 + 2, 0.08, 2.2]} position={[(x0 + x1) / 2, -1.7, 0]} material={paintedMetal("#4f565d")} shadow={false} />
      <Box args={[x1 - x0 + 2, 1.7, 0.08]} position={[(x0 + x1) / 2, -0.85, -1.1]} material={paintedMetal("#5a6168")} shadow={false} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <TubeX x0={x0} x1={x1} y={cylY} z={s * cylZ} r={cylR} material={cylM} seg={24} />
          {/* the sealing strip along each cylinder's top slot */}
          <Box args={[x1 - x0, 0.03, 0.06]} position={[(x0 + x1) / 2, cylY + cylR + 0.01, s * cylZ]} material={steel("#5b6168")} radius={0.008} shadow={false} />
          {/* flanged joints every 6 m */}
          <Inst items={Array.from({ length: Math.floor((x1 - x0) / 6) }, (_, i) => ({ p: [x0 + 3 + i * 6, cylY, s * cylZ] as V3, r: [0, Math.PI / 2, 0] as V3 }))} m={steel("#6c737a")}>
            <torusGeometry args={[cylR + 0.02, 0.045, 6, 24]} />
          </Inst>
          {/* the steam behind the piston */}
          {fill > 0.02 && piston > x0 + 0.3 && <TubeX x0={x0} x1={piston - 0.6} y={cylY} z={s * cylZ} r={cylR * 0.92} material={steamM} />}
          {/* the piston, its spear and the connector up through the slot */}
          <group position={[piston, cylY, s * cylZ]}>
            <mesh rotation-z={Math.PI / 2} material={steel("#b9bfc5")} castShadow><cylinderGeometry args={[cylR * 0.95, cylR * 0.95, 1.2, 24]} /></mesh>
            <mesh position={[0.95, 0, 0]} rotation-z={-Math.PI / 2} material={paintedMetal("#a8382e")}><coneGeometry args={[cylR * 0.6, 0.8, 20]} /></mesh>
            <Box args={[0.7, 0.6, 0.08]} position={[0, cylR + 0.25, 0]} material={steel("#5c636b")} radius={0.02} />
          </group>
        </group>
      ))}
      {/* the shuttle on the deck, joined to both pistons */}
      <group position={[piston, 0, 0]}>
        <Box args={[1.2, 0.9, 1.0]} position={[0, -0.5, 0]} material={steel("#5c636b")} radius={0.04} />
        <Box args={[1.6, 0.24, 0.34]} position={[0, 0.12, 0]} material={paintedMetal("#c9a227")} radius={0.06} />
      </group>
      {/* the water brake at the bow end */}
      {[-1, 1].map((s) => <TubeX key={`wb${s}`} x0={x1 - 0.5} x1={x1 + 4} y={cylY} z={s * cylZ} r={cylR + 0.12} material={paintedMetal("#3e6a8a")} />)}
      {/* the launch valves at the aft end: a valve body on each cylinder with a pipe down to the receiver */}
      {[-1, 1].map((s) => (
        <group key={`lv${s}`} position={[x0 - 0.6, cylY, s * cylZ]}>
          <Box args={[1.1, 0.9, 0.7]} material={paintedMetal("#6b4e2e")} radius={0.06} />
          <mesh position={[0, 0.48 + 0.25 * valve, 0]} material={steel("#c0c5ca")}><cylinderGeometry args={[0.08, 0.08, 0.5, 10]} /></mesh>
          <Rod3 a={[0, -0.4, 0]} b={[recX + recL / 2 - (x0 - 0.6) - 0.5, recY - cylY + recR * 0.6, -s * cylZ]} r={0.18} material={seeK > 0.05 ? cylM : lag} />
          {mainM && <Rod3 a={[0, -0.4, 0]} b={[recX + recL / 2 - (x0 - 0.6) - 0.5, recY - cylY + recR * 0.6, -s * cylZ]} r={0.14} material={mainM} />}
        </group>
      ))}
      {/* the receiver tank */}
      <group position={[recX, recY, 0]}>
        <mesh rotation-z={Math.PI / 2} material={seeK > 0.05 ? xray("#e6eef5", 0.35 + 0.65 * (1 - seeK)) : lag} castShadow><capsuleGeometry args={[recR, recL - 2 * recR, 10, 28]} /></mesh>
        {mainM && <mesh rotation-z={Math.PI / 2} material={mainM}><capsuleGeometry args={[recR * 0.9, recL - 2 * recR, 8, 24]} /></mesh>}
        {[-1, 1].map((s) => <Box key={s} args={[0.5, 1.6, 2.2]} position={[s * 3.2, -recR - 0.5, 0]} material={paintedMetal("#4a5158")} radius={0.04} />)}
      </group>
      {/* the steam main from the reactor plant up to the receiver */}
      <Rod3 a={[recX - 2, recY - recR + 0.1, 0]} b={[STEAM.reactor[0] + 2.5, STEAM.reactor[1] + 3.2, 0]} r={0.32} material={lag} />
      {mainM && <Rod3 a={[recX - 2, recY - recR + 0.1, 0]} b={[STEAM.reactor[0] + 2.5, STEAM.reactor[1] + 3.2, 0]} r={0.26} material={mainM} />}
    </group>
  );
};

/** The reactor compartment deep in the hull (centre at `at`): a shielded room, the reactor pressure vessel with its
 * domed head and drive housings, a tall steam generator and the hot and cold legs between them, lit warm by `glow`
 * 0..1 (lamps and hot steel; no flames: a reactor plant makes steam without fire). */
export const ReactorRoom: React.FC<{ at: V3; glowK?: number; f?: number; hit?: number[]; dark?: boolean }> = ({ at, glowK = 0, f = 0, hit, dark = false }) => {
  const k = 1 + 0.02 * punch(f, hit);
  const shield = mat("clay", dark ? "#45474c" : "#8e8a80", { roughness: 0.95 });
  const vessel = steel("#9aa2aa");
  const warm = q(glowK);
  return (
    <group position={at} scale={k}>
      <Box args={[11, 0.4, 7]} position={[0, -3.2, 0]} material={shield} />
      <Box args={[11, 6.6, 0.5]} position={[0, 0, -3.3]} material={shield} />
      <Box args={[0.5, 6.6, 7]} position={[-5.3, 0, 0]} material={shield} />
      <Box args={[0.5, 6.6, 7]} position={[5.3, 0, 0]} material={shield} />
      {/* the pressure vessel */}
      <group position={[-1.8, -0.6, 0]}>
        <mesh material={vessel} castShadow><capsuleGeometry args={[1.1, 2.4, 10, 28]} /></mesh>
        <mesh position={[0, 0.3, 0]} rotation-x={Math.PI / 2} material={steel("#6f777f")}><torusGeometry args={[1.14, 0.12, 8, 32]} /></mesh>
        {[-0.5, 0, 0.5].flatMap((x) => [-0.4, 0.4].map((z) => <mesh key={`${x}${z}`} position={[x, 2.6, z]} material={steel("#b4bac0")}><cylinderGeometry args={[0.09, 0.09, 1.2, 10]} /></mesh>))}
      </group>
      {/* the steam generator */}
      <group position={[2.2, 0, 0]}>
        <mesh material={vessel} castShadow><capsuleGeometry args={[0.9, 3.4, 10, 28]} /></mesh>
        <Rod3 a={[0, 2.6, 0]} b={[0.3, 3.6, 0]} r={0.3} material={mat("clay", "#d9d6cc", { roughness: 0.9 })} />
      </group>
      <Rod3 a={[-0.8, -0.4, 0.4]} b={[1.4, -0.9, 0.4]} r={0.25} material={steel("#a26b45")} />
      <Rod3 a={[-0.8, -1.2, -0.4]} b={[1.4, -1.6, -0.4]} r={0.25} material={steel("#5b7a96")} />
      {/* lamps and the warm light of hot steel */}
      {[-3, 3].map((x) => <mesh key={x} position={[x, 3.0, -3.0]} material={glow("#ffe2b0", 0.5 + 0.5 * warm)}><boxGeometry args={[1.6, 0.12, 0.2]} /></mesh>)}
      {warm > 0.02 && <pointLight position={[0, 1.5, 2]} intensity={(dark ? 160 : 60) * warm} distance={16} decay={1.6} color="#ffbf73" />}
      {warm > 0.02 && <mesh position={[-1.8, -0.6, 0]} material={addGlow("#ffb36b", 0.18 * warm)}><capsuleGeometry args={[1.25, 2.4, 8, 24]} /></mesh>}
    </group>
  );
};

/** A cut-away hull below an older carrier's deck (deck frame): side shell behind, deck levels, frames, from x0 to x1,
 * down to `depth`. Children ride inside. */
export const HullCut: React.FC<{ x0: number; x1: number; depth?: number; z?: number; levels?: number[]; tone?: string; children?: React.ReactNode }> = ({ x0, x1, depth = 22, z = -6, levels = [-20], tone, children }) => {
  const L = x1 - x0, xc = (x0 + x1) / 2;
  const wall = paintedMetal(tone ?? "#7d858c");
  const deckM = paintedMetal(tone ? "#3a4148" : "#8f969c");
  return (
    <group>
      <mesh position={[xc, -depth / 2 - 1, z]} material={wall} receiveShadow><planeGeometry args={[L, depth]} /></mesh>
      {levels.map((y) => <Box key={y} args={[L, 0.3, -z * 2]} position={[xc, y, 0]} material={deckM} shadow={false} />)}
      <Inst items={Array.from({ length: Math.floor(L / 4) }, (_, i) => ({ p: [x0 + 2 + i * 4, -depth / 2 - 1, z + 0.12] as V3 }))} m={paintedMetal("#6b737a")}>
        <boxGeometry args={[0.2, depth, 0.24]} />
      </Inst>
      {children}
    </group>
  );
};

// =========================================================================================================================
// steam
// =========================================================================================================================

function puffTex(): THREE.CanvasTexture {
  return canvasTex("emals-puff", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    // many soft lobes, lit from above: brighter tops, a cooler grey underside, soft edges
    for (let i = 0; i < 46; i++) {
      const a = random(`pf-a${i}`) * Math.PI * 2, r = random(`pf-r${i}`) * 62;
      const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.8;
      const rr = 30 + random(`pf-s${i}`) * 44;
      const shade = Math.round(205 + 50 * (1 - (y - 60) / 140));
      const gr = g.createRadialGradient(x, y - rr * 0.25, rr * 0.1, x, y, rr);
      gr.addColorStop(0, `rgba(${shade},${shade},${Math.min(255, shade + 6)},0.5)`);
      gr.addColorStop(0.6, `rgba(${shade - 25},${shade - 22},${shade - 15},0.22)`);
      gr.addColorStop(1, "rgba(180,186,196,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
    }
  });
}

export type SteamCloudProps = {
  /** where it starts (the slot's aft end) and how far along +x it spreads */
  at: V3; len?: number;
  /** age 0..1: the puffs boil up, grow, roll forward (+x by `roll`) and thin out */
  k: number; roll?: number; rise?: number;
  n?: number; size?: number; opacity?: number; seed?: string; tint?: string;
  /** frame for a slow churn */
  f?: number;
};

/** A cloud of steam: many soft, shaded puffs (camera-facing sprites) that boil out of a line, swell, roll along and
 * thin out, never grey balls. */
export const SteamCloud: React.FC<SteamCloudProps> = ({ at, len = 30, k, roll = 12, rise = 4, n = 70, size = 2.2, opacity = 1, seed = "steam", tint = "#ffffff", f = 0 }) => {
  const tex = puffTex();
  if (k <= 0.001 || opacity <= 0.01) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const u = random(`${seed}-u${i}`);
        const born = u * 0.45;
        const a = (k - born) / (1 - born);
        if (a <= 0) return null;
        const x = random(`${seed}-x${i}`) * len + roll * a * (0.6 + 0.6 * random(`${seed}-v${i}`));
        const y = 0.4 + rise * Math.pow(a, 0.7) * (0.4 + random(`${seed}-y${i}`)) + 0.2 * Math.sin(f / 17 + i);
        const z = (random(`${seed}-z${i}`) - 0.5) * (1.5 + 6 * a);
        const s = size * (0.5 + 1.6 * Math.pow(a, 0.6)) * (0.7 + 0.6 * random(`${seed}-s${i}`));
        const o = opacity * Math.min(1, a * 6) * Math.pow(1 - a, 0.8) * (0.55 + 0.45 * random(`${seed}-o${i}`));
        const rot = random(`${seed}-r${i}`) * Math.PI * 2 + f * 0.004 * (i % 2 ? 1 : -1);
        return (
          <sprite key={i} position={[x, y, z]} scale={[s, s * 0.85, 1]}>
            <spriteMaterial map={tex} color={tint} transparent opacity={Math.round(o * 20) / 20} depthWrite={false} rotation={rot} />
          </sprite>
        );
      })}
    </group>
  );
};

// =========================================================================================================================
// people on deck
// =========================================================================================================================

export type DeckHandProps = {
  /** jersey and helmet colour (yellow directors, green catapult crew, white safety, purple fuel, red ordnance) */
  jersey?: string;
  /** crouch 0..1, the right arm's raise (radians, 0 down, ~1.5 pointing ahead), a walk phase */
  crouch?: number; point?: number; walk?: number;
  /** the head's turn */
  turn?: number;
  position?: V3; rotY?: number;
};

/** A flight-deck crew member about 1.8 m tall facing +x: jersey with a float vest, cranial helmet and goggles, dark
 * trousers, boots. Faceless at deck distance. */
export const DeckHand: React.FC<DeckHandProps> = ({ jersey = "#e8c21e", crouch = 0, point = 0, walk = 0, turn = 0, position, rotY = 0 }) => {
  const shirt = mat("clay", jersey, { roughness: 0.85 });
  const vest = mat("clay", "#2f3a2c", { roughness: 0.9 });
  const legs = mat("clay", "#3a3d44", { roughness: 0.9 });
  const skin = mat("clay", "#c99f84");
  const boot = rubber("#1c1d20");
  const c = c01(crouch);
  const hip = 0.95 - 0.35 * c;
  const sw = Math.sin(walk) * (walk === 0 ? 0 : 0.35);
  return (
    <group position={position} rotation-y={rotY}>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, hip, s * 0.11]} rotation-z={s * sw + 0.9 * c * (s > 0 ? 1 : 0.6)}>
          <mesh position={[0, -0.25, 0]} material={legs}><capsuleGeometry args={[0.075, 0.38, 4, 10]} /></mesh>
          <group position={[0, -0.47, 0]} rotation-z={-1.6 * c * (s > 0 ? 1 : 0.6)}>
            <mesh position={[0, -0.22, 0]} material={legs}><capsuleGeometry args={[0.065, 0.36, 4, 10]} /></mesh>
            <Box args={[0.26, 0.1, 0.12]} position={[0.06, -0.45, 0]} material={boot} radius={0.03} shadow />
          </group>
        </group>
      ))}
      <group position={[0, hip, 0]} rotation-z={-0.45 * c}>
        <mesh position={[0, 0.3, 0]} material={shirt} castShadow><capsuleGeometry args={[0.17, 0.32, 4, 12]} /></mesh>
        <Box args={[0.3, 0.3, 0.38]} position={[0, 0.3, 0]} material={vest} radius={0.08} />
        <Box args={[0.31, 0.06, 0.39]} position={[0, 0.38, 0]} material={glow("#e8f0e0", 0.6)} radius={0.01} shadow={false} />
        {/* arms: the left at the side, the right raised by `point` */}
        <mesh position={[0, 0.34, -0.22]} rotation-x={0.15} material={shirt}><capsuleGeometry args={[0.055, 0.46, 4, 8]} /></mesh>
        <group position={[0, 0.56, 0.22]} rotation-z={point}>
          <mesh position={[0, -0.26, 0]} material={shirt}><capsuleGeometry args={[0.055, 0.46, 4, 8]} /></mesh>
          <mesh position={[0, -0.54, 0]} material={mat("clay", "#2a2b2e")}><sphereGeometry args={[0.055, 8, 6]} /></mesh>
        </group>
        <group position={[0, 0.72, 0]} rotation-y={turn}>
          <mesh position={[0, 0.06, 0]} material={skin}><sphereGeometry args={[0.11, 14, 10]} /></mesh>
          <mesh position={[-0.01, 0.1, 0]} material={shirt}><sphereGeometry args={[0.125, 14, 8, 0, Math.PI * 2, 0, 1.6]} /></mesh>
          <Box args={[0.06, 0.05, 0.2]} position={[0.1, 0.07, 0]} material={plastic("#202a33", true)} radius={0.015} shadow={false} />
        </group>
      </group>
    </group>
  );
};

// =========================================================================================================================
// the catapult control station
// =========================================================================================================================

export type LaunchConsoleProps = {
  /** the screen on 0..1 */
  on?: number;
  /** each coil cell on the screen's diagram lit 0..1 (n cells) */
  cells?: number; cell?: (i: number) => number;
  /** two push sliders' positions 0..1 (left, right) and how lit they are */
  push?: [number, number]; pushLit?: number;
  f?: number; hit?: number[];
};

/** The catapult officer's station below deck (origin on the floor, facing +z): a desk with a sloped panel of buttons,
 * a big screen above it showing the catapult as a row of coil cells along a track line and two push sliders (no
 * numbers), a chair. */
export const LaunchConsole: React.FC<LaunchConsoleProps> = ({ on = 1, cells = 24, cell, push = [0.5, 0.5], pushLit = 0, f = 0, hit }) => {
  const o = q(on);
  const k = 1 + 0.02 * punch(f, hit);
  const sw = 2.4, sh = 1.35;
  const cellW = (sw - 0.3) / cells;
  const litCells: Xf[] = [], dimCells: Xf[] = [];
  for (let i = 0; i < cells; i++) {
    const v = cell ? c01(cell(i)) * o : 0;
    (v > 0.5 ? litCells : dimCells).push({ p: [-sw / 2 + 0.15 + (i + 0.5) * cellW, 0.28, 0.03], s: [1, 1 + 0.4 * (v > 0.5 ? v : 0), 1] });
  }
  return (
    <group scale={k}>
      <Box args={[2.8, 0.8, 0.9]} position={[0, 0.4, 0]} material={paintedMetal("#3d444c")} radius={0.04} />
      <Box args={[2.8, 0.08, 0.7]} position={[0, 0.92, 0.12]} rotation={[0.45, 0, 0]} material={paintedMetal("#2c3238")} radius={0.02} />
      <Inst items={Array.from({ length: 18 }, (_, i) => ({ p: [-1.2 + (i % 9) * 0.3, 0.95 + (i < 9 ? 0 : 0.11), 0.2 - (i < 9 ? 0 : 0.05)] as V3, r: [0.45, 0, 0] as V3 }))} m={glow(o > 0.5 ? "#7cff9a" : "#2a4a33", 1)}>
        <boxGeometry args={[0.12, 0.03, 0.07]} />
      </Inst>
      {/* the screen */}
      <group position={[0, 1.95, -0.3]}>
        <Box args={[sw + 0.16, sh + 0.16, 0.1]} position={[0, 0, -0.06]} material={paintedMetal("#1b1f24")} radius={0.03} />
        <mesh material={screen("#0d2140", 0.15 + 0.6 * o)}><planeGeometry args={[sw, sh]} /></mesh>
        {/* the track line, the coil cells along it, a small jet silhouette at its start */}
        <mesh position={[0, 0.16, 0.02]} material={glow("#6fa8d8", 0.4 + 0.5 * o)}><boxGeometry args={[sw - 0.3, 0.02, 0.005]} /></mesh>
        {dimCells.length > 0 && <Inst items={dimCells} m={glow("#1d3e66", 0.8)}><boxGeometry args={[cellW * 0.8, 0.16, 0.005]} /></Inst>}
        {litCells.length > 0 && <Inst items={litCells} m={glow(EMALS.colors.waveHot, 1)}><boxGeometry args={[cellW * 0.8, 0.16, 0.005]} /></Inst>}
        {/* the two push sliders: tracks and glowing knobs */}
        {push.map((v, i) => {
          const x = i === 0 ? -0.55 : 0.55;
          const col = i === 0 ? EMALS.colors.cyan : EMALS.colors.amber;
          return (
            <group key={i} position={[x, -0.32, 0.02]}>
              <mesh material={glow("#33506e", 0.7)}><boxGeometry args={[0.9, 0.05, 0.005]} /></mesh>
              <mesh position={[-0.45 + 0.9 * c01(v) / 2, 0, 0.003]} material={glow(col, 0.5 + 0.5 * pushLit)}><boxGeometry args={[0.9 * c01(v), 0.05, 0.005]} /></mesh>
              <mesh position={[-0.45 + 0.9 * c01(v), 0, 0.01]} material={glow(col, 0.7 + 0.3 * pushLit)}><boxGeometry args={[0.07, 0.2, 0.01]} /></mesh>
            </group>
          );
        })}
      </group>
      {/* the chair */}
      <group position={[0.3, 0, 1.1]}>
        <mesh position={[0, 0.25, 0]} material={steel("#5a6066")}><cylinderGeometry args={[0.04, 0.04, 0.5, 8]} /></mesh>
        <Box args={[0.55, 0.1, 0.55]} position={[0, 0.52, 0]} material={mat("clay", "#2a2f36")} radius={0.04} />
        <Box args={[0.55, 0.6, 0.08]} position={[0, 0.85, 0.26]} material={mat("clay", "#2a2f36")} radius={0.04} />
      </group>
    </group>
  );
};

// =========================================================================================================================
// below deck: passages, cables, doors
// =========================================================================================================================

/** A below-deck passage along x (floor y = 0, x0..x1, ±half wide, `h` high): deck plates, frames, a pipe run, caged
 * lamps. The far end is open for a bulkhead and door; the near (+z) side is left out for the camera. */
export const Passage: React.FC<{ x0?: number; x1?: number; half?: number; h?: number; lamps?: number }> = ({ x0 = -14, x1 = 12, half = 1.5, h = 2.5, lamps = 1 }) => {
  const L = x1 - x0, xc = (x0 + x1) / 2;
  const wall = paintedMetal("#b9bcb4");
  const floorM = paintedMetal("#3f5a4c");
  return (
    <group>
      <mesh position={[xc, 0, 0]} rotation-x={-Math.PI / 2} material={floorM} receiveShadow><planeGeometry args={[L, 2 * half + 1]} /></mesh>
      <mesh position={[xc, h / 2, -half]} material={wall} receiveShadow><planeGeometry args={[L, h]} /></mesh>
      <mesh position={[xc, h, 0]} rotation-x={Math.PI / 2} material={paintedMetal("#a6a99f")}><planeGeometry args={[L, 2 * half]} /></mesh>
      <Inst items={Array.from({ length: Math.floor(L / 1.5) }, (_, i) => ({ p: [x0 + 0.75 + i * 1.5, h / 2, -half + 0.06] as V3 }))} m={paintedMetal("#a3a69d")}>
        <boxGeometry args={[0.1, h, 0.12]} />
      </Inst>
      <TubeX x0={x0} x1={x1} y={1.9} z={-half + 0.25} r={0.07} material={paintedMetal("#b8463c")} />
      <TubeX x0={x0} x1={x1} y={1.65} z={-half + 0.25} r={0.05} material={paintedMetal("#3f73b8")} />
      {Array.from({ length: Math.floor(L / 5) }, (_, i) => x0 + 2.5 + i * 5).map((x) => (
        <group key={x} position={[x, h - 0.12, 0.4]}>
          <mesh material={glow("#fff0d0", 0.5 + 0.5 * q(lamps))}><cylinderGeometry args={[0.1, 0.1, 0.2, 12]} /></mesh>
          {lamps > 0.05 && <pointLight intensity={6 * lamps} distance={6} decay={1.6} color="#ffe8c8" />}
        </group>
      ))}
    </group>
  );
};

/** Thick power cables in a tray from a to b along x at height y, z: `lit` glows them; `spark` (0..1 along) runs a
 * bright bead, `stop` (0..1) is where it dies out. */
export const PowerCables: React.FC<{ x0: number; x1: number; y: number; z: number; n?: number; lit?: number; spark?: number; stop?: number; color?: string }> = ({
  x0, x1, y, z, n = 4, lit = 0, spark, stop = 1, color = EMALS.colors.cyan,
}) => {
  const L = x1 - x0;
  const jac = rubber("#202226");
  const sx = spark === undefined ? undefined : x0 + L * Math.min(stop, c01(spark));
  const fade = spark === undefined ? 0 : c01(spark) > stop ? Math.max(0, 1 - (c01(spark) - stop) * 12) : 1;
  return (
    <group>
      <Box args={[L, 0.04, 0.6]} position={[(x0 + x1) / 2, y - 0.1, z]} material={steel("#7c8288")} radius={0.01} shadow={false} />
      <Inst items={Array.from({ length: Math.floor(L / 1.2) }, (_, i) => ({ p: [x0 + 0.6 + i * 1.2, y + 0.15, z - 0.28] as V3 }))} m={steel("#7c8288")}>
        <boxGeometry args={[0.05, 0.5, 0.05]} />
      </Inst>
      {Array.from({ length: n }, (_, i) => {
        const zz = z - 0.21 + (i * 0.42) / Math.max(1, n - 1);
        return (
          <group key={i}>
            <TubeX x0={x0} x1={x1} y={y} z={zz} r={0.055} material={jac} />
            {lit > 0.03 && <TubeX x0={x0} x1={x1} y={y} z={zz} r={0.065} material={addGlow(color, 0.4 * lit)} />}
          </group>
        );
      })}
      {sx !== undefined && fade > 0.02 && (
        <group position={[sx, y, z]}>
          <mesh material={addGlow("#e8fbff", fade)}><sphereGeometry args={[0.16, 12, 8]} /></mesh>
          <mesh position={[-0.6, 0, 0]} scale={[1, 0.4, 1]} material={addGlow(color, 0.5 * fade)}><sphereGeometry args={[0.6, 12, 8]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** A grey electrical junction box on a wall (back on -z): door, hinges, a status lamp (`lamp` 0..1, `lampColor`). */
export const JunctionBox: React.FC<{ position?: V3; lamp?: number; lampColor?: string }> = ({ position, lamp = 0, lampColor = "#ff4b3e" }) => (
  <group position={position}>
    <Box args={[0.9, 1.0, 0.35]} material={paintedMetal("#8d949a")} radius={0.04} />
    <Box args={[0.8, 0.9, 0.03]} position={[0, 0, 0.19]} material={paintedMetal("#9aa1a7")} radius={0.01} />
    <mesh position={[0.28, 0.34, 0.22]} material={lamp > 0.05 ? glow(lampColor, 0.5 + 0.5 * q(lamp)) : plastic("#5a2622")}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
  </group>
);

/** A watertight door in a bulkhead facing -x (origin on the floor at the door's centre): the bulkhead plate, a raised
 * coaming, the rounded door on hinges at -z with eight dogs, `open` 0..1 swings it in (+x), `leak` 0..1 light
 * glowing round its edges (from the room behind), `lamp` a status lamp over it (amber / green by `lampColor`). */
export const HatchDoor: React.FC<{ open?: number; leak?: number; leakColor?: string; lamp?: number; lampColor?: string; wallW?: number; h?: number; f?: number; hit?: number[] }> = ({
  open = 0, leak = 0, leakColor = EMALS.colors.wave, lamp = 0, lampColor = EMALS.colors.amber, wallW = 3.4, h = 2.5, f = 0, hit,
}) => {
  const W = 0.8, H = 1.7;
  const doorGeo = useMemo(() => {
    const s = new THREE.Shape();
    const r = 0.3;
    s.moveTo(-W / 2 + r, -H / 2); s.lineTo(W / 2 - r, -H / 2); s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
    s.lineTo(W / 2, H / 2 - r); s.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2); s.lineTo(-W / 2 + r, H / 2);
    s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r); s.lineTo(-W / 2, -H / 2 + r); s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    g.translate(0, 0, -0.04);
    return g;
  }, []);
  const k = 1 + 0.03 * punch(f, hit);
  const wall = paintedMetal("#a9ada4");
  const doorM = paintedMetal("#8f958c");
  const yC = 0.35 + H / 2;
  const sideW = (wallW - W - 0.1) / 2;
  return (
    <group rotation-y={-Math.PI / 2} scale={k}>
      {/* bulkhead around the opening (faces +z in this frame = -x in the passage) */}
      <Box args={[sideW, h, 0.12]} position={[-(W / 2 + 0.05 + sideW / 2), h / 2, 0]} material={wall} radius={0.01} shadow={false} />
      <Box args={[sideW, h, 0.12]} position={[W / 2 + 0.05 + sideW / 2, h / 2, 0]} material={wall} radius={0.01} shadow={false} />
      <Box args={[W + 0.1, h - (yC + H / 2 + 0.05), 0.12]} position={[0, (h + yC + H / 2 + 0.05) / 2, 0]} material={wall} radius={0.01} shadow={false} />
      <Box args={[W + 0.1, 0.35, 0.12]} position={[0, 0.175, 0]} material={wall} radius={0.01} shadow={false} />
      {/* the light behind */}
      {leak > 0.02 && <mesh position={[0, yC, -0.2]} material={addGlow(leakColor, 0.4 + 0.6 * c01(leak))}><planeGeometry args={[W + 0.04, H + 0.04]} /></mesh>}
      {leak > 0.02 && <pointLight position={[0, yC, 0.8]} intensity={8 * leak + 20 * open} distance={7} decay={1.5} color={leakColor} />}
      {/* the door on its hinges at -x of the opening, swinging back (into the room) */}
      <group position={[-W / 2, yC, 0.02]} rotation-y={1.7 * sm(open)}>
        <group position={[W / 2, 0, 0]}>
          <mesh geometry={doorGeo} material={doorM} castShadow />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            return <Box key={i} args={[0.16, 0.05, 0.06]} position={[Math.cos(a) * 0.36, Math.sin(a) * 0.78, 0.08]} rotation={[0, 0, a]} material={steel("#5e646a")} radius={0.01} shadow={false} />;
          })}
          <mesh position={[0.2, 0, 0.1]} rotation-x={Math.PI / 2} material={steel("#b0b6bb")}><torusGeometry args={[0.08, 0.015, 6, 16]} /></mesh>
        </group>
        {[-0.5, 0.5].map((y) => <Box key={y} args={[0.08, 0.2, 0.1]} position={[0, y, 0.02]} material={steel("#5e646a")} radius={0.01} shadow={false} />)}
      </group>
      {/* the status lamp */}
      <mesh position={[0, yC + H / 2 + 0.25, 0.1]} material={lamp > 0.05 ? glow(lampColor, 0.5 + 0.5 * q(lamp)) : plastic("#40362a")}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
    </group>
  );
};

// =========================================================================================================================
// a small drawn carrier for a TV screen
// =========================================================================================================================

/** A small drawn carrier deck seen three-quarters (about 4 units long, deck top y = 0, bow +x) with a jet shape on the
 * catapult at `jetX` (0..1 along) and its slot: `dry` 0 a grey day deck .. 1 the night deck with a blue band under the
 * slot. Puffs come from the beat (SteamCloud scaled). Our own drawing. */
export const TinyCarrier: React.FC<{ jetX?: number; dry?: number }> = ({ jetX = 0.1, dry = 0 }) => {
  const night = dry > 0.5;
  const deck = paintedMetal(night ? "#2f3338" : "#6a7076");
  const x = -1.7 + 3.4 * c01(jetX);
  return (
    <group>
      <Box args={[4.2, 0.18, 1.3]} position={[0, -0.09, 0]} material={deck} radius={0.04} />
      <Box args={[3.8, 0.6, 1.0]} position={[-0.1, -0.5, 0]} material={paintedMetal(night ? "#3a4048" : "#7f878e")} radius={0.04} />
      <Box args={[0.7, 0.55, 0.22]} position={[-1.1, 0.28, 0.5]} material={paintedMetal(night ? "#4a525a" : "#8a9298")} radius={0.03} />
      <mesh position={[0, 0.005, -0.15]} rotation-x={-Math.PI / 2} material={night ? addGlow(EMALS.colors.wave, 0.9) : paintedMetal("#2a2d30")}><planeGeometry args={[3.6, night ? 0.06 : 0.025]} /></mesh>
      {/* the jet: a simple dart with wings and twin fins */}
      <group position={[x, 0.12, -0.15]}>
        <Box args={[0.62, 0.07, 0.09]} material={paintedMetal("#8b949b")} radius={0.02} />
        <Box args={[0.26, 0.02, 0.5]} position={[-0.04, 0, 0]} material={paintedMetal("#8b949b")} radius={0.005} />
        {[-1, 1].map((s) => <Box key={s} args={[0.1, 0.12, 0.012]} position={[-0.24, 0.08, s * 0.05]} rotation={[s * 0.35, 0, 0]} material={paintedMetal("#7c858c")} radius={0.003} />)}
      </group>
      {[-1.2, -0.2, 0.8, 1.6].map((xx) => <mesh key={xx} position={[xx, 0.01, 0.4]} material={glow(night ? "#6fb4ff" : "#f2f2ea", 0.8)}><boxGeometry args={[0.04, 0.02, 0.04]} /></mesh>)}
    </group>
  );
};

export default {};
