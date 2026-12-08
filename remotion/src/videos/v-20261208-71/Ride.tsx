// Ride: "लोग इस पर खड़े होकर, {fact3} फ़ुट ऊपर पहुँचते थे।"
// Riders step onto the belt one by one ("लोग"), close on one standing still while the belt carries them ("खड़े"),
// a height pole at the top fills with a yellow bar and its figure ("फ़ुट"), riders step off onto the upper deck
// ("ऊपर"), a pull back to the stream of people riding up ("पहुँचते").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { HeightPole } from "../../three/daylight/escalator";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, PierSet, RENO, RENO_RUN } from "./props";

type Params = { fig?: { height?: string } };

const Ride: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const height = (p.beat.params as Params).fig?.height ?? "";
  const khade = m.at("खड़े", 20);
  const foot = m.at("फ़ुट", 44);
  const upar = m.at("ऊपर", 56);
  const pahunch = m.at("पहुँचते", 70);
  const pose = camAt(f, [
    { at: 0, pos: [-1.2, 4.5, 4.2], look: [0.9, 3.9, 0], fov: 42 },
    { at: khade, pos: [0.2, 4.9, 3.6], look: [1.6, 4.5, 0], fov: 40 },
    { at: foot, pos: [1.0, 5.6, 6.2], look: [3.6, 4.6, 0.6], fov: 44 },
    { at: pahunch, pos: [-6.5, 7.6, 12], look: [2.2, 4.4, 0], fov: 46 },
  ], 16);
  return (
    <PierSet g={g} look={pose.look} riders={5}>
      <Cam pose={pose} />
      <Punch f={f} hit={upar} at={[RENO_RUN + 0.3, RENO.deck, 1.25]} amt={0.06}>
        <HeightPole at={[RENO_RUN + 0.3, RENO.deck, 1.25]} h={RENO.rise} k={k01(f, foot - 8, 18)} text={`${height} ft`} />
      </Punch>
    </PierSet>
  );
};
export default Ride;
