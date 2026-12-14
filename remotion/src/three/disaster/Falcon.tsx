// Falcon (2026-12-14, for v-20261214-41, SpaceX CRS-7): a two-stage Falcon 9 in flight with a Dragon cargo capsule on
// top, and its breakup. Illustration, not to scale. Units: about 2 m; the rocket stands along +y with its engines at y = 0.
//   - FalconNine: the white first stage (nine engines under an octaweb, stowed black legs, four grid fins at the top),
//     the black interstage, the white second stage (its liquid-oxygen tank near the top, `hot` lights a band round the
//     tank's top amber → red, `vent` jets white vapour out of it), the Dragon's trunk (white, dark solar strips) and
//     capsule (off-white cone, black nose cap); `engines` is the first stage's plume; `burst` 0..1 breaks it up: the
//     second stage bursts into a white cloud and fragments from the tank top, the plume goes out, the first stage
//     splits behind the cloud and its pieces fall, while the Dragon flies free above it, tumbling (`dragonFree` adds
//     to how far it has gone).
//   - FALCON (its proportions), falconTankTop() (the tank top in the rocket's frame: the point the story turns on).
// Pure functions of the frame; no figure is drawn here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { glow } from "../Proc";
import { paintedMetal, steel } from "../materials";
import { Plume, Smoke } from "../daylight/rocket";
import type { V3 } from "../core";

const TAU = Math.PI * 2;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const c = c01(x); return c * c * (3 - 2 * c); };
const q = (x: number, n = 20) => Math.round(c01(x) * n) / n;

/** the proportions: radius, and the heights where each part ends */
export const FALCON = { r: 0.92, s1Top: 21, interTop: 23.4, tankTop: 29.6, s2Top: 30.6, trunkTop: 33.0, capTop: 35.6 } as const;
/** the top of the second stage's oxygen tank, where the failure starts */
export const falconTankTop = (): V3 => [0, FALCON.tankTop - 0.3, 0];

const useFalconMats = () => useMemo(() => ({
  white: paintedMetal("#eceee9"),
  black: paintedMetal("#1a1b1e"),
  dark: paintedMetal("#2c2f34"),
  cap: paintedMetal("#f1eee6"),
  solar: paintedMetal("#1c2a44"),
  steel: steel("#8d9298"),
  soot: new THREE.MeshStandardMaterial({ color: "#3b3631", roughness: 1 }),
}), []);

/** one engine bell pointing down, its exit at y = 0 */
const Bell: React.FC<{ at: [number, number]; r: number; m: THREE.Material }> = ({ at, r, m }) => (
  <mesh position={[at[0], 0.35, at[1]]} material={m}><cylinderGeometry args={[r * 0.45, r, 0.7, 18, 1, true]} /></mesh>
);

/** the white cloud a bursting tank throws out, growing with k */
const BurstCloud: React.FC<{ at: V3; k: number; seed: string; size?: number; fire?: number }> = ({ at, k, seed, size = 4, fire = 0 }) => {
  const mats = useMemo(() => [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({ color: i === 0 ? "#ffffff" : "#e9ebee", roughness: 1, transparent: true, depthWrite: false, opacity: 0.9 - i * 0.2 })), []);
  const hotM = useMemo(() => glow("#ff9a3c", 0.7), []);
  // fire (0..1): a third of the puffs burn orange from inside (the fireball's heart), the rest take a warm tint
  const fq = q(fire);
  mats[0]!.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color("#ffb062"), fq));
  mats[0]!.emissive.set("#ff5a12");
  mats[0]!.emissiveIntensity = 0.9 * fq;
  mats[1]!.color.set(new THREE.Color("#e9ebee").lerp(new THREE.Color("#f3c9a0"), fq * 0.6));
  if (k <= 0.001) return null;
  const grow = sm(k * 1.6);
  const flashK = 1 - sm(k / 0.12);
  return (
    <group position={at}>
      {flashK > 0.02 ? <mesh scale={0.5 + 1.6 * (1 - flashK)} material={hotM}><sphereGeometry args={[1, 18, 12]} /></mesh> : null}
      {Array.from({ length: 22 }, (_, i) => {
        const a = random(`${seed}a${i}`) * TAU, e = (random(`${seed}e${i}`) - 0.4) * 2.2;
        const d = size * grow * (0.35 + random(`${seed}d${i}`) * 0.8);
        const s = size * (0.25 + 0.5 * grow) * (0.5 + random(`${seed}s${i}`) * 0.7);
        return (
          <mesh key={i} position={[Math.cos(a) * d * Math.cos(e * 0.5), Math.sin(e) * d * 0.7 - k * 1.5, Math.sin(a) * d * Math.cos(e * 0.5)]} scale={s} material={mats[i % 3]}>
            <sphereGeometry args={[1, 14, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** fragments flung from a point: seeded panels that fly out, spin and fall */
const Fragments: React.FC<{ at: V3; k: number; seed: string; n?: number; reach?: number; m: THREE.Material; m2: THREE.Material }> = ({ at, k, seed, n = 26, reach = 9, m, m2 }) => {
  if (k <= 0.001) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`${seed}a${i}`) * TAU, up = (random(`${seed}u${i}`) - 0.3) * 0.9;
        const d = reach * k * (0.4 + random(`${seed}d${i}`) * 0.8);
        const fall = 3.2 * k * k;
        const s = 0.12 + random(`${seed}s${i}`) * 0.4;
        return (
          <mesh key={i} position={[Math.cos(a) * d, up * d - fall, Math.sin(a) * d]} rotation={[k * 9 * random(`${seed}r${i}`), k * 7, k * 5 * random(`${seed}q${i}`)]} material={i % 3 ? m : m2}>
            <boxGeometry args={[s * 1.6, s, 0.06]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** the Dragon: trunk (white, two dark solar strips) and the capsule cone with its black nose cap; base at y = 0 */
const Dragon: React.FC<{ M: ReturnType<typeof useFalconMats> }> = ({ M }) => {
  const r = FALCON.r, trunk = FALCON.trunkTop - FALCON.s2Top, cap = FALCON.capTop - FALCON.trunkTop;
  return (
    <group>
      <mesh position={[0, trunk / 2, 0]} material={M.white} castShadow><cylinderGeometry args={[r, r, trunk, 36]} /></mesh>
      {[0, Math.PI].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * (r + 0.005), trunk / 2, Math.sin(a) * (r + 0.005)]} rotation-y={-a} material={M.solar}>
          <boxGeometry args={[0.03, trunk * 0.8, 0.9]} />
        </mesh>
      ))}
      <mesh position={[0, trunk + cap * 0.42, 0]} material={M.cap} castShadow><cylinderGeometry args={[r * 0.55, r, cap * 0.84, 36]} /></mesh>
      <mesh position={[0, trunk + cap * 0.92, 0]} material={M.black}><cylinderGeometry args={[r * 0.38, r * 0.55, cap * 0.18, 30]} /></mesh>
      {[0.25, 0.5, 0.75].map((y) => (
        <mesh key={y} position={[0, trunk + cap * y * 0.84, 0]} rotation-x={Math.PI / 2} material={M.dark}>
          <torusGeometry args={[r - (r * 0.45) * y + 0.005, 0.012, 6, 36]} />
        </mesh>
      ))}
    </group>
  );
};

export type FalconNineProps = {
  f: number;
  /** the first stage's plume, 0..1 */
  engines?: number;
  /** a band round the top of the second stage's oxygen tank: amber → red, 0..1 */
  hot?: number;
  /** white vapour venting from the tank top, 0..1 */
  vent?: number;
  /** the breakup, 0..1 */
  burst?: number;
  /** extra distance the Dragon has flown free (units) */
  dragonFree?: number;
  /** the smoke trail under the plume */
  trail?: boolean;
  /** the tank wall splitting open before the breakup, 0..1 (added for v-20261214-41): 0..0.3 the band's skin tears
   *  into petals peeling outward and the stage top lifts, then vapour and fragments keep pouring out to 1 */
  tear?: number;
  /** the burst cloud's fiery heart, 0..1 (orange glow inside the white cloud) */
  fire?: number;
};

export const FalconNine: React.FC<FalconNineProps> = ({ f, engines = 1, hot = 0, vent = 0, burst = 0, dragonFree = 0, trail = true, tear = 0, fire = 0 }) => {
  const M = useFalconMats();
  const r = FALCON.r;
  const hotMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff8a2a", emissive: "#ff5a10", emissiveIntensity: 0, roughness: 0.6 }), []);
  const ventMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, depthWrite: false, opacity: 0.8 }), []);
  const h = q(hot);
  hotMat.color.set(new THREE.Color("#e2600c").lerp(new THREE.Color("#ff2a1a"), c01((h - 0.5) * 2)));
  hotMat.emissive.set(new THREE.Color("#ff5a00").lerp(new THREE.Color("#ff1a0a"), c01((h - 0.5) * 2)));
  hotMat.emissiveIntensity = 0.08 + 0.55 * h;   // low enough that the bloom never blows the band out white
  const b = c01(burst);
  const upperGone = b > 0.05;
  const s1Split = sm((b - 0.25) / 0.6);
  const plume = engines * (1 - sm(b / 0.2));
  const ring9: [number, number][] = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * TAU) * r * 0.62, Math.sin((i / 8) * TAU) * r * 0.62] as [number, number])];
  const tank = falconTankTop();
  const tr = c01(tear);
  const open = sm(tr / 0.3);   // the skin peeling open
  const lift = open * 0.9 + (tr > 0.3 ? (tr - 0.3) * 0.8 : 0);   // the stage top pushed up by the gas
  const dragonY = FALCON.s2Top + (b > 0 ? sm(b) * 5 + dragonFree : lift);
  const dragonTip = b > 0 ? sm(b) * 1.4 + dragonFree * 0.15 : 0;
  return (
    <group>
      {/* first stage: splits into two pieces after the burst, both falling and tumbling */}
      <group position={[s1Split * 0.6, -s1Split * 3, 0]} rotation-z={-s1Split * 0.35}>
        <mesh position={[0, FALCON.s1Top * 0.3, 0]} material={M.white} castShadow><cylinderGeometry args={[r, r, FALCON.s1Top * 0.6, 40]} /></mesh>
        {ring9.map((p, i) => <Bell key={i} at={p} r={0.2} m={M.steel} />)}
        <mesh position={[0, 0.75, 0]} material={M.soot}><cylinderGeometry args={[r * 1.02, r * 1.02, 0.25, 36]} /></mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * TAU + Math.PI / 4;
          return <mesh key={i} position={[Math.cos(a) * (r + 0.04), 3.2, Math.sin(a) * (r + 0.04)]} rotation-y={-a} material={M.black}><boxGeometry args={[0.08, 5.2, 0.34]} /></mesh>;
        })}
        {plume > 0.01 ? <Plume f={f} k={plume} r={r * 0.95} len={16} seed="f9" /> : null}
      </group>
      <group position={[-s1Split * 0.8, -s1Split * 2.2, 0]} rotation-z={s1Split * 0.6}>
        <mesh position={[0, FALCON.s1Top * 0.8, 0]} material={M.white} castShadow><cylinderGeometry args={[r, r, FALCON.s1Top * 0.4, 40]} /></mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * TAU;
          return <mesh key={i} position={[Math.cos(a) * (r + 0.12), FALCON.s1Top - 0.5, Math.sin(a) * (r + 0.12)]} rotation-y={-a} material={M.dark}><boxGeometry args={[0.1, 0.55, 0.6]} /></mesh>;
        })}
        {/* the interstage */}
        <mesh position={[0, (FALCON.s1Top + FALCON.interTop) / 2, 0]} material={M.black} castShadow><cylinderGeometry args={[r, r, FALCON.interTop - FALCON.s1Top, 40]} /></mesh>
        <mesh position={[0, FALCON.s1Top + 0.02, 0]} rotation-x={Math.PI / 2} material={M.dark}><torusGeometry args={[r + 0.01, 0.03, 6, 40]} /></mesh>
      </group>
      {/* second stage: whole until the burst */}
      {!upperGone ? (
        <group>
          <mesh position={[0, (FALCON.interTop + FALCON.tankTop - 1.2) / 2, 0]} material={M.white} castShadow><cylinderGeometry args={[r, r, FALCON.tankTop - 1.2 - FALCON.interTop, 40]} /></mesh>
          {tr <= 0.001 ? (
            <mesh position={[0, FALCON.tankTop - 0.6, 0]} material={h > 0.02 ? hotMat : M.white} castShadow><cylinderGeometry args={[r * 1.002, r * 1.002, 1.2, 40]} /></mesh>
          ) : (
            /* the band torn into petals, each hinged at its foot and peeling outward, jagged at the top */
            Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * TAU + 0.2;
              const ph = 1.2 * (0.7 + 0.3 * random(`pet${i}`));
              const peel = open * (0.9 + 0.7 * random(`peel${i}`)) + (tr > 0.3 ? (tr - 0.3) * 0.25 : 0);
              return (
                <group key={i} rotation-y={a}>
                  <group position={[0, FALCON.tankTop - 1.2, r]} rotation-x={peel}>
                    <mesh position={[0, ph / 2, 0]} material={i % 2 ? hotMat : M.white} castShadow><boxGeometry args={[0.56, ph, 0.05]} /></mesh>
                    <mesh position={[0, ph / 2, -0.03]} material={hotMat}><boxGeometry args={[0.5, ph * 0.95, 0.02]} /></mesh>
                  </group>
                </group>
              );
            })
          )}
          <group position={[0, lift, 0]}>
            <mesh position={[0, (FALCON.tankTop + FALCON.s2Top) / 2, 0]} material={M.white} castShadow><cylinderGeometry args={[r, r, FALCON.s2Top - FALCON.tankTop, 40]} /></mesh>
            <mesh position={[0, FALCON.tankTop, 0]} rotation-x={Math.PI / 2} material={M.dark}><torusGeometry args={[r + 0.01, 0.025, 6, 40]} /></mesh>
          </group>
          {tr > 0.001 ? (
            <>
              <BurstCloud at={[tank[0], tank[1] - 0.4 * (1 - tr), tank[2]]} k={0.12 + 0.36 * tr} seed="crs7" size={2.0 + 1.3 * tr} />
              <Fragments at={tank} k={0.15 + 0.6 * tr} seed="crs7tf" n={18} reach={7} m={M.white} m2={hotMat} />
            </>
          ) : null}
        </group>
      ) : (
        <group>
          {/* the lower stub of the second stage still on the interstage, torn at its top */}
          <group position={[-s1Split * 0.8, -s1Split * 2.2, 0]} rotation-z={s1Split * 0.6}>
            <mesh position={[0, FALCON.interTop + 1.3, 0]} material={M.white}><cylinderGeometry args={[r * 0.96, r, 2.6, 40, 1, true]} /></mesh>
          </group>
          <BurstCloud at={tank} k={Math.max(b, tr > 0 ? 0.12 + 0.36 * tr : 0)} seed="crs7" size={4.2} fire={fire} />
          {tr > 0.001 ? <Fragments at={tank} k={0.15 + 0.6 * tr + 0.25 * b} seed="crs7tf" n={18} reach={7} m={M.white} m2={hotMat} /> : null}
          <Fragments at={tank} k={b} seed="crs7f" m={M.white} m2={M.dark} />
        </group>
      )}
      {/* vapour venting from the tank top before the burst */}
      {vent > 0.01 && !upperGone ? (
        <group position={tank}>
          {Array.from({ length: 9 }, (_, i) => {
            const d = ((f * 0.08 + i * 0.4) % 3.6) * vent;
            const s = (0.3 + d * 0.35) * vent;
            return <mesh key={i} position={[r + d * 0.9, d * 0.25 - 0.1, (random(`vz${i}`) - 0.5) * 0.5]} scale={s} material={ventMat}><sphereGeometry args={[1, 12, 8]} /></mesh>;
          })}
        </group>
      ) : null}
      {/* the Dragon: rides the stack, then flies free of the cloud, tumbling */}
      <group position={[b > 0 ? sm(b) * 1.6 + dragonFree * 0.4 : 0, dragonY, 0]} rotation-z={-dragonTip} rotation-x={dragonTip * 0.4}>
        <Dragon M={M} />
      </group>
      {trail && plume > 0.01 ? <Smoke f={f} k={plume} at={[0, -14, 0]} speed={0.9} n={34} len={120} r={1.6} seed="f9sm" /> : null}
    </group>
  );
};

