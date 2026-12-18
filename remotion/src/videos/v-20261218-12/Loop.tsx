// Loop: "Rome or a country of his own: which would you have taken? Comment, and watch the Pope's country cut Italy again." Italy wide with the tiny
// Vatican glowing at Rome: the treaty paper flashes beside it, a comment bubble pops, the Pope's flag plants, and the
// yellow-and-white band stretches back across Italy, landing on the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alive } from "../../flat/life";
import { Area, Bubble, Map, On, PAPAL, PAPAL_Y, PapalFlag, QMark, ROME, SEA, Treaty, mix, type Frame } from "./props";

const A: Frame = { center: [12.6, 42.6], scale: 6200 };
const ITALY: Frame = { center: [12.6, 43.0], scale: 5200 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const rm = m.at("rome", 2), cy = m.at("country", 14), wh = m.at("which", 26), de = m.at("taken", 40), co = m.at("comment", 26), po = m.at("pope's", 44), cu = m.at("cut", 60), it = m.at("italy", 70);
  const f = mix(A, ITALY, m.lerp([cu - 4, it + 10], [0, 1]));
  const grow = m.lerp([cu - 2, it + 6], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map f={f} colors={{ Italy: { fill: "#4f9a5a", k: 0.9, flag: "Italy" } }}>
          <On at={ROME} draw={(x, y) => (
            <g>
              <Glow x={x} y={y} r={60 + 60 * m.pulse(cy, 16)} color="#fff2b0" o={0.8 * (1 - grow)} />
              <QMark x={x + 150} y={y - 180} k={m.pop(wh) * (1 - grow)} t={m.t} size={180} />
              <g transform={`translate(${x} ${y}) scale(${0.08 + 0.92 * grow}) translate(${-x} ${-y})`}>
                <Area ring={PAPAL} fill={PAPAL_Y} k={1} o={0.92} sw={6} glow={m.pulse(it, 12)} />
              </g>
            </g>
          )} />
          <MapLabel at={[12.45, 43.25]} text="PAPAL STATES" size={60} k={m.pop(it - 4)} hit={it + 6} />
          <On at={[12.9, 42.95]} draw={(x, y) => <PapalFlag x={x} y={y} k={m.pop(po)} s={1.25} t={m.t} />} />
          <MapLabel at={[12.5, 41.6]} text="ROME" size={54} k={1} hit={rm + 2} />
        </Map>
      </View>
      <g opacity={1 - m.lerp([cu - 4, cu + 6], [0, 1])}>
        <Alive x={280} y={760} hit={de + 4} idle={0.8}><Treaty x={280} y={760} k={m.pop(de - 4)} sign={1} year="" s={0.8} /></Alive>
        <Alive x={780} y={600} hit={co + 4} idle={0.8}><Bubble x={780} y={600} k={m.pop(co - 2)} t={m.t} /></Alive>
      </g>
    </Stage>
  );
};
export default Loop;
