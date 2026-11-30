// "Austria ruled the north, right down to the river Po." Austria's flag fills Lombardy and Venice as its border
// traces; an Austrian soldier stands guard; the river Po draws itself across the plain; PO writes on along it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { BOOT, Map, Old, On, ORDER, PO, Patch, STATES, Soldier, mix, type StateId, type StateLook } from "./props";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const au = m.at("austria", 2), no = m.at("north", 14), ri = m.at("river", 34), po = m.at("po", 50);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1 }; });
  st.austria = { k: 1, glow: m.pulse(au + 6, 10) };
  const f = mix(mix({ center: [12.0, 41.2], scale: 4600 }, BOOT, 0), { center: [10.6, 44.4], scale: 7600 }, m.lerp([0, no + 20], [0.3, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Patch id="au" ring={STATES.austria.ring} k={0} flag="Austria" flagK={m.lerp([au, au + 12], [0, 0.9])} trace={m.lerp([au, au + 26], [0, 1])} />
          <MapRoute via={PO} k={m.lerp([ri - 2, po + 14], [0, 1])} color="#7fd3ff" width={14} dash={false} />
          <MapLabel at={[11.0, 46.0]} text="AUSTRIA" size={62} k={m.pop(au + 4, 12)} type={m.lerp([au + 4, au + 16], [0, 1])} />
          <On at={[9.6, 45.35]} draw={(x, y) => (m.t >= no ? <Soldier x={x} y={y} s={74 * Math.min(1, m.pop(no, 12))} coat="#f4ecd8" hat="#1d1a2b" step={0} /> : null)} />
          <MapLabel at={[10.4, 44.7]} text="RIVER PO" size={52} k={m.pop(po, 12)} type={m.lerp([po, po + 12], [0, 1])} fill="#dff4ff" />
        </Map>
      </View>
    </Stage>
  );
};
export default Promise;
