// Steep: "इतनी खड़ी, कि चिकने स्टील के पहिये पटरी पर फिसल जाते हैं।"
// What if there were no rack: on "इतनी" the toothed middle rail sinks out of the track, leaving two bare rails
// (medium); "चिकने": the camera drops to the engine's smooth wheels; "स्टील" (close): one shiny wheel on the shiny
// rail; "पहिये": it turns harder; "फिसल": it spins in place, sparks flick off the rail, the engine does not climb.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, k01, Slope, Sparks, SUN, Track, Train, world } from "../../three/daylight/rack";

export const SLIP_S = 4;
/** the wheels' turn: harder and harder, the engine going nowhere */
export const slipSpin = (f: number, from: number) => -(0.12 * f + 0.004 * Math.max(0, f - from) ** 2);

const Steep: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const itni = m.at("इतनी", 2);
  const smooth = m.at("चिकने", 24);
  const steel = m.at("स्टील", 40);
  const wheels = m.at("पहिये", 60);
  const slip = m.at("फिसल", 80);
  const s = SLIP_S;
  const wx = s - 0.9;
  const pose = camAt(f, [
    { at: 0, pos: world(s - 1, 2.0, 6.5), look: world(s + 0.5, 0.6, 0), fov: 40 },
    { at: smooth, pos: world(s - 0.2, 0.9, 3.2), look: world(wx, 0.45, 0.5), fov: 38 },
    { at: steel, pos: world(wx + 0.9, 0.42, 1.75), look: world(wx - 0.1, 0.35, 0.55), fov: 34 },
    { at: slip, pos: world(wx + 0.6, 0.36, 1.6), look: world(wx - 0.2, 0.3, 0.55), fov: 32 },
  ], 22);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={8} shadowAt={world(s, 0, 0)} focus={f >= steel ? pose.look : null}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track rack={1 - k01(f, itni, 20)} />
          <Train s={s} f={f} spin={slipSpin(f, wheels)} />
          <Sparks x={wx} z={0.55} f={f} k={k01(f, slip, 6)} />
        </Slope>
      </DayStage>
    </Freeze>
  );
};
export default Steep;
