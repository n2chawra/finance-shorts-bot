// "Chile gets close: Santiago is only {bal_offset_chile} off. Can it hold? It tips."
// Chile's long plate drops onto its pin on "Chile" and holds level; Santiago's star and the gold ring sit almost together on
// "Santiago", the distance sign drops on "only", it is let go and leans on "hold" and falls with its arrow on "tips".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Backdrop, Bench, Scene, trackOf } from "./props";

type Params = { fig?: { off?: string; dir?: string } };

const Chile: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const track = trackOf(p);
  if (!track) return null;
  const fig = (p.beat.params as Params).fig ?? {};
  const ch = m.at("chile", 0), sa = m.at("santiago", 24), on = m.at("only", 40), ho = m.at("hold", 70), ti = m.at("tips", 90);
  return (
    <Scene p={p} zoom={1.05 + 0.15 * m.lerp([sa - 2, sa + 14], [0, 1])} cy={900}>
      <Backdrop name="Chile" scale={1100} o={0.8} colors={{ "Chile": { fill: "#d52b1e", k: 1, flag: "Chile" } }} />
      <Bench m={m} track={track} c={{ name: "Chile", drop: ch, tipAt: ho - 4, arrow: ti + 4, com: m.at("off", 56), sign: countText(fig.off ?? "", m.lerp([m.at("santiago", 24) + 4, m.at("santiago", 24) + 14], [0, 1])), signAt: sa, fill: 0.62, maxH: 0.5 }} hit={m.at("hold", 70)} />
    </Scene>
  );
};
export default Chile;
