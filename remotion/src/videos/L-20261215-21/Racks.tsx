// Racks: a data-centre hall: two rows of tall black racks facing an aisle, status lights, coolant pipes overhead,
// fan rings in the ceiling, a sign hanging over the aisle, spare racks at the far end. Actions: drift, dot (a question
// flies in to one rack), one, next, more, join, link, flow, trays, rows, all, hallglow, far, net, fans, pipes, cold
// (floor mist), heat (shimmer over the racks), wait (the spare racks glow amber), spare (amber outlines), idle (one
// spare pulses), rush (a crowd of questions pours in), go (the spares turn green), off (they go dark), feed (power
// beads along the cable trays), fizzle (a few beads die on the way), meter, spin, figs (the sign flashes).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, FloorGrid, lerpV, NIGHT, Outline, q, Shot, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { GREEN, HALL, hallRack, HallRacks, RACK_H } from "./chip";
import { Meter } from "./meter";

const AMBER = "#ffb347";
const ONE = 3;
const SPARE = [6, 7, 8];
const Racks: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const R1 = hallRack(0, ONE), RI = hallRack(0, SPARE[1]!);
  const rows = has("rows") ? (f - at("rows")) / 3 : -99;
  const more = has("more") ? (f - at("more")) / 4 : -99;
  const all = Math.max(k("all", 16), k("hallglow", 20) * 0.6);
  const wait = Math.max(k("wait", 12), has("spare") || has("idle") ? 0.6 : 0) * (1 - k("go", 10)) * (1 - k("off", 12));
  const go = k("go", 10) * (1 - k("off", 12));
  const lit = (row: number, i: number) => {
    let v = 0.05;
    if (rows > -50) v = Math.max(v, q(Math.min(1, Math.max(0, rows - (row * HALL.n + i) * 0.5)), 4) * 0.55);
    if (row === 0 && i === ONE) v = Math.max(v, k("trays", 12), k("one", 12));
    if (row === 0 && Math.abs(i - ONE) === 1) v = Math.max(v, k("next", 14) * 0.8);
    if (row === 0 && more > -50) v = Math.max(v, Math.min(1, Math.max(0, more - Math.abs(i - ONE))) * 0.8);
    if (has("join") && row === 0 && Math.abs(i - ONE) <= 2) v = Math.max(v, 0.6 * k("join", 14));
    if (row === 0 && SPARE.includes(i)) v = Math.max(v * (1 - wait), go * 0.9);
    return Math.max(v, all * (row === 0 ? 0.8 : 0.55));
  };
  // the spares' amber standby glow rides on the `red` channel's tint
  const idleP = has("idle") && on("idle") ? 0.5 + 0.5 * Math.abs(Math.sin((f - at("idle")) * 0.08)) : 1;
  const red = (row: number, i: number) => (row === 0 && SPARE.includes(i) ? wait * 0.9 * (i === SPARE[1] ? idleP : 1) : 0);
  const links = Math.max(k("link", 30), k("join", 24) * 0.6, all, k("flow", 10));
  const dotFrom: V3 = [22, 4, 0], dotTo: V3 = [R1[0], 3.2, R1[2] + 1.6];
  const dot = has("dot") && on("dot") ? lerpV(dotFrom, dotTo, k("dot", 34)) : null;
  // a crowd of questions pouring in toward the spares
  const rush = has("rush") && on("rush") ? Array.from({ length: 26 }, (_, i): V3 => {
    const u = Math.min(1, Math.max(0, ((f - at("rush")) - i * 1.5) / 26));
    const tgt = hallRack(0, SPARE[i % 3]!);
    return u <= 0 || u >= 1 ? [0, -50, 0] : lerpV([24, 3 + rnd("ru", i) * 3, (rnd("ru", i + 7) - 0.5) * 6], [tgt[0], 3, tgt[2] + 1.5], u);
  }) : [];
  // work moving along the cable trays from rack to rack
  const beads = on("flow") || on("go") ? Array.from({ length: 24 }, (_, i): V3 => {
    const a = hallRack(0, i % (HALL.n - 1)), c = hallRack(0, (i % (HALL.n - 1)) + 1);
    const u = ((f * 0.03) + i * 0.37) % 1;
    return [a[0] + (c[0] - a[0]) * u, RACK_H + 0.25, a[2]];
  }) : [];
  // power beads streaming in along the overhead trays from the far wall; a few fizzle out
  const feed = k("feed", 10);
  const fizzle = has("fizzle") && on("fizzle");
  const power = feed > 0.02 ? Array.from({ length: 30 }, (_, i): V3 => {
    const u = ((f * 0.02) + i / 30) % 1;
    if (fizzle && i % 6 === 0 && u > 0.55) return [0, -50, 0];
    return [24 - u * 44, RACK_H + 0.9, (i % 2 ? 1 : -1) * 2.4];
  }) : [];
  const sparks = fizzle ? Array.from({ length: 5 }, (_, i): V3 => {
    const u = ((f * 0.02) + (i * 6) / 30) % 1;
    return u > 0.55 && u < 0.62 ? [24 - 0.58 * 44, RACK_H + 0.9 + (u - 0.55) * 6, (i % 2 ? 1 : -1) * 2.4] : [0, -50, 0];
  }) : [];
  const heat = k("heat", 18), cold = k("cold", 18), fans = k("fans", 12), net = k("net", 20);
  const anchors: Record<string, Anchor> = {
    hall: { look: [0, 1.8, 0], dir: [1, 0.32, 0.18], d: 13 },
    row: { look: [R1[0] - 1, 2.4, -3.0], dir: [1.2, 0.9, 1], d: 7 },
    sign: { look: [0, 4.9, -1], dir: [0.2, 0.35, 1], d: 8.5 },
    far: { look: [0, 1, 0], dir: [0.25, 1.5, 0.7], d: 15 },
    one: { look: [R1[0], 2.6, -3.0], dir: [0.6, 0.9, 1], d: 6 },
    idle: { look: [RI[0] - 1, 2.4, -3.0], dir: [-1.2, 0.9, 1], d: 7 },
  };
  const pos = (on2: string): V3 => on2 === "sign" ? [0, 4.75, -0.95] : [R1[0], RACK_H + 0.5, R1[2] + 1.4];
  const signFlash = has("figs") && on("figs") ? Math.max(0, 1 - (f - at("figs")) / 20) : 0;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="racks" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.8}
      dust={{ c: [0, 3, 0], r0: 6, r1: 22, size: 0.1, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 16, far: 50 }}>
      <FloorGrid x0={-14} x1={14} z0={-7} z1={7} y={0.003} step={0.6} color="#1e2a40" o={0.6} />
      <Hit f={f} hit={hitFrames(b)}><HallRacks f={f} lit={lit} red={red} links={links} net={net} /></Hit>
      {SPARE.map((i) => {
        const P = hallRack(0, i);
        const o = Math.max(k("spare", 12) * (1 - k("go", 10)) * (1 - k("off", 12)), 0);
        return <Outline key={i} c={[P[0], RACK_H / 2, P[2]]} s={[2.1, RACK_H + 0.15, 2.8]} k={q(o * (i === SPARE[1] ? idleP : 1))} color={AMBER} r={0.03} />;
      })}
      <Dots pts={beads} color={GREEN} size={0.16} o={0.95} />
      <Dots pts={rush} color={TECH.cyan} size={0.2} o={1} />
      <Dots pts={power} color={TECH.amber} size={0.15} o={q(feed)} />
      <Dots pts={sparks} color="#ff6a4a" size={0.3} o={0.9} />
      {dot && <mesh position={dot} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.18, 14, 10]} /></mesh>}
      {/* ceiling fan rings */}
      {[-7, 0, 7].map((x, i) => (
        <group key={i} position={[x, RACK_H + 2.4, 0]} rotation-y={f * (0.02 + 0.25 * fans)}>
          <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#2a2f38")}><torusGeometry args={[0.9, 0.06, 8, 32]} /></mesh>
          {[0, 1, 2, 3].map((j) => <mesh key={j} rotation-y={(j * Math.PI) / 2} position={[0, 0, 0]} material={mat("brushed", "#3a404a")}><boxGeometry args={[1.6, 0.03, 0.22]} /></mesh>)}
          <mesh rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(0.15 + 0.6 * fans))}><torusGeometry args={[0.95, 0.02, 6, 32]} /></mesh>
        </group>
      ))}
      {/* heat rising off the racks; cold mist on the floor */}
      {heat > 0.02 && Array.from({ length: 18 }, (_, i) => {
        const u = ((f * 0.018 + i / 9) % 1), P = hallRack((i % 2) as 0 | 1, Math.floor(i / 2));
        return <mesh key={i} position={[P[0], RACK_H + 0.4 + u * 2.6, P[2]]} material={glow("#ff6a4a", q(0.32 * heat * (1 - u)))}><sphereGeometry args={[0.45 + 0.35 * u, 10, 8]} /></mesh>;
      })}
      {cold > 0.02 && Array.from({ length: 16 }, (_, i) => {
        const u = ((f * 0.01 + i / 16) % 1);
        return <mesh key={i} position={[18 - u * 36, 0.25, (rnd("cm", i) - 0.5) * 3]} material={glow("#9fd4ff", q(0.22 * cold))}><sphereGeometry args={[0.6, 10, 6]} /></mesh>;
      })}
      {/* the overhead sign, hung only in a beat that writes on it */}
      {(b.prm.sign || has("figs") || (b.prm.labels ?? []).some((l) => l.on === "sign")) && <group>
        <Beam a={[-1.2, 5.9, -1]} b={[-1.2, 7.5, -1]} r={0.02} color="#3a3f48" o={1} />
        <Beam a={[1.2, 5.9, -1]} b={[1.2, 7.5, -1]} r={0.02} color="#3a3f48" o={1} />
        <mesh material={mat("brushed", "#1d222b")} position={[0, 5.0, -1.05]}><boxGeometry args={[3.8, 2.1, 0.08]} /></mesh>
        <mesh position={[0, 3.92, -1.0]} material={glow(TECH.cyan, q(0.3 + 0.7 * signFlash))}><boxGeometry args={[3.7, 0.04, 0.02]} /></mesh>
      </group>}
      <Meter b={b} position={[-4.2, 5.2, 0.4]} r={0.9} />
      <Outline c={[R1[0], RACK_H / 2, R1[2]]} s={[2.2, RACK_H + 0.2, 2.9]} k={q(k("one", 14) * 0.6)} color={GREEN} r={0.035} />
      <Words b={b} pos={pos} px={44} signAt={() => [0, 5.55, -0.95]} signH={0.55} />
    </Shot>
  );
};
export default Racks;
