// Hook: "Merge Russia and China: which country gets trapped inside?" Frame 0: northern Asia, Russia and China in their
// flags; on "Merge" both lift and lean together, each traces on its name, the shared border glows, the camera pushes
// in and a question mark pops over the land between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Char } from "../../flat/cast";
import { AMap, ASIA, BORDER, BORDER_CAM, Line, On, QMark, SEA, camMix, pairColors } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const me = m.at("merge", 2), ru = m.at("russia", 8), ch = m.at("china", 18), co = m.at("country", 30), tr = m.at("trapped", 44), ins = m.at("inside", 56);
  const cam = camMix(ASIA, { center: [112, 50], scale: 780 }, m.lerp([tr, m.end], [0, 1]));
  const lean = 0.4 + 0.4 * m.pulse(me, 16);
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={pairColors(0, {}, { lift: lean, trace: m.lerp([ru, ru + 22], [0, 1]) }, { lift: lean, trace: m.lerp([ch, ch + 22], [0, 1]) })}>
          <Line via={BORDER} color="#ffd166" width={9} glow={0.6 + m.pulse(co, 18)} k={1} />
          <MapLabel at={[100, 64]} text="RUSSIA" size={64} hit={ru} />
          <MapLabel at={[103, 33]} text="CHINA" size={64} hit={ch} />
          <On at={[126, 51]} draw={(x, y) => <QMark x={x} y={y - 80} size={150} k={m.pop(ins - 4)} t={m.t} />} />
          <On at={[126, 47.5]} draw={(x, y) => (
            <g>
              {[-60, 0, 55].map((dx, i) => <Char key={i} x={x + dx} y={y + 40} s={i === 1 ? 46 : 52} who={i === 0 ? "rohan" : i === 1 ? "priya" : "sharma"} face={m.t > ins ? "shock" : "neutral"} look={m.t > ins ? [0, -1] : [0, 0]} />)}
            </g>
          )} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Hook;
