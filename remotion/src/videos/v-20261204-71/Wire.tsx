// Wire: "ऊपर तार से बिजली आती है, और कई डिब्बों के पहिये साथ धकेलते हैं।"
// Cut to the open line: the see-through Vande Bharat pulls away between the fields (wide, three-quarter);
// "तार": up to the pantograph on the wire, a spark; "बिजली": blue current runs down into the train; "कई": it
// spreads along the floor and lights the motors of coach after coach; "धकेलते": the wheels all push and the
// train surges, the camera pulling wide.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { pantoCoaches, VandeBharat, VBX, vbCoachX } from "../../three/daylight/vandebharat";
import { Cam, k01, ride, travel, World } from "./props";

const X0 = 140;

const Wire: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const up = m.at("ऊपर", 4);
  const wire = m.at("तार", 16);
  const power = m.at("बिजली", 30);
  const many = m.at("कई", 56);
  const push = m.at("धकेलते", 86);
  const head = X0 + travel(f, 0, 0.002, 0.12, 0.08) + travel(f, push, 0.01, 0.35);
  const px = vbCoachX(0, pantoCoaches(8)[0]!); // the first pantograph, relative to the head
  const pw = 0.35 * k01(f, power, 20) + 0.65 * k01(f, many, 36);
  const pose = ride(f, [
    { at: 0, pos: [14, 10, 22], look: [-40, 2, VBX.vbZ], fov: 42 },
    { at: up, pos: [10, 9, 20], look: [-36, 2.4, VBX.vbZ], fov: 42 },
    { at: wire, pos: [px + 7, 7.2, 7], look: [px, 5.0, VBX.vbZ], fov: 42 },
    { at: power, pos: [px + 6, 4.6, 9], look: [px - 1, 2.6, VBX.vbZ], fov: 42 },
    { at: many, pos: [px + 4, 6.5, 18], look: [px - 30, 1.2, VBX.vbZ], fov: 42 },
    { at: push, pos: [16, 11, 30], look: [-50, 1.5, VBX.vbZ], fov: 42 },
  ], head, 18);
  return (
    <World f={f} look={pose.look} station={false}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={head} n={8} t={f} see={0.85} power={pw} spark={k01(f, wire, 4) * (1 - k01(f, wire + 14, 10))} />
    </World>
  );
};
export default Wire;
