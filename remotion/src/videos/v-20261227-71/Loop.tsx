// Loop: "वहाँ पटरी पहाड़ी के चारों ओर घूमकर, पुल से अपने ही ऊपर निकल जाती है।"
// The same knoll with its loop laid. The train at the cone's foot sets off; "चारों": the track winds round the cone and
// the train follows it, rising as it circles, the camera keeping it in view at the same size; "पुल": the camera rises
// high to the wide: the whole loop round the hill, the plate-girder bridge over the cutting, the train coming round to
// it; "निकल": it crosses the bridge, its own track right below it in the cutting, and runs on above.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, Chevrons, HillSet, HillWorld, K, NOSE, NOSH_END_S, routeLoop, smooth, TrainOn, view } from "./hillset";
import { NOSHELF_MED } from "./NoShelf";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const ch = m.at("चारों", 49);
  const pu = Math.max(m.at("पुल", 79), ch + 14);
  const ni = Math.max(m.at("निकल", 129), pu + 20);

  // speed: off from the foot, up to a steady run round the loop, easing after the bridge
  const V = 0.7, ramp = 40;
  const dist = (x: number) => {
    if (x < ramp) return 0.05 * x + ((V - 0.05) * x * x) / (2 * ramp);
    const a = 0.05 * ramp + ((V - 0.05) * ramp) / 2;
    if (x < ni) return a + V * (x - ramp);
    const b = a + V * (ni - ramp), y = x - ni, T = Math.max(1, end - ni);
    return b + V * y - ((V - 0.3) * y * y) / (2 * T);
  };
  const s = NOSH_END_S + dist(f);
  const ahead = routeLoop(NOSH_END_S + dist(ch + 26));

  const cam = camPath(f, [
    K(0, NOSHELF_MED),
    K(6, view([routeLoop(NOSH_END_S + 6)[0], routeLoop(NOSH_END_S + 6)[1] + 2, routeLoop(NOSH_END_S + 6)[2]], 128, 50, 44, 38), Math.max(10, ch - 6)),
    K(ch, view([ahead[0], ahead[1] + 2, ahead[2]], 124, 38, 38, 38), 28),
    K(pu, view([8, 18, -40], 120, 50, 78, 40), 26),
  ], 20, 0, end);
  return (
    <HillWorld f={f} pose={cam}>
      <HillSet throw={0} loop t={f + 1500} mist={0.4 * (1 - smooth(0, pu, f))} />
      {/* "चारों": arrows run ahead of the engine round the hill, the way the track curls */}
      <Chevrons path={(u) => routeLoop(s + NOSE + 1 + u)} len={16} k={smooth(ch - 6, ch + 4, f) * (1 - smooth(pu + 8, pu + 26, f))} t={f} scale={1.8} gap={3} id="lp" />
      <TrainOn route={routeLoop} hit={ch + 1500} d={s} dir={1} t={f + 1500} work={0.75} />
    </HillWorld>
  );
};
export default Loop;
