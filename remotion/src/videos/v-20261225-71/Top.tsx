// Top: "तो पहली चोट ज़मीन पर नहीं, चोटी पर पड़ी।"
// A cut back in time: the same spot as a bare basalt hill in the morning sun, no pit, no temple. "पहली": the finished
// temple shows inside the uncut hill as a faint ghost outline, waiting; "ज़मीन": the camera comes down to the hill's
// foot, a chisel mark is struck in the ground there and a red X slams over it: not here; "चोटी": up on the hilltop
// over the ghost's back, close, a carver's mallet comes down on his chisel: the first blow, chips and a puff of dust,
// a fresh light mark left in the rock.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Carver, ChipBurst, HillDressing, K, KS, Kailasa, KailasaScale, KailasaWorld, k01, motion, Puff, RedX, Scar, swingAt } from "./props";
import { GhostTemple, H, TOP_MARK, TOP_X } from "./shots";
import type { V3 } from "../../three/daylight/stage";

/** the plain at the foot of the hill's stepped scarp, south-west of the front */
const FOOT: V3 = [-70, H(-70, -30) + 0.02, -30];

const Top: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pahli = m.at("पहली", 11);
  const zameen = Math.max(m.at("ज़मीन", 27), pahli + 10);
  const choti = Math.max(m.at("चोटी", 51), zameen + 14);
  const hy = TOP_MARK[1];
  const pose = camPath(f, [
    K(0, [-118, 78, -92], [2, 18, 0], 46),
    K(pahli, [-108, 70, -84], [4, 17, 0], 46, 20),
    K(zameen, [-88, 11, -50], [-68, 2.5, -28], 44, 18),
    K(choti - 8, [TOP_X - 4.6, hy + 2.7, -4.2], [TOP_X + 0.2, hy + 0.55, 0.1], 44, 20),
  ], 22, 0.02, p.beat.frames);
  // the carver on the hilltop, facing west down the slope toward the camera side; his first blow lands on "चोटी"
  const feet: V3 = [TOP_X + 0.85, H(TOP_X + 0.85, 0.1), 0.1];
  return (
    <KailasaWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 30 ? 30 : 5}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={0} carve={0} />
        {/* the hilltop at its true size: boulders, slabs and dry grass round the first mark */}
        <HillDressing x={TOP_X - 1} z={0} r={9} n={60} f={f} clear={1.8} seed="tp" />
        <HillDressing x={FOOT[0]} z={FOOT[2]} r={10} n={30} f={f} clear={2.2} seed="ft" />
        <GhostTemple opacity={0.5 * k01(f, pahli - 2, 14) * (1 - 0.9 * k01(f, choti - 10, 10))} f={f} hit={choti} />
        {/* not at the foot: a mark struck in the ground, crossed out */}
        <Scar at={FOOT} normal={[0, 1, 0]} s={0.9} k={k01(f, zameen - 6, 4)} f={f} hit={zameen - 6} />
        <Puff f={f} at={FOOT} hit={zameen - 6} size={1.2} />
        <RedX at={[FOOT[0], FOOT[1] + 1.6, FOOT[2]]} ry={Math.atan2(pose.pos[0] / KS - FOOT[0], pose.pos[2] / KS - FOOT[2])} s={3.2} f={f} hit={zameen + 2} out={choti - 6} />
        {/* the first blow, on the hilltop */}
        <Carver feet={feet} yaw={Math.PI} tip={TOP_MARK} swing={f < choti + 6 ? swingAt(f, choti) : swingAt(f, choti + 18)} crouch={0.9} tilt={0.9} shirt="#efe7d4" cloth="#c4572b" />
        <ChipBurst f={f} at={TOP_MARK} hits={[choti, choti + 18]} n={20} dir={[-0.4, 1, -0.3]} spread={1} speed={2.6} floor={hy - 0.02} size={0.05} seed="tp" />
        <Puff f={f} at={TOP_MARK} hit={choti} size={0.8} />
        <Puff f={f} at={TOP_MARK} hit={choti + 18} size={0.6} />
        <Scar at={TOP_MARK} normal={[0, 1, 0]} s={0.35} k={f >= choti ? 1 : 0} f={f} hit={choti} glow={0.5 * k01(f, choti, 6)} />
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Top;
