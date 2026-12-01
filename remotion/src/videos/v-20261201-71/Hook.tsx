// Hook: "बस एक तार है, फिर ये पिन बंद कैसे रहती है?"
// Frame 0 (close): the steel pin on the red cloth springs shut; "तार": the camera glides along its one wire;
// "पिन": the arm lifts out of the clasp and snaps back; "बंद" (extreme): in on the point under the cap's hood;
// "कैसे": the coil flexes as the cloth tugs, the camera tilting to it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { HOOK0, TailorTable, bump, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const taar = m.at("तार", 12);
  const pin = m.at("पिन", 30);
  const band = m.at("बंद", 45);
  const kaise = m.at("कैसे", 60);
  const open = 0.7 * (1 - k01(f, 0, 9)) + 0.8 * bump(f, pin, 9, 6);
  const press = 0.5 * bump(f, kaise, 10, 14);
  const pose = camAt(f, [
    HOOK0,
    { at: taar, pos: [-2, 8, 1.6], look: [3.5, 0.4, 0], fov: 38 },
    { at: band, pos: [4.4, 3.0, 1.0], look: [6.3, 0.6, 0], fov: 36 },
    { at: kaise, pos: [-2.0, 3.0, 1.4], look: [0.2, 0.6, 0], fov: 38 },
  ], 20);
  return (
    <Freeze frame={f}>
      <TailorTable pose={pose} pin={{ open, press }} />
    </Freeze>
  );
};
export default Hook;
