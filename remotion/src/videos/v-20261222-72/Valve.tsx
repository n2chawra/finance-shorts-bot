// Valve: "तेल छोटे छेद से निकलता है, जेट की रफ़्तार पी जाता है।"
// Close at the cylinder's far end: "छोटे": the camera pushes to the control valve; "छेद": hot oil jets through the
// small hole; "रफ़्तार": back through the cut, the jet on the deck above slows; "पी": the ram stops and the jet stands still.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { ArrestEngine } from "../../three/daylight/carrier";
import { Cam, camAt, CV, ENG, flight, hookPoint, Jet, k01, Room, World } from "./props";

const Valve: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chhote = m.at("छोटे", 4);
  const chhed = m.at("छेद", 22);
  const raft = m.at("रफ़्तार", 55);
  const pee = m.at("पी", 80);
  const { x0, x1, z, cx } = ENG;
  const stop = k01(f, raft, Math.max(10, pee - raft + 6));
  const ram = 0.86 + 0.12 * stop;
  const fl = flight(130 + 120 * stop, 0, 1);
  // close on the control valve at the cylinder's end; on "छोटे" in to its small hole; on "रफ़्तार" up and back
  // through the cut, so the valve jetting below and the jet on the deck above, slowing to a stop, share the frame
  const pose = camAt(f, [
    { at: 0, pos: [x1 + 7, CV.engineY + 1.4, z - 8.5], look: [x1 + 1.8, CV.engineY - 0.2, z], fov: 40 },
    { at: chhote, pos: [x1 + 5.2, CV.engineY + 0.5, z - 5.2], look: [x1 + 2.4, CV.engineY - 0.35, z], fov: 38 },
    { at: raft - 6, pos: [x1 - 26, CV.deck + 9, z - 27], look: [x1 + 20, CV.engineY + 3.5, z + 4], fov: 46 },
  ], 22);
  const flow = k01(f, chhed, 6) * (1 - 0.85 * stop);
  return (
    <World f={f + 900} look={pose.look} eye={pose.pos} cutZ={ENG.cutZ}>
      <Cam pose={pose} />
      <Room />
      <ArrestEngine x0={x0} x1={x1} z={z} ram={ram} see={1} spin={(1 - stop) * f * 0.15} cableX={cx} t={f} runK={0.6 * (1 - stop)} squirt={flow} topZ={z} wireR={0.32} detail radius={ENG.r} />
      {CV.wires.map((x, i) => <ArrestWire key={i} x={x} caught={i === 1 ? hookPoint(fl) : null} />)}
      <Punch f={f} hit={pee} at={[fl.x, CV.deck, CV.laneZ]} amt={0.025}>
        <Jet fl={fl} f={f} hook={1} burner={0.8 * (1 - stop) + 0.2} />
      </Punch>
    </World>
  );
};
export default Valve;
