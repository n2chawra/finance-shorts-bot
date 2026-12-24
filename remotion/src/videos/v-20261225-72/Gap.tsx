// Gap: "जब तक बीच में एक जगह बचती है। अब टुकड़ा जाए कैसे?"
// The crown, the arms nearly done. "बीच": the last panels land on both tips, the two arms reaching toward each other.
// "जगह": close, the gap closes down to a sliver of sky. "टुकड़ा": the crown piece is let down from the crane toward the
// sliver. "कैसे": it jams half in on the edges of both tips with red clash marks, bouncing: too wide for the gap. This is
// the hook's frame 0: the beat ends on that view.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BoltSparks, CamNow, camPath, ChenabWorld, ClashMark, k01, kickAt, KC, motion, nodeAt } from "./props";
import type { V3 } from "../../three/daylight/stage";
import { closeFor, EDGES, FLASH, Gorge, JAM, ropeFor, type View } from "./shots";

const MED: View = { pos: [70, 383, 280], look: [0, 343, 0], fov: 44 };
/** side-on to the crown, a little above: the two tips with the sliver of sky and the river between them */
const CLOSE: View = { pos: [10, 357, 56], look: [0, 347, 3], fov: 40 };

const Gap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const beech = m.at("बीच", 17);
  const jagah = Math.max(m.at("जगह", 41), beech + 8);
  const tukda = Math.max(m.at("टुकड़ा", 73), jagah + 10);
  const kaise = Math.max(m.at("कैसे", 89), tukda + 8);
  const pose = camPath(f, [
    KC(0, [-28, 359, 62], [-62, 343, 0], 42),
    KC(1, MED.pos, MED.look, MED.fov, Math.max(12, beech)),
    KC(jagah, CLOSE.pos, CLOSE.look, CLOSE.fov, 20),
    KC(kaise - 4, FLASH.pos, FLASH.look, FLASH.fov, 16),
  ], 22, 0.02, p.beat.frames);
  // the last panel of each half comes down from "बीच" and lands by "जगह": the gap is a sliver
  const grow = (19 + k01(f, beech - 2, Math.max(8, jagah - beech + 2))) / 20;
  // the crown piece (drawn once the arms are whole) comes down from the crane and jams on "कैसे"
  const g = Math.min(1, Math.max(0, (f - tukda + 2) / Math.max(6, kaise - tukda + 2)));
  const hit = f - kaise;
  const dy = f < kaise ? 30 - (30 - JAM) * g * g : JAM + (hit < 14 ? 1.5 * Math.abs(Math.sin(hit * 0.5)) * Math.exp(-hit / 6) : 0);
  // the jam's knock: the camera jolts with it and settles
  const knock = kickAt(f, kaise, 8) * 0.01;
  const view = { ...pose, pos: [pose.pos[0] + knock * 0.4, pose.pos[1] - knock, pose.pos[2]] as V3, look: [pose.look[0], pose.look[1] - knock * 1.2, pose.look[2]] as V3 };
  const near = pose.pos[2] < 4;
  return (
    <ChenabWorld f={f} look={view.look} shadowBox={near ? 3 : 10}>
      <CamNow pose={view} />
      <Gorge f={f} bridge={{ grow, close: closeFor(dy), stays: 1, deck: 0, jack: 0 }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        {/* the last panels bolted on both tips as they land */}
        {[-1, 1].map((h) => <BoltSparks key={h} at={nodeAt(h, 19.6, 1)} f={f} hit={jagah - 6} len={30} s={3} />)}
        <ClashMark pts={EDGES} f={f} hit={kaise} s={2.2} />
      </Gorge>
    </ChenabWorld>
  );
};
export default Gap;
