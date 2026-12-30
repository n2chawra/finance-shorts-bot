// Heat: "Up there it flew so fast that the air heated its skin past {fact2} degrees,"
// Close along the wing in the deep blue high sky: on "fast" the cloud deck far below streaks back; on "air" streaks of air
// hug the leading edge and run back over the skin; on "heated" the black skin starts to glow orange from the nose and the
// leading edges back; on "degrees" the camera lands on the canopy rail and the heat plate there climbs to the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus } from "../../three/index";
import { AIR, camKeys, inAir, Jet, k01, SkyStage, slow } from "./props";

type P = { fig?: { heat?: string } };

/** the animator's camera (round 6): close along the wing, then out to the whole jet as its skin heats from the nose back,
 * then the heat plate by the canopy */
const CAMS: WordCam[] = [{ sec: 0, size: "close", on: "wing" }, { at: "heated", size: "medium", on: "jet" }, { at: "degrees", size: "medium", on: "gauge" }];

const Heat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fast = m.at("fast", 8);
  const air = m.at("air", 24);
  const heated = m.at("heated", 34);
  const skin = m.at("skin", 48);
  const degrees = m.at("degrees", 70);
  const fig = (p.beat.params as P).fig ?? {};
  return (
    <SkyStage f={f} speed={1.6 + 1.4 * k01(f, fast, 16)} deck={-60} high={1}>
      <Camera3D keys={slow(camKeys(p, AIR, CAMS), 40)} seed="v101-heat" />
      <Focus at={inAir([0, 0, 1])} range={20} />
      <Jet f={f} pitch={0.02} roll={0.02 * Math.sin(f / 31)} burn={1} streaks={0.3 + 0.7 * k01(f, air, 12)} heat={0.15 + 0.4 * k01(f, heated, 14) + 0.45 * k01(f, skin, 18)} trail={0.15 * (1 - k01(f, heated, 30))} trailDot={4} heatGlow={0.9} hit={[heated]} />
      <FigLabel3D fig={fig.heat ?? ""} caption="degrees F" at={inAir([3.6, 0.9, 0.6])} start={degrees - 10} count={26} px={96} />
    </SkyStage>
  );
};
export default Heat;
