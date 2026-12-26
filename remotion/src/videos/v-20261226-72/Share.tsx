// Share: "मम्मी-पापा केदारनाथ जाएँ, तो मंदिर के पीछे देखें: वो चट्टान उसी बाढ़ में आई थी।"
// The same morning behind the temple. "केदारनाथ": a middle-aged couple in shawls comes round the temple's west back
// corner toward the rock. "पीछे": they stop at the rock, sindoor and marigolds on its face. "चट्टान":
// close on her hand touching the rock's worn side, the marigolds beside it. "बाढ़": the camera lifts off the rock and
// turns to the temple's back wall as the sky darkens to the storm, rain sweeps in and the flood pours round the temple
// again, a boulder riding at the wall: back to the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, flashAt, k01, KedarWorld, KV, Lightning, motion, SHILA } from "./props";
import { frontFor, KedarSet, KN, NEAR, SWEPT, WALL_FLOOD, WallHits } from "./shots";
import { Route } from "./pilgrims";
import type { V3 } from "../../three/daylight/stage";

const SIDE_X = KV.shila[0] - SHILA.size[0] / 2;
/** her hand on the rock's west side, a little above the waist */
const TOUCH: V3 = [SIDE_X + 0.12, 1.25, KV.shila[2] + 0.4];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const kedar = m.at("केदारनाथ", 17);
  const peeche = Math.max(m.at("पीछे", 57), kedar + 24);
  const chattan = Math.max(m.at("चट्टान", 81), peeche + 12);
  const baadh = Math.max(m.at("बाढ़", 97), chattan + 10);
  // the storm comes back on "बाढ़": night, rain, the flood pouring in round the temple
  const night = k01(f, baadh - 2, 22);
  // the couple and the houses of today are gone once the camera has turned away from the rock
  const storm = f > baadh + 22;
  const flood = f > baadh + 8 ? { ...WALL_FLOOD, front: frontFor(-90) + (WALL_FLOOD.front - frontFor(-90)) * k01(f, baadh + 10, 24) } : null;
  const pose = camPath(f, [
    KN(0, [-9, 3.2, -16], [0, 1.4, -22], 42),
    // along the temple's west side: the couple walking up the yard
    KN(Math.max(1, kedar - 10), [-13.5, 2.8, -27.5], [-4.8, 1.2, -21.6], 44, 22),
    // round the back corner with them, toward the rock
    KN(peeche - 4, [-8.5, 2.6, -28], [-3.5, 1.3, -23.5], 42, 20),
    // close on her hand on the rock, from upstream beside it
    KN(chattan - 3, [SIDE_X - 3.4, 2.5, TOUCH[2] - 3.4], [TOUCH[0] - 0.4, TOUCH[1] - 0.1, TOUCH[2] + 0.4], 42, 12),
    // "बाढ़": lifting up off the rock's top as the storm comes back
    KN(baadh - 2, [-3, 7.5, -31], [0.5, 3.6, -16], 42, 12),
    // and round to the back wall: the first frame's view
    KN(baadh + 10, [9, 6.5, -24], [0.5, 3.8, -15.5], 40, Math.max(16, end - baadh - 12)),
  ], 18, 0.02, end);
  // the last frames are lit by a strike, as frame 0 is
  // the last frames (and the hold after them) are lit by strikes, as frame 0 is
  const bolts = [baadh + 14, baadh + 22, end - 1, end + 8, end + 17];
  return (
    <KedarWorld f={f} look={pose.look} focus={pose.look} night={night} s={NEAR} flash={flashAt(f, bolts)} shadowBox={pose.pos[1] > 6 ? 10 : 5}>
      <CamNow pose={pose} />
      <KedarSet gone={storm ? SWEPT : undefined} f={f + 1240} s={NEAR} night={night} rain={0.9 * k01(f, baadh, 16)} flood={flood} lake={storm ? 0.15 : 0.1}
        temple={{ wet: 0.15 + 0.85 * night }} shila={storm ? null : { wet: night, today: 1 - night }} rainAt={[0, 14, -26]} rainBox={[50, 30, 40]}>
        {!storm && (
          <>
            {/* the couple: she touches the rock, he folds his hands beside her */}
            <Route f={f} i={0} pts={[[-6.6, 0, -15.5], [SIDE_X - 0.75, 0, TOUCH[2]]]} times={[kedar - 12, peeche]} face={0} touch={{ at: TOUCH, from: chattan - 6 }} hit={chattan} shirt="#efe8d6" shawl="#8a2b2b" kind="woman" />
            <Route f={f} i={1} pts={[[-7.8, 0, -14.8], [SIDE_X - 1.3, 0, TOUCH[2] + 1.1]]} times={[kedar - 10, peeche + 3]} face={0.5} fold={chattan + 2} shirt="#e6e0cf" shawl="#5a4632" lean={0.12} kind="man" />
          </>
        )}
        {/* the loop: a boulder riding at the back wall as the hook's first frame begins */}
        {flood ? <WallHits f={f} hit={end - 4} len={26} flood={{ ...WALL_FLOOD, front: flood.front }} /> : null}
        <Lightning f={f} hits={bolts} at={[-120, 520, -900]} len={420} width={4} seed="share" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Share;
