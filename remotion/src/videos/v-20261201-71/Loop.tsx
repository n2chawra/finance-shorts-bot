// Loop: "और आज भी, पिन लगभग वैसी ही है:"
// Frame 0 (medium): back at the tailor's sunny table, the steel pin open on the red cloth; "पिन": it pushes through
// the cloth; "लगभग": its point swings up toward the clasp; "वैसी" (close): it springs shut and the camera settles on
// the hook's first view, so the video starts again.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { HOOK0, TailorTable, k01 } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pin = m.at("पिन", 14);
  const lagbhag = m.at("लगभग", 28);
  const vaisi = m.at("वैसी", 42);
  const open = 1 - 0.3 * k01(f, pin, 12) - 0.4 * k01(f, lagbhag, 12) - 0.3 * k01(f, vaisi, 6);
  const pose = camAt(f, [
    { at: 0, pos: [-8, 14, 3], look: [3, 0.2, 0], fov: 40 },
    { at: pin, pos: [-6.5, 12.5, 2], look: [3, 0.3, 0], fov: 39 },
    { at: lagbhag, pos: [-5.5, 11.8, 1.2], look: [3, 0.3, 0], fov: 38 },
    { ...HOOK0, at: vaisi },
  ], 20);
  return (
    <Freeze frame={f}>
      <TailorTable pose={pose} pin={{ open }} />
    </Freeze>
  );
};
export default Loop;
