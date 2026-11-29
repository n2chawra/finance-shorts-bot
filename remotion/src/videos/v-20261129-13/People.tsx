// "And {fact4} people live among its peaks and valleys, in villages, ski towns and cities like Innsbruck." A people sign
// drops onto the mountains; houses appear on the slopes; lights come on along the valleys; villages pop up; a ski lift
// runs up a slope; a pin drops on Innsbruck.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Limb, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Alps, House, Map, On, Signpost, mix, type Frame } from "./props";

const A: Frame = { center: [11.0, 46.9], scale: 9500 };
const B: Frame = { center: [11.3, 47.1], scale: 11000 };
const INNSBRUCK: [number, number] = [11.39, 47.27];
const HOUSES: [number, number][] = [[10.2, 46.75], [10.6, 46.95], [11.0, 46.6], [11.8, 46.85], [12.1, 47.15], [10.4, 47.25], [11.6, 47.45], [12.4, 46.7], [9.9, 46.95], [12.6, 47.4]];
type Params = { fig?: { people?: string } };

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const pe = m.at("people", 6), pk = m.at("peaks", 24), va = m.at("valleys", 40), vi = m.at("villages", 60), sk = m.at("ski", 72), inn = m.at("innsbruck", 92);
  const f = mix(A, B, m.lerp([vi, inn + 10], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Austria: { fill: "#ed2939", k: 0.2 }, Italy: { fill: "#009246", k: 0.15 } }}>
          <Alps peak={0.28} />
          {HOUSES.map((h, i) => (
            <On key={i} at={h} draw={(x, y) => <House x={x} y={y} s={70} k={m.pop((i < 5 ? pk : vi) + (i % 5) * 3, 12)} lit={m.t >= va + i * 2 ? 1 : 0} />} />
          ))}
          <On at={[10.9, 47.05]} draw={(x, y) => {
            const k = m.lerp([sk, sk + 20], [0, 1]);
            if (m.t < sk) return null;
            return (
              <g>
                <Limb a={[x - 120, y + 60]} b={[x + 120, y - 110]} w={5} color="#3a2a1a" sw={0} />
                <rect x={x - 120 + 240 * k - 16} y={y + 60 - 170 * k} width={32} height={26} rx={5} fill="#c8102e" stroke="#1d1a2b" strokeWidth={3} />
              </g>
            );
          }} />
          <MapPin at={INNSBRUCK} k={m.pop(inn, 12)} r={30} />
          <MapLabel at={[11.39, 47.62]} text="INNSBRUCK" size={56} k={m.pop(inn + 2, 12)} type={m.lerp([inn + 2, inn + 16], [0, 1])} />
        </Map>
      </View>
      <Signpost x={540} y={640} w={520} text={`${countText(fig.people ?? "", m.lerp([pe, pe + 20], [0, 1]))} PEOPLE`} size={56} k={m.pop(pe - 4, 11)} />
    </Stage>
  );
};
export default People;
