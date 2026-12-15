// Spin: "धरती घूमती है, और मुंबई उस उभार के नीचे आ जाती है।"
// The same Earth closer, its water bulging toward the Moon: "घूमती": the planet turns under the still bulge; "मुंबई": a red
// pin named मुंबई pops up on India's west coast; "उभार": the pin rides round into the bulge; "नीचे": the water swells up
// over it and the pin turns blue.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Earth, MUMBAI, SpaceMoon, facingMoon } from "../../three/daylight/hajiali";
import { SpaceSet, camFlow, k01 } from "./props";
import { MOON_SPACE, PUSH, TILT } from "./Bulge";
import type { V3 } from "../../three/daylight/stage";

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const turn = m.at("घूमती", 6);
  const city = m.at("मुंबई", 34);
  const bulge = m.at("उभार", 62);
  const under = m.at("नीचे", 80);
  const a1 = facingMoon(MUMBAI.lon);
  const spin = a1 - 1.75 + 1.75 * k01(f, turn, Math.max(20, under + 8 - turn));
  // from where the bulge beat landed, one slow orbit on "मुंबई" round toward the Moon's side: the Earth fills the lower
  // left, its bulge points up at the Moon, and the Mumbai pin rides into it
  const xp: V3 = [Math.cos(TILT), Math.sin(TILT), 0];
  const a = (25 * Math.PI) / 180;
  const cam: V3 = [(Math.sin(a) * xp[0]) * 20, (Math.sin(a) * xp[1]) * 20, Math.cos(a) * 20];
  const mum = 5.1 * Math.cos((19 * Math.PI) / 180), mumY = 5.1 * Math.sin((19 * Math.PI) / 180);
  const mumW: V3 = [mum * xp[0] - mumY * xp[1], mum * xp[1] + mumY * xp[0], 0];
  const moonW: V3 = [MOON_SPACE[0] * xp[0], MOON_SPACE[0] * xp[1], 0];
  const look: V3 = [(mumW[0] + moonW[0]) / 2, (mumW[1] + moonW[1]) / 2, 0];
  const pose = camFlow(f, [
    { at: 0, ...PUSH },
    { at: city - 6, pos: cam, look, fov: 46, glide: 44 },
  ], 22, 0.04);
  return (
    <SpaceSet f={f} pose={pose}>
      <group rotation-z={TILT}>
        <Earth spin={spin} bulge={1} lit={0.6 + 0.4 * k01(f, bulge, 12)} pin={k01(f, city, 12)} label="मुंबई" under={k01(f, under, 18)} f={f} hit={city} />
        <SpaceMoon at={MOON_SPACE} />
      </group>
    </SpaceSet>
  );
};
export default Spin;
