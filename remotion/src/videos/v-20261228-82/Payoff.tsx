// Payoff: "That is rare before {fact4}, yet about {fact1} of people between {fact2} and {fact3} get it, and new specks pour in." An age tag on the eye wall shows the under-forty figure, the jelly peels, a gauge tag shows the percent and the age band, new specks pour into the jelly.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt } from "./props";
type Params = { fig?: { pct?: string; low?: string; high?: string; rare?: string } };
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const rare = m.at("rare", 2), yet = m.at("yet", 40), ppl = m.at("people", 70), btw = m.at("between", 90), pour = m.at("pour", 130), get = m.at("get", 105), spk = m.at("specks", 120), ab = m.at("about", 55), bf = m.at("before", 15), an = m.at("and", 98);
  return (
    <AmberStage f={f}>
      <Camera3D keys={camKeys(p)} seed="payoff" drift={0.003} />
      <Focus at={AT.dial} range={1.3} />
      <Eye f={f * 3} strands={0.3 + 0.25 * k01(f, spk, 12) + 0.45 * k01(f, pour, 25)} drift={0.6 + 0.001 * f} light={0.5} shadow={0.7} detach={0.15 + 0.45 * k01(f, yet, 30) + 0.15 * k01(f, an, 15) + 0.2 * k01(f, get, 20)} lit={0.3 * k01(f, yet, 20)} hit={[rare, yet, pour, ab, bf, an]} />
      <Label3D at={AT.dial} offset={[0.05, 0.25, 0.1]} text={fig.rare ?? ""} sub="RARE BEFORE AGE" start={rare} end={Math.min(ab, ppl)} px={90} color="#ffffff" dot={0.006} />
      <Label3D at={AT.dial} offset={[0.05, 0.25, 0.1]} text={fig.pct ?? ""} sub="OF PEOPLE" start={Math.min(ab, ppl)} px={110} color="#fff04d" dot={0.006} />
      <Label3D at={AT.dial} offset={[0.05, 0.05, 0.1]} text={`${fig.low ?? ""} - ${fig.high ?? ""}`} sub="AGES" start={btw} px={80} color="#ffffff" dot={0.006} />
    </AmberStage>
  );
};
export default Payoff;
