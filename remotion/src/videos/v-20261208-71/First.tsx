// First: "{fact1} की पहली एस्केलेटर में, सीढ़ी थी ही नहीं।"
// Cut to the old iron pier over the sea: a sign with the year swings down on its post beside the ramp ("पहली"), the
// belt is running with slats crawling up ("एस्केलेटर"), ghost-white steps of today flash over the ramp ("सीढ़ी") and
// fade, close on the bare belt of slats ("थी").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { GhostSteps, SignBoard } from "../../three/daylight/escalator";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, PierSet, RENO } from "./props";

type Params = { fig?: { year?: string } };

const First: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const year = (p.beat.params as Params).fig?.year ?? "";
  const pehli = m.at("पहली", 14);
  const esc = m.at("एस्केलेटर", 30);
  const seedhi = m.at("सीढ़ी", 50);
  const thi = m.at("थी", 66);
  const pose = camAt(f, [
    { at: 0, pos: [-8.5, 6.4, 11.5], look: [0.6, 4.1, 0], fov: 44 },
    { at: pehli, pos: [-7.2, 5.8, 9.6], look: [-0.4, 4.2, 0.6], fov: 44 },
    { at: esc, pos: [-3.6, 5.2, 6.2], look: [1.4, 4.0, 0], fov: 44 },
    { at: thi, pos: [-0.9, 4.5, 2.6], look: [1.0, 3.7, 0], fov: 42 },
  ], 16);
  const ghost = k01(f, seedhi - 2, 10) * (1 - k01(f, thi - 4, 12));
  return (
    <PierSet g={g} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={pehli + 8} at={[-2.4, RENO.deck, 1.7]} amt={0.05}>
        <SignBoard at={[-2.4, RENO.deck, 1.7]} text={year} k={k01(f, pehli - 6, 14)} w={2.2} yaw={0.35} />
      </Punch>
      <GhostSteps k={ghost} />
    </PierSet>
  );
};
export default First;
