// Hide: "तो इसकी ताकत छिपी कहाँ है? डिब्बों के फ़र्श के नीचे।"
// From the nose the camera dips along the train toward the second coach's bogie at rail level; "कहाँ": the
// bodies turn see-through from above; "डिब्बों": the floor and the boxes under it show; "फ़र्श": close on the
// bogie, a traction motor beside each axle lit blue.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { VandeBharat, VBX, vbCoachX } from "../../three/daylight/vandebharat";
import { Cam, camAt, k01, PLAT_HEAD, World } from "./props";

/** the second coach (a motor coach) and its front bogie */
export const BOGIE_X = vbCoachX(PLAT_HEAD, 1) + VBX.bogieAt;

const Hide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const power = m.at("ताकत", 4);
  const hidden = m.at("छिपी", 18);
  const where = m.at("कहाँ", 34);
  const coaches = m.at("डिब्बों", 56);
  const floor = m.at("फ़र्श", 72);
  const see = k01(f, where - 2, 16);
  const pose = camAt(f, [
    { at: 0, pos: [PLAT_HEAD + 9, 2.8, 4.5], look: [PLAT_HEAD - 2, 2.3, VBX.vbZ], fov: 40 },
    { at: power, pos: [PLAT_HEAD - 6, 3.0, 6.5], look: [BOGIE_X + 4, 2.0, VBX.vbZ], fov: 42 },
    { at: hidden, pos: [BOGIE_X + 7, 1.6, 6.0], look: [BOGIE_X, 1.2, VBX.vbZ], fov: 42 },
    { at: where, pos: [BOGIE_X + 4, 5.5, 8.5], look: [BOGIE_X - 3, 1.8, VBX.vbZ], fov: 42 },
    { at: coaches, pos: [BOGIE_X + 3.5, 3.2, 6.2], look: [BOGIE_X - 1, 1.0, VBX.vbZ], fov: 42 },
    { at: floor, pos: [BOGIE_X + 1.2, 1.25, 2.6], look: [BOGIE_X, 0.85, VBX.vbZ], fov: 42 },
  ], 18);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <VandeBharat head={PLAT_HEAD} n={8} t={f} see={see} power={0.25 * k01(f, floor - 6, 12)} />
    </World>
  );
};
export default Hide;
