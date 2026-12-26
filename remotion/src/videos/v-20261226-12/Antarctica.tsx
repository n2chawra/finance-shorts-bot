// "So we add Antarctica": the frozen continent lifts off the bottom of the world, frost glinting on it, swings over the
// water and lands in the blue left over; a thin ring of water still shows round it and the gauge stops short of full.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { PacificScene, Raft } from "./Pacific";

const Antarctica: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("still", 40);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <g>{((x: number, y: number) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="ant" shadow={0}>
        <Raft x={x} y={y + 40} t={m.t} />
        <Char x={x} y={y + m.wave(50, 4)} s={130} outfit="tee" face={m.t >= w ? "grin" : "shock"} armR={[150 * (0.35 + 0.65 * lift), 60]} />
      </Alive>
    ))(200, 1330)}</g>
  );
  return <PacificScene p={p} screen={who} />;
};
export default Antarctica;
