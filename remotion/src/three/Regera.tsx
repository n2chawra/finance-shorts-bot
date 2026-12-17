// Regera (2026-12-17, for v-20261217-22, Koenigsegg's Regera and its Direct Drive): `RegeraCar` (a low mid-engine
// hypercar, nose toward +x, wheel bottoms at y = 0, about 4.6 long: a wedge body that turns to an x-ray shell on `see`,
// wheels turning by `wheel`, and its powertrain inside), `RegeraPowertrain` (in the car's frame: a twin-bank engine
// behind the cockpit whose eight pistons pump with `crank`, a motor disc on its crank end, the HydraCoup drum behind it
// (`drumIn` / `drumOut` the two halves' angles, `slip` glows the gap amber, `locked` the clutch ring), the single
// reduction gear pair at the rear axle (`gearLit`), two motor discs at the rear wheels and a battery behind the seats
// (`motors` 0..1 lights all three, `battery`), and `clamp` a red ring that locks the gear to a still axle), `HydraDrum`
// (the HydraCoup big, cut in half along x: the engine-side impeller and the gear-side turbine facing each other, `oil`
// fills it, swirl particles stream from one to the other at `inSpin` / `outSpin`, `slip` gap glow, `lock` clamps a
// clutch ring), `ToothGear` (a toothed gear facing +z, `r`, `teeth`, `angle`, `lit`) and `GearStack` (`n` small gears
// side by side, for a conventional gearbox). From Koenigsegg's Direct Drive description: one fixed reduction to the
// rear wheels, a torque converter with lock-up (HydraCoup), three axial flux motors (one per rear wheel, one on the
// crankshaft), a battery behind the seats. Layout generic. Illustrations, not to scale. No figures drawn here.
import React from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, paintedMetal, rubber, steel } from "./materials";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material }> = ({ args, radius, material, position, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

export const REGERA = { len: 4.6, wheelR: 0.36, frontX: 1.4, rearX: -1.35, trackZ: 0.86, engineX: -0.55, drumX: -1.0, gearX: -1.3, seatX: 0.35 };

/** A toothed spur gear facing +z (axis along z): radius `r`, `teeth`, turned by `angle`; `lit` glows its rim. */
export const ToothGear: React.FC<Group & { r?: number; teeth?: number; angle?: number; width?: number; lit?: number; color?: string; tint?: string }> = ({ r = 0.3, teeth = 18, angle = 0, width = 0.08, lit = 0, color = TECH.amber, tint = "#b9bec6", ...g }) => {
  const m = steel(tint);
  return (
    <group {...g}>
      <group rotation-z={angle}>
        <mesh rotation-x={Math.PI / 2} material={m} castShadow><cylinderGeometry args={[r * 0.9, r * 0.9, width, 40]} /></mesh>
        {Array.from({ length: teeth }, (_, i) => {
          const a = (i / teeth) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 0]} rotation-z={a} material={m} castShadow>
              <boxGeometry args={[r * 0.14, ((Math.PI * 2 * r) / teeth) * 0.5, width]} />
            </mesh>
          );
        })}
        <mesh position={[0, 0, width / 2 + 0.002]} material={mat("blackPlastic", "#2b2e34")}><circleGeometry args={[r * 0.25, 20]} /></mesh>
        <mesh position={[r * 0.6, 0, width / 2 + 0.003]} material={glow(TECH.cyan, 0.9)}><circleGeometry args={[r * 0.07, 12]} /></mesh>
      </group>
      {lit > 0.02 && <mesh position={[0, 0, width / 2 + 0.004]} material={glow(color, qz(lit))}><ringGeometry args={[r * 1.02, r * 1.1, 48]} /></mesh>}
    </group>
  );
};

/** `n` small gears side by side along x, facing +z (a conventional gearbox's ratios). */
export const GearStack: React.FC<Group & { n?: number; angle?: number; lit?: number; tint?: string }> = ({ n = 8, angle = 0, lit = 0, tint, ...g }) => (
  <group {...g}>
    {Array.from({ length: n }, (_, i) => {
      const r = 0.12 + 0.025 * i;
      return <ToothGear key={i} position={[i * 0.34 - ((n - 1) * 0.34) / 2, 0, 0]} r={Math.min(r, 0.16)} teeth={10 + i * 2} angle={angle * (1 + 0.2 * i)} lit={lit} color={TECH.cyan} width={0.06} tint={tint} />;
    })}
  </group>
);

/** A wheel with a tyre, rim and spokes, axis along z, turned by `angle`. */
const Wheel: React.FC<Group & { angle?: number; r?: number }> = ({ angle = 0, r = REGERA.wheelR, ...g }) => (
  <group {...g}>
    <group rotation-z={angle}>
      <mesh rotation-x={Math.PI / 2} material={rubber("#141518")} castShadow><cylinderGeometry args={[r, r, 0.3, 36]} /></mesh>
      <mesh rotation-x={Math.PI / 2} material={brushedAluminium("#5b616b")}><cylinderGeometry args={[r * 0.68, r * 0.68, 0.31, 28]} /></mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} rotation-z={(i / 5) * Math.PI * 2} position={[0, 0, 0.16]} material={brushedAluminium("#c3c8cf")}>
          <boxGeometry args={[0.05, r * 1.25, 0.02]} />
        </mesh>
      ))}
      <mesh position={[r * 0.5, 0, 0.165]} material={glow(TECH.cyan, 0.8)}><circleGeometry args={[0.025, 10]} /></mesh>
    </group>
  </group>
);

/** An axial flux motor disc, axis along `axis`; `lit` glows it cyan, `spin` turns its marker. */
const MotorDisc: React.FC<Group & { r?: number; lit?: number; spin?: number; axis?: "x" | "z" }> = ({ r = 0.16, lit = 0, spin = 0, axis = "z", ...g }) => (
  <group {...g} rotation={axis === "x" ? [0, Math.PI / 2, 0] : [0, 0, 0]}>
    <mesh rotation-x={Math.PI / 2} material={paintedMetal("#2d3138")} castShadow><cylinderGeometry args={[r, r, 0.08, 32]} /></mesh>
    {lit > 0.02 && <mesh position={[0, 0, 0.042]} material={glow(TECH.cyan, qz(lit))}><ringGeometry args={[r * 0.7, r * 0.95, 32]} /></mesh>}
    {lit > 0.02 && <mesh rotation-x={Math.PI / 2} material={glow(TECH.cyan, Math.round(qz(lit) * 0.75 * 10) / 10)}><cylinderGeometry args={[r * 1.06, r * 1.06, 0.11, 32, 1, true]} /></mesh>}
    <group rotation-z={spin} position={[0, 0, 0.043]}>
      <mesh position={[r * 0.45, 0, 0]} material={glow("#ffffff", 0.8)}><boxGeometry args={[r * 0.4, 0.02, 0.004]} /></mesh>
    </group>
  </group>
);

export type RegeraPowertrainProps = Group & {
  crank?: number; wheel?: number; drumIn?: number; drumOut?: number; slip?: number; locked?: number; gearLit?: number;
  motors?: number; motorSpin?: number; battery?: number; clamp?: number; engineGlow?: number; drumSee?: number;
};

/** The Regera's powertrain in the car's frame (nose +x): engine, crank motor, HydraCoup, the one gear, rear motors, battery. */
export const RegeraPowertrain: React.FC<RegeraPowertrainProps> = ({ crank = 0, wheel = 0, drumIn = 0, drumOut = 0, slip = 0, locked = 0, gearLit = 0, motors = 0, motorSpin = 0, battery = 0, clamp = 0, engineGlow = 0.6, drumSee = 0, ...g }) => {
  const block = brushedAluminium("#7d848e");
  const head = paintedMetal("#a31d1d");
  const y0 = 0.42;
  return (
    <group {...g}>
      {/* the engine: a block with two banks of four pistons pumping */}
      <group position={[REGERA.engineX, y0, 0]}>
        <BB args={[0.9, 0.32, 0.46]} radius={0.04} material={block} />
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0.2, s * 0.17]} rotation-x={s * 0.5}>
            <BB args={[0.86, 0.12, 0.2]} radius={0.03} position={[0, 0.06, 0]} material={head} />
            {Array.from({ length: 4 }, (_, i) => {
              const ph = crank + i * (Math.PI / 2) + (s > 0 ? Math.PI / 4 : 0);
              const yy = 0.12 + 0.05 * Math.sin(ph);
              return (
                <group key={i} position={[-0.32 + i * 0.21, yy, 0]}>
                  <mesh material={steel("#d0d4da")}><cylinderGeometry args={[0.055, 0.055, 0.05, 18]} /></mesh>
                  <mesh position={[0, 0.03, 0]} material={glow("#ff8a3d", qz(engineGlow * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(ph)))))}><cylinderGeometry args={[0.05, 0.05, 0.006, 16]} /></mesh>
                </group>
              );
            })}
          </group>
        ))}
        {/* the crank motor on the engine's front end */}
        <MotorDisc position={[0.5, 0, 0]} axis="x" lit={motors} spin={crank} r={0.15} />
      </group>
      {/* crankshaft to the HydraCoup */}
      <mesh position={[(REGERA.engineX + REGERA.drumX) / 2 - 0.2, y0, 0]} rotation-z={Math.PI / 2} material={steel("#b0b5bc")}><cylinderGeometry args={[0.035, 0.035, 0.3, 12]} /></mesh>
      {/* the HydraCoup drum, axis along x */}
      <group position={[REGERA.drumX, y0, 0]} rotation-z={Math.PI / 2}>
        <mesh material={drumSee > 0.02 ? xray(TECH.amber, 0.7) : paintedMetal("#3c4048")} castShadow={drumSee < 0.5}><cylinderGeometry args={[0.2, 0.2, 0.2, 32]} /></mesh>
        <group rotation-y={drumIn}><mesh position={[0, 0.05, 0.12]} material={glow("#ffffff", 0.7)}><boxGeometry args={[0.03, 0.01, 0.06]} /></mesh></group>
        <group rotation-y={drumOut}><mesh position={[0, -0.05, 0.12]} material={glow(TECH.cyan, 0.8)}><boxGeometry args={[0.03, 0.01, 0.06]} /></mesh></group>
        {slip > 0.02 && <mesh rotation-x={Math.PI / 2} material={glow(TECH.amber, qz(slip))}><torusGeometry args={[0.205, 0.012, 8, 36]} /></mesh>}
        {locked > 0.02 && <mesh position={[0, 0.06, 0]} rotation-x={Math.PI / 2} material={glow("#7dffb0", qz(locked))}><torusGeometry args={[0.21, 0.02, 8, 36]} /></mesh>}
      </group>
      {/* the single reduction: a small gear on the drum's output meshing a big one on the axle line */}
      <group position={[REGERA.gearX, y0 - 0.1, 0]} rotation-y={Math.PI / 2}>
        <ToothGear position={[0, 0.31, 0.0]} r={0.11} teeth={11} angle={drumOut} lit={gearLit} width={0.08} tint="#d8a35a" />
        <ToothGear position={[0, -0.03, 0.0]} r={0.2} teeth={30} angle={-wheel} lit={gearLit} width={0.08} tint="#9fc0d6" />
        {clamp > 0.02 && <mesh position={[0, -0.03, 0.05]} material={glow("#ff4040", qz(clamp))}><ringGeometry args={[0.22, 0.26, 36]} /></mesh>}
      </group>
      {/* the rear axle and the two wheel motors */}
      <mesh position={[REGERA.rearX, REGERA.wheelR, 0]} rotation-x={Math.PI / 2} material={steel("#9aa0a8")}><cylinderGeometry args={[0.035, 0.035, REGERA.trackZ * 2 - 0.2, 12]} /></mesh>
      {[-1, 1].map((s) => <MotorDisc key={s} position={[REGERA.rearX, REGERA.wheelR, s * (REGERA.trackZ - 0.28)]} lit={motors} spin={motorSpin} r={0.21} />)}
      {/* the battery behind the seats */}
      <group position={[REGERA.seatX - 0.45, 0.3, 0]}>
        <BB args={[0.22, 0.2, 0.8]} radius={0.03} material={paintedMetal("#1f3a5c")} />
        {battery > 0.02 && <mesh position={[0, 0.105, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, qz(battery))}><planeGeometry args={[0.18, 0.74]} /></mesh>}
      </group>
    </group>
  );
};

// ---- the body (2026-12-17, animator): a lofted hypercar shell instead of three boxes, so it reads as a car at a glance.
type Prof = [number, number][];
const lerpProf = (t: Prof, x: number) => {
  if (x <= t[0]![0]) return t[0]![1];
  for (let i = 1; i < t.length; i++) {
    const [x1, v1] = t[i]!; const [x0, v0] = t[i - 1]!;
    if (x <= x1) { const u = (x - x0) / (x1 - x0); const e = u * u * (3 - 2 * u); return v0 + (v1 - v0) * e; }
  }
  return t[t.length - 1]![1];
};
const sgnPow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** A closed loft along x: each section a rounded superellipse of half-width w(x) between yb(x) and yt(x), its top dipped
 * by dip(x) at the centre (a hood between fenders) and drawn in by `tumble` (the glasshouse leaning in). */
function loft(xs: number[], w: Prof, yb: Prof, yt: Prof, dip: Prof, tumble = 0.12, e = 0.42, M = 40): THREE.BufferGeometry {
  const pos: number[] = []; const idx: number[] = [];
  xs.forEach((x) => {
    const W = lerpProf(w, x), B = lerpProf(yb, x), T = lerpProf(yt, x), D = lerpProf(dip, x);
    const yc = (B + T) / 2, hh = (T - B) / 2;
    for (let j = 0; j < M; j++) {
      const th = (j / M) * Math.PI * 2;
      const c = Math.cos(th), sn = Math.sin(th);
      const up = Math.max(0, sn);
      const z = W * sgnPow(c, e) * (1 - tumble * up);
      const y = yc + hh * sgnPow(sn, e) - D * up * (1 - c * c);
      pos.push(x, y, z);
    }
  });
  const N = xs.length;
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + ((j + 1) % M), c2 = (i + 1) * M + j, d = (i + 1) * M + ((j + 1) % M);
    idx.push(a, c2, b, b, c2, d);
  }
  // end caps: a fan round each end's centre
  [0, N - 1].forEach((i, k) => {
    const x = xs[i]!;
    const cIdx = pos.length / 3;
    pos.push(x, (lerpProf(yb, x) + lerpProf(yt, x)) / 2, 0);
    for (let j = 0; j < M; j++) {
      const a = i * M + j, b = i * M + ((j + 1) % M);
      if (k === 0) idx.push(cIdx, b, a); else idx.push(cIdx, a, b);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const range = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
let BODY: { shell: THREE.BufferGeometry; canopy: THREE.BufferGeometry } | null = null;
function regeraBody() {
  if (BODY) return BODY;
  // the main shell: a long low tub, narrow at the nose, pinched in at the wheels (the arches carry the width there)
  const shell = loft(range(-2.3, 2.34, 64),
    [[-2.3, 0.8], [-2.1, 0.86], [-1.8, 0.8], [-1.35, 0.66], [-0.9, 0.82], [-0.3, 0.86], [0.5, 0.86], [1.0, 0.78], [1.4, 0.62], [1.8, 0.66], [2.15, 0.58], [2.34, 0.4]],
    [[-2.3, 0.24], [-2.0, 0.17], [0, 0.15], [2.0, 0.14], [2.34, 0.17]],
    [[-2.3, 0.74], [-2.05, 0.82], [-1.5, 0.8], [-0.9, 0.78], [-0.3, 0.7], [0.6, 0.62], [1.4, 0.58], [1.9, 0.5], [2.2, 0.42], [2.34, 0.33]],
    [[-2.3, 0], [-1.9, 0.05], [-1.2, 0.04], [-0.4, 0.02], [0.6, 0.02], [1.2, 0.08], [1.9, 0.06], [2.34, 0]]);
  // the canopy: a teardrop cockpit running back into the engine cover
  const canopy = loft(range(-1.85, 1.1, 40),
    [[-1.85, 0.2], [-1.4, 0.38], [-0.8, 0.5], [-0.1, 0.58], [0.5, 0.56], [0.9, 0.46], [1.1, 0.3]],
    [[-1.85, 0.55], [1.1, 0.5]],
    [[-1.85, 0.84], [-1.3, 0.94], [-0.6, 1.06], [0.0, 1.12], [0.45, 1.06], [0.85, 0.86], [1.1, 0.66]],
    [[-1.85, 0], [1.1, 0]], 0.22, 0.6, 32);
  BODY = { shell, canopy };
  return BODY;
}
let ARCH: THREE.BufferGeometry | null = null;
const archGeo = () => (ARCH ??= new THREE.CylinderGeometry(0.47, 0.47, 0.36, 28, 1, true, Math.PI / 2, Math.PI));

/** A low mid-engine hypercar, nose +x, wheel bottoms at y = 0. `see` turns the body to a ghost shell (its paint faint,
 * its silhouette lit) so the powertrain shows while the tyres, lights, wing and carbon parts stay solid; `wheel` turns
 * the wheels; `exhaust` 0..1 glows the tail pipe (the engine running); children (put a RegeraPowertrain) ride in its frame. */
export const RegeraCar: React.FC<Group & { see?: number; wheel?: number; paint?: string; exhaust?: number }> = ({ see = 0, wheel = 0, paint = "#c9c3b6", exhaust = 0, children, ...g }) => {
  const { shell, canopy } = regeraBody();
  // `see` 0..1: the paint fades (to 16% at 1) and from 0.3 on the silhouette lights, so the car stays a car while see-through
  const fade = qz(c01(see), 10);
  const ghost = fade >= 0.3;
  const paintM = fade < 0.05 ? paintedMetal(paint) : mat("glossy", paint, { transparent: true, opacity: Math.round((1 - 0.84 * fade) * 100) / 100, depthWrite: false, metalness: 0.35, roughness: 0.3 });
  const carbon = fade >= 0.8 ? mat("glossy", "#16181d", { transparent: true, opacity: 0.3, depthWrite: false }) : mat("glossy", "#16181d");
  const glass = ghost ? xray("#9fdcff", 0.45) : mat("glossy", "#0a0c10");
  const arch = archGeo();
  return (
    <group {...g}>
      <mesh geometry={shell} material={paintM} castShadow={!ghost} receiveShadow />
      {ghost && <mesh geometry={shell} material={xray(TECH.cyan, 0.35)} />}
      <mesh geometry={canopy} material={glass} castShadow={!ghost} />
      {/* wheel arches: half shells over each wheel, with a carbon lip */}
      {[REGERA.frontX, REGERA.rearX].map((x) => [-1, 1].map((s) => (
        <group key={`a${x}${s}`} position={[x, REGERA.wheelR + 0.02, s * (REGERA.trackZ + 0.02)]} rotation-x={Math.PI / 2}>
          <mesh geometry={arch} material={paintM} castShadow={!ghost} />
          {ghost && <mesh geometry={arch} material={xray(TECH.cyan, 0.35)} />}
          <mesh position={[0, s * 0.18, 0]} rotation-x={-Math.PI / 2} material={carbon}><torusGeometry args={[0.47, 0.018, 6, 28, Math.PI]} /></mesh>
        </group>
      )))}
      {/* front splitter, side skirts, rear diffuser in carbon */}
      <BB args={[0.42, 0.03, 1.3]} radius={0.012} position={[2.2, 0.13, 0]} material={carbon} />
      {[-1, 1].map((s) => <BB key={`k${s}`} args={[1.9, 0.07, 0.05]} radius={0.02} position={[0.02, 0.19, s * 0.86]} material={carbon} />)}
      <BB args={[0.3, 0.06, 1.3]} radius={0.02} position={[-2.2, 0.2, 0]} material={carbon} />
      {[-0.45, -0.15, 0.15, 0.45].map((z) => <BB key={`d${z}`} args={[0.3, 0.1, 0.02]} radius={0.006} position={[-2.2, 0.26, z]} material={carbon} />)}
      {/* side air intakes behind the doors */}
      {[-1, 1].map((s) => <BB key={`i${s}`} args={[0.5, 0.2, 0.06]} radius={0.04} position={[-0.75, 0.52, s * 0.84]} rotation={[0, s * 0.12, 0]} material={carbon} />)}
      {/* mirrors */}
      {[-1, 1].map((s) => <BB key={`m${s}`} args={[0.16, 0.08, 0.12]} radius={0.03} position={[0.72, 0.8, s * 0.74]} material={ghost ? carbon : paintedMetal(paint)} />)}
      {/* headlights: LED strips sweeping round the nose */}
      {[-1, 1].map((s) => (
        <group key={`h${s}`} position={[1.98, 0.5, s * 0.5]} rotation={[0, s * 0.45, -0.25]}>
          <BB args={[0.32, 0.06, 0.22]} radius={0.025} material={mat("glossy", "#0b0d12")} />
          <mesh position={[0.02, 0.032, 0]} rotation-x={-Math.PI / 2} material={glow("#eaf6ff", 0.95)}><planeGeometry args={[0.26, 0.05]} /></mesh>
        </group>
      ))}
      {/* tail: a red light ring each side and a glowing exhaust in the middle */}
      {[-1, 1].map((s) => (
        <mesh key={`t${s}`} position={[-2.31, 0.58, s * 0.55]} rotation-y={Math.PI / 2} material={glow("#ff2a2a", 0.95)}><torusGeometry args={[0.09, 0.02, 8, 28]} /></mesh>
      ))}
      <mesh position={[-2.31, 0.58, 0]} rotation-y={Math.PI / 2} material={glow("#ff2a2a", 0.8)}><planeGeometry args={[0.9, 0.025]} /></mesh>
      <mesh position={[-2.3, 0.36, 0]} rotation-z={Math.PI / 2} material={steel("#b9bec6")}><cylinderGeometry args={[0.07, 0.07, 0.08, 20]} /></mesh>
      {exhaust > 0.02 && <mesh position={[-2.345, 0.36, 0]} rotation-y={-Math.PI / 2} material={glow("#ff8a3d", qz(exhaust))}><circleGeometry args={[0.055, 20]} /></mesh>}
      {/* the rear wing on two struts */}
      {[-1, 1].map((s) => <BB key={`w${s}`} args={[0.06, 0.26, 0.03]} radius={0.01} position={[-2.02, 0.92, s * 0.42]} material={carbon} />)}
      <BB args={[0.3, 0.035, 1.6]} radius={0.015} position={[-2.04, 1.06, 0]} rotation={[0, 0, 0.1]} material={carbon} />
      {/* wheels */}
      {[REGERA.frontX, REGERA.rearX].map((x) => [-1, 1].map((s) => (
        <Wheel key={`${x}${s}`} position={[x, REGERA.wheelR, s * REGERA.trackZ]} rotation-y={s > 0 ? 0 : Math.PI} angle={(s > 0 ? -1 : 1) * wheel} />
      )))}
      {children}
    </group>
  );
};

/** The HydraCoup drawn big (2026-12-17, animator rework: two fans in a see-through drum), axis along x: the
 * engine-side impeller at -x (warm) and the gear-side turbine at +x (cool), each a ring of curved blades on a backplate
 * facing the other across a gap. `see` 0..1 turns the closed steel drum to clear glass; `oil` 0..1 fills it with amber
 * drops that leave the impeller's blade tips, cross into the turbine at the rim and come back through the middle,
 * circulating as fast as the halves' speeds differ (no flow once locked); `inSpin` / `outSpin` turn the fans (a bright
 * blade on each marks it); `slip` lights the gap amber, `lock` slides a green clutch band over both rims. */
const dsCache = new Map<string, THREE.Material>();
const twoSided = (color: string, metal = 0.6, rough = 0.35, opacity = 1) => {
  const key = `${color}|${metal}|${rough}|${opacity}`;
  let m = dsCache.get(key);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({ color, metalness: metal, roughness: rough, side: THREE.DoubleSide, clearcoat: 0.4, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
    dsCache.set(key, m);
  }
  return m;
};
export const HydraDrum: React.FC<Group & { inSpin?: number; outSpin?: number; oil?: number; slip?: number; lock?: number; see?: number; f?: number }> = ({ inSpin = 0, outSpin = 0, oil = 0, slip = 0, lock = 0, see = 1, f = 0, ...g }) => {
  void f;
  const fan = (side: -1 | 1, spin: number, tint: string, mark: string) => (
    <group position={[side * 0.3, 0, 0]}>
      <group rotation-x={spin}>
        {/* backplate (a ring), hub */}
        <mesh rotation-y={Math.PI / 2} position={[side * 0.02, 0, 0]} material={twoSided(tint, 0.6, 0.3, 0.35)}><ringGeometry args={[0.16, 0.86, 48]} /></mesh>
        <mesh rotation-z={Math.PI / 2} material={steel("#aab0b8")}><cylinderGeometry args={[0.17, 0.17, 0.26, 24]} /></mesh>
        {/* curved blades standing off the plate toward the gap */}
        {Array.from({ length: 16 }, (_, i) => (
          <group key={i} rotation-x={(i / 16) * Math.PI * 2}>
            <mesh position={[-side * 0.12, 0.52, 0]} rotation-y={side * 0.5} material={i === 0 ? glow(mark, 0.95) : twoSided("#d3d7dd", 0.85, 0.25)} castShadow>
              <boxGeometry args={[0.22, 0.66, 0.025]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* the shaft out of the drum */}
      <mesh position={[side * 0.55, 0, 0]} rotation-z={Math.PI / 2} material={steel("#b3b8bf")}><cylinderGeometry args={[0.07, 0.07, 0.7, 16]} /></mesh>
    </group>
  );
  const op = Math.round((1 - 0.88 * c01(see)) * 20) / 20;
  const circ = 0.18 * (inSpin - outSpin);
  const drops: React.ReactNode[] = [];
  if (oil > 0.02) {
    const per = 8;
    for (let sl = 0; sl < 10; sl++) {
      for (let j = 0; j < per; j++) {
        if (j / per > oil + 0.001) continue;
        const u = (((j / per) + circ + sl * 0.37) % 1 + 1) % 1;
        const ph = u * Math.PI * 2;
        const x = -0.26 * Math.cos(ph);
        const r = 0.55 + 0.27 * Math.sin(ph);
        const w = c01(0.5 + x / 0.4);
        const a = (sl / 10) * Math.PI * 2 + inSpin * (1 - w) + outSpin * w;
        drops.push(<mesh key={`${sl}-${j}`} position={[x, Math.cos(a) * r, Math.sin(a) * r]} material={glow("#ffb648", 0.95)}><sphereGeometry args={[0.042, 8, 6]} /></mesh>);
      }
    }
  }
  return (
    <group {...g}>
      {fan(-1, inSpin, "#9a7a52", TECH.amber)}
      {fan(1, outSpin, "#4f6a86", TECH.cyan)}
      {drops}
      {/* the drum: steel when closed, clear glass with lit rims when `see` */}
      <mesh rotation-z={Math.PI / 2} material={op >= 1 ? twoSided("#4a4f58", 0.7, 0.35) : twoSided("#9fb4c8", 0.2, 0.1, op)}><cylinderGeometry args={[0.95, 0.95, 0.9, 48, 1, true]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.45, 0, 0]} rotation-y={Math.PI / 2} material={see > 0.3 ? glow("#9fdcff", 0.7) : steel("#5a6068")}><torusGeometry args={[0.95, 0.018, 6, 64]} /></mesh>)}
      {slip > 0.02 && <mesh rotation-y={Math.PI / 2} material={glow(TECH.amber, qz(slip))}><torusGeometry args={[0.9, 0.035, 8, 64]} /></mesh>}
      {lock > 0.02 && (
        <group position={[-0.5 * (1 - c01(lock)), 0, 0]}>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.3 * c01(lock), 0, 0]} rotation-y={Math.PI / 2} material={glow("#7dffb0", qz(lock))}><torusGeometry args={[0.97, 0.045, 10, 64]} /></mesh>)}
          <mesh rotation-z={Math.PI / 2} material={glow("#7dffb0", Math.round(qz(lock) * 0.15 * 10) / 10)}><cylinderGeometry args={[0.98, 0.98, 0.6 * c01(lock) + 0.05, 48, 1, true]} /></mesh>
        </group>
      )}
    </group>
  );
};
