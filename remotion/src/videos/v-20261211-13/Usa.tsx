// "The United States falls {bal_dir_united_states_of_america}. Washington is {bal_offset_united_states_of_america} off."
// The United States' plate drops onto its pin under Washington on "United", sags on "States" and tips west with its arrow on
// "falls"; Washington's star and the gold ring far inland show on "Washington" and the distance sign drops on "off".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Backdrop, Bench, Scene, trackOf } from "./props";

type Params = { fig?: { off?: string; dir?: string } };

const Usa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const track = trackOf(p);
  if (!track) return null;
  const fig = (p.beat.params as Params).fig ?? {};
  const un = m.at("united", 0), fa = m.at("falls", 24), wa = m.at("washington", 40), of = m.at("off", 60);
  return (
    <Scene p={p} zoom={1.08 + 0.14 * m.lerp([wa - 2, wa + 14], [0, 1])} cy={920}>
      <Backdrop name="United States of America" scale={900} o={0.5} colors={{ "United States of America": { fill: "#3c3b6e", k: 1, flag: "United States of America" } }} />
      <Bench m={m} track={track} c={{ name: "United States of America", drop: un, tipAt: fa - 14, arrow: fa + 4, arrowLabel: fig.dir, com: m.at("is", 50), sign: countText(fig.off ?? "", m.lerp([m.at("is", 50), m.at("is", 50) + 10], [0, 1])), signAt: wa }} hit={m.at("off", 60)} />
    </Scene>
  );
};
export default Usa;
