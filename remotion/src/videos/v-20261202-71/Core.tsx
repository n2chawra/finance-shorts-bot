// Core: "फिर बीच वाली टंकी भी ख़ाली होकर, नीचे गिर जाती है।"
// Frame 0 (medium): the core stage burning over the Earth's curve; "बीच": the nose cover splits in two and its halves
// fall away, baring the satellite; "टंकी": the core's engines cut off; "ख़ाली" (close): the joint under the top stage
// flashes; "गिर" (wide): the empty core drops toward the Earth and the top stage lights its blue flame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CoreStack, JointFlash, RKT } from "../../three/daylight/rocket";
import { Cam, camAt, look, k01, Space } from "./props";

const Core: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mid = m.at("बीच", 8);
  const tank = m.at("टंकी", 28);
  const empty = m.at("ख़ाली", 50);
  const fall = m.at("गिर", 72);
  const fair = 1.2 * k01(f, mid - 4, 16) + Math.max(0, f - mid - 12) * 0.04;
  const core = 1 - k01(f, tank, 8);
  const flash = k01(f, empty - 2, 10);
  const off = f >= fall ? f - fall : -1;
  const cryo = k01(f, fall + 4, 10);
  const pose = look(camAt(f, [
    { at: 0, pos: [30, 30, 40], look: [0, 26, 0], fov: 42 },
    { at: mid, pos: [26, 40, 34], look: [0, 34, 0], fov: 42 },
    { at: tank, pos: [22, 6, 30], look: [0, 6, 0], fov: 42 },
    { at: empty, pos: [8, 22, 10], look: [0, RKT.coreTop, 0], fov: 44 },
    { at: fall, pos: [34, 14, 50], look: [0, 12, 0], fov: 44 },
  ], 16), f);
  return (
    <Space f={f}>
      <Cam pose={pose} />
      <CoreStack f={f} core={core} cryo={cryo} fair={fair} coreOff={off} />
      <JointFlash at={[RKT.coreR + 0.1, RKT.coreTop, 0]} k={flash} />
      <JointFlash at={[-RKT.coreR - 0.1, RKT.coreTop, 0]} k={flash} />
    </Space>
  );
};
export default Core;
