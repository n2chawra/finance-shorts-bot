// "Start with India, home to {india} people, more than any other country on Earth, packed into its cities." The camera
// dives into South Asia; India's flag goes up on Delhi; the crowds swell round Delhi, Mumbai and Kolkata; the sign drops
// in with the figure; the neighbours dim; the crowd squeezes tighter and the city pins pulse.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { ASIA, Crowd, DELHI, INDIA_F, INDIA_PEOPLE, KOLKATA, MUMBAI, Map, On, Pole, Sign, mix } from "./props";

type Params = { fig?: { india?: string } };
const NEIGHBOURS = ["China", "Pakistan", "Nepal", "Bangladesh", "Myanmar", "Afghanistan", "Bhutan", "Sri Lanka"];

const India: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const india = (p.beat.params as Params).fig?.india ?? "";
  const st = m.at("start", 2), ind = m.at("india", 8), ho = m.at("home", 16), pe = m.at("people", 46), mo = m.at("more", 54), ot = m.at("other", 64), co = m.at("country", 72), pa = m.at("packed", 90), ci = m.at("cities", 104);
  const f = mix(ASIA, INDIA_F, m.lerp([st, ind + 20], [0, 1]));
  const dim = m.lerp([ot, ot + 12], [0, 1]);
  const colors = Object.fromEntries(NEIGHBOURS.map((n) => [n, { fill: "#9a9488", k: dim * 0.8 }]));
  const squeeze = 1 - 0.25 * m.lerp([pa, pa + 14], [0, 1]);
  const pts = INDIA_PEOPLE.map(([lo, la]) => [79 + (lo - 79) * squeeze, 22 + (la - 22) * squeeze] as [number, number]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.04 + m.lerp([0, m.end], [0, 0.05]) + m.wave(70, 0.006)}>
        <Map f={f} colors={colors} india={m.t > ind ? "#f6a04d" : "#f2b56b"} detail="50m">
          <Crowd pts={pts} s={(13 + 5 * m.lerp([ho, ho + 16], [0, 1])) * (1 + 0.12 * m.pulse(pe, 10) + 0.1 * m.pulse(co, 10))} t={m.t} />
          {[DELHI, MUMBAI, KOLKATA].map((c, i) => <MapPin key={i} at={c} k={m.pop(ho + i * 4, 12)} r={20 + 8 * m.pulse(ci + i * 3, 10)} />)}
          <MapLabel at={[77.2, 30.4]} text="DELHI" size={44} k={m.pop(ho + 2, 12)} />
          <MapLabel at={[72.9, 17.4]} text="MUMBAI" size={44} k={m.pop(ho + 6, 12)} />
          <MapLabel at={[88.4, 20.8]} text="KOLKATA" size={44} k={m.pop(ho + 10, 12)} />
          <On at={[80.5, 24.5]} draw={(x, y) => <Pole x={x} y={y} flag="India" k={m.pop(ind, 12)} t={m.t} s={1.6 + 0.2 * m.pulse(ind + 6, 10)} />} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={420} label="PEOPLE IN INDIA" value={countText(india, m.lerp([ho, ho + 26], [0, 1]))} k={m.pop(ho - 4, 12)} pulse={m.pulse(mo, 10)} w={540} />
      </svg>
    </Stage>
  );
};
export default India;
