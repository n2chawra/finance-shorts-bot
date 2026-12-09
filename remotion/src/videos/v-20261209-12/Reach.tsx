// "One country, two pieces, with the whole Mediterranean between them." Chad and Romania fill with one shared colour,
// a pin on each piece, both lift, a dashed link draws across the sea, the Balkans, the sea and Libya are named and a truck rides the link.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute } from "../../flat/map";
import { AFRO_EU, Map, SEA } from "./props";

const SHARED = "#3b5fb0";
const VIA: [number, number][] = [[25, 44.5], [23.5, 41], [21, 36.5], [19, 30], [19, 16]];

const Reach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const on = m.at("one", 2), tw = m.at("two", 12), pi = m.at("pieces", 18), ba = m.at("balkans", 28), me = m.at("mediterranean", 40), li = m.at("libya", 52), be = m.at("between", 62);
  const kk = m.lerp([on, on + 14], [0, 1]);
  const lift = m.lerp([pi, pi + 10], [0, 0.5]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([0, m.end], [0.98, 1.04])} cy={m.lerp([me, m.end], [960, 900])}>
        <Map w={p.tl.width} h={p.tl.height} center={AFRO_EU.center} scale={AFRO_EU.scale * 0.95}
          colors={{ Chad: kk > 0.5 ? { fill: SHARED, k: 1, lift } : { fill: "#002664", k: 1, flag: "Chad" }, Romania: kk > 0.5 ? { fill: SHARED, k: 1, lift } : { fill: "#fcd116", k: 1, flag: "Romania" }, Libya: { fill: "#239e46", k: m.lerp([li - 2, li + 8], [0, 1]), flag: "Libya", trace: m.lerp([li, li + 16], [0, 1]) } }}>
          <MapPin at={[25, 45.8]} k={m.pop(tw)} color="#ffd84a" r={26} hit={pi} />
          <MapPin at={[18.7, 15.4]} k={m.pop(tw + 5)} color="#ffd84a" r={26} hit={pi} />
          <MapRoute via={VIA} k={m.lerp([ba, li + 10], [0, 1])} color="#ffffff" width={12} mover={m.t > be ? (x, y, a) => (
            <g transform={`translate(${x} ${y}) rotate(${a})`}>
              <rect x={-34} y={-14} width={46} height={28} rx={4} fill="#f4e9cf" stroke="#1d1a2b" strokeWidth={5} />
              <rect x={12} y={-12} width={22} height={24} rx={4} fill="#3b5fb0" stroke="#1d1a2b" strokeWidth={5} />
            </g>
          ) : undefined} />
          <MapLabel at={[23.5, 41.5]} text="BALKANS" size={50} k={m.pop(ba)} type={m.lerp([ba, ba + 14], [0, 1])} />
          <MapLabel at={[17, 35.5]} text="MEDITERRANEAN" size={50} k={m.pop(me)} type={m.lerp([me, me + 18], [0, 1])} />
          <MapLabel at={[17.5, 27]} text="LIBYA" size={50} k={m.pop(li)} type={m.lerp([li, li + 12], [0, 1])} hit={be} />
        </Map>
      </View>
    </Stage>
  );
};
export default Reach;
