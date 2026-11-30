// "First, Piedmont teamed up with France, and together they drove Austria out of Lombardy." A sword pin stamps on
// Lombardy; Piedmont's blue soldiers line up; French soldiers march in under their flag; the lines join and push east;
// the Austrian soldier backs off; Lombardy turns blue (Venice stays Austrian).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BLUE, Map, Old, On, ORDER, Patch, Pole, Soldier, Sword, VENETIA, mix, type StateId, type StateLook } from "./props";

const War: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fi = m.at("first", 2), pi = m.at("piedmont", 10), fr = m.at("france", 26), to = m.at("together", 40), dr = m.at("drove", 54), lo = m.at("lombardy", 72);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1 }; });
  st.piedmont = { k: 1, glow: m.pulse(pi + 4, 10) };
  st.austria = { k: 1, join: m.lerp([lo, lo + 14], [0, 1]), trace: m.lerp([lo, lo + 20], [0, 1]) };
  const push = m.lerp([dr, dr + 30], [0, 1]);
  const f = mix({ center: [9.4, 45.0], scale: 9000 }, { center: [9.6, 45.2], scale: 11500 }, m.lerp([dr - 4, dr + 16], [0, 1]) - m.lerp([lo + 6, lo + 24], [0, 0.6]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Patch id="ven" ring={VENETIA} fill="#e9c46a" k={1} />
          <On at={[9.4, 45.75]} draw={(x, y) => <Sword x={x} y={y} s={90} k={m.pop(fi, 12)} />} />
          {[0, 1, 2].map((i) => (
            <On key={`p${i}`} at={[8.35 + 0.6 * push, 45.65 - i * 0.32]} draw={(x, y) => (m.t >= pi + i * 2 ? <Soldier x={x} y={y} s={62} coat={BLUE} hat="#1d1a2b" step={m.t / 3 + i} /> : null)} />
          ))}
          {[0, 1, 2].map((i) => (
            <On key={`f${i}`} at={[7.0 + 1.6 * m.lerp([fr, to + 10], [0, 1]) + 0.6 * push, 45.55 - i * 0.32]} draw={(x, y) => (m.t >= fr ? <Soldier x={x} y={y} s={62} coat="#2b4a9a" hat="#c8102e" step={m.t / 3 + i} /> : null)} />
          ))}
          <On at={[7.3 + 1.6 * m.lerp([fr, to + 10], [0, 1]), 46.05]} draw={(x, y) => <Pole x={x} y={y} flag="France" k={m.pop(fr, 12)} t={m.t} s={0.9} />} />
          <On at={[10.1 + 1.0 * push, 45.4]} draw={(x, y) => <Soldier x={x} y={y} s={66} coat="#f4ecd8" hat="#1d1a2b" step={push > 0 && push < 1 ? m.t / 3 : 0} face={push > 0 ? 1 : -1} />} />
          <MapLabel at={[7.75, 44.7]} text="PIEDMONT" size={50} k={m.pop(pi, 12)} type={m.lerp([pi, pi + 12], [0, 1])} />
          <MapLabel at={[6.95, 45.6]} text="FRANCE" size={50} k={m.pop(fr, 12) * (1 - m.lerp([dr - 8, dr], [0, 1]))} type={m.lerp([fr, fr + 12], [0, 1])} />
          <MapLabel at={[9.75, 45.95]} text="LOMBARDY" size={54} k={m.pop(lo, 12)} type={m.lerp([lo, lo + 12], [0, 1])} fill={m.t >= lo ? "#ffffff" : "#ffe08a"} />
          <MapLabel at={[10.9, 46.2]} text="AUSTRIA" size={46} k={1} />
        </Map>
      </View>
    </Stage>
  );
};
export default War;
