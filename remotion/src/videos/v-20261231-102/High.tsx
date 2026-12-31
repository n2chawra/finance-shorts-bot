// High: "Why sideways? Out of fuel, the seven sixty-seven reached the old Gimli air base far too high, with no second try."
// Above the old air base: on "sideways" (medium) the jet glides on, nose just off its path; on "seven" its near fan
// hangs still; on "fuel" the jet glides in, its stopped engines leaving no exhaust; on
// "Gimli" the base comes into view below, two long runways; on "high" the camera looks down past the jet: the runway is
// right under it, far below; on "second" the jet passes over the runway's start, still high; on "try" (medium) its fans
// hang still.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { A, aim, camKeys, IllTag, Jet, k01, PrairieStage, RUNWAY_X } from "./props";
import { B767 } from "../../three/daylight/b767";

const H: Record<string, CamAnchor> = {
  ...A,
  // the whole jet at medium, from ahead and to the left
  jet: { look: [0, B767.bodyY - 3, 0], dir: [0.74, 0.3, -0.6], d: 100 },
  // high above and behind: the jet's whole shape in the upper frame, the old base's runways below and ahead
  base: aim([-60, 250, -40], [78, -118, 0], 2.1),
  // straight down past the jet: the runway right under it, far below
  drop: aim([-20, 230, -50], [10, -450, 0], 2.1),
};

const High: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fuel = m.at("fuel", 16);
  const sideways = m.at("sideways", 2);
  const seven = m.at("seven", 30);
  const gimli = m.at("gimli", 40);
  const high = m.at("high", 56);
  const second = m.at("second", 76);
  return (
    <PrairieStage f={f} alt={520 - f * 0.5} slide={RUNWAY_X - 200 + f * 2.2} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, H)} seed="v102-high" />
      <Focus at={[0, 4.7, 0]} range={f < gimli ? 60 : 900} />
      <Jet f={f + 540} slip={0.5 - 0.3 * k01(f, sideways, 20)} hit={[sideways, fuel, seven, gimli, high, second]} />
    </PrairieStage>
  );
};
export default High;
