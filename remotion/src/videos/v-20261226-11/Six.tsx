// Run it back: the hook's drifting grey Britain fades on "Run" while every later member drains to grey and empties,
// newest first, until only the six founders are left blue; on "just" the six flash gold together and the count sign
// drops on the Rhine; the rope ties their capitals and the two diplomats meet across the Rhine.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Slide } from "../../flat/map";
import { Realm } from "../../flat/history";
import { EraScene } from "./Atlas";
import { LOOKS } from "./props";

const FOUNDERS = ["Belgium", "France", "Germany", "Italy", "Luxembourg", "Netherlands"];

const Six: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const r = m.at("run", 4), j = m.at("just", 30);
  // the hook's Britain, still adrift where the hook left it, sinks out of the picture on "Run"
  const gone = m.lerp([r, r + 16], [0, 1]);
  const uk = gone < 1 ? (
    <Slide name="United Kingdom" to={[-16.0 - 0.6 * gone, 54.4]} k={1} fill="#9a9486" flag="United Kingdom" flagK={0.5 * (1 - gone)} opacity={1 - gone} />
  ) : null;
  // on "just": the six flash together, a gold pulse that cools back to blue
  const fl = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (m.t - j) / 26))));
  const flash = fl > 0.01 ? <Realm names={FOUNDERS} fill="#ffd84a" k={1} opacity={0.8 * fl} detail="110m" hit={j} /> : null;
  return <EraScene p={p} look={LOOKS.today} extra={<g>{uk}{flash}</g>} />;
};
export default Six;
