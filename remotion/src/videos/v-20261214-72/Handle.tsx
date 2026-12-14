// Handle: "पीला हैंडल घुटनों के बीच है, पायलट उसे खींचता है।"
// The cockpit opened up: "पीला": the jet's skin fades see-through and the yellow-and-black handle lights up; "घुटनों":
// close on it between the pilot's knees; "पायलट": both gloved hands come down onto it; "खींचता": he pulls it up and a
// spark runs back along the seat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { EjectSeat, Fighter, Glow, Panel, SeatRails } from "../../three/daylight/ejection";
import { Base, camFlow, JET_AT, SEAT0, jw, k01 } from "./props";

const Handle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yellow = m.at("पीला", 2);
  const knees = m.at("घुटनों", 14);
  const pilot = m.at("पायलट", 30);
  const pull = m.at("खींचता", 46);
  const handle = jw([SEAT0[0] + 0.42, SEAT0[1] + 0.05, 0]);
  // side-on to the opened cockpit, the whole pilot and seat in frame; an eased push to his knees and the handle that
  // still keeps his body and the seat readable, then an eased settle back as he pulls
  const pose = camFlow(f, [
    { at: 0, pos: [5.6, 2.9, 13.4], look: jw([3.3, 2.0, 0]), fov: 40 },
    { at: knees, pos: jw([5.6, 2.1, 2.4]), look: jw([3.5, 1.95, 0]), fov: 38 },
    { at: pull, pos: jw([5.8, 2.4, 2.9]), look: jw([3.4, 2.05, 0]), fov: 40 },
  ], 28, 0.1);
  const hands = k01(f, pilot, 12) * 0.6 + k01(f, pull, 8) * 0.4;
  const spark = f > pull + 4 ? k01(f, pull + 4, 16) : 0;
  return (
    <Base f={f} pose={pose} focus={handle}>
      <group position={JET_AT}>
        <Fighter f={f} cut={k01(f, yellow, 8) > 0.5 ? 1 : 0} ghost={0.12} />
        <SeatRails glow={k01(f, pull + 12, 8) * (1 - 0.6 * k01(f, pull + 22, 8))} />
        <Panel f={f} />
        <group position={SEAT0}>
          <Punch f={f} hit={pull} at={[0.42, 0.05, 0]} amt={0.15}><EjectSeat f={f} pull={hands} /></Punch>
        </group>
        <Glow at={[SEAT0[0] + 0.42, SEAT0[1] + 0.06 + 0.16 * hands, 0]} s={(0.9 + 0.12 * Math.sin(f * 0.3)) * k01(f, yellow, 8) * (1 - spark * 0.6)} color="#ffd21a" o={0.85} />
        {/* the handle's yellow light spills out past the near knee so the loop reads from the side */}
        <Glow at={[SEAT0[0] + 0.44, SEAT0[1] + 0.06 + 0.16 * hands, 0.24]} s={0.45 * k01(f, yellow, 8) * (1 - spark * 0.7) * (1 + 0.15 * Math.sin(f * 0.35))} color="#ffe14a" o={0.9} />
        {spark > 0 && spark < 1 && [0, 0.08, 0.16].map((d) => { const s = Math.max(0, spark - d); return <Glow key={d} at={[SEAT0[0] + 0.42 - s * 0.8, SEAT0[1] + 0.05 + s * s * 1.6, 0]} s={0.7 - d * 2} color="#bff0ff" o={1 - d * 3} />; })}
      </group>
    </Base>
  );
};
export default Handle;
