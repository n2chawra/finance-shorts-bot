// Puff: "और आटे का छिपा पानी भाप बनकर, उसे फुला देता है।"  The same oven (match), its exit over the puffing burners: one
// roti on the hot mesh is shown cut in half toward the camera, the camera riding with it. "पानी": in its section, tiny
// water drops sit in the dough between its two layers. "भाप": the drops turn to steam, wisps pushing the layers apart.
// "फुला": the whole roti balloons up round on the hot plate (acts).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { LangarWorld, RL, RotiSection, heroS, k01, rotiPath, type V3 } from "./langarset";
import { A, Kitchen, shot } from "./shots";

const V = 0.16;
// rotiPath's s where the bottom tier passes x (the five segments before it: to the oven, the top tier, a flip, the middle
// tier back, a flip)
const S_BOTTOM = (RL.ovenX[0] + 0.1 - RL.cutterX) + (RL.turnX[1] - (RL.ovenX[0] + 0.1)) + 2 * Math.PI * ((RL.tiers[0] - RL.tiers[1]) / 2) + (RL.turnX[1] - RL.turnX[0]) - RL.turnX[0];

const Puff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 48 + f / 30;
  const lt = 80 + f / 30;
  const pani = m.at("पानी", 20);
  const bhap = Math.max(m.at("भाप", 44), pani + 10);
  const fula = Math.max(m.at("फुला", 70), bhap + 10);
  const s = heroS(lt, 80, S_BOTTOM + 2.45, V);
  const pr = rotiPath(s) ?? { x: 2.6, y: RL.tiers[2], rz: 0, stage: 2 };
  const at: V3 = [pr.x, pr.y + 0.003, RL.lanes[2]];
  const pose = shot(p, f, ["puff", "puff", "puff"], { track: [at[0] - A.puff!.look[0], 0, 0] });
  return (
    <LangarWorld f={f} pose={pose} focus={at}>
      <Kitchen t={t} lt={lt} rows={false} station={false} line={{ cut: 1, puff: 1, speed: V, fill: 0.85 }}>
        <RotiSection at={at} t={t} water={k01(f, pani - 2, 10)} steam={k01(f, bhap, 14)} puff={0.08 + 0.12 * k01(f, bhap + 4, 20) + 0.8 * k01(f, fula, 16)} s={1.5} f={f} hit={fula + 12} />
      </Kitchen>
    </LangarWorld>
  );
};
export default Puff;
