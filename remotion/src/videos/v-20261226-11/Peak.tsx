// Then Bulgaria, Romania, Croatia: each paints in gold and cools to blue on its name (Croatia with its flag); on
// "countries" the camera pulls out over the whole union and the count sign drops; on "left" every member flashes gold
// at once, all still in, and the empty FIRST VOTED OUT sign rattles; on "none" a ? drops onto its end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Realm } from "../../flat/history";
import { EraScene } from "./Atlas";
import { LOOKS, MEMBERS } from "./props";

const Peak: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const l = m.at("left", 120);
  // a ripple of gold over every member, west to east in two waves: nobody has gone
  const wave = (d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (m.t - l - d) / 22))));
  const west = MEMBERS.filter((n) => !["Bulgaria", "Romania", "Croatia", "Poland", "Hungary", "Slovakia", "Czechia", "Estonia", "Latvia", "Lithuania", "Slovenia", "Cyprus", "Finland", "Greenland"].includes(n));
  const east = MEMBERS.filter((n) => !west.includes(n) && n !== "Greenland");
  const flash = (
    <g>
      {wave(0) > 0.01 ? <Realm names={west} fill="#ffd84a" k={1} opacity={0.75 * wave(0)} detail="110m" hit={l} /> : null}
      {wave(6) > 0.01 ? <Realm names={east} fill="#ffd84a" k={1} opacity={0.75 * wave(6)} detail="110m" hit={l + 6} /> : null}
    </g>
  );
  return <EraScene p={p} look={LOOKS.today} below={flash} />;
};
export default Peak;
