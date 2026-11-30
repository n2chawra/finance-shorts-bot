// "Iceland said no: the island rose inside Iceland's own sea, so it was Iceland's." The French flag is pulled down;
// the island glows; a pale band of Iceland's own sea draws out round its coast and the Westman Islands, past the island;
// Iceland's flag plants on the island.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Isle, Map, On, OwnSea, Pole, SURTSEY, Scenery, mix, type Frame } from "./props";

const A: Frame = { center: [-20.5, 63.345], scale: 60000 };
const SAID = (m: ReturnType<typeof motion>) => m.pop(m.at("said", 2), 12);
const B: Frame = { center: [-20.1, 63.55], scale: 20000 };

const Ours: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const no = m.at("no", 4), ro = m.at("rose", 16), ins = m.at("inside", 26), se = m.at("sea", 42), ic = m.at("icelands", 56), we = m.at("westman", 50);
  const f = mix(A, B, m.lerp([ins - 4, se + 10], [0, 1]));
  const pull = m.lerp([ins - 4, se + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} colors={{ Iceland: { fill: "#7fa8d0", k: 0.5 * m.lerp([se, se + 12], [0, 1]) } }}>
          <OwnSea k={m.lerp([ins, se + 10], [0, 1])} />
          <Scenery t={m.t} label={0} sea={1100} />
          <MapLabel at={[-20.0, 63.5]} text="WESTMAN ISLANDS" size={46} k={m.pop(we, 12)} type={m.lerp([we, we + 12], [0, 1])} fill="#ffe08a" />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Isle x={x} y={y} r={150 - 100 * pull} t={m.t} flash={m.pulse(ro + 4, 10) + m.pulse(m.at("island", 0) + 4, 8) + m.pulse(m.at("so", 0) + 4, 8)} />
              <Pole x={x + 10} y={y} flag="France" k={1 - m.lerp([no + 6, no + 14], [0, 1])} t={m.t} lower={m.lerp([no, no + 10], [0, 1])} s={1 - 0.6 * pull} />
              <Pole x={x + 4} y={y} flag="Iceland" k={m.pop(ic, 12)} t={m.t} s={1.0} />
              <Pole x={x + 260} y={y - 260} flag="Iceland" k={SAID(m) * (1 - pull)} t={m.t} s={0.8} />
            </g>
          )} />
          <MapLabel at={[-19.7, 63.15]} text="ICELAND'S SEA" size={54} k={m.pop(se, 12) * pull} type={m.lerp([se, se + 14], [0, 1])} />
          <MapLabel at={[-19.6, 63.85]} text="ICELAND" size={60} k={pull} />
        </Map>
      </View>
    </Stage>
  );
};
export default Ours;
