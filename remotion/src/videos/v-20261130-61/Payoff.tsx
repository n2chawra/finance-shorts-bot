// "वो किसी को नहीं मिला। चंडीगढ़ बना केंद्र शासित प्रदेश, और आज भी दोनों की राजधानी है।" The two arrows pull back from the
// city on "किसी"; a red cross stamps on "नहीं"; Chandigarh paints gold on "बना"; the UT tag stamps on "केंद्र"; the camera
// eases back on "आज"; two capital stars, Punjab's and Haryana's, drop onto the city on "दोनों"; a board rises on "राजधानी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Arrow, CH, CityCluster, CH_C, F, HP, HP_C, HR, HR_C, MapView, OLD_C, OnMap, PB, SignBoard, Star, lerpFrame } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ks = m.at("kisi", 2), nh = m.at("nahin", 8), bn = m.at("bana", 22), kd = m.at("kendra", 28), aj = m.at("aaj", 48), dn = m.at("donon", 56), rj = m.at("rajdhani", 62);
  const frame = lerpFrame(F.ch, lerpFrame(F.ch, F.pb, 0.5), m.lerp([aj, aj + 24], [0, 1]));
  const states: Record<string, StateFx> = {
    [PB]: { fill: OLD_C, lift: 0.15 }, [HR]: { fill: HR_C, lift: 0.15 }, [HP]: { fill: HP_C, lift: 0.1 },
    [CH]: { fill: CH_C, paint: m.lerp([bn, bn + 14], [0, 1]), from: AT[CH], lift: 0.5 + 0.4 * m.pulse(kd + 4, 10), trace: m.lerp([bn, bn + 20], [0, 1]) },
  };
  const arrowK = 0.72 * (1 - m.lerp([ks, ks + 14], [0, 0.6]));
  const cross = m.pop(nh, 8) * (1 - m.lerp([bn, bn + 10], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(kd + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT[CH]!}>{(cx, cy) => (
            <g>
              {m.t < bn + 6 ? (
                <g opacity={1 - m.lerp([bn, bn + 6], [0, 1])}>
                  <OnMap at={[75.9, 31.2]}>{(x1, y1) => <Arrow x1={x1} y1={y1} x2={cx} y2={cy} k={arrowK} color={OLD_C} />}</OnMap>
                  <OnMap at={[76.7, 29.9]}>{(x1, y1) => <Arrow x1={x1} y1={y1} x2={cx} y2={cy} k={arrowK} color={HR_C} />}</OnMap>
                </g>
              ) : null}
              <CityCluster x={cx} y={cy - 34} k={1} t={m.t} s={1.1 * (1 - 0.35 * m.lerp([aj, aj + 24], [0, 1]))} />
              {cross > 0 ? (
                <g transform={`translate(${cx} ${cy}) scale(${0.7 + 0.3 * Math.min(1, cross)})`} opacity={Math.min(1, cross * 2)}>
                  <path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke="#1d1b26" strokeWidth={46} strokeLinecap="round" />
                  <path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke="#e8453c" strokeWidth={30} strokeLinecap="round" />
                </g>
              ) : null}
              <Star x={cx - 70} y={cy - 40 + (1 - Math.min(1, m.pop(dn, 10))) * -200} r={52} k={m.pop(dn, 10)} fill={OLD_C} />
              <Star x={cx + 70} y={cy - 40 + (1 - Math.min(1, m.pop(dn + 5, 10))) * -200} r={52} k={m.pop(dn + 5, 10)} fill={HR_C} />
              <SignBoard x={cx} y={cy - 150} k={m.pop(rj, 12)} text="दोनों की राजधानी" w={720} />
            </g>
          )}</OnMap>
          <StateTag state={CH} at={AT[CH]} text="केंद्र शासित प्रदेश" k={m.pop(kd, 10) * (1 - m.lerp([rj - 4, rj + 6], [0, 1]))} size={56} dy={-330} bg={CH_C} />
          <StateTag state={PB} at={[76.3, 31.0]} k={1} size={56} dy={-20} bg={OLD_C} />
          <StateTag state={HR} at={[77.0, 30.35]} k={1} size={56} dy={60} bg={HR_C} />
        </MapView>
      </View>
    </Stage>
  );
};

export default Payoff;
