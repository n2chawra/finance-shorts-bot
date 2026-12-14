// Short: "पर ज़मीन से इतनी ऊँचाई काफ़ी नहीं, पैराशूट खुलेगा कैसे?"
// Wide on the runway: "ज़मीन": the seat just above the jet, the runway close below; "ऊँचाई": a dashed red height line
// drops from the seat to the tarmac; "पैराशूट": a ghost parachute droops from the seat and touches the runway;
// "कैसे?": it crumples onto the tarmac.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Chute, EjectSeat, Fighter } from "../../three/daylight/ejection";
import { DashedPath } from "../../three/daylight/baraat";
import type { V3 } from "../../three/daylight/stage";
import { Base, camFlow, JET_AT, SEAT0, jw, k01 } from "./props";

const Short: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ground = m.at("ज़मीन", 2);
  const high = m.at("ऊँचाई", 16);
  const chute = m.at("पैराशूट", 36);
  const how = m.at("कैसे?", 56);
  const seatY = SEAT0[1] + 2.6 + Math.sin(f * 0.08) * 0.05;
  const seat = jw([SEAT0[0], seatY, 0]);
  const line: V3[] = Array.from({ length: 24 }, (_, i) => [seat[0], seat[1] - (seat[1] * i) / 23, seat[2]]);
  const crumple = k01(f, how, 14);
  // one wide, steady view: the seat hanging just above the jet, the runway right below it; on "ऊँचाई" an eased push
  // that still keeps the seat, the red height line and the ground together, then it holds while the chute fails
  const pose = camFlow(f, [
    { at: 0, pos: [13.5, 3.9, 20.5], look: jw([2.8, 2.6, 0]), fov: 46 },
    { at: ground, pos: [13, 3.8, 20], look: jw([2.8, 2.6, 0]), fov: 46 },
    { at: high, pos: [10, 3.4, 17.5], look: jw([3.0, 2.7, 0]), fov: 44 },
  ], 32, 0.1);
  return (
    <Base f={f} pose={pose}>
      <group position={JET_AT}>
        <Fighter f={f} cut={0} shatter={1} />
        <group position={[SEAT0[0], seatY, 0]}><EjectSeat f={f} pull={1} /></group>
      </group>
      <DashedPath pts={line} k={k01(f, high, 12)} color="#ff4a3a" r={0.05} gap={2} />
      {f > chute - 2 && (
        <Punch f={f} hit={how} at={[seat[0], 0.2, seat[2]]} amt={0.2}>
          <group position={[seat[0] - 0.4, seatY + 0.8 - (seatY + 0.6) * crumple, seat[2]]} scale={[1, 1 - 0.8 * crumple, 1]}>
            <Chute open={0.35 * k01(f, chute, 12) * (1 - crumple * 0.6)} r={2.2} to={[0.3, -0.7 + (seatY) * crumple, 0]} a="#ffb0a8" b="#ff4a3a" f={f} />
          </group>
        </Punch>
      )}
    </Base>
  );
};
export default Short;
