// Bench: a key cutter's counter. The video's own key (the same cuts as the lock's bottom tumblers, lock.tsx RIGHT) lies
// big on a green cutting mat under a lamp; a steel depth gauge with stepped notches; a key duplicating machine (a
// pointer that rides along the original's cuts, a cutting wheel beside it that carves the same cuts into a blank, both
// keys clamped in one carriage). Depths are drawn as bars and ghost tumblers, never as typed numbers.
// Actions: keydrop, lamp, spin, edge, cutsweep, deep, shallow, ghoststacks, ghostlock, gauge, gaugefit, bars, barsweep,
// sinklow, holdhigh, compare, machine, clampkeys, tracer, trace, carriage, grind, sparks, carve, done.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, q, qs, Shot, SignBoard, useBeat, Words, LAB, type Anchor } from "./kit";
import { bump, DeskLamp } from "./acts";
import { chamberX, Key, keyEdge, keyPinLen, RIGHT, STEP, TOP, TIP } from "./lock";

const DEEP = 1, SHALLOW = 2; // chamber 1 has the deepest cut, chamber 2 the shallowest

const Bench: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const drop = has("keydrop") ? k("keydrop", 16) : 1;
  const spin = has("spin") ? 0.5 * (1 - k("spin", 24)) : 0;
  const lamp = has("lamp") ? 0.5 * (1 - k("lamp", 24)) : 0;
  const edge = Math.max(k("edge", 16), 0);
  const sweep = has("cutsweep") ? Math.min(1, Math.max(0, (f - at("cutsweep")) / 40)) : -1;
  const deep = k("deep", 14), shallow = k("shallow", 14);
  const ghosts = Math.max(k("ghoststacks", 18), k("sinklow", 14), k("holdhigh", 14));
  const ghostLock = k("ghostlock", 20);
  const gauge = has("gauge") ? k("gauge", 20) : has("gaugefit") ? 1 : 0;
  const fit = k("gaugefit", 24);
  const bars = k("bars", 20);
  const barSweep = has("barsweep") ? Math.min(1, Math.max(0, (f - at("barsweep")) / 36)) : -1;
  const sink = k("sinklow", 20), hold = k("holdhigh", 14), cmp = k("compare", 20);
  const mach = has("machine") ? k("machine", 22) : 0;
  const clamp = k("clampkeys", 16);
  const traceT = has("trace") || has("tracer") ? Math.min(1, Math.max(0, (f - Math.min(at("tracer"), at("trace"))) / 110)) : 0;
  const carriage = has("carriage") ? Math.min(1, Math.max(0, (f - at("carriage")) / 90)) : traceT;
  const grind = has("grind") && f >= at("grind") ? 1 : 0;
  const sparks = has("sparks") && f >= at("sparks") ? 1 : 0;
  const carve = has("carve") ? Math.min(1, Math.max(0, (f - at("carve")) / 60)) : 0;
  const done = k("done", 20);
  // the blank's cuts appear as the pointer passes each one (carve)
  const blankCuts = RIGHT.map((d, i) => (carve > (i + 0.5) / 5 || done > 0.02 ? d : 0));
  const keyAt: V3 = [0, 0.5 + 2 * (1 - drop), 0];
  const anchors: Record<string, Anchor> = {
    key: { look: [-1.6, 0.5, 0], dir: [0.1, 0.8, 0.7], d: 14 },
    edge: { look: [-2.6, 1.0, 0], dir: [0.05, 0.35, 1], d: 11 },
    gauge: { look: [-2.2, 0.6, -2.6], dir: [0.05, 0.6, 1], d: 10 },
    machine: { look: [-2, 0.8, 0], dir: [0.3, 0.5, 1], d: 14 },
    tracer: { look: [-2.6 + 4.2 * (0.5 - carriage), 1.6, 3.2], dir: [0.1, 0.4, 1], d: 10 },
    wheel: { look: [-2.6 + 4.2 * (0.5 - carriage), 1.6, -3.2], dir: [0.1, 0.4, 1], d: 10 },
  };
  const pos = (n: string): V3 => n === "gauge" ? [-5.5, 2.2, -2.6] : anchors[n]?.look ?? [0, 1, 0];
  const signP: V3 = [3.6, 4.2, -4.4];
  const steel = mat("white", "#c3c8d0", { metalness: 0.3, roughness: 0.4 });
  const ghostPin = (i: number, extra = 0) => {
    const y = 0.5 + keyEdge(chamberX(i), RIGHT) + extra;
    return <mesh key={`g${i}`} position={[chamberX(i), y + keyPinLen(RIGHT[i]!) / 2 + 0.05, 0.1]} material={glow(i === DEEP ? TECH.amber : i === SHALLOW ? TECH.cyan : "#cfe6ff", q(0.45 * ghosts))}><cylinderGeometry args={[0.15, 0.15, keyPinLen(RIGHT[i]!), 16]} /></mesh>;
  };
  return (
    <Shot p={p} b={b} anchors={anchors} seed="bench" backdrop={LAB} bloom={1.15} fov={36}
      dust={{ c: [-2, 2, 0], r0: 6, r1: 18, size: 0.06, color: "#d6ffe8" }}>
      <Focus at={anchors.edge!.look} range={5} />
      <directionalLight position={[-4, 12, 8]} intensity={1.1} />
      <pointLight position={[-3, 6, 3]} intensity={1.5} distance={16} color="#fff1d6" />
      {/* the counter and its green cutting mat with a grid */}
      <mesh position={[-1, -0.3, 0]}><BevelGeometry args={[22, 0.5, 12]} /><Grain k="counter" c="#3a332c" /></mesh>
      <mesh position={[-1.5, 0.0, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#1f5e44")}><planeGeometry args={[13, 8]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={`gx${i}`} position={[-8 + i, 0.01, 0]} rotation-x={-Math.PI / 2} material={glow("#3b8f6a", 0.5)}><planeGeometry args={[0.02, 8]} /></mesh>)}
      {Array.from({ length: 9 }, (_, i) => <mesh key={`gz${i}`} position={[-1.5, 0.01, -4 + i]} rotation-x={-Math.PI / 2} material={glow("#3b8f6a", 0.5)}><planeGeometry args={[13, 0.02]} /></mesh>)}
      <Hit f={f} hit={hitFrames(b)} amp={0.01}>
        {/* the key, lying on its side on the mat (blade in the x-y plane, standing on its back edge) */}
        {mach < 0.5 && (
          <group position={keyAt} rotation-y={spin} rotation-x={-0.08}>
            <Key cuts={RIGHT} glowK={0.3 * edge} />
            {sweep >= 0 && sweep < 1 && <mesh position={[TIP + (0.4 - TIP) * (1 - sweep), keyEdge(TIP + (0.4 - TIP) * (1 - sweep), RIGHT) + 0.06, 0.1]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.1, 10, 8]} /></mesh>}
            {deep > 0.02 && <mesh position={[chamberX(DEEP), TOP - STEP * RIGHT[DEEP]! + 0.12, 0.1]} material={glow(TECH.amber, q(0.8 * deep))}><boxGeometry args={[0.32, 0.24, 0.04]} /></mesh>}
            {shallow > 0.02 && <mesh position={[chamberX(SHALLOW), TOP - STEP * RIGHT[SHALLOW]! + 0.06, 0.1]} material={glow(TECH.cyan, q(0.8 * shallow))}><boxGeometry args={[0.32, 0.12, 0.04]} /></mesh>}
            {ghosts > 0.02 && RIGHT.map((_, i) => ghostPin(i, i === DEEP && has("sinklow") ? 0.5 * (1 - sink) : i === SHALLOW && has("holdhigh") ? 0.15 * bump(b, "holdhigh", 24) : 0))}
            {ghostLock > 0.02 && <mesh position={[-2.6, 1.6, -0.2]} material={mat("glass", "#d7ecff", { opacity: q(0.25 * ghostLock) })}><BevelGeometry args={[5.4, 2.0, 0.5]} /></mesh>}
            {cmp > 0.02 && [DEEP, SHALLOW].map((i, j) => <mesh key={i} position={[1.4 + j * 0.6, 0.7 + keyPinLen(RIGHT[i]!) / 2 + (j ? 0.3 : -0.1), 0.3]} material={glow(j ? TECH.cyan : TECH.amber, q(0.8 * cmp))}><cylinderGeometry args={[0.15, 0.15, keyPinLen(RIGHT[i]!), 16]} /></mesh>)}
          </group>
        )}
        {/* the depth gauge: a steel plate with stepped notches, and a bar per cut */}
        {gauge > 0.02 && (
          <group position={[-2.6, 0.05, -2.6 - 3 * (1 - gauge)]}>
            <mesh position={[0, 0.5, 0]} material={steel}><BevelGeometry args={[6.4, 1.0, 0.5]} /></mesh>
            {Array.from({ length: 5 }, (_, d) => <mesh key={d} position={[-2.6 + d * 1.3, 1.02 - 0.05 * d, 0.05]} material={mat("glossy", "#14181e")}><boxGeometry args={[0.9, 0.06 + 0.1 * d, 0.52]} /></mesh>)}
            {bars > 0.02 && RIGHT.map((d, i) => {
              const lit = barSweep >= 0 ? Math.min(1, Math.max(0, barSweep * 5 - i)) : 1;
              return <mesh key={`b${i}`} position={[chamberX(i) + 2.6, 1.0 + (0.25 + 0.22 * d) * bars / 2, 0.3]} material={glow(d >= 3 ? TECH.amber : TECH.cyan, q(0.3 + 0.6 * lit))}><boxGeometry args={[0.3, (0.25 + 0.22 * d) * bars, 0.1]} /></mesh>;
            })}
            {fit > 0.02 && <group position={[0, 1.0, 1.0 - 0.6 * fit]} rotation-x={-Math.PI / 2}><Key cuts={RIGHT} /></group>}
          </group>
        )}
        {/* the key machine: base, carriage with two jaws, the pointer and the cutting wheel */}
        {mach > 0.02 && (
          <group position={[-2, 0, 0]} scale={qs(0.6 + 0.4 * mach)}>
            <mesh position={[0, 0.6, 0]} material={mat("glossy", "#9c2b25")}><BevelGeometry args={[11, 1.2, 9]} /></mesh>
            <group position={[4.2 * (0.5 - carriage), 1.4, 0]}>
              <mesh material={steel}><BevelGeometry args={[7, 0.3, 8]} /></mesh>
              <group position={[0, 0.3 + 0.2 * (1 - clamp), 3.2]} rotation-x={-Math.PI / 2}><Key cuts={RIGHT} /></group>
              <group position={[0, 0.3 + 0.2 * (1 - clamp) + 0.5 * done, -3.2]} rotation-x={-Math.PI / 2}><Key cuts={blankCuts} glowK={0.4 * done} /></group>
            </group>
            {/* the pointer (fixed) rides the original's edge; the wheel (fixed) cuts the blank */}
            <mesh position={[-0.6, 2.4, 3.2 - 0.55 + 0.1 * Math.sin(traceT * 40)]} rotation-x={Math.PI / 2} material={mat("white", "#e0e4ea")}><coneGeometry args={[0.18, 0.9, 16]} /></mesh>
            <group position={[-0.6, 2.4, -3.2 - 1.3]} rotation-x={Math.PI / 2}>
              <mesh rotation-y={grind ? f * 0.8 : 0} material={mat("white", "#8b93a1")}><cylinderGeometry args={[1.1, 1.1, 0.25, 40]} /></mesh>
              {Array.from({ length: 24 }, (_, i) => <mesh key={i} rotation-y={(grind ? f * 0.8 : 0) + (i * Math.PI) / 12} position={[0, 0, 0]}><boxGeometry args={[2.3, 0.27, 0.05]} /><meshStandardMaterial color="#5b6370" /></mesh>)}
            </group>
            {sparks > 0 && Array.from({ length: 14 }, (_, i) => {
              const u = ((f * 0.07 + i / 14) % 1);
              return <mesh key={i} position={[-0.6 + 2.5 * u * Math.cos(i), 2.2 + 1.2 * u * Math.sin(i * 1.7), -3.4 + 1.5 * u]} material={glow("#ffcf6a", q(1 - u))}><sphereGeometry args={[0.05, 6, 4]} /></mesh>;
            })}
          </group>
        )}
      </Hit>
      <DeskLamp position={[-9.5, 0, -3]} swing={lamp} />
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Bench;
