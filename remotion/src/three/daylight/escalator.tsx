// An escalator and the moving ramp before it (first made for v-20261208-71, how escalator steps rise out of the
// floor): today's metro escalator as a closed loop of steps, each step a tread with grooves and yellow edges, a
// riser, side yokes and two pairs of wheels (the front pair on the chain rail, the back pair on the trailer rail);
// the two rails part on the slope so every tread stays level and stands higher than the last, and come together at
// the landings so the steps lie flat; the steps go round a wheel at each end and come back under the floor upside
// down. Glass or steel side cladding, a balustrade with a handrail, yellow comb plates, an elevated metro station
// (concourse floor, upper platform slab, columns, roof, a sign). And Jesse Reno's moving ramp of 1896 at Coney
// Island: a sloping belt with slats on an iron pier over the sea, fairground tents, a year sign, an angle arc, a
// height pole, ghost steps; a shoe on a slope with a tilt arc.
// Units: metres. The escalator climbs along +x, its middle at z = 0; cameras sit at +z. Pure functions of their
// props (the travel is a prop); figures come in as props.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap } from "./materials";
import { Person } from "./models";
import type { V3 } from "./stage";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };

const TH = Math.PI / 6;
const TAN = Math.tan(TH);
/** the escalator's proportions */
export const ESC = {
  rise: 4,
  x0: -4.4, // the lower turnaround's centre (under the floor)
  xa: 0, // where the slope starts
  xb: 4 / TAN, // where it ends (~6.93)
  x1: 4 / TAN + 4.4, // the upper turnaround
  comb0: -2.2,
  comb1: 4 / TAN + 2.2,
  r: 1.3, // the bend's radius
  R: 0.6, // the turnaround's radius
  tread: 0.3, // the tread's top above the front axle
  pitch: 0.4,
  rear: -0.36, // the back wheels behind the front ones (level frame)
  zChain: 0.53,
  zTrail: 0.62,
  wheel: 0.06,
  v: 0.5 / 30, // metres a frame
};
const sp = (z: number) => ESC.r * Math.log(1 + Math.exp(z / ESC.r));
const yRaw = (x: number) => TAN * (sp(x - ESC.xa) - sp(x - ESC.xb));
const Y0 = yRaw(ESC.x0);
/** the front axles' path (the chain rail's line) */
export const chainY = (x: number) => yRaw(x) - Y0;
export const TOP_Y = chainY(ESC.x1);
/** floor levels: the concourse below, the platform above */
export const FLOOR0 = ESC.tread + 0.02;
export const FLOOR1 = TOP_Y + ESC.tread + 0.02;

// arc-length table of the upper run
const N_TAB = 800;
const TAB = (() => {
  const xs: number[] = [], ss: number[] = [];
  let s = 0, px = ESC.x0, py = chainY(ESC.x0);
  for (let i = 0; i <= N_TAB; i++) {
    const x = ESC.x0 + ((ESC.x1 - ESC.x0) * i) / N_TAB;
    const y = chainY(x);
    s += Math.hypot(x - px, y - py);
    xs.push(x); ss.push(s); px = x; py = y;
  }
  return { xs, ss };
})();
const LUP = TAB.ss[N_TAB]!;
const xAt = (s: number) => {
  let lo = 0, hi = N_TAB;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TAB.ss[m]! < s) lo = m; else hi = m; }
  const a = TAB.ss[lo]!, b = TAB.ss[hi]!;
  return TAB.xs[lo]! + (TAB.xs[hi]! - TAB.xs[lo]!) * ((s - a) / Math.max(1e-6, b - a));
};
export const LOOP = 2 * LUP + 2 * Math.PI * ESC.R;
export const STEPS = Math.round(LOOP / ESC.pitch);
const PITCH = LOOP / STEPS;

/** where a point `s` along the loop is: its front axle and the step's turn (0 = level, upright) */
export function loopPose(s0: number): { p: V3; phi: number; run: "up" | "top" | "back" | "bottom" } {
  const s = ((s0 % LOOP) + LOOP) % LOOP;
  const R = ESC.R, half = Math.PI * R;
  if (s < LUP) { const x = xAt(s); return { p: [x, chainY(x), 0], phi: 0, run: "up" }; }
  if (s < LUP + half) {
    const a = (s - LUP) / R;
    return { p: [ESC.x1 + R * Math.sin(a), TOP_Y - R + R * Math.cos(a), 0], phi: -a, run: "top" };
  }
  if (s < 2 * LUP + half) { const x = xAt(LUP - (s - LUP - half)); return { p: [x, chainY(x) - 2 * R, 0], phi: -Math.PI, run: "back" }; }
  const a = (s - 2 * LUP - half) / R;
  return { p: [ESC.x0 - R * Math.sin(a), -R - R * Math.cos(a), 0], phi: -Math.PI - a, run: "bottom" };
}
/** step `k`'s pose at travel `travel` (metres moved along the loop) */
export const stepPose = (k: number, travel: number) => loopPose(k * PITCH + travel);
/** the loop distance of a step from the lower comb (so a beat can pick the step about to come out) */
export function stepNear(x: number, travel: number): number {
  let best = 0, bd = 1e9;
  for (let k = 0; k < STEPS; k++) { const q = stepPose(k, travel); if (q.run !== "up") continue; const d = Math.abs(q.p[0] - x); if (d < bd) { bd = d; best = k; } }
  return best;
}
/** a point on a step's tread (its top, `u` 0 = front edge .. 1 = back edge), world space */
export function treadPoint(k: number, travel: number, u = 0.5, z = 0): V3 {
  const q = stepPose(k, travel);
  const lx = -ESC.pitch * u, ly = ESC.tread;
  const c = Math.cos(q.phi), sn = Math.sin(q.phi);
  return [q.p[0] + lx * c - ly * sn, q.p[1] + lx * sn + ly * c, z];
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
  texCache.set(key, t);
  return t;
}
const grooveTex = () => canvasTex("esc-groove", 256, 256, (g) => {
  g.fillStyle = "#4b4f54"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "#2c2f33" : "#6d7278"; g.fillRect(0, i * 8, 256, 4); }
});
const plankTex = () => canvasTex("esc-plank", 512, 512, (g) => {
  for (let i = 0; i < 16; i++) {
    const v = 120 + Math.floor(random(`pl${i}`) * 40);
    g.fillStyle = `rgb(${v + 30},${v},${v - 40})`; g.fillRect(0, i * 32, 512, 30);
    g.fillStyle = "#3a2a1a"; g.fillRect(0, i * 32 + 30, 512, 2);
    for (let j = 0; j < 6; j++) { g.globalAlpha = 0.25; g.fillStyle = "#5a4028"; g.fillRect(random(`pk${i}${j}`) * 512, i * 32 + 4 + random(`pq${i}${j}`) * 22, 60, 1.5); g.globalAlpha = 1; }
  }
}, [2, 2]);
const tileTex = () => canvasTex("esc-tile", 512, 512, (g) => {
  g.fillStyle = "#d9d6cf"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const v = 205 + Math.floor(random(`tl${i}${j}`) * 22);
    g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62);
  }
}, [10, 10]);
const seaTex = () => canvasTex("esc-sea", 512, 512, (g) => {
  g.fillStyle = "#2f6f8f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.globalAlpha = 0.35; g.fillStyle = i % 3 ? "#5f9fbd" : "#e7f3f6"; g.fillRect(random(`sx${i}`) * 512, random(`sy${i}`) * 512, 20 + random(`sw${i}`) * 50, 2); }
  g.globalAlpha = 1;
}, [8, 8]);
function boardTex(text: string, sub: string, bg = "#f4efe2", fg = "#1b1b1b", band = "#b8322a"): THREE.CanvasTexture {
  return canvasTex(`esc-board-${text}-${sub}-${bg}`, 1024, 512, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = band; g.fillRect(0, 0, 1024, 60); g.fillRect(0, 452, 1024, 60);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const big = sub ? 250 : 300;
    g.font = `bold ${big}px Poppins, Arial, sans-serif`;
    const tw = g.measureText(text).width;
    const fs = Math.min(big, Math.floor((big * 920) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
    g.fillText(text, 512, sub ? 220 : 262);
    if (sub) { g.font = "bold 90px Poppins, Arial, sans-serif"; g.fillText(sub, 512, 385); }
  });
}

const useStd = (color: string, rough = 0.6, metal = 0, emissive = "#000000", ei = 0, opacity = 1) =>
  useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive, emissiveIntensity: ei, transparent: opacity < 1, opacity, depthWrite: opacity >= 0.99 }), [color, rough, metal, emissive, ei, opacity]);

/** a rod from a to b */
const Bar: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material }> = ({ a, b, r, mat }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={q} material={mat} castShadow><cylinderGeometry args={[r, r, len, 10]} /></mesh>;
};

// ---- the rails -------------------------------------------------------------------------------------------

const railCurves = new Map<string, THREE.TubeGeometry>();
function railGeo(kind: "chain" | "trail", back: boolean): THREE.TubeGeometry {
  const key = `${kind}-${back}`;
  const hit = railCurves.get(key);
  if (hit) return hit;
  const pts: THREE.Vector3[] = [];
  const dx = kind === "trail" ? ESC.rear : 0;
  for (let i = 0; i <= 160; i++) {
    const x = ESC.x0 + 0.2 + ((ESC.x1 - ESC.x0 - 0.4) * i) / 160;
    const r = ESC.wheel + 0.025;
    // the back wheel rides at its own front axle's height (the step is level), so the trail rail is the chain rail
    // moved back by the wheel spacing: the same line on the level, parted from it on the slope
    pts.push(back ? new THREE.Vector3(x, chainY(x) - 2 * ESC.R + r, 0) : new THREE.Vector3(x + dx, chainY(x) - r, 0));
  }
  // the trail rail: the chain rail moved back by the wheel spacing (same height at a level stretch)
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.028, 8, false);
  railCurves.set(key, geo);
  return geo;
}

/** the two rails on both sides; `blue`/`orange` 0..1 light the chain rail and the trail rail */
export const Rails: React.FC<{ blue?: number; orange?: number; back?: boolean }> = ({ blue = 0, orange = 0, back = true }) => {
  const chain = useStd("#3d4248", 0.4, 0.7, "#2f8cff", 2.2 * blue);
  const trail = useStd("#3d4248", 0.4, 0.7, "#ff8a1f", 2.2 * orange);
  return (
    <group>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh geometry={railGeo("chain", false)} material={chain} position={[0, 0, sd * ESC.zChain]} />
          <mesh geometry={railGeo("trail", false)} material={trail} position={[0, 0, sd * ESC.zTrail]} />
          {back && <mesh geometry={railGeo("chain", true)} material={chain} position={[0, 0, sd * ESC.zChain]} />}
        </group>
      ))}
    </group>
  );
};

// ---- one step --------------------------------------------------------------------------------------------

type StepMats = { tread: THREE.Material; edge: THREE.Material; body: THREE.Material; riser: THREE.Material; front: THREE.Material; trail: THREE.Material; tyre: THREE.Material };

const Step: React.FC<{ at: V3; phi: number; spin: number; m: StepMats }> = ({ at, phi, spin, m }) => {
  const P = ESC.pitch, T = ESC.tread, W = ESC.wheel;
  return (
    <group position={at} rotation-z={phi}>
      {/* tread with grooves and yellow edges */}
      <mesh position={[-P / 2, T - 0.02, 0]} material={m.tread} castShadow receiveShadow><BevelGeometry args={[P - 0.01, 0.04, 0.98]} /></mesh>
      <mesh position={[-0.02, T - 0.015, 0]} material={m.edge}><BevelGeometry args={[0.04, 0.042, 0.98]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[-P / 2, T - 0.015, s * 0.47]} material={m.edge}><BevelGeometry args={[P - 0.01, 0.042, 0.04]} /></mesh>)}
      {/* riser at the back, cleated */}
      <mesh position={[-P + 0.01, T - 0.14, 0]} material={m.riser} castShadow><BevelGeometry args={[0.02, 0.24, 0.96]} /></mesh>
      {/* side yokes and the axles */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-0.19, T / 2 - 0.02, s * 0.46]} material={m.body} castShadow><BevelGeometry args={[0.36, T - 0.02, 0.025]} /></mesh>
          <mesh position={[0, 0, s * (ESC.zChain - 0.04)]} rotation-x={Math.PI / 2} material={m.body}><cylinderGeometry args={[0.018, 0.018, 0.12, 8]} /></mesh>
          <mesh position={[ESC.rear, 0, s * (ESC.zTrail - 0.08)]} rotation-x={Math.PI / 2} material={m.body}><cylinderGeometry args={[0.018, 0.018, 0.2, 8]} /></mesh>
          <group position={[0, 0, s * ESC.zChain]} rotation-z={spin}>
            <mesh rotation-x={Math.PI / 2} material={m.front}><cylinderGeometry args={[W, W, 0.035, 18]} /></mesh>
            <mesh position={[W * 0.55, 0, s * 0.02]} material={m.tyre}><BevelGeometry args={[0.02, 0.02, 0.006]} /></mesh>
          </group>
          <group position={[ESC.rear, 0, s * ESC.zTrail]} rotation-z={spin}>
            <mesh rotation-x={Math.PI / 2} material={m.trail}><cylinderGeometry args={[W, W, 0.035, 18]} /></mesh>
            <mesh position={[W * 0.55, 0, s * 0.02]} material={m.tyre}><BevelGeometry args={[0.02, 0.02, 0.006]} /></mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

// ---- the escalator ---------------------------------------------------------------------------------------

const cladShape = (() => {
  let g: THREE.ExtrudeGeometry | null = null;
  return () => {
    if (g) return g;
    const sh = new THREE.Shape();
    const n = 80;
    for (let i = 0; i <= n; i++) {
      const x = ESC.x0 - 0.9 + ((ESC.x1 - ESC.x0 + 1.8) * i) / n;
      const y = chainY(Math.min(ESC.x1, Math.max(ESC.x0, x))) + ESC.tread + 0.12;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    for (let i = n; i >= 0; i--) {
      const x = ESC.x0 - 0.9 + ((ESC.x1 - ESC.x0 + 1.8) * i) / n;
      sh.lineTo(x, chainY(Math.min(ESC.x1, Math.max(ESC.x0, x))) - 2 * ESC.R - 0.55);
    }
    g = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false });
    return g;
  };
})();
const railPath = (() => {
  let g: THREE.TubeGeometry | null = null;
  return () => {
    if (g) return g;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = ESC.comb0 - 1.2 + ((ESC.comb1 - ESC.comb0 + 2.4) * i) / 120;
      pts.push(new THREE.Vector3(x, chainY(x) + ESC.tread + 1.0, 0));
    }
    g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.045, 10, false);
    return g;
  };
})();
const glassShape = (() => {
  let g: THREE.ShapeGeometry | null = null;
  return () => {
    if (g) return g;
    const sh = new THREE.Shape();
    const n = 60;
    for (let i = 0; i <= n; i++) {
      const x = ESC.comb0 - 1.1 + ((ESC.comb1 - ESC.comb0 + 2.2) * i) / n;
      const y = chainY(x) + ESC.tread + 0.97;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    for (let i = n; i >= 0; i--) { const x = ESC.comb0 - 1.1 + ((ESC.comb1 - ESC.comb0 + 2.2) * i) / n; sh.lineTo(x, chainY(x) + ESC.tread + 0.1); }
    g = new THREE.ShapeGeometry(sh);
    return g;
  };
})();

/** The escalator. `travel` metres moved along the loop (ESC.v * frame), `glass` 0..1 turns the near cladding see-through,
 * `floor` 0..1 turns the landing plates see-through (the return run shows), `hi` lights one step (others dim by `dim`),
 * `blue`/`orange` light the front/back wheels and their rails, `riser` lights the lit step's riser, `z` places it. */
export const Escalator: React.FC<{
  travel: number; glass?: number; floor?: number; hi?: number; dim?: number; blue?: number; orange?: number; riser?: number; z?: number; railsOn?: number;
  /** a spring 0..1 on a spoken word: the lit step (or, with none lit, the combs) jumps and flashes */
  bump?: number;
}> = ({ travel, glass = 0, floor = 0, hi = -1, dim = 0, blue = 0, orange = 0, riser = 0, z = 0, railsOn, bump = 0 }) => {
  const tread = useMemo(() => new THREE.MeshStandardMaterial({ map: grooveTex(), roughness: 0.5, metalness: 0.6 }), []);
  const treadDim = useStd("#3a3d41", 0.6, 0.4);
  const edge = useStd("#f2c318", 0.5, 0.1);
  const body = useStd("#8e949b", 0.4, 0.7);
  const bodyDim = useStd("#5a5e63", 0.6, 0.4);
  const riserM = useStd("#7b8188", 0.45, 0.6);
  const riserHi = useStd("#7b8188", 0.45, 0.6, "#ffe08a", 1.6 * riser);
  const front = useStd("#1d1f22", 0.7, 0.1, "#2f8cff", 2.4 * blue);
  const trail = useStd("#1d1f22", 0.7, 0.1, "#ff8a1f", 2.4 * orange);
  const plain = useStd("#1d1f22", 0.7, 0.1);
  const tyre = useStd("#d8dadc", 0.5, 0.3);
  const hiTread = useStd("#5d636a", 0.4, 0.6, "#fff1c0", 0.35 + 1.2 * Math.max(0, bump));
  const clad = useStd("#c9ccd0", 0.3, 0.85, "#000000", 0, 1 - 0.88 * glass);
  const cladFar = useStd("#b9bcc0", 0.35, 0.85);
  const glassM = useStd("#dff1f2", 0.05, 0.1, "#000000", 0, 0.22);
  const rubber = useStd("#141414", 0.5, 0.05);
  const comb = useStd("#f2c318", 0.5, 0.2, "#ffd23a", hi < 0 ? 1.5 * Math.max(0, bump) : 0);
  const plate = useMemo(() => new THREE.MeshStandardMaterial({ map: grooveTex(), roughness: 0.45, metalness: 0.7, color: "#b8bdc2", transparent: floor > 0.01, opacity: 1 - 0.85 * floor, depthWrite: floor < 0.01 }), [floor]);
  const gear = useStd("#565b61", 0.4, 0.7);
  const lit: StepMats = { tread: hiTread, edge, body, riser: riserHi, front, trail, tyre };
  const normal: StepMats = { tread, edge, body, riser: riserM, front: hi >= 0 ? plain : front, trail: hi >= 0 ? plain : trail, tyre };
  const dimmed: StepMats = { tread: treadDim, edge, body: bodyDim, riser: riserM, front: plain, trail: plain, tyre };
  const spin = -travel / ESC.wheel;
  const steps = Array.from({ length: STEPS }, (_, k) => {
    const q = stepPose(k, travel);
    const mats = k === hi ? lit : hi >= 0 && dim > 0.5 ? dimmed : normal;
    const at: V3 = k === hi ? [q.p[0], q.p[1] + 0.06 * bump, q.p[2]] : q.p;
    return <Step key={k} at={at} phi={q.phi} spin={spin} m={mats} />;
  });
  // the step chain: links between neighbouring front axles
  const links: React.ReactNode[] = [];
  for (let k = 0; k < STEPS; k++) {
    const a = stepPose(k, travel).p, b = stepPose(k + 1, travel).p;
    for (const s of [-1, 1]) links.push(<Bar key={`${k}${s}`} a={[a[0], a[1], s * (ESC.zChain - 0.08)]} b={[b[0], b[1], s * (ESC.zChain - 0.08)]} r={0.015} mat={gear} />);
  }
  const showRails = railsOn ?? (glass > 0.05 || floor > 0.05 ? 1 : 0);
  return (
    <group position={[0, 0, z]}>
      {steps}
      {links}
      {showRails > 0 && <Rails blue={blue} orange={orange} />}
      {/* the turnaround wheels */}
      {[[ESC.x0, -ESC.R], [ESC.x1, TOP_Y - ESC.R]].map(([x, y], i) => (
        <group key={i} position={[x!, y!, 0]} rotation-z={-travel / ESC.R}>
          {[-1, 1].map((s) => (
            <group key={s} position={[0, 0, s * (ESC.zChain - 0.08)]}>
              <mesh rotation-x={Math.PI / 2} material={gear}><cylinderGeometry args={[ESC.R - 0.03, ESC.R - 0.03, 0.05, 32]} /></mesh>
              {Array.from({ length: 6 }, (_, j) => <mesh key={j} rotation-z={(j * Math.PI) / 3} material={body}><BevelGeometry args={[ESC.R * 1.7, 0.06, 0.07]} /></mesh>)}
            </group>
          ))}
          <mesh rotation-x={Math.PI / 2} material={gear}><cylinderGeometry args={[0.07, 0.07, 1.2, 12]} /></mesh>
        </group>
      ))}
      {/* side cladding: near (+z) can turn to glass, far stays steel */}
      <mesh geometry={cladShape()} material={clad} position={[0, 0, 0.72]} />
      <mesh geometry={cladShape()} material={cladFar} position={[0, 0, -0.76]} />
      {/* balustrade glass and the handrail */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * 0.7]}>
          <mesh geometry={glassShape()} material={glassM} />
          <mesh geometry={railPath()} material={rubber} position={[0, 0.05, 0]} />
        </group>
      ))}
      {/* landing plates and combs */}
      {[[ESC.comb0, -1], [ESC.comb1, 1]].map(([cx, dir], i) => {
        const y = i ? FLOOR1 : FLOOR0;
        const len = 2.4;
        return (
          <group key={i}>
            <mesh position={[cx! - (dir! * len) / 2 - dir! * 0.12, y - 0.02, 0]} material={plate} receiveShadow><BevelGeometry args={[len, 0.04, 1.3]} /></mesh>
            <mesh position={[cx! - dir! * 0.06, y - 0.01, 0]} material={comb}><BevelGeometry args={[0.14, 0.04, 1.0]} /></mesh>
            {Array.from({ length: 24 }, (_, j) => <mesh key={j} position={[cx! + dir! * 0.03, y - 0.03, -0.46 + j * 0.04]} material={comb}><BevelGeometry args={[0.1, 0.02, 0.018]} /></mesh>)}
          </group>
        );
      })}
    </group>
  );
};

// ---- the metro station -----------------------------------------------------------------------------------

/** an elevated metro station: the concourse floor, the platform slab above the top landing, columns, a roof, a sign.
 * `see` 0..1 turns the concourse floor near the escalator to glass (the payoff's cut). */
export const MetroHall: React.FC<{ see?: number; sign?: string }> = ({ see = 0, sign = "प्लेटफ़ॉर्म" }) => {
  const tile = useMemo(() => new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.35, metalness: 0.05 }), []);
  const tileSee = useMemo(() => new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.35, transparent: see > 0.01, opacity: 1 - 0.88 * see, depthWrite: see < 0.01 }), [see]);
  const conc = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([2, 2], "#cfcac0"), roughness: 0.85 }), []);
  const concSee = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([2, 2], "#cfcac0"), roughness: 0.85, transparent: see > 0.01, opacity: 1 - 0.88 * see, depthWrite: see < 0.01 }), [see]);
  const steel = useStd("#9aa1a8", 0.35, 0.8);
  const roof = useStd("#e4e2dc", 0.8, 0.05);
  const glassM = useStd("#d7eef2", 0.05, 0.1, "#000000", 0, 0.25);
  const signM = useMemo(() => new THREE.MeshBasicMaterial({ map: boardTex(sign, "", "#1d4f9c", "#ffffff", "#f2c318"), toneMapped: false }), [sign]);
  const pit = useStd("#4b4e52", 0.9, 0.1);
  const W = 1.0; // the hole's half width round the escalator
  return (
    <group>
      {/* concourse floor with the escalator's pit (all of it turns to glass with `see`, so the loop under it shows) */}
      <mesh position={[(ESC.comb0 - 2.6 - 30) / 2, FLOOR0 - 0.15, 0]} material={tileSee} receiveShadow><BevelGeometry args={[30 + ESC.comb0 - 2.6, 0.3, 40]} /></mesh>
      <mesh position={[ESC.comb0 - 1.4, FLOOR0 - 0.15, 0]} material={tileSee} receiveShadow><BevelGeometry args={[2.4, 0.3, 2 * W + 0.02]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[ESC.comb0 - 1.4, FLOOR0 - 0.15, s * (W + 10)]} material={tileSee} receiveShadow><BevelGeometry args={[2.4, 0.3, 20]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[(ESC.comb0 - 0.2 + 30) / 2, FLOOR0 - 0.15, s * (W + 10)]} material={tileSee} receiveShadow><BevelGeometry args={[30 - ESC.comb0 - 0.2, 0.3, 20]} /></mesh>)}
      {see < 0.5 && <mesh position={[(ESC.comb0 - 0.2 + 30) / 2, -2.5, 0]} material={pit}><BevelGeometry args={[30 - ESC.comb0 - 0.2, 0.2, 2 * W]} /></mesh>}
      {/* the platform slab above */}
      <mesh position={[ESC.comb1 + 0.12 + 7, FLOOR1 - 0.3, 0]} material={concSee} castShadow={see < 0.5} receiveShadow><BevelGeometry args={[14, 0.6, 40]} /></mesh>
      {see < 0.5 && <mesh position={[ESC.comb1 + 0.12 + 7, FLOOR1 + 0.005, 0]} material={tile} receiveShadow><BevelGeometry args={[14, 0.01, 40]} /></mesh>}
      {[-1, 1].map((s) => <mesh key={s} position={[ESC.comb1 + 0.12 - 3.2, FLOOR1 - 0.3, s * (W + 10)]} material={concSee} castShadow={see < 0.5}><BevelGeometry args={[6.4, 0.6, 20]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[ESC.comb1 - 3.2, FLOOR1 + 0.55, s * (W + 0.02)]} material={glassM}><BevelGeometry args={[6.4, 1.1, 0.03]} /></mesh>)}
      {/* columns and the roof */}
      {[-9, -2, 5, 12].map((x) => [-6, 16].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 5, z]} material={conc} castShadow><cylinderGeometry args={[0.5, 0.5, 10, 24]} /></mesh>
      )))}
      <mesh position={[2, 10.1, 0]} material={roof} castShadow><BevelGeometry args={[34, 0.25, 40]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-12 + i * 4, 9.9, 0]} material={steel}><BevelGeometry args={[0.2, 0.3, 16]} /></mesh>)}
      {/* the sign hanging over the escalator's foot */}
      <group position={[ESC.comb0 + 1.6, FLOOR0 + 4.3, -1.2]}>
        <mesh position={[0, 0.9, 0]} material={steel}><BevelGeometry args={[0.04, 1.4, 0.04]} /></mesh>
        <mesh material={signM}><planeGeometry args={[2.6, 1.3]} /></mesh>
      </group>
    </group>
  );
};

/** a commuter standing on step `k` (or at `feet`), a hand on the right handrail */
export const Rider: React.FC<{ k?: number; travel?: number; feet?: V3; z?: number; shirt?: string; yaw?: number }> = ({ k, travel = 0, feet, z = 0.05, shirt = "#2f6f73", yaw = 0 }) => {
  const f: V3 = feet ?? treadPoint(k ?? 0, travel, 0.5, z);
  const rail: V3 = [f[0] + 0.25, f[1] + 0.98, 0.66];
  return <Person feet={f} yaw={yaw} hands={[[f[0] + 0.05, f[1] + 0.78, z - 0.28], rail]} lean={0.04} shirt={shirt} />;
};

// ---- Reno's moving ramp on the iron pier (1896) ----------------------------------------------------------

/** the ramp: from (0, DECK) along +x at the given angle up to `RENO.rise` */
export const RENO = { deck: 3, angleDeg: 25, rise: 2.13, width: 1.6 };
const RA = (RENO.angleDeg * Math.PI) / 180;
export const RENO_RUN = RENO.rise / Math.tan(RA);
export const RENO_LEN = RENO.rise / Math.sin(RA);
/** a point on the belt's surface `u` metres up the slope */
export const rampPoint = (u: number, z = 0): V3 => [u * Math.cos(RA), RENO.deck + 0.12 + u * Math.sin(RA), z];

/** the sea, the iron pier, the shore with fairground tents and flags */
export const Pier: React.FC<{ f: number }> = ({ f }) => {
  const sea = useMemo(() => { const t = seaTex().clone(); t.needsUpdate = true; return t; }, []);
  sea.offset.set(f * 0.0008, f * 0.0013);
  const seaM = useMemo(() => new THREE.MeshStandardMaterial({ map: sea, roughness: 0.25, metalness: 0.2 }), [sea]);
  const deck = useMemo(() => new THREE.MeshStandardMaterial({ map: plankTex(), roughness: 0.9 }), []);
  const iron = useStd("#3b3f44", 0.6, 0.5);
  const sand = useStd("#e2cfa1", 0.95);
  const white = useStd("#f2eee6", 0.7);
  const red = useStd("#c23a2e", 0.7);
  const blue = useStd("#2d5aa8", 0.7);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={seaM} receiveShadow><planeGeometry args={[600, 600]} /></mesh>
      {/* waves rolling toward the shore */}
      {Array.from({ length: 10 }, (_, i) => {
        const z = -60 + ((i * 13 + f * 0.12) % 130);
        return <mesh key={i} position={[0, 0.06 + 0.05 * Math.sin(f * 0.1 + i), z]} material={white}><BevelGeometry args={[200, 0.05, 0.25]} /></mesh>;
      })}
      {/* the pier deck and its iron legs, running out to sea along -z */}
      <mesh position={[2, RENO.deck - 0.15, -20]} material={deck} castShadow receiveShadow><BevelGeometry args={[14, 0.3, 90]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => [-4.5, 8.5].map((x) => (
        <group key={`${i}${x}`}>
          <mesh position={[x, RENO.deck / 2 - 1, 22 - i * 6]} material={iron} castShadow><cylinderGeometry args={[0.18, 0.22, RENO.deck + 2, 12]} /></mesh>
          {i % 2 === 0 && <Bar a={[x, 0.5, 22 - i * 6]} b={[x, RENO.deck - 0.4, 16 - i * 6]} r={0.05} mat={iron} />}
        </group>
      )))}
      {/* railings along the deck's edges */}
      {[-4.9, 8.9].map((x) => (
        <group key={x}>
          <mesh position={[x, RENO.deck + 0.9, -20]} material={white}><BevelGeometry args={[0.08, 0.08, 90]} /></mesh>
          {Array.from({ length: 45 }, (_, i) => <mesh key={i} position={[x, RENO.deck + 0.45, 24 - i * 2]} material={white}><BevelGeometry args={[0.06, 0.9, 0.06]} /></mesh>)}
        </group>
      ))}
      {/* the shore far behind (-z) with striped tents and flags */}
      <mesh position={[0, 0.4, -95]} material={sand} receiveShadow><BevelGeometry args={[400, 0.8, 40]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const x = -40 + i * 10 + random(`tx${i}`) * 4;
        const h = 4 + random(`th${i}`) * 3;
        return (
          <group key={i} position={[x, 0.8, -85 - random(`tz${i}`) * 10]}>
            {Array.from({ length: 8 }, (_, j) => (
              <mesh key={j} rotation-y={(j * Math.PI) / 4} material={j % 2 ? red : white} castShadow><coneGeometry args={[3, h, 8, 1, true, 0, Math.PI / 4]} /></mesh>
            ))}
            <mesh position={[0, -h / 2 + 1, 0]} material={j0(i) ? blue : white}><cylinderGeometry args={[2.6, 2.6, 2, 16, 1, true]} /></mesh>
            <mesh position={[0, h / 2 + 0.8, 0]} material={iron}><cylinderGeometry args={[0.04, 0.04, 1.6, 6]} /></mesh>
            <mesh position={[0.4, h / 2 + 1.4, 0]} rotation-y={0.3 * Math.sin(f * 0.15 + i)} material={i % 2 ? red : blue}><BevelGeometry args={[0.8, 0.4, 0.02]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};
const j0 = (i: number) => i % 3 === 0;

/** Reno's moving ramp: a sloping belt of slats between wooden side walls, rollers at both ends, a striped awning,
 * the upper deck it lands on. `travel` metres the belt has moved. */
export const RenoRamp: React.FC<{ travel: number }> = ({ travel }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: plankTex(), roughness: 0.85, color: "#d6b98f" }), []);
  const belt = useStd("#3a2e25", 0.95);
  const slat = useStd("#a7845c", 0.8);
  const iron = useStd("#3b3f44", 0.6, 0.5);
  const red = useStd("#c23a2e", 0.7);
  const white = useStd("#f2eee6", 0.7);
  const W = RENO.width;
  const gap = 0.3;
  const n = Math.ceil(RENO_LEN / gap) + 1;
  const off = ((travel % gap) + gap) % gap;
  return (
    <group>
      {/* the belt along the slope */}
      <group position={[0, RENO.deck, 0]} rotation-z={RA}>
        <mesh position={[RENO_LEN / 2, 0.05, 0]} material={belt} receiveShadow><BevelGeometry args={[RENO_LEN, 0.1, W]} /></mesh>
        {Array.from({ length: n }, (_, i) => {
          const u = i * gap + off;
          if (u > RENO_LEN - 0.05) return null;
          return <mesh key={i} position={[u, 0.12, 0]} material={slat} castShadow><BevelGeometry args={[0.07, 0.04, W - 0.06]} /></mesh>;
        })}
        {[0, RENO_LEN].map((u) => <mesh key={u} position={[u, 0, 0]} rotation-x={Math.PI / 2} rotation-y={travel / 0.2} material={iron}><cylinderGeometry args={[0.2, 0.2, W + 0.1, 16]} /></mesh>)}
        {/* side walls and handrails */}
        {/* the far side a plank wall, the near side (toward the camera) an open railing so the belt shows */}
        <group position={[0, 0, -(W / 2 + 0.06)]}>
          <mesh position={[RENO_LEN / 2, 0.45, 0]} material={wood} castShadow><BevelGeometry args={[RENO_LEN + 0.4, 0.9, 0.1]} /></mesh>
          <mesh position={[RENO_LEN / 2, 1.0, 0]} material={iron}><BevelGeometry args={[RENO_LEN + 0.4, 0.07, 0.07]} /></mesh>
        </group>
        <group position={[0, 0, W / 2 + 0.06]}>
          <mesh position={[RENO_LEN / 2, 0.08, 0]} material={wood} castShadow><BevelGeometry args={[RENO_LEN + 0.4, 0.16, 0.08]} /></mesh>
          <mesh position={[RENO_LEN / 2, 1.0, 0]} material={iron}><BevelGeometry args={[RENO_LEN + 0.4, 0.06, 0.06]} /></mesh>
          {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[(i * RENO_LEN) / 3, 0.5, 0]} rotation-z={-RA} material={iron}><BevelGeometry args={[0.05, 1.0, 0.05]} /></mesh>)}
        </group>
      </group>
      {/* the upper deck it lands on, with stairs down the back */}
      <mesh position={[RENO_RUN + 1.6, RENO.deck + RENO.rise, 0]} material={wood} castShadow receiveShadow><BevelGeometry args={[3.2, 0.2, 3.2]} /></mesh>
      {[[RENO_RUN + 0.1, -1.5], [RENO_RUN + 3.1, -1.5], [RENO_RUN + 0.1, 1.5], [RENO_RUN + 3.1, 1.5]].map(([x, z], i) => (
        <mesh key={i} position={[x!, RENO.deck + RENO.rise / 2, z!]} material={iron} castShadow><cylinderGeometry args={[0.07, 0.07, RENO.rise, 8]} /></mesh>
      ))}
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[RENO_RUN + 3.3 + i * 0.28, RENO.deck + RENO.rise - (i + 1) * 0.26, 0]} material={wood} castShadow><BevelGeometry args={[0.3, 0.06, 1.4]} /></mesh>)}
      {/* a striped awning over the whole ride */}
      <group position={[RENO_RUN / 2 + 0.8, RENO.deck + RENO.rise + 2.4, 0]}>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-3 + i * 0.85, 0, 0]} rotation-x={0.08} material={i % 2 ? red : white} castShadow><BevelGeometry args={[0.85, 0.06, 3.0]} /></mesh>)}
        {[-3.4, 3.4].map((x) => [-1.4, 1.4].map((z) => <mesh key={`${x}${z}`} position={[x, -1.6 - (x < 0 ? 1.0 : 0), z]} material={iron}><cylinderGeometry args={[0.05, 0.05, x < 0 ? 5.2 : 3.2, 8]} /></mesh>))}
      </group>
    </group>
  );
};

/** a painted sign board on a post; `k` 0..1 swings it down into place */
export const SignBoard: React.FC<{ at: V3; text: string; sub?: string; k: number; w?: number; yaw?: number; color?: string }> = ({ at, text, sub = "", k, w = 2.4, yaw = 0, color = "#b8322a" }) => {
  const tex = useMemo(() => boardTex(text, sub, "#f4efe2", "#1b1b1b", color), [text, sub, color]);
  const post = useStd("#4a3524", 0.8);
  const swing = (1 - sm(k)) * 1.2 + Math.sin(k * 9) * 0.12 * (1 - clamp01(k));
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 1.4, 0]} material={post} castShadow><BevelGeometry args={[0.12, 2.8, 0.12]} /></mesh>
      <group position={[0, 2.8, 0.08]} rotation-x={swing}>
        <mesh position={[0, -w / 4, 0]} material={post}><BevelGeometry args={[w + 0.12, w / 2 + 0.12, 0.05]} /></mesh>
        <mesh position={[0, -w / 4, 0.03]}><planeGeometry args={[w, w / 2]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      </group>
    </group>
  );
};

/** an arc drawn between a level line and a slope (angle in degrees) at `at`, `k` 0..1 draws it, its board shows `text` */
export const AngleArc: React.FC<{ at: V3; deg: number; r?: number; k: number; text?: string; color?: string }> = ({ at, deg, r = 1.2, k, text = "", color = "#ffd23a" }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color, toneMapped: false }), [color]);
  const a = (deg * Math.PI) / 180 * sm(k);
  const tex = useMemo(() => (text ? boardTex(text, "", "#1b1b1b", color, color) : null), [text, color]);
  return (
    <group position={at}>
      {k > 0.01 && <mesh material={mat}><torusGeometry args={[r, 0.035, 8, 40, Math.max(0.01, a)]} /></mesh>}
      {k > 0.01 && <mesh position={[r * 0.6, 0, 0]} material={mat}><BevelGeometry args={[r * 1.2 * sm(k), 0.04, 0.04]} /></mesh>}
      {tex && k > 0.3 && (
        <group position={[r + 0.9, r * 0.2, 0]} scale={sm((k - 0.3) / 0.7)}>
          <mesh><planeGeometry args={[1.5, 0.75]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a striped height pole from `at` up `h` metres; `k` fills it with a yellow bar, its board shows `text` */
export const HeightPole: React.FC<{ at: V3; h: number; k: number; text: string }> = ({ at, h, k, text }) => {
  const yel = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f4c21b", toneMapped: false }), []);
  const blk = useStd("#1b1b1b", 0.6);
  const wht = useStd("#f2eee6", 0.6);
  const tex = useMemo(() => boardTex(text, "", "#f4efe2", "#1b1b1b", "#f4c21b"), [text]);
  const fill = h * sm(k);
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} material={wht}><BevelGeometry args={[0.16, h, 0.16]} /></mesh>
      {Array.from({ length: Math.floor(h / 0.3) }, (_, i) => <mesh key={i} position={[0.09, 0.15 + i * 0.3, 0]} material={blk}><BevelGeometry args={[0.03, 0.03, 0.18]} /></mesh>)}
      {k > 0.01 && <mesh position={[0, fill / 2, 0.1]} material={yel}><BevelGeometry args={[0.2, fill, 0.04]} /></mesh>}
      {k > 0.5 && (
        <group position={[-1.0, h + 0.45, 0.1]} scale={sm((k - 0.5) / 0.5)}>
          <mesh><planeGeometry args={[1.6, 0.8]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </group>
      )}
    </group>
  );
};

/** see-through white stairs over the ramp (today's steps, a ghost) */
export const GhostSteps: React.FC<{ k: number }> = ({ k }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5 * clamp01(k), depthWrite: false, toneMapped: false }), [k]);
  const n = 7;
  const run = RENO_RUN / n, rise = RENO.rise / n;
  if (k < 0.01) return null;
  return (
    <group position={[0, RENO.deck + 0.15, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[(i + 0.5) * run, (i + 0.5) * rise + 0.05, 0]} material={mat} scale={[1, sm(k * 1.4 - i * 0.05), 1]}><BevelGeometry args={[run, rise, RENO.width - 0.1]} /></mesh>
      ))}
    </group>
  );
};

/** a leather shoe (centimetre-ish scale in metres, ~0.27 long) at `at`, pitched by `pitch` radians about z */
export const Shoe: React.FC<{ at: V3; pitch: number; side?: number; color?: string }> = ({ at, pitch, side = 1, color = "#3b2416" }) => {
  const up = useStd(color, 0.45, 0.1);
  const sole = useStd("#1a1310", 0.8);
  const sock = useStd("#e9e2d2", 0.9);
  const trouser = useStd("#2c3346", 0.9);
  return (
    <group position={at} rotation-z={pitch}>
      <group position={[0, 0, side * 0.08]}>
        <mesh position={[0, 0.012, 0]} material={sole} castShadow><BevelGeometry args={[0.28, 0.024, 0.1]} /></mesh>
        <mesh position={[-0.02, 0.055, 0]} material={up} castShadow scale={[1.4, 0.6, 0.48]}><sphereGeometry args={[0.1, 24, 16]} /></mesh>
        <mesh position={[0.075, 0.045, 0]} material={up} castShadow scale={[0.9, 0.5, 0.48]}><sphereGeometry args={[0.08, 20, 14]} /></mesh>
        <mesh position={[-0.06, 0.13, 0]} material={sock}><cylinderGeometry args={[0.045, 0.05, 0.08, 16]} /></mesh>
      </group>
      {/* the trouser leg stays upright: undo the pitch */}
      <group position={[-0.06, 0.16, side * 0.08]} rotation-z={-pitch}>
        <mesh position={[0, 0.3, 0]} material={trouser}><cylinderGeometry args={[0.07, 0.075, 0.6, 16]} /></mesh>
      </group>
    </group>
  );
};

/** a tilt arc between a level line and a tilted sole at `at`: red while tilted, green when level (`ok`) */
export const TiltArc: React.FC<{ at: V3; tilt: number; k: number; ok: number }> = ({ at, tilt, k, ok }) => {
  const col = new THREE.Color("#ff3b2f").lerp(new THREE.Color("#3ad35a"), clamp01(ok));
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), [col.getHexString()]); // eslint-disable-line react-hooks/exhaustive-deps
  const white = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), []);
  if (k < 0.01) return null;
  const r = 0.34;
  return (
    <group position={at}>
      <mesh position={[r * 0.6, 0, 0]} material={white}><BevelGeometry args={[r * 1.3 * sm(k), 0.006, 0.006]} /></mesh>
      <group rotation-z={tilt}><mesh position={[r * 0.6, 0, 0]} material={mat}><BevelGeometry args={[r * 1.3 * sm(k), 0.008, 0.008]} /></mesh></group>
      {Math.abs(tilt) > 0.01 && <mesh material={mat}><torusGeometry args={[r, 0.008, 6, 30, Math.abs(tilt) * sm(k)]} /></mesh>}
    </group>
  );
};

/** a white bracket marking the gap between two points (the rails' gap), `k` draws it */
export const GapMark: React.FC<{ a: V3; b: V3; k: number }> = ({ a, b, k }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), []);
  if (k < 0.01) return null;
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const pa: V3 = [mid[0] + (a[0] - mid[0]) * sm(k), mid[1] + (a[1] - mid[1]) * sm(k), mid[2] + (a[2] - mid[2]) * sm(k)];
  const pb: V3 = [mid[0] + (b[0] - mid[0]) * sm(k), mid[1] + (b[1] - mid[1]) * sm(k), mid[2] + (b[2] - mid[2]) * sm(k)];
  return (
    <group>
      <Bar a={pa} b={pb} r={0.012} mat={mat} />
      <mesh position={pa} material={mat}><sphereGeometry args={[0.03, 10, 8]} /></mesh>
      <mesh position={pb} material={mat}><sphereGeometry args={[0.03, 10, 8]} /></mesh>
    </group>
  );
};

/** a white level line drawn along a tread (`len` long from `at` toward -x), `k` draws it */
export const LevelMark: React.FC<{ at: V3; len?: number; k: number }> = ({ at, len = 0.38, k }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), []);
  if (k < 0.01) return null;
  return <mesh position={[at[0] - (len * sm(k)) / 2, at[1] + 0.01, at[2]]} material={mat}><BevelGeometry args={[len * sm(k), 0.012, 0.03]} /></mesh>;
};
