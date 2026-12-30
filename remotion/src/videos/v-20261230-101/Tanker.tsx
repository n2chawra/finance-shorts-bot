// Tanker: "But that speed burned fuel fast, so what happened when it slowed down behind a tanker to drink?"
// Behind and below a grey KC-135-shaped tanker over bright cloud tops: on "speed" the glass tank shows inside the jet; on
// "burned" its fuel level drops; on "slowed" the burners go out, the jet eases back and the glow fades from its skin; on
// "tanker" the tanker slides in above, its boom lowering; on "drink" the boom's nozzle meets the Blackbird's spine.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { camKeys, Jet, k01, lerp, PAIR, SkyStage, slow, tankerAt, TankerJet } from "./props";

/** the animator's camera (round 5): on the jet as its tank drains, wide as the tanker slides in above, then on the boom */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "jet0" }, { at: "tanker", size: "wide", on: "pair" }, { at: "drink", size: "medium", on: "boom" }];

const TankerBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const speed = m.at("speed", 6);
  const burned = m.at("burned", 16);
  const slowed = m.at("slowed", 50);
  const happened = m.at("happened", 40);
  const tanker = m.at("tanker", 66);
  const drink = m.at("drink", 80);
  const t0 = tankerAt(1);
  const arrive = k01(f, tanker - 6, 26);
  const near = k01(f, happened, 20);
  const at: [number, number, number] = [lerp(t0[0] + 70, t0[0], arrive) + 90 * (1 - near), t0[1] + 10 * (1 - near), t0[2]];
  const boom = k01(f, tanker + 8, Math.max(10, drink - tanker - 4));
  return (
    <SkyStage f={f} speed={lerp(2.2, 0.9, k01(f, slowed, 30))} deck={-26}>
      <Camera3D keys={slow(camKeys(p, PAIR, CAMS), 40)} seed="v101-tanker" />
      <Focus at={[0, 3, 0]} range={40} />
      <Jet f={f} pitch={0.01} roll={0.02 * Math.sin(f / 33)} burn={1 - k01(f, slowed, 12)} heat={0.9 * (1 - k01(f, slowed, 40))}
        see={k01(f, speed, 12)} fuel={lerp(0.7, 0.25, k01(f, burned, 26))} hit={[burned, drink]} />
      {f > happened - 2 && <TankerJet f={f} boom={boom} at={at} />}
    </SkyStage>
  );
};
export default TankerBeat;
