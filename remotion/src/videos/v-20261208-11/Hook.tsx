// Hook: "Sideways, Chile nearly spans the United States." Frame 0: the United
// States on the vintage map with Chile's flag-filled outline already lying almost sideways across it; on "Turn" it
// swings the last degrees, on "sideways" it thuds flat, the US traces with its flag, pins drop on both coasts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { PlantedFlag } from "../../flat/polar";
import { ChileShape, Map, OVER_US, SEA, SIDEWAYS, US, US_NAME, mix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sw = m.at("sideways", 2), ch = m.at("chile", 18), ne = m.at("nearly", 26), c1 = m.at("spans", 36);
  const c2 = c1 + 6, un = m.at("united", 46), st = m.at("states", 56), tu = 0;
  const rot = m.lerp([tu, sw + 12], [SIDEWAYS + 14, SIDEWAYS]);
  const f = mix(US, { center: [-96.5, 38.6], scale: 1450 }, m.lerp([ne, m.end], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(90, 0.01) + 0.02 * m.pulse(sw, 10)}>
        <Map f={f} colors={{ [US_NAME]: { fill: "#a9c1e2", k: 1, trace: m.lerp([un, un + 26], [0, 1]) } }}>
          <ChileShape rot={rot} lift={1 - m.pop(sw, 10) + 0.6 * m.pulse(ch, 12)} />
          <MapLabel at={[OVER_US[0] - 4, OVER_US[1] + 3.2]} text="CHILE" size={60} hit={ch} />
          <MapLabel at={[-100, 46.5]} text="UNITED STATES" size={48} k={m.pop(un)} hit={st} />
          <MapPin at={[-123.7, 38.9]} k={m.pop(c1)} hit={c1} color="#2b7bb9" r={26} />
          <MapPin at={[-75.0, 38.9]} k={m.pop(c2)} hit={c2} color="#2b7bb9" r={26} />
          <PlantedFlag at={[OVER_US[0] + 2, OVER_US[1] - 0.3]} name="Chile" k={m.pop(ch)} s={1.5} t={m.t} />
          <PlantedFlag at={[-104, 44]} name={US_NAME} k={m.pop(un)} s={1.4} t={m.t} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
