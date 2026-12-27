// Promise: "तो इंजन नहीं बदला, पटरी बदली, जो आगे अपने ही ऊपर से गुज़रती है।"
// Back on the real zig-zag, the what-if gone. The train finishes its slide and stands past the points, puffing.
// "इंजन": the camera passes along the puffing engine, the same little engine. "पटरी": it lifts along the rails to the
// wide: the Z of track climbing the hill above, its points, the upper leg still empty above the stopped train
// (first_ten.on_screen). "ऊपर": the view goes on up the hill, where far above in the morning mist a curve of the same
// line runs over a little bridge with track under it (the loop, not yet explained). Near the end the train sets off
// again toward the headshunt.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  camPath, D_SLID, enginePoint, HillSet, HillWorld, K, LegGlow, legPath, LHS, LLOW, LUP, PROMISE_END, routeLoop, routeUp, SLIDE, smooth, TrainOn, view,
} from "./hillset";
import { LOOP } from "../../three/daylight/zigzag";

const lower = legPath("lower"), shunt = legPath("headshunt"), upper = legPath("upper");
/** the loop round the knoll, from its entry to past the bridge */
const loopPath = (u: number) => routeLoop(u);
const LOOP_LEN = LOOP.len;
import { STRAIGHT_MED } from "./Straight";

/** the promise's last view (the forward beat starts on it) */
export const PROMISE_WIDE = view([20, 11, -17], 28, 32, 74, 40);

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const en = m.at("इंजन", 13);
  const pt = Math.max(m.at("पटरी", 43), en + 16);
  const up = Math.max(m.at("ऊपर", 103), pt + 24);

  // the slide's last metres, then standing; it sets off forward in the last two seconds
  const x = Math.min(f, SLIDE.stop);
  let d = SLIDE.end - (SLIDE.v * x - (SLIDE.v * x * x) / (2 * SLIDE.stop));
  const go = end - 60;
  if (f > go) d = D_SLID + (PROMISE_END.d - D_SLID) * Math.pow((f - go) / Math.max(1, end - go), 2);
  const work = f < SLIDE.stop ? 0.2 : f < go ? 0.25 + 0.15 * smooth(en - 4, en + 8, f) : 0.7;

  const cam = camPath(f, [
    K(0, STRAIGHT_MED),
    K(en, view(enginePoint(routeUp, D_SLID, 1, [0.5, 1.6, 0]), -26, 30, 28, 38), 26),
    K(pt, view([4, 8, -8], 0, 34, 70, 40), 30),
    K(up, PROMISE_WIDE, 28),
  ], 20, 0, end);
  return (
    <HillWorld f={f} pose={cam}>
      <HillSet throw={0} t={f + 300} mist={1} />
      {/* "पटरी": the Z of track lights up leg by leg; "ऊपर": the loop far above lights up round the knoll and over its own bridge */}
      <LegGlow path={lower} len={LLOW} k={smooth(pt, pt + 12, f)} o={1 - 0.6 * smooth(up, up + 12, f)} id="pl" />
      <LegGlow path={shunt} len={LHS} k={smooth(pt + 8, pt + 16, f)} o={1 - 0.6 * smooth(up, up + 12, f)} id="ps" />
      <LegGlow path={upper} len={LUP} k={smooth(pt + 12, pt + 30, f)} o={1 - 0.6 * smooth(up, up + 12, f)} id="pu" />
      <LegGlow path={loopPath} len={LOOP_LEN} k={smooth(up + 4, up + 34, f)} o={1} id="pq" />
      <TrainOn route={routeUp} hit={en + 300} d={d} dir={1} t={f + 300} work={work} />
    </HillWorld>
  );
};
export default Promise;
