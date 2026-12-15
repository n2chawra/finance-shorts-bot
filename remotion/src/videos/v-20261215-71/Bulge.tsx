// Bulge: "चाँद की खिंचाई से धरती का समुद्र उसकी तरफ उभर जाता है।"
// The Earth and the Moon in space: "खिंचाई": blue arrows stretch from the Earth's sea toward the Moon; "धरती": the camera
// comes in and the Earth fills the frame; "समुद्र": the water layer lights up; "उभर": it stretches into an oval, bulging
// toward the Moon and on the far side.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ForceArrows } from "../../three/Studied4";
import { Earth, MUMBAI, SpaceMoon, facingMoon } from "../../three/daylight/hajiali";
import type { V3 } from "../../three/daylight/stage";
import { SpaceSet, camFlow, k01 } from "./props";

export const MOON_SPACE: V3 = [11, 0, 0];
/** the Earth-Moon line turned up the frame (a tall Short: the Moon above and to the right of the Earth); in space there
 * is no up, so this is only the camera's roll */
export const TILT = 1.0;
/** where the bulge beat lands (the spin beat starts here) */
export const PUSH = { pos: [1.2, 4.2, 31] as V3, look: [1.2, 4.2, 0] as V3, fov: 40 };

const Bulge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pull = m.at("खिंचाई", 12);
  const earth = m.at("धरती", 40);
  const sea = m.at("समुद्र", 64);
  const bulge = m.at("उभर", 90);
  // the whole Earth and the Moon in one tall frame, then one slow push on "धरती"; both stay whole in frame while the
  // water stretches toward the Moon (and away on the far side) on "उभर"
  const pose = camFlow(f, [
    { at: 0, pos: [1.5, 4, 35], look: [1.5, 4, 0], fov: 40 },
    { at: earth, ...PUSH, glide: 40 },
  ], 24, 0.04);
  const arrows = [1.8, 0, -1.8].map((y, i) => ({ from: [5.4, y, 0] as V3, dir: [1, -y * 0.03, 0] as V3, len: 3.8, color: "#4ab0ff", delay: i * 4 }));
  return (
    <SpaceSet f={f} pose={pose}>
      <group rotation-z={TILT}>
        <Earth spin={facingMoon(MUMBAI.lon) - 2.3 + f * 0.003} bulge={k01(f, bulge, 30)} lit={k01(f, sea, 14)} f={f} hit={bulge} />
        <SpaceMoon at={MOON_SPACE} />
        <ForceArrows forces={arrows} at={pull} width={0.12} onTop={false} f={f} />
      </group>
    </SpaceSet>
  );
};
export default Bulge;
