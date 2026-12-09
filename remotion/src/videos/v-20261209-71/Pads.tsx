// Pads: "तो टंकी के नीचे हीटिंग पैड, और पाइपों पर गरम तार लिपटे हैं।"
// The same frozen tank: "टंकी": the split pipe is whole again, the camera slides along the tank; "नीचे": a heating
// pad slides in under it; "पैड": it glows and the ice melts back to water from the bottom up; "पाइपों": a heating
// wire winds round the pipe; "लिपटे": it glows, the pipe's ice melts and water flows again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { VandeBharat } from "../../three/daylight/vandebharat";
import { TANK, TankRig } from "../../three/daylight/kashmir";
import { Cam, camAt, k01, World } from "./props";
import { SPLIT_X, TX, TY, TZ, YARD_HEAD } from "./Water";

const Pads: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tank = m.at("टंकी", 6);
  const under = m.at("नीचे", 20);
  const pad = m.at("पैड", 34);
  const pipes = m.at("पाइपों", 56);
  const wound = m.at("लिपटे", 80);
  const z = TZ;
  const pose = camAt(f, [
    { at: 0, pos: [SPLIT_X + 0.8, 0.85, z + 1.15], look: [SPLIT_X - 0.05, TY + TANK.pipeY + 0.05, z], fov: 42 },
    { at: tank, pos: [TX + 2.4, 1.05, z + 2.3], look: [TX, 0.5, z], fov: 42 },
    { at: pad, pos: [TX + 1.6, 0.7, z + 1.9], look: [TX - 0.2, 0.35, z], fov: 42 },
    { at: pipes, pos: [SPLIT_X + 1.1, 0.95, z + 1.6], look: [SPLIT_X - 0.7, TY + TANK.pipeY, z], fov: 42 },
    { at: wound, pos: [TX + 3.2, 1.35, z + 3.0], look: [TX + 0.8, 0.5, z], fov: 42 },
  ], 16);
  const melt = k01(f, pad, 40);
  const pipeMelt = k01(f, wound, 26);
  return (
    <World f={f} look={pose.look} cam={pose.pos} flakes={600}>
      <Cam pose={pose} />
      <VandeBharat head={YARD_HEAD} n={3} t={f} see={0.85} />
      <Punch f={f} hit={pad} at={[TX, TY, z]} amt={0.05}>
      <group position={[TX, TY, z]}>
        <TankRig
          t={f}
          freeze={1 - melt}
          pipeFreeze={1 - pipeMelt}
          swell={1 - k01(f, 0, tank + 6)}
          split={1 - k01(f, 0, tank + 2)}
          pad={k01(f, under, 16)}
          padHeat={k01(f, pad - 4, 12)}
          wrap={k01(f, pipes, 26)}
          wireHeat={k01(f, wound - 4, 12)}
          flow={k01(f, wound + 12, 16)}
        />
      </group>
      </Punch>
    </World>
  );
};
export default Pads;
