// Promise: "तो पानी जाता कहाँ है? एक ऐसी जगह, जो बाहर से दिखती नहीं।"
// Under the surface beside the bow, carried on from the what-if's wide. "पानी": the cut closes over the hull and specks
// of sea stream toward the slots low under the bow. "कहाँ": the camera follows the stream in to the dark openings.
// "जगह": the water slips through and is gone behind the black skin, the bow settling a little lower. "दिखती": the
// camera pulls back: the bow's black tiles stay closed and smooth; nothing shows where the water went.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { boatPt, camPath, floodPts, Inflow, k01, Kalvari, SeaWorld, SK, type BoatPose } from "./seaset";

const PromiseBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const pani = m.at("पानी", 11);
  const kahan = Math.max(m.at("कहाँ", 27), pani + 8);
  const jagah = Math.max(m.at("जगह", 59), kahan + 12);
  const dikh = Math.max(m.at("दिखती", 91), jagah + 12);
  const boat: BoatPose = { dive: 1, deep: 2 + 0.6 * k01(f, jagah, 24) };
  const bowHoles = floodPts().filter((q) => q[0] > 0 && q[2] > 0);
  const hole = boatPt(bowHoles[2]!, boat);
  const cam = camPath(f, [
    SK(0, [24, -6, 26], [3, -12.5, 0], 42),
    SK(pani, [38, -11.5, 11], [27, -14.8, 1], 40, 14),
    SK(kahan, [hole[0] + 12, hole[1] - 3, hole[2] + 15], [hole[0] - 1.5, hole[1] + 1, hole[2]], 38, 16),
    SK(dikh, [37, -9.5, 13], [25, -13.2, 0], 40, 20),
  ], 20, 0, m.end);
  const cut = 1 - k01(f, 0, Math.max(8, pani));
  const stream = k01(f, pani, 10) * (1 - k01(f, dikh - 8, 12));
  return (
    <SeaWorld f={f} pose={cam} depth={12}>
      <Kalvari pose={boat} f={f} hit={jagah} cut={cut} ballast={1} light={cut} t={t}>
        <Inflow to={bowHoles} t={t} k={stream} reach={3} seed={5} n={260} water />
      </Kalvari>
    </SeaWorld>
  );
};
export default PromiseBeat;
