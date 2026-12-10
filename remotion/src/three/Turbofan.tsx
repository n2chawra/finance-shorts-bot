// Turbofan: a big high-bypass jet engine (GE9X-like proportions) for the tech channel (2026-12-04, for v-20261204-21).
// Axis along +x: the fan face (intake) at x = 0, air flows toward +x, the exhaust plug ends near x = FAN.L.
// One unit = the fan's radius. Illustrations, not to scale inside the core.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "./core";
import type { V3 } from "./core";
import { glow, mat } from "./Proc";
import { Dots3D } from "./Face3D";
import { BevelGeometry } from "./Bevel";

/** The shared proportions (fan radius 1). */
export const FAN = {
  r: 1, // fan tip radius
  hub: 0.3, // fan hub radius
  nacIn: 1.05, nacOut: 1.2, nacLen: 2.5, // nacelle (fan cowl + bypass duct), x from -0.25 to nacLen
  coreX0: 0.32, coreX1: 3.4, coreR0: 0.5, coreR1: 0.34, // core casing
  compX: [0.45, 1.55] as [number, number], // compressor stages
  combX: [1.65, 2.15] as [number, number], // combustor
  turbX: [2.25, 2.95] as [number, number], // turbine stages
  L: 4.0, // tip of the exhaust plug
};

const DS = { side: THREE.DoubleSide };
const q = (x: number, s = 0.05) => Math.round(x / s) * s;
/** core casing radius at x */
export const coreR = (x: number) => {
  const u = Math.min(1, Math.max(0, (x - FAN.coreX0) / (FAN.coreX1 - FAN.coreX0)));
  return FAN.coreR0 + (FAN.coreR1 - FAN.coreR0) * u;
};

/** A shell of revolution along x from x0 to x1, radius r0 → r1, with `open` 0..1 cutting away the +z (camera) half. */
const Shell: React.FC<{ x0: number; x1: number; r0: number; r1: number; open: number; material: THREE.Material; seg?: number }> = ({ x0, x1, r0, r1, open, material, seg = 48 }) => {
  const o = q(open);
  return (
    <mesh position={[(x0 + x1) / 2, 0, 0]} rotation-z={-Math.PI / 2} material={material}>
      <cylinderGeometry args={[r1, r0, x1 - x0, seg, 1, true, (Math.PI / 2) * o, Math.PI * 2 - Math.PI * o]} />
    </mesh>
  );
};

/** One rotor stage: `n` blades from r0 to r1 at x, turned by `angle` about x, pitched by `pitch`. */
export const BladeRow: React.FC<{ x: number; n: number; r0: number; r1: number; angle: number; chord?: number; pitch?: number; material: THREE.Material; disc?: THREE.Material }> = ({ x, n, r0, r1, angle, chord = 0.12, pitch = 0.6, material, disc }) => (
  <group position={[x, 0, 0]} rotation-x={angle}>
    {disc && (
      <mesh rotation-z={Math.PI / 2} material={disc}><cylinderGeometry args={[r0, r0, chord * 0.7, 32]} /></mesh>
    )}
    {Array.from({ length: n }, (_, i) => (
      <group key={i} rotation-x={(i / n) * Math.PI * 2}>
        <mesh position={[0, (r0 + r1) / 2, 0]} rotation-y={pitch} material={material}>
          <BevelGeometry args={[0.018, r1 - r0, chord]} />
        </mesh>
      </group>
    ))}
  </group>
);

export type TurbofanProps = {
  /** fan angle in radians (turn it with the frame) */
  spin: number;
  /** 0..1: the near (+z) half of the nacelle and the core casing cut away */
  open?: number;
  /** 0..1: the near half of the core casing cut away (defaults to `open`) */
  openCore?: number;
  /** 0..1 blur of the fan into a disc (fast spin) */
  blur?: number;
  /** 0..1 lights: the fan blades, the compressor (squeeze), the fire, the turbine, the shaft */
  fan?: number;
  squeeze?: number;
  fire?: number;
  turbine?: number;
  shaft?: number;
  /** frame, for the fire's flicker */
  f?: number;
  /** 0..1 the nacelle's outer skin as see-through glass */
  glass?: number;
  blades?: number;
  /** a pylon above the nacelle up to a wing at this height (omit for none) */
  pylon?: number;
  /** frame(s) of the spoken word(s) the engine reacts on: a quick punch of scale (needs `f`) */
  hit?: number | number[];
};

/** A decaying 0..1 punch after the latest hit frame at or before f. */
export const punch = (f: number, hit?: number | number[]) => {
  const hs = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  const h = hs.filter((x) => x <= f).sort((a, b) => b - a)[0];
  if (h === undefined) return 0;
  const d = f - h;
  return d > 18 ? 0 : Math.exp(-d / 5) * Math.cos(d * 0.7);
};

/** The engine. Fan face at x = 0, flow toward +x. */
export const Turbofan: React.FC<TurbofanProps> = ({ spin, open = 0, openCore, blur = 0, fan = 0, squeeze = 0, fire = 0, turbine = 0, shaft = 0, f = 0, glass = 0, blades = 16, pylon, hit }) => {
  const k = 1 + 0.04 * punch(f, hit);
  const oc = openCore ?? open;
  const skin = glass > 0.5 ? mat("glass", "#cfe8ff", { side: THREE.DoubleSide }) : mat("white", "#e8ecf2", { ...DS, roughness: 0.35 });
  const inner = mat("brushed", "#6f7886", DS);
  const fanMat = fan > 0.05 ? mat("brushed", "#9fb3c8", { emissive: "#38e1ff", emissiveIntensity: q(fan * 0.9, 0.1) }) : mat("brushed", "#5d6876", { roughness: 0.3 });
  const compMat = squeeze > 0.05 ? mat("brushed", "#b8c2cf", { emissive: "#38e1ff", emissiveIntensity: q(squeeze * 0.45, 0.1) }) : mat("brushed", "#a3acb9");
  const turbMat = turbine > 0.05 ? mat("brushed", "#d9a066", { emissive: "#ff8a2a", emissiveIntensity: q(turbine * 1.4, 0.1) }) : mat("brushed", "#b58a63");
  const flick = 0.75 + 0.25 * Math.sin(f * 1.7) * Math.sin(f * 0.63);
  const comp = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const x = FAN.compX[0] + ((FAN.compX[1] - FAN.compX[0]) * i) / 7;
    return { x, r1: coreR(x) * 0.88 };
  }), []);
  const turb = useMemo(() => Array.from({ length: 4 }, (_, i) => {
    const x = FAN.turbX[0] + ((FAN.turbX[1] - FAN.turbX[0]) * i) / 3;
    return { x, r1: coreR(x) * 0.9 };
  }), []);
  return (
    <group scale={[k, k, k]}>
      {/* nacelle: outer skin, inner duct wall, the intake lip */}
      <Shell x0={-0.25} x1={FAN.nacLen} r0={FAN.nacOut} r1={FAN.nacOut * 0.9} open={open} material={skin} />
      <Shell x0={-0.25} x1={FAN.nacLen} r0={FAN.nacIn} r1={FAN.nacIn * 0.88} open={open} material={inner} />
      {open < 0.5 && (
        <mesh position={[-0.25, 0, 0]} rotation-y={Math.PI / 2} material={mat("brushed", "#d7dde5")}>
          <torusGeometry args={[(FAN.nacIn + FAN.nacOut) / 2, (FAN.nacOut - FAN.nacIn) / 2, 12, 64]} />
        </mesh>
      )}
      {/* the spinner: a cone in front of the fan hub, with a painted swirl */}
      <group rotation-x={spin}>
        <mesh position={[-0.2, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#20252e")}>
          <coneGeometry args={[FAN.hub, 0.5, 32]} />
        </mesh>
        <mesh position={[-0.12, FAN.hub * 0.32, 0]} rotation-z={Math.PI / 2 + 0.5} material={mat("white", "#f4f7ff")}>
          <BevelGeometry args={[0.02, 0.2, 0.02]} />
        </mesh>
      </group>
      {/* the fan: wide swept blades, or a blurred disc when it spins fast */}
      {blur < 0.95 && <BladeRow x={0.05} n={blades} r0={FAN.hub} r1={FAN.r} angle={spin} chord={0.34} pitch={0.75} material={fanMat} disc={mat("brushed", "#4a525e")} />}
      {blur > 0.05 && (
        <mesh position={[0.05, 0, 0]} rotation-z={Math.PI / 2} material={mat("glass", fan > 0.05 ? "#9ee9ff" : "#9aa6b5", { opacity: q(0.25 + 0.45 * blur, 0.05), side: THREE.DoubleSide })}>
          <cylinderGeometry args={[FAN.r, FAN.r, 0.05, 64, 1, true]} />
        </mesh>
      )}
      {blur > 0.05 && (
        <mesh position={[0.07, 0, 0]} rotation-y={Math.PI / 2} material={mat("glass", "#c9d3df", { opacity: q(0.2 * blur, 0.05) })}>
          <ringGeometry args={[FAN.hub, FAN.r, 64]} />
        </mesh>
      )}
      {/* core casing and the exhaust plug */}
      <Shell x0={FAN.coreX0} x1={FAN.coreX1} r0={FAN.coreR0} r1={FAN.coreR1} open={oc} material={mat("brushed", "#8b939f", DS)} />
      <mesh position={[FAN.coreX0, 0, 0]} rotation-y={Math.PI / 2} material={mat("brushed", "#c3cad4", DS)}>
        <ringGeometry args={[FAN.coreR0 * 0.82, FAN.coreR0, 48, 1, 0, Math.PI * 2]} />
      </mesh>
      <mesh position={[(FAN.coreX1 + FAN.L) / 2, 0, 0]} rotation-z={-Math.PI / 2} material={mat("brushed", "#59606b")}>
        <coneGeometry args={[FAN.coreR1 * 0.6, FAN.L - FAN.coreX1, 32]} />
      </mesh>
      {/* inside the core: shaft, compressor, combustor, turbine */}
      {oc > 0.05 && (
        <group>
          <mesh position={[(FAN.compX[0] + FAN.turbX[1]) / 2 - 0.25, 0, 0]} rotation-z={Math.PI / 2} material={shaft > 0.05 ? glow("#9dff5c", q(0.4 + 0.6 * shaft, 0.1)) : mat("brushed", "#d2d7de")}>
            <cylinderGeometry args={[0.035, 0.035, FAN.turbX[1] - FAN.compX[0] + 0.6, 12]} />
          </mesh>
          {comp.map((s, i) => (
            <BladeRow key={`c${i}`} x={s.x} n={14} r0={0.09} r1={s.r1} angle={spin * 2.4 + i * 0.2} chord={0.07} pitch={0.5} material={compMat} disc={mat("brushed", "#7c8592")} />
          ))}
          <mesh position={[(FAN.combX[0] + FAN.combX[1]) / 2, 0, 0]} rotation-z={Math.PI / 2} material={fire > 0.05 ? glow("#ff7a1f", q(0.25 + 0.4 * fire * flick, 0.1)) : mat("brushed", "#7a6a5e", DS)}>
            <cylinderGeometry args={[coreR(FAN.combX[1]) * 0.78, coreR(FAN.combX[0]) * 0.78, FAN.combX[1] - FAN.combX[0], 32, 1, true]} />
          </mesh>
          {fire > 0.05 && Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const r = coreR(FAN.combX[0]) * 0.5;
            const len = 0.18 + 0.12 * fire * (0.6 + 0.4 * Math.sin(f * 0.9 + i * 1.3));
            return (
              <mesh key={`fl${i}`} position={[FAN.combX[0] + 0.12 + len / 2, Math.cos(a) * r, Math.sin(a) * r]} rotation-z={-Math.PI / 2} material={glow(i % 2 ? "#ffd36b" : "#ff8a2a", q(fire, 0.1))}>
                <coneGeometry args={[0.04, len, 8]} />
              </mesh>
            );
          })}
          {turb.map((s, i) => (
            <BladeRow key={`t${i}`} x={s.x} n={16} r0={0.1} r1={s.r1} angle={spin * 2.4 - i * 0.25} chord={0.08} pitch={-0.5} material={turbMat} disc={mat("brushed", "#6d5a4b")} />
          ))}
        </group>
      )}
      {/* the pylon up to the wing */}
      {pylon !== undefined && (
        <mesh position={[1.3, (FAN.nacOut + pylon) / 2, 0]} material={mat("white", "#e3e8ee")}>
          <BevelGeometry args={[2.2, pylon - FAN.nacOut + 0.1, 0.22]} />
        </mesh>
      )}
    </group>
  );
};

/** The air through the engine as round dots: a big cold stream round the core (bypass) and a thin one into it
 * that turns hot after the combustor. `n` cold dots for every `n / ratio` core dots. `k` 0..1 fades them in;
 * `hot` 0..1 lets the core stream turn amber past the fire. Start/end x of the run: x0..x1. */
export const EngineAir: React.FC<{ f: number; speed?: number; n?: number; ratio?: number; k?: number; hot?: number; x0?: number; x1?: number; bypass?: boolean; core?: boolean; nearOnly?: boolean; seed?: string; size?: number }> = ({
  f, speed = 0.06, n = 240, ratio = 10, k = 1, hot = 1, x0 = -2, x1 = 5, bypass = true, core = true, nearOnly = false, seed = "air", size = 0.05,
}) => {
  const L = x1 - x0;
  const cold: V3[] = [];
  const coreIn: V3[] = [];
  const coreHot: V3[] = [];
  if (bypass) {
    for (let i = 0; i < Math.round(n * k); i++) {
      const x = x0 + ((rnd(seed, i) * L + f * speed) % L);
      const a = nearOnly ? (rnd(seed, i + 300) - 0.5) * Math.PI : rnd(seed, i + 300) * Math.PI * 2;
      const r0 = 0.55 + 0.42 * rnd(seed, i + 600);
      const r = x < 0 ? r0 + 0.15 * Math.max(0, -x / 2) : x < FAN.nacLen ? 0.56 + 0.4 * rnd(seed, i + 600) : 0.56 + 0.4 * rnd(seed, i + 600) + 0.05 * (x - FAN.nacLen);
      cold.push([x, Math.sin(a) * r, Math.cos(a) * r]);
    }
  }
  if (core) {
    const m = Math.max(1, Math.round((n / ratio) * k));
    for (let i = 0; i < m; i++) {
      const x = x0 + ((rnd(seed, i + 900) * L + f * speed) % L);
      const a = nearOnly ? (rnd(seed, i + 1200) - 0.5) * Math.PI : rnd(seed, i + 1200) * Math.PI * 2;
      const rr = x < FAN.coreX0 ? 0.35 * rnd(seed, i + 1500) + 0.1 : x < FAN.coreX1 ? coreR(x) * (0.3 + 0.45 * rnd(seed, i + 1500)) : 0.3 * rnd(seed, i + 1500);
      const p: V3 = [x, Math.sin(a) * rr, Math.cos(a) * rr];
      (x > FAN.combX[1] && hot > 0.5 ? coreHot : coreIn).push(p);
    }
  }
  return (
    <group>
      {cold.length > 0 && <Dots3D points={cold} color="#bff3ff" size={size} />}
      {coreIn.length > 0 && <Dots3D points={coreIn} color="#38e1ff" size={size * 1.2} />}
      {coreHot.length > 0 && <Dots3D points={coreHot} color="#ffb340" size={size * 1.3} bright={1.6} />}
    </group>
  );
};

/** A glowing push arrow along +x from `at` (length `len`), drawing on with `k`. */
export const PushArrow3D: React.FC<{ at: V3; len?: number; k?: number; color?: string; r?: number; dir?: 1 | -1 }> = ({ at, len = 1.6, k = 1, color = "#ffb340", r = 0.08, dir = 1 }) => {
  if (k <= 0.02) return null;
  const l = len * q(k, 0.05);
  return (
    <group position={at} scale={[dir, 1, 1]}>
      <mesh position={[l / 2, 0, 0]} rotation-z={-Math.PI / 2} material={glow(color, 0.9)}><cylinderGeometry args={[r, r, l, 12]} /></mesh>
      <mesh position={[l + r * 2, 0, 0]} rotation-z={-Math.PI / 2} material={glow(color, 0.95)}><coneGeometry args={[r * 2.6, r * 5, 16]} /></mesh>
    </group>
  );
};

/** A wide-body airliner's fuselage and one wing (777X-like), the wing's engine mount at the origin's pylon top.
 * Fuselage along x (nose toward -x) at z = `body`, the wing spanning -z from the body. */
export const WideBody: React.FC<{ body?: number; y?: number; r?: number; span?: number; fold?: number }> = ({ body = 4.4, y = 2.0, r = 1.75, span = 13, fold = 0 }) => {
  const wing = mat("white", "#e9edf3", { roughness: 0.4 });
  return (
    <group>
      <mesh position={[3, y, body]} rotation-z={Math.PI / 2} material={mat("white", "#eef2f6", { roughness: 0.35 })}>
        <cylinderGeometry args={[r, r, 22, 48]} />
      </mesh>
      <mesh position={[-9.6, y, body]} rotation-z={Math.PI / 2} material={mat("white", "#eef2f6", { roughness: 0.35 })}>
        <sphereGeometry args={[r, 32, 16, 0, Math.PI]} />
      </mesh>
      {/* window row */}
      {Array.from({ length: 30 }, (_, i) => (
        <mesh key={i} position={[-6 + i * 0.62, y + r * 0.35, body - r * 0.94]} material={mat("glossy", "#1b2433")}><BevelGeometry args={[0.22, 0.3, 0.05]} /></mesh>
      ))}
      {/* wing: swept slab from the body outward along -z */}
      {Array.from({ length: 6 }, (_, i) => {
        const s0 = i / 6, s1 = (i + 1) / 6;
        const zc = body - r * 0.6 - span * (s0 + s1) / 2;
        const chord = 4.2 - 2.6 * (s0 + s1) / 2;
        const xs = 1.2 + span * 0.55 * (s0 + s1) / 2;
        return (
          <mesh key={`w${i}`} position={[xs, y - r * 0.4 + 0.12 * i, zc]} rotation-x={0.02} material={wing}>
            <BevelGeometry args={[chord, 0.16 - 0.015 * i, span / 6 + 0.02]} />
          </mesh>
        );
      })}
      {/* folding wingtip (the 777X's) */}
      <group position={[1.2 + span * 0.55, y - r * 0.4 + 0.7, body - r * 0.6 - span]} rotation-x={-fold * 1.4}>
        <mesh position={[0, 0, -0.8]} material={wing}><BevelGeometry args={[1.5, 0.08, 1.6]} /></mesh>
      </group>
    </group>
  );
};

/** A plain family car for scale (about 4.5 m long when the fan radius is 1.7 m): body, cabin, wheels; length along x. */
export const ScaleCar: React.FC<{ color?: string }> = ({ color = "#d8463a" }) => (
  <group>
    <mesh position={[0, 0.3, 0]} material={mat("glossy", color, { roughness: 0.25, clearcoat: 1 })}><BevelGeometry args={[2.65, 0.36, 1.06]} /></mesh>
    <mesh position={[-0.15, 0.66, 0]} material={mat("glossy", color, { roughness: 0.25, clearcoat: 1 })}><BevelGeometry args={[1.4, 0.36, 0.98]} /></mesh>
    <mesh position={[-0.15, 0.66, 0]} material={mat("glossy", "#1b2433")}><BevelGeometry args={[1.3, 0.28, 1.0]} /></mesh>
    {[-0.85, 0.85].map((x) => [-0.5, 0.5].map((z) => (
      <mesh key={`${x}${z}`} position={[x, 0.17, z]} rotation-x={Math.PI / 2} material={mat("rubber")}><cylinderGeometry args={[0.17, 0.17, 0.12, 20]} /></mesh>
    )))}
  </group>
);

/** A ground worker for scale (about 1.75 m when the fan radius is 1.7 m): hi-vis vest, helmet; feet at y = 0, facing +x. */
export const GroundWorker: React.FC<{ wave?: number }> = ({ wave = 0 }) => (
  <group>
    {[-0.07, 0.07].map((z) => (
      <mesh key={z} position={[0, 0.24, z]} material={mat("clay", "#2c3445")}><capsuleGeometry args={[0.055, 0.38, 4, 10]} /></mesh>
    ))}
    <mesh position={[0, 0.66, 0]} material={mat("clay", "#ff9a1f", { emissive: "#ff7a00", emissiveIntensity: 0.25 })}><capsuleGeometry args={[0.13, 0.26, 4, 12]} /></mesh>
    <mesh position={[0, 0.66, 0]} material={glow("#e8ff6b", 0.9)}><BevelGeometry args={[0.27, 0.03, 0.27]} /></mesh>
    <mesh position={[0, 0.69, -0.17]} rotation-x={0.15} material={mat("clay", "#ff9a1f")}><capsuleGeometry args={[0.04, 0.3, 4, 8]} /></mesh>
    <group position={[0, 0.84, 0.17]} rotation-x={-0.2 - 2.2 * wave}>
      <mesh position={[0, -0.16, 0]} material={mat("clay", "#ff9a1f")}><capsuleGeometry args={[0.04, 0.3, 4, 8]} /></mesh>
    </group>
    <mesh position={[0, 0.94, 0]} material={mat("clay", "#c99a7a")}><sphereGeometry args={[0.085, 20, 14]} /></mesh>
    <mesh position={[0, 0.99, 0]} material={mat("glossy", "#f4f7ff", { roughness: 0.3 })}><sphereGeometry args={[0.095, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
  </group>
);
