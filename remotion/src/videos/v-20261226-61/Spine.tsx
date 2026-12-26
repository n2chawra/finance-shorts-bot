// Spine: "केरलम पार, दिल्ली पार," Argentina keeps climbing north up India's spine as the camera rides with it from the
// cape (where the last beat left it) to the north. On "केरलम" Keralam lights up under Argentina (a saffron fill and a
// gold line round it, Argentina see-through so it shows) with its pin bouncing and its tag; on "दिल्ली" Delhi lights the same way with a ring round it,
// and Keralam's tag leaves as the camera passes it. The land tube keeps rising.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Ring } from "../../flat/life";
import type { StateFx } from "../../flat/india";
import { Argentina, DELHI, F, IndiaView, KERALAM, Meter, OnMap, Rim, TUBE, Tag, lerpFrame } from "./props";

const Spine: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ke = m.at("s0", 1), de = m.at("s1", 44);
  const up = m.lerp([0, m.end], [0, 1]);
  const lat = 9 + 9 * up;
  const frame = lerpFrame(F.cape, F.north, m.lerp([ke + 6, de + 8], [0, 1]));
  const lit = (from: number): StateFx => ({ fill: "#f2a33a", paint: m.lerp([from, from + 12], [0, 1]), trace: m.lerp([from, from + 16], [0, 1]), traceColor: "#ffd84a", lift: 0.5 * m.pulse(from + 8, 10) });
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.01) + 0.03 * m.pulse(ke + 4, 8) + 0.03 * m.pulse(de + 4, 8)}>
        <IndiaView frame={frame} t={m.t} states={{ Kerala: lit(ke), Delhi: lit(de - 2) }}>
          <Rim k={1} o={0.55} />
          <Argentina lat={lat} lift={0.3 + 0.2 * m.pulse(de + 2, 10)} o={0.62} hit={de + 2} />
          <MapPin at={KERALAM} k={m.pop(ke, 10)} hit={ke + 6} />
          <MapPin at={DELHI} k={m.pop(de - 4, 10)} hit={de + 4} />
          <OnMap at={KERALAM}>{(x, y) => <Ring x={x} y={y} r={56} k={m.lerp([ke, ke + 6], [0, 1]) * (1 - m.lerp([de - 10, de], [0, 1]))} color="#ffd84a" width={8} hit={ke + 8} />}</OnMap>
          <OnMap at={DELHI}>{(x, y) => <Ring x={x} y={y} r={56} k={m.lerp([de, de + 6], [0, 1])} color="#ffd84a" width={8} hit={de + 8} />}</OnMap>
          <OnMap at={KERALAM}>{(x, y) => <Tag x={x - 170} y={Math.min(y - 80, 1300)} k={m.pop(ke + 2, 10) * (1 - m.lerp([de - 8, de], [0, 1]))} text="केरलम पार" bg="#ffffff" size={52} />}</OnMap>
          <OnMap at={DELHI}>{(x, y) => <Tag x={x - 160} y={y - 90} k={m.pop(de, 10)} text="दिल्ली पार" bg="#ffffff" size={52} />}</OnMap>
        </IndiaView>
        <Meter id="land" x={TUBE.land} k={1} level={0.16 + 0.32 * up} t={m.t} label="ज़मीन" hit={de + 4} />
        <Meter id="people" x={TUBE.people} k={1} level={0} t={m.t} label="लोग" color="#f2a33a" q={1} />
      </View>
    </Stage>
  );
};
export default Spine;
