// Rivets: "{fact1} में खुला ये पुल, बिना नट-बोल्ट, सिर्फ़ रिवेट से जुड़ा है।"
// Cut close to a joint plate on the Howrah tower; "खुला": the bronze plaque beside it shines with the opening year;
// "बिना": a nut and bolt drop toward the joint, ringed red, and fall away; "सिर्फ़": push in; "रिवेट": red-hot
// rivets punch in row by row and cool; "जुड़ा": the last row cools, the members locked.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { HowrahBridge, JointPlate, Punch } from "../../three/daylight/howrah";
import { Cam, camAt, HB, k01, Traffic, World } from "./props";

type Params = { fig?: { year?: string } };
const AT: [number, number, number] = [-HB.tower + 0.5, HB.deck + 4.2, HB.half + 1.6];

const Rivets: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const year = (p.beat.params as Params).fig?.year ?? "";
  const khula = m.at("खुला", 14);
  const bina = m.at("बिना", 34);
  const sirf = m.at("सिर्फ़", 56);
  const rivet = m.at("रिवेट", 66);
  const jud = m.at("जुड़ा", 86);
  const [x, y, z] = AT;
  const pose = camAt(f, [
    { at: 0, pos: [x + 1.2, y + 1.8, z + 8], look: [x, y + 1.3, z], fov: 40 },
    { at: bina, pos: [x + 0.4, y + 1.4, z + 7.5], look: [x, y + 0.9, z], fov: 40 },
    { at: sirf, pos: [x + 0.3, y + 0.4, z + 5.5], look: [x, y, z], fov: 38 },
    { at: rivet, pos: [x + 0.2, y + 0.3, z + 4.2], look: [x - 0.1, y, z], fov: 36 },
    { at: jud, pos: [x + 3, y + 1.6, z + 9], look: [x - 0.5, y, z], fov: 42 },
  ], 16);
  const rivets = Math.min(1, Math.max(0, (f - rivet + 4) / Math.max(18, jud - rivet + 10)));
  const bolt = Math.min(1, Math.max(0, (f - bina + 2) / 32));
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <HowrahBridge />
      <Traffic f={f + 520} />
      <Punch f={f} hit={jud} at={AT} amt={0.04}><JointPlate at={AT} f={f} rivets={rivets} bolt={bolt} plaque={{ label: "OPENED", text: year, k: k01(f, khula - 6, 10) }} /></Punch>
    </World>
  );
};
export default Rivets;
