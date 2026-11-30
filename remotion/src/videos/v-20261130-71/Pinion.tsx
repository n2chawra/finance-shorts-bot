// Pinion: "इसलिए इंजन के नीचे लगा है एक दाँतेदार पहिया, पिनियन।"
// Back on the real track with its toothed middle rail (medium, the engine creeping up); "इंजन": the near frame and
// side tank turn to glass; "नीचे": the camera dips under the engine between its wheels; "दाँतेदार" (close): the
// pinion, two toothed discs on their axle, lights warm as it turns; "पहिया": its teeth glint just above the rack.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, k01, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";

const Pinion: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engine = m.at("इंजन", 12);
  const under = m.at("नीचे", 30);
  const toothed = m.at("दाँतेदार", 60);
  const s = -2 + 0.025 * f;
  const px = s - 0.2;
  const pose = camAt(f, [
    { at: 0, pos: world(s + 3, 1.9, 5.2), look: world(s, 1.2, 0), fov: 40 },
    { at: under, pos: world(px + 1.1, 0.62, 2.4), look: world(px, 0.48, 0), fov: 38 },
    { at: toothed, pos: world(px + 0.55, 0.52, 1.55), look: world(px, 0.42, 0), fov: 33 },
  ], 24);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={8} shadowAt={world(s, 0, 0)} focus={f >= toothed ? pose.look : null}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track />
          <Train s={s} f={f} glass={k01(f, engine, 18)} hot={f >= toothed ? 1 : 0} />
        </Slope>
      </DayStage>
    </Freeze>
  );
};
export default Pinion;
