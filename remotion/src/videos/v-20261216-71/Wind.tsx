// Wind: "हवा उसकी गर्मी हर पल उड़ा ले जाती है।"
// The same post in a heat view: "हवा": a gust slams in, snow streaks sideways; "गर्मी": his body glows orange through
// the clothes; "उड़ा": the glow peels off his back and streams away downwind; "जाती": a small push after the heat as it fades blue.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SnowSpray } from "../../three/daylight/kashmir";
import { HeatWisps, Jawan, WindStreaks } from "../../three/daylight/siachen";
import { altText, flowCam, k01, World } from "./props";

const Wind: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const air = m.at("हवा", 9);
  const heat = m.at("गर्मी", 23);
  const fly = m.at("उड़ा", 47);
  const go = m.at("जाती", 56);
  // from the hook's last view, one ease back on "हवा" to a medium shot with open sky downwind (screen right), then a
  // small push after the heat on "जाती"; the jawan stays whole in frame throughout
  const pose = flowCam(f, [
    { at: 0, pos: [0.45, 1.5, 1.75], look: [0.02, 1.45, 0], fov: 40 },
    { at: air, pos: [-0.75, 1.6, 4.1], look: [0.45, 1.3, -0.3], fov: 42, glide: 30 },
    { at: go, pos: [-0.3, 1.6, 3.7], look: [0.45, 1.4, -0.3], fov: 42, glide: 26 },
  ]);
  const glow = k01(f, heat, 12);
  const rate = 0.3 * k01(f, heat + 6, 10) + 0.7 * k01(f, fly, 10);
  const gust = k01(f, air - 2, 6);
  return (
    <World f={f} pose={pose} focus={[0.3, 1.35, 0]} wind={0.6 + 0.4 * gust} gust={1} alt={altText(p)} board={0.5}>
      <Jawan at={[0, 0, 0]} t={f} turn={-0.55} heat={glow * (1 - 0.55 * k01(f, fly, 30))} arms={0.8} frost={1} hit={k01(f, air, 12)} />
      <HeatWisps from={[0.12, 1.25, -0.05]} r={0.3} dir={[2.4, 0.3, -0.5]} t={f} rate={rate} n={190} life={30} size={0.04} seed="body" cool streak={3.5} />
      <HeatWisps from={[0.1, 1.78, 0]} r={0.14} dir={[2.1, 0.45, -0.3]} t={f} rate={rate * 0.8} n={50} life={28} size={0.036} seed="head" cool streak={3.5} />
      <WindStreaks c={[0.4, 1.3, 0.1]} t={f} k={gust} box={[6, 2.6, 1.2]} n={60} speed={0.7} seed="windg" color="#ffffff" thick={0.014} />
      <SnowSpray from={[-1.8, 1.4, 0.4]} dir={[1.7, 0.05, -0.1]} t={f} at={air - 2} n={120} spread={0.5} speed={0.22} size={0.018} seed="gust2" />
    </World>
  );
};
export default Wind;
