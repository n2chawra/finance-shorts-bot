// "Every coast comes with a belt of sea its country controls: the fish, the oil and the seabed." Close on Australia
// in its flag: its coast glows, a belt of sea draws round it and fills pale; a shoal of fish swims through it, an oil
// rig rises on it and a dredger drops its bucket to the seabed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Belt as Zone, Dredger, Fish, Map, On, Pole, Rig, mix } from "./props";

const BeltBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ev = m.at("every", 2), co = m.at("coast", 10), be = m.at("belt", 24), ct = m.at("controls", 40), fi = m.at("fish", 60), oi = m.at("oil", 72), sb = m.at("seabed", 86);
  const f = mix({ center: [138, -27], scale: 900 }, { center: [128, -25], scale: 1050 }, m.lerp([fi - 4, sb + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} lon0={0} colors={{ Australia: { fill: "#3a5a9a", k: 1, flag: "Australia", trace: m.lerp([co, co + 30], [0, 1]) } }}>
          <Zone name="Australia" at={[134, -25]} look={{ dots: m.lerp([be, be + 18], [0, 1]), glow: m.pulse(ct, 16) }} />
          <On at={[124, -16]} draw={(x, y) => <Pole x={x + 20} y={y + 40} flag="Australia" k={m.pop(ct, 12)} t={m.t} s={1.2} />} />
          <On at={[154.5, -29]} draw={(x, y) => <Fish x={x} y={y} s={44} k={m.pop(fi, 10)} t={m.t} />} />
          <On at={[114.8, -21.5]} draw={(x, y) => <Rig x={x - 20} y={y + 30} s={130} k={m.pop(oi, 12)} t={m.t} />} />
          <On at={[133, -36.3]} draw={(x, y) => <Dredger x={x} y={y} s={120} k={m.pop(sb - 6, 10)} drop={m.lerp([sb, sb + 18], [0, 1])} t={m.t} />} />
          <MapLabel at={[134, -24]} text="AUSTRALIA" size={60} k={m.pop(ev, 12)} />
        </Map>
      </View>
    </Stage>
  );
};
export default BeltBeat;
