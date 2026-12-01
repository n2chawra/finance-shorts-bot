// "The Persian Gulf drains away completely, and Sumatra, Java and Borneo join mainland Asia." First the Persian Gulf:
// its name writes on, its water shrinks away to dry land. Then a cut east: the shallow sea between Indonesia's big
// islands and Asia turns to land island by island, Sumatra, Java, Borneo, each named on its word, and on "Asia" it is
// one land, Indonesia's flag planted on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { GULF, Gauge, Map, Planted, Shelf, Shrink, SUNDA, Waves, frameOn, mix } from "./props";

type Params = { fig?: { depth?: string } };

const Gulf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const pe = m.at("persian", 2), dr = m.at("drains", 20), co = m.at("completely", 36), va = m.at("valley", 50), ri = m.at("river", 62), su = m.at("sumatra", 60), ja = m.at("java", 76), bo = m.at("borneo", 90), as = m.at("asia", 110);
  const east = m.t >= su;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      {!east ? (
        <View zoom={1.0 + 0.03 * m.lerp([0, su], [0, 1])}>
          <Map center={frameOn([50.5, 27], 4200, 200)} scale={4200}>
            <Waves t={m.t} at={[[58.5, 24.5], [60, 23], [57.5, 22.5]]} />
            <Shrink area={GULF} k={m.lerp([dr, co + 16], [0, 1])} t={m.t} />
            <MapLabel at={[52, 26.6]} text="PERSIAN GULF" size={58} type={m.lerp([pe, pe + 16], [0, 1])} />
            <MapLabel at={[52, 25.4]} text="DRY VALLEY" size={52} k={m.lerp([va, va + 10], [0, 1])} fill="#fff3b0" />
            <MapRoute via={[[48.2, 30.0], [50.5, 28.0], [52.5, 26.8], [55.0, 26.4], [56.4, 26.4]]} k={m.lerp([ri, ri + 24], [0, 1])} color="#3f86a8" width={12} dash={false} />
          </Map>
        </View>
      ) : (
        <View zoom={1.02 + m.wave(80, 0.008)}>
          <Map center={frameOn([104.5, 2], mix(2000, 1850, m.lerp([su, m.end], [0, 1])), 220)} scale={mix(2000, 1850, m.lerp([su, m.end], [0, 1]))}>
            <Waves t={m.t} at={[[112, 12], [97, -4], [121, 4], [110, -10]]} />
            <Shelf area={SUNDA} k={0.35 + 0.25 * m.lerp([ja, ja + 10], [0, 1]) + 0.4 * m.lerp([bo, bo + 14], [0, 1])} t={m.t} glow={m.pulse(as + 6, 14)} from={[104, 3]} />
            <MapLabel at={[100.5, 0.5]} text="SUMATRA" size={50} type={m.lerp([su, su + 10], [0, 1])} />
            <MapLabel at={[110, -7.0]} text="JAVA" size={50} type={m.lerp([ja, ja + 10], [0, 1])} />
            <MapLabel at={[114.5, 1]} text="BORNEO" size={50} type={m.lerp([bo, bo + 10], [0, 1])} />
            <MapLabel at={[103, 14.5]} text="ASIA" size={56} type={m.lerp([as, as + 10], [0, 1])} />
            <Planted at={[108, 1]} flag="Indonesia" k={m.pop(as)} t={m.t} w={140} />
          </Map>
        </View>
      )}
      <Flash k={m.pulse(su, 6)} />
      <Gauge drop={0.125} value={`${depth} M`} k={1} t={m.t} />
    </Stage>
  );
};
export default Gulf;
