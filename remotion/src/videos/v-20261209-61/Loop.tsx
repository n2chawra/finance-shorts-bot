// "नॉर्थ-ईस्ट में आपका फ़ेवरेट कौन, सिक्किम या मेघालय? कमेंट कीजिए।" The northeast: the camera drifts on "आपका", Sikkim
// lifts with a mountain card on "सिक्किम", Meghalaya with a waterfall card on "मेघालय", then back to the opening frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Neighbour } from "../../flat/india";
import { Card, F, MapView, NE, Strip, lerpFrame, mainland, northeast } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapka", 2), sk = m.at("sikkim", 10), mg = m.at("meghalaya", 20), cm = m.at("comment", 30);
  const a = lerpFrame(F.ne, { center: [F.ne.center[0] - 1.2, F.ne.center[1] + 0.3], scale: F.ne.scale }, m.lerp([ap, ap + 20], [0, 1]));
  const frame = lerpFrame(a, F.east, m.lerp([cm, cm + 18], [0, 1]));
  const out = 1 - m.lerp([cm, cm + 10], [0, 1]);
  const states = { ...mainland(1), ...northeast(Object.fromEntries(NE.map((n) => [n, 1]))), Sikkim: { fill: "#e76f51", lift: 0.4 + 0.6 * m.lerp([sk, sk + 8], [0, 1]) * out, trace: m.lerp([sk, sk + 14], [0, 1]) * out, traceColor: "#ffffff" }, Meghalaya: { fill: "#b5838d", lift: 0.4 + 0.6 * m.lerp([mg, mg + 8], [0, 1]) * out, trace: m.lerp([mg, mg + 14], [0, 1]) * out, traceColor: "#ffffff" } };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Neighbour name="Nepal" fill="#cdbb9e" />
          <Neighbour name="Bangladesh" fill="#cdbb9e" />
          <Strip k={1} glow={m.lerp([cm, cm + 12], [0, 1])} t={m.t} />
        </MapView>
      </View>
      <Alive x={300} y={430} hit={sk}><Card x={300} y={430} k={m.pop(sk, 10)} kind="mountain" t={m.t} o={out} s={1.5} /></Alive>
      <Alive x={700} y={1060} hit={mg}><Card x={700} y={1060} k={m.pop(mg, 10)} kind="falls" t={m.t} o={out} s={1.5} /></Alive>
    </Stage>
  );
};

export default Loop;
