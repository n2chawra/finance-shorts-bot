// Pump: "एक पंप, खून को हाथ से खींचकर इस फ़िल्टर तक लाता है।"
// The machine's front; "पंप": the camera pushes in to the round blood pump as its two rollers turn; "खून": each
// roller squeezes the tube and pushes a slug of blood ahead; "खींचकर": the blood comes in from the arm line bead by
// bead; "फ़िल्टर": the camera follows it up into the tall filter on the machine's front.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { MACH } from "../../three/daylight/dialysis";
import { Cam, camAt, FILTER_CLOSE, k01, MACHINE_MED, PUMP_CLOSE, Station, World } from "./props";

const Pump: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pump = m.at("पंप", 4);
  const blood = m.at("खून", 20);
  const pull = m.at("खींचकर", 38);
  const filter = m.at("फ़िल्टर", 70);
  const pose = camAt(f, [
    { at: 0, ...MACHINE_MED },
    { at: pump, ...PUMP_CLOSE },
    { at: pull, pos: [-0.55, 1.0, 1.2], look: [-0.85, 0.93, 0.45], fov: 38 },
    { at: filter, ...FILTER_CLOSE, pos: [-0.62, 1.12, 1.15], look: [-0.83, 1.0, 0.42] },
  ], 18);
  const speed = 0.05 + 0.1 * k01(f, pump, 14) + 0.05 * k01(f, blood, 10);
  // the rotor's angle is the integral of its speed, so it never jumps
  const rot = 0.05 * f + 0.1 * Math.max(0, f - pump - 7) + 0.05 * Math.max(0, f - blood - 5);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={filter} at={[MACH.dx, MACH.dTop, MACH.dz]} amt={0.05}>
        <Punch f={f} hit={blood} at={MACH.pump} amt={0.04}>
          <Station f={f} rot={rot * 2.4} art={1} ven={1} pumpSpeed={0.12 * (speed / 0.2)} gauge={0.12} />
        </Punch>
      </Punch>
    </World>
  );
};
export default Pump;
