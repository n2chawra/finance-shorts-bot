// Film: "फ़िल्मों में लगता है, गिरती गोली बस कंकड़ जैसी है।"
// A film studio: "फ़िल्मों": the clapperboard snaps shut in front of the painted baraat and the lamps blaze on;
// "गिरती": a prop pebble on a fishing line is lowered toward the crew member's cap; "कंकड़": it taps the cap and bounces
// off harmlessly, and he shrugs.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Clapper } from "../../three/daylight/baraat";
import { camFlow, k01, Studio } from "./props";

const Film: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const film = m.at("फ़िल्मों", 2);
  const fall = m.at("गिरती", 24);
  const peb = m.at("कंकड़", 46);
  const clap = k01(f, film + 2, 5);
  const pose = camFlow(f, [
    { at: 0, pos: [1.6, 1.7, 4.4], look: [-0.2, 1.5, 0], fov: 46 },
    { at: fall - 6, pos: [1.05, 2.2, 1.95], look: [0.2, 2.25, 0.6], fov: 42 },
    { at: peb + 6, pos: [1.8, 1.8, 4.0], look: [0, 1.6, 0.3], fov: 46 },
  ], 22);
  return (
    <Studio f={f} pose={pose} lamps={k01(f, film + 4, 8)} lower={k01(f, fall, Math.max(10, peb - fall))} bounce={f - peb} shrug={k01(f, peb + 8, 10) * (1 - k01(f, peb + 40, 12))} pebble={0.1}>
      <Punch f={f} hit={film + 6} at={[0.9, 1.6, 1.6]} amt={0.1}><group position={[0, -1.6 * k01(f, film + 14, 18), 0]}><Clapper at={[0.9, 1.6, 1.6]} clap={clap} yaw={-0.3} /></group></Punch>
    </Studio>
  );
};
export default Film;
