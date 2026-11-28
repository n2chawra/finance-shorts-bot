// "And where is the other one? Right in the middle of Asia: Uzbekistan." The map slides east from Europe to Asia,
// a pin drops in the heart of the continent, ASIA writes on and the far coasts glow, then Uzbekistan's border traces
// round, its flag fills it and its name writes on as the camera dives onto it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { CoastGlow, Map, UZBEK, mix, type LL } from "./props";

const EU: { center: LL; scale: number } = { center: [14, 47], scale: 1500 };
const AS: { center: LL; scale: number } = { center: [62, 38], scale: 1100 };
const UZ: { center: LL; scale: number } = { center: [63.5, 41.3], scale: 2600 };
const SEAS: LL[][] = [
  [[48.0, 30.0], [50.5, 29.0], [52.5, 27.3], [56.0, 26.8], [57.5, 25.6], [61.5, 25.2], [66.5, 25.4], [68.5, 23.8]],
  [[27.5, 41.6], [29.0, 41.2], [31.5, 41.2], [35.0, 42.0], [38.0, 40.9], [41.5, 41.5]],
  [[52.0, 68.0], [56.0, 68.5], [60.0, 69.6], [66.0, 69.0], [70.0, 72.5]],
];

const Other: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("where", 2), ot = m.at("other", 10), ea = m.at("east", 22), mi = m.at("middle", 34), as = m.at("asia", 46), uz = m.at("uzbekistan", 62);
  const a = mix(EU, AS, m.lerp([wh, ot + 18], [0, 1]));
  const drift = m.lerp([ea, ea + 20], [0, 1.5]);
  const f0 = mix(a, UZ, m.lerp([uz - 6, uz + 22], [0, 1]));
  const f = { center: [f0.center[0] + drift * (1 - m.lerp([uz - 6, uz + 22], [0, 1])), f0.center[1]] as LL, scale: f0.scale };
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map center={f.center} scale={f.scale} colors={{
          Uzbekistan: { fill: "#1eb53a", k: m.lerp([uz, uz + 16], [0, 1]), flag: "Uzbekistan", trace: m.lerp([uz, uz + 26], [0, 1]), lift: 0.25 },
          Liechtenstein: { fill: "#ce1126", k: 1 },
        }}>
          {SEAS.map((s, i) => <CoastGlow key={i} via={s} k={m.lerp([as, as + 16], [0, 1])} t={m.t} />)}
          <MapPin at={UZBEK} k={m.pop(mi, 12)} r={30} />
          <MapLabel at={[72, 47]} text="ASIA" size={84} k={m.pop(as, 12) * (1 - m.lerp([uz, uz + 14], [0, 1]))} type={m.lerp([as, as + 12], [0, 1])} />
          <MapLabel at={[63.6, 43.9]} text="UZBEKISTAN" size={64} k={m.pop(uz + 6, 12)} type={m.lerp([uz + 6, uz + 22], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Other;
