// Ask: "नीचा फ़र्श या खिंचा हाथ, आपको कौन-सी चाल बड़ी लगी?"
// Riding beside the rolling train: "नीचा": low at the first wagon, its low deck on small wheels lights along its edge
// under the stack; "खिंचा": the camera rises up the engine's rear to its stretched arm pressing the high wire, the
// arm glowing, the stacks behind it in the same frame; "चाल": it drifts back along the first stack's side, where
// the loop picks up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { ContainerTrain } from "../../three/daylight/freight";
import { Cam, FR, HIGH_WIRE, HOOK_HEAD, k01, LOOP_START, ride, World } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const neecha = m.at("नीचा", 11);
  const khincha = m.at("खिंचा", 36);
  const chaal = m.at("चाल", 84);
  const head = HOOK_HEAD - 40 + f * 0.22;
  const px = -FR.engineLen / 2 - 5;
  const pose = ride(f, [
    { at: 0, pos: [-25, 1.8, 11.5], look: [-28.5, 2.2, 0], fov: 50 },
    { at: khincha, pos: [px + 4.5, 7.4, 8.0], look: [px - 1.5, 6.4, 0], fov: 48 },
    { ...LOOP_START, at: chaal },
  ], head, 30);
  return (
    <World f={f + 1200} look={pose.look} wire={HIGH_WIRE} thick={0.06} every={45}>
      <Cam pose={pose} />
      <Punch f={f} hit={khincha + 6} at={[head + px, 6, 0]} amt={0.012}>
        <ContainerTrain head={head} roll={head} n={6} wire={HIGH_WIRE} up={1} long power={0.3 + 0.7 * k01(f, khincha, 10)}
          deckGlow={(i) => (i === 0 ? k01(f, neecha, 6) * (1 - k01(f, khincha + 10, 10)) : 0)} />
      </Punch>
    </World>
  );
};
export default Ask;
