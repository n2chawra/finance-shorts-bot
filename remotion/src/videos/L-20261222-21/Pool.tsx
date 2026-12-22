// Pool: the spent fuel pool beside the reactor (after the DOE's Fast Facts about Spent Nuclear Fuel: used fuel is first
// stored in steel-lined concrete pools surrounded by water; more than 90% of its potential energy remains after five
// years in a reactor). A deep pool cut open at the front to show its concrete, steel panels lining it, racks of used
// assemblies on its floor, a crane bridge over it with a hook, an energy gauge beside one assembly, a ghost recycling
// plant with a French flag for the recycling line, and a concrete pad of casks outside.
// Actions: water, glow, racks, racksB, ask, pick, crane, ticks, lift, carry, ripple, deep, lower, steel, concrete, haze,
// cool, bubbles, gaugeOn, rise, full, sliver, glowA, glowB, recycle, loop, plantB, flagpole, flag, pelletsRound, cross,
// cask, caskB, lid, pad, rows, sky.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, BACK, lerpV, type Anchor } from "./kit";
import { CHER, Cross, flowPts, HOT, Pellet, pct, MET, Tint } from "./reactor";

const RX = 7, RZ = 3;
const FLOOR = -10;
const ONE: V3 = [0, FLOOR + 2.4, 2.4];
const PAD: V3 = [20, 0, 2];

const Pool: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, fig } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const LEFT = pct(fig.left) || 0;
  const water = has("water") || has("ripple") ? 1 : 1;
  const ripT = Math.max(has("ripple") && on("ripple") ? f - at("ripple") : -1, has("water") && on("water") ? f - at("water") : -1);
  const blue = Math.max(k("glow", 30), 0.35);
  const racks = has("racks") ? Math.max(k("racks", 30), k("racksB", 30)) : 1;
  const racksWide = has("racksB") ? k("racksB", 30) : 1;
  const ask = k("ask", 12);
  const pick = Math.max(k("pick", 16), 0) * (has("lower") ? 1 - k("lower", 20) : 1);
  const craneX = has("crane") ? -6 + 6 * k("crane", 40) : 0;
  const ticks = has("ticks") && on("ticks") ? Math.min(5, Math.floor((f - at("ticks")) / 6) + 1) : 0;
  // the carried assembly: rises on the hook, glides, lowers into the slot
  const lift = k("lift", 24), carry = k("carry", 30), lower = k("lower", 30);
  const carriedOn = has("lift") && !has("cask");
  const cStart: V3 = [-5.5, FLOOR + 2.4, -1.2], cEnd: V3 = [ONE[0] + 1.3, FLOOR + 2.4, ONE[2]];
  const cPos: V3 = [lerpV(cStart, cEnd, carry)[0], FLOOR + 2.4 + 4 * lift - 4 * lower, lerpV(cStart, cEnd, carry)[2]];
  const deep = k("deep", 30);
  const steel = has("steel") ? k("steel", 40) : 1;
  const concrete = has("concrete") ? k("concrete", 20) : 0.6;
  const haze = has("haze") || has("cool") ? Math.max(k("haze", 16), 0.8) * (1 - k("cool", 40)) : 0;
  const bubbles = k("bubbles", 16);
  const gaugeOn = k("gaugeOn", 16);
  const gaugeLv = has("rise") ? LEFT * (0.2 * k("rise", 20) + 0.8 * k("full", 30)) : has("full") ? LEFT * k("full", 30) : 0;
  const sliver = k("sliver", 16);
  const warmA = Math.max(k("glowA", 20), k("glowB", 16) * 0.6);
  const rec = Math.max(k("recycle", 30), 0), loopK = Math.max(k("loop", 20), k("pelletsRound", 20));
  const plantB = k("plantB", 20), pole = k("flagpole", 16), flag = k("flag", 16), cross = k("cross", 12);
  const cask = k("cask", 20), caskB = k("caskB", 20), lid = k("lid", 14), padK = k("pad", 30), rows = k("rows", 30);
  const anchors: Record<string, Anchor> = {
    pool: { look: [0, -3.5, 0], dir: [0.2, 0.6, 1], d: 27 },
    racks: { look: [0, FLOOR + 1.5, 0], dir: [0.1, 0.75, 0.8], d: 15 },
    one: { look: [ONE[0], ONE[1] + 0.8, ONE[2]], dir: [0.15, 0.9, 1], d: 12 },
    gauge: { look: [ONE[0] + 1.6, ONE[1] + 0.8, ONE[2] + 0.4], dir: [0.1, 0.8, 1], d: 9 },
    bridge: { look: [craneX, 1.5, 0], dir: [0.3, 0.45, 1], d: 15 },
    carry: { look: [-2.5, FLOOR + 4, 1], dir: [0.2, 0.3, 1], d: 11 },
    wall: { look: [0, -4, -RZ - 1], dir: [0.15, 0.15, 1], d: 14 },
    recycle: { look: [9, 1.5, 4], dir: [0.15, 0.3, 1], d: 16 },
    pad: { look: [PAD[0], 1.4, PAD[2]], dir: [0.3, 0.35, 1], d: 18 },
  };
  const pos = (n: string): V3 => n === "gauge" ? [ONE[0] + 2.4, ONE[1] + 2.9, ONE[2] + 0.4] : anchors[n]?.look ?? [0, 0, 0];
  const signP: V3 = [-6, 4, -RZ];
  const slots: [number, number][] = [];
  for (let i = -5; i <= 5; i++) for (let j = -2; j <= 2; j++) slots.push([i, j]);
  const nRack = Math.round(slots.length * racks * (has("racksB") ? 0.5 + 0.5 * racksWide : 1));
  const recPath: V3[] = [[ONE[0], 1, ONE[2]], [6, 3, 4], [10, 3, 4.5], [12, 1, 4], [10, 0.5, 5.5], [6, 1, 5]];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="pool" backdrop={BACK} floor={false} bloom={1.25} fov={38}
      dust={{ c: [0, -4, 0], r0: 8, r1: 26, size: 0.07, color: "#9fd4ff" }}>
      <Focus at={anchors.one!.look} range={6} />
      <directionalLight position={[-8, 14, 10]} intensity={1.8} />
      <pointLight position={[0, -1.5, -1]} intensity={q(1.2 + 2 * blue, 10)} distance={20} color={CHER} />
      {/* the deck round the pool and the concrete walls (cut open at the front) */}
      {[[-RX - 2, 0], [RX + 2, 0]].map(([x], i) => <mesh key={i} position={[x!, FLOOR / 2, 0]} material={mat("clay", "#8a8780")}><boxGeometry args={[4, -FLOOR + 0.6, RZ * 2 + 8]} /></mesh>)}
      <mesh position={[0, FLOOR / 2, -RZ - 2]} material={mat("clay", "#8a8780")}><boxGeometry args={[RX * 2, -FLOOR + 0.6, 4]} /></mesh>
      <mesh position={[0, FLOOR - 1.5, 0]} material={mat("clay", "#7a776f")}><boxGeometry args={[RX * 2 + 8, 3, RZ * 2 + 8]} /></mesh>
      {/* the cut edge: the concrete's thickness at the front */}
      <mesh position={[RX + 2, FLOOR / 2, RZ + 2]} material={mat("clay", "#a7a39a", { emissive: "#ffe2b0", emissiveIntensity: q(0.25 * concrete) })}><boxGeometry args={[4.02, -FLOOR + 0.62, 0.05]} /></mesh>
      <mesh position={[-RX - 2, FLOOR / 2, RZ + 2]} material={mat("clay", "#a7a39a", { emissive: "#ffe2b0", emissiveIntensity: q(0.25 * concrete) })}><boxGeometry args={[4.02, -FLOOR + 0.62, 0.05]} /></mesh>
      <mesh position={[0, FLOOR - 1.5, RZ + 4]} material={mat("clay", "#a7a39a", { emissive: "#ffe2b0", emissiveIntensity: q(0.25 * concrete) })}><boxGeometry args={[RX * 2 + 8, 3.02, 0.05]} /></mesh>
      <mesh position={[0, 0.1, 0]} material={mat("clay", "#6e6c66")}><boxGeometry args={[RX * 2 + 16, 0.2, 0.01]} /></mesh>
      {/* steel panels lining the pool, sliding into place */}
      {Array.from({ length: 7 }, (_, i) => {
        const s = Math.max(0, Math.min(1, steel * 7 - i));
        return <mesh key={i} position={[-RX + 1 + i * 2, FLOOR / 2 + 6 * (1 - s), -RZ - 0.02]} material={mat("brushed", "#6f7784", { ...MET, emissive: CHER, emissiveIntensity: q(0.05 * blue) })}><boxGeometry args={[1.94, -FLOOR, 0.05]} /></mesh>;
      })}
      <mesh position={[0, FLOOR + 0.02, 0]} rotation-x={-Math.PI / 2} material={mat("brushed", "#aab2be", MET)}><planeGeometry args={[RX * 2, RZ * 2]} /></mesh>
      {/* the depth marker */}
      {Array.from({ length: 10 }, (_, i) => <mesh key={`dm${i}`} position={[RX - 0.6, -0.5 - i, -RZ + 0.05]} material={glow(TECH.amber, q(0.15 + 0.85 * Math.max(0, Math.min(1, deep * 10 - i))))}><boxGeometry args={[i % 5 === 4 ? 0.8 : 0.4, 0.06, 0.02]} /></mesh>)}
      <Hit f={f} hit={hitFrames(b)} amp={0.01}>
        {/* the racks of assemblies */}
        {slots.slice(0, nRack).map(([i, j], n) => {
          const isOne = i === 0 && j === 2;
          const up = isOne ? 1.2 * pick : 0;
          return (
            <group key={n} position={[i * 1.2, FLOOR + 2.4 + up, j * 1.2]}>
              <mesh material={mat("brushed", "#7c8490", { ...MET, emissive: isOne ? HOT : CHER, emissiveIntensity: q(isOne ? 0.1 + 0.5 * warmA : 0.05 * blue) })}><boxGeometry args={[0.7, 4.6, 0.7]} /></mesh>
              <mesh position={[0, 2.45, 0]} material={mat("brushed", "#d6dbe3", MET)}><boxGeometry args={[0.76, 0.2, 0.76]} /></mesh>
            </group>
          );
        })}
        {/* the rack frame */}
        <mesh position={[0, FLOOR + 0.25, 0]} material={mat("brushed", "#7d8696", MET)}><boxGeometry args={[13.6, 0.4, 6.4]} /></mesh>
        {/* the carried assembly and the crane */}
        {carriedOn && lower < 0.98 && <mesh position={cPos} material={mat("brushed", "#b8bec9", { ...MET, emissive: CHER, emissiveIntensity: 0.3 })}><boxGeometry args={[0.7, 4.6, 0.7]} /></mesh>}
        <group position={[craneX + (carriedOn ? cPos[0] : 0), 2.2, 0]}>
          <mesh material={mat("clay", "#d8a531")}><boxGeometry args={[1.2, 0.8, RZ * 2 + 6]} /></mesh>
          <mesh position={[0, 0.5, 0]} material={mat("brushed", "#3a404b", MET)}><boxGeometry args={[1.4, 0.3, 1.4]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0.65, 0.1, -2 + i]} material={glow(TECH.lime, i < ticks ? 1 : 0.15)}><boxGeometry args={[0.05, 0.3, 0.3]} /></mesh>)}
        </group>
        {carriedOn && <mesh position={[craneX + cPos[0], (2 + cPos[1] + 2.3) / 2, cPos[2]]} material={mat("brushed", "#2a2f38", MET)}><boxGeometry args={[0.05, Math.max(0.1, 2 - cPos[1] - 2.3), 0.05]} /></mesh>}
        {/* heat haze and bubbles over the racks */}
        {haze > 0.02 && Array.from({ length: 10 }, (_, i) => { const u = ((f * 0.01 + i / 10) % 1); return <mesh key={i} position={[(i - 5) * 1.3, FLOOR + 5.2 + u * 3, 0]} material={glow(HOT, q(0.3 * haze * (1 - u)))}><torusGeometry args={[0.3 + 0.4 * u, 0.03, 6, 20]} /></mesh>; })}
        {bubbles > 0.02 && Array.from({ length: 18 }, (_, i) => { const u = ((f * 0.008 + i / 18) % 1); return <mesh key={`b${i}`} position={[(i % 9 - 4) * 1.4, FLOOR + 5 + u * 9.5, (i % 3 - 1) * 1.2]} material={glow("#e8f6ff", q(0.7 * bubbles))}><sphereGeometry args={[0.08, 8, 6]} /></mesh>; })}
        {/* the energy gauge beside the picked assembly */}
        {gaugeOn > 0.02 && (
          <group position={[ONE[0] + 1.6, ONE[1] - 1.4 + 1.2 * pick, ONE[2] + 0.4]} scale={[1, q(gaugeOn), 1]}>
            <mesh position={[0, 1.6, -0.05]} material={mat("glossy", "#0b1020")}><boxGeometry args={[0.8, 3.4, 0.08]} /></mesh>
            <mesh position={[0, 0.05 + 1.5 * gaugeLv, 0]} material={glow(TECH.lime, 0.95)}><boxGeometry args={[0.6, 3 * gaugeLv + 0.01, 0.06]} /></mesh>
            {sliver > 0.02 && <mesh position={[0, 0.05 + 3 * LEFT + 1.5 * (1 - LEFT), 0.02]} material={glow("#2a2f3a", q(sliver))}><boxGeometry args={[0.62, 3 * (1 - LEFT) + 0.01, 0.06]} /></mesh>}
          </group>
        )}
        {/* the question mark */}
        {ask > 0.02 && (
          <group position={[0, 3 + 0.8 * ask, 2]} scale={q(1.6 * ask)}>
            <mesh material={glow(TECH.amber, 1)}><torusGeometry args={[0.35, 0.08, 8, 24, Math.PI * 1.3]} /></mesh>
            <mesh position={[0.05, -0.55, 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.14, 0.35, 0.1]} /></mesh>
            <mesh position={[0.05, -0.95, 0]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
          </group>
        )}
      </Hit>
      {/* the water */}
      {water > 0.02 && (
        <mesh position={[0, -0.02, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[RX * 2 - 0.05, RZ * 2 - 0.05]} />
          <Tint c="#3a9ad8" o={0.22 + 0.1 * blue} />
        </mesh>
      )}
      {ripT >= 0 && [0, 1, 2].map((i) => { const u = ((ripT / 50 + i / 3) % 1); return <mesh key={`r${i}`} position={[0, 0.02, 0]} rotation-x={-Math.PI / 2} material={glow("#cfeaff", q(0.5 * (1 - u)))}><ringGeometry args={[0.4 + 6 * u, 0.48 + 6 * u, 48]} /></mesh>; })}
      {/* recycling: a track out to a ghost plant and back to fresh pellets */}
      {rec > 0.02 && (
        <group>
          {flowPts(recPath, 0, 30, 0).slice(0, Math.round(30 * rec)).map((pt, i) => <mesh key={i} position={pt} material={glow(cross > 0.3 ? "#5a3a3a" : TECH.cyan, 0.8)}><sphereGeometry args={[0.1, 8, 6]} /></mesh>)}
          {loopK > 0.02 && flowPts(recPath, f, 6, 0.01).map((pt, i) => <Pellet key={`p${i}`} r={0.16} hot={0.5} position={pt} />)}
          <mesh position={[6, 0.6, 5]} material={mat("brushed", "#9aa3b2", MET)}><boxGeometry args={[1.4, 0.12, 1]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => <Pellet key={`t${i}`} r={0.14} position={[5.5 + i * 0.25, 0.85, 5]} />)}
          {plantB > 0.02 && (
            <group position={[12, 0, 4]}>
              <mesh position={[0, 1.6 * plantB, 0]} material={mat("glass", "#a8c8f0", { transparent: true, opacity: q(0.3 * plantB), depthWrite: false })}><boxGeometry args={[4, 3.2 * plantB, 3]} /></mesh>
              {pole > 0.02 && <mesh position={[1.6, 3.2 + 1.2 * pole, 0]} material={mat("brushed", "#d0d5de", MET)}><cylinderGeometry args={[0.05, 0.05, 2.4 * pole, 8]} /></mesh>}
              {flag > 0.02 && ["#1f4fb4", "#f4f4f4", "#e0353a"].map((c, i) => <mesh key={i} position={[1.95 + i * 0.36, 4.1 + 0.4 * flag, 0]} rotation-y={0.15 * Math.sin(f * 0.15 + i)} material={mat("clay", c)}><boxGeometry args={[0.36, 0.7 * flag, 0.02]} /></mesh>)}
            </group>
          )}
          <Cross k={cross} s={2} position={[8.5, 3.2, 5]} />
        </group>
      )}
      {/* the cask pad outside */}
      {(has("cask") || has("pad") || has("rows")) && (
        <group>
          {/* the oldest assembly into its can and cask, by the pool */}
          <group position={[10, 0, -1]}>
            {cask > 0.02 && <mesh position={[0, 2.4 + 3 * (1 - cask), 0]} material={mat("brushed", "#c3c9d3", { ...MET, transparent: true, opacity: 0.85 })}><cylinderGeometry args={[0.6, 0.6, 4.8, 24]} /></mesh>}
            {caskB > 0.02 && padK < 0.5 && <mesh position={[0, 2.5, 0]} scale={[1, q(caskB), 1]} material={mat("clay", "#a6a39b")}><cylinderGeometry args={[1.3, 1.3, 5, 32]} /></mesh>}
            {lid > 0.02 && padK < 0.5 && <mesh position={[0, 5.2 + 1.5 * (1 - lid), 0]} material={mat("brushed", "#8d96a6", MET)}><cylinderGeometry args={[1.35, 1.35, 0.3, 32]} /></mesh>}
          </group>
          <mesh position={[PAD[0], 0.1, PAD[2]]} material={mat("clay", "#8e8b84")}><boxGeometry args={[14, 0.2, 9]} /></mesh>
          {padK > 0.02 && <group position={[lerpV([10, 0, -1], [PAD[0] - 4.5, 0, PAD[2] - 2.5], padK)[0], 0, lerpV([10, 0, -1], [PAD[0] - 4.5, 0, PAD[2] - 2.5], padK)[2]]}>
            <mesh position={[0, 2.5, 0]} material={mat("clay", "#a6a39b")}><cylinderGeometry args={[1.3, 1.3, 5, 32]} /></mesh>
            <mesh position={[0, 5.15, 0]} material={mat("brushed", "#8d96a6", MET)}><cylinderGeometry args={[1.35, 1.35, 0.3, 32]} /></mesh>
          </group>}
          {Array.from({ length: 8 }, (_, i) => {
            const s = Math.max(0, Math.min(1, rows * 8 - i));
            return s > 0.02 ? <group key={i} position={[PAD[0] - 1.5 + (i % 4) * 3, 0, PAD[2] - 2.5 + Math.floor(i / 4) * 3.4]} scale={[1, q(s), 1]}>
              <mesh position={[0, 2.5, 0]} material={mat("clay", "#a6a39b")}><cylinderGeometry args={[1.3, 1.3, 5, 32]} /></mesh>
              <mesh position={[0, 5.15, 0]} material={mat("brushed", "#8d96a6", MET)}><cylinderGeometry args={[1.35, 1.35, 0.3, 32]} /></mesh>
            </group> : null;
          })}
          {k("sky", 30) > 0.02 && <mesh position={[PAD[0], 14, -10]} material={glow("#ffd9a8", q(0.35 * k("sky", 30)))}><sphereGeometry args={[2, 20, 14]} /></mesh>}
        </group>
      )}
      <SignBoard b={b} at={signP} w={4} h={1} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.5} figH={() => 0.45} />
    </Shot>
  );
};
export default Pool;
