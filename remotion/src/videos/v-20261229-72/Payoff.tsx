// Payoff: "झरना {fact1} बेरोक गिरता है, और उसके सामने ट्रेन ख़ुद को थामकर रेंगती है।"
// Back at Dudhsagar in the monsoon. "झरना": from the falls' foot the camera rises up the white water to the lip, where
// the height (from params.fig) is painted on the rock beside it. "गिरता": the water pours over the lip and crashes down
// every tier, the spray billowing up over the arches. "सामने": the camera tilts down to the viaduct in front of it.
// "रेंगती": close beside the loaded train crawling across the arches, its leading engines holding it back, brake blocks
// glowing faintly, the water falling free behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DOWN_LOCOS, FallsTrain, FallsWorld, HeightMark, Spray, beatCam, downhill, fA, fP, k01, layout, trackPoint } from "./ghatset";

type Fig = { h?: string };
const VS = downhill(DOWN_LOCOS, 10).map((v) => (v.k === "loco" ? { ...v, brake: 0.45, smoke: 0.1 } : v));

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const jh = m.at("झरना", 9);
  const gt = Math.max(m.at("गिरता", 57), jh + 20);
  const sm = Math.max(m.at("सामने", 89), gt + 12);
  const rg = Math.max(m.at("रेंगती", 129), sm + 14);
  const run = f / 30;
  const head = -18 - run;
  const at = layout(head, VS, -1);
  const mid = layout(-18 - rg / 30, VS, -1)[2]!;
  const anchors = {
    // the bridge with the lowest tiers over it; then up and back until the whole face, lip to bridge, fills the frame
    foot: fA(trackPoint(-6, 0, -4), [0.2, 0.22, 1], 58),
    top: fA([0, 190, 0], [0.1, 0.3, 1], 175),
    // beside the arches: the engines crawl across, blocks glowing, with the white water falling free behind them
    bridge: fA(trackPoint(mid - 4, 0, 6.5), [0.4, 0.1, 1], 28),
    train: fA(trackPoint(mid, 0, 1.8), [0.42, 0.55, 1], 32),
  };
  // a wider lens, so the forested sides and dark rock frame the white water and the bridge stays in view
  const pose = beatCam(p, ["foot", "top", "bridge"], anchors, [], 52);
  const pour = k01(f, gt, 16);
  return (
    <FallsWorld f={f} pose={pose} mist={0.6} exposure={1.06} focus={f > rg ? fP(trackPoint(mid, 0, 2)) : null}>
      <HeightMark text={fig.h ?? ""} k={k01(f, jh + 8, 22)} />
      <FallsTrain vs={VS} at={at} dir={-1} travel={-run} t={t} hit={rg} />
      {/* "थामे": every leading engine holding the train back, its brake blocks glowing at the rails */}
      {at.slice(0, DOWN_LOCOS).flatMap((c, i) => [-8.45, -4.2, 4.2, 8.45].map((dx) => (
        <Spray key={`${i}${dx}`} at={trackPoint(c + dx, -0.84, 0.05)} t={t * 1.4} k={k01(f, sm, 16)} r={1.4} n={10} seed={`pyb${i}${dx}`} color="#ff6a10" alpha={1.8} glow />
      )))}
      {/* "गिरता": the spray where the water lands swells up behind and over the arches */}
      <Spray at={[0, 88, 22]} t={t} k={pour} r={26} n={14} seed="pyf" hit={gt} />
      <Spray at={[-14, 95, 30]} t={t} k={pour * 0.8} r={18} n={10} seed="pyg" />
    </FallsWorld>
  );
};
export default Payoff;
