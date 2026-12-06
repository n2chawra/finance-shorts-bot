// "Slide it down onto the rest of the United States, and look how much it covers." North America on the old map:
// on "Slide" Alaska lifts off with its outline left dashed at home; on "down" it slides south over Canada, redrawn by
// the map's own projection so it lands at true size; on "States" it lands over the lower forty-eight, which lights in
// blue under it; on "covers" its outline pulses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { MapLabel, Slide } from "../../flat/map";
import { AMERICA_F, On, PMap, SEA, US_FILL, US_MID, mixF, ChartGrain } from "./props";

const Overlay: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sl = m.at("slide", 4), dn = m.at("down", 16), st = m.at("states", 50), cv = m.at("covers", 80), re = m.at("rest", 30), cn = m.at("country", 66), lo = m.at("look", 56), on = m.at("onto", 24);
  const f = mixF({ center: [-135, 58], scale: 900 }, AMERICA_F, m.lerp([sl, st], [0, 1]));
  const k = m.lerp([dn - 6, st + 6], [0, 1], (x) => (1 - Math.cos(x * Math.PI)) / 2);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.lerp([lo, lo + 20], [0, 1]) - 0.02 * m.pulse(on, 8)}>
        <PMap f={f} colors={{ "United States of America": { fill: US_FILL, k: m.lerp([st, st + 12], [0, 1]), trace: m.lerp([st, st + 26], [0, 1]) } }}>
          <On at={US_MID} draw={(x, y) => <Ring x={x} y={y} r={420} ry={260} k={m.lerp([cn, cn + 16], [0, 1])} hit={cv} />} />
          <MapLabel at={[-104, 33]} text="UNITED STATES" size={48} k={m.pop(st + 4)} hit={cv} />
          <g opacity={m.lerp([sl - 2, sl + 6], [0, 1])}>
            <Slide name="Alaska" to={[US_MID[0] - 4, US_MID[1] + 3]} k={k} fill="#e8a49a" ghost={m.lerp([sl, sl + 10], [0, 1])} opacity={0.82 + 0.18 * m.pulse(cv + 6, 14) - 0.1 * m.pulse(re, 8)} label="ALASKA" labelSize={56} />
          </g>
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default Overlay;
