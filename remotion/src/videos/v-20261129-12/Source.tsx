// "The Mekong starts as melting snow high on the Tibetan Plateau, inside China." A pin drops on the source; snowy peaks
// rise round it; drips run off the snow into a thin blue line; TIBETAN PLATEAU writes on; China's border traces.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Map, On, Peak, River, SOURCE, mix, type Frame } from "./props";

const A: Frame = { center: [95.6, 32.2], scale: 6500 };
const B: Frame = { center: [95.2, 32.9], scale: 9000 };
const PEAKS: [number, number, number][] = [[-330, -40, 120], [-180, -150, 95], [200, -120, 110], [330, 20, 90], [-60, 170, 80], [140, 150, 100]];

const Source: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const st = m.at("starts", 2), me = m.at("melting", 16), sn = m.at("snow", 26), ti = m.at("tibetan", 44), ch = m.at("china", 64);
  const f = mix(A, B, m.lerp([sn - 4, sn + 20], [0, 1]) - 0.5 * m.lerp([ch, ch + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ China: { fill: "#de2910", k: 0.25, trace: m.lerp([ch, ch + 24], [0, 1]) } }}>
          <River t={m.t} k={m.lerp([sn, sn + 30], [0.02, 0.06])} width={10} />
          <On at={SOURCE} draw={(x, y) => (
            <g>
              {PEAKS.map(([dx, dy, s], i) => <Peak key={i} x={x + dx} y={y + dy} s={s} k={m.pop(me + i * 3, 12)} />)}
            </g>
          )} />
          <MapPin at={SOURCE} k={m.pop(st, 12)} r={30} />
          <MapLabel at={[96.6, 34.6]} text="TIBETAN PLATEAU" size={58} k={m.pop(ti, 12)} type={m.lerp([ti, ti + 16], [0, 1])} />
          <MapLabel at={[97.4, 31.0]} text="CHINA" size={56} k={m.pop(ch + 4, 12)} type={m.lerp([ch + 4, ch + 14], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Source;
