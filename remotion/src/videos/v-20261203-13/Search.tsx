// "So who has to take in the most? Not a big, empty country like Australia. A country you can barely find on the
// map." The camera glides east over the Pacific; a question mark bobs on the sea; the routes from India stretch out
// over the water; the camera swings over Australia (its empty middle glows, AUSTRALIA writes on and is crossed out);
// a magnifying glass sweeps the ocean and stops on a few specks, which glow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Atoll, Glass, Map, On, QMark, TUVALU, mix, type Frame } from "./props";

const START: Frame = { center: [110, 0], scale: 330 };
const OZ: Frame = { center: [140, -20], scale: 430 };
const SEEK: Frame = { center: [166, -14], scale: 560 };

const Search: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("so", 2), wh = m.at("who", 8), ta = m.at("take", 16), mo = m.at("most", 26), no = m.at("not", 36), em = m.at("empty", 48), au = m.at("australia", 60), ba = m.at("barely", 84), fi = m.at("find", 94), ma = m.at("map", 104);
  const f = mix(mix(START, OZ, m.lerp([so, no + 14], [0, 1])), SEEK, m.lerp([au + 14, ba + 10], [0, 1]));
  const oz = m.lerp([em, em + 10], [0, 1]) * (1 - m.lerp([ba, ba + 10], [0, 1]));
  const sweep = m.lerp([ba, fi], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} india="#f6a04d" colors={{ Australia: { fill: "#e9c27a", k: oz, trace: m.lerp([em, em + 24], [0, 1]), flag: "Australia" } }}>
          <MapRoute via={[[88, 10], [120, -5], [160, -10]]} k={m.lerp([ta, ta + 30], [0, 1])} color="#fff3b0" width={6} />
          <MapLabel at={[134, -24]} text="AUSTRALIA" size={60} k={m.pop(au, 12) * (1 - m.lerp([ba, ba + 8], [0, 1]))} />
          <On at={[134, -24]} draw={(x, y) => {
            const k = m.lerp([au + 8, au + 18], [0, 1]) * (1 - m.lerp([ba, ba + 8], [0, 1]));
            return k > 0 ? <path d={`M${x - 200},${y - 60} L${x - 200 + 400 * k},${y - 60 + 120 * k}`} stroke="#c0392b" strokeWidth={16} strokeLinecap="round" /> : null;
          }} />
          {TUVALU.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <Atoll x={x} y={y} s={24} k={m.pop(fi + i, 12)} t={m.t} glow={m.pulse(ma + i, 14) + 0.4} />} />)}
          <On at={[150, 0]} draw={(x, y) => <QMark x={x} y={y} size={120} k={m.pop(wh, 12) * (1 - m.lerp([no, no + 10], [0, 1]))} t={m.t} />} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Glass x={300 + 305 * sweep} y={760 + 200 * sweep - 90 * Math.sin(sweep * Math.PI)} r={150} k={m.lerp([ba - 4, ba + 6], [0, 1])} />
      </svg>
    </Stage>
  );
};
export default Search;
