// Hook: "Russia once owned Alaska, all of it, so why did it sell?" Frame 0: the North Pacific across the date line,
// Russia and Alaska both already in the Russian flag, the strait between them. On "Russia" Russia's border traces; on
// "Alaska" Alaska's traces; on "all" the flag on Alaska pulses; on "sell" a SOLD sign drops onto Alaska and the camera
// pushes in on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { PlantedFlag } from "../../flat/polar";
import { AK_MID, ALASKA_F, CHUKOTKA, On, PACIFIC, PMap, RU_FILL, SEA, mixF, ChartGrain } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ru = m.at("russia", 2), ak = m.at("alaska", 18), al = m.at("sell", 60) - 20, se = m.at("sell", 60);
  const f = mixF(PACIFIC, ALASKA_F, m.lerp([se - 4, m.end], [0, 0.7]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <PMap f={f} colors={{
          Russia: { fill: RU_FILL, k: 1, trace: m.lerp([ru, ru + 26], [0, 1]), flag: "Russia" },
          Alaska: { fill: RU_FILL, k: 1, lift: 0.4 + 0.6 * m.pulse(al + 6, 12), trace: m.lerp([ak, ak + 26], [0, 1]), flag: "Russia" },
        }}>
          <MapLabel at={[174, 69.5]} text="RUSSIA" size={60} k={m.pop(ru)} hit={ru + 10} />
          <PlantedFlag at={CHUKOTKA} name="Russia" k={1} s={1.4} t={m.t} />
          <MapLabel at={[-160, 67]} text="ALASKA" size={60} k={m.pop(ak)} hit={al} />
          <On at={AK_MID} draw={(x, y) => <Sign x={x + 40} y={y + 160} text="SOLD" w={240} h={110} size={64} color="#f6e2a8" k={m.pop(se)} hit={se + 8} />} />
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default Hook;
