// Promise: "The Papal States ran from Rome up to Bologna, splitting Italy's north from its south." Same map as the hook:
// the band repaints, spreads up from Rome, ROME and BOLOGNA pins drop, a crack runs along the band, the north and the south
// tint apart either side of it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Area, BOLOGNA, Line, Map, On, PAPAL, PAPAL_Y, ROME, SEA, mix, EDGE_N, EDGE_S, type Frame } from "./props";
import { FlowArrow } from "../../flat/life";

const A: Frame = { center: [12.6, 42.4], scale: 7000 };
const B: Frame = { center: [12.4, 42.9], scale: 4300 };

const Band: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pa = m.at("papal", 1), ra = m.at("ran", 8), ro = m.at("rome", 14), bo = m.at("bologna", 26), sp = m.at("splitting", 40), no = m.at("north", 56), so = m.at("south", 66);
  const f = mix(A, B, m.lerp([bo - 4, bo + 22], [0, 1]));
  // the band grows back from the dot at Rome (where the hook left it) up the map toward Bologna
  const grow = m.lerp([pa - 2, ra + 22], [0, 1]);
  const slice = m.lerp([sp, sp + 18], [0, 1]);
  const lift = Math.min(1, m.pop(sp + 10, 12));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.025 * m.pulse(sp + 8, 10)}>
        <Map f={f} colors={{
          Italy: { fill: "#4f9a5a", k: 0.9, flag: "Italy", trace: m.lerp([no - 2, no + 22], [0, 1]), traceColor: "#9fd0ff" },
        }}>
          <Line via={EDGE_N} k={1} color="#1d3b44" width={8 + 14 * lift} o={slice} />
          <Line via={EDGE_S} k={1} color="#1d3b44" width={8 + 14 * lift} o={slice} />
          <On at={ROME} draw={(x, y) => (
            <g transform={`translate(${x} ${y}) scale(${0.78 + 0.22 * grow}) translate(${-x} ${-y})`}>
              <g transform={`translate(${10 + 12 * lift} ${14 + 18 * lift})`} opacity={0.3 * (0.4 + lift)}><Area ring={PAPAL} fill="#1b1b2a" k={1} sw={0} /></g>
              <g transform={`translate(${-8 * lift} ${-12 * lift})`}>
                <Area ring={PAPAL} fill={PAPAL_Y} k={1} o={0.95} glow={m.pulse(ra + 10, 16) + m.pulse(bo + 4, 12)} sw={6} />
              </g>
            </g>
          )} />
          <Line via={EDGE_N} k={slice} color="#ffffff" width={11} glow={1} head />
          <Line via={EDGE_S} k={slice} color="#ffffff" width={11} glow={1} head />
          <MapPin at={ROME} k={m.pop(ro - 2)} r={30} hit={ro + 6} />
          <MapLabel at={[12.5, 41.65]} text="ROME" size={54} type={m.lerp([ro, ro + 12], [0, 1])} />
          <MapPin at={BOLOGNA} k={m.pop(bo - 2)} r={30} hit={bo + 6} />
          <MapLabel at={[11.3, 44.75]} text="BOLOGNA" size={54} type={m.lerp([bo, bo + 12], [0, 1])} hit={sp} />
          <On at={[11.0, 44.0]} draw={(x0, y0) => <On at={[9.2, 45.3]} draw={(x1, y1) => <FlowArrow from={[x0, y0]} to={[x1, y1]} k={m.lerp([no - 2, no + 14], [0, 1])} width={64} color="#9fd0ff" hit={no + 10} />} />} />
          <On at={[14.0, 41.9]} draw={(x0, y0) => <On at={[15.6, 40.6]} draw={(x1, y1) => <FlowArrow from={[x0, y0]} to={[x1, y1]} k={m.lerp([so - 2, so + 14], [0, 1])} width={64} color="#ffb27a" hit={so + 10} />} />} />
          <MapLabel at={[8.9, 45.75]} text="NORTH" size={64} k={m.pop(no)} hit={no + 12} />
          <MapLabel at={[15.9, 40.25]} text="SOUTH" size={64} k={m.pop(so)} hit={so + 12} />
        </Map>
      </View>
    </Stage>
  );
};
export default Band;
