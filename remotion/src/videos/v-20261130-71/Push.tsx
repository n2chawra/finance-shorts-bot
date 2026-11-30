// Push: "और इंजन आगे नहीं, सबसे नीचे लगता है, डिब्बों को ऊपर धकेलता हुआ।"
// Wide across the valley, the whole train on the hillside; "आगे": the camera glides by the front coach, no engine
// there; "नीचे": it arrives at the downhill end, the engine at the back; "डिब्बों" (medium): the coaches above it in
// a line; "धकेलता": in on the engine's buffers pressed against the last coach as the line moves up.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ahead = m.at("आगे", 18);
  const below = m.at("नीचे", 40);
  const coaches = m.at("डिब्बों", 70);
  const push = m.at("धकेलता", 95);
  const s = -10 + 0.045 * f;
  const pose = camAt(f, [
    { at: 0, pos: world(s + 26, 7, 30), look: world(s + 14, 2, 0), fov: 40 },
    { at: ahead, pos: world(s + 34, 2.6, 8.5), look: world(s + 28, 1.8, 0), fov: 40 },
    { at: below, pos: world(s - 6, 2.6, 7.5), look: world(s - 0.5, 1.8, 0), fov: 40 },
    { at: coaches, pos: world(s - 7, 4.5, 12), look: world(s + 9, 2.2, 0), fov: 42 },
    { at: push, pos: world(s + 1.8, 1.7, 4.4), look: world(s + 3.9, 1.0, 0), fov: 38 },
  ], 26);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={22} shadowAt={world(s + 14, 0, 0)}>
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
export default Push;
