// "बचा पंजाबी बोलने वाला पंजाब। तो राजधानी किसकी?" What is left of old Punjab glows on "बचा"; a पंजाबी bubble pops on
// "पंजाबी"; its tag stamps on "पंजाब"; on "राजधानी" a capital star pops on the border city as the camera pushes in; on
// "किसकी" two arrows, one from each state, swing toward it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Arrow, Bubble, CH, F, HP, HP_C, HR, HR_C, MapView, OLD_C, OldPunjab, OnMap, PB, Star, lerpFrame } from "./props";

const Remains: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bc = m.at("bacha", 2), pj = m.at("punjabi", 10), pb = m.at("punjab", 22), rj = m.at("rajdhani", 34), ks = m.at("kiski", 46);
  const frame0 = lerpFrame(F.una, F.pb, m.lerp([0, 20], [0, 1]));
  const frame = lerpFrame(frame0, lerpFrame(F.pb, F.ch, 0.45), m.lerp([rj, rj + 22], [0, 1]));
  const glow = m.lerp([bc, bc + 10], [0, 1]);
  const states: Record<string, StateFx> = { [HR]: { fill: HR_C, lift: 0.3 }, [HP]: { fill: HP_C, lift: 0.2 } };
  const arrowK = m.lerp([ks, ks + 16], [0, 0.72]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(pb + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OldPunjab parts={[PB, CH]} lift={0.15 + 0.5 * glow * (1 - m.lerp([pb + 10, pb + 26], [0, 0.6]))} trace={m.lerp([bc, bc + 20], [0, 1])} />
          <StateTag state={PB} at={AT[PB]} k={m.pop(pb, 12)} size={58} dy={-40} bg={OLD_C} />
          <StateTag state={HR} at={[76.3, 29.4]} k={1} size={46} dy={-20} />
          <OnMap at={[74.8, 31.2]}>{(x, y) => <Bubble x={x + 60} y={y - 260} w={330} h={130} k={m.pop(pj, 10)} text="पंजाबी" o={1 - m.lerp([rj, rj + 10], [0, 1])} fill="#fff1d6" />}</OnMap>
          <OnMap at={AT[CH]!}>{(cx, cy) => (
            <g>
              <OnMap at={[75.9, 31.2]}>{(x1, y1) => <Arrow x1={x1} y1={y1} x2={cx} y2={cy} k={arrowK} color={OLD_C} />}</OnMap>
              <OnMap at={[76.7, 29.9]}>{(x1, y1) => <Arrow x1={x1} y1={y1} x2={cx} y2={cy} k={arrowK} color={HR_C} />}</OnMap>
              <Star x={cx} y={cy} r={70 + 8 * m.pulse(ks + 6, 10)} k={m.pop(rj, 10)} />
            </g>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Remains;
