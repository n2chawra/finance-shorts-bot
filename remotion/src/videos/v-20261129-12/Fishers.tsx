// "Along the lower river, {fact6} rural people fish its wild catch, and the river's yearly rise and fall decides how much
// they land." The camera follows the lower river north through Cambodia; fishing boats and fishers appear on the banks;
// a sign counts the people; nets are cast; the river swells over its banks, then falls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Boat, Fisher, Map, On, River, Signpost, mix, type Frame } from "./props";

const A: Frame = { center: [105.6, 12.2], scale: 4300 };
const B: Frame = { center: [105.6, 14.2], scale: 4800 };
const SPOTS: [number, number][] = [[105.55, 13.0], [106.3, 12.4], [105.6, 14.6], [106.25, 14.0]];
type Params = { fig?: { people?: string } };

const Fishers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const al = m.at("along", 2), lo = m.at("lower", 14), ru = m.at("rural", 30), fi = m.at("fish", 50), ye = m.at("yearly", 80), ri = m.at("rise", 96), fa = m.at("fall", 112), ld = m.at("land", 130);
  const f = mix(A, B, m.lerp([al, fi + 20], [0, 1]));
  const swell = m.lerp([ye, ri + 10], [0, 1]) * (1 - m.lerp([fa, fa + 16], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Cambodia: { fill: "#032ea1", k: 0.3 }, Laos: { fill: "#002868", k: 0.25 } }}>
          <River t={m.t} width={14 + 26 * swell} glow={swell} />
          {SPOTS.map((s, i) => (
            <On key={i} at={s} draw={(x, y) => {
              const k = m.pop(lo + i * 4, 12);
              if (k <= 0) return null;
              return i % 2
                ? <g opacity={Math.min(1, k)}><Boat x={x} y={y} s={70} t={m.t + i * 5} color="#3f86c9" /></g>
                : <g opacity={Math.min(1, k)}><Fisher x={x - 70} y={y + 10} s={90} cast={m.lerp([fi + i * 3, fi + i * 3 + 12], [0, 1]) * (1 - 0.6 * m.lerp([ld, ld + 10], [0, 1]))} t={m.t} color={i ? "#e07a3a" : "#3f86c9"} /></g>;
            }} />
          ))}
        </Map>
      </View>
      <Signpost x={540} y={640} w={520} text={`${countText(fig.people ?? "", m.lerp([ru, ru + 20], [0, 1]))} FISH`} size={58} k={m.pop(ru - 4, 11)} />
      {m.t >= ld ? [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${420 + i * 60},${1150 - 30 * m.pop(ld + i * 2, 10)} q14,-12 28,0 q-14,12 -28,0 Z`} fill="#c9d6e0" stroke="#1d1a2b" strokeWidth={3} />) : null}
    </Stage>
  );
};
export default Fishers;
