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
export const ToothGear: React.FC<Group & { r?: number; teeth?: number; angle?: number; width?: number; lit?: number; color?: string }> = ({ r = 0.3, teeth = 18, angle = 0, width = 0.08, lit = 0, color = TECH.amber, ...g }) => {
  const m = steel("#b9bec6");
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
export const GearStack: React.FC<Group & { n?: number; angle?: number; lit?: number }> = ({ n = 8, angle = 0, lit = 0, ...g }) => (
  <group {...g}>
    {Array.from({ length: n }, (_, i) => {
      const r = 0.12 + 0.025 * i;
      return <ToothGear key={i} position={[i * 0.34 - ((n - 1) * 0.34) / 2, 0, 0]} r={Math.min(r, 0.16)} teeth={10 + i * 2} angle={angle * (1 + 0.2 * i)} lit={lit} color={TECH.cyan} width={0.06} />;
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
        <ToothGear position={[0, 0.18, 0.0]} r={0.09} teeth={11} angle={drumOut} lit={gearLit} width={0.07} />
        <ToothGear position={[0, -0.03, 0.0]} r={0.15} teeth={30} angle={-wheel} lit={gearLit} width={0.07} />
        {clamp > 0.02 && <mesh position={[0, -0.03, 0.05]} material={glow("#ff4040", qz(clamp))}><ringGeometry args={[0.17, 0.2, 36]} /></mesh>}
      </group>
      {/* the rear axle and the two wheel motors */}
      <mesh position={[REGERA.rearX, REGERA.wheelR, 0]} rotation-x={Math.PI / 2} material={steel("#9aa0a8")}><cylinderGeometry args={[0.035, 0.035, REGERA.trackZ * 2 - 0.2, 12]} /></mesh>
      {[-1, 1].map((s) => <MotorDisc key={s} position={[REGERA.rearX, REGERA.wheelR, s * (REGERA.trackZ - 0.28)]} lit={motors} spin={motorSpin} r={0.15} />)}
      {/* the battery behind the seats */}
      <group position={[REGERA.seatX - 0.45, 0.3, 0]}>
        <BB args={[0.22, 0.2, 0.8]} radius={0.03} material={paintedMetal("#1f3a5c")} />
        {battery > 0.02 && <mesh position={[0, 0.105, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, qz(battery))}><planeGeometry args={[0.18, 0.74]} /></mesh>}
      </group>
    </group>
  );
};

/** A low mid-engine hypercar, nose +x, wheel bottoms at y = 0. `see` turns the body to an x-ray shell; `wheel` turns the
 * wheels; children (put a RegeraPowertrain) ride in its frame. */
export const RegeraCar: React.FC<Group & { see?: number; wheel?: number; paint?: string }> = ({ see = 0, wheel = 0, paint = "#c9c3b6", children, ...g }) => {
  const body = see > 0.5 ? xray(TECH.cyan, 0.6) : paintedMetal(paint);
  const glass = mat("glossy", "#0a0c10");
  return (
    <group {...g}>
      {/* the body: a wedge of three bevelled blocks and a cabin bubble */}
      <BB args={[REGERA.len, 0.34, 1.96]} radius={0.14} position={[0, 0.42, 0]} material={body} />
      <BB args={[1.3, 0.18, 1.7]} radius={0.1} position={[1.6, 0.5, 0]} rotation={[0, 0, -0.12]} material={body} />
      <BB args={[1.8, 0.22, 1.86]} radius={0.12} position={[-1.2, 0.64, 0]} material={body} />
      <mesh position={[0.25, 0.72, 0]} scale={[1.25, 0.34, 0.62]} material={see > 0.5 ? xray(TECH.cyan, 0.4) : glass}><sphereGeometry args={[0.7, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <BB args={[0.12, 0.08, 1.8]} radius={0.03} position={[-2.25, 0.9, 0]} material={see > 0.5 ? xray(TECH.cyan, 0.4) : paintedMetal("#1b1d22")} />
      {/* wheels */}
      {[REGERA.frontX, REGERA.rearX].map((x) => [-1, 1].map((s) => (
        <Wheel key={`${x}${s}`} position={[x, REGERA.wheelR, s * REGERA.trackZ]} rotation-y={s > 0 ? 0 : Math.PI} angle={(s > 0 ? -1 : 1) * wheel} />
      )))}
      {children}
    </group>
  );
};

/** The HydraCoup drawn big, cut in half, axis along x: the engine-side impeller at -x, the gear-side turbine at +x.
 * `oil` 0..1 fills it; swirl particles stream across while `inSpin` and `outSpin` differ; `slip` lights the gap amber,
 * `lock` clamps a green clutch ring over both halves; `see` turns the casing to x-ray. */
export const HydraDrum: React.FC<Group & { inSpin?: number; outSpin?: number; oil?: number; slip?: number; lock?: number; see?: number; f?: number }> = ({ inSpin = 0, outSpin = 0, oil = 0, slip = 0, lock = 0, see = 1, f = 0, ...g }) => {
  const vane = steel("#c4c9d0");
  const R = 0.9;
  const Vanes: React.FC<{ x: number; angle: number; tint: string }> = ({ x, angle, tint }) => (
    <group position={[x, 0, 0]} rotation-x={angle}>
      <mesh rotation-z={Math.PI / 2} material={paintedMetal(tint)} castShadow><cylinderGeometry args={[R * 0.92, R * 0.92, 0.06, 48]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} rotation-x={(i / 16) * Math.PI * 2} position={[x < 0 ? 0.14 : -0.14, 0, 0]} material={vane} castShadow>
          <boxGeometry args={[0.24, 0.02, R * 1.4]} />
        </mesh>
      ))}
      <mesh position={[x < 0 ? 0.3 : -0.3, 0, 0]} rotation-z={Math.PI / 2} material={steel("#9aa0a8")}><cylinderGeometry args={[0.12, 0.12, 0.12, 20]} /></mesh>
    </group>
  );
  const n = 40;
  return (
    <group {...g}>
      <mesh rotation-z={Math.PI / 2} material={see > 0.02 ? xray(TECH.amber, 0.6) : paintedMetal("#3c4048")}><cylinderGeometry args={[R, R, 1.2, 48, 1, true]} /></mesh>
      <Vanes x={-0.45} angle={inSpin} tint="#6c727c" />
      <Vanes x={0.45} angle={outSpin} tint="#4a5160" />
      {/* the oil: an amber fill and particles that leave the impeller and hit the turbine */}
      {oil > 0.02 && <mesh rotation-z={Math.PI / 2} material={glow("#ff9d2e", qz(0.18 * oil, 20))}><cylinderGeometry args={[R * 0.9, R * 0.9, 1.0, 40]} /></mesh>}
      {oil > 0.02 && Array.from({ length: n }, (_, i) => {
        const u = (i / n + f * 0.012) % 1;
        const a = (i * 2.399) + inSpin * (1 - u) + outSpin * u;
        const rr = R * (0.45 + 0.35 * Math.sin(u * Math.PI));
        return (
          <mesh key={i} position={[-0.35 + 0.7 * u, Math.cos(a) * rr, Math.sin(a) * rr]} material={glow("#ffc25a", qz(oil * (0.5 + 0.5 * slip)))}>
            <sphereGeometry args={[0.03, 8, 6]} />
          </mesh>
        );
      })}
      {slip > 0.02 && <mesh rotation-y={Math.PI / 2} material={glow(TECH.amber, qz(slip))}><ringGeometry args={[R * 0.5, R * 0.95, 48]} /></mesh>}
      {lock > 0.02 && <mesh rotation-y={Math.PI / 2} scale={[0.3 + 0.7 * c01(lock), 0.3 + 0.7 * c01(lock), 1]} material={glow("#7dffb0", qz(lock))}><torusGeometry args={[R * 1.02, 0.05, 10, 48]} /></mesh>}
    </group>
  );
};
