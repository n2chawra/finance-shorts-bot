// Brake: "और ब्रेक लगते ही यही मोटरें बिजली बनाकर, वापस तार में भेजती हैं।"
// The see-through Vande Bharat slows into the station (wide); "मोटरें": close on a bogie, the turning wheels
// now spin the motor; "बिजली": the motor glows orange; "वापस": orange current runs up from the motors along
// the train; "तार": it climbs the pantograph and runs away along the overhead wire.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { pantoCoaches, VandeBharat, VBX, vbCoachX } from "../../three/daylight/vandebharat";
import { Cam, k01, PLAT_HEAD, ride, World } from "./props";

const Brake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const brake = m.at("ब्रेक", 6);
  const motors = m.at("मोटरें", 26);
  const power = m.at("बिजली", 44);
  const back = m.at("वापस", 66);
  const wire = m.at("तार", 86);
  // slowing from 0.3 m a frame to a stop at the platform over the beat
  const T = Math.max(m.end, 60);
  const v0 = 0.3;
  const s = Math.min(f, T);
  const dist = v0 * s - (v0 / (2 * T)) * s * s;
  const head = PLAT_HEAD - (v0 * T) / 2 + dist;
  const bx = vbCoachX(0, 1) + VBX.bogieAt; // the second coach's front bogie, relative to the head
  const px = vbCoachX(0, pantoCoaches(8)[0]!);
  const regen = k01(f, power - 4, 12) * 0.3 + k01(f, back, 30) * 0.7;
  const pose = ride(f, [
    { at: 0, pos: [10, 7.5, 18], look: [-28, 2.0, VBX.vbZ], fov: 42 },
    { at: brake, pos: [8, 6.5, 16], look: [-30, 1.8, VBX.vbZ], fov: 42 },
    { at: motors, pos: [bx + 1.8, 1.1, 1.4], look: [bx, 0.75, VBX.vbZ], fov: 42 },
    { at: back, pos: [px + 8, 4.5, 11], look: [px - 4, 2.6, VBX.vbZ], fov: 42 },
    { at: wire, pos: [px + 4, 7.5, 10], look: [px - 16, 5.4, VBX.vbZ], fov: 42 },
  ], head, 18);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={head} n={8} t={f} see={0.85} regen={regen} open={{ coach: 1, k: k01(f, motors, 10) }} />
    </World>
  );
};
export default Brake;
