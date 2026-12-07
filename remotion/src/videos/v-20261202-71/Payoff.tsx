// Payoff: "{fact1} टन उठे, पर दूर की कक्षा तक, सिर्फ़ लगभग {fact5} किलो।"
// Frame 0 (medium): the top stage alone over the Earth, the bare gold satellite on its nose, blue flame burning;
// "उठे": the camera rises along the stage; "दूर": the flame goes out and the camera rises to the satellite; "कक्षा" (close): its tag with the mass to the
// transfer orbit turns to the camera; "सिर्फ़" (medium): springs push the satellite off and it drifts free.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CoreStack, RKT } from "../../three/daylight/rocket";
import { Cam, camAt, look, k01, Space } from "./props";

type Params = { fig?: { payload?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const payload = (p.beat.params as Params).fig?.payload ?? "";
  const far = m.at("दूर", 30);
  const orbit = m.at("कक्षा", 50);
  const rise = m.at("उठे", 4);
  const take = m.at("सिर्फ़", 70);
  const cryo = 1 - k01(f, far, 10);
  const tag = k01(f, orbit - 8, 14);
  const sat = f >= take ? f - take : -1;
  const sy = RKT.fairBase + 3;
  const pose = look(camAt(f, [
    { at: 0, pos: [30, 24, 38], look: [0, 27, 0], fov: 42 },
    { at: rise, pos: [24, 28, 30], look: [0, 30, 0], fov: 42 },
    { at: far, pos: [12, sy + 4, 16], look: [0, sy, 0], fov: 42 },
    { at: orbit, pos: [2, sy + 0.6, 8.5], look: [0, sy - 0.2, 0], fov: 40 },
    { at: Math.round((orbit + take) / 2), pos: [-1.5, sy + 0.4, 8.8], look: [0, sy - 0.2, 0], fov: 40 },
    { at: take, pos: [14, sy + 6, 22], look: [0, sy + 3, 0], fov: 42 },
  ], 16), f);
  return (
    <Space f={f}>
      <Cam pose={pose} />
      <CoreStack f={f} core={0} cryo={cryo} fair={9} coreOff={900} sat={sat} payload={payload} tag={tag} />
    </Space>
  );
};
export default Payoff;
