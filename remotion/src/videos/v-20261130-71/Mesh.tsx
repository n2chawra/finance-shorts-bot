// Mesh: "इसके दाँत, बीच वाली रैक पटरी में एक-एक करके फँसते हैं।"
// Extreme close at rail level, side-on through the glass frame, the engine creeping in slow motion: "दाँत": the
// pinion's teeth come round toward the rack; "रैक": the two bars' staggered teeth below it; "पटरी": the camera slides
// along the bar; "करके": one tooth drops into a gap, then the next; "फँसते": the camera pushes in on a tooth locked
// in its gap.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";

const Mesh: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rack = m.at("रैक", 20);
  const rail = m.at("पटरी", 36);
  const lock = m.at("फँसते", 80);
  const s = -0.4 + 0.012 * f;
  const px = s - 0.2;
  const pose = camAt(f, [
    { at: 0, pos: world(px + 0.6, 0.75, 2.3), look: world(px, 0.42, 0), fov: 34 },
    { at: rack, pos: world(px + 0.4, 0.42, 2.1), look: world(px + 0.05, 0.3, 0), fov: 32 },
    { at: rail, pos: world(px - 0.4, 0.42, 2.0), look: world(px - 0.05, 0.3, 0), fov: 32 },
    { at: lock, pos: world(px - 0.2, 0.36, 1.6), look: world(px - 0.02, 0.27, 0), fov: 30 },
  ], 26);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={5} shadowAt={world(s, 0, 0)} focus={pose.look} bokeh={2}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track x0={-30} x1={40} />
          <Train s={s} f={f} glass={1} hot={1} coaches={1} />
        </Slope>
      </DayStage>
    </Freeze>
  );
};
export default Mesh;
