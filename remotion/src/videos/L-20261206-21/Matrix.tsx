// Matrix: the keyboard's grid of wires laid out flat under glass, the controller chip at its edge. Actions (params.moments
// `do`): grid, perkey (a wire from every key snakes to the chip), pins, tangle, tiny, clear (the tangle fades), rows (the
// row wires light amber), cols (the column wires light cyan), nodes (a switch at every crossing), join (one switch's two
// legs light), rowa (the chip powers the first row), listen (the column ends glow), scan (the lit row steps down the
// grid), scanfast, blur, press (the J switch closes), bridge, rowj, flow, colj (J's column lights to the chip), hit (the
// one crossing flashes), chipread, jtag (a J lifts off the chip), ok (a green tick), three (three switches close), ghost
// (a fourth crossing glows red), ask. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, type V3 } from "../../three/index";
import { Ask, Beam, LAB, PulseRing, q, Shot, useBeat, Words, type Anchor } from "./kit";
import { AMBER, Chip, CYAN, GREEN, Glyph, RED, firstHit, Hit } from "./kb";

const R = 6, C = 10, P = 0.8;
const nx = (c: number) => -3.6 + c * P;
const nz = (r: number) => -2.0 + r * P;
const JR = 2, JC = 6;
const CHIP_AT: V3 = [5.2, 0.08, -2.9];
const THREE: [number, number][] = [[1, 2], [1, 7], [4, 2]];
const GHOST: [number, number] = [4, 7];

const Matrix: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [0.6, 0, -0.3], dir: [0.1, 0.95, 0.75], d: 8.0 },
    grid: { look: [0, 0, 0], dir: [0.2, 0.9, 0.8], d: 7.2 },
    key: { look: [nx(JC), 0, nz(JR)], dir: [0.3, 0.85, 0.8], d: 4.2 },
    chip: { look: [CHIP_AT[0] - 0.6, 0, CHIP_AT[2] + 0.4], dir: [0.2, 0.9, 0.9], d: 4.2 },
    ghost: { look: [nx(GHOST[1]), 0, nz(GHOST[0])], dir: [0.2, 0.85, 0.85], d: 4.4 },
  };
  const pos = (on: string): V3 => ({
    chip: [CHIP_AT[0] - 0.4, 0.8, CHIP_AT[2] + 0.8], rows: [-4.6, 0.6, nz(0)], cols: [nx(0), 0.6, -2.7], key: [nx(JC) + 0.2, 0.7, nz(JR)],
  } as Record<string, V3>)[on] ?? [0, 0.8, 0];
  const signAt = (): V3 => [0, 1.6, -3.6];
  const base = has("grid") ? 0.25 + 0.35 * k("grid", 16) : 0.4;
  const rowsK = Math.max(k("rows", 14), has("nodes") || has("scan") || has("press") ? 0.6 : 0);
  const colsK = Math.max(k("cols", 14), has("nodes") || has("scan") || has("press") ? 0.6 : 0);
  // which row the chip is powering: one at a time, stepping down, faster on "scanfast"
  let scanRow = -1;
  if (has("rowa") && f >= at("rowa")) scanRow = 0;
  if (has("scan") && f >= at("scan")) scanRow = Math.floor((f - at("scan")) / (has("scanfast") && f >= at("scanfast") ? 3 : 8)) % R;
  if (has("rowj") && f >= at("rowj")) scanRow = JR;
  const jDown = Math.max(k("press", 8), has("bridge") || has("rowj") || has("hit") ? 1 : 0);
  const colJ = has("colj") && f >= at("colj") ? k("colj", 14) : scanRow === JR && jDown > 0.5 ? 1 : 0;
  const three = k("three", 8);
  const ghost = k("ghost", 10);
  const perkey = k("perkey", 30) * (1 - k("clear", 16));
  const tangle = k("tangle", 20);
  const blurK = has("blur") && f >= at("blur") ? 1 : 0;
  const nodeOn = (r: number, c: number) => (r === JR && c === JC ? jDown : THREE.some(([a, bb]) => a === r && bb === c) ? three : r === GHOST[0] && c === GHOST[1] ? 0 : 0);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="matrix" backdrop={LAB} floor="reflect" bloom={1.3} light={0.7}
      dust={{ c: [0, 1, 0], r0: 3, r1: 11, size: 0.05, color: "#9fe0ff" }}>
      {/* the board under glass */}
      <Block size={[11.5, 0.08, 6.8]} radius={0.04} material={mat("pcbDark", "#0f1c22")} position={[0.6, -0.05, -0.4]} />
      <mesh position={[0.6, 0.35, -0.4]} material={mat("glass", "#cfefff", { opacity: 0.12 })}><boxGeometry args={[11.5, 0.03, 6.8]} /></mesh>
      {/* row wires (amber) to the chip's left side, column wires (cyan) to the bus along the top */}
      {Array.from({ length: R }, (_, r) => {
        const on = scanRow === r ? 1 : blurK ? (Math.floor(f / 2) % R === r ? 1 : 0.3) : 0;
        return (
          <group key={`r${r}`}>
            <mesh position={[0.3, 0.02, nz(r)]} material={glow(AMBER, q(Math.max(base * 0.6, rowsK * 0.7, on), 10))}><boxGeometry args={[8.4, 0.02 + 0.02 * on, 0.03 + 0.03 * on]} /></mesh>
            <Beam a={[4.5, 0.02, nz(r)]} b={[CHIP_AT[0] - 0.55, 0.06, CHIP_AT[2] + 0.2 + r * 0.1]} r={0.012} color={AMBER} o={q(Math.max(base * 0.5, on), 10)} />
          </group>
        );
      })}
      {Array.from({ length: C }, (_, c) => {
        const lit = c === JC ? colJ : 0;
        const listen = has("listen") && f >= at("listen") ? 0.6 + 0.4 * Math.sin((f - at("listen")) * 0.3 + c) : 0;
        return (
          <group key={`c${c}`}>
            <mesh position={[nx(c) + 0.12, 0.04, -0.5]} material={glow(CYAN, q(Math.max(base * 0.6, colsK * 0.7, lit), 10))}><boxGeometry args={[0.03 + 0.03 * lit, 0.02 + 0.02 * lit, 4.8]} /></mesh>
            <mesh position={[nx(c) + 0.12, 0.06, -2.95]} material={glow(CYAN, q(Math.max(0.2, listen, lit), 10))}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
          </group>
        );
      })}
      <Beam a={[nx(0) + 0.12, 0.06, -2.95]} b={[CHIP_AT[0] - 0.4, 0.06, -2.95]} r={0.014} color={CYAN} o={q(Math.max(base * 0.5, colJ), 10)} />
      <Hit f={f} hit={firstHit(b)} amp={0.04} position={[0, 0, 0]}>
      {/* a switch at every crossing */}
      {(has("nodes") || has("join") || has("scan") || has("press") || has("rowj") || has("three") || has("hit") || has("ok") || has("colj")) && Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => {
        const on = nodeOn(r, c);
        const g = r === GHOST[0] && c === GHOST[1] ? ghost : 0;
        const s = has("nodes") && f < at("nodes") + 30 ? k("nodes", 12 + ((r * C + c) % 9)) : 1;
        return (
          <group key={`n${r}-${c}`} position={[nx(c) + 0.06, 0.1 - 0.06 * on, nz(r)]} scale={s}>
            <mesh material={g > 0.05 ? glow(RED, q(g, 10)) : on > 0.05 ? glow(r === JR && c === JC ? "#ffffff" : CYAN, q(0.4 + 0.6 * on, 10)) : mat("blackPlastic", "#2e3442")}><boxGeometry args={[0.26, 0.12, 0.26]} /></mesh>
          </group>
        );
      }))}
      </Hit>
      {/* one switch's two legs: one on its row, one on its column */}
      {has("join") && f >= at("join") && (
        <group position={[nx(3) + 0.06, 0.08, nz(3)]}>
          <Beam a={[-0.12, 0, 0]} b={[-0.12, -0.06, 0]} r={0.03} color={AMBER} o={k("join", 8)} />
          <Beam a={[0.12, 0, 0]} b={[0.12, -0.04, 0]} r={0.03} color={CYAN} o={k("join", 8)} />
          <PulseRing f={f} start={at("join")} at={[0, 0, 0]} r={0.4} color="#ffffff" />
        </group>
      )}
      {/* J: the bridge across its crossing, current through it */}
      {has("bridge") && <mesh position={[nx(JC) + 0.06, 0.2, nz(JR)]} material={glow("#ffffff", q(k("bridge", 8), 10))}><boxGeometry args={[0.2, 0.03, 0.03]} /></mesh>}
      {has("flow") && f >= at("flow") && <mesh position={[nx(JC) + 0.12, 0.08, nz(JR) - 2.5 * ((f - at("flow")) % 40) / 40 * 1.6]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>}
      {has("hit") && f >= at("hit") && <PulseRing f={f} start={at("hit")} at={[nx(JC) + 0.06, 0.15, nz(JR)]} r={0.6} color="#ffffff" />}
      {/* the chip; every-key wires piling into a tangle; the J it read */}
      <Chip position={CHIP_AT} s={has("tiny") ? 1.6 - 0.5 * k("tiny", 14) : 1.6} lit={Math.max(k("chipread", 10), k("pins", 10) * 0.5, colJ * 0.6)} />
      {has("pins") && f >= at("pins") && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <mesh key={i} position={[CHIP_AT[0] - 0.6 + (i % 4) * 0.4, 0.1, CHIP_AT[2] + (i < 4 ? -0.7 : 0.7)]} material={glow(AMBER, q(k("pins", 10), 10))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
      ))}
      {perkey > 0.02 && Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => {
        const a: V3 = [nx(c), 0.3, nz(r)];
        const mid: V3 = [(nx(c) + CHIP_AT[0]) / 2 + tangle * 0.6 * Math.sin(r * 3 + c), 0.6 + 0.5 * tangle * ((r + c) % 3) / 2, (nz(r) + CHIP_AT[2]) / 2 + tangle * 0.5 * Math.cos(r + c * 2)];
        const u = q(perkey, 20);
        return (
          <group key={`w${r}-${c}`}>
            <Beam a={a} b={[a[0] + (mid[0] - a[0]) * Math.min(1, u * 2), a[1] + (mid[1] - a[1]) * Math.min(1, u * 2), a[2] + (mid[2] - a[2]) * Math.min(1, u * 2)]} r={0.012} color={AMBER} o={q(0.7 * perkey, 10)} />
            {u > 0.5 && <Beam a={mid} b={[mid[0] + (CHIP_AT[0] - mid[0]) * (u * 2 - 1), 0.3 + (mid[1] - 0.3) * (2 - u * 2), mid[2] + (CHIP_AT[2] - mid[2]) * (u * 2 - 1)]} r={0.012} color={AMBER} o={q(0.7 * perkey, 10)} />}
          </group>
        );
      }))}
      {has("jtag") && f >= at("jtag") && <Glyph ch="J" s={0.9} color="#e8f4ff" position={[CHIP_AT[0] - 0.2, 0.6 + 0.6 * k("jtag", 16), CHIP_AT[2] + 0.2]} o={k("jtag", 8)} />}
      {has("ok") && f >= at("ok") && <Glyph ch="✓" s={1.0} color={GREEN} position={[nx(JC) + 0.8, 0.9, nz(JR)]} o={k("ok", 8)} />}
      {ghost > 0.05 && <pointLight position={[nx(GHOST[1]), 0.8, nz(GHOST[0])]} intensity={4 * ghost} distance={2.4} color={RED} />}
      <Ask b={b} at={[nx(GHOST[1]), 1.4, nz(GHOST[0])]} px={140} />
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Matrix;
