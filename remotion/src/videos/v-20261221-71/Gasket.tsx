// Gasket: "इसलिए हर जोड़ में रबर की पट्टी, कसकर दबी हुई।"
// The joint from above, opened out like an exploded drawing, the water beads still crowding from the clay; "रबर": the
// black ribbed rubber strip along each edge lights orange; "पट्टी": the camera turns down to its ribbed side;
// "कसकर": the two segments clamp together, the bolts drive in, the strips squash flat and the beads are stopped
// short of the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { JointBlocks } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, Under } from "./props";

const Gasket: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const isliye = m.at("इसलिए", 9);
  const rabar = m.at("रबर", 34);
  const patti = m.at("पट्टी", 45);
  const kaskar = m.at("कसकर", 56);
  const pose = camAt(f, [
    { at: 0, pos: [0.45, 2.35, 1.1], look: [0, 1.0, -0.5], fov: 42 },
    { at: isliye, pos: [0.5, 2.45, 1.25], look: [0, 0.95, -0.45], fov: 42 },
    { at: patti, pos: [0.95, 1.85, 1.25], look: [0, 0.85, -0.3], fov: 42 },
  ], 22);
  // the exploded drawing opens on "इसलिए", then clamps on "कसकर" (anticipation: a hair wider first)
  const open = 0.16 + 0.22 * k01(f, isliye, 16);
  const clamp = k01(f, kaskar + 2, 10);
  const gap = open + 0.03 * k01(f, kaskar - 4, 6) * (1 - clamp) - (open - 0.025) * clamp;
  return (
    <Under f={f} look={pose.look}>
      <Cam pose={pose} />
      <pointLight position={[0.6, 2.8, 1.8]} intensity={16} distance={12} color="#ffe6c0" />
      <Punch f={f} hit={kaskar + 12} at={[0, 0, -0.15]} amt={0.04}>
        <JointBlocks f={f} gap={gap} swell={0} bolt={k01(f, kaskar + 6, 12)} wet={1} through={0.3} beadScale={2.2} beadColor="#3fb2ff" clayAlpha={0.55}
          litGasket={k01(f, rabar, 8) * (1 - 0.5 * k01(f, kaskar + 20, 12))} />
      </Punch>
    </Under>
  );
};
export default Gasket;
