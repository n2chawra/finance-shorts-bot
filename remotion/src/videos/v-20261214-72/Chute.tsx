// Chute: "एक छोटा छाता खुलकर, बड़ा पैराशूट बाहर खींचता है।"
// High over the base: "छोटा": a small drogue pops out of the head box and snaps open; "बड़ा": its pull draws the big
// striped parachute out; "खींचता": the main parachute blooms open above the pilot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Chute as Canopy, EjectSeat, Fighter } from "../../three/daylight/ejection";
import { Base, camFlow, JET_AT, SEAT0, k01 } from "./props";
import type { V3 } from "../../three/daylight/stage";

export const HIGH = 20;

const Chute: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const small = m.at("छोटा", 2);
  const big = m.at("बड़ा", 22);
  const pull = m.at("खींचता", 38);
  const seat: V3 = [JET_AT[0] + SEAT0[0], HIGH - f * 0.02, JET_AT[2]];
  const drogue = k01(f, small, 8);
  const main = k01(f, big, 10) * 0.25 + k01(f, pull, 16) * 0.75;
  // from beside and a little below the seat, sky behind it so the height reads; on "बड़ा" an eased pull-back and tilt
  // up that makes room for the main canopy, landing as it blooms
  const pose = camFlow(f, [
    { at: 0, pos: [seat[0] + 4.5, seat[1] + 3.2, seat[2] + 6], look: [seat[0], seat[1] + 0.6, seat[2]], fov: 46 },
    { at: small, pos: [seat[0] + 4.2, seat[1] + 3.4, seat[2] + 5.6], look: [seat[0], seat[1] + 1.0, seat[2]], fov: 46 },
    { at: big, pos: [seat[0] + 7, seat[1] + 4.5, seat[2] + 11], look: [seat[0], seat[1] + 1.8, seat[2]], fov: 50 },
  ], 30, 0.1);
  return (
    <Base f={f} pose={pose}>
      <group position={JET_AT}><Fighter f={f} shatter={1} /></group>
      <group position={seat}>
        <EjectSeat f={f} pull={1} hang={main} />
        {/* the drogue, streaming up from the head box */}
        {drogue > 0.02 && <group position={[-0.3, 1.5 + 2.4 * drogue + 2 * main, 0]}><Canopy open={drogue} r={0.7} to={[0, -1.0 - 2 * main, 0]} a="#f2f2ee" b="#ff7a1a" f={f} /></group>}
        {main > 0.02 && (
          <Punch f={f} hit={pull} at={[-0.2, 1.3 + 4.2 * main, 0]} amt={0.08}>
            <group position={[-0.2, 1.3 + 4.2 * main, 0]}><Canopy open={main} r={3.4} to={[0.1, -3.6 * main, 0]} f={f} /></group>
          </Punch>
        )}
      </group>
    </Base>
  );
};
export default Chute;
