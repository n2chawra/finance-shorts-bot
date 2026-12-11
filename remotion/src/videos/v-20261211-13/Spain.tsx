// Payoff: "Out of {bal_count}, only {bal_balanced} stays up: Spain. Madrid sits {bal_offset_spain} from its middle."
// Wide: every plate of the experiment in rows, a scoreboard sign with the count on "Out"; the fallen ones drop over on
// "only" and one stays standing, glowing on "stays"; on "Spain" a cut to Spain close, level on its pin in its flag;
// Madrid's star and the gold ring right beside it on "Madrid", and the distance sign on "middle".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, Flash } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { WorldMap } from "../../flat/map";
import { Backdrop, Bench, Row, Scene, trackOf } from "./props";

type Params = { fig?: { count?: string; n?: string; off?: string } };

const Spain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const track = trackOf(p);
  if (!track) return null;
  const fig = (p.beat.params as Params).fig ?? {};
  const ou = m.at("out", 0), on = m.at("only", 20), stq = m.at("stays", 34), sp = m.at("spain", 50), ma = m.at("madrid", 64), mi = m.at("middle", 90);
  const close = m.t >= sp;
  if (!close) {
    return (
      <Scene p={p} zoom={0.92 + 0.04 * m.lerp([0, sp], [0, 1])} cy={980}>
        <g opacity={0.55}><WorldMap w={1080} h={1920} center={[10, 25]} scale={300} political={0.3} land="#c9b98f" sea="#26304f" colors={{ "Spain": { fill: "#aa151b", k: m.lerp([stq, stq + 10], [0, 1]), flag: "Spain" } }} /></g>
        <Sign x={540} y={560} text={`${countText(fig.n ?? "", m.lerp([on, on + 10], [0, 1]))} / ${countText(fig.count ?? "", m.lerp([ou, ou + 18], [0, 1]))}`} size={70} h={130} pole={120} k={m.pop(ou)} hit={stq} />
        <Row m={m} track={track} y={820} fallen={m.lerp([on, on + 16], [0, 1])} glow={m.t >= stq ? "Spain" : undefined} />
      </Scene>
    );
  }
  return (
    <Scene p={p} zoom={1.12 + 0.08 * m.lerp([ma, ma + 20], [0, 1])} cy={920}>
      <Backdrop name="Spain" scale={2400} o={0.5} colors={{ "Spain": { fill: "#aa151b", k: 1, flag: "Spain" } }} />
      <Bench m={m} track={track} c={{ name: "Spain", drop: sp - 10, tipAt: sp, com: mi - 4, sign: countText(fig.off ?? "", m.lerp([ma + 4, ma + 14], [0, 1])), signAt: ma, az: 15 }} hit={m.at("middle", 90)} />
      <Flash k={m.pulse(sp, 6)} />
    </Scene>
  );
};
export default Spain;
