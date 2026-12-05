// History: "Before {fact1}, when Cadillac first fitted this, drivers matched the speeds themselves by double-clutching, or heard the grind."
// An old-time workshop under a warm lamp, a crash gearbox on a wooden bench, a clutch pedal beside it (wide). "Before":
// warm sepia light; "Cadillac": the brass maker's plate with the year; "fitted": a brass ring drops in; "drivers"
// (medium): it fades, the box as it was before; "double-clutching": the pedal pumps twice and the gear's dial needle
// jumps up then down; "heard": the teeth miss; "grind" (close): sparks off the bare teeth.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BlockerRing, Block as Box, Camera3D, ClutchPedal, direct, FigLabel3D, GearboxCut, glow, lerp, mat, punch, ringX, sleeveTip, Sparks3D, Stage3D, Tacho3D, TECH } from "../../three/index";
import { FAST, k01, SHAFT } from "./props";

type Params = { fig?: { year?: string } };
const WARM = { top: "#2a1c10", bottom: "#090604", glow: "rgba(255,190,110,0.16)" };

const History: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const cad = m.at("cadillac", 12);
  const fitted = m.at("fitted", 26);
  const drivers = m.at("drivers", 60);
  const dc = m.at("double-clutching", 100);
  const heard = m.at("heard", 130);
  const grind = m.at("grind", 150);
  const x_matched = m.at("matched", 30);
  const x_themselves = m.at("themselves", 30);
  const x_this = m.at("this", 30);
  const x_by = m.at("by", 30);
  const x_speeds = m.at("speeds", 30);
  const x_or = m.at("or", 30);
  const x_in = m.at("when", 30);
  const x_first = m.at("first", 20);
  const end = Math.max(m.end, grind + 20);
  const drop = k01(f, fitted, 12);
  const gone = k01(f, drivers, 10);
  const pump = (s: number) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - s) / 12)) * Math.PI));
  const press = Math.max(pump(dc), pump(dc + 14));
  const needle = 0.75 - 0.3 * k01(f, dc, 12) + 0.25 * k01(f, dc + 16, 10) - 0.35 * k01(f, dc + 28, 12);
  const slide = 0.3 + 0.42 * k01(f, heard, 10) - (f >= grind ? 0.02 * Math.abs(Math.sin(f * 2)) : 0);
  const tip = sleeveTip(slide);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.3, 0.3, 0.4], dir: [0.4, 0.35, 0.85], from: 10.2, to: 9.4, dur: Math.max(8, drivers), fov: 40 },
    { at: drivers, move: "push", look: [-0.3, 0.5, 0.4], dir: [0.3, 0.3, 0.9], from: 9.4, to: 7.0, dur: 18 },
    { at: grind - 4, move: "push", look: [tip[0], 0.5, 0.2], dir: [0.35, 0.35, 0.87], from: 7.0, to: 3.6, dur: Math.max(10, end - grind + 4) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#0b0705", near: 12, far: 32 }}>
        <Camera3D keys={keys} seed="v0521-history" />
        <Box size={[6.2, 0.22, 3.2]} preset="clay" color="#6a4a2e" position={[0, -2.4, 0]} />
        <mesh position={[-0.6, 3.6, 1.2]} material={glow("#ffd59a", 0.9)}><sphereGeometry args={[0.2, 16, 12]} /></mesh>
        <GearboxCut f={f} hit={[fitted, heard, grind, x_matched, x_themselves, x_this, x_by, x_speeds, x_or, x_first]} slide={slide} shaft={f * SHAFT} gear={f * FAST} ring={false} lay caseShell={false} fork={false}
          sleeveLit={f >= grind ? 0.8 : 0} dogLit={f >= grind ? 0.8 : 0} litColor="#ff4d3d" />
        {drop > 0 && gone < 1 && (
          <group scale={1 - gone}>
            <BlockerRing position={[ringX(0), lerp(2.2, 0, drop), 0]} angle={f * SHAFT} lit={0.6} litColor="#ffd27a" />
          </group>
        )}
        {/* the maker's brass plate on the bench */}
        <mesh scale={1 + 0.1 * punch(f, [cad, x_in])} position={[-1.9, -1.55, 1.0]} rotation-x={-0.5} material={mat("gold", "#c99a3e")}><boxGeometry args={[1.2, 0.7, 0.05]} /></mesh>
        {f >= cad && <FigLabel3D fig={fig.year ?? ""} caption="Cadillac" at={[-1.9, -0.9, 1.1]} start={cad} count={0} px={90} />}
        <ClutchPedal position={[-2.3, -0.6, -0.4]} press={press} />
        <Tacho3D f={f} hit={[dc, dc + 16, x_speeds]} position={[1.6, 2.2, 0]} needle={needle} color={TECH.amber} lit={k01(f, dc, 6)} r={0.5} />
        <Sparks3D at={tip} dir={[0.2, 0.9, 0.5]} k={f >= grind ? 1 : 0} f={f} seed="v0521-old" n={26} reach={0.9} />
      </Stage3D>
    </Freeze>
  );
};
export default History;
