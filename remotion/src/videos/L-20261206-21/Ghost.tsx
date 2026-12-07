// Ghost: a green circuit board seen from above, a small square of the grid: three rows, three columns, nine switches.
// Actions (params.moments `do`): board, ghost, pressa, pressb, pressc (three keys on three corners go down), rect (a
// dashed rectangle joins them), sneak, lega, legb, legc, legd (a red pulse runs backwards round the rectangle to the
// fourth corner's column), chip, fake (the fourth corner glows red), ghostletter, shake, stack, block (a grey barrier
// drops over the fourth corner), grey, pressnone, nothing, diode (a diode drops in beside each switch), arrow, flowok (a
// white pulse flows forward), rice, stop, wall (the red pulse stops dead at a diode), clean, diodeglow, many, allgreen,
// pull, tick, ask, zoom, spark. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, type V3 } from "../../three/index";
import { Ask, Beam, PulseRing, q, Shot, useBeat, Words, type Anchor } from "./kit";
import { AMBER, Chip, CYAN, Diode, GREEN, Glyph, RED, Rice, firstHit, Hit, Wall } from "./kb";

const G = 1.3;
const X = (c: number) => (c - 1) * G;
const Z = (r: number) => (r - 1) * G;
const PRESSED: [number, number][] = [[2, 0], [0, 0], [0, 2]];
const CORNER: [number, number] = [2, 2];
const CHIP_AT: V3 = [3.4, 0.1, 0];
const GBACK = { top: "#0c2018", bottom: "#020806", glow: "rgba(80,255,170,0.10)" };

/** the sneak path: along row 2 to (2,0), up column 0 to (0,0), across row 0 to (0,2), down column 2 past the corner */
const LEGS: [V3, V3][] = [
  [[CHIP_AT[0] - 0.6, 0.12, Z(2)], [X(0), 0.12, Z(2)]],
  [[X(0), 0.12, Z(2)], [X(0), 0.12, Z(0)]],
  [[X(0), 0.12, Z(0)], [X(2), 0.12, Z(0)]],
  [[X(2), 0.12, Z(0)], [X(2), 0.12, Z(2) + 0.9]],
];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const Ghost: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [0.5, 0, 0], dir: [0.15, 0.8, 0.9], d: 5.6 },
    corner: { look: [X(2), 0, Z(2)], dir: [0.3, 0.9, 0.85], d: 3.4 },
    diode: { look: [X(0) + 0.45, 0, Z(0) + 0.35], dir: [0.3, 0.8, 0.9], d: 2.8 },
  };
  const pos = (on: string): V3 => on === "diode" ? [X(0) + 0.6, 0.5, Z(0) + 0.6] : [X(2), 0.6, Z(2)];
  const signAt = (): V3 => [0, 1.4, -2.6];
  const pk = [k("pressa", 6), k("pressb", 6), k("pressc", 6)];
  const pressedAll = has("rect") || has("sneak") || has("lega") || has("fake") || has("block") ? 1 : 0;
  const pressedK = (i: number) => Math.max(pk[i]!, pressedAll, has("allgreen") ? 1 : 0) * (has("clean") && !has("rect") && !has("allgreen") ? 0 : 1);
  const diodes = has("diode") ? k("diode", 14) : has("wall") || has("stop") || has("diodeglow") || has("clean") || has("allgreen") || has("tick") || has("zoom") || has("flowok") ? 1 : 0;
  // the red pulse: through each leg in turn on its word (or all on "sneak" when the legs have no words)
  const legK = ["lega", "legb", "legc", "legd"].map((n) => k(n, 16));
  const sneakAll = has("sneak") && !has("lega") ? Math.min(1, Math.max(0, (f - at("sneak")) / 60)) : -1;
  let red: V3 | null = null;
  if (sneakAll >= 0) {
    const stopAt = has("stop") ? 0.25 : 1; // blocked at the first diode on its way back up
    const t = Math.min(sneakAll, stopAt) * 4;
    const i = Math.min(3, Math.floor(t));
    red = lerp3(LEGS[i]![0], LEGS[i]![1], Math.min(1, t - i));
  } else if (has("lega") && f >= at("lega")) {
    const i = legK.reduce((acc, v, j) => (v > 0 ? j : acc), 0);
    red = lerp3(LEGS[i]![0], LEGS[i]![1], legK[i]!);
  }
  const fake = Math.max(k("fake", 8), has("ghostletter") ? 1 : 0) * (1 - k("block", 8)) * (1 - k("clean", 10));
  const shake = has("shake") && f >= at("shake") ? 0.06 * Math.sin((f - at("shake")) * 1.4) * Math.max(0, 1 - (f - at("shake")) / 30) : 0;
  const many = has("many") ? Math.floor(Math.max(0, f - at("many")) / 6) : 0;
  const dim = has("stack") ? 1 - 0.3 * k("stack", 14) : 1;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="ghost" backdrop={GBACK} floor="reflect" bloom={1.25} light={0.8 * dim}
      dust={{ c: [0, 1, 0], r0: 3, r1: 10, size: 0.05, color: "#a8ffd0" }}>
      <Wall z={-4} tint="#2f8a5a" />
      {/* the board */}
      <Block size={[8.4, 0.1, 5.4]} radius={0.04} material={mat("pcb")} position={[0.6, -0.05, 0]} />
      {has("board") && <pointLight position={[0, 3.2, 1]} intensity={2 * k("board", 20, 1)} distance={8} color="#d8fff0" />}
      {/* row traces (amber) toward the chip, column traces (cyan) to the reader along the bottom edge */}
      {[0, 1, 2].map((r) => <mesh key={`r${r}`} position={[0.9, 0.02, Z(r)]} material={glow(AMBER, q(r === 2 && (red || has("flowok")) ? 0.9 : 0.4, 10))}><boxGeometry args={[5.6, 0.02, 0.05]} /></mesh>)}
      {[0, 1, 2].map((c) => <mesh key={`c${c}`} position={[X(c) + 0.18, 0.03, 0.45]} material={glow(CYAN, q(c === 2 && fake > 0.1 ? 0.9 : 0.4, 10))}><boxGeometry args={[0.05, 0.02, 3.6]} /></mesh>)}
      <Chip position={CHIP_AT} s={1.4} lit={Math.max(k("chip", 10), 0.2)} />
      <Hit f={f} hit={firstHit(b)} amp={0.05}>
      {/* nine switches */}
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => {
        const i = PRESSED.findIndex(([a, bb]) => a === r && bb === c);
        const isCorner = r === CORNER[0] && c === CORNER[1];
        const many_i = (r * 3 + c) < many ? 1 : 0;
        const pr = i >= 0 ? pressedK(i) : many_i;
        const grey = has("grey") && i === 2 ? k("grey", 10) : 0;
        const col = isCorner && fake > 0.05 ? glow(RED, q(fake, 10)) : grey > 0.5 ? mat("blackPlastic", "#55595f") : pr > 0.05 ? glow(has("allgreen") || many_i ? "#ffffff" : CYAN, q(0.4 + 0.6 * pr, 10)) : mat("blackPlastic", "#1b1e24");
        const bright = has("zoom") && r === 0 && c === 0 ? k("zoom", 10) : 0;
        return (
          <group key={`${r}-${c}`} position={[X(c) + (isCorner ? shake : 0), 0.18 - 0.08 * pr, Z(r)]}>
            <Block size={[0.62, 0.3, 0.62]} radius={0.05} material={col} />
            {bright > 0.02 && <pointLight position={[0, 0.6, 0]} intensity={3 * bright} distance={1.5} color="#ffffff" />}
            {diodes > 0.02 && <Diode position={[0.5, 0.05 + 0.8 * (1 - diodes), 0.4]} rotation-y={Math.PI / 2} s={0.8} lit={Math.max(k("diodeglow", 10), has("wall") && r === 0 && c === 0 ? 1 - k("wall", 20) : 0)} />}
            {has("arrow") && diodes > 0.5 && <mesh position={[0.5, 0.25, 0.4]} rotation-x={Math.PI / 2} material={glow(GREEN, q(k("arrow", 10), 10))}><coneGeometry args={[0.08, 0.2, 12]} /></mesh>}
          </group>
        );
      }))}
      </Hit>
      {/* the dashed rectangle through the three pressed keys and the empty fourth corner */}
      {has("rect") && f >= at("rect") && ([[[0, 0], [0, 2]], [[0, 2], [2, 2]], [[2, 2], [2, 0]], [[2, 0], [0, 0]]] as [number, number][][]).map(([a, bb], i) => (
        Array.from({ length: 6 }, (_, j) => j % 2 ? null : (
          <Beam key={`${i}-${j}`} a={lerp3([X(a![1]), 0.45, Z(a![0])], [X(bb![1]), 0.45, Z(bb![0])], j / 6)} b={lerp3([X(a![1]), 0.45, Z(a![0])], [X(bb![1]), 0.45, Z(bb![0])], (j + 1) / 6)} r={0.018} color="#ffffff" o={q(0.8 * k("rect", 12), 10)} />
        ))
      ))}
      {red && <group position={red}><mesh material={glow(RED, 1)}><sphereGeometry args={[0.12, 14, 10]} /></mesh><pointLight intensity={3} distance={1.6} color={RED} /></group>}
      {has("stop") && f >= at("stop") && <PulseRing f={f} start={at("stop")} at={[X(0), 0.3, Z(2) - 0.4]} r={0.5} color={RED} flat={false} />}
      {/* a white pulse flowing forward: along the row, through the pressed switch, down its column */}
      {has("flowok") && f >= at("flowok") && (() => {
        const u = ((f - at("flowok")) % 45) / 45;
        const pt = u < 0.5 ? lerp3([CHIP_AT[0] - 0.6, 0.14, Z(2)], [X(0), 0.14, Z(2)], u * 2) : lerp3([X(0) + 0.18, 0.14, Z(2)], [X(0) + 0.18, 0.14, Z(2) + 0.9], (u - 0.5) * 2);
        return <mesh position={pt} material={glow("#ffffff", 1)}><sphereGeometry args={[0.1, 12, 10]} /></mesh>;
      })()}
      {has("rice") && f >= at("rice") && <Rice position={[X(0) + 0.5, 0.15, Z(0) + 0.95]} rotation-y={0.4} scale={0.9 * k("rice", 10)} />}
      {/* the barrier over the fourth corner and the key that never registers */}
      {has("block") && <mesh position={[X(2), 1.4 - 1.0 * k("block", 12), Z(2)]} material={mat("glossy", "#5c616b", { transparent: true, opacity: 0.85 })}><boxGeometry args={[0.9, 0.08, 0.9]} /></mesh>}
      {has("pressnone") && f >= at("pressnone") && <mesh position={[X(1), 0.9 - 0.45 * k("pressnone", 8), Z(1) + 0.1]} rotation-x={0.3} material={mat("clay", "#c98f6c", { roughness: 0.65 })}><capsuleGeometry args={[0.13, 0.5, 8, 14]} /></mesh>}
      {has("nothing") && f >= at("nothing") && <PulseRing f={f} start={at("nothing")} at={[X(1), 0.2, Z(1)]} r={0.5} color="#5a5f6a" />}
      {/* the letter nobody typed */}
      {has("ghostletter") && f >= at("ghostletter") && <Glyph ch="K" color={RED} s={0.9} o={k("ghostletter", 8) * (1 - k("clean", 10))} position={[X(2) + shake * 3, 0.8 + 0.8 * k("ghostletter", 20), Z(2)]} />}
      {has("tick") && f >= at("tick") && <Glyph ch="✓" color={GREEN} s={0.9} o={k("tick", 8)} position={[X(1), 1.3, Z(-0.2)]} />}
      {has("spark") && f >= at("spark") && <pointLight position={[X(0), 0.6, Z(0)]} intensity={q(Math.abs(Math.sin((f - at("spark")) * 0.9)), 5) * 4} distance={1.4} color="#ffe6a0" />}
      <Ask b={b} at={[X(2), 1.6, Z(1)]} px={140} />
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Ghost;
