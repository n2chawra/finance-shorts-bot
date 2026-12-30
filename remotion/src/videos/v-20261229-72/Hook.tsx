// Hook: "दूधसागर के ठीक सामने, ट्रेन इतनी धीरे क्यों रेंगती है?"
// Frame 0 (story.json first_ten.frame0, from the runaway beat): close on the heaped ore wagons racing down across the
// stone arches, the white falls pouring right behind them, spray drifting over the roofs. To the end of "दूधसागर": a
// flash cut to the hook's own story: close on the uphill train's leading engine nosing toward the viaduct at walking
// pace, the falls behind. "सामने": the camera pulls up and back to the whole falls with the bridge across its foot.
// "ट्रेन": the engine noses onto the bridge with a puff of exhaust (acts). "धीरे": the camera tracks beside the empty
// wagons; a tourist on the viewing ledge, filming, walks as fast as the train. "रेंगती": on the leading engine,
// labouring, exhaust thick; the far end of the train still out of sight round the curve (first_ten.on_screen).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  DOWN_LOCOS, downhill, FallsTrain, FallsWorld, FLASH_HEAD, FLASH_V, HOOK0, HOOK0_LOOK, LedgeTourist, Spray, UPHILL,
  add, beatCam, fA, fP, k01, kick, layout, shift, sub, trackPoint, upHead,
} from "./ghatset";

const DOWN = downhill(DOWN_LOCOS);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const dud = m.at("दूधसागर", 12);
  const cut = Math.max(16, dud + 8);
  const tr = m.at("ट्रेन", 52);
  const dh = m.at("धीरे", 71);
  const rg = m.at("रेंगती", 91);

  if (f < cut) {
    // the flash-forward: the loaded train running away down across the arches (the runaway beat's what-if)
    const run = (FLASH_V * f) / 30;
    const at = layout(FLASH_HEAD - run, DOWN, -1);
    const creep = 0.04 * k01(f, 0, cut);
    const pose = { ...HOOK0, pos: add(HOOK0.pos, [(HOOK0.look[0] - HOOK0.pos[0]) * creep, 0, (HOOK0.look[2] - HOOK0.pos[2]) * creep]) as typeof HOOK0.pos };
    return (
      <FallsWorld f={f} pose={pose} whatIf={0.6} focus={HOOK0.look}>
        <FallsTrain vs={DOWN} at={at} dir={-1} travel={-run} t={t} />
        <Spray at={add(HOOK0_LOOK, [-6, 2.5, -5])} t={t} k={1} r={6} n={12} seed="hkf" />
      </FallsWorld>
    );
  }

  const head = upHead(f);
  const at = layout(head, UPHILL, 1);
  const anchors = {
    // the whole falls, lip to viaduct, the train a line of red at its foot (frames the sky, the forest and the rock)
    falls: fA([0, 196, 0], [0.1, 0.3, 1], 840),
    // "सामने": eased in and down until the viaduct crosses the lower third with the white water behind it
    front: fA(trackPoint(-46, 0, 8), [0.24, 0.2, 1], 42),
    // "धीरे": cut close beside the leading engine nosing onto the arches, the falls pouring behind it
    // "धीरे": cut to the viewing ledge: a tourist filming walks beside the wagons and keeps pace with the train
    bridge: fA(trackPoint(upHead(dh) - 38, -3.5, 1.5), [0.32, 0.3, 1], 15),
  };
  let pose = beatCam(p, ["falls", "front", "bridge!"], anchors, [], 46);
  // "धीरे" on: the camera rides along at the train's walking pace
  if (f > dh) pose = shift(pose, fP(sub(trackPoint(head), trackPoint(upHead(dh)))));
  const flash = Math.max(f < cut + 4 ? 1 - (f - cut) / 4 : 0, f >= dh && f < dh + 4 ? 1 - (f - dh) / 4 : 0);
  const lead = { ...UPHILL[0]!, smoke: 0.5 + 0.35 * kick(f, tr, 26) + 0.4 * k01(f, rg, 10) } as (typeof UPHILL)[number];
  const vs = [lead, ...UPHILL.slice(1)];
  return (
    <FallsWorld f={f} pose={pose} mist={0.6} exposure={1.06 * (1 + 0.4 * flash)} focus={f > dh ? fP(trackPoint(at[0]! - 4, 0, 2.6)) : null}>
      <FallsTrain vs={vs} at={at} dir={1} travel={head - upHead(0)} t={t} hit={tr} />
      <LedgeTourist s={head - 36} t={t} />
    </FallsWorld>
  );
};
export default Hook;
