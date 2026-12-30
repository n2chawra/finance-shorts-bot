// Sheet: "ऐसी मशीनों में आटा दो बेलनों में दबकर चादर बनता है,"  A plain cut to the line opened up (its covers off),
// in the same kitchen. "आटा": a lump of dough drops from above into the hopper and squashes onto the heap. "बेलनों":
// close on the two pairs of steel sheeting rollers turning, squeezing the dough flat between them (acts; the belt
// surges as they bite). "चादर": medium: the long even dough sheet rolls out of the far side along the white belt.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DoughLump, FlourPuff, LangarWorld, RL, k01, kick } from "./langarset";
import { SheetFeed } from "./plusset";
import { A, Kitchen, shot } from "./shots";

const Sheet: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 13 + f / 30;
  const aata = m.at("आटा", 14);
  const bel = Math.max(m.at("बेलनों", 40), aata + 10);
  const pose = shot(p, f, ["sheetA", "sheetR", "sheetO"]);
  // the belt speeds up a little as the rollers bite (a squeeze on the word), then settles
  let lt = 20;
  for (let i = 0; i < f; i++) lt += (1 + 0.6 * kick(i, bel, 18)) / 30;
  return (
    <LangarWorld f={f} pose={pose} focus={f < bel ? A.sheetA!.look : A.sheetR!.look}>
      {/* the sheet is plain here: no cut rounds and no scrap web yet (those are the cutter's, next beat) */}
      <Kitchen t={t} lt={lt} rows={false} line={{ cut: 1, puff: 1, fill: 0.85, rotis: false, scrap: false }}>
        {/* the lump fed from the hopper is drawn into the rollers on "बेलनों" and squeezed, and comes out as a flat sheet */}
        {f >= aata + 6 && <SheetFeed k={k01(f, bel - 2, 36)} out={k01(f, Math.max(m.at("चादर", bel + 24) - 6, bel + 14), Math.max(18, m.end - bel - 20))} />}
        {/* "आटा": a lump of dough drops into the hopper; "बेलनों": flour flies as the rollers bite */}
        <DoughLump from={[RL.hopperX, 2.75, 0]} to={[RL.hopperX, 2.0, 0]} f={f} hit={aata} s={1.8} />
        <FlourPuff at={[RL.rollersX[0], RL.tiers[0] + 0.12, 0.3]} f={f} hit={bel} size={0.16} seed="rl" />
      </Kitchen>
    </LangarWorld>
  );
};
export default Sheet;
