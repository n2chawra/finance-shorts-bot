// "Within a year, just {fact2} states were left, counting tiny San Marino." Piedmont's blue sweeps over the joined
// pieces; the camera pulls out to the whole boot; a tally board counts to the figure as the four big states pulse;
// the camera eases toward a tiny dot and a pin drops on San Marino as its name writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { BOOT, Map, Old, On, ORDER, Patch, SAN_MARINO, Tally, VENETIA, mix, type StateId, type StateLook } from "./props";

type Params = { fig?: { left?: string } };

const Five: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const left = (p.beat.params as Params).fig?.left ?? "";
  const wi = m.at("within", 2), ye = m.at("year", 12), le = m.at("left", 30), ti = m.at("tiny", 52), ma = m.at("marino", 66);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1, join: 1, glow: m.pulse(wi + 6, 12) }; });
  st.papal = { k: 1, glow: m.pulse(le + 8, 10) };
  st.south = { k: 1, glow: m.pulse(le + 12, 10) };
  st.piedmont = { k: 1, join: 1, glow: m.pulse(le + 4, 10) };
  const f = mix(mix({ center: [11.0, 43.8], scale: 7000 }, BOOT, m.lerp([ye - 2, ye + 18], [0, 1])), { center: [12.45, 43.0], scale: 6400 }, m.lerp([ti - 2, ti + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Patch id="ven5" ring={VENETIA} fill="#e9c46a" k={1} trace={0} />
          <MapPin at={SAN_MARINO} k={m.pop(ma - 4, 12)} color="#5bc0eb" r={30} />
          <MapLabel at={[SAN_MARINO[0] + 1.25, SAN_MARINO[1] + 0.25]} text="SAN MARINO" size={50} k={m.pop(ma, 12)} type={m.lerp([ma, ma + 14], [0, 1])} />
          <On at={[16.6, 44.2]} draw={(x, y) => <Tally x={Math.min(x, 720)} y={Math.max(y, 470)} label="STATES LEFT" value={countText(left, m.lerp([le, le + 18], [0, 1]))} k={m.pop(le - 6, 12)} pulse={m.pulse(le + 20, 8)} />} />
        </Map>
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Five;
