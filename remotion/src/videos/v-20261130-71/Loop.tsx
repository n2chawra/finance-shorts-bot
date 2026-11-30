// Loop: "और उन्हें थामे रखता है, इन्हीं दाँतों से, जो लगे हैं" (runs straight into the hook's "ऊटी की ट्रेन की
// पटरी के बीच…")
// Side-on beside the engine and the lowest coach on the slope (medium); "थामे": the engine's near side turns to
// glass, its pinion locked in the rack; "इन्हीं": the camera drops toward it; "दाँतों" (close): the pinion's teeth in
// the rack, lit warm; "लगे" (wide): the camera rises and swings back up the line to the first frame's view.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, k01, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";
import { HOOK_S0 } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hold = m.at("थामे", 25);
  const these = m.at("इन्हीं", 50);
  const teeth = m.at("दाँतों", 70);
  const fixed = m.at("लगे", 100);
  const end = Math.max(fixed + 30, m.end);
  const s = HOOK_S0 - 0.05 * (end - f);
  const px = s - 0.2;
  const glass = k01(f, hold, 14) * (1 - k01(f, fixed, 14));
  const pose = camAt(f, [
    { at: 0, pos: world(s + 3.0, 1.7, 7.5), look: world(s + 3.0, 1.2, 0), fov: 40 },
    { at: hold, pos: world(s + 1.5, 1.3, 6.0), look: world(s + 1.2, 0.9, 0), fov: 38 },
    { at: these, pos: world(px + 0.9, 0.8, 3.0), look: world(px, 0.5, 0), fov: 36 },
    { at: teeth, pos: world(px + 0.4, 0.5, 2.0), look: world(px, 0.36, 0), fov: 32 },
    { at: fixed, pos: world(40, 3.4, 4.5), look: world(26, 1.5, 0), fov: 40 },
  ], Math.max(24, Math.min(36, end - fixed)));
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={16} shadowAt={world(s + 12, 0, 0)} focus={f >= teeth && f < fixed ? pose.look : null}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track />
          <Train s={s} f={f} glass={glass} hot={f >= teeth && f < fixed ? 1 : 0} />
        </Slope>
      </DayStage>
    </Freeze>
  );
};
export default Loop;
