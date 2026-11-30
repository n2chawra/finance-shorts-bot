// Hook: "ऊटी की इस ट्रेन की पटरी के बीच, ये दाँतों वाली पटरी क्यों है?"
// Frame 0: the blue-and-cream toy train climbs toward the camera through the tea gardens, steam over it (wide);
// "ट्रेन": the camera glides down toward the track; "बीच": low between the rails on the toothed middle rail;
// "दाँतों": the camera runs along the teeth; "क्यों": it tilts up as the front coach's buffer beam comes on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, k01, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";

export const HOOK_S0 = -6;
export const hookS = (f: number) => HOOK_S0 + 0.05 * f;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const train = m.at("ट्रेन", 14);
  const beech = m.at("बीच", 40);
  const teeth = m.at("दाँतों", 70);
  const why = m.at("क्यों", 100);
  const s = hookS(f);
  const run = 0.6 * k01(f, teeth, 60);
  const pose = camAt(f, [
    { at: 0, pos: world(40, 3.4, 4.5), look: world(26, 1.5, 0), fov: 40 },
    { at: train, pos: world(37.5, 1.4, 1.2), look: world(28, 0.7, 0), fov: 41 },
    { at: beech, pos: world(36.2, 0.45, 0), look: world(30, 0.22, 0), fov: 44 },
    { at: teeth, pos: world(35.9 - run, 0.4, 0.04), look: world(31, 0.3, 0), fov: 44 },
    { at: why, pos: world(35.4 - run, 0.42, 0.04), look: world(31, 1.25, 0), fov: 46 },
  ], 22);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={16} shadowAt={world(s + 18, 0, 0)} focus={f >= beech ? pose.look : null}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track />
          <Train s={s} f={f} />
        </Slope>
      </DayStage>
    </Freeze>
  );
};
export default Hook;
