// "There is one catch to the west: the Caspian. Count it as a lake, since it reaches no ocean, and the lock holds."
// The camera pans west over Turkmenistan to the Caspian; its waves ripple and CASPIAN writes on; a LAKE sign drops on
// the water; a dashed route from the Caspian toward the ocean stops at the shore with a cross; the padlock snaps shut.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { CoastGlow, Cross, LockRing, Map, On, Signpost, Waves, mix, type LL } from "./props";

const EAST: { center: LL; scale: number } = { center: [60, 41], scale: 1700 };
const WEST: { center: LL; scale: number } = { center: [55.5, 41.5], scale: 1900 };

const Caspian: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("catch", 2), we = m.at("west", 14), cs = m.at("caspian", 30), kz = m.at("kazakhstan", 40), tk = m.at("turkmenistan", 46), la = m.at("lake", 52), oc = m.at("ocean", 78), ho = m.at("holds", 108);
  const f = mix(EAST, WEST, m.lerp([ca, cs + 10], [0, 1]) - 0.6 * m.lerp([ho - 10, ho + 16], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map center={f.center} scale={f.scale} colors={{
          Uzbekistan: { fill: "#1eb53a", k: 1, flag: "Uzbekistan", trace: 1 },
          Kazakhstan: { fill: "#00afca", k: 0.5 + 0.4 * m.lerp([kz, kz + 8], [0, 1]), lift: 0.3 * m.pulse(kz + 4, 10) },
          Turkmenistan: { fill: "#2f8a55", k: 0.5 + 0.4 * m.lerp([tk, tk + 8], [0, 1]), trace: m.lerp([ca, ca + 20], [0, 1]), lift: 0.3 * m.pulse(tk + 4, 10) },
        }}>
          <On at={[50.5, 44.0]} draw={(x, y) => <Waves x={x} y={y} t={m.t} n={6} gap={80} k={m.lerp([we, we + 12], [0, 1])} />} />
          <On at={[51.0, 39.5]} draw={(x, y) => <Waves x={x} y={y} t={m.t + 20} n={3} gap={70} k={m.lerp([we, we + 12], [0, 1])} />} />
          <MapLabel at={[51.2, 46.3]} text="CASPIAN" size={60} k={m.pop(cs, 12)} type={m.lerp([cs, cs + 14], [0, 1])} />
          <On at={[51.3, 38.6]} draw={(x, y) => <Signpost x={x} y={y} w={260} text="LAKE" size={62} k={m.pop(la, 11)} bg="#bfe6f0" />} />
          <CoastGlow via={[[50.3, 46.6], [51.5, 45.3], [52.8, 45.4], [53.2, 43.6], [51.3, 43.2], [52.6, 42.0]]} k={m.lerp([kz, kz + 10], [0, 1])} t={m.t} />
          <CoastGlow via={[[52.6, 42.0], [52.9, 41.0], [53.0, 40.0], [53.3, 39.2], [53.9, 37.8]]} k={m.lerp([tk, tk + 10], [0, 1])} t={m.t} />
          <MapRoute via={[[50.5, 40.2], [49.4, 40.5], [48.0, 41.0]]} k={m.lerp([oc, oc + 16], [0, 1])} color="#ffe08a" width={9} />
          <On at={[48.3, 41.0]} draw={(x, y) => <Cross x={x} y={y} r={34} k={m.pop(oc + 16, 11)} />} />
          <LockRing c={[63.3, 41.6]} rx={7.2} ry={4.0} k={1} shut={m.lerp([ho, ho + 6], [0, 1])} glow={m.pulse(ho + 4, 12)} color="#ffb703" />
        </Map>
      </View>
    </Stage>
  );
};
export default Caspian;
