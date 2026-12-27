// Reverse: "तो वो पीछे चलकर, ऊपर वाली पटरी पर चढ़ जाती है।"
// From the close on the thrown points the camera opens to a medium over the points and the headshunt. "पीछे": the
// train backs out of the headshunt, the coaches first, over the moved points; "ऊपर": the camera rises to the wide as
// the coaches turn off onto the upper leg, now above the lower track; "चढ़": the view drifts with them as they climb
// away up the higher ledge, the engine pushing from below, the lower track empty beneath them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Chevrons, D_BACK0, easeIO, HillSet, HillWorld, LegGlow, legPath, LUP, REV_END_D, routeBack, smooth, TAIL, TrainOn, view } from "./hillset";
import type { V3 } from "../../three/daylight/stage";

const upper = legPath("upper");
import { POINTS_CLOSE } from "./Forward";

/** the reverse's last view (the gentle beat starts on it) */
/** the chase: low from the valley side, level with the coaches, so the upper track reads as the higher one */
const mid = (d: number): [number, number, number] => { const a = routeBack(d + 15); return [a[0], a[1] + 1.2, a[2]]; };
const chase = (d: number) => view(mid(d), -50, 15, 27, 38);
export const REVERSE_WIDE = chase(REV_END_D);

const Reverse: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const pi = m.at("पीछे", 21);
  const up = Math.max(m.at("ऊपर", 41), pi + 12);
  const ch = Math.max(m.at("चढ़", 81), up + 16);

  // backing out: a gentle start, then a steady push, arriving at REV_END_D at the end
  const s0 = pi - 4, ramp = 30;
  const g = (x: number) => (x <= 0 ? 0 : x < ramp ? (x * x) / (2 * ramp) : ramp / 2 + (x - ramp));
  const d = D_BACK0 + (REV_END_D - D_BACK0) * (g(f - s0) / g(end - s0));
  const work = 0.2 + 0.5 * smooth(s0, s0 + 10, f);

  // from the close on the points the camera eases back into a chase beside the train and stays with it
  const ch0 = chase(d);
  const t0 = easeIO(f / Math.max(1, pi + 14));
  const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[2] + (b[2] - a[2]) * t0];
  const cam = { pos: mix(POINTS_CLOSE.pos, ch0.pos), look: mix(POINTS_CLOSE.look, ch0.look), fov: POINTS_CLOSE.fov + (ch0.fov - POINTS_CLOSE.fov) * t0 };
  return (
    <HillWorld f={f} pose={cam}>
      <HillSet throw={1} t={f + 700} />
      {/* "ऊपर": the higher track the coaches back onto lights up ahead of them */}
      <LegGlow path={upper} len={LUP} k={smooth(up - 4, up + 22, f)} o={1 - 0.5 * smooth(ch + 10, end, f)} id="ru" />
      {/* "पीछे": arrows on the track ahead of the leading coach, the way it is backing */}
      <Chevrons path={(u) => routeBack(d + Math.abs(TAIL) + 0.4 + u)} len={9} scale={1.5} gap={2.4} k={smooth(pi - 4, pi + 6, f) * (1 - smooth(end - 14, end - 2, f))} t={f} id="rv" />
      <TrainOn route={routeBack} hit={pi + 700} d={d} dir={-1} t={f + 700} work={work} />
    </HillWorld>
  );
};
export default Reverse;
