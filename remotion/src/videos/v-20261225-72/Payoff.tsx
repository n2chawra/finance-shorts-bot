// Payoff: "अब जुड़ा आर्च दोनों पहाड़ों को धकेलकर खुद को थामता है, तो तार हटते हैं।"
// Cut out to the closed arch across the gorge, still on its stays. "आर्च": wide, light runs along its whole curve as
// stones, the keystone dropping into the crown. "पहाड़ों": orange push arrows run down both legs and on into the two
// cliffs, the camera sinking a little toward the springings. "थामता": at both foundations rings run out into the rock as
// it takes the push. "तार": the stay cables come off and the arch stands alone.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ArchStones, CamNow, camPath, ChenabWorld, k01, kickAt, KC, motion, PushArrows, RockTake, StayGlow } from "./props";
import { Gorge, ropeFor, type View } from "./shots";

const MED: View = { pos: [120, 340, 620], look: [0, 300, 0], fov: 44 };
const WIDE: View = { pos: [0, 300, 1300], look: [0, 250, 0], fov: 46 };
/** lower: both springings and their cliffs in frame, the arch over them */
const FEET: View = { pos: [0, 215, 1130], look: [0, 230, 0], fov: 46 };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const aarch = m.at("आर्च", 25);
  const pahadon = Math.max(m.at("पहाड़ों", 41), aarch + 8);
  const thamta = Math.max(m.at("थामता", 81), pahadon + 16);
  const taar = Math.max(m.at("तार", 105), thamta + 12);
  const pose = camPath(f, [
    KC(0, MED.pos, MED.look, MED.fov),
    KC(Math.max(1, aarch - 6), WIDE.pos, WIDE.look, WIDE.fov, 26),
    KC(pahadon, FEET.pos, FEET.look, FEET.fov, Math.max(30, thamta - pahadon + 6)),
    KC(taar - 2, WIDE.pos, WIDE.look, WIDE.fov, 30),
  ], 22, 0.0, p.beat.frames);
  const lit = k01(f, aarch - 2, 16);
  const stays = 1 - k01(f, taar - 2, 26);
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={22}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow: 1, close: 1, stays, deck: 0, jack: 0 }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        {/* "तार": every stay flashes as it is let go, then it is gone */}
        {[-1, 1].map((h) => <StayGlow key={`s${h}`} h={h} k={kickAt(f, taar - 4, 24)} f={f} hit={taar - 4} color="#bfefff" r={2.2} />)}
        <ArchStones k={lit} f={f} glow={lit * (1 - k01(f, taar + 6, 14))} keystone={k01(f, aarch + 4, 12)} />
        <PushArrows k={k01(f, pahadon - 2, 10) * (1 - k01(f, taar + 8, 12))} f={f} n={5} s={3.2} speed={0.014} />
        {[-1, 1].map((h) => <RockTake key={h} h={h as -1 | 1} k={k01(f, pahadon + 6, 10) * (1 - k01(f, taar + 8, 12))} f={f} hit={thamta} s={3.2} />)}
      </Gorge>
    </ChenabWorld>
  );
};
export default Payoff;
