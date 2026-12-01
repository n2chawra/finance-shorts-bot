// "Both its neighbours, Switzerland and Austria, have no coast of their own." Liechtenstein glows; Switzerland and
// Austria paint in with their flags and names; NO COAST signs drop onto both while the far coasts flash.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { CoastGlow, Cross, Map, On, Signpost, mix, type LL } from "./props";
import { COASTS, WIDE } from "./Alps";

const NEAR: { center: LL; scale: number } = { center: [11.2, 46.6], scale: 5200 };

const Ring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bo = m.at("both", 2), sw = m.at("switzerland", 20), au = m.at("austria", 40), co = m.at("coast", 70);
  const f = mix(WIDE, NEAR, m.lerp([sw - 4, sw + 22], [0, 1]) - 0.35 * m.lerp([co, co + 20], [0, 1]));
  const flash = 0.5 + 0.5 * Math.sin(m.t / 4);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map center={f.center} scale={f.scale} colors={{
          Liechtenstein: { fill: "#ce1126", k: 1, flag: "Liechtenstein", trace: 1, lift: 0.25 + 0.2 * m.pulse(bo + 6, 10) },
          Switzerland: { fill: "#d52b1e", k: m.lerp([sw, sw + 14], [0.3, 1]), trace: m.lerp([bo, bo + 20], [0, 1]), flag: "Switzerland", paint: m.lerp([sw, sw + 16], [0, 1]) },
          Austria: { fill: "#ed2939", k: m.lerp([au, au + 14], [0.3, 1]), trace: m.lerp([bo + 4, bo + 24], [0, 1]), flag: "Austria", paint: m.lerp([au, au + 16], [0, 1]) },
        }}>
          {COASTS.map((c, i) => <CoastGlow key={i} via={c} k={m.t >= co ? flash : 0.6} t={m.t} />)}
          <MapLabel at={[8.2, 47.6]} text="SWITZERLAND" size={52} k={m.pop(sw + 6, 12)} type={m.lerp([sw + 6, sw + 22], [0, 1])} />
          <MapLabel at={[14.2, 47.85]} text="AUSTRIA" size={56} k={m.pop(au + 6, 12)} type={m.lerp([au + 6, au + 20], [0, 1])} />
          <On at={[8.0, 46.5]} draw={(x, y) => <Signpost x={x} y={y} w={330} text="NO COAST" size={52} k={m.pop(co, 11)} />} />
          <On at={[14.3, 46.95]} draw={(x, y) => <Signpost x={x} y={y} w={330} text="NO COAST" size={52} k={m.pop(co + 6, 11)} />} />
          <On at={[13.0, 44.6]} draw={(x, y) => <Cross x={x} y={y} r={40} k={m.pop(co + 12, 11)} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Ring;
