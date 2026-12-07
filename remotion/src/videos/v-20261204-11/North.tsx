// "That's why Alaska, Canada and Russia look so huge too, and Antarctica spreads into a giant band along the whole
// bottom." The far north on Mercator's map: Alaska, Canada and Russia trace and fill on their names as the camera pans
// east; all three lift with a bounce on "huge"; the camera drops to the bottom on "Antarctica", whose white band
// traces, and ANTARCTICA writes along it on "bottom".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Graticule, MapLabel } from "../../flat/map";
import { GeoMap, SEA, between, mix } from "./props";

const North: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const al = m.at("alaska", 6), ca = m.at("canada", 20), ru = m.at("russia", 36), hu = m.at("huge", 56), an = m.at("antarctica", 76), sp = m.at("spreads", 86), gi = m.at("giant", 96), bo = m.at("bottom", 110);
  const pan = m.lerp([al, ru + 14], [0, 1]);
  const north = { center: [mix(-125, -20, pan), 60] as [number, number], scale: 300 };
  const cam = between(north, { center: [mix(10, 40, m.lerp([sp, sp + 30], [0, 1])), -58], scale: 300 }, m.lerp([an - 6, an + 18], [0, 1]));
  const lift = m.pulse(hu + 6, 10);
  return (
    <Stage p={p} bg={"#5f9fae"} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <GeoMap cam={cam} colors={{
          "United States of America": { fill: "#e29c78", k: m.lerp([al, al + 10], [0.2, 1]), trace: m.lerp([al, al + 20], [0, 1]), lift },
          Canada: { fill: "#d94a3b", k: m.lerp([ca, ca + 10], [0.2, 1]), trace: m.lerp([ca, ca + 22], [0, 1]), flag: "Canada", lift },
          Russia: { fill: "#4a76c9", k: m.lerp([ru, ru + 10], [0.2, 1]), trace: m.lerp([ru, ru + 26], [0, 1]), flag: "Russia", lift },
          Greenland: { fill: "#eef4f7", k: 1 },
          Antarctica: { fill: "#ffffff", k: m.lerp([an, an + 12], [0.3, 1]), trace: m.lerp([an + 4, sp + 10], [0, 1]), lift: m.lerp([gi, gi + 10], [0, 0.8]) },
        }}>
          <Graticule step={10} k={0.6} stretch={0.6 + 0.4 * m.pulse(gi + 6, 12)} />
          <MapLabel at={[-152, 64]} text="ALASKA" size={48} k={m.pop(al + 2)} />
          <MapLabel at={[-100, 58]} text="CANADA" size={52} k={m.pop(ca + 2)} />
          <MapLabel at={[95, 63]} text="RUSSIA" size={54} k={m.pop(ru + 2)} />
          <MapLabel at={[10, -76]} text="ANTARCTICA" size={56} k={m.pop(bo)} type={m.lerp([bo, bo + 16], [0, 1])} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default North;
