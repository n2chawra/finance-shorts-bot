// "Desert or delta: where would you live? Past that green line, it's empty sand as far as you can see." The desert lights
// up on one side, the delta on the other, a question-mark ball bounces between them; on "Past" the camera pulls back over
// the whole country, the dark paint lifting off as the dunes roll back, settling on the hook's map of Egypt.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Crowd, DeltaCrowd, Dunes, EG_FILL, Green, Map, On, PaintOut, QMark, River, Sea, SEA, VALLEY, mixF } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const de = m.at("desert", 2), dl = m.at("delta", 22), li = m.at("live", 40), wh = m.at("where", 12), pa = m.at("past", 60), gn = m.at("green", 72), em = m.at("empty", 86), sd = m.at("sand", 96), fa = m.at("far", 104), se = m.at("see", 110);
  const f = mixF({ center: [29.6, 28.6], scale: 7000 }, { center: [30.4, 25.6], scale: 4300 }, m.lerp([pa, se + 10], [0, 1]));
  const lift = m.lerp([pa, em + 6], [1, 0]);
  const side = m.t < dl ? 0 : 1;
  const bx = m.lerp([li, li + 30], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 } }}>
          <Sea />
          <Dunes t={m.t + (m.t > em ? (m.t - em) * 2 : 0)} o={(1 - 0.5 * lift) * (1 + 0.1 * m.pulse(sd, 12))} />
          {lift > 0 ? <PaintOut wx={2000} ex={2000} o={0.5 * lift} /> : null}
          <Green k={1} d={1} w={30} glow={(side ? 0.8 * m.pulse(dl, 20) + 0.2 : 0) + 0.8 * m.pulse(gn, 16)} />
          <River path={VALLEY} k={1} w={8} t={m.t} />
          <Crowd path={VALLEY} n={70} k={1} t={m.t} s={11} spread={16} />
          <DeltaCrowd n={60} k={1} t={m.t} s={11} />
          <MapLabel at={[27.0, 28.6]} text="DESERT" size={60} k={m.pop(de)} hit={fa} />
          <MapLabel at={[31.0, 31.9]} text="DELTA" size={60} k={m.pop(dl)} hit={dl} />
          <On at={[29.3 + 1.6 * Math.sin(bx * Math.PI * 2), 29.6]} draw={(x, y) => <QMark x={x} y={y - Math.abs(Math.sin(m.t / 6)) * 30} size={100} k={m.pop(wh) * (1 - m.lerp([pa + 10, pa + 20], [0, 1]))} t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
