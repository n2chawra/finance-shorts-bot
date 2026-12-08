// Switch: down among the transistors: a field of fins and gates under a dark sky, one transistor (a FinFET) in front
// drawn big, and to the side a tiny calculator block that multiplies two numbers and adds to a running total.
// Actions: dive, field, one, fin, gate, flow, off, turn, finup, wrap, flicker, patadd, patcmp, patstore, all, gang,
// calc, signs, list, in, mul, add. An illustration, not to scale; no figures.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, canvasTexture, glow, InstancedField, mat, TECH, type V3 } from "../../three/index";
import { lerpV, q, Shot, STEEL, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { FinFET3D, GREEN, Tile } from "./chip";

const CALC: V3 = [14, 0, 0];
function calcFace() {
  return canvasTexture("L0821-calcface", 512, 256, (g) => {
    g.fillStyle = "#1a2030"; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#38e1ff"; g.lineWidth = 6; g.strokeRect(10, 10, 236, 236); g.strokeStyle = "#76b900"; g.strokeRect(266, 10, 236, 236);
    g.fillStyle = "#e8f6ff"; g.font = "800 170px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("×", 128, 140); g.fillText("+", 384, 136);
  });
}
const FIELD_Z = -14;

const Switch: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const gate = Math.max(k("gate", 10), on("flow") && !on("off") ? 1 : 0) * (1 - k("off", 8));
  const flow = (on("flow") && !on("off")) ? k("flow", 10) : 0;
  const wrap = has("wrap") ? 0.25 + 0.75 * k("wrap", 24) : 1;
  // patches of the field lighting in patterns
  const patch = (c0: number, r0: number, seed: number) => Array.from({ length: 16 }, (_, i) => (r0 + Math.floor(i / 4)) * 24 + c0 + (i % 4)).filter((_, i) => ((i * 7 + seed + Math.floor(f / 6)) % 3) !== 0);
  const pick: number[] = [
    ...(on("patadd") || on("all") ? patch(4, 6, 1) : []),
    ...(on("patcmp") || on("all") ? patch(11, 9, 2) : []),
    ...(on("patstore") || on("all") ? Array.from({ length: 16 }, (_, i) => (13 + Math.floor(i / 4)) * 24 + 17 + (i % 4)) : []),
    ...(on("gang") ? Array.from({ length: 25 }, (_, i) => (10 + Math.floor(i / 5)) * 24 + 9 + (i % 5)) : []),
    ...(on("flicker") ? Array.from({ length: 30 }, (_, i) => Math.floor((i * 97 + Math.floor(f / 5) * 31) % 576)) : []),
  ];
  // the calculator: tiles in, multiply, add to the running total
  const calcK = Math.max(k("calc", 16), has("list") || has("in") ? 1 : 0);
  const list = k("list", 24), inK = k("in", 16), mul = on("mul") ? Math.max(0, 1 - (f - at("mul")) / 14) : 0, add = k("add", 18);
  const total = 0.4 + 0.4 * add + 0.15 * k("grow", 12);
  const anchors: Record<string, Anchor> = {
    array: { look: [0, 0, FIELD_Z + 4], dir: [0.3, 0.75, 1], d: 15 },
    fin: { look: [0, 0.45, 0], dir: [0.6, 0.55, 1], d: 5.4 },
    gate: { look: [0, 0.7, 0], dir: [0.5, 0.65, 1], d: 3.4 },
    side: { look: [0, 0.45, 0], dir: [1, 0.3, 0.12], d: 3.6 },
    calc: { look: [CALC[0], 1.2, 0], dir: [0.15, 0.4, 1], d: 6.4 },
  };
  const pos = (on2: string): V3 => on2 === "gate" ? [0.2, 1.35, 0.4] : on2 === "fin" ? [-1.0, 0.85, 0.3] : on2 === "fin2" ? [0, 0.75, 0.25] : on2 === "total" ? [CALC[0] + 2.4, 2.6, 0] : [0, 1, 0];
  const side = has("turn") || has("finup") || has("wrap");
  return (
    <Shot p={p} b={b} anchors={anchors} seed="switch" backdrop={STEEL} floor={false} bloom={1.25} light={0.95}
      dust={{ c: [0, 1, -4], r0: 5, r1: 20, size: 0.07, color: "#bfe6ff" }} fog={{ color: "#05070a", near: 12, far: 40 }}>
      <mesh material={mat("clay", "#0b0e13")} position={[0, -0.42, -10]}><boxGeometry args={[60, 0.2, 60]} /></mesh>
      {/* the field of transistors behind */}
      <InstancedField position={[0, -0.3, FIELD_Z]} cols={24} rows={24} spacing={1.15} shape="transistor" start={-60} reveal={1} wave={on("field") || on("dive") || on("flicker") || on("ripple") ? (on("ripple") ? 12 : 6) : 0} waveColor={TECH.cyan} pick={pick} pickColor={TECH.amber} seed="L0821-field" />
      {/* the one transistor, drawn big */}
      <group>
        <Hit f={f} hit={hitFrames(b)}><FinFET3D contacts={!side} f={f} gate={gate} flow={flow} wrap={wrap} fin={Math.max(k("fin", 12), k("finup", 12)) * (1 - k("off", 8))} hi={Math.max(k("one", 12) * (1 - k("fin", 10)), 0)} /></Hit>
      </group>
      {/* the tiny calculator block */}
      {calcK > 0.02 && <group position={CALC} scale={q(calcK)}>
        <mesh material={mat("brushed", "#2a3040")} position={[0, 0.75, 0]}><boxGeometry args={[3.0, 1.5, 1.4]} /></mesh>
        <mesh position={[0, 0.9, 0.71]}><planeGeometry args={[2.7, 1.35]} /><meshBasicMaterial map={calcFace()} toneMapped={false} /></mesh>
        <mesh position={[-0.7, 1.55, 0]} material={glow(TECH.cyan, q(0.3 + 0.7 * mul))}><boxGeometry args={[1.2, 0.08, 1.0]} /></mesh>
        {/* the running total: a bar that grows */}
        <Block size={[0.5, 0.1 + 2.0 * total, 0.5]} radius={0.04} material={mat("glossy", "#1a2030", { emissive: GREEN, emissiveIntensity: 0.8 })} position={[2.3, (0.1 + 2.0 * total) / 2, 0]} />
      </group>}
      {/* number tiles: a long row slides in, two go into the calculator, a product drops onto the total */}
      {has("list") && Array.from({ length: 6 }, (_, i) => {
        const goes = (i < 2 && on("in")) || (i >= 2 && i < 4 && on("again"));
        const start: V3 = [CALC[0] - 9 + i * 0.75 + 4 * list, 2.4, 0.2];
        const P = goes ? lerpV(start, [CALC[0] - 0.9 + (i % 2) * 0.4, 1.7, 0], i < 2 ? inK : 0.6 * k("again", 16)) : start;
        const s = goes && i < 2 ? 1 - 0.7 * k("mul", 10) : 1;
        return <Tile key={i} position={P} scale={s} w={0.55} h={0.55} color={i % 2 ? TECH.cyan : TECH.amber} lit={0.8} />;
      })}
      {on("add") && <Tile position={lerpV([CALC[0] + 0.6, 1.7, 0.3], [CALC[0] + 2.3, 0.3 + 2.0 * total, 0.3], add)} w={0.45} h={0.45} color={GREEN} lit={1} />}
      <Words b={b} pos={pos} px={44} />
    </Shot>
  );
};
export default Switch;
