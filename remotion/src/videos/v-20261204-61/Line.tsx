// "फिर {fact1} में लाइन खिंची: {fact2} ज़िले तेलंगाना को मिले, हैदराबाद समेत।" The year tag stamps on "फिर"; a red cut
// starts along the plateau's edge on "लाइन" and runs on as the state shakes on "खिंची"; on "ज़िले" a board shows the count
// and district dots pop across the north; on "मिले" the north lifts and paints green; the star bounces on "समेत".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, CountBoard, CutHint, Dots, F, MapView, OnMap, Star, TG, TG_C, United, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string; districts?: string } };

const DOTS: [number, number][] = [[-120, -40], [60, -150], [170, -20], [-30, 60], [110, 110], [-170, 120], [20, -60], [200, -140], [-90, -170], [-60, 170]];

const Line: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ph = m.at("phir", 2), ln = m.at("line", 14), kh = m.at("khinchi", 22), zl = m.at("zile", 44), ml = m.at("mile", 56), sm = m.at("samet", 74);
  const frame = lerpFrame(lerpFrame(F.wide, F.both, m.lerp([0, 18], [0, 1])), F.north, m.lerp([ml - 2, ml + 26], [0, 0.6]));
  const split = m.lerp([ml, ml + 14], [0, 1]);
  const shake = kh > 0 ? Math.sin((m.t - kh) * 1.6) * 8 * m.pulse(kh + 4, 12) : 0;
  const states: Record<string, StateFx> = split > 0 ? { [TG]: { fill: TG_C, paint: split, from: AT.hyd, lift: 0.7 * split } } : {};
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(ml + 2, 8)} cx={540 + shake}>
        <MapView frame={frame} states={states} dim={0.5}>
          <United k={1} lift={0.3} />
          <CutHint k={m.lerp([ln, kh + 30], [0, 1])} width={14} />
          <OnMap at={AT[TG]!}>{(x, y) => <Dots pts={DOTS.map(([dx, dy]) => [x + dx, y + dy])} k={m.lerp([zl, zl + 20], [0, 1])} />}</OnMap>
          <OnMap at={AT.hyd!}>{(x, y) => <Star x={x} y={y - 20 * m.pulse(sm + 2, 12)} r={46 + 3 * m.wave(40, 1)} k={1} />}</OnMap>
          <StateTag state={TG} at={[79.2, 18.9]} k={m.pop(ml + 6, 10)} size={56} dy={-40} bg={TG_C} fg="#ffffff" />
        </MapView>
      </View>
      <YearTag x={540} y={300} k={m.pop(ph, 10)} value={fg?.year ?? ""} />
      <CountBoard x={320} y={1170} k={m.pop(zl, 12)} label="ज़िले" value={fg?.districts ?? ""} fill="#1f6b44" />
    </Stage>
  );
};

export default Line;
