// "Britain or America: who would you have sold it to? Remember, Russia once owned Alaska." North America and the
// strait: on "Britain" the British land flashes in its flag; on "America" the United States flashes in its flag; on
// "sold" a question sign swings over Alaska; on "Remember" the camera drifts west to the strait; on "Russia" Russia
// lights in its flag; on "Alaska" Alaska fills with the Russian flag again, the picture the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { PlantedFlag } from "../../flat/polar";
import { AK_MID, CHUKOTKA, On, PACIFIC, PMap, RU_FILL, SEA, UK_FILL, US_FILL, mixF, ChartGrain } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const br = m.at("britain", 2), am = m.at("america", 18), so = m.at("sold", 40), re = m.at("remember", 60), ru = m.at("russia", 74), ak = m.at("alaska", 90);
  const f = mixF({ center: [-128, 56], scale: 700 }, PACIFIC, m.lerp([re, ru + 4], [0, 1]));
  const back = m.lerp([ak, ak + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{
          Canada: { fill: UK_FILL, k: m.lerp([br, br + 10], [0.3, 1]), flag: m.t > br ? "United Kingdom" : undefined, lift: m.pulse(br + 6, 12) },
          "United States of America": { fill: US_FILL, k: m.lerp([am, am + 10], [0.3, 1]), flag: m.t > am ? "United States of America" : undefined, lift: m.pulse(am + 6, 12) },
          Russia: { fill: RU_FILL, k: m.lerp([ru, ru + 10], [0, 1]), flag: m.t > ru ? "Russia" : undefined, trace: m.lerp([ru, ru + 20], [0, 1]) },
          Alaska: { fill: RU_FILL, k: back, flag: back > 0.3 ? "Russia" : undefined, trace: m.lerp([ak, ak + 20], [0, 1]) },
        }}>
          <PlantedFlag at={CHUKOTKA} name="Russia" k={m.pop(ru)} s={1.4} t={m.t} />
          <MapLabel at={[174, 69.5]} text="RUSSIA" size={60} k={m.pop(ru)} hit={ak} />
          <On at={AK_MID} draw={(x, y) => <Sign x={x} y={y + 150} text="?" w={140} h={130} size={96} color="#f6e2a8" k={m.pop(so)} hit={so + 10} out={re} />} />
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default Loop;
