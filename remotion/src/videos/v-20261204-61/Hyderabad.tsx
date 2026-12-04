// "वो राजधानी थी हैदराबाद। और {fact1} में हैदराबाद तेलंगाना में चला गया।" Close on the capital star: a city pin with
// हैदराबाद drops on it and the domed skyline rises; the year tag stamps on "और"; Telangana paints green from Hyderabad
// outward on "तेलंगाना"; on "चला" the star settles inside green Telangana as Andhra's blue fades back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { type StateFx } from "../../flat/india";
import { AP, AP_C, AT, F, MapView, OnMap, PlacePin, Skyline, Star, TG, TG_C, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const Hyderabad: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const vo = m.at("vo", 2), hy = m.at("hyderabad", 14), au = m.at("aur", 30), tg = m.at("telangana", 44), ch = m.at("chala", 56);
  const frame = lerpFrame(lerpFrame(F.empty, F.hyd, m.lerp([vo, hy + 10], [0, 1])), F.north, m.lerp([au, au + 30], [0, 1]));
  const paint = m.lerp([tg, tg + 22], [0, 1]);
  const states: Record<string, StateFx> = {
    [AP]: { fill: AP_C, k: 1 - 0.6 * m.lerp([ch, ch + 14], [0, 1]) },
    [TG]: { fill: TG_C, k: 0.3 + 0.7 * paint, paint: paint > 0 ? 1 : 0, from: AT.hyd, lift: 0.5 * paint, trace: m.lerp([ch, ch + 22], [0, 1]) },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.04 + m.wave(90, 0.01) + 0.03 * m.pulse(au + 2, 8)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.hyd!}>{(x, y) => <Skyline x={x} y={y + 20} k={m.pop(hy + 4, 14)} s={0.55} />}</OnMap>
          <OnMap at={AT.hyd!}>{(x, y) => <Star x={x} y={y + 40 - 6 * m.pulse(ch + 4, 12)} r={50 + 3 * m.wave(40, 1)} k={1} />}</OnMap>
          <PlacePin at={[78.2, 17.1]} k={m.pop(hy, 12)} name="हैदराबाद" t={m.t} side={-1} />
        </MapView>
      </View>
      <YearTag x={540} y={330} k={m.pop(au, 10)} value={fg?.year ?? ""} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default Hyderabad;
