// Loop: "{fact2} तो मालिकों तक लौट भी आए।"
// The property counter: an owner's phone lifts out of a tray and lights (1.2 s, while the figure is said);
// "मालिकों": the board's second line paints the returned count; cut on "लौट" to the wet lane, the SIM glinting in the
// drain; "आए।": the camera rises to the hook's first view of the thief under the lamp (loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Phone, PROP, RegisterBoard, SimCard } from "../../three/daylight/imei";
import { camAt, FIRST, k01, Lane, PHONE_AT, Property, SPLASH, Thief } from "./props";

type Params = { fig?: { traced?: string; returned?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const owners = m.at("मालिकों", 72);
  const back = m.at("लौट", 90);
  const came = m.at("आए।", 104);
  if (f < back) {
    // one slow rise: the owner's phone lifting out of its tray low in frame, the board above it, so the count paints
    // over the phone going home
    const pose = camAt(f, [
      { at: 0, pos: [-0.1, 1.45, 2.3], look: [-0.25, 1.25, -0.3], fov: 50 },
      { at: 30, pos: [0.15, 1.6, 2.5], look: [-0.15, 1.45, -0.4], fov: 48 },
    ], Math.max(30, owners - 30));
    return (
      <Property f={f} pose={pose} fill={1} lift={k01(f, 36, 14)}>
        <Punch f={f} hit={owners} at={PROP.board} amt={0.06}>
          <RegisterBoard at={PROP.board} l1="PHONES TRACED" f1={fig.traced ?? ""} k1={1} l2="RETURNED TO OWNERS" f2={fig.returned ?? ""} k2={k01(f, owners, 12)} />
        </Punch>
      </Property>
    );
  }
  const glint = 0.85 + 0.15 * Math.sin(f * 0.6);
  const pose = camAt(f, [
    { at: back, pos: [0.7, 0.8, 1.35], look: [SPLASH[0], SPLASH[1], SPLASH[2]], fov: 40 },
    { at: came, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], 16);
  return (
    <Lane f={f} pose={pose} ripple={Math.max(0, f - back) % 40}>
      <SimCard at={[SPLASH[0], SPLASH[1] + 0.006, SPLASH[2]]} rot={[-Math.PI / 2, 0, 0.6]} s={3 * glint} />
      <Thief hold={PHONE_AT} />
      <Phone at={PHONE_AT} s={1.4} rot={[0, -0.15, 0]} tray={0} sim="#e8e4dc" />
    </Lane>
  );
};
export default Loop;
