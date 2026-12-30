// Trail: "and fuel streamed out in a trail behind the very plane that was filling it."
// Under the tanker, the boom in the jet's spine: on "fuel" fuel pours from the open belly seams into the slipstream; on
// "streamed" it turns to a white vapour trail running back; on "trail" the camera pulls wide, the trail streaming behind
// both aircraft over the clouds; on "filling" fuel pulses down the boom into the jet while the trail keeps streaming.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { camKeys, Jet, k01, PAIR, SkyStage, slow, TankerJet } from "./props";

/** the animator's camera (round 5): from below, so the white trail reads against the blue sky */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "belly" }, { at: "trail", size: "wide", on: "pairlow" }, { at: "filling", size: "medium", on: "boomlow" }];

const Trail: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fuel = m.at("fuel", 4);
  const streamed = m.at("streamed", 14);
  const plane = m.at("plane", 44);
  const filling = m.at("filling", 60);
  return (
    <SkyStage f={f} speed={0.9} deck={-26}>
      <Camera3D keys={slow(camKeys(p, PAIR, CAMS), 40)} seed="v101-trail" />
      <Focus at={[0, 0, 0]} range={40} />
      <Jet f={f + 200} pitch={0.01} roll={0.015 * Math.sin(f / 33)} burn={0} cold={1} see={0.5} fuel={0.35 + 0.4 * k01(f, filling, 40)}
        trail={0.25 + 0.75 * k01(f, streamed, 18)} trailLen={18 + 30 * k01(f, streamed, 30) + 40 * k01(f, plane, 20)} drips={0} trailDot={7} hit={[fuel]} />
      <TankerJet f={f} boom={1} pulse={k01(f, filling - 6, 10)} />
    </SkyStage>
  );
};
export default Trail;
