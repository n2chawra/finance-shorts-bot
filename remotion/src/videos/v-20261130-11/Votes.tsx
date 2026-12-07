// "Then Parma, Modena, Tuscany and the Pope's northern lands voted to join Piedmont." A ballot box stands on each
// piece on its name; ballots drop into every box on "voted"; the four pieces turn Piedmont blue one after another.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Ballot, MIDDLE, Map, Old, On, ORDER, STATES, mix, type StateId, type StateLook } from "./props";

const FOUR: [StateId, string][] = [["parma", "parma"], ["modena", "modena"], ["tuscany", "tuscany"], ["romagna", "northern"]];

const LBL: Partial<Record<StateId, [number, number]>> = { parma: [9.7, 45.15], modena: [11.0, 44.2], tuscany: [11.1, 42.95], romagna: [12.45, 45.0] };

const Votes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const vo = m.at("voted", 60), jo = m.at("join", 76), he = m.at("held", 54), ch = m.at("chose", 70);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1 }; });
  st.austria = { k: 1, join: 1 };
  FOUR.forEach(([id, w], i) => {
    const a = m.at(w, 4 + i * 12);
    st[id] = { k: 1, glow: m.pulse(a + 4, 10), lift: m.lerp([a, a + 8], [0, 0.6]), join: m.lerp([jo + i * 5, jo + i * 5 + 10], [0, 1]), trace: m.lerp([jo + i * 5, jo + i * 5 + 18], [0, 1]) };
  });
  const f = mix({ center: [10.6, 44.4], scale: 8600 }, MIDDLE, m.lerp([0, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.lerp([he - 2, he + 14], [0, 0.12]) - m.lerp([jo, jo + 16], [0, 0.1]) + m.wave(70, 0.006)}>
        <Map f={f}>
          <Old st={st} />
          {FOUR.map(([id, w], i) => {
            const a = m.at(w, 4 + i * 12);
            return (
              <React.Fragment key={id}>
                <On at={STATES[id].at} draw={(x, y) => <Ballot x={x} y={y + 40} s={110} k={m.pop(a, 12)} drop={m.lerp([vo + i * 3, vo + i * 3 + 10], [0, 1])} />} />
                <On at={STATES[id].at} draw={(x, y) => { const k = Math.min(1, m.pop(ch + i * 2, 12)); return k > 0 ? <path d={`M${x - 30},${y - 120} l22,24 l42,-50`} fill="none" stroke="#2a8a3a" strokeWidth={14 * k} strokeLinecap="round" strokeLinejoin="round" /> : null; }} />
                <MapLabel at={LBL[id] ?? STATES[id].at} text={STATES[id].label} size={46} k={m.pop(a, 12)} />
              </React.Fragment>
            );
          })}
        </Map>
      </View>
    </Stage>
  );
};
export default Votes;
