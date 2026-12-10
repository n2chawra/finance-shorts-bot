// Payoff: "पहले ही साल, {fact1} चालान कटे।"
// Cut to the control room's big display: "पहले": over the desks; "साल": its first-year panel lights; then the
// challan counter rolls up while slips stack on the desk; "चालान": the camera goes close as it lands on its figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Panel, SlipStack, totalsTexture } from "../../three/daylight/expressway";
import { BIG, Cam, camAt, k01, Room } from "./props";

type Params = { fig?: { challans?: string } };

/** the totals panel, shared with the loop beat (which adds the rupee row) */
export const totals = (challans: string, rupees: string, a: number, b: number) =>
  totalsTexture("MUMBAI-PUNE EXPRESSWAY · FIRST YEAR", "E-CHALLANS", challans, "WORTH", rupees, a, b);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const first = m.at("पहले", 2);
  const year = m.at("साल", 14);
  const ch = m.at("चालान", 70);
  const roll0 = year + 24;
  const pose = camAt(f, [
    { at: 0, pos: [-0.4, 2.0, 5.5], look: [-1.3, 2.1, -3.98], fov: 46 },
    { at: first, pos: [-0.6, 2.2, 4.2], look: [-1.35, 2.25, -3.98], fov: 44 },
    { at: roll0, pos: [-0.8, 2.25, 3.6], look: [-1.35, 2.3, -3.98], fov: 44 },
    { at: ch, pos: [-1.0, 2.35, 2.4], look: [-1.35, 2.45, -3.98], fov: 42 },
  ], 18);
  const roll = k01(f, roll0, Math.max(10, ch - roll0));
  return (
    <Room f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={ch} at={BIG.at} amt={0.025}>
        <Panel at={BIG.at} w={BIG.w} h={BIG.h} tex={totals(countText(fig.challans ?? "", roll), "", k01(f, year, 10), 0)} k={0.4 + 0.6 * k01(f, first, 10)} />
      </Punch>
      <SlipStack at={[-1.2, 0.79, 0.35]} n={22 * k01(f, roll0, 40)} />
    </Room>
  );
};
export default Payoff;
