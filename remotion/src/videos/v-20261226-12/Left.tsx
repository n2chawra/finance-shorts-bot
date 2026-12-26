// Beat "Left" of v-20261226-12 on the Pacific stage (Pacific.tsx: layers and camera from the beat's params). On the water:
// the sailor points at the blue left over.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { PacificScene, Raft } from "./Pacific";

const Left: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("blue", 12);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <g>{((x: number, y: number) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="left" shadow={0}>
        <Raft x={x} y={y + 40} t={m.t} />
        <Char x={x} y={y + m.wave(50, 4)} s={130} outfit="tee" face={m.t >= w ? "grin" : "neutral"} armR={[150 * (0.35 + 0.65 * lift), 120]} />
      </Alive>
    ))(200, 1330)}</g>
  );
  return <PacificScene p={p} screen={who} />;
};
export default Left;
