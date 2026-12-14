// Drop: "सीट अलग होकर गिरती है, पायलट धीरे से नीचे उतरता है।"
// The desert beside the base: "सीट": the empty seat unhooks from the pilot; "गिरती": it falls and lands in the sand with
// dust; "पायलट": he hangs under the striped canopy, swinging; "उतरता": his boots touch the sand and the chute settles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Chute, EjectSeat, Pilot, Puff } from "../../three/daylight/ejection";
import { Base, camFlow, k01 } from "./props";
import type { V3 } from "../../three/daylight/stage";

const SPOT: V3 = [-30, 0, 60]; // out in the sand past the runway's edge

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sit = m.at("सीट", 2);
  const fall = m.at("गिरती", 16);
  const pil = m.at("पायलट", 34);
  const land = m.at("उतरता", 56);
  // the pilot's hips: sinking slowly to standing height by "उतरता"
  const py = 1.05 + Math.max(0, 5.5 * (1 - k01(f, 0, Math.max(20, land))));
  const sway = Math.sin(f * 0.09) * 0.12 * (1 - k01(f, land, 10));
  const pilot: V3 = [SPOT[0], py, SPOT[2]];
  // the seat: falls from beside the pilot from "सीट" to hit the sand on "गिरती"+12
  const sf = f > sit ? Math.min(1, (f - sit) / Math.max(10, fall + 12 - sit)) : 0;
  const sy = (py - 0.55) * (1 - sf * sf);
  const settle = k01(f, land, 18);
  // a wide low view with the pilot, his canopy and the falling seat all in frame; on "पायलट" the camera eases down
  // with him and lands on his boots touching the sand
  const pose = camFlow(f, [
    { at: 0, pos: [SPOT[0] + 6, 3.2, SPOT[2] + 10], look: [SPOT[0] + 0.6, 5.4, SPOT[2]], fov: 54 },
    { at: fall, pos: [SPOT[0] + 5.6, 2.8, SPOT[2] + 9.4], look: [SPOT[0] + 0.8, 4.0, SPOT[2]], fov: 52 },
    { at: pil, pos: [SPOT[0] + 4.6, 2.2, SPOT[2] + 8], look: [SPOT[0] + 0.4, 2.6, SPOT[2]], fov: 50 },
  ], 30, 0.1);
  return (
    <Base f={f} pose={pose} at={SPOT}>
      <group position={pilot} rotation-z={sway}>
        <Punch f={f} hit={land} at={[0, -1, 0]} amt={0.08}><group rotation-z={-0.2 * (1 - settle)}><Pilot hang={1} /></group></Punch>
        <group position={[-0.1 - settle * 2.5, 4.6 - settle * 4.2, 0]} rotation-z={settle * 1.2}>
          <Chute open={1 - settle * 0.7} r={3.4} to={[0.1 + settle * 2.5, -3.6 + settle * 4, 0]} f={f} />
        </group>
      </group>
      <group position={[SPOT[0] - 0.45 + sf * 2.85, sy + 0.2, SPOT[2] - 0.2 - sf * 0.6]} rotation-z={sf * 1.1}>
        <EjectSeat f={f} pilot={false} />
      </group>
      <Puff at={[SPOT[0] + 2.4, 0.2, SPOT[2] - 0.8]} k={f - fall - 12} s={1.2} seed="seat" />
      <Puff at={[SPOT[0], 0.1, SPOT[2]]} k={f - land} s={0.8} seed="boots" />
    </Base>
  );
};
export default Drop;
