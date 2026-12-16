// Hook: "सियाचिन में कपड़े गर्मी नहीं बनाते तो जवान ज़िंदा कैसे?"
// Frame 0 close on the jawan in the blizzard; "सियाचिन": one slow pull back to his post, the tricolour whipping;
// "कपड़े": a gust of snow hits and frost crystals spread across his chest; "गर्मी": push in to the frosted jacket and
// hold; "जवान": he turns his head into the wind; "ज़िंदा": he hugs himself, stamps his boot and his breath puffs white.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SnowSpray } from "../../three/daylight/kashmir";
import { HeatWisps, Jawan } from "../../three/daylight/siachen";
import { altText, FIRST, flowCam, k01, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sia = m.at("सियाचिन", 15);
  const clo = m.at("कपड़े", 33);
  const heat = m.at("गर्मी", 44);
  const jaw = m.at("जवान", 86);
  const live = m.at("ज़िंदा", 97);
  // frame 0: the jawan from the knees up at his post, the tricolour whipping behind him → "सियाचिन": one slow
  // crane back and up to the whole post (hut, sandbags, board, flag, the peaks) → "गर्मी": one push in to his chest,
  // where the frost has crusted, landing with his head in frame; it holds while he turns and stamps
  const pose = flowCam(f, [
    FIRST,
    { at: sia - 2, pos: [-0.2, 2.5, 8.4], look: [-0.95, 1.55, -1.0], fov: 46, glide: 40 },
    { at: heat, pos: [0.45, 1.5, 1.75], look: [0.02, 1.45, 0], fov: 40, glide: 40 },
  ]);
  const gust = k01(f, clo - 3, 6) * (1 - k01(f, clo + 22, 18));
  return (
    <World f={f} pose={pose} focus={[0, 1.3, 0]} wind={0.65 + 0.35 * gust} gust={gust} alt={altText(p)} board={0.5}>
      <Jawan at={[0, 0, 0]} t={f} turn={-0.55 * k01(f, jaw, 16)} frost={k01(f, clo, 26)} frostSize={1.7} stamp={k01(f, live, 16)} arms={0.35 + 0.45 * k01(f, live - 4, 14)} hit={k01(f, clo, 12)} />
      <HeatWisps from={[0.14, 1.66, 0.42]} r={0.03} dir={[0.6, 0.05, 0.5]} t={f} rate={k01(f, live + 4, 8)} n={22} life={20} size={0.018} jitter={0.15} tint="#ffffff" seed="breath" />
      <SnowSpray from={[-1.1, 1.45, 0.9]} dir={[1.4, 0.05, -0.3]} t={f} at={clo - 3} n={150} spread={0.6} speed={0.2} size={0.022} seed="gust" />
      <SnowSpray from={[0.15, 0.04, 0.15]} dir={[0.8, 0.4, 0.5]} t={f} at={live + 14} n={30} spread={0.45} speed={0.05} size={0.016} seed="stampsnow" />
    </World>
  );
};
export default Hook;
