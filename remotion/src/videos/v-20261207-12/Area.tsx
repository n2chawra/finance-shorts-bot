// "Canada alone would bring {fact1} of land and lakes." The hook's picture pushed in on Canada in the union's blue:
// on "alone" Canada rises off the map as the camera closes; on "bring" an area counter drops onto it and rolls; on
// "land" it lands on the area; on "lakes" Canada's lakes glint and the counter punches. The source line shows here.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, Ticker, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { PlantedFlag } from "../../flat/polar";
import { AMap, ATLANTIC, CANADA, EU_BLUE, On, StarRing, camMix, euColors } from "./props";

type Params = { fig?: { area?: string } };

const Area: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const al = m.at("alone", 4), br = m.at("bring", 12), la = m.at("land", 80), lk = m.at("lakes", 95);
  const cam = camMix({ center: [-50, 57], scale: 980 }, CANADA, m.lerp([0, br + 10], [0, 1]));
  const glint = m.pulse(lk, 16);
  return (
    <>
      <Stage p={p} bg="#4f8fa6" vignette={0.35}>
        <View zoom={1.02 + m.wave(90, 0.01)}>
          <AMap cam={cam} colors={{ ...euColors(() => 1), Canada: { fill: EU_BLUE, k: 1, flag: "European Union", lift: 0.3 + 0.4 * m.lerp([al, al + 12], [0, 1]) + 0.3 * glint } }}>
            <On at={[-100, 58]} draw={(x, y) => <StarRing x={x} y={y} R={300} r={30} t={m.t} />} />
            {[[-85, 56], [-112, 62], [-118, 66], [-98, 52]].map((ll, i) => <On key={i} at={ll as [number, number]} draw={(x, y) => (glint > 0 ? <circle cx={x} cy={y} r={30 + 50 * glint} fill="#bfefff" opacity={0.6 * glint} /> : null)} />)}
            <PlantedFlag at={[-75, 47]} name="Canada" k={1} s={1.6} t={m.t} />
            <MapLabel at={[-100, 70]} text="CANADA" size={64} />
          </AMap>
        </View>
        <Ticker x={110} y={380} w={860} h={200} label="CANADA, KM²" value={area} at={la - 30} k={m.pop(br)} hit={lk} />
      </Stage>
      <SourceLine p={p} y={250} />
    </>
  );
};
export default Area;
