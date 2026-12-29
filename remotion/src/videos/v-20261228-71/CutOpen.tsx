// CutOpen: "अंदर नीचे तरल पेट्रोल है,"  A plain cut: now we are under the car's rear, at the tank. The car's petrol tank,
// lifted out and set down on the road beside it (the car behind, its sill still dripping), lands with a little bounce,
// whole. "अंदर": a section plane slides in from the front and cuts it in half, the front half gone, the cut walls black
// with a red core. "तरल": the camera goes close and low on the amber liquid petrol in the bottom half, its surface
// sloshing from the cut and settling. Studied rule: cutaway-fluid-visualization (the tank's shell cut away, the liquid
// drawn whole inside).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, CK, CutLine, k01, LiftedTank, TankWorld, TANK_AT, TV } from "./tankset";

const CutOpen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const and = m.at("अंदर", 8);
  const tar = Math.max(m.at("तरल", 40), and + 14);
  // set down on the road: from 6 cm up, a little bounce
  const land = Math.min(1, f / 10);
  const drop = f < 10 ? 0.06 * (1 - land * land) : Math.max(0, 0.008 * Math.sin((f - 10) * 0.9) * Math.exp(-(f - 10) / 5));
  const cut = k01(f, and, 16);
  // the liquid sloshes as the cut passes, then settles
  const slosh = f > tar - 4 ? 0.06 * Math.sin((f - tar + 4) * 0.42) * Math.exp(-(f - tar + 4) / 22) : 0;
  const cam = camPath(f, [
    CK(0, [TV.whole.pos[0] + 0.15, TV.whole.pos[1] + 0.05, TV.whole.pos[2] + 0.25], TV.whole.look, 40),
    CK(1, TV.whole.pos, TV.whole.look, 40, Math.max(10, and - 2)),
    // "अंदर": in on the cut as it slides through
    CK(and, [-0.82, 0.58, 2.72], [-0.86, 0.13, 1.72], 38, 14),
    // "तरल": low and a little closer, the whole cut face still in frame: the amber liquid in its bottom half
    CK(tar - 2, [-0.86, 0.46, 3.05], [-0.86, 0.12, 1.72], 38, 20),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={[TANK_AT[0], 0.12, TANK_AT[2]]} shadowBox={1.4}>
      <LiftedTank f={f} cut={cut} level={0.6 + slosh} drop={drop} vapour={0.25 * cut} hit={and} />
      {/* as it settles, a glowing saw line runs round the tank's front face, then the section slides in along it on "अंदर" */}
      {f < and + 14 && <CutLine a={[TANK_AT[0] - 0.31, 0.01, TANK_AT[2] + 0.212]} b={[TANK_AT[0] + 0.31, 0.25, TANK_AT[2] + 0.212]} k={k01(f, 2, Math.max(6, and - 2))} t={f} plane="xy" />}
    </TankWorld>
  );
};
export default CutOpen;
