// Payoff: "पहले ही साल, {fact1} चालान कटे, {fact2} के।"
// Cut to the control room's big display: "पहले": over the desks; "साल": its first-year panel lights; "चालान": the
// challan counter rolls up to its figure while slips stack on the desk; "कटे": the rupee total lights under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Panel, SlipStack, totalsTexture } from "../../three/daylight/expressway";
import { BIG, Cam, camAt, k01, Room } from "./props";

type Params = { fig?: { challans?: string; rupees?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const first = m.at("पहले", 2);
  const year = m.at("साल", 14);
  const ch = m.at("चालान", 44);
  const cut = m.at("कटे", 60);
  const pose = camAt(f, [
    { at: 0, pos: [-0.4, 2.0, 5.5], look: [-1.3, 2.1, -3.98], fov: 46 },
    { at: first, pos: [-0.6, 2.2, 4.2], look: [-1.35, 2.25, -3.98], fov: 44 },
    { at: ch, pos: [-1.0, 2.3, 2.6], look: [-1.35, 2.3, -3.98], fov: 42 },
  ], 18);
  const roll = k01(f, ch - 30, 34);
  const tex = totalsTexture("MUMBAI-PUNE EXPRESSWAY · FIRST YEAR", "E-CHALLANS", countText(fig.challans ?? "", roll), "WORTH", countText(fig.rupees ?? "", k01(f, cut, 40)), k01(f, year, 10), k01(f, cut, 10));
  return (
    <Room f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={cut} at={BIG.at} amt={0.025}>
        <Panel at={BIG.at} w={BIG.w} h={BIG.h} tex={tex} k={0.4 + 0.6 * k01(f, first, 10)} />
      </Punch>
      <SlipStack at={[-1.2, 0.79, 0.35]} n={22 * k01(f, ch - 20, 40)} />
    </Room>
  );
};
export default Payoff;
