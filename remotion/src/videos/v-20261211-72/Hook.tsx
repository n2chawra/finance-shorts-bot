// Hook: "कैनुला की सुई निकली, तो हाथ में क्या रहा?"
// Frame 0 (wide): the night bay, a gloved hand on the blue cannula taped on the model arm, the drip bag swaying;
// "सुई": the hand draws the long steel needle straight back out; "निकल": the needle is out and lifted up, a thin
// plastic tube left in the arm; "क्या": the camera pushes in on the soft tube where the needle was.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA, Cannula, ER, Tape } from "../../three/daylight/cannula";
import { Glove } from "./glove";
import { ARM_CLOSE, Bay, Cam, camAt, FIRST, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const can = m.at("कैनुला", 4);
  const needle = m.at("सुई", 16);
  const out = m.at("निकली,", 36);
  const what = m.at("क्या", 60);
  const pull = k01(f, needle, out - needle);
  const lift = k01(f, out, 16);
  const S = 1.6;
  const site = ER.site;
  const hand: [number, number, number] = [site[0] + 0.04 + pull * 0.13 * S + lift * 0.05, site[1] + 0.02 + lift * 0.12, site[2] + 0.02];
  const pose = camAt(f, [
    FIRST,
    { at: can, pos: [0.85, 1.1, 0.75], look: [0.18, 0.76, -0.15], fov: 42 },
    { at: needle, pos: [0.6, 1.05, 0.45], look: [0.15, 0.82, -0.14], fov: 42 },
    { at: what, ...ARM_CLOSE },
  ], 18);
  return (
    <Bay f={f} look={pose.look} focus={f > out ? site : null}>
      <Cam pose={pose} />
      <Tape at={[site[0] + 0.01, site[1] + 0.006, site[2]]} />
      <Punch f={f} hit={out} at={site} amt={0.1}>
        <Cannula at={site} color={CANNULA.blue} needle={false} s={S} pitch={-0.05} />
      </Punch>
      {/* the needle in the gloved hand, drawn out along +x and lifted */}
      <group position={[pull * 0.11 * S + lift * 0.05, lift * 0.12, 0]}>
        <Cannula at={site} color={CANNULA.blue} cath={false} s={S} pitch={-0.05 + lift * 0.4} />
      </group>
      <Glove at={hand} />
    </Bay>
  );
};
export default Hook;
