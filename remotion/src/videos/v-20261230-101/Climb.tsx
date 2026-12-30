// Climb: "So it took off leaking, and climbed toward {fact3} feet, twice as high as an airliner."
// Chase-plane view beside it: on "took" the burners light and it lifts, a thin fuel mist trailing from its belly; on
// "leaking" the mist streams back in the slipstream; on "climbed" it pitches up through the cloud deck and the altitude
// plate by its tail rises to the figure; on "airliner" the camera pulls wide to an airliner far below on its own level.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus } from "../../three/index";
import { Tanker } from "../../three/daylight/blackbirdramp";
import { AIR, camKeys, inAir, Jet, k01, S, SkyStage } from "./props";

type P = { fig?: { alt?: string } };

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const took = m.at("took", 4);
  const leaking = m.at("leaking", 18);
  const climbed = m.at("climbed", 36);
  const toward = m.at("toward", 42);
  const feet = m.at("feet", 52);
  const twice = m.at("twice", 58);
  const airliner = m.at("airliner", 70);
  const fig = (p.beat.params as P).fig ?? {};
  const deck = -12 - 14 * k01(f, climbed, 24) - 10 * k01(f, feet, 10) - 26 * k01(f, twice, 16);
  return (
    <SkyStage f={f} speed={1.2 + 0.8 * k01(f, took, 20)} deck={deck} overlay={<SourceLine p={p} y={250} />}>
      <Camera3D keys={camKeys(p, AIR)} seed="v101-climb" />
      <Focus at={[0, 0, 0]} range={40} />
      <Jet f={f} pitch={0.08 + 0.22 * k01(f, climbed, 24)} roll={0.03 * Math.sin(f / 29)} burn={0.4 + 0.6 * k01(f, took, 10)}
        trail={0.25 + 0.2 * k01(f, leaking, 12)} trailLen={34} trailDot={4} streaks={0.3 + 0.5 * k01(f, twice, 10)} hit={[took, climbed, feet, twice]} />
      <FigLabel3D fig={fig.alt ?? ""} caption="feet" at={inAir([-6.8, 1.2, 0])} start={toward} count={Math.max(8, feet - toward)} px={96} />
      {/* an airliner far below on its own level, for the height */}
      {f > airliner - 30 && (
        <group position={[-30, -70 + 0 * k01(f, airliner, 20), -40]} rotation-y={0.3}>
          <group scale={S * 0.7}><Tanker livery="white" /></group>
        </group>
      )}
    </SkyStage>
  );
};
export default Climb;
