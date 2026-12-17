// Hook: "Four countries on this map are called Guinea." Frame 0: close on Africa's Atlantic coast, two neighbours
// side by side in their flags, both under a big GUINEA sign (the oddity, big). Each punches on its word; then the
// camera rises along the coast to Equatorial Guinea, which traces round in its flag as a third GUINEA sign drops on
// "called"; on "Guinea" a fourth GUINEA sign drops into the open Atlantic with no country under it and a question
// mark (the one the next beat finds), and all four punch together. The camera holds there, every sign clear of the edges.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { FlagFill } from "../../flat/studied2";
import { TexturedTerritory } from "../../flat/texture";
import { ATLANTIC_4TH, COAST_WIDE, GB, GB_C, GN, GN_C, GOLD, GQ, GQ_C, Map, On, QMark, SEA, TWO_GUINEAS, flagFill, fly } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fo = m.at("four", 15), co = m.at("countries", 23), ca = m.at("called", 55), gu = m.at("guinea", 65);
  // close on the two neighbours, then one eased rise down the coast that lands wide as "called" is said
  const out = m.lerp([co + 12, ca + 4], [0, 1], (x) => x);
  const f = fly(TWO_GUINEAS, COAST_WIDE, out, 1.08);
  const h = 128 - 26 * out;
  // each country rises on its own word, settles, then all three bump together on "Guinea"
  const rise = (from: number) => 0.2 + 0.35 * m.pop(from) - 0.15 * m.lerp([from + 12, from + 26], [0, 1]) + 0.25 * m.pulse(gu + 4, 8);
  const colors = {
    [GN]: flagFill(GN, { flag: "Guinea", trace: m.lerp([0, 16], [0.4, 1]), lift: rise(fo) }),
    [GB]: flagFill(GB, { flag: "Guinea-Bissau", trace: m.lerp([4, 20], [0.4, 1]), lift: rise(co) }),
    [GQ]: flagFill(GQ, { flag: "Eq. Guinea", k: m.lerp([ca - 6, ca + 6], [0, 1]), trace: m.lerp([ca - 6, ca + 14], [0, 1]), lift: m.t >= ca ? rise(ca) : 0 }),
  };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.0 + m.wave(90, 0.006)}>
        <Map f={f} t={m.t} colors={colors} detail="50m">
          <FlagFill name={GN} flag="Guinea" start={-14} lift={6 + 10 * m.pulse(fo + 4, 8)} />
          <FlagFill name={GB} flag="Guinea-Bissau" start={-14} lift={6 + 10 * m.pulse(co + 4, 8)} />
          <TexturedTerritory name={GN} at={fo} dur={22} color={GOLD} opacity={0.2} />
          <On at={GB_C} draw={(x, y) => <Sign x={x + 10} y={y} text="GUINEA" h={h} pole={330} k={1} hit={co} enter={-30} seed="gb" />} />
          <On at={GN_C} draw={(x, y) => <Sign x={x + 30} y={y} text="GUINEA" h={h} pole={170} k={1} hit={fo} enter={-30} seed="gn" />} />
          <On at={GQ_C} draw={(x, y) => <Sign x={x - 150} y={y} text="GUINEA" h={h} pole={230} k={m.pop(ca)} hit={gu} seed="gq" />} />
          <On at={ATLANTIC_4TH} draw={(x, y) => (
            <g>
              <Sign x={x} y={y} text="GUINEA" h={h} pole={190} k={m.pop(gu - 2, 12, 160)} hit={gu + 10} seed="g4" />
              <QMark x={x + 170} y={y - 250} k={m.pop(gu + 6)} t={m.t} size={170} />
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
