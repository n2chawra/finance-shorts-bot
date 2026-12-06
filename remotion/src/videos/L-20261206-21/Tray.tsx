// Tray: one compute tray out of the rack, on a dark workbench, lid off. Copper cold plates and coolant pipes cover the
// board; coolant runs; the plates lift away; the Grace processor and its two Blackwell GPUs light, work pulses run
// from Grace to the GPUs, a green ring closes round the trio (the superchip) and one Blackwell package lifts up.
// Actions: land, plates, pipes, under, flow, back, lift, reveal, kinds, feed, grace, think, os, gpus, sums, trio, badge,
// pick, seam, ask.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, TECH, type V3 } from "../../three/index";
import { ComputeTray, GPU_AT, GRACE_AT } from "./chip";
import { Ask, grainTexture, q, Hit, Shot, STEEL, useBeat, Words, type Anchor } from "./kit";

const Tray: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const first = p.beat.id === "t_open";
  const plates = first ? 1 : has("lift") ? 1 - hot("lift", 30) : 0;
  const land = has("land") ? Math.max(0, Math.min(1, (f - 0) / 18)) : 1;
  const flow = Math.max(hot("flow"), hot("back") * 0.8, first ? 0 : plates > 0.5 ? 0.6 : 0);
  const reveal = Math.max(hot("reveal"), first ? 0 : 1 - plates);
  const kinds = has("kinds") ? Math.max(0, Math.min(1, (f - at("kinds")) / 30)) : 0;
  const grace = Math.max(hot("grace"), hot("think") * 0.8, hot("os"), kinds > 0 && kinds < 0.5 ? 1 : 0, 0.25 * reveal);
  const gpus = Math.max(hot("gpus"), hot("sums") * (0.6 + 0.4 * Math.sin(f * 0.6)), kinds >= 0.5 ? 1 : 0, 0.3 * reveal);
  const under = hot("under") * 0.5;
  const pick = hot("pick", 26);
  const anchors: Record<string, Anchor> = {
    tray: { look: [0, 0.4, 0], dir: [0.25, 0.95, 1], d: 10.5 },
    plates: { look: [-1.2, 0.6, 0], dir: [0.3, 0.8, 1], d: 9.5 },
    grace: { look: [-1.2, 0.4, 0], dir: [0.2, 1.0, 0.9], d: 7.6 },
    gpus: { look: [-2.6, 0.4, 0], dir: [0.2, 1.0, 0.9], d: 7.8 },
    trio: { look: [-2.2, 0.4, 0], dir: [0.15, 1.05, 0.8], d: 9.2 },
    pick: { look: [-3.0, 1.8, -1.0], dir: [0.3, 0.55, 1], d: 7.4 },
  };
  const pos = (on: string): V3 => ({
    plates: [-1.2, 1.6, 1.6], grace: [-1.2, 0.9, 1.0], gpus: [-3.2, 0.9, 1.9], trio: [-0.3, 0.9, 2.2], tray: [2.5, 1.4, 2.2],
  } as Record<string, V3>)[on] ?? [0, 1.5, 0];
  // work pulses: Grace → each of its two GPUs
  const feed = hot("feed");
  const g0 = GRACE_AT[0]!;
  const pulses = feed > 0.02 ? [GPU_AT[0]!, GPU_AT[1]!].flatMap((gp, j) => Array.from({ length: 4 }, (_, i) => {
    const u = ((f * 0.03 + i / 4 + j * 0.13) % 1);
    const a: V3 = [g0[0] - 0.3, 0.42, g0[2]], c: V3 = [gp[0] - 0.3, 0.42, gp[2]];
    return <mesh key={`${j}-${i}`} position={[a[0] + (c[0] - a[0]) * u, a[1], a[2] + (c[2] - a[2]) * u]} material={glow(TECH.white, q(feed, 10))}><sphereGeometry args={[0.08, 10, 8]} /></mesh>;
  })) : null;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="tray" backdrop={STEEL} floor="reflect" bloom={1.1} light={1.0}
      dust={{ c: [0, 2, 0], r0: 5, r1: 14, size: 0.07, color: "#cfe0ff" }} fog={{ color: "#05070a", near: 18, far: 48 }}>
      {/* the workbench */}
      <mesh position={[0, -0.25, 0]} receiveShadow><boxGeometry args={[16, 0.5, 8]} /><meshStandardMaterial map={grainTexture("bench", "#2b2f36", 44, 6000, "rgba(20,24,30,0.6)", 1024, 1024, 0.5, 1.2, 4)} roughness={0.8} /></mesh>
      <Block position={[6.2, 0.2, -2.6]} size={[1.4, 0.4, 0.9]} preset="blackPlastic" color="#3a3f48" />
      <group position={[0, 0.6 * (1 - land), 0]}>
        <Hit f={f} hit={b.hit0} amp={0.02}><ComputeTray f={f} plates={plates} flow={q(flow, 10)} grace={q(grace, 10)} gpus={q(gpus, 10)} trio={q(Math.max(hot("trio"), hot("badge") * (0.6 + 0.4 * Math.sin(f * 0.5))), 10)}
          pick={pick} seam={q(hot("seam"), 10)} lights={0.7} /></Hit>
        {pulses}
        {under > 0.02 && [...GPU_AT, ...GRACE_AT].map((g, i) => <mesh key={i} position={[g[0] - 0.3, 0.3, g[2]]} rotation-x={-Math.PI / 2} material={glow("#ffb340", q(under, 10))}><planeGeometry args={[1.4, 1.2]} /></mesh>)}
      </group>
      <Ask b={b} at={[GPU_AT[0]![0] - 0.3, 4.4, GPU_AT[0]![2]]} />
      <Words b={b} pos={pos} signAt={() => [0, 3.4, -3.2]} px={44} off={[0.5, 0.6, 0]} signH={0.6} />
    </Shot>
  );
};
export default Tray;
