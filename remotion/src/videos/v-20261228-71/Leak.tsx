// Leak: "पर उसी छेद से अब पेट्रोल बाहर बहता है।"  A plain cut back to the real car on the street, low by its rear quarter,
// the sill's bullet hole dripping. "छेद": close on that hole (the hook's first frame): petrol spurts out of it. "बाहर": the
// jet arcs out from under the car over the dust, glossy amber, breaking into drops. "बहता": the camera tips down to the
// road: it runs on in a stream and the wet patch where it lands spreads out across the tarmac.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, CK, Drips, HOLE, JET_LAND, k01, lerp, ParkedCar, PetrolJet, Puddle, SKIN_JET, StreetSet, TankWorld } from "./tankset";

const Leak: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ched = m.at("छेद", 8);
  const bahar = Math.max(m.at("बाहर", 34), ched + 10);
  const bahta = Math.max(m.at("बहता", 60), bahar + 10);
  const jet = lerp(0, 0.55, k01(f, ched - 2, 8)) + 0.45 * k01(f, bahar - 2, 10);
  const v = SKIN_JET.v * (0.8 + 0.2 * k01(f, bahar - 2, 10));
  // 2026-12-28: no longer the hook's framing: low on the road in front of the hole, looking back along the sill to the rear
  // wheel, so the arc is seen side-on against the dust; then up and over to look down on the patch it feeds
  const cam = camPath(f, [
    CK(0, [0.32, 0.36, 1.78], [-0.82, 0.2, 0.98], 38),
    // "छेद": a slow creep toward the hole as it spurts
    CK(ched, [0.12, 0.33, 1.62], [-0.8, 0.2, 0.98], 38, Math.max(16, bahar - ched)),
    // "बहता": up and over, looking down on the stream feeding the spreading patch
    CK(bahta, [0.05, 1.35, 2.35], [-0.85, 0.02, 1.15], 40, Math.max(18, m.end - bahta - 2)),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={f < bahta ? HOLE.skin : JET_LAND} shadowBox={3}>
      <StreetSet t={f} />
      <ParkedCar f={f} hole={0.45 + 0.1 * k01(f, bahta, 30)} />
      {f < ched + 4 && <Drips from={[HOLE.skin[0], HOLE.skin[1] - 0.012, HOLE.skin[2] + 0.012]} t={f + 30} rate={5} k={0.8} />}
      <PetrolJet from={SKIN_JET.from} dir={SKIN_JET.dir} v={v} k={jet} t={f} hit={bahar} w={0.018} />
      <Puddle at={[HOLE.skin[0], 0, HOLE.skin[2] + 0.03]} r={0.32} t={f} seed="hk1" />
      <Puddle at={JET_LAND} r={0.04 + 0.24 * k01(f, bahar, Math.max(30, m.end - bahar))} t={f} seed="hk0" stretch={[1.3, 1]} />
    </TankWorld>
  );
};
export default Leak;
