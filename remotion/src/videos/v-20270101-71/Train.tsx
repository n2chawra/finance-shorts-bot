// Train: "और उसी पल रामेश्वरम की ट्रेन आ जाए, तो सीधे समुद्र में।"
// Match from the hook: the same pose on the track short of the gap, the span still high. From the first word the
// camera swings round to look back along the approach spans, where the Rameswaram train's headlight is already coming
// on toward us (a what-if). "रामेश्वरम": it comes round onto the bridge along the approach spans. "ट्रेन": the camera
// follows it as it runs on toward the gap, the span high above. "आ": wide from the south, its front wheels near the
// rail ends at the gap under the raised span. "सीधे": the front wheels roll off the rail ends and the engine rocks on its springs as they drop. "समुद्र": close at the
// gap: the engine tips nose-down over the edge toward the sea and a white splash rises (the harm). Then it all runs back
// in plain sight: the engine rights itself and the train backs away out of frame, the rails at the gap empty again.
import React from "react";
import { interpolate } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, GapSplash, k01, KS, motion, PambanTrain, PambanWorld, PB } from "./props";
import { Bridge, seaT, type View } from "./shots";

/** the hook's last pose (Hook.tsx HOOK_END): the match */
const GAP: View = { pos: [-90, 20.5, 62], look: [-6, 16.5, 0], fov: 46 };
/** looking back west along the approach spans at the train coming */
const BACK: View = { pos: [-58, 17, 30], look: [-94, 8, 0], fov: 46 };
const FOLLOW: View = { pos: [-46, 16, 32], look: [-62, 8, 0], fov: 46 };
/** wide from the south: the gap, the raised span and the towers, the train's nose at the rail ends */
const WIDE: View = { pos: [-8, 26, 62], look: [-40, 11, 0], fov: 46 };
/** close at the gap's foot: the rail ends, the tipping engine, the splash */
const EDGE_CLOSE: View = { pos: [-22, 9.5, 24], look: [-38, 3, 0], fov: 44 };

/** the rail ends on the mainland side of the gap (the fixed deck stops at the span's end) */
const EDGE = -(PB.span.halfLength + 0.2);

const Train: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const end = p.beat.frames;
  const aur = m.at("और", 2);
  const ram = Math.max(m.at("रामेश्वरम", 18), aur + 8);
  const train = Math.max(m.at("ट्रेन", 38), ram + 10);
  const aa = Math.max(m.at("आ", 50), train + 8);
  const seedhe = Math.max(m.at("सीधे", 66), aa + 8);
  const samudra = Math.max(m.at("समुद्र", 80), seedhe + 8);
  // the run back starts once the harm has been seen, and is over before the beat ends
  const back = Math.max(samudra + 12, Math.min(samudra + 20, end - 32));

  const pose = camPath(f, [
    KS(0, GAP.pos, GAP.look, GAP.fov),
    KS(aur, BACK.pos, BACK.look, BACK.fov, Math.max(14, ram - aur + 6)),
    KS(train, FOLLOW.pos, FOLLOW.look, FOLLOW.fov, 18),
    KS(aa, WIDE.pos, WIDE.look, WIDE.fov, 16),
    KS(samudra - 2, EDGE_CLOSE.pos, EDGE_CLOSE.look, EDGE_CLOSE.fov, 14),
  ], 22, 0, end);

  // the nose along the track: on the approach spans from the first frame, at the rail ends on "सीधे", half over the gap
  // as it tips on "समुद्र"; then it backs away
  const run = interpolate(f, [0, train, aa, seedhe, samudra + 6], [-116, -80, EDGE - 2, EDGE + 5.5, EDGE + 11], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nose = run + (-140 - run) * k01(f, back, 24);
  const tip = k01(f, seedhe + 2, Math.max(10, samudra + 6 - seedhe - 2)) * (1 - k01(f, back, 12));
  const splashAt = samudra + 2;
  const headlight = Math.min(1, 0.35 + f / 10);
  return (
    <PambanWorld f={f} look={pose.look} shadowBox={pose.pos[2] > 50 ? 90 : 60}>
      <CamNow pose={pose} />
      <Bridge lift={1} t={t} approach={6}>
        <PambanTrain nose={nose} coaches={3} tip={tip} edge={EDGE} headlight={headlight} brake={f >= seedhe ? 1 : 0} t={f} hit={seedhe} />
        <GapSplash x={EDGE} s={(f - splashAt) / p.fps} />
      </Bridge>
    </PambanWorld>
  );
};
export default Train;
