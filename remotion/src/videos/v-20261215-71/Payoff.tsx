// Payoff: "हाजी अली जाने का समय, आज भी घड़ी नहीं, चाँद तय करता है।"
// Among the pilgrims on the wet path, the dargah ahead: "हाजी": they set off toward it; "समय": the water's edge creeps up
// along the stones beside them; "घड़ी": the camera rises over the whole path to the Moon above the dargah; "चाँद": it comes
// down behind the pilgrims as the sea washes back toward the path, landing on the view the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Pilgrims } from "../../three/daylight/hajiali";
import { CROWD } from "./Hook";
import { FIRST, HA, SeaSet, camFlow, k01 } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
    const time = m.at("समय", 30);
  const clock = m.at("घड़ी", 60);
  const moon = m.at("चाँद", 88);
  const end = Math.max(m.end, moon + 30);
  // behind the pilgrims on the wet path; on "घड़ी" the camera rises over the whole path to the Moon above the dargah, and on
  // "चाँद" it comes down behind them onto the view the video opens on
  const pose = camFlow(f, [
    { at: 0, pos: [352, 3.2, 9], look: [380, 1.2, 0], fov: 44 },
    { at: clock, pos: [300, 40, 48], look: [470, 88, -30], fov: 54, glide: 38 },
    { at: Math.max(moon + 6, m.end - 16), pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov ?? 42, glide: 14 },
  ], 28, 0.1);
  const level = HA.low + 0.35 + (HA.mid - HA.low - 0.35) * k01(f, time, Math.max(30, end - time));
  return (
    <SeaSet f={f} pose={pose} level={level} clear={[490, -30, 90]} wet={1 - k01(f, moon, 30) * 0.4} at={[380, 0, 0]} moonHit={moon} hit={time}>
      <Pilgrims crowd={CROWD} f={f - end} />
    </SeaSet>
  );
};
export default Payoff;
