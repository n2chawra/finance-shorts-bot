// Straight: "सीधा ऊपर भेजो, तो छोटे पहिये फिसलें, और सवारियों समेत ट्रेन लुढ़क जाए।"
// A what-if on the hook's own train and hill (first_ten.beat2 "act"). From the hook's wide the camera comes down to a
// medium on the train standing past the points. "सीधा": a see-through straight track draws itself off the headshunt
// and straight up the steep slope, and the train sets off onto it, the engine leaning back as it starts up. "पहिये":
// close from the side on the small wheels on the steep rail: they spin, sparks fly off the rail, steam blasts from the
// cylinders and the chimney. "फिसलें": the wheels keep spinning but the train climbs no more, then starts to creep
// back. "लुढ़क": the camera comes back out to the medium as the whole train, coaches full of passengers, slides back
// down the steep track and runs back along the headshunt; the ghost track fades away behind it (the what-if resets in
// plain sight: the real zig-zag, the upper leg still empty).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  camPath, clamp01, D_BRANCH, easeIO, enginePoint, GHOST_ARC_LEN, ghostAt, GhostTrack, GHOST_LEN, hermite, HillSet, HillWorld,
  HOOK_END_D, HOOK_WIDE, K, routeGhost, SLIDE, smooth, TrainOn, view,
} from "./hillset";

/** the medium the beat comes back to (the promise starts on it) */
export const STRAIGHT_MED = view([28, 6.5, -5], -40, 34, 38, 38);

const Straight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const si = m.at("सीधा", 9);
  const pa = Math.max(m.at("पहिये", 59), si + 24);
  const fi = Math.max(m.at("फिसलें", 69), pa + 6);
  const lu = Math.max(m.at("लुढ़क", 119), fi + 12);

  // the train: it stops creeping back, then (on "सीधा") sets off up the what-if track
  const d0 = HOOK_END_D - 0.32;
  const go = si + 10;
  const climb = D_BRANCH + GHOST_ARC_LEN + 1.6;
  const stall = climb + 0.7;
  let d: number;
  if (f < 10) d = HOOK_END_D - 0.063 * f + 0.00315 * f * f;
  else if (f < go) d = d0;
  else if (f < pa) d = d0 + (climb - d0) * easeIO((f - go) / Math.max(1, pa - go)) ;
  else if (f < fi) d = climb + 0.7 * Math.sin(clamp01((f - pa) / (fi - pa)) * Math.PI / 2);
  else if (f < lu) d = stall - 1.6 * Math.pow((f - fi) / Math.max(1, lu - fi), 2);
  else d = hermite(stall - 1.6, -3.2 / Math.max(1, lu - fi), SLIDE.end, -SLIDE.v, end - lu, f - lu);

  // wheelspin from "पहिये" on: the wheels turn on far faster than the train moves (and on, as it slides back)
  const spinOn = smooth(pa - 3, pa + 3, f);
  const spin = f < pa - 3 ? 0 : 0.55 * (f - pa + 3) * (1 - 0.4 * smooth(lu + 10, end, f));
  const sparks = spinOn * (1 - smooth(end - 8, end, f));
  const work = f < go ? 0.15 : f < pa ? 0.8 : 1;

  // the what-if track draws itself on "सीधा" and fades once the train is back on the real line
  const draw = smooth(si, si + 22, f);
  const fade = 1 - smooth(lu + 10, end - 2, f);

  const eng = (dd: number) => enginePoint(routeGhost, dd, 1, [0, 0.55, 0]);
  const close = view(eng(climb + 0.4), 64, 16, 21, 34);
  const cam = camPath(f, [
    K(0, HOOK_WIDE),
    K(1, view([33, 7.5, -7], -12, 36, 40, 38), 22),
    K(pa, close, 14),
    K(lu, STRAIGHT_MED, 18),
  ], 20, 0, end);
  const closeOn = f >= pa && f < lu + 8;
  return (
    <HillWorld f={f} pose={cam} focus={closeOn ? close.look : null}>
      <HillSet throw={0} t={f + 120} />
      <GhostTrack pts={ghostAt} len={GHOST_LEN} k={draw} o={fade} id="straight" />
      <TrainOn route={routeGhost} hit={fi + 120} d={d} dir={1} t={f + 120} work={work} spin={spin} sparks={sparks} drain={spinOn * (1 - smooth(end - 10, end, f))} />
    </HillWorld>
  );
};
export default Straight;
