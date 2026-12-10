// Loop: "{fact2} के, बिना गाड़ी रोके,"
// On the big display the rupee total rolls up under the challan count and lands on "के"; "बिना": cut back to the
// expressway, the gantry over the lanes, the roadside empty; "गाड़ी": cars stream under it, nobody stopping them;
// "रोके": the camera settles on the first view, the white car racing toward the gantry.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Car, EXP, Panel, SlipStack } from "../../three/daylight/expressway";
import { BIG, Cam, camAt, FIRST, heroX, HOOK_X0, k01, Road, Room, Traffic } from "./props";
import { totals } from "./Payoff";

type Params = { fig?: { rupees?: string; challans?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const ke = m.at("के", 50);
  const without = m.at("बिना", 62);
  const car = m.at("गाड़ी", 74);
  const stop = m.at("रोके", 88);
  const end = Math.max(stop + 12, m.end);
  if (f < without) {
    const pose = camAt(f, [
      { at: 0, pos: [-1.0, 2.35, 2.4], look: [-1.35, 2.45, -3.98], fov: 42 },
      { at: 6, pos: [-1.0, 2.1, 2.5], look: [-1.35, 1.9, -3.98], fov: 42 },
    ], 16);
    const challans = (p.tl.beats.find((b) => b.id === "payoff")?.params as Params | undefined)?.fig?.challans ?? "";
    return (
      <Room f={f} look={pose.look}>
        <Cam pose={pose} />
        <Punch f={f} hit={ke} at={BIG.at} amt={0.025}>
          <Panel at={BIG.at} w={BIG.w} h={BIG.h} tex={totals(challans, countText(fig.rupees ?? "", k01(f, 0, Math.max(10, ke))), 1, 1)} />
        </Punch>
        <SlipStack at={[-1.2, 0.79, 0.35]} n={22} />
      </Room>
    );
  }
  // the hero car reaches the hook's start on the last frame, so the loop joins the first frame
  const x = heroX(f - end, HOOK_X0);
  const pose = camAt(f, [
    { at: without, pos: [8, 8, 24], look: [-2, 4.5, 4], fov: 46 },
    { at: car, pos: [20, 6.5, 20], look: [-8, 3.5, 5], fov: 45 },
    { ...FIRST, at: stop },
  ], 16);
  return (
    <Road f={f} look={pose.look} gantry={{ x: 0, tilt: 0.35 + 0.15 * k01(f, car, 14) }}>
      <Cam pose={pose} />
      <Traffic t={f + 300} />
      <Punch f={f} hit={car} at={[0, 0, 6]} amt={0.02}><Car x={x} z={EXP.hz} roll={0.8 * f} /></Punch>
    </Road>
  );
};
export default Loop;
