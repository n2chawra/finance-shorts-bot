// Slab: "So where's the M-Five's slot? It has none. Its graphics share the processor's slab of silicon, and one pool of
// up to {fact7} gigabytes."
// A MacBook's logic board (medium), the M5 package at its centre and a ghost of the PC's graphics card beside it.
// "M-Five's": the package's lid slides away, its die lit, and the board is named; "slot": a glowing frame searches the board for a graphics slot;
// "none": it stops on the ghost card, a red cross lands on it and the card fades; "graphics": the package lifts off the
// board and the GPU block lights; "processor's": the CPU block lights right beside it; "slab"
// (close, the die): one die, its surface shimmering; "pool": the memory pool fills and glows under the package, one
// surface; "gigabytes" (medium): a plate on the pool's rim lands the capacity.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { AppleSoc, Block, Board, Camera3D, FigLabel3D, Focus, glow, GPUCard, Label3D, MemoryPool, TECH, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, Fade, IllTag, k01, q, RED, Studio, Punch } from "./props";

type Params = { fig?: { cap?: string } };

const SOC_AT: V3 = [0, 0.1, -0.9];
const SC = 0.7;
const GHOST: V3 = [0, 0.1, 2.0];
const LIFT = 1.25;

const A: Record<string, CamAnchor> = {
  board: { look: [0, 0.3, 0.2], dir: [0, 1.35, 1], d: 13 },
  die: { look: [0, SOC_AT[1] + LIFT + 0.2, SOC_AT[2] - 0.4], dir: [0, 1.2, 1], d: 16 },
  pool: { look: [0, 0.75, SOC_AT[2] + 0.2], dir: [0, 0.9, 1], d: 10.5 },
};

/** Where the search frame is at a moment of its sweep (three stops over the board, the last on the ghost card). */
const STOPS: V3[] = [[-1.0, 0.14, 0.4], [1.0, 0.14, -2.3], [0, 0.14, GHOST[2]]];

const Slab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const mfive = m.at("mfive", 25);
  const slot = m.at("slot", 39);
  const none = m.at("none", 68);
  const graphics = m.at("graphics", 94);
  const processor = m.at("processor", 116);
  const slab = m.at("slab", 132);
  const pool = m.at("pool", 176);
  const gb = m.at("gigabytes", 211);
  // lifts off the board on "graphics", settles back down onto its pool on "pool" so the pool shows round it
  const lift = k01(f, graphics, 22) * (1 - 0.45 * k01(f, pool, 20));
  // the search frame: stop to stop from "slot" until "none"
  const sweep = Math.min(1, Math.max(0, (f - slot) / Math.max(1, none - slot))) * (STOPS.length - 1);
  const si = Math.min(STOPS.length - 2, Math.floor(sweep));
  const st = sweep - si;
  const a = STOPS[si]!, b = STOPS[si + 1]!;
  const frameAt: V3 = [a[0] + (b[0] - a[0]) * st, 0.14, a[2] + (b[2] - a[2]) * st];
  const searching = f >= slot && f < none + 14;
  const ghost = 0.8 * (1 - k01(f, none + 10, 16));
  return (
    <Studio f={f} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v2321-slab" />
      <Focus at={f < slab ? A.board!.look : f < pool ? A.die!.look : A.pool!.look} range={3} />
      {/* the logic board: dark board, a few chips and connectors round where the package sits */}
      <Board size={[3.6, 6.4]} thick={0.08} seed="m5-macbook" dark parts={70} avoid={[[0, SOC_AT[2], 2.4, 3.2], [0, GHOST[2], 2.6, 1.2]]} />
      {[[-1.3, -2.7], [1.3, -2.7], [-1.35, 0.9], [1.35, 0.9]].map(([x, z], i) => (
        <Block key={i} size={[0.5, 0.06, 0.4]} radius={0.01} preset="glossy" position={[x!, 0.07, z!]} />
      ))}
      <Block size={[0.7, 0.1, 0.18]} radius={0.015} preset="blackPlastic" position={[0, 0.09, 3.05]} />
      {/* the M5: its lid slides away on "M-Five's", it lifts off the board on "graphics" */}
      <group position={[SOC_AT[0], SOC_AT[1] + LIFT * lift, SOC_AT[2]]} rotation-y={-Math.PI / 2} rotation-x={0.12 * lift * (1 - k01(f, slab, 16))} scale={SC}>
        <Punch f={f} hit={[graphics, slab]}><AppleSoc lidTone="#4f555f" lid={k01(f, mfive, 18)} cpuLit={0.15 + 0.85 * k01(f, processor, 10)} gpuLit={0.15 + 0.85 * k01(f, graphics + 4, 10)} neLit={0.25 + 0.5 * k01(f, slab, 10)}
          memLit={0.3 + 0.7 * k01(f, pool, 12)} f={f + (f >= slab ? 3 * (f - slab) : 0)} /></Punch>
      </group>
      {/* the pool: one surface under the package */}
      {f >= pool - 4 && <MemoryPool r={1.95} level={0.15 + 0.7 * k01(f, pool, 20)} ripple={0.5} lit={0.85 * k01(f, pool, 12)} f={f} position={[SOC_AT[0], 0.08, SOC_AT[2]]} />}
      {/* the ghost graphics card and the search */}
      <Fade opacity={ghost}><GPUCard position={GHOST} scale={0.8} lit={0.1} seed="m5-ghost" /></Fade>
      {searching && (
        <group position={frameAt}>
          {([[0, -0.55, 1.6, 0.04], [0, 0.55, 1.6, 0.04], [-0.8, 0, 0.04, 1.1], [0.8, 0, 0.04, 1.1]] as const).map(([x, z, w, d], i) => (
            <mesh key={i} position={[x, 0.02, z]} material={glow(f >= none ? RED : TECH.cyan, 0.9)}><boxGeometry args={[w, 0.02, d]} /></mesh>
          ))}
        </group>
      )}
      {f >= none && ghost > 0.02 && [-1, 1].map((s) => (
        <mesh key={s} position={[GHOST[0], 0.6, GHOST[2]]} rotation-y={s * 0.6} material={glow(RED, q(Math.min(1, ghost * 2.5)))}><boxGeometry args={[2.2 * k01(f, none, 6), 0.07, 0.09]} /></mesh>
      ))}
      <Label3D at={[1.2, 0.12, -2.0]} offset={[0.2, 0.8, 0.3]} text="MACBOOK LOGIC BOARD" start={mfive} end={none} px={50} color={TECH.white} />
      <Label3D at={[GHOST[0] + 0.9, 0.3, GHOST[2]]} offset={[0.1, 0.7, 0.4]} text="NO GRAPHICS SLOT" start={none + 2} end={graphics} px={52} color={RED} />
      <Label3D at={[0.4, SOC_AT[1] + LIFT + 0.25, SOC_AT[2] - 0.2]} offset={[0.6, 0.6, 0.3]} text="ONE SLAB OF SILICON" start={slab} end={pool} px={52} color={TECH.white} />
      {fig.cap && <FigLabel3D fig={fig.cap} caption="GB of shared memory, up to" at={[0, 1.55, SOC_AT[2] - 2.1]} start={gb} count={14} px={120} color={TECH.cyan} />}
    </Studio>
  );
};
export default Slab;
