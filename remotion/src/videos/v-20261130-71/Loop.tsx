// Loop: "ताकि डिब्बे इंजन के ऊपर रहें, और इंजन उन्हें थामे रखे।"
// Close on the engine's buffers against the last coach (medium); "हमेशा": the camera glides up along the coaches
// above; "इंजन": the buffers stay pressed as the line climbs; "थामे" (wide): the camera rises and swings back up the
// line to the first frame's view, the train climbing toward it through the tea gardens.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, Slope, SUN, Track, Train, world } from "../../three/daylight/rack";
import { HOOK_S0 } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const up = m.at("ऊपर", 32);
  const engine = m.at("इंजन", 45);
  const them = m.at("उन्हें", 60);
  const hold = m.at("थामे", 75);
  const end = Math.max(hold + 30, m.end);
  const s = HOOK_S0 - 0.05 * (end - f);
  const pose = camAt(f, [
    { at: 0, pos: world(s + 2.2, 1.5, 3.4), look: world(s + 3.95, 1.0, 0.3), fov: 38 },
    { at: up, pos: world(s + 9, 3.0, 7.2), look: world(s + 6, 2.6, 0), fov: 40 },
    { at: engine, pos: world(s + 5.5, 1.8, 4.6), look: world(s + 3.9, 1.0, 0), fov: 38 },
    { at: them, pos: world(s + 5.2, 2.6, 5.4), look: world(s + 4.2, 1.3, 0), fov: 39 },
    { at: hold, pos: world(40, 3.4, 4.5), look: world(26, 1.5, 0), fov: 40 },
  ], Math.max(24, Math.min(40, end - hold)));
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={16} shadowAt={world(s + 12, 0, 0)}>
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
export default Loop;
