// Motor: "पहियों के पास लगी बिजली की मोटर, गियर से धुरा घुमाती है।"
// Close side-on on the bogie; "पहियों": the near frame and wheel turn to glass; "बिजली": blue current runs down
// the cable into the motor; "मोटर": its rotor spins; "गियर": extreme on the small gear turning the big one on
// the axle; "घुमाती": the camera eases out as the wheels turn and the coach rolls.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MOTOR_DX, VandeBharat, VBX, AXLE_Y, GEAR } from "../../three/daylight/vandebharat";
import { Cam, k01, PLAT_HEAD, ride, travel, World } from "./props";
import { BOGIE_X } from "./Hide";

const Motor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wheels = m.at("पहियों", 4);
  const power = m.at("बिजली", 26);
  const motor = m.at("मोटर", 44);
  const gear = m.at("गियर", 64);
  const turn = m.at("घुमाती", 90);
  // the motor turns from its word; the train starts rolling slowly and gathers a little speed
  const roll = travel(f, motor, 0.0016, 0.08);
  const head = PLAT_HEAD + roll;
  const off = head - PLAT_HEAD;
  const ax = BOGIE_X + VBX.axleAt; // the front axle of the bogie
  const mx = ax - MOTOR_DX;
  const gz = VBX.vbZ + GEAR.z;
  const pose = ride(f, [
    { at: 0, pos: [BOGIE_X + 1.2, 1.25, 2.6], look: [BOGIE_X, 0.85, VBX.vbZ], fov: 42 },
    { at: wheels, pos: [ax - 0.3, 1.0, 1.9], look: [ax - 0.3, AXLE_Y, gz], fov: 42 },
    { at: power, pos: [mx + 0.2, 1.25, 1.2], look: [mx, AXLE_Y + 0.1, gz - 0.3], fov: 42 },
    { at: gear, pos: [ax - 0.25, 0.85, -0.2], look: [ax - 0.25, AXLE_Y, gz], fov: 42 },
    { at: turn, pos: [BOGIE_X + 0.5, 1.4, 3.8], look: [BOGIE_X, 0.8, VBX.vbZ], fov: 42 },
  ], off, 16);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={roll} n={8} t={f} see={1} power={k01(f, power, 16)} open={{ coach: 1, k: k01(f, wheels - 2, 12) }} />
    </World>
  );
};
export default Motor;
