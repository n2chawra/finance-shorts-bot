// "All {fact5} of its neighbours are landlocked too: Kazakhstan, Kyrgyzstan, Tajikistan, Afghanistan and Turkmenistan."
// A counter sign over Uzbekistan counts its neighbours; the camera pulls back and each neighbour paints in on its
// name, until the ring of borders round Uzbekistan closes with a padlock.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { LockRing, Map, On, Signpost, mix, type LL } from "./props";

const NEAR: { center: LL; scale: number } = { center: [63.5, 41.3], scale: 2600 };
const OUT: { center: LL; scale: number } = { center: [65.5, 40.5], scale: 1500 };
const N: { name: string; ev: string; fill: string; flag?: string; at: LL }[] = [
  { name: "Kazakhstan", ev: "kazakhstan", fill: "#00afca", at: [67, 48.3] },
  { name: "Kyrgyzstan", ev: "kyrgyzstan", fill: "#e8112d", flag: "Kyrgyzstan", at: [76.5, 42.9] },
  { name: "Tajikistan", ev: "tajikistan", fill: "#d9a441", flag: "Tajikistan", at: [72.5, 37.6] },
  { name: "Afghanistan", ev: "afghanistan", fill: "#8f6a4a", at: [66.5, 33.5] },
  { name: "Turkmenistan", ev: "turkmenistan", fill: "#2f8a55", at: [58.5, 38.6] },
];

type Params = { fig?: { n?: string } };

const Five: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ne = m.at("neighbours", 6), la = m.at("landlocked", 22), tu = m.at("turkmenistan", 120);
  const f = mix(NEAR, OUT, m.lerp([la - 2, la + 24], [0, 1]));
  const colors: Record<string, { fill: string; k: number; flag?: string; paint?: number; trace?: number; lift?: number }> = {
    Uzbekistan: { fill: "#1eb53a", k: 1, flag: "Uzbekistan", trace: 1, lift: 0.25 },
  };
  N.forEach((n) => {
    const e = m.at(n.ev, 200);
    colors[n.name] = { fill: n.fill, k: m.lerp([e, e + 12], [0, 0.85]), flag: n.flag, paint: m.lerp([e, e + 14], [0, 1]) };
  });
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map center={f.center} scale={f.scale} colors={colors}>
          {N.map((n) => <MapLabel key={n.name} at={n.at} text={n.name.toUpperCase()} size={48} k={m.pop(m.at(n.ev, 200) + 4, 12)} />)}
          <On at={[67, 46.6]} draw={(x, y) => m.t >= m.at("kazakhstan", 200) ? <g opacity={Math.min(1, m.pop(m.at("kazakhstan", 200), 12))}><FlagArt name="Kazakhstan" x={x - 66} y={y} w={132} h={88} /><rect x={x - 66} y={y} width={132} height={88} fill="none" stroke="#1d1a2b" strokeWidth={4} /></g> : null} />
          <LockRing c={[66.5, 41.0]} rx={17} ry={8.5} k={m.lerp([tu, tu + 16], [0, 1])} shut={m.lerp([tu + 14, tu + 20], [0, 1])} color="#ffb703" />
        </Map>
      </View>
      <Signpost x={540} y={640} w={580} text={`${countText(fig.n ?? "", m.lerp([ne, ne + 20], [0, 1]))} NEIGHBOURS`} size={52} k={m.pop(ne, 11)} flag="Uzbekistan" />
    </Stage>
  );
};
export default Five;
