// "Does any country stay up? France tips {bal_dir_france}: Paris is {bal_offset_france} off its middle."
// A question mark pops over the empty floor on "any" and wobbles on "stay"; France's plate drops onto its pin on "France" and is let go: it tips over, an arrow pointing the way it fell on "tips"; Paris's star and
// the gold ring on France's middle show on "Paris", the distance sign drops on "off" and the camera eases in on "middle".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Backdrop, Bench, Scene, trackOf } from "./props";

type Params = { fig?: { off?: string; dir?: string } };

const France: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const track = trackOf(p);
  if (!track) return null;
  const fig = (p.beat.params as Params).fig ?? {};
  const an = m.at("any", 0), fr = m.at("france", 30), ti = m.at("tips", 10), pa = m.at("paris", 30), of = m.at("off", 50), mi = m.at("middle", 60);
  return (
    <Scene p={p} zoom={1.08 + 0.14 * m.lerp([pa - 2, pa + 14], [0, 1]) + 0.04 * m.lerp([mi, mi + 20], [0, 1])} cy={920}>
      {m.t < fr ? <text x={540} y={560 + 10 * Math.sin(m.t / 4)} fontFamily="Poppins" fontWeight={900} fontSize={220 * m.pop(an)} textAnchor="middle" dominantBaseline="central" fill="#ffd84a" stroke="#1d1a2b" strokeWidth={12} paintOrder="stroke" transform={`rotate(${m.t >= m.at("stay", 12) ? 10 * Math.sin(m.t / 3) : 0} 540 560)`}>?</text> : null}
      <Backdrop name="France" scale={2600} o={0.5} colors={{ "France": { fill: "#002395", k: 1, flag: "France" } }} />
      <Bench m={m} track={track} c={{ name: "France", drop: fr, tipAt: ti - 8, arrow: ti + 6, arrowLabel: fig.dir, com: m.at("is", 44), sign: countText(fig.off ?? "", m.lerp([m.at("is", 44), m.at("is", 44) + 10], [0, 1])), signAt: pa, az: 20 }} hit={m.at("middle", 60)} />
    </Scene>
  );
};
export default France;
