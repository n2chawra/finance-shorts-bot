// Racks: a data-centre hall: two rows of tall black racks facing an aisle, blue status lights, coolant pipes
// overhead, a sign hanging over the aisle. Actions: drift, dot (a glowing dot flies in to one rack), rows, trays, pipes,
// one, next, link, more, join, fig, count, flow, all, row, idle (one rack goes red), go, far, net, hallglow, inset (a
// package floats over the rack), seam, whole. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Dots, FloorGrid, lerpV, NIGHT, Outline, q, Shot, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { GREEN, HALL, hallRack, HallRacks, Package, RACK_H } from "./chip";

const ONE = 4, IDLE = 6;
const Racks: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const R1 = hallRack(0, ONE), RI = hallRack(0, IDLE);
  // which racks glow
  const rows = has("rows") ? (f - at("rows")) / 3 : -99;
  const more = has("more") ? (f - at("more")) / 4 : -99;
  const all = Math.max(k("all", 16), k("hallglow", 20));
  const lit = (row: number, i: number) => {
    let v = 0.05;
    if (rows > -50) v = Math.max(v, q(Math.min(1, Math.max(0, rows - (row * HALL.n + (HALL.n - 1 - i)) * 0.5)), 4) * 0.5);
    if (row === 0 && i === ONE) v = Math.max(v, k("trays", 12), k("one", 12), k("whole", 12), k("inset", 10) * 0.7);
    if (row === 0 && Math.abs(i - ONE) === 1) v = Math.max(v, k("next", 14) * 0.7);
    if (row === 0 && more > -50) v = Math.max(v, Math.min(1, Math.max(0, more - Math.abs(i - ONE))) * 0.8);
    if (has("join") && row === 0) v = Math.max(v, 0.6 * k("join", 14));
    if (has("count") && row === 0 && on("count")) v = Math.max(v, 0.5 + 0.5 * (Math.floor((f - at("count")) / 5) % HALL.n === i ? 1 : 0));
    return Math.max(v, all * (row === 0 ? 0.8 : 0.55));
  };
  const idle = Math.max(k("idle", 10) - k("go", 10), 0);
  const red = (row: number, i: number) => (row === 0 && i === IDLE ? idle : 0);
  const links = Math.max(k("link", 30), k("join", 24), has("more") ? 0.5 : 0, all, k("flow", 10));
  // the question dot: in from the aisle's far end (r_hall, n-style split), or up and out (payoff)
  const dotFrom: V3 = [16, 4, 0], dotTo: V3 = [R1[0], 3.2, R1[2] + 1.6];
  const dot = has("dot") && on("dot") ? (has("inset") ? lerpV([R1[0], 2.6, R1[2] + 1.4], [R1[0] + 1, 7, R1[2] + 3], k("dot", 30)) : lerpV(dotFrom, dotTo, k("dot", 34))) : null;
  const beads = on("flow") || (has("go") && on("go")) ? Array.from({ length: 24 }, (_, i): V3 => {
    const a = hallRack(0, i % (HALL.n - 1)), c = hallRack(0, (i % (HALL.n - 1)) + 1);
    const u = ((f * 0.03) + i * 0.37) % 1;
    return [a[0] + (c[0] - a[0]) * u, RACK_H + 0.25, a[2]];
  }) : [];
  const anchors: Record<string, Anchor> = {
    hall: { look: [0, 1.8, 0], dir: [1, 0.32, 0.18], d: 12 },
    row: { look: [R1[0] - 1, 2.2, R1[2]], dir: [0.4, 0.15, 1], d: 6.8 },
    sign: { look: [0, 4.9, -1], dir: [0.3, -0.1, 1], d: 4.2 },
    far: { look: [0, 1, 0], dir: [0.25, 1.5, 0.7], d: 13 },
    one: { look: [R1[0], 2.6, R1[2]], dir: [0.3, 0.15, 1], d: 6.4 },
    idle: { look: [RI[0], 2.4, RI[2]], dir: [0.25, 0.12, 1], d: 5.2 },
  };
  const pos = (on2: string): V3 => on2 === "sign" ? [0, 4.5, -0.95] : on2 === "one" ? [R1[0] + 1.6, RACK_H + 0.3, R1[2] + 1.3] : [R1[0], RACK_H + 0.5, R1[2] + 1.4];
  const inset = k("inset", 16);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="racks" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.8}
      dust={{ c: [0, 3, 0], r0: 6, r1: 22, size: 0.1, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 16, far: 46 }}>
      <FloorGrid x0={-12} x1={12} z0={-6} z1={6} y={0.003} step={0.6} color="#1e2a40" o={0.6} />
      <Hit f={f} hit={hitFrames(b)}><HallRacks f={f} lit={lit} red={red} links={links} net={k("net", 20)} /></Hit>
      <Dots pts={beads} color={GREEN} size={0.16} o={0.95} />
      {dot && <mesh position={dot} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.16, 14, 10]} /></mesh>}
      {/* the overhead sign */}
      {(has("fig") || b.prm.sign) && <group>
        <Beam a={[-1.2, 6.0, -1]} b={[-1.2, 7.5, -1]} r={0.02} color="#3a3f48" o={1} />
        <Beam a={[1.2, 6.0, -1]} b={[1.2, 7.5, -1]} r={0.02} color="#3a3f48" o={1} />
        <mesh material={mat("brushed", "#1d222b")} position={[0, 5.0, -1.05]}><boxGeometry args={[3.8, 2.1, 0.08]} /></mesh>
      </group>}
      {/* a package floating over the rack: two dies acting as one */}
      {inset > 0.02 && <group position={[R1[0] + 2.2, 3.8, R1[2] + 1.4]} scale={0.55 * q(inset)} rotation-x={0.7}>
        <Package f={f} lit={0.6} part={0.5 * (1 - k("seam", 14))} seam={1 - k("seam", 14) * 0.6} one={k("seam", 14)} />
      </group>}
      <Outline c={[R1[0], RACK_H / 2, R1[2]]} s={[2.2, RACK_H + 0.2, 2.9]} k={q(Math.min(1, k("whole", 14) * (0.7 + 0.3 * Math.abs(Math.sin(f * 0.15))) + (on("flash") ? 0.6 * Math.max(0, 1 - (f - at("flash")) / 16) : 0)))} color={GREEN} r={0.035} />
      <Words b={b} pos={pos} px={44} signAt={() => [0, 5.55, -0.95]} signH={0.55} />
    </Shot>
  );
};
export default Racks;
