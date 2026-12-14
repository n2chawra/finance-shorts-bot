// Payoff: "जानलेवा हर्ष फ़ायरिंग पर {fact4} साल तक जेल, या {fact5} जुर्माना।"
// A police duty room: "जानलेवा": the fan turns as the camera pushes toward the desk and the open Arms Act; "फ़ायरिंग": the
// stamp slams on the page and leaves a red mark, then the camera glides up to the notice board; the first card flips to
// the jail term as its figure is spoken (just before "जेल"), the second to the fine as its figure is spoken (before
// "जुर्माना।"), and the board springs on "जुर्माना।".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DUTY } from "../../three/daylight/baraat";
import { camFlow, Duty, k01 } from "./props";

type Params = { fig?: { years?: string; fine?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const ind = m.at("जानलेवा", 2);
  const fire = m.at("फ़ायरिंग", 26);
  const jail = m.at("जेल", 52);
  const fine = m.at("जुर्माना।", 80);
  // two calm moves: from the start it pushes in to the open book so the stamp lands on "फ़ायरिंग", then one glide up
  // to the notice board, where each card flips on its own figure as it is said
  const pose = camFlow(f, [
    { at: 0, pos: [1.25, 2.05, 2.9], look: [0.1, 1.05, -0.2], fov: 46 },
    { at: Math.max(0, ind - 9), pos: [0.7, 1.55, 1.25], look: [0.15, 0.85, 0.2], fov: 42 },
    { at: fire + 6, pos: [DUTY.card1[0], 2.25, 1.45], look: [DUTY.card1[0], 2.22, DUTY.card1[2]], fov: 46 },
    { at: fine - 24, pos: [DUTY.card2[0], 2.25, 1.45], look: [DUTY.card2[0], 2.22, DUTY.card2[2]], fov: 46 },
  ], 30);
  return (
    <Duty f={f} pose={pose} hit={f - fine + 4} stamp={f - fire} stamped={k01(f, fire + 4, 3)} flip1={k01(f, jail - 22, 12)} flip2={k01(f, fine - 20, 12)}
      text1={fig.years ?? ""} label1="साल तक जेल" text2={fig.fine ?? ""} label2="तक जुर्माना" focus={f > fine - 24 ? DUTY.card2 : f > jail - 6 ? DUTY.card1 : DUTY.book} />
  );
};
export default Payoff;
