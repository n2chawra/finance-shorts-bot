// Hook: "हज़ारों गाय-भैंस, पर अमूल का हर पैकेट एक जैसा कैसे?"
// Frame 0: the society's yard at dawn, rows of buffaloes and red and white cows breathing, nodding and swishing their tails
// all the way to the fields, the camera slowly pushing over them on "हज़ारों". "पर": it swings right along the front of the
// shed to the farmer at the grille as he tips his steel can and the milk pours in; "अमूल": the society board over him
// lights and swings; "पैकेट": down and in on two sealed pouches on the counter; "जैसा": they hop and stand level, side by side.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { kick, Pouch } from "../../three/daylight/dairy";
import { camAt, k01, PCH, PCH_CLOSE, POUCH_WORD, Pourer, Queue, SocietyWorld } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const then = m.at("पर", 30);
  const amul = m.at("अमूल", 44);
  const pack = m.at("पैकेट", 63);
  const same = m.at("जैसा", 84);
  const pose = camAt(f, [
    { at: 0, pos: [-1.6, 2.3, 13.4], look: [-7.4, 0.9, 3.4], fov: 46 },
    { at: 14, pos: [-2.4, 2.1, 12.0], look: [-7.8, 0.9, 3.0], fov: 44 },
    { at: then, pos: [1.4, 1.95, 4.0], look: [-0.8, 1.8, -0.3], fov: 44 },
    { at: pack, ...PCH_CLOSE },
  ], 26);
  const hop = kick(f, same, 18);
  const lean = 1 - k01(f, same, 10);
  return (
    <SocietyWorld f={f} pose={pose} boardText="अमूल" boardK={0.35 + 0.65 * k01(f, amul, 8)} boardHit={kick(f, amul, 16)} focus={null}>
      <Queue move={k01(f, then + 20, 30) * 0.3} />
      <Pourer tip={k01(f, then, 10)} />
      <Pouch at={[PCH[0] - 0.12, PCH[1], PCH[2]]} word={POUCH_WORD} tilt={-0.2 * lean} hit={hop} />
      <Pouch at={[PCH[0] + 0.12, PCH[1] - 0.03 * lean, PCH[2]]} word={POUCH_WORD} s={1 - 0.12 * lean} tilt={0.16 * lean} hit={hop} />
    </SocietyWorld>
  );
};
export default Hook;
