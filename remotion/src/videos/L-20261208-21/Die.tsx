// Die: one die from above at a large scale, its surface a city of repeated processor blocks with a cache band across
// the middle, memory-controller strips along the top and bottom edges and memory stacks beyond them. Actions: die,
// grid, city, pick (one block lifts), open (it opens on a grid of calculators: a Tensor Core), wave, single, wide,
// stream (beads pour in from the memory stacks), tick (a word tile pops out), all, clock.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Dots, FloorGrid, q, Shot, SignBoard, useBeat, VIOLET, Words, type Anchor, Hit, hitFrames } from "./kit";
import { blockAt, BigDie, COOL, DIE, GREEN, Tile } from "./chip";

const PICK = 27, GN = 8;
const MEMS: V3[] = [[-1.5, 0, -(DIE.d / 2 + 1.35)], [1.5, 0, -(DIE.d / 2 + 1.35)], [-1.5, 0, DIE.d / 2 + 1.35], [1.5, 0, DIE.d / 2 + 1.35]];

const Die: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const B0 = blockAt(PICK);
  const gridT = on("grid") ? (f - at("grid")) / 3 : -1;
  const waveOn = on("wave") || on("clock") || on("all");
  const tone = (i: number) => {
    const r = Math.floor(i / DIE.cols);
    let v = 0.15 + 0.2 * k("die", 12);
    if (gridT >= 0) v = Math.max(v, gridT > r ? 0.55 : 0.15);
    if (on("city")) v = Math.max(v, 0.3 + 0.4 * (Math.floor(f / 4 + rnd("city", i) * 9) % 3 === 0 ? 1 : 0));
    if (waveOn) v = Math.max(v, 0.3 + 0.6 * Math.max(0, Math.cos((r - (f - at("wave", at("clock", at("all", 0)))) * 0.25) * 0.9)));
    if (on("all")) v = Math.max(v, 0.75);
    if (on("clock")) v = Math.max(v, 0.5 + 0.5 * (Math.floor((f - at("clock")) / 6) % 2));
    if (i === PICK && (has("pick") || has("open"))) v = 1;
    return v;
  };
  const lift = (i: number) => (i === PICK ? 0.25 * Math.max(k("pick", 12), has("open") ? 1 : 0) : 0);
  const open = k("open", 24);
  const cellT = (i: number) => {
    const r = Math.floor(i / GN), c = i % GN;
    if (on("single") && f - at("single") < 14) return i === 27 ? 1 : 0.1;
    const w = on("wave") ? Math.max(0, Math.cos((r + c - (f - at("wave")) * 0.5) * 0.6)) : 0;
    return 0.15 + 0.85 * w;
  };
  const stream = on("stream") ? MEMS.flatMap((M, m) => Array.from({ length: 7 }, (_, i): V3 => {
    const u = ((f - at("stream")) * 0.03 + i / 7 + m * 0.1) % 1;
    const edgeZ = M[2] < 0 ? -DIE.d / 2 + 0.3 : DIE.d / 2 - 0.3;
    return [M[0] + (rnd("st", i + m * 9) - 0.5) * 1.2, 0.35, M[2] + (edgeZ - M[2]) * u];
  })) : [];
  const tick = has("tick") ? Math.max(0, f - at("tick")) : -1;
  const words: V3[] = tick >= 0 ? Array.from({ length: Math.min(4, 1 + Math.floor(tick / 16)) }, (_, i): V3 => {
    const t = Math.min(1, (tick - i * 16) / 18);
    return [DIE.w / 2 + 0.6 + t * 1.6, 0.6 + i * 0.05, 1.8 - i * 1.0];
  }) : [];
  const anchors: Record<string, Anchor> = {
    die: { look: [0, 0, 0.2], dir: [0.15, 1.35, 0.75], d: 9.5 },
    block: { look: [B0[0], 0.4, B0[2]], dir: [0.25, 1.1, 0.9], d: 3.8 },
    grid: { look: [B0[0], 1.1, B0[2]], dir: [0.2, 1.3, 0.75], d: 3.4 },
    edge: { look: [0.6, 0, 0], dir: [0.25, 1.5, 0.65], d: 13.5 },
  };
  const pos = (on2: string): V3 => on2 === "block" ? [B0[0], 0.8, B0[2] + 0.6] : on2 === "grid" ? [B0[0], 1.9, B0[2] + 0.4] : on2 === "mem" ? [MEMS[2]![0], 1.0, MEMS[2]![2] + 0.6] : [0, 1, 0];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="die" backdrop={VIOLET} floor={false} bloom={1.25} light={0.9}
      dust={{ c: [0, 1, 0], r0: 6, r1: 18, size: 0.08, color: "#c0a8ff" }} fog={{ color: "#05030c", near: 12, far: 36 }}>
      <mesh material={mat("clay", "#0c0a16")} position={[0, -0.32, 0]}><boxGeometry args={[30, 0.2, 30]} /></mesh>
      <FloorGrid x0={-14} x1={14} z0={-14} z1={14} y={-0.215} step={0.7} color="#221a40" o={0.6} />
      <Hit f={f} hit={hitFrames(b)}><BigDie tone={tone} lift={lift} /></Hit>
      {/* memory stacks beyond the top and bottom edges */}
      {MEMS.map((M, i) => (
        <group key={i} position={M}>
          {Array.from({ length: 8 }, (_, j) => <mesh key={j} position={[0, 0.02 + j * 0.06, 0]} material={mat("silicon", "#55596a", { emissive: COOL, emissiveIntensity: q(Math.max(k("stream", 10), 0.15), 10) * 0.6 })}><boxGeometry args={[2.3, 0.05, 2.0]} /></mesh>)}
        </group>
      ))}
      <Dots pts={stream} color={COOL} size={0.14} o={0.95} />
      {/* the opened block: a square grid of calculators */}
      {open > 0.02 && <group position={[B0[0], 1.0 * open, B0[2]]} scale={q(open)}>
        <mesh material={mat("silicon", "#232a44")} position={[0, -0.06, 0]}><boxGeometry args={[2.4, 0.08, 2.4]} /></mesh>
        {Array.from({ length: GN * GN }, (_, i) => {
          const t = Math.round(cellT(i) * 5) / 5;
          return <mesh key={i} position={[-1.05 + (i % GN) * 0.3, 0.02, -1.05 + Math.floor(i / GN) * 0.3]} material={glow(t > 0.5 ? TECH.amber : "#3f5a9a", q(0.3 + 0.7 * t, 5))}><boxGeometry args={[0.24, 0.05, 0.24]} /></mesh>;
        })}
      </group>}
      {words.map((w, i) => <Tile key={i} position={w} rotation-x={-0.9} w={0.9} h={0.5} color={GREEN} lit={0.9} />)}
      <SignBoard b={b} at={[-5.2, 1.4, -1.5]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-5.17, 1.4, -1.44]} />
    </Shot>
  );
};
export default Die;
