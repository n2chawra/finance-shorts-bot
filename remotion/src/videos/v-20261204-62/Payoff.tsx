// "गौहाटी हाई कोर्ट: असम, अरुणाचल, नागालैंड और मिज़ोरम। {fact2} स्टेट्स, एक कोर्ट।" A big court with its sign rises at
// Guwahati on "गौहाटी"; Assam, Arunachal Pradesh, Nagaland and Mizoram paint violet one by one on their names, the camera
// pushing in on Nagaland; a count board stamps on "स्टेट्स"; the four lift together and the court glows on "कोर्ट".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, CountBoard, Court, F, GAU_C, MapView, NE, OnMap, lerpFrame } from "./props";

type Params = { fig?: { states?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ga = m.at("gauhati", 2), words = [m.at("assam", 22), m.at("arunachal", 34), m.at("nagaland", 46), m.at("mizoram", 60)];
  const st = m.at("states", 80), co = m.at("court", 94);
  const frame = lerpFrame(F.ne, { center: F.ne.center, scale: F.ne.scale * 1.12 }, m.lerp([words[2]! - 4, words[2]! + 20], [0, 1]) * (1 - m.lerp([st, st + 20], [0, 1])));
  const all = m.lerp([co, co + 12], [0, 1]);
  const states: Record<string, StateFx> = Object.fromEntries(NE.map((n, i) => [n, { fill: GAU_C, paint: m.lerp([words[i]!, words[i]! + 14], [0, 1]), from: AT.guw, lift: 0.3 + 0.5 * all, trace: i === 0 ? m.lerp([words[0]!, words[0]! + 20], [0, 1]) : 0 }]));
  const tags: [string, [number, number]][] = [["Assam", [92.4, 25.9]], ["Arunachal Pradesh", [94.2, 28.2]], ["Nagaland", [94.4, 26.1]], ["Mizoram", [92.8, 23.4]]];
  return (
    <Stage p={p} bg="#1d2a46" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(co + 2, 8)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.guw!}>{(x, y) => <Court x={Math.max(x, 260)} y={y - 20} k={m.pop(ga, 14)} s={0.9} lit={0.4 + 0.6 * all} sign="गौहाटी हाई कोर्ट" roof="#6a3fa8" />}</OnMap>
          {tags.map(([n, at], i) => <StateTag key={n} state={n} at={at} k={m.pop(words[i]! + 4, 10)} size={48} dy={i === 0 ? 70 : -30} bg="#ffffff" />)}
        </MapView>
      </View>
      <CountBoard x={760} y={1170} k={m.pop(st, 12)} label="स्टेट्स" value={fg?.states ?? ""} fill={GAU_C} />
    </Stage>
  );
};

export default Payoff;
