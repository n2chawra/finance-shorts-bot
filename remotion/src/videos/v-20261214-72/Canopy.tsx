// Canopy: "सबसे पहले रास्ता साफ़ होता है, ऊपर का कैनोपी हट जाता है।"
// Above the cockpit: "रास्ता": the camera swings above, looking up the rails to the sky; "कैनोपी": a detonating cord
// burns bright across the glass; "हट": the glass shatters into shards that blow clear, the frame staying on the jet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { EjectSeat, Fighter, Glow, Panel, Puff, SeatRails } from "../../three/daylight/ejection";
import { Base, camFlow, JET_AT, SEAT0, jw, k01 } from "./props";

const Canopy: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const way = m.at("रास्ता", 2);
  const can = m.at("कैनोपी", 30);
  const off = m.at("हट", 50);
  // one continuous crane from the handle's side view up over the cockpit, landing looking down on the glass before
  // the cord lights; on "हट" an eased pull-back keeps the jet and lets the shards fly clear
  const pose = camFlow(f, [
    { at: 0, pos: [5.2, 2.6, 12.8], look: jw([3.3, 2.1, 0]), fov: 40 },
    { at: way, pos: [6.4, 5.0, 13.4], look: jw([3.0, 2.4, 0]), fov: 42 },
    { at: off, pos: [8.2, 6.0, 16], look: jw([2.8, 3.0, 0]), fov: 46 },
  ], 40, 0.1);
  const flash = f > off - 1 && f < off + 8 ? 1 - (f - off + 1) / 9 : 0;
  return (
    <Base f={f} pose={pose}>
      <group position={JET_AT}>
        <Punch f={f} hit={off} at={[3.2, 2.6, 0]} amt={0.03}><Fighter f={f} cut={1} cord={k01(f, can - 6, 12)} shatter={k01(f, off, 30)} /></Punch>
        <SeatRails glow={0} />
        <Panel f={f} />
        <group position={SEAT0}><EjectSeat f={f} pull={1} /></group>
        {flash > 0 && <Glow at={[3.2, 2.9, 0]} s={3.2} color="#fff0b0" o={flash} />}
        <Puff at={[3.0, 3.4, 0]} k={f - off} color="#e8e4dc" s={0.32} seed="glass" />
      </group>
    </Base>
  );
};
export default Canopy;
