// "And there, {fact4} of the {fact3} big dams on the main river stand in a row, holding the water first." Dams rise
// one after another down the gorges in China; a counter sign counts China's dams against all; two dams rise far
// downstream in Laos; water backs up behind the dams; the river below runs thin.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { CHINA_DAMS, Dam, LAOS_DAMS, Map, On, River, Signpost, mix, type Frame } from "./props";

const G: Frame = { center: [99.6, 25.6], scale: 4600 };
const OUT: Frame = { center: [101.8, 20.5], scale: 2000 };
type Params = { fig?: { cn?: string; all?: string } };

/** 13 dams on the river in China, 2 in Laos (positions along the simplified course). */
const Dams: React.FC<{ rise: (i: number) => number; hold: number }> = ({ rise, hold }) => (
  <g>
    {[...CHINA_DAMS, ...LAOS_DAMS].map((c, i) => (
      <On key={i} at={c} draw={(x, y) => <Dam x={x} y={y} s={i < 13 ? 70 : 80} k={rise(i)} angle={90} hold={i < 13 ? hold : 0} />} />
    ))}
  </g>
);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const th = m.at("there", 2), bi = m.at("big", 14), da = m.at("dams", 24), ma = m.at("main", 44), ro = m.at("row", 70), ho = m.at("holding", 84), fi = m.at("first", 104);
  const f = mix(G, OUT, m.lerp([ro - 6, ro + 20], [0, 1]));
  const rise = (i: number) => (i < 13 ? m.pop(th + i * 4, 12) : m.pop(ro + (i - 13) * 6, 12));
  const cn = m.lerp([th, th + 52], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ China: { fill: "#de2910", k: 0.4 }, Laos: { fill: "#002868", k: 0.3 } }}>
          <River t={m.t} width={14} thin={m.lerp([fi, fi + 14], [0, 1])} />
          <Dams rise={rise} hold={m.lerp([ho, ho + 16], [0, 1])} />
        </Map>
      </View>
      <Signpost x={530} y={640} w={720} text={`${countText(fig.cn ?? "", cn)} OF ${fig.all ?? ""} IN CHINA`} size={52} k={m.pop(th, 11)} flag="China" />
    </Stage>
  );
};
export default Payoff;
