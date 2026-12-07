// Walk: "फिर ये मशीन, अपने पैरों पर चलकर, अगले खंभे तक जाती है।"
// Frame 0 (wide): the new span sits on its piers, the empty transporter backs away down the deck; "पैरों" (close): the
// gantry's front leg lifts off its pier; "चलकर": the whole gantry slides forward over the new span; "अगले" (wide): its
// front leg sets down on the next pier, the gap ahead ready for the next span.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BoxGirder, DECK, Transporter } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, GantryWith, k01, ON_PIERS, Site, SPEED, STOP } from "./props";

const Walk: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const feet = m.at("पैरों", 30);
  const walks = m.at("चलकर", 52);
  const next = m.at("अगले", 80);
  const up = k01(f, feet - 4, 16) * (1 - k01(f, next - 2, 16));
  const deckUp = k01(f, walks - 10, 8) * (1 - k01(f, next + 4, 10)) * 0.25;
  const gx = 40 * k01(f, walks - 4, next - walks + 2);
  const tx = STOP - f * SPEED;
  const pose = drift(camAt(f, [
    { at: 0, pos: [-30, DECK + 22, 82], look: [16, DECK + 4, 0], fov: 46 },
    { at: feet, pos: [52, 22, 22], look: [41.4, 17, 3], fov: 44 },
    { at: walks, pos: [gx + 50, 24, 30], look: [gx + 40, 18, 0], fov: 44 },
    { at: next, pos: [36, DECK + 24, 96], look: [62, DECK + 2, 0], fov: 46 },
  ], 18), f, 0.5);
  return (
    <Site f={f}>
      <Cam pose={pose} />
      <BoxGirder at={[20, ON_PIERS, 0]} />
      <Transporter x={tx} roll={tx} load={false} />
      <GantryWith x={gx} gc={gx - 6} drop={4} hold={false} legUp={up} midUp={deckUp} rearUp={deckUp} />
    </Site>
  );
};
export default Walk;
