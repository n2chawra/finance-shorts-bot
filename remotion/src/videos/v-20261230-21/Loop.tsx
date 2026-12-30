// Loop: "Because the moment that handle moves,"
// Back low over the grey sea. Frame 0: a new jet already sliding in from the left, spray behind it. "because": the camera
// swings in to the hook's side framing on the cut-open cockpit. "moment": the pilot's hands reach down between his knees.
// "moves": he pulls the handle, the glass bursts and the seat rises out on its flame as the camera closes on it, landing
// on the frame the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Plume } from "../../three/daylight/rocket";
import { Fighter, Panel, Puff, SeatRails } from "../../three/daylight/ejection";
import { JET_AT, SEAT0, SIDE, Sea, SeatAndPilot, Stick, add, camFlow, jw, k01 } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const because = m.at("because", 3);
  const moment = m.at("moment", 18);
  const moves = m.at("moves", 41);
  // the jet arrives from the left and settles into its place, the sea streaming past
  const dx = -14 * (1 - k01(f, 0, 30));
  // the seat's way out as the handle moves: the glass bursts, the gun throws it up and the rocket catches it, rising
  // into the hook's first frame (2 m out of the cockpit on its flame)
  const go = k01(f, moves + 2, Math.max(8, (p.beat.frames ?? 63) - moves - 2));
  const rise = 2.0 * go * go;
  const pose = camFlow(f, [
    { at: 0, pos: jw([20, 9, 30]), look: jw([-3, 2.5, 0]), fov: 46 },
    { ...SIDE, at: because, glide: 26 },
    { at: moves, pos: jw([7.2, 1.54 + rise + 0.6, 5.2]), look: jw([3.0, 1.54 + rise - 0.55, 0]), fov: 44, glide: 22 },
  ], 22, 0.08);
  const hands = 0.75 * k01(f, moment, 14) + 0.17 * k01(f, moves, 8);
  const shake = f > moves && f < moves + 4 ? Math.abs(Math.sin((f - moves) * 1.3)) * 0.03 : 0;
  return (
    <Sea f={f} pose={pose} spray={k01(f, because + 14, 12)}>
      <group position={add(JET_AT, [dx, 0, 0])}>
        <Punch f={f} hit={moves} at={[3.2, 2.4, 0]} amt={0.012}>
          <Fighter f={f} plain cut={1} ghost={0.2} canopy={shake} shatter={k01(f, moves + 3, 18)} burner={0.6 + 0.05 * Math.sin(f * 0.9)} />
        </Punch>
        <SeatRails />
        <Panel f={f} />
        <Stick />
        <group position={[SEAT0[0], SEAT0[1] + rise, 0]}>
          <SeatAndPilot f={f} hands={hands} pull={k01(f, moves, 6)} rocket={k01(f, moves + 10, 6)} />
          {[0.14, -0.14].map((z) => <group key={z} position={[-0.08, -0.25, z]} rotation-z={-0.1}><Plume f={f} k={k01(f, moves + 10, 6)} r={0.08} len={1.9} seed={`lp${z}`} /></group>)}
        </group>
        {[0, 5, 10].map((d) => <Puff key={d} at={[SEAT0[0] - 0.15, SEAT0[1] + 0.4 + d * 0.05, 0]} k={f - moves - 8 - d} color="#e9ecee" s={0.6} seed={`lpp${d}`} />)}
      </group>
    </Sea>
  );
};
export default Loop;
