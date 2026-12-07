// Slip: "पकड़ नहीं बनती, और पूरी ट्रेन पीछे लुढ़कने लगती है।"
// Still no rack. "पकड़": the wheel keeps spinning, sparks behind it (medium); "पूरी": the camera pulls back to the
// engine and coaches on the slope; "पीछे" (wide): the whole train starts to slide back down the hill, wheels still
// spinning forward; "लुढ़कने": it rolls faster, down past the camera.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, FOG, FOG_COLOR, Hillside, k01, Slope, Sparks, SUN, Track, Train, world } from "../../three/daylight/rack";
import { SLIP_S } from "./Steep";

const Slip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const all = m.at("पूरी", 28);
  const back = m.at("पीछे", 60);
  const roll = m.at("लुढ़कने", 80);
  const d = Math.max(0, f - back);
  const s = SLIP_S - 0.0011 * d * d - 0.0009 * Math.max(0, f - roll) ** 2;
  const spin = -(0.12 * f + 0.004 * (f + 60) ** 2 * 0.25) - 0.5 * f;
  const pose = camAt(f, [
    { at: 0, pos: world(SLIP_S - 0.5, 1.3, 5.2), look: world(SLIP_S - 0.5, 0.7, 0), fov: 38 },
    { at: all, pos: world(SLIP_S + 6, 2.6, 22), look: world(SLIP_S + 6, 1.6, 0), fov: 40 },
    { at: back, pos: world(SLIP_S + 2, 2.6, 23), look: world(SLIP_S + 2, 1.6, 0), fov: 40 },
    { at: roll, pos: world(SLIP_S - 4, 2.6, 24), look: world(SLIP_S - 4, 1.6, 0), fov: 41 },
], 26);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={FOG} fogColor={FOG_COLOR} shadowBox={18} shadowAt={world(s + 10, 0, 0)}>
        <Cam pose={pose} />
        <Hillside />
        <Slope>
          <Track rack={0} />
          <Train s={s} f={f} spin={spin} />
          <Sparks x={s - 0.9} z={0.55} f={f} k={1 - k01(f, roll, 20)} />
          <Sparks x={s + 1.8} z={0.55} f={f + 4} k={k01(f, back, 10) * (1 - k01(f, roll, 20))} />
        </Slope>
      </DayStage>
    </Freeze>
  );
};
export default Slip;
