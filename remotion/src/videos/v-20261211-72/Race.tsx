// Race: "पतली नीली से, एक मिनट में {fact1} मिलीलीटर जाता है।"
// "पतली": at the race rig the blue line opens and saline trickles through the thin blue cannula into its jar;
// "मिनट": the minute timer starts sweeping; "मिलीलीटर": the blue jar's tag shows its figure as the level creeps up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { RACE, RaceRig } from "../../three/daylight/cannula";
import { Bay, Cam, camAt, k01, RIG } from "./props";

type Params = { fig?: { blue?: string } };

const Race: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const blue = (p.beat.params as Params).fig?.blue ?? "";
  const thin = m.at("पतली", 2);
  const blueW = m.at("नीली", 12);
  const min = m.at("मिनट", 30);
  const ml = m.at("मिलीलीटर", 56);
  const run = k01(f, thin, 8);
  const jar = RIG[0] + RACE.xs[0]!;
  const pose = camAt(f, [
    { at: 0, pos: [RIG[0] + 0.1, 1.4, RIG[2] + 2.3], look: [RIG[0], 1.15, RIG[2]], fov: 50 },
    { at: blueW, pos: [jar + 0.1, 1.3, RIG[2] + 1.6], look: [jar, 1.0, RIG[2]], fov: 48 },
    { at: min, pos: [jar + 0.45, 1.25, RIG[2] + 1.0], look: [jar + 0.35, 1.05, RIG[2]], fov: 42 },
    { at: ml, pos: [jar + 0.1, 0.95, RIG[2] + 0.95], look: [jar + 0.05, 0.75, RIG[2]], fov: 42 },
  ], 16);
  return (
    <Bay f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={ml} at={[jar, 0.7, RIG[2]]} amt={0.05}>
        <RaceRig at={RIG} t={f} open={[Math.max(run * 0.6, k01(f, blueW, 8)), 0, 0]} levels={[0.05 + 0.25 * k01(f, thin, m.end - thin), 0, 0]} tags={[blue, "", ""]} tagK={[k01(f, ml, 10), 0, 0]} sweep={0.25 * k01(f, min, m.end - min)} timerK={k01(f, min, 8)} />
      </Punch>
    </Bay>
  );
};
export default Race;
