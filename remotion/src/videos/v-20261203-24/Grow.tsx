// Grow: "Now the can grows, to {fact1} millimetres wide and {fact2} tall."
// A machinist's measuring plate (medium). "Now": the cell drops onto the plate; "can": steel calipers slide in;
// "grows": it grows to full size between the jaws; "millimetres" (close): the readout; "wide": a width bracket;
// "tall" (medium): a height bracket up its side.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Bracket3D, Camera3D, Cell, CELL, direct, FigLabel3D, glow, mat, Stage3D, TECH } from "../../three/index";
import { FOG, k01, STUDIO, Lab, GridTop } from "./props";

type Params = { fig?: { wide?: string; tall?: string } };

const Grow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const now = m.at("now", 2);
  const can = m.at("can", 10);
  const grows = m.at("grows", 18);
  const mm = m.at("millimetres", 40);
  const wide = m.at("wide", 60);
  const tall = m.at("tall", 76);
  const end = Math.max(m.end, tall + 24);
  const drop = k01(f, now - 8, 12);
  const g = 0.7 + 0.3 * k01(f, grows, 16);
  const jaw = CELL.r * g + 0.02;
  const slideIn = k01(f, can, 12);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.0, 0], dir: [0.35, 0.6, 0.72], from: 4.6, to: 4.3, dur: Math.max(10, mm), fov: 40 },
    { at: mm, move: "push", look: [0, 1.6, 0.3], dir: [0.3, 0.5, 0.81], to: 3.6, dur: Math.max(12, tall - mm) },
    { at: tall, move: "pullback", look: [0.2, 1.0, 0], dir: [0.4, 0.55, 0.73], to: 4.6, dur: Math.max(12, end - tall) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={6} fog={FOG}
>
        <Camera3D keys={keys} seed="v120324-grow" />
        <Lab f={f} seed="grow" />
        {/* the granite measuring plate */}
        <Block size={[7, 0.2, 6]} preset="clay" color="#555a63" position={[0, 0.1, -1]} />
        <GridTop w={7} d={6} y={0.205} z={-1} />
        <group position={[0, 0.2 + 1.5 * (1 - drop), 0]} scale={g}>
          <Cell band={TECH.cyan} />
        </group>
        {/* the calipers: a bar above the cell, two jaws closing on its sides, a readout box */}
        <group position={[0, 0.2 + CELL.h * g + 0.35, -0.2 + 1.6 * (1 - slideIn)]}>
          <mesh material={mat("brushed", "#cfd5dd")}><boxGeometry args={[3.0, 0.14, 0.08]} /></mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * jaw, -0.45, 0]} material={mat("brushed", "#b9c0ca")}><boxGeometry args={[0.08, 0.8, 0.08]} /></mesh>
          ))}
          <mesh position={[0.95, 0.14, 0.05]} material={mat("glossy", "#1b1e25")}><boxGeometry args={[0.8, 0.36, 0.12]} /></mesh>
          <mesh position={[0.95, 0.14, 0.12]} material={glow(TECH.lime, f >= mm ? 0.8 : 0.3)}><boxGeometry args={[0.66, 0.24, 0.01]} /></mesh>
        </group>
        {f >= mm && <FigLabel3D fig={fig.wide ?? ""} caption="mm wide" at={[0, 0.2 + CELL.h * g + 1.35, 0.2]} start={mm + 2} count={14} px={96} />}
        {f >= tall && <FigLabel3D fig={fig.tall ?? ""} caption="mm tall" at={[1.55, 0.2 + CELL.h * 0.5, 0.3]} start={tall + 2} count={14} px={96} />}
        <Bracket3D from={[-CELL.r, 0.15, 0.7]} to={[CELL.r, 0.15, 0.7]} side={[0, 0, 1]} start={wide} />
        <Bracket3D from={[0.75, 0.2, 0.3]} to={[0.75, 0.2 + CELL.h, 0.3]} side={[1, 0, 0]} start={tall} />
      </Stage3D>
    </Freeze>
  );
};
export default Grow;
