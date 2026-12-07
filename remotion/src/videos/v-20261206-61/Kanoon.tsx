// "फिर {fact2} के आखिर में संसद ने कानून बनाया, और असम से मेघालय कट गया।" The year tag stamps on "फिर"; a parliament
// dome drops on "संसद"; a law book opens and is sealed on "कानून"; a red cut runs along Meghalaya's border on "असम";
// on "कट" Meghalaya splits off green and lifts.
import React from "react";
import { Alive } from "../../flat/life";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CutLine, StateTag, type StateFx } from "../../flat/india";
import { AS, AT, Dome, F, LawBook, ML, ML_C, MapView, OldAssam, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const Kanoon: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ph = m.at("phir", 2), ak = m.at("aakhir", 10), ss = m.at("sansad", 18), kn = m.at("kanoon", 28), as = m.at("assam", 40), kt = m.at("kat", 52);
  const frame = lerpFrame(F.assam, F.cut, m.lerp([ak, ak + 14], [0, 0.4]) + m.lerp([as - 4, as + 16], [0, 0.6]));
  const split = m.lerp([kt, kt + 14], [0, 1]);
  const shake = kt > 0 ? Math.sin((m.t - kt) * 1.6) * 8 * m.pulse(kt + 4, 12) : 0;
  const states: Record<string, StateFx> = split > 0 ? { [ML]: { fill: ML_C, paint: split, from: AT[ML], lift: 0.8 * split } } : {};
  const bookOut = m.lerp([as, as + 10], [1, 0]);
  return (
    <Stage p={p} bg="#1d2f3d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(kt + 2, 8)} cx={540 + shake}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OldAssam withMeghalaya={false} lift={0.3} />
          <OldAssam k={1 - split} lift={0.3} />
          <CutLine state={ML} parent={AS} k={m.lerp([as, as + 22], [0, 1])} width={14} />
          <StateTag state={ML} at={AT[ML]} k={m.pop(kt + 6, 10)} size={56} dy={-40} bg={ML_C} />
        </MapView>
      </View>
      <Alive x={560} y={290 - 40 * m.lerp([ak, ak + 10], [0, 1])} hit={ak}><YearTag x={560} y={290 - 40 * m.lerp([ak, ak + 10], [0, 1])} k={m.pop(ph, 10)} value={fg?.year ?? ""} /></Alive>
      <g opacity={bookOut}>
        <Dome x={300} y={1240} k={m.pop(ss, 12)} s={0.85} />
        <Alive x={640} y={1260} hit={kn + 8}><LawBook x={640} y={1140} k={m.pop(kn - 4, 12)} open={m.lerp([kn, kn + 10], [0, 1])} seal={m.pop(kn + 8, 8)} t={m.t} title="कानून" /></Alive>
      </g>
    </Stage>
  );
};

export default Kanoon;
