// Flight: the Blackbird in level flight high over the desert at dusk, its near (+z) engine pod cut open on the J58 inside
// (NASA Armstrong fact sheet FS-030: two J58 nacelles at mid-span, a moveable conical spike in each inlet, at cruise the
// inlet air bypassing the engine to the afterburner and ejector nozzle), a cloud deck streaming far below.
// Actions (params.moments `do`): air, cut, speed, mach, spike, spikelit, pods, burn, burnbig, core, coredim, bypass, ask,
// shock, slow, doors, tubes, climb, fuel, tube, ram, ramlit, seat, tick, hot, hotair, skin, skinb, skinc, edges,
// heatshimmer, parcel, parcelb, alt, conefwd, coneback, conefwdb, liftarrows, rise, settle, streaks, wingglow, chines, lip, dense,
// squeeze, miss, spill, dragred, fit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Altimeter3D, BB, Blackbird, glow, PuffDeck, TECH, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { AMBER, BirdOutline, CYAN, HOT, QMark, RED, SkinCoat, Tick } from "./bits";

export const DUSKSKY = { top: "#1b1838", bottom: "#c4774f", glow: "rgba(255,170,120,0.12)" };
/** a point of the near pod (pod x from the lip, toward the tail) in plane coordinates */
const podAt = (x: number, y = 0): V3 => [BB.lipX - BB.podScale[0] * x, y, BB.podZ];

const Flight: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const cut = has("cut") && at("cut") > 2 ? k("cut", 22) : 1;
  const air = Math.max(0.6, k("air", 14), k("ram", 10));
  const bypass = 0.15 + 0.6 * Math.max(k("bypass", 16), k("tube", 16), k("ramlit", 16));
  const slow = Math.max(k("slow", 14), k("squeeze", 14), 0.3);
  const hotAir = Math.max(k("hot", 16), k("hotair", 16));
  let spike = has("spike") ? 0.3 + 0.7 * k("spike", 22) : 0.9;
  if (has("conefwd")) spike = 0.9 - 0.9 * k("conefwd", 18);
  if (has("coneback")) spike += 0.9 * k("coneback", 18);
  if (has("conefwdb")) spike -= 0.9 * k("conefwdb", 18);
  if (has("miss")) spike -= 0.6 * k("miss", 16) * (1 - k("fit", 16));
  spike = Math.max(0, Math.min(1, spike));
  const lipK = Math.max(k("lip", 12), k("fit", 12) * 0.7);
  const denseK = k("dense", 14);
  const spill = Math.max(k("spill", 14), k("miss", 14) * 0.6) * (1 - k("fit", 14));
  const dragRed = k("dragred", 12) * (1 - k("fit", 14));
  const spikeLit = Math.max(k("spikelit", 12), has("spike") ? 0.5 * k("spike", 12) : 0);
  const shock = Math.max(k("shock", 12), 0.35);
  const doors = has("doors") ? k("doors", 16) : 0.85;
  const tubes = Math.max(k("tubes", 14), k("tube", 14), k("ramlit", 14) * 0.7);
  const coreLit = k("core", 14) * (1 - k("coredim", 14));
  const dim = Math.max(k("coredim", 16), has("bypass") || has("ramlit") ? 0.6 : 0);
  const burn = Math.min(1, 0.45 + 0.3 * k("burn", 14) + 0.35 * k("burnbig", 14));
  const fuel = k("fuel", 12);
  const podLit = Math.max(k("pods", 14) * 0.6, k("ramlit", 16), k("tube", 14) * 0.8);
  const climb = 0.07 * k("climb", 30) + 0.05 * k("rise", 16) * (1 - k("settle", 16));
  const liftA = k("liftarrows", 14);
  const wingGlow = k("wingglow", 14);
  const chines = k("chines", 14);
  const streak = has("streaks") && on("streaks") ? Math.max(0, 1 - Math.max(0, f - at("streaks") - 40) / 20) : 0;
  const speedK = 1 + 1.6 * k("speed", 20);
  // the skin heating from the nose back
  const skin = Math.max(k("skin", 20), k("skinb", 24), k("skinc", 24));
  const skinTo = BB.nose - 4 * k("skin", 20) - 5 * k("skinb", 24) - 6 * k("skinc", 24);
  const edges = k("edges", 16);
  const shimmer = k("heatshimmer", 20);
  const ask = k("ask", 14);
  const tick = k("tick", 12);
  const seat = k("seat", 12);
  const mach = k("mach", 12);
  const alt = has("alt") ? k("alt", 40) : 0;
  // the breath of air: a glowing ball from ahead of the inlet to past the nozzle
  const parcelT = on("parcel") ? Math.min(1, (f - at("parcel")) / 60) * 0.45 + (on("parcelb") ? Math.min(1, (f - at("parcelb")) / 40) * 0.55 : 0) : -1;
  const parcelX = 6 - 16 * Math.max(0, parcelT);
  const ramWave = on("ram") ? ((f - at("ram")) % 30) / 30 : -1;
  const anchors: Record<string, Anchor> = {
    plane: { look: [-0.4, 0, 0.8], dir: [0.55, 0.62, 1], d: 17 },
    pod: { look: podAt(3.4), dir: [0.3, 0.55, 1], d: 9.5 },
    mouth: { look: podAt(0.4), dir: [0.75, 0.45, 1], d: 6 },
    nose: { look: [4.0, 0.2, 0.3], dir: [0.45, 0.5, 1], d: 7 },
    alt: { look: [3.0, 1.2, 1.5], dir: [0.4, 0.3, 1], d: 10 },
  };
  const pos = (n: string): V3 => n === "nose" ? [4.4, 0.9, 0.5] : n === "pod" ? podAt(2.5, 1.0) : n === "alt" ? [3.6, 0.95, 1.65] : anchors[n]?.look ?? [0, 0, 0];
  const signP: V3 = [0, 3.4, -1];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="flight" backdrop={DUSKSKY} floor={false} bloom={1.0} fov={38}
      fog={{ color: "#b97a5e", near: 40, far: 170 }}>
      <directionalLight position={[10, 14, 9]} intensity={2.0} color="#ffd8b0" />
      <hemisphereLight args={["#a7b4dd", "#2a2f48", 0.6]} />
      <pointLight position={[4, 5, 8]} intensity={26} distance={26} color="#ffb48a" />
      <pointLight position={[-6, 3, 7]} intensity={18} distance={24} color="#7fb8ff" />
      <PuffDeck f={f * speedK} speed={0.25} y={-11} z0={-170} zSpan={80} span={300} n={44} size={1.3} opacity={1} stretch={1.6} tint="#e8b89c" shade="#8a5a58" />
      <PuffDeck f={f * speedK} speed={0.8} y={-48} z0={-150} zSpan={220} span={260} n={70} size={1.1} opacity={0.9} stretch={1.3} tint="#d9a688" shade="#7a4e50" />
      <group rotation-z={climb}>
        <Hit f={f} hit={hitFrames(b)} amp={0.008}>
          <Blackbird f={f} spike={spike} burn={burn} cut={cut} air={air} podLit={podLit}
            airProps={{ slow, hot: hotAir, bypass }}
            pod={{ spikeLit, shock, doors, doorLit: Math.max(doors > 0.5 ? 0.4 : 0, k("doors", 10)), tubes, dim, coreLit, fuel, soft: true }} />
          <SkinCoat color={RED} o={0.5 * skin} from={BB.nose} to={skinTo} />
          <SkinCoat color={HOT} o={0.35 * edges} from={1.4} to={-5.6} />
          <BirdOutline k={k("pods", 14) * 0.7} parts={["pods"]} />
          <BirdOutline k={wingGlow} parts={["wing"]} color={CYAN} />
          <BirdOutline k={chines} parts={["chine"]} color={AMBER} />
          {liftA > 0.02 && [3.8, 2.6, 1.4].map((x, i) => [0.5, -0.5].map((z) => (
            <group key={`la${i}${z}`} position={[x, -0.7 + 0.4 * liftA, z]}>
              <mesh position={[0, 0.25, 0]} material={glow(TECH.lime, q(liftA))}><cylinderGeometry args={[0.025, 0.025, 0.5, 8]} /></mesh>
              <mesh position={[0, 0.58, 0]} material={glow(TECH.lime, q(liftA))}><coneGeometry args={[0.07, 0.16, 10]} /></mesh>
            </group>
          )))}
          {streak > 0.02 && Array.from({ length: 8 }, (_, i) => {
            const u = (((f - at("streaks")) * 0.05 + i / 8) % 1);
            return <mesh key={`sk${i}`} position={[BB.nose + 2 - u * 8, (i % 4 - 1.5) * 0.35, (i % 3 - 1) * 0.6]} material={glow("#e8f4ff", q(0.7 * streak * (1 - u)))}><boxGeometry args={[1.2, 0.02, 0.02]} /></mesh>;
          })}
          {/* the hot air over the nose */}
          {hotAir > 0.02 && Array.from({ length: 10 }, (_, i) => {
            const u = ((f * 0.03 + i / 10) % 1);
            return <mesh key={i} position={[BB.nose + 1.5 - u * 6, 0.45 + 0.1 * Math.sin(i), (i % 3 - 1) * 0.4]} material={glow(AMBER, q(0.5 * hotAir * (1 - u)))}><boxGeometry args={[0.6, 0.025, 0.025]} /></mesh>;
          })}
          {/* heat shimmer rising off the body */}
          {shimmer > 0.02 && Array.from({ length: 12 }, (_, i) => {
            const u = ((f * 0.015 + i / 12) % 1);
            return <mesh key={`s${i}`} position={[4 - i * 0.8, 0.5 + u * 1.6, 0]} rotation-x={Math.PI / 2} material={glow(HOT, q(0.35 * shimmer * (1 - u)))}><torusGeometry args={[0.2 + 0.25 * u, 0.02, 6, 20]} /></mesh>;
          })}
          {/* air slammed into the mouth, a fast wave */}
          {ramWave >= 0 && <mesh position={[podAt(0)[0] + 3 - 3 * ramWave, 0, BB.podZ]} rotation-y={Math.PI / 2} material={glow("#dff6ff", q(0.7 * (1 - ramWave)))}><torusGeometry args={[0.55, 0.04, 8, 32]} /></mesh>}
          {/* the lip ring, a thick stream into the mouth, air spilling round the outside */}
          {lipK > 0.02 && <mesh position={podAt(0)} rotation-y={Math.PI / 2} material={glow(CYAN, q(lipK))}><torusGeometry args={[0.37, 0.025, 8, 40]} /></mesh>}
          {denseK > 0.02 && Array.from({ length: 16 }, (_, i) => {
            const u = ((f * 0.04 + i / 16) % 1);
            const a = (i / 16) * Math.PI * 2;
            return <mesh key={`dn${i}`} position={[podAt(0)[0] + 3 - 3 * u, Math.sin(a) * 0.22, BB.podZ + Math.cos(a) * 0.22]} material={glow("#eaffff", q(denseK * 0.9))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>;
          })}
          {spill > 0.02 && Array.from({ length: 14 }, (_, i) => {
            const u = ((f * 0.03 + i / 14) % 1);
            const a = (i / 14) * Math.PI * 2;
            const r = 0.45 + 0.45 * u;
            return <mesh key={`spl${i}`} position={[podAt(0)[0] + 0.3 - 1.6 * u, Math.sin(a) * r, BB.podZ + Math.cos(a) * r]} material={glow(dragRed > 0.3 ? RED : "#dff6ff", q(spill * (1 - u)))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>;
          })}
          {/* the breath of air */}
          {parcelT >= 0 && parcelT < 1 && (
            <group position={[parcelX, 0, BB.podZ]}>
              <mesh material={glow(parcelX < podAt(5)[0] ? HOT : "#eaffff", 1)}><sphereGeometry args={[0.22, 16, 12]} /></mesh>
              <pointLight intensity={4} distance={3} color="#cfefff" />
            </group>
          )}
          {/* the engine as a passenger: a small seat drawn on the dim core */}
          {seat > 0.02 && (
            <group position={[podAt(4.2)[0], 0.32, BB.podZ + 0.2]} scale={q(seat) * 0.5}>
              <mesh position={[0, 0, 0]} material={glow(CYAN, 0.9)}><boxGeometry args={[0.7, 0.08, 0.5]} /></mesh>
              <mesh position={[-0.33, 0.35, 0]} material={glow(CYAN, 0.9)}><boxGeometry args={[0.08, 0.7, 0.5]} /></mesh>
            </group>
          )}
          {/* the Mach plate on the nose */}
          <group position={[4.4, 0.5, 0.45]} rotation-x={-0.4}>
            <mesh material={glow(mach > 0.02 ? CYAN : "#2a3040", q(0.2 + 0.6 * mach))}><boxGeometry args={[1.5, 0.03, 0.02]} /></mesh>
          </group>
        </Hit>
      </group>
      {alt > 0 && <group position={[3.6, 1.7, 1.6]} scale={0.6}><Altimeter3D k={alt} lit={alt} /></group>}
      <QMark k={ask} position={podAt(2.4, 1.6)} s={0.9} />
      <Tick k={tick} position={podAt(2.4, 1.5)} s={1.1} />
      <mesh position={[0, -60, 0]} material={glow(TECH.white, 0.01)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Flight;
