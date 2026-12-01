// Press: "दबाओ, तो ये छल्ला कसता है, और ज़ोर जमा करता है।"
// Frame 0 (medium): the finished pin upright on a brass stand, open; "दबाओ": a thumb presses its pointed arm down;
// "छल्ला" (extreme): the camera dives to the coil; "कसता": its turns wind tighter as the arm comes down; "ज़ोर": the
// arm quivers against the thumb; "जमा": the stand turns, the coil held wound.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt, k01 } from "../../three/daylight/rack";
import { COIL, StandStage } from "./props";

const Press: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dabao = m.at("दबाओ", 0);
  const challa = m.at("छल्ला", 20);
  const kasta = m.at("कसता", 35);
  const zor = m.at("ज़ोर", 55);
  const jama = m.at("जमा", 70);
  const thumb = k01(f, dabao - 6, 10);
  const down = k01(f, dabao + 2, 14) * 0.6 + k01(f, kasta, 16) * 0.4;
  const quiver = f > zor ? 0.05 * Math.sin((f - zor) * 1.3) * Math.max(0, 1 - (f - zor) / 30) : 0;
  const open = 0.55 * (1 - Math.min(1, down * 1.6));
  const press = Math.max(0, down * 1.6 - 0.6) + quiver;
  const pose = camAt(f, [
    { at: 0, pos: [4.6, 9, 30], look: [4.6, 4.2, 0], fov: 36 },
    { at: challa, pos: [1.6, 6.2, 9.5], look: [1.2, 4.6, 0], fov: 36 },
    { at: zor, pos: [2.4, 6.8, 12], look: [1.8, 4.8, 0], fov: 36 },
    { at: jama, pos: [3.2, 6.8, 13], look: [2.2, 4.6, 0], fov: 36 },
  ], 18);
  return (
    <Freeze frame={f}>
      <StandStage f={f} pose={pose} open={open} press={press} thumb={thumb} yaw={0.15 * k01(f, jama, 30)} />
    </Freeze>
  );
};
export default Press;
