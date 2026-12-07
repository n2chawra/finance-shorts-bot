// Fan: "पर पत्ते हल्के हैं, ऊपर का बड़ा पंखा उन्हें बाहर उड़ा देता है।"
// In the falling mix the leaves flutter while the pieces drop straight ("पत्ते"); "हल्के": pale air streaks rise
// through the chamber; "ऊपर": the camera rises to the hood; "पंखा": close as the big fan spins fast; "उड़ा": wide,
// the leaves are sucked up and blown out over the field.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Harvester, HV } from "../../three/daylight/harvester";
import { Cam, k01, ride, V, World, X0 } from "./props";

const Fan: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const leaves = m.at("पत्ते", 4);
  const light = m.at("हल्के", 20);
  const up = m.at("ऊपर", 40);
  const fan = m.at("पंखा", 58);
  const blow = m.at("उड़ा", 84);
  const hx = X0 + 38 + V * 0.4 * f;
  const pose = ride(f, [
    { at: 0, pos: [-0.6, 1.5, 4.0], look: [-0.85, 1.3, 0], fov: 44 },
    { at: leaves, pos: [-0.7, 1.45, 3.6], look: [-0.85, 1.25, 0], fov: 44 },
    { at: up, pos: [0.4, 3.8, 5.8], look: [HV.hoodX, 2.8, 0], fov: 44 },
    { at: fan, pos: [-0.2, 4.2, 3.9], look: [HV.hoodX, 2.9, 0], fov: 42 },
    { at: blow, pos: [4, 6.5, 12.5], look: [-2.5, 3.0, 0], fov: 44 },
  ], hx, 14);
  return (
    <World f={f} look={pose.look} cutAt={hx + HV.cutX + 0.6}>
      <Cam pose={pose} />
      <Harvester
        x={hx} run={f + 1500} t={f} hit={fan} see={1 - 0.6 * k01(f, blow, 14)} mix={1} lift={k01(f, light, 22)} feed={0.85} stalkIn
        fanFast={k01(f, fan, 10)} blow={k01(f, blow - 6, 12)}
      />
    </World>
  );
};
export default Fan;
