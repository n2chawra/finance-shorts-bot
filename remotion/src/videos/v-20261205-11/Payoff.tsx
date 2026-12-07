// "What's left is one green line and a triangle: just 4% of the land, home to 95% of Egyptians." Egypt with the desert
// painted out and only the ribbon and the delta lit: the ribbon glows, the line pulses from Aswan to Cairo, the
// triangle pulses; a LAND sign stamps onto the Nile ribbon with its share, a PEOPLE sign drops on the delta with its share,
// and crowds swarm along the ribbon as it pulses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { Crowd, DeltaCrowd, EG_FILL, Green, Map, On, PaintOut, River, Sea, SEA, VALLEY, WIDE } from "./props";

type Params = { fig?: { land?: string; share?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const le = m.at("left", 2), li = m.at("line", 16), tr = m.at("triangle", 32), la = m.at("land", 56), ho = m.at("home", 76), eg = m.at("egyptians", 100);
  const f = { center: [30.6 + m.lerp([la - 6, la + 16], [0, 0.4]), 26.3 + m.lerp([la - 6, la + 16], [0, 0.6])] as [number, number], scale: WIDE.scale * (1 + 0.15 * m.lerp([la - 6, la + 16], [0, 1])) };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1, trace: 1 } }}>
          <Sea />
          <PaintOut wx={2000} ex={2000} />
          <Green k={1} d={1 + 0.12 * m.pulse(tr, 16)} w={30 + 14 * m.pulse(li, 16)} glow={0.6 + 0.4 * Math.max(m.pulse(le, 16), m.pulse(eg, 20))} />
          <River path={VALLEY} k={1} w={8} t={m.t} />
          <Crowd path={VALLEY} n={90} k={0.6 + 0.4 * m.lerp([eg, eg + 20], [0, 1])} t={m.t} s={11} spread={16} seed="pay" />
          <DeltaCrowd n={70} k={1} t={m.t} s={11} />
          <On at={[31.0, 26.5]} draw={(x, y) => <Sign x={x} y={y} text={`LAND ${fig.land ?? ""}`} h={120} size={60} k={m.pop(la)} hit={la + 10} />} />
          <On at={[31.0, 30.8]} draw={(x, y) => <Sign x={x} y={y} text={`PEOPLE ${fig.share ?? ""}`} h={120} size={60} k={m.pop(ho)} hit={eg} color="#d9f5c8" />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Payoff;
