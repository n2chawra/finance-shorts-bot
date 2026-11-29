// "Halfway down, it marks the border where Myanmar, Laos and Thailand meet." The camera dives onto the river's bend;
// the river glows as a border line; each country's flag plants on its own bank; a marker stone rises where they meet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, View, motion } from "../../flat/kit";
import { Map, On, Pole, River, TRIANGLE, mix, type Frame } from "./props";

const A: Frame = { center: [100.4, 20.6], scale: 6000 };
const B: Frame = { center: [100.15, 20.45], scale: 11000 };

const Triangle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ha = m.at("halfway", 2), bo = m.at("border", 20), my = m.at("myanmar", 40), la = m.at("laos", 52), th = m.at("thailand", 62), me = m.at("meet", 80);
  const f = mix(A, B, m.lerp([ha, bo + 16], [0, 1]) + 0.15 * m.lerp([me, me + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{
          Myanmar: { fill: "#fecb00", k: m.lerp([my, my + 10], [0.2, 0.7]) },
          Laos: { fill: "#002868", k: m.lerp([la, la + 10], [0.2, 0.7]) },
          Thailand: { fill: "#a51931", k: m.lerp([th, th + 10], [0.2, 0.7]) },
        }}>
          <River t={m.t} width={18} glow={m.lerp([bo, bo + 12], [0, 1])} />
          <On at={[99.75, 20.75]} draw={(x, y) => <Pole x={x} y={y} flag="Myanmar" k={m.pop(my, 12)} t={m.t} />} />
          <On at={[100.55, 20.75]} draw={(x, y) => <Pole x={x} y={y} flag="Laos" k={m.pop(la, 12)} t={m.t} />} />
          <On at={[100.0, 20.0]} draw={(x, y) => <Pole x={x} y={y} flag="Thailand" k={m.pop(th, 12)} t={m.t} />} />
          <On at={TRIANGLE} draw={(x, y) => {
            const k = Math.min(1, m.pop(me, 12));
            if (k <= 0) return null;
            return (
              <g transform={`translate(${x + 40} ${y + 30}) scale(1 ${k}) translate(${-x - 40} ${-y - 30})`}>
                <Block x={x - 30} y={y - 120} w={140} h={150} fill="#d8cdb6" r={10} sw={5} />
                <rect x={x - 12} y={y - 95} width={104} height={18} fill="#fecb00" stroke="#1d1a2b" strokeWidth={3} />
                <rect x={x - 12} y={y - 70} width={104} height={18} fill="#002868" stroke="#1d1a2b" strokeWidth={3} />
                <rect x={x - 12} y={y - 45} width={104} height={18} fill="#a51931" stroke="#1d1a2b" strokeWidth={3} />
              </g>
            );
          }} />
        </Map>
      </View>
    </Stage>
  );
};
export default Triangle;
