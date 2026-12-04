// Hook: "आंध्र प्रदेश की राजधानी, सालों तक दूसरे स्टेट में थी।" Frame 0: Andhra Pradesh lit blue on the coast and
// Hyderabad's capital star (tag राजधानी) inside pale Telangana. Andhra traces and lifts on its name, the star pulses on
// "राजधानी", a dashed arrow runs from Andhra to the star on "सालों", Telangana traces green round it on "दूसरे" as the
// camera pushes in, and a question mark pops on the border on "स्टेट".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AP, AP_C, AT, Arrow, F, MapView, OnMap, Question, Star, TG, TG_C, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const an = m.at("andhra", 2), rj = m.at("rajdhani", 16), sl = m.at("saalon", 26), ds = m.at("doosre", 36), st = m.at("state", 42);
  const frame = lerpFrame(F.both, F.empty, m.lerp([ds - 4, ds + 26], [0, 1]));
  const states: Record<string, StateFx> = {
    [AP]: { fill: AP_C, trace: m.lerp([an, an + 24], [0, 1]), lift: 0.2 + 0.6 * m.pulse(an + 6, 14) },
    [TG]: { fill: TG_C, k: 0.3 + 0.7 * m.lerp([ds, ds + 12], [0, 1]), trace: m.lerp([ds, ds + 24], [0, 1]), lift: 0.3 * m.lerp([ds, ds + 12], [0, 1]) },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ds + 2, 8)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT[AP]!}>{(ax, ay) => (
            <OnMap at={AT.hyd!}>{(hx, hy) => <Arrow x1={ax + 30} y1={ay - 40} x2={hx + 40} y2={hy + 40} k={m.lerp([sl, sl + 18], [0, 0.92])} color="#ffffff" />}</OnMap>
          )}</OnMap>
          <OnMap at={AT.hyd!}>{(x, y) => <Star x={x} y={y} r={58 + 10 * m.pulse(rj + 2, 12) + 3 * m.wave(40, 1)} k={1} />}</OnMap>
          <StateTag state={TG} at={AT.hyd} text="राजधानी" k={1 + 0.15 * m.pulse(rj + 2, 10)} size={52} dy={-110} bg="#fffaf0" />
          <StateTag state={AP} at={AT[AP]} k={1 + 0.15 * m.pulse(an + 2, 10)} size={56} dy={40} bg={AP_C} fg="#ffffff" />
          <OnMap at={[79.9, 16.9]}>{(x, y) => <Question x={x} y={y} k={m.pop(st, 10)} r={64} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Hook;
