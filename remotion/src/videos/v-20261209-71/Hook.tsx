// Hook: "कश्मीर की बर्फ़ में, ये वंदे भारत जमती क्यों नहीं?"
// Frame 0 (wide): the Vande Bharat rushes at the camera down the snowy valley, snow falling; "बर्फ़": low by the
// rails as the nose throws powder snow off the track; "वंदे": beside the nose racing past an iced signal post;
// "जमती": close on the clear windscreen while the post beside it ices over; "नहीं": it runs on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { IceSignal, SnowSpray } from "../../three/daylight/kashmir";
import { Cam, FIRST, HOOK_X, k01, ride, V, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const snow = m.at("बर्फ़", 22);
  const vande = m.at("वंदे", 40);
  const freeze = m.at("जमती", 62);
  const no = m.at("नहीं", 84);
  const head = HOOK_X + V * f;
  const z = VBX.vbZ;
  const pose = ride(f, [
    FIRST,
    { at: snow, pos: [16, 1.1, 5.2], look: [-2, 1.2, z], fov: 42 },
    { at: vande, pos: [6.5, 2.6, 4.6], look: [-3, 2.6, z], fov: 42 },
    { at: freeze, pos: [3.2, 3.4, 3.0], look: [-2.4, 3.5, z], fov: 40 },
    { at: no, pos: [8, 3.6, 6.5], look: [-8, 2.8, z], fov: 42 },
  ], head, 16);
  // the signal post stands where the nose is when "जमती" is said, just off the line
  const sx = HOOK_X + V * freeze + 1.5;
  const nose: [number, number, number] = [head - 0.2, 0.5, z];
  return (
    <World f={f} look={pose.look} cam={pose.pos}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={head} n={6} t={f} />
      <Punch f={f} hit={freeze} at={[sx, 0, z + 2.9]} amt={0.06}><IceSignal at={[sx, 0, z + 2.9]} ice={0.35 + 0.65 * k01(f, freeze - 6, 26)} /></Punch>
      <SnowSpray from={nose} dir={[1.2, 0.8, 0.9]} t={f} on={[0, 400]} spread={0.5} speed={0.22} size={0.06} seed="nose" />
      <SnowSpray from={[head + 0.5, 0.4, z + 1]} dir={[0.6, 1.1, 1.2]} t={f} at={snow} n={70} spread={0.7} speed={0.28} size={0.09} seed="burst" />
    </World>
  );
};
export default Hook;
