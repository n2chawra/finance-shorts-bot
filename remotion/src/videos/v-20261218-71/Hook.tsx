// Hook: "ब्रह्मोस में पंखा ही नहीं, फिर हवा कैसे खींचता है?"
// Frame 0: the destroyer's foredeck, BrahMos half out of its launch cell on the booster's fire, white exhaust billowing
// over the deck and the bridge behind. "ब्रह्मोस": it surges up and the camera rides with it. "पंखा": close beside the
// nose, the near half of the skin peels open round the body: a hollow tube, and a dashed outline where a jet's fan
// would sit blinks and is gone. "हवा": cyan air pours in round the cone. "खींचता": the camera eases back as the air
// streams down the empty duct of the climbing missile.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirStreaks, BM, BrahMos, Glow, Plume } from "../../three/daylight/brahmos";
import type { V3 } from "../../three/daylight/stage";
import { add, aim, CELL, follow, k01, missileAt, SeaWorld } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const go = m.at("ब्रह्मोस", 12);
  const fan = m.at("पंखा", 34);
  const air = m.at("हवा", 72);
  const pull = m.at("खींचता", 90);
  // metres up the path (the booster nozzle): it starts half out of the cell, then accelerates on its name
  const sOf = (g: number) => -1.2 + 0.05 * g + 0.0011 * Math.max(0, g - go) ** 2;
  const mi = missileAt(sOf(f));
  const axis = (d: number): V3 => [mi.at[0] + Math.cos(mi.ang) * d, mi.at[1] + Math.sin(mi.ang) * d, mi.at[2]];
  const nozzle = (g: number): V3 | null => {
    const q = missileAt(sOf(g));
    return [q.at[0] + Math.cos(q.ang) * (BM.boost - 0.6), q.at[1] + Math.sin(q.ang) * (BM.boost - 0.6), q.at[2]];
  };
  const pose = follow(f, [
    { at: 0, pose: aim(axis(2.6), 15.5, [0.55, 0.22, 0.8], 42) },
    { at: fan, pose: aim(axis(5.4), 4.6, [0.45, 0.05, 0.9], 38) },
    { at: pull, pose: aim(axis(4.0), 8.0, [0.5, 0.12, 0.86], 40) },
  ], 26);
  const open = k01(f, fan + 2, 16);
  const ghostFan = k01(f, fan + 12, 6) * (1 - k01(f, fan + 30, 10)) * (0.7 + 0.3 * Math.sin(f * 1.1));
  const flow = k01(f, air, 10);
  return (
    <SeaWorld f={f} pose={pose} focus={f >= fan && f < pull ? axis(5.6) : null}>
      <group position={mi.at} rotation-z={mi.ang}>
        <BrahMos t={f} open={open} boostFlame={1} boostBurn={0.3} air={0.2 + 1.4 * flow} beads={flow} beadSize={1.9} fanGhost={ghostFan} hit={go} />
        <AirStreaks t={f} k={flow} n={70} />
      </group>
      {/* the booster's fire lighting the open cell as the missile clears it */}
      <Glow at={[CELL[0], CELL[1] + 0.5, CELL[2]]} s={5 * (1 - k01(f, go + 30, 30))} color="#ffb060" o={0.95} />
      <pointLight position={[CELL[0] + 0.6, CELL[1] + 1.2, CELL[2] + 0.6]} intensity={160 * (1 - k01(f, go + 30, 30))} distance={14} color="#ffae5a" />
      {/* the trail left in the air, and the billow that rolls out of the cell across the deck */}
      <Plume f={f} k={1} emit={nozzle} n={44} life={70} r0={0.7} grow={0.06} drift={[-0.01, 0.006, 0]} seed="hkt" />
      <Plume f={f} k={1 - 0.5 * k01(f, pull, 30)} emit={() => [CELL[0], CELL[1] + 0.6, CELL[2]]} n={30} life={90} r0={1.3} grow={0.09} drift={[-0.07, 0.016, 0.04]} seed="hkd" />
    </SeaWorld>
  );
};
export default Hook;
