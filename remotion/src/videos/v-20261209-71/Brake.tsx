// Brake: "और ब्रेक? वो हवा से चलते हैं, नमी जमी तो अटक जाएँगे।"
// Cut low beside a bogie of the slowly rolling train: "ब्रेक": the cylinder pushes the pads onto the wheel's disc
// and lets go; "हवा": air runs through the see-through pipe into the cylinder; "नमी": close on the pipe, water drops
// ride in the air; "जमी": they freeze into a plug that glows red; "अटक": the pads no longer move, the wheel runs on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { AXLE_Y, VandeBharat, vbCoachX, VBX } from "../../three/daylight/vandebharat";
import { BRAKE, BrakeRig } from "../../three/daylight/kashmir";
import { Cam, camAt, k01, World } from "./props";

/** the brake's wheel: the rear axle of the front bogie of coach 1, its outer face */
export const BRAKE_HEAD = 380;
export const wheelX = (head: number) => vbCoachX(head, 1) + VBX.bogieAt - VBX.axleAt;
export const WZ = VBX.vbZ + VBX.gauge / 2;
export const brakeRoll = (f: number) => 0.035 * f;

const Brake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const brake = m.at("ब्रेक", 4);
  const air = m.at("हवा", 22);
  const wet = m.at("नमी", 44);
  const froze = m.at("जमी", 60);
  const stuck = m.at("अटक", 76);
  const roll = brakeRoll(f);
  const head = BRAKE_HEAD + roll;
  const wx = wheelX(head);
  const pz = WZ + 0.32;
  const keys = [
    { at: 0, pos: [wx + 1.5, 1.25, WZ + 1.7], look: [wx - 0.15, 0.95, WZ + 0.15], fov: 42 },
    { at: air, pos: [wx - 0.3, 1.45, WZ + 1.7], look: [wx - 1.3, AXLE_Y + BRAKE.pipeY, pz], fov: 42 },
    { at: wet, pos: [wx - 0.7, 1.25, pz + 1.1], look: [wx - 1.3, AXLE_Y + BRAKE.pipeY, pz], fov: 42 },
    { at: froze, pos: [wx - 0.75, 1.35, pz + 1.25], look: [wx - 1.15, AXLE_Y + BRAKE.pipeY, pz], fov: 42 },
    { at: stuck, pos: [wx + 0.9, 0.8, WZ + 1.3], look: [wx - 0.1, 0.95, WZ + 0.15], fov: 42 },
  ].map((k) => ({ ...k, pos: [k.pos[0]! - head, k.pos[1]!, k.pos[2]!] as [number, number, number], look: [k.look[0]! - head, k.look[1]!, k.look[2]!] as [number, number, number] }));
  const rel = camAt(f, keys, 16);
  const pose = { pos: [rel.pos[0] + head, rel.pos[1], rel.pos[2]] as [number, number, number], look: [rel.look[0] + head, rel.look[1], rel.look[2]] as [number, number, number], fov: rel.fov };
  // one good brake stroke on "ब्रेक"; after the plug, nothing
  const clamp = k01(f, brake, 8) * (1 - k01(f, brake + 18, 10));
  return (
    <World f={f} look={pose.look} cam={pose.pos} flakes={600}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={roll} n={3} t={f} see={0.9} />
      <Punch f={f} hit={froze} at={[wx, AXLE_Y, WZ]} amt={0.04}>
      <group position={[wx, AXLE_Y, WZ]}>
        <BrakeRig t={f} roll={roll} clamp={clamp} air={k01(f, air - 4, 10)} wet={k01(f, wet, 10)} plug={k01(f, froze, 18)} />
      </group>
      </Punch>
    </World>
  );
};
export default Brake;
