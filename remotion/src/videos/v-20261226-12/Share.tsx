// Beat "Share" of v-20261226-12 on the Pacific stage (Pacific.tsx: layers and camera from the beat's params). On the water:
// the sailor turns to the viewer as Russia lifts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Char } from "../../flat/cast";
import { On, PacificScene, Raft, SPOT } from "./Pacific";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("someone", 12);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <g>{((x: number, y: number) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="share" shadow={0}>
        <Raft x={x} y={y + 40} t={m.t} />
        <Char x={x} y={y + m.wave(50, 4)} s={130} outfit="tee" face={m.t >= w ? "grin" : "neutral"} armR={[150 * (0.35 + 0.65 * lift), 120]} />
      </Alive>
    ))(200, 1330)}</g>
  );
  // "someone calls Russia huge": a gold ring picks Russia out alone on "someone" and lets go on "huge" as the camera pulls back
  const s0 = m.at("someone", 20), hg = m.at("huge", 50);
  const ring = <On ll={SPOT.Russia!} draw={(x, y) => <Ring x={x} y={y} r={330} ry={190} k={m.lerp([s0, s0 + 14], [0, 1]) * (1 - m.lerp([hg + 6, hg + 20], [0, 1]))} color="#ffd84a" hit={m.at("russia", 40)} seed="ru" />} />;
  // "the ocean": a white rim runs round the whole Pacific as Antarctica lifts out of it, the ocean named by its edge
  const oc = m.at("ocean", 90), wd = m.at("world", 130);
  const rim = <On ll={[-160, 2]} draw={(x, y) => <Ring x={x} y={y} r={470} k={m.lerp([oc, oc + 20], [0, 1]) * (1 - m.lerp([wd + 8, wd + 22], [0, 1]))} color="#ffffff" hit={oc + 20} seed="oc" />} />;
  return <PacificScene p={p} screen={who} extra={<g>{ring}{rim}</g>} />;
};
export default Share;
