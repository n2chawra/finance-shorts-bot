// Scour: "तल पर रेत है, बाढ़ में खंभे के नीचे की रेत बह जाती है।"
// The riverbed cut open (the wrong way): a plain pillar on a shallow footing on the sand; "बाढ़": the water turns
// fast and dark, streaks race; "खंभे": close on the footing, grains tumbling past; "बह": the sand washes out from
// under it into a hole and the pillar tips over, glowing red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { NM, PlainPillar, Section } from "../../three/daylight/narmada";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Cutaway, k01 } from "./props";

const Scour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ret = m.at("रेत", 14);
  const badh = m.at("बाढ़", 30);
  const khambe = m.at("खंभे", 52);
  const bah = m.at("बह", 84);
  const pose = camAt(f, [
    { at: 0, pos: [-6, -1, 74], look: [0, -6, 0], fov: 44 },
    { at: ret, pos: [4, -3, 64], look: [0, -8, 0], fov: 44 },
    { at: badh, pos: [12, -4, 50], look: [2, -6, 0], fov: 44 },
    { at: khambe, pos: [5, -7, 24], look: [1, -9.5, 0], fov: 42 },
    { at: bah, pos: [-4, -2, 50], look: [2, -6, 0], fov: 44 },
  ], 16);
  const flood = k01(f, badh - 2, 14);
  const dip = 5.5 * k01(f, bah - 6, 30) + 0.6 * k01(f, khambe, 24);
  const tip = 0.32 * k01(f, bah + 10, 26);
  const red = k01(f, bah + 4, 12);
  return (
    <Cutaway f={f} look={pose.look}>
      <Cam pose={pose} />
      <Section f={f + (ret > 0 ? 0 : 0)} dip={dip} dipX={0} flood={flood} />
      <Punch f={f} hit={bah} at={[0, NM.bed, 0]} amt={0.035}><PlainPillar x={0} tip={tip} red={red} sink={dip * 0.45} /></Punch>
    </Cutaway>
  );
};
export default Scour;
