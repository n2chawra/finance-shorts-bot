// Reach: "पर इतने ऊँचे तार तक, आम इंजन का हाथ पहुँचेगा कैसे?"
// An ordinary engine rolls in to a stop on the line: "ऊँचे": the camera tilts up from its roof to the raised wire,
// far above; "इंजन": it settles back on the roof as the engine stops under the wire; "हाथ": its ordinary arm rises;
// "पहुँचेगा": the arm locks out short of the wire, a spark flickers across the empty gap, a yellow bar marks it and
// a "?" hangs in it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { ArcSparks, FreightEngine, GapBar, pantoTop, QuestionMark } from "../../three/daylight/freight";
import { Cam, FR, HIGH_WIRE, k01, ride, World } from "./props";

const Reach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const oonche = m.at("ऊँचे", 28);
  const engine = m.at("इंजन", 65);
  const haath = m.at("हाथ", 80);
  const pahunch = m.at("पहुँचेगा", 95);
  const head = 40 + 9 * (1 - k01(f, -10, engine + 10));
  const px = head - FR.engineLen / 2 - 5;
  const up = k01(f, haath, 18);
  const top = pantoTop(HIGH_WIRE, up, false);
  const short = k01(f, pahunch, 6);
  const flick = short * (0.5 + 0.5 * Math.sin(f * 2.1));
  const pose = ride(f, [
    { at: 0, pos: [-5, 5.6, 13], look: [-14, 4.8, 0], fov: 50 },
    { at: oonche, pos: [-6, 5.4, 12], look: [-14.5, 6.9, 0], fov: 50 },
    { at: haath - 8, pos: [-9.5, 6.4, 9.0], look: [-15.2, 5.9, 0], fov: 46 },
  ], 40, 22);
  return (
    <World f={f + 660} look={pose.look} wire={HIGH_WIRE} thick={0.13} every={45}>
      <Cam pose={pose} />
      <Punch f={f} hit={pahunch} at={[px, 5, 0]} amt={0.015}>
        <FreightEngine head={head} roll={head} wire={HIGH_WIRE} up={up} spark={flick * 0.5} />
      </Punch>
      <GapBar x={px + 0.1} z={0.9} y0={top + 0.08} y1={HIGH_WIRE - 0.05} k={short} w={0.26} />
      <ArcSparks at={[px + 0.1, HIGH_WIRE - 0.3, 0]} age={(f % 10) * 2} k={flick * 0.5} n={10} scale={1.1} />
      <QuestionMark at={[px + 1.6, (top + HIGH_WIRE) / 2 + 0.2, 1.0]} k={short} s={0.9} t={f} />
    </World>
  );
};
export default Reach;
