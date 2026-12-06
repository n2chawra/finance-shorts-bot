// Ask: "नीचे नदी में एक भी खंभा नहीं, फिर इसे थामे कौन है?"
// The camera looks down past the deck to the river; "नदी": a crowded ferry slides under the middle; "खंभा": a pale
// pillar rises where a support would be, turns red and sinks away; "थामे": a loaded lorry rolls onto the middle,
// the deck dips; "कौन": pull back to the whole bridge between its two towers.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Ferry, GhostPillar, Middle, Side, Vehicle, Punch } from "../../three/daylight/howrah";
import { busX, Cam, camAt, k01, Traffic, World } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nadi = m.at("नदी", 10);
  const khamba = m.at("खंभा", 34);
  const thame = m.at("थामे", 62);
  const kaun = m.at("कौन", 84);
  const pose = camAt(f, [
    { at: 0, pos: [14, 16, 26], look: [0, 0, 2], fov: 44 },
    { at: nadi, pos: [42, 7, 66], look: [0, 4, 0], fov: 44 },
    { at: thame, pos: [26, 13, 38], look: [-4, 9, 0], fov: 42 },
    { at: kaun, pos: [236, 52, 84], look: [0, 20, 0], fov: 50 },
  ], 20);
  const lorryX = -70 + 70 * k01(f, thame - 26, 30);
  const dip = 0.35 * k01(f, thame, 10);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Side />
      <Side mirror />
      <Middle drop={-dip} />
      <Vehicle kind="bus" x={busX(110 + f)} z={-3.4} y={7 - dip} />
      <Punch f={f} hit={thame} at={[lorryX, 7, 3.4]} amt={0.08}><Vehicle kind="lorry" x={lorryX} z={3.4} y={7 - (Math.abs(lorryX) < 43 ? dip : 0)} /></Punch>
      <Traffic f={f + 110} />
      <Ferry x={6} z={40 - 0.45 * Math.max(0, f - nadi + 14)} f={f} />
      <GhostPillar x={-14} k={k01(f, khamba - 4, 10)} red={k01(f, khamba + 10, 8)} sink={k01(f, khamba + 22, 14)} />
    </World>
  );
};
export default Ask;
