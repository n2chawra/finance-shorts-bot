// Payoff: "Tesla says one of these holds {fact3} times the energy of its older cell, with {fact4} times the power."
// A test bench (medium). "Tesla": the big cell on the bench; "says": a "Tesla's claim" tag; "holds": it fills with
// glowing charge; "energy" (close): the energy meter counts up; "older": the smaller older cell slides in beside it;
// "cell": it fills a little; "power" (medium): the power meter counts up as a bolt of light leaps from the big cell.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, Cell, CELL, direct, Dots3D, FigLabel3D, glow, Label3D, rnd, Stage3D, TECH } from "../../three/index";
import type { V3 } from "../../three/index";
import { FOG, k01, SourcePill, STUDIO, Lab, GridTop } from "./props";

type Params = { fig?: { energy?: string; power?: string } };

const fill = (n: number, r: number, h: number, x: number, seed: string, k: number): V3[] =>
  Array.from({ length: Math.round(n * k) }, (_, i) => {
    const a = rnd(seed, i) * Math.PI * 2, rr = r * Math.sqrt(rnd(seed, i + 100)) * 0.9;
    return [x + Math.cos(a) * rr, 0.3 + rnd(seed, i + 200) * h * 0.9, Math.sin(a) * rr + r * 1.02];
  });

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const says = m.at("says", 8);
  const holds = m.at("holds", 20);
  const one = m.at("one", 14);
  const these = m.at("these", 18);
  const sweep = k01(f, these, 14);
  const withW = m.at("with", 72);
  const energy = m.at("energy", 40);
  const older = m.at("older", 56);
  const cellW = m.at("cell", 66);
  const power = m.at("power", 80);
  const end = Math.max(m.end, power + 26);
  const slide = k01(f, older, 14);
  const bolt = f >= power ? Math.max(0, 1 - (f - power) / 16) : 0;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.5, 1.2, 0], dir: [0.3, 0.58, 0.76], from: 5.2, to: 4.9, dur: Math.max(10, energy), fov: 40 },
    { at: energy, move: "push", look: [0.1, 1.8, 0.3], dir: [0.25, 0.45, 0.86], to: 4.2, dur: Math.max(12, power - energy - 4) },
    { at: power - 4, move: "pullback", look: [0.7, 1.4, 0], dir: [0.3, 0.55, 0.78], to: 5.4, dur: Math.max(12, end - power) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1.3} dof={0} blur={1} shadowBox={6} fog={FOG}
        overlay={f >= says ? <SourcePill text="Data: Electrek · Sep 2020" /> : null}>
        <Camera3D keys={keys} seed="v120324-payoff" />
        <Lab f={f} seed="payoff" />
        <Block size={[7, 0.2, 6]} preset="clay" color="#4a5262" position={[0.6, 0.1, -1]} />
        <GridTop w={7} d={6} y={0.205} x={0.6} z={-1} />
        <group position={[-0.3, 0.2, 0]} rotation-y={0.6 * k01(f, one, 20)}><Cell band={TECH.cyan} /></group>
        <group position={[1.6 + 1.6 * (1 - slide), 0.2, 0]} scale={[0.46, 0.88, 0.46]}><Cell band="#8a8f99" /></group>
        {sweep > 0 && sweep < 1 && (
          <mesh position={[-0.3, 0.2 + CELL.h * (1 - sweep), 0]} rotation-x={Math.PI / 2} material={glow(TECH.white, 0.8)}>
            <torusGeometry args={[CELL.r * 1.04, 0.02, 8, 40]} />
          </mesh>
        )}
        {f >= holds && <Dots3D points={fill(120, CELL.r, CELL.h, -0.3, "pb", k01(f, holds, 16))} color={TECH.cyan} size={0.06} />}
        {f >= cellW && <Dots3D points={fill(24, CELL.r * 0.46, CELL.h * 0.88, 1.6, "ps", k01(f, cellW, 10))} color={TECH.cyan} size={0.05} />}
        {bolt > 0.05 && (
          <mesh position={[-0.3, 2.6, 0.2]} material={glow(TECH.lime, Math.round(bolt * 10) / 10)}><boxGeometry args={[0.08, 1.4 * (0.5 + bolt), 0.08]} /></mesh>
        )}
        <Label3D at={[-0.3, 2.0, 0.3]} offset={[-0.7, 0.4, 0.3]} text="Tesla's claim" start={says} end={energy} px={58} color={TECH.white} align="center" />
        {f >= energy && <FigLabel3D fig={fig.energy ?? ""} caption="times the energy" at={[-0.3, 3.0, 0.3]} start={energy + 2} count={14} px={100} />}
        {f >= older && <Label3D at={[1.6, 1.7, 0.2]} offset={[0.4, 0.5, 0.3]} text="older cell" start={older + 4} px={56} color={TECH.white} align="center" />}
        {f >= withW && f < power + 4 && <Label3D at={[1.6, 1.0, 0.3]} offset={[0.6, -0.4, 0.3]} text="and the power?" start={withW} px={56} color={TECH.lime} align="center" />}
        {f >= power && <FigLabel3D fig={fig.power ?? ""} caption="times the power" at={[1.5, 3.0, 0.3]} start={power + 2} count={14} px={100} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
