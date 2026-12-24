// Hook: "चिनाब पर दो आधे पुल हवा में बढ़ रहे हैं, नीचे खंभा नहीं।"
// Frame 0 is the gap beat's moment (story.json first_ten): close on the crown, the crown piece jammed half into the
// sliver of sky between the two arm tips, bouncing on their edges with red clash marks, its ropes running up out of frame
// to the crane, the river far below; on "चिनाब" it bangs again. "पर": cut to the hook's own shot, the whole gorge in
// morning light, the two half-arches reaching from opposite cliffs on their stay cables. "आधे": the arms grow toward
// each other panel by panel, each panel coming down on its slings (the camera in to medium). "हवा": the camera swings
// round into the open air between the tips, the crown piece hanging on the crane above, the gap open. "नीचे": it sinks
// back and down into the gorge, the gap high above, the river below. "खंभा": a ghost pillar rises from the river to the
// gap; "नहीं": it sinks away, the air under the gap empty.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, ChenabWorld, ClashMark, GhostPillar, k01, kickAt, KC, motion } from "./props";
import { closeFor, EDGES, FLASH, Gorge, HOOK_END, JAM, ropeFor, WIDE, type View } from "./shots";

const MED: View = { pos: [70, 400, 430], look: [0, 330, 0], fov: 44 };
const AIR: View = { pos: [8, 354, 130], look: [0, 350, -20], fov: 46 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chinab = m.at("चिनाब", 12);
  const par = Math.max(m.at("पर", 22), chinab + 6);
  const aadhe = Math.max(m.at("आधे", 42), par + 8);
  const hawa = Math.max(m.at("हवा", 61), aadhe + 10);
  const neeche = Math.max(m.at("नीचे", 95), hawa + 16);
  const khamba = Math.max(m.at("खंभा", 88), neeche + 12);
  const nahin = Math.max(m.at("नहीं", 102), khamba + 8);

  if (f < par) {
    // frame 0: the jammed crown piece, already bouncing on the tips' edges; it bangs again on "चिनाब"
    const bounce = Math.abs(Math.sin(f * 0.55)) * Math.exp(-f / 9) * 1.4 + 1.1 * kickAt(f, chinab, 8);
    const pose = camPath(f, [
      KC(0, FLASH.pos, FLASH.look, FLASH.fov),
      KC(chinab - 2, [20, 366, 49], [0, 346, 0], FLASH.fov, 16),
    ], 22, 0.03, par);
    return (
      <ChenabWorld f={f} look={pose.look} shadowBox={2.5}>
        <CamNow pose={pose} />
        <Gorge f={f} bridge={{ grow: 1, close: closeFor(JAM + bounce), stays: 1, deck: 0, jack: 0 }} crane={{ x: 0, rope: 1.5 }}>
          <ClashMark pts={EDGES} f={f} hit={0} s={2.0} />
          <ClashMark pts={EDGES} f={f} hit={chinab} s={2.4} />
        </Gorge>
      </ChenabWorld>
    );
  }

  // the hook's own shot: the arms grow from node 15 to the full half (gap open) by just before "हवा"
  const grow = 0.6 + 0.4 * k01(f, par, Math.max(10, hawa - 4 - par));
  const pose = camPath(f, [
    KC(par, WIDE.pos, WIDE.look, WIDE.fov),
    KC(aadhe, MED.pos, MED.look, MED.fov, 26),
    KC(hawa, AIR.pos, AIR.look, AIR.fov, 22),
    KC(neeche - 3, HOOK_END.pos, HOOK_END.look, HOOK_END.fov, Math.max(16, khamba - neeche + 2)),
  ], 22, 0.02, p.beat.frames);
  const blink = f < par + 6 ? Math.sin(((f - par) / 6) * Math.PI) : 0;
  const far = pose.pos[2] > 8;
  return (
    <ChenabWorld f={f} look={pose.look} shadowBox={far ? 22 : 8} exposure={1.25 + 0.9 * blink}>
      <CamNow pose={pose} />
      <Gorge f={f} bridge={{ grow, close: grow >= 1 ? 0.1 : 0, stays: 1, deck: 0, jack: 0 }} crane={{ x: 0, rope: ropeFor(pose.pos) }}>
        {/* "नीचे": the open gap marked red at both tips, high over the empty river */}
        <ClashMark pts={EDGES} f={f} hit={neeche} s={4.5} out={nahin + 8} />
        {/* "खंभा": the pillar the eye expects, from the river up to the gap, then gone from the top down */}
        <GhostPillar at={[0, 0, 0]} h={340 * Math.max(0.04, k01(f, khamba - 4, 14))} r={11} k={k01(f, khamba - 4, 4)} gone={k01(f, nahin, 14)} f={f} />
      </Gorge>
    </ChenabWorld>
  );
};
export default Hook;
