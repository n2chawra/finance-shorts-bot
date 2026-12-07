// "नीचे बचा आंध्र, पूरे समुद्र तट के साथ। पर उसकी राजधानी? वो तो अब दूसरे स्टेट में थी।" The camera glides down to the
// coast on "नीचे"; Andhra paints blue and lifts on "बचा"; its whole coast lights and surf rolls in on "समुद्र"; an empty
// dashed star blinks inside Andhra on "राजधानी"; an arrow runs from it across the border to Hyderabad's star on "दूसरे";
// a question mark pops on the empty star on "थी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CoastLine, CoastSurf, StateTag, type StateFx } from "../../flat/india";
import { AP, AP_C, AT, Arrow, EmptyStar, F, MapView, OnMap, Question, Star, TG, TG_C, lerpFrame } from "./props";

const Coast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const nc = m.at("neeche", 2), bc = m.at("bacha", 12), sa = m.at("samudra", 26), rj = m.at("rajdhani", 50), ds = m.at("doosre", 68), th = m.at("thi", 80);
  const frame = lerpFrame(lerpFrame(F.north, F.coast, m.lerp([nc, nc + 24], [0, 1])), F.empty, m.lerp([rj - 2, rj + 24], [0, 1]));
  const paint = m.lerp([bc, bc + 18], [0, 1]);
  const states: Record<string, StateFx> = {
    [TG]: { fill: TG_C, lift: 0.3 },
    [AP]: { fill: AP_C, paint, from: AT[AP], lift: 0.6 * paint },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(rj + 2, 8)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <CoastSurf t={m.t} k={m.lerp([sa, sa + 14], [0, 1])} />
          <CoastLine name={AP} k={m.lerp([sa, sa + 26], [0, 1])} width={12} />
          <OnMap at={AT.hyd!}>{(x, y) => <Star x={x} y={y} r={46 + 3 * m.wave(40, 1)} k={1} />}</OnMap>
          <OnMap at={AT.empty!}>{(ex, ey) => (
            <OnMap at={AT.hyd!}>{(hx, hy) => <Arrow x1={ex - 40} y1={ey - 40} x2={hx + 50} y2={hy + 50} k={m.lerp([ds, ds + 16], [0, 0.9])} color="#ffffff" />}</OnMap>
          )}</OnMap>
          <OnMap at={AT.empty!}>{(x, y) => <EmptyStar x={x} y={y} r={62} k={m.pop(rj, 10)} t={m.t} />}</OnMap>
          <OnMap at={AT.empty!}>{(x, y) => <Question x={x + 110} y={y - 60} k={m.pop(th, 10)} r={56} />}</OnMap>
          <StateTag state={AP} at={[79.0, 14.9]} k={m.pop(bc + 4, 10)} size={54} dy={20} bg={AP_C} fg="#ffffff" />
        </MapView>
      </View>
    </Stage>
  );
};

export default Coast;
