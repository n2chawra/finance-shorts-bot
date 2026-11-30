// "The Pope ruled the middle, from Bologna down to Rome." The Pope's crossed keys drop onto the middle of the boot;
// his lands light gold; pins drop on Bologna and Rome as their names write on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { BOLOGNA_PIN, Keys, MIDDLE, Map, Old, On, ORDER, ROME, Patch, STATES, mix, type StateId, type StateLook } from "./props";

const Pope: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const po = m.at("pope", 2), mi = m.at("middle", 14), bo = m.at("bologna", 30), ro = m.at("rome", 46);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1 }; });
  const lit = m.lerp([mi, mi + 12], [0, 1]);
  st.papal = { k: 1, glow: lit, lift: lit, trace: m.lerp([mi, mi + 24], [0, 1]) };
  st.romagna = { k: 1, glow: lit, lift: lit, trace: m.lerp([mi, mi + 24], [0, 1]) };
  const f = mix(mix({ center: [10.6, 44.4], scale: 7600 }, MIDDLE, m.lerp([0, mi], [0, 1])), { center: [12.4, 42.9], scale: 6200 }, m.lerp([mi, ro + 10], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Patch id="auP" ring={STATES.austria.ring} k={0} flag="Austria" flagK={0.9} />
          <On at={[12.75, 43.1]} draw={(x, y) => <Keys x={x} y={y} s={130} k={m.pop(po, 12)} />} />
          <MapPin at={BOLOGNA_PIN} k={m.pop(bo, 12)} color="#e8453c" r={28} />
          <MapLabel at={[BOLOGNA_PIN[0], BOLOGNA_PIN[1] + 0.35]} text="BOLOGNA" size={52} k={m.pop(bo + 2, 12)} type={m.lerp([bo + 2, bo + 14], [0, 1])} />
          <MapPin at={ROME} k={m.pop(ro, 12)} color="#e8453c" r={28} />
          <MapLabel at={[ROME[0] - 0.1, ROME[1] - 0.3]} text="ROME" size={56} k={m.pop(ro + 2, 12)} type={m.lerp([ro + 2, ro + 12], [0, 1])} />
          <MapLabel at={[13.5, 42.0]} text="THE POPE" size={52} k={m.pop(mi + 4, 12)} />
        </Map>
      </View>
    </Stage>
  );
};
export default Pope;
