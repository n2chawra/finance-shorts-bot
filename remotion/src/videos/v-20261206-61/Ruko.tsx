// "इन दोनों को स्टेट बनने के लिए {fact3} तक रुकना पड़ा।" Both pulse on "दोनों"; an hourglass drops between them and runs on
// "स्टेट"; the year tag stamps on "तक"; on "रुकना" the sand runs out and both lift as states with स्टेट stamps.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AR, AR_C, AT, F, Hourglass, MZ, MZ_C, MapView, OnMap, UtBoard, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const Ruko: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const dn = m.at("donon", 2), st = m.at("state", 10), bn = m.at("banne", 16), tk = m.at("tak", 24), rk = m.at("rukna", 32);
  const frame = lerpFrame(F.late, F.ne, m.lerp([rk, rk + 20], [0.2, 0.6]));
  const up = m.lerp([rk + 6, rk + 16], [0, 1]);
  const states: Record<string, StateFx> = {
    [MZ]: { fill: MZ_C, lift: 0.3 + 0.5 * m.pulse(dn + 4, 10) + 0.4 * up },
    [AR]: { fill: AR_C, lift: 0.3 + 0.5 * m.pulse(dn + 8, 10) + 0.4 * up },
  };
  return (
    <Stage p={p} bg="#1d2f3d" vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.01) + 0.03 * m.pulse(tk + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={MZ} at={AT[MZ]} k={1} size={52} dy={-40} bg={MZ_C} />
          <StateTag state={AR} at={[93.2, 27.9]} k={1} size={52} dy={60} bg={AR_C} />
          <OnMap at={[93.0, 23.6]}>{(x, y) => <UtBoard x={x + 200} y={y} k={1} t={m.t} text="UT" o={1 - up} swing={m.pulse(bn + 6, 14)} />}</OnMap>
          <OnMap at={[95.8, 28.3]}>{(x, y) => <Alive x={x} y={y} hit={bn}><UtBoard x={x} y={y} k={1} t={m.t + 7} text="UT" o={1 - up} swing={m.pulse(bn + 6, 14)} /></Alive>}</OnMap>
          <OnMap at={AT[MZ]!}>{(x, y) => <Stamp x={x} y={y + 130} text="स्टेट" size={48} k={m.pop(rk + 8, 8)} />}</OnMap>
          <OnMap at={[95.4, 27.7]}>{(x, y) => <Stamp x={x} y={y + 60} text="स्टेट" size={48} k={m.pop(rk + 12, 8)} />}</OnMap>
        </MapView>
      </View>
      <Alive x={760} y={1290} hit={tk}><Hourglass x={760} y={1110} k={m.pop(st - 4, 12)} run={m.lerp([st, rk + 6], [0, 1])} t={m.t} s={0.8} /></Alive>
      <YearTag x={700} y={820} k={m.pop(tk, 10)} value={fg?.year ?? ""} />
    </Stage>
  );
};

export default Ruko;
