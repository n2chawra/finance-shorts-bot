// Rocket: "The canopy flies off, under the skin a rocket lights beneath his seat, but that alone can't save him,"
// Close on the cockpit: on "canopy" the gold canopy lifts at the back and flies off, tumbling; on "skin" the fuselage
// skin round the cockpit clears like glass (the reveal), the seat and its rails inside, the camera at medium; on
// "rocket" the pack under the seat lights orange; on "lights" close on it as flame bursts from its two nozzles and the
// seat starts up its rails; on "alone" the grass swells closer under the sinking jet; on "save" the seat jolts up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Glow } from "../../three/daylight/ejection";
import { F16 } from "../../three/daylight/f16";
import { EJECT_ALT, FieldStage, IllTag, Jet, jetPoint, k01, SEAT, shot } from "./props";

const Rocket: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const canopy = m.at("canopy", 4);
  const skin = m.at("skin", 26);
  const rocket = m.at("rocket", 40);
  const lights = m.at("lights", 50);
  const can = 2.2 * k01(f, canopy, 26, (x) => x);
  const see = k01(f, skin, 15);
  const burn = k01(f, lights, 4);
  const save = m.at("save", 70);
  const rise = 0.9 * k01(f, lights, 30, (x) => x * x) + 0.4 * k01(f, save, 10);
  const alone = m.at("alone", 60);
  // close on the cockpit from above (as the last beat ended); on "skin" pull back to the front half of the glass jet;
  // on "lights" in on the seat and its rocket from above the sill, so the intake stays below; on "alone" ease back so
  // the grass shows close under the jet
  const keys = [
    shot(0, jetPoint([F16.cockpit + 0.2, F16.hip + 0.7, 0]), [0.32, 0.5, 0.8], 8.5),
    shot(canopy + 40, jetPoint([F16.cockpit - 0.1, F16.hip + 0.7, 0]), [0.2, 0.58, 0.79], 8.5),
    shot(lights, jetPoint([F16.cockpit - 0.1, F16.hip + 0.6, 0]), [0.12, 0.62, 0.78], 8.5),
    shot(lights + 22, jetPoint([F16.cockpit, F16.hip + 0.2, 0]), [0.08, 0.6, 0.8], 7.2),
    shot(alone, jetPoint([F16.cockpit, F16.hip + 0.2, 0]), [0.08, 0.6, 0.8], 7.2),
    shot(alone + 26, jetPoint([F16.cockpit, F16.hip - 0.6, 0]), [0.2, 0.42, 0.88], 13),
  ];
  return (
    <FieldStage f={f} alt={EJECT_ALT + 3 - f * 0.05 - 5 * k01(f, alone, 30)} slide={-260 + f * 1.1} overlay={<IllTag />}>
      <Camera3D keys={keys} seed="v101-rocket" />
      <Focus at={jetPoint([SEAT[0], SEAT[1], 0])} range={8} />
      <Jet f={f + 300} hit={[canopy, lights, m.at("save", 70)]} canopy={can} see={see} rails={see} pull={1} rocket={burn} rise={rise} />
      {f >= rocket && f < lights + 4 && <Glow at={jetPoint([SEAT[0], SEAT[1] - 0.15, 0])} s={1.3 * k01(f, rocket, 8)} color="#ff7a1a" o={0.9} />}
    </FieldStage>
  );
};
export default Rocket;
