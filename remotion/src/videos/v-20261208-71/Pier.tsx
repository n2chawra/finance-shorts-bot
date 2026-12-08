// Pier: "न्यूयॉर्क के कोनी आइलैंड पर, {fact2} डिग्री की एक चलती ढलान।"
// The camera swings round the pier: striped fairground tents and flags on the shore ("न्यूयॉर्क"), waves rolling
// under the iron legs ("कोनी"), the ramp from the side with people queueing ("आइलैंड"), an angle arc drawing between
// the ramp and the deck with its figure ("डिग्री"), close on the belt running over its bottom roller ("चलती").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AngleArc } from "../../three/daylight/escalator";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, PierSet, RENO } from "./props";

type Params = { fig?: { angle?: string } };

const Pier: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const angle = (p.beat.params as Params).fig?.angle ?? "";
  const ny = m.at("न्यूयॉर्क", 4);
  const koni = m.at("कोनी", 22);
  const island = m.at("आइलैंड", 36);
  const degree = m.at("डिग्री", 62);
  const chalti = m.at("चलती", 78);
  const pose = camAt(f, [
    { at: 0, pos: [10, 8.5, 16], look: [-2, 2.5, -40], fov: 46 },
    { at: ny, pos: [9, 8, 15], look: [-4, 3, -45], fov: 46 },
    { at: koni, pos: [9.5, 4.2, 13], look: [2, 1.0, -6], fov: 46 },
    { at: island, pos: [-5.5, 5.6, 9.2], look: [1.4, 4.0, 0], fov: 44 },
    { at: degree, pos: [-2.2, 4.4, 5.4], look: [0.8, 3.6, 0.6], fov: 42 },
    { at: chalti, pos: [-0.6, 3.9, 3.1], look: [0.6, 3.5, 0.2], fov: 42 },
  ], 18);
  return (
    <PierSet g={g} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={degree + 10} at={[0.05, RENO.deck + 0.16, 0.95]} amt={0.08}>
        <AngleArc at={[0.05, RENO.deck + 0.16, 0.95]} deg={RENO.angleDeg} r={1.3} k={k01(f, degree - 4, 16)} text={`${angle}°`} />
      </Punch>
    </PierSet>
  );
};
export default Pier;
