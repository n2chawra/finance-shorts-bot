// Hook: "स्याही से भरा पेन, फिर टपकता क्यों नहीं?"
// Frame 0 (close): a clear pen full of blue ink stands point-down in a glass pen cup on a school desk; "भरा": the
// camera slides up the full tube; "टपकता" (extreme): down through the glass to the point, not a drop under it;
// "क्यों" (medium): the pen rises out of the cup, comes down on the notebook and writes a blue line.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { ClassDesk, HOOK0, penRoute, k01, drift } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bhara = m.at("भरा", 12);
  const tapak = m.at("टपकता", 30);
  const kyon = m.at("क्यों", 45);
  const route = 3 * k01(f, kyon - 6, 22);
  const write = Math.max(0, f - kyon - 16) * 0.3;
  const pen = penRoute(route);
  const at: [number, number, number] = [pen.at[0] + write, pen.at[1], pen.at[2]];
  const pose = drift(camAt(f, [
    HOOK0,
    { at: bhara, pos: [-24.5, 13, 8], look: [-25.4, 11.5, -14], fov: 36 },
    { at: tapak, pos: [-25, 2.6, -3], look: [-26, 1.4, -14], fov: 34 },
    { at: kyon, pos: [-10, 20, 40], look: [-10, 5, -4], fov: 40 },
  ], 18), f);
  return (
    <Freeze frame={f}>
      <ClassDesk pose={pose} pen={{ at, tilt: pen.tilt }} line={write} />
    </Freeze>
  );
};
export default Hook;
