// "That's where the people are: Cairo, Alexandria, and farm towns along both banks." Close on the delta's tip and the
// valley: crowds pour onto the green; Cairo's towers rise at the tip, Alexandria's on the coast; small farm towns pop up
// in a line south along the river as the camera follows them down; both banks light up with houses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ALEX, CAIRO, Crowd, DeltaCrowd, Dunes, EG_FILL, Green, Houses, Map, On, River, Sea, SEA, Towers, VALLEY, lerpLL, mixF, type LL } from "./props";

const TOWNS: LL[] = [0.92, 0.86, 0.8, 0.74, 0.68, 0.62].map((u) => lerpLL(VALLEY, u));

const Cities: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pe = m.at("people", 4), ca = m.at("cairo", 26), al = m.at("alexandria", 44), fa = m.at("farm", 66), to = m.at("towns", 78), ba = m.at("banks", 96);
  const f = mixF({ center: [30.9, 30.4], scale: 13000 }, { center: [31.0, 28.9], scale: 9500 }, m.lerp([fa - 4, ba], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 } }}>
          <Sea />
          <Dunes t={m.t} o={0.8} />
          <Green k={1} d={1} w={52} glow={0.6 * m.pulse(ba, 16)} />
          <River path={VALLEY} k={1} w={12} t={m.t} />
          <Crowd path={VALLEY} n={90} from={0.55} to={1} k={m.lerp([pe, pe + 30], [0, 1])} t={m.t} s={14} spread={20} seed="c2" />
          <DeltaCrowd n={70} k={m.lerp([pe, pe + 30], [0, 1])} t={m.t} s={14} />
          <On at={CAIRO} draw={(x, y) => <Towers x={x} y={y + 10} s={180} k={m.lerp([ca, ca + 14], [0, 1])} n={7} seed="cairo" />} />
          <On at={ALEX} draw={(x, y) => <Towers x={x + 20} y={y + 10} s={130} k={m.lerp([al, al + 14], [0, 1])} n={5} seed="alex" color="#f4f0e6" />} />
          {TOWNS.map((ll, i) => <On key={i} at={ll} draw={(x, y) => <Houses x={x + (i % 2 ? 50 : -50)} y={y} s={60} k={m.lerp([fa + i * 4, fa + i * 4 + 10], [0, 1])} seed={`t${i}`} />} />)}
          {TOWNS.map((ll, i) => <On key={`b${i}`} at={ll} draw={(x, y) => <Houses x={x + (i % 2 ? -50 : 50)} y={y + 20} s={52} k={m.lerp([ba + i * 3, ba + i * 3 + 10], [0, 1])} n={2} seed={`b${i}`} />} />)}
          <MapLabel at={[CAIRO[0] + 0.9, CAIRO[1] - 0.15]} text="CAIRO" size={56} k={m.pop(ca)} hit={ca} />
          <MapLabel at={[ALEX[0] - 0.1, ALEX[1] + 0.55]} text="ALEXANDRIA" size={52} k={m.pop(al)} hit={al} />
        </Map>
      </View>
    </Stage>
  );
};
export default Cities;
