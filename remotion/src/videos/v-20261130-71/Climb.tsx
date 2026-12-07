// Climb: "इंजन पिनियन घुमाता है, और ट्रेन दाँत-दर-दाँत ऊपर चढ़ती है।"
// Close on the rack drive through the glass: "इंजन": the piston rod pushes the crank on the pinion's axle;
// "घुमाता": the pinion turns faster; "ट्रेन" (medium): the camera pulls out to the engine climbing; "ऊपर": the
// pinion walks the rack teeth as it goes up the slope; "चढ़ती": the engine and coaches climb past the camera.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, k01, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const turns = m.at("घुमाता", 20);
  const train = m.at("ट्रेन", 40);
  const climb = m.at("चढ़ती", 90);
  const s = 0.02 * f + 0.0004 * Math.max(0, f - turns) ** 2;
  const sc = 0.02 * climb + 0.0004 * Math.max(0, climb - turns) ** 2;
  const pose = camAt(f, [
    { at: 0, pos: world(s + 1.3, 0.9, 2.6), look: world(s + 0.6, 0.5, 0.2), fov: 34 },
    { at: train, pos: world(s + 4, 2.2, 6.4), look: world(s + 1, 1.3, 0), fov: 40 },
    { at: climb, pos: world(sc + 9, 1.8, 5.2), look: world(sc + 5, 1.5, 0), fov: 42 },
  ], 24);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={12} shadowAt={world(s + 4, 0, 0)} focus={f < train ? pose.look : null}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track />
          <Train s={s} f={f} glass={f < climb ? 1 : 0.5} hot={1} />
        </Slope>
      </DayStage>
    </Freeze>
  );
};
export default Climb;
