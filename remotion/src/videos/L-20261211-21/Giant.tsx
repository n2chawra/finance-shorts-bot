// Giant: a night test field (half scale, metres): Saturn V's five F-1 bells in their cross (four round one) beside a
// Super Heavy-style cluster of small bells in three rings; one giant bell alone on a stand; one small engine on a test
// stand with a parts line of identical engines behind. Actions: saturn, saturnfire, cluster, clusterfire, dim, pickone,
// sizeup, giant, grow, gfire, shake, pulse, shakehard, crack, gout, small, sfire, steady, line, more, testflash, swap,
// stand, crew, cycle, stutter, first, plume; label landings from params.labels. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, FloorGrid, Hit, hitFrames, Outline, q, Shot, SignBoard, Stars, useBeat, VIOLET, Words, type Anchor } from "./kit";
import { ENGINES, Flame, Nozzle, RED } from "./rocket";

const F1 = { r: 0.93, len: 2.9 };
const SM = { r: 0.29, len: 1.4 };
const SAT_X = -3.4, CL_X = 2.8, TOP = 3.6;
const SAT: [number, number][] = [[0, 0], [1.55, 1.55], [-1.55, 1.55], [1.55, -1.55], [-1.55, -1.55]];

const Giant: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, swell, steps } = b;
  const showSat = has("saturn") || has("saturnfire");
  const showCl = has("cluster") || has("clusterfire");
  const showGiant = has("giant") || has("grow");
  const showStand = has("small") || has("stand") || has("sfire");
  const satUp = has("saturn") ? k("saturn", 30) : 1;
  const dimK = 1 - 0.8 * k("dim", 14);
  const satFire = k("saturnfire", 14) * dimK;
  const clFire = Math.max(k("clusterfire", 14), has("cluster") && at("cluster") > 2 ? k("cluster", 14) * 0.6 : 0) * dimK;
  // the giant: grows out of a small bell, fires, wobbles, cracks, goes out
  const grow = has("grow") ? 0.32 + 0.68 * k("grow", 30) : 1;
  const gOut = k("gout", 16);
  const wob = Math.max(k("shake", 14), k("shakehard", 10) * 1.8, swell("pulse", 30));
  const gFire = k("gfire", 12) * (1 - gOut) * (1 + 0.35 * Math.sin(f * 0.9) * wob + 0.3 * swell("pulse", 30));
  const gShake = Math.sin(f * 2.7) * 0.03 * Math.max(wob - 0.3, 0) * (1 - gOut) + Math.sin(f * 3.1) * 0.06 * k("shakehard", 10) * (1 - gOut);
  const crack = k("crack", 12);
  // the small engine on its test stand
  const sFire = (Math.max(k("sfire", 12), k("plume", 12)) * (has("stutter") && f >= at("stutter") && f < at("steady", Infinity) ? 0.5 + 0.5 * Math.abs(Math.sin(f * 0.8)) : 1));
  const crew = steps("crew", 8) + (has("crew") ? 0 : 1) * 0;
  // the parts line
  const nLine = has("line") ? 5 * k("line", 30) + 4 * k("more", 30) : 0;
  const swapK = k("swap", 24);
  const flashAt = at("testflash", Infinity);
  const pick = k("pickone", 24), size = k("sizeup", 16);
  const anchors: Record<string, Anchor> = {
    both: { look: [-0.2, 2.6, 0], dir: [0.15, 0.22, 1], d: 10.5 },
    saturn: { look: [SAT_X, 2.4, 0], dir: [0.25, 0.2, 1], d: 6.2 },
    cluster: { look: [CL_X, 2.4, 0], dir: [-0.2, 0.2, 1], d: 5.8 },
    giant: { look: [0, 2.2, 0], dir: [0.4, 0.15, 1], d: 6.4 },
    test: { look: [0, 2.6, 0], dir: [0.4, 0.12, 1], d: 5.6 },
    stand: { look: [0, 3.4, 0], dir: [0.5, 0.05, 1], d: 3.6 },
    line: { look: [0, 1.6, -2.6], dir: [0.3, 0.35, 1], d: 9.5 },
  };
  const pos = (on: string): V3 => on === "saturn" ? [SAT_X + 1.4, 4.6, 2.0] : on === "cluster" ? [CL_X + 0.6, 4.6, 2.2] : on === "stand" ? [1.1, 4.6, 0.6]
    : on === "test" ? [-0.4, 5.0, 0.6] : on === "giant" ? [1.4, 4.3, 0.8] : [0, 4.4, 1.2];
  const bellAt = (x: number, z: number, r: number, len: number, fire: number, key: string, fl = 3.5) => (
    <group key={key} position={[x, TOP, z]}>
      <mesh position={[0, 0.25, 0]} material={mat("brushed", "#3d434b")}><cylinderGeometry args={[r * 0.5, r * 0.55, 0.5, 20]} /></mesh>
      <Nozzle r={r} len={len} hot={fire * 0.6} lit={fire} />
      <group position={[0, -len, 0]}><Flame f={f} k={q(fire)} r={r} len={fl} seed={x * 7 + z} /></group>
    </group>
  );
  return (
    <Shot p={p} b={b} anchors={anchors} seed="giant" backdrop={VIOLET} floor={false} bloom={1.3} light={0.95} fov={40}
      dust={{ c: [0, 3, 0], r0: 5, r1: 16, size: 0.05, color: "#e0d0ff" }} fog={{ color: "#05030c", near: 14, far: 45 }}>
      <Stars n={140} r={60} bright={0.55} seed="fieldstars" />
      <mesh position={[0, -0.1, 0]} material={mat("glossy", "#09080d", { roughness: 0.5 })}><boxGeometry args={[40, 0.2, 30]} /></mesh>
      <FloorGrid x0={-10} x1={10} z0={-8} z1={8} y={0.004} step={1} color="#2a2440" o={0.45} />
      {/* floodlight masts */}
      {[[-7, -4], [7, -4], [-7, 4], [7, 4]].map(([x, z], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <mesh position={[0, 4, 0]} material={mat("clay", "#2a2d33")}><boxGeometry args={[0.15, 8, 0.15]} /></mesh>
          <mesh position={[0, 8.1, 0]} material={glow("#fff0d8", q(has("crew") ? Math.min(1, Math.max(0, crew - i)) : 0.9))}><boxGeometry args={[0.7, 0.3, 0.3]} /></mesh>
        </group>))}
      <Hit f={f} hit={hitFrames(b)} amp={0.012}>
        {/* Saturn V's five F-1s in a cross, on a plate */}
        {showSat && <group position={[SAT_X, (satUp - 1) * 6, 0]}>
          <mesh position={[0, TOP + 0.6, 0]} material={mat("clay", "#d8d8d4", { roughness: 0.6 })}><cylinderGeometry args={[3.3, 3.3, 0.5, 40]} /></mesh>
          {SAT.map(([x, z], i) => bellAt(x, z, F1.r * 0.7, F1.len * 0.7, satFire, `s${i}`, 4.5))}
          {size > 0.02 && <Outline c={[SAT[1]![0], TOP - F1.len * 0.35, SAT[1]![1]]} s={[F1.r * 1.5, F1.len * 0.75, F1.r * 1.5]} k={size} color={TECH.amber} r={0.03} />}
        </group>}
        {/* the cluster: many small bells in three rings under one plate */}
        {showCl && <group position={[CL_X, 0, 0]}>
          <mesh position={[0, TOP + 0.4, 0]} material={mat("brushed", "#a9afb8")}><cylinderGeometry args={[2.35, 2.35, 0.4, 48]} /></mesh>
          {ENGINES.map((e, i) => (i === 25 && pick > 0.02) ? null : bellAt(e.x * 5.6, e.z * 5.6, SM.r * 0.62, SM.len * 0.62, clFire, `c${i}`, 2.2))}
        </group>}
        {/* one small bell slides out beside one F-1 */}
        {pick > 0.02 && <group position={[CL_X + ENGINES[25]!.x * 5.6 + (SAT_X + 1.55 + 1.4 - CL_X - ENGINES[25]!.x * 5.6) * pick, 0, ENGINES[25]!.z * 5.6 * (1 - pick) + 2.6 * pick]}>
          {bellAt(0, 0, SM.r * 0.62, SM.len * 0.62, 0.3, "pick")}
          {size > 0.02 && <Outline c={[0, TOP - SM.len * 0.31, 0]} s={[SM.r * 1.5, SM.len * 0.75, SM.r * 1.5]} k={size} color={TECH.cyan} r={0.02} />}
        </group>}
        {/* one giant bell alone on a stand */}
        {showGiant && <group position={[gShake, 0, 0]}>
          {[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].map(([x, z], i) => <mesh key={i} position={[x!, 3.0, z!]} material={mat("clay", "#3a3e46", { metalness: 0.4 })}><boxGeometry args={[0.18, 6, 0.18]} /></mesh>)}
          <mesh position={[0, 6.05, 0]} material={mat("clay", "#3a3e46")}><boxGeometry args={[3, 0.2, 3]} /></mesh>
          <group position={[0, 5.9, 0]} scale={grow}>
            <mesh position={[0, -0.4, 0]} material={mat("brushed", "#4a4f57", { emissive: RED, emissiveIntensity: q(crack, 10) * 1.6 })}><cylinderGeometry args={[0.7, 0.75, 0.9, 28]} /></mesh>
            {crack > 0.02 && [0, 1, 2].map((i) => <Beam key={i} a={[0.72 * Math.cos(i * 2.1), -0.1 - i * 0.2, 0.72 * Math.sin(i * 2.1)]} b={[0.74 * Math.cos(i * 2.1 + 0.3), -0.6 - i * 0.1, 0.74 * Math.sin(i * 2.1 + 0.3)]} r={0.025} color={RED} o={crack} />)}
            <group position={[0, -0.85, 0]}>
              <Nozzle r={F1.r * 1.1} len={F1.len * 1.1} hot={gFire * 0.5 + crack * 0.4} lit={gFire} />
              <group position={[0, -F1.len * 1.1, 0]} scale={[1 + 0.25 * wob * Math.sin(f * 1.3), 1 + 0.2 * wob * Math.sin(f * 0.7), 1]}><Flame f={f} k={q(Math.min(1.2, gFire))} r={F1.r * 1.1} len={3} seed={3} /></group>
            </group>
          </group>
          {gOut > 0.02 && Array.from({ length: 10 }, (_, i) => {
            const u = Math.min(1, (f - at("gout")) / 60);
            return <mesh key={i} position={[(rnd("gs", i) - 0.5) * 1.6, 1.2 + u * 2 + i * 0.15, (rnd("gz", i) - 0.5) * 1.6]} material={mat("clay", "#6a6670", { transparent: true, opacity: q(0.5 * (1 - u)), depthWrite: false })}><sphereGeometry args={[0.4 + u * 0.6, 10, 8]} /></mesh>;
          })}
        </group>}
        {/* the small engine on its test stand */}
        {showStand && <group>
          {[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z], i) => <mesh key={i} position={[x!, 2.5, z!]} material={mat("clay", "#3a3e46", { metalness: 0.4 })}><boxGeometry args={[0.12, 5, 0.12]} /></mesh>)}
          <mesh position={[0, 5.05, 0]} material={mat("clay", "#3a3e46")}><boxGeometry args={[1.9, 0.16, 1.9]} /></mesh>
          <group position={[0, 4.95, 0]}>
            <mesh position={[0, -0.25, 0]} material={mat("brushed", "#5a6069")}><cylinderGeometry args={[0.22, 0.26, 0.5, 20]} /></mesh>
            <group position={[0, -0.5, 0]}>
              <Nozzle r={SM.r * 1.3} len={SM.len * 1.3} hot={sFire * 0.5} lit={sFire} />
              <group position={[0, -SM.len * 1.3, 0]}><Flame f={f} k={q(sFire)} r={SM.r * 1.3} len={has("plume") ? 2.2 + 1.6 * k("plume", 30) : 2.2} seed={9} /></group>
            </group>
          </group>
          {k("cycle", 14) > 0.02 && [-1, 1].map((s) => <mesh key={s} position={[s * 0.55, 4.6, 0.35]} rotation-z={f * 0.04 * s} material={glow(s < 0 ? "#ffae3d" : "#4fb4ff", q(k("cycle", 14) * 0.9))}><torusGeometry args={[0.32, 0.025, 8, 40]} /></mesh>)}
        </group>}
        {/* the parts line: identical engines rolling along behind, flashing as they pass the stand */}
        {nLine > 0.02 && Array.from({ length: 9 }, (_, i) => {
          if (i >= nLine) return null;
          const x = -6 + ((f * 0.02 + i * 1.5) % 13.5);
          const flash = f >= flashAt && Math.abs(x) < 0.8 ? 1 : 0;
          const swapped = i === 4 ? swapK : 0;
          return <group key={i} position={[x, 0.4 + 1.6 * Math.sin(Math.PI * Math.min(1, swapped * 2)) * (swapped < 0.5 ? 1 : 1), -2.6]}>
            <mesh position={[0, 0.2, 0]} material={mat("clay", "#2f333a")}><boxGeometry args={[1.0, 0.1, 0.9]} /></mesh>
            <group position={[0, 1.6, 0]}>
              <mesh position={[0, 0.2, 0]} material={mat("brushed", swapped > 0.5 ? "#c9b48a" : "#5a6069")}><cylinderGeometry args={[0.18, 0.2, 0.4, 16]} /></mesh>
              <Nozzle r={SM.r} len={SM.len * 0.95} hot={flash * 0.6} lit={flash} />
            </group>
          </group>;
        })}
        {nLine > 0.02 && <mesh position={[0, 0.25, -2.6]} material={mat("brushed", "#26292f")}><boxGeometry args={[14, 0.1, 1.1]} /></mesh>}
      </Hit>
      <SignBoard b={b} at={[0, 5.6, 2.4]} />
      <Words b={b} pos={pos} px={44} figH={0.5} signAt={() => [0, 5.6, 2.45]} signH={0.5} />
    </Shot>
  );
};
export default Giant;
