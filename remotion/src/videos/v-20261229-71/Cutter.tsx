// Cutter: "और साँचा रोटियाँ काटकर, बचा आटा लौटा देता है।"  The same opened line (match). "साँचा": close on the rotary
// cutter drum, its round blades rolling down onto the sheet (the drum turns a little faster as it bites). "काटकर":
// medium: the round raw rotis ride on along the belt in three lanes. "लौटा": the camera tips up after the lacy scrap web
// as it peels off and rides the return belt back over the sheeter to the hopper.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { FlourPuff, LangarWorld, RL, kick, k01, mixV, type V3 } from "./langarset";
import { CutRounds } from "./plusset";
import { A, Kitchen, shot } from "./shots";

const Cutter: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 16 + f / 30;
  const sancha = m.at("साँचा", 8);
  const lauta = Math.max(m.at("लौटा", 60), sancha + 20);
  let lt = 24;
  for (let i = 0; i < f; i++) lt += (1 + 0.5 * kick(i, sancha, 16)) / 30;
  const base = shot(p, f, ["cutA", "cutA", "webB"]);
  // "लौटा": the camera follows the scrap web up its return belt toward the hopper
  const up = k01(f, lauta, 26);
  const scrapAt: V3 = [(RL.scrapUp[0] + RL.scrapEnd[0]) / 2, (RL.scrapUp[1] + RL.scrapEnd[1]) / 2, 0.1];
  const look = mixV(base.look, scrapAt, up * 0.8);
  const pose = { pos: [base.pos[0] + (look[0] - base.look[0]), base.pos[1] + (look[1] - base.look[1]) * 0.7, base.pos[2]] as V3, look, fov: base.fov };
  return (
    <LangarWorld f={f} pose={pose} focus={up > 0.5 ? scrapAt : A.cutA!.look}>
      <Kitchen t={t} lt={lt} rows={false} line={{ cut: 1, puff: 1, fill: 0.85 }}>
        {/* "साँचा": flour flies where the cutter's blades bite the sheet */}
        <FlourPuff at={[RL.cutterX, RL.tiers[0] + 0.03, 0.3]} f={f} hit={sancha} size={0.09} seed="ct" />
        {/* the rounds the drum has cut: warmer dough with a dark cut line, apart from the paler web that lifts away */}
        <CutRounds t={lt} k={k01(f, sancha - 4, 20)} />
      </Kitchen>
    </LangarWorld>
  );
};
export default Cutter;
