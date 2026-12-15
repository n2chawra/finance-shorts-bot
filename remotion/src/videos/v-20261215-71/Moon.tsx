// Moon: "पर ये पानी ऊपर चढ़ाता कौन है?"
// Beside the dargah with the path under water: "पानी": the sea swells up round the rock; "चढ़ाता": blue arrows rise out of
// the sea; "ऊपर": the camera tilts up past the minaret; "चाँद": the pale Moon comes into frame and brightens; "खींचता": long
// arrows stretch from the water up toward it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ForceArrows } from "../../three/Studied4";
import type { V3 } from "../../three/daylight/stage";
import { HA, MOON_AT, SeaSet, camFlow, k01 } from "./props";

const Moon: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const water = m.at("पानी", 6);
  const up = m.at("ऊपर", 20);
  const lift = m.at("चढ़ाता", 34);
  const moon = m.at("कौन", 50);
  const pull = moon + 10;
  const level = 0.95 + 0.3 * k01(f, water, 26);
  // one spot on the water facing the dargah: close (long lens) on the rock as the sea swells round it, then on "ऊपर" the
  // camera tilts up and opens out until the Moon stands at the top of the frame over the dargah at the bottom
  const pose = camFlow(f, [
    { at: 0, pos: [335, 4, 85], look: [518, 9, -8], fov: 26 },
    { at: up, pos: [335, 4, 85], look: [500, 61, -33], fov: 50, glide: 26 },
  ], 24, 0.08);
  const toMoon = (x: number, z: number, y: number): V3 => [MOON_AT[0] - x, MOON_AT[1] - y, MOON_AT[2] - z];
  const seaAt: [number, number][] = [[468, 14], [476, -16], [458, -4], [486, 22]];
  const rise = seaAt.map(([x, z], i) => ({ from: [x, level + 0.3, z] as V3, dir: [0, 1, 0] as V3, len: 9, color: "#4ab0ff", delay: i * 3 }));
  const long = seaAt.slice(0, 3).map(([x, z], i) => ({ from: [x, level + 9, z] as V3, dir: toMoon(x, z, level + 9), len: 92, color: "#7cc8ff", delay: i * 4 }));
  return (
    <SeaSet f={f} pose={pose} level={level} wet={1} at={[480, 0, 0]} moonGlow={k01(f, moon, 14)} moonR={11} clear={[490, -30, 90]} chop={1.2} hit={water} moonHit={moon}>
      <ForceArrows forces={rise} at={lift} width={0.9} onTop={false} f={f} />
      <ForceArrows forces={long} at={pull} width={1.3} onTop={false} grow={18} f={f} />
    </SeaSet>
  );
};
export default Moon;
