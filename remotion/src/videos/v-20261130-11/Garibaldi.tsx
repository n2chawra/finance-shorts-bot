// "Then Garibaldi landed in Sicily with a band of volunteers in red shirts, and marched all the way to Naples."
// Garibaldi steps off a ship at Marsala; SICILY writes on; volunteers follow him ashore; their shirts flash red; a red
// route draws across Sicily and up the toe as they march; a pin drops on Naples.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute } from "../../flat/map";
import { Garibaldi as G, MARSALA, Map, NAPLES, Old, On, ORDER, Patch, SOUTH, Ship, Soldier, VENETIA, mix, type LL, type StateId, type StateLook } from "./props";

const ROUTE: LL[] = [MARSALA, [13.36, 38.12], [15.55, 38.2], [15.65, 38.1], [16.2, 38.9], [15.8, 40.0], [15.2, 40.5], NAPLES];
const along = (k: number): LL => {
  const n = ROUTE.length - 1, u = Math.max(0, Math.min(0.999, k)) * n, i = Math.floor(u), t = u - i;
  const a = ROUTE[i]!, b = ROUTE[i + 1]!;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};

const Garibaldi: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ga = m.at("garibaldi", 4), si = m.at("sicily", 18), vo = m.at("volunteers", 34), re = m.at("red", 46), ma = m.at("marched", 62), na = m.at("naples", 96);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1, join: 1 }; });
  st.papal = { k: 1 };
  st.south = { k: 1, glow: m.lerp([si, si + 10], [0, 0.8]) - m.lerp([ma, ma + 10], [0, 0.8]) };
  const go = m.lerp([ma, na], [0, 1]);
  const f = mix(mix({ center: [12.9, 37.9], scale: 9500 }, SOUTH, m.lerp([ma - 4, ma + 22], [0, 1])), { center: [14.6, 39.6], scale: 6400 }, m.lerp([na - 6, na + 14], [0, 1]));
  const ship = m.lerp([0, ga], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Patch id="venG" ring={VENETIA} fill="#e9c46a" k={1} />
          <On at={[11.6 + 0.7 * ship, 37.85]} draw={(x, y) => <Ship x={x} y={y} s={120} rock={Math.sin(m.t / 8) * 4} />} />
          <MapRoute via={ROUTE} k={go} color="#e8453c" width={12} />
          {[1, 2, 3, 4].map((i) => (
            <On key={i} at={m.t < ma ? [MARSALA[0] + 0.12 * i, MARSALA[1] - 0.05 * (i % 2)] : along(go - 0.03 * i)} draw={(x, y) => (m.t >= vo + i * 2 ? <Soldier x={x} y={y} s={50} coat={m.t >= re ? "#c8102e" : "#8a7a6a"} hat="#1d1a2b" step={m.t > ma ? m.t / 3 + i : 0} /> : null)} />
          ))}
          <On at={m.t < ma ? [MARSALA[0] + 0.05, MARSALA[1] + 0.02] : along(go)} draw={(x, y) => (m.t >= ga ? <G x={x} y={y} s={62 * Math.min(1, m.pop(ga, 12))} step={m.t > ma ? m.t / 3 : 0} /> : null)} />
          <MapLabel at={[14.0, 37.45]} text="SICILY" size={60} k={m.pop(si, 12)} type={m.lerp([si, si + 12], [0, 1])} />
          <MapLabel at={[12.6, 38.9]} text="GARIBALDI" size={50} k={m.pop(ga + 4, 12) * (1 - m.lerp([ma, ma + 10], [0, 1]))} />
          <MapPin at={NAPLES} k={m.pop(na, 12)} color="#e8453c" r={30} />
          <MapLabel at={[NAPLES[0] - 0.9, NAPLES[1] + 0.35]} text="NAPLES" size={54} k={m.pop(na + 2, 12)} type={m.lerp([na + 2, na + 12], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Garibaldi;
