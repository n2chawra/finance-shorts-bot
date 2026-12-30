// Payoff: "Once it was full, it climbed back to speed, the skin heated again, and the seams shut."
// Close by the cockpit under the tanker: on "full" the boom unlatches and lifts away from the spine; on "climbed" the
// burners light and the jet surges up and away from the tanker; on "speed" the cloud tops streak back beneath it; on
// "heated" the skin glows orange again from the nose back; on "shut" the camera is wide as the vapour trail thins and ends.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { camKeys, Jet, k01, PAIR, SkyStage, slow, tankerAt, TankerJet } from "./props";

/** the animator's camera (round 4): the boom over the spine, then on the jet as it goes, then wide as it climbs */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "boom" }, { at: "climbed", size: "medium", on: "jet0" }, { at: "shut", size: "wide", on: "climb0" }];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const full = m.at("full", 6);
  const climbed = m.at("climbed", 18);
  const speed = m.at("speed", 36);
  const heated = m.at("heated", 46);
  const shut = m.at("shut", 70);
  // the camera flies with the Blackbird: it stays at the origin, climbing away, and the tanker falls back and below
  const go = k01(f, climbed, 50);
  const t0 = tankerAt(1);
  return (
    <SkyStage f={f} speed={0.9 + 2.2 * k01(f, speed, 20)} deck={-26 - 10 * go}>
      <Camera3D keys={slow(camKeys(p, PAIR, CAMS), 40)} seed="v101-payoff" />
      <Focus at={[0, 0, 0]} range={40} />
      <TankerJet f={f} boom={1 - 0.8 * k01(f, full, 14)} at={[t0[0] - 60 * go * go, t0[1] - 6 * go - 6 * go * go, t0[2]]} />
      <Jet f={f + 260} at={[0, 0, 0]} pitch={0.18 * k01(f, climbed, 16) * (1 - 0.6 * go)} burn={k01(f, climbed, 8)} heat={0.85 * k01(f, heated, 30)}
        trail={0.9 * (1 - k01(f, shut - 10, 26))} trailLen={50} trailDot={7} heatGlow={0.9} streaks={k01(f, speed, 14) * 0.7} hit={[climbed, shut]} />
    </SkyStage>
  );
};
export default Payoff;
