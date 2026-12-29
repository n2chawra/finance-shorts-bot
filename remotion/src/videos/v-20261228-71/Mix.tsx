// Mix: "और हवा में भाप बस {fact1} से {fact2} हो, तभी जलती है।"  On the same tank. "हवा": a gauge strip standing on the tank's
// roof by the pocket unrolls up from its foot: a dark scale with one narrow blue band low down, where petrol vapour in air
// can burn, its two figures painted by its marks (params.fig.low, .high). "भाप": its red needle starts up from the foot.
// "बस": it reaches the band's low mark and the band lights. "से": it climbs through the band's middle, the gauge
// jolts and the pocket starts to flicker blue. "हो": it reaches the high mark. "तभी"/"जलती": it settles
// inside the band, and only then the pocket of mixed vapour and air by the vent glows the pale blue of a lean flame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { AirSpecks, bandOf, BurnGauge, camPath, CK, GAUGE_AT, GAUGE_H, k01, lerp, LiftedTank, MixPocket, numOf, POCKET_AT, TankWorld, TV, Vapour as Haze, vapourBox, type V3 } from "./tankset";

type Params = { fig?: { low?: string; high?: string } };

/** the pocket by the vent, brought to the front slice behind the cut so the roof never hides it */
const NEAR_POCKET: V3 = [POCKET_AT[0], POCKET_AT[1], vapourBox(0.6)[1][2] - 0.016];

const Mix: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const low = fig.low ?? "", high = fig.high ?? "";
  const hawa = 2;
  const bhap = Math.max(m.at("भाप", 30), hawa + 10);
  // the needle follows the spoken figures: at the low mark as the first one ends ("से"), at the high mark on "हो"
  const se = Math.max(m.at("से", 56), bhap + 16);
  const bas = Math.max(se - 4, bhap + 10);
  const ho = Math.max(m.at("हो", 100), se + 14);
  const jal = Math.max(m.at("जले", 124), ho + 10);
  const { lo, hi } = bandOf(numOf(low, 1), numOf(high, 8));
  // the needle: up from the foot to the low mark, on to the high mark, back to the band's middle
  const needle = f < bas ? lerp(0, lo, k01(f, bhap, bas - bhap)) : f < ho ? lerp(lo, hi, k01(f, se, ho - se)) : lerp(hi, (lo + hi) / 2, k01(f, ho + 2, 12));
  const inBand = needle >= lo - 0.005 && needle <= hi + 0.005 ? 1 : 0;
  const lit = inBand * (0.15 * k01(f, bas, 8) + 0.25 * k01(f, se, 8) * (0.7 + 0.3 * Math.sin(f * 0.9)) + 0.6 * k01(f, jal - 2, 8));
  const cam = camPath(f, [
    CK(0, [-0.7, 0.55, 2.4], [-0.73, 0.2, 1.68], 38),
    // as it unrolls: in close on the gauge, both figures whole in the frame, and hold there while they are spoken
    CK(4, TV.gauge.pos, TV.gauge.look, 36, 20),
    // "से": a short pan up the scale with the needle toward the high mark, same size
    CK(se, [TV.gauge.pos[0], TV.gauge.pos[1] + 0.02, TV.gauge.pos[2]], [TV.gauge.look[0], TV.gauge.look[1] + 0.02, TV.gauge.look[2]], 36, Math.max(14, ho - se)),
    // "जले": back to medium: the gauge and the pocket glowing below it
    CK(jal - 4, [-0.68, 0.6, 2.62], [-0.72, 0.22, 1.7], 38, 16),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={f < jal ? GAUGE_AT : NEAR_POCKET} shadowBox={1.4} overlay={<SourceLine p={p} />}>
      <LiftedTank f={f} vapour={1} air={0.25}>
        <Haze box={vapourBox(0.6)} k={1} rise={1} t={f + 300} n={40} seed="vp1" tint="#a97f2a" o={0.5} puff />
        <AirSpecks box={vapourBox(0.6)} n={9} k={1} t={f} toward={NEAR_POCKET} gather={1} seed="as1" s={1.8} />
        <MixPocket at={NEAR_POCKET} r={0.045} k={1} lit={lit} t={f} />
        <BurnGauge at={GAUGE_AT} h={GAUGE_H} low={low} high={high} lo={lo} hi={hi} needle={needle} k={k01(f, hawa, 14)} glow={k01(f, bas, 6)} f={f} hit={se} />
      </LiftedTank>
    </TankWorld>
  );
};
export default Mix;
