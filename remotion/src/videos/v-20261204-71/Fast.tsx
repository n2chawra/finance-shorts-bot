// Fast: "इसलिए नई वंदे भारत, लगभग {fact2} सेकंड में सौ की रफ़्तार पकड़ती है।"
// Inside the cab behind the driver as he pushes the power lever; "नई": the track and masts rush at the
// windscreen faster; "लगभग": the speed dial sweeps up; "सेकंड": close on the desk screen with the seconds;
// "पकड़ती": cut outside, the train flashes past the camera at speed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cab, CAB_SCREEN, CAB_SCREEN_Z, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { Cam, camAt, k01, ride, travel, World } from "./props";

type Params = { fig?: { secs?: string } };

const X0 = 90;

const Fast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const secs = (p.beat.params as Params).fig?.secs ?? "";
  const so = m.at("इसलिए", 4);
  const now = m.at("नई", 14);
  const about = m.at("लगभग", 40);
  const second = m.at("सेकंड", 62);
  const catches = m.at("पकड़ती", 100);
  const head = X0 + travel(f, 0, 0.006, 1.1, 0.25);
  const inside = f < catches;
  const z = VBX.vbZ;
  const cab = ride(f, [
    { at: 0, pos: [-5.2, 3.35, z + 0.55], look: [12, 2.6, z], fov: 58 },
    { at: so, pos: [-5.0, 3.25, z + 0.45], look: [12, 2.4, z - 0.3], fov: 58 },
    { at: about, pos: [-5.0, 3.3, z - 0.1], look: [CAB_SCREEN.dx + 1, CAB_SCREEN.dy - 0.2, z - 0.15], fov: 58 },
    { at: second, pos: [CAB_SCREEN.dx - 1.5, CAB_SCREEN.dy + 0.35, z + CAB_SCREEN_Z], look: [CAB_SCREEN.dx, CAB_SCREEN.dy, z + CAB_SCREEN_Z], fov: 58 },
  ], head, 14);
  // outside: a fixed spot beside the line ahead of where the nose is on "पकड़ती"
  const at = X0 + travel(catches, 0, 0.006, 1.1, 0.25);
  const out = camAt(f, [
    { at: catches, pos: [at + 36, 2.2, 9], look: [at + 10, 2.4, z], fov: 42 },
    { at: catches + 14, pos: [at + 34, 2.4, 9.5], look: [at + 30, 2.4, z], fov: 42 },
  ], 14);
  const pose = inside ? cab : out;
  return (
    <World f={f} look={pose.look} station={false}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={head} n={8} t={f} noFrontBody={inside} />
      {inside && (
        <Cab head={head} speed={0.15 + 0.6 * k01(f, about, 40)} lever={k01(f, so, 14)} screen={k01(f, second - 4, 10)} label="TIME TO HUNDRED" text={`${secs} SEC`} />
      )}
    </World>
  );
};
export default Fast;
