// The Blackbird on the ground and at the tanker (2026-12-30, for v-20261230-101, Why Planes Do That): pieces that go
// round the kit's `Blackbird` (three/Blackbird.tsx) in its own frame (units ~2.4 m, nose toward +x, wing in y = 0):
// its landing gear on a ramp, the belly skin that clears like glass over the fuel tank, fuel dripping from the belly
// seams into a puddle, a fuel mist or vapour trail streaming behind it, the skin glowing with heat, one belly seam seen
// close (two titanium panels that pull apart when cold and press shut when hot), a KC-135-shaped tanker with its flying
// boom, a far airliner, crew in gold pressure suits, and a museum hall open to daylight. Pure functions of the frame;
// no figures here (every figure comes from params.fig).
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../core";
import { glow, mat } from "../Proc";
import { Dots3D } from "../Face3D";
import { BevelGeometry } from "../Bevel";
import { glass, paintedMetal, rubber, steel } from "../materials";
import { BB } from "../Blackbird";

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const k = c01(x); return k * k * (3 - 2 * k); };
const sh = { castShadow: true, receiveShadow: true } as const;

/** Where the ramp lies under the parked jet (jet frame) and the main belly seam's points. */
export const BBR = {
  groundY: -0.86,
  /** belly seams over the fuel tanks, where drops leave the skin (jet frame) */
  seams: [[1.8, -0.31, 0.12], [0.6, -0.33, -0.1], [-0.7, -0.33, 0.14], [-1.9, -0.32, -0.08], [-3.0, -0.3, 0.1], [-0.2, -0.05, 0.95], [-1.4, -0.05, -1.05]] as V3[],
  /** the fuel tank inside the body (x from, x to, radius) */
  tank: [-4.6, 2.8, 0.3] as [number, number, number],
  /** the spine receptacle the tanker's boom plugs into */
  receptacle: [1.2, 0.36, 0] as V3,
} as const;

// ---- landing gear ------------------------------------------------------------------------------------------------

const Wheel: React.FC<{ r: number; w: number; at: V3; spin?: number }> = ({ r, w, at, spin = 0 }) => (
  <group position={at} rotation-z={-spin}>
    <mesh rotation-x={Math.PI / 2} material={rubber("#1d1e21")} {...sh}><cylinderGeometry args={[r, r, w, 28]} /></mesh>
    <mesh rotation-x={Math.PI / 2} material={steel("#8d949c")}><cylinderGeometry args={[r * 0.55, r * 0.55, w + 0.01, 20]} /></mesh>
    <mesh rotation-x={Math.PI / 2} material={steel("#5d636b")}><cylinderGeometry args={[r * 0.18, r * 0.18, w + 0.03, 12]} /></mesh>
  </group>
);

/** The SR-71's gear down on the ramp: a twin-wheel nose leg and two three-wheel main legs under the wing roots, with
 * their open doors. `spin` turns the wheels (radians) while it taxis. */
export const BlackbirdGear: React.FC<{ spin?: number }> = ({ spin = 0 }) => {
  const leg = steel("#b9bec5");
  const door = paintedMetal("#17191e");
  const g = BBR.groundY;
  const main = (z: number) => (
    <group key={z}>
      <mesh position={[-1.55, (g + -0.1) / 2, z]} material={leg} {...sh}><cylinderGeometry args={[0.05, 0.06, -g - 0.1, 14]} /></mesh>
      <mesh position={[-1.4, (g + -0.1) / 2 + 0.08, z]} rotation-z={0.5} material={leg}><cylinderGeometry args={[0.025, 0.025, 0.55, 10]} /></mesh>
      <mesh position={[-1.55, g + 0.2, z]} rotation-x={Math.PI / 2} material={leg}><cylinderGeometry args={[0.035, 0.035, 0.62, 10]} /></mesh>
      {[-0.22, 0, 0.22].map((dz) => <Wheel key={dz} r={0.2} w={0.13} at={[-1.55, g + 0.2, z + dz]} spin={spin} />)}
      <mesh position={[-1.55, -0.32, z + Math.sign(z) * 0.32]} rotation-x={Math.sign(z) * 1.35} material={door}><boxGeometry args={[0.9, 0.5, 0.03]} /></mesh>
    </group>
  );
  return (
    <group>
      <mesh position={[3.1, (g - 0.2) / 2, 0]} material={leg} {...sh}><cylinderGeometry args={[0.04, 0.05, -g - 0.15, 14]} /></mesh>
      <mesh position={[3.1, g + 0.16, 0]} rotation-x={Math.PI / 2} material={leg}><cylinderGeometry args={[0.03, 0.03, 0.34, 10]} /></mesh>
      {[-0.12, 0.12].map((dz) => <Wheel key={dz} r={0.16} w={0.09} at={[3.1, g + 0.16, dz]} spin={spin} />)}
      {[-1, 1].map((s) => <mesh key={s} position={[3.1, -0.36, s * 0.16]} rotation-x={s * 1.4} material={door}><boxGeometry args={[0.7, 0.34, 0.025]} /></mesh>)}
      {main(0.95)}
      {main(-0.95)}
      {/* the red ground-safety streamers on the gear pins: true to a parked jet, and they move in the breeze */}
      {[3.1, -1.55].map((x, i) => <mesh key={i} position={[x + 0.08, g + 0.55, i ? 1.07 : 0.07]} material={mat("white", "#c8282b", { roughness: 0.8 })}><boxGeometry args={[0.02, 0.3, 0.06]} /></mesh>)}
    </group>
  );
};

// ---- the glass belly and the fuel inside -------------------------------------------------------------------------

/** The skin over the body turning to glass (`see` 0..1) with the fuel tank inside lit orange (`fuel` 0..1 how full,
 * `lit` 0..1 its glow). The glass shell is a little larger than the body so it sits over the black paint, and its
 * panel lines stay drawn. `cold` tints the panels frost blue. */
export const TankGlass: React.FC<{ see: number; fuel?: number; lit?: number; cold?: number; wall?: number }> = ({ see, fuel = 0.85, lit = 1, cold = 0, wall = 0 }) => {
  const [x0, x1, r] = BBR.tank;
  const shell = useMemo(() => glass(cold > 0.3 ? "#cfe6ff" : "#e6f2ff", { opacity: 0.32 }), [cold > 0.3]);
  const line = glow(cold > 0.3 ? "#9ec9ff" : "#dfe8f4", 0.55);
  const fuelM = glow("#ff7a1a", 0.35 + 0.45 * lit);
  const core = glow("#ffb15c", 0.25 + 0.4 * lit);
  if (see < 0.02) return null;
  const L = x1 - x0;
  const h = 2 * r * c01(fuel);
  // `wall` (2026-12-30, additive): the fuel drawn right against the skin, a lit shell hugging the body's lower part up
  // to the fuel level, so the opaque black body reads as glass with the tank's fuel pressed to its inside
  const lvl = -BB.r + 2 * BB.r * c01(fuel);
  const half = Math.acos(Math.max(-1, Math.min(1, -lvl / BB.r)));
  const wallM = mat("white", "#d9561a", { emissive: "#ff6a12", emissiveIntensity: 0.15 + 0.5 * lit, roughness: 0.35, transparent: true, opacity: 0.5 + 0.45 * c01(wall) });
  const brim = glow("#ffb25c", 0.85 * c01(wall));
  return (
    <group>
      {/* the glass skin, spreading from the middle of the belly (a scale along x) */}
      <group position={[(x0 + x1) / 2, 0.05, 0]} scale={[sm(see), 1, 1]}>
        <mesh rotation-z={Math.PI / 2} material={shell}><cylinderGeometry args={[BB.r + 0.02, BB.r * 0.92 + 0.02, L, 40, 1, true]} /></mesh>
        {wall > 0.01 && (
          <mesh rotation-z={Math.PI / 2} material={wallM}>
            <cylinderGeometry args={[BB.r + 0.01, BB.r * 0.92 + 0.01, L * 0.99, 40, 1, true, 1.5 * Math.PI - half, 2 * half]} />
          </mesh>
        )}
        {wall > 0.01 && [1, -1].map((s2) => (
          <mesh key={`brim${s2}`} position={[0, lvl, s2 * Math.sqrt(Math.max(0, BB.r * BB.r - lvl * lvl)) * 0.97]} rotation-z={Math.PI / 2} material={brim}>
            <cylinderGeometry args={[0.008, 0.008, L * 0.98, 6]} />
          </mesh>
        ))}
        {/* panel lines round the body */}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-L / 2 + (i + 0.5) * (L / 9), 0, 0]} rotation-z={Math.PI / 2} material={line}>
            <torusGeometry args={[BB.r + 0.025, 0.006, 6, 40]} />
          </mesh>
        ))}
      </group>
      {/* the fuel: a long orange volume filling the body from the bottom up */}
      <group position={[(x0 + x1) / 2, 0.05 - r + h / 2, 0]} scale={[sm(see) * 0.98, 1, 1]}>
        <mesh material={fuelM}><boxGeometry args={[L * 0.98, Math.max(0.01, h), r * 1.5]} /></mesh>
        <mesh material={core}><boxGeometry args={[L * 0.9, Math.max(0.01, h * 0.6), r * 0.8]} /></mesh>
      </group>
    </group>
  );
};

// ---- drips, the puddle, the mist -------------------------------------------------------------------------------

/** Drops falling from the belly seams to the ramp, on a seeded cycle (`rate` drops a second per seam; `k` 0..1 how many
 * seams are dripping), and splashes where they land. `f` is the frame. */
export const Drips: React.FC<{ f: number; k?: number; rate?: number; seams?: V3[]; ground?: number; fps?: number }> = ({ f, k = 1, rate = 1.2, seams = BBR.seams, ground = BBR.groundY, fps = 30 }) => {
  const drop = mat("glass", "#d6b46a", { roughness: 0.05, transmission: 0.4, opacity: 0.92, transparent: true });
  const ring = glow("#e9e2c8", 0.55);
  const n = Math.round(seams.length * c01(k));
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const s = seams[i]!;
    const period = fps / (rate * (0.7 + 0.6 * random(`dp${i}`)));
    const phase = random(`dq${i}`) * period;
    const t = (((f + phase) % period) + period) % period;
    const fall = s[1] - ground;
    const tf = Math.sqrt((2 * fall) / 9.8 / 0.42) * fps * 0.5; // frames to fall (units ~2.4 m)
    const swell = Math.min(1, t / (period * 0.45));
    if (t < period * 0.45) {
      out.push(<mesh key={`b${i}`} position={[s[0], s[1] - 0.02 * swell, s[2]]} scale={[1, 1 + 0.6 * swell, 1]} material={drop}><sphereGeometry args={[0.025 + 0.015 * swell, 12, 8]} /></mesh>);
    } else {
      const u = (t - period * 0.45) / tf;
      if (u <= 1) {
        const y = s[1] - fall * u * u;
        out.push(<mesh key={`d${i}`} position={[s[0], y, s[2]]} scale={[1, 1.8, 1]} material={drop}><sphereGeometry args={[0.035, 12, 8]} /></mesh>);
      } else {
        const r = Math.min(1, (u - 1) * 2.5);
        out.push(
          <mesh key={`r${i}`} position={[s[0], ground + 0.012, s[2]]} rotation-x={-Math.PI / 2} material={ring}>
            <ringGeometry args={[0.04 + 0.3 * r, 0.06 + 0.32 * r, 28]} />
          </mesh>,
        );
      }
    }
  }
  return <group>{out}</group>;
};

/** The wet patch spreading on the ramp under the belly (`k` 0..1 its size), dark and glossy so it mirrors the jet. */
export const Puddle: React.FC<{ k: number; ground?: number }> = ({ k, ground = BBR.groundY }) => {
  const wet = mat("glossy", "#1b1c1f", { roughness: 0.04, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.82 });
  const sheen = mat("glossy", "#5d4a2a", { roughness: 0.02, transparent: true, opacity: 0.35, depthWrite: false });
  const blobs: [number, number, number][] = [[1.4, 0.1, 0.9], [0.1, -0.05, 1.2], [-1.2, 0.08, 1.1], [-2.6, -0.02, 0.9], [-0.4, 0.8, 0.55], [-1.6, -0.9, 0.55]];
  return (
    <group position={[0, ground + 0.004, 0]}>
      {blobs.map(([x, z, r], i) => (
        <group key={i}>
          <mesh position={[x, i * 0.0015, z]} rotation-x={-Math.PI / 2} scale={[1.6, 1, 1]} material={wet} receiveShadow>
            <circleGeometry args={[Math.max(0.01, r * sm(k * 1.2 - i * 0.08)), 32]} />
          </mesh>
          <mesh position={[x + 0.1, 0.012 + i * 0.0015, z]} rotation-x={-Math.PI / 2} scale={[1.4, 1, 1]} material={sheen} renderOrder={2}>
            <circleGeometry args={[Math.max(0.01, r * 0.5 * sm(k * 1.2 - i * 0.08)), 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** A fuel mist (thin, `k` small) or a vapour trail (`k` near 1) streaming back from the belly seams: round dots moving
 * toward -x at `speed` units a frame, fanning out and fading with distance. `len` is how far back it reaches. */
export const FuelTrail: React.FC<{ f: number; k: number; len?: number; speed?: number; seed?: string; dot?: number }> = ({ f, k, len = 40, speed = 0.9, seed = "trail", dot = 1 }) => {
  const pts = useMemo(() => {
    const n = 360;
    return Array.from({ length: n }, (_, i) => ({ a: random(`${seed}a${i}`), y: random(`${seed}y${i}`) - 0.5, z: random(`${seed}z${i}`) - 0.5, s: random(`${seed}s${i}`) }));
  }, [seed]);
  if (k < 0.02) return null;
  const shown: V3[] = [];
  const n = Math.round(pts.length * c01(k));
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const d = (p.a * len + f * speed * (0.8 + 0.4 * p.s)) % len; // distance behind the seam
    const spread = 0.12 + d * 0.035;
    const x0 = -0.6 - (i % 5) * 0.6;
    shown.push([x0 - d, -0.33 + p.y * spread, p.z * spread * 1.6]);
  }
  // `dot` (2026-12-30, additive) scales the puffs: points are sized in world units, so inside a scaled jet the default
  // puffs come out a few pixels wide at chase distance; a vapour trail wants dot ~6-8
  return <Dots3D points={shown} color="#f3f1ea" size={(0.09 + 0.07 * k) * dot} opacity={0.25 + 0.5 * k} />;
};

/** The skin glowing with heat (`heat` 0..1): hottest at the nose, the chines and the wing's leading edges, spreading back
 * as it rises. A shell slightly over the black paint. */
export const HeatSkin: React.FC<{ heat: number; intensity?: number }> = ({ heat, intensity }) => {
  if (heat < 0.02) return null;
  // `intensity` (2026-12-30, additive): a dull, deep glow (emissive ~0.6-1) instead of the kit's bright one, so the
  // black skin reads as hot metal and never as a pale wash under bloom
  const hot = (a: number) => intensity === undefined
    ? glow(a > 0.6 ? "#ff8a2a" : "#ff6a1a", Math.min(0.85, a))
    : mat("white", "#c9420c", { emissive: a > 0.6 ? "#ff6a12" : "#e8500e", emissiveIntensity: intensity, roughness: 0.6, metalness: 0, transparent: true, opacity: Math.min(0.85, a) });
  const nose = sm(heat * 1.6), mid = sm(heat * 1.6 - 0.3), aft = sm(heat * 1.6 - 0.6);
  const lead = (s: 1 | -1, a: number) => {
    const p0 = new THREE.Vector3(1.4, 0.02, s * 0.3), p1 = new THREE.Vector3(-3.9, 0.02, s * 3.25);
    const mid3 = p0.clone().add(p1).multiplyScalar(0.5);
    const len = p0.distanceTo(p1);
    const ang = Math.atan2(p1.z - p0.z, p1.x - p0.x);
    return (
      <mesh key={s} position={mid3.toArray() as V3} rotation-y={-ang} material={hot(a)}>
        <boxGeometry args={[len * sm(heat * 2), 0.06, 0.1]} />
      </mesh>
    );
  };
  return (
    <group>
      <mesh position={[(3.2 + BB.nose) / 2, 0.05, 0]} rotation-z={-Math.PI / 2} material={hot(0.25 + 0.6 * nose)}>
        <cylinderGeometry args={[0.012, BB.r + 0.012, BB.nose - 3.2, 32, 1, true]} />
      </mesh>
      <mesh position={[0.5, 0.05, 0]} rotation-z={Math.PI / 2} material={hot(0.15 + 0.5 * mid)} scale={[1, 1, 1]}>
        <cylinderGeometry args={[BB.r + 0.012, BB.r + 0.012, 5.4 * Math.max(0.05, mid), 32, 1, true]} />
      </mesh>
      <mesh position={[-4.2, 0.05, 0]} rotation-z={Math.PI / 2} material={hot(0.1 + 0.4 * aft)}>
        <cylinderGeometry args={[BB.r * 0.92, BB.r + 0.01, 2.4 * Math.max(0.05, aft), 28, 1, true]} />
      </mesh>
      {lead(1, 0.3 + 0.6 * nose)}
      {lead(-1, 0.3 + 0.6 * nose)}
    </group>
  );
};

/** Air streaks hugging the skin and running back over it (`k` 0..1), the way the speed is felt. */
export const SkinStreaks: React.FC<{ f: number; k: number; n?: number }> = ({ f, k, n = 26 }) => {
  if (k < 0.02) return null;
  const m = glow("#eaf4ff", 0.18 + 0.35 * k);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const span = 7;
        const x = BB.nose - ((((random(`sk${i}`) * span + f * 0.55) % span) + span) % span) * 1.5;
        const z = side * (0.1 + random(`skz${i}`) * (x < 1.4 ? 0.5 : 0.5 + (1.4 - x) * 0.55));
        return <mesh key={i} position={[x, 0.11 + random(`sky${i}`) * 0.05, z]} rotation-y={0} material={m}><boxGeometry args={[1.2 + random(`skl${i}`), 0.012, 0.012]} /></mesh>;
      })}
    </group>
  );
};

// ---- one seam close ----------------------------------------------------------------------------------------------

/** One belly seam seen close (its own frame, metres-ish, the seam along z at x = 0, the skin's outer face toward +y):
 * two black titanium panels with rivet rows, the gap between them `gap` 0..1 (0 closed), fuel beads pushing through
 * it (`beads` 0..1), the panels glowing with heat (`heat` 0..1) or frosted cold (`cold` 0..1). `glassy` 0..1 makes the
 * panels see-through with the orange fuel behind them. */
export const SkinSeam: React.FC<{ f: number; gap: number; beads?: number; heat?: number; cold?: number; glassy?: number; squeeze?: number; hit?: number | number[] }> = ({ f, gap, beads = 0, heat = 0, cold = 0, glassy = 0, hit }) => {
  const hits = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  const kick = hits.reduce((a, h) => Math.max(a, f >= h && f < h + 10 ? Math.sin(((f - h) / 10) * Math.PI) : 0), 0);
  const black = paintedMetal(cold > 0.5 ? "#1f2733" : "#15171b");
  const glassM = glass("#dce9f7", { opacity: 0.35 });
  const rivet = steel("#4a4f57");
  const g = 0.02 + 0.22 * c01(gap);
  const W = 3.2, L = 6, T = 0.18;
  const hotM = glow(heat > 0.6 ? "#ff8a2a" : "#ff6a1a", 0.15 + 0.7 * c01(heat));
  const frost = glow("#bfe0ff", 0.12 + 0.3 * c01(cold));
  const fuelM = glow("#ff7a1a", 0.55 + 0.35 * glassy);
  const drop = mat("glass", "#e0b15a", { roughness: 0.05, transparent: true, opacity: 0.9 });
  const panel = (s: 1 | -1) => (
    <group key={s} position={[s * (W / 2 + g / 2), 0, 0]}>
      <mesh material={glassy > 0.5 ? glassM : black} {...sh}><BevelGeometry args={[W, T, L]} radius={0.03} /></mesh>
      {heat > 0.02 && <mesh position={[0, T / 2 + 0.005, 0]} rotation-x={-Math.PI / 2} material={hotM}><planeGeometry args={[W * 0.98, L * 0.98]} /></mesh>}
      {cold > 0.02 && <mesh position={[0, T / 2 + 0.006, 0]} rotation-x={-Math.PI / 2} material={frost}><planeGeometry args={[W * 0.98, L * 0.98]} /></mesh>}
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[-s * (W / 2 - 0.22), T / 2 + 0.01, -L / 2 + 0.25 + i * ((L - 0.5) / 13)]} material={rivet}><sphereGeometry args={[0.045, 10, 6]} /></mesh>
      ))}
      {/* the corrugation lines the real panels had, so they read as the Blackbird's skin */}
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={`c${i}`} position={[-W / 2 + 0.5 + i * 0.55, T / 2 + 0.004, 0]} material={paintedMetal("#202329")}><boxGeometry args={[0.04, 0.01, L * 0.95]} /></mesh>
      ))}
    </group>
  );
  return (
    <group scale={1 + 0.03 * kick} position={[0, 0.05 * kick, 0]}>
      {panel(1)}
      {panel(-1)}
      {/* the fuel behind the skin: a lit orange sheet seen through the gap or the glass */}
      <mesh position={[0, -T / 2 - 0.12, 0]} rotation-x={-Math.PI / 2} material={fuelM}><planeGeometry args={[W * 2.2, L]} /></mesh>
      {/* beads of fuel working through the gap */}
      {beads > 0.02 && Array.from({ length: 9 }, (_, i) => {
        const z = -L / 2 + 0.5 + i * ((L - 1) / 8);
        const k = c01(beads * 1.4 - random(`sb${i}`) * 0.4);
        const wob = 1 + 0.08 * Math.sin(f / 5 + i);
        return <mesh key={i} position={[0, T / 2 + 0.02 + 0.06 * k, z]} scale={[wob, wob * (0.6 + 0.6 * k), wob]} material={drop}><sphereGeometry args={[Math.max(0.01, 0.05 + 0.08 * k * Math.min(1, g * 6)), 14, 10]} /></mesh>;
      })}
    </group>
  );
};

// ---- the tanker --------------------------------------------------------------------------------------------------

/** A KC-135-shaped tanker in the Blackbird's units (~2.4 m), nose toward +x, its belly boom under the tail: a long
 * round fuselage with a rounded nose and cockpit windows, a low wing swept back with four slim engine pods hung under
 * it, a tall fin and swept tailplane, and the flying boom with its two small V wings. `boom` 0..1 lowers and extends it,
 * `pulse` 0..1 runs fuel down it, `tail` is the boom's tip for the receiver to meet. `livery` grey (the tanker) or
 * white with a cheat line (an airliner far off). */
export const TANKER = { L: 16.6, R: 0.78, wingX: 0.6, boomRoot: [-5.6, -0.6, 0] as V3, boomLen: 6 } as const;
export function boomTip(boom: number): V3 {
  const a = 0.55 + 0.25 * c01(boom); // the boom's angle below the fuselage line
  const len = TANKER.boomLen * (0.7 + 0.3 * c01(boom));
  return [TANKER.boomRoot[0] - Math.cos(a) * len, TANKER.boomRoot[1] - Math.sin(a) * len, 0];
}
export const Tanker: React.FC<{ boom?: number; pulse?: number; f?: number; livery?: "grey" | "white" }> = ({ boom = 0, pulse = 0, f = 0, livery = "grey" }) => {
  const body = paintedMetal(livery === "grey" ? "#9aa1a8" : "#eef0f2");
  const dark = paintedMetal(livery === "grey" ? "#6c737a" : "#30539a");
  const pod = paintedMetal(livery === "grey" ? "#8c939a" : "#cfd4da");
  const win = mat("glass", "#1c2733");
  const { L, R } = TANKER;
  const wing = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(1.6, 0); s.lineTo(-2.6, 7.0); s.lineTo(-3.5, 7.0); s.lineTo(-1.9, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  }, []);
  const stab = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-5.9, 0); s.lineTo(-7.6, 2.7); s.lineTo(-8.2, 2.7); s.lineTo(-7.9, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  }, []);
  const fin = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-5.2, 0); s.lineTo(-7.5, 3.4); s.lineTo(-8.3, 3.4); s.lineTo(-8.1, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
  }, []);
  const a = 0.55 + 0.25 * c01(boom);
  const len = TANKER.boomLen * (0.7 + 0.3 * c01(boom));
  const tip = boomTip(boom);
  return (
    <group>
      {/* fuselage, nose, tail cone */}
      <mesh position={[0, 0, 0]} rotation-z={Math.PI / 2} material={body} {...sh}><cylinderGeometry args={[R, R, L * 0.72, 32]} /></mesh>
      <mesh position={[L * 0.36 + 0.9, -0.05, 0]} scale={[1.8, 0.95, 1]} material={body} {...sh}><sphereGeometry args={[R, 28, 18, 0, Math.PI * 2, 0, Math.PI]} /></mesh>
      <mesh position={[L * 0.36 + 0.9, -0.05, 0]} rotation-z={-Math.PI / 2} scale={[1, 1.8, 0.95]} material={body}><sphereGeometry args={[R, 28, 18]} /></mesh>
      <mesh position={[-L * 0.36 - 1.4, 0.18, 0]} rotation-z={Math.PI / 2} material={body} {...sh}><cylinderGeometry args={[R, R * 0.22, 2.8, 28]} /></mesh>
      {/* cockpit windows and a row of small cabin windows */}
      <mesh position={[L * 0.36 + 1.95, 0.35, 0]} rotation-z={-0.6} scale={[0.5, 0.18, 1.05]} material={win}><sphereGeometry args={[R, 20, 10]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => [1, -1].map((s) => <mesh key={`${i}${s}`} position={[4 - i * 1.1, 0.28, s * (R - 0.01)]} material={win}><boxGeometry args={[0.18, 0.14, 0.02]} /></mesh>))}
      {livery === "white" && [1, -1].map((s) => <mesh key={s} position={[0, 0.05, s * (R + 0.002)]} material={dark}><boxGeometry args={[L * 0.72, 0.14, 0.01]} /></mesh>)}
      {/* the low swept wing, both halves, with four slim engine pods under it */}
      {[1, -1].map((s) => (
        <group key={s} position={[TANKER.wingX, -R * 0.55, 0]} scale={[1, 1, s]}>
          <mesh geometry={wing} rotation-x={Math.PI / 2} material={body} {...sh} />
          {[2.3, 4.6].map((zz, i) => {
            const px = 1.6 - zz * 0.62 + 1.3;
            return (
              <group key={i} position={[px, -0.42, zz]}>
                <mesh position={[0.2, 0.25, 0]} material={dark}><boxGeometry args={[1.0, 0.36, 0.08]} /></mesh>
                <mesh rotation-z={Math.PI / 2} material={pod} {...sh}><cylinderGeometry args={[0.24, 0.2, 1.9, 22]} /></mesh>
                <mesh position={[0.96, 0, 0]} rotation-z={Math.PI / 2} material={mat("blackPlastic")}><cylinderGeometry args={[0.2, 0.2, 0.03, 20]} /></mesh>
              </group>
            );
          })}
        </group>
      ))}
      {/* tailplane and fin */}
      {[1, -1].map((s) => <group key={s} position={[0, 0.15, 0]} scale={[1, 1, s]}><mesh geometry={stab} rotation-x={Math.PI / 2} material={body} {...sh} /></group>)}
      <group position={[0, R * 0.7, -0.05]}><mesh geometry={fin} material={body} {...sh} /></group>
      {/* the flying boom: a pipe hinged under the tail, two small V wings, the nozzle at its tip */}
      <group position={TANKER.boomRoot} rotation-z={Math.PI + a}>
        <mesh position={[len / 2, 0, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#b8bdc3")} {...sh}><cylinderGeometry args={[0.1, 0.13, len, 18]} /></mesh>
        {[1, -1].map((s) => <mesh key={s} position={[len * 0.72, 0, s * 0.35]} rotation-x={s * 0.55} material={paintedMetal("#b8bdc3")}><boxGeometry args={[0.45, 0.04, 0.7]} /></mesh>)}
        {/* fuel pulsing down the boom: lit orange bands moving toward the tip */}
        {pulse > 0.02 && Array.from({ length: 4 }, (_, i) => {
          const u = (((f * 0.04 + i / 4) % 1) + 1) % 1;
          return <mesh key={i} position={[u * len, 0, 0]} rotation-z={Math.PI / 2} material={glow("#ff7a1a", 0.6 * pulse)}><cylinderGeometry args={[0.14, 0.14, 0.4, 16]} /></mesh>;
        })}
      </group>
      <mesh position={tip} material={steel("#d5d9de")}><sphereGeometry args={[0.09, 12, 8]} /></mesh>
    </group>
  );
};

// ---- people ------------------------------------------------------------------------------------------------------

/** A crew member in a gold full pressure suit (the S1030 was old gold) (metres, standing on y = 0, facing +x): white helmet with a gold visor
 * and its neck ring, the bulky suit, gloves and boots, carrying the portable air box. `walk` is the stride phase
 * (radians; animate it with the frame), `climb` 0..1 raises the arms for the ladder. */
export const PressureSuit: React.FC<{ walk?: number; climb?: number; helmetInHand?: boolean }> = ({ walk = 0, climb = 0, helmetInHand = false }) => {
  const suit = mat("clay", "#c8903f", { roughness: 0.6, metalness: 0.05 });
  const seam = paintedMetal("#8a9097");
  const helm = mat("glossy", "#f2f2ee", { roughness: 0.2 });
  const visor = mat("glossy", "#c9932f", { roughness: 0.08, metalness: 0.8 });
  const boot = rubber("#22242a");
  const box = paintedMetal("#6d7680");
  const sw = Math.sin(walk) * 0.45;
  const arm = (s: 1 | -1) => {
    const lift = climb * 2.2;
    return (
      <group key={s} position={[0, 1.42, s * 0.25]} rotation-z={(-sw * s) * (1 - climb) - lift * 0.5} rotation-x={s * -0.08}>
        <mesh position={[0, -0.3, 0]} material={suit} {...sh}><capsuleGeometry args={[0.075, 0.42, 6, 12]} /></mesh>
        <mesh position={[0, -0.62, 0]} material={mat("rubber", "#b8b3a6")}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
      </group>
    );
  };
  const leg = (s: 1 | -1) => (
    <group key={s} position={[0, 0.9, s * 0.12]} rotation-z={sw * s}>
      <mesh position={[0, -0.42, 0]} material={suit} {...sh}><capsuleGeometry args={[0.09, 0.62, 6, 12]} /></mesh>
      <mesh position={[0.05, -0.85, 0]} material={boot}><boxGeometry args={[0.26, 0.1, 0.13]} /></mesh>
    </group>
  );
  return (
    <group position={[0, Math.abs(Math.sin(walk)) * 0.03, 0]}>
      {leg(1)}{leg(-1)}
      <mesh position={[0, 1.18, 0]} material={suit} {...sh}><capsuleGeometry args={[0.2, 0.42, 8, 16]} /></mesh>
      <mesh position={[0, 1.02, 0]} rotation-x={Math.PI / 2} material={seam}><torusGeometry args={[0.2, 0.015, 6, 24]} /></mesh>
      {/* chest connectors and the neck ring */}
      <mesh position={[0.18, 1.25, 0.06]} material={paintedMetal("#2f5fa6")}><boxGeometry args={[0.04, 0.07, 0.07]} /></mesh>
      <mesh position={[0, 1.52, 0]} material={steel("#a8aeb6")}><cylinderGeometry args={[0.15, 0.16, 0.06, 20]} /></mesh>
      {arm(1)}{arm(-1)}
      {!helmetInHand ? (
        <group position={[0, 1.72, 0]}>
          <mesh scale={[1, 1.08, 0.95]} material={helm} {...sh}><sphereGeometry args={[0.17, 24, 18]} /></mesh>
          <mesh position={[0.08, -0.01, 0]} rotation-z={-Math.PI / 2} scale={[1, 0.62, 1]} material={visor}><sphereGeometry args={[0.15, 20, 14, 0, Math.PI * 2, 0, 1.2]} /></mesh>
        </group>
      ) : (
        <group>
          <mesh position={[0, 1.68, 0]} material={mat("clay", "#e3b896")}><sphereGeometry args={[0.11, 18, 14]} /></mesh>
          <group position={[0.06, 0.8, 0.36]}>
            <mesh scale={[1, 1.08, 0.95]} material={helm}><sphereGeometry args={[0.17, 20, 14]} /></mesh>
            <mesh position={[0.08, 0, 0]} rotation-z={-Math.PI / 2} scale={[1, 0.62, 1]} material={visor}><sphereGeometry args={[0.15, 18, 12, 0, Math.PI * 2, 0, 1.2]} /></mesh>
          </group>
        </group>
      )}
      {/* the portable ventilator box carried in the hand */}
      <mesh position={[0.05, 0.78, -0.36]} material={box}><BevelGeometry args={[0.28, 0.2, 0.12]} radius={0.02} /></mesh>
    </group>
  );
};

/** The boarding ladder: a yellow two-rail stand with a platform, its foot on the ramp (metres). */
export const BoardingLadder: React.FC<{ h?: number }> = ({ h = 2.6 }) => {
  const y = mat("white", "#e3b52b", { roughness: 0.55 });
  return (
    <group>
      {[0.32, -0.32].map((z) => <mesh key={z} position={[-0.35, h / 2, z]} rotation-z={0.25} material={y} {...sh}><boxGeometry args={[0.06, h * 1.05, 0.06]} /></mesh>)}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.35 - Math.tan(0.25) * (i * h / 9 - h / 2), (i + 0.5) * (h / 9), 0]} material={y}><boxGeometry args={[0.26, 0.03, 0.64]} /></mesh>)}
      <mesh position={[0.25, h, 0]} material={y}><boxGeometry args={[0.6, 0.05, 0.7]} /></mesh>
      {[0.35, -0.35].map((z) => <mesh key={`r${z}`} position={[0.25, h + 0.45, z]} material={y}><boxGeometry args={[0.6, 0.04, 0.04]} /></mesh>)}
    </group>
  );
};

// ---- places ------------------------------------------------------------------------------------------------------

/** A desert ramp at dawn (metres; ramp at y = 0): concrete slabs with expansion joints and tie-down rings, a yellow
 * taxi line, a row of shelters, far brown hills and a low sun. Detail the empty-frame gate can read. */
export const DesertRamp: React.FC<{ size?: number }> = ({ size = 260 }) => {
  const conc = mat("clay", "#b7ada0", { roughness: 0.95 });
  const joint = mat("clay", "#8b8276", { roughness: 1 });
  const yel = mat("white", "#d8b33a", { roughness: 0.8 });
  const sand = mat("clay", "#c9a77d", { roughness: 1 });
  const hill = mat("clay", "#a07b5c", { roughness: 1 });
  const shelter = paintedMetal("#8e8a82");
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} material={sand} receiveShadow><planeGeometry args={[size * 6, size * 6]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={conc} receiveShadow><planeGeometry args={[size, size * 0.6]} /></mesh>
      {Array.from({ length: Math.round(size / 7.5) }, (_, i) => <mesh key={`x${i}`} position={[-size / 2 + i * 7.5, 0.006, 0]} rotation-x={-Math.PI / 2} material={joint}><planeGeometry args={[0.08, size * 0.6]} /></mesh>)}
      {Array.from({ length: Math.round((size * 0.6) / 7.5) }, (_, i) => <mesh key={`z${i}`} position={[0, 0.006, -size * 0.3 + i * 7.5]} rotation-x={-Math.PI / 2} material={joint}><planeGeometry args={[size, 0.08]} /></mesh>)}
      <mesh position={[0, 0.01, 9]} rotation-x={-Math.PI / 2} material={yel}><planeGeometry args={[size, 0.3]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={`s${i}`} position={[-60 + i * 28, 0, -38]}>
          {/* a sun shelter: a low curved roof on posts, its back wall closed */}
          <mesh position={[0, 6.2, 0]} rotation-z={Math.PI / 2} scale={[0.35, 1, 1]} material={shelter} {...sh}><cylinderGeometry args={[11, 11, 22, 24, 1, true, 0, Math.PI]} /></mesh>
          <mesh position={[0, 3, -10.8]} material={paintedMetal("#6f6b64")}><boxGeometry args={[22, 6.4, 0.3]} /></mesh>
          {[-10.5, 10.5].map((x) => [-10, 10].map((z) => <mesh key={`${x}${z}`} position={[x, 3, z]} material={steel("#8a8d90")}><boxGeometry args={[0.3, 6, 0.3]} /></mesh>))}
        </group>
      ))}
      {Array.from({ length: 14 }, (_, i) => {
        const a = -1.3 + i * 0.2;
        const r = 420 + random(`h${i}`) * 80;
        return <mesh key={`h${i}`} position={[Math.sin(a) * r, 0, -Math.cos(a) * r]} scale={[60 + random(`hw${i}`) * 50, 14 + random(`hh${i}`) * 22, 30]} material={hill}><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>;
      })}
      {Array.from({ length: 20 }, (_, i) => <mesh key={`t${i}`} position={[-size / 2 + 10 + random(`tx${i}`) * (size - 20), 0.04, -size * 0.25 + random(`tz${i}`) * size * 0.5]} material={steel("#6d6f72")}><torusGeometry args={[0.18, 0.04, 6, 14]} /></mesh>)}
    </group>
  );
};

/** A museum hall with its big doors open to daylight (metres; floor at y = 0, the doors on the +z side): a polished
 * floor, a curved roof on steel trusses, sun pouring in through the doors, rope stanchions round the exhibit and a
 * placard stand. */
export const MuseumHall: React.FC<{ w?: number; l?: number }> = ({ w = 70, l = 110 }) => {
  const floor = mat("glossy", "#c9c4bb", { roughness: 0.25, clearcoat: 0.6 });
  const wall = mat("clay", "#e5e2dc", { roughness: 0.9 });
  const truss = steel("#cfd3d8");
  const sun = glow("#fff1d6", 0.18);
  const post = steel("#b5a16a");
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={floor} receiveShadow><planeGeometry args={[l, w]} /></mesh>
      <mesh position={[0, 12, -w / 2]} material={wall} receiveShadow><boxGeometry args={[l, 24, 0.5]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * l / 2, 12, 0]} material={wall}><boxGeometry args={[0.5, 24, w]} /></mesh>)}
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[-l / 2 + 7 + i * ((l - 14) / 7), 0, 0]}>
          <mesh position={[0, 22, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.45]} material={truss}><torusGeometry args={[w / 2, 0.25, 6, 40, Math.PI]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 22 + w * 0.22, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.45]} material={wall}><cylinderGeometry args={[w / 2 + 0.6, w / 2 + 0.6, l, 40, 1, true, 0, Math.PI]} /></mesh>
      {/* the open doors: two leaves slid aside and the light falling in across the floor */}
      {[-1, 1].map((s) => <mesh key={`d${s}`} position={[s * (l / 2 - 12), 10, w / 2 + 0.6]} material={paintedMetal("#8b9097")}><boxGeometry args={[20, 20, 0.4]} /></mesh>)}
      <mesh position={[0, 0.02, w / 2 - 14]} rotation-x={-Math.PI / 2} material={sun}><planeGeometry args={[l - 44, 28]} /></mesh>
      {/* stanchions and rope round the jet */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = -18 + (i % 6) * 7.2, z = i < 6 ? 9 : -9;
        return (
          <group key={`p${i}`} position={[x, 0, z]}>
            <mesh position={[0, 0.5, 0]} material={post}><cylinderGeometry args={[0.05, 0.08, 1, 10]} /></mesh>
            {i % 6 < 5 && <mesh position={[3.6, 0.9, 0]} rotation-z={Math.PI / 2} material={mat("white", "#7a1f2b", { roughness: 0.7 })}><cylinderGeometry args={[0.025, 0.025, 7.2, 6]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};

/** A plain person for scale (metres, standing on y = 0, facing +x): `kid` makes a child, `point` 0..1 raises the right
 * arm toward the sky. */
export const Visitor: React.FC<{ coat?: string; kid?: boolean; point?: number; walk?: number }> = ({ coat = "#365f8c", kid = false, point = 0, walk = 0 }) => {
  const s = kid ? 0.62 : 1;
  const cloth = mat("clay", coat, { roughness: 0.85 });
  const jeans = mat("clay", "#2c3645", { roughness: 0.9 });
  const skin = mat("clay", "#e2b590", { roughness: 0.7 });
  const hair = mat("clay", kid ? "#5a3b22" : "#2a2420", { roughness: 0.9 });
  const sw = Math.sin(walk) * 0.35;
  return (
    <group scale={s} position={[0, Math.abs(Math.sin(walk)) * 0.02, 0]}>
      {[1, -1].map((z) => <group key={z} position={[0, 0.9, z * 0.11]} rotation-z={sw * z}><mesh position={[0, -0.44, 0]} material={jeans} {...sh}><capsuleGeometry args={[0.075, 0.7, 6, 10]} /></mesh></group>)}
      <mesh position={[0, 1.2, 0]} material={cloth} {...sh}><capsuleGeometry args={[0.17, 0.42, 8, 14]} /></mesh>
      <group position={[0, 1.42, -0.23]} rotation-z={-sw}><mesh position={[0, -0.28, 0]} material={cloth}><capsuleGeometry args={[0.055, 0.45, 6, 10]} /></mesh></group>
      <group position={[0, 1.42, 0.23]} rotation-z={sw * (1 - point) + point * 2.5}><mesh position={[0, -0.28, 0]} material={cloth}><capsuleGeometry args={[0.055, 0.45, 6, 10]} /></mesh></group>
      <mesh position={[0, 1.66, 0]} material={skin}><sphereGeometry args={[0.12, 18, 14]} /></mesh>
      <mesh position={[-0.02, 1.71, 0]} scale={[1.02, 0.8, 1.02]} material={hair}><sphereGeometry args={[0.125, 18, 12, 0, Math.PI * 2, 0, 1.6]} /></mesh>
    </group>
  );
};

/** A vapour plume streaming back from the belly (jet frame, added for v-20261230-101 after QA: the dot trail read as
 * specks): overlapping soft white puffs from just behind the seams back `len` units, growing from `r0` to `r1`, flowing
 * aft with the frame and fading out at the far end. `k` 0..1 its strength (0 none, small a thin mist, 1 a full trail). */
export const VaporPlume: React.FC<{ f: number; k: number; len?: number; r0?: number; r1?: number; n?: number; speed?: number; opacity?: number }> = ({ f, k, len = 40, r0 = 0.12, r1 = 1.4, n = 46, speed = 0.6, opacity = 0.32 }) => {
  if (k < 0.02) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = ((((i / n) + (f * speed) / len) % 1) + 1) % 1;
    const d = u * len;
    const r = r0 + (r1 - r0) * Math.sqrt(u);
    const fade = Math.min(1, u * 8) * (1 - u) * c01(k);
    const wob = 0.15 * Math.sin(i * 1.7 + f / 9) * u;
    out.push(
      <mesh key={i} position={[-0.8 - d, -0.36 - r * 0.25 + wob, wob * 0.8]} scale={[1.8, 1, 1]}>
        <sphereGeometry args={[r, 14, 10]} />
        <meshStandardMaterial color="#f7f7f3" roughness={1} transparent opacity={opacity * fade} depthWrite={false} />
      </mesh>,
    );
  }
  return <group>{out}</group>;
};

/** One belly joint on the jet itself (jet frame, at x): the crack between two skin panels round the underside of the
 * body, lit orange by the fuel behind it, its width `gap` 0..1 (0 shut), the panels on either side glowing with `heat`
 * or frosted with `cold`, and fuel beads swelling out of the bottom of the crack (`beads`). */
export const BellyJoint: React.FC<{ f: number; x: number; gap: number; heat?: number; cold?: number; beads?: number }> = ({ f, x, gap, heat = 0, cold = 0, beads = 0 }) => {
  const g = 0.004 + 0.05 * c01(gap);
  const R = BB.r + 0.012;
  const hot = glow("#ff7a1a", 0.15 + 0.6 * c01(heat));
  const frost = glow("#bfe0ff", 0.1 + 0.35 * c01(cold));
  const crack = glow("#ff8a2a", 0.4 + 0.6 * c01(gap * 3));
  const drop = mat("glass", "#e0b15a", { roughness: 0.05, transparent: true, opacity: 0.92 });
  return (
    <group position={[x, 0.05, 0]}>
      {/* the panels either side: a band of skin each, glowing or frosted */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * (g + 0.25), 0, 0]} rotation-z={Math.PI / 2}>
          {heat > 0.02 && <mesh material={hot}><cylinderGeometry args={[R + 0.003, R + 0.003, 0.48, 40, 1, true, Math.PI * 0.55, Math.PI * 0.9]} /></mesh>}
          {cold > 0.02 && <mesh material={frost}><cylinderGeometry args={[R + 0.004, R + 0.004, 0.48, 40, 1, true, Math.PI * 0.55, Math.PI * 0.9]} /></mesh>}
        </group>
      ))}
      {/* the crack: the lit fuel seen between the two panel edges */}
      <group rotation-z={Math.PI / 2}>
        <mesh material={crack}><cylinderGeometry args={[R - 0.002, R - 0.002, Math.max(0.004, g * 2), 40, 1, true, Math.PI * 0.5, Math.PI]} /></mesh>
        {[1, -1].map((s) => <mesh key={s} position={[0, s * g, 0]} material={paintedMetal("#0d0e11")}><torusGeometry args={[R + 0.004, 0.008, 6, 40, Math.PI]} /></mesh>)}
      </group>
      {/* beads swelling out along the bottom of the crack */}
      {beads > 0.02 && Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI * (0.6 + i * 0.13);
        const kk = c01(beads * 1.5 - random(`bj${i}`) * 0.5);
        const r = 0.012 + 0.03 * kk * (0.9 + 0.1 * Math.sin(f / 5 + i));
        return <mesh key={i} position={[0, Math.cos(a) * (R + r * 0.6), Math.sin(a) * (R + r * 0.6)]} material={drop}><sphereGeometry args={[r, 12, 8]} /></mesh>;
      })}
    </group>
  );
};
