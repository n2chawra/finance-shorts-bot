// "So back to Kiribati. How big does a country made of coral get?" The camera sweeps back west over the Pacific to
// Kiribati; its specks blink; KIRIBATI writes on; a question mark rises over the sea; Kiribati's flag pops up; a coral
// ring glows round Tarawa.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { KIRI, KIRIBATI_GROUPS, Map, On, Pole, QMark, Rings, Surf, TARAWA, mix } from "./props";

const Back: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("so", 2), ba = m.at("back", 8), ki = m.at("kiribati", 16), bi = m.at("big", 34), co = m.at("country", 44), cr = m.at("coral", 60);
  const f = mix(mix({ center: [-150, -14], scale: 600 }, KIRI, m.lerp([so, ki + 16], [0, 1])), { center: [-168, 3], scale: 1600 }, m.lerp([bi - 4, bi + 16], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(70, 0.008)}>
        <Map f={f} detail="50m">
          {KIRIBATI_GROUPS.map((g, i) => <Rings key={g.id} id={`b${g.id}`} pts={g.pts} look={{ dots: 0.3, glow: m.pulse(ba + i * 3, 14) }} />)}
          <On at={[-168, 2]} draw={(x, y) => <QMark x={x} y={y - 330} size={190} k={m.pop(bi, 12)} t={m.t} />} />
          <On at={TARAWA} draw={(x, y) => <g>
            <Pole x={x + 10} y={y} flag="Kiribati" k={m.pop(co, 12)} t={m.t} s={1.3} />
            <Surf x={x} y={y} r={70} k={m.lerp([cr, cr + 6], [0, 1])} t={m.t} />
          </g>} />
          <MapLabel at={[-168, 9.5]} text="KIRIBATI" size={72} k={m.pop(ki, 12)} type={m.lerp([ki, ki + 12], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Back;
