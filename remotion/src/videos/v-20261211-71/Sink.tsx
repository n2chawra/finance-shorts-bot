// Sink: "ये हवा से भारी है, तो चुपचाप फ़र्श पर जमा होती है।"
// "भारी": in the x-ray tint the blue gas bends down off the regulator and slides down the cylinder; "चुपचाप": it
// spills onto the floor tiles in a thin layer; "फ़र्श": the camera pulls back as the layer spreads across the floor
// toward the doorway; "जमा": it thickens up the cabinet bottoms while the air above stays clear.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { GasPool, K, Leak } from "../../three/daylight/lpg";
import { Cam, camAt, k01, LEAK, REG_CLOSE, Room } from "./props";

const Sink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heavy = m.at("भारी", 6);
  const quiet = m.at("चुपचाप", 30);
  const floor = m.at("फ़र्श", 56);
  const pile = m.at("जमा", 80);
  const spread = k01(f, quiet, 16) * 0.35 + k01(f, floor, 30) * 1.1 + k01(f, pile, 30) * 0.3;
  const h = 0.02 + 0.05 * k01(f, floor, 30) + 0.14 * k01(f, pile, 30);
  const pose = camAt(f, [
    { at: 0, ...REG_CLOSE },
    { at: heavy, pos: [0.1, 0.55, 0.2], look: [-0.5, 0.35, -0.8], fov: 44 },
    { at: floor, pos: [1.6, 1.4, 2.0], look: [0.1, 0.1, -0.4], fov: 50 },
    { at: pile, pos: [1.3, 0.75, 1.3], look: [-0.1, 0.15, -0.6], fov: 46 },
  ], 20);
  return (
    <Room f={f} look={pose.look} tint={1}>
      <Cam pose={pose} />
      <Leak from={LEAK} t={f + 200} dir={[1, 0.0, 0.7]} fall={0.4 + 0.6 * k01(f, heavy, 14)} xray={1} rate={1.2} />
      <Punch f={f} hit={pile} at={[K.cyl[0] + 0.35, 0, K.cyl[2] + 0.5]} amt={0.08}><GasPool at={[K.cyl[0] + 0.35, 0, K.cyl[2] + 0.5]} r={0.12 + spread} h={h} t={f} /></Punch>
    </Room>
  );
};
export default Sink;
