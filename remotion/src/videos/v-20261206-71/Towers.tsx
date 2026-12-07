// Towers: "इसलिए नया पुल, दोनों किनारों पर खड़े दो ऊँचे टावरों पर बना।"
// Cut high over the empty river; "नया": foundations push up on both banks; "किनारों": glide to the Howrah bank;
// "ऊँचे": its steel tower climbs panel by panel; "टावरों": the Kolkata tower rises too, pull wide to both.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Ferry, Side, Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, World } from "./props";

const Towers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const naya = m.at("नया", 14);
  const kinare = m.at("किनारों", 30);
  const unche = m.at("ऊँचे", 58);
  const towers = m.at("टावरों", 76);
  const pose = camAt(f, [
    { at: 0, pos: [205, 48, 95], look: [-30, 6, 0], fov: 50 },
    { at: kinare, pos: [-84, 16, 46], look: [-115, 12, 0], fov: 46 },
    { at: unche, pos: [-62, 30, 82], look: [-115, 30, 0], fov: 48 },
    { at: towers, pos: [236, 52, 84], look: [0, 22, 0], fov: 50 },
  ], 22);
  const pier = k01(f, naya - 2, 14);
  const hk = k01(f, kinare + 4, Math.max(30, unche - kinare + 20));
  const kk = k01(f, towers - 10, 34);
  const empty = { k: 0 };
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Side pier={pier} tower={{ k: hk, glow: 0.35 * hk * (1 - k01(f, towers + 10, 20)) }} river={empty} land={empty} tie={0} />
      <Punch f={f} hit={towers} at={[115, 0, 0]} amt={0.04}><Side mirror pier={pier} tower={{ k: kk, glow: 0.35 * kk }} river={empty} land={empty} tie={0} /></Punch>
      <Ferry x={30} z={-20 + 0.16 * f} f={f} yaw={Math.PI} />
    </World>
  );
};
export default Towers;
