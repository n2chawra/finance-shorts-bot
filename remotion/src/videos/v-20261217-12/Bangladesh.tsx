// Payoff: "Now the big one: Bangladesh, {fact2} people on each square kilometre, a whole country packed like a city." A
// whip back from Singapore lands close on the mouth of the Ganges, the hook's own frame: the dark country under its
// question mark. On "one" a ring draws round it; on "Bangladesh" the question mark spins and drops away, the country
// bursts into its flag with its border tracing white, and a counter sign drops above it and rolls up to the figure
// while the number is spoken; on "people" crowds stream in from every side and fill it; on "square" a gold
// square-kilometre tile draws itself on its middle and packs with people on "kilometre"; on "whole" a second crowd
// squeezes in between the first; on "city" a skyline rises across the whole country as the camera eases back to show
// India around it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { CountryDots } from "../../flat/people";
import { MapWhip } from "../../flat/whip";
import { BD, CountSign, DMap, KmTile, On, QMark, SEA, Towers, bdDark, camMix, dataOf, figOf } from "./props";

const CLOSE = { center: [90.0, 24.6] as [number, number], scale: 3300 };
const BACK = { center: [89.0, 25.2] as [number, number], scale: 2300 };

const Bangladesh: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const bi = m.at("big", 20), on = m.at("one", 27), bd = m.at("bangladesh", 45), pe = m.at("people", 126), sq = m.at("square", 148), km = m.at("kilometre", 158), wh = m.at("whole", 182), ci = m.at("city", 219);
  const back = m.lerp([ci - 4, m.end + 6], [0, 1]);
  const cam = camMix(CLOSE, BACK, back);
  const fall = m.lerp([bd, bd + 14], [0, 1], (x) => x * x);
  const named = m.t >= bd;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={0} dur={12} dir={-1}>
        <View zoom={1.04 + 0.1 * m.lerp([Math.round(2.9 * m.fps), Math.round(3.6 * m.fps)], [0, 1]) * (1 - back) + m.wave(90, 0.006)}>
          <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} hit={bi}
            flagged={named
              ? { Bangladesh: { flag: "Bangladesh", trace: 1, traceColor: m.t < bd + 12 ? "#ffffff" : "#ffd84a", k: m.lerp([bd, bd + 8], [0.3, 1]), lift: 0.3 + 0.12 * m.pulse(wh + 8, 12) } }
              : bdDark({ lift: 0.2 + 0.15 * m.pulse(on, 12) })}>
            <On at={BD} draw={(x, y) => <Ring x={x} y={y + 30} r={250 * (1 - 0.3 * back)} ry={330 * (1 - 0.3 * back)} k={m.lerp([on, on + 14], [0, 1])} hit={bd} out={pe} seed="bdring" />} />
            <CountryDots name="Bangladesh" n={110} k={m.lerp([pe, pe + 22], [0, 1])} from={[83, 27]} r={8 - 2 * back} t={m.t * 2} seed="p1" />
            <CountryDots name="Bangladesh" n={90} k={m.lerp([pe + 6, pe + 26], [0, 1])} from={[95, 26]} r={8 - 2 * back} t={m.t * 2} seed="p2" />
            <CountryDots name="Bangladesh" n={120} k={m.lerp([wh, wh + 20], [0, 1])} from={[90, 19]} r={7 - 2 * back} t={m.t * 2} seed="p3" />
            <On at={[90.35, 23.6]} draw={(x, y) => <KmTile x={x} y={y} s={210 * (1 - 0.3 * back)} k={m.lerp([sq, sq + 12], [0, 1]) * (1 - m.lerp([wh + 14, wh + 26], [0, 1]))} fill={m.lerp([km - 2, km + 16], [0, 1])} />} />
            <On at={[90.2, 22.3]} draw={(x, y) => <Towers x={x} y={y} w={560 * (1 - 0.3 * back)} k={m.lerp([ci - 8, ci + 14], [0, 1])} n={12} seed={5} />} />
            <On at={[90.6, 24.6]} draw={(x, y) => <Towers x={x} y={y} w={380 * (1 - 0.3 * back)} k={m.lerp([ci - 14, ci + 8], [0, 1])} n={8} seed={9} />} />
            <On at={BD} draw={(x, y) => (
              <g transform={`translate(${x + 10} ${y - 330 + 700 * fall}) rotate(${300 * fall}) translate(${-(x + 10)} ${-(y - 330)})`} opacity={1 - fall}>
                <QMark x={x + 10} y={y - 330} size={230} k={1} hit={bi} t={m.t} />
              </g>
            )} />
            <CountSign x={540} y={640} fig={fig.bd ?? ""} k={m.lerp([bd + 4, pe - 6], [0, 1])} show={m.pop(bd + 2)} hit={wh} w={620} />
          </DMap>
        </View>
      </MapWhip>
    </Stage>
  );
};
export default Bangladesh;
