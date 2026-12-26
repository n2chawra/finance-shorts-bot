// Hits: "और सीधे मंदिर की पिछली दीवार से टकराए।"
// A cut down to the temple itself, at the yard's scale, the same night: the flood piling against the back of the
// temple and parting round it. "सीधे": a boulder rides the brown water straight at the temple, seen from upstream beside
// its path. "पिछली": the camera swings round behind the temple to face its grey back wall. "दीवार": close on the wall's
// slab courses as the boulder arrives. "टकराए": it slams into the wall in a spray of stone chips and dust, rebounds
// and sinks; a second one strikes beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, flashAt, KedarWorld, Lightning, motion } from "./props";
import { KedarSet, KN, NEAR, WALL_FLOOD, WallHits, SWEPT } from "./shots";

const Hits: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const seedhe = m.at("सीधे", 9);
  const pichhli = Math.max(m.at("पिछली", 33), seedhe + 12);
  const deewar = Math.max(m.at("दीवार", 41), pichhli + 6);
  const takraye = Math.max(m.at("टकराए", 57), deewar + 8);
  const pose = camPath(f, [
    // upstream beside the boulder's path, high, the temple's back ahead and the boulder riding the water at it
    KN(0, [-18, 12, -56], [0, 5, -20], 44),
    // "सीधे" .. "दीवार": one long swing round behind the temple onto its back wall, arriving as the boulder does
    KN(seedhe, [7, 7, -31], [0.5, 4.2, -15], 42, Math.max(24, deewar - seedhe + 10)),
    // "टकराए": a small push in on the strike, then it holds while the chips fall
    KN(takraye - 4, [6, 6.6, -28.5], [0.6, 4.1, -15], 41, 14),
  ], 18, 0.02, end);
  // the strike shakes the camera for a moment
  const shake = 0.18 * Math.max(0, 1 - Math.abs(f - takraye - 2) / 8) * Math.sin(f * 2.3);
  pose.pos = [pose.pos[0] + shake * NEAR, pose.pos[1] + 0.6 * shake * NEAR, pose.pos[2]];
  const bolts = [takraye - 1];
  return (
    <KedarWorld f={f} look={pose.look} focus={pose.look} night={1} s={NEAR} flash={flashAt(f, bolts)} shadowBox={8}>
      <CamNow pose={pose} />
      <KedarSet gone={SWEPT} f={f + 560} s={NEAR} night={1} rain={0.9} flood={WALL_FLOOD} rainAt={[0, 14, -30]} rainBox={[60, 30, 60]}>
        <WallHits f={f} hit={[takraye, takraye + 14]} len={Math.max(30, takraye - seedhe + 2)} />
        <Lightning f={f} hits={bolts} at={[160, 520, -900]} len={420} width={4} seed="hits" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Hits;
