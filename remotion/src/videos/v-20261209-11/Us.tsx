// Promise: "It isn't the US, even with its islands far out in the Pacific." North America: the US traced in its flag,
// a NOT IT stamp slams on "isn't", pins drop on Hawaii and Guam as the camera pans out over the Pacific, the US card.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin, MapLabel } from "../../flat/map";
import { Callout } from "../../flat/choropleth";
import { Stamp } from "../../flat/life";
import { On, SEA, TZMap, camMix, dataOf } from "./props";

const NA = { center: [-104, 40] as [number, number], scale: 560 };
const PAC = { center: [-165, 28] as [number, number], scale: 330 };
const US = "United States of America";

const Us: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const is = m.at("isnt", 3), us = m.at("us", 10), ev = m.at("even", 22), il = m.at("islands", 34), fa = m.at("far", 44), pa = m.at("pacific", 60);
  const cam = camMix(NA, PAC, m.lerp([fa - 4, pa + 10], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <TZMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale} data={d}
          flagged={{ [US]: { flag: "United States of America", trace: m.lerp([us, us + 22], [0, 1]), lift: 0.25 } }}>
          <On at={[-98, 40]} draw={(x, y) => <Stamp x={x} y={y - 40} text="NOT IT" size={84} k={m.pop(is)} hit={ev} />} />
          <MapPin at={[-157.8, 21.3]} k={m.pop(il)} hit={il + 4} color="#ffd84a" r={26} />
          <MapLabel at={[-157.8, 17.5]} text="HAWAII" size={48} k={m.pop(il + 4)} />
          <MapPin at={[144.8, 13.4]} k={m.pop(fa + 6)} color="#ffd84a" r={26} />
          <MapLabel at={[144.8, 9.5]} text="GUAM" size={48} k={m.pop(fa + 10)} />
          <Callout name={US} text={d.text?.[US]} k={m.pop(pa)} hit={pa + 10} w={p.tl.width} h={p.tl.height} dy={-260} minY={300} />
        </TZMap>
      </View>
    </Stage>
  );
};
export default Us;
