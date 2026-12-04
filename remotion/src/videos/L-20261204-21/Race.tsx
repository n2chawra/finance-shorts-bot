// Race: two lanes side by side on a dark stage: empty space above (a lane of stars), a glass fibre below, a pulse of
// light at the start of each. They race; the one in glass falls behind by the share the sourced speeds give
// (vacuum about 1.5 times faster: the finish marks sit at that ratio). Actions: lanes, ready, go, glasslane, lag,
// ahead (the race), spacego, spacecount, tick, glassgo, glasscount, gap (each lane for one tick of a clock), bar,
// ratio, drag, hold (the gap measured).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, BACK, grainTexture, q, Shot, Stars, useBeat, Words, type Anchor } from "./kit";

const START = -6, FIN = 7;
const YS = 1.4, YG = -0.6; // the lanes' heights
const RATIO = 1.5; // an illustration of the two sourced speeds; the figure on screen comes from params.fig

const Race: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const settled = p.beat.id === "x_ratio";
  const dur = 46;
  const run = (start: number) => Math.max(0, Math.min(1, (f - start) / dur));
  const sGo = has("go") ? at("go") : has("spacego") ? at("spacego") : Infinity;
  const gGo = has("go") ? at("go") : has("glassgo") ? at("glassgo") : Infinity;
  const sx = settled ? FIN : START + (FIN - START) * run(sGo);
  const gx = settled ? START + (FIN - START) / RATIO : START + ((FIN - START) / RATIO) * run(gGo) * (has("go") ? 1 : 1);
  const anchors: Record<string, Anchor> = {
    all: { look: [0.5, 0.4, 0], dir: [0, 0.25, 1], d: 12.5 },
    space: { look: [0.5, YS, 0], dir: [0, 0.2, 1], d: 9 },
    glass: { look: [0.5, YG, 0], dir: [0, 0.2, 1], d: 9 },
    mid: { look: [(gx + FIN) / 2, 0.4, 0], dir: [0, 0.25, 1], d: 7 },
  };
  const pos = (on: string): V3 => on === "space" ? [-4.5, YS + 1.0, 0.3] : on === "glass" ? [-4.5, YG - 1.4, 0.3] : [(gx + FIN) / 2 - 1, 0.5, 0.6];
  const lanes = has("lanes") ? k("lanes", 16) : 1;
  const trail = (x: number, y: number, color: string) => x > START + 0.1 ? <Beam a={[START, y, 0]} b={[x, y, 0]} r={0.04} color={color} o={0.55} /> : null;
  const tickOn = has("tick") && f >= at("tick");
  const hand = tickOn ? Math.min(1, (f - at("tick")) / 30) : 0;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="race" backdrop={BACK} floor="reflect" bloom={1.25} light={0.8}
      dust={{ c: [0, 1, 0], r0: 5, r1: 14, size: 0.07, color: "#9fc8ff" }} fog={{ color: "#03050b", near: 16, far: 40 }}>
      <Stars n={140} r={40} bright={0.6} seed="L0421-race" />
      {/* the space lane: a faint track of stars and rails */}
      <group scale={[1, lanes, 1]}>
        {[-0.35, 0.35].map((dy) => <mesh key={dy} position={[0.5, YS + dy, 0]} material={glow("#3a5a9a", 0.5)}><boxGeometry args={[14, 0.02, 0.02]} /></mesh>)}
        {Array.from({ length: 28 }, (_, i) => <mesh key={`s${i}`} position={[START + 0.5 * i, YS - 0.35, 0]} material={glow("#6f8fd0", 0.6)}><boxGeometry args={[0.02, 0.12, 0.02]} /></mesh>)}
        {/* the glass lane: a thick glass fibre */}
        <mesh position={[0.5, YG, 0]} rotation-z={Math.PI / 2} material={mat("glass", "#9fe0ff", { opacity: 0.35 })}><cylinderGeometry args={[0.32, 0.32, 14, 40]} /></mesh>
        <mesh position={[0.5, YG, 0]} rotation-z={Math.PI / 2} material={glow("#2a8fc8", q(0.35 + 0.4 * (has("glasslane") ? k("glasslane", 14) : 0), 10))}><cylinderGeometry args={[0.12, 0.12, 14, 20]} /></mesh>
        {/* glass rings that tug at the pulse (x_ratio "hold") */}
        {has("hold") && Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[START + 1 + i * 1.4, YG, 0]} rotation-y={Math.PI / 2} material={glow("#bfeaff", q(0.3 + 0.5 * k("hold", 16) * Math.max(0, Math.sin(f * 0.25 - i)), 10))}><torusGeometry args={[0.42, 0.03, 8, 30]} /></mesh>)}
      </group>
      {/* the track floor: lane strips and distance ticks */}
      <mesh position={[0.5, -1.4, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[40, 20]} /><meshStandardMaterial map={grainTexture("track", "#0d1322", 34, 8000, "rgba(150,170,200,0.3)", 1024, 1024, 0.5, 1.2, 8)} roughness={0.8} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={`t${i}`} position={[START + i, -1.39, 0]} rotation-x={-Math.PI / 2} material={glow("#2a4a7a", 0.6)}><planeGeometry args={[0.04, 4]} /></mesh>)}
      {[YS, YG].map((y, j) => <mesh key={`p${j}`} position={[0.5, y, -0.8]} material={mat("glossy", j ? "#0f2a3a" : "#151a33")}><boxGeometry args={[14.4, 1.1, 0.06]} /></mesh>)}
      {/* start and finish marks */}
      {[START, FIN].map((x) => <mesh key={x} position={[x, 0.4, 0]} material={glow(x === START ? "#ffffff" : TECH.amber, 0.7)}><boxGeometry args={[0.04, 3.2, 0.04]} /></mesh>)}
      {/* the pulses and their trails */}
      {trail(sx, YS, "#ffffff")}
      {trail(gx, YG, TECH.cyan)}
      <mesh position={[sx, YS, 0]} material={glow("#ffffff", 1)} scale={has("ready") ? 0.6 + 0.4 * k("ready", 10) : 1}><sphereGeometry args={[0.2, 18, 12]} /></mesh>
      <mesh position={[gx, YG, 0]} material={glow(TECH.cyan, 1)} scale={has("drag") ? 1 - 0.15 * Math.abs(Math.sin(f * 0.3)) * k("drag", 10) : 1}><sphereGeometry args={[0.2, 18, 12]} /></mesh>
      <pointLight position={[sx, YS, 0.6]} intensity={has("ahead") ? 3 + 3 * k("ahead", 12) : 3} color="#ffffff" distance={3} />
      <pointLight position={[gx, YG, 0.6]} intensity={3} color={TECH.cyan} distance={3} />
      {/* the gap bracket between them */}
      {(has("lag") || has("bar") || has("gap")) && (() => {
        const kk = Math.max(k("lag", 16), k("bar", 16), k("gap", 16));
        if (kk < 0.02) return null;
        const y = (YS + YG) / 2;
        return (
          <group>
            <Beam a={[gx, y, 0.1]} b={[gx + (sx - gx) * kk, y, 0.1]} r={0.03} color={TECH.amber} o={1} />
            <mesh position={[gx, y, 0.1]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.04, 0.4, 0.04]} /></mesh>
            <mesh position={[gx + (sx - gx) * kk, y, 0.1]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.04, 0.4, 0.04]} /></mesh>
          </group>
        );
      })()}
      {/* a clock that runs for one second */}
      {tickOn && (
        <group position={[FIN + 1.6, 0.4, 0]}>
          <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#c7ccd6")}><cylinderGeometry args={[0.6, 0.6, 0.1, 40]} /></mesh>
          <mesh position={[0, 0, 0.06]} material={mat("white", "#f2f4f8")}><circleGeometry args={[0.52, 40]} /></mesh>
          <group position={[0, 0, 0.08]} rotation-z={-hand * Math.PI * 2}><mesh position={[0, 0.22, 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.04, 0.44, 0.02]} /></mesh></group>
        </group>
      )}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Race;
