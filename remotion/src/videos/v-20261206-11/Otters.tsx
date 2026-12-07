// "And its hunters had taken so many sea otters that the fur trade was dying." The sea off Sitka, close: on
// "hunters" two kayaks paddle out from the fort; on "otters" otters float on the swell, then dive away one by one;
// on "fur" the pile of pelts on the dock shrinks; on "dying" the last otter goes and the FUR TRADE sign tips over.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { Fort, Kayak, On, Otter, Pelts, PMap, SEA, SITKA, mixF, ChartGrain } from "./props";

const Otters: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hu = m.at("hunters", 4), ot = m.at("otters", 30), fu = m.at("fur", 60), dy = m.at("dying", 84);
  const f = mixF({ center: [-136.3, 56.9], scale: 9000 }, { center: [-136.0, 57.1], scale: 7600 }, m.lerp([dy - 6, m.end], [0, 1]));
  const otters: [number, number][] = [[-137.4, 56.6], [-137.0, 56.35], [-136.6, 56.75], [-137.7, 56.95], [-136.9, 56.95]];
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{ Alaska: { fill: "#d9c08e", k: 1 } }}>
          <On at={SITKA} draw={(x, y) => <Fort x={x + 20} y={y} s={1.2} k={1} t={m.t} />} />
          <On at={SITKA} draw={(x, y) => <Pelts x={x + 200} y={y + 40} n={m.lerp([fu, dy + 10], [8, 1])} s={1.4} />} />
          <On at={SITKA} draw={(x, y) => <Sign x={x + 190} y={y - 120} text="FUR TRADE" w={300} h={100} size={52} k={1} tilt={m.lerp([dy, dy + 16], [0, 70])} hit={fu} />} />
          {[0, 1].map((i) => <On key={i} at={[-136.5 - m.lerp([hu, hu + 60], [0, 0.6]) - i * 0.2, 56.9 - i * 0.2]} draw={(x, y) => (m.t > hu - 3 ? <Kayak x={x} y={y} s={1.1} t={m.t + i * 7} dir={-1} /> : null)} />)}
          {otters.map((at, i) => <On key={`o${i}`} at={at} draw={(x, y) => <Otter x={x} y={y} s={1.3} t={m.t} seed={i} k={m.pop(ot + i * 3) * (1 - m.lerp([ot + 20 + i * 12, ot + 30 + i * 12], [0, 1]))} />} />)}
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default Otters;
