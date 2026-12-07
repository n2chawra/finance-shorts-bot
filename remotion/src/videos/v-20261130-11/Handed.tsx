// "And instead of keeping the south, he handed it to Piedmont's king, Victor Emmanuel." Garibaldi stands near Naples
// holding a red flag over the glowing south; on "handed" he passes it north and the whole south turns Piedmont blue;
// a crown pops over Teano; Victor Emmanuel arrives on the map and takes it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Crown, Garibaldi as G, King, Map, Old, On, ORDER, Patch, TEANO, VENETIA, mix, type StateId, type StateLook } from "./props";

const Handed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ins = m.at("instead", 2), ke = m.at("keeping", 12), ha = m.at("handed", 36), ki = m.at("king", 62), vi = m.at("victor", 74);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1, join: 1 }; });
  st.papal = { k: 1 };
  st.south = { k: 1, glow: m.lerp([ke, ke + 10], [0, 0.9]) * (1 - m.lerp([ha, ha + 10], [0, 1])), join: m.lerp([ha + 2, ha + 26], [0, 1]), trace: m.lerp([ha + 2, ha + 30], [0, 1]) };
  const f = mix({ center: [14.8, 40.0], scale: 6200 }, { center: [14.1, 41.0], scale: 10500 }, m.lerp([ha - 4, ha + 16], [0, 1]) - m.lerp([vi, vi + 20], [0, 0.4]));
  const arrive = m.lerp([ki, vi + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Patch id="venH" ring={VENETIA} fill="#e9c46a" k={1} />
          <On at={[TEANO[0] + 0.25, TEANO[1] - 0.2]} draw={(x, y) => <G x={x} y={y} s={70 * Math.min(1, m.pop(ins, 12))} flag={m.t < ha + 10} t={m.t} armR={m.t >= ha ? [120, 20] : [40, 80]} />} />
          <On at={[TEANO[0] - 0.35 - 0.5 * (1 - arrive), TEANO[1] + 0.25 + 0.5 * (1 - arrive)]} draw={(x, y) => (m.t >= ki ? <King x={x} y={y} s={70} armR={m.t >= vi ? [-100, -20] : [10, 10]} /> : null)} />
          <On at={TEANO} draw={(x, y) => <Crown x={x} y={y - 260} s={70} k={m.pop(ki, 12)} />} />
          <MapLabel at={[16.0, 39.6]} text="THE SOUTH" size={54} k={m.pop(ke, 12) * (1 - m.lerp([ha + 20, ha + 30], [0, 1]))} />
          <MapLabel at={[TEANO[0] - 0.4, TEANO[1] + 0.95]} text="VICTOR EMMANUEL" size={46} k={m.pop(vi, 12)} type={m.lerp([vi, vi + 14], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Handed;
