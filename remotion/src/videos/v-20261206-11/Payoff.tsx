// "In eighteen sixty-seven, America paid {fact1} for it: about {fact3} cents an acre." Alaska in the American flag:
// on "America" the flag waves and a price board drops in; on "paid" its figure rolls up to the price; on "cents" a
// small acre plot is pegged out on the land; on "acre" a CENTS AN ACRE sign slams onto the plot as the camera pushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Display, Sign, Stage, View, countText, motion } from "../../flat/kit";
import { On, PMap, SEA, US_FILL, mixF, ChartGrain } from "./props";

type Params = { fig?: { price?: string; cents?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const am = m.at("america", 20), pa = m.at("paid", 34), fo = m.at("for", 60), ab = m.at("about", 70), ce = m.at("cents", 80), ac = m.at("acre", 90);
  const f = mixF({ center: [-151, 62], scale: 2300 }, { center: [-149, 63], scale: 3000 }, m.lerp([ce - 6, m.end], [0, 1]));
  const peg = m.lerp([ce, ce + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{ Alaska: { fill: US_FILL, k: 1, flag: "United States of America", lift: 0.5 + 0.5 * m.pulse(am, 14) } }}>
          <On at={[-147, 61.2]} draw={(x, y) => (peg > 0 ? (
            <g>
              <rect x={x - 70} y={y - 50} width={140 * peg} height={100} fill="#f2b134" fillOpacity={0.4} stroke="#1d1a2b" strokeWidth={6} strokeDasharray="14 8" />
              {[[x - 70, y - 50], [x + 70, y - 50], [x - 70, y + 50], [x + 70, y + 50]].map(([px, py], i) => <rect key={i} x={px! - 6} y={py! - 18 * peg} width={12} height={20} fill="#8a5a30" stroke="#1d1a2b" strokeWidth={3} />)}
            </g>
          ) : null)} />
          <On at={[-147, 61.2]} draw={(x, y) => { const u = m.lerp([ab, ab + 14], [0, 1]); return u > 0 && u < 1 ? <g><rect x={x - 420 + 840 * u - 120} y={y + 90} width={240} height={40} fill="#f2d67a" stroke="#1d1a2b" strokeWidth={5} />{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={x - 420 + 840 * u - 120 + i * 48} y1={y + 90} x2={x - 420 + 840 * u - 120 + i * 48} y2={y + 108} stroke="#1d1a2b" strokeWidth={4} />)}</g> : null; }} />
          <On at={[-147, 61.2]} draw={(x, y) => <Sign x={x} y={y - 70} text={`${fig.cents ?? ""} CENTS AN ACRE`} w={520} h={110} size={56} color="#f6e2a8" k={m.pop(ac - 2)} hit={ac + 6} />} />
        </PMap>
      </View>
      <ChartGrain />
      <Display x={170} y={300} w={740} h={240} label="PAID FOR ALASKA" value={countText(fig.price ?? "", m.lerp([pa, pa + 30], [0, 1]))} k={m.pop(am)} hit={fo} />
    </Stage>
  );
};
export default Payoff;
