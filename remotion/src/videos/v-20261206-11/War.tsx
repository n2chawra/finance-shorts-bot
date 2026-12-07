// "And Britain and France had just beaten Russia in the Crimean War." The Black Sea on the old map: on "Britain" a
// British warship sails in from the west; on "France" a French one beside it; on "beaten" a cannon flash and the
// Russian flag on Crimea topples; on "Crimean" a ring draws round the peninsula and CRIMEA writes on; on "War" smoke
// rolls over it. (No country is coloured round Crimea: the 1850s scene keeps today's borders out of it.)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapLabel } from "../../flat/map";
import { BLACKSEA_F, CRIMEA, On, PMap, SEA, Smoke, Warship, mixF, ChartGrain } from "./props";

const ONLY = ["Turkey", "Romania", "Bulgaria", "Moldova", "Ukraine", "Russia", "Georgia", "Greece", "Belarus", "Armenia", "Azerbaijan", "Serbia", "Hungary", "Poland"];

const War: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bt = m.at("britain", 4), fr = m.at("france", 18), be = m.at("beaten", 34), cr = m.at("crimean", 56), wa = m.at("war", 70);
  const f = mixF(BLACKSEA_F, { center: [34.0, 44.8], scale: 4600 }, m.lerp([cr - 4, m.end], [0, 1]));
  const sail = m.lerp([bt, be], [0, 1]);
  const topple = m.lerp([be, be + 14], [0, 85]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} lon0={0} only={ONLY}>
          <MapLabel at={[34.5, 43.0]} text="BLACK SEA" size={52} k={1} />
          <On at={[32.0, 43.9]} draw={(x, y) => <Warship x={x - 260 + sail * 200} y={y} s={1.05} flag="United Kingdom" k={m.pop(bt)} t={m.t} fire={m.pulse(be, 8)} />} />
          <On at={[32.4, 42.9]} draw={(x, y) => <Warship x={x - 280 + m.lerp([fr, be], [0, 200])} y={y} s={1.0} flag="France" k={m.pop(fr)} t={m.t + 11} fire={m.pulse(be + 4, 8)} />} />
          <On at={CRIMEA} draw={(x, y) => (
            <g transform={`translate(${x + 30} ${y}) rotate(${topple})`}>
              <line x1={0} y1={0} x2={0} y2={-170} stroke="#1d1a2b" strokeWidth={10} strokeLinecap="round" />
              <FlagArt name="Russia" x={4} y={-166} w={96} h={64} />
            </g>
          )} />
          <On at={CRIMEA} draw={(x, y) => <Ring x={x} y={y - 10} r={150} ry={110} k={m.lerp([cr, cr + 14], [0, 1])} hit={wa} />} />
          <On at={CRIMEA} draw={(x, y) => <Smoke x={x - 40} y={y} k={m.lerp([be, be + 10], [0, 1]) + m.lerp([wa, wa + 10], [0, 0.4])} t={m.t} s={1.1} />} />
          <MapLabel at={[34.2, 46.6]} text="CRIMEA" size={56} type={m.lerp([cr, cr + 14], [0, 1])} hit={wa} />
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default War;
