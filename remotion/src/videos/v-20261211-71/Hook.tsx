// Hook: "एलपीजी की ये बदबू, गैस की है ही नहीं। तो किसकी?"
// Frame 0 (wide): the evening kitchen, a pale wisp already curling from the cylinder's regulator; "एलपीजी": the
// camera glides down to the cylinder; "बदबू": yellow smell-specks pour out with the wisp; "गैस": the cloud parts,
// the gas one way and the specks the other; "किसकी": the specks swirl into a glowing knot by the regulator.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { Leak } from "../../three/daylight/lpg";
import { Cam, camAt, FIRST, k01, LEAK, REG_CLOSE, REG_MED, Room } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cyl = m.at("एलपीजी", 6);
  const smell = m.at("बदबू", 24);
  const gas = m.at("गैस", 48);
  const whose = m.at("किसकी?", 70);
  const pose = camAt(f, [
    FIRST,
    { at: cyl, pos: [0.55, 1.25, 1.0], look: [-0.45, 0.66, -0.88], fov: 44 },
    { at: smell, ...REG_MED },
    { at: gas, ...REG_CLOSE },
    { at: whose, pos: [-0.2, 0.74, -0.35], look: [-0.38, 0.68, -0.72], fov: 38 },
  ], 18);
  return (
    <Room f={f} look={pose.look} focus={f > gas ? [-0.38, 0.68, -0.75] : null}>
      <Cam pose={pose} />
      <Punch f={f} hit={smell} at={LEAK} amt={0.06}><Leak from={LEAK} t={f + 40} dir={[1, 0.15, 0.7]} fall={0.35} wisp={0.7 + 0.3 * k01(f, smell, 10)} specks={k01(f, smell, 10)}
        split={k01(f, gas, 14)} splitTo={[-0.15, 0.75, -0.45]} knot={k01(f, whose, 16)} knotAt={[-0.36, 0.69, -0.68]} /></Punch>
    </Room>
  );
};
export default Hook;
