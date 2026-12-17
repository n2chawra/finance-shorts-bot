// Ram: "जवाब है रफ़्तार: हवा इतनी तेज़ घुसती है कि खुद दब जाती है।"
// The cut-open missile over the sea, its front half on a diagonal. "रफ़्तार": it surges, the sea and clouds racing below,
// streaks of air rushing at the nose. "हवा": close on the intake: cyan beads strike the cone's slope and bend in round it.
// "घुसती": they stream into the widening duct. "दब": the camera eases back as they slow and bunch tight, the packed air
// turning deep blue down the length of the duct.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirStreaks, BrahMos } from "../../three/daylight/brahmos";
import { aim, follow, k01, SkyWorld } from "./props";

const Ram: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const speed = m.at("रफ़्तार", 25);
  const air = m.at("हवा", 40);
  const goin = m.at("घुसती", 62);
  const press = m.at("दब", 90);
  const surge = k01(f, speed, 14);
  const pose = follow(f, [
    { at: 0, pose: aim([4.4, 0, 0], 8.5, [0.72, 0.6, 0.36], 40) },
    { at: air - 4, pose: aim([6.4, 0, 0], 3.8, [0.6, 0.5, 0.62], 38) },
    { at: press - 6, pose: aim([4.0, 0, 0], 8.0, [0.62, 0.6, 0.5], 40) },
  ], 26);
  return (
    <SkyWorld f={f} pose={pose} speed={1.2 + 1.2 * surge} focus={f >= air - 4 && f < press - 6 ? [6.6, 0, 0] : null}>
      <BrahMos t={f} booster={false} open={1} air={0.5 + 1.1 * surge + 0.3 * k01(f, goin, 10)} pack={k01(f, press, 16)} beadSize={1.8} hit={press} />
      <AirStreaks t={f} k={0.3 + 0.7 * surge} n={70} />
    </SkyWorld>
  );
};
export default Ram;
