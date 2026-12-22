// Core: inside Unit Four's containment, the reactor vessel cut open on its front quarter (after the NRC's
// pressurized-water-reactor diagram: fuel assemblies in the core inside the vessel, control rods entering from the
// drives on its lid, pumped water flowing up through the core and out of the hot-leg nozzle). The containment's curved
// concrete wall and a steel deck around it, a power gauge and a clock on a panel, a name plate on the flange.
// Actions (params.moments `do`): open, flow, flowB, bubbleup, glow, bright, dim, heat, plate, crods, crodsB, spider,
// soak, soakB, hang, insert, between, withdraw, rods, grid, cage, rodup, pellets, rodback, split, splitB, sparkC, gauge,
// steady, clock, pumps, hotleg, flame, smoke, ask, seal.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BACK, Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { CHER, Cross, Dial, Flame, FuelRod, HOT, Pipe, RED, Smoke, Vessel, MET, Tint } from "./reactor";
import { flowPts } from "./reactor";

const ROD_AT: V3 = [0, 4.4, 0.2];

const Core: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const cut = has("open") ? k("open", 26) : 1;
  const flowK = 0.4 + 0.3 * Math.max(k("flow", 16), k("bubbleup", 16)) + 0.3 * k("flowB", 16);
  const glowK = 0.45 + 0.35 * Math.max(k("glow", 16), k("bright", 16)) - 0.25 * k("dim", 20);
  const bright = Math.max(k("bright", 20) - k("dim", 24) * 0.6, 0);
  // control rods: their insertion (0 out .. 1 in)
  let rods = 0.25;
  if (has("insert")) rods = 0.25 + 0.45 * k("insert", 30);
  if (has("between")) rods = Math.max(rods, 0.25 + 0.6 * k("between", 30));
  if (has("withdraw")) rods = rods - 0.22 * k("withdraw", 30);
  const hang = has("hang") && on("hang") ? 0.02 * Math.sin(since("hang") * 0.2) : 0;
  const drivesLit = Math.max(k("crods", 14), k("crodsB", 14), k("spider", 14));
  // sparks of splitting atoms
  const sparks: number[] = [];
  for (const name of ["split", "splitB", "sparkC"]) {
    if (!on(name)) continue;
    const s = since(name);
    for (let i = 0; i < 10; i++) sparks.push(((s + i * 7) % 40) / 40);
  }
  // the lifted rod
  const up = has("rodup") ? k("rodup", 24) * (1 - k("rodback", 24)) : 0;
  const see = Math.max(k("pellets", 18) * (1 - k("rodback", 16)), 0);
  const hotRod = k("pellets", 30) * 0.5 + (has("rodback") ? 0.5 * (1 - k("rodback", 20)) : 0);
  const rowsLit = k("rods", 30);
  const gridK = Math.max(k("grid", 20), k("cage", 20));
  const gaugeK = has("gauge") ? 0.15 + 0.6 * k("gauge", 30) + (has("steady") ? 0.05 * (1 - k("steady", 30)) * Math.sin(f * 0.6) : 0.07 * Math.sin(f * 0.5)) : 0.6 + 0.1 * k("steady", 20);
  const steady = k("steady", 20);
  const clockA = has("clock") && on("clock") ? since("clock") * 0.12 : 0;
  const pumps = has("pumps") ? k("pumps", 20) : 0.4;
  const hotleg = Math.max(k("hotleg", 18), k("pumps", 18) * (has("hotleg") ? 1 : 0));
  const flame = has("flame") ? k("flame", 10) : 0;
  const flameX = has("flame") && on("flame") ? Math.min(1, (f - at("flame") - 14) / 10) : 0;
  const smoke = has("smoke") ? k("smoke", 10) : 0;
  const smokeX = has("smoke") && on("smoke") ? Math.min(1, (f - at("smoke") - 14) / 10) : 0;
  const ask = k("ask", 12);
  const seal = k("seal", 14);
  const soak = Math.max(k("soak", 14), k("soakB", 14));
  const heat = Math.max(k("heat", 20), k("bright", 20) * 0.6);
  const sq = Math.max(k("squeeze", 16), k("squeezeB", 16) * 1.3);
  const turnv = has("turnv") ? 0.35 * Math.sin(Math.PI * Math.min(1, (f - at("turnv")) / 90)) * (f >= at("turnv") ? 1 : 0) : 0;
  const crushT = has("crush") && on("crush") ? f - at("crush") : -1;
  const stamp = k("stamp", 8);
  const peek = k("rodpeek", 10) * (has("rodup") ? 1 - k("rodup", 6) : 1);
  if (has("dropin")) rods += 0.12 * k("dropin", 24);
  const anchors: Record<string, Anchor> = {
    core: { look: [0, 3.2, 0.6], dir: [0.2, 0.3, 1], d: 11 },
    vessel: { look: [0, 4.2, 0], dir: [0.45, 0.3, 1], d: 15 },
    rod: { look: [ROD_AT[0], ROD_AT[1] + 2.4 * up, ROD_AT[2] + 0.6], dir: [0.3, 0.1, 1], d: 4.2 },
    crods: { look: [0, 8.6, 0.3], dir: [0.3, 0.35, 1], d: 7.5 },
    outlet: { look: [3.6, 5.6, 0], dir: [0.7, 0.3, 1], d: 12 },
    plate: { look: [-1.9, 7.15, 1.6], dir: [0, 0.2, 1], d: 5 },
    stamp: { look: [0, 7.3, 3.4], dir: [0, 0.6, 1], d: 6 },
    gauge: { look: [-5.2, 4.6, 1.2], dir: [0.1, 0.05, 1], d: 5 },
  };
  const pos = (n: string): V3 => n === "gauge" ? [-5.9, 5.8, 1.3] : n === "plate" ? [-2.2, 7.5, 1.9] : n === "stamp" ? [0, 7.6, 3.6] : anchors[n]?.look ?? [0, 3, 0];
  const signP: V3 = [4.6, 7.8, 1.8];
  const hotPath: V3[] = [[3.4, 5.46, 0], [6, 5.46, 0], [7.5, 5.46, -1.5]];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="core" backdrop={BACK} bloom={1.25} fov={38}
      dust={{ c: [0, 4, 0], r0: 7, r1: 22, size: 0.08, color: "#9fd4ff" }}>
      <Focus at={anchors.core!.look} range={4} />
      <directionalLight position={[-8, 12, 10]} intensity={1.0} />
      <pointLight position={[4, 6, 7]} intensity={1.4} distance={24} color="#cfe0ff" />
      {/* the containment's curved concrete wall behind, and the steel deck */}
      <mesh position={[0, 6, -2]} material={mat("clay", "#2c3038", { side: 1 })}><cylinderGeometry args={[11, 11, 16, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8]} /></mesh>
      <mesh position={[0, 7.0, 0]} rotation-x={-Math.PI / 2} material={mat("brushed", "#3a404b", { ...MET, side: 2 })}><ringGeometry args={[2.7, 7, 48, 1, Math.PI * 1.15, Math.PI * 1.7]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.012}>
        <group position={[0, 0, 0]} scale={[1, 1 - 0.01 * seal, 1]}>
          <Vessel f={f} rotation-y={turnv} lift={0.5 * peek} cut={cut} glowK={glowK} rods={rods + hang} flow={flowK} bright={bright} sparks={sparks} drives={1} />
        </group>
      </Hit>
      {/* the drives light when the control rods are named */}
      {drivesLit > 0.02 && <mesh position={[0, 9.2, 0]}><cylinderGeometry args={[1.2, 1.2, 2.4, 24, 1, true]} /><Tint c={TECH.cyan} o={0.2 * drivesLit} /></mesh>}
      {soak > 0.02 && Array.from({ length: 8 }, (_, i) => {
        const u = (((f - at("soak")) / 24 + i / 8) % 1);
        return <mesh key={i} position={[(i % 3 - 1) * 0.42, 4.6 - 1.2 * (1 - u), 1 - u * 0.8]} scale={q(1 - u)} material={glow("#fff2c8", 0.9)}><sphereGeometry args={[0.07, 8, 6]} /></mesh>;
      })}
      {/* pressure rings squeezing round the vessel */}
      {sq > 0.02 && [2, 4, 6].map((y, i) => <mesh key={`sq${i}`} position={[0, y, 0]} rotation-x={Math.PI / 2} material={glow(TECH.amber, q(0.7 * Math.min(1, sq)))}><torusGeometry args={[3.1 - 0.5 * Math.min(1, sq) + 0.08 * Math.sin(f * 0.3 + i), 0.05, 8, 64]} /></mesh>)}
      {/* bubbles in the core water, crushed */}
      {crushT >= 0 && Array.from({ length: 8 }, (_, i) => { const g = Math.max(0, 1 - crushT / 16); return g > 0.02 ? <mesh key={`cb${i}`} position={[-0.9 + (i % 4) * 0.6, 2 + Math.floor(i / 4) * 1.4, 1.6]} scale={[q(g), q(g * g), q(g)]} material={glow("#e8f6ff", 0.8)}><sphereGeometry args={[0.18, 10, 8]} /></mesh> : null; })}
      {/* the stamped plate on the deck */}
      {stamp > 0.02 && <mesh position={[0, 7.25, 3.4]} rotation-x={-Math.PI / 2} scale={q(1.4 - 0.4 * stamp)} material={glow(RED, q(0.85 * stamp))}><ringGeometry args={[1.7, 1.85, 4, 1, Math.PI / 4]} /></mesh>}
      {/* the grid of the core traced */}
      {gridK > 0.02 && <mesh position={[0, 4.5, 0]} rotation-x={-Math.PI / 2} rotation-z={0.1 * Math.sin(f * 0.02) * k("cage", 30)} material={glow(TECH.cyan, q(0.55 * gridK))}><ringGeometry args={[1.45, 1.55, 4, 1]} /></mesh>}
      {rowsLit > 0.02 && Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[(i - 3) * 0.42, 2.6, 1.05]} material={glow("#ffe0a8", q(0.5 * Math.max(0, Math.min(1, rowsLit * 7 - i))))}><boxGeometry args={[0.06, 3.4, 0.02]} /></mesh>
      ))}
      {/* the lifted rod */}
      {up > 0.02 && (
        <group position={[ROD_AT[0], ROD_AT[1] + 2.6 * up, ROD_AT[2] + 0.9 * up]}>
          <FuelRod L={4} r={0.12} see={see} hot={hotRod} />
          <pointLight intensity={q(2 * see, 10)} distance={3} color="#ffc070" />
        </group>
      )}
      {/* heat shimmer rising off the core */}
      {heat > 0.02 && Array.from({ length: 12 }, (_, i) => {
        const u = ((f * 0.012 + i / 12) % 1);
        return <mesh key={i} position={[(i % 4 - 1.5) * 0.6, 4.6 + u * 2.2, 0.6 + (i % 3) * 0.2]} material={glow(HOT, q(0.35 * heat * (1 - u)))}><torusGeometry args={[0.18 + 0.2 * u, 0.02, 6, 20]} /></mesh>;
      })}
      {/* the hot leg out of the vessel */}
      <Pipe a={[3.4, 5.46, 0]} b={[6, 5.46, 0]} r={0.5} m={mat("brushed", "#8a93a3", MET)} />
      {hotleg > 0.02 && flowPts(hotPath, f, 12, 0.02).map((pt, i) => <mesh key={i} position={[pt[0], pt[1], pt[2] + 0.55]} material={glow(HOT, q(hotleg))}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}
      {/* the coolant pumps at the cold leg: rotors spin */}
      <group position={[-4.2, 5.46, 0]}>
        <mesh material={mat("brushed", "#7f8898", MET)}><cylinderGeometry args={[0.7, 0.7, 1.4, 24]} /></mesh>
        <group rotation-y={f * (0.05 + 0.35 * pumps)}>
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.8, 0]} rotation-y={(i * Math.PI) / 2} material={mat("brushed", "#c9d0db", MET)}><boxGeometry args={[1.2, 0.1, 0.18]} /></mesh>)}
        </group>
      </group>
      {/* the panel: power gauge and clock */}
      <group position={[-5.9, 4.6, 1.3]}>
        <mesh position={[0, 0.5, -0.1]} material={mat("glossy", "#141a26")}><boxGeometry args={[2.4, 3.4, 0.12]} /></mesh>
        <Dial k={gaugeK} r={0.8} position={[0, 1.2, 0]} lit={0.6 + 0.4 * steady} />
        {steady > 0.02 && <mesh position={[0, 1.2, 0.06]} material={glow(TECH.lime, q(0.8 * steady * (1 - ((f - at("steady")) % 30) / 30)))}><ringGeometry args={[0.95, 1.02, 40]} /></mesh>}
        <group position={[0, -0.4, 0]}>
          <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#0b1020")}><cylinderGeometry args={[0.5, 0.5, 0.06, 32]} /></mesh>
          <group position={[0, 0, 0.05]} rotation-z={-clockA}><mesh position={[0, 0.2, 0]} material={glow(TECH.white, 1)}><boxGeometry args={[0.05, 0.4, 0.02]} /></mesh></group>
        </group>
      </group>
      {/* the name plate on the flange */}
      <mesh position={[-2.2, 7.5, 1.85]} material={mat("brushed", "#1d222b", MET)}><boxGeometry args={[2.6, 0.5, 0.06]} /></mesh>
      {k("plate", 12) > 0.02 && <mesh position={[-2.2, 7.22, 1.89]} material={glow(TECH.cyan, q(0.9 * k("plate", 12)))}><boxGeometry args={[2.5, 0.03, 0.02]} /></mesh>}
      {/* nothing burns: ghost flame and smoke, struck out */}
      <Flame f={f} o={flame * (1 - 0.6 * Math.max(0, flameX))} position={[1.6, 7.6, 2.2]} />
      <Cross k={Math.max(0, flameX)} s={1.2} position={[1.6, 8.3, 2.6]} />
      <Smoke o={smoke * (1 - 0.6 * Math.max(0, smokeX))} t={smoke} position={[-1.2, 7.6, 2.2]} />
      <Cross k={Math.max(0, smokeX)} s={1.2} position={[-1.2, 8.6, 2.6]} />
      {/* a question mark */}
      {ask > 0.02 && (
        <group position={[1.8, 6.6 + 0.6 * ask, 2.2]} scale={q(ask)}>
          <mesh material={glow(TECH.amber, 1)}><torusGeometry args={[0.35, 0.08, 8, 24, Math.PI * 1.3]} /></mesh>
          <mesh position={[0.05, -0.55, 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.14, 0.35, 0.1]} /></mesh>
          <mesh position={[0.05, -0.95, 0]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
        </group>
      )}
      <mesh position={[0, -0.4, 0]} material={glow(CHER, 0.05)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Core;
