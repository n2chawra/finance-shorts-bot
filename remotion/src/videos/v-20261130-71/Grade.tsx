// Grade: "यहाँ चढ़ाई {fact1} तक है।"
// Across the valley, the track climbing the hillside to the upper right, mist below (wide); "चढ़ाई": a white
// gradient post beside the line turns into view; "तक" (medium): the figure paints on across its arm; "बहुत": a
// level line runs out from the rail's foot and the slope opens up above it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, GradientPost, Hillside, k01, LevelLine, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";

type Params = { fig?: { grade?: string } };
const POST = 8;

const Grade: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const grade = (p.beat.params as Params).fig?.grade ?? "";
  const climb = m.at("चढ़ाई", 30);
  const tak = m.at("तक", 60);
  const here = m.at("यहाँ", 0);
  const paint = climb + 0.3 * (tak - climb);
  const level = climb + 0.65 * (tak - climb);
  const s = -16 + 0.04 * f;
  const base = world(POST, 0, 1.9);
  const pose = camAt(f, [
    { at: here, pos: world(-6, 4.2, 12), look: world(10, 2.4, 0), fov: 42 },
    { at: climb, pos: world(0, 3.4, 9.5), look: world(POST + 1, 2.2, 1.2), fov: 40 },
    { at: paint, pos: world(3.8, 3.0, 7.0), look: world(POST, 2.5, 1.9), fov: 36 },
    { at: tak, pos: world(3.2, 2.7, 7.6), look: world(POST + 0.6, 2.2, 1.6), fov: 38 },
  ], 26);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={14} shadowAt={world(4, 0, 0)}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track />
          <Train s={s} f={f} />
        </Slope>
        <GradientPost at={[base[0], base[1] - 0.05, base[2]]} text={grade} k={k01(f, paint, 16)} />
        <LevelLine from={world(POST - 0.4, 0.02, 1.2)} len={9} k={k01(f, level, 18)} />
      </DayStage>
    </Freeze>
  );
};
export default Grade;
