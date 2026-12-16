// Payoff: "{fact2} मीटर पर उसे ज़िंदा रखती है, वो हवा जो हिलती ही नहीं।"
// Back at the post: "मीटर": the altitude board lights with the height; "ज़िंदा": down to the jawan, a soft warm glow
// kept inside his clothes; "हवा": the blizzard tears past and the glow stays put; "हिलती": the camera settles close on
// the snow-caked jacket, where the video began (loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SnowSpray } from "../../three/daylight/kashmir";
import { Jawan } from "../../three/daylight/siachen";
import { altText, FIRST, flowCam, k01, World } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const metre = m.at("मीटर", 44);
  const alive = m.at("ज़िंदा", 63);
  const air = m.at("हवा", 96);
  const still = m.at("हिलती", 117);
  // a wide that holds the whole altitude board and the jawan while the height is spoken (the board lights as the
  // number starts and stamps on "मीटर"), then one glide down to him on "ज़िंदा" and the settle into the hook's first
  // view on "हिलती" (the loop)
  const pose = flowCam(f, [
    { at: 0, pos: [0.2, 2.1, 8.0], look: [-1.2, 1.3, -0.4], fov: 44 },
    { at: alive - 4, pos: [1.0, 1.6, 4.3], look: [0, 1.15, 0], fov: 40, glide: 34 },
    { at: still - 6, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov, glide: 30 },
  ]);
  const lit = k01(f, 10, 16);
  return (
    <World f={f} pose={pose} focus={[0, 1.3, 0]} wind={0.75} gust={k01(f, air, 8)} alt={altText(p)} board={0.1 + 0.9 * lit} boardHit={k01(f, metre - 4, 12)}>
      <Jawan at={[0, 0, 0]} t={f} turn={-0.3 * (1 - k01(f, still - 10, 20))} heat={0.18 * k01(f, alive, 18)} frost={0.8} arms={0.5} hit={k01(f, air, 12)} />
      <SnowSpray from={[-1.8, 1.4, 0.4]} dir={[1.7, 0.05, -0.1]} t={f} at={air - 2} n={120} spread={0.5} speed={0.22} size={0.018} seed="gust3" />
    </World>
  );
};
export default Payoff;
