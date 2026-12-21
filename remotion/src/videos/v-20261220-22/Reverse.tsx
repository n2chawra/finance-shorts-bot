// Reverse: "And at the end of every chip, both slam to a stop, then race back for the next one. How hard?" Above the
// wafer on its table, under a fixed violet slit (the light never moves; the stage carries the wafer through it).
// "end": the slit reaches a chip's far edge; "chip": that chip is printed whole; "stop"/"slam": the table stops dead,
// overshoots a hair and settles, a red ring flashing round it; "race"/"back": it steps one chip over and races back
// the other way, printing the next chip; "next" (close on that chip); "hard": a blank g dial flicks on, trembling.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, ChipGrid, Focus, GDial, glow, Label3D, LITHO, mat, Stage3D, TECH } from "../../three/index";
import { CLEAN, glide, IllTag, k01 } from "./props";

const R = 1.45, N = 6, CELL = (R * 2) / N;
/** ChipGrid's chip order (serpentine rows), so the chip being printed is the grid's own chip. */
const chipList = (): [number, number][] => {
  const list: [number, number][] = [];
  for (let j = 0; j < N; j++) {
    const row: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      const x = (i - (N - 1) / 2) * CELL, z = (j - (N - 1) / 2) * CELL;
      if (Math.hypot(Math.abs(x) + CELL / 2, Math.abs(z) + CELL / 2) < R * 1.02) row.push([x, z]);
    }
    list.push(...(j % 2 === 0 ? row : row.reverse()));
  }
  return list;
};
const LIST = chipList();
const DONE = 13; // chips already printed before this beat; chip A is the next one, chip B its neighbour in the row
const A = LIST[DONE]!, B = LIST[DONE + 1]!;
const TOP = 0.47; // the wafer's surface

const Reverse: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = m.at("end", 4);
  const chip = m.at("chip", 18);
  const stop = m.at("stop", 30);
  const race = m.at("race", 52);
  const back = m.at("back", 62);
  const next = m.at("next", 80);
  const hard = m.at("hard", 100);
  // chip A scans top to bottom of the screen (the table moves up under the slit) until "stop"
  const a = k01(f, -6, Math.max(12, stop + 6), Easing.in(Easing.quad));
  // the stop: dead, with a small overshoot that rings out
  const ring = f >= stop ? 0.07 * Math.exp(-(f - stop) / 5) * Math.sin((f - stop) * 0.9) : 0;
  // "race": a quick step one chip over, then "back": it scans chip B the other way, fast
  const step = k01(f, race, 8, Easing.inOut(Easing.cubic));
  const b = k01(f, Math.max(race + 8, back - 2), Math.max(16, m.end - back - 10), Easing.inOut(Easing.quad));
  const sx = A[0] + (B[0] - A[0]) * step; // the slit's place on the wafer, in the wafer's own coordinates
  const sz = f < race + 8 ? A[1] - CELL / 2 + CELL * a : B[1] + CELL / 2 - CELL * b;
  const tx = -sx, tz = -sz - ring; // the table carries the wafer so that point sits under the fixed slit
  const flash = f >= stop - 1 ? Math.max(0, 1 - (f - stop) / 22) : 0;
  const lit = 0.85;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={CLEAN} floor="reflect" bloom={0.45} dof={1} blur={1} light={0.8} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 0.5, 0.35], dir: [0.12, 1.5, 1], d: 8.6 },
          { at: next, look: [0, 0.5, 0.1], dir: [0.12, 1.4, 1], d: 5.6, dur: 22 },
        ])} seed="v2022-reverse" />
        <Focus at={[0, TOP, 0]} range={4} />
        {/* the wafer stage's granite base stays put; the table and wafer ride on it */}
        <mesh position={[0, -0.05, 0]} material={mat("ceramic", "#3b3f47")}><BevelGeometry args={[7, 0.3, 7]} radius={0.05} /></mesh>
        <group position={[tx, 0, tz]}>
          <mesh position={[0, 0.25, 0]} material={mat("brushed", "#8d94a1")}><BevelGeometry args={[3.4, 0.3, 3.4]} radius={0.05} /></mesh>
          <mesh position={[0, 0.42, 0]} material={mat("silicon")}><cylinderGeometry args={[R + 0.06, R + 0.06, 0.04, 64]} /></mesh>
          <ChipGrid position={[0, 0.45, 0]} r={R} n={N} chips={DONE / LIST.length + 0.001} glowK={0.16} />
          {/* chip A printing as the slit crosses it, then whole; chip B printing the other way */}
          <mesh position={[A[0], TOP + 0.02, A[1] - CELL * 0.44 + (CELL * 0.88 * a) / 2]} material={glow(TECH.cyan, lit)}><boxGeometry args={[CELL * 0.88, 0.012, Math.max(0.001, CELL * 0.88 * a)]} /></mesh>
          {b > 0.01 && <mesh position={[B[0], TOP + 0.02, B[1] + CELL * 0.44 - (CELL * 0.88 * b) / 2]} material={glow(TECH.cyan, lit)}><boxGeometry args={[CELL * 0.88, 0.012, CELL * 0.88 * b]} /></mesh>}
          {flash > 0.02 && <mesh position={[0, TOP + 0.03, 0]} rotation-x={-Math.PI / 2} material={glow("#ff4040", Math.round(flash * 10) / 10)}><ringGeometry args={[R + 0.15, R + 0.3, 64]} /></mesh>}
        </group>
        {/* the fixed slit of light: a thin violet bar across one chip's width, and its sheet falling from above */}
        <mesh position={[0, TOP + 0.05, 0]} material={glow(LITHO.euv, 0.95)}><boxGeometry args={[CELL * 0.96, 0.03, 0.05]} /></mesh>
        <mesh position={[0, TOP + 1.6, 0]} material={glow(LITHO.euv, 0.06)}><boxGeometry args={[CELL * 0.96, 3.1, 0.03]} /></mesh>
        <Label3D at={[CELL * 0.48, TOP + 0.05, 0]} offset={[0.55, 0.0, -0.6]} text="SLIT" sub="stays still" start={end} end={race} px={52} color={LITHO.euv} />
        {f >= hard && (
          <group position={[0.55, 1.1, 0.55]} rotation-x={-0.85}>
            <GDial r={0.34} k={0.04 + 0.04 * Math.sin(f * 1.3)} f={f} hit={hard} />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Reverse;
