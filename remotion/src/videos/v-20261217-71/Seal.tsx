// Seal: "प्लास्टिक की पट्टी मशीन में ही पैकेट बनती है, भरती है, सील होती है।"
// The pouch filling line. "पट्टी": the printed film unrolls off its reel; "मशीन": it folds round the forming tube; "पैकेट": the
// film below the tube swells into a pouch; "भरती": close, milk runs down the tube into it; "सील": the hot jaws clamp, the pouch
// drops into the crate and the next ones follow, the camera easing back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cap, PouchFiller } from "../../three/daylight/dairy";
import { Person } from "../../three/daylight/models";
import { camAt, HallWorld, k01, POUCH_WORD } from "./props";

const Seal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const strip = m.at("पट्टी", 4);
  const pack = m.at("पैकेट", 24);
  const fill = m.at("भराई", 40);
  const seal = m.at("सील", 56);
  const mach = m.at("मशीन", 72);
  const pose = camAt(f, [
    { at: 0, pos: [0.9, 3.45, 4.8], look: [0, 3.0, -0.6], fov: 40 },
    { at: pack, pos: [0.6, 2.9, 3.9], look: [0, 2.0, 0], fov: 40 },
    { at: fill, pos: [0.75, 1.75, 2.9], look: [0, 1.3, 0.2], fov: 36 },
    { at: seal, pos: [1.45, 2.35, 4.85], look: [0.1, 1.0, 0.5], fov: 40 },
    { at: mach, pos: [2.35, 3.0, 7.0], look: [0.1, 1.2, 0.4], fov: 44 },
  ], 18);
  // after the first seal a pouch drops every 16 frames
  const drops = f < seal ? [] : Array.from({ length: Math.min(6, 1 + Math.floor((f - seal) / 16)) }, (_, i) => f - seal - i * 16);
  const cycle = f < seal ? 0 : ((f - seal) % 16) / 16;
  const clamp = f < seal ? k01(f, seal - 6, 6) : Math.sin(Math.min(1, cycle * 3) * Math.PI);
  return (
    <HallWorld f={f} pose={pose} focus={f < fill ? [0, 2.4, 0] : [0, 1.2, 0.2]}>
      <PouchFiller f={f} roll={f * 0.08 * k01(f, strip, 6)} fill={k01(f, pack, 12) * 0.5 + k01(f, fill, 14) * 0.5} clamp={clamp} drops={drops} word={POUCH_WORD} crate={0} hit={pack} />
      <Person feet={[1.6, 0, 1.2]} yaw={Math.PI * 0.85} shirt="#f4f6f7" hands={[[1.2, 1.0, 1.25], [1.35, 0.95, 1.5]]} />
      <Cap at={[1.6, 1.72, 1.2]} />
    </HallWorld>
  );
};
export default Seal;
