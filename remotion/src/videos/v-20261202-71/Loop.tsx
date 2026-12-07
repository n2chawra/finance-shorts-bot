// Loop: "बाक़ी सारा वज़न, रास्ते में ही छोड़ना पड़ता है, इसलिए…"
// Frame 0 (wide): back high over the Bay of Bengal, the full rocket climbs past on its booster and core flames;
// "वज़न": the camera falls in beside it; "रास्ते" (medium): the smoke trail stretching back toward the coast;
// "छोड़ना": the booster flames start to flicker as the camera settles on the hook's first view.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Rocket } from "../../three/daylight/rocket";
import { Cam, camAt, Climb, down, drift, HOOK0, k01 } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wt = m.at("वज़न", 14);
  const road = m.at("रास्ते", 34);
  const leave = m.at("छोड़ना", 56);
  const boost = 1 - 0.45 * k01(f, leave, 30);
  const pass = 30 * (1 - k01(f, 0, wt + 10));
  const pose = camAt(f, [
    { at: 0, pos: [50, 6, 70], look: [0, 4, 0], fov: 42 },
    { at: wt, pos: [34, 4, 44], look: [0, 12, 0], fov: 41 },
    { at: road, pos: [30, 22, 40], look: [0, -30, 0], fov: 42 },
    { ...HOOK0, at: leave },
  ], 20);
  const end = Math.max(leave + 21, m.end);
  const settle = f >= end - 1 ? down(pose) : drift(down(pose), Math.max(0, f - leave) * 0.2);
  return (
    <Climb f={f} dark={0.55} seaY={-300} clouds={-60} smoke={0.5}>
      <Cam pose={settle} />
      <group position={[0, -pass, 0]}>
        <Rocket f={f} boost={boost * (0.8 + 0.2 * Math.sin(f * 2.1))} core={1} />
      </group>
    </Climb>
  );
};
export default Loop;
