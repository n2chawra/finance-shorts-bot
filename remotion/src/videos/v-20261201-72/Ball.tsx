// Ball: "तो पेन की नोक में भी, एक छोटी गेंद आ गई।"
// Frame 0 (medium): the pen's tip cut open in a bright studio, its blue ink tube full; "नोक": the camera runs down to
// the open socket at the point; "छोटी": a tiny steel ball rises toward the socket; "गेंद" (extreme): it seats there,
// its lower half sticking out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { TS, TipStudio, k01, drift } from "./props";

const Ball: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nok = m.at("नोक", 14);
  const chhoti = m.at("छोटी", 34);
  const gend = m.at("गेंद", 46);
  const rise = k01(f, chhoti - 4, Math.max(8, gend - chhoti + 6));
  const ballY = -4 * (1 - rise);
  const L = 3; // the tip held 12 cm up, so the ball can come up into it from below
  const pose = drift(camAt(f, [
    { at: 0, pos: [22, 70, 150], look: [0, 55, 0], fov: 40 },
    { at: nok, pos: [5, 24, 42], look: [0, 19, 0], fov: 36 },
    { at: chhoti, pos: [4, 15, 34], look: [0, 11, 0], fov: 36 },
    { at: gend, pos: [2.5, TS + 13, 19], look: [0, TS + 12, 0], fov: 34 },
  ], 18), f);
  return (
    <Freeze frame={f}>
      <TipStudio pose={pose} ballY={ballY} film={0} spin={f * 0.01} lift={L} />
    </Freeze>
  );
};
export default Ball;
