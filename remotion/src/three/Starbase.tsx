// Starbase (2026-12-15, for v-20261215-22, SpaceX's Super Heavy booster caught by the launch tower's arms): the
// booster and the catch tower as SpaceX's Starship pages and flight-5 coverage lay them out. `SuperHeavy` (the
// stainless booster standing along +y, engine exits at y = 0, top at SH.h: a steel tank with weld rings, the vented
// hot-staging ring on top, four grid fins near the top (`fins` tilts them), two catch pins sticking out sideways under
// the top (`pins` lights them), and 33 engines under the skirt: 3 in the middle, 10 round them, 20 on the outside;
// `engines` lights a set ("all" | "centre" | "none"), `gimbal` tilts the 13 centre ones, `plume` their flames,
// `see` 0..1 turns the skirt to glass so the engine rings read, `centreLit` / `outerLit` glow the two sets),
// `shEngineAt(i)` (each engine's spot: 0-2 middle, 3-12 inner ring, 13-32 outer ring), `CatchTower` (the lattice launch
// tower beside the mount, its face at x = CATCH_TOWER.face: four steel legs, cross bracing, a carriage at `armY` and two long
// "chopstick" arms that swing closed toward +x round pivots on the carriage, `close` 0 open → 1 closed round the
// booster, `armLit`, `railLit` glows the rails the pins land on), `LaunchMount` (the ring-shaped table on six legs the
// booster stands over), `PadGround` (the concrete pad, the sea behind it at night, floodlights), `STAR_SKY` (a night
// backdrop). Units: about 4.5 m each. Pure functions of their props: no clocks, no Math.random. Figures come in as props
// from `params.fig`; nothing here types one. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { concrete, glass, paintedMetal, steel } from "./materials";
import { Plume } from "./daylight/rocket";
import { punch } from "./Turbofan";
import { CraneRod } from "./SkyCrane";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

/** A night sky over the Gulf, for <Stage3D backdrop>. */
export const STAR_SKY = { top: "#04070f", bottom: "#1c2a44", glow: "rgba(150,180,255,0.08)" };

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material }> = ({ args, radius, material, position, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} {...sh}>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

// ------------------------------------------------------------------------------------------------ the booster

export const SH = { r: 1, h: 15.8, skirt: 0.9, pinY: 14.6, pinOut: 0.32 };

/** Engine i's spot under the skirt (x, z) in booster space: 0-2 the middle three, 3-12 the inner ten, 13-32 the outer twenty. */
export function shEngineAt(i: number): [number, number] {
  if (i < 3) { const a = (i / 3) * Math.PI * 2 + 0.3; return [0.18 * Math.cos(a), 0.18 * Math.sin(a)]; }
  if (i < 13) { const a = ((i - 3) / 10) * Math.PI * 2; return [0.5 * Math.cos(a), 0.5 * Math.sin(a)]; }
  const a = ((i - 13) / 20) * Math.PI * 2 + 0.08; return [0.84 * Math.cos(a), 0.84 * Math.sin(a)];
}

export type SuperHeavyProps = {
  f?: number; hit?: number | number[]; engines?: "all" | "centre" | "none"; gimbal?: number; plume?: number; see?: number;
  centreLit?: number; outerLit?: number; fins?: number; pins?: number; lit?: number;
};

/** The Super Heavy booster, engine exits at y = 0, standing along +y. */
export const SuperHeavy: React.FC<SuperHeavyProps> = ({ f = 0, hit, engines = "none", gimbal = 0, plume = 1, see = 0, centreLit = 0, outerLit = 0, fins = 0, pins = 0, lit = 0 }) => {
  const R = SH.r, H = SH.h;
  const skin = steel("#c9ccd1");
  const dark = paintedMetal("#2c2f35");
  const k = 1 + 0.03 * punch(f, hit);
  const seeK = qz(see);
  const bell = paintedMetal("#3b3e45");
  const centreM = centreLit > 0.02 ? glow("#7fe6ff", 0.5 + 0.5 * qz(centreLit)) : bell;
  const outerM = outerLit > 0.02 ? glow("#ffb340", 0.5 + 0.5 * qz(outerLit)) : bell;
  return (
    <group scale={[k, 1, k]}>
      {/* the tank */}
      <mesh position={[0, SH.skirt + (H - SH.skirt - 0.8) / 2, 0]} material={skin} {...sh}><cylinderGeometry args={[R, R, H - SH.skirt - 0.8, 48]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0, SH.skirt + 0.6 + i * 1.12, 0]} material={steel("#aeb2b8")}><torusGeometry args={[R + 0.004, 0.01, 4, 48]} /></mesh>
      ))}
      {/* the vented hot-staging ring and the top dome */}
      <mesh position={[0, H - 0.4, 0]} material={dark}><cylinderGeometry args={[R, R, 0.8, 48, 1, true]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * (R + 0.01), H - 0.4, Math.sin(a) * (R + 0.01)]} rotation-y={-a} material={steel("#d8dade")}><boxGeometry args={[0.04, 0.7, 0.16]} /></mesh>;
      })}
      <mesh position={[0, H, 0]} material={steel("#bfc3c9")}><cylinderGeometry args={[R * 0.98, R, 0.06, 48]} /></mesh>
      {/* four grid fins */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <group key={i} position={[Math.cos(a) * (R + 0.22), H - 1.6, Math.sin(a) * (R + 0.22)]} rotation-y={-a}>
            <group rotation-x={fins * 0.4 * (i % 2 ? 1 : -1)}>
              <BB args={[0.4, 0.62, 0.5]} radius={0.02} material={paintedMetal("#4a4d54")} />
            </group>
          </group>
        );
      })}
      {/* the two catch pins */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, SH.pinY, s * (R + SH.pinOut / 2)]}>
          <BB args={[0.34, 0.24, SH.pinOut]} radius={0.03} material={pins > 0.02 ? glow("#ffd36a", 0.6 + 0.4 * qz(pins)) : steel("#9ea3aa")} />
        </group>
      ))}
      {/* the engine skirt: steel, or glass to show the rings */}
      <mesh position={[0, SH.skirt / 2, 0]} material={seeK > 0.02 ? glass("#cfe8ff", { opacity: 0.35 }) : skin} {...sh}>
        <cylinderGeometry args={[R, R, SH.skirt, 48, 1, seeK > 0.02]} />
      </mesh>
      <mesh position={[0, SH.skirt, 0]} rotation-x={Math.PI / 2} material={dark}><circleGeometry args={[R * 0.99, 48]} /></mesh>
      {/* 33 engines */}
      {Array.from({ length: 33 }, (_, i) => {
        const [x, z] = shEngineAt(i);
        const centre = i < 13;
        const on = engines === "all" || (engines === "centre" && centre);
        const tilt = centre ? gimbal : 0;
        return (
          <group key={i} position={[x, SH.skirt - 0.05, z]} rotation-z={tilt * 0.25}>
            <mesh position={[0, -0.3, 0]} material={centre ? centreM : outerM}><cylinderGeometry args={[0.05, 0.12, 0.55, 14, 1, true]} /></mesh>
            {on && plume > 0.02 && <group position={[0, -0.58, 0]}><Plume f={f + i * 3} k={qz(plume)} r={0.1} len={2.6} seed={`sh${i}`} /></group>}
          </group>
        );
      })}
      {lit > 0.02 && (
        <mesh position={[0, H / 2, 0]} scale={[1.05, 1, 1.05]}>
          <cylinderGeometry args={[R, R, H, 32, 1, true]} />
          <meshBasicMaterial color="#7fe6ff" transparent opacity={0.18 * qz(lit)} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the tower

export const CATCH_TOWER = { x: -4.2, w: 2.6, h: 32, face: -2.9, armLen: 6.2, armZ: 1.5 };

export type CatchTowerProps = { f?: number; hit?: number | number[]; armY?: number; close?: number; armLit?: number; railLit?: number; truss?: boolean };

/** The lattice catch tower beside the mount, with its two arms on a carriage at `armY`. */
export const CatchTower: React.FC<CatchTowerProps> = ({ f = 0, hit, armY = 18, close = 0, armLit = 0, railLit = 0, truss = false }) => {
  const W = CATCH_TOWER.w, H = CATCH_TOWER.h;
  const leg = paintedMetal("#3f434b");
  const brace = steel("#8d939b");
  const k = punch(f, hit);
  const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const levels = Array.from({ length: 16 }, (_, i) => (i + 1) * (H / 16));
  const armM = armLit > 0.02 ? glow("#7fe6ff", 0.45 + 0.55 * qz(armLit)) : paintedMetal("#d8dade");
  const railM = railLit > 0.02 ? glow("#ffd36a", 0.6 + 0.4 * qz(railLit)) : steel("#9ea3aa");
  const trussM = armLit > 0.02 ? glow("#7fe6ff", 0.3 + 0.4 * qz(armLit)) : steel("#9aa0a8");
  const open = 0.95 * (1 - c01(close));
  return (
    <group>
      <group position={[CATCH_TOWER.x, 0, 0]}>
        {corners.map(([a, b], i) => <BB key={i} args={[0.22, H, 0.22]} radius={0.03} position={[(a * W) / 2, H / 2, (b * W) / 2]} material={leg} />)}
        {levels.map((y, j) => (
          <group key={j}>
            {corners.map(([a, b], i) => {
              const [c, d] = corners[(i + 1) % 4]!;
              const p0: V3 = [(a * W) / 2, y - H / 16, (b * W) / 2], p1: V3 = [(c * W) / 2, y, (d * W) / 2];
              return <CraneRod key={i} a={p0} b={p1} r={0.04} material={brace} />;
            })}
            <BB args={[W, 0.08, W]} radius={0.02} position={[0, y, 0]} material={brace} />
          </group>
        ))}
        <BB args={[W * 1.2, 0.6, W * 1.2]} radius={0.05} position={[0, H + 0.3, 0]} material={leg} />
        <mesh position={[0, H + 1.4, 0]} material={steel()}><cylinderGeometry args={[0.05, 0.05, 2, 8]} /></mesh>
        <mesh position={[0, H + 2.45, 0]} material={glow("#ff4a4a", 0.6 + 0.4 * Math.abs(Math.sin(f / 15)))}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
      </group>
      {/* the carriage and the two arms */}
      <group position={[CATCH_TOWER.face, armY, 0]}>
        <BB args={[0.7, 1.4, W + 0.8]} radius={0.05} material={paintedMetal("#3a3e46")} />
        {[-1, 1].map((s) => (
          <group key={s} position={[0.2, 0, s * CATCH_TOWER.armZ]} rotation-y={-s * open} scale={1 + 0.02 * k}>
            {truss ? (
              <TrussArm len={CATCH_TOWER.armLen} chord={armM} brace={trussM} side={s} />
            ) : (
              <>
                {/* the arm: a long truss box, its inner rail where the pins land */}
                <BB args={[CATCH_TOWER.armLen, 0.9, 0.5]} radius={0.06} position={[CATCH_TOWER.armLen / 2, 0, 0]} material={armM} />
                {Array.from({ length: 6 }, (_, i) => (
                  <mesh key={i} position={[0.5 + i * 1.0, 0, s * 0.26]} rotation-z={(i % 2 ? 1 : -1) * 0.7} material={paintedMetal("#6c7179")}>
                    <boxGeometry args={[0.06, 1.1, 0.02]} />
                  </mesh>
                ))}
              </>
            )}
            <BB args={[CATCH_TOWER.armLen * 0.55, 0.08, 0.3]} radius={0.02} position={[CATCH_TOWER.armLen * 0.62, 0.48, -s * 0.12]} material={railM} />
            <mesh position={[0, 0, 0]} material={steel()}><cylinderGeometry args={[0.18, 0.18, 1.2, 16]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
/** One chopstick as the real ones are built: an open steel truss (top and bottom chords, posts and diagonals), a
 * closed box at the root, and a pad at the tip; seen through, so it reads as a lattice arm, not a slab. Along +x from
 * its pivot; `side` (±1) puts the inner face toward the booster. */
const TrussArm: React.FC<{ len: number; chord: THREE.Material; brace: THREE.Material; side: number }> = ({ len, chord, brace, side }) => {
  const n = 7, h = 0.38, w = 0.2;
  const xs = Array.from({ length: n + 1 }, (_, i) => 0.7 + (i * (len - 0.9)) / n);
  return (
    <group>
      <BB args={[0.9, 0.95, 0.55]} radius={0.05} position={[0.45, 0, 0]} material={chord} />
      {[h, -h].map((y) => [w, -w].map((z) => <BB key={`${y}${z}`} args={[len - 0.6, 0.12, 0.12]} radius={0.02} position={[0.6 + (len - 0.6) / 2, y, z]} material={chord} />))}
      {xs.map((x, i) => (
        <group key={i}>
          {[w, -w].map((z) => <CraneRod key={z} a={[x, -h, z]} b={[x, h, z]} r={0.035} material={brace} />)}
          {i < n && [w, -w].map((z) => <CraneRod key={`d${z}`} a={[x, i % 2 ? h : -h, z]} b={[xs[i + 1]!, i % 2 ? -h : h, z]} r={0.03} material={brace} />)}
          {[h, -h].map((y) => <CraneRod key={`t${y}`} a={[x, y, w]} b={[x, y, -w]} r={0.025} material={brace} />)}
        </group>
      ))}
      <BB args={[0.25, 0.95, 0.5]} radius={0.04} position={[len - 0.1, 0, -side * 0.05]} material={chord} />
    </group>
  );
};

/** The booster's base height so its pins sit on the closed arms' rails at `armY`. */
export const caughtY = (armY: number) => armY + 0.52 - SH.pinY + 0.12;

/** The launch mount: a steel ring table on six concrete legs, the booster's spot at the origin. */
export const LaunchMount: React.FC<{ h?: number }> = ({ h = 4 }) => (
  <group>
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return <BB key={i} args={[0.6, h, 0.6]} radius={0.05} position={[Math.cos(a) * 1.9, h / 2, Math.sin(a) * 1.9]} material={concrete("#9b968c")} />;
    })}
    <mesh position={[0, h + 0.25, 0]} rotation-x={Math.PI / 2} material={paintedMetal("#4a4e56")} {...sh}><torusGeometry args={[1.8, 0.35, 12, 40]} /></mesh>
  </group>
);

/** The concrete pad, the dark sea behind, floodlights, stars. */
export const PadGround: React.FC<{ f?: number; seed?: string }> = ({ f = 0, seed = "pad" }) => {
  const stars = useMemo(() => Array.from({ length: 90 }, (_, i) => [(rnd(seed, i) - 0.5) * 300, 40 + rnd(seed, i + 300) * 90, -120 - rnd(seed, i + 600) * 40] as V3), [seed]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow material={concrete("#6f6c66", [8, 8])}><planeGeometry args={[80, 80]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.05, -90]}><planeGeometry args={[400, 120]} /><meshStandardMaterial color="#0c1626" roughness={0.25} metalness={0.4} /></mesh>
      {[[-12, -10], [12, -12], [-14, 10], [14, 9]].map(([x, z], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <mesh position={[0, 5, 0]} material={steel("#5a5f66")}><cylinderGeometry args={[0.12, 0.16, 10, 8]} /></mesh>
          <mesh position={[0, 10.1, 0]} material={glow("#fff1d0", 1)}><boxGeometry args={[1.2, 0.4, 0.4]} /></mesh>
        </group>
      ))}
      {stars.map((p, i) => (
        <mesh key={i} position={p}><sphereGeometry args={[0.18 + 0.12 * rnd(seed, i + 900), 6, 4]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 40 + i))} fog={false} /></mesh>
      ))}
    </group>
  );
};
