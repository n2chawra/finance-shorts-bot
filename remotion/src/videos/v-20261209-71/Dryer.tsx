// Dryer: "इसलिए गरम एयर ड्रायर, हवा की नमी पहले ही सुखा देता है।"
// The same air line: "इसलिए": the camera slides back to the canister and the plug melts; "गरम": its heater glows;
// "एयर": the case turns see-through, wet air coming in; "नमी": the drops drip out of its drain; "सुखा": only dry air
// goes on and the pads grip the disc, the wheel slowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { AXLE_Y, VandeBharat } from "../../three/daylight/vandebharat";
import { BRAKE, BrakeRig } from "../../three/daylight/kashmir";
import { Cam, camAt, k01, World } from "./props";
import { BRAKE_HEAD, brakeRoll, wheelX, WZ } from "./Brake";

const Dryer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("इसलिए", 4);
  const warm = m.at("गरम", 18);
  const airW = m.at("एयर", 30);
  const wet = m.at("नमी", 48);
  const dry = m.at("सुखा", 72);
  // carries on rolling from the brake beat, then slows to a stop once the brake grips
  const f0 = 100;
  const stopT = Math.max(0, f - dry);
  const tau = Math.min(stopT, 40);
  const roll = brakeRoll(f0 + Math.min(f, dry)) + 0.035 * (tau - (tau * tau) / 80);
  const head = BRAKE_HEAD + roll;
  const wx = wheelX(head);
  const dx = wx + BRAKE.dryerX;
  const keys = [
    { at: 0, pos: [wx - 0.75, 1.35, WZ + 1.57], look: [wx - 1.15, AXLE_Y + BRAKE.pipeY, WZ + 0.32], fov: 42 },
    { at: so, pos: [dx + 1.0, 1.2, WZ + 2.0], look: [dx, 0.85, WZ + 0.1], fov: 42 },
    { at: airW, pos: [dx + 0.6, 1.0, WZ + 1.3], look: [dx, 0.8, WZ + 0.1], fov: 42 },
    { at: dry, pos: [wx - 1.2, 1.6, WZ + 1.6], look: [wx - 0.1, 0.9, WZ + 0.15], fov: 42 },
  ].map((k) => ({ ...k, pos: [k.pos[0]! - head, k.pos[1]!, k.pos[2]!] as [number, number, number], look: [k.look[0]! - head, k.look[1]!, k.look[2]!] as [number, number, number] }));
  const rel = camAt(f, keys, 16);
  const pose = { pos: [rel.pos[0] + head, rel.pos[1], rel.pos[2]] as [number, number, number], look: [rel.look[0] + head, rel.look[1], rel.look[2]] as [number, number, number], fov: rel.fov };
  return (
    <World f={f} look={pose.look} cam={pose.pos} flakes={600}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={roll} n={3} t={f} see={0.9} />
      <Punch f={f} hit={dry} at={[wx, AXLE_Y, WZ]} amt={0.04}>
      <group position={[wx, AXLE_Y, WZ]}>
        <BrakeRig
          t={f}
          roll={roll}
          clamp={k01(f, dry, 10)}
          air={1}
          wet={1}
          plug={1 - k01(f, so, 24)}
          dryHeat={k01(f, warm - 2, 12)}
          open={k01(f, airW, 10)}
          drip={k01(f, wet, 10)}
          dryOnly={k01(f, wet + 10, 8)}
        />
      </group>
      </Punch>
    </World>
  );
};
export default Dryer;
