// Stretch: "इसलिए इसका पैंटोग्राफ़ ख़ास लंबा है, जो खिंचकर ऊपर तार को दबाए रखता है।"
// The same roof, close: "पैंटोग्राफ़": the high-reach arm's knee lifts; "लंबा": its long arms unfold past where the
// ordinary one stopped; "खिंचकर": the head stretches up and presses on the high wire with a spark; "ऊपर": blue
// current runs down the arm and the engine's lamps come on as it rolls away under the wire.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { ArcSparks, FreightEngine } from "../../three/daylight/freight";
import { Cam, FR, HIGH_WIRE, k01, ride, World } from "./props";

const Stretch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const panto = m.at("पैंटोग्राफ़", 10);
  const lamba = m.at("लंबा", 36);
  const khinch = m.at("खिंचकर", 58);
  const upar = m.at("ऊपर", 80);
  const dabaye = m.at("दबाए", 100);
  const up = 0.15 + 0.35 * k01(f, panto, 14) + 0.3 * k01(f, lamba, 14) + 0.2 * k01(f, khinch, 12);
  const power = k01(f, upar, 14);
  const head = 40 + Math.max(0, f - upar - 10) * 0.08;
  const px = head - FR.engineLen / 2 - 5;
  const pose = ride(f, [
    { at: 0, pos: [-8.2, 6.4, 6.2], look: [-15.2, 6.0, 0], fov: 40 },
    { at: lamba, pos: [-8.8, 6.6, 7.4], look: [-15.2, 6.4, 0], fov: 40 },
    { at: khinch, pos: [-7.5, 7.0, 10.5], look: [-14.8, 6.2, 0], fov: 41 },
    { at: upar, pos: [-5, 6.0, 12], look: [-14, 4.6, 0], fov: 42 },
  ], head, 16);
  return (
    <World f={f + 780} look={pose.look} wire={HIGH_WIRE} thick={0.13} glint={power} glintX={px + 2 + (f - upar) * 0.4} bow={{ x: px + 0.1, k: 0.5 * k01(f, dabaye, 10) }}>
      <Cam pose={pose} />
      <Punch f={f} hit={khinch} at={[px, 6, 0]} amt={0.015}>
      <FreightEngine head={head} wire={HIGH_WIRE} up={up} long power={power} spark={k01(f, khinch + 8, 3) * (1 - k01(f, khinch + 20, 10))} />
      </Punch>
      <ArcSparks at={[px + 0.1, HIGH_WIRE, 0]} age={f - khinch - 10} k={0.8} n={16} />
      <ArcSparks at={[px + 0.1, HIGH_WIRE + 0.12, 0]} age={f - dabaye} k={0.7} n={12} />
    </World>
  );
};
export default Stretch;
