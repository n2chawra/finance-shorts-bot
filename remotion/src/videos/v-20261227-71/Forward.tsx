// Forward: "ट्रेन आगे जाकर रुकती है, कांटा बदलता है,"
// From the promise's wide the train runs forward ("आगे") past the points into the short level headshunt; "रुकती": the
// camera comes down to a medium as it stops just short of the buffer stop, a last puff from the chimney; "कांटा": close
// on the points behind it: the pointsman pulls the ground lever over, both switch blades slide across to the upper
// track, the stretcher bars and the indicator turn with them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, Chevrons, D_STOP, enginePoint, hermite, HillSet, HillWorld, K, LHS, LLOW, NOSE, PROMISE_END, routeUp, smooth, TrainOn, view } from "./hillset";
import { ZZ_POINTS } from "../../three/daylight/zigzag";
import { PROMISE_WIDE } from "./Promise";

/** the close on the points (the reverse starts on it) */
export const POINTS_CLOSE = view([ZZ_POINTS.toe[0] - 1.6, ZZ_POINTS.toe[1] + 0.4, 0.5], 28, 32, 8.5, 34);

const Forward: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const ag = m.at("आगे", 19);
  const ru = Math.max(m.at("रुकती", 39), ag + 10);
  const ka = Math.max(m.at("कांटा", 59), ru + 10);

  const stopF = ru + 8;
  const d = f < stopF ? hermite(PROMISE_END.d, PROMISE_END.v, D_STOP, 0, stopF, f) : D_STOP;
  const halt = smooth(stopF - 5, stopF + 1, f) * (1 - smooth(stopF + 12, stopF + 30, f));
  const th = smooth(ka, ka + 16, f);

  const cam = camPath(f, [
    K(0, PROMISE_WIDE),
    K(6, view(enginePoint(routeUp, D_STOP, 1, [-2, 2, 0]), 40, 28, 44, 40), Math.max(14, ag + 4)),
    K(ru, view(enginePoint(routeUp, D_STOP, 1, [-3, 1.5, 0]), 44, 22, 28, 38), 18),
    K(ka, POINTS_CLOSE, 16),
  ], 20, 0, end);
  return (
    <HillWorld f={f} pose={cam} focus={f >= ka ? POINTS_CLOSE.look : null}>
      <HillSet throw={th} t={f + 500} />
      {/* "आगे": arrows run ahead of the engine into the headshunt, the way it is going, and go out as it stops */}
      <Chevrons path={(u) => routeUp(d + NOSE + 0.5 + u)} len={Math.max(0, LLOW + LHS - (d + NOSE + 0.5))} k={smooth(ag - 2, ag + 6, f) * (1 - smooth(ru, ru + 10, f))} t={f} scale={1.6} gap={2.6} id="fw" />
      <TrainOn route={routeUp} hit={stopF + 500} d={d} dir={1} t={f + 500} work={f < stopF ? 0.7 : Math.max(0.12, halt)} drain={halt} />
    </HillWorld>
  );
};
export default Forward;
