// Loop: "हर एक में वही गेंद, और ऊपर तक भरी"
// Frame 0 (medium): back at the classroom desk, the pen at the end of its line; "हर": it lifts off the page;
// "वही": the camera dives to its point; "गेंद" (extreme): the tiny ball shines at the tip; "ऊपर": the pen drops back
// into the glass cup and the camera slides up its full tube to the hook's first view.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { ClassDesk, HOOK0, penRoute, k01, drift } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const har = m.at("हर", 4);
  const vahi = m.at("वही", 18);
  const gend = m.at("गेंद", 30);
  const upar = m.at("ऊपर", 44);
  const len = 9;
  // on the page at the line's end -> lifted over the page (hovering, turning to show its tip) -> back into the cup
  const up = k01(f, har, 12);
  const home = k01(f, upar - 6, 16);
  const route = 3 - up - 2 * home;
  const pen = penRoute(route);
  const slide = len * (1 - k01(f, har, 24));
  const at: [number, number, number] = [pen.at[0] + slide * (1 - home), pen.at[1], pen.at[2]];
  const pose = drift(camAt(f, [
    { at: 0, pos: [10, 13, 34], look: [9, 3, 0], fov: 36 },
    { at: vahi, pos: [at[0] + 3, at[1] + 2.5, 12], look: [at[0], at[1] + 0.8, 0], fov: 34 },
    { at: gend, pos: [at[0] + 1.6, at[1] + 0.8, 7], look: [at[0], at[1] + 0.2, 0], fov: 32 },
    { ...HOOK0, at: upar },
  ], 16), Math.max(0, m.end - f)); // the drift runs out on the last frame, so it lands on the hook's first view
  return (
    <Freeze frame={f}>
      <ClassDesk pose={pose} pen={{ at, tilt: pen.tilt }} line={len} />
    </Freeze>
  );
};
export default Loop;
