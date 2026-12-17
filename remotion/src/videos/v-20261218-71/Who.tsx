// Who: "अब असली इंजन की बारी, पर हवा को दबाएगा कौन?"
// The missile flies on alone, booster gone, whole on a diagonal over the sea. "असली": the near half of its skin peels
// open: inside, the real engine, the air duct, the gold fuel ring, the chamber, the nozzle, all empty and still. "हवा":
// cyan air pours in round the nose cone. "दबाएगा": the camera pushes in on the duct where a jet's fan would sit: a red
// dashed fan blinks there and fades, nothing to squeeze the air.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirStreaks, BrahMos } from "../../three/daylight/brahmos";
import { aim, follow, k01, SkyWorld } from "./props";

const Who: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const real = m.at("असली", 14);
  const air = m.at("हवा", 50);
  const sq = m.at("दबाएगा", 61);
  const pose = follow(f, [
    { at: 0, pose: aim([3.3, 0, 0], 12.5, [0.72, 0.6, 0.36], 40) },
    { at: sq - 4, pose: aim([5.2, 0, 0], 4.6, [0.62, 0.5, 0.6], 38) },
  ], 26);
  const open = k01(f, real, 16);
  const flow = k01(f, air, 10);
  const fan = k01(f, sq + 4, 6) * (1 - k01(f, sq + 26, 6)) * (0.7 + 0.3 * Math.abs(Math.sin(f * 0.9)));
  return (
    <SkyWorld f={f} pose={pose} focus={f >= sq - 4 ? [5.3, 0, 0] : null}>
      <BrahMos t={f} booster={false} open={open} air={0.15 + 1.2 * flow} beads={flow} beadSize={1.8} fanGhost={fan} hit={real} />
      <AirStreaks t={f} k={flow} n={70} />
    </SkyWorld>
  );
};
export default Who;
