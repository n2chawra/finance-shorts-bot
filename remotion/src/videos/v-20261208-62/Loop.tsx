// "अगली बार कौन सा स्टेट नापें, राजस्थान या गुजरात? कमेंट कीजिए।" The camera pans north-west on "अगली"; a tape measure
// unrolls on "स्टेट"; Rajasthan and Gujarat trace and lift with question marks on their names; on "कमेंट" the camera
// pulls back to the first frame: UP, MP and Maharashtra lit, the three countries hovering again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, F, GJ, GJ_C, IT_C, Laid, MH, MH_C, MP, MP_C, MapView, OnMap, PL_C, Question, RJ, RJ_C, Tape, UK_C, UP, UP_C, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ag = m.at("agli", 2), st = m.at("state", 12), rj = m.at("rajasthan", 24), gj = m.at("gujarat", 34), cm = m.at("comment", 46);
  const back = m.lerp([cm, m.end - 2], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.west, F.nw, m.lerp([ag, ag + 16], [0, 1])), F.india, back);
  const fx = (c: string, f: number): StateFx => ({ fill: c, trace: m.lerp([f, f + 20], [0, 1]), lift: 0.3 + 0.5 * m.pulse(f + 6, 12), k: 1 - back });
  const states: Record<string, StateFx> = { [RJ]: fx(RJ_C, rj), [GJ]: fx(GJ_C, gj), [UP]: { fill: UP_C, k: back }, [MP]: { fill: MP_C, k: back }, [MH]: { fill: MH_C, k: 0.6 + 0.4 * back } };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states}>
          <g opacity={back}>
            <Laid name="United Kingdom" to={AT.ukHover} fill={UK_C} up={8} />
            <Laid name="Poland" to={AT.plHover} fill={PL_C} up={8} />
            <Laid name="Italy" to={AT.itHover} fill={IT_C} up={8} />
          </g>
          {back < 0.02 ? <g>
            <StateTag state={RJ} at={AT.rj} k={m.t >= rj ? 1 + 0.15 * m.pulse(rj + 4, 8) : 0} size={50} bg={RJ_C} />
            <StateTag state={GJ} at={AT.gj} k={m.t >= gj ? 1 + 0.15 * m.pulse(gj + 4, 8) : 0} size={50} bg={GJ_C} />
            <OnMap at={AT.rj}>{(x, y) => <Alive x={x + 120} y={y - 160} hit={rj + 6}><Question x={x + 120} y={y - 160} k={m.pop(rj, 10)} r={60} /></Alive>}</OnMap>
            <OnMap at={AT.gj}>{(x, y) => <Alive x={x + 140} y={y - 120} hit={gj + 6}><Question x={x + 140} y={y - 120} k={m.pop(gj, 10)} r={60} /></Alive>}</OnMap>
          </g> : null}
        </MapView>
      </View>
      <g opacity={1 - back}><Tape x={200} y={1200} k={m.lerp([st, st + 24], [0, 1])} len={640} /></g>
    </Stage>
  );
};

export default Loop;
