// Locks: a canal lock flight (Panama-style) for the tech channel (2026-12-04, for the Panama Canal Short).
// Chambers step up along +x: chamber i spans x in [i*L, (i+1)*L], its water between level i*H (low) and (i+1)*H (high).
// The sea is at level 0 before x = 0, the lake at level n*H past the last chamber. Width along z, centred on z = 0.
// Culverts run under each chamber's floor inside the far (-z) wall; water falls through them by gravity. Illustrations,
// not to scale.
import React from "react";
import * as THREE from "three";
import { rnd } from "./core";
import type { V3 } from "./core";
import { glow, mat } from "./Proc";
import { Dots3D } from "./Face3D";
import { BevelGeometry } from "./Bevel";

export const LOCK = { L: 9, W: 1.6, H: 1.0, depth: 0.9, wall: 0.5, top: 0.35 };
const q = (x: number, s = 0.02) => Math.round(x / s) * s;
const WATER = "#2b86b8";
const waterMat = (o = 0.62) => mat("glass", WATER, { opacity: o, roughness: 0.15, side: THREE.DoubleSide });
const surfMat = () => mat("glossy", "#3d9fd1", { roughness: 0.08, transparent: true, opacity: 0.85, emissive: "#0d3b57", emissiveIntensity: 0.4 });
const concrete = () => mat("clay", "#b9b4aa");

/** A body of water: a box from `bottom` to `level`, x0..x1, z0..z1, with a glossy surface and drifting glints. */
export const WaterBox: React.FC<{ x0: number; x1: number; z0: number; z1: number; bottom: number; level: number; f?: number; seed?: string; glints?: number }> = ({ x0, x1, z0, z1, bottom, level, f = 0, seed = "w", glints = 10 }) => {
  const h = Math.max(0.01, level - bottom);
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, bottom + h / 2, (z0 + z1) / 2]} material={waterMat()}><BevelGeometry args={[x1 - x0, h, z1 - z0]} /></mesh>
      <mesh position={[(x0 + x1) / 2, level + 0.002, (z0 + z1) / 2]} rotation-x={-Math.PI / 2} material={surfMat()}><planeGeometry args={[x1 - x0, z1 - z0]} /></mesh>
      {Array.from({ length: glints }, (_, i) => {
        const x = x0 + ((rnd(seed, i) * (x1 - x0) + f * 0.01) % (x1 - x0));
        const z = z0 + rnd(seed, i + 50) * (z1 - z0);
        return (
          <mesh key={i} position={[x, level + 0.006, z]} rotation-x={-Math.PI / 2} material={glow("#bfe9ff", 0.5 + 0.4 * Math.abs(Math.sin(f * 0.1 + i)))}>
            <planeGeometry args={[0.18, 0.03]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** One miter gate pair across the lock at x, two leaves hinged on the walls; `open` 0..1 swings them back along +x. */
export const MiterGate: React.FC<{ x: number; bottom: number; top: number; open?: number; dir?: 1 | -1 }> = ({ x, bottom, top, open = 0, dir = 1 }) => {
  const half = LOCK.W / 2;
  const h = top - bottom;
  const a = 0.3 + 1.2 * open; // closed leaves meet in a shallow V pointing upstream
  return (
    <group position={[x, bottom, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * half]} rotation-y={s * dir * a}>
          <mesh position={[0, h / 2, -s * half * 0.53]} material={mat("brushed", "#5a636f")}><BevelGeometry args={[0.12, h, half * 1.06]} /></mesh>
          {Array.from({ length: 4 }, (_, k) => (
            <mesh key={k} position={[0.065, h * (0.15 + k * 0.23), -s * half * 0.53]} material={mat("brushed", "#3e4651")}><BevelGeometry args={[0.02, 0.05, half * 1.0]} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** Water dots falling from the upper pool through the culvert under chamber i and welling up through the floor. */
export function culvertDots(f: number, i: number, n: number, k: number, seed = "cv", open = false): V3[] {
  const { L, H, depth, W } = LOCK;
  const xUp = (i + 1) * L - 0.3, floor = i * H - depth, cy = open ? floor - 0.45 : floor - 0.25, zc = open ? W * 0.3 : -W / 2 - 0.25;
  const pts: V3[] = [];
  const legs: [V3, V3][] = [
    [[xUp, (i + 1) * H - 0.3, zc], [xUp, cy, zc]],
    [[xUp, cy, zc], [i * L + 0.8, cy, zc]],
  ];
  for (let j = 0; j < Math.round(n * k); j++) {
    const u = (rnd(seed, j) + f * 0.012) % 1;
    if (u < 0.75) {
      const uu = u / 0.75;
      const leg = uu < 0.3 ? 0 : 1;
      const t = leg === 0 ? uu / 0.3 : (uu - 0.3) / 0.7;
      const [a, b] = legs[leg]!;
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (rnd(seed, j + 99) - 0.5) * 0.1, a[2] + (rnd(seed, j + 199) - 0.5) * 0.12]);
    } else {
      // rising through a floor port into the chamber
      const t = (u - 0.75) / 0.25;
      const px = i * L + 1 + rnd(seed, j + 300) * (L - 2);
      pts.push([px, cy + t * (0.9 + (open ? 0.2 : 0)), -W / 2 + 0.1 + rnd(seed, j + 400) * (W - 0.2)]);
    }
  }
  return pts;
}

export type LockFlightProps = {
  /** number of chambers */
  n?: number;
  /** each chamber's water level 0..1 between its low (i*H) and high ((i+1)*H) */
  levels: number[];
  /** each gate's opening 0..1: gate g sits at x = g*L (g = 0 the sea gate, g = n the lake gate) */
  gates?: number[];
  /** each chamber's culvert flow 0..1 (water dots falling through it) */
  flow?: number[];
  /** 0..1 the near (+z) wall cut away so the water and culverts show */
  open?: number;
  /** culvert glow 0..1 per chamber */
  culvert?: number[];
  f?: number;
  /** sea and lake length drawn past each end */
  reach?: number;
  /** seeded trees on the ground beside the flight */
  trees?: boolean;
};

/** The flight of chambers, the sea below it, the lake above it, the walls, culverts, gates and water. */
export const LockFlight: React.FC<LockFlightProps> = ({ n = 3, levels, gates = [], flow = [], open = 0, culvert = [], f = 0, reach = 14, trees = true }) => {
  const { L, W, H, depth, wall, top } = LOCK;
  const xEnd = n * L;
  const z0 = -W / 2, z1 = W / 2;
  return (
    <group>
      {/* the sea and the lake, wide water past each end */}
      <WaterBox x0={-reach} x1={0} z0={-8} z1={8} bottom={-depth - 0.5} level={0} f={f} seed="sea" glints={24} />
      <WaterBox x0={xEnd} x1={xEnd + reach} z0={-10} z1={10} bottom={n * H - depth - 0.5} level={n * H} f={f} seed="lake" glints={24} />
      {/* the terraced ground the flight climbs, with seeded trees; the near side drops away in a cutaway */}
      {Array.from({ length: n }, (_, i) => (
        <group key={`g${i}`}>
          {(open < 0.05 ? [-1, 1] : [-1]).map((s) => (
            <group key={s}>
              <mesh position={[(i + 0.5) * L, (i + 1) * H / 2 + top / 2 - depth / 2 - 0.05, s * 5.3]} material={mat("clay", "#5a7a43")}><BevelGeometry args={[L, (i + 1) * H + top + depth, 8]} /></mesh>
              <mesh position={[(i + 0.5) * L, (i + 1) * H + top - 0.04, s * (W / 2 + wall + 0.35)]} material={mat("clay", "#8c8a80")}><BevelGeometry args={[L, 0.02, 0.7]} /></mesh>
              {trees && Array.from({ length: 16 }, (_, k) => {
                const tx = i * L + 0.3 + rnd(`tr${i}${s}`, k) * (L - 0.6);
                const tz = s * (W / 2 + wall + 1.2 + rnd(`tr${i}${s}`, k + 40) * 6.5);
                const r = 0.35 + rnd(`tr${i}${s}`, k + 80) * 0.45;
                return (
                  <mesh key={k} position={[tx, (i + 1) * H + top + r * 0.6, tz]} material={mat("clay", k % 3 ? "#2f5a2c" : "#3f7236")}><sphereGeometry args={[r, 12, 8]} /></mesh>
                );
              })}
            </group>
          ))}
        </group>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const lo = i * H, hi = (i + 1) * H;
        const lev = lo + (hi - lo) * Math.min(1, Math.max(0, levels[i] ?? 0));
        const floor = lo - depth;
        const x0 = i * L, x1 = (i + 1) * L;
        const wallTop = hi + top;
        const cv = culvert[i] ?? 0;
        return (
          <group key={i}>
            {/* floor slab */}
            {open < 0.5 ? (
              <mesh position={[(x0 + x1) / 2, floor - 0.25, 0]} material={concrete()}><BevelGeometry args={[L, 0.5, W + 2 * wall]} /></mesh>
            ) : (
              <group>
                <mesh position={[(x0 + x1) / 2, floor - 0.05, 0]} material={concrete()}><BevelGeometry args={[L, 0.1, W + 2 * wall]} /></mesh>
                <mesh position={[(x0 + x1) / 2, floor - 0.95, -wall / 2]} material={concrete()}><BevelGeometry args={[L, 0.3, W + wall]} /></mesh>
              </group>
            )}
            {/* far wall with the culvert in its foot */}
            <mesh position={[(x0 + x1) / 2, (floor + wallTop) / 2 + 0.25, z0 - wall / 2]} material={concrete()}><BevelGeometry args={[L, wallTop - floor - 0.5, wall]} /></mesh>
            <mesh position={[(x0 + x1) / 2, open < 0.5 ? floor - 0.25 : floor - 0.45, open < 0.5 ? z0 - wall / 2 : -0.35]} material={cv > 0.05 ? glow("#38b6ff", q(0.25 + 0.5 * cv, 0.1)) : mat("glossy", "#1a2230")}><BevelGeometry args={[L + 0.02, open < 0.5 ? 0.34 : 0.6, open < 0.5 ? wall * 0.7 : W * 0.45]} /></mesh>
            {/* near wall (cut away with `open`) */}
            {open < 0.98 && (
              <mesh position={[(x0 + x1) / 2, (floor + wallTop) / 2, z1 + wall / 2]} material={concrete()} scale={[1, 1 - open, 1]}><BevelGeometry args={[L, wallTop - floor, wall]} /></mesh>
            )}
            {open >= 0.98 && (
              <mesh position={[(x0 + x1) / 2, floor + 0.15, z1 + wall / 2]} material={concrete()}><BevelGeometry args={[L, 0.3, wall]} /></mesh>
            )}
            {/* floor ports */}
            {Array.from({ length: 6 }, (_, k) => (
              <mesh key={k} position={[x0 + 1 + k * (L - 2) / 5, floor + 0.005, 0]} rotation-x={-Math.PI / 2} material={cv > 0.05 ? glow("#7fd6ff", q(0.4 + 0.5 * cv, 0.1)) : mat("glossy", "#202833")}><planeGeometry args={[0.3, W * 0.7]} /></mesh>
            ))}
            {/* wall-top kerb with mule rails */}
            {[z0 - wall / 2, z1 + wall / 2].map((z) => (
              <mesh key={z} position={[(x0 + x1) / 2, wallTop + 0.03, z]} material={mat("brushed", "#7c838d")}><BevelGeometry args={[L, 0.04, 0.06]} /></mesh>
            ))}
            <WaterBox x0={x0 + 0.06} x1={x1 - 0.06} z0={z0} z1={z1} bottom={floor} level={lev} f={f} seed={`ch${i}`} glints={6} />
            {(flow[i] ?? 0) > 0.02 && <Dots3D points={culvertDots(f, i, 220, flow[i] ?? 0, `cv${i}`, open >= 0.5)} color="#e6fbff" size={0.17} bright={1.8} />}
          </group>
        );
      })}
      {/* gates: g = 0 the sea gate ... g = n the lake gate */}
      {Array.from({ length: n + 1 }, (_, g) => (
        <MiterGate key={g} x={g * L} bottom={Math.max(0, g - 1) * H - depth} top={Math.min(n, g) * H + top} open={gates[g] ?? 0} />
      ))}
    </group>
  );
};

/** Water-saving basins: three terraced open tanks beside a chamber (at x0..x1, on the -z side past `z`), each with its
 * water `levels[k]` 0..1 and a glowing pipe to the chamber lit by `flow[k]`. Basin k's floor sits at `base + k*step`. */
export const SaveBasins: React.FC<{ x0: number; x1: number; z: number; base: number; step?: number; levels: number[]; flow?: number[]; f?: number; back?: boolean }> = ({ x0, x1, z, base, step = 0.45, levels, flow = [], f = 0, back = false }) => (
  <group>
    {levels.map((lv, k) => {
      const zc = z - 1.0 - k * 1.9;
      const b = base + k * step;
      return (
        <group key={k}>
          <mesh position={[(x0 + x1) / 2, b - 0.15, zc]} material={concrete()}><BevelGeometry args={[x1 - x0, 0.3, 1.7]} /></mesh>
          {[-0.88, 0.88].map((dz) => (
            <mesh key={dz} position={[(x0 + x1) / 2, b + 0.25, zc + dz]} material={concrete()}><BevelGeometry args={[x1 - x0, 0.5, 0.1]} /></mesh>
          ))}
          <WaterBox x0={x0 + 0.05} x1={x1 - 0.05} z0={zc - 0.83} z1={zc + 0.83} bottom={b} level={b + 0.02 + 0.45 * Math.min(1, Math.max(0, lv))} f={f} seed={`sb${k}`} glints={5} />
          <mesh position={[(x0 + x1) / 2, b - 0.05, (z + zc) / 2 + 0.4]} material={(flow[k] ?? 0) > 0.05 ? glow("#38b6ff", q(0.3 + 0.6 * (flow[k] ?? 0), 0.1)) : mat("clay", "#8f8a80")}>
            <BevelGeometry args={[0.35, 0.18, Math.abs(z - zc) + 0.2]} />
          </mesh>
          {(flow[k] ?? 0) > 0.05 && (
            <Dots3D points={Array.from({ length: 40 }, (_, j) => {
              const t = (rnd(`bp${k}`, j) + f * 0.02) % 1;
              return [(x0 + x1) / 2 + (rnd(`bp${k}`, j + 50) - 0.5) * 0.3, b + 0.08, z + 0.4 - t * (Math.abs(z - zc) + 0.2) * (back ? -1 : 1) - (back ? Math.abs(z - zc) + 0.2 : 0)] as V3;
            })} color="#e6fbff" size={0.12} bright={1.5} />
          )}
        </group>
      );
    })}
  </group>
);

/** Jungle hills: seeded green mounds with a few palm-like tufts, along x0..x1 at depth z. */
export const JungleHills: React.FC<{ x0: number; x1: number; z: number; y?: number; seed?: string }> = ({ x0, x1, z, y = 0, seed = "jh" }) => (
  <group>
    {Array.from({ length: 14 }, (_, i) => {
      const x = x0 + (i / 13) * (x1 - x0) + (rnd(seed, i) - 0.5) * 2;
      const r = 1.6 + rnd(seed, i + 30) * 2.2;
      return (
        <mesh key={i} position={[x, y - r * 0.35, z - rnd(seed, i + 60) * 3]} scale={[1.4, 0.75, 1]} material={mat("clay", i % 2 ? "#2f5a2c" : "#3a6b33")}>
          <sphereGeometry args={[r, 18, 12]} />
        </mesh>
      );
    })}
  </group>
);
