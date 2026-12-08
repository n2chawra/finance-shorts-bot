// "But Mongolia touches only Russia and China, so it would be sealed inside one country on every side." Mongolia
// traces with its flag; its border to the north, then the south, glows; the merged colour closes round it and a
// padlock stamps on it; arrows try every side and bounce back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlowArrow, Ring } from "../../flat/life";
import { AMap, MERGED, MONGOLIA, On, Padlock, SEA, camMix, pairColors } from "./props";

const NORTH_EDGE: [number, number][] = [[88, 49.5], [98, 52], [108, 49.8], [116, 49.8]];
const SOUTH_EDGE: [number, number][] = [[91, 45], [100, 42.5], [108, 42.4], [114, 44.5], [119, 46.5]];

const Edge: React.FC<{ via: [number, number][]; k: number; color: string }> = ({ via, k, color }) => (
  <>{via.map((c, i) => <On key={i} at={c} draw={(x, y) => <circle cx={x} cy={y} r={30 * k} fill={color} opacity={0.6 * k} />} />)}</>
);

const Mongolia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bu = m.at("but", 2), mo = m.at("mongolia", 8), to = m.at("touches", 22), on = m.at("only", 32), se = m.at("sealed", 66), ins = m.at("inside", 76), ev = m.at("every", 92), si = m.at("side", 102);
  const cam = camMix({ center: [104, 52], scale: 700 }, MONGOLIA, m.lerp([bu, mo + 12], [0, 1], (x) => 1 - Math.pow(1 - x, 3)));
  const shrink = 1 - 0.05 * m.lerp([ins, ins + 10], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.36}>
      <View zoom={(1.02 + m.wave(80, 0.01)) * (1 + 0.04 * m.lerp([se, se + 10], [0, 1]))}>
        <AMap cam={cam} colors={{ ...pairColors(m.t >= se ? 1 : 0, { lift: 0.5 * m.pulse(si, 16) }), Mongolia: { fill: "#c4272f", k: 1, flag: "Mongolia", trace: m.lerp([mo, mo + 20], [0, 1]), traceColor: m.t >= se ? "#ffffff" : undefined, lift: 0.4 * shrink } }}>
          <Edge via={NORTH_EDGE} k={m.pulse(to, 20)} color="#fff2b0" />
          <Edge via={SOUTH_EDGE} k={m.pulse(on, 20)} color="#fff2b0" />
          <On at={[103, 46.8]} draw={(x, y) => (
            <g>
              <Ring x={x} y={y} r={460} ry={300} k={m.pop(se)} hit={si} color={MERGED} width={14} />
              {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy], i) => {
                const go = m.lerp([ev + i * 3, ev + i * 3 + 8], [0, 1]) * (1 - m.lerp([ev + i * 3 + 10, ev + i * 3 + 16], [0, 0.6]));
                return <FlowArrow key={i} from={[x + dx! * 60, y + dy! * 60]} to={[x + dx! * (60 + 320 * go), y + dy! * (60 + 220 * go)]} k={go > 0.01 ? 1 : 0} width={20} color="#ffd166" hit={ev + i * 3 + 8} />;
              })}
              <Padlock x={x} y={y + 20} s={130} k={m.pop(se + 4)} />
            </g>
          )} />
          <MapLabel at={[103, 49.6]} text="MONGOLIA" size={58} hit={mo} />
          <MapLabel at={[103, 54.5]} text="RUSSIA" size={46} hit={to} />
          <MapLabel at={[103, 39.6]} text="CHINA" size={46} hit={on} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Mongolia;
