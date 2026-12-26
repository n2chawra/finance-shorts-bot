// Beat "Hook" of v-20261226-12 on the Pacific stage (Pacific.tsx: layers and camera from the beat's params). On the water:
// a sailor on a raft watches the first countries tip toward the water.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { PacificScene, Raft } from "./Pacific";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("pour", 12);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <g>{((x: number, y: number) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="hook" shadow={0}>
        <Raft x={x} y={y + 40} t={m.t} />
        <Char x={x} y={y + m.wave(50, 4)} s={130} outfit="tee" face={m.t >= w ? "shock" : "neutral"} armR={[150 * (0.35 + 0.65 * lift), 120]} />
      </Alive>
    ))(200, 1330)}</g>
  );
  // "every country": behind the first four, the queue of the rest lifts off home one after another and heads out over
  // the water (each hovering part-way along its own path to its spot), so the frame fills with land on its way in
  const queue = ["Brazil", "Australia", "India", "Kazakhstan", "Argentina", "Algeria", "Mexico", "Indonesia"].map((name, j) => (
    { t: "drop", name, at: "country", hold: 0.5 + 0.07 * (j % 3), delay: 8 + j * 5 }));
  return <PacificScene p={p} screen={who} more={queue} />;
};
export default Hook;
