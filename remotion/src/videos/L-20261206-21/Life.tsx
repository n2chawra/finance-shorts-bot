// Life: a test rig on a lab bench pressing one switch over and over, a counter on its side. Actions (params.moments
// `do`): rig, run (its arm starts pressing), fast (it speeds up), counter (the counter on its side counts up), tick (a
// clock beside it ticks), day, night, cycle (daylight and night flick past the window), rub (the leaves inside rub with a
// spark), see (the switch turns see-through), wear (the contacts dull), dirt (dark specks gather), flicker (the contact
// flickers). Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, type V3 } from "../../three/index";
import { FloorGrid, q, Shot, STEEL, useBeat, Words, type Anchor } from "./kit";
import { AMBER, KeySwitch, LEAF_TOUCH, firstHit, Hit, Wall } from "./kb";

const SW_AT: V3 = [0, 0.1, 0];
const COUNTER: V3 = [1.9, 1.7, 0.2];
const CLOCK: V3 = [-2.4, 2.1, -0.8];

const Life: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 1.3, 0], dir: [0.25, 0.3, 1], d: 6.0 },
    rig: { look: [0, 1.4, 0], dir: [0.35, 0.25, 1], d: 4.0 },
    counter: { look: [1.4, 1.5, 0], dir: [0.2, 0.2, 1], d: 4.0 },
    switch: { look: [0.3, 0.6, 0], dir: [0.6, 0.35, 1], d: 2.8 },
  };
  const pos = (on: string): V3 => on === "counter" ? [COUNTER[0], COUNTER[1], COUNTER[2] + 0.02] : [0.5, 1.6, 0.4];
  const signAt = (): V3 => [0, 3.4, -1.6];
  // the plunger: pressing on "run", faster on "fast"
  const running = (has("run") && f >= at("run")) || has("fast") || has("rub");
  const rate = has("fast") && f >= at("fast") ? 0.55 : has("fast") && !has("run") ? 0.55 : 0.25;
  const phase = running ? (f - (has("run") ? at("run") : 0)) * rate : 0;
  const press = running ? 0.5 - 0.5 * Math.cos(phase) : 0;
  const rigK = has("rig") ? k("rig", 16) : 1;
  // day and night: a window's light swinging between warm day and blue night
  const cyc = has("cycle") && f >= at("cycle") ? 0.5 + 0.5 * Math.sin((f - at("cycle")) * 0.35) : has("night") ? 1 - k("night", 14) : has("day") ? k("day", 14) : 0.3;
  const see = k("see", 14);
  const wear = Math.max(k("wear", 20), has("dirt") ? 1 : 0);
  const rubSpark = has("rub") && press > 0.92 ? 1 : 0;
  const flick = has("flicker") && f >= at("flicker") ? q(Math.abs(Math.sin((f - at("flicker")) * 1.1)), 5) : 0;
  const hand = has("tick") && f >= at("tick") ? Math.floor((f - at("tick")) / 10) * (Math.PI / 6) : 0;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="life" backdrop={STEEL} floor="reflect" bloom={1.15} light={0.8}
      dust={{ c: [0, 1.5, 0], r0: 2.5, r1: 9, size: 0.05, color: "#cfe0ff" }}>
      <Wall z={-4} tint="#5a6a7a" />
      <Block size={[8, 0.1, 4.5]} radius={0.03} material={mat("clay", "#2b2f36", { roughness: 0.6 })} position={[0, -0.05, 0]} />
      <FloorGrid x0={-3.9} x1={3.9} z0={-2.2} z1={2.2} y={0.005} step={0.4} color="#46505e" o={0.5} />
      {/* the window behind: day and night */}
      <mesh position={[0, 3, -3]} material={glow(cyc > 0.5 ? "#ffe2a8" : "#2a3d7a", q(0.35 + 0.4 * Math.abs(cyc - 0.5) * 2, 10))}><planeGeometry args={[5, 2.6]} /></mesh>
      <pointLight position={[0, 3, -2]} intensity={1 + 2 * cyc} distance={8} color={cyc > 0.5 ? "#ffe2a8" : "#6f8fff"} />
      {/* the rig: a frame, a plunger, the counter box */}
      <group scale={[1, rigK, 1]}>
        <Block size={[0.25, 3, 0.25]} radius={0.03} material={mat("brushed", "#8d95a3")} position={[-1.1, 1.5, -0.4]} />
        <Block size={[2.4, 0.25, 0.5]} radius={0.03} material={mat("brushed", "#8d95a3")} position={[0, 2.9, -0.4]} />
        <Block size={[0.6, 0.5, 0.6]} radius={0.05} material={mat("glossy", "#c9472f")} position={[0, 2.55, -0.1]} />
        <mesh position={[0, 2.1 - 0.42 * press, 0]} material={mat("brushed", "#d4d9e2")}><cylinderGeometry args={[0.09, 0.09, 0.8, 16]} /></mesh>
        <mesh position={[0, 1.66 - 0.42 * press, 0]} material={mat("rubber", "#2a2b30")}><cylinderGeometry args={[0.22, 0.22, 0.1, 20]} /></mesh>
        <Block size={[1.4, 0.9, 0.3]} radius={0.05} material={mat("glossy", "#14161c")} position={[COUNTER[0], COUNTER[1], COUNTER[2] - 0.2]} />
        <mesh position={[COUNTER[0], COUNTER[1], COUNTER[2] - 0.04]} material={glow("#0f2a1a", 1)}><planeGeometry args={[1.2, 0.7]} /></mesh>
        {running && <mesh position={[COUNTER[0] + 0.5, COUNTER[1] + 0.32, COUNTER[2]]} material={glow(AMBER, press > 0.9 ? 1 : 0.2)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>}
      </group>
      {/* the switch under test */}
      <Hit f={f} hit={firstHit(b)} amp={0.06}>
      <KeySwitch position={SW_AT} scale={0.75} press={press} touch={press > 0.55 ? 1 : 0} see={see} wear={wear} leafLit={flick} />
      </Hit>
      {(rubSpark || flick > 0.5) && <pointLight position={[SW_AT[0] + LEAF_TOUCH[0] * 0.75, SW_AT[1] + LEAF_TOUCH[1] * 0.75, 0.3]} intensity={4} distance={1.5} color="#ffe6a0" />}
      {has("dirt") && f >= at("dirt") && [0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.36 + 0.03 * i, 0.3 + 0.07 * i, 0.12 - 0.05 * (i % 2)]} material={mat("clay", "#2a1e16")} scale={k("dirt", 16)}><sphereGeometry args={[0.025, 6, 4]} /></mesh>)}
      {/* a clock */}
      {(has("tick") || has("day") || has("night") || has("cycle")) && (
        <group position={CLOCK}>
          <mesh rotation-x={Math.PI / 2} material={mat("white", "#e9edf4")}><cylinderGeometry args={[0.55, 0.55, 0.08, 36]} /></mesh>
          <mesh position={[0, 0, 0.05]} rotation-z={-hand - (has("cycle") && f >= at("cycle") ? (f - at("cycle")) * 0.4 : 0)}><boxGeometry args={[0.03, 0.42, 0.02]} /><meshBasicMaterial color="#1a1c22" /></mesh>
          <mesh position={[0, 0, 0.05]} rotation-z={-hand / 12}><boxGeometry args={[0.04, 0.28, 0.02]} /><meshBasicMaterial color="#1a1c22" /></mesh>
        </group>
      )}
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Life;
