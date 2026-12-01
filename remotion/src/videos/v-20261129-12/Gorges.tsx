// "But China sits upstream, where the river drops through deep gorges in Yunnan." The camera flies back north up the
// river; an arrow points upstream to China; the river steps down through the mountains; ridges rise on both sides and
// the gorges darken; YUNNAN writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Map, On, Peak, River, WIDE, mix, type Frame } from "./props";

const G: Frame = { center: [99.4, 26.0], scale: 5200 };
const RIDGES: [number, number][] = [[98.4, 27.6], [98.6, 26.2], [98.8, 25.0], [99.9, 27.4], [100.1, 26.0], [100.6, 24.8], [99.3, 24.2], [98.2, 28.6]];

const Gorges: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bu = m.at("but", 2), up = m.at("upstream", 14), dr = m.at("drops", 34), de = m.at("deep", 50), go = m.at("gorges", 58), yu = m.at("yunnan", 74);
  const f = mix(WIDE, G, m.lerp([bu, dr + 10], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ China: { fill: "#de2910", k: 0.35 } }}>
          <River t={m.t} width={14} glow={m.pulse(dr + 6, 14)} />
          <MapRoute via={[[104.5, 15.0], [103.0, 18.6], [101.0, 22.0], [99.8, 24.6]]} k={m.lerp([up, up + 18], [0, 1]) * (1 - m.lerp([de, de + 10], [0, 1]))} color="#ffe08a" width={14} />
          {RIDGES.map((r, i) => <On key={i} at={r} draw={(x, y) => <Peak x={x} y={y} s={110} k={m.pop(de + i * 2, 12)} />} />)}
          <On at={[99.3, 26.0]} draw={(x, y) => <ellipse cx={x} cy={y} rx={90} ry={360} fill="#1d1a2b" opacity={0.25 * m.lerp([go, go + 12], [0, 1])} />} />
          <MapLabel at={[101.2, 25.3]} text="YUNNAN" size={60} k={m.pop(yu, 12)} type={m.lerp([yu, yu + 12], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Gorges;
