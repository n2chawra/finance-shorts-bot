// Beat "Giants" of v-20261226-12 on the Pacific stage (Pacific.tsx: layers and camera from the beat's params). On the water:
// the sailor looks round as the blue vanishes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Char } from "../../flat/cast";
import { On, PacificScene, Raft, SPOT } from "./Pacific";

const Giants: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("vanishes", 12);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <g>{((x: number, y: number) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="giants" shadow={0}>
        <Raft x={x} y={y + 40} t={m.t} />
        <Char x={x} y={y + m.wave(50, 4)} s={130} outfit="tee" face={m.t >= w ? "worried" : "neutral"} armR={[150 * (0.35 + 0.65 * lift), 120]} />
      </Alive>
    ))(200, 1330)}</g>
  );
  // "the blue vanishes fast": on "vanishes" a ring snaps round each giant in turn, the four of them eating the open water
  const v = m.at("vanishes", 12), out = m.at("last", 60);
  const giants = ["Russia", "Canada", "United States of America", "China"];
  const rings = <g>{giants.map((g, j) => {
    const f = v + j * 4;
    return <On key={g} ll={SPOT[g]!} draw={(x, y) => <Ring x={x} y={y} r={g === "Russia" ? 300 : 230} ry={g === "Russia" ? 170 : 150}
      k={m.lerp([f, f + 10], [0, 1]) * (1 - m.lerp([out, out + 12], [0, 1]))} color="#ffd84a" hit={f + 10} seed={`gi${j}`} />} />;
  })}</g>;
  return <PacificScene p={p} screen={who} extra={rings} />;
};
export default Giants;
